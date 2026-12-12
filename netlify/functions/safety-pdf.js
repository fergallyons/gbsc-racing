// Serves the permanent, downloadable PDF record of one race_day_safety
// row — generating and archiving it the first time it's asked for, then
// serving that exact same archived copy back on every later request.
//
// GET /.netlify/functions/safety-pdf?id=<race_day_safety.id>&club=<slug>
//   200  application/pdf (Content-Disposition: attachment)
//   400  bad/missing id · 404 no such record for this club
//   503  club not configured (missing CLUB_CONFIG_<SLUG> or service key)
//
// Public and unauthenticated by design — same posture race_day_safety
// itself already has (GRANT SELECT ... TO anon; migration 082). This is
// that same data, just as a PDF instead of JSON.
//
// WHY archive instead of always re-rendering from the row: race_day_safety
// stores raw risk inputs only (wind_kts, sea_state, ...); app.js derives
// Low/Medium/High from SAFETY_RISK_THRESHOLDS at VIEW time, by design, so
// a future threshold tweak never strands an old row with a stale label on
// the live dashboard (082's own comment). That's correct for a live view
// and wrong for a document that may end up in front of the Marine
// Casualty Investigation Board — it has to keep showing exactly what the
// RO saw and acted on that day. So THRESHOLDS/ROWS below are a deliberate,
// frozen fork of app.js's SAFETY_RISK_THRESHOLDS/SAFETY_ROWS: every PDF is
// rendered once, under whatever this file said at that moment, uploaded to
// the 'safety-records' bucket (migration 083) under the row's own
// immutable id, and never regenerated — so if the real thresholds are
// ever retuned, update this copy too (a deliberate, reviewed edit to this
// file), but know that doing so only changes assessments archived from
// that point on, never one already on file.

const PDFDocument = require('pdfkit');
const { resolveClubSlug, clubEnv } = require('./_club');

const BUCKET = 'safety-records';

const THRESHOLDS = {
  wind:       { dir: 'asc',  lowBelow: 12,     highAtOrAbove: 21 },
  visibility: { dir: 'desc', lowAtOrAbove: 5,  highBelow: 0.6 },
  airTemp:    { dir: 'desc', lowAtOrAbove: 15, highBelow: 10 },
  waterTemp:  { dir: 'desc', lowAtOrAbove: 15, highBelow: 8 },
  timeAfloat: { dir: 'asc',  lowBelow: 2,      highAtOrAbove: 3 },
  distance:   { dir: 'asc',  lowBelow: 0.5,    highAtOrAbove: 2 },
};
const ROWS = [
  { key: 'wind',       col: 'wind_kts',      label: 'Wind Strength',                 type: 'num', unit: 'kt' },
  { key: 'seaState',   col: 'sea_state',     label: 'Sea State',                     type: 'sel', options: { low: 'Slight', medium: 'Moderate', high: 'Rough' } },
  { key: 'visibility', col: 'visibility_nm', label: 'Visibility',                    type: 'num', unit: 'NM' },
  { key: 'airTemp',    col: 'air_temp_c',    label: 'Air Temperature',               type: 'num', unit: '°C' },
  { key: 'waterTemp',  col: 'water_temp_c',  label: 'Water Temperature',             type: 'num', unit: '°C' },
  { key: 'competence', col: 'competence',    label: 'Competence of Sailor (lowest)', type: 'sel', options: { low: 'Advanced', medium: 'Intermediate', high: 'Novice' } },
  { key: 'timeAfloat', col: 'time_afloat_hrs', label: 'Projected Time Afloat',       type: 'num', unit: 'hrs' },
  { key: 'distance',   col: 'distance_nm',   label: 'Distance from Safety Cover',    type: 'num', unit: 'NM' },
  { key: 'boatRatio',  col: 'boat_ratio',    label: 'Safety Boat Ratio',             type: 'sel', options: { low: 'Better than 1:6', medium: 'Better than 1:8', high: 'Worse than 1:10' } },
];
const LEVEL_LABEL = { low: 'Low', medium: 'Medium', high: 'High' };
const LEVEL_HEX = { low: '#1a7a3a', medium: '#b45309', high: '#c0392b' };

function riskFor(key, raw) {
  const t = THRESHOLDS[key];
  if (!t || raw == null || raw === '') return null;
  const v = Number(raw);
  if (isNaN(v)) return null;
  return t.dir === 'asc'
    ? (v < t.lowBelow ? 'low' : v >= t.highAtOrAbove ? 'high' : 'medium')
    : (v >= t.lowAtOrAbove ? 'low' : v < t.highBelow ? 'high' : 'medium');
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'GET only' });

  const id = (event.queryStringParameters || {}).id;
  if (!/^[0-9]+$/.test(id || '')) return json(400, { error: 'id required' });

  const slug = resolveClubSlug(event);
  let clubConfig;
  try { clubConfig = JSON.parse(process.env['CLUB_CONFIG_' + slug.toUpperCase()] || '{}'); }
  catch (e) { return json(500, { error: 'bad CLUB_CONFIG for ' + slug }); }
  const sbUrl = clubConfig.sbUrl;
  const serviceKey = clubEnv(event, 'SUPABASE_SERVICE_KEY');
  if (!sbUrl || !serviceKey) return json(503, { error: 'not configured for this club' });
  const headers = { apikey: serviceKey, Authorization: 'Bearer ' + serviceKey };
  const objectUrl = sbUrl + '/storage/v1/object/' + BUCKET + '/' + id + '.pdf';

  // 1) Already archived? That exact copy is the record — serve it as-is,
  // regardless of anything that's changed in this file since it was made.
  try {
    const existing = await fetch(objectUrl, { headers });
    if (existing.ok) return pdfResponse(Buffer.from(await existing.arrayBuffer()), id);
  } catch (e) { /* storage hiccup — fall through and try to (re)generate */ }

  // 2) Not yet archived — load the authoritative row (service key bypasses
  // RLS; needed regardless, since this must work even for a club that ever
  // tightens race_day_safety's anon SELECT policy) and render it fresh.
  let row;
  try {
    const r = await fetch(sbUrl + '/rest/v1/race_day_safety?id=eq.' + id + '&select=*', { headers });
    const rows = await r.json();
    row = Array.isArray(rows) && rows[0];
  } catch (e) { return json(502, { error: 'could not load record' }); }
  if (!row) return json(404, { error: 'no such record' });

  const buf = await renderPdf(row);

  // 3) Archive it. POST (not upsert) so a second request that loses this
  // exact race just gets a harmless "already exists" — never a silent
  // overwrite of whatever got there first.
  try {
    await fetch(objectUrl, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/pdf' }, body: buf });
  } catch (e) { console.warn('safety-pdf: archive upload failed for id ' + id, e); }

  return pdfResponse(buf, id);
};

function pdfResponse(buf, id) {
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="safety-oversight-' + id + '.pdf"',
      'Cache-Control': 'private, no-store',
    },
    body: buf.toString('base64'),
    isBase64Encoded: true,
  };
}

function json(statusCode, body) {
  return { statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

function renderPdf(row) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));

    const v = (x) => (x == null || x === '' ? '—' : String(x));
    const dateLabel = new Date((row.race_day_id || row.date) + 'T12:00:00')
      .toLocaleDateString('en-IE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const savedAt = new Date(row.created_at).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' });

    doc.font('Helvetica-Bold').fontSize(20).fillColor('#1B3E93').text('Safety Oversight');
    doc.font('Helvetica').fontSize(11).fillColor('#555555').text('Pre-Launch Dynamic Risk Assessment · ' + dateLabel);
    doc.fontSize(9).fillColor('#888888').text('Saved ' + savedAt + ' · Record #' + row.id);
    doc.moveDown(0.8);

    const decisionGo = row.decision_go;
    doc.font('Helvetica-Bold').fontSize(14).fillColor(decisionGo ? '#1a7a3a' : '#c0392b')
      .text((decisionGo ? '✓ GO AFLOAT' : '✕ RACING CANCELLED'));
    doc.moveDown(0.6);

    doc.font('Helvetica-Bold').fontSize(12).fillColor('#1a1a2e').text('Race Day & Contacts', { underline: true });
    doc.moveDown(0.2);
    doc.font('Helvetica').fontSize(10).fillColor('#1a1a2e');
    [
      ['Officer on Duty', v(row.lead_name)], ['Lead Phone', v(row.lead_phone)],
      ['VHF Channel', v(row.vhf_channel)], ['Shore Contact', v(row.shore_contact_name)],
      ['Shore Contact Phone', v(row.shore_contact_phone)], ['Sunset', v(row.sunset_time)],
      ['Boats Racing', v(row.boats_racing)], ['Sailors / Crew Afloat', v(row.sailors_afloat)],
    ].forEach(([label, value]) => doc.text(label + ':  ' + value));
    doc.moveDown(0.6);

    if (row.forecast_text || row.other_factors) {
      doc.font('Helvetica-Bold').fontSize(12).fillColor('#1a1a2e').text('Conditions', { underline: true });
      doc.moveDown(0.2);
      doc.font('Helvetica').fontSize(10).fillColor('#1a1a2e');
      if (row.forecast_text) doc.text('Forecast: ' + row.forecast_text);
      if (row.other_factors) doc.text('Other Factors: ' + row.other_factors);
      doc.moveDown(0.6);
    }

    doc.font('Helvetica-Bold').fontSize(12).fillColor('#1a1a2e').text('Risk Factors & Mitigations', { underline: true });
    doc.moveDown(0.3);
    const controls = row.controls || {};
    ROWS.forEach((r) => {
      const raw = row[r.col];
      const level = r.type === 'sel' ? (raw || null) : riskFor(r.key, raw);
      const valueLabel = raw == null || raw === ''
        ? '—'
        : (r.type === 'sel' ? (r.options[raw] || raw) : raw + (r.unit ? ' ' + r.unit : ''));
      doc.font('Helvetica').fontSize(10).fillColor('#1a1a2e')
        .text(r.label + ':  ' + valueLabel + (level ? '  —  ' + LEVEL_LABEL[level] : ''));
      if (level && level !== 'low') {
        const ctrl = controls[r.key];
        doc.fontSize(9).fillColor(ctrl ? '#555555' : '#c0392b')
          .text('   Mitigation: ' + (ctrl || 'No control recorded'));
      }
    });

    doc.moveDown(1);
    doc.fontSize(8).fillColor('#888888')
      .text('RaceOps Crest · Irish Sailing Pre-Launch Dynamic Risk Assessment', { align: 'center' });

    doc.end();
  });
}
