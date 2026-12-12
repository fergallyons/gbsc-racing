// ═══════════════════════════════════════════════════════════════
// CLUB CONFIG  (populated by /club-config.js edge function)
// ═══════════════════════════════════════════════════════════════
const _C = window.CLUB || {};
// The stylesheet's own colours, read before any club override is applied —
// what Club Settings → Branding "Default" falls back to when the env var has none
const _CSS_DEFAULT_COLORS=(()=>{ const cs=getComputedStyle(document.documentElement);
  return {primary:cs.getPropertyValue('--teal').trim(), ro:cs.getPropertyValue('--ro').trim(), border:cs.getPropertyValue('--border').trim()}; })();
if(!window.CLUB) console.warn('window.CLUB not set — /club-config.js may have failed to load');

// Apply club branding immediately — before any async work
//
// Fallbacks below are deliberately club-NEUTRAL ('Club'/'Race Management'),
// not GBSC's real name. This function runs for every club's deployment —
// if /club-config.js ever transiently fails (edge cold start, flaky
// network, env var hiccup) and window.CLUB comes back empty, RCYC/HYC/etc.
// must never silently display "GBSC" or "Galway Bay Sailing Club" as their
// own identity. Found 2026-07-23 after an intermittent report of GBSC text
// flashing on RCYC's site — this was the root cause, not a timing bug.
(function applyClubBranding(){
  const short  = _C.short || 'Club';
  const name   = _C.name  || 'Race Management';
  const logoUrl= _C.logoUrl|| _C.logoURL|| _C.logourl|| _C.logo_url|| _C.logo|| '';
  // Page title
  document.title = short + ' Racing \u2014 ' + name;
  // Header: logo image
  const img = document.getElementById('clubLogoImg');
  if(img && logoUrl){
    img.src = logoUrl;
    img.alt = short;
    img.style.display = '';
    const fb = document.getElementById('hlf');
    if(fb) fb.style.display = 'none';
  } else if(img && !logoUrl){
    // No logo URL — show text fallback immediately
    img.style.display = 'none';
    const fb = document.getElementById('hlf');
    if(fb){ fb.textContent = short; fb.style.display = 'block'; }
  }
  // Header: text labels
  const sl = document.getElementById('clubShortLabel');
  if(sl) sl.textContent = short + ' Racing';
  const fn = document.getElementById('clubFullName');
  if(fn) fn.textContent = name;
  const nsTitle = document.getElementById('newSailorsPanelTitle');
  if(nsTitle) nsTitle.textContent = '⛵ New to ' + short + ' Racing';
  const nsCta = document.getElementById('newSailorCtaTitle');
  if(nsCta) nsCta.textContent = '⛵ New to ' + short + ' Racing?';
  const hcTile = document.getElementById('handicapsTileLabel');
  if(hcTile) hcTile.textContent = short + ' Handicaps';
  const hcTileSk = document.getElementById('skHandicapsTileLabel');
  if(hcTileSk) hcTileSk.textContent = short + ' Handicaps';
  const hcTileRo = document.getElementById('roHandicapsTileLabel');
  if(hcTileRo) hcTileRo.textContent = short + ' Handicaps';
  const hcTitle = document.getElementById('handicapsPanelTitle');
  if(hcTitle) hcTitle.textContent = '📐 ' + short + ' Handicaps';
  // Optional club colour theme — overrides --teal CSS variable
  if(_C.primaryColor){
    document.documentElement.style.setProperty('--teal', _C.primaryColor);
    document.documentElement.style.setProperty('--border', _C.primaryColor.replace(/^#/, '') ? 'rgba('+hexToRgb(_C.primaryColor)+',0.18)' : '');
  }
  if(_C.roColor) document.documentElement.style.setProperty('--ro', _C.roColor);
  if(_C.bgHue!=null) applyBgHue(_C.bgHue);
  if(_C.bgColor) applyBgColor(_C.bgColor); // takes precedence over bgHue if both are set
})();
function hexToRgb(hex){
  const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  return r+','+g+','+b;
}
// Re-hues the whole navy background family (page/cards/inputs/overlays) from a
// single 0-359 hue, keeping GBSC's original saturation/lightness at each step
// so contrast against white text stays identical across every club — only the
// hue changes. Each club sets CLUB_CONFIG.bgHue (e.g. 352 for wine red,
// 232 for indigo blue); omit it to keep GBSC's default navy (hue 219).
function _hslToHex(h,s,l){
  s/=100; l/=100;
  const k=n=>(n+h/30)%12;
  const a=s*Math.min(l,1-l);
  const f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));
  const toHex=x=>Math.round(255*x).toString(16).padStart(2,'0');
  return '#'+toHex(f(0))+toHex(f(8))+toHex(f(4));
}
function applyBgHue(hue){
  const navy      =_hslToHex(hue,61,15);
  const navyMid   =_hslToHex(hue,57,24);
  const navyLt    =_hslToHex(hue,52,30);
  const navyInput =_hslToHex(hue,61,13);
  const navyDark  =_hslToHex(hue,67,10);
  const root=document.documentElement.style;
  root.setProperty('--navy', navy);
  root.setProperty('--navy-mid', navyMid);
  root.setProperty('--navy-lt', navyLt);
  root.setProperty('--navy-lt-rgb', hexToRgb(navyLt)); // keeps header/panel-header's rgba() blur in sync
  root.setProperty('--navy-input', navyInput);
  root.setProperty('--navy-dark', navyDark);
  root.setProperty('--card', navyMid);
  const themeColor=document.querySelector('meta[name="theme-color"]');
  if(themeColor) themeColor.content=navy;
  const veil=document.getElementById('appVeil');
  if(veil) veil.style.background=navyDark;
}

function _hexToHsl(hex){
  const r=parseInt(hex.slice(1,3),16)/255, g=parseInt(hex.slice(3,5),16)/255, b=parseInt(hex.slice(5,7),16)/255;
  const max=Math.max(r,g,b), min=Math.min(r,g,b);
  const l=(max+min)/2;
  let h=0,s=0;
  if(max!==min){
    const d=max-min;
    s=l>0.5?d/(2-max-min):d/(max+min);
    switch(max){
      case r: h=(g-b)/d+(g<b?6:0); break;
      case g: h=(b-r)/d+2; break;
      default: h=(r-g)/d+4;
    }
    h*=60;
  }
  return {h, s:s*100, l:l*100};
}
// Re-shades the whole navy background family from an actual brand colour —
// unlike applyBgHue() above (which only rotates hue and forces every club
// through GBSC's fixed saturation/lightness), this anchors the real S/L of
// the given hex, then derives the lighter/darker shades using the same S/L
// *offsets* GBSC's own palette uses between its shades, so the page/card/
// input/overlay hierarchy stays intact while the club's actual brand colour
// — not just its hue — comes through. e.g. Irish Sailing's Pantone 343
// (#115740, a deep green) can't be reproduced by hue rotation alone, since
// its own saturation/lightness are very different from GBSC's navy.
// Purely additive: existing clubs using bgHue are completely unaffected —
// this only runs when a club's CLUB_CONFIG sets bgColor.
function applyBgColor(hex){
  const {h,s,l}=_hexToHsl(hex);
  const clamp=v=>Math.max(0,Math.min(100,v));
  const navy      =_hslToHex(h, clamp(s),   clamp(l));
  const navyMid   =_hslToHex(h, clamp(s-4), clamp(l+9));
  const navyLt    =_hslToHex(h, clamp(s-9), clamp(l+15));
  const navyInput =_hslToHex(h, clamp(s),   clamp(l-2));
  const navyDark  =_hslToHex(h, clamp(s+6), clamp(l-5));
  const root=document.documentElement.style;
  root.setProperty('--navy', navy);
  root.setProperty('--navy-mid', navyMid);
  root.setProperty('--navy-lt', navyLt);
  root.setProperty('--navy-lt-rgb', hexToRgb(navyLt)); // keeps header/panel-header's rgba() blur in sync
  root.setProperty('--navy-input', navyInput);
  root.setProperty('--navy-dark', navyDark);
  root.setProperty('--card', navyMid);
  const themeColor=document.querySelector('meta[name="theme-color"]');
  if(themeColor) themeColor.content=navy;
  const veil=document.getElementById('appVeil');
  if(veil) veil.style.background=navyDark;
}

// ── Supabase ──────────────────────────────────────────────────
const SB_URL = _C.sbUrl || '';
const SB_KEY = _C.sbKey || '';
const SBH={'Content-Type':'application/json','apikey':SB_KEY,'Authorization':'Bearer '+SB_KEY};
async function sbFetch(path,opts={}){
  try{
    const r=await fetch(SB_URL+path,{headers:SBH,...opts});
    if(!r.ok){
      const err=await r.text();
      console.error('SB error',r.status,path,err);
      return {_err:'HTTP '+r.status+': '+err, _status:r.status};
    }
    if(r.status===204)return true;
    const t=await r.text();return t?JSON.parse(t):[];
  }catch(e){console.error('SB net',e);return null;}
}
// Explicit column lists for boats/settings — required, not just tidy: since
// migration 045, anon only has column-level (not table-level) SELECT on
// these tables, and Postgres's bare `select=*` default fails outright (401)
// rather than gracefully narrowing to the permitted columns.
// fleet_id is deliberately NOT in this base list — it only exists once
// migration 051 is applied, and unlike every other column here, its
// absence is common right now (checked live, 2026-08: RCYC/HYC/IS all
// predate it). Selecting a column PostgREST doesn't recognize fails the
// ENTIRE query (HTTP 400), not just that field — this broke the whole
// boat grid outright on those 3 clubs the moment fleet_id was added here.
// boatsSelect() below appends it only once SCHEMA_HAS_FLEETS (checked
// against schema_migrations at boot) confirms the column is actually there.
const BOATS_SELECT='id,name,icon,revolut_user,created_at,stripe_link,sail_number,photo_url,whatsapp,bow_offset_m';
function boatsSelect(){ return SCHEMA_HAS_FLEETS?BOATS_SELECT+',fleet_id':BOATS_SELECT; }
// Same reasoning as boatsSelect() — requires_sail_number (056) doesn't
// exist until after fleet_id (051) does, so it needs its own, later gate.
const FLEETS_SELECT_BASE='id,name,colour,sort_order,active';
function fleetsSelect(){ return SCHEMA_HAS_SAIL_NUMBER_REQ?FLEETS_SELECT_BASE+',requires_sail_number':FLEETS_SELECT_BASE; }
// rnli_revolut_user deliberately NOT in this select yet — added to the
// schema by migration 061, not applied on every club's DB yet. PostgREST
// 400s on an unknown column, which upstream callers here have no
// per-column fallback for — add it back only once 061 is confirmed live
// everywhere this select runs against (see SCHEMA_HAS_RNLI).
const SETTINGS_SELECT='id,stripe_link_member,stripe_link_student,stripe_link_visitor,'
  +'pre_race_window_hours,worldtides_key,ro_revolut_user,results_published_race_key,'
  +'updated_at,features,estella_url,logo_url,favicon_url,primary_color,ro_color,'
  +'start_lat,start_lng,wind_lat,wind_lng,tide_station,tide_odm_offset,'
  +'fee_full,fee_crew,fee_visitor,fee_student,fee_kid,visitor_max,crew_max_yrs,'
  +'noticeboard_url,results_url,hal_club,vapid_public_key';
async function sbEnsureBoat(b){
  // Upsert the boat — ignore duplicates so we don't overwrite existing config
  return sbFetch('/rest/v1/boats',{method:'POST',
    headers:{...SBH,'Prefer':'resolution=ignore-duplicates,return=minimal'},
    body:JSON.stringify({id:b.id,name:b.name,icon:b.icon})});
}
async function sbLoadBoatConfig(id){
  // Returns {revolut_user, whatsapp} or null if offline. PIN is never
  // fetched here — it's hashed server-side (migration 040) and checked via
  // sbRpc('verify_boat_pin', ...).
  const r=await sbFetch('/rest/v1/boats?id=eq.'+id+'&select=revolut_user,whatsapp');
  if(!r||!r.length) return null;
  return r[0];
}
async function sbSaveBoatConfig(id,fields){
  // fields: any subset of boats' non-sensitive columns (e.g. whatsapp).
  // pin/revolut_user are no longer anon-writable directly — see
  // sbRpc('change_boat_pin'/'set_boat_revolut_user').
  return sbFetch('/rest/v1/boats?id=eq.'+id,{
    method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify(fields)
  });
}
// Netlify functions that use club-specific keys (Stripe, service key, push)
// resolve the club from the hostname — on the shared host (racing.gbsc.ie
// ?club=hyc) that's the default club, GBSC, so name the club explicitly.
// Same reason drive-docs gets ?club=. The functions only ever use the named
// club's own keys (bare GBSC vars are default-club-only).
function _clubFnUrl(fn){ return '/.netlify/functions/'+fn+'?club='+encodeURIComponent(_C.slug||''); }
async function sbRpc(name,args){
  // Calls a Postgres RPC (SECURITY DEFINER function) — used for the PIN-gated
  // writes migration 040 moved out of direct anon UPDATE (boat/RO pins,
  // revolut_user, Stripe links). Returns the parsed JSON result (a bare
  // scalar for boolean-returning functions, an array of rows for
  // table-returning ones), or null on network failure / {_err} on HTTP error.
  return sbFetch('/rest/v1/rpc/'+name,{
    method:'POST',
    headers:{...SBH,'Prefer':'return=representation'},
    body:JSON.stringify(args)
  });
}
async function sbLoadClubSettings(){
  // Full query including migration-020 columns
  // rnli_revolut_user intentionally excluded here too — see the note on
  // SETTINGS_SELECT above. Read via its own dedicated fallback-tolerant
  // path once SCHEMA_HAS_RNLI is true, not folded into this all-or-nothing
  // select (a single unknown column here fails the whole request and
  // silently drops every other fullSelect-only field to the base-column
  // fallback below — confirmed live 2026-09-02, not a hypothetical).
  const fullSelect=
    'stripe_link_member,stripe_link_student,stripe_link_visitor,'
    +'pre_race_window_hours,estella_url,worldtides_key,ro_revolut_user,'
    +'results_published_race_key,features,sponsors,'
    +'logo_url,favicon_url,primary_color,ro_color,'
    +'start_lat,start_lng,wind_lat,wind_lng,'
    +'tide_station,tide_odm_offset,'
    +'fee_full,fee_crew,fee_visitor,fee_student,fee_kid,'
    +'visitor_max,crew_max_yrs,'
    +'noticeboard_url,results_url,hal_club,vapid_public_key';
    // ro_pin deliberately excluded — hashed + no longer anon-readable (migration 040);
    // use sbRpc('verify_ro_pin', ...) instead.
  let r=await sbFetch('/rest/v1/settings?id=eq.club&select='+fullSelect);
  if(r&&r._err){
    // Migration 020 likely not run yet — fall back to base columns so features still load
    console.warn('sbLoadClubSettings: extended columns missing, falling back (run migration 020)');
    r=await sbFetch('/rest/v1/settings?id=eq.club&select='
      +'stripe_link_member,stripe_link_student,stripe_link_visitor,'
      +'pre_race_window_hours,estella_url,worldtides_key,ro_revolut_user,'
      +'results_published_race_key,features');
  }
  if(!r||r._err) return null;
  if(!r.length) return null;
  return r[0];
}
async function sbSaveClubSettings(fields){
  // Upsert: insert the row if it doesn't exist, merge if it does
  return sbFetch('/rest/v1/settings',{
    method:'POST',
    headers:{...SBH,'Prefer':'resolution=merge-duplicates,return=minimal'},
    body:JSON.stringify({id:'club',...fields})
  });
}
async function sbLoadCrew(id){const r=await sbFetch('/rest/v1/crew?boat_id=eq.'+id+'&order=first.asc,last.asc');if(!r||r._err)return null;if(!r.length)return[];return r.map(x=>({id:x.id,first:x.first,last:x.last,type:x.type,isGuest:x.is_guest||false,joinYear:x.join_year,outings:x.outings,phone:x.phone||'',selected:x.selected||false,paid:false}));}
async function sbUpsertCrew(bid,p){return sbFetch('/rest/v1/crew?on_conflict=id',{method:'POST',headers:{...SBH,'Prefer':'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:p.id,boat_id:bid,first:p.first,last:p.last,type:p.type,is_guest:p.isGuest||false,join_year:p.joinYear||null,outings:p.outings||0,phone:p.phone||null,selected:p.selected||false})});}
async function sbSetCrewSelected(crewId,selected){return sbFetch('/rest/v1/crew?id=eq.'+crewId,{method:'PATCH',headers:{...SBH,'Prefer':'return=minimal'},body:JSON.stringify({selected})});}
async function sbDeleteCrew(id){return sbFetch('/rest/v1/crew?id=eq.'+id,{method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}});}
async function sbSaveRaceRecord(rec){
  // race_records is boat-scoped-per-day once 058 is applied — see
  // SCHEMA_HAS_DAY_SCOPED_PAYMENTS (app.js, checkSchemaCapabilities()).
  // rec always carries both race_key and race_date (autoSaveRaceRecord()/
  // fwSubmit()), so no caller changes needed for this branch.
  const conflictCols=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?'boat_id,race_date':'boat_id,race_key';
  return sbFetch('/rest/v1/race_records?on_conflict='+conflictCols,{method:'POST',headers:{...SBH,'Prefer':'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(rec)});
}
async function sbUpsertRacePayment(data){
  const conflictCols=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?'crew_id,race_date':'crew_id,race_key';
  return sbFetch('/rest/v1/race_payments?on_conflict='+conflictCols,{
    method:'POST',
    headers:{...SBH,'Prefer':'resolution=merge-duplicates,return=minimal'},
    body:JSON.stringify(data)
  });
}
async function sbDeleteRacePayment(crewId,raceKeyVal,raceDateVal){
  const col=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?'race_date':'race_key';
  const val=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?raceDateVal:raceKeyVal;
  return sbFetch('/rest/v1/race_payments?crew_id=eq.'+encodeURIComponent(crewId)+'&'+col+'=eq.'+encodeURIComponent(val),{
    method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}
  });
}
async function sbLoadRacePayments(boatId,raceKeyVal,raceDateVal){
  const col=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?'race_date':'race_key';
  const val=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?raceDateVal:raceKeyVal;
  return sbFetch('/rest/v1/race_payments?boat_id=eq.'+encodeURIComponent(boatId)+'&'+col+'=eq.'+encodeURIComponent(val));
}
async function sbLoadRaceAttendees(boatId,key){
  return sbFetch('/rest/v1/race_attendees?boat_id=eq.'+encodeURIComponent(boatId)+'&race_key=eq.'+encodeURIComponent(key));
}
async function sbUpsertRaceAttendee(boatId,key,raceName,raceDate,crewId){
  return sbFetch('/rest/v1/race_attendees?on_conflict=boat_id,race_key,crew_id',{
    method:'POST',
    headers:{...SBH,'Prefer':'resolution=ignore-duplicates,return=minimal'},
    body:JSON.stringify({boat_id:boatId,race_key:key,race_name:raceName,race_date:raceDate,crew_id:crewId})
  });
}
async function sbDeleteRaceAttendee(boatId,key,crewId){
  return sbFetch('/rest/v1/race_attendees?boat_id=eq.'+encodeURIComponent(boatId)+'&race_key=eq.'+encodeURIComponent(key)+'&crew_id=eq.'+encodeURIComponent(crewId),{
    method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}
  });
}
async function sbLoadRaceRecords(key,dayDate){
  const col=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?'race_date':'race_key';
  const val=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?dayDate:key;
  const r=await sbFetch('/rest/v1/race_records?'+col+'=eq.'+encodeURIComponent(val)+'&order=submitted_at.asc');
  return Array.isArray(r)?r:[];
}
// Save race record whenever payment state changes — keeps total_paid accurate
// even when payments are partially collected or reversed
function autoSaveRaceRecord(){
  const race=selectedRace||nextRace;
  if(!race||!currentBoat) return;
  const s=roster.filter(p=>p.selected);
  // Guests were previously excluded from what actually gets persisted here
  // — their $ shows in the live dashboard total (updateTotals() folds in
  // raceFeesGuests separately) but never made it into the saved snapshot,
  // so anything reading crew_snapshot later (the Payment Report) silently
  // under-reported the boat's real total and never listed them by name.
  // raceFeesGuests' own rows don't carry an isGuest field — tag it here.
  const g=raceFeesGuests||[];
  if(!s.length&&!g.length) return;
  const all=[...s,...g.map(p=>({...p,isGuest:true}))];
  const tot=all.reduce((a,p)=>a+fee(p),0);
  const paid=all.filter(p=>p.paid).reduce((a,p)=>a+fee(p),0);
  const byMethod={};
  all.filter(p=>p.paid).forEach(p=>{ const m=p.payMethod||'Unknown'; byMethod[m]=(byMethod[m]||0)+fee(p); });
  const settlement=[...new Set(all.filter(p=>p.paid).map(p=>p.payMethod).filter(Boolean))];
  sbSaveRaceRecord({
    boat_id:currentBoat.id,
    race_name:race.label,
    race_date:race.date.toISOString().split('T')[0],
    race_key:raceKey(race),
    crew_snapshot:all,
    total_due:tot,
    total_paid:paid,
    payment_methods:byMethod,
    settlement_methods:settlement
  });
}

// Increment visitor outings — called once when all crew transition to paid
function incrementVisitorOutings(){
  const s=roster.filter(p=>p.selected);
  const visitors=s.filter(p=>p.type==='visitor'&&!p._outingsIncremented);
  visitors.forEach(p=>{
    p._outingsIncremented=true;
    p.outings=(p.outings||0)+1;
    sbFetch('/rest/v1/crew?id=eq.'+p.id,{method:'PATCH',
      headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify({outings:p.outings})});
  });
  if(visitors.length) renderCrew();
}

async function sbRegisterBoat(boatId,race,sailNumber){
  const key=raceKey(race);
  const body={boat_id:boatId,race_key:key,race_name:race.label,race_date:race.date.toISOString().split('T')[0],registered_at:new Date().toISOString()};
  // Only sent once this club's DB has the column (migration 056) — sending
  // it regardless would 404/400 the whole registration on any club that
  // hasn't applied it yet, same reasoning as every other SCHEMA_HAS_* gate.
  if(SCHEMA_HAS_SAIL_NUMBER_REQ&&sailNumber) body.sail_number=sailNumber;
  try{
    const r=await fetch(SB_URL+'/rest/v1/registrations?on_conflict=boat_id,race_key',{
      method:'POST',
      headers:{...SBH,'Prefer':'resolution=merge-duplicates,return=minimal'},
      body:JSON.stringify(body)
    });
    if(!r.ok){
      const txt=await r.text();
      console.error('sbRegisterBoat failed',r.status,txt);
      toast('⚠ DB '+r.status+': '+txt.slice(0,120));
      return false;
    }
    return true;
  }catch(e){
    console.error('sbRegisterBoat net',e);
    toast('⚠ Network error — check connection');
    return false;
  }
}
// Some clubs have no "sign up for tonight" culture at all — every boat
// that exists is assumed to be racing. Rather than leaving those clubs
// with an empty Starting Line / no boats available to record a finish for
// until someone manually registers each one, this silently ensures every
// boat has a registrations row for the upcoming race whenever the app
// resolves one. ignore-duplicates (not merge, like sbRegisterBoat above)
// deliberately — this must never disturb a registration that's already
// there for any reason (a real sign-up, looking_for_crew set, etc.), only
// fill in the ones missing. Opt-in per club (FEAT.autoRegister, off by
// default) — a no-op for every club that uses explicit registration.
async function autoRegisterAllBoats(race){
  if(!FEAT.autoRegister||!race||!boats.length) return;
  // A fleet-tagged race only auto-registers that fleet's own boats — a
  // Cruisers boat has no business being registered for tonight's Ruffian
  // race just because it's chronologically "the next race." A race with
  // no fleet set (most clubs, always) still registers every boat, exactly
  // as before fleets existed.
  // Boats whose fleet requires a sail number are excluded — auto-register
  // has no way to collect one, so it must never create a silently-
  // incomplete registration nobody's prompted to fix. A race whose whole
  // fleet requires sail numbers correctly no-ops here entirely.
  const eligible=(race.fleetId?boats.filter(b=>b.fleetId===race.fleetId):boats)
    .filter(b=>!fleetRequiresSailNumber(b));
  if(!eligible.length) return;
  const key=raceKey(race);
  const rows=eligible.map(b=>({boat_id:b.id,race_key:key,race_name:race.label,race_date:race.date.toISOString().split('T')[0]}));
  const r=await sbFetch('/rest/v1/registrations?on_conflict=boat_id,race_key',{
    method:'POST',
    headers:{...SBH,'Prefer':'resolution=ignore-duplicates,return=minimal'},
    body:JSON.stringify(rows)
  });
  if(r&&r._err) console.error('autoRegisterAllBoats failed',r._err);
}
async function sbToggleLookingForCrew(boatId,race,value){
  const key=raceKey(race);
  try{
    const r=await fetch(SB_URL+'/rest/v1/registrations?boat_id=eq.'+boatId+'&race_key=eq.'+encodeURIComponent(key),{
      method:'PATCH',
      headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify({looking_for_crew:value})
    });
    return r.ok;
  }catch(e){ return false; }
}
async function sbUnregisterBoat(boatId,race){
  const key=raceKey(race);
  try{
    const r=await fetch(SB_URL+'/rest/v1/registrations?boat_id=eq.'+boatId+'&race_key=eq.'+key,{
      method:'DELETE',
      headers:{...SBH,'Prefer':'return=minimal'}
    });
    if(!r.ok){ const txt=await r.text(); console.error('sbUnregisterBoat',r.status,txt); return null; }
    return true;
  }catch(e){ return null; }
}
async function sbLoadRegistrations(race){
  const key=raceKey(race);
  try{
    const r=await fetch(SB_URL+'/rest/v1/registrations?race_key=eq.'+key,{headers:SBH});
    if(!r.ok){ return []; }
    const t=await r.text(); return t?JSON.parse(t):[];
  }catch(e){ return []; }
}
// Per-race courses (057) — the boat_ids of everyone registered for `race`,
// used to scope a course-change push to just that race's boats instead of
// broadcasting club-wide. Best-effort: an empty/failed lookup just means
// notifyPush() gets an empty boatIds array, which send-push.js already
// treats as "fall through to unscoped broadcast" rather than notifying
// nobody — see course_updated's TARGET_ROLES entry.
async function _pushCourseUpdateBoatIds(race){
  if(!race) return [];
  try{
    const regs=await sbLoadRegistrations(race);
    return (regs||[]).map(r=>r.boat_id).filter(Boolean);
  }catch(e){ return []; }
}
async function sbSaveCourse(course){
  // marks is [{id,rounding}] — must be sent as jsonb
  const payload={
    id: course.id,
    name: course.name,
    marks: course.marks,           // Supabase REST auto-serialises JS arrays/objects to jsonb
    wind_deg: course.windDeg,
    wind_dir: course.windDir,
    race_name: course.race_name||'',
    notes: course.notes||'',
    published_at: course.published_at,
    start_line_id: course.startLineId||'club',
    finish_line_id: course.finishLineId||'club',
    // Course card fields (RCYC) — null for traditional mark-builder courses
    course_number: course.courseNumber||null,
    rounds: course.rounds||null,
    // Laid Course fields — null for mark-builder / course-card courses
    course_type: course.courseType||null,
    laps: course.laps||null
  };
  // Only sent once the club's DB has the column (073) — see race_id below
  if(SCHEMA_HAS_LAID_START_OFFSET) payload.start_offset_pct=course.startOffsetPct||null;
  if(SCHEMA_HAS_LAID_SPREADER) payload.spreader=course.spreader||null;
  // Only sent once this club's DB has the column (migration 057) — sending
  // it regardless would 400 the whole save on any club that hasn't applied
  // it yet, same reasoning as every other SCHEMA_HAS_* gate.
  if(SCHEMA_HAS_PER_RACE_COURSES) payload.race_id=course.raceId||null;
  try{
    const r=await fetch(SB_URL+'/rest/v1/published_courses',{
      method:'POST',
      headers:{...SBH,'Prefer':'resolution=merge-duplicates,return=minimal','Content-Type':'application/json'},
      body:JSON.stringify(payload)
    });
    if(!r.ok){
      const txt=await r.text();
      console.error('sbSaveCourse failed',r.status,txt);
      toast('⚠ DB error: '+r.status+' — '+txt.slice(0,80));
      return false;
    }
    return true;
  }catch(e){
    console.error('sbSaveCourse net error',e);
    toast('⚠ Network error saving course');
    return false;
  }
}
// Normalise a raw published_courses row into the shape the rest of the
// app expects (marks/rounds may come back as a jsonb array or a JSON
// string) — extracted so sbLoadCourse() and sbLoadCourseForRace() share
// one implementation instead of drifting apart.
function _normalizeCourseRow(row){
  let marks=row.marks||[];
  if(typeof marks==='string'){try{marks=JSON.parse(marks);}catch(e){marks=[];}}
  let rounds=row.rounds||null;
  if(typeof rounds==='string'){try{rounds=JSON.parse(rounds);}catch(e){rounds=null;}}
  return{
    id: row.id,
    name: row.name,
    marks,
    windDeg: row.wind_deg,
    windDir: row.wind_dir,
    race_name: row.race_name,
    notes: row.notes||'',
    published_at: row.published_at,
    startLineId: row.start_line_id||'club',
    finishLineId: row.finish_line_id||'club',
    courseNumber: row.course_number||null,
    rounds,
    courseType: row.course_type||null,
    laps: row.laps||null,
    startOffsetPct: row.start_offset_pct||null,
    spreader: !!row.spreader
  };
}
async function sbLoadCourse(){
  const r=await sbFetch('/rest/v1/published_courses?id=eq.current&limit=1');
  return (r&&r.length)?_normalizeCourseRow(r[0]):null;
}
// Per-race courses (057) — loads the specific race's own published course
// ('race_<id>') instead of the club-wide 'current' singleton. Falls back
// to sbLoadCourse() whenever the flag's off or there's no race to scope
// by, so this is a pure additive capability, never a behavior change for
// anything that doesn't call it.
async function sbLoadCourseForRace(race){
  if(!SCHEMA_HAS_PER_RACE_COURSES||!race) return sbLoadCourse();
  const r=await sbFetch('/rest/v1/published_courses?id=eq.'+encodeURIComponent('race_'+race.id)+'&limit=1');
  return (r&&r.length)?_normalizeCourseRow(r[0]):null;
}

// ── Skipper declarations (RCYC feature) ──────────────────────────────────────
async function sbLoadDeclaration(boatId, season){
  const r=await sbFetch('/rest/v1/skipper_declarations?boat_id=eq.'+boatId+'&season=eq.'+season+'&limit=1');
  if(!r||!r.length) return null;
  return r[0];
}
async function sbSaveDeclaration(boatId, skipperName, season){
  return sbFetch('/rest/v1/skipper_declarations?on_conflict=boat_id,season',{
    method:'POST',
    headers:{...SBH,'Prefer':'resolution=merge-duplicates,return=minimal'},
    body:JSON.stringify({
      boat_id:boatId, skipper_name:skipperName, season,
      read_sis:true, read_rrs:true, read_safety:true, accept_responsibility:true,
      declared_at:new Date().toISOString()
    })
  });
}

// ── Course card (RCYC feature) ────────────────────────────────────────────────
async function sbLoadCourseCard(){
  const r=await sbFetch('/rest/v1/course_card_courses?order=number.asc');
  if(!r||r._err) return [];
  return r;
}

// ── Series fees (RCYC feature) ────────────────────────────────────────────────
async function sbLoadSeriesFees(boatId, season){
  const r=await sbFetch('/rest/v1/series_fees?boat_id=eq.'+boatId+'&season=eq.'+season+'&order=paid_at.asc');
  if(!r||r._err) return [];
  return r;
}
async function sbSaveSeriesFee(boatId, seriesName, season, amount, method, notes){
  return sbFetch('/rest/v1/series_fees',{
    method:'POST',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({boat_id:boatId,series_name:seriesName,season,amount,method,notes:notes||null,paid_at:new Date().toISOString()})
  });
}
async function sbDeleteSeriesFee(id){
  return sbFetch('/rest/v1/series_fees?id=eq.'+id,{method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}});
}
function setSyncStatus(s){const el=document.getElementById('syncStatus');if(!el)return;if(s==='syncing'){el.textContent='⏳';el.style.color='var(--gold)';}else if(s==='ok'){el.textContent='☁';el.style.color='var(--success)';setTimeout(()=>{el.textContent='';},3000);}else{el.textContent='⚠';el.style.color='var(--warn)';}}

// ═══════════════════════════════════════════════════════════════
// MARKS DATA  (from GBSC Sailing Instructions 2026, Appendix A)
// ═══════════════════════════════════════════════════════════════
let MARKS = [
  {id:'BR', name:'Black Rock',         lat:53+(14.001/60), lng:-(9+(6.547/60)),  colour:'#e63946', desc:'Channel Red'},
  {id:'C',  name:'Cockle',             lat:53+(14.537/60), lng:-(9+(1.886/60)),  colour:'#f4a261', desc:'Club Orange'},
  {id:'D',  name:'Dillisk',            lat:53+(14.665/60), lng:-(8+(59.991/60)), colour:'#f4a261', desc:'Club Orange'},
  {id:'K',  name:'Kilcolgan Pt',       lat:53+(13.320/60), lng:-(9+(3.850/60)),  colour:'#f4a261', desc:'Club Orange'},
  {id:'L',  name:'Leverets',           lat:53+(15.333/60), lng:-(9+(1.890/60)),  colour:'#f0f4f8', desc:'Lighthouse B/W'},
  {id:'MN', name:'Mutton New',         lat:53+(15.179/60), lng:-(9+(2.500/60)),  colour:'#e63946', desc:'Channel Red'},
  {id:'O',  name:'Oranmore',           lat:53+(15.429/60), lng:-(8+(59.203/60)), colour:'#f4a261', desc:'Club Orange'},
  {id:'OF', name:'Mutton Outfall',        lat:53+(14.962/60), lng:-(9+(3.308/60)),  colour:'#f4b942', desc:'Warning Yellow'},
  {id:'S',  name:'Salthill',           lat:53+(14.873/60), lng:-(9+(5.447/60)),  colour:'#f4a261', desc:'Club Orange'},
  {id:'T',  name:'Tawin',              lat:53+(14.301/60), lng:-(9+(4.259/60)),  colour:'#2dc653', desc:'Channel Green'},
  {id:'TR', name:'Trout',              lat:53+(15.026/60), lng:-(9+(1.109/60)),  colour:'#f4a261', desc:'Club Orange'},
  {id:'WM', name:'W. Margaretta',      lat:53+(13.673/60), lng:-(9+(5.978/60)),  colour:'#2dc653', desc:'Channel Green'},
];
// ── Named start / finish lines ────────────────────────────────────────────
// Each line is defined by two endpoints: lat1/lng1 = pin end,
// lat2/lng2 = committee boat / outer mark end. The real set comes from the
// club's start_finish_lines table (loadLines()). A club with none gets a
// single club-neutral line at its own start position — this used to be
// GBSC's own lines (committee-boat end in Galway Bay, Ballyvaughan, Galway
// Docks), which put another club's "start" halfway across Ireland: HYC's
// Course Builder measured its first and last legs as ~52nm.
function _fallbackLines(){
  const lat=_C.startLat!=null?_C.startLat:53+(14.5687/60); // GBSC's pin only if the club has no start at all
  const lng=_C.startLng!=null?_C.startLng:-(8+(58.6148/60));
  return [{ id:'club', name:'Club Start/Finish', lat1:lat, lng1:lng, lat2:lat, lng2:lng, isDefault:true, isActive:true }];
}
let LINES=_fallbackLines();
// Unknown/missing id (e.g. a course saved with the generic 'club' at a club
// whose lines have their own ids) -> the club's default line, else the first
function getLineById(id){ return LINES.find(l=>l.id===id)||LINES.find(l=>l.isDefault)||LINES[0]; }
function lineMidpoint(l){ return {lat:(l.lat1+l.lat2)/2, lng:(l.lng1+l.lng2)/2}; }

// ═══════════════════════════════════════════════════════════════
// MAP TILE BACKGROUND
// ═══════════════════════════════════════════════════════════════
let mapTileMode=(()=>{try{return localStorage.getItem('mapTileMode')||'off';}catch(e){return 'off';}})();
function toggleMapMode(){
  mapTileMode=mapTileMode==='off'?'satellite':'off';
  try{localStorage.setItem('mapTileMode',mapTileMode);}catch(e){}
  renderCourseDiagram();
}
function buildSatTiles(refLat,refLng,cosLat,scale,ox,oy,W,H){
  const z=13;
  // Inverse projection: SVG px → lat/lng
  const s2g=(sx,sy)=>({lng:(sx-ox)/scale/cosLat+refLng, lat:-((sy-oy)/scale)+refLat});
  const tl=s2g(0,0), br=s2g(W,H);
  // Tile index helpers
  const lngToTX=lng=>Math.floor((lng+180)/360*Math.pow(2,z));
  const latToTY=lat=>{const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*Math.pow(2,z));};
  const txToLng=tx=>tx/Math.pow(2,z)*360-180;
  const tyToLat=ty=>{const n=Math.PI*(1-2*ty/Math.pow(2,z));return 180/Math.PI*Math.atan((Math.exp(n)-Math.exp(-n))/2);};
  const tx0=lngToTX(tl.lng)-1, tx1=lngToTX(br.lng)+1;
  const ty0=latToTY(tl.lat)-1, ty1=latToTY(br.lat)+1;
  // Forward projection: lat/lng → SVG px
  const g2s=(lat,lng)=>({x:(lng-refLng)*cosLat*scale+ox, y:-(lat-refLat)*scale+oy});
  const parts=[];
  for(let tx=tx0;tx<=tx1;tx++){
    for(let ty=ty0;ty<=ty1;ty++){
      const lng0=txToLng(tx),lng1=txToLng(tx+1);
      const lat0=tyToLat(ty),lat1=tyToLat(ty+1); // lat0 > lat1 (top > bottom)
      const p0=g2s(lat0,lng0),p1=g2s(lat1,lng1);
      const url=`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`;
      parts.push(`<image href="${url}" x="${p0.x.toFixed(1)}" y="${p0.y.toFixed(1)}" width="${(p1.x-p0.x).toFixed(1)}" height="${(p1.y-p0.y).toFixed(1)}" preserveAspectRatio="none"/>`);
    }
  }
  // Semi-transparent dark overlay so marks stay readable
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="rgba(3,10,28,0.45)"/>`);
  return parts;
}

// ═══════════════════════════════════════════════════════════════
// CONSTANTS & STATE
// ═══════════════════════════════════════════════════════════════
// Fees/limits start with env-var or hard-coded defaults; overwritten from DB
// after settings load (see loadClubSettings below). RO PIN is NOT loaded
// here — it's hashed server-side (migration 040) and verified via
// sbRpc('verify_ro_pin', ...) in checkPin(), never held as a comparable
// plaintext value in JS.
let FEES=Object.assign({full:4,crew:4,visitor:10,student:5,kid:0}, _C.fees||{});
let VISITOR_MAX=_C.visitorMax||6;
let CREW_MAX_YRS=_C.crewMaxYrs||2;
const CY=new Date().getFullYear();

// ── Per-club feature flags ────────────────────────────────────────────────────
// Sourced from window.CLUB.features; safe defaults preserve existing GBSC behaviour.
// Behaviour flags — env var sets the initial value; DB overrides via applyAllFeatureVisibility().
const FEAT={
  feeModel:     (_C.features&&_C.features.feeModel)||'per-race',  // 'per-race' | 'per-series'
  declaration:  !!(_C.features&&_C.features.declaration),         // true = skipper declaration gate
  courseCard:   !!(_C.features&&_C.features.courseCard),          // true = RO course card picker
  autoRegister: !!(_C.features&&_C.features.autoRegister),        // true = every boat auto-registers for the next race, no sign-up needed
  livePortWeather: !!(_C.features&&_C.features.livePortWeather),  // true = show live Port of Galway station data (GBSC-only hardware)
  feeWizard: !!(_C.features&&_C.features.feeWizard),               // true = guided declare/collect/review/submit flow replaces the passive Race Fees panel (GBSC-only, needs SCHEMA_HAS_DAY_SCOPED_PAYMENTS too)
  rnli: !!(_C.features&&_C.features.rnli),                         // true = crew-level RNLI contribution tiles (GBSC-only, needs SCHEMA_HAS_RNLI too)
  orcRatings: !!(_C.features&&_C.features.orcRatings),             // true = each boat's ORC certificate (GPH, ToT) in Handicaps and the boat card
};

// Map from feature key → tile element IDs that applyAllFeatureVisibility() shows/hides.
// A key can map to multiple tiles (e.g. 'feeStatements' controls both the RO and skipper tiles).
const FEAT_TILE_MAP={
  // RO tiles
  safetyOversight:['tile-ro-safetyOversight'],
  startTimer:     ['tile-ro-startTimer'],
  halsail:        ['tile-ro-halsail'],
  paymentReport:  ['tile-ro-paymentReport'],
  marksManager:   ['tile-ro-marksManager'],
  fleetsManager:  ['tile-ro-fleetsManager'],
  areasManager:   ['tile-ro-areasManager'],
  publishResults: ['tile-ro-publishResults'],
  usageStats:     ['tile-ro-usageStats'],
  feeStatements:  ['tile-ro-feeStatements','tile-sk-feeHistory'],
  viewCourse:     ['tile-ro-viewCourse'],
  registrations:  ['tile-ro-registrations'],
  protests:       ['tile-ro-protests'],
  boatMgmt:       ['tile-ro-boatMgmt'],
  clubSettings:   ['tile-ro-clubSettings'],
  raceSchedule:   ['tile-ro-raceSchedule'],
  startSequence:  ['tile-ro-startSequence','tile-pub-startSequence','tile-sk-startSequence'],
  raceTracker:    ['tile-ro-raceTracker','tile-pub-raceTracker','tile-sk-raceTracker'],
  finishRecording:['tile-ro-finishRecording'],
  // Skipper tiles
  crew:           ['tile-sk-crew'],
  fees:           ['tile-sk-fees'],
  protest:        ['tile-sk-protest'],
  boatSettings:   ['tile-sk-settings'],
  feeHistory:     ['tile-sk-feeHistory'],
  // Public tiles
  selfPay:        ['tile-pub-selfPay'],
  weather:        ['tile-pub-weather'],
  calendar:       ['tile-pub-calendar'],
  documents:      ['tile-pub-documents'],
  results:        ['tile-pub-results'],
  crewWanted:     ['tile-sk-crewWanted','tile-pub-crewWanted'],
  crewAvailable:  ['tile-sk-crewAvailable','tile-pub-crewAvailable'],
  crewTurnout:    ['tile-sk-crewTurnout','tile-pub-crewTurnout'],
  newSailors:     ['tile-pub-newSailors'],
  handicaps:      ['tile-pub-handicaps','tile-sk-handicaps','tile-ro-handicaps'],
  rnli:           ['tile-pub-rnli','tile-sk-rnli','tile-ro-rnli'],
  // Additive-only tiles (hidden by default, DB turns them on)
  courseCard:     ['roCourseCardTile'],
};

// Default visibility for each tile-mapped feature (true=shown, false=hidden by default).
// DB features column overrides these at startup via applyAllFeatureVisibility().
const FEAT_DEFAULTS={
  startTimer:true, halsail:true, paymentReport:true, marksManager:true,
  fleetsManager:true, areasManager:true,
  publishResults:true, usageStats:true, feeStatements:true, viewCourse:true,
  registrations:true, protests:true, boatMgmt:true, clubSettings:true,
  raceSchedule:true, startSequence:true, finishRecording:true, safetyOversight:true,
  raceTracker:false, // experimental — off by default, RO opts the club in first (Features panel)
  courseCard:false,
  autoRegister:false, // opt-in — most clubs use explicit registration and must stay unaffected
  livePortWeather:false, // opt-in — GBSC-only hardware (Galway Port buoy); other clubs must stay unaffected
  feeWizard:false, // opt-in — GBSC-only, needs migration 058 applied too; other clubs must stay unaffected
  rnli:false, // opt-in — GBSC-only, needs migration 061 applied too; other clubs must stay unaffected
  crewTurnout:false, // opt-in — publicly ranks named crew by races attended; a club must choose this, not inherit it
  orcRatings:false, // opt-in — only clubs scoring (or wanting to show) ORC
  crew:true, fees:true, protest:true, boatSettings:true, feeHistory:true,
  selfPay:true, weather:true, calendar:true, documents:true, results:true,
  crewWanted:true, crewAvailable:true, newSailors:true, handicaps:true,
};
// Feature catalog for the admin panel UI (rendered by renderFeaturesPanel).
const FEAT_CATALOG=[
  {key:'feeModel',     label:'Fee Model',               type:'select', options:['per-race','per-series'], group:'Behaviour'},
  {key:'declaration',  label:'Skipper Declaration Gate', type:'bool',                                     group:'Behaviour'},
  {key:'autoRegister', label:'Auto-Register All Boats — no sign-up, every boat is assumed racing', type:'bool', group:'Behaviour'},
  {key:'livePortWeather', label:'Live Port of Galway Weather (Race Weather tab)', type:'bool', group:'Behaviour'},
  {key:'feeWizard', label:'Guided Fee Wizard — declare crew, collect funds, review, submit', type:'bool', group:'Behaviour'},
  {key:'rnli', label:'RNLI Contributions — crew-level donate flow (Stripe)', type:'bool', group:'Behaviour'},
  {key:'orcRatings', label:'ORC Ratings — each boat\'s ORC certificate (GPH, ToT) in Handicaps and the boat card', type:'bool', group:'Behaviour'},
  {key:'resultsSource', label:'Results Source — where the Results tab gets its standings', type:'select', group:'Behaviour',
    options:[{value:'halsail',label:'Halsail'},{value:'sailscoring',label:'Sail Scoring'},{value:'none',label:'None (club website link only)'}]},
  {key:'safetyOversight',label:'Safety Oversight — pre-launch dynamic risk assessment', type:'bool', group:'RO Tiles'},
  {key:'viewCourse',     label:'View / Publish Course', type:'bool', group:'RO Tiles'},
  {key:'courseCard',     label:'Course Card Picker',    type:'bool', group:'RO Tiles'},
  {key:'registrations',  label:'Registrations',         type:'bool', group:'RO Tiles'},
  {key:'protests',       label:'Protests',              type:'bool', group:'RO Tiles'},
  {key:'boatMgmt',       label:'Boat Management',       type:'bool', group:'RO Tiles'},
  {key:'clubSettings',   label:'Club Settings',         type:'bool', group:'RO Tiles'},
  {key:'raceSchedule',   label:'Race Schedule',         type:'bool', group:'RO Tiles'},
  {key:'usageStats',     label:'Usage Stats',           type:'bool', group:'RO Tiles'},
  {key:'startTimer',     label:'Start Timer',           type:'bool', group:'RO Tiles'},
  {key:'halsail',        label:'Halsail',               type:'bool', group:'RO Tiles'},
  {key:'publishResults', label:'Publish Results',       type:'bool', group:'RO Tiles'},
  {key:'feeStatements',  label:'Fee Statements',        type:'bool', group:'RO Tiles'},
  {key:'paymentReport',  label:'Payment Report',        type:'bool', group:'RO Tiles'},
  {key:'marksManager',   label:'Marks Manager',         type:'bool', group:'RO Tiles'},
  {key:'fleetsManager',  label:'Fleets Manager',        type:'bool', group:'RO Tiles'},
  {key:'areasManager',   label:'Areas Manager',         type:'bool', group:'RO Tiles'},
  {key:'startSequence',  label:'Start Sequence',        type:'bool', group:'RO Tiles'},
  {key:'raceTracker',    label:'Race Tracker (experimental — live GPS)', type:'bool', group:'RO Tiles'},
  {key:'finishRecording',label:'Finish Recording',      type:'bool', group:'RO Tiles'},
  {key:'crew',         label:'Crew Roster',   type:'bool', group:'Skipper Tiles'},
  {key:'fees',         label:'Fees',          type:'bool', group:'Skipper Tiles'},
  {key:'protest',      label:'Protest',       type:'bool', group:'Skipper Tiles'},
  {key:'boatSettings', label:'Boat Settings', type:'bool', group:'Skipper Tiles'},
  {key:'feeHistory',   label:'Fee History',   type:'bool', group:'Skipper Tiles'},
  {key:'selfPay',    label:'Self Pay',    type:'bool', group:'Public Tiles'},
  {key:'weather',    label:'Weather',     type:'bool', group:'Public Tiles'},
  {key:'calendar',   label:'Calendar',    type:'bool', group:'Public Tiles'},
  {key:'documents',  label:'Documents',   type:'bool', group:'Public Tiles'},
  {key:'results',    label:'Results',     type:'bool', group:'Public Tiles'},
  {key:'crewWanted',    label:'Crew Wanted',    type:'bool', group:'Public Tiles'},
  {key:'crewAvailable', label:'Available Crew',  type:'bool', group:'Public Tiles'},
  {key:'crewTurnout',   label:'Crew Turnout Leaderboard — publicly ranks named crew by races attended this season', type:'bool', group:'Public Tiles'},
  {key:'newSailors',    label:'New Sailors CTA', type:'bool', group:'Public Tiles'},
  {key:'handicaps',     label:'Handicaps (ECHO/IRC)', type:'bool', group:'Public Tiles'},
];
function liftVeil(){
  const v=document.getElementById('appVeil');
  if(!v||v.dataset.lifted) return;
  v.dataset.lifted='1';
  v.style.opacity='0';
  setTimeout(()=>v.remove(),300);
}

// Apply any locally-cached features RIGHT NOW (synchronous — no DB wait, no race condition).
// This ensures tiles are hidden/shown correctly even before loadClubSettings() resolves.
// Lifts the startup veil once branding + feature flags are in place.
(function applyLocalFeatures(){
  try{
    const f=JSON.parse(localStorage.getItem('__features__')||'null');
    if(!f||typeof f!=='object'){ liftVeil(); return; }
    Object.keys(FEAT_TILE_MAP).forEach(key=>{
      if(f[key]===undefined) return;
      const on=!!f[key];
      FEAT_TILE_MAP[key].forEach(id=>{
        const el=document.getElementById(id);
        if(el) el.style.display=on?'':'none';
      });
    });
    if(f.feeModel!==undefined) FEAT.feeModel=f.feeModel;
    if(f.declaration!==undefined) FEAT.declaration=!!f.declaration;
    if(f.courseCard!==undefined) FEAT.courseCard=!!f.courseCard;
    if(f.autoRegister!==undefined) FEAT.autoRegister=!!f.autoRegister;
    if(f.livePortWeather!==undefined) FEAT.livePortWeather=!!f.livePortWeather;
    if(f.feeWizard!==undefined) FEAT.feeWizard=!!f.feeWizard;
    if(f.rnli!==undefined) FEAT.rnli=!!f.rnli;
    if(f.orcRatings!==undefined) FEAT.orcRatings=!!f.orcRatings;
  }catch(e){}
  liftVeil();
})();

// Convenience: document links for the declaration form (RCYC-specific)
const DECL_DOCS=Object.assign(
  {sis:'',rrs:'https://www.racingrulesofsailing.org/',safety:''},
  _C.declarationDocs||{}
);

let boats=[], fleets=[], raceAreas=[], currentBoat=null, isRO=false, isGuest=false, currentSessionId=null;
// Club Admin login (migration 071) — isRO is also true for it (same dashboard
// tab, RO-level data access); isAdmin switches the tiles to the admin set.
let isAdmin=false;

// Whether THIS club's DB actually has migrations 051-056 applied yet —
// checked once on boot so write payloads can omit a column PostgREST
// doesn't recognize instead of a request failing outright (PGRST204
// "column not found"). activeFleets().length>0 is NOT a safe proxy for
// this: a club can have 051 applied with zero fleets configured (every
// no-fleet club that's current on migrations, e.g. GBSC) — that's exactly
// as unconfigured-looking as a club that hasn't run 051 at all, but the
// first needs fleet_id:null actually sent (harmless, correct) while the
// second needs the key omitted entirely (or the request 400s). Real,
// live bug found 2026-08-07: saveRace()/roArmStart() sent fleet_id/
// sequence_mins unconditionally the moment this code shipped, before
// RCYC/HYC/IS had caught up on the migration — confirmed live against
// RCYC's actual un-migrated races table before this fix. Every table/
// column added since (race_days, race_areas, requires_sail_number,
// registrations.sail_number) gets the exact same treatment from the start.
let SCHEMA_HAS_FLEETS=false, SCHEMA_HAS_SEQUENCE_MINS=false, SCHEMA_HAS_RACE_FLEET=false,
    SCHEMA_HAS_RACE_DAYS=false, SCHEMA_HAS_RACE_AREAS=false, SCHEMA_HAS_SAIL_NUMBER_REQ=false,
    SCHEMA_HAS_PER_RACE_COURSES=false, SCHEMA_HAS_DAY_SCOPED_PAYMENTS=false,
    SCHEMA_HAS_PROTEST_ARCHIVE=false, SCHEMA_HAS_RNLI=false, SCHEMA_HAS_RNLI_BASE=false,
    SCHEMA_HAS_COURSE_TEMPLATES=false, SCHEMA_HAS_POSITION_ACCURACY=false,
    SCHEMA_HAS_RACING_CANCELLED=false, SCHEMA_HAS_BOAT_INFO=false, SCHEMA_HAS_RO_PROTEST=false, SCHEMA_HAS_HAL_API_KEY=false, SCHEMA_HAS_BRANDING=false, SCHEMA_HAS_LAID_START_OFFSET=false, SCHEMA_HAS_LAID_SPREADER=false, SCHEMA_HAS_SS_API_KEY=false, SCHEMA_HAS_STRIPE_WEBHOOK_SECRET=false, SCHEMA_HAS_RACE_DAY_SAFETY=false;
async function checkSchemaCapabilities(){
  const rows=await sbFetch('/rest/v1/schema_migrations?filename=in.(051_fleets.sql,052_race_starts_sequence_length.sql,053_races_fleet.sql,054_race_days.sql,055_race_areas.sql,056_registration_sail_number.sql,057_published_courses_per_race.sql,058_day_scoped_race_payments.sql,059_protest_archive.sql,061_rnli_contributions.sql,062_rnli_base_amount.sql,063_course_templates.sql,064_position_accuracy.sql,065_racing_cancelled.sql,066_boat_info.sql,067_ro_protest.sql,068_hal_api_key.sql,070_club_branding.sql,073_laid_start_offset.sql,074_laid_spreader.sql,069_ss_api_key.sql,081_stripe_webhook_secret.sql,082_race_day_safety.sql)&select=filename');
  if(!Array.isArray(rows)) return;
  const names=new Set(rows.map(r=>r.filename));
  SCHEMA_HAS_FLEETS=names.has('051_fleets.sql');
  SCHEMA_HAS_SEQUENCE_MINS=names.has('052_race_starts_sequence_length.sql');
  SCHEMA_HAS_RACE_FLEET=names.has('053_races_fleet.sql');
  SCHEMA_HAS_RACE_DAYS=names.has('054_race_days.sql');
  SCHEMA_HAS_RACE_AREAS=names.has('055_race_areas.sql');
  SCHEMA_HAS_SAIL_NUMBER_REQ=names.has('056_registration_sail_number.sql');
  SCHEMA_HAS_PER_RACE_COURSES=names.has('057_published_courses_per_race.sql');
  // Fee/payment identity (race_records/self_payments/race_payments) moves
  // from per-race to per-day once 058 is applied — see the migration file
  // for why (crews pay once per day regardless of race count). Nothing
  // reads this flag yet; it's wired up incrementally in the stages after.
  SCHEMA_HAS_DAY_SCOPED_PAYMENTS=names.has('058_day_scoped_race_payments.sql');
  SCHEMA_HAS_PROTEST_ARCHIVE=names.has('059_protest_archive.sql');
  SCHEMA_HAS_RNLI=names.has('061_rnli_contributions.sql');
  SCHEMA_HAS_RNLI_BASE=names.has('062_rnli_base_amount.sql');
  SCHEMA_HAS_COURSE_TEMPLATES=names.has('063_course_templates.sql');
  SCHEMA_HAS_POSITION_ACCURACY=names.has('064_position_accuracy.sql');
  SCHEMA_HAS_RACING_CANCELLED=names.has('065_racing_cancelled.sql');
  SCHEMA_HAS_BOAT_INFO=names.has('066_boat_info.sql');
  SCHEMA_HAS_RO_PROTEST=names.has('067_ro_protest.sql');
  SCHEMA_HAS_HAL_API_KEY=names.has('068_hal_api_key.sql');
  SCHEMA_HAS_STRIPE_WEBHOOK_SECRET=names.has('081_stripe_webhook_secret.sql');
  SCHEMA_HAS_BRANDING=names.has('070_club_branding.sql');
  SCHEMA_HAS_LAID_START_OFFSET=names.has('073_laid_start_offset.sql');
  SCHEMA_HAS_LAID_SPREADER=names.has('074_laid_spreader.sql');
  SCHEMA_HAS_SS_API_KEY=names.has('069_ss_api_key.sql');
  SCHEMA_HAS_RACE_DAY_SAFETY=names.has('082_race_day_safety.sql');
  // Hide the Fleets Manager's "requires sail number" checkbox outright on
  // any club that hasn't applied 056 — submitAddFleet() won't send the
  // field either way, but showing a control with no effect is confusing.
  const rsWrap=document.getElementById('fl-requires-sail-wrap');
  if(rsWrap) rsWrap.style.display=SCHEMA_HAS_SAIL_NUMBER_REQ?'flex':'none';
  // Same reasoning — no course_templates table means the button has
  // nothing to do, so hide it rather than let it fail on tap.
  const ctBtn=document.getElementById('courseTemplatesBtn');
  if(ctBtn) ctBtn.style.display=SCHEMA_HAS_COURSE_TEMPLATES?'':'none';
  const biTile=document.getElementById('tile-sk-boatInfo');
  if(biTile) biTile.style.display=SCHEMA_HAS_BOAT_INFO?'':'none';
  const roProtestBtn=document.getElementById('ro-file-protest-btn');
  if(roProtestBtn) roProtestBtn.style.display=SCHEMA_HAS_RO_PROTEST?'':'none';
  const halKeyWrap=document.getElementById('ro-hal-api-key-wrap');
  if(halKeyWrap) halKeyWrap.style.display=SCHEMA_HAS_HAL_API_KEY?'block':'none';
  const whsecWrap=document.getElementById('ro-stripe-whsec-wrap');
  if(whsecWrap) whsecWrap.style.display=SCHEMA_HAS_STRIPE_WEBHOOK_SECRET?'block':'none';
  const brandWrap=document.getElementById('ro-branding-wrap');
  if(brandWrap) brandWrap.style.display=SCHEMA_HAS_BRANDING?'block':'none';
}
let roster=[], allRaces=[], selectedRace=null, nextRace=null, cancelledTodayRace=null;
let editingId=null, pnId=null, pnMethod=null;
let forecastWindDeg=null;
let courseMarks=[];
let publishedCourse=null;
// Per-race courses (migration 057) — _roCourseRace is which race the RO is
// currently building/publishing a course FOR (RO-side only; deliberately
// not selectedRace, which is always null for RO sessions — see saveDraft()/
// publishCourse()). myResolvedRace is the boat-side counterpart: which race
// loadAndDrawCourseForBoat() resolved the currently-displayed course to.
// Both stay null (and everything behaves exactly as today) on any club/
// session that hasn't applied 057 or has no fleet-tagged races.
let _roCourseRace=null;
let myResolvedRace=null;
// Same idea as _roCourseRace, independent state — which race the RO's
// Registrations panel is currently scoped to. null (the default) means
// "whatever nextRace resolves to", same as before this picker existed.
let _roRegsRace=null;
// Which race a Race Committee protest (RRS 60.2/60.3, openRoProtestSheet())
// is being filed against — deliberately not selectedRace, which is always
// null for RO sessions (see submitProtest()'s ro_protest branch).
let _roProtestRace=null;
let selectedStartLineId='club';   // id from LINES[]
let selectedFinishLineId='club';  // can differ for destination-finish races
// Laid Course — RO picks a course SHAPE instead of fixed marks, for races
// where marks are laid on the day with no known coordinates.
let _laidCourseMode=false;
let _laidCourseType=null;   // 'windward_leeward' | 'triangle' | 'trapezoid'
let _laidCourseLaps=1;
// Windward-leeward start/finish line: null = below the leeward mark (the
// default), else that % of the way from leeward to windward (migration 073)
let _laidStartPct=null;
// Windward-leeward spreader (offset) mark at the windward end (migration 074)
let _laidSpreader=false;
const LAID_COURSE_LABELS={windward_leeward:'Windward-Leeward',triangle:'Triangle',trapezoid:'Trapezoid'};
let registeredBoatIds=new Set(); // boat IDs registered for the next race — used by the pre-login boat picker grid, always nextRace-scoped
let mySelectedRaceRegistered=false; // is currentBoat registered for `selectedRace` specifically — the skipper dashboard's own race dropdown can point at a different (often past) race than nextRace
let lookingForCrew=false;        // whether currentBoat is looking for crew for nextRace
let roDashRegsCount=0, roDashProtestsCount=0, roDashCoursePublished=false;

// ═══════════════════════════════════════════════════════════════
// RACE SCHEDULE — loaded from DB (races table)
// ═══════════════════════════════════════════════════════════════
// allRaces and nextRace are populated by loadRaceSchedule() (DB) or buildAllRaces() (GBSC fallback).

async function loadRaceSchedule(){
  const rows=await sbFetch('/rest/v1/races?active=eq.true&order=race_date.asc,sort_order.asc');
  if(!rows||rows._err||!rows.length){
    console.warn('Could not load race schedule from DB');
    return;
  }
  allRaces=rows.map(r=>{
    // dublinInstant() (defined below) — NOT the viewer's own local time.
    // See its own comment for the live bug this fixes.
    const d=dublinInstant(r.race_date, r.start_hour||19, r.start_min||0);
    return {id:r.id, label:r.label, date:d, series:r.series||'',
      protestDeadline: r.protest_deadline?new Date(r.protest_deadline):null,
      automated: !!r.automated, fleetId: r.fleet_id||null, raceDayId: r.race_day_id||null,
      // Synced from Sail Scoring (ss-sync.js, migration 079)
      ssRaceId: r.ss_race_id||null, ssSeriesId: r.ss_series_id||null};
  });
  // The query above only orders by race_date+sort_order — sort_order
  // defaults to 99 for every race, so it's not a reliable tie-breaker
  // for which of two same-day races actually starts first. Re-sort by
  // the full date+time so getNextRace()'s first-match .find() picks the
  // earlier-starting race, not whatever order the DB happened to return.
  // No-op for every single-race-per-day case (the overwhelming common one).
  allRaces.sort((a,b)=>a.date-b.date);
  nextRace=getNextRace();
}

// GBSC hardcoded schedule — used as fallback if races table is empty / DB unavailable
const WED=[
  {name:"McSwiggans Series",d:["Apr 8","Apr 15","Apr 22","Apr 29"]},
  {name:"Grealy Stores Series",d:["May 6","May 13","May 20","May 27"]},
  {name:"Seahorse Series",d:["Jun 3","Jun 10","Jun 17","Jun 24","Jul 1"]},
  {name:"Aquabroker Series",d:["Jul 8","Jul 15","Jul 22","Jul 29"]},
  {name:"GM Series",d:["Aug 5","Aug 12","Aug 19","Aug 26"]},
  {name:"O'Tuairisg Series",d:["Sep 2","Sep 9","Sep 16","Sep 23","Sep 30"]},
];
const KOTB=["King of the Bay: Spring Cup|May 2, 2026|14,0","King of the Bay: Barna|May 16, 2026","King of the Bay: Ballyvaughan|May 30, 2026","King of the Bay: Aran Cup|Jun 19, 2026","King of the Bay: Kinvara|Aug 15, 2026","King of the Bay: Clarinbridge Cup|Aug 29, 2026","King of the Bay: Morans|Sep 12, 2026","King of the Bay: Oyster Festival|Sep 26, 2026"];

// Real-world instant for a given calendar date + time, always interpreted
// as Europe/Dublin local time regardless of the viewer's own device
// timezone — every club currently on this platform is in Ireland, so this
// one hardcoded timezone is safe. dateStr must be a strict 'YYYY-MM-DD'
// string (split directly, not routed through `new Date(dateStr)` — that
// parses an ISO date-only string as UTC midnight, and reading it back with
// LOCAL-time getters, as raceDate() below does for its own looser input
// format, flips the calendar date for anyone far enough behind UTC).
//
// Getting this wrong is exactly the bug reported live: a colleague on the
// US Pacific coast saw both a wildly wrong race countdown AND an
// empty registration list from ONE root cause — race.date was being built
// at 19:00 in the VIEWER's own local time (loadRaceSchedule() below used to
// do `new Date(race_date+'T00:00:00'); d.setHours(19,...)`, which sets
// those hours in whatever timezone the browser is in), not 19:00 Dublin.
// That's a different real instant than every other client computes for the
// same race — wrong by itself for the countdown, and since raceKey() reads
// race.date.toISOString() (the UTC calendar day), often a different
// CALENDAR DAY too, silently mismatching every device's race_key for the
// same nominal race and returning zero registrations for that key.
function dublinInstant(dateStr,hour,min){
  const [y,mo,day]=dateStr.split('-').map(Number);
  const pad=n=>String(n).padStart(2,'0');
  const noonUtc=new Date(`${y}-${pad(mo)}-${pad(day)}T12:00:00Z`);
  const dublinHour=parseInt(new Intl.DateTimeFormat('en',{timeZone:'Europe/Dublin',hour:'numeric',hour12:false}).format(noonUtc));
  const offsetMs=(dublinHour-12)*3600000; // e.g. BST=+1h → 3600000
  return new Date(new Date(`${y}-${pad(mo)}-${pad(day)}T${pad(hour)}:${pad(min)}:00Z`).getTime()-offsetMs);
}
function raceDate(dateStr,hour=19,min=0){
  // dateStr here is a loose, non-ISO format (e.g. "Apr 8 2026") — such
  // strings parse as LOCAL time (unlike a strict ISO date, which parses as
  // UTC), so reading the intended calendar date back with local-time
  // getters is correct regardless of viewer timezone. Normalize to
  // 'YYYY-MM-DD' and hand off to dublinInstant() for the actual Dublin-
  // offset math, rather than duplicating it here.
  const tmp=new Date(dateStr);
  const y=tmp.getFullYear();
  const mo=String(tmp.getMonth()+1).padStart(2,'0');
  const day=String(tmp.getDate()).padStart(2,'0');
  return dublinInstant(`${y}-${mo}-${day}`,hour,min);
}
function buildAllRaces(){
  allRaces=[];
  WED.forEach(s=>s.d.forEach(d=>allRaces.push({label:s.name+' — Wed '+d,date:raceDate(d+' 2026',19,0),g:'w'})));
  KOTB.forEach(r=>{
    const[n,d,t]=r.split('|');
    const[h,m]=t?t.split(',').map(Number):[11,0];
    allRaces.push({label:n,date:raceDate(d,h,m),g:'k'});
  });
  allRaces.push({label:'Expert Forklifts October Series',date:raceDate('Oct 7, 2026',19,0),g:'o'});
  allRaces.sort((a,b)=>a.date-b.date);
}

// Patch allRaces start times from Halsail — called once on startup.
// Matches by calendar date (one race per day), so times set in Halsail
// (e.g. adjusted for tide/weather) override the hardcoded defaults.
async function patchRaceTimesFromHalsail(){
  if(!await halsailActiveReady()) return; // club's own races table is the schedule
  const raw=await halFetch('/GetSchedule/'+HAL_CLUB);
  if(!raw||raw._err||!Array.isArray(raw)) return;
  if(!halSchedule) halSchedule=raw;

  // Check for a cancellation note on today's race entries
  const todayStr=new Date().toDateString();
  const cancelledEntry=raw.find(r=>isCruiserClass(r.Class)&&new Date(r.Start).toDateString()===todayStr&&r.Notes&&/cancel/i.test(r.Notes));
  if(cancelledEntry){
    const d=new Date(cancelledEntry.Start);
    const matchedRace=allRaces.find(r=>r.date.toDateString()===todayStr);
    cancelledTodayRace={
      id:matchedRace?.id||null,
      label:matchedRace?.label||halRaceLabel(cancelledEntry),
      date:matchedRace?.date||d,
      series:matchedRace?.series||cancelledEntry.Series||'',
      note:cancelledEntry.Notes.trim()
    };
  } else {
    cancelledTodayRace=null;
  }
  updateSkipperDash();
  updateGuestDashCancellation();

  // Build a map of dateString → earliest Start from Halsail (dedup IRC/ECHO pairs)
  const timeByDate={};
  raw.forEach(r=>{
    if(!isCruiserClass(r.Class)) return;
    const d=new Date(r.Start);
    const key=d.toDateString();
    if(!timeByDate[key]||d<timeByDate[key]) timeByDate[key]=d;
  });

  // Patch allRaces dates where Halsail has a different time, and write back to DB
  let patched=false;
  const dbUpdates=[];
  allRaces.forEach(r=>{
    const hal=timeByDate[r.date.toDateString()];
    if(!hal) return;
    // Skip auto-patching on a multi-race day. timeByDate only ever keeps
    // the EARLIEST cruiser start per calendar date (see above) — safe as
    // a stand-in for "the" race when a date has exactly one, but blindly
    // applying it to every same-day race would collapse Race 2/3/4's time
    // onto Race 1's and persist that corruption straight to the DB.
    // Single-race days (every club, overwhelmingly) are unaffected.
    const sameDayCount=allRaces.filter(x=>x.date.toDateString()===r.date.toDateString()).length;
    if(sameDayCount>1) return;
    if(hal.getHours()!==r.date.getHours()||hal.getMinutes()!==r.date.getMinutes()){
      r.date=hal;
      patched=true;
      // Persist the corrected time to the DB so next page load starts with the right time
      if(r.id) dbUpdates.push(
        sbFetch('/rest/v1/races?id=eq.'+encodeURIComponent(r.id),{
          method:'PATCH',
          headers:{...SBH,'Prefer':'return=minimal'},
          body:JSON.stringify({start_hour:hal.getHours(),start_min:hal.getMinutes()})
        })
      );
    }
  });
  if(dbUpdates.length) Promise.all(dbUpdates).catch(e=>console.warn('Halsail→DB time sync failed',e));

  if(!patched) return;

  // Rebuild nextRace and refresh public view
  const prevNextRace=nextRace;
  nextRace=getNextRace();
  // Don't stomp an active cancellation banner with the normal race display —
  // updateGuestDashCancellation() already renders the correct state either way.
  updateGuestDashCancellation();
  if(!cancelledTodayRace){
    const raceEl=document.getElementById('loginRaceLabel');
    if(raceEl) raceEl.textContent=nextRace?getRaceEyebrow(nextRace)+': '+nextRace.label+' · '+nextRace.date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'}):NO_RACING_MSG;
  }

  // If the patch changed which race is "current", re-render the registration list —
  // buildBoatGrid() may have already run with the pre-patch nextRace (e.g. Saturday)
  // and loaded an empty registration list for that wrong race.
  if(nextRace&&prevNextRace&&nextRace.date.getTime()!==prevNextRace.date.getTime()){
    renderRegisteredTab();
  }
  updateWeatherVisibility();
}
function updateWeatherVisibility(){
  const isPast=nextRace&&nextRace.date<new Date();
  const sub=document.getElementById('wx-tile-sub');
  if(sub) sub.textContent=isPast?'Check back before next race':'Wind, tide & forecast';
}
// Shown wherever the current race would be when there's none — nothing
// coming up and nothing in the last 48h (getNextRace() returns null)
const NO_RACING_MSG='No racing currently scheduled';
function getRaceEyebrow(race){
  if(!race) return 'Racing';
  const diff=race.date-new Date();
  if(diff > 3600000)  return 'Next Race';
  if(diff > 0)        return 'Starting Soon';
  if(diff > -3600000) return 'Race In Progress';
  if(race.date.toDateString()===new Date().toDateString()) return "Tonight's Race";
  return 'Last Race';
}
function getNextRace(){
  // Priority 1: upcoming race within 48h → registration/pre-race mode (takes over from linger)
  // Priority 2: past race within 48h → post-race mode (protests, payments, results)
  // Priority 3: next future race (idle state)
  // Otherwise null: nothing scheduled — the app says NO_RACING_MSG rather
  // than carrying on showing the season's last race as if it were current
  if(!allRaces.length) return null;
  const now=new Date();
  const WINDOW_MS=48*3600*1000;
  const upcoming=allRaces.find(r=>r.date>now&&r.date-now<=WINDOW_MS);
  if(upcoming) return upcoming;
  const recent=[...allRaces].reverse().find(r=>r.date<=now&&now-r.date<=WINDOW_MS);
  if(recent) return recent;
  return allRaces.find(r=>r.date>now)||null;
}
// Fleet-scoped sibling of getNextRace() — deliberately NOT a refactor of
// it (getNextRace() has ~14 existing zero-argument call sites; changing
// its signature risks all of them). Duplicates its exact date-window
// logic (null when nothing's scheduled) against a fleet-pre-filtered race
// list instead.
// A race with no fleet tag is visible to every boat (matches today's
// implicit single-fleet behavior); a boat with no fleet, or a club with
// no fleet-tagged races at all, collapses to getNextRace()'s own result.
function getNextRaceForBoat(boat){
  if(!boat||!boat.fleetId) return getNextRace();
  const scoped=allRaces.filter(r=>!r.fleetId||r.fleetId===boat.fleetId);
  if(!scoped.length) return getNextRace();
  const now=new Date();
  const WINDOW_MS=48*3600*1000;
  const upcoming=scoped.find(r=>r.date>now&&r.date-now<=WINDOW_MS);
  if(upcoming) return upcoming;
  const recent=[...scoped].reverse().find(r=>r.date<=now&&now-r.date<=WINDOW_MS);
  if(recent) return recent;
  return scoped.find(r=>r.date>now)||null;
}
// Every race sharing date's calendar day (local time), sorted by start
// time — purely additive, feeds "N races today" UI affordances. Does NOT
// change what getNextRace()/getNextRaceForBoat()/getNextRaceForWeather()
// themselves return; those still resolve to exactly one race each. "Same
// day" uses .toDateString() to match this file's existing convention for
// same-day comparisons (getRaceEyebrow, renderWeather's isToday, etc.)
function getRacesForDay(date){
  if(!date) return [];
  const key=date.toDateString();
  return allRaces.filter(r=>r.date.toDateString()===key).sort((a,b)=>a.date-b.date);
}
function raceKey(r){
  // Stable string key for a race — used as registration identifier.
  // A race synced from Sail Scoring is keyed by its Sail Scoring race id:
  // the sync labels races "<series> — <date>", so two races on one day in
  // one series would otherwise share one key — and with it registrations,
  // payments and finish recordings. Mirrored in detect-finishes.js.
  if(r.ssRaceId) return r.date.toISOString().split('T')[0]+'_ss'+String(r.ssRaceId).replace(/[^a-z0-9]/gi,'').toLowerCase();
  return r.date.toISOString().split('T')[0]+'_'+r.label.replace(/[^a-z0-9]/gi,'').toLowerCase().slice(0,20);
}
// Calendar-day string for a race's date — the day-scoped identity fee/
// payment tables use once SCHEMA_HAS_DAY_SCOPED_PAYMENTS is on (migration
// 058). Same UTC-day convention already used inline at every existing
// race_date write site — not a new format, just a named helper for it.
function dayDateStr(date){
  return date.toISOString().split('T')[0];
}

// ═══════════════════════════════════════════════════════════════
// LOCAL STORAGE
// ═══════════════════════════════════════════════════════════════
function saveRoster(){
  // No-op — Supabase is the source of truth for crew.
  // localStorage is only used as a read-only offline cache written on load.
}
function loadRoster(id){try{const r=localStorage.getItem('gr_'+id);return r?JSON.parse(r).map(p=>({...p,selected:false,paid:false})):null;}catch(e){return null;}}
function cacheRosterLocally(id,r){try{localStorage.setItem('gr_'+id,JSON.stringify(r.map(p=>({...p,selected:false,paid:false}))));}catch(e){}}
function saveCrewSelection(boatId){
  try{localStorage.setItem('sel_'+boatId,JSON.stringify(roster.filter(p=>p.selected).map(p=>p.id)));}catch(e){}
}
function restoreCrewSelection(boatId){
  try{
    const stored=localStorage.getItem('sel_'+boatId);
    if(!stored)return;
    const ids=new Set(JSON.parse(stored));
    roster.forEach(p=>{p.selected=ids.has(p.id);});
  }catch(e){}
}
const _cacheKey='gr_custom_'+(_C.slug||'gbsc');
function loadCustom(){try{return JSON.parse(localStorage.getItem(_cacheKey)||'[]');}catch(e){return[];}}
function saveCustom(a){try{localStorage.setItem(_cacheKey,JSON.stringify(a));}catch(e){}}
// Global ID high-water mark — ensures nextId never reuses an ID across boats or sessions
function newCrewId(){
  // Generate a UUID v4 — works in all modern browsers
  if(crypto&&crypto.randomUUID) return crypto.randomUUID();
  // Fallback for older browsers
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{
    const r=Math.random()*16|0;return(c==='x'?r:(r&0x3|0x8)).toString(16);
  });
}

// ═══════════════════════════════════════════════════════════════
// LOGIN
// ═══════════════════════════════════════════════════════════════
async function buildBoatGrid(){
  await loadRaceSchedule(); // load from DB — populates allRaces + nextRace

  // Show next race label
  const raceEl=document.getElementById('loginRaceLabel');
  if(raceEl) raceEl.textContent=nextRace?'Next race: '+nextRace.label+' · '+nextRace.date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'}):NO_RACING_MSG;
  if(nextRace) showSponsor(nextRace.label);
  renderDocs();

  // Show loading state
  const g=document.getElementById('boatGrid');
  if(g) g.innerHTML='<div style="grid-column:1/-1;text-align:center;color:var(--muted);font-size:.82rem;padding:16px">Loading boats…</div>';

  // Fleets load alongside boats, not before/after — nothing here depends on
  // the other, and this is pre-login so every millisecond before the boat
  // grid appears matters. Empty at every club until an RO adds rows via
  // the Fleets Manager (see FLEETS MANAGER section) — most clubs will
  // never populate this, which is the whole point: everything gated on
  // fleets.length stays a no-op for them.
  //
  // checkSchemaCapabilities() must resolve BEFORE the boats query
  // below, though — its result decides whether fleet_id is even safe to
  // put in that query's select list (selecting a column PostgREST doesn't
  // recognize fails the WHOLE request, not just that field). This is not
  // hypothetical: confirmed live 2026-08 that RCYC/HYC/IS (pre-051) had
  // their entire boat grid — the login screen — broken outright by an
  // earlier version of this code that assumed the column always existed.
  // schema_migrations itself predates every club by a wide margin, so this
  // check is always safe to run first. Reuses the SAME in-flight request
  // _schemaCapabilitiesReady already kicked off at the top of the boot
  // script (shared with the guest-boot course-resolution chain) rather
  // than calling checkSchemaCapabilities() a second time.
  await _schemaCapabilitiesReady;

  const [sbBoats,sbFleets,sbAreas]=await Promise.all([
    // Load all boats from Supabase — explicit select is required, not just
    // tidy: since migration 045, anon only has column-level (not table-level)
    // SELECT on boats, and Postgres's bare `select=*` default fails outright
    // rather than gracefully narrowing to the permitted columns.
    sbFetch('/rest/v1/boats?order=name.asc&select='+boatsSelect()),
    // All rows, active or not — the Fleets Manager needs to see disabled
    // fleets too (to re-enable them); every other use of this array goes
    // through activeFleets() to filter them back out. Skipped entirely
    // pre-051 — the table doesn't exist yet, no point asking.
    SCHEMA_HAS_FLEETS
      ? sbFetch('/rest/v1/fleets?order=sort_order.asc,name.asc&select='+fleetsSelect())
      : Promise.resolve([]),
    // Same reasoning as fleets, one migration later (055) — empty until an
    // RO adds rows via the Areas Manager. Nothing pre-login consumes this
    // yet; loaded here anyway purely for one consistent loading pattern.
    SCHEMA_HAS_RACE_AREAS
      ? sbFetch('/rest/v1/race_areas?order=sort_order.asc,name.asc&select=id,name,colour,sort_order,active')
      : Promise.resolve([])
  ]);
  if(Array.isArray(sbFleets)) fleets=sbFleets.map(f=>({id:f.id,name:f.name,colour:f.colour||'#00b4d8',sortOrder:f.sort_order,active:f.active!==false,requiresSailNumber:!!f.requires_sail_number}));
  if(Array.isArray(sbAreas)) raceAreas=sbAreas.map(a=>({id:a.id,name:a.name,colour:a.colour||'#00b4d8',sortOrder:a.sort_order,active:a.active!==false}));
  if(sbBoats&&sbBoats.length){
    boats=sbBoats.map(b=>({id:b.id,name:b.name,icon:b.icon||'⛵',sailNumber:b.sail_number||'',photoUrl:b.photo_url||'',bowOffsetM:(b.bow_offset_m!=null?b.bow_offset_m:6),fleetId:b.fleet_id||null}));
  } else {
    // Offline — fall back to localStorage cache
    boats=loadCustom();
    if(!boats.length&&g){
      g.innerHTML='<div style="grid-column:1/-1;text-align:center;color:var(--muted);font-size:.82rem;padding:16px">⚠ Could not load boats — check connection</div>';
      return;
    }
  }

  // Cache to localStorage for offline fallback
  saveCustom(boats);

  await autoRegisterAllBoats(nextRace); // no-op unless FEAT.autoRegister is on for this club

  renderBoatGrid();
  renderRegisteredTab(); // boats now loaded — starting line will resolve correctly

  // Load registration badges in background
  if(nextRace) sbLoadRegistrations(nextRace).then(regs=>{
    registeredBoatIds=new Set((regs||[]).map(r=>r.boat_id));
    renderBoatGrid();
    updateHomeChips();
  }).catch(()=>{});
}

function renderBoatGrid(){
  const g=document.getElementById('boatGrid'); if(!g)return;
  g.innerHTML='';
  boats.forEach(b=>{
    const isReg=registeredBoatIds.has(b.id);
    const el=document.createElement('div');
    el.className='boat-btn'+(isReg?' reg':''); el.id='bb-'+b.id;
    el.innerHTML=
      '<div style="position:relative;display:inline-block">'+
        (isReg?'<div class="reg-pip" title="Registered">✓</div>':'')+
      '</div>'+
      '<div class="boat-btn-name">'+b.name+'</div>'+
      (isReg?'<div class="boat-btn-reg-label">Registered</div>':'');
    el.onclick=()=>loginAs(b.id);
    g.appendChild(el);
  });
}
async function registerForRace(){
  if(!currentBoat||!selectedRace)return;
  if(selectedRace.date<new Date())return; // registration is a pre-race action — button is hidden past the race, but guard the click too
  const isReg=mySelectedRaceRegistered;
  const isNextRace=raceKey(selectedRace)===raceKey(nextRace);
  const btn=document.getElementById('registerBtn');
  if(isReg){
    // Unregister
    if(!confirm('Remove '+currentBoat.name+' from the start list?'))return;
    btn.textContent='⏳ Updating…'; btn.disabled=true;
    const ok=await sbUnregisterBoat(currentBoat.id,selectedRace);
    if(ok!==null){
      mySelectedRaceRegistered=false;
      if(isNextRace) registeredBoatIds.delete(currentBoat.id);
      toast('Registration withdrawn');
    } else { toast('⚠ Could not update — try again'); }
  } else {
    // Register
    let sailNumber;
    if(fleetRequiresSailNumber(currentBoat)){
      const sailInput=document.getElementById('sailNumberInput');
      sailNumber=sailInput&&sailInput.value.trim();
      if(!sailNumber){
        toast('⚠ Sail number is required for this fleet');
        if(sailInput) sailInput.focus();
        return;
      }
    }
    btn.textContent='⏳ Registering…'; btn.disabled=true;
    const ok=await sbRegisterBoat(currentBoat.id,selectedRace,sailNumber);
    if(ok){
      mySelectedRaceRegistered=true;
      if(isNextRace) registeredBoatIds.add(currentBoat.id);
      toast('✅ '+currentBoat.name+' registered for '+selectedRace.label+'!');
      notifyPush('boat_registered',{raceLabel:selectedRace.label,boatName:currentBoat.name});
    } else { toast('⚠ Could not register — try again'); }
  }
  updateRegisterButton();
}
function updateRegisterButton(){
  const btn=document.getElementById('registerBtn'); if(!btn)return;
  const isPast=selectedRace&&selectedRace.date<new Date();
  if(isPast||!selectedRace){
    // Registration is a pre-race action — nothing to do once the race has
    // happened, or when no racing is scheduled
    btn.style.display='none';
    const crewRow=document.getElementById('lookingForCrewRow');
    if(crewRow) crewRow.style.display='none';
    const trackRow=document.getElementById('trackingRow');
    if(trackRow) trackRow.style.display='none';
    renderBoatGrid();
    updateHomeChips();
    if(!isRO&&!isGuest) updateSkipperDash();
    return;
  }
  btn.style.display='';
  const isReg=mySelectedRaceRegistered;
  btn.disabled=false;
  btn.className='btn '+(isReg?'btn-ghost':'btn-primary');
  btn.style.width='100%'; btn.style.padding='12px';
  btn.textContent=isReg?'✓ Registered — Withdraw':'⛵ Register for This Race';
  if(isReg){btn.style.color='var(--success)';btn.style.borderColor='rgba(45,198,83,.4)';}
  else{btn.style.color='';btn.style.borderColor='';}
  // Show/hide sail number field — unlike lookingForCrewRow/trackingRow
  // below (post-registration toggles), this must appear BEFORE
  // registering, since its value has to be part of the same request that
  // creates the registration; it hides again once registered.
  const sailRow=document.getElementById('sailNumberRow');
  if(sailRow){
    const needsSail=!isReg&&fleetRequiresSailNumber(currentBoat);
    // Pre-fill only on the hidden→shown transition — this function runs
    // from several places and must never clobber in-progress typing.
    if(needsSail&&sailRow.style.display==='none'){
      const sailInput=document.getElementById('sailNumberInput');
      if(sailInput) sailInput.value=currentBoat.sailNumber||'';
    }
    sailRow.style.display=needsSail?'block':'none';
  }
  // Show/hide crew wanted toggle
  const crewRow=document.getElementById('lookingForCrewRow');
  const crewBtn=document.getElementById('lookingForCrewBtn');
  const _cwf=(clubSettings&&clubSettings.features)||{};
  const crewWantedOn=_cwf.crewWanted!==undefined?_cwf.crewWanted:FEAT_DEFAULTS.crewWanted;
  if(crewRow) crewRow.style.display=(isReg&&crewWantedOn)?'block':'none';
  if(crewBtn) updateCrewWantedChip(crewBtn);
  // Show/hide tracking opt-in toggle
  const trackRow=document.getElementById('trackingRow');
  const _rtf=(clubSettings&&clubSettings.features)||{};
  const trackerOn=_rtf.raceTracker!==undefined?_rtf.raceTracker:FEAT_DEFAULTS.raceTracker;
  if(trackRow) trackRow.style.display=(isReg&&trackerOn)?'block':'none';
  updateTrackingButton();
  renderBoatGrid();
  updateHomeChips();
  if(!isRO&&!isGuest) updateSkipperDash();
}
function updateCrewWantedChip(btn){
  if(!btn) btn=document.getElementById('lookingForCrewBtn');
  if(!btn) return;
  if(lookingForCrew){
    btn.textContent='🔍 Looking for crew — tap to cancel';
    btn.style.background='rgba(0,180,216,.15)';
    btn.style.borderColor='var(--teal)';
    btn.style.color='var(--teal)';
  } else {
    btn.textContent='🔍 Looking for crew?';
    btn.style.background='transparent';
    btn.style.borderColor='var(--border)';
    btn.style.color='var(--muted)';
  }
}
async function toggleLookingForCrew(){
  if(!currentBoat||!selectedRace) return;
  const newVal=!lookingForCrew;
  const btn=document.getElementById('lookingForCrewBtn');
  if(btn){ btn.disabled=true; btn.textContent='⏳…'; }
  const ok=await sbToggleLookingForCrew(currentBoat.id,selectedRace,newVal);
  if(ok){
    lookingForCrew=newVal;
    toast(newVal?'🔍 Listed as looking for crew':'Crew wanted listing removed');
  } else {
    toast('⚠ Could not update — try again');
  }
  if(btn) btn.disabled=false;
  updateCrewWantedChip(btn);
}

// ── Race Tracker: opt-in position sharing (skipper side) ────────────────
// Per-race, per-boat consent — see supabase/migrations/039_race_positions.sql.
// Sharing only ever runs while trackingEnabled is true for the boat's
// registration on the currently selected race; toggling off both flips the
// DB flag and immediately stops the device's GPS watch.
let trackingEnabled=false;
let _trackWatchId=null;
let _trackLastPost=0; // ms timestamp — throttles posts to at most 1 per 15s, also the staleness-watch baseline
let _trackingWakeLock=null;
let _trackStaleTimer=null;
let _trackingStale=false;
let _trackStatusTimer=null;
const TRACKING_STALE_MS=90000; // no successful post in 90s despite tracking being "on" -> the watch has likely been suspended (screen locked / app backgrounded), not just an unlucky dropped post

async function sbToggleTracking(boatId,race,value){
  const key=raceKey(race);
  try{
    const r=await fetch(SB_URL+'/rest/v1/registrations?boat_id=eq.'+boatId+'&race_key=eq.'+encodeURIComponent(key),{
      method:'PATCH',
      headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify({tracking_enabled:value})
    });
    return r.ok;
  }catch(e){ return false; }
}
async function toggleTracking(){
  if(!currentBoat||!selectedRace) return;
  if(trackingEnabled&&_trackingStale){
    // Already "on" per the DB, just not actually delivering fixes — a tap
    // here means "try again", not "turn off": clean-restart the watch and
    // wake lock rather than toggling the whole feature off.
    stopPositionSharing();
    startPositionSharing();
    toast('📍 Retrying position sharing…');
    return;
  }
  const newVal=!trackingEnabled;
  const btn=document.getElementById('trackingBtn');
  if(btn){ btn.disabled=true; btn.textContent='⏳…'; }
  const ok=await sbToggleTracking(currentBoat.id,selectedRace,newVal);
  if(ok){
    trackingEnabled=newVal;
    if(newVal) startPositionSharing(); else stopPositionSharing();
    toast(newVal?'📍 Sharing your position — visible on Race Tracker':'📍 Position sharing stopped');
  } else {
    toast('⚠ Could not update — try again');
  }
  if(btn) btn.disabled=false;
  updateTrackingButton();
}
function updateTrackingButton(){
  const btn=document.getElementById('trackingBtn');
  if(!btn) return;
  if(trackingEnabled&&_trackingStale){
    btn.textContent='⚠ Tracking may have stopped — tap to retry';
    btn.style.background='rgba(244,162,97,.15)';
    btn.style.borderColor='var(--warn)';
    btn.style.color='var(--warn)';
  } else if(trackingEnabled){
    btn.textContent='📍 Sharing position — tap to stop';
    btn.style.background='rgba(39,174,96,.15)';
    btn.style.borderColor='var(--success)';
    btn.style.color='var(--success)';
  } else {
    btn.textContent='📍 Share my position for this race?';
    btn.style.background='transparent';
    btn.style.borderColor='var(--border)';
    btn.style.color='var(--muted)';
  }
}
// Screen Wake Lock — stops the OS idle timeout from locking the screen
// while tracking is on (doesn't force full brightness or block normal
// ambient-light dimming, just the inactivity-triggered lock). Mirrors
// _acquireStartSeqWakeLock() exactly, but kept as its own independent
// sentinel — tracking and the Start Sequence overlay have unrelated
// lifecycles and can each be on/off regardless of the other.
async function _acquireTrackingWakeLock(){
  if(!('wakeLock' in navigator)) return;
  try{
    _trackingWakeLock=await navigator.wakeLock.request('screen');
    _trackingWakeLock.addEventListener('release',()=>{ _trackingWakeLock=null; });
  }catch(e){
    _trackingWakeLock=null;
  }
}
function _releaseTrackingWakeLock(){
  if(_trackingWakeLock){ _trackingWakeLock.release().catch(()=>{}); _trackingWakeLock=null; }
}
// A wake lock alone doesn't help once the tab is actually backgrounded
// (switched away from, not just screen-locked) — watchPosition callbacks
// still get suspended by the browser regardless of the lock. This is the
// safety net for that unfixable-on-the-web case: surface it instead of
// failing silently, since post-race is too late to notice a multi-hour gap.
function _startTrackingStaleWatch(){
  if(_trackStaleTimer) clearInterval(_trackStaleTimer);
  _trackStaleTimer=setInterval(()=>{
    if(!trackingEnabled) return;
    const stale=Date.now()-_trackLastPost>TRACKING_STALE_MS;
    if(stale!==_trackingStale){ _trackingStale=stale; updateTrackingButton(); }
  },15000);
}
function _stopTrackingStaleWatch(){
  if(_trackStaleTimer){ clearInterval(_trackStaleTimer); _trackStaleTimer=null; }
  _trackingStale=false;
}
function startPositionSharing(){
  if(!navigator.geolocation||_trackWatchId!=null) return;
  _trackWatchId=navigator.geolocation.watchPosition(onTrackPosition,
    (err)=>console.warn('Race Tracker geolocation error',err.message),
    {enableHighAccuracy:true, maximumAge:5000, timeout:20000});
  _trackLastPost=Date.now(); // fresh baseline — don't flag stale before the first real fix has had a chance to arrive
  _trackingStale=false;
  _acquireTrackingWakeLock();
  _startTrackingStaleWatch();
  _startTrackingStatusPoll();
  updateTrackingButton();
}
function stopPositionSharing(){
  if(_trackWatchId!=null){ navigator.geolocation.clearWatch(_trackWatchId); _trackWatchId=null; }
  _releaseTrackingWakeLock();
  _stopTrackingStaleWatch();
  _stopTrackingStatusPoll();
  updateTrackingButton();
}
// "Is this actually working?" line under the tracking button — separate
// poll from the staleness watch above (that one only judges "on/off", this
// one shows the real accuracy/age numbers, which only matter once tracking
// is genuinely on). Reads back from the DB rather than pos.coords.accuracy
// directly so it's proof the ping actually landed, not just what the
// device's own GPS chip claims locally.
function _startTrackingStatusPoll(){
  if(_trackStatusTimer) clearInterval(_trackStatusTimer);
  _refreshTrackingStatusLine();
  _trackStatusTimer=setInterval(_refreshTrackingStatusLine,5000);
}
function _stopTrackingStatusPoll(){
  if(_trackStatusTimer){ clearInterval(_trackStatusTimer); _trackStatusTimer=null; }
  const el=document.getElementById('trackingStatusLine');
  if(el) el.textContent='';
}
async function _refreshTrackingStatusLine(){
  const el=document.getElementById('trackingStatusLine');
  if(!el) return;
  const row=await fetchLatestOwnPosition();
  el.textContent=formatTrackingStatus(row);
}
// The OS/browser force-releases the wake lock (and may fully suspend the
// GPS watch) whenever the tab is hidden — neither reliably resumes on its
// own once visible again, so re-establish both explicitly rather than
// hoping. Cheap even when nothing was actually wrong.
document.addEventListener('visibilitychange', () => {
  if(document.visibilityState!=='visible'||!trackingEnabled) return;
  stopPositionSharing();
  startPositionSharing();
});
function onTrackPosition(pos){
  const now=Date.now();
  if(now-_trackLastPost<15000) return; // throttle — at most one post per 15s
  if(!currentBoat||!selectedRace||!trackingEnabled) return;
  _trackLastPost=now;
  if(_trackingStale){ _trackingStale=false; updateTrackingButton(); }
  const c=pos.coords;
  const row={
    boat_id:currentBoat.id,
    race_key:raceKey(selectedRace),
    lat:c.latitude, lng:c.longitude,
    heading:(c.heading!=null&&!isNaN(c.heading))?c.heading:null,
    speed_kn:(c.speed!=null&&!isNaN(c.speed))?+(c.speed*1.94384).toFixed(2):null, // m/s -> knots
    // The device's own GPS fix time (pos.timestamp, sibling of pos.coords)
    // — overrides the column's DEFAULT now(), which is when the INSERT
    // landed server-side and carries whatever network latency the POST
    // hit on top of the real fix time. Matters for automatic finish
    // detection, which interpolates a crossing instant between two
    // pings and is only as accurate as their timestamps.
    recorded_at:new Date(pos.timestamp).toISOString()
  };
  // Only sent once this club's DB has the column (migration 064) — an
  // unrecognized key in the JSON body 400s the WHOLE insert, silently
  // dropping every position (not just the accuracy reading) for any club
  // that hasn't migrated yet. Same SCHEMA_HAS_* gating rule as every other
  // additive column in this app; missed here originally.
  if(SCHEMA_HAS_POSITION_ACCURACY&&c.accuracy!=null&&!isNaN(c.accuracy)) row.accuracy=c.accuracy;
  sbFetch('/rest/v1/race_positions',{
    method:'POST',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify(row)
  });
}

// ── "Is this actually working?" status readout ──────────────────────────
// Shared by both tracking paths (the web fallback above, and the Traccar
// agent below) — reads back the most recent race_positions row this boat
// actually landed in the DB, rather than trusting either source's own local
// idea of its GPS fix. That's deliberate: for the agent path especially,
// this page has no visibility at all into whether Traccar is really
// running — the only proof is a row showing up server-side. race_positions
// is anon-SELECT-able already (039_race_positions.sql), so no new endpoint
// is needed for either caller.
async function fetchLatestOwnPosition(){
  if(!currentBoat||!selectedRace) return null;
  const key=raceKey(selectedRace);
  const rows=await sbFetch('/rest/v1/race_positions?boat_id=eq.'+currentBoat.id
    +'&race_key=eq.'+encodeURIComponent(key)+'&order=recorded_at.desc&limit=1&select=recorded_at,accuracy');
  return (Array.isArray(rows)&&rows[0])?rows[0]:null;
}
// Three-tier read, not a bare number — "42m" means nothing to a sailor who
// doesn't already know what a good GPS fix looks like; ✅/🟡/⚠️ does.
function formatTrackingStatus(row){
  if(!row) return 'Waiting for a first position…';
  const ageSec=Math.max(0,Math.round((Date.now()-new Date(row.recorded_at).getTime())/1000));
  const ageStr=ageSec<90?ageSec+'s ago':Math.round(ageSec/60)+'m ago';
  if(row.accuracy==null) return 'Updated '+ageStr+' · accuracy unknown';
  const acc=Math.round(row.accuracy);
  const badge=acc<=10?'✅':acc<=30?'🟡':'⚠️';
  return badge+' '+acc+'m accuracy · updated '+ageStr;
}

// ── Location Agent pairing (Phase 0 pilot) ───────────────────────────────
// Mints/revokes the credential a native GPS-logger app (piloting with
// Traccar Client — free, open source, already on both app stores) uses to
// post into race_positions via netlify/functions/agent-ingest.js, so
// tracking survives a locked screen or a backgrounded tab — see
// startPositionSharing() above for exactly why the web platform can't do
// that itself. agent_tokens has zero anon grants (060_agent_tracking.sql),
// so — unlike almost everything else in this app — this can't go through
// sbFetch(); it has to call netlify/functions/agent-pair.js instead.
let _agentPairing=null; // {token, serverUrl} once issued this sheet-open

function openAgentSetupSheet(){
  _agentPairing=null;
  renderAgentSetupBody();
  document.getElementById('agentSetupSheet').classList.add('open');
}
function renderAgentSetupBody(){
  const el=document.getElementById('agentSetupBody');
  if(!el) return;
  if(!currentBoat||!selectedRace){
    el.innerHTML='<div style="font-size:.85rem;color:var(--muted)">Select today\'s race first, then come back here.</div>';
    return;
  }
  if(!_agentPairing){
    el.innerHTML='<button class="btn btn-primary" style="width:100%;padding:12px" onclick="issueAgentPairing()">Set up tracking agent for '+currentBoat.name+'</button>';
    return;
  }
  const p=_agentPairing;
  const stepLabel='font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin-bottom:8px';
  const fieldBox='flex:1;background:var(--navy);border:1px solid var(--border);border-radius:8px;color:var(--white);'+
    'font-family:\'Barlow\',sans-serif;font-size:.8rem;padding:9px 10px;word-break:break-all;display:block';
  el.innerHTML=
    '<div style="'+stepLabel+'">1 · Install Traccar Client (free)</div>'+
    '<div style="display:flex;gap:8px;margin-bottom:16px">'+
      '<a class="btn btn-ghost" style="flex:1;text-align:center;padding:10px" href="https://apps.apple.com/app/id843156974" target="_blank" rel="noopener">iPhone</a>'+
      '<a class="btn btn-ghost" style="flex:1;text-align:center;padding:10px" href="https://play.google.com/store/apps/details?id=org.traccar.client" target="_blank" rel="noopener">Android</a>'+
    '</div>'+
    '<div style="'+stepLabel+'">2 · In Traccar Client, set</div>'+
    '<div style="margin-bottom:10px">'+
      '<div style="font-size:.85rem;color:var(--muted);margin-bottom:3px">Device Identifier</div>'+
      '<div style="display:flex;gap:6px;align-items:center">'+
        '<code id="agentToken" style="'+fieldBox+'">'+p.token+'</code>'+
        '<button class="btn btn-ghost" style="padding:9px 12px;flex:none" onclick="copyAgentField(\'agentToken\')">Copy</button>'+
      '</div>'+
    '</div>'+
    '<div style="margin-bottom:6px">'+
      '<div style="font-size:.85rem;color:var(--muted);margin-bottom:3px">Server URL</div>'+
      '<div style="display:flex;gap:6px;align-items:center">'+
        '<code id="agentServerUrl" style="'+fieldBox+'">'+p.serverUrl+'</code>'+
        '<button class="btn btn-ghost" style="padding:9px 12px;flex:none" onclick="copyAgentField(\'agentServerUrl\')">Copy</button>'+
      '</div>'+
    '</div>'+
    '<div style="'+stepLabel+'">3 · Set two more fields, in this order</div>'+
    '<div style="font-size:.8rem;color:var(--muted);margin-bottom:16px;line-height:1.6">'+
      '<b style="color:var(--white)">Distance: 0</b> — important, set this first. Any non-zero value switches Traccar into movement-triggered mode and the time interval below stops applying at all, so a boat sitting still (e.g. pre-start) would stop sending updates entirely.<br>'+
      '<b style="color:var(--white)">Interval (may be labelled Frequency): 15s</b> — this field may only appear once Distance is set to 0. Then tap Start.'+
    '</div>'+
    '<div id="agentStatusBox" style="text-align:center;margin-bottom:16px;padding:10px 12px;background:var(--navy);border:1px solid var(--border);border-radius:8px">'+
      '<div style="font-size:.75rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px">Live status</div>'+
      '<div id="agentStatusLine" style="font-size:.88rem;color:var(--white)">Waiting for a first position…</div>'+
    '</div>'+
    '<div style="text-align:center;margin-bottom:16px">'+
      '<div style="font-size:.85rem;color:var(--muted);margin-bottom:8px">Setting it up on a different phone? Scan the Device Identifier instead of typing it:</div>'+
      '<div id="agentQr" style="display:inline-block;background:#fff;padding:10px;border-radius:8px;min-width:160px;min-height:160px"></div>'+
    '</div>'+
    '<button class="btn btn-ghost" style="width:100%;padding:10px;color:var(--muted)" onclick="revokeAgentPairing()">Revoke this pairing</button>';
  renderAgentQr(p.token);
  _startAgentStatusPoll();
}
// Same "prove it's actually working" idea as the web tracker's own status
// line (fetchLatestOwnPosition()/formatTrackingStatus() above) — this is
// the ONLY window this page has into whether Traccar, running entirely on
// its own outside the browser, is really posting anything.
let _agentStatusTimer=null;
function _startAgentStatusPoll(){
  if(_agentStatusTimer) clearInterval(_agentStatusTimer);
  _refreshAgentStatusLine();
  _agentStatusTimer=setInterval(_refreshAgentStatusLine,5000);
}
function _stopAgentStatusPoll(){
  if(_agentStatusTimer){ clearInterval(_agentStatusTimer); _agentStatusTimer=null; }
}
async function _refreshAgentStatusLine(){
  const el=document.getElementById('agentStatusLine');
  if(!el) return;
  const row=await fetchLatestOwnPosition();
  el.textContent=formatTrackingStatus(row);
}
async function issueAgentPairing(){
  try{
    const res=await fetch(_clubFnUrl('agent-pair'),{
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({boatId:currentBoat.id, raceKey:raceKey(selectedRace)})
    });
    if(!res.ok){ toast('⚠ Could not set up tracking agent — try again'); return; }
    _agentPairing=await res.json();
    renderAgentSetupBody();
  }catch(e){ toast('⚠ Could not reach the server'); }
}
async function revokeAgentPairing(){
  if(!_agentPairing) return;
  if(!confirm('Stop this device from sending location? You can set up a new pairing any time.'))return;
  _stopAgentStatusPoll();
  try{
    await fetch(_clubFnUrl('agent-pair'),{
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action:'revoke', token:_agentPairing.token})
    });
  }catch(e){}
  _agentPairing=null;
  renderAgentSetupBody();
  toast('Pairing revoked ✓');
}
function copyAgentField(elId){
  const text=document.getElementById(elId).textContent;
  navigator.clipboard.writeText(text).then(()=>toast('Copied ✓')).catch(()=>{
    const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);
    ta.select();document.execCommand('copy');document.body.removeChild(ta);toast('Copied ✓');
  });
}
// Tiny, dependency-free, client-side-only QR renderer (davidshimjs/qrcodejs)
// — the token never leaves the device to generate this, unlike a
// third-party "QR image API" that would need the token in the request URL.
let _qrLibLoading=null;
function ensureQrLib(){
  if(window.QRCode) return Promise.resolve();
  if(_qrLibLoading) return _qrLibLoading;
  _qrLibLoading=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    script.onload=()=>resolve();
    script.onerror=()=>reject(new Error('QR library failed to load'));
    document.head.appendChild(script);
  });
  return _qrLibLoading;
}

// Boat Info (066_boat_info.sql) renders skipper-authored markdown — needs
// an actual markdown parser, unlike anything else in this app. Same lazy
// CDN-load pattern as ensureQrLib() above, just two scripts: marked (parses
// markdown to HTML) and DOMPurify (strips anything script-like out of that
// HTML before it's ever handed to innerHTML). This content is shown to
// other people (a boat's crew), not just re-displayed to whoever wrote it,
// so it gets that sanitising pass even though a skipper is a trusted-ish
// author — cheap insurance, not paranoia.
let _mdLibLoading=null;
function ensureMarkdownLibs(){
  if(window.marked&&window.DOMPurify) return Promise.resolve();
  if(_mdLibLoading) return _mdLibLoading;
  const load=(src)=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=src;
    script.onload=()=>resolve();
    script.onerror=()=>reject(new Error('Library failed to load: '+src));
    document.head.appendChild(script);
  });
  _mdLibLoading=Promise.all([
    window.marked?Promise.resolve():load('https://cdnjs.cloudflare.com/ajax/libs/marked/4.3.0/marked.min.js'),
    window.DOMPurify?Promise.resolve():load('https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.0.6/purify.min.js'),
  ]);
  return _mdLibLoading;
}
// marked's callable form (marked(text)) was removed in v5 — calling
// through .parse works on every version, pinned or not.
async function renderMarkdownSafe(mdText){
  if(!mdText||!mdText.trim()) return '';
  try{
    await ensureMarkdownLibs();
    const raw=(window.marked.parse||window.marked)(mdText);
    return window.DOMPurify?window.DOMPurify.sanitize(raw):raw;
  }catch(e){
    // Libraries failed to load (offline, CDN blocked) — plain escaped text
    // beats either a blank panel or, worse, unsanitised raw markdown.
    return '<pre style="white-space:pre-wrap;font-family:inherit">'+escHtml(mdText)+'</pre>';
  }
}

async function renderAgentQr(text){
  const el=document.getElementById('agentQr');
  if(!el) return;
  try{
    await ensureQrLib();
    el.innerHTML='';
    new QRCode(el,{text:text, width:160, height:160, correctLevel:QRCode.CorrectLevel.M});
  }catch(e){
    el.innerHTML='<div style="font-size:.85rem;color:var(--muted);padding:20px;max-width:160px">QR code unavailable — use Copy above</div>';
  }
}

// ── Race Tracker: live map (all roles) ───────────────────────────────────
// Chart tiles from OpenStreetMap via Leaflet, loaded lazily — most sessions
// never open this panel, so it isn't worth the weight on every page load.
let _trackerMap=null;
let _trackerMarkers={};
let _trackerPollTimer=null;
let _trackerBoatColour={};
let _leafletLoading=null;
const TRACKER_COLOURS=['#00aeef','#f4a261','#27ae60','#e8c14a','#c98bf0','#e6707e','#5bc8d6','#f28c8c'];

function ensureLeaflet(){
  if(window.L) return Promise.resolve();
  if(_leafletLoading) return _leafletLoading;
  _leafletLoading=new Promise((resolve,reject)=>{
    const link=document.createElement('link');
    link.rel='stylesheet';
    link.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
    const script=document.createElement('script');
    script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload=()=>resolve();
    script.onerror=()=>reject(new Error('map library failed to load'));
    document.head.appendChild(script);
  });
  return _leafletLoading;
}
function colourForBoat(boatId){
  if(!_trackerBoatColour[boatId]) _trackerBoatColour[boatId]=TRACKER_COLOURS[Object.keys(_trackerBoatColour).length%TRACKER_COLOURS.length];
  return _trackerBoatColour[boatId];
}
// Small top-down hull silhouette, bow pointing up (0°/north) by default —
// the outer wrapper carries Leaflet's position/anchor, the inner div is
// what actually rotates to heading, so updating heading on an existing
// marker is a one-line style change instead of tearing down the icon.
function boatIconHtml(colour){
  return '<div class="tracker-boat-rot" style="width:100%;height:100%;transform-origin:50% 50%">'
    +'<svg viewBox="0 0 20 24" width="18" height="20" style="display:block;overflow:visible">'
    +'<path d="M10 0 L16 9 L16 19 Q10 24 4 19 L4 9 Z" fill="'+colour+'" stroke="#0a1628" stroke-width="1.6"/>'
    +'</svg></div>';
}
function upsertBoatMarker(id,lat,lng,heading,colour){
  const rot=(heading!=null&&!isNaN(heading))?heading:0;
  let m=_trackerMarkers[id];
  if(m){
    m.setLatLng([lat,lng]);
  } else {
    const icon=L.divIcon({className:'', html:boatIconHtml(colour), iconSize:[18,20], iconAnchor:[9,10]});
    m=_trackerMarkers[id]=L.marker([lat,lng],{icon}).addTo(_trackerMap);
  }
  const el=m.getElement();
  const rotEl=el&&el.querySelector('.tracker-boat-rot');
  if(rotEl) rotEl.style.transform='rotate('+rot+'deg)';
  return m;
}
async function loadRaceTracker(){
  const mapEl=document.getElementById('trackerMap');
  try{
    await ensureLeaflet();
  }catch(e){
    if(mapEl) mapEl.innerHTML='<div style="padding:40px 20px;text-align:center;color:var(--muted)">⚠ Could not load the map — check your connection</div>';
    return;
  }
  if(!_trackerMap){
    const centerLat=(_C.startLat!=null)?_C.startLat:53.27;
    const centerLng=(_C.startLng!=null)?_C.startLng:-9.05;
    _trackerMap=L.map('trackerMap',{attributionControl:false}).setView([centerLat,centerLng],13);
    // CartoDB Voyager — Dark Matter was too minimal to make out coastline/
    // land against marks; Voyager keeps real detail (coast, terrain, labels)
    // in a muted palette, retina-aware ({r}), and avoids leaning on
    // tile.openstreetmap.org's own servers (strict usage policy, not meant
    // for production apps).
    // Carto's raster tiles started requiring a free API key partway through
    // 2026 (watermarked "API KEY REQUIRED" tiles otherwise, confirmed live
    // 2026-08-31) — key is domain-restricted at signup (carto.com/basemaps/
    // apikey), not a secret, safe to ship client-side same as the URL
    // itself. 5M tiles/month free-tier limit. If this ever needs a second
    // club domain added, that's done on Carto's own dashboard, not here.
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=cb1_2o5e_1_07d364989da39d26e40cbfbe',{
      maxZoom:20, subdomains:'abcd'
    }).addTo(_trackerMap);
    L.control.attribution({prefix:false}).addAttribution('© OpenStreetMap contributors © CARTO').addTo(_trackerMap);
  } else {
    setTimeout(()=>_trackerMap.invalidateSize(),50); // panel was display:none, size was unknown
  }
  // Always reopen the panel fresh in Live mode — a half-finished replay
  // from a previous visit would be a confusing thing to land back on.
  _trackerMode='live';
  setTrackerReplayControlsDisplay('none');
  updateTrackerModeButtons();
  await refreshTrackerPositions();
  if(_trackerPollTimer) clearInterval(_trackerPollTimer);
  _trackerPollTimer=setInterval(refreshTrackerPositions, 15000);
}
function stopTrackerPolling(){
  if(_trackerPollTimer){ clearInterval(_trackerPollTimer); _trackerPollTimer=null; }
  pauseReplay();
}
async function refreshTrackerPositions(){
  if(_trackerMode!=='live') return; // a stale poll tick landing mid-replay would clobber the scrubbed positions
  const race=selectedRace||nextRace;
  const emptyEl=document.getElementById('trackerEmptyState');
  const listEl=document.getElementById('trackerFleetList');
  if(!race){ if(emptyEl) emptyEl.style.display=''; return; }
  const key=raceKey(race);
  const since=new Date(Date.now()-10*60*1000).toISOString();
  const rows=await sbFetch('/rest/v1/race_positions?race_key=eq.'+encodeURIComponent(key)
    +'&recorded_at=gte.'+encodeURIComponent(since)+'&order=recorded_at.desc&select=boat_id,lat,lng,heading,speed_kn,recorded_at');

  if(!rows||!rows.length){
    setTrackerEmptyState(true,'No one\'s sharing yet','Skippers can turn on position sharing from their dashboard before the race — it only shows boats that have opted in.');
    if(listEl) listEl.innerHTML='';
    if(_trackerMap) Object.values(_trackerMarkers).forEach(m=>_trackerMap.removeLayer(m));
    _trackerMarkers={};
    return;
  }
  setTrackerEmptyState(false);

  const latest={};
  rows.forEach(r=>{ if(!latest[r.boat_id]) latest[r.boat_id]=r; }); // rows are newest-first
  const boatIds=Object.keys(latest);
  const nameFor=(id)=>{ const b=boats.find(x=>x.id===id); return b?b.name:id; };

  boatIds.forEach(id=>{
    const p=latest[id];
    const colour=colourForBoat(id);
    upsertBoatMarker(id,p.lat,p.lng,p.heading,colour);
    _trackerMarkers[id].bindPopup('<b>'+nameFor(id)+'</b><br>'
      +(p.speed_kn!=null?p.speed_kn.toFixed(1)+' kn':'—')
      +(p.heading!=null?' · '+Math.round(p.heading)+'°':''));
  });
  Object.keys(_trackerMarkers).forEach(id=>{
    if(!boatIds.includes(id)){ _trackerMap.removeLayer(_trackerMarkers[id]); delete _trackerMarkers[id]; }
  });

  if(listEl){
    listEl.innerHTML=boatIds.map(id=>{
      const p=latest[id], colour=colourForBoat(id);
      const ageSec=Math.max(0,Math.round((Date.now()-new Date(p.recorded_at).getTime())/1000));
      return '<div class="tracker-fleet-row" data-boatid="'+id+'" style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);cursor:pointer">'
        +'<span style="width:10px;height:10px;border-radius:50%;background:'+colour+';flex-shrink:0"></span>'
        +'<span style="flex:1;font-weight:600">'+nameFor(id)+'</span>'
        +'<span style="font-size:.85rem;color:var(--muted)">'+(p.speed_kn!=null?p.speed_kn.toFixed(1)+'kn · ':'')+ageSec+'s ago</span>'
        +'</div>';
    }).join('');
    listEl.querySelectorAll('.tracker-fleet-row').forEach(el=>{
      el.addEventListener('click', ()=>{
        const m=_trackerMarkers[el.dataset.boatid];
        if(m) m.openPopup();
      });
    });
  }
}
function setTrackerEmptyState(show,title,body){
  const emptyEl=document.getElementById('trackerEmptyState');
  if(!emptyEl) return;
  emptyEl.style.display=show?'':'none';
  if(show){
    const t=document.getElementById('trackerEmptyTitle'), b=document.getElementById('trackerEmptyBody');
    if(t&&title) t.textContent=title;
    if(b&&body) b.textContent=body;
  }
}
// Guards against a real caching failure mode seen live (Sentry, 2026-07-28):
// a stale index.html paired with a fresh app.js served this element missing
// entirely, throwing "Cannot read properties of null" and aborting whatever
// tracker function called it. Null-safe regardless of root cause.
function setTrackerReplayControlsDisplay(value){
  const el=document.getElementById('trackerReplayControls');
  if(el) el.style.display=value;
}

// ── Race Tracker: replay ─────────────────────────────────────────────────
// Every position a boat ever posts is kept (see 039_race_positions.sql,
// purged after 72h) — replay just re-plays that same table from the start
// instead of only reading the newest row per boat. Positions land roughly
// every 15s, so between two real fixes we linearly interpolate the boat's
// position for a smooth-looking track rather than a jump-cut every replay
// frame; heading/speed just take the earlier fix's value, not interpolated.
let _trackerMode='live'; // 'live' | 'replay'
let _replayData=null;    // {boatId:[{t,lat,lng,heading,speed_kn}, ...]} sorted by t
let _replayTrails={};
let _replayStart=0, _replayEnd=0; // ms epoch
let _replayCursor=0;     // ms elapsed since _replayStart
let _replaySpeed=4;
let _replayPlaying=false;
let _replayRAF=null;
let _replayLastTick=0;

function updateTrackerModeButtons(){
  const liveBtn=document.getElementById('trackerModeLive'), replayBtn=document.getElementById('trackerModeReplay');
  if(!liveBtn||!replayBtn) return;
  const style=(btn,on)=>{
    btn.style.background=on?'rgba(0,174,239,.15)':'transparent';
    btn.style.borderColor=on?'var(--teal)':'var(--border)';
    btn.style.color=on?'var(--teal)':'var(--muted)';
  };
  style(liveBtn,_trackerMode==='live');
  style(replayBtn,_trackerMode==='replay');
}
function setTrackerMode(mode){
  if(_trackerMode===mode) return;
  _trackerMode=mode;
  updateTrackerModeButtons();
  pauseReplay();
  Object.values(_trackerMarkers).forEach(m=>_trackerMap.removeLayer(m));
  _trackerMarkers={};
  clearReplayTrails();
  if(mode==='live'){
    setTrackerReplayControlsDisplay('none');
    refreshTrackerPositions();
    if(_trackerPollTimer) clearInterval(_trackerPollTimer);
    _trackerPollTimer=setInterval(refreshTrackerPositions,15000);
  } else {
    if(_trackerPollTimer){ clearInterval(_trackerPollTimer); _trackerPollTimer=null; }
    loadReplayData();
  }
}
async function fetchAllRacePositions(key){
  // PostgREST caps a single response at (typically) 1000 rows — a real
  // race easily exceeds that (a few boats posting every 15s over an hour
  // is already 1000+ rows), so a plain single fetch silently truncates the
  // track. Page through with Range until a page comes back short.
  const PAGE=1000;
  let all=[], offset=0;
  while(true){
    const page=await sbFetch('/rest/v1/race_positions?race_key=eq.'+encodeURIComponent(key)
      +'&order=recorded_at.asc&select=boat_id,lat,lng,heading,speed_kn,recorded_at',
      {headers:{...SBH,'Range':offset+'-'+(offset+PAGE-1)}});
    if(!page||!Array.isArray(page)||!page.length) break;
    all=all.concat(page);
    if(page.length<PAGE) break;
    offset+=PAGE;
  }
  return all;
}
async function loadReplayData(){
  const race=selectedRace||nextRace;
  const listEl=document.getElementById('trackerFleetList');
  if(!race){ setTrackerEmptyState(true,'No race selected','Pick a race first, then come back to replay its tracked positions.'); return; }
  const key=raceKey(race);
  const rows=await fetchAllRacePositions(key);
  if(!rows||!rows.length){
    _replayData=null;
    setTrackerReplayControlsDisplay('none');
    if(listEl) listEl.innerHTML='';
    setTrackerEmptyState(true,'Nothing to replay','No one shared their position for this race (or it\'s aged out after 72h).');
    return;
  }
  setTrackerEmptyState(false);
  setTrackerReplayControlsDisplay('block');
  setReplaySpeed(_replaySpeed);
  const byBoat={};
  rows.forEach(r=>{
    (byBoat[r.boat_id]=byBoat[r.boat_id]||[]).push({t:new Date(r.recorded_at).getTime(),lat:r.lat,lng:r.lng,heading:r.heading,speed_kn:r.speed_kn});
  });
  _replayData=byBoat;
  const times=rows.map(r=>new Date(r.recorded_at).getTime());
  _replayStart=Math.min(...times);
  _replayEnd=Math.max(...times);
  _replayCursor=0;
  drawReplayTrails();
  renderReplayFleetList();
  seekReplay(0);
}
function drawReplayTrails(){
  clearReplayTrails();
  const allPts=[];
  Object.keys(_replayData).forEach(id=>{
    const pts=_replayData[id].map(p=>[p.lat,p.lng]);
    _replayTrails[id]=L.polyline(pts,{color:colourForBoat(id),weight:2,opacity:0.35}).addTo(_trackerMap);
    allPts.push(...pts);
  });
  // Frame the actual track, not wherever the map happened to be centred —
  // a race tracked far from the club's default view (or just a smaller/
  // larger course) would otherwise render mostly off-screen.
  if(allPts.length) _trackerMap.fitBounds(allPts,{padding:[30,30]});
}
function clearReplayTrails(){
  Object.values(_replayTrails).forEach(l=>{ if(_trackerMap) _trackerMap.removeLayer(l); });
  _replayTrails={};
}
function renderReplayFleetList(){
  const listEl=document.getElementById('trackerFleetList');
  if(!listEl||!_replayData) return;
  const nameFor=(id)=>{ const b=boats.find(x=>x.id===id); return b?b.name:id; };
  listEl.innerHTML=Object.keys(_replayData).map(id=>{
    const colour=colourForBoat(id);
    return '<div class="tracker-fleet-row" data-boatid="'+id+'" style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);cursor:pointer">'
      +'<span style="width:10px;height:10px;border-radius:50%;background:'+colour+';flex-shrink:0"></span>'
      +'<span style="flex:1;font-weight:600">'+nameFor(id)+'</span>'
      +'</div>';
  }).join('');
  listEl.querySelectorAll('.tracker-fleet-row').forEach(el=>{
    el.addEventListener('click', ()=>{
      const m=_trackerMarkers[el.dataset.boatid];
      if(m) m.openPopup();
    });
  });
}
function interpolatePosition(points,t){
  if(t<=points[0].t) return points[0];
  const last=points[points.length-1];
  if(t>=last.t) return last;
  for(let i=0;i<points.length-1;i++){
    const a=points[i], b=points[i+1];
    if(t>=a.t&&t<=b.t){
      const frac=(b.t-a.t)>0?(t-a.t)/(b.t-a.t):0;
      return {lat:a.lat+(b.lat-a.lat)*frac, lng:a.lng+(b.lng-a.lng)*frac, heading:a.heading, speed_kn:a.speed_kn};
    }
  }
  return last;
}
function seekReplay(cursorMs){
  if(!_replayData) return;
  const duration=Math.max(0,_replayEnd-_replayStart);
  _replayCursor=Math.max(0,Math.min(cursorMs,duration));
  const t=_replayStart+_replayCursor;
  const nameFor=(id)=>{ const b=boats.find(x=>x.id===id); return b?b.name:id; };
  Object.keys(_replayData).forEach(id=>{
    const p=interpolatePosition(_replayData[id],t);
    const colour=colourForBoat(id);
    upsertBoatMarker(id,p.lat,p.lng,p.heading,colour);
    _trackerMarkers[id].bindPopup('<b>'+nameFor(id)+'</b><br>'
      +(p.speed_kn!=null?p.speed_kn.toFixed(1)+' kn':'—')
      +(p.heading!=null?' · '+Math.round(p.heading)+'°':''));
  });
  updateReplayUI();
}
function updateReplayUI(){
  const scrubber=document.getElementById('trackerScrubber');
  const duration=Math.max(1,_replayEnd-_replayStart);
  if(scrubber){ scrubber.max=duration; scrubber.value=_replayCursor; }
  const label=document.getElementById('trackerTimeLabel');
  if(label) label.textContent=fmtReplayClock(_replayStart+_replayCursor);
}
// Actual wall-clock time at the current scrub position — replaced the old
// elapsed/duration counter (00:00 / 12:34), which told you how far into
// the *replay* you were but not what time it actually was in the race.
function fmtReplayClock(epochMs){
  return new Date(epochMs).toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/Dublin'});
}
function scrubReplay(value){
  pauseReplay();
  seekReplay(+value);
}
function setReplaySpeed(speed){
  _replaySpeed=speed;
  document.querySelectorAll('.tracker-speed-btn').forEach(b=>{
    const on=(+b.dataset.speed===speed);
    b.style.background=on?'rgba(0,174,239,.15)':'transparent';
    b.style.borderColor=on?'var(--teal)':'var(--border)';
    b.style.color=on?'var(--teal)':'var(--muted)';
  });
}
function toggleReplayPlay(){
  if(_replayPlaying) pauseReplay(); else playReplay();
}
function playReplay(){
  if(!_replayData) return;
  const duration=_replayEnd-_replayStart;
  if(_replayCursor>=duration) _replayCursor=0; // restart from the beginning if already at the end
  _replayPlaying=true;
  const btn=document.getElementById('trackerPlayBtn');
  if(btn) btn.textContent='⏸';
  _replayLastTick=performance.now();
  const tick=(now)=>{
    if(!_replayPlaying) return;
    const dt=now-_replayLastTick;
    _replayLastTick=now;
    _replayCursor+=dt*_replaySpeed;
    if(_replayCursor>=duration){
      seekReplay(duration);
      pauseReplay();
      return;
    }
    seekReplay(_replayCursor);
    _replayRAF=requestAnimationFrame(tick);
  };
  _replayRAF=requestAnimationFrame(tick);
}
function pauseReplay(){
  _replayPlaying=false;
  if(_replayRAF){ cancelAnimationFrame(_replayRAF); _replayRAF=null; }
  const btn=document.getElementById('trackerPlayBtn');
  if(btn) btn.textContent='▶';
}

function loginAs(id){
  const b=boats.find(x=>x.id===id); if(!b)return;
  document.querySelectorAll('.boat-btn').forEach(e=>e.classList.remove('active'));
  const btn=document.getElementById('bb-'+id); if(btn)btn.classList.add('active');
  openPinOverlay(id);
}
function openLoginSheet(){
  document.getElementById('loginSheet').classList.add('open');
}
async function enterApp(b,ro,admin){
  currentBoat=b; isRO=ro; isAdmin=!!admin;
  // Reset the sail number field's leftover DOM state from whichever boat
  // was logged in before — on a shared/kiosk device (the exact scenario
  // this field exists for) two boats in a row can both require one, so
  // updateRegisterButton()'s hidden→shown pre-fill guard alone wouldn't
  // catch a same-visibility handoff between them and could leak the
  // previous boat's sail number into this one's registration.
  const sailInputReset=document.getElementById('sailNumberInput');
  if(sailInputReset) sailInputReset.value='';
  const sailRowReset=document.getElementById('sailNumberRow');
  if(sailRowReset) sailRowReset.style.display='none';
  document.body.classList.remove('role-skipper','role-ro','role-admin');
  document.body.classList.add(ro?'role-ro':'role-skipper');
  if(isAdmin) document.body.classList.add('role-admin');
  try{localStorage.setItem('gr_last',b.id);}catch(e){}
  _pushRekeyIfNeeded(); // background: move this device's alerts to the club's current VAPID key
  sbStartSession(isAdmin?'admin':ro?'ro':'skipper', ro?null:b.id, b.name).then(id=>{currentSessionId=id;}).catch(()=>{});
  if(ro) ssSyncOnOpen(); // background: Sail Scoring race list, if it's been a while
  closeSheet('loginSheet');
  // Show boat tag, hide login button
  document.getElementById('loginBtn').style.display='none';
  const tag=document.getElementById('boatTag');
  tag.removeAttribute('style'); // clear any previous inline styles
  tag.style.display='';         // make visible (uses default CSS display)
  document.getElementById('headerBoat').textContent=isAdmin?'Club Admin':ro?'Race Officer':b.name;
  document.getElementById('changePinBtn').style.display=ro?'none':'flex';
  if(ro){
    tag.style.background=isAdmin?'rgba(167,139,250,.1)':'rgba(232,160,32,.1)';
    tag.style.borderColor=isAdmin?'rgba(167,139,250,.4)':'rgba(232,160,32,.4)';
    document.getElementById('headerBoat').style.color=isAdmin?'#a78bfa':'var(--ro)';
    // Land directly on RO tab
    showTab('roTab', null);
    updateRODash();
    buildMarksGrid();
    loadMarks();
    // RO's own currentBoat is a placeholder ({id:'ro',...}, no fleetId) —
    // getNextRaceForBoat() degrades to plain getNextRace() for it, so this
    // resolves the club-wide next race exactly as loadAndDrawCourse() did,
    // but now correctly checks THAT race's own published_courses row
    // instead of the legacy club-wide 'current' singleton. Matters for the
    // RO's own "is tonight's course published" status chip once per-race
    // courses (057) are in use.
    loadAndDrawCourseForBoat();
    loadRegistrations();
    buildPinMgmtList();
    loadProtests();
    initRoFeatures();
    // After initRoFeatures() (which calls applyAllFeatureVisibility()) —
    // safetyOversight is a FEAT_TILE_MAP entry, so whichever of that and
    // this schema-gate runs last wins the tile's visibility. This must be last.
    loadSafetyOversight();
    return;
  }
  document.getElementById('crewList').innerHTML='<div class="empty-state"><div class="icon">⏳</div>Loading…</div>';
  setSyncStatus('syncing');
  await sbEnsureBoat(b);
  await Promise.all([loadBoatConfig(b.id), loadClubSettings()]);
  // Load crew
  const [sbCrew]=await Promise.all([sbLoadCrew(b.id), loadBoatTurnoutCounts(b.id)]);
  if(sbCrew!==null){
    // Guests are one-off crew, recorded via the Pay Race Fees flow — not part of the regular roster
    roster=sbCrew.filter(p=>!p.isGuest); // selected state comes from DB — no need to restore from localStorage
    cacheRosterLocally(b.id, roster);
    saveCrewSelection(b.id); // keep localStorage in sync for offline fallback
    setSyncStatus('ok');
  } else {
    // Offline — use local cache and restore saved selection
    roster=loadRoster(b.id)||[];
    restoreCrewSelection(b.id);
    setSyncStatus('offline');toast('⚠ Offline — using local data');
  }

  showTab('feesTab', null);
  // Update fee tile label to match the active fee model
  const feesLbl=document.getElementById('dc-fees-label');
  if(feesLbl) feesLbl.textContent=FEAT.feeModel==='per-series'?'Series Fees':'Race Fees';
  buildRaceDropdown();
  // Refresh registration state for this boat
  updateRegisterButton();
  // Load looking_for_crew + tracking state for this boat
  if(nextRace){
    sbLoadRegistrations(nextRace).then(regs=>{
      const myReg=(regs||[]).find(r=>r.boat_id===b.id);
      lookingForCrew=myReg?!!myReg.looking_for_crew:false;
      updateCrewWantedChip();
      trackingEnabled=myReg?!!myReg.tracking_enabled:false;
      updateTrackingButton();
      if(trackingEnabled) startPositionSharing(); // resume sharing across reloads/re-logins
    }).catch(()=>{});
  }
  loadAndDrawCourseForBoat();
  renderCrew();
  updateSkipperDash();
  loadBoatSummaryStrip(); // sail no / IRC / next ECHO — boat-specific, not race-specific, so just once per login
  // Apply per-race attendance snapshot — overrides global crew.selected if records exist
  if(nextRace) await applyRaceAttendance(nextRace);
  // Load payment state so dashboard summary is correct from first render
  await loadAndApplyPayments(nextRace);
  // Check if this boat is under protest for the current race
  checkForProtestsAgainstMe();
  // Feature: declaration gate (RCYC) — must come last so UI is ready
  if(FEAT.declaration) checkAndShowDeclaration();
}
function switchBoat(){
  sbEndSession(currentSessionId).catch(()=>{});
  currentSessionId=null;
  currentBoat=null;roster=[];isRO=false;isAdmin=false;isGuest=false;boatConfig={};
  _currentBoatPin=null;_currentRoPin=null;_currentAdminPin=null; // clear session-held pins used to authorize pin/revolut/Stripe/admin-tile changes
  document.body.classList.remove('role-skipper','role-ro','role-admin');
  // Stop countdown timer so it doesn't keep firing after logout
  if(_countdownInterval){clearInterval(_countdownInterval);_countdownInterval=null;}
  stopPositionSharing(); // don't keep broadcasting this boat's GPS after logout — resumes next login if still opted in
  halResultsCache={};halBoatCache={};
  // Return to public view — show login button, hide boat tag
  document.getElementById('boatTag').style.display='none';
  document.getElementById('boatTag').removeAttribute('style');
  document.getElementById('boatTag').style.display='none';
  document.getElementById('headerBoat').removeAttribute('style');
  document.getElementById('loginBtn').style.display='';
  document.getElementById('changePinBtn').style.display='none';
  showTab('registeredTab', null);
  renderRegisteredTab();  // refresh starting line on return to home
}

// ═══════════════════════════════════════════════════════════════
// PER-CLUB FEATURE MODULES
// ═══════════════════════════════════════════════════════════════

// ── RO feature initialisation ─────────────────────────────────────────────────
function initRoFeatures(){
  applyAllFeatureVisibility();
}

// ── RO Features Admin Panel ───────────────────────────────────────────────────
async function openRoFeaturesPanel(){
  openPanel('roFeaturesPanel');
  const fresh=await sbLoadClubSettings();
  if(fresh){ clubSettings=fresh; try{localStorage.setItem('__club_settings__',JSON.stringify(fresh));}catch(e){} }
  renderFeaturesPanel();
}
function renderFeaturesPanel(){
  const f=(clubSettings&&clubSettings.features)||{};
  const groups={};
  FEAT_CATALOG.forEach(item=>{
    if(!groups[item.group]) groups[item.group]=[];
    groups[item.group].push(item);
  });
  let html='';
  Object.keys(groups).forEach(group=>{
    html+=`<div class="sec-head" style="margin-top:16px;margin-bottom:4px"><div class="sec-title">${group}</div></div>`;
    groups[group].forEach(item=>{
      if(item.type==='select'){
        const stored=item.key==='resultsSource'?ssResultsSource():f[item.key];
        const val=stored!==undefined?stored:(FEAT_DEFAULTS[item.key]||(item.options[0].value||item.options[0]));
        const opts=item.options.map(o=>{
          const ov=typeof o==='string'?o:o.value, ol=typeof o==='string'?o:o.label;
          return `<option value="${ov}"${val===ov?' selected':''}>${ol}</option>`;
        }).join('');
        html+=`<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
          <span style="font-size:.9rem;color:var(--white)">${item.label}</span>
          <select onchange="saveFeatureSetting('${item.key}',this.value)"
            style="background:var(--navy);color:var(--white);border:1px solid var(--border);border-radius:6px;padding:5px 10px;font-size:.85rem;cursor:pointer">
            ${opts}
          </select>
        </div>`;
      } else {
        const def=FEAT_DEFAULTS[item.key]!==undefined?FEAT_DEFAULTS[item.key]:true;
        const on=f[item.key]!==undefined?!!f[item.key]:def;
        html+=`<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
          <span style="font-size:.9rem;color:var(--white)">${item.label}${!def?' <span style="font-size:.85rem;color:var(--muted)">(off by default)</span>':''}</span>
          <input type="checkbox" ${on?'checked':''} onchange="saveFeatureSetting('${item.key}',this.checked)"
            style="width:20px;height:20px;accent-color:#00aeef;cursor:pointer;flex-shrink:0">
        </div>`;
      }
    });
  });
  document.getElementById('roFeaturesPanelBody').innerHTML=html;
}
async function saveFeatureSetting(key, value){
  const f=Object.assign({}, (clubSettings&&clubSettings.features)||{}, {[key]:value});
  clubSettings=Object.assign({}, clubSettings, {features:f});
  // Write to both caches immediately — DB save can fail without losing the setting
  try{localStorage.setItem('__features__',JSON.stringify(f));}catch(e){}
  try{localStorage.setItem('__club_settings__',JSON.stringify(clubSettings));}catch(e){}
  applyAllFeatureVisibility();
  const r=await sbSaveClubSettings({features:f});
  if(!r||r._err){ toast('⚠ Saved locally — run migration 012 to persist to DB'); return; }
  toast('✅ Saved');
}

// ── Skipper Declaration (RCYC) ────────────────────────────────────────────────
// Checks whether the current boat's skipper has signed the season declaration.
// Uses localStorage as a fast cache; always verifies against Supabase on first check.
async function checkAndShowDeclaration(){
  if(!currentBoat||!FEAT.declaration) return;
  const key='decl_'+(_C.slug||'club')+'_'+currentBoat.id+'_'+CY;
  const cached=localStorage.getItem(key);
  if(cached==='1') return; // already declared this season — skip DB check
  // Try DB
  const decl=await sbLoadDeclaration(currentBoat.id, CY);
  if(decl){
    try{localStorage.setItem(key,'1');}catch(e){}
    return; // already on record
  }
  // Not declared — show the gate
  openDeclarationPanel();
}

function openDeclarationPanel(){
  const p=document.getElementById('declarationPanel');
  if(!p) return;
  // Render
  const docsHtml=(sis,rrs,safety)=>`
    <a href="${sis||'#'}" target="_blank" rel="noopener" style="color:var(--teal);font-size:.8rem">View Sailing Instructions ↗</a>
    <a href="${rrs||'#'}" target="_blank" rel="noopener" style="color:var(--teal);font-size:.8rem;margin-left:12px">View RRS ↗</a>
    <a href="${safety||'#'}" target="_blank" rel="noopener" style="color:var(--teal);font-size:.8rem;margin-left:12px">View Safety Documents ↗</a>
  `;
  document.getElementById('declBoatName').textContent=currentBoat.name;
  const yrEl=document.getElementById('declYear'); if(yrEl) yrEl.textContent=CY;
  document.getElementById('declDocLinks').innerHTML=docsHtml(DECL_DOCS.sis,DECL_DOCS.rrs,DECL_DOCS.safety);
  // Reset form
  ['declReadSIs','declReadRRS','declReadSafety','declAccept'].forEach(id=>{
    const el=document.getElementById(id); if(el) el.checked=false;
  });
  const nameEl=document.getElementById('declSkipperName'); if(nameEl) nameEl.value='';
  p.style.display='flex';
  requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('open')));
}

async function submitDeclaration(){
  const nameEl=document.getElementById('declSkipperName');
  const name=(nameEl&&nameEl.value.trim())||'';
  if(!name){toast('Please enter the skipper name');return;}
  const checks=['declReadSIs','declReadRRS','declReadSafety','declAccept'];
  for(const id of checks){
    const el=document.getElementById(id);
    if(!el||!el.checked){toast('Please confirm all boxes');return;}
  }
  const btn=document.getElementById('declSubmitBtn');
  if(btn){btn.disabled=true;btn.textContent='Submitting…';}
  const ok=await sbSaveDeclaration(currentBoat.id,name,CY);
  if(btn){btn.disabled=false;btn.textContent='Sign & Continue';}
  if(ok&&!ok._err){
    const key='decl_'+(_C.slug||'club')+'_'+currentBoat.id+'_'+CY;
    try{localStorage.setItem(key,'1');}catch(e){}
    const p=document.getElementById('declarationPanel');
    if(p){p.classList.remove('open');setTimeout(()=>{p.style.display='none';},300);}
    toast('✅ Declaration submitted — thank you');
  } else {
    toast('⚠ Could not save declaration — please try again');
  }
}

// ── Course Card (RCYC) ────────────────────────────────────────────────────────
let courseCardData=[]; // cached course card entries

async function openCourseCardPanel(){
  const p=document.getElementById('roCourseCardPanel');
  if(!p) return;
  p.style.display='flex';
  requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('open')));
  if(!courseCardData.length) courseCardData=await sbLoadCourseCard();
  populateCcLineSelects();
  renderCourseCardList();
}

function populateCcLineSelects(){
  const startSel=document.getElementById('ccStartLineSel');
  const finishSel=document.getElementById('ccFinishLineSel');
  if(!startSel||!finishSel) return;
  const opts=LINES.filter(l=>l.isActive!==false).map(l=>
    `<option value="${l.id}">${l.name}</option>`).join('');
  startSel.innerHTML=opts;
  finishSel.innerHTML=opts;
  startSel.value=selectedStartLineId;
  finishSel.value=selectedFinishLineId;
}

function ccLineChange(which, id){
  if(which==='start') selectedStartLineId=id;
  else selectedFinishLineId=id;
  if(selectedCourseCardEntry) selectCourseCardCourse(selectedCourseCardEntry.number);
}

function renderCourseCardList(filter){
  const list=document.getElementById('courseCardList');
  if(!list) return;
  if(!courseCardData.length){
    list.innerHTML='<div class="empty-state"><div class="icon">📋</div><div>No courses loaded</div></div>';
    return;
  }
  const q=(filter||'').toLowerCase();
  const visible=q?courseCardData.filter(c=>String(c.number).includes(q)||c.wind_direction.toLowerCase().includes(q)||(c.name||'').toLowerCase().includes(q)):courseCardData;
  if(!visible.length){list.innerHTML='<div class="empty-state" style="padding:16px;color:var(--muted)">No matching courses</div>';return;}
  // Group by wind direction
  const groups={};
  visible.forEach(c=>{
    if(!groups[c.wind_direction]) groups[c.wind_direction]=[];
    groups[c.wind_direction].push(c);
  });
  list.innerHTML=Object.entries(groups).map(([dir,courses])=>`
    <div style="margin-bottom:14px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;color:var(--muted);letter-spacing:.1em;text-transform:uppercase;margin-bottom:6px">
        ${dir} Wind
      </div>
      ${courses.map(c=>{
        const rounds=Array.isArray(c.rounds)?c.rounds:(typeof c.rounds==='string'?JSON.parse(c.rounds):[]);
        const lastDist=rounds.length?rounds[rounds.length-1].distance_nm:'—';
        return `<div onclick="selectCourseCardCourse(${c.number})"
          style="background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:10px;
          padding:12px 14px;margin-bottom:6px;cursor:pointer;transition:border-color .15s"
          onmouseover="this.style.borderColor='var(--teal)'" onmouseout="this.style.borderColor='var(--border)'">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.05rem;font-weight:800;color:var(--white)">
              Course ${c.number}${c.name?' — '+c.name:''}${c.grassy_walk_note?'<span style="font-size:.85rem;color:var(--gold);margin-left:6px">**GW</span>':''}
            </span>
            <span style="font-size:.8rem;color:var(--muted)">${lastDist} nm</span>
          </div>
          ${rounds.map(r=>`<div style="font-size:.8rem;color:var(--muted);margin-bottom:2px">
            <span style="color:var(--teal);font-weight:700">${r.label}:</span> ${r.marks} <em style="color:rgba(255,255,255,.35)">(${r.distance_nm} nm)</em>
          </div>`).join('')}
        </div>`;
      }).join('')}
    </div>
  `).join('');
}

// ── Course Card → diagram: parse round text, cross-reference real marks ────
// Course card "marks" text (e.g. "Ringabella (P) – W2 (P) – Cage (S)") is
// free text, not structured — this splits each round on the en-dash
// separator, extracts each mark's name + rounding side, and resolves it
// against the live Marks Manager list so the same buildCourseSvg() used by
// the manual Course Builder can render it. Rounds are sequential STAGES of
// one continuous course, not repeated laps (RCYC's own course cards confirm
// this — round 2 picks up wherever round 1 left off, e.g. Course 1's Cage
// is visited once in round 1 and again in round 2 from a different leg) —
// each resolved mark is tagged with its stage index so the diagram can
// colour each stage differently. Marks that don't resolve (not yet added to
// the Marks Manager) are skipped, not fatal. Re-run at render time rather
// than resolved once at publish — if the RO adds a missing mark to Marks
// Manager later, an already-published diagram improves automatically. See
// chat 2026-07-26.
const COURSE_CARD_MOJIBAKE_DASH=/â€“/g; // en-dash mis-decoded as Windows-1252, seen in RCYC's seed data
function parseCourseCardMarks(entry){
  const rounds=Array.isArray(entry.rounds)
    ?entry.rounds
    :(typeof entry.rounds==='string'?JSON.parse(entry.rounds):[]);
  const markEntries=[];
  const unresolved=[];
  rounds.forEach((round,stage)=>{
    const text=(round.marks||'').replace(COURSE_CARD_MOJIBAKE_DASH,'–');
    text.split(/[–—]/).map(s=>s.trim()).filter(Boolean).forEach(seg=>{
      if(/^finish$/i.test(seg)) return; // sentinel — buildCourseSvg draws the finish line separately
      const m=seg.match(/^(.*?)\s*\(([PSps])\)\s*$/);
      const name=(m?m[1]:seg).trim();
      const rounding=m&&m[2].toUpperCase()==='S'?'starboard':'port';
      const mark=MARKS.find(x=>x.name.toLowerCase()===name.toLowerCase());
      if(mark) markEntries.push({id:mark.id,rounding,stage});
      else unresolved.push(name);
    });
  });
  return {markEntries,unresolved:[...new Set(unresolved)]};
}

let selectedCourseCardEntry=null;

function selectCourseCardCourse(number){
  selectedCourseCardEntry=courseCardData.find(c=>c.number===number)||null;
  if(!selectedCourseCardEntry) return;
  const preview=document.getElementById('courseCardPreview');
  if(!preview) return;
  const rounds=Array.isArray(selectedCourseCardEntry.rounds)
    ?selectedCourseCardEntry.rounds
    :(typeof selectedCourseCardEntry.rounds==='string'?JSON.parse(selectedCourseCardEntry.rounds):[]);
  const lastDist=rounds.length?rounds[rounds.length-1].distance_nm:'—';
  const gwNote=selectedCourseCardEntry.grassy_walk_note
    ?'<div style="font-size:.85rem;color:var(--gold);margin-top:6px">** When Grassy Walk line in use: insert Dosco (P) as Mark 1</div>':''
  ;
  const STAGE_COLORS=['#00b4d8','#fee01e','#ff8c42','#9b59b6','#5c9bd6','#e91e8c'];
  const {markEntries,unresolved}=parseCourseCardMarks(selectedCourseCardEntry);
  const diagramHtml=markEntries.length
    ?buildCourseSvg(markEntries,null,getLineById(selectedStartLineId),getLineById(selectedFinishLineId))
    :'';
  const unresolvedNote=unresolved.length
    ?`<div style="font-size:.85rem;color:var(--gold);margin-bottom:10px">⚠ Not shown on diagram (not in Marks Manager yet): ${unresolved.join(', ')}</div>`
    :'';
  preview.innerHTML=`
    ${diagramHtml?`<div style="background:var(--navy);border-radius:10px;padding:8px;margin-bottom:10px">${diagramHtml}</div>`:''}
    ${unresolvedNote}
    <div style="background:rgba(0,188,212,.08);border:1px solid rgba(0,188,212,.3);border-radius:10px;padding:14px;margin-bottom:12px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:800;color:var(--white);margin-bottom:8px">
        Course ${selectedCourseCardEntry.number}${selectedCourseCardEntry.name?' — '+selectedCourseCardEntry.name:''}
        <span style="font-size:.8rem;font-weight:400;color:var(--muted);margin-left:8px">${selectedCourseCardEntry.wind_direction} Wind · ${lastDist} nm</span>
      </div>
      ${rounds.map((r,i)=>`<div style="margin-bottom:5px">
        <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;color:${STAGE_COLORS[i%STAGE_COLORS.length]}">${r.label}:</span>
        <span style="font-size:.88rem;color:var(--fg)"> ${r.marks}</span>
        <span style="font-size:.85rem;color:var(--muted)"> (${r.distance_nm} nm)</span>
      </div>`).join('')}
      ${gwNote}
    </div>
    <button onclick="publishFromCourseCard()" class="btn btn-ro" style="width:100%;padding:12px">
      🚀 Publish Course ${selectedCourseCardEntry.number} to Skippers
    </button>
  `;
  preview.scrollIntoView({behavior:'smooth',block:'nearest'});
}

async function publishFromCourseCard(){
  if(!selectedCourseCardEntry){toast('Select a course first');return;}
  const rounds=Array.isArray(selectedCourseCardEntry.rounds)
    ?selectedCourseCardEntry.rounds
    :(typeof selectedCourseCardEntry.rounds==='string'?JSON.parse(selectedCourseCardEntry.rounds):[]);
  const course={
    id:'current',
    name:'Course '+selectedCourseCardEntry.number+(selectedCourseCardEntry.name?' — '+selectedCourseCardEntry.name:''),
    marks:[],  // course card courses use text descriptions, not individual lat/lng marks
    windDeg:resolveWindDeg(),
    windDir:selectedCourseCardEntry.wind_direction,
    race_name:selectedRace?selectedRace.label:'',
    notes:(document.getElementById('courseCardNotes')&&document.getElementById('courseCardNotes').value.trim())||'',
    published_at:new Date().toISOString(),
    startLineId:selectedStartLineId,
    finishLineId:selectedFinishLineId,
    courseNumber:selectedCourseCardEntry.number,
    rounds
  };
  setSyncStatus('syncing');
  const ok=await sbSaveCourse(course);
  if(ok){
    publishedCourse=course;
    setSyncStatus('ok');
    roDashCoursePublished=true;
    updateROChips(roDashRegsCount,roDashProtestsCount,roDashCoursePublished);
    updateHomeChips();
    closePanel('roCourseCardPanel');
    toast('✅ Course '+selectedCourseCardEntry.number+' published to all skippers!');
    notifyPush('course_published',{raceLabel:selectedRace?selectedRace.label:''});
  } else {
    setSyncStatus('offline');
    toast('⚠ Could not save course — check connection');
  }
}

// ── Series Fees (RCYC) ────────────────────────────────────────────────────────
// Routes the fee tile to the correct panel depending on feeModel.
function openFeePanel(){
  if(FEAT.feeWizard&&SCHEMA_HAS_DAY_SCOPED_PAYMENTS) openFeeWizard(nextRace?nextRace.date:new Date());
  else if(FEAT.feeModel==='per-series') openSeriesFeesPanel();
  else openRaceFeesPanel();
}

async function openSeriesFeesPanel(){
  const p=document.getElementById('seriesFeesPanel');
  if(!p) return;
  p.style.display='flex';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    p.classList.add('open');
    renderSeriesFeesPanel();
  }));
}

async function renderSeriesFeesPanel(){
  const body=document.getElementById('seriesFeesBody');
  if(!body) return;
  body.innerHTML='<div style="text-align:center;padding:24px;color:var(--muted)">Loading…</div>';
  if(!currentBoat){body.innerHTML='<div style="padding:16px;color:var(--warn)">No boat selected</div>';return;}
  const fees=await sbLoadSeriesFees(currentBoat.id, CY);
  // Get distinct series names from allRaces
  const seriesNames=[...new Set(allRaces.map(r=>r.series).filter(Boolean))];

  const paidSeriesNames=new Set(fees.map(f=>f.series_name));
  body.innerHTML=`
    <div style="margin-bottom:18px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;color:var(--muted);letter-spacing:.08em;text-transform:uppercase;margin-bottom:8px">${CY} Series — Payment Status</div>
      ${seriesNames.length?seriesNames.map(s=>`
        <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,.04);border:1px solid ${paidSeriesNames.has(s)?'rgba(45,198,83,.35)':'var(--border)'};border-radius:10px;padding:11px 14px;margin-bottom:6px">
          <div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:.95rem;color:var(--white)">${s}</div>
            ${paidSeriesNames.has(s)?'<div style="font-size:.85rem;color:var(--success)">✓ Paid</div>':'<div style="font-size:.85rem;color:var(--muted)">Not yet recorded</div>'}
          </div>
          ${paidSeriesNames.has(s)
            ?''
            :`<button onclick="showSeriesPaymentForm('${s.replace(/'/g,"\\\'")}')"
              style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;padding:6px 12px;border-radius:8px;background:var(--teal);color:#fff;border:none;cursor:pointer">
              Record
            </button>`
          }
        </div>
      `).join('')
      :'<div style="padding:16px;text-align:center;color:var(--muted);font-size:.85rem">No series found in schedule</div>'}
    </div>
    <div id="seriesPaymentFormDiv" style="display:none"></div>
    ${fees.length?`
      <div style="margin-top:10px">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;color:var(--muted);letter-spacing:.08em;text-transform:uppercase;margin-bottom:8px">Payment History</div>
        ${fees.map(f=>`
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)">
            <div>
              <div style="font-size:.88rem;color:var(--fg)">${f.series_name}</div>
              <div style="font-size:.85rem;color:var(--muted)">${f.method} · ${new Date(f.paid_at).toLocaleDateString('en-IE',{timeZone:'Europe/Dublin'})}</div>
            </div>
            <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;color:var(--success)">€${Number(f.amount).toFixed(2)}</span>
          </div>
        `).join('')}
      </div>
    `:''}
  `;
}

function showSeriesPaymentForm(seriesName){
  const div=document.getElementById('seriesPaymentFormDiv');
  if(!div) return;
  div.style.display='block';
  div.innerHTML=`
    <div style="background:rgba(0,188,212,.07);border:1px solid rgba(0,188,212,.3);border-radius:10px;padding:14px;margin-bottom:12px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-weight:700;margin-bottom:10px;color:var(--white)">Record payment for <em>${seriesName}</em></div>
      <div class="ro-row" style="margin-bottom:8px">
        <label style="min-width:70px;font-size:.85rem">Amount (€)</label>
        <input id="sfAmount" type="number" step="0.01" min="0" placeholder="0.00"
          style="flex:1;padding:7px 10px;border-radius:8px;border:1px solid var(--border);background:var(--navy);color:var(--white);font-size:.9rem">
      </div>
      <div class="ro-row" style="margin-bottom:10px">
        <label style="min-width:70px;font-size:.85rem">Method</label>
        <select id="sfMethod" style="flex:1;padding:7px 10px;border-radius:8px;border:1px solid var(--border);background:var(--navy);color:var(--white);font-size:.9rem">
          <option>Cash</option><option>Card</option>
        </select>
      </div>
      <div style="display:flex;gap:8px">
        <button onclick="confirmSeriesPayment('${seriesName.replace(/'/g,"\\\'")}')"
          style="flex:1;padding:9px;border-radius:9px;background:var(--teal);color:#fff;border:none;font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:700;cursor:pointer">
          Save Payment
        </button>
        <button onclick="document.getElementById('seriesPaymentFormDiv').style.display='none'"
          style="padding:9px 14px;border-radius:9px;background:transparent;color:var(--muted);border:1px solid var(--border);cursor:pointer">
          Cancel
        </button>
      </div>
    </div>
  `;
  div.scrollIntoView({behavior:'smooth',block:'nearest'});
}

async function confirmSeriesPayment(seriesName){
  const amount=parseFloat(document.getElementById('sfAmount')?.value)||0;
  const method=document.getElementById('sfMethod')?.value||'Cash';
  if(amount<=0){toast('Enter a valid amount');return;}
  const ok=await sbSaveSeriesFee(currentBoat.id,seriesName,CY,amount,method,'');
  if(ok&&!ok._err){
    toast('✅ Payment recorded');
    renderSeriesFeesPanel();
  } else {
    toast('⚠ Could not save — try again');
  }
}

async function renderRegisteredTab(){
  const label=document.getElementById('regRaceLabel'); // legacy — may be null in new dashboard
  const list=document.getElementById('registeredList');
  if(!nextRace){if(list)list.innerHTML='<div class="empty-state"><div class="icon">📅</div><div>'+NO_RACING_MSG+'</div></div>';return;}
  if(label) label.textContent=nextRace.label+' · '+nextRace.date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'});
  list.innerHTML='<div class="empty-state"><div class="icon">⏳</div><div>Loading…</div></div>';
  const regs=await sbLoadRegistrations(nextRace);
  if(!regs||!regs.length){
    list.innerHTML='<div class="empty-state"><div class="icon">⛵</div><div>No boats registered yet</div></div>';
    return;
  }
  const regBoats=regs.map(r=>{
    const b=boats.find(x=>x.id===r.boat_id);
    // Flag boats whose fleet requires a sail number but whose registration
    // doesn't have one — a visual nudge only, per "worry about the specific
    // processes later": nothing here blocks racing or forces a fix.
    return b?{...b,_missingSail:fleetRequiresSailNumber(b)&&!r.sail_number}:null;
  }).filter(Boolean);
  // Default tap is "who is this" (openBoatSummary), not login — the real
  // use case here is a crew member checking who else is racing today, not
  // logging in as someone else's boat. Login stays available as a small,
  // deliberate key-icon button (event.stopPropagation() so it doesn't also
  // open the summary), and again inside the summary sheet itself.
  const rowHtml=b=>
    '<div onclick="openBoatSummary(\''+b.id+'\')" style="display:flex;align-items:center;gap:12px;padding:12px 14px;background:rgba(255,255,255,.04);'+
    'border:1px solid var(--border);border-radius:10px;margin-bottom:8px;cursor:pointer;">'+
    '<span style="font-size:1.4rem">'+b.icon+'</span>'+
    '<span style="font-family:\'Barlow Condensed\',sans-serif;font-size:1rem;font-weight:800;color:var(--white)">'+b.name+'</span>'+
    (b._missingSail?'<span title="No sail number on file" style="font-size:.85rem">⚠️</span>':'')+
    '<button class="row-login-btn" style="margin-left:auto" title="Login as '+escHtml(b.name)+'" onclick="event.stopPropagation();loginAs(\''+b.id+'\')">🔑</button>'+
    '</div>';
  if(!activeFleets().length){
    list.innerHTML=regBoats.map(rowHtml).join('');
    return;
  }
  // Grouped only once a club has actual fleets — subheading style matches
  // loadAndRenderDocs()'s document categories for visual consistency.
  list.innerHTML=groupBoatsByFleet(regBoats).map((g,i)=>
    '<div style="font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;'+(i===0?'margin-bottom:8px':'margin:16px 0 8px')+'">'+escHtml(g.name)+'</div>'+
    g.boats.map(rowHtml).join('')
  ).join('');
}

// Read-only "who is this boat" view — default tap action on the Crew tab's
// Starting Line list (renderRegisteredTab). Reuses _fetchBoatRatingData(),
// the same cached national/HalSail lookup the (logged-in) Boat Profile
// panel uses, so this is normally near-instant after the first fetch of
// the day.
let _boatSummaryId=null;
let _boatSummaryInfoMd=''; // stashed by renderBoatSummaryBody(), read by openBoatInfoReadOnly() — see there
function openBoatSummary(id){
  const b=boats.find(x=>x.id===id); if(!b) return;
  _boatSummaryId=id;
  const body=document.getElementById('boatSummaryBody');
  if(body) body.innerHTML='<div class="empty-state"><div class="icon">⏳</div><div>Loading…</div></div>';
  document.getElementById('boatSummarySheet').classList.add('open');
  // Boat Info is its own isolated fetch (see openBoatInfoPanel()'s comment
  // for why) — a plain no() resolve when the schema isn't there yet, so
  // this summary sheet degrades to exactly its pre-066 shape rather than
  // failing the whole thing.
  const infoPromise=SCHEMA_HAS_BOAT_INFO
    ?sbFetch('/rest/v1/boats?id=eq.'+id+'&select=info_md,info_public').then(r=>(Array.isArray(r)&&r[0])?r[0]:null)
    :Promise.resolve(null);
  Promise.all([_fetchBoatRatingData().catch(()=>({national:[],halEcho:{current:{},next:{}}})),infoPromise])
    .then(([{national,halEcho},boatInfo])=>renderBoatSummaryBody(b,national,halEcho,boatInfo));
}
function renderBoatSummaryBody(b,nationalBoats,halEcho,boatInfo){
  const body=document.getElementById('boatSummaryBody');
  if(!body) return;
  const byNorm={};
  (nationalBoats||[]).forEach(x=>{ byNorm[normBoatName(x.boatName)]=x; });
  const norm=normBoatName(b.name);
  const match=byNorm[norm];
  const irc=match&&match.ircTCC?match.ircTCC:'';
  const nextEcho=halEcho&&halEcho.next?halEcho.next[norm]:null;
  const isReg=registeredBoatIds.has(b.id);

  const photoUrl=b.photoUrl||'';
  const photoBox=photoUrl
    ?'<div style="width:140px;height:140px;border-radius:12px;overflow:hidden;margin:0 auto 14px">'
      +'<img src="'+escHtml(photoUrl)+'" alt="'+escHtml(b.name)+'" style="width:100%;height:100%;object-fit:contain;background:rgba(255,255,255,.04);display:block">'
      +'</div>'
    :'<div style="font-size:3rem;text-align:center;margin-bottom:8px">'+escHtml(b.icon||'⛵')+'</div>';

  body.innerHTML=
    photoBox
    +'<div style="text-align:center;margin-bottom:16px">'
      +'<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:1.5rem;font-weight:800;color:var(--white)">'+escHtml(b.name)+'</div>'
      +(b.sailNumber?'<div style="font-size:.85rem;color:var(--muted);margin-top:2px">'+escHtml(b.sailNumber)+'</div>':'')
      +(isReg?'<div style="display:inline-block;margin-top:8px;font-size:.85rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--success);background:rgba(45,198,83,.1);border:1px solid rgba(45,198,83,.3);border-radius:20px;padding:3px 12px">✓ Registered</div>':'')
    +'</div>'
    +'<div style="display:flex;gap:10px">'
      +'<div style="flex:1;background:rgba(255,255,255,.05);border:1px solid var(--border);border-radius:10px;padding:14px;text-align:center">'
        +'<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:1.6rem;font-weight:800;color:'+(irc?'var(--white)':'var(--muted)')+'">'+(irc||'—')+'</div>'
        +'<div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;font-weight:700;margin-top:2px">IRC TCC</div>'
      +'</div>'
      +'<div style="flex:1;background:rgba(45,198,83,.08);border:1px solid rgba(45,198,83,.2);border-radius:10px;padding:14px;text-align:center">'
        +'<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:1.6rem;font-weight:800;color:'+(nextEcho!=null?'var(--success)':'var(--muted)')+'">'+(nextEcho!=null?nextEcho:'—')+'</div>'
        +'<div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;font-weight:700;margin-top:2px">Next ECHO</div>'
      +'</div>'
    +'</div>'
    // Only when THIS boat's skipper has explicitly opted in (info_public) —
    // see openBoatInfoPanel()'s comment. A visitor here has no boat PIN at
    // all, so this is the one and only gate.
    +(boatInfo&&boatInfo.info_public&&(boatInfo.info_md||'').trim()
      ?'<button class="btn btn-ghost" style="width:100%;padding:11px;margin-top:12px" onclick="openBoatInfoReadOnly()">📖 Boat Info</button>'
      :'');
  // Stashed here, not passed through the onclick HTML string above — the
  // markdown text can contain quote characters that would otherwise break
  // out of that attribute. openBoatInfoReadOnly() reads it back from here.
  _boatSummaryInfoMd=(boatInfo&&boatInfo.info_public)?(boatInfo.info_md||''):'';
}
function loginFromBoatSummary(){
  if(_boatSummaryId) loginAs(_boatSummaryId);
}
// add boat
function showAddBoatForm(){document.getElementById('addBoatForm').style.display='block';document.getElementById('addBoatBtn').style.display='none';document.getElementById('newBoatName').focus();}
function hideAddBoatForm(){document.getElementById('addBoatForm').style.display='none';document.getElementById('addBoatBtn').style.display='block';document.getElementById('newBoatName').value='';}
function submitAddBoat(){
  const name=document.getElementById('newBoatName').value.trim();
  const icon='⛵'; // default, no longer user-selectable
  if(!name){toast('Enter a boat name');return;}
  const id=name.toLowerCase().replace(/[^a-z0-9]/g,'')||'boat'+Date.now();
  if(boats.find(b=>b.id===id)){toast('Boat already exists');return;}
  const nb={id,name,icon};
  boats.push(nb);
  const c=loadCustom();c.push(nb);saveCustom(c);
  // Also persist to Supabase so it appears on other devices
  sbFetch('/rest/v1/boats',{method:'POST',
    headers:{...SBH,'Prefer':'resolution=ignore-duplicates,return=minimal'},
    body:JSON.stringify({id,name,icon,pin:'0000',revolut_user:'',stripe_link:''})
  });
  hideAddBoatForm();
  renderBoatGrid();
  setTimeout(()=>loginAs(id),80);
}

// RO-only add boat (no loginAs — just refresh the panel and boat grid)
function roShowAddBoatForm(){
  document.getElementById('roAddBoatForm').style.display='block';
  document.getElementById('roAddBoatBtn').style.display='none';
  document.getElementById('ro-newBoatName').focus();
}
function roHideAddBoatForm(){
  document.getElementById('roAddBoatForm').style.display='none';
  document.getElementById('roAddBoatBtn').style.display='block';
  document.getElementById('ro-newBoatName').value='';
}
function roSubmitAddBoat(){
  const name=document.getElementById('ro-newBoatName').value.trim();
  if(!name){toast('Enter a boat name');return;}
  const id=name.toLowerCase().replace(/[^a-z0-9]/g,'')||'boat'+Date.now();
  if(boats.find(b=>b.id===id)){toast('Boat already exists');return;}
  const nb={id,name,icon:'⛵'};
  boats.push(nb);
  const c=loadCustom();c.push(nb);saveCustom(c);
  sbFetch('/rest/v1/boats',{method:'POST',
    headers:{...SBH,'Prefer':'resolution=ignore-duplicates,return=minimal'},
    body:JSON.stringify({id,name,icon:'⛵',pin:'0000',revolut_user:'',stripe_link:''})
  });
  roHideAddBoatForm();
  renderBoatGrid();
  buildPinMgmtList();
  toast('✅ '+name+' added');
}

// ═══════════════════════════════════════════════════════════════
// PIN SYSTEM
// ═══════════════════════════════════════════════════════════════
// PIN SYSTEM — see getBoatPin/setBoatPin/getRoPin/setRoPin below
// ═══════════════════════════════════════════════════════════════

let pinEntry='', pinContext=null; // context: 'ro' | 'admin' | {boatId}
function openPinOverlay(ctx){
  pinEntry=''; pinContext=ctx;
  updatePinDots();
  document.getElementById('pinError').textContent='';
  const box=document.getElementById('pinBox');
  const accent=ctx==='ro'?'var(--ro)':ctx==='admin'?'#a78bfa':'var(--teal)';
  box.style.setProperty('--pin-accent', accent);
  document.getElementById('pinTitle').style.color=accent;
  if(ctx==='ro'){
    document.getElementById('pinTitle').textContent='🎌 Race Officer';
    document.getElementById('pinSubtitle').textContent='Enter the Race Officer PIN';
  } else if(ctx==='admin'){
    document.getElementById('pinTitle').textContent='🔑 Club Admin';
    document.getElementById('pinSubtitle').textContent='Enter the Club Admin PIN';
  } else {
    const b=boats.find(x=>x.id===ctx);
    document.getElementById('pinTitle').textContent=(b?b.icon+' '+b.name:'Boat');
    document.getElementById('pinSubtitle').textContent='Enter your 4-digit PIN';
  }
  document.getElementById('pinOverlay').classList.add('open');
}
function closePinOverlay(){
  document.getElementById('pinOverlay').classList.remove('open');
  pinContext=null;
}
function pinKey(k){ if(pinEntry.length>=4)return; pinEntry+=k; updatePinDots(); if(pinEntry.length===4)checkPin(); }
function pinBack(){ pinEntry=pinEntry.slice(0,-1); updatePinDots(); }
function pinClear(){ pinEntry=''; updatePinDots(); }
function updatePinDots(){ for(let i=0;i<4;i++) document.getElementById('pd'+i).classList.toggle('filled',i<pinEntry.length); }
async function checkPin(){
  const ctx=pinContext; // save before closePinOverlay nulls it
  const errEl=document.getElementById('pinError');

  // RO PIN — verified server-side (migration 040), never compared client-side.
  if(ctx==='ro'){
    errEl.textContent='Checking…';
    const res=await sbRpc('verify_ro_pin',{p_pin:pinEntry});
    // Offline/network failure — fall back to the last pin that verified
    // successfully on this device, same resilience as the boat flow below.
    const ok = (res===true) || ((res===null||res._err) && pinEntry===(localStorage.getItem('_roPinCache')||''));
    if(ok){
      _currentRoPin=pinEntry;
      try{localStorage.setItem('_roPinCache',pinEntry);}catch(e){}
      closePinOverlay();
      await _settingsReady.catch(()=>{});
      enterApp({id:'ro',name:'Race Officer',icon:'🎌'},true);
    } else {
      errEl.textContent='Incorrect PIN';
      pinEntry=''; updatePinDots();
      setTimeout(()=>{ errEl.textContent=''; },2000);
    }
    return;
  }

  // Club Admin login — the Admin PIN (042) is its own login for the
  // season-setup/financial tiles (migration 071), no longer a second tier
  // inside RO mode. Same server-side verify + offline fallback as the RO PIN.
  if(ctx==='admin'){
    errEl.textContent='Checking…';
    const res=await sbRpc('verify_admin_pin',{p_pin:pinEntry});
    const ok = (res===true) || ((res===null||res._err) && pinEntry===(localStorage.getItem('_adminPinCache')||''));
    if(ok){
      _currentAdminPin=pinEntry;
      try{localStorage.setItem('_adminPinCache',pinEntry);}catch(e){}
      closePinOverlay();
      await _settingsReady.catch(()=>{});
      enterApp({id:'admin',name:'Club Admin',icon:'🔑'},true,true);
    } else {
      errEl.textContent='Incorrect PIN';
      pinEntry=''; updatePinDots();
      setTimeout(()=>{ errEl.textContent=''; },2000);
    }
    return;
  }

  // Boat PIN — verified server-side (migration 040); falls back to the last
  // pin that verified successfully on this device if offline.
  errEl.textContent='Checking…';
  const res=await sbRpc('verify_boat_pin',{p_boat_id:ctx,p_pin:pinEntry});
  let ok, isDefault=false;
  if(Array.isArray(res)&&res.length){
    ok=!!res[0].ok; isDefault=!!res[0].is_default;
  } else {
    // offline/network/permission failure — fall back to cache
    ok = pinEntry===getBoatPin(ctx);
    isDefault = ok && pinEntry==='0000';
  }

  if(ok){
    errEl.textContent='';
    _currentBoatPin=pinEntry;
    try{
      const c=localStorage.getItem('cfg_'+ctx);
      const obj=c?JSON.parse(c):{};
      obj.pin=pinEntry;
      localStorage.setItem('cfg_'+ctx,JSON.stringify(obj));
    }catch(e){}
    closePinOverlay();
    await _settingsReady.catch(()=>{});
    const b=boats.find(x=>x.id===ctx);
    if(b) enterApp(b,false).then(()=>{
      if(isDefault) showDefaultPinModal();
    });
  } else {
    errEl.textContent='Incorrect PIN';
    pinEntry=''; updatePinDots();
    setTimeout(()=>{ errEl.textContent=''; },2000);
  }
}

function showDefaultPinModal(){
  const m=document.getElementById('defaultPinModal');
  if(m) m.style.display='flex';
}
function closeDefaultPinModal(changePinNow){
  const m=document.getElementById('defaultPinModal');
  if(m) m.style.display='none';
  if(changePinNow) openChangePinFlow();
}

// ── Change PIN flow ──────────────────────────────────────────
let cpEntry='', cpTargetId=null;
function openChangePinFlow(){
  // Can be called from "Change PIN" link inside PIN overlay, or from the header 🔑 button
  closePinOverlay();
  cpEntry=''; cpTargetId=pinContext||currentBoat?.id||null;
  updateCpDots();
  document.getElementById('cpError').textContent='';
  const b=cpTargetId&&cpTargetId!=='ro'?boats.find(x=>x.id===cpTargetId):null;
  document.getElementById('cpTitle').textContent= b?'🔑 Change PIN — '+b.name:'🔑 Change RO PIN';
  document.getElementById('cpSubtitle').textContent='Enter new 4-digit PIN';
  document.getElementById('changePinOverlay').classList.add('open');
}
// Reachable from Club Settings (already Admin-gated to get there)
function openChangePinForAdmin(){
  cpEntry=''; cpTargetId='admin';
  updateCpDots();
  document.getElementById('cpError').textContent='';
  document.getElementById('cpTitle').textContent='🔑 Change Club Admin PIN';
  document.getElementById('cpSubtitle').textContent='Enter new 4-digit PIN';
  document.getElementById('changePinOverlay').classList.add('open');
}
// RO can change any boat's PIN from settings panel
function openChangePinForBoat(id){
  cpEntry=''; cpTargetId=id;
  updateCpDots();
  document.getElementById('cpError').textContent='';
  const b=boats.find(x=>x.id===id);
  document.getElementById('cpTitle').textContent=b?'🔑 Change PIN — '+b.name:'🔑 Change PIN';
  document.getElementById('cpSubtitle').textContent='Enter new 4-digit PIN';
  document.getElementById('changePinOverlay').classList.add('open');
}
function closeChangePinOverlay(){ document.getElementById('changePinOverlay').classList.remove('open'); }
function cpKey(k){ if(cpEntry.length>=4)return; cpEntry+=k; updateCpDots(); if(cpEntry.length===4)confirmChangePin(); }
function cpBack(){ cpEntry=cpEntry.slice(0,-1); updateCpDots(); }
function cpClear(){ cpEntry=''; updateCpDots(); }
function updateCpDots(){ for(let i=0;i<4;i++) document.getElementById('cpd'+i).classList.toggle('filled',i<cpEntry.length); }
async function confirmChangePin(){
  if(cpEntry.length!==4){ document.getElementById('cpError').textContent='Enter 4 digits'; return; }
  const fail=()=>{
    document.getElementById('cpError').textContent='Could not save — check connection';
    cpEntry=''; updateCpDots();
  };
  if(cpTargetId==='ro'){
    // Club Admin sets the RO PIN without knowing it (reset_ro_pin, 071);
    // an RO changing their own still proves the current one
    let ok;
    if(isAdmin){
      if(!_currentAdminPin){ fail(); return; }
      ok=await sbRpc('reset_ro_pin',{p_admin_pin:_currentAdminPin,p_new_pin:cpEntry});
    } else {
      if(!_currentRoPin){ fail(); return; }
      ok=await sbRpc('change_ro_pin',{p_current_pin:_currentRoPin,p_new_pin:cpEntry});
    }
    if(ok!==true){ fail(); return; }
    if(!isAdmin){
      _currentRoPin=cpEntry;
      try{localStorage.setItem('_roPinCache',cpEntry);}catch(e){}
    }
    closeChangePinOverlay();
    toast('✅ RO PIN updated');
    return;
  }
  if(cpTargetId==='admin'){
    if(!_currentAdminPin){ fail(); return; }
    const ok=await sbRpc('change_admin_pin',{p_current_pin:_currentAdminPin,p_new_pin:cpEntry});
    if(ok!==true){ fail(); return; }
    _currentAdminPin=cpEntry;
    try{localStorage.setItem('_adminPinCache',cpEntry);}catch(e){}
    closeChangePinOverlay();
    toast('✅ Admin PIN updated');
    return;
  }
  const b=boats.find(x=>x.id===cpTargetId);
  let ok;
  if(isRO){
    // Admin override — reset a boat's forgotten PIN without knowing the old
    // one, gated by this login's own pin instead (openChangePinForBoat()).
    // reset_boat_pin accepts the RO or the Admin PIN since 071.
    const authPin=_currentAdminPin||_currentRoPin;
    if(!authPin){ fail(); return; }
    ok=await sbRpc('reset_boat_pin',{p_ro_pin:authPin,p_boat_id:cpTargetId,p_new_pin:cpEntry});
  } else {
    // Self-service — boat changing its own pin, already verified at login.
    if(!_currentBoatPin){ fail(); return; }
    ok=await sbRpc('change_boat_pin',{p_boat_id:cpTargetId,p_current_pin:_currentBoatPin,p_new_pin:cpEntry});
  }
  if(ok!==true){ fail(); return; }
  if(!isRO){
    _currentBoatPin=cpEntry;
    try{
      const c=localStorage.getItem('cfg_'+cpTargetId);
      const obj=c?JSON.parse(c):{};
      obj.pin=cpEntry;
      localStorage.setItem('cfg_'+cpTargetId,JSON.stringify(obj));
    }catch(e){}
  }
  closeChangePinOverlay();
  toast('✅ PIN updated'+(b?' for '+b.name:''));
  if(isRO) buildPinMgmtList();
}

// ═══════════════════════════════════════════════════════════════
// TABS
// ═══════════════════════════════════════════════════════════════
function showTab(id,btn){
  document.querySelectorAll('.tab-wrap').forEach(t=>t.classList.remove('active'));
  const el=document.getElementById(id);
  if(el){ el.classList.add('active'); el.scrollTop=0; }
  if(btn) btn.classList.add('active');
}

// ── Panel system ─────────────────────────────────────────────
function openPanel(id){
  const p=document.getElementById(id);if(!p)return;
  p.style.display='flex';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    p.classList.add('open');
    if(id==='roCoursePanel'){
      populateLineSelects();
      // No manual wind slider anymore — resolveWindDeg() always reflects
      // the current best-available wind, but the live preview still needs
      // an explicit refresh on open (loadDraftIfExists() below only
      // re-renders when courseMarks is empty).
      renderRoCoursePreview();
      const raceRow=document.getElementById('roCourseRaceRow');
      if(raceRow) raceRow.style.display=SCHEMA_HAS_PER_RACE_COURSES?'flex':'none';
      if(SCHEMA_HAS_PER_RACE_COURSES){
        // Re-populates (and re-selects a default race) every time the
        // panel opens, not just once — allRaces/nextRace can change
        // between opens. This also handles the initial draft/current
        // load for the default race, so the block below is skipped.
        populateRoCourseRaceSelect();
      } else if(!courseMarks.length){
        // Legacy path — unchanged for any club without 057.
        loadDraftIfExists();
      }
    }
    if(id==='roMarksPanel'){ buildMarksMgrList(); buildLinesMgrList(); }
    if(id==='roFleetsPanel'){ buildFleetsMgrList(); }
    if(id==='roAreasPanel'){ buildAreasMgrList(); }
    if(id==='roCourseViewPanel') renderCourseDiagram('roCourseDisplay');
    if(id==='newSailorsPanel') renderNewSailorsPanel();
    if(id==='roNewsPanel') renderRONewsList();
    if(id==='roPaymentReportPanel') buildRoReportDropdown();
    if(id==='roOutstandingPanel') loadOutstandingReport();
    if(id==='roProtestsPanel'){
      const viewRow=document.getElementById('protestViewRow');
      if(viewRow) viewRow.style.display=SCHEMA_HAS_PROTEST_ARCHIVE?'flex':'none';
      // Always reopen onto Active — a club without 059 never sees the row
      // at all, so this is a no-op there (loadProtests() ignores the
      // archived param when the flag is off, exactly as it does today).
      _protestView='active';
      const tabActive=document.getElementById('protestTabActive'), tabArchived=document.getElementById('protestTabArchived');
      if(tabActive) tabActive.classList.add('active');
      if(tabArchived) tabArchived.classList.remove('active');
      loadProtests();
    }
    // Skipper's own Course tab — was previously NOT in this dispatch list
    // at all, so reopening it just redisplayed whatever was sitting in
    // #courseDisplay since login. Refetch on open, then poll while it
    // stays open so a mid-race course edit (per-race courses, 057) shows
    // up without the skipper needing to log back in.
    if(id==='coursePanel'&&!isRO&&!isGuest&&currentBoat){
      loadAndDrawCourseForBoat();
      _startCoursePoll();
    }
    // loadRegistrations() otherwise only ever ran once, at RO login —
    // reopening this panel later showed whatever race was current back
    // then, not whichever race allRaces/nextRace has since become.
    if(id==='roRegsPanel') populateRoRegsRaceSelect();
    // The Port of Galway feed has real, unpredictable outages (observed a
    // ~13h gap once, a ~90min gap another time) — if the RO opens this
    // panel mid-outage and the feed happens to recover while they're
    // looking at it, a poll means they see it come back without having to
    // remember to hit Refresh. 10min, not 60s — none of wind/tide/pressure
    // moves fast enough to need a sub-10min check (the source station
    // itself only updates ~every 5min, and fetchLivePortWeather() caches
    // for 4min anyway), but it still has to stay well under an hour: this
    // same poll is the only thing re-fetching Met Éireann's small-craft
    // warnings while the panel is open, and their licence requires those
    // shown warnings be kept current (see fetchMetWarnings()) — not just
    // refreshed whenever someone happens to reopen the panel.
    if(id==='weatherPanel') _startWeatherPoll();
  }));
}
function closePanel(id){
  const p=document.getElementById(id);if(!p)return;
  p.classList.remove('open');
  setTimeout(()=>{p.style.display='none';},300);
  if(id==='coursePanel') _stopCoursePoll();
  if(id==='weatherPanel') _stopWeatherPoll();
}
// Mirrors the Start Sequence's own 15s poll (openStartSeq/closeStartSeq) —
// same cadence, same "only while a viewer has it open" shape. Re-fetches
// via loadAndDrawCourseForBoat() itself, which is a no-op-safe bare read.
let _coursePollTimer=null;
function _startCoursePoll(){
  if(_coursePollTimer) clearInterval(_coursePollTimer);
  _coursePollTimer=setInterval(loadAndDrawCourseForBoat,15000);
}
function _stopCoursePoll(){
  if(_coursePollTimer){ clearInterval(_coursePollTimer); _coursePollTimer=null; }
}
let _weatherPollTimer=null;
function _startWeatherPoll(){
  if(_weatherPollTimer) clearInterval(_weatherPollTimer);
  _weatherPollTimer=setInterval(loadRaceWeather,600000); // 10min — see openPanel()'s weatherPanel case for why
}
function _stopWeatherPoll(){
  if(_weatherPollTimer){ clearInterval(_weatherPollTimer); _weatherPollTimer=null; }
}
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible') return;
  const p=document.getElementById('coursePanel');
  if(p&&p.classList.contains('open')) loadAndDrawCourseForBoat();
});

// RO dashboard — collapsible tile sections (Race day / Payments / Club admin / Advanced).
// Race day starts expanded (everything used live during a race); the rest
// start collapsed so the dashboard opens on ~10 tiles instead of all 21.
function toggleRoSection(name){
  const body=document.getElementById('roSecBody-'+name);
  const chev=document.getElementById('roSecChev-'+name);
  if(!body||!chev) return;
  const open=body.style.display!=='none';
  body.style.display=open?'none':'grid';
  chev.textContent=open?'▸':'▾';
}

function toggleDashSection(prefix,name){
  const body=document.getElementById(prefix+'SecBody-'+name);
  const chev=document.getElementById(prefix+'SecChev-'+name);
  if(!body||!chev) return;
  const open=body.style.display!=='none';
  body.style.display=open?'none':'grid';
  chev.textContent=open?'▸':'▾';
}

// ── Skipper dashboard update ─────────────────────────────────
function updateSkipperDash(){
  const r=selectedRace||nextRace;
  const nameEl=document.getElementById('dashRaceName');
  const metaEl=document.getElementById('dashRaceMeta');
  const regEl=document.getElementById('dashRegStatus');
  const crewRaceName=document.getElementById('crewPanelRaceName');
  const eyebrow=document.getElementById('skipperRaceEyebrow');
  const card=nameEl?.closest('.dash-race-card');
  if(!nameEl)return;

  // Show cancellation notice when today's race was cancelled and no manual race is selected
  if(!selectedRace && cancelledTodayRace){
    if(eyebrow){ eyebrow.textContent='Race Cancelled'; eyebrow.classList.add('cancelled'); }
    nameEl.textContent=cancelledTodayRace.label;
    if(metaEl) metaEl.textContent=cancelledTodayRace.date.toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Dublin'})+'  ·  '+cancelledTodayRace.note;
    if(crewRaceName) crewRaceName.textContent=cancelledTodayRace.label;
    if(card) card.classList.add('race-cancelled');
    if(regEl) regEl.innerHTML='';
    return;
  }

  if(card) card.classList.remove('race-cancelled');
  if(eyebrow){ eyebrow.textContent=getRaceEyebrow(r); eyebrow.classList.remove('cancelled'); }
  if(r){
    nameEl.textContent=r.label;
    if(metaEl){
      metaEl.textContent=r.date.toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Dublin'});
      // This card shows no time at all otherwise — a same-day sibling race
      // would be invisible here even though "Change race" already lists it.
      const sameDay=getRacesForDay(r.date);
      if(sameDay.length>1) metaEl.textContent+=' · +'+(sameDay.length-1)+' more race'+(sameDay.length>2?'s':'')+' today';
    }
    if(crewRaceName) crewRaceName.textContent=r.label;
  } else {
    nameEl.textContent=NO_RACING_MSG;
    if(metaEl) metaEl.textContent='';
    if(crewRaceName) crewRaceName.textContent='—';
  }
  const isPast=r&&r.date<new Date();
  if(regEl&&!r) regEl.innerHTML='';
  else if(regEl){
    if(isPast&&!mySelectedRaceRegistered){
      regEl.innerHTML='<span class="dash-reg-pill unregistered">Race concluded</span>';
    } else {
      regEl.innerHTML=mySelectedRaceRegistered
        ?'<span class="dash-reg-pill registered">✓ Registered</span>'
        :'<span class="dash-reg-pill unregistered">Not registered</span>';
    }
  }
}

function updateGuestDashCancellation(){
  const el=document.getElementById('guestDashRaceName');
  const mel=document.getElementById('guestDashMeta');
  const tel=document.getElementById('guestDashTime');
  const ge=document.getElementById('guestRaceEyebrow');
  const guestCard=el?.closest('.dash-race-card');
  if(cancelledTodayRace){
    if(el) el.textContent=cancelledTodayRace.label;
    if(mel) mel.textContent=cancelledTodayRace.date.toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Dublin'})+'  ·  '+cancelledTodayRace.note;
    if(tel) tel.textContent='';
    if(ge){ ge.textContent='Race Cancelled'; ge.classList.add('cancelled'); }
    if(guestCard) guestCard.classList.add('race-cancelled');
  } else {
    if(el&&nextRace) el.textContent=nextRace.label;
    else if(el) el.textContent=NO_RACING_MSG;
    if(mel) mel.textContent=nextRace?nextRace.date.toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Dublin'}):'';
    if(tel) tel.textContent=nextRace?nextRace.date.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'}):'';
    if(ge){ ge.textContent=getRaceEyebrow(nextRace); ge.classList.remove('cancelled'); }
    if(guestCard) guestCard.classList.remove('race-cancelled');
  }
}

// ── Results embargo ───────────────────────────────────────────
// Returns true when the RO has used the publish feature for at least one race
// AND has not yet published results for the current race.
// Only active within 48 hours of the race (same window as nextRace resolution).
function isResultsBlocked(){
  const published=clubSettings.results_published_race_key||'';
  if(!published) return false;   // feature never used — show results by default
  if(!nextRace) return false;
  if(cancelledTodayRace) return false;  // no embargo on cancelled races
  const hoursSince=(Date.now()-nextRace.date.getTime())/3600000;
  if(hoursSince<0||hoursSince>4) return false;  // auto-lift 4 hrs after race start
  return published!==raceKey(nextRace);
}
async function publishResults(){
  if(!nextRace){toast('No recent race found');return;}
  const key=raceKey(nextRace);
  const r=await sbSaveClubSettings({results_published_race_key:key});
  if(r&&r._err){toast('⚠ Could not publish — '+r._err.slice(0,60));return;}
  clubSettings.results_published_race_key=key;
  try{localStorage.setItem('__club_settings__',JSON.stringify(clubSettings));}catch(e){}
  toast('Results published ✓');
  updateROResultsStatus();
}
function updateROResultsStatus(){
  const el=document.getElementById('roResultsStatus');
  if(!el)return;
  if(!nextRace){el.textContent=NO_RACING_MSG;el.style.color='';return;}
  const blocked=isResultsBlocked();
  el.textContent=blocked?'Embargoed':'Published ✓';
  el.style.color=blocked?'var(--warn)':'var(--success)';
}

// ── RO dashboard update ──────────────────────────────────────
function updateRODash(){
  const r=nextRace;
  const nameEl=document.getElementById('roDashRaceName');
  const metaEl=document.getElementById('roDashMeta');
  if(nameEl) nameEl.textContent=r?r.label:NO_RACING_MSG;
  if(metaEl) metaEl.textContent=r?r.date.toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Dublin'}):'';
  updateROResultsStatus();
  refreshRoStartSeqTile();
  renderRoTodayRaces();
}
// "Today's Races" accordion — hidden entirely (head + body) unless the
// resolved next race actually has same-day siblings; populated but left
// at whatever open/closed state the RO last set otherwise (only the
// hide-entirely branch touches display, so re-render doesn't fight a
// manual toggleRoSection('todayraces') click).
function renderRoTodayRaces(){
  const head=document.getElementById('roSecHead-todayraces');
  const body=document.getElementById('roSecBody-todayraces');
  if(!head||!body) return;
  const today=nextRace?getRacesForDay(nextRace.date):[];
  if(today.length<=1){ head.style.display='none'; body.style.display='none'; return; }
  head.style.display='';
  body.innerHTML=today.map(r=>{
    const isNext=nextRace&&r.id===nextRace.id;
    const timeStr=r.date.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
    return `<div style="display:flex;align-items:center;justify-content:space-between;padding:9px 2px;
      border-bottom:1px solid var(--border)">
      <span style="font-size:.88rem;font-weight:${isNext?'700':'500'};color:${isNext?'var(--teal)':'var(--white)'}">${isNext?'▸ ':''}${escHtml(r.label)}</span>
      <span style="font-family:'Barlow Condensed',sans-serif;font-size:.9rem;font-weight:700;color:${isNext?'var(--teal)':'var(--white)'}">${timeStr}</span>
    </div>`;
  }).join('');
}
async function refreshRoStartSeqTile(){
  const sub=document.getElementById('roStartSeqStatus');
  if(!sub) return;
  if(!activeFleets().length){
    // Unchanged code path — byte-identical to before fleets existed.
    const active=await sbLoadActiveStart();
    const stale=active&&active.status==='armed'&&new Date(active.start_time)<new Date(Date.now()-START_SEQ_STALE_MS);
    if(!active||stale){
      sub.textContent='Not armed';
    } else if(active.status==='postponed'){
      sub.textContent='Postponed (AP)';
    } else {
      sub.textContent='Armed · '+new Date(active.start_time).toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
    }
    return;
  }
  const rows=await sbLoadTodayStarts();
  const stale=r=>r.status==='armed'&&new Date(r.start_time)<new Date(Date.now()-START_SEQ_STALE_MS);
  const pending=rows.filter(r=>(r.status==='armed'||r.status==='postponed')&&!stale(r));
  if(!pending.length){ sub.textContent='Not armed'; return; }
  const armed=pending.filter(r=>r.status==='armed').length;
  const postponed=pending.length-armed;
  sub.textContent=[armed?armed+' armed':'',postponed?postponed+' postponed':''].filter(Boolean).join(', ');
}
function updateROChips(regsCount,protestsCount,coursePublished){
  const chips=document.getElementById('roDashChips');
  if(!chips)return;
  const cstate=getCourseState();
  const courseChip=
    cstate==='live'   ?'<span class="dash-chip course-ok">✅ Course published</span>':
    cstate==='pending'?'<span class="dash-chip course-no">🕐 Course not set</span>':
    cstate==='stale'  ?'<span class="dash-chip course-no">⚠ Previous course</span>':
                       '<span class="dash-chip course-no">Course not set</span>';
  const todayCount=nextRace?getRacesForDay(nextRace.date).length:1;
  chips.innerHTML=
    '<span class="dash-chip regs">⛵ '+regsCount+' registered</span>'+
    (protestsCount>0?'<span class="dash-chip protests">🚩 '+protestsCount+' protest'+(protestsCount>1?'s':'')+'</span>':'')+
    courseChip+
    (todayCount>1?'<span class="dash-chip" onclick="toggleRoSection(\'todayraces\')" style="cursor:pointer">📅 '+todayCount+' races today ▸</span>':'');
  const regsStatus=document.getElementById('roRegsStatus');
  const protestStatus=document.getElementById('roProtestsStatus');
  const courseStatus=document.getElementById('roCourseStatus');
  if(regsStatus) regsStatus.textContent=regsCount>0?regsCount+' boat'+(regsCount>1?'s':'')+' registered':'No registrations yet';
  if(protestStatus) protestStatus.textContent=protestsCount>0?protestsCount+' filed':'None filed';
  if(courseStatus){
    const state=getCourseState();
    if(state==='live') courseStatus.textContent='✅ Published for today';
    else if(state==='pending') courseStatus.textContent='⚠ Not yet set for today';
    else if(state==='stale') courseStatus.textContent='Previous course — update needed';
    else courseStatus.textContent='Not published';
  }
}

// ── Guest nav helper ─────────────────────────────────────────
function guestNav(tabId){
  const panelId=tabId.replace('Tab','Panel');
  openPanel(panelId);
  if(tabId==='resultsTab') loadResultsIfNeeded();
  if(tabId==='calendarTab') loadCalendarIfNeeded();
  if(tabId==='docsTab') loadAndRenderDocs();
}

// ═══════════════════════════════════════════════════════════════
// RACE SCHEDULE FUNCTIONS
// ═══════════════════════════════════════════════════════════════
let roReportRace=null;
function buildRoReportDropdown(){
  const sel=document.getElementById('roReportRaceSelect'); if(!sel) return;
  sel.innerHTML='';
  // Show all races, most recent first
  const sorted=[...allRaces].sort((a,b)=>b.date-a.date);
  sorted.forEach(r=>{
    const o=document.createElement('option');
    o.value=r.label;
    o.textContent=r.date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'})+' · '+r.label;
    sel.appendChild(o);
  });
  // Default: most recent past race (or first in list)
  const now=Date.now();
  const mostRecentPast=sorted.find(r=>r.date.getTime()<=now);
  roReportRace=mostRecentPast||sorted[0]||nextRace;
  if(roReportRace) sel.value=roReportRace.label;
  // Clear any stale status
  const st=document.getElementById('reportStatus'); if(st) st.textContent='';
}
function roReportRaceChanged(){
  const sel=document.getElementById('roReportRaceSelect'); if(!sel) return;
  roReportRace=allRaces.find(r=>r.label===sel.value)||nextRace;
  const st=document.getElementById('reportStatus'); if(st) st.textContent='';
}

function buildRaceDropdown(){
  // allRaces populated from DB by loadRaceSchedule()
  const nr=nextRace||getNextRace();
  // Nothing scheduled: select no race (the dashboard says so) rather than
  // defaulting to the season's first; past races stay pickable below
  const ci=allRaces.indexOf(nr)>=0?allRaces.indexOf(nr):'';
  const sel=document.getElementById('raceDropdown'); sel.innerHTML='';
  if(ci===''){
    const o=document.createElement('option');o.value='';o.textContent=NO_RACING_MSG;
    sel.appendChild(o);
  }
  // Group by series name dynamically — no hardcoded group keys
  const og={};
  allRaces.forEach((r,i)=>{
    const grp=r.series||'Other';
    if(!og[grp]){og[grp]=document.createElement('optgroup');og[grp].label=grp;}
    const o=document.createElement('option');o.value=i;
    // Date+time prefix, not just the label — otherwise two same-day races
    // (or any two races sharing a generic label like "Wednesday Race")
    // are indistinguishable in the list.
    const dateStr=r.date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'});
    const timeStr=r.date.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
    o.textContent=dateStr+' '+timeStr+' · '+r.label;
    og[grp].appendChild(o);
  });
  Object.values(og).forEach(g=>sel.appendChild(g));
  sel.value=ci; onRaceSelect(sel,true);
}
async function onRaceSelect(el,silent){
  const i=parseInt(el.value);
  if(isNaN(i)||!allRaces[i]){
    // The "nothing scheduled" placeholder
    selectedRace=null;
    document.getElementById('raceBadge').textContent='';
    if(!isRO&&!isGuest){ updateSkipperDash(); refreshMyRaceRegistration(); }
    return;
  }
  selectedRace=allRaces[i];
  document.getElementById('raceBadge').textContent=selectedRace.date.toLocaleDateString('en-IE',{day:'numeric',month:'short',timeZone:'Europe/Dublin'});
  if(!isRO&&!isGuest){
    updateSkipperDash();
    refreshMyRaceRegistration(); // registration status is per-race — re-check for whichever race is now selected
  }
  if(!silent){
    toast('Race set ✓');
    if(!isRO&&!isGuest){
      await applyRaceAttendance(selectedRace);
      await loadAndApplyPayments(selectedRace);
    }
  }
}

// Checks whether currentBoat is registered for `selectedRace` specifically.
// Kept separate from registeredBoatIds (which the pre-login boat picker grid
// needs to stay nextRace-scoped) since the skipper's own race dropdown can
// point at a different — often past — race.
async function refreshMyRaceRegistration(){
  if(!currentBoat||!selectedRace){ mySelectedRaceRegistered=false; if(currentBoat) updateRegisterButton(); return; }
  if(nextRace&&raceKey(selectedRace)===raceKey(nextRace)){
    // Already-loaded nextRace data — show it immediately, no flash, while the fetch below confirms it
    mySelectedRaceRegistered=registeredBoatIds.has(currentBoat.id);
    updateRegisterButton();
  }
  const regs=await sbLoadRegistrations(selectedRace);
  mySelectedRaceRegistered=(regs||[]).some(r=>r.boat_id===currentBoat.id);
  updateRegisterButton();
}

// ═══════════════════════════════════════════════════════════════
// RACE ATTENDANCE
// ═══════════════════════════════════════════════════════════════
// Loads the per-race attendance snapshot from DB and applies it to
// roster.selected. Falls back to the global crew.selected flag only
// for nextRace (backward compatibility before records exist).
async function applyRaceAttendance(race){
  if(!currentBoat||!race)return;
  const attendees=await sbLoadRaceAttendees(currentBoat.id,raceKey(race));
  if(attendees===null||attendees?._err){
    // DB/network error — leave selection unchanged rather than wiping it
    console.error('race_attendees load failed for',raceKey(race),attendees);
    toast('⚠ Could not load attendance — check connection');
    renderCrew();
    return;
  }
  // Empty array = no records for this race (correct empty state)
  const ids=new Set(attendees.map(a=>a.crew_id));
  roster.forEach(p=>{p.selected=ids.has(p.id);if(!p.selected)p.paid=false;});
  renderCrew();
}

// ═══════════════════════════════════════════════════════════════
// CREW RENDER
// ═══════════════════════════════════════════════════════════════
const fee=p=>FEES[p.type]||0;
const ini=p=>((p.first[0]||'')+(p.last[0]||'')).toUpperCase();
const over=p=>p.type==='crew'&&p.joinYear&&(CY-p.joinYear)>=CREW_MAX_YRS;
const vmax=p=>p.type==='visitor'&&p.outings>=VISITOR_MAX;
const vnr=p=>p.type==='visitor'&&p.outings===VISITOR_MAX-1;

function renderNewSailorsPanel(){
  const el=document.getElementById('newSailersPanelBody');
  if(!el) return;
  const vmax=VISITOR_MAX||6;
  const cmax=CREW_MAX_YRS||2;
  const fVis=FEES.visitor||10;
  const fRace=FEES.crew||4;
  const fStu=FEES.student||5;
  const fKid=FEES.kid||0;
  const short=_C.short||'Club'; // never GBSC's real name — see applyClubBranding() comment
  el.innerHTML=`
    <div style="margin-bottom:20px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.25rem;font-weight:700;color:var(--white);margin-bottom:6px">New to ${short} Racing? ⛵</div>
      <div style="font-size:.85rem;color:var(--muted);line-height:1.55">Anyone can race with the club. Here's the journey from your first outing to full membership.</div>
    </div>

    <div class="join-step">
      <div class="join-step-num">1</div>
      <div class="join-step-body">
        <div class="join-step-title">Race as a Visitor</div>
        <div class="join-step-desc">Join any registered boat as guest crew — no commitment needed. Try out club racing and see if it's for you.</div>
        <div class="join-step-chips">
          <span>€${fVis} per race night</span>
          <span>Up to ${vmax} outings per season</span>
        </div>
      </div>
    </div>

    <div class="join-step">
      <div class="join-step-num">2</div>
      <div class="join-step-body">
        <div class="join-step-title">Join as Crew Member</div>
        <div class="join-step-desc">After up to ${vmax} visitor outings you must join the club. Crew Membership gives you a reduced race fee and puts you on the official roster.</div>
        <div class="join-step-chips">
          <span>€200 / year membership</span>
          <span>€${fRace} per race night</span>
          <span>Race for up to ${cmax} seasons</span>
        </div>
      </div>
    </div>

    <div class="join-step">
      <div class="join-step-num">3</div>
      <div class="join-step-body">
        <div class="join-step-title">Full Membership</div>
        <div class="join-step-desc">After ${cmax} seasons as a Crew Member, upgrade to Full Membership — or apply directly if you plan to skipper your own boat.</div>
        <div class="join-step-chips">
          <span>€${fRace} per race night</span>
          <span>Full club rights &amp; benefits</span>
        </div>
      </div>
    </div>

    <div class="info-fees-card">
      <div class="info-fees-title">Race Night Fees</div>
      <div class="fee-row"><span>Full / Crew Member</span><span class="fee-val">€${fRace}</span></div>
      <div class="fee-row"><span>Student</span><span class="fee-val">€${fStu}</span></div>
      <div class="fee-row"><span>Visitor</span><span class="fee-val">€${fVis}</span></div>
      <div class="fee-row"><span>Junior</span><span class="fee-val">${fKid===0?'Free':'€'+fKid}</span></div>
    </div>

    <div style="text-align:center;padding:18px 0 4px;font-size:.82rem;color:var(--muted);line-height:1.6">
      Interested in joining? Speak to the boat skipper<br>or contact the club on race night.
    </div>
  `;
}

// {crew_id: count} — this boat's own crew, races attended this season
// (race_attendees), for the private per-crew-member tag in renderCrew()
// below. Same underlying idea as the public leaderboard (see
// loadCrewTurnoutLeaderboard()) but scoped to just this boat's roster, so
// it's always cheap and doesn't depend on the crewTurnout feature being
// switched on club-wide — a skipper seeing their own crew's own turnout is
// a much smaller visibility step than a club-wide public ranking, gated
// separately below purely so the tag doesn't appear as unexplained clutter
// on a club that never asked for any of this.
let _boatTurnoutCounts={};
async function loadBoatTurnoutCounts(boatId){
  _boatTurnoutCounts={};
  const rows=await sbFetch('/rest/v1/race_attendees?boat_id=eq.'+boatId+'&race_date=gte.'+CY+'-01-01&select=crew_id');
  if(!Array.isArray(rows)) return;
  rows.forEach(r=>{ _boatTurnoutCounts[r.crew_id]=(_boatTurnoutCounts[r.crew_id]||0)+1; });
}

function renderCrew(){
  const list=document.getElementById('crewList'); list.innerHTML='';
  const _crf=(clubSettings&&clubSettings.features)||{};
  const crewTurnoutOn=_crf.crewTurnout!==undefined?_crf.crewTurnout:FEAT_DEFAULTS.crewTurnout;
  const sel=roster.filter(p=>p.selected);
  const guests=raceFeesGuests||[];
  document.getElementById('crewCount').textContent=sel.length+' selected';
  if(!roster.length&&!guests.length){list.innerHTML='<div class="empty-state"><div class="icon">👥</div>No crew yet — add people below</div>';updateTotals();return;}
  roster.forEach(p=>{
    const warn=over(p)||vmax(p)||vnr(p);
    const c=document.createElement('div');
    c.className='crew-card'+(p.selected?' selected':'')+(warn?' warn-flag':'');
    c.innerHTML=(warn?'<div class="warn-stripe"></div>':'')+
      '<div class="cc-check" onclick="toggleSel(\''+p.id+'\')">'+
        '<svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="var(--navy)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="2,7 5,10 11,3"/></svg>'+
      '</div>'+
      '<div class="cc-avatar">'+ini(p)+'</div>'+
      '<div class="cc-info">'+
        '<div class="cc-name">'+p.first+' '+p.last+'</div>'+
        '<div class="cc-meta">'+
          (p.type==='full'?'<span class="tag tag-full">Full Member</span>':'')+
          (p.type==='crew'?'<span class="tag tag-crew">Crew Member</span>':'')+
          (p.type==='visitor'?'<span class="tag tag-visitor">Visitor</span>':'')+
          (p.type==='student'?'<span class="tag tag-student">Student</span>':'')+
          (p.type==='kid'?'<span class="tag tag-kid">Junior</span>':'')+
          (p.type==='visitor'?'<span style="font-size:.8rem;color:'+(warn?'var(--warn)':'var(--muted)')+'">'+p.outings+'/'+VISITOR_MAX+' outings</span>':'')+
          (p.type==='crew'&&p.joinYear?'<span style="font-size:.8rem;color:var(--muted)">since '+p.joinYear+'</span>':'')+
          (p.phone?'<span style="font-size:.8rem;color:var(--muted)">📱 '+p.phone+'</span>':'')+
          (crewTurnoutOn&&_boatTurnoutCounts[p.id]?'<span style="font-size:.8rem;color:var(--teal)">🏁 '+_boatTurnoutCounts[p.id]+' this season</span>':'')+
        '</div>'+
        (over(p)?'<div class="cc-alert">⚠ Should convert to Full Member</div>':'')+
        (vmax(p)?'<div class="cc-alert">⚠ Max outings — must join as Crew</div>':'')+
        (vnr(p)?'<div class="cc-alert">⚠ Last free outing before joining</div>':'')+
      '</div>'+
      '<div class="cc-right">'+
        '<div class="cc-fee'+(p.selected?'':' dim')+'">€'+fee(p)+'</div>'+
        (p.selected?'<div class="pay-dot '+(p.paid?'paid':'unpaid')+'" onclick="togglePaid(\''+p.id+'\')" title="'+(p.paid?'Paid':'Unpaid')+'"></div>':'')+
        '<button class="cc-menu" onclick="openEditSheet(\''+p.id+'\')">⋯</button>'+
      '</div>';
    list.appendChild(c);
  });
  // Guests — never on the regular roster (toggleSel()/roster.filter(!isGuest)
  // excludes them everywhere), but the skipper still needs to see who they
  // are, not just their $ folded into a total. Visibility only here — no
  // checkbox (nothing to toggle-select) and a read-only paid dot (payment
  // actions live in Race Fees / the Fee Wizard, not this tab).
  if(guests.length){
    const h=document.createElement('div');
    h.style.cssText='font-size:.85rem;color:var(--muted);font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin:14px 0 6px';
    h.textContent='🙋 Guests';
    list.appendChild(h);
    guests.forEach(p=>{
      const typeLabel=p.type==='full'?'Full Member':p.type==='crew'?'Crew Member':p.type==='student'?'Student':p.type==='visitor'?'Visitor':'Junior';
      const c=document.createElement('div');
      c.className='crew-card selected';
      c.innerHTML=
        '<div class="cc-avatar">'+ini(p)+'</div>'+
        '<div class="cc-info">'+
          '<div class="cc-name">'+escHtml(p.first)+' '+escHtml(p.last)+'</div>'+
          '<div class="cc-meta"><span class="tag">'+typeLabel+' · Guest</span></div>'+
        '</div>'+
        '<div class="cc-right">'+
          '<div class="cc-fee">€'+fee(p)+'</div>'+
          '<div class="pay-dot '+(p.paid?'paid':'unpaid')+'" title="'+(p.paid?'Paid':'Unpaid')+'"></div>'+
        '</div>';
      list.appendChild(c);
    });
  }
  updateTotals();
}
function updateTotals(){
  const s=roster.filter(p=>p.selected);
  const g=raceFeesGuests||[]; // guests aren't on the roster, but do count toward the boat's fee totals
  const m=s.filter(p=>p.type==='full'||p.type==='crew').length;
  const v=s.filter(p=>p.type==='visitor').length;
  const st=s.filter(p=>p.type==='student').length;
  const k=s.filter(p=>p.type==='kid').length;
  const tot=s.reduce((a,p)=>a+fee(p),0);
  const paid=s.filter(p=>p.paid).reduce((a,p)=>a+fee(p),0);
  // Boat-wide totals (dashboard strip, fees badge) also include guests
  const allTot=tot+g.reduce((a,p)=>a+fee(p),0);
  const allPaid=paid+g.filter(p=>p.paid).reduce((a,p)=>a+fee(p),0);
  document.getElementById('s-mem').textContent=m?m+'×€4=€'+(m*4):'—';
  document.getElementById('s-vis').textContent=v?v+'×€10=€'+(v*10):'—';
  document.getElementById('s-stu').textContent=st?st+'×€5=€'+(st*5):'—';
  document.getElementById('s-kid').textContent=k?k+' (free)':'—';
  document.getElementById('s-total').textContent='€'+tot;
  document.getElementById('s-paid').textContent='€'+paid;
  document.getElementById('s-owed').textContent='€'+(tot-paid);
  // Dash strip & crew badge
  const dCrew=document.getElementById('dash-crew');
  const dTotal=document.getElementById('dash-total');
  const dOwed=document.getElementById('dash-owed');
  const dBadge=document.getElementById('dc-crew-badge');
  if(dCrew) dCrew.textContent=s.length;
  if(dTotal) dTotal.textContent='€'+allTot;
  if(dOwed) dOwed.textContent='€'+(allTot-allPaid);
  if(dBadge) dBadge.textContent=s.length+' selected';
  // Fees tile badge
  const fBadge=document.getElementById('dc-fees-badge');
  if(fBadge){
    const unpaidCount=s.filter(p=>!p.paid).length+g.filter(p=>!p.paid).length;
    fBadge.textContent=(s.length+g.length)===0?'Collect & submit':unpaidCount===0?'All paid ✓':'€'+(allTot-allPaid)+' outstanding';
  }
}
function toggleSel(id){
  const p=roster.find(r=>r.id===id);
  if(!p)return;
  p.selected=!p.selected;
  if(!p.selected)p.paid=false;
  renderCrew();
  saveCrewSelection(currentBoat?.id);       // localStorage (offline fallback)
  sbSetCrewSelected(p.id,p.selected);       // global flag kept in sync (offline fallback)
  const race=selectedRace||nextRace;
  if(race&&currentBoat){
    const key=raceKey(race);
    if(p.selected){
      sbUpsertRaceAttendee(currentBoat.id,key,race.label,race.date.toISOString().split('T')[0],p.id)
        .then(r=>{if(r?._err) console.error('race_attendees upsert failed',r._err);});
    } else {
      sbDeleteRaceAttendee(currentBoat.id,key,p.id)
        .then(r=>{if(r?._err) console.error('race_attendees delete failed',r._err);});
    }
  }
}
function togglePaid(id){const p=roster.find(r=>r.id===id);if(!p)return;if(p.paid){p.paid=false;p.payMethod='';p.payNote='';renderCrew();autoSaveRaceRecord();toast(p.first+' marked unpaid');}else openPNSheet(id);}

// add crew
function onCrewTypeChange(){const t=document.getElementById('cf-type').value;document.getElementById('cf-joinGrp').style.display=t==='crew'?'flex':'none';document.getElementById('cf-outGrp').style.display=t==='visitor'?'flex':'none';}
function toggleCrewForm(){
  const f=document.getElementById('crewForm');
  const btn=document.getElementById('crewAddBtn');
  f.classList.toggle('open');
  const isOpen=f.classList.contains('open');
  if(btn) btn.style.display=isOpen?'none':'flex';
  if(isOpen) document.getElementById('cf-first').focus();
}
async function addCrewMember(){
  const first=document.getElementById('cf-first').value.trim();
  const last=document.getElementById('cf-last').value.trim();
  const type=document.getElementById('cf-type').value;
  if(!first||!last){toast('Enter a name');return;}
  const joinYear=type==='crew'?(parseInt(document.getElementById('cf-join').value)||CY):null;
  const outings=type==='visitor'?(parseInt(document.getElementById('cf-out').value)||0):0;
  const phone=document.getElementById('cf-phone').value.trim();

  // Close the form immediately so the UI feels responsive
  document.getElementById('cf-first').value='';document.getElementById('cf-last').value='';
  document.getElementById('cf-type').value='full';document.getElementById('cf-phone').value='';
  document.getElementById('cf-joinGrp').style.display='none';document.getElementById('cf-outGrp').style.display='none';
  document.getElementById('crewForm').classList.remove('open');
  const _ab=document.getElementById('crewAddBtn');if(_ab)_ab.style.display='flex';

  const newP={id:newCrewId(),first,last,type,joinYear,outings,phone,selected:true,paid:false};

  // Save to DB first — only add to roster / show success if it works
  setSyncStatus('syncing');
  const result=await sbUpsertCrew(currentBoat.id,newP);

  if(result&&result._err){
    // HTTP error from Supabase (e.g. RLS denied, constraint violation)
    toast('⚠ Could not save '+first+' — '+result._err.slice(0,60));
    setSyncStatus('offline');
    return; // do NOT add to in-memory roster — stay in sync with DB
  }
  if(result===null){
    // Network failure
    toast('⚠ No database connection — '+first+' was not saved');
    setSyncStatus('offline');
    return;
  }

  // DB save succeeded — now update in-memory state
  roster.push(newP);
  setSyncStatus('ok');
  cacheRosterLocally(currentBoat.id,roster);
  saveCrewSelection(currentBoat?.id);
  renderCrew();
  toast(first+' '+last+' added ✓');
}
// edit sheet
function onEditTypeChange(){const t=document.getElementById('ef-type').value;document.getElementById('ef-joinGrp').style.display=t==='crew'?'flex':'none';document.getElementById('ef-outGrp').style.display=t==='visitor'?'flex':'none';}
function openEditSheet(id){
  const p=roster.find(r=>r.id===id);if(!p)return;
  editingId=id;
  document.getElementById('ef-heading').textContent=p.first+' '+p.last;
  document.getElementById('ef-first').value=p.first;
  document.getElementById('ef-last').value=p.last;
  document.getElementById('ef-type').value=p.type;
  document.getElementById('ef-join').value=p.joinYear||'';
  document.getElementById('ef-out').value=p.outings||0;
  document.getElementById('ef-phone').value=p.phone||'';
  onEditTypeChange();
  document.getElementById('editSheet').classList.add('open');
}
async function saveEdit(){
  const p=roster.find(r=>r.id===editingId);if(!p)return;
  const first=document.getElementById('ef-first').value.trim();
  const last=document.getElementById('ef-last').value.trim();
  if(!first||!last){toast('Enter a name');return;}
  // Capture original values in case we need to roll back
  const orig={first:p.first,last:p.last,type:p.type,joinYear:p.joinYear,outings:p.outings,phone:p.phone};
  p.first=first;p.last=last;p.type=document.getElementById('ef-type').value;
  p.joinYear=p.type==='crew'?(parseInt(document.getElementById('ef-join').value)||CY):null;
  p.outings=p.type==='visitor'?(parseInt(document.getElementById('ef-out').value)||0):0;
  p.phone=document.getElementById('ef-phone').value.trim();
  closeSheet('editSheet');
  setSyncStatus('syncing');
  const result=await sbUpsertCrew(currentBoat.id,p);
  if(result&&result._err){
    Object.assign(p,orig); // roll back in-memory change
    toast('⚠ Could not save changes — '+result._err.slice(0,60));
    setSyncStatus('offline');
    renderCrew();
    return;
  }
  if(result===null){
    Object.assign(p,orig);
    toast('⚠ No database connection — changes not saved');
    setSyncStatus('offline');
    renderCrew();
    return;
  }
  setSyncStatus('ok');
  cacheRosterLocally(currentBoat.id,roster);
  renderCrew();
  toast(first+' updated ✓');
}
function deleteCrew(){
  const p=roster.find(r=>r.id===editingId);if(!p)return;
  if(!confirm('Remove '+p.first+' '+p.last+'?'))return;
  const delId=editingId;
  roster=roster.filter(r=>r.id!==editingId);
  sbDeleteCrew(delId).then(()=>{setSyncStatus('ok');cacheRosterLocally(currentBoat.id,roster);});
  saveCrewSelection(currentBoat?.id);
  closeSheet('editSheet');renderCrew();toast(p.first+' removed');
}
// ── Boat config: PIN, Revolut, Stripe ────────────────────────
// In-memory cache loaded from DB on login, written back on change
// localStorage used as fallback when offline
let boatConfig={};    // {pin, revolut_user} for currentBoat
let clubSettings={stripe_link_member:'',stripe_link_student:'',stripe_link_visitor:'',pre_race_window_hours:12,estella_url:'',worldtides_key:'',ro_revolut_user:'',rnli_revolut_user:'',rnli_base_amount:0,results_published_race_key:''};  // club-wide

async function loadBoatConfig(boatId){
  // Try DB first
  const cfg=await sbLoadBoatConfig(boatId);
  if(cfg){
    boatConfig=cfg;
    try{localStorage.setItem('cfg_'+boatId,JSON.stringify(cfg));}catch(e){}
  } else {
    try{
      const cached=localStorage.getItem('cfg_'+boatId);
      boatConfig=cached?JSON.parse(cached):{pin:'0000',revolut_user:'',whatsapp:''};
    }catch(e){ boatConfig={pin:'0000',revolut_user:'',whatsapp:''}; }
  }
}
async function loadClubSettings(){
  const cfg=await sbLoadClubSettings();
  if(cfg){
    clubSettings=cfg;
    try{localStorage.setItem('__club_settings__',JSON.stringify(cfg));}catch(e){}
    if(cfg.features) try{localStorage.setItem('__features__',JSON.stringify(cfg.features));}catch(e){}
    _applyDbClubConfig(cfg);
  } else {
    try{
      const cached=localStorage.getItem('__club_settings__');
      clubSettings=cached?JSON.parse(cached):{stripe_link_member:'',stripe_link_student:'',stripe_link_visitor:'',pre_race_window_hours:12,estella_url:''};
    }catch(e){ clubSettings={stripe_link_member:'',stripe_link_student:'',stripe_link_visitor:'',estella_url:''}; }
  }
  applyAllFeatureVisibility();
}

// Merge DB-sourced club config into _C and refresh anything that depends on it.
// DB values take precedence over env var values so clubs can update without a
// Netlify redeploy.  Fields with no DB value fall back to the existing _C value.
function _applyDbClubConfig(cfg){
  // Geography
  if(cfg.start_lat  != null) _C.startLat       = cfg.start_lat;
  if(cfg.start_lng  != null) _C.startLng       = cfg.start_lng;
  if(cfg.wind_lat   != null) _C.windLat        = cfg.wind_lat;
  if(cfg.wind_lng   != null) _C.windLng        = cfg.wind_lng;

  // Tides
  if(cfg.tide_station)       _C.tideStation    = cfg.tide_station;
  if(cfg.tide_odm_offset != null) _C.tideOdmOffset = cfg.tide_odm_offset;

  // External links
  if(cfg.noticeboard_url)    _C.noticeboardUrl = cfg.noticeboard_url;
  if(cfg.results_url)        _C.resultsUrl     = cfg.results_url;

  // Integrations
  // hal_club uses !==undefined (not !=null like everything else here) because null
  // is itself a meaningful value — "explicitly no HalSail integration" — not "no
  // override, fall back to the previous value" the way an absent/blank field is for
  // every other setting in this function.
  if(cfg.hal_club     !==undefined){ _C.halClub = cfg.hal_club; HAL_CLUB = cfg.hal_club||0; }
  if(cfg.vapid_public_key){ _C.vapidPublicKey = cfg.vapid_public_key; VAPID_PUBLIC_KEY = cfg.vapid_public_key; }

  // Fees & limits
  if(cfg.fee_full  != null) FEES.full      = cfg.fee_full;
  if(cfg.fee_crew  != null) FEES.crew      = cfg.fee_crew;
  if(cfg.fee_visitor != null) FEES.visitor  = cfg.fee_visitor;
  if(cfg.fee_student != null) FEES.student  = cfg.fee_student;
  if(cfg.fee_kid   != null) FEES.kid       = cfg.fee_kid;
  if(cfg.visitor_max  != null) VISITOR_MAX  = cfg.visitor_max;
  if(cfg.crew_max_yrs != null) CREW_MAX_YRS = cfg.crew_max_yrs;

  // Branding — the DB value (Club Settings → Branding) wins over the env var,
  // same rule as netlify/edge-functions/lib/branding.js, which has normally
  // already merged it into window.CLUB server-side; this covers a value saved
  // since the page loaded and local runs without the edge function.
  let brandingChanged = false;
  const dbLogo=_brandUrl(cfg.logo_url), dbFav=_brandUrl(cfg.favicon_url);
  if(dbLogo && (dbLogo!==_brandLogo() || (dbFav||'')!==(_C.faviconUrl||''))){
    _setBrandLogo(dbLogo, dbFav); brandingChanged = true;
  }
  if(_BRAND_HEX.test(cfg.primary_color||'') && cfg.primary_color!==_C.primaryColor){
    _C.primaryColor = cfg.primary_color; brandingChanged = true;
  }
  if(_BRAND_HEX.test(cfg.ro_color||'') && cfg.ro_color!==_C.roColor){
    _C.roColor = cfg.ro_color; brandingChanged = true;
  }
  if(brandingChanged) _reapplyBranding();
}

const _BRAND_HEX=/^#[0-9a-f]{6}$/i;
// A stored logo/favicon: a full URL (uploads) or a site path ('/logos/x.jpg',
// or 'logos/x.jpg' as GBSC's row has it)
function _brandUrl(v){
  v=typeof v==='string'?v.trim():'';
  if(/^https?:\/\//i.test(v)||v.startsWith('/')) return v;
  return /^[\w.-]+\//.test(v)?'/'+v:'';
}
function _brandLogo(){ return _C.logoUrl||_C.logoURL||_C.logourl||_C.logo_url||_C.logo||''; }
function _setBrandLogo(logoUrl, faviconUrl){
  ['logoURL','logourl','logo_url','logo','faviconurl'].forEach(k=>delete _C[k]);
  _C.logoUrl=logoUrl||'';
  _C.faviconUrl=faviconUrl||''; // empty = the favicon follows the logo
}

function _reapplyBranding(){
  const short   = _C.short || 'Club'; // never GBSC's real name — see applyClubBranding() comment
  const logoUrl = _C.logoUrl||_C.logoURL||_C.logourl||_C.logo_url||_C.logo||'';
  const img = document.getElementById('clubLogoImg');
  const fb = document.getElementById('hlf');
  if(img && logoUrl){
    img.src = logoUrl; img.alt = short; img.style.display = '';
    if(fb) fb.style.display = 'none';
  } else if(img){ // logo removed in Club Settings — back to the text mark
    img.style.display = 'none';
    if(fb){ fb.textContent = short; fb.style.display = 'block'; }
  }
  const faviconUrl = _C.faviconUrl||_C.faviconurl||logoUrl||'';
  if(faviconUrl){
    const fi = document.querySelector('link[rel="icon"]');
    const ai = document.querySelector('link[rel="apple-touch-icon"]');
    const ext = faviconUrl.split('.').pop().toLowerCase();
    const mime = ({svg:'image/svg+xml',png:'image/png',webp:'image/webp',gif:'image/gif',ico:'image/x-icon',jpg:'image/jpeg',jpeg:'image/jpeg'})[ext] || 'image/jpeg';
    if(fi){ fi.href=faviconUrl; fi.type=mime; }
    if(ai)  ai.href=_C.appleTouchIcon||faviconUrl; // iPhone icon (features.appIcons.apple)
  }
  const root=document.documentElement.style;
  if(_C.primaryColor){
    root.setProperty('--teal', _C.primaryColor);
    root.setProperty('--border', 'rgba('+hexToRgb(_C.primaryColor)+',0.18)');
  } else { root.removeProperty('--teal'); root.removeProperty('--border'); }
  if(_C.roColor) root.setProperty('--ro', _C.roColor);
  else root.removeProperty('--ro');
}
function applyAllFeatureVisibility(){
  // Use DB-loaded features if available; fall back to the fast-apply localStorage cache.
  let f=(clubSettings&&clubSettings.features);
  if(!f||typeof f!=='object'){
    try{ f=JSON.parse(localStorage.getItem('__features__')||'{}'); }catch(e){ f={}; }
  }
  Object.keys(FEAT_TILE_MAP).forEach(key=>{
    const def=FEAT_DEFAULTS[key]!==undefined?FEAT_DEFAULTS[key]:true;
    const on=f[key]!==undefined?!!f[key]:def;
    FEAT_TILE_MAP[key].forEach(id=>{
      const el=document.getElementById(id);
      if(el) el.style.display=on?'':'none';
    });
  });
  // Each source has its own RO setup tile — only the active source's is shown
  const _rs=ssResultsSource(f);
  const ssTile=document.getElementById('tile-ro-ssConfig');
  if(ssTile) ssTile.style.display=_rs==='sailscoring'?'':'none';
  const ssResTile=document.getElementById('tile-ro-ssResults');
  if(ssResTile) ssResTile.style.display=_rs==='sailscoring'?'':'none';
  const halCfgTile=document.getElementById('tile-ro-halConfig');
  if(halCfgTile) halCfgTile.style.display=_rs==='halsail'?'':'none';
  // Every FEAT.* behavior flag set here must have an else-reset to its
  // default, not just a set-when-present branch — applyLocalFeatures()
  // (above) pre-populates FEAT from localStorage's '__features__' cache
  // BEFORE this function ever runs, and that cache is NOT club-scoped
  // (every club shares one origin, racing.gbsc.ie, differentiated only by
  // ?club= — the same browser testing two clubs shares one localStorage).
  // A flag left ON by a previous club's session with no reset here stays
  // wrongly ON for this club forever, even though its own DB features
  // column never set it. Real, live bug found 2026-08-09: GBSC picked up
  // autoRegister=true this way from cross-club localStorage bleed while
  // its own settings.features has no autoRegister key at all — courseCard
  // already had this exact fix (from an earlier, unrecorded instance of
  // the same bug); feeModel/declaration/autoRegister did not.
  if(f.feeModel!==undefined) FEAT.feeModel=f.feeModel;
  else FEAT.feeModel='per-race'; // FEAT_DEFAULTS has no feeModel entry — this IS the default
  // Fee summary in crew panel is irrelevant when billing is per-series
  const crewTotals=document.getElementById('crewTotalsPanel');
  if(crewTotals) crewTotals.style.display=FEAT.feeModel==='per-series'?'none':'';
  // Dashboard fee strip (Aboard/Total/Owed) is a per-race concept — hide under per-series billing
  const feeStrip=document.getElementById('dashFeeStrip');
  if(feeStrip) feeStrip.style.display=FEAT.feeModel==='per-series'?'none':'';
  // RO "Outstanding" report is per-race balances (race_records) — irrelevant under per-series billing
  const roOutstanding=document.getElementById('tile-ro-outstanding');
  if(roOutstanding) roOutstanding.style.display=FEAT.feeModel==='per-series'?'none':'';
  if(f.declaration!==undefined) FEAT.declaration=!!f.declaration;
  else FEAT.declaration=false; // not in FEAT_DEFAULTS (that's tile-visibility only) — matches FEAT's own initial value above
  if(f.courseCard!==undefined) FEAT.courseCard=!!f.courseCard;
  else FEAT.courseCard=(FEAT_DEFAULTS.courseCard===true);
  if(f.autoRegister!==undefined) FEAT.autoRegister=!!f.autoRegister;
  else FEAT.autoRegister=(FEAT_DEFAULTS.autoRegister===true);
  if(f.livePortWeather!==undefined) FEAT.livePortWeather=!!f.livePortWeather;
  else FEAT.livePortWeather=(FEAT_DEFAULTS.livePortWeather===true);
  if(f.feeWizard!==undefined) FEAT.feeWizard=!!f.feeWizard;
  else FEAT.feeWizard=(FEAT_DEFAULTS.feeWizard===true);
  if(f.rnli!==undefined) FEAT.rnli=!!f.rnli;
  else FEAT.rnli=(FEAT_DEFAULTS.rnli===true);
  if(f.orcRatings!==undefined) FEAT.orcRatings=!!f.orcRatings;
  else FEAT.orcRatings=(FEAT_DEFAULTS.orcRatings===true);
  document.querySelectorAll('.dash-orc').forEach(el=>{ el.style.display=FEAT.orcRatings?'':'none'; });
  // If the Weather panel is already open when this flag flips (e.g. an RO
  // toggles it live in Settings → Features), re-render it immediately
  // rather than waiting for the next manual open — both loadRaceWeather()
  // and loadLivePortWeather() are cheap/cached, not a raw re-fetch.
  const weatherPanelEl=document.getElementById('weatherPanel');
  if(weatherPanelEl&&weatherPanelEl.classList.contains('open')) loadRaceWeather();
  const feeLabel=document.getElementById('dc-fees-label');
  if(feeLabel) feeLabel.textContent=FEAT.feeModel==='per-series'?'Series Fees':'Fees';
  updateSectionVisibility('sk','payments');
  updateSectionVisibility('crew','raceday');
  updateSectionVisibility('crew','payments');
  updateSectionVisibility('crew','clubinfo');
  updateSectionVisibility('crew','crew');
  updateSectionVisibility('ro','raceday');
  updateSectionVisibility('ro','payments');
  updateSectionVisibility('ro','admin');
  updateSectionVisibility('ro','advanced');
}

// Hides a whole dashboard section (header + body) when nothing inside its
// body would be visible — e.g. all tiles feature-flagged off, or (Payments)
// the fee strip hidden under per-series billing. Avoids an empty, pointless
// collapsible header. prefix/name match the id pattern used by
// toggleDashSection(): "<prefix>SecHead-<name>" / "<prefix>SecBody-<name>".
function updateSectionVisibility(prefix,name){
  const head=document.getElementById(prefix+'SecHead-'+name);
  const body=document.getElementById(prefix+'SecBody-'+name);
  if(!head||!body) return;
  const anyVisible=Array.from(body.children).some(el=>el.style.display!=='none');
  head.style.display=anyVisible?'':'none';
  if(!anyVisible) body.style.display='none';
}

// PINs are hashed server-side (migration 040/042) — never fetched or
// compared client-side. getBoatPin() is only the OFFLINE fallback: the last
// pin that successfully verified via sbRpc('verify_boat_pin', ...) on this
// device. Boat/RO/Admin pin verification and changes go through sbRpc()
// calls directly in checkPin() / confirmChangePin();
// _currentBoatPin / _currentRoPin / _currentAdminPin hold the just-verified
// pin for the rest of the session, since the sensitive-write RPCs (change
// pin, set revolut_user, set Stripe links) re-check it server side on every
// call rather than trusting a login that happened earlier.
let _currentBoatPin=null, _currentRoPin=null, _currentAdminPin=null;
function getBoatPin(id){
  try{ const c=localStorage.getItem('cfg_'+id); return c?JSON.parse(c).pin||'0000':'0000'; }catch(e){ return'0000'; }
}

function getWhatsapp(){
  return boatConfig.whatsapp||'';
}
function getStripeLink(type){
  if(type==='student') return clubSettings.stripe_link_student||'';
  if(type==='visitor') return clubSettings.stripe_link_visitor||'';
  return clubSettings.stripe_link_member||''; // full, crew, kid (kid is free anyway)
}
function hasAnyStripeLink(){
  return !!(clubSettings.stripe_link_member||clubSettings.stripe_link_student||clubSettings.stripe_link_visitor);
}
// Tags a Stripe Payment Link with who is paying for which race, so the
// stripe-webhook function can record the payment server-side even if the
// payer's browser never returns to the app (new tab, Revolut Pay handing back
// to another browser, closed tab). Stripe allows client_reference_id up to
// 200 chars of [A-Za-z0-9_-] — exactly base64url's alphabet. race_date is
// recovered server-side from the race key's YYYY-MM-DD prefix (raceKey()).
// Returns the plain link if anything is missing, so paying still works.
function stripeLinkWithRef(link,boatId,crewId,raceKeyVal,raceName){
  if(!link||!boatId||!crewId||!raceKeyVal) return link||'';
  try{
    const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    let name=String(raceName||'');
    let ref='sp1_'+enc({b:boatId,c:String(crewId),k:raceKeyVal,n:name});
    while(ref.length>200&&name.length){ name=name.slice(0,Math.max(0,name.length-8)); ref='sp1_'+enc({b:boatId,c:String(crewId),k:raceKeyVal,n:name}); }
    if(ref.length>200) return link;
    const u=new URL(link);
    u.searchParams.set('client_reference_id',ref);
    return u.toString();
  }catch(e){ return link; }
}
// Revolut direct payment (revolut.me links) was retired 2026-11-05 — Revolut
// Pay is now enabled on the club's Stripe account, so it shows up inside the
// card checkout. The revolut_user / ro_revolut_user / rnli_revolut_user DB
// columns are left in place but no longer read or offered in the UI.
//
// Loaded via its own small, isolated request rather than folding it into
// SETTINGS_SELECT/sbLoadClubSettings()'s fullSelect — an unknown column
// there 400s and drops the WHOLE select to a much narrower legacy fallback,
// silently losing sponsors/branding/fees/etc. for every club, confirmed live
// 2026-09-02. Own migration (062) + own flag — a
// starting "credible base" folded into the displayed running total
// (rnliRefreshTotals()), never into rnli_contributions itself (that
// table is a real per-gift ledger, a base figure isn't a real gift).
async function loadRnliBaseAmount(){
  if(!SCHEMA_HAS_RNLI_BASE) return;
  const r=await sbFetch('/rest/v1/settings?id=eq.club&select=rnli_base_amount');
  if(Array.isArray(r)&&r[0]) clubSettings.rnli_base_amount=r[0].rnli_base_amount||0;
}

// ── Racing Cancelled overlay (RO toggle) ─────────────────────────────────
// Same isolated-request treatment as the RNLI loaders above, own migration
// (065) + own flag — folding racing_cancelled into SETTINGS_SELECT/
// fullSelect would 400 the WHOLE settings load for any club that hasn't
// applied it yet. Safe to call unconditionally: no-ops until
// SCHEMA_HAS_RACING_CANCELLED is true.
async function loadRacingCancelledStatus(){
  if(!SCHEMA_HAS_RACING_CANCELLED) return;
  const r=await sbFetch('/rest/v1/settings?id=eq.club&select=racing_cancelled,racing_cancelled_note');
  if(!Array.isArray(r)||!r[0]) return;
  clubSettings.racing_cancelled=!!r[0].racing_cancelled;
  clubSettings.racing_cancelled_note=r[0].racing_cancelled_note||'';
  updateRacingCancelledTile();
  // Shown once per fresh app load/reload while the flag is on — the point
  // is that anyone opening the app finds out before turning up at the
  // club, not that it nags on every panel navigation within one session.
  if(clubSettings.racing_cancelled) showRacingCancelledOverlay();
}
function showRacingCancelledOverlay(){
  const overlay=document.getElementById('racingCancelledOverlay');
  if(!overlay) return;
  const noteEl=document.getElementById('rcNote');
  if(noteEl) noteEl.textContent=clubSettings.racing_cancelled_note||'';
  overlay.classList.add('open');
}
// RO-only quick toggle — a dash-card tile the RO taps straight from the
// dashboard rather than a separate settings screen, since the whole point
// is speed (a last-minute weather call, not something planned ahead of
// time). The optional reason is asked via a plain prompt() rather than a
// new form panel for the same reason — deliberately the fastest path, not
// this app's usual form-panel convention.
async function toggleRacingCancelled(){
  const turningOn=!clubSettings.racing_cancelled;
  let note=clubSettings.racing_cancelled_note||'';
  if(turningOn){
    note=(prompt('Reason (optional, shown to everyone):',note)||'').trim();
  } else if(!confirm('Resume racing? This removes the cancelled notice for everyone.')){
    return;
  }
  await saveClubSettingsFields({racing_cancelled:turningOn, racing_cancelled_note:turningOn?note:''});
  updateRacingCancelledTile();
  toast(turningOn?'🏁 Racing marked cancelled':'✅ Racing resumed');
}
function updateRacingCancelledTile(){
  const tile=document.getElementById('tile-ro-racingCancelled');
  if(!tile) return;
  tile.style.display=SCHEMA_HAS_RACING_CANCELLED?'':'none';
  const on=!!clubSettings.racing_cancelled;
  const label=document.getElementById('rc-tile-label');
  const sub=document.getElementById('rc-tile-sub');
  if(label) label.textContent=on?'Racing Cancelled':'Cancel Racing';
  if(sub) sub.textContent=on?'Tap to resume racing':'Notify everyone racing is off';
  tile.style.background=on?'rgba(230,57,70,.12)':'';
  tile.style.borderColor=on?'rgba(230,57,70,.4)':'';
}

// ── Safety Oversight — Pre-Launch Dynamic Risk Assessment ────────────────
// Digitises Irish Sailing's own "Pre-Launch Dynamic Risk Assessment" form
// (race_day_safety, migration 082). One row per SAVE, not per day — this
// is a *Dynamic* RA, meant to be redone through the day as conditions
// change, so nothing already saved is ever overwritten; the dashboard only
// shows the latest row for today. The form's own printed rule, not an
// invented score, governs the decision: any risk at Medium/High needs a
// recorded control, or the decision to go afloat must be No — enforced
// below by disabling "Yes" rather than by auto-deciding anything. The RO
// always taps the final Yes/No themselves; nothing here cancels racing
// without a human doing it (it offers to flip the existing racing_cancelled
// switch above, the same one toggleRacingCancelled() uses — not a second
// "is racing on" flag).

// Numeric rows only (Sea State/Competence/Safety Boat Ratio are inherently
// a judgement call on the real form, not a number — see SAFETY_ROWS below,
// which makes those three direct pickers instead). Boundary numbers the
// source PDF's own adjacent bands both claim (e.g. wind's Medium "12-21"
// vs. High "21+" both naming 21) are resolved one consistent way
// throughout: a shared boundary belongs to the higher-risk tier.
const SAFETY_RISK_THRESHOLDS={
  wind:      {dir:'asc',  lowBelow:12,     highAtOrAbove:21},
  visibility:{dir:'desc', lowAtOrAbove:5,  highBelow:0.6},
  airTemp:   {dir:'desc', lowAtOrAbove:15, highBelow:10},
  waterTemp: {dir:'desc', lowAtOrAbove:15, highBelow:8},
  timeAfloat:{dir:'asc',  lowBelow:2,      highAtOrAbove:3},
  distance:  {dir:'asc',  lowBelow:0.5,    highAtOrAbove:2},
};
function safetyLevelMeta(level){
  return level==='low' ?{colour:'var(--success)',label:'Low'}
       : level==='high'?{colour:'var(--danger)', label:'High'}
       :                 {colour:'var(--warn)',   label:'Medium'};
}
function safetyRiskFor(rowKey,value){
  const t=SAFETY_RISK_THRESHOLDS[rowKey];
  if(!t||value==null||value===''||isNaN(value)) return null;
  const v=Number(value);
  const level=t.dir==='asc'
    ? (v<t.lowBelow?'low':v>=t.highAtOrAbove?'high':'medium')
    : (v>=t.lowAtOrAbove?'low':v<t.highBelow?'high':'medium');
  return {level,...safetyLevelMeta(level)};
}
// Row order matches the source PDF exactly — also the tie-break order
// _safetyWorstRow() uses when more than one row is equally bad. `col` is
// the matching race_day_safety column (migration 082).
const SAFETY_ROWS=[
  {key:'wind',       col:'wind_kts',       label:'Wind Strength',                 type:'num', unit:'kt',  step:'1'},
  {key:'seaState',   col:'sea_state',      label:'Sea State',                     type:'sel', options:[['low','Slight'],['medium','Moderate'],['high','Rough']]},
  {key:'visibility', col:'visibility_nm',  label:'Visibility',                    type:'num', unit:'NM',  step:'0.1'},
  {key:'airTemp',    col:'air_temp_c',     label:'Air Temperature',               type:'num', unit:'°C',  step:'1'},
  {key:'waterTemp',  col:'water_temp_c',   label:'Water Temperature',             type:'num', unit:'°C',  step:'1'},
  {key:'competence', col:'competence',     label:'Competence of Sailor (lowest)', type:'sel', options:[['low','Advanced'],['medium','Intermediate'],['high','Novice']]},
  {key:'timeAfloat', col:'time_afloat_hrs',label:'Projected Time Afloat',         type:'num', unit:'hrs', step:'0.5'},
  {key:'distance',   col:'distance_nm',    label:'Distance from Safety Cover',    type:'num', unit:'NM',  step:'0.1'},
  {key:'boatRatio',  col:'boat_ratio',     label:'Safety Boat Ratio',             type:'sel', options:[['low','Better than 1:6'],['medium','Better than 1:8'],['high','Worse than 1:10']]},
];

let _safetyToday=null;   // latest saved row for today, or null — drives the dashboard tile
let _safetyDraft=null;   // the open panel's current date + field values (DB column names throughout)

async function _safetyFetchLatestRow(dateStr){
  const rows=await sbFetch('/rest/v1/race_day_safety?race_day_id=eq.'+encodeURIComponent(dateStr)+'&order=created_at.desc&limit=1&select=*');
  return (Array.isArray(rows)&&rows[0])||null;
}
async function loadSafetyOversight(){
  if(!SCHEMA_HAS_RACE_DAY_SAFETY) return;
  _safetyToday=await _safetyFetchLatestRow(_ssRoToday());
  updateSafetyOversightTile();
}
// Fixed PDF row order is the tie-break: the first row found at the worst
// level wins. Not an invented aggregate score — the real form defines
// none, so this is only ever surfaced as "highest risk factor."
function _safetyWorstRow(row){
  let worst=null;
  for(const r of SAFETY_ROWS){
    const raw=row[r.col];
    if(raw==null||raw==='') continue;
    const lvl=r.type==='sel'?raw:(safetyRiskFor(r.key,raw)||{}).level;
    if(!lvl) continue;
    const rank=lvl==='high'?2:lvl==='medium'?1:0;
    if(!worst||rank>worst.rank) worst={slug:r.key,label:r.label,level:lvl,rank};
  }
  return worst;
}
function updateSafetyOversightTile(){
  const tile=document.getElementById('tile-ro-safetyOversight');
  if(!tile) return;
  tile.style.display=SCHEMA_HAS_RACE_DAY_SAFETY?'':'none';
  const sub=document.getElementById('safety-tile-sub');
  if(!sub) return;
  tile.style.background=''; tile.style.borderColor=''; sub.style.color='';
  if(!_safetyToday){ sub.textContent='Not yet assessed'; return; }
  if(_safetyToday.decision_go===false){
    sub.textContent='🛑 Racing cancelled — see Safety Oversight';
    sub.style.color='var(--danger)';
    tile.style.background='rgba(230,57,70,.12)'; tile.style.borderColor='rgba(230,57,70,.4)';
    return;
  }
  const worst=_safetyWorstRow(_safetyToday);
  if(worst){ sub.textContent='Highest risk: '+worst.label+' ('+safetyLevelMeta(worst.level).label+')'; sub.style.color=safetyLevelMeta(worst.level).colour; }
  else { sub.textContent='✅ Assessed — cleared to race'; sub.style.color='var(--success)'; }
}

function openSafetyOversightPanel(){
  openPanel('roSafetyPanel');
  _safetyLoadDay(_ssRoToday());
}
async function _safetyLoadDay(dateStr){
  _safetyDraft={date:dateStr,loading:true};
  renderSafetyOversightForm();
  const existing=await _safetyFetchLatestRow(dateStr);
  if(!_safetyDraft||_safetyDraft.date!==dateStr) return; // another date picked meanwhile
  _safetyDraft=existing?{date:dateStr,...existing}:{date:dateStr,controls:{}};
  if(!existing) await _safetyPrefillBlankDraft(_safetyDraft,dateStr);
  renderSafetyOversightForm();
}
// Only ever pre-fills a genuinely blank draft (never overwrites a loaded,
// already-saved assessment) for TODAY specifically — "current" conditions
// have no meaning for a blank past/future day, which stays manual. Every
// source degrades to a blank, manually-filled field on its own if
// unavailable — none of this is required for the form to work.
async function _safetyPrefillBlankDraft(draft,dateStr){
  if(dateStr!==_ssRoToday()) return;
  draft.boats_racing=roDashRegsCount||null;
  draft.lead_name=roOnDuty();
  try{
    let wind=null,airTemp=null,sunset=null;
    if(FEAT.livePortWeather&&livePortWx){ wind=livePortWx.speed; airTemp=livePortWx.temp; }
    if(wind==null||airTemp==null){
      const c=JSON.parse(localStorage.getItem('__race_weather_v3__')||'null');
      if(c&&c.wx&&c.wx.hourly&&c.wx.hourly.time&&Date.now()-c.ts<3600000){
        const nowTs=Math.floor(Date.now()/1000);
        const times=c.wx.hourly.time;
        let idx=times.findIndex(t=>t>=nowTs); if(idx<0) idx=times.length-1; idx=Math.max(idx,0);
        if(wind==null&&c.wx.hourly.wind_speed_10m) wind=c.wx.hourly.wind_speed_10m[idx];
        if(airTemp==null&&c.wx.hourly.temperature_2m) airTemp=c.wx.hourly.temperature_2m[idx];
        if(c.wx.daily&&c.wx.daily.sunset&&c.wx.daily.time){
          const todayStr=new Date().toISOString().split('T')[0];
          const di=c.wx.daily.time.findIndex(t=>new Date(t*1000).toISOString().split('T')[0]===todayStr);
          if(di>=0&&c.wx.daily.sunset[di]) sunset=new Date(c.wx.daily.sunset[di]*1000).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/Dublin'});
        }
      }
    }
    if(wind!=null) draft.wind_kts=Math.round(wind);
    if(airTemp!=null) draft.air_temp_c=Math.round(airTemp);
    if(sunset) draft.sunset_time=sunset;
  }catch(e){ console.warn('Safety Oversight weather prefill',e); }
}

function renderSafetyOversightForm(){
  const body=document.getElementById('safetyPanelBody'); if(!body||!_safetyDraft) return;
  const d=_safetyDraft;
  if(d.loading){ body.innerHTML='<div style="text-align:center;padding:40px;color:var(--muted)">⏳ Loading…</div>'; return; }
  const v=x=>x==null?'':x;
  const controls=d.controls||{};
  const rowsHtml=SAFETY_ROWS.map(r=>{
    const raw=d[r.col];
    const risk=r.type==='sel'?(raw?{level:raw,...safetyLevelMeta(raw)}:null):safetyRiskFor(r.key,raw);
    const ctrlVisible=!!(risk&&risk.level!=='low');
    const field=r.type==='sel'
      ?`<select id="safety-${r.key}" onchange="onSafetyRowInput('${r.key}')" style="min-width:160px;background:var(--navy-input);border:1px solid var(--border);border-radius:8px;color:var(--white);font-family:'Barlow',sans-serif;font-size:.85rem;padding:8px 10px">
          <option value="">Select…</option>
          ${r.options.map(([val,label])=>`<option value="${val}" ${raw===val?'selected':''}>${label}</option>`).join('')}
        </select>`
      :`<input id="safety-${r.key}" type="number" step="${r.step}" inputmode="decimal" placeholder="${r.unit}" value="${v(raw)}"
          oninput="onSafetyRowInput('${r.key}')" style="width:90px;background:var(--navy-input);border:1px solid var(--border);border-radius:8px;color:var(--white);font-family:'Barlow',sans-serif;font-size:.85rem;padding:8px 10px">`;
    return `<div class="ro-row" style="margin-bottom:8px;flex-wrap:wrap">
        <label style="min-width:210px">${r.label}${r.unit?' ('+r.unit+')':''}</label>
        ${field}
        <span id="safety-${r.key}-pill" class="risk-pill${risk?' '+risk.level:''}">${risk?risk.label:'—'}</span>
      </div>
      <div id="safety-${r.key}-ctrl-wrap" style="display:${ctrlVisible?'':'none'};margin:0 0 14px 0">
        <input id="safety-${r.key}-ctrl" type="text" placeholder="Control to mitigate this risk (required to go afloat)"
          value="${escHtml(controls[r.key]||'')}" oninput="_safetyUpdateDecisionButtons()"
          style="width:100%;box-sizing:border-box;background:var(--navy-input);border:1px solid var(--border);border-radius:8px;color:var(--white);font-family:'Barlow',sans-serif;font-size:.85rem;padding:8px 10px;outline:none">
      </div>`;
  }).join('');

  body.innerHTML=`
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:18px;flex-wrap:wrap">
      <input type="date" id="safety-date" value="${escHtml(d.date)}" onchange="if(this.value)_safetyLoadDay(this.value)"
        style="background:var(--navy-input);border:1px solid var(--border);border-radius:8px;color:var(--white);font-family:'Barlow',sans-serif;font-size:.85rem;padding:6px 8px">
      <button class="btn btn-ghost" style="padding:6px 10px" onclick="_safetyLoadDay('${escHtml(d.date)}')" title="Reload">↺</button>
      ${d.id?`<a class="btn btn-ghost" style="padding:6px 10px;text-decoration:none;display:inline-flex;align-items:center" href="${_safetyPdfUrl(d.id)}" target="_blank" rel="noopener" title="Download the archived PDF record">⬇ PDF</a>`:''}
      <div style="flex:1;min-width:160px;font-size:.78rem;color:var(--muted)">Irish Sailing Pre-Launch Dynamic Risk Assessment — re-assess any time conditions change; each save is a new, timestamped entry.</div>
    </div>

    <div class="form-group" style="margin-bottom:14px">
      <label>Officer on Duty (Lead)</label>
      ${_roOnDutyInput()}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
      <div class="form-group"><label>Lead Phone</label><input id="safety-lead-phone" type="tel" value="${escHtml(v(d.lead_phone))}"></div>
      <div class="form-group"><label>VHF Channel</label><input id="safety-vhf" type="text" value="${escHtml(v(d.vhf_channel))}"></div>
      <div class="form-group"><label>Shore Contact</label><input id="safety-shore-name" type="text" value="${escHtml(v(d.shore_contact_name))}"></div>
      <div class="form-group"><label>Shore Contact Phone</label><input id="safety-shore-phone" type="tel" value="${escHtml(v(d.shore_contact_phone))}"></div>
      <div class="form-group"><label>Boats Racing</label><input id="safety-boats" type="number" min="0" value="${v(d.boats_racing)}"></div>
      <div class="form-group"><label>Sailors / Crew Afloat</label><input id="safety-sailors" type="number" min="0" value="${v(d.sailors_afloat)}"></div>
      <div class="form-group"><label>Sunset Time</label><input id="safety-sunset" type="time" value="${v(d.sunset_time)}"></div>
    </div>
    <div class="form-group" style="margin-bottom:10px">
      <label>Forecast for Location</label>
      <textarea id="safety-forecast" rows="2" style="background:var(--navy);border:1px solid var(--border);border-radius:8px;color:var(--white);font-family:'Barlow',sans-serif;font-size:.85rem;padding:8px 10px;resize:vertical">${escHtml(v(d.forecast_text))}</textarea>
    </div>
    <div class="form-group" style="margin-bottom:22px">
      <label>Other Factors (tide, sailing area, etc.)</label>
      <textarea id="safety-other" rows="2" style="background:var(--navy);border:1px solid var(--border);border-radius:8px;color:var(--white);font-family:'Barlow',sans-serif;font-size:.85rem;padding:8px 10px;resize:vertical">${escHtml(v(d.other_factors))}</textarea>
    </div>

    <div style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-bottom:10px">Risk Factors</div>
    ${rowsHtml}

    <div style="display:flex;gap:10px;margin-top:22px">
      <button id="safety-btn-go" class="btn btn-primary" style="flex:1;padding:14px" onclick="saveSafetyAssessment(true)">✅ Yes — Go Afloat</button>
      <button id="safety-btn-cancel" class="btn btn-ghost" style="flex:1;padding:14px;color:var(--danger);border-color:rgba(230,57,70,.4)" onclick="saveSafetyAssessment(false)">🛑 No — Cancel Racing</button>
    </div>
    <div id="safety-btn-go-sub" style="text-align:center;font-size:.78rem;color:var(--warn);margin-top:8px"></div>
  `;
  _safetyUpdateDecisionButtons();
}

// Only patches the one row that changed — a full re-render on every
// keystroke would drop focus mid-type.
function onSafetyRowInput(key){
  _safetyUpdateRowPill(key,_safetyRowLevel(key));
}
function _safetyRowLevel(key){
  const row=SAFETY_ROWS.find(r=>r.key===key); if(!row) return null;
  const el=document.getElementById('safety-'+key); if(!el||el.value==='') return null;
  return row.type==='sel'?{level:el.value,...safetyLevelMeta(el.value)}:safetyRiskFor(key,el.value);
}
function _safetyUpdateRowPill(key,risk){
  const pill=document.getElementById('safety-'+key+'-pill');
  if(pill){ pill.className='risk-pill'+(risk?' '+risk.level:''); pill.textContent=risk?risk.label:'—'; }
  const wrap=document.getElementById('safety-'+key+'-ctrl-wrap');
  if(wrap) wrap.style.display=(risk&&risk.level!=='low')?'':'none';
  _safetyUpdateDecisionButtons();
}
// The form's own printed rule: any row at Medium/High needs a recorded
// control, or the decision to go afloat must be No. Enforced here by
// disabling "Yes" rather than by deciding anything automatically.
function _safetyCanGo(){
  return SAFETY_ROWS.every(row=>{
    const risk=_safetyRowLevel(row.key);
    if(!risk||risk.level==='low') return true;
    const ctrl=document.getElementById('safety-'+row.key+'-ctrl');
    return !!(ctrl&&ctrl.value.trim());
  });
}
function _safetyUpdateDecisionButtons(){
  const goBtn=document.getElementById('safety-btn-go'); if(!goBtn) return;
  const canGo=_safetyCanGo();
  goBtn.disabled=!canGo;
  goBtn.style.opacity=canGo?'':'.5';
  const sub=document.getElementById('safety-btn-go-sub');
  if(sub) sub.textContent=canGo?'':'Add a control for every Medium/High row above before you can go afloat';
}

// The only writer — race_day_safety has no UPDATE policy (migration 082),
// by design: this always inserts a new row, never edits one in place.
async function saveSafetyAssessment(decisionGo){
  if(!_safetyDraft||_safetyDraft.loading) return;
  if(decisionGo&&!_safetyCanGo()){ toast('⚠ Add a control for every Medium/High row first'); return; }
  const dateStr=_safetyDraft.date;
  const getVal=id=>{ const el=document.getElementById(id); return el?el.value:''; };
  const numOrNull=s=>s===''||s==null?null:Number(s);
  const controls={};
  SAFETY_ROWS.forEach(row=>{
    const risk=_safetyRowLevel(row.key);
    if(risk&&risk.level!=='low'){
      const ctrl=getVal('safety-'+row.key+'-ctrl').trim();
      if(ctrl) controls[row.key]=ctrl;
    }
  });
  const payload={
    lead_name: roOnDuty(),
    lead_phone: getVal('safety-lead-phone'),
    shore_contact_name: getVal('safety-shore-name'),
    shore_contact_phone: getVal('safety-shore-phone'),
    vhf_channel: getVal('safety-vhf'),
    boats_racing: numOrNull(getVal('safety-boats')),
    sailors_afloat: numOrNull(getVal('safety-sailors')),
    forecast_text: getVal('safety-forecast'),
    other_factors: getVal('safety-other'),
    sunset_time: getVal('safety-sunset')||null,
    wind_kts: numOrNull(getVal('safety-wind')),
    sea_state: getVal('safety-seaState')||null,
    visibility_nm: numOrNull(getVal('safety-visibility')),
    air_temp_c: numOrNull(getVal('safety-airTemp')),
    water_temp_c: numOrNull(getVal('safety-waterTemp')),
    competence: getVal('safety-competence')||null,
    time_afloat_hrs: numOrNull(getVal('safety-timeAfloat')),
    distance_nm: numOrNull(getVal('safety-distance')),
    boat_ratio: getVal('safety-boatRatio')||null,
    controls, decision_go: decisionGo,
  };
  // Upsert race_days first — same on_conflict pattern saveRace() uses —
  // so an assessment can be saved even for a day with no race added yet.
  const dayRes=await sbFetch('/rest/v1/race_days?on_conflict=id',{
    method:'POST',headers:{...SBH,'Prefer':'resolution=merge-duplicates,return=minimal'},
    body:JSON.stringify({id:dateStr})});
  if(dayRes&&dayRes._err){ toast('⚠ Could not save — '+dayRes._err.slice(0,80)); return; }
  const r=await sbFetch('/rest/v1/race_day_safety',{
    method:'POST',headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({race_day_id:dateStr,...payload})});
  if(r&&r._err){ toast('⚠ Could not save — '+r._err.slice(0,80)); return; }
  toast(decisionGo?'✅ Assessment saved':'🛑 Assessment saved — No');
  await _safetyLoadDay(dateStr);
  await loadSafetyOversight();
  printSafetyAssessment(_safetyDraft); // well-structured print/PDF record of this exact save
  _safetyEnsureArchived(_safetyDraft.id); // and a durable, downloadable copy on the server
  if(!decisionGo){
    if(!clubSettings.racing_cancelled) await _safetyOfferCancelRacing(payload);
  } else if(clubSettings.racing_cancelled){
    // An improving reassessment has no other way back to "on" from inside
    // this panel — mirrors toggleRacingCancelled()'s own turning-off branch.
    if(confirm('This assessment says Yes — resume racing? This removes the cancelled notice for everyone.')){
      await saveClubSettingsFields({racing_cancelled:false, racing_cancelled_note:''});
      updateRacingCancelledTile();
      toast('✅ Racing resumed');
    }
  }
}
// Mirrors toggleRacingCancelled()'s own turning-on branch exactly —
// same prompt-for-a-note, same save call, same "racing is off" tile.
async function _safetyOfferCancelRacing(savedPayload){
  const worst=_safetyWorstRow(savedPayload);
  const suggested=worst?('Cancelled — '+worst.label+' risk is '+safetyLevelMeta(worst.level).label+' (Safety Oversight)'):'Cancelled per Safety Oversight assessment';
  const note=(prompt('Reason (shown to everyone):',suggested)||'').trim();
  await saveClubSettingsFields({racing_cancelled:true, racing_cancelled_note:note});
  updateRacingCancelledTile();
  toast('🏁 Racing marked cancelled');
}

// Print-ready record of one saved assessment — same Blob-URL-in-a-new-tab
// trick as printProtest()/generatePaymentReport(): "PDF" means the
// browser's own Print → Save as PDF, no library, no build step (see
// generatePaymentReport's comment re: iOS Safari blocking window.open()
// after an await — this is exactly that situation, called after two).
// Takes the full race_day_safety row, not just an id: the insert in
// saveSafetyAssessment() uses return=minimal, so the row (with its DB id
// and created_at) only exists once _safetyLoadDay()/loadSafetyOversight()
// have re-fetched it into _safetyDraft.
// Hardcoded hex, not var(--…): this opens as its own standalone document
// with no access to the app's CSS custom properties.
const SAFETY_PRINT_HEX={low:'#1a7a3a',medium:'#b45309',high:'#c0392b'};
function printSafetyAssessment(row){
  if(!row||!row.id){ toast('Nothing saved yet to print'); return; }
  const v=x=>(x==null||x==='')?'—':x;
  const dateLabel=new Date((row.date||row.race_day_id)+'T12:00:00').toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const savedAt=new Date(row.created_at).toLocaleString('en-IE',{dateStyle:'medium',timeStyle:'short'});
  const worst=_safetyWorstRow(row);
  const controls=row.controls||{};

  const rowsHtml=SAFETY_ROWS.map(r=>{
    const raw=row[r.col];
    const risk=r.type==='sel'?(raw?{level:raw,...safetyLevelMeta(raw)}:null):safetyRiskFor(r.key,raw);
    const valueLabel=raw==null||raw===''?'—':(r.type==='sel'?((r.options.find(([val])=>val===raw)||[])[1]||raw):raw+(r.unit?' '+r.unit:''));
    const ctrl=controls[r.key];
    const ctrlCell=!risk?'—':risk.level==='low'?'<span style="color:#888">—</span>'
      :ctrl?escHtml(ctrl)
      :'<span style="color:#c0392b;font-style:italic">⚠ No control recorded</span>';
    return `<tr>
      <td style="padding:7px 10px;font-weight:600">${r.label}</td>
      <td style="padding:7px 10px">${escHtml(String(valueLabel))}</td>
      <td style="padding:7px 10px">${risk?`<span class="status-badge" style="font-size:.78rem;padding:2px 10px;color:${SAFETY_PRINT_HEX[risk.level]};border-color:${SAFETY_PRINT_HEX[risk.level]}">${risk.label}</span>`:'—'}</td>
      <td style="padding:7px 10px">${ctrlCell}</td>
    </tr>`;
  }).join('');

  const decisionColour=row.decision_go?'#1a7a3a':'#c0392b';
  const decisionLabel=row.decision_go?'✅ GO AFLOAT':'🛑 RACING CANCELLED';
  const worstLine=worst
    ?`Highest risk factor: <b style="color:${SAFETY_PRINT_HEX[worst.level]}">${worst.label} (${safetyLevelMeta(worst.level).label})</b>`
    :'No elevated risk factors recorded';

  const html=`<!DOCTYPE html>
<html><head><meta charset="UTF-8">
<title>Safety Oversight — ${dateLabel}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Barlow',sans-serif;color:#1a1a2e;padding:32px;max-width:820px;margin:0 auto;font-size:13px;line-height:1.5;}
  h1{font-family:'Barlow Condensed',sans-serif;font-size:1.8rem;font-weight:800;color:#1B3E93;letter-spacing:.04em;text-transform:uppercase;}
  .section{margin-bottom:20px;border:1px solid #dde4f0;border-radius:6px;overflow:hidden;page-break-inside:avoid;}
  .section-head{background:#1B3E93;color:#fff;font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:6px 12px;}
  .section-body{padding:12px;}
  .field{margin-bottom:10px;}
  .field-label{font-size:.85rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#666;margin-bottom:2px;}
  .field-value{font-size:.95rem;color:#1a1a2e;white-space:pre-wrap;}
  .three-col{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;}
  .status-badge{display:inline-block;padding:3px 12px;border-radius:20px;font-weight:700;font-family:'Barlow Condensed',sans-serif;border:2px solid #333;letter-spacing:.04em;}
  table{width:100%;border-collapse:collapse;font-size:.85rem;}
  thead th{text-align:left;padding:6px 10px;background:#f0f4ff;font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:#555;}
  tbody tr{border-bottom:1px solid #eef2fa;}
  .footer{margin-top:28px;padding-top:14px;border-top:2px solid #1B3E93;display:flex;justify-content:space-between;font-size:.85rem;color:#888;}
  .sig-line{border-top:1px solid #333;margin-top:36px;padding-top:4px;font-size:.85rem;color:#666;max-width:320px;}
  @media print{body{padding:16px;}@page{margin:15mm;size:A4;}button{display:none;}}
</style>
</head><body>
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px">
    <div>
      <h1>Safety Oversight</h1>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;color:#555;margin-top:2px">Pre-Launch Dynamic Risk Assessment · ${dateLabel}</div>
    </div>
    <div style="text-align:right">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:700;color:#1B3E93">RaceOps Crest</div>
      <div style="font-size:.8rem;color:#888;margin-top:2px">Saved ${savedAt}</div>
      <button onclick="window.print()" style="margin-top:8px;padding:6px 16px;background:#1B3E93;color:#fff;border:none;border-radius:4px;font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;cursor:pointer;letter-spacing:.04em">🖨 Print / Save PDF</button>
    </div>
  </div>

  <div class="section">
    <div class="section-body" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
      <span class="status-badge" style="font-size:1.1rem;padding:6px 18px;color:${decisionColour};border-color:${decisionColour}">${decisionLabel}</span>
      <span style="font-size:.85rem;color:#555">${worstLine}</span>
    </div>
  </div>

  <div class="section">
    <div class="section-head">Race Day &amp; Contacts</div>
    <div class="section-body three-col">
      <div class="field"><div class="field-label">Officer on Duty</div><div class="field-value">${v(escHtml(row.lead_name))}</div></div>
      <div class="field"><div class="field-label">Lead Phone</div><div class="field-value">${v(escHtml(row.lead_phone))}</div></div>
      <div class="field"><div class="field-label">VHF Channel</div><div class="field-value">${v(escHtml(row.vhf_channel))}</div></div>
      <div class="field"><div class="field-label">Shore Contact</div><div class="field-value">${v(escHtml(row.shore_contact_name))}</div></div>
      <div class="field"><div class="field-label">Shore Contact Phone</div><div class="field-value">${v(escHtml(row.shore_contact_phone))}</div></div>
      <div class="field"><div class="field-label">Sunset</div><div class="field-value">${v(row.sunset_time)}</div></div>
      <div class="field"><div class="field-label">Boats Racing</div><div class="field-value">${v(row.boats_racing)}</div></div>
      <div class="field"><div class="field-label">Sailors / Crew Afloat</div><div class="field-value">${v(row.sailors_afloat)}</div></div>
    </div>
  </div>

  ${(row.forecast_text||row.other_factors)?`
  <div class="section">
    <div class="section-head">Conditions</div>
    <div class="section-body">
      ${row.forecast_text?`<div class="field"><div class="field-label">Forecast</div><div class="field-value">${escHtml(row.forecast_text)}</div></div>`:''}
      ${row.other_factors?`<div class="field" style="margin-top:${row.forecast_text?'10px':'0'}"><div class="field-label">Other Factors</div><div class="field-value">${escHtml(row.other_factors)}</div></div>`:''}
    </div>
  </div>`:''}

  <div class="section">
    <div class="section-head">Risk Factors &amp; Mitigations</div>
    <div class="section-body" style="padding:0">
      <table>
        <thead><tr><th>Factor</th><th>Value</th><th>Risk</th><th>Mitigation / Control</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  </div>

  <div class="sig-line">${v(escHtml(row.lead_name))} · Officer on Duty</div>

  <div class="footer">
    <span>RaceOps Crest · Safety Oversight #${row.id}</span>
    <span>Irish Sailing Pre-Launch Dynamic Risk Assessment</span>
  </div>
</body></html>`;

  const blob=new Blob([html],{type:'text/html'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.target='_blank'; a.rel='noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}
// The durable, downloadable record — netlify/functions/safety-pdf.js. Unlike
// printSafetyAssessment() above (a live render of whatever's in _safetyDraft
// right now), this always resolves to the one PDF archived at save time,
// regenerating it server-side only if that save somehow never got archived.
function _safetyPdfUrl(id){ return _clubFnUrl('safety-pdf')+'&id='+encodeURIComponent(id); }
// Best-effort: asks the server to archive this exact save as that permanent
// PDF, right now, instead of waiting for someone to first click ⬇ PDF. Not
// awaited and never surfaced as an error — the live print view the RO just
// got from printSafetyAssessment() doesn't depend on this succeeding, and
// _safetyPdfUrl() above archives lazily on its own first hit regardless.
function _safetyEnsureArchived(id){
  if(!id) return;
  fetch(_safetyPdfUrl(id)).catch(e=>console.warn('Safety Oversight PDF archive',e));
}

async function saveBoatSettings(whatsapp,bowOffsetM){
  // whatsapp/bow_offset_m aren't sensitive, so they're direct field writes.
  if(!_currentBoatPin) return false;
  boatConfig.whatsapp=whatsapp;
  try{
    const c=localStorage.getItem('cfg_'+currentBoat?.id)||'{}';
    const obj=JSON.parse(c);
    obj.whatsapp=whatsapp;
    localStorage.setItem('cfg_'+currentBoat?.id,JSON.stringify(obj));
  }catch(e){}
  if(currentBoat) currentBoat.bowOffsetM=bowOffsetM; // optimistic — same object as the boats[] entry
  await sbSaveBoatConfig(currentBoat.id,{whatsapp,bow_offset_m:bowOffsetM});
  return true;
}
// Write-only key (migration 068): the key itself is never readable by the
// app, only the generated hal_api_key_set flag, and it's deliberately kept
// out of clubSettings so it can't end up in the localStorage settings cache.
async function refreshHalApiKeyStatus(){
  const el=document.getElementById('ro-hal-api-key-status');
  if(!el||!SCHEMA_HAS_HAL_API_KEY) return;
  const r=await sbFetch('/rest/v1/settings?id=eq.club&select=hal_api_key_set');
  const isSet=Array.isArray(r)&&r[0]&&r[0].hal_api_key_set===true;
  el.style.color=isSet?'var(--success)':'var(--muted)';
  el.textContent=isSet?'✓ A key is saved':'No key saved yet';
}
// Stripe webhook signing secret (migration 081): never readable by the app,
// only the generated _set flag; written via a PIN-gated RPC, since whoever
// sets it can sign events stripe-webhook.js will trust.
async function refreshStripeWebhookStatus(){
  const el=document.getElementById('ro-stripe-whsec-status');
  if(!el||!SCHEMA_HAS_STRIPE_WEBHOOK_SECRET) return;
  const r=await sbFetch('/rest/v1/settings?id=eq.club&select=stripe_webhook_secret_set');
  const isSet=Array.isArray(r)&&r[0]&&r[0].stripe_webhook_secret_set===true;
  el.style.color=isSet?'var(--success)':'var(--muted)';
  el.textContent=isSet?'✓ A signing secret is saved':'No signing secret saved yet — Stripe payments are only recorded when the payer returns to the app';
}
// ── Club Settings → Branding (migration 070) ──────────────────────────
// Logo is uploaded to the public club-assets bucket (new timestamped file
// each time, like boat photos — no stale CDN copies); its URL and the two
// colours go straight to settings, no Save button. The DB value wins over
// the CLUB_CONFIG env var (see _applyDbClubConfig and the edge functions'
// lib/branding.js); "Default" clears the DB value, falling back to the env
// var's (_C.envBranding, sent by club-config.js) or the stylesheet's.
function _envBranding(){ return _C.envBranding||{}; }
function refreshBrandingForm(){
  if(!SCHEMA_HAS_BRANDING) return;
  const logo=_brandLogo();
  const img=document.getElementById('ro-brand-logo-preview'), none=document.getElementById('ro-brand-logo-none');
  if(img){ img.style.display=logo?'':'none'; if(logo) img.src=logo; }
  if(none) none.style.display=logo?'none':'';
  const p=document.getElementById('ro-brand-primary'), r=document.getElementById('ro-brand-ro');
  if(p) p.value=_C.primaryColor||_cssHex(_CSS_DEFAULT_COLORS.primary)||'#00aeef';
  if(r) r.value=_C.roColor||_cssHex(_CSS_DEFAULT_COLORS.ro)||'#fee01e';
}
// <input type=color> only takes #rrggbb
function _cssHex(v){
  v=(v||'').trim();
  if(_BRAND_HEX.test(v)) return v;
  const m=v.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i);
  return m?('#'+m[1]+m[1]+m[2]+m[2]+m[3]+m[3]):'';
}
async function _saveBranding(fields){
  const r=await sbFetch('/rest/v1/settings?id=eq.club',{method:'PATCH',headers:{...SBH,'Prefer':'return=minimal'},body:JSON.stringify(fields)});
  if(r&&r._err){ toast('⚠ Branding not saved — '+r._err.slice(0,60)); return false; }
  Object.assign(clubSettings,fields);
  try{localStorage.setItem('__club_settings__',JSON.stringify(clubSettings));}catch(e){}
  return true;
}
async function onBrandLogoSelected(input){
  const file=input.files&&input.files[0];
  if(!file) return;
  try{
    if(file.size>2*1024*1024){ toast('⚠ Logo too large — max 2 MB'); return; }
    if(!/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(file.type)){ toast('⚠ Use a PNG, JPG, WebP or SVG image'); return; }
    const ext=({'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/svg+xml':'svg','image/gif':'gif'})[file.type];
    const path='logo-'+Date.now()+'.'+ext;
    toast('⏳ Uploading logo…');
    const r=await fetch(SB_URL+'/storage/v1/object/club-assets/'+path,{
      method:'POST',
      headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':file.type},
      body:file
    });
    if(!r.ok){ toast('⚠ Upload failed — HTTP '+r.status); return; }
    const url=SB_URL+'/storage/v1/object/public/club-assets/'+path;
    // favicon_url cleared so the app icon follows the new logo
    if(!await _saveBranding({logo_url:url,favicon_url:''})) return;
    _setBrandLogo(url,'');
    _reapplyBranding(); refreshBrandingForm();
    toast('Logo updated ✓');
  }catch(e){
    toast('⚠ Upload failed — check connection');
  }finally{
    input.value='';
  }
}
async function saveBrandColor(which,value){
  if(!_BRAND_HEX.test(value)) return;
  if(!await _saveBranding(which==='primary'?{primary_color:value}:{ro_color:value})) return;
  if(which==='primary') _C.primaryColor=value; else _C.roColor=value;
  _reapplyBranding();
  toast('Colour saved ✓');
}
async function resetBrandingField(which){
  const env=_envBranding();
  if(which==='logo'){
    if(!confirm(env.logoUrl?'Go back to the default logo?':'Remove the club logo? There is no default logo, so the club name will show instead.')) return;
    if(!await _saveBranding({logo_url:'',favicon_url:''})) return;
    _setBrandLogo(env.logoUrl||'',env.faviconUrl||'');
  } else if(which==='primary'){
    if(!await _saveBranding({primary_color:''})) return;
    _C.primaryColor=env.primaryColor||'';
  } else {
    if(!await _saveBranding({ro_color:''})) return;
    _C.roColor=env.roColor||'';
  }
  _reapplyBranding(); refreshBrandingForm();
  toast('Back to default ✓');
}

async function saveClubSettingsFields(links){
  Object.assign(clubSettings,links);
  try{localStorage.setItem('__club_settings__',JSON.stringify(clubSettings));}catch(e){}
  const r=await sbSaveClubSettings(links);
  if(!r||r._err){
    toast('⚠ Settings saved locally only — DB error: '+(r&&r._err?r._err.slice(0,60):'network error'));
    console.error('sbSaveClubSettings failed',r);
  }
}

// ── Push notifications ────────────────────────────────────────
let VAPID_PUBLIC_KEY=_C.vapidPublicKey||''; // updated from DB settings in _applyDbClubConfig

function urlBase64ToUint8Array(b64){
  const pad='='.repeat((4-b64.length%4)%4);
  const raw=atob((b64+pad).replace(/-/g,'+').replace(/_/g,'/'));
  return Uint8Array.from([...raw].map(c=>c.charCodeAt(0)));
}

async function checkNotifSupport(){
  return ('serviceWorker' in navigator)&&('PushManager' in window)&&('Notification' in window);
}

async function openSettingsSheet(){
  document.getElementById('settings-whatsapp').value=getWhatsapp();
  document.getElementById('settings-bow-offset').value=currentBoat?(currentBoat.bowOffsetM!=null?currentBoat.bowOffsetM:6):6;
  // Notification toggle state
  const supported=await checkNotifSupport();
  const row=document.getElementById('notif-row');
  const hint=document.getElementById('notif-hint');
  if(!supported){
    if(row) row.style.display='none';
  } else {
    if(row) row.style.display='';
    const reg=await navigator.serviceWorker.ready;
    const sub=await reg.pushManager.getSubscription();
    const granted=Notification.permission==='granted';
    // Only show as enabled when browser subscription + permission + DB save all confirmed
    const savedEndpoint=localStorage.getItem('_push_endpoint');
    const isEnabled=!!(sub&&granted&&savedEndpoint&&savedEndpoint===sub.endpoint);
    document.getElementById('notif-toggle').checked=isEnabled;
    if(hint){
      if(Notification.permission==='denied')
        hint.textContent='Notifications blocked in browser settings — enable them there first';
      else if(isEnabled)
        hint.textContent='You\'ll be notified when the RO publishes today\'s course';
      else
        hint.textContent='';
    }
  }
  document.getElementById('settingsSheet').classList.add('open');
}

async function onNotifToggle(enabled){
  const hint=document.getElementById('notif-hint');
  const setHint=(msg,color)=>{if(hint){hint.textContent=msg;hint.style.color=color||'var(--muted)';}};
  const uncheck=()=>{document.getElementById('notif-toggle').checked=false;};

  if(enabled){
    // iOS requires the app to be installed to the home screen
    const isIOS=/iPhone|iPad|iPod/i.test(navigator.userAgent);
    const isStandalone=window.navigator.standalone===true||window.matchMedia('(display-mode:standalone)').matches;
    if(isIOS&&!isStandalone){
      uncheck();
      setHint('On iPhone, install the app to your home screen first — see Help → Install as an App');
      toast('Install app to home screen first');
      return;
    }

    if(Notification.permission==='denied'){
      uncheck();
      setHint('Notifications blocked — enable them in iPhone Settings → Notifications → '+(_C.short||'Club')+' Racing');
      return;
    }

    let permission;
    try{ permission=await Notification.requestPermission(); }
    catch(e){ uncheck(); setHint('Notifications not supported on this browser'); return; }

    if(permission!=='granted'){
      uncheck();
      setHint('Permission not granted');
      return;
    }

    try{
      const reg=await navigator.serviceWorker.ready;
      const sub=await _pushSubscribe(reg);
      const saveErr=await savePushSub(sub);
      if(!saveErr){
        localStorage.setItem('_push_endpoint', sub.endpoint);
        toast('Notifications enabled ✓');
        setHint('You\'ll be notified when the RO publishes today\'s course','var(--teal)');
      } else {
        // DB save failed — clean up the browser subscription too so state stays in sync
        try{ await sub.unsubscribe(); }catch(e){}
        localStorage.removeItem('_push_endpoint');
        uncheck();
        setHint('Save failed: '+saveErr,'var(--danger)');
        toast('⚠ '+saveErr.slice(0,60));
      }
    }catch(err){
      console.error('Push subscribe error',err);
      localStorage.removeItem('_push_endpoint');
      uncheck();
      const msg=err.message||String(err);
      setHint('Error: '+msg,'var(--danger)');
      toast('⚠ '+msg.slice(0,60));
    }

  } else {
    try{
      const reg=await navigator.serviceWorker.ready;
      const sub=await reg.pushManager.getSubscription();
      await _pushDropRole(sub,'_push_endpoint','skipper',currentBoat&&currentBoat.id);
      toast('Notifications disabled');
      setHint('');
    }catch(err){
      console.error('Push unsubscribe error',err);
      toast('Could not disable notifications');
    }
  }
}

async function savePushSub(sub){
  if(!currentBoat) return 'No boat loaded — log in first';
  const j=sub.toJSON();
  if(!j.keys) return 'Subscription missing keys (browser compatibility issue)';
  const r=await sbFetch('/rest/v1/push_subscriptions',{
    method:'POST',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({boat_id:currentBoat.id,role:'skipper',endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth})
  });
  try{ localStorage.setItem('_push_boat',currentBoat.id); }catch(e){}
  if(r===null) return 'Network error — check connection';
  if(r&&r._err){
    // 23505 = unique_violation — endpoint already in DB, treat as success
    if(r._err.includes('23505')||r._err.includes('unique')) return null;
    return 'DB error: '+r._err;
  }
  return null;
}

// ── Club VAPID key changes ──────────────────────────────────────────
// A browser subscription is bound to the VAPID public key it was made with.
// When the club's key pair is replaced (GBSC's private and public halves had
// stopped matching — every push failed "403 invalid JWT"), existing
// subscriptions can't be used and pushManager.subscribe() with the new key
// throws until the old one is dropped. So: whenever this device's
// subscription carries a different key, drop it and re-subscribe every kind
// of alert it had on (skipper / RO / crew), without the user doing anything.
function _pushKeyMatches(sub){
  const k=sub&&sub.options&&sub.options.applicationServerKey;
  if(!k||!VAPID_PUBLIC_KEY) return true; // can't tell — leave it alone
  const have=new Uint8Array(k), want=urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
  return have.length===want.length&&have.every((b,i)=>b===want[i]);
}
const _PUSH_KINDS=[['_push_endpoint','skipper'],['_push_endpoint_ro','ro'],['_push_endpoint_crew','crew']];
async function _pushRekey(reg,sub){
  const kinds=_PUSH_KINDS.filter(([k])=>localStorage.getItem(k)===sub.endpoint);
  await sbFetch('/rest/v1/push_subscriptions?endpoint=eq.'+encodeURIComponent(sub.endpoint),{method:'DELETE',headers:{...SBH}});
  try{ await sub.unsubscribe(); }catch(e){}
  const fresh=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(VAPID_PUBLIC_KEY)});
  const j=fresh.toJSON();
  for(const [lsKey,role] of kinds){
    const boatId=role==='skipper'?(localStorage.getItem('_push_boat')||(currentBoat&&!isRO?currentBoat.id:null)):null;
    if(role==='skipper'&&!boatId){ localStorage.removeItem(lsKey); continue; } // boat unknown — re-enabled at next boat login
    const r=await sbFetch('/rest/v1/push_subscriptions',{method:'POST',headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify({boat_id:boatId,role,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth})});
    if(r&&r._err&&!/23505|unique/.test(r._err)){ localStorage.removeItem(lsKey); continue; }
    localStorage.setItem(lsKey,fresh.endpoint);
  }
  return fresh;
}
// Subscribe with the club's current key (re-keying an old subscription first)
async function _pushSubscribe(reg){
  const existing=await reg.pushManager.getSubscription();
  if(existing&&!_pushKeyMatches(existing)) return _pushRekey(reg,existing);
  return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlBase64ToUint8Array(VAPID_PUBLIC_KEY)});
}
// Run on login: silently moves this device to the club's current key
async function _pushRekeyIfNeeded(){
  try{
    if(!VAPID_PUBLIC_KEY||!('serviceWorker' in navigator)||!('Notification' in window)||Notification.permission!=='granted') return;
    const reg=await navigator.serviceWorker.ready;
    const sub=await reg.pushManager.getSubscription();
    if(!sub||_pushKeyMatches(sub)) return;
    if(!_PUSH_KINDS.some(([k])=>localStorage.getItem(k)===sub.endpoint)) return;
    await _pushRekey(reg,sub);
    console.info('Push subscription moved to the club\'s current key');
  }catch(e){ console.warn('Push re-key failed',e); }
}

// Turn one kind of alert off on this device: delete only that role's row
// (and boat's, for a skipper) and keep the browser subscription while any
// other kind is still on. Used to delete every row for the endpoint and
// unsubscribe outright, so switching crew alerts off silently killed the
// same phone's skipper or RO alerts too.
async function _pushDropRole(sub,lsKey,role,boatId){
  localStorage.removeItem(lsKey);
  if(!sub) return;
  let q='/rest/v1/push_subscriptions?endpoint=eq.'+encodeURIComponent(sub.endpoint)+'&role=eq.'+role;
  if(boatId) q+='&boat_id=eq.'+encodeURIComponent(boatId);
  await sbFetch(q,{method:'DELETE',headers:{...SBH}});
  const stillUsed=['_push_endpoint','_push_endpoint_ro','_push_endpoint_crew'].some(k=>localStorage.getItem(k)===sub.endpoint);
  if(!stillUsed) await sub.unsubscribe();
}

// "Send a test notification" — goes to this device only (send-push's `test`
// type only ever targets the endpoint it is given).
async function sendTestPush(){
  try{
    const reg=await navigator.serviceWorker.ready;
    const sub=await reg.pushManager.getSubscription();
    if(!sub){ toast('Turn notifications on first'); return; }
    const r=await fetch(_clubFnUrl('send-push'),{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({type:'test',endpoint:sub.endpoint})});
    const j=await r.json().catch(()=>({}));
    // Say which of the three ways it can fail, not just "not sent"
    let msg;
    if(!r.ok) msg='⚠ '+(j.error||('HTTP '+r.status));
    else if(j.sent) msg='Test sent — it should arrive in a few seconds';
    else if(!j.matched) msg='⚠ This device has no subscription on the server — switch notifications off and on again';
    else if(j.deleted) msg='⚠ The push service says this subscription has expired — switch notifications off and on again';
    else{
      const e=(j.errors&&j.errors[0])||{};
      msg='⚠ Push service refused it'+(e.status?' (HTTP '+e.status+')':'')+(e.message?': '+e.message:'');
    }
    console.warn('Test notification result',j);
    const hint=document.getElementById('ro-notif-hint');
    if(hint){ hint.textContent=msg; hint.style.color=j.sent?'var(--teal)':'var(--danger)'; }
    toast(msg.slice(0,90));
  }catch(e){ toast('⚠ Could not send test — check connection'); }
}

// Fire-and-forget: asks the send-push Netlify Function to push a notification
// to a role's subscribers (RO on registration, crew+skipper on course publish).
// Never blocks or throws into the caller — notifications are best-effort.
function notifyPush(type,extra){
  fetch(_clubFnUrl('send-push'),{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({type,...extra})
  }).catch(()=>{});
}

// RO-scoped push subscription — boat_id NULL is how these are distinguished
// from skipper subscriptions in the same table; no schema change needed.
// Known limitation: a browser only holds one push subscription per origin,
// so on a device already subscribed as a skipper, "subscribing" as RO hits
// the endpoint UNIQUE constraint and is treated as a harmless no-op — the
// existing boat-scoped row is left as-is, not converted to an RO one. Not
// worth solving until real usage shows it matters (RO and skipper are
// normally different people on different devices).
async function savePushSubRO(sub){
  const j=sub.toJSON();
  if(!j.keys) return 'Subscription missing keys (browser compatibility issue)';
  const r=await sbFetch('/rest/v1/push_subscriptions',{
    method:'POST',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({boat_id:null,role:'ro',endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth})
  });
  if(r===null) return 'Network error — check connection';
  if(r&&r._err){
    if(r._err.includes('23505')||r._err.includes('unique')) return null;
    return 'DB error: '+r._err;
  }
  return null;
}

async function onRoNotifToggle(enabled){
  const hint=document.getElementById('ro-notif-hint');
  const setHint=(msg,color)=>{if(hint){hint.textContent=msg;hint.style.color=color||'var(--muted)';}};
  const uncheck=()=>{const t=document.getElementById('ro-notif-toggle'); if(t)t.checked=false;};

  if(enabled){
    if(!VAPID_PUBLIC_KEY){
      uncheck();
      setHint('Not set up for this club yet — Club Admin adds the VAPID key in Club Settings','var(--danger)');
      return;
    }
    if(Notification.permission==='denied'){
      uncheck();
      setHint('Notifications blocked — enable them in your browser/OS settings');
      return;
    }
    let permission;
    try{ permission=await Notification.requestPermission(); }
    catch(e){ uncheck(); setHint('Notifications not supported on this browser'); return; }
    if(permission!=='granted'){
      uncheck();
      setHint('Permission not granted');
      return;
    }
    try{
      const reg=await navigator.serviceWorker.ready;
      const sub=await _pushSubscribe(reg);
      const saveErr=await savePushSubRO(sub);
      if(!saveErr){
        localStorage.setItem('_push_endpoint_ro', sub.endpoint);
        toast('Subscribed ✓');
        setHint('On — you\'ll be notified when a boat registers or a protest is filed');
        refreshRoNotifRow();
      } else {
        try{ await sub.unsubscribe(); }catch(e){}
        localStorage.removeItem('_push_endpoint_ro');
        uncheck();
        setHint('Save failed: '+saveErr,'var(--danger)');
        toast('⚠ '+saveErr.slice(0,60));
      }
    }catch(err){
      console.error('RO push subscribe error',err);
      localStorage.removeItem('_push_endpoint_ro');
      uncheck();
      const msg=err.message||String(err);
      setHint('Error: '+msg,'var(--danger)');
      toast('⚠ '+msg.slice(0,60));
    }
  } else {
    try{
      const reg=await navigator.serviceWorker.ready;
      const sub=await reg.pushManager.getSubscription();
      await _pushDropRole(sub,'_push_endpoint_ro','ro');
      toast('Unsubscribed');
      setHint('');
      refreshRoNotifRow();
    }catch(err){
      console.error('RO push unsubscribe error',err);
      toast('Could not unsubscribe');
    }
  }
}

// Crew-scoped push subscription — same "course published" topic the
// skipper toggle already offers, but for the generic Crew/guest login
// which isn't tied to a boat_id. Same same-device caveat as RO (see
// savePushSubRO's comment).
async function savePushSubCrew(sub){
  const j=sub.toJSON();
  if(!j.keys) return 'Subscription missing keys (browser compatibility issue)';
  const r=await sbFetch('/rest/v1/push_subscriptions',{
    method:'POST',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({boat_id:null,role:'crew',endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth})
  });
  if(r===null) return 'Network error — check connection';
  if(r&&r._err){
    if(r._err.includes('23505')||r._err.includes('unique')) return null;
    return 'DB error: '+r._err;
  }
  return null;
}

async function openCrewNotifSheet(){
  await refreshCrewNotifRow();
  document.getElementById('crewNotifSheet').classList.add('open');
}

async function refreshCrewNotifRow(){
  const hint=document.getElementById('crew-notif-hint');
  const toggle=document.getElementById('crew-notif-toggle');
  const supported=await checkNotifSupport();
  if(!supported||!VAPID_PUBLIC_KEY){
    if(toggle) toggle.disabled=true;
    if(hint) hint.textContent=supported?'Not available yet — ask the RO to finish setting this up':'Notifications not supported on this browser';
    return;
  }
  if(toggle) toggle.disabled=false;
  const reg=await navigator.serviceWorker.ready;
  const sub=await reg.pushManager.getSubscription();
  const granted=Notification.permission==='granted';
  const savedEndpoint=localStorage.getItem('_push_endpoint_crew');
  const isEnabled=!!(sub&&granted&&savedEndpoint&&savedEndpoint===sub.endpoint);
  if(toggle) toggle.checked=isEnabled;
  if(hint){
    if(Notification.permission==='denied')
      hint.textContent='Notifications blocked in browser settings — enable them there first';
    else if(isEnabled)
      hint.textContent='You\'ll be notified when the RO publishes today\'s course';
    else
      hint.textContent='';
  }
}

async function onCrewNotifToggle(enabled){
  const hint=document.getElementById('crew-notif-hint');
  const setHint=(msg,color)=>{if(hint){hint.textContent=msg;hint.style.color=color||'var(--muted)';}};
  const uncheck=()=>{const t=document.getElementById('crew-notif-toggle'); if(t)t.checked=false;};

  if(enabled){
    if(!VAPID_PUBLIC_KEY){ uncheck(); setHint('Not available yet','var(--danger)'); return; }
    if(Notification.permission==='denied'){
      uncheck();
      setHint('Notifications blocked — enable them in your browser/OS settings');
      return;
    }
    let permission;
    try{ permission=await Notification.requestPermission(); }
    catch(e){ uncheck(); setHint('Notifications not supported on this browser'); return; }
    if(permission!=='granted'){ uncheck(); setHint('Permission not granted'); return; }
    try{
      const reg=await navigator.serviceWorker.ready;
      const sub=await _pushSubscribe(reg);
      const saveErr=await savePushSubCrew(sub);
      if(!saveErr){
        localStorage.setItem('_push_endpoint_crew', sub.endpoint);
        toast('Notifications enabled ✓');
        setHint('You\'ll be notified when the RO publishes today\'s course');
      } else {
        try{ await sub.unsubscribe(); }catch(e){}
        localStorage.removeItem('_push_endpoint_crew');
        uncheck();
        setHint('Save failed: '+saveErr,'var(--danger)');
        toast('⚠ '+saveErr.slice(0,60));
      }
    }catch(err){
      console.error('Crew push subscribe error',err);
      localStorage.removeItem('_push_endpoint_crew');
      uncheck();
      const msg=err.message||String(err);
      setHint('Error: '+msg,'var(--danger)');
      toast('⚠ '+msg.slice(0,60));
    }
  } else {
    try{
      const reg=await navigator.serviceWorker.ready;
      const sub=await reg.pushManager.getSubscription();
      await _pushDropRole(sub,'_push_endpoint_crew','crew');
      toast('Notifications disabled');
      setHint('');
    }catch(err){
      console.error('Crew push unsubscribe error',err);
      toast('Could not disable notifications');
    }
  }
}

// ── Help sheet ────────────────────────────────────────────────
function openHelpSheet(){
  document.getElementById('helpSheet').classList.add('open');
}
function toggleHelpSection(id){
  const body=document.getElementById(id);
  const chev=document.getElementById(id+'-chev');
  const isOpen=body.classList.contains('open');
  body.classList.toggle('open',!isOpen);
  chev.classList.toggle('open',!isOpen);
}
async function saveSettings(){
  const wa=document.getElementById('settings-whatsapp').value.trim();
  const bowOffsetRaw=document.getElementById('settings-bow-offset').value.trim();
  const bowOffset=bowOffsetRaw===''?6:parseFloat(bowOffsetRaw);
  if(isNaN(bowOffset)||bowOffset<0||bowOffset>30){
    toast('⚠ Bow offset must be between 0 and 30 metres');
    return;
  }
  const ok=await saveBoatSettings(wa,bowOffset);
  closeSheet('settingsSheet');
  toast(ok?'Settings saved ✓':'⚠ Could not save — try logging in again');
}
async function openROClubSettings(){
  // Always reload from DB first so form reflects actual saved values,
  // not potentially stale in-memory state
  const fresh=await sbLoadClubSettings();
  if(fresh) { clubSettings=fresh; try{localStorage.setItem('__club_settings__',JSON.stringify(fresh));}catch(e){} }
  const setVal=(id,v)=>{ const el=document.getElementById(id); if(el) el.value=v; };
  setVal('ro-stripe-member',clubSettings.stripe_link_member||'');
  setVal('ro-stripe-student',clubSettings.stripe_link_student||'');
  setVal('ro-stripe-visitor',clubSettings.stripe_link_visitor||'');
  setVal('ro-pre-race-window',clubSettings.pre_race_window_hours||12);
  setVal('ro-estella-url',clubSettings.estella_url||'');
  setVal('ro-results-url',clubSettings.results_url||'');
  setVal('ro-worldtides-key',clubSettings.worldtides_key||'');
  setVal('ro-hal-club',clubSettings.hal_club||'');
  setVal('ro-hal-api-key','');
  refreshHalApiKeyStatus();
  setVal('ro-stripe-whsec','');
  refreshStripeWebhookStatus();
  refreshBrandingForm();
  setVal('ro-fee-full',clubSettings.fee_full??'');
  setVal('ro-fee-crew',clubSettings.fee_crew??'');
  setVal('ro-fee-visitor',clubSettings.fee_visitor??'');
  setVal('ro-fee-student',clubSettings.fee_student??'');
  setVal('ro-fee-kid',clubSettings.fee_kid??'');
  setVal('ro-visitor-max',clubSettings.visitor_max??'');
  setVal('ro-crew-max-yrs',clubSettings.crew_max_yrs??'');
  setVal('ro-start-lat',clubSettings.start_lat??'');
  setVal('ro-start-lng',clubSettings.start_lng??'');
  setVal('ro-wind-lat',clubSettings.wind_lat??'');
  setVal('ro-wind-lng',clubSettings.wind_lng??'');
  setVal('ro-tide-station',clubSettings.tide_station||'');
  setVal('ro-tide-offset',clubSettings.tide_odm_offset??'');
  setVal('ro-noticeboard-url',clubSettings.noticeboard_url||'');
  setVal('ro-vapid-key',clubSettings.vapid_public_key||'');
  await refreshRoNotifRow();
  document.getElementById('roClubSettingsSheet').classList.add('open');
}

// RO-facing "notify me when a boat registers" toggle — subscribe-only for
// now (see savePushSubRO/onRoNotifToggle); no send function exists yet.
// Row only shows once a VAPID public key is configured above and the
// browser supports push at all.
async function openRoNotifSheet(){
  await _pushRekeyIfNeeded();
  refreshRoNotifRow();
  document.getElementById('roNotifSheet').classList.add('open');
}
async function refreshRoNotifRow(){
  const row=document.getElementById('ro-notif-row');
  const hint=document.getElementById('ro-notif-hint');
  const na=document.getElementById('ro-notif-unavailable');
  const tileSub=document.getElementById('roNotifTileSub');
  if(!row) return;
  const supported=await checkNotifSupport();
  if(!supported||!VAPID_PUBLIC_KEY){
    row.style.display='none';
    if(na){
      na.style.display='';
      na.textContent=!supported
        ?'This browser can\'t receive notifications. On iPhone, install the app to the home screen first (Help → Install as an App).'
        :'Notifications aren\'t set up for this club yet — Club Admin adds the VAPID key in Club Settings.';
    }
    if(tileSub) tileSub.textContent='Not available';
    return;
  }
  if(na) na.style.display='none';
  row.style.display='';
  const reg=await navigator.serviceWorker.ready;
  const sub=await reg.pushManager.getSubscription();
  const granted=Notification.permission==='granted';
  const savedEndpoint=localStorage.getItem('_push_endpoint_ro');
  const isEnabled=!!(sub&&granted&&savedEndpoint&&savedEndpoint===sub.endpoint);
  const toggle=document.getElementById('ro-notif-toggle');
  if(toggle) toggle.checked=isEnabled;
  const testBtn=document.getElementById('ro-notif-test');
  if(testBtn) testBtn.style.display=isEnabled?'':'none';
  if(tileSub) tileSub.textContent=isEnabled?'On — this device':'Off';
  if(hint){
    if(Notification.permission==='denied')
      hint.textContent='Notifications blocked in browser settings — enable them there first';
    else if(isEnabled)
      hint.textContent='On — you\'ll be notified when a boat registers or a protest is filed';
    else
      hint.textContent='';
  }
}
function saveROClubSettings(){
  const getVal=(id)=>(document.getElementById(id)?.value||'').trim();
  // Numeric field left blank keeps its current DB value, rather than
  // overwriting with 0/null — same "don't clobber with blank" rule as URLs below.
  const numOrKeep=(id,existing)=>{
    const v=getVal(id);
    if(v==='') return existing;
    const n=parseFloat(v);
    return isNaN(n)?existing:n;
  };
  const windowHours=parseInt(getVal('ro-pre-race-window'))||12;

  // For each stripe link: use the typed value if non-empty,
  // otherwise keep the existing saved value — never overwrite with blank
  const memberVal =getVal('ro-stripe-member');
  const studentVal=getVal('ro-stripe-student');
  const visitorVal=getVal('ro-stripe-visitor');
  const estellaVal=getVal('ro-estella-url');
  const resultsUrlVal=getVal('ro-results-url');
  const tidesKeyVal=getVal('ro-worldtides-key');
  const halClubVal=getVal('ro-hal-club');
  const noticeboardVal=getVal('ro-noticeboard-url');
  const tideStationVal=getVal('ro-tide-station');
  const vapidKeyVal=getVal('ro-vapid-key');

  // Stripe links are payment-redirect fields — gated behind the RO pin
  // verified at login (migration 040), via RPC rather than the plain
  // settings PATCH used for everything else below.
  const newMemberVal  = memberVal  !==''?memberVal  :clubSettings.stripe_link_member||'';
  const newStudentVal = studentVal !==''?studentVal :clubSettings.stripe_link_student||'';
  const newVisitorVal = visitorVal !==''?visitorVal :clubSettings.stripe_link_visitor||'';
  // Club Settings is a Club Admin tile; set_ro_payment_settings accepts the
  // RO or the Admin PIN since 071
  const payAuthPin=_currentAdminPin||_currentRoPin;
  if(payAuthPin){
    // The RPC still takes the retired Revolut handles (DB signature
    // unchanged — Revolut direct payment was retired 2026-11-05). Pass null:
    // the function COALESCEs, so the stored values are left untouched.
    // p_rnli_revolut_user only exists from migration 061 on — a club still on
    // the old 5-arg function 404s (PGRST202) on a 6th named param, confirmed
    // live 2026-09-02, so send it only once SCHEMA_HAS_RNLI says it's there.
    const roPayParams={
      p_current_pin:payAuthPin,
      p_stripe_link_member:newMemberVal,
      p_stripe_link_student:newStudentVal,
      p_stripe_link_visitor:newVisitorVal,
      p_ro_revolut_user:null
    };
    if(SCHEMA_HAS_RNLI) roPayParams.p_rnli_revolut_user=null;
    sbRpc('set_ro_payment_settings',roPayParams).then(ok=>{
      if(ok!==true){ toast('⚠ Payment settings not saved — try logging in again'); return; }
      clubSettings.stripe_link_member=newMemberVal;
      clubSettings.stripe_link_student=newStudentVal;
      clubSettings.stripe_link_visitor=newVisitorVal;
    });
  } else {
    toast('⚠ Payment settings not saved — try logging in again');
  }

  const whsecVal=getVal('ro-stripe-whsec');
  if(SCHEMA_HAS_STRIPE_WEBHOOK_SECRET&&whsecVal!==''){
    if(!/^whsec_[A-Za-z0-9]+$/.test(whsecVal)){
      toast('⚠ Webhook secret not saved — it should start with whsec_');
    } else if(!payAuthPin){
      toast('⚠ Webhook secret not saved — try logging in again');
    } else {
      sbRpc('set_stripe_webhook_secret',{p_current_pin:payAuthPin,p_secret:whsecVal}).then(ok=>{
        if(ok!==true) toast('⚠ Webhook secret not saved — try logging in again');
        else refreshStripeWebhookStatus();
      });
    }
  }

  const halApiKeyVal=getVal('ro-hal-api-key');
  if(SCHEMA_HAS_HAL_API_KEY&&halApiKeyVal!==''){
    sbFetch('/rest/v1/settings?id=eq.club',{method:'PATCH',headers:{...SBH,'Prefer':'return=minimal'},body:JSON.stringify({hal_api_key:halApiKeyVal})}).then(r=>{
      if(r&&r._err) toast('⚠ Halsail API key not saved — '+r._err.slice(0,60));
    });
  }

  saveClubSettingsFields({
    pre_race_window_hours: windowHours,
    estella_url: estellaVal,
    results_url: resultsUrlVal,
    worldtides_key: tidesKeyVal,
    // Blank keeps the existing value — same rule as every other field here.
    // Previously deliberately nulled hal_club on a blank input on the theory
    // that "no HalSail integration" is a real, valid state — in practice a
    // blank input is far more likely to mean "field wasn't populated / got
    // cleared by accident" than "deliberately disable HalSail", and this
    // silently wiped a real, working hal_club to null in production
    // (confirmed live 2026-09-03, root-caused via this exact line). If
    // deliberately disabling HalSail is ever needed, it wants its own
    // explicit action, not just an empty field + Save.
    hal_club: numOrKeep('ro-hal-club', clubSettings.hal_club),
    fee_full:     numOrKeep('ro-fee-full',    clubSettings.fee_full),
    fee_crew:     numOrKeep('ro-fee-crew',    clubSettings.fee_crew),
    fee_visitor:  numOrKeep('ro-fee-visitor', clubSettings.fee_visitor),
    fee_student:  numOrKeep('ro-fee-student', clubSettings.fee_student),
    fee_kid:      numOrKeep('ro-fee-kid',     clubSettings.fee_kid),
    visitor_max:  numOrKeep('ro-visitor-max',  clubSettings.visitor_max),
    crew_max_yrs: numOrKeep('ro-crew-max-yrs', clubSettings.crew_max_yrs),
    start_lat: numOrKeep('ro-start-lat', clubSettings.start_lat),
    start_lng: numOrKeep('ro-start-lng', clubSettings.start_lng),
    wind_lat:  numOrKeep('ro-wind-lat',  clubSettings.wind_lat),
    wind_lng:  numOrKeep('ro-wind-lng',  clubSettings.wind_lng),
    tide_station: tideStationVal!==''?tideStationVal:clubSettings.tide_station||'',
    tide_odm_offset: numOrKeep('ro-tide-offset', clubSettings.tide_odm_offset),
    noticeboard_url: noticeboardVal!==''?noticeboardVal:clubSettings.noticeboard_url||'',
    vapid_public_key: vapidKeyVal!==''?vapidKeyVal:clubSettings.vapid_public_key||'',
  });
  clubSettings.pre_race_window_hours=windowHours;
  clubSettings.estella_url=estellaVal;
  clubSettings.results_url=resultsUrlVal;
  clubSettings.worldtides_key=tidesKeyVal;
  _C.resultsUrl=resultsUrlVal;
  _applyDbClubConfig(clubSettings); // syncs HAL_CLUB, FEES, VISITOR_MAX, CREW_MAX_YRS, tide/wind/start into live runtime state
  updateEstellaLink();
  refreshRoNotifRow(); // VAPID key may have just been set/changed
  closeSheet('roClubSettingsSheet');
  toast('Club settings saved ✓');
  renderCourseDiagram();
}

// ── Race Schedule Management (RO) ────────────────────────────────────────
async function openRaceSchedulePanel(){
  openPanel('roRacePanel');
  hideRaceForm();
  await renderRaceScheduleList();
  // Update subtile count
  const sub=document.getElementById('roRaceScheduleSub');
  if(sub) sub.textContent=allRaces.length+' races loaded';
}

async function renderRaceScheduleList(){
  const list=document.getElementById('roRaceList');
  list.innerHTML='<div style="text-align:center;color:var(--muted);padding:20px">Loading…</div>';
  // Fetch ALL races (including cancelled) for management view
  const rows=await sbFetch('/rest/v1/races?order=race_date.asc,sort_order.asc&select=*');
  if(!rows||rows._err){
    list.innerHTML='<div class="empty-state"><div class="icon">⚠️</div><div>Could not load races</div></div>';
    return;
  }
  if(!rows.length){
    list.innerHTML='<div class="empty-state"><div class="icon">📅</div><div>No races scheduled yet</div></div>';
    return;
  }
  // Populate series datalist for the form
  const seriesSet=new Set(rows.map(r=>r.series).filter(Boolean));
  const dl=document.getElementById('rf-series-list');
  if(dl) dl.innerHTML=[...seriesSet].map(s=>`<option value="${s}">`).join('');
  // Group by series
  const groups={};
  rows.forEach(r=>{
    const s=r.series||'Other';
    if(!groups[s]) groups[s]=[];
    groups[s].push(r);
  });
  let html='';
  Object.entries(groups).forEach(([series,races])=>{
    html+=`<div class="race-mgmt-series">${series}</div>`;
    races.forEach(r=>{
      const d=new Date(r.race_date+'T00:00:00');
      const dateStr=d.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'});
      const hh=String(r.start_hour||19).padStart(2,'0');
      const mm=String(r.start_min||0).padStart(2,'0');
      const cancelled=!r.active;
      const fleetName=r.fleet_id&&fleets.find(f=>f.id===r.fleet_id)?.name;
      const areaName=r.race_area_id&&raceAreas.find(a=>a.id===r.race_area_id)?.name;
      html+=`<div class="race-mgmt-row${cancelled?' cancelled':''}" data-id="${r.id}">
        <div class="race-mgmt-info">
          <div class="race-mgmt-label">${r.automated?'🤖 ':''}${fleetName?'🚩 '+escHtml(fleetName)+' — ':''}${areaName?'📍 '+escHtml(areaName)+' — ':''}${r.label}</div>
          <div class="race-mgmt-date">${dateStr} · ${hh}:${mm}${r.ss_race_id?' · <span style="color:var(--teal)" title="Date, start time and series follow Sail Scoring — change or cancel it there, or from the RO Results tile">⛵ Sail Scoring</span>':''}</div>
        </div>
        <div class="race-mgmt-actions">
          <button class="race-mgmt-btn edit" onclick="openEditRaceForm(${r.id})" title="Edit">✏️</button>
          ${r.ss_race_id?'':`<button class="race-mgmt-btn ${cancelled?'uncancel':'cancel'}"
            onclick="toggleRaceCancelled(${r.id},${r.active})"
            title="${cancelled?'Restore':'Cancel'}">${cancelled?'↩':'✕'}</button>`}
        </div>
      </div>`;
    });
  });
  list.innerHTML=html;
}

async function toggleRaceCancelled(id,currentlyActive){
  await sbFetch('/rest/v1/races?id=eq.'+id,{
    method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({active:!currentlyActive})
  });
  await renderRaceScheduleList();
  await loadRaceSchedule(); // keep in-memory schedule in sync
}

// Populates the Fleet select from activeFleets() and shows/hides its whole
// wrapper — hidden entirely for clubs with no fleets, same gating pattern
// as the fleet selector on the Start Sequence panel.
function renderRfFleetOptions(selectedId){
  const group=document.getElementById('rf-fleet-group');
  const sel=document.getElementById('rf-fleet');
  const active=activeFleets();
  if(!active.length){ group.style.display='none'; return; }
  group.style.display='block';
  sel.innerHTML='<option value="">— None / all fleets —</option>'+
    active.map(f=>`<option value="${f.id}"${f.id===selectedId?' selected':''}>${escHtml(f.name)}</option>`).join('');
}
// Same pattern as renderRfFleetOptions() — a different axis (WHERE, not
// WHO), same whole-wrapper-hidden-when-empty gating.
function renderRfAreaOptions(selectedId){
  const group=document.getElementById('rf-area-group');
  const sel=document.getElementById('rf-area');
  const active=activeRaceAreas();
  if(!active.length){ group.style.display='none'; return; }
  group.style.display='block';
  sel.innerHTML='<option value="">— None / all areas —</option>'+
    active.map(a=>`<option value="${a.id}"${a.id===selectedId?' selected':''}>${escHtml(a.name)}</option>`).join('');
}

function openAddRaceForm(){
  const form=document.getElementById('roRaceForm');
  document.getElementById('roRaceFormTitle').textContent='Add Race';
  document.getElementById('rf-id').value='';
  document.getElementById('rf-label').value='';
  document.getElementById('rf-date').value='';
  document.getElementById('rf-time').value='19:00';
  renderRfFleetOptions(null);
  renderRfAreaOptions(null);
  document.getElementById('rf-series').value='';
  document.getElementById('rf-sort').value='99';
  document.getElementById('rf-protest-deadline').value='';
  const automatedEl=document.getElementById('rf-automated'); if(automatedEl) automatedEl.checked=false;
  form.style.display='block';
  form.scrollIntoView({behavior:'smooth'});
}

async function openEditRaceForm(id){
  const rows=await sbFetch('/rest/v1/races?id=eq.'+id+'&select=*');
  if(!rows||!rows.length) return;
  const r=rows[0];
  const form=document.getElementById('roRaceForm');
  document.getElementById('roRaceFormTitle').textContent='Edit Race';
  document.getElementById('rf-id').value=r.id;
  document.getElementById('rf-label').value=r.label;
  document.getElementById('rf-date').value=r.race_date;
  const hh=String(r.start_hour||19).padStart(2,'0');
  const mm=String(r.start_min||0).padStart(2,'0');
  document.getElementById('rf-time').value=hh+':'+mm;
  renderRfFleetOptions(r.fleet_id||null);
  renderRfAreaOptions(r.race_area_id||null);
  document.getElementById('rf-series').value=r.series||'';
  document.getElementById('rf-sort').value=r.sort_order||0;
  document.getElementById('rf-protest-deadline').value=r.protest_deadline
    ?new Date(r.protest_deadline).toTimeString().slice(0,5):'';
  const automatedEditEl=document.getElementById('rf-automated'); if(automatedEditEl) automatedEditEl.checked=!!r.automated;
  form.style.display='block';
  form.scrollIntoView({behavior:'smooth'});
}

function hideRaceForm(){
  const f=document.getElementById('roRaceForm');
  if(f) f.style.display='none';
}

async function saveRace(){
  const id=document.getElementById('rf-id').value;
  const label=document.getElementById('rf-label').value.trim();
  const date=document.getElementById('rf-date').value;
  const time=document.getElementById('rf-time').value||'19:00';
  const [hourStr,minStr]=time.split(':');
  const series=document.getElementById('rf-series').value.trim();
  const sort=parseInt(document.getElementById('rf-sort').value,10)||0;
  const deadlineTime=document.getElementById('rf-protest-deadline').value;
  const automated=!!document.getElementById('rf-automated')?.checked;
  if(!label||!date){alert('Race name and date are required');return;}
  const payload={label,race_date:date,start_hour:parseInt(hourStr,10),
    start_min:parseInt(minStr,10),series,sort_order:sort,automated,
    // Combined with race_date since the input is just a clock time — RO
    // leaves this blank to fall back to RRS 60.3's default (2h after the
    // last boat finishes), which the app can't compute locally (finishes
    // are typically recorded downstream in HalSail, not stored here).
    protest_deadline: deadlineTime?new Date(date+'T'+deadlineTime).toISOString():null};
  // Only send fleet_id once this club's DB actually has the column
  // (migration 053) — sending it regardless breaks Add/Edit Race outright
  // (PGRST204 "column not found") on any club that hasn't applied it yet.
  if(SCHEMA_HAS_RACE_FLEET){
    const fleetEl=document.getElementById('rf-fleet');
    payload.fleet_id=(fleetEl&&fleetEl.value)||null;
  }
  if(SCHEMA_HAS_RACE_AREAS){
    const areaEl=document.getElementById('rf-area');
    payload.race_area_id=(areaEl&&areaEl.value)||null;
  }
  if(SCHEMA_HAS_RACE_DAYS){
    // Auto-upsert the day this race belongs to, so an RO never has to
    // manage "race days" as a separate manual step. Non-fatal on failure —
    // the race itself must always still save.
    const dayRes=await sbFetch('/rest/v1/race_days?on_conflict=id',{
      method:'POST',headers:{...SBH,'Prefer':'resolution=merge-duplicates,return=minimal'},
      body:JSON.stringify({id:date})});
    if(!(dayRes&&dayRes._err)) payload.race_day_id=date;
  }
  const r=id
    ? await sbFetch('/rest/v1/races?id=eq.'+id,{
        method:'PATCH',headers:{...SBH,'Prefer':'return=minimal'},body:JSON.stringify(payload)})
    : await sbFetch('/rest/v1/races',{
        method:'POST',headers:{...SBH,'Prefer':'return=minimal'},body:JSON.stringify(payload)});
  if(r&&r._err){ toast('⚠ Could not save race — '+r._err.slice(0,80)); return; }
  hideRaceForm();
  await renderRaceScheduleList();
  await loadRaceSchedule();
}

// ═══════════════════════════════════════════════════════════════
// CREW SELF-PAY — public flow: pick boat → pick yourself → pay
// ═══════════════════════════════════════════════════════════════
let _cpStep=1;

function openCrewPaySheet(){
  _cpStep=1;
  document.getElementById('crewPayBack').style.display='none';
  document.getElementById('crewPayTitle').textContent='💳 Pay Race Fees';
  _crewPayRenderBoats();
  document.getElementById('crewPaySheet').classList.add('open');
}

function crewPayBack(){
  if(_cpStep===3){
    // Go back to crew list for the same boat
    _cpStep=2;
    crewPaySelectBoat(crewPaySelectBoat._lastBoatId);
  } else if(_cpStep===2){
    _cpStep=1;
    document.getElementById('crewPayBack').style.display='none';
    document.getElementById('crewPayTitle').textContent='💳 Pay Race Fees';
    _crewPayRenderBoats();
  }
}

function _crewPayRenderBoats(){
  const content=document.getElementById('crewPayContent');
  if(!boats.length){
    content.innerHTML='<div class="empty-state"><div class="icon">⏳</div><div>Loading boats…</div></div>';
    return;
  }
  const raceName=nextRace?nextRace.label:'';
  content.innerHTML=
    (raceName
      ?`<div style="font-size:.85rem;color:var(--muted);margin-bottom:12px;text-align:center">Select the boat you sailed on for<br><strong style="color:var(--white)">${raceName}</strong></div>`
      :`<div style="font-size:.85rem;color:var(--muted);margin-bottom:12px;text-align:center">Select the boat you sailed on</div>`)+
    boats.map(b=>
      `<div onclick="crewPaySelectBoat('${b.id}')"
        style="display:flex;align-items:center;gap:12px;padding:12px 14px;
          background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:10px;
          margin-bottom:8px;cursor:pointer;">
        <span style="font-size:1.4rem">${b.icon}</span>
        <span style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800;
          color:var(--white);flex:1">${b.name}</span>
        <span style="font-size:.85rem;color:var(--teal);font-weight:700">Select →</span>
      </div>`
    ).join('');
}

async function crewPaySelectBoat(boatId){
  crewPaySelectBoat._lastBoatId=boatId;
  _cpStep=2;
  document.getElementById('crewPayBack').style.display='';
  const boat=boats.find(b=>b.id===boatId)||{name:boatId,icon:'⛵'};
  document.getElementById('crewPayTitle').textContent=boat.icon+' '+boat.name;
  const content=document.getElementById('crewPayContent');
  content.innerHTML='<div class="empty-state"><div class="icon">⏳</div><div>Loading crew…</div></div>';

  const crewRows=await sbFetch('/rest/v1/crew?boat_id=eq.'+boatId+'&selected=eq.true&order=first.asc');

  // Fall back to full roster if skipper hasn't marked anyone as selected
  let crew=crewRows&&crewRows.length?crewRows:[];
  if(!crew.length){
    const all=await sbFetch('/rest/v1/crew?boat_id=eq.'+boatId+'&order=first.asc');
    crew=all||[];
  }

  if(!crew.length){
    content.innerHTML=
      '<div class="empty-state"><div class="icon">⛵</div>'+
      '<div>No crew found for this boat.<br>'+
      '<span style="font-size:.85rem;color:var(--muted)">Ask your skipper to set up the crew roster.</span></div></div>';
    return;
  }

  // Store crew on the function for use by back button
  crewPaySelectBoat._crew=crew;

  content.innerHTML=
    `<div style="font-size:.85rem;color:var(--muted);margin-bottom:12px;text-align:center">Select your name</div>`+
    crew.map((c,i)=>{
      const amt=FEES[c.type]||0;
      const typeLabel=c.type==='visitor'?'Visitor':c.type==='student'?'Student':'Member';
      const initials=(c.first[0]+(c.last?c.last[0]:'')).toUpperCase();
      return `<div onclick="crewPaySelectSelf(${i})"
        style="display:flex;align-items:center;gap:12px;padding:12px 14px;
          background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:10px;
          margin-bottom:8px;cursor:pointer;">
        <div style="width:36px;height:36px;border-radius:50%;background:rgba(0,174,239,.15);
          border:1px solid rgba(0,174,239,.3);display:flex;align-items:center;justify-content:center;
          font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:800;color:var(--teal);flex-shrink:0;">
          ${initials}
        </div>
        <div style="flex:1;min-width:0;">
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800;color:var(--white)">${c.first} ${c.last||''}</div>
          <div style="font-size:.85rem;color:var(--muted)">${typeLabel}</div>
        </div>
        ${amt
          ?`<span style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:800;color:var(--danger)">€${amt}</span>`
          :`<span style="font-size:.85rem;color:var(--success);font-weight:700">No fee</span>`}
      </div>`;
    }).join('');
}
crewPaySelectBoat._lastBoatId=null;
crewPaySelectBoat._crew=[];

function crewPaySelectSelf(idx){
  const c=crewPaySelectBoat._crew[idx];
  if(!c) return;
  const amt=FEES[c.type]||0;
  _cpStep=3;
  document.getElementById('crewPayTitle').textContent='Hi, '+c.first+' 👋';

  const stripeUrl=stripeLinkWithRef((
    c.type==='student'?clubSettings.stripe_link_student:
    c.type==='visitor'?clubSettings.stripe_link_visitor:
    clubSettings.stripe_link_member)||'',
    crewPaySelectBoat._lastBoatId,c.id,nextRace?raceKey(nextRace):'',nextRace?nextRace.label:'');

  const feeNote=amt
    ?`<div style="text-align:center;font-size:.85rem;color:var(--muted);margin-bottom:8px">Your fee for ${nextRace?nextRace.label:'this race'}</div>
       <div style="text-align:center;font-family:'Barlow Condensed',sans-serif;font-size:2.4rem;font-weight:800;color:var(--danger);margin-bottom:18px">€${amt}</div>`
    :`<div style="text-align:center;font-size:.9rem;color:var(--success);font-weight:700;margin-bottom:18px">No fee due ✓</div>`;

  const stripeBtn=stripeUrl&&amt
    ?`<a href="${stripeUrl}" target="_blank" rel="noopener"
        style="display:flex;align-items:center;justify-content:center;gap:10px;
        background:linear-gradient(135deg,#0d6efd,#0dcaf0);color:white;border-radius:14px;
        padding:18px;text-decoration:none;font-family:'Barlow Condensed',sans-serif;
        font-size:1.2rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;
        margin-bottom:12px;box-shadow:0 4px 24px rgba(13,110,253,.3);">
        💳 Pay €${amt} by Card / Apple Pay / Revolut
      </a>`
    :'';

  const noOpts=!stripeUrl&&amt
    ?`<div style="background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);
        border-radius:12px;padding:16px;text-align:center;font-size:.85rem;color:var(--muted)">
        Online payment hasn't been set up yet.<br>
        <span style="font-size:.85rem">Pay your skipper by cash for now.</span>
      </div>`
    :'';

  document.getElementById('crewPayContent').innerHTML=feeNote+stripeBtn+noOpts;
}

async function browseEstelaRaces(){
  const content=document.getElementById('estelaPickerContent');
  content.innerHTML='<div class="empty-state"><div class="icon">⏳</div><div>Loading your races from eStela…</div></div>';
  document.getElementById('estelaPickerSheet').classList.add('open');

  let data;
  try{ const r=await fetch('/.netlify/functions/estela-races'); data=await r.json(); }
  catch(e){ data={error:String(e)}; }

  if(data.error){
    const isNotConfigured=data.error.includes('not configured');
    content.innerHTML=
      '<div class="empty-state">'+
        '<div class="icon">⚠</div>'+
        '<div style="font-size:.9rem;color:var(--white);margin-bottom:6px">'+(isNotConfigured?'API key not yet set up':'Could not reach eStela')+'</div>'+
        '<div style="font-size:.85rem;color:var(--muted);line-height:1.5;max-width:280px;text-align:center">'+
          (isNotConfigured
            ? 'Add <strong style="color:var(--white)">ESTELA_API_KEY</strong> to your Netlify environment variables, then redeploy.'
            : data.error.slice(0,120))+
        '</div>'+
      '</div>';
    return;
  }

  if(!data.races||!data.races.length){
    content.innerHTML='<div class="empty-state"><div class="icon">📡</div><div>No races found on your eStela account</div></div>';
    return;
  }

  window._estelaRaces=data.races;
  content.innerHTML=data.races.map((race,i)=>{
    const d=race.start_at?new Date(race.start_at).toLocaleDateString('en-IE',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Dublin'}):'';
    return `<div onclick="pickEstelaRace(${i})"
      style="display:flex;align-items:center;gap:12px;padding:12px 14px;
        background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:10px;
        margin-bottom:8px;cursor:pointer;">
      <span style="font-size:1.2rem;flex-shrink:0">📡</span>
      <div style="flex:1;min-width:0;">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;color:var(--white);
          white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${race.name}</div>
        ${d?`<div style="font-size:.8rem;color:var(--muted);margin-top:2px">${d}</div>`:''}
      </div>
      <span style="font-size:.85rem;color:var(--teal);font-weight:700;flex-shrink:0">Select →</span>
    </div>`;
  }).join('');
}

async function pickEstelaRace(idx){
  const race=(window._estelaRaces||[])[idx];
  if(!race) return;
  // Reflect the choice in the settings input immediately
  document.getElementById('ro-estella-url').value=race.link;
  closeSheet('estelaPickerSheet');
  // Auto-save — no separate Save tap required.
  // saveClubSettingsFields updates clubSettings + localStorage immediately and
  // toasts on DB failure, so the public link refreshes whether online or not.
  await saveClubSettingsFields({estella_url: race.link});
  updateEstellaLink();
  toast('eStela link saved: '+race.name);
}

async function downloadDatabaseBackup(){
  toast('⏳ Preparing backup…');
  try{
    // Fetch all tables in parallel
    const [boats,settings,crew,registrations,courses,marks,records,protests]=await Promise.all([
      // Backup intentionally uses the same anon-readable allowlist as the
      // rest of the app, not a raw dump — pin/pin_hash/ro_pin/admin_pin_hash
      // were never meant to be in a downloadable file anyway.
      sbFetch('/rest/v1/boats?order=name.asc&select='+boatsSelect()),
      sbFetch('/rest/v1/settings?select='+SETTINGS_SELECT),
      sbFetch('/rest/v1/crew?order=boat_id.asc,last.asc'),
      sbFetch('/rest/v1/registrations?order=race_date.desc'),
      sbFetch('/rest/v1/published_courses'),
      sbFetch('/rest/v1/marks?order=sort_order.asc'),
      sbFetch('/rest/v1/race_records?order=submitted_at.desc'),
      sbFetch('/rest/v1/protests?order=filed_at.desc'),
    ]);

    const backup={
      _meta:{
        generated_at: new Date().toISOString(),
        app: 'RaceOps Crest',
        tables: ['boats','settings','crew','registrations','published_courses','marks','race_records','protests'],
      },
      boats:            boats||[],
      settings:         settings||[],
      crew:             crew||[],
      registrations:    registrations||[],
      published_courses:courses||[],
      marks:            marks||[],
      race_records:     records||[],
      protests:         protests||[],
    };

    const json=JSON.stringify(backup,null,2);
    const blob=new Blob([json],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    const date=new Date().toISOString().split('T')[0];
    a.href=url;
    a.download='gbsc-backup-'+date+'.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    const rowCount=Object.entries(backup)
      .filter(([k])=>k!=='_meta')
      .reduce((n,[,v])=>n+v.length,0);
    toast('✅ Backup downloaded — '+rowCount+' records');
  }catch(e){
    console.error('Backup failed',e);
    toast('⚠ Backup failed — check console');
  }
}

// Guests relevant to the race currently loaded into the Race Fees panel —
// separate from `roster` since guests are deliberately excluded from it.
let raceFeesGuests=[];

// Loads self-payments + skipper-marked payments from DB for a race and
// applies them to roster.paid. Calls renderCrew() so all summary elements
// (dashboard strip, crew panel totals, fees badge) reflect the fresh state.
// Also refreshes raceFeesGuests — guest crew who attended or paid for this race.
async function loadAndApplyPayments(race){
  if(!race||!currentBoat)return;
  const key=raceKey(race);
  const dayDate=dayDateStr(race.date);
  const [selfPays,racePayments,guestCrew,attendees]=await Promise.all([
    sbLoadSelfPayments(currentBoat.id,key,dayDate),
    sbLoadRacePayments(currentBoat.id,key,dayDate),
    sbFetch('/rest/v1/crew?boat_id=eq.'+currentBoat.id+'&is_guest=eq.true'),
    sbLoadRaceAttendees(currentBoat.id,key) // race_attendees stays race-scoped — unchanged
  ]);
  roster.forEach(p=>{p.paid=false;p.payMethod='';});
  if(Array.isArray(selfPays)){
    selfPays.forEach(sp=>{
      const p=roster.find(r=>r.id===sp.crew_id);
      if(p){p.paid=true;p.payMethod=(sp.method||'Paid')+' ✦ self-paid';}
    });
  }
  if(Array.isArray(racePayments)){
    racePayments.forEach(rp=>{
      const p=roster.find(r=>r.id===rp.crew_id);
      if(p){p.paid=true;p.payMethod=rp.method;}
    });
  }
  const relevantIds=new Set([
    ...(Array.isArray(attendees)?attendees.map(a=>a.crew_id):[]),
    ...(Array.isArray(selfPays)?selfPays.map(s=>s.crew_id):[]),
    ...(Array.isArray(racePayments)?racePayments.map(r=>r.crew_id):[])
  ]);
  raceFeesGuests=(Array.isArray(guestCrew)?guestCrew:[])
    .filter(g=>relevantIds.has(g.id))
    .map(g=>{
      const rp=Array.isArray(racePayments)?racePayments.find(r=>r.crew_id===g.id):null;
      const sp=Array.isArray(selfPays)?selfPays.find(s=>s.crew_id===g.id):null;
      return {id:g.id,first:g.first,last:g.last,type:g.type,paid:!!(rp||sp),payMethod:rp?rp.method:sp?(sp.method||'Paid')+' ✦ self-paid':''};
    });
  renderCrew();
}

// Reconciles a boat's live fee/payment state for one whole calendar day —
// unions the submitted race_records snapshot's own .paid flags with any
// self-pay/skipper-marked payment that's landed since (the same gap
// loadOutstandingReport()'s own comment documents), so a crew member who
// paid via the QR link after the skipper last submitted doesn't show as
// still owing. Only ever called once SCHEMA_HAS_DAY_SCOPED_PAYMENTS is on
// (the Fee Wizard is gated on the same flag) — at that point race_records/
// self_payments/race_payments are all keyed by race_date, so a plain
// boat_id+race_date filter covers the whole day in one shot regardless of
// how many races it has. Used by the Fee Wizard's Collect/Review steps.
async function computeDayPaymentStatus(boatId,day){
  const dayStr=dayDateStr(day);
  const [records,selfPays,racePays]=await Promise.all([
    sbFetch('/rest/v1/race_records?boat_id=eq.'+encodeURIComponent(boatId)+'&race_date=eq.'+dayStr),
    sbFetch('/rest/v1/self_payments?boat_id=eq.'+encodeURIComponent(boatId)+'&race_date=eq.'+dayStr),
    sbFetch('/rest/v1/race_payments?boat_id=eq.'+encodeURIComponent(boatId)+'&race_date=eq.'+dayStr)
  ]);
  const record=(Array.isArray(records)&&records[0])||null;
  const selfPaysArr=Array.isArray(selfPays)?selfPays:[];
  const racePaysArr=Array.isArray(racePays)?racePays:[];
  const livePaidIds=new Set([...selfPaysArr.map(p=>p.crew_id),...racePaysArr.map(p=>p.crew_id)]);
  const crew=(record?.crew_snapshot||[]).map(p=>({...p,livePaid:p.paid||livePaidIds.has(p.id)}));
  const totalDue=record?.total_due||0;
  const totalPaid=crew.reduce((sum,p)=>sum+(p.livePaid?fee(p):0),0);
  return {record,crew,totalDue,totalPaid,outstanding:totalDue-totalPaid,selfPays:selfPaysArr,racePays:racePaysArr};
}

// ═══════════════════════════════════════════════════════════════
// RACE FEES PANEL — unified collect / send / submit flow
// ═══════════════════════════════════════════════════════════════
async function openRaceFeesPanel(){
  // Always re-fetch crew from DB to catch additions from other devices / sessions
  if(currentBoat){
    const fresh=await sbLoadCrew(currentBoat.id);
    if(fresh!==null){
      // Preserve in-memory selected state where possible, then update roster
      const selSet=new Set(roster.filter(p=>p.selected).map(p=>p.id));
      roster=fresh.filter(p=>!p.isGuest).map(p=>({...p,selected:selSet.has(p.id),paid:false}));
      cacheRosterLocally(currentBoat.id,roster);
      renderCrew(); // keep crew tab in sync
    }
  }
  const sel=roster.filter(p=>p.selected);
  // Restore payment state from DB — self-payments (crew-initiated) + race_payments (skipper-marked)
  // Also refreshes raceFeesGuests, so check for guests before bailing out below
  await loadAndApplyPayments(selectedRace||nextRace);
  if(!sel.length&&!raceFeesGuests.length){toast('Select crew in the Crew Roster first');return;}
  renderRaceFeesPanel();
  openPanel('raceFeesPanel');
}

function renderRaceFeesPanel(){
  const body=document.getElementById('raceFeesBody'); if(!body)return;
  const sel=roster.filter(p=>p.selected);
  const guests=raceFeesGuests;
  const unpaid=sel.filter(p=>!p.paid);
  const unpaidGuests=guests.filter(p=>!p.paid);
  const outstanding=unpaid.reduce((a,p)=>a+fee(p),0)+unpaidGuests.reduce((a,p)=>a+fee(p),0);
  const race=(selectedRace||nextRace)?.label||'Race';

  // ── Summary ─────────────────────────────────────────────────
  let summary;
  if(outstanding>0){
    summary=`<div style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--danger)">€${outstanding} outstanding</div>
      <div style="font-size:.85rem;color:var(--muted);margin-top:2px">${unpaid.length+unpaidGuests.length} of ${sel.length+guests.length} unpaid · ${race}</div>`;
  } else {
    const paid=[...sel,...guests].filter(p=>p.paid);
    const cashAmt=paid.filter(p=>p.payMethod&&p.payMethod.startsWith('Cash')).reduce((a,p)=>a+fee(p),0);
    const toSubmit=cashAmt;
    let submitLines='';
    if(cashAmt) submitLines+=`<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0">
      <span>💵 Cash — hand envelope to RO</span><span style="font-weight:800">€${cashAmt}</span></div>`;
    const submitCard=toSubmit>0
      ?`<div style="margin-top:12px;padding:12px 14px;background:rgba(232,160,32,.08);border:1px solid rgba(232,160,32,.3);border-radius:10px;font-size:.82rem;color:var(--white)">
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:.9rem;font-weight:800;color:var(--ro);letter-spacing:.04em;margin-bottom:6px">SUBMIT TO RACE OFFICER · €${toSubmit}</div>
          ${submitLines}
        </div>`
      :`<div style="margin-top:10px;font-size:.85rem;color:var(--muted)">Card payments went directly to the club — nothing to submit.</div>`;
    summary=`<div style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--success)">All fees collected ✓</div>
      <div style="font-size:.85rem;color:var(--muted);margin-top:2px">${sel.length+guests.length} crew · ${race}</div>
      ${submitCard}`;
  }

  // ── Send link button ─────────────────────────────────────────
  const sendBtn=unpaid.length
    ?`<button onclick="openSharePayLink()"
        style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;
        background:rgba(0,174,239,.1);border:1px solid rgba(0,174,239,.3);border-radius:12px;
        padding:13px;cursor:pointer;font-family:'Barlow Condensed',sans-serif;font-size:1rem;
        font-weight:800;color:var(--teal);letter-spacing:.04em;margin-bottom:16px">
        📲 Send payment link to crew
      </button>`:'';

  // ── Crew rows ────────────────────────────────────────────────
  const rfBtn=(label,onclick,style)=>
    `<button onclick="${onclick}"
      style="display:flex;align-items:center;justify-content:center;gap:5px;
      font-family:'Barlow Condensed',sans-serif;font-size:.92rem;font-weight:800;
      letter-spacing:.03em;padding:11px 6px;border-radius:10px;cursor:pointer;width:100%;${style}">
      ${label}</button>`;

  const cashStyle='background:rgba(45,198,83,.12);border:1px solid rgba(45,198,83,.4);color:var(--success)';
  const cardStyle='background:rgba(0,174,239,.1);border:1px solid rgba(0,174,239,.35);color:var(--teal)';
  const offStyle='background:transparent;border:1px dashed rgba(255,255,255,.12);color:var(--muted);opacity:.4;cursor:default';

  let crewRows='';
  sel.forEach(p=>{
    const amt=fee(p);
    const typeLabel=p.type==='full'?'Member':p.type==='crew'?'Crew Member':p.type==='student'?'Student':p.type==='visitor'?'Visitor':'Junior';
    if(p.paid){
      crewRows+=`<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)">
        <div class="cc-avatar" style="width:36px;height:36px;font-size:.8rem;flex-shrink:0">${ini(p)}</div>
        <div style="flex:1;min-width:0">
          <div style="font-size:.92rem;font-weight:700">${p.first} ${p.last}</div>
          <div style="font-size:.85rem;color:var(--success);font-weight:600">✓ ${p.payMethod||'Paid'}</div>
        </div>
        <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.2rem;font-weight:800;color:var(--success)">€${amt}</span>
        <button onclick="rfUnpay('${p.id}')"
          style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;
          padding:4px 10px;border-radius:6px;border:1px solid var(--border);
          background:transparent;color:var(--muted);cursor:pointer">Undo</button>
      </div>`;
    } else {
      const cashBtn=rfBtn('💵 Cash',`rfMarkPaid('${p.id}','Cash')`,cashStyle);
      const stripeLink=getStripeLink(p.type);
      const cardBtn=stripeLink
        ?rfBtn('💳 Card',`rfPayCard('${p.id}')`,cardStyle)
        :rfBtn('💳 Card',`toast('Card links not configured — see RO Club Settings')`,offStyle);
      crewRows+=`<div style="padding:12px 0;border-bottom:1px solid var(--border)">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
          <div class="cc-avatar" style="width:36px;height:36px;font-size:.8rem;flex-shrink:0">${ini(p)}</div>
          <div style="flex:1">
            <div style="font-size:.95rem;font-weight:700">${p.first} ${p.last}</div>
            <div style="font-size:.85rem;color:var(--muted)">${typeLabel}</div>
          </div>
          <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--danger)">€${amt}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          ${cashBtn}${cardBtn}
        </div>
      </div>`;
    }
  });

  // ── Guest rows — one-off crew not on the regular roster ───────
  let guestRows='';
  guests.forEach(p=>{
    const amt=fee(p);
    const typeLabel=(p.type==='full'?'Member':p.type==='crew'?'Crew Member':p.type==='student'?'Student':p.type==='visitor'?'Visitor':'Junior')+' · Guest';
    if(p.paid){
      guestRows+=`<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)">
        <div class="cc-avatar" style="width:36px;height:36px;font-size:.8rem;flex-shrink:0">${ini(p)}</div>
        <div style="flex:1;min-width:0">
          <div style="font-size:.92rem;font-weight:700">${p.first} ${p.last}</div>
          <div style="font-size:.85rem;color:var(--success);font-weight:600">✓ ${p.payMethod||'Paid'}</div>
        </div>
        <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.2rem;font-weight:800;color:var(--success)">€${amt}</span>
        <button onclick="rfGuestUnpay('${p.id}')"
          style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;
          padding:4px 10px;border-radius:6px;border:1px solid var(--border);
          background:transparent;color:var(--muted);cursor:pointer">Undo</button>
      </div>`;
    } else {
      const cashBtn=rfBtn('💵 Cash',`rfGuestMarkPaid('${p.id}','Cash')`,cashStyle);
      const stripeLink=getStripeLink(p.type);
      const cardBtn=stripeLink
        ?rfBtn('💳 Card',`rfGuestPayCard('${p.id}')`,cardStyle)
        :rfBtn('💳 Card',`toast('Card links not configured — see RO Club Settings')`,offStyle);
      guestRows+=`<div style="padding:12px 0;border-bottom:1px solid var(--border)">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
          <div class="cc-avatar" style="width:36px;height:36px;font-size:.8rem;flex-shrink:0">${ini(p)}</div>
          <div style="flex:1">
            <div style="font-size:.95rem;font-weight:700">${p.first} ${p.last}</div>
            <div style="font-size:.85rem;color:var(--muted)">${typeLabel}</div>
          </div>
          <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--danger)">€${amt}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          ${cashBtn}${cardBtn}
        </div>
      </div>`;
    }
  });
  const guestSection=guests.length
    ?`<div style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:800;
        letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:18px 0 4px">🙋 Guests</div>${guestRows}`
    :'';

  // ── Footer ───────────────────────────────────────────────────
  const allPaid=unpaid.length===0&&unpaidGuests.length===0;
  const footer=allPaid
    ?`<div style="padding:14px 0 4px;border-top:1px solid var(--border);margin-top:4px;
        text-align:center;color:var(--success);font-family:'Barlow Condensed',sans-serif;
        font-size:1rem;font-weight:700;letter-spacing:.04em">✅ All paid — record auto-saved</div>`
    :`<div style="display:flex;gap:8px;padding:16px 0 4px;border-top:1px solid var(--border);
        margin-top:4px;position:sticky;bottom:0;background:var(--navy)">
        ${unpaid.length>1?`<button onclick="rfMarkAllCash()"
          style="flex:1;padding:12px;font-family:'Barlow Condensed',sans-serif;font-size:.92rem;
          font-weight:800;letter-spacing:.04em;border-radius:10px;cursor:pointer;
          background:rgba(45,198,83,.12);border:1px solid rgba(45,198,83,.4);color:var(--success)">
          ✓ All Cash</button>
        <button onclick="rfBulkPay()"
          style="flex:1;padding:12px;font-family:'Barlow Condensed',sans-serif;font-size:.92rem;
          font-weight:800;letter-spacing:.04em;border-radius:10px;cursor:pointer;
          background:rgba(0,174,239,.1);border:1px solid rgba(0,174,239,.4);color:var(--teal)">
          💳 Pay Together</button>`:''}
      </div>`;

  body.innerHTML=
    `<div style="padding:4px 0 16px;border-bottom:1px solid var(--border);margin-bottom:16px">${summary}</div>`+
    sendBtn+
    `<div>${crewRows}</div>`+
    guestSection+
    footer;
}

// ── Race Fees panel actions ───────────────────────────────────
function rfMarkPaid(id,method){
  const p=roster.find(r=>r.id===id); if(!p)return;
  const sel=roster.filter(q=>q.selected);
  const wasAllPaid=sel.every(q=>q.paid);
  p.paid=true; p.payMethod=method;
  renderCrew(); renderRaceFeesPanel();
  toast(p.first+' — '+method+' ✓');
  const race=selectedRace||nextRace;
  if(race&&currentBoat){
    sbUpsertRacePayment({
      boat_id:currentBoat.id, crew_id:id,
      race_key:raceKey(race), race_name:race.label,
      race_date:race.date.toISOString().split('T')[0],
      method, amount:fee(p)
    });
    autoSaveRaceRecord();
    if(!wasAllPaid&&sel.every(q=>q.paid)) incrementVisitorOutings();
  }
}
function rfUnpay(id){
  const p=roster.find(r=>r.id===id); if(!p)return;
  p.paid=false; p.payMethod='';
  renderCrew(); renderRaceFeesPanel();
  const race=selectedRace||nextRace;
  if(race){ sbDeleteRacePayment(id,raceKey(race),dayDateStr(race.date)); autoSaveRaceRecord(); }
}
// ── Guest equivalents — operate on raceFeesGuests, not roster ─
function rfGuestMarkPaid(id,method){
  const p=raceFeesGuests.find(r=>r.id===id); if(!p)return;
  p.paid=true; p.payMethod=method;
  renderCrew(); renderRaceFeesPanel(); // renderCrew() refreshes the dashboard total/owed strip + fees badge, which fold in guest amounts too
  toast(p.first+' — '+method+' ✓');
  const race=selectedRace||nextRace;
  if(race&&currentBoat){
    sbUpsertRacePayment({
      boat_id:currentBoat.id, crew_id:id,
      race_key:raceKey(race), race_name:race.label,
      race_date:race.date.toISOString().split('T')[0],
      method, amount:fee(p)
    });
  }
}
function rfGuestUnpay(id){
  const p=raceFeesGuests.find(r=>r.id===id); if(!p)return;
  p.paid=false; p.payMethod='';
  renderCrew(); renderRaceFeesPanel();
  const race=selectedRace||nextRace;
  if(race){ sbDeleteRacePayment(id,raceKey(race),dayDateStr(race.date)); }
}
function rfGuestPayCard(id){ rfGuestMarkPaid(id,'Card'); }
function rfMarkAllCash(){
  const unpaid=roster.filter(p=>p.selected&&!p.paid);
  if(!unpaid.length){toast('All already paid ✓');return;}
  const wasAllPaid=false; // there are unpaid crew, so definitely not all paid
  unpaid.forEach(p=>{p.paid=true;p.payMethod='Cash';});
  renderCrew(); renderRaceFeesPanel();
  toast('All '+unpaid.length+' marked Cash ✓');
  const race=selectedRace||nextRace;
  if(race&&currentBoat){
    const key=raceKey(race);
    unpaid.forEach(p=>{
      sbUpsertRacePayment({
        boat_id:currentBoat.id, crew_id:p.id,
        race_key:key, race_name:race.label,
        race_date:race.date.toISOString().split('T')[0],
        method:'Cash', amount:fee(p)
      });
    });
    autoSaveRaceRecord();
    if(roster.filter(q=>q.selected).every(q=>q.paid)) incrementVisitorOutings();
  }
}
function rfPayCard(id){
  // Skipper confirms card payment received — just mark paid
  rfMarkPaid(id,'Card');
}

// ═══════════════════════════════════════════════════════════════
// BULK PAY — one transaction for multiple crew
// ═══════════════════════════════════════════════════════════════
// Used when (eg) a parent pays by card for their whole boat in one go.
// We write N race_payments rows sharing the same payment_ref so the
// transaction can be reconciled later, but each crew member still has
// their own row (same schema as individual payments).

let _bulkSel = new Set(); // crew IDs selected in the bulk-pay sheet

function rfBulkPay(){
  const unpaid=roster.filter(p=>p.selected&&!p.paid);
  if(unpaid.length<2){ toast('Need at least 2 unpaid crew for bulk pay'); return; }
  _bulkSel=new Set(unpaid.map(p=>p.id));
  renderBulkPaySheet();
  document.getElementById('bulkPaySheet').classList.add('open');
}

function rfBulkPayToggle(id){
  if(_bulkSel.has(id)) _bulkSel.delete(id);
  else _bulkSel.add(id);
  renderBulkPaySheet();
}

function renderBulkPaySheet(){
  const body=document.getElementById('bulkPaySheetBody'); if(!body)return;
  const unpaid=roster.filter(p=>p.selected&&!p.paid);
  const chosen=unpaid.filter(p=>_bulkSel.has(p.id));
  const total=chosen.reduce((a,p)=>a+fee(p),0);
  const hasStripe=hasAnyStripeLink(); // signal that Stripe is enabled at the club

  const typeLabel=p=>p.type==='full'?'Member':p.type==='crew'?'Crew Member':p.type==='student'?'Student':p.type==='visitor'?'Visitor':'Junior';

  const rows=unpaid.map(p=>{
    const checked=_bulkSel.has(p.id)?'checked':'';
    return `<label style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border);cursor:pointer">
      <input type="checkbox" ${checked} onchange="rfBulkPayToggle('${p.id}')"
        style="width:20px;height:20px;accent-color:var(--teal);flex-shrink:0">
      <div class="cc-avatar" style="width:32px;height:32px;font-size:.85rem;flex-shrink:0">${ini(p)}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:.92rem;font-weight:700">${p.first} ${p.last}</div>
        <div style="font-size:.85rem;color:var(--muted)">${typeLabel(p)}</div>
      </div>
      <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:800;color:var(--white)">€${fee(p)}</span>
    </label>`;
  }).join('');

  const totalLine=`<div style="display:flex;justify-content:space-between;align-items:baseline;padding:14px 0 12px;margin-top:6px;border-top:2px solid var(--border)">
    <span style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;color:var(--muted);letter-spacing:.08em;text-transform:uppercase">Total · ${chosen.length} crew</span>
    <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.8rem;font-weight:800;color:${total>0?'var(--teal)':'var(--muted)'}">€${total}</span>
  </div>`;

  // Buttons are always clickable — rfBulkPayConfirm() validates and toasts on bad state.
  // This is more forgiving than HTML `disabled` (which silently swallows clicks and
  // leaves the user guessing why nothing happens).
  const btnStyle=(bg,bd,col)=>`flex:1;padding:13px 8px;font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;letter-spacing:.04em;border-radius:10px;cursor:pointer;background:${bg};border:1px solid ${bd};color:${col};`;
  const offStyle=`flex:1;padding:13px 8px;font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;letter-spacing:.04em;border-radius:10px;cursor:pointer;background:transparent;border:1px dashed var(--border);color:var(--muted);opacity:.5;`;

  const cashBtn=`<button onclick="rfBulkPayConfirm('Cash')"
    style="${btnStyle('rgba(45,198,83,.12)','rgba(45,198,83,.4)','var(--success)')}">💵 Cash</button>`;
  const cardBtn=hasStripe
    ?`<button onclick="rfBulkPayConfirm('Card')"
        style="${btnStyle('rgba(0,174,239,.1)','rgba(0,174,239,.35)','var(--teal)')}">💳 Card</button>`
    :`<button onclick="toast('Card payments not configured — see RO Club Settings')"
        style="${offStyle}">💳 Card</button>`;

  body.innerHTML=
    `<div style="font-size:.85rem;color:var(--muted);margin-bottom:12px;line-height:1.5">Tick the crew this payment covers. Each will get their own payment record but share a transaction reference.</div>`+
    `<div style="max-height:40vh;overflow-y:auto">${rows||'<div class="empty-state">No unpaid crew</div>'}</div>`+
    totalLine+
    `<div style="display:flex;gap:8px;margin-bottom:10px">${cashBtn}${cardBtn}</div>`+
    `<button class="btn btn-ghost" style="width:100%;padding:11px" onclick="closeSheet('bulkPaySheet')">Cancel</button>`;
}

async function rfBulkPayConfirm(method){
  const race=selectedRace||nextRace;
  if(!race||!currentBoat){ toast('No race or boat selected'); return; }
  const chosen=roster.filter(p=>p.selected&&!p.paid&&_bulkSel.has(p.id));
  if(!chosen.length){ toast('Tick at least one crew member'); return; }
  const total=chosen.reduce((a,p)=>a+fee(p),0);
  if(total<=0){ toast('Total is €0 — nothing to charge'); return; }
  const paymentRef=newCrewId(); // reuse the existing UUID helper — generic v4 generator
  const key=raceKey(race);
  const raceDate=race.date.toISOString().split('T')[0];

  // Helper — write all rows + update local state
  const writeAllRows=(paidMethod)=>{
    chosen.forEach(p=>{ p.paid=true; p.payMethod=paidMethod; });
    renderCrew(); renderRaceFeesPanel();
    closeSheet('bulkPaySheet');
    chosen.forEach(p=>{
      sbUpsertRacePayment({
        boat_id:currentBoat.id, crew_id:p.id, race_key:key,
        race_name:race.label, race_date:raceDate,
        method:paidMethod, amount:fee(p), payment_ref:paymentRef
      });
    });
    toast(`✓ ${chosen.length} crew marked ${paidMethod} (€${total})`);
    autoSaveRaceRecord();
    if(roster.filter(q=>q.selected).every(q=>q.paid)) incrementVisitorOutings();
  };

  if(method==='Cash'){
    writeAllRows('Cash');
    return;
  }

  if(method==='Card'){
    // Group line items by fee amount so Stripe shows a clean receipt
    const typeName=p=>p.type==='full'?'Full Member':p.type==='crew'?'Crew Member':p.type==='student'?'Student':p.type==='visitor'?'Visitor':'Junior';
    const groups={};
    chosen.forEach(p=>{
      const name=`Race fee — ${typeName(p)}`;
      const amount_cents=fee(p)*100;
      const k=name+'|'+amount_cents;
      if(!groups[k]) groups[k]={name,amount_cents,quantity:0};
      groups[k].quantity++;
    });
    const items=Object.values(groups);

    // Stash context for the return handler (Stripe redirects back here)
    const pending={
      paymentRef, boatId:currentBoat.id, raceKey:key, raceName:race.label, raceDate,
      crew:chosen.map(p=>({id:p.id, amount:fee(p)})),
      total
    };
    try{ sessionStorage.setItem('bulk_pending',JSON.stringify(pending)); }catch(e){}

    toast('⏳ Opening Stripe Checkout…');
    try{
      const origin=window.location.origin;
      const r=await fetch(_clubFnUrl('create-bulk-checkout'),{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          items,
          returnUrl:`${origin}/?stripe_success=1&bulk_ref=${encodeURIComponent(paymentRef)}`,
          cancelUrl:origin+'/',
          paymentRef,
          boatId:currentBoat.id,
          raceKey:key,
          description:`${currentBoat.name} — ${race.label} (${chosen.length} crew)`,
          // For stripe-webhook.js — records the rows server-side too
          kind:'bulk', raceName:race.label, raceDate,
          crew:pending.crew
        })
      });
      const data=await r.json().catch(()=>({}));
      if(!r.ok||!data.url){
        sessionStorage.removeItem('bulk_pending');
        toast('⚠ Stripe error: '+(data.error||('HTTP '+r.status)));
        return;
      }
      window.location.href=data.url;
    }catch(e){
      sessionStorage.removeItem('bulk_pending');
      toast('⚠ Could not reach payment service');
      console.error('rfBulkPayConfirm card',e);
    }
    return;
  }
}

// ── Phone number normaliser (wa.me format) ────────────────────
function isMobile(){ return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent); }
function fmtWaPhone(ph){
  let d=ph.replace(/[^\d+]/g,'');
  if(d.startsWith('+')) d=d.slice(1);
  else if(d.startsWith('00')) d=d.slice(2);
  else if(d.startsWith('0')) d='353'+d.slice(1);
  return d;
}

// ── Stripe QR modal ───────────────────────────────────────────
function showStripeQR(firstName,stripeLink,amt){
  const existing=document.getElementById('_stripeQROverlay');
  if(existing) existing.remove();
  const qrUrl='https://api.qrserver.com/v1/create-qr-code/?size=220x220&data='+encodeURIComponent(stripeLink);
  const el=document.createElement('div');
  el.id='_stripeQROverlay';
  el.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:500;display:flex;align-items:center;justify-content:center;padding:24px;';
  el.innerHTML=`
    <div style="background:#112240;border:1px solid rgba(0,180,216,.3);border-radius:16px;padding:24px;max-width:300px;width:100%;text-align:center;">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:800;color:#f0f4f8;margin-bottom:4px">💳 Card Payment — ${firstName}</div>
      <div style="font-size:.8rem;color:#7a8fa6;margin-bottom:16px">Ask them to scan to pay €${amt}</div>
      <div style="background:white;border-radius:10px;padding:12px;display:inline-block;margin-bottom:16px">
        <img src="${qrUrl}" style="width:200px;height:200px;display:block">
      </div>
      <button onclick="document.getElementById('_stripeQROverlay').remove()"
        style="width:100%;padding:12px;background:transparent;border:1px solid rgba(255,255,255,.2);
        border-radius:10px;color:#7a8fa6;cursor:pointer;font-family:'Barlow Condensed',sans-serif;
        font-size:.95rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;">Close</button>
    </div>`;
  el.addEventListener('click',e=>{if(e.target===el)el.remove();});
  document.body.appendChild(el);
}

// ═══════════════════════════════════════════════════════════════
// FEE WIZARD — guided declare-crew/collect-funds/review/submit flow
// GBSC only (FEAT.feeWizard + SCHEMA_HAS_DAY_SCOPED_PAYMENTS). Reached
// from the normal Fees tile once the flag is on (openFeePanel()'s third
// branch) and — once Stage 5 wires it up — a login redirect for an
// outstanding day. State machine modeled on selfPayState/
// renderSelfPayPanel()/selfPayBack() (a real state object with a central
// dispatcher + back-handler), not the dead _cpStep/openCrewPaySheet()
// pattern. Declare-crew writes race_attendees across every race in the
// day (attendance stays race-scoped for outings tracking even though the
// fee doesn't); collect/review/submit are all day-scoped via
// computeDayPaymentStatus() and the migration-058 tables.
// ═══════════════════════════════════════════════════════════════
let feeWizardState={step:'crew',day:null,races:[],guests:[],selfPays:[],racePays:[],otherDays:null};

// "Current" outstanding day — reuses nextRace (the same resolver the
// dashboard already anchors to) rather than inventing new recency logic,
// per the plan's "focus on the current race" refinement. Only a
// candidate once its race(s) have actually started.
function getCurrentOutstandingDay(){
  if(!nextRace||nextRace.date>new Date()) return null;
  return nextRace.date;
}

// Login-hook check (wired into enterApp() in Stage 5) — returns true if
// it opened the wizard, so the caller can sequence around it correctly.
async function checkAndShowFeeWizard(){
  if(!currentBoat||!FEAT.feeWizard||!SCHEMA_HAS_DAY_SCOPED_PAYMENTS) return false;
  const day=getCurrentOutstandingDay();
  if(!day) return false;
  const existing=await sbFetch('/rest/v1/race_records?boat_id=eq.'+encodeURIComponent(currentBoat.id)+'&race_date=eq.'+dayDateStr(day)+'&select=id');
  if(Array.isArray(existing)&&existing.length) return false; // already declared
  openFeeWizard(day);
  return true;
}

// All of a boat's past outstanding days (registered, day passed, no
// race_records row yet) other than the one just resolved — shown as a
// plain list on the wizard's last step, never auto-opened (per the
// user's explicit "list, don't auto-chain" refinement).
async function getOutstandingFeeDays(boatId,excludeDay){
  const excludeDayStr=excludeDay?dayDateStr(excludeDay):null;
  const todayStr=dayDateStr(new Date());
  const [regs,records]=await Promise.all([
    sbFetch('/rest/v1/registrations?boat_id=eq.'+encodeURIComponent(boatId)+'&select=race_date'),
    sbFetch('/rest/v1/race_records?boat_id=eq.'+encodeURIComponent(boatId)+'&select=race_date')
  ]);
  if(!Array.isArray(regs)||!Array.isArray(records)) return [];
  const recorded=new Set(records.map(r=>r.race_date));
  return [...new Set(regs.map(r=>r.race_date))]
    .filter(d=>d<todayStr&&d!==excludeDayStr&&!recorded.has(d))
    .sort().reverse();
}

async function openFeeWizard(day){
  if(!currentBoat) return;
  const races=getRacesForDay(day);
  // A day with zero races (e.g. openFeePanel()'s fallback to new Date()
  // when nothing resolved a nextRace at all) has nothing to declare —
  // bail here rather than opening into a state that would throw the
  // moment fwMarkPaid()/fwSubmit() tried races[0].date on undefined.
  if(!races.length){ toast('No race scheduled that day'); return; }
  feeWizardState={step:'crew',day,races,guests:[],selfPays:[],racePays:[],otherDays:null};
  await fwSeedCrew();
  renderFeeWizardPanel();
  openPanel('feeWizardPanel');
}

function feeWizardBack(){
  const s=feeWizardState.step;
  if(s==='collect'){ feeWizardState.step='crew'; renderFeeWizardPanel(); }
  else if(s==='review'){ feeWizardState.step='collect'; renderFeeWizardPanel(); }
  else { closePanel('feeWizardPanel'); } // 'crew' (first step), 'done', 'other'
}

function renderFeeWizardPanel(){
  const titles={crew:'🧾 Who Sailed?',collect:'💳 Collect Funds',review:'📋 Review',done:'✅ Submitted',other:'📋 Other Outstanding'};
  const t=document.getElementById('feeWizardTitle'); if(t) t.textContent=titles[feeWizardState.step]||'🧾 Crew & Fees';
  // Day switcher only on the first step — once Collect/Review has started,
  // switching days would silently discard in-progress-but-unsubmitted
  // work. feeWizardBack() already returns to 'crew' first if a skipper
  // needs to switch after starting, so this isn't a real limitation.
  const dayRow=document.getElementById('fwDayRow');
  if(feeWizardState.step==='crew'){ populateFwDaySelect(); }
  else if(dayRow){ dayRow.style.display='none'; }
  if(feeWizardState.step==='crew') fwRenderCrew();
  else if(feeWizardState.step==='collect') fwRenderCollect();
  else if(feeWizardState.step==='review') fwRenderReview();
  else if(feeWizardState.step==='done') fwRenderDone();
  else if(feeWizardState.step==='other') fwRenderOther();
}

// Every distinct calendar day with a scheduled race, chronological
// (allRaces is already sorted ascending) — the Fee Wizard is day-scoped,
// so a 2-races-same-day date must collapse to one option here, unlike the
// race-level pickers elsewhere (Registrations/Finish Recording).
function fwDistinctDays(){
  const days=[], seen=new Set();
  allRaces.forEach(r=>{
    const k=r.date.toDateString();
    if(!seen.has(k)){ seen.add(k); days.push(r.date); }
  });
  return days;
}
function populateFwDaySelect(){
  const row=document.getElementById('fwDayRow'), sel=document.getElementById('fwDaySelect');
  if(!row||!sel) return;
  const days=fwDistinctDays();
  row.style.display=days.length>1?'flex':'none';
  sel.innerHTML='';
  days.forEach((d,i)=>{
    const dr=getRacesForDay(d);
    const label=dr.length>1?(dr[0].series||dr[0].label)+' ('+dr.length+' races)':(dr[0]?dr[0].label:'');
    const o=document.createElement('option');
    o.value=i;
    o.textContent=d.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'})+' · '+label;
    sel.appendChild(o);
  });
  const idx=feeWizardState.day?days.findIndex(dd=>dd.toDateString()===feeWizardState.day.toDateString()):-1;
  if(idx>=0) sel.value=idx;
}
function onFwDaySelect(el){
  const day=fwDistinctDays()[parseInt(el.value,10)];
  if(!day) return;
  openFeeWizard(day); // full state reset — same pattern fwRenderOther()'s "Resolve now" already uses
}

// ── Step: Declare crew ──────────────────────────────────────────
// Seeds .selected from the UNION of attendance across every race in
// feeWizardState.races — a boat's crew for a multi-race day is declared
// once, not once per race.
async function fwSeedCrew(){
  const races=feeWizardState.races;
  if(!races.length||!currentBoat) return;
  const [attendeeLists,allCrew]=await Promise.all([
    Promise.all(races.map(r=>sbLoadRaceAttendees(currentBoat.id,raceKey(r)))),
    // sbLoadCrew() (not a raw fetch) — a raw '/rest/v1/crew?...' response
    // carries Postgres's snake_case columns (is_guest, join_year), not the
    // isGuest/joinYear this file uses everywhere else. A guest seeded here
    // from a prior attendance record would silently save with isGuest:
    // false in fwSubmit()'s snapshot (found while adding the "· Guest" tag
    // to the Payment Report — nothing upstream of this line was checking
    // the field, so it went unnoticed).
    sbLoadCrew(currentBoat.id)
  ]);
  const attendedIds=new Set();
  attendeeLists.forEach(list=>{ if(Array.isArray(list)) list.forEach(a=>attendedIds.add(a.crew_id)); });
  roster.forEach(p=>{ p.selected=attendedIds.has(p.id); });
  feeWizardState.guests=(Array.isArray(allCrew)?allCrew:[]).filter(g=>g.isGuest&&attendedIds.has(g.id));
}

function fwRenderCrew(){
  const body=document.getElementById('feeWizardBody'); if(!body) return;
  const races=feeWizardState.races;
  const dayLabel=races.length>1?(races[0].series||races[0].label)+' — '+races.length+' races today':(races[0]?races[0].label:'');
  const rows=roster.map(p=>`
    <div onclick="fwToggleCrew('${p.id}')" style="display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--border);cursor:pointer">
      <div style="width:22px;height:22px;border-radius:7px;border:1.5px solid var(--muted);flex-shrink:0;display:flex;align-items:center;justify-content:center;${p.selected?'background:var(--teal);border-color:var(--teal)':''}">
        ${p.selected?'<span style="color:var(--navy-dark);font-weight:900;font-size:.8rem">✓</span>':''}
      </div>
      <div class="cc-avatar" style="width:32px;height:32px;font-size:.85rem;flex-shrink:0">${ini(p)}</div>
      <div style="flex:1"><div style="font-size:.92rem;font-weight:700">${escHtml(p.first)} ${escHtml(p.last)}</div></div>
    </div>`).join('');
  const guestRows=feeWizardState.guests.map(g=>`
    <div style="display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--border)">
      <div style="width:22px;height:22px;border-radius:7px;background:var(--teal);border-color:var(--teal);flex-shrink:0;display:flex;align-items:center;justify-content:center">
        <span style="color:var(--navy-dark);font-weight:900;font-size:.8rem">✓</span>
      </div>
      <div class="cc-avatar" style="width:32px;height:32px;font-size:.85rem;flex-shrink:0">${ini(g)}</div>
      <div style="flex:1"><div style="font-size:.92rem;font-weight:700">${escHtml(g.first)} ${escHtml(g.last)}</div><div style="font-size:.85rem;color:var(--muted)">Guest</div></div>
      <button onclick="fwRemoveGuest('${g.id}')" style="background:transparent;border:none;color:var(--muted);font-size:.85rem;cursor:pointer">Remove</button>
    </div>`).join('');
  body.innerHTML=`
    <div style="font-size:.8rem;color:var(--teal);font-weight:700;letter-spacing:.03em;margin-bottom:14px">${escHtml(dayLabel)}</div>
    <p style="color:var(--muted);font-size:.85rem;margin-bottom:8px">Who sailed? Tap to change.</p>
    ${rows}${guestRows}
    <div onclick="fwShowGuestForm()" style="display:flex;align-items:center;gap:10px;padding:14px 0 4px;color:var(--teal);font-size:.86rem;font-weight:700;cursor:pointer">
      <span style="width:22px;height:22px;border-radius:7px;border:1.5px dashed var(--teal);display:flex;align-items:center;justify-content:center;flex-shrink:0">+</span>
      Add someone else
    </div>
    <div id="fwGuestFormWrap" style="display:none;margin-top:10px;padding:14px;background:var(--navy-input);border:1px solid var(--border);border-radius:12px">
      <input id="fwGuestFirst" placeholder="First name" style="width:100%;margin-bottom:8px;padding:9px 12px;border-radius:8px;border:1px solid var(--border);background:var(--navy-dark);color:var(--white);font-size:.88rem">
      <input id="fwGuestLast" placeholder="Last name" style="width:100%;margin-bottom:8px;padding:9px 12px;border-radius:8px;border:1px solid var(--border);background:var(--navy-dark);color:var(--white);font-size:.88rem">
      <select id="fwGuestType" style="width:100%;margin-bottom:10px;padding:9px 12px;border-radius:8px;border:1px solid var(--border);background:var(--navy-dark);color:var(--white);font-size:.88rem">
        <option value="visitor">Visitor</option><option value="student">Student</option><option value="crew">Crew Member</option>
      </select>
      <button onclick="fwSubmitGuest()" style="width:100%;padding:10px;border-radius:8px;border:none;background:var(--teal);color:var(--navy-dark);font-weight:800;cursor:pointer">Add</button>
    </div>
    <button onclick="fwCrewNext()" style="width:100%;margin-top:20px;padding:14px;border-radius:12px;border:none;background:var(--teal);color:var(--navy-dark);font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;cursor:pointer">Next</button>`;
}

function fwToggleCrew(id){
  const p=roster.find(r=>r.id===id); if(!p) return;
  p.selected=!p.selected;
  saveCrewSelection(currentBoat?.id);
  sbSetCrewSelected(p.id,p.selected);
  // race_attendees stays race-scoped — write/delete across every race that
  // day so per-race attendance/outings tracking is unaffected by the
  // wizard declaring once for the whole day.
  feeWizardState.races.forEach(race=>{
    const key=raceKey(race);
    if(p.selected){
      sbUpsertRaceAttendee(currentBoat.id,key,race.label,dayDateStr(race.date),p.id)
        .then(r=>{if(r?._err) console.error('race_attendees upsert failed',r._err);});
    } else {
      sbDeleteRaceAttendee(currentBoat.id,key,p.id)
        .then(r=>{if(r?._err) console.error('race_attendees delete failed',r._err);});
    }
  });
  fwRenderCrew();
}

function fwShowGuestForm(){
  const w=document.getElementById('fwGuestFormWrap'); if(w) w.style.display='block';
}

async function fwSubmitGuest(){
  const firstEl=document.getElementById('fwGuestFirst'), lastEl=document.getElementById('fwGuestLast'), typeEl=document.getElementById('fwGuestType');
  const first=firstEl.value.trim(), last=lastEl.value.trim(), type=typeEl.value;
  if(!first){ toast('Enter a first name'); return; }
  const id=newCrewId();
  const guest={id,first,last,type,isGuest:true,selected:true};
  await sbUpsertCrew(currentBoat.id,guest);
  feeWizardState.guests.push(guest);
  feeWizardState.races.forEach(race=>{
    sbUpsertRaceAttendee(currentBoat.id,raceKey(race),race.label,dayDateStr(race.date),id)
      .then(r=>{if(r?._err) console.error('race_attendees upsert failed',r._err);});
  });
  firstEl.value=''; lastEl.value=''; typeEl.value='visitor';
  const w=document.getElementById('fwGuestFormWrap'); if(w) w.style.display='none';
  fwRenderCrew();
}

function fwRemoveGuest(id){
  feeWizardState.guests=feeWizardState.guests.filter(g=>g.id!==id);
  feeWizardState.races.forEach(race=>{
    sbDeleteRaceAttendee(currentBoat.id,raceKey(race),id)
      .then(r=>{if(r?._err) console.error('race_attendees delete failed',r._err);});
  });
  fwRenderCrew();
}

async function fwCrewNext(){
  const anySelected=roster.some(p=>p.selected)||feeWizardState.guests.length>0;
  // Matches openRaceFeesPanel()'s own toast for the identical situation
  // ("Select crew in the Crew Roster first") — an inline div here was
  // easy to miss entirely on a quick tap-through; a real boat with no
  // attendance recorded yet for a given day starts with nobody checked.
  if(!anySelected){ toast('Tap at least one crew member first'); return; }
  const status=await computeDayPaymentStatus(currentBoat.id,feeWizardState.day);
  feeWizardState.selfPays=status.selfPays;
  feeWizardState.racePays=status.racePays;
  feeWizardState.step='collect';
  renderFeeWizardPanel();
}

// ── Step: Collect funds ─────────────────────────────────────────
// Combines the wizard's own declared crew+guests with live self_payments/
// race_payments (fetched in fwCrewNext()/fwMarkPaid()) into one flat list
// — someone who already self-paid via the QR link shows up pre-settled
// rather than being asked again, the whole reason this step exists.
function fwPeople(){
  const crewPeople=roster.filter(p=>p.selected);
  const guestPeople=feeWizardState.guests;
  const selfIds=new Set(feeWizardState.selfPays.map(p=>p.crew_id));
  const raceMethodById={};
  feeWizardState.racePays.forEach(p=>{ raceMethodById[p.crew_id]=p.method; });
  return [...crewPeople,...guestPeople].map(p=>({
    ...p,
    paidVia: selfIds.has(p.id)?'self':(raceMethodById[p.id]||null)
  }));
}

function fwRenderCollect(){
  const body=document.getElementById('feeWizardBody'); if(!body) return;
  const people=fwPeople();
  const due=people.reduce((a,p)=>a+fee(p),0);
  const collected=people.filter(p=>p.paidVia).reduce((a,p)=>a+fee(p),0);
  const rows=people.map(p=>{
    if(p.paidVia==='self'){
      return `<div style="display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid var(--border)">
        <div class="cc-avatar" style="width:32px;height:32px;font-size:.85rem;flex-shrink:0">${ini(p)}</div>
        <div style="flex:1"><div style="font-size:.92rem;font-weight:700">${escHtml(p.first)} ${escHtml(p.last)}</div></div>
        <span style="background:rgba(39,174,96,.14);border:1px solid rgba(39,174,96,.35);color:var(--success);font-size:.85rem;font-weight:700;padding:4px 9px;border-radius:20px;white-space:nowrap">Paid via app · €${fee(p)}</span>
      </div>`;
    }
    if(p.paidVia){
      return `<div style="display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid var(--border)">
        <div class="cc-avatar" style="width:32px;height:32px;font-size:.85rem;flex-shrink:0">${ini(p)}</div>
        <div style="flex:1"><div style="font-size:.92rem;font-weight:700">${escHtml(p.first)} ${escHtml(p.last)}</div><div style="font-size:.85rem;color:var(--success)">✓ ${escHtml(p.paidVia)}</div></div>
        <span style="font-weight:800;color:var(--success)">€${fee(p)}</span>
        <button onclick="fwUnpay('${p.id}')" style="font-size:.85rem;font-weight:700;padding:4px 9px;border-radius:6px;border:1px solid var(--border);background:transparent;color:var(--muted);cursor:pointer">Undo</button>
      </div>`;
    }
    return `<div style="padding:12px 0;border-bottom:1px solid var(--border)">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        <div class="cc-avatar" style="width:32px;height:32px;font-size:.85rem;flex-shrink:0">${ini(p)}</div>
        <div style="flex:1"><div style="font-size:.92rem;font-weight:700">${escHtml(p.first)} ${escHtml(p.last)}</div></div>
        <span style="font-weight:800;color:var(--danger)">€${fee(p)}</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
        <button onclick="fwMarkPaid('${p.id}','Cash')" style="padding:10px 4px;border-radius:9px;font-size:.85rem;font-weight:800;background:rgba(39,174,96,.12);border:1px solid rgba(39,174,96,.4);color:var(--success);cursor:pointer">💵 Cash</button>
        <button onclick="fwMarkPaid('${p.id}','Card')" style="padding:10px 4px;border-radius:9px;font-size:.85rem;font-weight:800;background:rgba(0,174,239,.1);border:1px solid rgba(0,174,239,.35);color:var(--teal);cursor:pointer">💳 Card</button>
      </div>
    </div>`;
  }).join('');
  body.innerHTML=`
    <p style="color:var(--muted);font-size:.85rem;margin-bottom:8px">Anyone who paid via the app link is already ticked off.</p>
    ${rows}
    <div style="display:flex;justify-content:space-between;background:var(--navy-input);border:1px solid var(--border);border-radius:12px;padding:12px 14px;margin-top:14px;font-size:.8rem;color:var(--muted)">
      <span>Collected so far</span><b style="color:var(--white);font-size:1.05rem">€${collected} of €${due}</b>
    </div>
    <button onclick="fwGoReview()" style="width:100%;margin-top:16px;padding:14px;border-radius:12px;border:none;background:var(--teal);color:var(--navy-dark);font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;cursor:pointer">Next</button>`;
}

async function fwMarkPaid(id,method){
  const person=roster.find(p=>p.id===id)||feeWizardState.guests.find(p=>p.id===id);
  if(!person) return;
  const anchor=feeWizardState.races[0];
  const r=await sbUpsertRacePayment({
    boat_id:currentBoat.id, crew_id:id,
    race_key:raceKey(anchor), race_name:anchor.label, race_date:dayDateStr(feeWizardState.day),
    method, amount:fee(person)
  });
  if(r&&r._err&&r._status===409){
    // Someone else (self-pay via the QR link, or a near-simultaneous
    // second tap) already recorded a payment for this person+day since
    // the panel opened — not an error worth surfacing, just stale local
    // state; refresh from the source of truth below.
    toast('Already recorded — refreshing');
  } else if(r&&r._err){
    toast('⚠ Could not save — '+String(r._err).slice(0,60));
    return;
  }
  const status=await computeDayPaymentStatus(currentBoat.id,feeWizardState.day);
  feeWizardState.selfPays=status.selfPays;
  feeWizardState.racePays=status.racePays;
  fwRenderCollect();
}

async function fwUnpay(id){
  await sbDeleteRacePayment(id,raceKey(feeWizardState.races[0]),dayDateStr(feeWizardState.day));
  const status=await computeDayPaymentStatus(currentBoat.id,feeWizardState.day);
  feeWizardState.selfPays=status.selfPays;
  feeWizardState.racePays=status.racePays;
  fwRenderCollect();
}

function fwGoReview(){
  feeWizardState.step='review';
  renderFeeWizardPanel();
}

// ── Step: Review ─────────────────────────────────────────────────
function fwRenderReview(){
  const body=document.getElementById('feeWizardBody'); if(!body) return;
  const people=fwPeople();
  const self=people.filter(p=>p.paidVia==='self').reduce((a,p)=>a+fee(p),0);
  const cash=people.filter(p=>p.paidVia==='Cash').reduce((a,p)=>a+fee(p),0);
  const card=people.filter(p=>p.paidVia==='Card').reduce((a,p)=>a+fee(p),0);
  const revolut=people.filter(p=>p.paidVia==='Revolut').reduce((a,p)=>a+fee(p),0);
  const owing=people.filter(p=>!p.paidVia);
  const due=people.reduce((a,p)=>a+fee(p),0);
  const total=self+cash+card+revolut;
  body.innerHTML=`
    <div style="background:var(--navy-input);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;font-size:.85rem;padding:6px 0;color:var(--muted)"><span>Self-paid via app</span><b style="color:var(--white)">€${self}</b></div>
      <div style="display:flex;justify-content:space-between;font-size:.85rem;padding:6px 0;color:var(--muted)"><span>Collected — cash</span><b style="color:var(--white)">€${cash}</b></div>
      <div style="display:flex;justify-content:space-between;font-size:.85rem;padding:6px 0;color:var(--muted)"><span>Collected — card</span><b style="color:var(--white)">€${card}</b></div>
      ${revolut?`<div style="display:flex;justify-content:space-between;font-size:.85rem;padding:6px 0;color:var(--muted)"><span>Collected — Revolut</span><b style="color:var(--white)">€${revolut}</b></div>`:''}
      <div style="height:1px;background:rgba(255,255,255,.08);margin:8px 0"></div>
      <div style="display:flex;justify-content:space-between;font-size:.85rem;padding:6px 0;color:var(--muted)"><span>Still owing</span><b style="color:${owing.length?'var(--warn)':'var(--success)'}">${owing.length?escHtml(owing.map(p=>p.first).join(', ')):'Nobody — all settled'}</b></div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:.82rem;color:var(--muted)">Total in / due</span><span style="font-size:1.5rem;font-weight:800;color:var(--white)">€${total} / €${due}</span></div>
    <button onclick="fwSubmit()" style="width:100%;margin-top:20px;padding:14px;border-radius:12px;border:none;background:var(--teal);color:var(--navy-dark);font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;cursor:pointer">Submit declaration</button>`;
}

// ── Step: Submit ─────────────────────────────────────────────────
// New, correctly-shaped save — modeled on autoSaveRaceRecord() (the live,
// correct path), not confirmSubmit() (dead code, and its payload omits
// race_key entirely). Unlike the old panel's per-tap silent autosave,
// this is the one deliberate, awaited, error-surfaced write.
async function fwSubmit(){
  const people=fwPeople();
  const anchor=feeWizardState.races[0]; // day's earliest race — informational only, see migration 058
  const snapshot=people.map(p=>({
    id:p.id,first:p.first,last:p.last,type:p.type,phone:p.phone||'',isGuest:!!p.isGuest,
    outings:p.outings||0,joinYear:p.joinYear||null,selected:true,
    paid:!!p.paidVia,payMethod:p.paidVia==='self'?'self-paid':(p.paidVia||'')
  }));
  const totalDue=people.reduce((a,p)=>a+fee(p),0);
  const totalPaid=people.filter(p=>p.paidVia).reduce((a,p)=>a+fee(p),0);
  const byMethod={};
  people.filter(p=>p.paidVia&&p.paidVia!=='self').forEach(p=>{ byMethod[p.paidVia]=(byMethod[p.paidVia]||0)+fee(p); });
  const r=await sbSaveRaceRecord({
    boat_id:currentBoat.id, race_name:anchor.label, race_date:dayDateStr(feeWizardState.day),
    race_key:raceKey(anchor), crew_snapshot:snapshot, total_due:totalDue, total_paid:totalPaid,
    payment_methods:byMethod, settlement_methods:[...new Set(Object.keys(byMethod))]
  });
  if(r&&r._err){ toast('⚠ Could not submit — '+String(r._err).slice(0,60)); return; }
  feeWizardState.step='done';
  renderFeeWizardPanel();
}

function fwRenderDone(){
  const body=document.getElementById('feeWizardBody'); if(!body) return;
  body.innerHTML=`
    <div style="text-align:center;padding:24px 0">
      <div style="width:64px;height:64px;border-radius:50%;background:rgba(39,174,96,.14);border:2px solid var(--success);display:flex;align-items:center;justify-content:center;margin:0 auto 18px;font-size:1.8rem;color:var(--success)">✓</div>
      <h3 style="font-family:'Barlow Condensed',sans-serif;font-size:1.35rem;font-weight:800;color:var(--white);margin-bottom:6px">Declaration submitted</h3>
      <p style="color:var(--muted);font-size:.85rem">Thanks — the RO can see who's aboard.</p>
    </div>
    <button onclick="fwShowOther()" style="width:100%;padding:13px;border-radius:12px;border:1px solid var(--border);background:transparent;color:var(--teal);font-family:'Barlow Condensed',sans-serif;font-size:.9rem;font-weight:700;cursor:pointer;margin-bottom:10px">Check other outstanding races</button>
    <button onclick="closePanel('feeWizardPanel')" style="width:100%;padding:13px;border-radius:12px;border:none;background:var(--teal);color:var(--navy-dark);font-family:'Barlow Condensed',sans-serif;font-size:.9rem;font-weight:800;cursor:pointer">Done</button>`;
}

// ── Step: Other outstanding — list only, never auto-opened ───────
async function fwShowOther(){
  feeWizardState.step='other';
  feeWizardState.otherDays=await getOutstandingFeeDays(currentBoat.id,feeWizardState.day);
  renderFeeWizardPanel();
}

function fwRenderOther(){
  const body=document.getElementById('feeWizardBody'); if(!body) return;
  const days=feeWizardState.otherDays||[];
  if(!days.length){
    body.innerHTML=`<div class="empty-state"><div class="icon">✅</div><div>Nothing else outstanding — all caught up.</div></div>
      <button onclick="closePanel('feeWizardPanel')" style="width:100%;margin-top:16px;padding:14px;border-radius:12px;border:none;background:var(--teal);color:var(--navy-dark);font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;cursor:pointer">Done</button>`;
    return;
  }
  const rows=days.map(d=>{
    const dateObj=new Date(d+'T12:00:00');
    const dayRaces=getRacesForDay(dateObj);
    const label=dayRaces.length?(dayRaces[0].series||dayRaces[0].label):d;
    const dateStr=dateObj.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'});
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--border)">
      <div><div style="font-size:.92rem;font-weight:700">${escHtml(label)}</div><div style="font-size:.85rem;color:var(--muted)">${dateStr}</div></div>
      <button onclick="openFeeWizard(new Date('${d}T12:00:00'))" style="font-size:.85rem;font-weight:700;padding:8px 14px;border-radius:8px;border:1px solid var(--border);background:rgba(0,174,239,.1);color:var(--teal);cursor:pointer">Resolve now</button>
    </div>`;
  }).join('');
  body.innerHTML=`<p style="color:var(--muted);font-size:.85rem;margin-bottom:8px">${days.length} earlier day${days.length>1?'s':''} not yet declared.</p>${rows}
    <button onclick="closePanel('feeWizardPanel')" style="width:100%;margin-top:16px;padding:14px;border-radius:12px;border:none;background:var(--teal);color:var(--navy-dark);font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;cursor:pointer">Done for now</button>`;
}

// ════════════════════════════════════════════════════════════
// RACE DAY WEATHER PANEL
// Source: Open-Meteo (free, no key) + WorldTides (optional key)
// ════════════════════════════════════════════════════════════

const GBSC_LAT=53.262, GBSC_LNG=-8.942; // Rinville, Oranmore, Galway Bay

// ── Crew Available ────────────────────────────────────────────────────────────
// Normalise a phone number to E.164-style digits for WhatsApp wa.me links.
// Leading 0 → Irish country code 353; strips all non-digit chars otherwise.
function waPhone(p){
  const digits=String(p).replace(/\D/g,'');
  if(digits.startsWith('0')) return '353'+digits.slice(1);
  return digits;
}
const EXPERIENCE_LABELS={
  beginner:         'Beginner',
  dinghy:           'Dinghy Sailor',
  cruising:         'Cruising Experience',
  limited_racing:   'Limited Racing Experience',
  experienced_racer:'Experienced Racer',
};
const EXPERIENCE_COLOURS={
  beginner:         '#888',
  dinghy:           '#00b4d8',
  cruising:         '#2dc653',
  limited_racing:   '#e8a020',
  experienced_racer:'#e63946',
};

function openCrewAvailableFormPanel(){
  // Reset form
  ['caf-name','caf-phone','caf-notes'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  const sel=document.getElementById('caf-experience');if(sel)sel.value='';
  const st=document.getElementById('caf-status');if(st){st.style.display='none';st.textContent='';}
  openPanel('crewAvailableFormPanel');
}
async function submitCrewAvailable(){
  const name=(document.getElementById('caf-name')?.value||'').trim();
  const phone=(document.getElementById('caf-phone')?.value||'').trim();
  const experience=document.getElementById('caf-experience')?.value||'';
  const notes=(document.getElementById('caf-notes')?.value||'').trim();
  const statusEl=document.getElementById('caf-status');
  const btn=document.querySelector('#crewAvailableFormPanel button[onclick="submitCrewAvailable()"]');

  if(!name){toast('Please enter your name');return;}
  if(!phone){toast('Please enter your phone number');return;}
  if(!experience){toast('Please select your experience level');return;}

  if(btn){btn.disabled=true;btn.textContent='Saving…';}

  const r=await sbFetch('/rest/v1/crew_available?on_conflict=phone',{
    method:'POST',
    headers:{...SBH,'Prefer':'resolution=merge-duplicates,return=minimal'},
    body:JSON.stringify({name,phone,experience,notes:notes||null,is_active:true})
  });

  if(btn){btn.disabled=false;btn.textContent='Register Interest';}

  if(r&&!r._err){
    if(statusEl){
      statusEl.textContent='✅ You\'re registered — skippers can now see your details.';
      statusEl.style.display='block';
      statusEl.style.color='var(--success)';
    }
    toast('🙋 Registered as available crew');
  } else {
    toast('⚠ Could not save — please try again');
  }
}

function openCrewAvailableListPanel(){
  openPanel('crewAvailableListPanel');
  loadAndRenderCrewAvailableList();
}
async function loadAndRenderCrewAvailableList(){
  const list=document.getElementById('crewAvailableList');if(!list)return;
  list.innerHTML='<div class="empty-state"><div class="icon">🙋</div>Loading…</div>';

  const rows=await sbFetch('/rest/v1/crew_available?is_active=eq.true&order=created_at.desc');
  const sub=document.getElementById('sk-crew-available-sub');
  if(!rows||!rows.length){
    if(sub) sub.textContent='No one registered yet';
    list.innerHTML='<div class="empty-state"><div class="icon">🙋</div><div>No sailors registered yet</div></div>';
    return;
  }
  if(sub) sub.textContent=rows.length+' sailor'+(rows.length===1?'':'s')+' available';

  list.innerHTML=rows.map(r=>{
    const expLabel=EXPERIENCE_LABELS[r.experience]||r.experience;
    const expColour=EXPERIENCE_COLOURS[r.experience]||'#888';
    return`<div style="background:var(--navy);border:1px solid var(--border);border-radius:12px;padding:14px 16px;margin-bottom:10px;">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
        <div style="flex:1;min-width:0">
          <div style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:1.05rem;margin-bottom:4px">${r.name}</div>
          <span style="display:inline-block;font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;
            padding:2px 8px;border-radius:10px;border:1px solid ${expColour};color:${expColour};margin-bottom:6px">${expLabel}</span>
          ${r.notes?`<div style="font-size:.82rem;color:var(--muted);margin-top:4px;line-height:1.4">${r.notes}</div>`:''}
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0">
          <a href="https://wa.me/${waPhone(r.phone)}" target="_blank" rel="noopener"
            style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:.9rem;
            color:#25d366;text-decoration:none;white-space:nowrap">💬 ${r.phone}</a>
          <button onclick="deactivateCrewAvailable(${r.id},this)"
            style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;
              padding:3px 8px;border-radius:6px;border:1px solid var(--border);
              background:transparent;color:var(--muted);cursor:pointer">Remove</button>
        </div>
      </div>
    </div>`;
  }).join('');
}
async function deactivateCrewAvailable(id,btn){
  if(!confirm('Remove this sailor from the available crew list?'))return;
  if(btn){btn.disabled=true;btn.textContent='…';}
  const ok=await sbFetch('/rest/v1/crew_available?id=eq.'+id,{
    method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({is_active:false})
  });
  if(ok&&!ok._err){
    toast('Removed from list');
    loadAndRenderCrewAvailableList();
  } else {
    toast('⚠ Could not remove — try again');
    if(btn){btn.disabled=false;btn.textContent='Remove';}
  }
}

function openCrewWantedPanel(){
  openPanel('crewWantedPanel');
  loadAndRenderCrewWanted();
}
async function loadAndRenderCrewWanted(){
  const list=document.getElementById('crewWantedList'); if(!list) return;
  list.innerHTML='<div class="empty-state"><div class="icon">🔍</div>Loading…</div>';
  if(!nextRace){ list.innerHTML='<div class="empty-state"><div class="icon">📅</div>'+NO_RACING_MSG+'</div>'; return; }
  const regs=await sbLoadRegistrations(nextRace);
  const wanted=(regs||[]).filter(r=>r.looking_for_crew);
  // Update tile subtitles
  const label=wanted.length?wanted.length+' boat'+(wanted.length===1?'':' s')+ ' looking':'No boats looking yet';
  ['sk-crew-wanted-sub','pub-crew-wanted-sub'].forEach(id=>{
    const el=document.getElementById(id); if(el) el.textContent=label;
  });
  if(!wanted.length){
    list.innerHTML='<div class="empty-state"><div class="icon">🔍</div><div>No boats are looking for crew tonight</div></div>';
    return;
  }
  list.innerHTML=wanted.map(r=>{
    const boat=boats.find(b=>b.id===r.boat_id);
    const name=boat?boat.name:r.boat_id;
    return`<div style="display:flex;align-items:center;gap:12px;background:var(--navy);
        border:1px solid var(--border);border-radius:12px;padding:14px 16px;margin-bottom:10px;">
      <div style="font-size:1.4rem">⛵</div>
      <div style="flex:1;min-width:0">
        <div style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:1.05rem">${name}</div>
        <div style="font-size:.8rem;color:var(--teal);margin-top:2px">Looking for crew tonight</div>
      </div>
    </div>`;
  }).join('');
}

// ── Crew Turnout leaderboard (opt-in, FEAT_DEFAULTS.crewTurnout) ────────
// Rewards showing up, not finishing position — races ATTENDED this season
// (race_attendees, written every time a skipper selects a crew member for
// a race — see schema.sql), not races won. Deliberately club-wide and
// public, same trust model as every other race list in this app; a club
// opts in explicitly via the Features panel since ranking named
// individuals by attendance is a bigger visibility step than most tiles.
//
// race_attendees has no crew name on the row itself (just crew_id) — a
// second fetch against `crew` resolves id -> name/boat. Both fetched in
// full for the season and reduced client-side rather than via a DB-side
// aggregate: at the scale of one club's season this is a few hundred rows
// at most, well inside PostgREST's default page size, and matches how the
// rest of this app already treats "fetch then reduce in JS" as the norm
// (see e.g. fetchAllRacePositions for the one case that genuinely needs
// paging).
function openCrewTurnoutPanel(){
  openPanel('crewTurnoutPanel');
  loadCrewTurnoutLeaderboard();
}
async function loadCrewTurnoutLeaderboard(){
  const list=document.getElementById('crewTurnoutList');
  if(!list) return;
  list.innerHTML='<div class="empty-state"><div class="icon">🏆</div>Loading…</div>';
  const [attendRows,crewRows]=await Promise.all([
    sbFetch('/rest/v1/race_attendees?race_date=gte.'+CY+'-01-01&select=crew_id'),
    sbFetch('/rest/v1/crew?select=id,first,last,boat_id')
  ]);
  if(!Array.isArray(attendRows)||!Array.isArray(crewRows)){
    list.innerHTML='<div class="empty-state"><div class="icon">⚠</div><div>Could not load turnout data</div></div>';
    return;
  }
  const crewById={};
  crewRows.forEach(c=>{ crewById[c.id]=c; });
  const counts={};
  attendRows.forEach(r=>{ counts[r.crew_id]=(counts[r.crew_id]||0)+1; });
  const ranked=Object.keys(counts)
    .map(id=>({count:counts[id],crew:crewById[id]}))
    .filter(x=>x.crew) // the crew record may since have been deleted — nothing sane to show
    .sort((a,b)=>b.count-a.count)
    .slice(0,15);
  if(!ranked.length){
    list.innerHTML='<div class="empty-state"><div class="icon">🏆</div><div>No races recorded yet this season</div></div>';
    return;
  }
  list.innerHTML=ranked.map((r,i)=>{
    const boat=boats.find(b=>b.id===r.crew.boat_id);
    return`<div style="display:flex;align-items:center;gap:12px;padding:10px 4px;border-bottom:1px solid var(--border)">
      <div style="width:22px;text-align:center;font-family:'Barlow Condensed',sans-serif;font-weight:800;color:var(--muted)">${i+1}</div>
      <div style="flex:1;min-width:0">
        <div style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:.95rem">${escHtml(r.crew.first)} ${escHtml(r.crew.last)}</div>
        <div style="font-size:.8rem;color:var(--muted)">${boat?escHtml(boat.name):'—'}</div>
      </div>
      <div style="font-family:'Barlow Condensed',sans-serif;font-weight:800;color:var(--teal);font-size:1.1rem">${r.count}</div>
    </div>`;
  }).join('');
}
function openWeatherPanel(){
  openPanel('weatherPanel');
  loadRaceWeather();
}

// Weather needs the next race that HASN'T happened yet. getNextRace()
// deliberately keeps returning a just-finished race for up to 48h after it
// ends (so post-race UI — protests, payments, results — has something to
// point at), but a forecast for a race that's already over is meaningless.
// Without this, the Weather tab went blank the moment a race ended and
// stayed blank until the NEXT race came within getNextRace()'s own 48h
// window — up to several days of "no forecast" even though a perfectly
// well-defined future race existed the whole time. Always show weather for
// whatever's genuinely next, however near or far; only fall through to
// getNextRace()'s "last race of season" behaviour when nothing at all is
// upcoming (true off-season).
function getNextRaceForWeather(){
  const next=allRaces.find(r=>r.date>new Date());
  return next||getNextRace();
}

async function loadRaceWeather(){
  const body=document.getElementById('weatherBody'); if(!body) return;

  // getNextRaceForWeather() falls back to getNextRace()'s "last race of the
  // season" when nothing's on the calendar, so race.date can be in the
  // past here — used below purely to size the forecast-cache horizon.
  // This used to short-circuit the whole panel to a "No forecast right
  // now" placeholder in that case, but current conditions (live station,
  // tide predictions, Met Éireann warnings) don't need a race to be worth
  // showing — only the race-specific forecast blocks inside renderWeather()
  // do, and those already degrade gracefully on their own (see
  // showForecast there) when there's no race, or it's still days out.
  const race=getNextRaceForWeather();

  body.innerHTML='<div style="text-align:center;padding:40px;color:var(--muted)">⏳ Loading conditions…</div>';
  // Clear any stale Open-Meteo tide cache (replaced by IMI ERDDAP)
  try{ const c=JSON.parse(localStorage.getItem('__race_tides__')||'null'); if(c&&c.src==='om') localStorage.removeItem('__race_tides__'); }catch(e){}
  try{
    const c=JSON.parse(localStorage.getItem('__race_weather_v3__')||'null');
    const raceTs=race?Math.floor(race.date.getTime()/1000):0;
    // Discard cache if it doesn't cover the race date (was fetched for a shorter horizon)
    const cacheCoversRace=c&&c.wx&&c.wx.hourly&&c.wx.hourly.time&&
      c.wx.hourly.time[c.wx.hourly.time.length-1]>=raceTs;
    // Only use cache if tides were successfully fetched; re-fetch if tides is null.
    // Warnings are NEVER read from this cache — always fetched fresh below,
    // even on a full cache hit, since a stale small-craft warning is a real
    // safety issue and the licence requires them kept up to date.
    if(cacheCoversRace&&Date.now()-c.ts<3600000&&c.tides!=null){
      const [warnings,live]=await Promise.all([fetchMetWarnings(),loadLivePortWeather()]);
      renderWeather(c.wx,c.tides,warnings,live); return;
    }
    if(cacheCoversRace&&Date.now()-c.ts<3600000&&c.wx){
      // wx is cached, fresh, and covers race date — only re-fetch tides + warnings
      const [tides,warnings,live]=await Promise.all([fetchTideData(),fetchMetWarnings(),loadLivePortWeather()]);
      try{ localStorage.setItem('__race_weather_v3__',JSON.stringify({ts:c.ts,wx:c.wx,tides})); }catch(e){}
      renderWeather(c.wx,tides,warnings,live); return;
    }
  }catch(e){}
  const [wx,tides,warnings,live]=await Promise.all([fetchRaceWeather(),fetchTideData(),fetchMetWarnings(),loadLivePortWeather()]);
  try{ localStorage.setItem('__race_weather_v3__',JSON.stringify({ts:Date.now(),wx,tides})); }catch(e){}
  renderWeather(wx,tides,warnings,live);
}

async function fetchOpenMeteo(){
  const wxLat=_C.windLat||_C.startLat||GBSC_LAT;
  const wxLng=_C.windLng||_C.startLng||GBSC_LNG;
  const base='https://api.open-meteo.com/v1/forecast'
    +'?latitude='+wxLat+'&longitude='+wxLng
    +'&hourly=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m'
    +',wind_direction_10m,cloud_cover,surface_pressure,weather_code'
    +'&daily=sunset'
    +'&wind_speed_unit=kn&timezone=Europe%2FDublin&timeformat=unixtime';
  // Days of forecast needed — enough to cover the next race, minimum 3
  const race=getNextRaceForWeather();
  const daysToRace=race?Math.ceil((race.date-new Date())/86400000)+1:3;
  const forecastDays=Math.max(3,Math.min(daysToRace,7));

  // Try AROME (Météo-France, 1.3km) first — best resolution but only 2-day horizon
  // Only use if race is within 2 days; otherwise go straight to the longer-range model
  if(forecastDays<=2){
    try{
      const r=await fetch(base+'&models=meteofrance_arome_france&forecast_days=2');
      if(r.ok){
        const data=await r.json();
        if(data.hourly&&data.hourly.time&&data.hourly.time.length){
          data._model='AROME (Météo-France, 1.3 km)';
          data._source='open-meteo';
          data._fetchedAt=Date.now();
          return data;
        }
      }
    }catch(e){}
  }
  // Open-Meteo default best-match model — ICON-EU for Ireland, covers up to 7 days
  try{
    const r=await fetch(base+'&forecast_days='+forecastDays); if(!r.ok) return null;
    const data=await r.json();
    data._model='ICON-EU (DWD, 7 km)';
    data._source='open-meteo';
    data._fetchedAt=Date.now();
    return data;
  }catch(e){ return null; }
}

// Met Éireann (Ireland's national meteorological service) is tried first —
// a National Race Officer flagged that incident investigations (MCIB-style)
// only give real weight to national-authority sources, not third-party
// aggregators, even when the underlying models are related. Falls back to
// Open-Meteo (AROME/ICON-EU above) only if Met Éireann is unreachable.
// See chat 2026-07-24.
async function fetchRaceWeather(){
  const met=await fetchMetEireann();
  if(met) return met;
  return fetchOpenMeteo();
}

async function fetchMetEireann(){
  const wxLat=_C.windLat||_C.startLat||GBSC_LAT;
  const wxLng=_C.windLng||_C.startLng||GBSC_LNG;
  try{
    const r=await fetch('/.netlify/functions/met-eireann-proxy?lat='+wxLat+'&lon='+wxLng);
    if(!r.ok) return null;
    const xmlText=await r.text();
    const doc=new DOMParser().parseFromString(xmlText,'text/xml');
    if(doc.querySelector('parsererror')) return null;

    // meta > model confirms which NWP model is actually behind the near-term
    // data — surfaced in the panel footer so the source is traceable, which
    // is the whole point of this switch.
    const hasHarmonie=!!doc.querySelector('meta model[name="harmonie"]');
    const modelLabel=hasHarmonie?'Met Éireann · HARMONIE':'Met Éireann';

    // The XML interleaves two kinds of <time> blocks sharing the same
    // "from" timestamp: instant blocks (from===to) carry temp/wind/pressure/
    // cloud; period blocks (from<to) carry the symbol code for that hour.
    // Merge both into one record per hour to match Open-Meteo's flat-array
    // hourly{} shape, so renderWeather() never needs to know which source
    // produced the data.
    const byTime={};
    doc.querySelectorAll('product > time').forEach(timeEl=>{
      const from=Date.parse(timeEl.getAttribute('from'))/1000;
      const to=Date.parse(timeEl.getAttribute('to'))/1000;
      const loc=timeEl.querySelector('location');
      if(!loc||!Number.isFinite(from)) return;
      const rec=byTime[from]=byTime[from]||{};
      if(from===to){
        const temp=loc.querySelector('temperature');
        const wDir=loc.querySelector('windDirection');
        const wSpd=loc.querySelector('windSpeed');
        const wGust=loc.querySelector('windGust');
        const press=loc.querySelector('pressure');
        const cloud=loc.querySelector('cloudiness');
        if(temp) rec.temp=parseFloat(temp.getAttribute('value'));
        if(wDir) rec.dir=parseFloat(wDir.getAttribute('deg'));
        if(wSpd) rec.wind=parseFloat(wSpd.getAttribute('mps'))*1.94384; // m/s -> kt
        if(wGust) rec.gust=parseFloat(wGust.getAttribute('mps'))*1.94384;
        if(press) rec.pressure=parseFloat(press.getAttribute('value'));
        if(cloud) rec.cloud=parseFloat(cloud.getAttribute('percent'));
      } else {
        const sym=loc.querySelector('symbol');
        if(sym) rec.symbolId=sym.getAttribute('id');
      }
    });

    const times=Object.keys(byTime).map(Number).sort((a,b)=>a-b)
      .filter(t=>byTime[t].temp!=null); // only hours with real instant data
    if(!times.length) return null;

    const hourly={time:[],temperature_2m:[],apparent_temperature:[],wind_speed_10m:[],
      wind_gusts_10m:[],wind_direction_10m:[],cloud_cover:[],surface_pressure:[],weather_code:[]};
    times.forEach(t=>{
      const r=byTime[t];
      hourly.time.push(t);
      hourly.temperature_2m.push(r.temp);
      hourly.apparent_temperature.push(r.temp); // Met Éireann doesn't publish a "feels like" field
      hourly.wind_speed_10m.push(r.wind!=null?r.wind:0);
      hourly.wind_gusts_10m.push(r.gust!=null?r.gust:(r.wind||0));
      hourly.wind_direction_10m.push(r.dir!=null?r.dir:0);
      hourly.cloud_cover.push(r.cloud!=null?r.cloud:0);
      hourly.surface_pressure.push(r.pressure!=null?r.pressure:1013);
      hourly.weather_code.push(metSymbolToWmoCode(r.symbolId));
    });

    // No sunset field in this API (that's a separate met.no-style product
    // Met Éireann doesn't mirror) — renderWeather() already shows "—" when
    // wx.daily is absent, same as any other missing-data case.
    return {hourly, daily:null, _model:modelLabel, _source:'met-eireann', _fetchedAt:Date.now()};
  }catch(e){ return null; }
}

// Met Éireann's <symbol id="..."/> uses the long-standing met.no/Yr symbol
// naming (plain descriptive English, e.g. "PartlyCloud", "LightRainSun")
// rather than WMO weather codes — the full symbol set isn't published
// anywhere authoritative, so this is keyword-matched rather than an exact
// lookup table, and degrades to "partly cloudy" for anything unrecognized
// rather than guessing at something more specific.
function metSymbolToWmoCode(id){
  if(!id) return 2;
  const s=id.toLowerCase();
  if(s.includes('thunder')) return 95;
  if(s.includes('snow')) return 73;
  if(s.includes('sleet')) return 71;
  if(s.includes('drizzle')) return 51;
  if(s.includes('rain')) return s.includes('sun')?80:63; // "...Sun" combo reads as showery, not steady rain
  if(s.includes('fog')) return 45;
  if(s.includes('lightcloud')||s.includes('partlycloud')||s.includes('fair')) return 2;
  if(s.includes('cloud')) return 3;
  if(s.includes('sun')||s.includes('clear')) return 0;
  return 2;
}

// Met Éireann's Custom Open Data Licence requires that anyone publishing
// their forecast data ALSO publishes their current Weather Warnings,
// unmodified and kept up to date (not just attribution — an actual licence
// condition: https://www.met.ie/cms/assets/uploads/2018/05/Met-Éireann-
// Open-Data-Custom-Licence_Final.odt, Section 3(a)). Always fetched fresh,
// deliberately never cached alongside the hourly forecast — a stale small-
// craft warning is a safety issue, not just a UX nicety.
//
// Routed through the same proxy as the forecast rather than fetched
// directly, even though met.ie's own CORS headers looked fine when checked
// server-side — a direct browser fetch failed in testing, and depending on
// this app's own domain rather than a third party's CDN/CORS behaviour
// staying consistent is the more robust choice for something licence-
// mandated, not optional.
async function fetchMetWarnings(){
  try{
    const r=await fetch('/.netlify/functions/met-eireann-proxy?type=warnings');
    if(!r.ok) return null;
    const xmlText=await r.text();
    const doc=new DOMParser().parseFromString(xmlText,'text/xml');
    if(doc.querySelector('parsererror')) return null;
    const warnings=Array.from(doc.querySelectorAll('item')).map(item=>({
      title:item.querySelector('title')?.textContent||'',
      description:item.querySelector('description')?.textContent||'',
      category:item.querySelector('category')?.textContent||'',
      link:item.querySelector('link')?.textContent||'',
    }));
    // Enrich with each warning's own CAP (Common Alerting Protocol) alert —
    // the RSS summary above doesn't carry onset/expires/severity, but the
    // full CAP document each item links to does. Fetched in parallel;
    // failure on any one warning just leaves that one without a time
    // window rather than failing the whole list.
    await Promise.all(warnings.map(w=>fetchCapDetails(w)));
    return warnings;
  }catch(e){ return null; }
}

async function fetchCapDetails(warning){
  if(!warning.link) return;
  try{
    const r=await fetch('/.netlify/functions/met-eireann-proxy?type=cap&url='+encodeURIComponent(warning.link));
    if(!r.ok) return;
    const xmlText=await r.text();
    const doc=new DOMParser().parseFromString(xmlText,'text/xml');
    if(doc.querySelector('parsererror')) return;
    const info=doc.querySelector('info');
    if(!info) return;
    warning.onset=info.querySelector('onset')?.textContent||null;
    warning.expires=info.querySelector('expires')?.textContent||null;
    warning.severity=info.querySelector('severity')?.textContent||null;
    // awareness_level value looks like "2; yellow; Moderate" — just want the colour word
    const awareness=Array.from(info.querySelectorAll('parameter')).find(p=>p.querySelector('valueName')?.textContent==='awareness_level');
    const levelVal=awareness?.querySelector('value')?.textContent||'';
    warning.colour=(levelVal.match(/;\s*(yellow|orange|red)\s*;/i)||[])[1]?.toLowerCase()||null;
  }catch(e){ /* leave warning without timing rather than fail the batch */ }
}

async function fetchTideData(){
  // WorldTides (precise) — used if API key configured
  const key=(clubSettings.worldtides_key||'').trim();
  if(key){
    try{
      const c=JSON.parse(localStorage.getItem('__race_tides__')||'null');
      if(c&&c.src==='wt'&&Date.now()-c.ts<43200000) return c.data;
    }catch(e){}
    try{
      const url='https://www.worldtides.info/api/v3?extremes&lat='+(_C.startLat||GBSC_LAT)+'&lon='+(_C.startLng||GBSC_LNG)
        +'&key='+encodeURIComponent(key)+'&days=3&stationDistance=50';
      const r=await fetch(url); if(!r.ok) throw new Error(r.status);
      const data=await r.json();
      try{ localStorage.setItem('__race_tides__',JSON.stringify({ts:Date.now(),src:'wt',data})); }catch(e){}
      return data;
    }catch(e){ /* fall through to Open-Meteo */ }
  }
  // Irish Marine Institute ERDDAP (free, no key, authoritative Irish state predictions)
  // Dataset: IMI_TidePrediction_HighLow — station and datum offset are club-configurable
  // Heights in metres above OD Malin Head; add tideOdmOffset to get Chart Datum (LAT) heights
  try{
    const c=JSON.parse(localStorage.getItem('__race_tides__')||'null');
    if(c&&c.src==='imi'&&Date.now()-c.ts<43200000) return c.data;
  }catch(e){}
  try{
    // Window must cover BOTH today and the race day — they're often not
    // the same date (a race booked days out is the normal case), and this
    // data now also answers "is the live station's reading near today's
    // High or Low" (renderWeather()'s tide-label cross-reference), not
    // just "what will the tide be doing on race day" (tidesBlock). Anchor
    // to whichever of the two is earlier so neither is ever left out;
    // confirmed live 2026-08-23 that anchoring on raceDate alone (the
    // original behaviour) left today's extremes completely unfetched
    // whenever the next race was more than a couple of days out, causing
    // the live tide to be compared against the wrong day's High/Low.
    const raceDate=nextRace?nextRace.date:new Date();
    const today=new Date();
    const earlier=raceDate<today?raceDate:today;
    const later=raceDate<today?today:raceDate;
    const from=new Date(earlier); from.setHours(0,0,0,0);
    const to=new Date(later); to.setHours(0,0,0,0); to.setDate(to.getDate()+2);
    const fromStr=from.toISOString().split('.')[0]+'Z';
    const toStr=to.toISOString().split('.')[0]+'Z';
    const tideStation=_C.tideStation||_C.short||'Local';
    const odmOffset=_C.tideOdmOffset!==undefined?_C.tideOdmOffset:2.95;
    const url='https://erddap.marine.ie/erddap/tabledap/IMI_TidePrediction_HighLow.json'
      +'?stationID,time,tide_time_category,Water_Level_ODMalin'
      +'&stationID=%22'+encodeURIComponent(tideStation)+'%22'
      +'&time%3E='+fromStr
      +'&time%3C'+toStr
      +'&orderBy(%22time%22)';
    const r=await fetch(url); if(!r.ok) return null;
    const json=await r.json();
    if(!json.table||!json.table.rows) return null;
    const cols=json.table.columnNames;
    const ti=cols.indexOf('time'), ci=cols.indexOf('tide_time_category'), hi=cols.indexOf('Water_Level_ODMalin');
    const extremes=json.table.rows.map(row=>({
      type: row[ci]==='HIGH'?'High':'Low',
      date: row[ti],
      height: Math.round((row[hi]+odmOffset)*10)/10
    }));
    const data={extremes,station:tideStation,source:'imi'};
    try{ localStorage.setItem('__race_tides__',JSON.stringify({ts:Date.now(),src:'imi',data})); }catch(e){}
    return data;
  }catch(e){ return null; }
}

// ── Weather helpers ───────────────────────────────────────────
function wxBeaufort(kts){
  const thresholds=[1,4,7,11,17,22,28,34,41,48,56,64];
  const names=['Calm','Light air','Light breeze','Gentle breeze','Moderate breeze',
               'Fresh breeze','Strong breeze','Near gale','Gale','Severe gale','Storm','Violent storm','Hurricane'];
  const f=thresholds.filter(t=>kts>=t).length;
  return {f,desc:names[f]};
}
function wxCardinal(deg){
  return ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(deg/22.5)%16];
}
// Compact "how long ago" for live-reading timestamps — e.g. "12m ago",
// "1h 30m ago". Distinct from the wall-clock "Reading from HH:MM" label
// it sits next to: the clock time answers "when", this answers "does that
// still matter" without the reader doing their own subtraction — matters
// more here than most timestamps in this app since the Port of Galway
// feed can be stale by anywhere from a few minutes to several hours.
function relativeAgeStr(ms){
  const mins=Math.round(ms/60000);
  if(mins<1) return 'just now';
  if(mins<60) return mins+'m ago';
  const hrs=Math.floor(mins/60), rem=mins%60;
  return hrs+'h'+(rem?' '+rem+'m':'')+' ago';
}
function wxCondition(code){
  if(code===0) return {icon:'☀️',label:'Clear'};
  if(code<=2)  return {icon:'🌤️',label:'Partly cloudy'};
  if(code===3) return {icon:'☁️',label:'Overcast'};
  if(code<=49) return {icon:'🌫️',label:'Foggy'};
  if(code<=57) return {icon:'🌦️',label:'Drizzle'};
  if(code<=67) return {icon:'🌧️',label:'Rain'};
  if(code<=77) return {icon:'❄️',label:'Snow'};
  if(code<=82) return {icon:'🌦️',label:'Showers'};
  return {icon:'⛈️',label:'Thunderstorm'};
}
function wxPressureTrend(arr,idx){
  if(idx<3) return '→ Steady';
  const d=arr[idx]-arr[idx-3];
  if(d>2) return '↑ Rising'; if(d<-2) return '↓ Falling'; return '→ Steady';
}
function wxBfColour(f){ return f<=2?'var(--success)':f<=4?'var(--teal)':f<=6?'#f4a261':f<=8?'var(--warn)':'var(--danger)'; }
// Wind direction arrow — points toward the wind source (FROM convention).
// Open-Meteo wind_direction_10m is the FROM direction; add 180° so the arrowhead
// points back toward the source rather than in the direction the wind is travelling.
function windArrowSvg(deg,color,px=24){
  return `<svg width="${px}" height="${px}" viewBox="0 0 24 24" `
    +`style="transform:rotate(${deg+180}deg);display:block;flex-shrink:0">`
    +`<path d="M12 2 L7 13 L10.5 11.5 L10.5 22 L13.5 22 L13.5 11.5 L17 13 Z" fill="${color}"/>`
    +`</svg>`;
}

// ── Main render ───────────────────────────────────────────────
// `live` is the Port of Galway reading from loadLivePortWeather() (or null
// — unavailable, or FEAT.livePortWeather is off for this club).
function renderWeather(wx,tides,warnings,live){
  const body=document.getElementById('weatherBody'); if(!body) return;
  if(!wx||!wx.hourly){
    body.innerHTML=`<div style="text-align:center;padding:40px;color:var(--muted)">
      ⚠ Could not load weather data
      <br><button onclick="localStorage.removeItem('__race_weather_v3__');loadRaceWeather()"
        style="margin-top:16px;padding:8px 20px;border-radius:8px;background:transparent;
        border:1px solid var(--border);color:var(--teal);cursor:pointer;font-family:inherit">↺ Retry</button>
    </div>`; return;
  }

  const race=getNextRaceForWeather();
  const raceDate=race?race.date:new Date();
  const now=new Date();
  // A forecast for a race that's still days away is speculative — accuracy
  // drops off sharply past a couple of days, and it's not yet actionable.
  // Once there's live station data to show instead, prefer that over a
  // long-range guess; only fall back to showing the forecast anyway when
  // there's no live data available (feed down, or this club doesn't have
  // FEAT.livePortWeather at all) — something is better than nothing.
  // More than a week out it isn't worth showing at all, for any club — the
  // models' range is ~7 days and the race-time numbers would be noise.
  const hoursToRace=race?(raceDate-now)/3600000:null;
  const raceImminent=hoursToRace!=null&&hoursToRace<=48;
  const raceTooFar=hoursToRace!=null&&hoursToRace>7*24;
  const showForecast=!raceTooFar&&(raceImminent||!(FEAT.livePortWeather&&live));
  const isToday=raceDate.toDateString()===now.toDateString();
  const targetTs=Math.floor((isToday?Math.max(now.getTime(),raceDate.getTime()):raceDate.getTime())/1000);

  const times=wx.hourly.time;
  let idx=times.findIndex(t=>t>=targetTs);
  if(idx<0) idx=times.length-5;
  idx=Math.min(Math.max(idx,1),times.length-4);

  const wind=Math.round(wx.hourly.wind_speed_10m[idx]);
  const gust=Math.round(wx.hourly.wind_gusts_10m[idx]);
  const dir=Math.round(wx.hourly.wind_direction_10m[idx]);
  const temp=Math.round(wx.hourly.temperature_2m[idx]);
  const feels=Math.round(wx.hourly.apparent_temperature[idx]);
  const cloud=Math.round(wx.hourly.cloud_cover[idx]);
  const pressure=Math.round(wx.hourly.surface_pressure[idx]);
  const code=wx.hourly.weather_code[idx];
  const bf=wxBeaufort(wind);
  const cond=wxCondition(code);
  const bfCol=wxBfColour(bf.f);
  const trendStr=wxPressureTrend(wx.hourly.surface_pressure,idx);
  // Sunset: find daily entry matching race date
  let sunsetStr='—';
  if(wx.daily&&wx.daily.sunset){
    const raceDayStr=raceDate.toISOString().split('T')[0];
    const di=(wx.daily.time||[]).findIndex(t=>{
      return new Date(t*1000).toISOString().split('T')[0]===raceDayStr;
    });
    if(di>=0&&wx.daily.sunset[di]){
      sunsetStr=new Date(wx.daily.sunset[di]*1000).toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
    }
  }

  // 4-hour window starting 1hr BEFORE race (idx-1 … idx+2)
  const stripIndices=[-1,0,1,2].map(n=>idx+n).filter(i=>i>=0&&i<times.length);
  const strip=stripIndices.map(i=>{
    const t=new Date(times[i]*1000);
    const hr=t.getHours().toString().padStart(2,'0')+':00';
    const w=Math.round(wx.hourly.wind_speed_10m[i]);
    const g=Math.round(wx.hourly.wind_gusts_10m[i]);
    const d=Math.round(wx.hourly.wind_direction_10m[i]);
    const b=wxBeaufort(w); const bc=wxBfColour(b.f);
    const isRace=i===idx;
    return `<div style="flex:1;text-align:center;background:var(--navy);border-radius:10px;
      padding:9px 4px;border:2px solid ${isRace?'rgba(0,174,239,.6)':'var(--border)'}">
      <div style="font-size:.85rem;color:${isRace?'var(--teal)':'var(--muted)'};
        font-weight:${isRace?'700':'400'};margin-bottom:5px">${isRace?'🏁 Race':hr}</div>
      ${windArrowSvg(d,bc,20)}
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.25rem;
        font-weight:800;color:${bc};line-height:1">${w}</div>
      <div style="font-size:.85rem;color:var(--white);margin-top:1px">↑${g}</div>
    </div>`;
  }).join('');

  // ── WIND BLOCK ───────────────────────────────────────────────
  const windBlock=`
    <div style="background:var(--card);border:1px solid var(--border);border-radius:14px;padding:18px;margin-bottom:10px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;
        letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:14px">Wind at Race Start · ${_C.short||''}</div>
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:10px">
        ${windArrowSvg(dir,bfCol,52)}
        <div>
          <div style="display:flex;align-items:baseline;gap:6px">
            <span style="font-family:'Barlow Condensed',sans-serif;font-size:3.5rem;font-weight:800;
              color:var(--white);line-height:1;letter-spacing:-.02em">${wind}</span>
            <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.2rem;
              font-weight:600;color:var(--muted)">kt</span>
          </div>
          <div style="display:flex;align-items:baseline;gap:8px;margin-top:2px">
            <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;
              font-weight:800;color:var(--teal)">${dir}°</span>
            <span style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;
              color:var(--muted)">${wxCardinal(dir)}</span>
          </div>
        </div>
      </div>
      <div style="font-size:.9rem;color:var(--white);margin-bottom:16px">
        Gusting <strong style="font-size:1.05rem">${gust} kt</strong>
      </div>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;
        letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:8px">
        Race Window · kt</div>
      <div style="display:flex;gap:6px">${strip}</div>
    </div>`;

  // ── CONDITIONS BLOCK ─────────────────────────────────────────
  const condBlock=`
    <div style="background:var(--card);border:1px solid var(--border);border-radius:14px;padding:18px;margin-bottom:10px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;
        letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:14px">Conditions</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div style="background:var(--navy);border-radius:10px;padding:12px 14px">
          <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">Temperature</div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:2rem;font-weight:800;
            color:var(--white);line-height:1.1">${temp}°C</div>
          <div style="font-size:.82rem;color:var(--white);margin-top:2px">feels ${feels}°C</div>
        </div>
        <div style="background:var(--navy);border-radius:10px;padding:12px 14px">
          <div style="font-size:.8rem;color:var(--muted);margin-bottom:6px">Sky</div>
          <div style="font-size:1.8rem;line-height:1;margin-bottom:4px">${cond.icon}</div>
          <div style="font-size:.82rem;color:var(--white)">${cond.label}</div>
          <div style="font-size:.8rem;color:var(--muted)">${cloud}% cloud</div>
        </div>
        <div style="background:var(--navy);border-radius:10px;padding:12px 14px">
          <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">Pressure</div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;
            color:var(--white);line-height:1.1">${pressure}
            <span style="font-size:.8rem;color:var(--muted);font-weight:400">hPa</span></div>
          <div style="font-size:.82rem;color:var(--white);margin-top:2px">${trendStr}</div>
        </div>
        <div style="background:var(--navy);border-radius:10px;padding:12px 14px">
          <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">Sunset</div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:2rem;font-weight:800;
            color:var(--white);line-height:1.1">${sunsetStr}</div>
          <div style="font-size:.82rem;color:var(--muted);margin-top:2px">local time</div>
        </div>
      </div>
    </div>`;

  // ── LIVE (Port of Galway) BLOCK ─────────────────────────────
  // GBSC-only (FEAT.livePortWeather). Forecast and Current render as two
  // always-visible, equally-weighted sections rather than a tab you have
  // to click between — both matter, just at different points before the
  // race, so both stay in view with their own clearly labelled header
  // rather than one being hidden behind the other by default. Tides and
  // warnings stay separate from both: warnings are safety-critical
  // (always shown), tide predictions have no forecast/current duality.
  let liveBlock='';
  if(FEAT.livePortWeather){
    // Mild-stale tag past an hour (this feed's normal cadence, so a 35min-old
    // reading is still broadly representative and doesn't need a warning at
    // all) — but past 2h the reading is withheld outright rather than shown
    // with a bigger warning: this station's gaps go well beyond 2h (a 15h
    // gap seen live 2026-09-23), and at that point a stale number dressed up
    // with a "Long Gap" tag still reads as "here's the wind" with an
    // asterisk nobody reads, not as genuinely unavailable.
    const PORT_WX_STALE_MS=60*60000;
    const PORT_WX_VERY_STALE_MS=2*3600000;
    const liveAgeMs=live?Date.now()-new Date(live.time).getTime():null;
    if(!live||liveAgeMs>PORT_WX_VERY_STALE_MS){
      liveBlock=`<div style="text-align:center;padding:32px 20px;color:var(--muted)">
        ⚠ No current data available — showing forecast only
      </div>`;
    } else {
      const isStaleLive=liveAgeMs>PORT_WX_STALE_MS;
      const staleColour='var(--gold)';
      const lSpeed=Math.round(live.speed);
      const lGust=Math.round(live.gust);
      const lDir=Math.round(live.dir);
      const lBf=wxBeaufort(lSpeed);
      const lBfCol=wxBfColour(lBf.f);
      const lTimeStr=new Date(live.time).toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
      // "Steady" alone doesn't say which turning point we're at — the tide
      // curve flattens out at BOTH high and low water, so a flat reading is
      // ambiguous without more context. Cross-reference the predicted
      // High/Low extremes (already fetched for tidesBlock below) to say
      // Full or Low specifically; only when actually rising/falling is a
      // plain direction unambiguous on its own.
      let tideTrendLabel='';
      if(live.tide){
        if(live.tide.direction==='rising') tideTrendLabel='↑ Rising';
        else if(live.tide.direction==='falling') tideTrendLabel='↓ Falling';
        else if(tides&&Array.isArray(tides.extremes)&&tides.extremes.length){
          const tideTimeMs=new Date(live.tide.time).getTime();
          let nearest=null,nearestDiff=Infinity;
          tides.extremes.forEach(e=>{
            const diff=Math.abs(new Date(e.date).getTime()-tideTimeMs);
            if(diff<nearestDiff){ nearestDiff=diff; nearest=e; }
          });
          tideTrendLabel=nearest?(nearest.type==='High'?'▲ Full':'▼ Low'):'Steady';
        } else {
          tideTrendLabel='Steady'; // no predicted extremes to disambiguate against
        }
      }
      liveBlock=`
        <div style="background:var(--card);border:1px solid var(--border);border-radius:14px;padding:18px;margin-bottom:10px">
          <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:14px">
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;
              letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">Live Now · Port of Galway</div>
            ${isStaleLive?`<div style="font-size:.85rem;color:${staleColour};font-weight:600">⚠ Stale</div>`:''}
          </div>
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:10px">
            ${windArrowSvg(lDir,lBfCol,52)}
            <div>
              <div style="display:flex;align-items:baseline;gap:6px">
                <span style="font-family:'Barlow Condensed',sans-serif;font-size:3.5rem;font-weight:800;
                  color:var(--white);line-height:1;letter-spacing:-.02em">${lSpeed}</span>
                <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.2rem;
                  font-weight:600;color:var(--muted)">kt</span>
              </div>
              <div style="display:flex;align-items:baseline;gap:8px;margin-top:2px">
                <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;
                  font-weight:800;color:var(--teal)">${lDir}°</span>
                <span style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;
                  color:var(--muted)">${wxCardinal(lDir)}</span>
              </div>
            </div>
          </div>
          <div style="font-size:.9rem;color:var(--white);margin-bottom:16px">
            Gusting <strong style="font-size:1.05rem">${lGust} kt</strong>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">
            <div style="background:var(--navy);border-radius:10px;padding:12px 14px">
              <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">Air Temp</div>
              <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;
                color:var(--white);line-height:1.1">${Math.round(live.temp)}°C</div>
            </div>
            <div style="background:var(--navy);border-radius:10px;padding:12px 14px">
              <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">Pressure</div>
              <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;
                color:var(--white);line-height:1.1">${Math.round(live.pressure)}
                <span style="font-size:.8rem;color:var(--muted);font-weight:400">hPa</span></div>
            </div>
            ${live.tide?`
            <div style="background:var(--navy);border-radius:10px;padding:12px 14px">
              <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">Water Level</div>
              <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;
                color:var(--white);line-height:1.1">${live.tide.level.toFixed(1)}
                <span style="font-size:.8rem;color:var(--muted);font-weight:400">m LAD</span></div>
              <div style="font-size:.82rem;color:var(--white);margin-top:2px">${tideTrendLabel}</div>
            </div>`:''}
            <div style="background:var(--navy);border-radius:10px;padding:12px 14px">
              <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">Humidity</div>
              <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;
                color:var(--white);line-height:1.1">${Math.round(live.humidity)}
                <span style="font-size:.8rem;color:var(--muted);font-weight:400">%</span></div>
            </div>
            ${live.wave?`
            <div style="background:var(--navy);border-radius:10px;padding:12px 14px">
              <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">Wave Height</div>
              <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;
                color:var(--white);line-height:1.1">${live.wave.height.toFixed(1)}
                <span style="font-size:.8rem;color:var(--muted);font-weight:400">m</span></div>
            </div>
            ${live.wave.max!=null?`
            <div style="background:var(--navy);border-radius:10px;padding:12px 14px">
              <div style="font-size:.8rem;color:var(--muted);margin-bottom:4px">Max Wave</div>
              <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;
                color:var(--white);line-height:1.1">${live.wave.max.toFixed(1)}
                <span style="font-size:.8rem;color:var(--muted);font-weight:400">m</span></div>
            </div>`:''}`:''}
          </div>
          <div style="font-size:.85rem;color:${isStaleLive?staleColour:'var(--muted)'}">
            ${isStaleLive?'⚠ ':''}Reading from ${lTimeStr} (${relativeAgeStr(liveAgeMs)})
          </div>
        </div>`;
    }
  }

  // Section headers — same eyebrow styling used inside every card in this
  // panel (windBlock/condBlock/tidesBlock), promoted to section level with
  // a rule so two different data sources read as clearly distinct at a
  // glance, not just two widgets inside one card.
  const sectionHeader=(icon,label)=>`
    <div style="display:flex;align-items:center;gap:10px;margin:20px 0 10px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;
        letter-spacing:.1em;text-transform:uppercase;color:var(--teal);white-space:nowrap">${icon} ${label}</div>
      <div style="flex:1;height:1px;background:var(--border)"></div>
    </div>`;

  // ── TIDES BLOCK ──────────────────────────────────────────────
  let tidesBlock='';
  const tideSource=tides&&tides.source==='imi'?'IMI':tides&&tides.source==='wt'?'WorldTides':'IMI';
  if(tides&&Array.isArray(tides.extremes)&&tides.extremes.length){
    const dayStart=new Date(raceDate); dayStart.setHours(0,0,0,0);
    const dayEnd=new Date(dayStart); dayEnd.setDate(dayEnd.getDate()+1);
    const relevant=tides.extremes
      .filter(e=>{ const t=new Date(e.date); return t>=dayStart&&t<dayEnd; })
      .slice(0,4);
    if(relevant.length){
      const rows=relevant.map(e=>{
        const t=new Date(e.date);
        const timeStr=t.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
        const isHigh=e.type==='High';
        return `<div style="display:flex;align-items:center;gap:14px;padding:11px 0;
          border-bottom:1px solid rgba(255,255,255,.06)">
          <span style="font-size:1.2rem">${isHigh?'▲':'▼'}</span>
          <div style="flex:1;font-size:.95rem;font-weight:600;
            color:${isHigh?'var(--white)':'var(--muted)'}">${isHigh?'High Water':'Low Water'}</div>
          <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:600;
            color:var(--white)">${timeStr}</span>
          <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:800;
            color:${isHigh?'var(--teal)':'var(--muted)'};min-width:42px;text-align:right">
            ${e.height.toFixed(1)}m</span>
        </div>`;
      }).join('');
      tidesBlock=`
        <div style="background:var(--card);border:1px solid var(--border);border-radius:14px;padding:18px;margin-bottom:10px">
          <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:12px">
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;
              letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">Tides · ${_C.tideStation||_C.short||'Local'}</div>
            ${tides.source==='imi'?`<div style="font-size:.85rem;color:var(--muted)">Irish Marine Institute</div>`:''}
          </div>
          ${rows}
        </div>`;
    }
  }

  // ── MET ÉIREANN WARNINGS ────────────────────────────────────────
  // Displaying these (unmodified, kept current) is a condition of Met
  // Éireann's Custom Open Data Licence when using their forecast data
  // above, not just a nice-to-have — see fetchMetWarnings(). The licence
  // requires they be shown, not that they lead the page — positioned
  // below the actual conditions (see body.innerHTML assembly) since most
  // active warnings aren't marine-relevant (the marine-category filter
  // below only narrows what's ALREADY active; it doesn't stop an
  // unrelated warning — e.g. agricultural — from being the only one
  // active and landing here as the fallback).
  const WARN_COLOURS={yellow:'#f4a261',orange:'#e67e22',red:'var(--danger)'};
  function warningTimeWindow(w){
    if(!w.onset&&!w.expires) return '';
    const fmt=d=>{
      const dt=new Date(d);
      const sameDay=dt.toDateString()===new Date().toDateString();
      const time=dt.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
      return sameDay?time:dt.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'})+' '+time;
    };
    const now=Date.now();
    const onsetMs=w.onset?new Date(w.onset).getTime():null;
    const expiresMs=w.expires?new Date(w.expires).getTime():null;
    const status=(onsetMs&&now<onsetMs)?'From ':(expiresMs&&now>expiresMs)?'Expired ':'Active ';
    if(w.onset&&w.expires) return status+fmt(w.onset)+' – '+fmt(w.expires);
    if(w.onset) return status+fmt(w.onset);
    return status+'until '+fmt(w.expires);
  }
  // Met Éireann's RSS descriptions are HTML fragments ("<p>Heavy spells of
  // rain.&nbsp;</p><p>…") — reduce to plain text (DOMParser runs no scripts),
  // then escape as before, instead of printing the tags literally
  const plain=v=>new DOMParser().parseFromString(String(v||''),'text/html').body.textContent.replace(/\s+/g,' ').trim();
  let warningsBlock='';
  if(Array.isArray(warnings)){
    // Expired warnings shouldn't linger — the licence requires expired
    // warnings to be removed, and it's misleading for race planning anyway.
    const current=warnings.filter(w=>!w.expires||new Date(w.expires).getTime()>Date.now());
    if(current.length){
      const marine=current.filter(w=>/marine/i.test(w.category));
      const relevant=marine.length?marine:current; // prefer marine, fall back to all if none tagged
      warningsBlock=`
        <div style="background:rgba(230,57,70,.12);border:1px solid rgba(230,57,70,.4);
          border-radius:14px;padding:16px;margin-bottom:10px">
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;
            letter-spacing:.1em;text-transform:uppercase;color:var(--danger);margin-bottom:10px">
            ⚠ Met Éireann Warnings</div>
          ${relevant.map((w,i)=>{
            const timeStr=warningTimeWindow(w);
            const dot=w.colour&&WARN_COLOURS[w.colour]?`<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${WARN_COLOURS[w.colour]};margin-right:6px;flex-shrink:0"></span>`:'';
            return `<div style="${i<relevant.length-1?'margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid rgba(230,57,70,.2)':''}">
            <div style="display:flex;align-items:baseline;gap:0"><div style="font-size:.88rem;font-weight:700;color:var(--white)">${dot}${escHtml(plain(w.title))}</div></div>
            <div style="font-size:.8rem;color:var(--muted);margin-top:2px">${escHtml(plain(w.description))}</div>
            ${timeStr?`<div style="font-size:.85rem;color:var(--teal);margin-top:3px;font-weight:600">${escHtml(timeStr)}</div>`:''}
          </div>`;
          }).join('')}
        </div>`;
    } else {
      warningsBlock=`<div style="display:flex;align-items:center;gap:6px;font-size:.8rem;
        color:var(--success);margin-bottom:10px">✓ No Met Éireann warnings currently in effect</div>`;
    }
  }

  // ── HEADER + FOOTER ──────────────────────────────────────────
  // race is null off-season (no future race on the calendar at all) — the
  // subtitle line below says so honestly instead of formatting raceDate's
  // own now-fallback as if today/right-now were an actual start time.
  const raceDateStr=raceDate.toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Dublin'});
  const raceLabel=race?race.label:'No Race Scheduled';
  const raceTimeStr=raceDate.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
  const providerLabel=wx._source==='met-eireann'?'Met Éireann':'Open-Meteo';
  // getNextRaceForWeather() isn't fleet-scoped at all — a boat racing in
  // the second of two same-day races could otherwise read the first
  // race's forecast/start-time as their own with no signal anything's
  // off. Applies regardless of FEAT.livePortWeather — this is about the
  // forecast resolution itself, not the live-station feature.
  const sameDayRaces=race?getRacesForDay(race.date):[];
  const sameDayNote=sameDayRaces.length>1
    ?`<div style="font-size:.85rem;color:var(--muted);margin-top:4px">
        +${sameDayRaces.length-1} more race${sameDayRaces.length>2?'s':''} today — showing conditions for ${escHtml(raceLabel)}</div>`
    :'';

  body.innerHTML=`
    <div style="margin-bottom:16px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.15rem;font-weight:700;
        color:var(--white)">${raceLabel}</div>
      <div style="font-size:.85rem;color:var(--muted)">${race?raceDateStr+' · start '+raceTimeStr:'No race on the calendar — showing current conditions'}</div>
      ${sameDayNote}
    </div>
    ${FEAT.livePortWeather?sectionHeader('📡','Current Conditions · Port of Galway')+liveBlock:''}
    ${showForecast?(FEAT.livePortWeather?sectionHeader('📅','Forecast'):'')+windBlock+condBlock
      :raceTooFar?`<div style="text-align:center;padding:16px 20px;color:var(--muted);font-size:.82rem">
        📅 Next race is ${Math.round(hoursToRace/24)} days away — come back closer to the day for the forecast</div>`
      :(FEAT.livePortWeather?`<div style="text-align:center;padding:16px 20px;color:var(--muted);font-size:.82rem">
        📅 Forecast will appear once your next race is within 48 hours</div>`:'')}
    ${tidesBlock}
    ${warningsBlock}
    <div style="padding:6px 0 2px;font-size:.85rem;color:var(--muted)">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px">
        <span style="font-weight:600;color:var(--muted)">Model: ${wx._model||providerLabel}</span>
        <button onclick="localStorage.removeItem('__race_weather_v3__');localStorage.removeItem('__race_tides__');localStorage.removeItem('__port_weather_v1__');loadRaceWeather()"
          style="font-size:.8rem;color:var(--teal);background:transparent;border:none;
          cursor:pointer;font-family:inherit;padding:0">↺ Refresh</button>
      </div>
      <div>${wx._fetchedAt?'Fetched '+new Date(wx._fetchedAt).toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'})+' · ':''}\
${providerLabel}${tides?' · '+tideSource:''}</div>
    </div>`;
}

// ════════════════════════════════════════════════════════════
// SELF-PAY — crew member pays their own fee independently
// Flow: Pick Boat → Pick Yourself → Pay → Done (no PIN required)
// ════════════════════════════════════════════════════════════

// ── DB helpers ────────────────────────────────────────────────
async function sbSaveSelfPayment(data){
  return sbFetch('/rest/v1/self_payments',{
    method:'POST',
    headers:{...SBH,'Prefer':'return=minimal,resolution=ignore-duplicates'},
    body:JSON.stringify(data)
  });
}
async function sbLoadSelfPayments(boatId,raceKeyVal,raceDateVal){
  const col=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?'race_date':'race_key';
  const val=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?raceDateVal:raceKeyVal;
  return sbFetch('/rest/v1/self_payments?boat_id=eq.'+encodeURIComponent(boatId)+'&'+col+'=eq.'+encodeURIComponent(val));
}
async function sbLoadAllBoatPayments(boatId){
  return sbFetch('/rest/v1/self_payments?boat_id=eq.'+encodeURIComponent(boatId)+'&order=race_date.desc');
}
async function sbLoadAllBoatRacePayments(boatId){
  return sbFetch('/rest/v1/race_payments?boat_id=eq.'+encodeURIComponent(boatId)+'&order=race_date.desc');
}
async function sbLoadBoatRegistrations(boatId){
  const today=new Date().toISOString().split('T')[0];
  return sbFetch('/rest/v1/registrations?boat_id=eq.'+encodeURIComponent(boatId)+'&race_date=lt.'+today+'&order=race_date.desc&limit=52');
}

// ── State ─────────────────────────────────────────────────────
let selfPayState={step:0,race:null,boatId:null,boat:null,loadedCrew:[],crewId:null,person:null,confirmedMethod:null,history:null};

function openSelfPayPanel(){
  selfPayState={step:0,race:getNextRace(),boatId:null,boat:null,loadedCrew:[],crewId:null,person:null,confirmedMethod:null};
  renderSelfPayPanel();
  openPanel('selfPayPanel');
}

function spSelectRace(idx){
  const race=spRecentRaces()[parseInt(idx)];
  if(race) selfPayState.race=race;
  const body=document.getElementById('selfPayBody');
  if(body) body.innerHTML=spStep0();
}

function spRecentRaces(){
  const now=new Date();
  const fourWeeksAgo=new Date(now.getTime()-28*24*3600*1000);
  return allRaces.filter(r=>r.date>=fourWeeksAgo).slice(0,12);
}

function selfPayBack(){
  if(selfPayState.step===4){closePanel('selfPayPanel');return;}
  if(selfPayState.step===3){
    // Return to history so they can see the updated record
    selfPayState.step='history';
    selfPayState.history=null; // force reload
    spPickCrew(selfPayState.crewId); // re-fetch and re-render
    return;
  }
  if(selfPayState.step<=0){closePanel('selfPayPanel');return;}
  if(selfPayState.step==='guest'){selfPayState.step=1;renderSelfPayPanel();return;}
  if(selfPayState.step===2){selfPayState.step='history';renderSelfPayPanel();return;}
  if(selfPayState.step==='history'){selfPayState.step=1;selfPayState.crewId=null;selfPayState.person=null;selfPayState.history=null;renderSelfPayPanel();return;}
  selfPayState.step--;
  if(selfPayState.step===0){selfPayState.boatId=null;selfPayState.boat=null;}
  renderSelfPayPanel();
}

function renderSelfPayPanel(){
  const body=document.getElementById('selfPayBody');
  const titleEl=document.getElementById('selfPayTitle');
  if(!body) return;
  const titles={0:'💰 Pay My Fee',1:'👤 Who Are You?','guest':'🙋 Add Guest','history':'📋 My Race Record',2:'💳 Pay Your Fee',3:'✅ Recorded!'};
  if(titleEl) titleEl.textContent=titles[selfPayState.step]||'💰 Pay My Fee';
  if(selfPayState.step===0) body.innerHTML=spStep0();
  else if(selfPayState.step===1) body.innerHTML=spStep1();
  else if(selfPayState.step==='guest') body.innerHTML=spGuestForm();
  else if(selfPayState.step==='history') renderSpHistory(body);
  else if(selfPayState.step===2) body.innerHTML=spStep2();
  else if(selfPayState.step===3) body.innerHTML=spStep3();
}

// ── Step 0: Pick Boat ─────────────────────────────────────────
function spStep0(){
  const race=selfPayState.race;
  const raceLabel=race?race.label:'the next race';
  const recent=spRecentRaces();
  const selIdx=race?recent.findIndex(r=>r.label===race.label):0;
  const raceSelector=recent.length>1?`
    <div style="margin-bottom:16px">
      <div style="font-size:.85rem;color:var(--teal);text-transform:uppercase;letter-spacing:.1em;font-weight:700;margin-bottom:4px">Race</div>
      <select onchange="spSelectRace(this.value)"
        style="width:100%;background:var(--navy);border:1px solid var(--border);border-radius:10px;
        color:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:700;
        padding:9px 12px;cursor:pointer;outline:none">
        ${recent.map((r,i)=>`<option value="${i}"${i===selIdx?' selected':''} style="background:#0d1f3c;color:#fff">${r.label}</option>`).join('')}
      </select>
    </div>`:'';
  let html=raceSelector+`<div style="font-size:.85rem;color:var(--muted);margin-bottom:16px;text-align:center">
    Select your boat to pay your fee for<br><strong style="color:var(--teal)">${raceLabel}</strong>
  </div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">`;
  boats.forEach(b=>{
    html+=`<button onclick="spPickBoat('${b.id}')"
      style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;
      padding:18px 8px;border-radius:14px;background:var(--card);border:2px solid var(--border);
      cursor:pointer">
      <span style="font-size:2.2rem">${b.icon||'⛵'}</span>
      <span style="font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;
        color:var(--white);letter-spacing:.03em;text-align:center">${b.name}</span>
    </button>`;
  });
  return html+'</div>';
}

async function spPickBoat(boatId){
  const b=boats.find(x=>x.id===boatId);
  if(!b) return;
  selfPayState.boatId=boatId;
  selfPayState.boat=b;
  selfPayState.step=1;
  // Start fetching crew straight away — show loading state
  const body=document.getElementById('selfPayBody');
  const titleEl=document.getElementById('selfPayTitle');
  if(titleEl) titleEl.textContent='👤 Who Are You?';
  if(body) body.innerHTML=`<div style="text-align:center;padding:40px;color:var(--muted);font-size:.9rem">Loading crew…</div>`;
  const crewList=await sbLoadCrew(boatId);
  // Guests are one-off — don't show past guests in the picker, only the +Guest button
  selfPayState.loadedCrew=(crewList||[]).filter(p=>!p.isGuest);
  // Guard: user may have navigated away
  if(selfPayState.step===1&&document.getElementById('selfPayPanel')?.classList.contains('open')){
    if(body) body.innerHTML=spStep1();
  }
}

// ── Step 1: Pick yourself from roster ────────────────────────
function spStep1(){
  const b=selfPayState.boat;
  const crewList=selfPayState.loadedCrew;
  const guestBtn=`<button onclick="spShowGuestForm()"
    style="width:100%;display:flex;align-items:center;gap:12px;padding:13px;
    border-radius:12px;background:transparent;border:1px dashed var(--border);
    cursor:pointer;margin-bottom:${crewList.length?'12px':'8px'};text-align:left;color:var(--muted)">
    <div style="width:38px;height:38px;border-radius:50%;flex-shrink:0;display:flex;
      align-items:center;justify-content:center;font-size:1.1rem;background:rgba(255,255,255,.04)">🙋</div>
    <div style="flex:1;font-weight:700;font-size:.95rem">Not listed? Add as guest</div>
  </button>`;
  let html;
  if(!crewList.length){
    html=`<div style="text-align:center;padding:20px 20px 32px;color:var(--muted)">
      No crew registered for <strong style="color:var(--white)">${b.name}</strong> yet.<br><br>
      Ask the skipper to add you to the crew roster, or add yourself as a guest below.
    </div>`+guestBtn;
  } else {
    html=`<div style="font-size:.85rem;color:var(--muted);margin-bottom:16px;text-align:center">
    Tap your name on the <strong style="color:var(--white)">${b.name}</strong> crew list
  </div>`+guestBtn;
  }
  crewList.forEach(p=>{
    const amt=FEES[p.type]||0;
    const typeLabel=p.type==='full'?'Member':p.type==='crew'?'Crew Member':p.type==='student'?'Student':p.type==='visitor'?'Visitor':'Junior';
    html+=`<button onclick="spPickCrew('${p.id}')"
      style="width:100%;display:flex;align-items:center;gap:12px;padding:13px;
      border-radius:12px;background:var(--card);border:1px solid var(--border);
      cursor:pointer;margin-bottom:8px;text-align:left;color:var(--white)">
      <div class="cc-avatar" style="width:38px;height:38px;font-size:.85rem;flex-shrink:0">${ini(p)}</div>
      <div style="flex:1">
        <div style="font-weight:700;font-size:.95rem;color:var(--white)">${p.first} ${p.last}</div>
        <div style="font-size:.85rem;color:var(--muted)">${typeLabel}</div>
      </div>
      ${amt>0
        ?`<span style="font-family:'Barlow Condensed',sans-serif;font-size:1.3rem;font-weight:800;color:var(--teal)">€${amt}</span>`
        :`<span style="font-size:.85rem;color:var(--success);font-weight:600">Free</span>`}
    </button>`;
  });
  return html;
}

// ── Guest: name-only, one-off crew row not shown on the regular roster ──
function spShowGuestForm(){
  selfPayState.step='guest';
  renderSelfPayPanel();
  setTimeout(()=>document.getElementById('sp-guest-name')?.focus(),50);
}
function spGuestForm(){
  const b=selfPayState.boat;
  return `<div style="font-size:.85rem;color:var(--muted);margin-bottom:16px;text-align:center">
    Recording a guest crew on <strong style="color:var(--white)">${b.name}</strong> — not added to the regular roster
  </div>
  <input id="sp-guest-name" type="text" placeholder="Guest's name" autocomplete="off"
    style="width:100%;box-sizing:border-box;background:var(--card);border:1px solid var(--border);
    border-radius:10px;color:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:1rem;
    font-weight:700;padding:13px;margin-bottom:10px;outline:none"
    onkeydown="if(event.key==='Enter')spSubmitGuest()">
  <div style="font-size:.85rem;color:var(--teal);text-transform:uppercase;letter-spacing:.1em;font-weight:700;margin-bottom:4px">Fee category</div>
  <select id="sp-guest-type"
    style="width:100%;background:var(--navy);border:1px solid var(--border);border-radius:10px;
    color:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:700;
    padding:9px 12px;margin-bottom:14px;outline:none">
    <option value="full" style="background:#0d1f3c;color:#fff">Full Member — €${FEES.full}</option>
    <option value="crew" style="background:#0d1f3c;color:#fff">Crew Member — €${FEES.crew}</option>
    <option value="student" style="background:#0d1f3c;color:#fff">Student — €${FEES.student}</option>
    <option value="visitor" selected style="background:#0d1f3c;color:#fff">Visitor — €${FEES.visitor}</option>
    <option value="kid" style="background:#0d1f3c;color:#fff">Junior — Free</option>
  </select>
  <button class="btn btn-primary" style="width:100%;padding:13px" onclick="spSubmitGuest()">Continue →</button>`;
}
async function spSubmitGuest(){
  const input=document.getElementById('sp-guest-name');
  const name=(input?.value||'').trim();
  if(!name){toast('Enter a name');return;}
  const type=document.getElementById('sp-guest-type')?.value||'visitor';
  const parts=name.split(/\s+/);
  const first=parts[0], last=parts.slice(1).join(' ');
  const guest={id:newCrewId(),first,last,type,isGuest:true,joinYear:null,outings:0,phone:'',selected:false};
  const result=await sbUpsertCrew(selfPayState.boatId,guest);
  if(result===null||(result&&result._err)){
    toast('⚠ Could not save guest — check connection');
    return;
  }
  selfPayState.loadedCrew.push(guest);
  spPickCrew(guest.id);
}

async function spPickCrew(crewId){
  const p=selfPayState.loadedCrew.find(x=>x.id===crewId);
  if(!p) return;
  selfPayState.crewId=crewId;
  selfPayState.person=p;
  selfPayState.step='history';
  selfPayState.history=null;
  renderSelfPayPanel(); // show loading state immediately
  // Load history in parallel
  const [attendees, selfPays, racePays] = await Promise.all([
    sbFetch('/rest/v1/race_attendees?crew_id=eq.'+encodeURIComponent(crewId)+'&order=race_date.desc&limit=52'),
    sbFetch('/rest/v1/self_payments?crew_id=eq.'+encodeURIComponent(crewId)+'&order=race_date.desc&limit=52'),
    sbFetch('/rest/v1/race_payments?crew_id=eq.'+encodeURIComponent(crewId)+'&order=race_date.desc&limit=52')
  ]);
  selfPayState.history={ attendees:attendees||[], selfPays:selfPays||[], racePays:racePays||[] };
  if(selfPayState.step==='history'){
    const body=document.getElementById('selfPayBody');
    if(body) renderSpHistory(body);
  }
}

// ── History / personal record ─────────────────────────────────
function renderSpHistory(body){
  const p=selfPayState.person;
  const b=selfPayState.boat;
  const race=selfPayState.race||getNextRace();
  const h=selfPayState.history;

  // Header — person summary card
  const typeLabel=(p.type==='full'?'Member':p.type==='crew'?'Crew Member':p.type==='student'?'Student':p.type==='visitor'?'Visitor':'Junior')+(p.isGuest?' · Guest':'');
  const headerHtml=`<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;
    background:rgba(255,255,255,.05);border:1px solid var(--border);border-radius:12px;margin-bottom:16px">
    <div class="cc-avatar" style="width:40px;height:40px;font-size:.85rem;flex-shrink:0">${ini(p)}</div>
    <div style="flex:1">
      <div style="font-weight:800;font-size:1rem;color:var(--white)">${p.first} ${p.last}</div>
      <div style="font-size:.85rem;color:var(--muted)">${typeLabel} · ${b.name}</div>
    </div>
  </div>`;

  // Loading state
  if(!h){
    body.innerHTML=headerHtml+`<div style="text-align:center;padding:32px;color:var(--muted);font-size:.9rem">Loading your record…</div>`;
    return;
  }

  // Fees are per race DAY once migration 058 is in (SCHEMA_HAS_DAY_SCOPED_PAYMENTS):
  // one payment covers every race that day, whichever race it was recorded
  // against. Grouping by race_key here listed the second race of a two-race
  // Sunday as "Unpaid — tap to pay" after the crew member had already paid
  // for the day, inviting a second (real) Revolut/card payment. Attendance
  // stays per race; the history rolls it up to one row per day.
  const byDay=SCHEMA_HAS_DAY_SCOPED_PAYMENTS;
  const groupOf=row=>byDay?(row.race_date||row.race_key):row.race_key;

  // Build a paid set: race day (or race_key) → {method, amount, source}
  const paidMap={};
  (h.racePays||[]).forEach(rp=>{
    paidMap[groupOf(rp)]={method:rp.method||'—',amount:rp.amount||0,source:'skipper'};
  });
  (h.selfPays||[]).forEach(sp=>{
    if(!paidMap[groupOf(sp)]) paidMap[groupOf(sp)]={method:sp.method||'—',amount:sp.amount||0,source:'self'};
  });

  // Attended races — sorted newest first
  const attended=(h.attendees||[]).filter(a=>a.race_key);

  // Also include races where payment exists but no attendee record (skipper paid them directly)
  const allRaceKeys=new Set([...attended.map(groupOf),...Object.keys(paidMap)]);

  // Build unified list — one row per race day (or race), labels of that day's races joined
  const rowsFor=(list,key)=>(list||[]).filter(x=>groupOf(x)===key);
  const raceList=[...allRaceKeys].map(key=>{
    const att=rowsFor(attended,key);
    const pay=paidMap[key];
    const anyRow=att[0]||rowsFor(h.selfPays,key)[0]||rowsFor(h.racePays,key)[0]||{};
    const dateStr=anyRow.race_date||'';
    const raceNo=n=>+((n.match(/(\d+)\s*$/)||[])[1]||0);
    const names=[...new Set((att.length?att:[anyRow]).map(x=>x.race_name).filter(Boolean))].sort((x,y)=>raceNo(x)-raceNo(y));
    const label=!names.length?key:names.length===1?names[0]:names[0]+' & '+names.slice(1).map(n=>(n.match(/(\d+)\s*$/)||[])[1]||n).join(' & ');
    const date=dateStr?new Date(dateStr+'T00:00:00'):null;
    return {key,label,date,wasOnBoard:att.length>0,paid:!!pay,payMethod:pay?.method,payAmount:pay?.amount,paySource:pay?.source};
  }).sort((a,b)=>(b.date||0)-(a.date||0));

  // Stats
  const onBoardCount=raceList.filter(r=>r.wasOnBoard).length;
  const paidCount=raceList.filter(r=>r.paid).length;
  const unpaidOnBoard=raceList.filter(r=>r.wasOnBoard&&!r.paid);
  const totalPaid=raceList.reduce((s,r)=>s+(r.payAmount||0),0);

  // Stats strip
  const statsHtml=`<div style="display:flex;gap:10px;margin-bottom:16px">
    <div style="flex:1;background:rgba(255,255,255,.05);border:1px solid var(--border);border-radius:10px;padding:10px;text-align:center">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--white)">${onBoardCount}</div>
      <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700">${byDay?'Race days':'Races'}</div>
    </div>
    <div style="flex:1;background:rgba(45,198,83,.08);border:1px solid rgba(45,198,83,.2);border-radius:10px;padding:10px;text-align:center">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--success)">${paidCount}</div>
      <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700">Paid</div>
    </div>
    ${unpaidOnBoard.length?`<div style="flex:1;background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.3);border-radius:10px;padding:10px;text-align:center">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--warn)">${unpaidOnBoard.length}</div>
      <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700">Unpaid</div>
    </div>`:''}
    ${totalPaid>0?`<div style="flex:1;background:rgba(0,174,239,.08);border:1px solid rgba(0,174,239,.2);border-radius:10px;padding:10px;text-align:center">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--teal)">€${totalPaid}</div>
      <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700">Total paid</div>
    </div>`:''}
  </div>`;

  // Unpaid-on-board alert
  const alertHtml=unpaidOnBoard.length?`<div style="background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.35);
    border-radius:10px;padding:12px 14px;margin-bottom:14px;display:flex;gap:10px;align-items:flex-start">
    <span style="font-size:1.2rem;flex-shrink:0">⚠️</span>
    <div>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:800;color:var(--warn);letter-spacing:.04em;text-transform:uppercase">No payment recorded</div>
      <div style="font-size:.85rem;color:rgba(255,255,255,.65);margin-top:3px;line-height:1.45">
        You were listed on board for ${unpaidOnBoard.length} race${byDay?' day':''}${unpaidOnBoard.length>1?'s':''} with no payment found:
        <strong style="color:var(--warn)">${unpaidOnBoard.map(r=>r.label).join(', ')}</strong>
      </div>
    </div>
  </div>`:'';

  // Race history list
  const historyRows=raceList.length?raceList.map(r=>{
    const dateStr=r.date?r.date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'}):'';
    let statusHtml;
    const isUnpaidOnBoard = r.wasOnBoard && !r.paid;
    if(r.paid){
      const src=r.paySource==='skipper'?'Skipper confirmed':'Self-recorded';
      statusHtml=`<div style="text-align:right;flex-shrink:0">
        <div style="font-size:.8rem;font-weight:700;color:var(--success)">✓ Paid ${r.payAmount?'€'+r.payAmount:''}</div>
        <div style="font-size:.85rem;color:var(--muted)">${r.payMethod||''} · ${src}</div>
      </div>`;
    } else if(isUnpaidOnBoard){
      statusHtml=`<div style="text-align:right;flex-shrink:0">
        <div style="font-size:.8rem;font-weight:700;color:var(--warn)">⚠ Unpaid</div>
        <div style="font-size:.85rem;color:var(--teal)">Tap to pay →</div>
      </div>`;
    } else {
      statusHtml=`<div style="text-align:right;flex-shrink:0">
        <div style="font-size:.85rem;color:var(--success)">✓ Paid ${r.payAmount?'€'+r.payAmount:''}</div>
        <div style="font-size:.85rem;color:var(--muted)">${r.payMethod||''}</div>
      </div>`;
    }
    const rowClick=isUnpaidOnBoard?`onclick="spPayForRace('${r.key}')" style="cursor:pointer"`:'style=""';
    return `<div ${rowClick} style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06);${isUnpaidOnBoard?'background:rgba(251,191,36,.04);margin:0 -4px;padding-left:4px;padding-right:4px;border-radius:6px':''}">
      <div style="flex:1;min-width:0">
        <div style="font-size:.88rem;font-weight:700;color:${isUnpaidOnBoard?'var(--warn)':'var(--white)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(r.label)}</div>
        ${dateStr?`<div style="font-size:.85rem;color:var(--muted)">${dateStr}</div>`:''}
      </div>
      ${statusHtml}
    </div>`;
  }).join('')
  :`<div style="text-align:center;padding:24px 0;color:var(--muted);font-size:.85rem">No race history found yet.</div>`;

  // Pay now CTA for the current race
  const currentRaceKey=race?(byDay?dayDateStr(race.date):raceKey(race)):'';
  const alreadyPaid=!!paidMap[currentRaceKey];
  const payCtaHtml=race?`<div style="margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08)">
    ${alreadyPaid
      ?`<div style="text-align:center;padding:12px;border-radius:10px;background:rgba(45,198,83,.08);border:1px solid rgba(45,198,83,.2);font-size:.85rem;color:var(--success);font-weight:700">
          ✓ ${race.label} — already paid${byDay?' (fees are per race day)':''}
        </div>`
      :`<button onclick="selfPayState.step=2;renderSelfPayPanel()"
          style="width:100%;padding:13px;border-radius:10px;border:none;background:var(--teal);
          color:#fff;font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800;
          letter-spacing:.04em;cursor:pointer">Pay for ${escHtml(race.label)} →</button>`}
  </div>`:'';

  body.innerHTML = headerHtml + statsHtml + alertHtml +
    `<div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin-bottom:8px">Race History</div>`+
    `<div style="max-height:280px;overflow-y:auto;-webkit-overflow-scrolling:touch">${historyRows}</div>`+
    payCtaHtml;
}

function spPayForRace(key){
  // Resolve the race object from allRaces, or reconstruct a minimal one from the key.
  // Per-day fees: the key is a race DAY (YYYY-MM-DD) — pay against that day's first race.
  let race = /^\d{4}-\d{2}-\d{2}$/.test(key)
    ? allRaces.filter(r => dayDateStr(r.date) === key).sort((a,b)=>a.date-b.date)[0]
    : allRaces.find(r => raceKey(r) === key);
  if(!race){
    // Fallback: parse date + label from the key (YYYY-MM-DD_labelslug)
    const [datePart, ...rest] = key.split('_');
    const d = new Date(datePart + 'T00:00:00');
    const h = selfPayState.history;
    const label = (h?.attendees.find(a=>a.race_key===key)?.race_name)
                ||(h?.selfPays.find(s=>s.race_key===key)?.race_name)
                ||(h?.racePays.find(r=>r.race_key===key)?.race_name)
                ||rest.join(' ');
    race = { date: d, label };
  }
  selfPayState.race = race;
  selfPayState.step = 2;
  renderSelfPayPanel();
}

// ── Step 2: Choose payment method ────────────────────────────
function spStep2(){
  const p=selfPayState.person;
  const b=selfPayState.boat;
  const amt=FEES[p.type]||0;
  const catLabel=p.type==='full'?'Member':p.type==='crew'?'Crew Member':p.type==='student'?'Student':p.type==='visitor'?'Visitor':'Junior';
  const typeLabel=catLabel+(p.isGuest?' · Guest':'');
  const race=selfPayState.race||getNextRace();
  const raceLabel=race?race.label:'next race';

  // Summary card
  const summary=`<div style="margin-bottom:20px;padding:16px;border-radius:14px;background:var(--card);border:1px solid var(--border)">
    <div style="display:flex;align-items:center;gap:12px">
      <div class="cc-avatar" style="width:42px;height:42px;font-size:.9rem;flex-shrink:0">${ini(p)}</div>
      <div style="flex:1">
        <div style="font-weight:700;font-size:1rem;color:var(--white)">${p.first} ${p.last}</div>
        <div style="font-size:.85rem;color:var(--muted)">${typeLabel} · ${b.name} · ${raceLabel}</div>
      </div>
      ${amt>0
        ?`<span style="font-family:'Barlow Condensed',sans-serif;font-size:1.8rem;font-weight:800;color:var(--danger)">€${amt}</span>`
        :`<span style="font-size:.85rem;color:var(--success);font-weight:700">Free ✓</span>`}
    </div>
  </div>`;

  if(amt===0){
    return summary+`<div style="text-align:center;padding:10px 0">
      <div style="font-size:2.5rem;margin-bottom:10px">🎉</div>
      <div style="font-size:.85rem;color:var(--muted);margin-bottom:24px">${catLabel}s sail for free — you're all set!</div>
      <button onclick="spConfirm('Free')"
        style="width:100%;padding:14px;border-radius:12px;background:var(--teal);border:none;
        color:var(--navy-dark);font-family:'Barlow Condensed',sans-serif;font-size:1rem;
        font-weight:800;letter-spacing:.04em;cursor:pointer">OK, got it ✓</button>
    </div>`;
  }

  const stripeLink=getStripeLink(p.type);
  const btnBase='width:100%;display:flex;align-items:center;gap:14px;padding:16px;border-radius:12px;cursor:pointer;margin-bottom:10px;text-align:left';

  const cardBtn=stripeLink
    ?`<button onclick="spDoCard()"
        style="${btnBase};background:rgba(0,174,239,.1);border:1px solid rgba(0,174,239,.35);color:var(--teal)">
        <span style="font-size:1.6rem">💳</span>
        <div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800">Pay Online</div>
          <div style="font-size:.85rem;opacity:.8">Card, Apple Pay or Revolut · €${amt}</div>
        </div>
      </button>`
    :`<button disabled style="${btnBase};background:transparent;border:1px dashed rgba(255,255,255,.12);color:var(--muted);opacity:.4;cursor:default">
        <span style="font-size:1.6rem">💳</span>
        <div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800">Card</div>
          <div style="font-size:.85rem">Not configured — ask skipper</div>
        </div>
      </button>`;

  const cashBtn=`<button onclick="spConfirm('Cash')"
      style="${btnBase};background:rgba(45,198,83,.12);border:1px solid rgba(45,198,83,.4);color:var(--success)">
      <span style="font-size:1.6rem">💵</span>
      <div>
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800">Pay Cash</div>
        <div style="font-size:.85rem;opacity:.8">I'll hand €${amt} to the skipper</div>
      </div>
    </button>`;

  return summary+
    `<div style="font-size:.82rem;color:var(--muted);margin-bottom:14px;text-align:center">How would you like to pay?</div>`+
    cardBtn+cashBtn;
}

// ── Payment action helpers ────────────────────────────────────
function spDoCard(){
  const p=selfPayState.person;
  const b=selfPayState.boat;
  const race=selfPayState.race||getNextRace();
  // Save context so Stripe success redirect can auto-confirm without user tap
  if(race&&b&&p){
    try{ sessionStorage.setItem('sp_pending',JSON.stringify({
      boatId:b.id, crewId:p.id, personType:p.type,
      raceKey:raceKey(race), raceName:race.label,
      raceDate:race.date.toISOString().split('T')[0],
      amount:FEES[p.type]||0
    })); }catch(e){}
  }
  // Navigate in same tab so Stripe success_url redirect returns to this app
  window.location.href=stripeLinkWithRef(getStripeLink(p.type),b&&b.id,p&&p.id,race?raceKey(race):'',race?race.label:'');
}

async function spConfirm(method){
  const p=selfPayState.person;
  const b=selfPayState.boat;
  const race=selfPayState.race||getNextRace();
  if(!race){toast('No upcoming race found');return;}
  const record={
    boat_id:b.id,
    crew_id:p.id,
    race_key:raceKey(race),
    race_name:race.label,
    race_date:race.date.toISOString().split('T')[0],
    method,
    amount:FEES[p.type]||0
  };
  await sbSaveSelfPayment(record);   // duplicate = already recorded, that's fine
  // Self-paying implies you were on the boat — mark attendance too (ignore-duplicates, so re-confirming is harmless)
  sbUpsertRaceAttendee(b.id,record.race_key,record.race_name,record.race_date,p.id)
    .then(r=>{if(r?._err) console.error('race_attendees upsert failed',r._err);});
  selfPayState.confirmedMethod=method;
  selfPayState.step=3;
  renderSelfPayPanel();
}

// ── Step 3: Success ───────────────────────────────────────────
function spStep3(){
  const p=selfPayState.person;
  const b=selfPayState.boat;
  const race=selfPayState.race||getNextRace();
  const method=selfPayState.confirmedMethod||'';
  const amt=FEES[p.type]||0;
  const icon=method==='Revolut'?'💜':method==='Card'?'💳':method==='Cash'?'💵':'🎉';
  return `<div style="text-align:center;padding:30px 0">
    <div style="font-size:3.5rem;margin-bottom:12px">${icon}</div>
    <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;margin-bottom:8px">
      ${method==='Free'?'Enjoy the race!':'Payment recorded!'}
    </div>
    <div style="font-size:.85rem;color:var(--muted);margin-bottom:4px">${p.first} ${p.last} · ${b.name}</div>
    ${amt>0?`<div style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:700;color:var(--success);margin-bottom:4px">€${amt} · ${method}</div>`:''}
    <div style="font-size:.85rem;color:var(--muted);margin-bottom:24px">${race?race.label:''}</div>
    <div style="padding:14px;border-radius:12px;background:rgba(45,198,83,.08);border:1px solid rgba(45,198,83,.25);
      font-size:.82rem;color:var(--success);margin-bottom:24px;text-align:left">
      ✓ Your payment has been recorded.<br>Your skipper will see it when they open Race Fees.
    </div>
    <button onclick="closePanel('selfPayPanel')"
      style="width:100%;padding:14px;border-radius:12px;background:var(--card);border:1px solid var(--border);
      color:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:1rem;
      font-weight:800;letter-spacing:.04em;cursor:pointer">Done ✓</button>
  </div>`;
}

// ═══════════════════════════════════════════════════════════════
// RNLI CONTRIBUTIONS — crew-level, no login required. GBSC only
// (FEAT.rnli + SCHEMA_HAS_RNLI). Deliberately no boat/crew picker, unlike
// self-pay above — this isn't tied to fee accounting, just tap an amount
// and give. Card (which includes Revolut Pay since 2026-11-05) reuses the
// club's existing Stripe account via the same create-bulk-checkout function
// race-fee bulk-pay already uses — a single "RNLI Contribution" line
// item, no boat/race context required.
// ═══════════════════════════════════════════════════════════════
let rnliState={step:'amount',amount:0};
const RNLI_PRESETS=[20,50,100];

function openRnliPanel(){
  // Belt-and-braces: FEAT_TILE_MAP's generic show/hide only reads FEAT.rnli,
  // not SCHEMA_HAS_RNLI — so if the flag is ever toggled on before migration
  // 061 is applied (it's an operator-visible Features checkbox, not just an
  // internal flag), the tile itself could show early. Bail here rather than
  // walk someone through "confirm your gift" only to have the write 404.
  if(!SCHEMA_HAS_RNLI){ toast('RNLI giving isn\'t set up yet — check back soon'); return; }
  rnliState={step:'amount',amount:0};
  renderRnliPanel();
  openPanel('rnliPanel');
}
function rnliBack(){
  if(rnliState.step==='pay'){ rnliState.step='amount'; renderRnliPanel(); }
  else { closePanel('rnliPanel'); }
}
function renderRnliPanel(){
  // The two "asking" steps carry the real RNLI mark; done is a
  // process-state screen where the distinct emoji is more useful at a
  // glance than the brand mark would be.
  const rnliLogo='<img src="logos/rnli-flag.svg" alt="" style="height:1.1em;width:auto;vertical-align:-2px;margin-right:6px;border-radius:1px">';
  const titles={amount:rnliLogo+'RNLI Fundraiser',pay:rnliLogo+'RNLI Fundraiser',done:'✅ Thank You'};
  const t=document.getElementById('rnliTitle'); if(t) t.innerHTML=titles[rnliState.step]||(rnliLogo+'RNLI Fundraiser');
  const body=document.getElementById('rnliBody'); if(!body) return;
  if(rnliState.step==='amount') body.innerHTML=rnliRenderAmount();
  else if(rnliState.step==='pay') body.innerHTML=rnliRenderPay();
  else if(rnliState.step==='done') body.innerHTML=rnliRenderDone();
}

function rnliRenderAmount(){
  const presetBtns=RNLI_PRESETS.map(n=>
    `<button onclick="rnliChooseAmount(${n})" style="padding:16px 4px;border-radius:12px;
      background:rgba(0,174,239,.1);border:1px solid rgba(0,174,239,.3);color:var(--teal);
      font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:800;cursor:pointer">€${n}</button>`
  ).join('');
  return `
    <div style="text-align:center;padding:10px 0 20px">
      <img src="logos/rnli-flag.svg" alt="RNLI" style="height:56px;width:auto;margin-bottom:12px;border-radius:3px;box-shadow:0 2px 10px rgba(0,0,0,.25)">
      <div style="font-size:.85rem;color:var(--muted);line-height:1.5">
        GBSC's annual fundraiser for the RNLI. This year's donations go directly to the
        <strong style="color:var(--white)">Aran Islands Lifeboat</strong> — in recognition of the
        vital work they do, and with real appreciation from our club for their volunteer crew.
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:14px">${presetBtns}</div>
    <div style="display:flex;gap:8px;align-items:center">
      <input id="rnli-custom-amount" type="number" min="1" step="1" placeholder="Other amount (€)"
        style="flex:1;background:var(--navy-input);border:1px solid var(--border);border-radius:10px;
        color:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:1rem;padding:12px;
        outline:none" onkeydown="if(event.key==='Enter')rnliSubmitCustomAmount()">
      <button onclick="rnliSubmitCustomAmount()" style="padding:12px 18px;border-radius:10px;
        background:var(--teal);border:none;color:var(--navy-dark);font-family:'Barlow Condensed',sans-serif;
        font-size:.95rem;font-weight:800;cursor:pointer">Give</button>
    </div>`;
}
function rnliChooseAmount(n){
  rnliState.amount=n;
  rnliState.step='pay';
  renderRnliPanel();
}
function rnliSubmitCustomAmount(){
  const el=document.getElementById('rnli-custom-amount');
  const n=parseInt(el?.value,10);
  if(!n||n<=0){ toast('Enter an amount first'); return; }
  rnliChooseAmount(n);
}

function rnliRenderPay(){
  const amt=rnliState.amount;
  const cardBtn=hasAnyStripeLink()
    ?`<button onclick="rnliDoCard()" style="width:100%;display:flex;align-items:center;gap:14px;
        padding:16px;border-radius:12px;background:rgba(0,174,239,.1);border:1px solid rgba(0,174,239,.35);
        color:var(--teal);cursor:pointer;text-align:left">
        <span style="font-size:1.6rem">💳</span>
        <div><div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800">Give Online</div>
        <div style="font-size:.85rem;opacity:.8">Card, Apple Pay or Revolut · €${amt}</div></div></button>`
    :`<button disabled style="width:100%;display:flex;align-items:center;gap:14px;padding:16px;border-radius:12px;
        background:transparent;border:1px dashed rgba(255,255,255,.12);color:var(--muted);opacity:.4;
        cursor:default;text-align:left">
        <span style="font-size:1.6rem">💳</span>
        <div><div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800">Card</div>
        <div style="font-size:.85rem">Not configured yet</div></div></button>`;
  return `
    <div style="text-align:center;margin-bottom:20px;padding:16px;border-radius:14px;background:var(--card);border:1px solid var(--border)">
      <div style="font-size:.85rem;color:var(--muted);margin-bottom:4px">Giving to the RNLI</div>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:2rem;font-weight:800;color:var(--white)">€${amt}</div>
    </div>
    ${cardBtn}`;
}

async function rnliConfirm(method,paymentRef){
  await sbSaveRnliContribution({
    amount:rnliState.amount, method,
    boat_id:currentBoat?currentBoat.id:null,
    payment_ref:paymentRef||null
  });
  rnliState.step='done';
  renderRnliPanel();
  rnliRefreshTotals();
}
function rnliRenderDone(){
  return `<div style="text-align:center;padding:30px 0">
    <div style="font-size:3.5rem;margin-bottom:12px">⚓</div>
    <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;margin-bottom:8px">Thank you!</div>
    <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:700;color:var(--success);margin-bottom:24px">€${rnliState.amount} to the RNLI</div>
    <button onclick="closePanel('rnliPanel')" style="width:100%;padding:14px;border-radius:12px;background:var(--card);
      border:1px solid var(--border);color:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:1rem;
      font-weight:800;letter-spacing:.04em;cursor:pointer">Done ✓</button>
  </div>`;
}

async function rnliDoCard(){
  const amt=rnliState.amount;
  const paymentRef=newCrewId(); // reuse the existing UUID helper — generic v4 generator
  const pending={amount:amt,paymentRef,boatId:currentBoat?currentBoat.id:null};
  try{ sessionStorage.setItem('rnli_pending',JSON.stringify(pending)); }catch(e){}
  toast('⏳ Opening Stripe Checkout…');
  try{
    const origin=window.location.origin;
    // Reuses the existing bulk-checkout function as-is — it already treats
    // boatId/raceKey as optional and accepts an arbitrary item list, so a
    // single "RNLI Contribution" line item with no race context needs no
    // new backend code at all.
    const r=await fetch(_clubFnUrl('create-bulk-checkout'),{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        items:[{name:'RNLI Contribution',amount_cents:amt*100,quantity:1}],
        returnUrl:`${origin}/?stripe_success=1&rnli_ref=${encodeURIComponent(paymentRef)}`,
        cancelUrl:origin+'/',
        paymentRef,
        description:'RNLI Contribution',
        kind:'rnli', boatId:currentBoat?currentBoat.id:undefined
      })
    });
    const data=await r.json().catch(()=>({}));
    if(!r.ok||!data.url){
      sessionStorage.removeItem('rnli_pending');
      toast('⚠ Stripe error: '+(data.error||('HTTP '+r.status)));
      return;
    }
    window.location.href=data.url;
  }catch(e){
    sessionStorage.removeItem('rnli_pending');
    toast('⚠ Could not reach payment service');
    console.error('rnliDoCard',e);
  }
}

async function sbSaveRnliContribution(fields){
  return sbFetch('/rest/v1/rnli_contributions',{
    method:'POST',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify(fields)
  });
}
async function sbLoadRnliTotal(){
  const r=await sbFetch('/rest/v1/rnli_contributions?select=amount');
  if(!Array.isArray(r)) return 0;
  return r.reduce((a,row)=>a+(row.amount||0),0);
}
async function rnliRefreshTotals(){
  if(!FEAT.rnli||!SCHEMA_HAS_RNLI) return;
  // Displayed total = credible starting base (rnli_base_amount, real money
  // already raised outside this app) + the real per-gift ledger sum.
  // clubSettings.rnli_base_amount defaults to 0 until 062 is applied, so
  // this degrades to ledger-only with no code change needed once it is.
  const total=await sbLoadRnliTotal()+(clubSettings.rnli_base_amount||0);
  const label='€'+total+' raised';
  ['rnli-total-pub','rnli-total-sk','rnli-total-ro'].forEach(id=>{
    const el=document.getElementById(id);
    if(el) el.textContent=label;
  });
}

// ── Share payment link / QR (for whole crew) ─────────────────
function openSharePayLink(){
  const sel=roster.filter(p=>p.selected);
  if(!sel.length){toast('No crew selected');return;}
  const tot=sel.filter(p=>!p.paid).reduce((a,p)=>a+fee(p),0);
  if(!tot){toast('All crew already paid ✓');return;}
  const data={
    boat:currentBoat.name,
    race:selectedRace?selectedRace.label:'Race',
    // b/k/i let the pay page tag each Stripe link for the webhook (stripeLinkWithRef)
    b:currentBoat.id, k:selectedRace?raceKey(selectedRace):'',
    crew:sel.filter(p=>!p.paid).map(p=>({n:p.first+' '+p.last,t:p.type,a:fee(p),i:p.id}))
  };
  // base64url: no +/= chars — iOS truncates URLs at '='
  const encoded=btoa(unescape(encodeURIComponent(JSON.stringify(data))))
    .replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
  const link=window.location.href.split('#')[0]+'#pay/'+encoded;
  document.getElementById('shareLinkBox').textContent=link;
  const qrUrl='https://api.qrserver.com/v1/create-qr-code/?size=200x200&data='+encodeURIComponent(link);
  document.getElementById('shareQR').innerHTML=
    '<img src="'+qrUrl+'" style="width:180px;height:180px;border-radius:8px;" alt="QR Code">'+
    '<div style="margin-top:8px;font-size:.85rem;color:#333;font-family:Barlow Condensed,sans-serif;font-weight:700">'+
    currentBoat.name+' · €'+tot+' outstanding</div>';
  document.getElementById('shareSheet').classList.add('open');
}
function copyShareLink(){
  const link=document.getElementById('shareLinkBox').textContent;
  navigator.clipboard.writeText(link).then(()=>toast('Link copied ✓')).catch(()=>{
    const ta=document.createElement('textarea');ta.value=link;document.body.appendChild(ta);
    ta.select();document.execCommand('copy');document.body.removeChild(ta);toast('Link copied ✓');
  });
}
function shareToWhatsApp(){
  const link=document.getElementById('shareLinkBox').textContent;
  const race=selectedRace?selectedRace.label:'this race';
  const boat=currentBoat?currentBoat.name:'our boat';
  const msg=`Hi all — racing fees for ${race} on ${boat}. Tap the link, find your name and pay your share 👇\n\n${link}`;
  window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank');
}

// ── LEGACY stubs — kept so any old HTML refs don't break ──────
function openCollectSheet(){ openRaceFeesPanel(); }
function markAllCash(){ rfMarkAllCash(); }

function markPaidCollect(id,method){
  const p=roster.find(r=>r.id===id); if(!p)return;
  p.paid=true; p.payMethod=method; p.payNote='';
  renderCrew();
  // Refresh the row in the collect sheet
  const row=document.getElementById('cr-'+id);
  if(row){
    row.style.transition='background .3s';
    row.style.background='rgba(45,198,83,.06)';
    row.innerHTML=
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:4px 0">'+
        '<div style="display:flex;align-items:center;gap:8px">'+
          '<div class="cc-avatar" style="width:30px;height:30px;font-size:.8rem">'+ini(p)+'</div>'+
          '<div><div style="font-size:.88rem;font-weight:600">'+p.first+' '+p.last+'</div>'+
          '<div style="font-size:.8rem;color:var(--success)">✓ '+method+'</div></div>'+
        '</div>'+
        '<span style="font-family:Barlow Condensed,sans-serif;font-weight:800;color:var(--success)">€'+fee(p)+'</span>'+
      '</div>';
  }
  toast(p.first+' — '+method+' ✓');
}

function unpayCrewCollect(id){
  const p=roster.find(r=>r.id===id); if(!p)return;
  p.paid=false; p.payMethod=''; p.payNote='';
  renderCrew();
  openCollectSheet(); // re-render sheet
}

function markAllCash(){
  const sel=roster.filter(p=>p.selected&&!p.paid);
  if(!sel.length){toast('All already paid ✓');closeSheet('collectSheet');return;}
  sel.forEach(p=>{p.paid=true;p.payMethod='Cash';p.payNote='Bulk';});
  renderCrew();
  openCollectSheet();
  toast('All '+sel.length+' marked Cash ✓');
}

// ── Individual pay method sheet (kept for edge cases) ─────────
function openPNSheet(id,preset){
  const p=roster.find(r=>r.id===id);if(!p)return;
  pnId=id;pnMethod=preset||null;
  document.getElementById('pn-name').textContent=p.first+' '+p.last;
  document.getElementById('pn-note').value='';
  document.querySelectorAll('.pm-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('pn-stripe-link').style.display='none';
  if(preset){
    const btn=document.getElementById('pm-'+preset.toLowerCase().replace(/\s.*/,''));
    if(btn){btn.classList.add('active');showPayMethodExtras(preset,p);}
  }
  document.getElementById('pnSheet').classList.add('open');
}
function pickMethod(btn,m){
  pnMethod=m;
  document.querySelectorAll('.pm-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  const p=roster.find(r=>r.id===pnId);
  showPayMethodExtras(m,p);
}
function isMobile(){
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}
// Normalise a phone number to the digits-only format wa.me expects
// Handles +353…, 00353…, 087… (Irish local) formats
function fmtWaPhone(ph){
  let d=ph.replace(/[^\d+]/g,'');          // strip spaces, dashes, brackets
  if(d.startsWith('+')) d=d.slice(1);       // +353… → 353…
  else if(d.startsWith('00')) d=d.slice(2); // 00353… → 353…
  else if(d.startsWith('0')) d='353'+d.slice(1); // 087… → 353 87…
  return d;
}
function showPayMethodExtras(m,p){
  const stripeDiv=document.getElementById('pn-stripe-link');
  stripeDiv.style.display='none';
  if(m==='Card/Apple/Google'){
    stripeDiv.style.display='block';
  }
}
function confirmPayNote(){
  if(!pnId)return;if(!pnMethod){toast('Select payment method');return;}
  const p=roster.find(r=>r.id===pnId);if(!p)return;
  p.paid=true;p.payMethod=pnMethod;p.payNote=document.getElementById('pn-note').value.trim();
  closeSheet('pnSheet');renderCrew();
  // Refresh collect sheet row if open
  const cr=document.getElementById('cr-'+p.id);
  if(cr) markPaidCollect(p.id, pnMethod);
  else toast(p.first+' — '+pnMethod+' ✓');
}

// ── Stripe QR modal (no-phone fallback in Collect Payments) ──
function showStripeQR(firstName, stripeLink, amt){
  const existing=document.getElementById('_stripeQROverlay');
  if(existing) existing.remove();
  const qrUrl='https://api.qrserver.com/v1/create-qr-code/?size=220x220&data='+encodeURIComponent(stripeLink);
  const el=document.createElement('div');
  el.id='_stripeQROverlay';
  el.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:500;display:flex;align-items:center;justify-content:center;padding:24px;';
  el.innerHTML=`
    <div style="background:#112240;border:1px solid rgba(0,180,216,.3);border-radius:16px;padding:24px;max-width:300px;width:100%;text-align:center;">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:800;color:#f0f4f8;margin-bottom:4px">Card Payment — ${firstName}</div>
      <div style="font-size:.8rem;color:#7a8fa6;margin-bottom:16px">Ask them to scan to pay €${amt}</div>
      <div style="background:white;border-radius:10px;padding:12px;display:inline-block;margin-bottom:16px">
        <img src="${qrUrl}" style="width:200px;height:200px;display:block">
      </div>
      <button onclick="document.getElementById('_stripeQROverlay').remove()"
        style="width:100%;padding:12px;background:transparent;border:1px solid rgba(255,255,255,.2);
        border-radius:10px;color:#7a8fa6;cursor:pointer;font-family:'Barlow Condensed',sans-serif;
        font-size:.95rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;">Close</button>
    </div>`;
  el.addEventListener('click',e=>{if(e.target===el)el.remove();});
  document.body.appendChild(el);
}

// ── Share Payment Link / QR ───────────────────────────────────
function openSharePayLink(){
  const sel=roster.filter(p=>p.selected);
  if(!sel.length){toast('No crew selected');return;}
  const tot=sel.filter(p=>!p.paid).reduce((a,p)=>a+fee(p),0);
  if(!tot){toast('All crew already paid ✓');return;}

  // Build a data URL encoding the payment context.
  // stripeLinks are intentionally omitted — they are loaded from clubSettings
  // at render time, which keeps the URL short (saves ~300 chars of base64).
  const data={
    boat: currentBoat.name,
    race: selectedRace?selectedRace.label:'Race',
    // b/k/i let the pay page tag each Stripe link for the webhook (stripeLinkWithRef)
    b: currentBoat.id, k: selectedRace?raceKey(selectedRace):'',
    crew: sel.filter(p=>!p.paid).map(p=>({n:p.first+' '+p.last,t:p.type,a:fee(p),i:p.id}))
  };
  // base64url encoding: no +, /, or = characters — iOS truncates URLs at '='
  const encoded=btoa(unescape(encodeURIComponent(JSON.stringify(data))))
    .replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
  // Use #pay/ separator (not #pay=) so iOS doesn't truncate at the equals sign
  const link=window.location.href.split('#')[0]+'#pay/'+encoded;

  document.getElementById('shareLinkBox').textContent=link;

  // Generate QR using a free API
  const qrUrl='https://api.qrserver.com/v1/create-qr-code/?size=200x200&data='+encodeURIComponent(link);
  document.getElementById('shareQR').innerHTML=
    '<img src="'+qrUrl+'" style="width:180px;height:180px;border-radius:8px;" alt="QR Code">'+
    '<div style="margin-top:8px;font-size:.85rem;color:#333;font-family:Barlow Condensed,sans-serif;font-weight:700">'+
    currentBoat.name+' · '+tot+' EUR outstanding</div>';

  document.getElementById('shareSheet').classList.add('open');
}

function copyShareLink(){
  const link=document.getElementById('shareLinkBox').textContent;
  navigator.clipboard.writeText(link).then(()=>toast('Link copied ✓')).catch(()=>{
    // Fallback
    const ta=document.createElement('textarea');ta.value=link;document.body.appendChild(ta);
    ta.select();document.execCommand('copy');document.body.removeChild(ta);toast('Link copied ✓');
  });
}

function shareToWhatsApp(){
  const link=document.getElementById('shareLinkBox').textContent;
  const race=selectedRace?selectedRace.label:'this race';
  const boat=currentBoat?currentBoat.name:'our boat';
  const msg=`Hi all — racing fees for ${race} on ${boat}. Tap the link, find your name and pay your share 👇\n\n${link}`;
  window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank');
}

// ── Submit to RC ──────────────────────────────────────────────
let settlementMethods=new Set();

function sendReport(){
  const s=roster.filter(p=>p.selected);
  if(!s.length){toast('No crew selected');return;}
  const unpaid=s.filter(p=>!p.paid);
  if(unpaid.length){
    if(!confirm(unpaid.length+' crew member'+(unpaid.length>1?'s are':' is')+' still unpaid. Submit anyway?'))return;
  }
  // Reset settlement sheet state
  settlementMethods=new Set();
  document.querySelectorAll('.settle-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('settlement-note').value='';
  document.getElementById('settlementSheet').classList.add('open');
}

function toggleSettle(method){
  const btn=document.getElementById('sb-'+method);
  if(settlementMethods.has(method)){
    settlementMethods.delete(method);
    btn.classList.remove('active');
  } else {
    settlementMethods.add(method);
    btn.classList.add('active');
  }
}

async function confirmSubmit(){
  const s=roster.filter(p=>p.selected);
  const rn=selectedRace?selectedRace.label:'Race';
  const tot=s.reduce((a,p)=>a+fee(p),0);
  const paid=s.filter(p=>p.paid).reduce((a,p)=>a+fee(p),0);
  const byMethod={};
  s.filter(p=>p.paid).forEach(p=>{const m=p.payMethod||'Unknown';byMethod[m]=(byMethod[m]||0)+fee(p);});
  const note=document.getElementById('settlement-note').value.trim();
  const settlement=Array.from(settlementMethods);

  closeSheet('settlementSheet');

  const result=await sbSaveRaceRecord({
    boat_id:currentBoat.id,
    race_name:rn,
    race_date:selectedRace?selectedRace.date.toISOString().split('T')[0]:new Date().toISOString().split('T')[0],
    crew_snapshot:s,
    total_due:tot,
    total_paid:paid,
    payment_methods:byMethod,
    settlement_methods:settlement,
    settlement_note:note||null
  });

  if(result&&result._err){
    toast('⚠ Could not submit — '+result._err.slice(0,60));
  } else {
    setSyncStatus('ok');
    toast('✅ Submitted to Race Officer');
    // Auto-increment outings for visitors who raced tonight
    const visitors=s.filter(p=>p.type==='visitor');
    visitors.forEach(p=>{
      p.outings=(p.outings||0)+1;
      sbFetch('/rest/v1/crew?id=eq.'+p.id,{method:'PATCH',
        headers:{...SBH,'Prefer':'return=minimal'},
        body:JSON.stringify({outings:p.outings})});
    });
    if(visitors.length) renderCrew();
  }
}

// ═══════════════════════════════════════════════════════════════
// RO PAYMENT REPORT
// ═══════════════════════════════════════════════════════════════
async function generatePaymentReport(){
  const statusEl=document.getElementById('reportStatus');
  const race=roReportRace||nextRace;
  if(!race){statusEl.textContent='No race selected';return;}
  const raceName=race.label;
  const raceDate=race.date.toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Dublin'});

  // Check for cancellation: match report race date against Halsail schedule or today's cancelledTodayRace
  const raceDateStr=race.date.toDateString();
  let cancellationNote=null;
  if(cancelledTodayRace&&cancelledTodayRace.date.toDateString()===raceDateStr){
    cancellationNote=cancelledTodayRace.note||'Race cancelled';
  } else if(halSchedule){
    const halEntry=halSchedule.find(r=>isCruiserClass(r.Class)&&new Date(r.Start).toDateString()===raceDateStr&&r.Notes&&/cancel/i.test(r.Notes));
    if(halEntry) cancellationNote=halEntry.Notes.trim();
  }

  statusEl.textContent='⏳ Loading report…';

  // Minimum-viable day-scoping fix: records/self-pay resolve by day once
  // 058 is applied, so a boat that sailed both of a multi-race day's races
  // and paid once still shows up here. registrations stays race-scoped —
  // deeper "one row per day" report reshaping is deliberately deferred.
  const dayScopeCol=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?'race_date':'race_key';
  const dayScopeVal=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?dayDateStr(race.date):raceKey(race);
  const [records, regs, selfPays]=await Promise.all([
    sbLoadRaceRecords(raceKey(race),dayDateStr(race.date)),
    sbLoadRegistrations(race),
    sbFetch('/rest/v1/self_payments?'+dayScopeCol+'=eq.'+encodeURIComponent(dayScopeVal))
  ]);

  statusEl.textContent='';

  // Group self_payments by boat_id for cross-reference
  const selfPaysByBoat={};
  (selfPays||[]).forEach(sp=>{
    if(!selfPaysByBoat[sp.boat_id]) selfPaysByBoat[sp.boat_id]=[];
    selfPaysByBoat[sp.boat_id].push(sp);
  });

  // Boats that registered but never submitted a payment report
  const submittedBoatIds=new Set(records.map(r=>r.boat_id));
  const missingBoats=(regs||[])
    .filter(r=>!submittedBoatIds.has(r.boat_id))
    .map(r=>boats.find(b=>b.id===r.boat_id))
    .filter(Boolean);

  // Split missing boats: those with self-payment evidence vs truly no data
  const missingWithSelfPay=missingBoats.filter(b=>selfPaysByBoat[b.id]?.length);
  const missingNoData=missingBoats.filter(b=>!selfPaysByBoat[b.id]?.length);

  // Aggregate totals from submissions
  let grandDue=0, grandPaid=0;
  const allMethods={};

  const boatRows=records.map(rec=>{
    const boat=boats.find(b=>b.id===rec.boat_id);
    const boatName=boat?boat.name:rec.boat_id;
    const crew=(rec.crew_snapshot||[]);
    const due=rec.total_due||0;
    const paid=rec.total_paid||0;
    const outstanding=due-paid;
    const methods=rec.payment_methods||{};
    grandDue+=due; grandPaid+=paid;
    Object.entries(methods).forEach(([m,a])=>{allMethods[m]=(allMethods[m]||0)+a;});

    const crewRows=crew.map(p=>{
      const tl=(p.type==='full'?'Full Member':p.type==='crew'?'Crew Member':p.type==='student'?'Student':p.type==='kid'?'Junior':'Visitor')+(p.isGuest?' · Guest':'');
      const statusCol=p.paid
        ?`<td style="color:#1a7a3a;font-weight:600">Paid €${fee(p)}</td><td style="color:#555">${p.payMethod||'—'}</td>`
        :`<td style="color:#c0392b;font-weight:600">Unpaid €${fee(p)}</td><td>—</td>`;
      return`<tr>
        <td>${p.first} ${p.last}</td>
        <td>${tl}</td>
        ${statusCol}
        <td style="color:#888;font-size:.85em">${p.payNote||''}</td>
      </tr>`;
    }).join('');

    const submittedAt=new Date(rec.submitted_at).toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
    const methodStr=Object.entries(methods).map(([m,a])=>`${m}: €${a}`).join(' · ')||'—';
    const settlementStr=(rec.settlement_methods||[]).map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join(', ')||'—';
    const settlementNote=rec.settlement_note||'';

    return`
      <div style="margin-bottom:28px;page-break-inside:avoid;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;
          border-bottom:2px solid #1B3E93;padding-bottom:4px;margin-bottom:8px;">
          <h3 style="font-size:1rem;color:#1B3E93;margin:0">${boatName}</h3>
          <span style="font-size:.8rem;color:#888">Submitted ${submittedAt}</span>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:.85rem;margin-bottom:6px">
          <thead>
            <tr style="background:#f0f4ff;">
              <th style="text-align:left;padding:4px 8px;font-weight:600">Name</th>
              <th style="text-align:left;padding:4px 8px;font-weight:600">Type</th>
              <th style="text-align:left;padding:4px 8px;font-weight:600">Status</th>
              <th style="text-align:left;padding:4px 8px;font-weight:600">Method</th>
              <th style="text-align:left;padding:4px 8px;font-weight:600">Note</th>
            </tr>
          </thead>
          <tbody>${crewRows}</tbody>
        </table>
        <div style="display:flex;justify-content:space-between;font-size:.82rem;color:#555;padding:4px 0;flex-wrap:wrap;gap:4px">
          <span>Due: <b>€${due}</b> · Paid: <b style="color:#1a7a3a">€${paid}</b>${outstanding>0?' · <b style="color:#c0392b">Outstanding: €'+outstanding+'</b>':''}</span>
          <span style="color:#888">Crew payments: ${methodStr}</span>
        </div>
        <div style="font-size:.82rem;color:#555;padding:3px 0">
          Settlement to club: <b>${settlementStr}</b>${settlementNote?' — '+settlementNote:''}
        </div>
      </div>`;
  }).join('');

  const grandOutstanding=grandDue-grandPaid;
  const methodSummaryRows=Object.entries(allMethods)
    .map(([m,a])=>`<tr><td style="padding:3px 8px">${m}</td><td style="padding:3px 8px;font-weight:600;text-align:right">€${a}</td></tr>`)
    .join('');

  // Missing boats section — registered but no submission
  const selfPaySection=missingWithSelfPay.length?`
    <div style="margin-bottom:32px;page-break-inside:avoid;">
      <div style="background:#e8f5e9;border:2px solid #2dc653;border-radius:8px;padding:14px;">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800;
          color:#1a7a3a;letter-spacing:.04em;margin-bottom:10px;">
          ℹ Self-paid crew — no skipper submission (${missingWithSelfPay.length})
        </div>
        ${missingWithSelfPay.map(b=>{
          const pays=selfPaysByBoat[b.id];
          const total=pays.reduce((s,p)=>s+(p.amount||0),0);
          const methods=[...new Set(pays.map(p=>p.method).filter(Boolean))].join(', ')||'—';
          return`<div style="padding:7px 0;border-bottom:1px solid rgba(0,0,0,.08);">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-weight:600;font-size:.95rem">${b.name}</span>
              <span style="font-size:.8rem;color:#1a7a3a;font-weight:600">${pays.length} crew · €${total} · ${methods}</span>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`:'';

  const missingSection=missingNoData.length?`
    <div style="margin-bottom:32px;page-break-inside:avoid;">
      <div style="background:#fff3cd;border:2px solid #e8a020;border-radius:8px;padding:14px;">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800;
          color:#c0392b;letter-spacing:.04em;margin-bottom:10px;">
          ⚠ Registered — No Payment Submission (${missingNoData.length})
        </div>
        ${missingNoData.map(b=>`
          <div style="display:flex;align-items:center;justify-content:space-between;
            padding:7px 0;border-bottom:1px solid rgba(0,0,0,.08);">
            <span style="font-weight:600;font-size:.95rem">${b.name}</span>
            <span style="font-size:.8rem;color:#c0392b;font-weight:600">No submission received</span>
          </div>`).join('')}
      </div>
    </div>`:'';

  const printHtml=`<!DOCTYPE html>
<html><head><meta charset="UTF-8">
<title>Race Fees — ${raceName}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Barlow',sans-serif;color:#1a1a2e;padding:32px;max-width:800px;margin:0 auto;font-size:13px;}
  h1{font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;color:#1B3E93;letter-spacing:.04em;}
  h2{font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#666;margin-bottom:20px;}
  table td, table th{padding:4px 8px;border-bottom:1px solid #e8eef8;}
  @media print{body{padding:16px;}@page{margin:15mm;}}
</style>
</head><body>
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px">
    <div>
      <h1>Race Fee Report</h1>
      <h2>${raceName} · ${raceDate}</h2>
    </div>
    <div style="text-align:right;font-size:.8rem;color:#888">
      Generated ${new Date().toLocaleString('en-IE')}<br>
      RaceOps Crest
    </div>
  </div>

  ${cancellationNote?`<div style="background:#fff3cd;border:2px solid #e8a020;border-radius:8px;padding:12px 16px;margin-bottom:20px;display:flex;align-items:center;gap:12px;">
    <span style="font-size:1.3rem">⚠️</span>
    <div>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;color:#b45309;letter-spacing:.04em;text-transform:uppercase">Race Cancelled</div>
      <div style="font-size:.82rem;color:#92400e;margin-top:2px">${cancellationNote}</div>
    </div>
  </div>`:''}
  <div style="display:flex;gap:24px;background:#f0f4ff;border-radius:8px;padding:14px;margin-bottom:28px;flex-wrap:wrap;">
    <div><div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">Registered</div>
      <div style="font-size:1.6rem;font-weight:800;color:#1B3E93;font-family:'Barlow Condensed',sans-serif">${(regs||[]).length}</div></div>
    <div><div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">Submitted</div>
      <div style="font-size:1.6rem;font-weight:800;color:#1B3E93;font-family:'Barlow Condensed',sans-serif">${records.length}</div></div>
    ${missingWithSelfPay.length?`<div><div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">Self-paid</div>
      <div style="font-size:1.6rem;font-weight:800;color:#1a7a3a;font-family:'Barlow Condensed',sans-serif">${missingWithSelfPay.length}</div></div>`:''}
    ${missingNoData.length?`<div><div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">Missing</div>
      <div style="font-size:1.6rem;font-weight:800;color:#c0392b;font-family:'Barlow Condensed',sans-serif">${missingNoData.length}</div></div>`:''}
    <div><div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">Total Due</div>
      <div style="font-size:1.6rem;font-weight:800;color:#1B3E93;font-family:'Barlow Condensed',sans-serif">€${grandDue}</div></div>
    <div><div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">Collected</div>
      <div style="font-size:1.6rem;font-weight:800;color:#1a7a3a;font-family:'Barlow Condensed',sans-serif">€${grandPaid}</div></div>
    ${grandOutstanding>0?`<div><div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">Outstanding</div>
      <div style="font-size:1.6rem;font-weight:800;color:#c0392b;font-family:'Barlow Condensed',sans-serif">€${grandOutstanding}</div></div>`:''}
    <div style="margin-left:auto">
      <div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">By Method</div>
      <table style="margin-top:2px">${methodSummaryRows}</table>
    </div>
  </div>

  ${selfPaySection}
  ${missingSection}
  ${boatRows}
</body></html>`;

  // Open via Blob URL — works on iOS Safari where window.open() after async is blocked
  const blob=new Blob([printHtml],{type:'text/html'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.target='_blank'; a.rel='noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}

// ═══════════════════════════════════════════════════════════════
// RACE DOCUMENTS
// ═══════════════════════════════════════════════════════════════
// Race docs are loaded dynamically from Google Drive via Netlify function
// Naming convention in the Drive folder:
//   "Sailing Instructions…" → always-available SI
//   "Notice of Race…"       → NOR, shown under its own section
//   Anything else           → shown as a general document

// ═══════════════════════════════════════════════════════════════
// HANDICAPS — ECHO/IRC ratings from Irish Sailing, cross-referenced
// against the club's own boats to flag any with no current rating.
// ═══════════════════════════════════════════════════════════════
let _handicapsLoaded=false;
function normBoatName(s){ return (s||'').toLowerCase().replace(/[^a-z0-9]/g,''); }

// ── ORC ratings (feature orcRatings; netlify/functions/orc-ratings.js) ──
// ORC certificates in their simplest form — GPH (seconds per mile) and the
// two time-on-time single numbers, inshore and offshore — from ORC's own
// register for Ireland, cached on the device for a day (ORC asks clients
// to fetch at most daily). A boat is matched by sail number, then by sail
// number digits and name together, then by name alone (flagged, since two
// boats can share a name).
const ORC_TTL_MS=24*3600*1000;
async function loadOrcCerts(){
  if(!FEAT.orcRatings) return [];
  const key='__orc_certs_IRL';
  const cached=_ttlCacheGet(key,ORC_TTL_MS);
  if(cached) return cached;
  const res=await fetch('/.netlify/functions/orc-ratings?country=IRL');
  const data=await res.json();
  if(!res.ok||data.error) throw new Error(data.error||'HTTP '+res.status);
  _ttlCacheSet(key,data.certs||[]);
  return data.certs||[];
}
function orcCertFor(boat,certs){
  if(!boat||!certs||!certs.length) return null;
  const sk=v=>String(v||'').replace(/[^a-z0-9]/gi,'').toUpperCase();
  const digits=v=>String(v||'').replace(/\D/g,'');
  const bs=sk(boat.sailNumber), bd=digits(boat.sailNumber), bn=normBoatName(boat.name);
  const exact=bs&&certs.find(c=>sk(c.sailNo)===bs);
  if(exact) return exact;
  const both=bd&&certs.find(c=>digits(c.sailNo)===bd&&normBoatName(c.yachtName)===bn);
  if(both) return both;
  const byName=bn&&certs.find(c=>normBoatName(c.yachtName)===bn);
  return byName?{...byName,byNameOnly:true}:null;
}
function orcSummary(c){
  if(!c) return '';
  const f=(v,d)=>v==null?'—':Number(v).toFixed(d);
  return 'ORC '+(c.certType==='INTL'?'International':'Club')+' · GPH '+f(c.gph,1)+' · ToT '+f(c.totInshore,4)+' inshore / '+f(c.totOffshore,4)+' offshore'
    +(c.byNameOnly?' (matched by name — check sail no. '+c.sailNo+')':'');
}

async function loadHandicaps(){
  const body=document.getElementById('handicapsBody');
  if(!body||_handicapsLoaded) return;
  body.innerHTML='<div class="empty-state" style="margin:0;padding:18px"><div class="icon">⏳</div><div>Loading ratings…</div></div>';
  try{
    // Empty, not GBSC's real name, if _C.name is missing — querying the
    // ratings API for the wrong club would silently return GBSC's own
    // fleet data mislabeled as this club's. Empty just returns nothing.
    const clubName=_C.name||'';
    const [res,halEcho,orc]=await Promise.all([
      fetch('/.netlify/functions/echo-irc-ratings?club='+encodeURIComponent(clubName)),
      loadClubCurrentEcho(),
      loadOrcCerts().catch(e=>{ console.warn('ORC ratings',e); return null; }) // ORC is extra: its failure doesn't hide IRC/ECHO
    ]);
    const data=await res.json();
    if(!res.ok||data.error) throw new Error(data.error||'HTTP '+res.status);
    _handicapsLoaded=true;
    renderHandicaps(data.boats||[],halEcho,data.fetchedAt,orc);
  }catch(e){
    body.innerHTML='<div class="empty-state" style="margin:0;padding:18px"><div class="icon">⚠</div><div>Could not load ratings — '+escHtml(String(e.message||e)).slice(0,80)+'</div></div>';
  }
}

// Current and next ECHO per boat (keyed by normBoatName), from whichever
// system scores the club: Sail Scoring's published series, or Halsail.
// Same {current,next} shape either way. Nothing for a club with neither.
async function loadClubCurrentEcho(){
  try{ await _settingsReady; }catch(e){}
  if(ssResultsSource()==='sailscoring') return loadSailScoringCurrentEcho();
  if(halsailActive()) return loadHalsailCurrentEcho();
  return {current:{},next:{}};
}
function ratingsSourceLabel(){
  return ssResultsSource()==='sailscoring'?'Sail Scoring':halsailActive()?'Halsail':'';
}
// From the club's Sail Scoring series: each boat's ECHO in the latest series
// it raced in — the rating applied in its most recent race and, for ECHO
// scored in Sail Scoring, the next ECHO that race produced. Reuses the
// Results tab's already-loaded series when there are any. Read from the
// series' data files: the results API has no next ECHO (newTcf) yet.
async function loadSailScoringCurrentEcho(){
  const out={current:{},next:{}};
  let srcs=(ssModels||[]).map(m=>m.model).filter(Boolean);
  if(!srcs.length){
    const ws=ssWorkspace();
    const discovered=ws?await ssDiscoverSeries(ws):null;
    srcs=ssMergeSources(discovered).filter(s=>s.data).map(s=>({data:s.data}));
  }
  // A data-file model as is; an API model's data file (already loaded with
  // its race detail, or fetched now)
  const models=(await Promise.all(srcs.map(m=>
    !m.api&&m.fleets?m
    :m.dataModel?m.dataModel
    :m.data?ssFetchExport(m.data).catch(()=>null):null))).filter(Boolean);
  const lastDate=m=>m.races.reduce((d,r)=>r.date>d?r.date:d,m.endDate||'');
  models.sort((a,b)=>lastDate(a).localeCompare(lastDate(b))); // oldest first, so the latest series wins
  models.forEach(m=>m.fleets.forEach(f=>{
    if(f.system!=='echo'&&!/echo/i.test(f.name)) return; // GBSC's migrated ECHO fleets are fixed-TCF, named "ECHO"
    f.rows.forEach(r=>{
      const k=normBoatName(r.boat);
      if(!k||r.rating==null) return;
      out.current[k]=r.rating;
      if(r.next!=null) out.next[k]=r.next; else delete out.next[k];
    });
  }));
  return out;
}

function renderHandicaps(nationalBoats,halEcho,fetchedAt,orcCerts){
  const body=document.getElementById('handicapsBody');
  if(!body) return;
  const byNorm={};
  nationalBoats.forEach(b=>{ byNorm[normBoatName(b.boatName)]=b; });

  const rows=boats.map(b=>{
    const match=byNorm[normBoatName(b.name)];
    return {boat:b, match, found:!!match};
  }).sort((a,b)=>a.boat.name.localeCompare(b.boat.name));
  const missing=rows.filter(r=>!r.found);

  // Opportunistically fill in sail numbers from the Irish Sailing match —
  // needed for the Finish Recording CSV export, and this is the one place
  // we already have national-register sail numbers matched to local boats.
  // RO-only: this writes to the DB, and only an RO session should trigger that.
  if(isRO){
    rows.forEach(r=>{
      const sailNo=r.match&&r.match.sailNo?r.match.sailNo:'';
      if(sailNo&&r.boat.sailNumber!==sailNo){
        r.boat.sailNumber=sailNo; // update in-memory copy immediately
        sbSaveBoatConfig(r.boat.id,{sail_number:sailNo}).catch(()=>{});
      }
    });
  }

  const summaryHtml=`<div style="display:flex;gap:10px;margin-bottom:16px">
    <div style="flex:1;background:rgba(255,255,255,.05);border:1px solid var(--border);border-radius:10px;padding:10px;text-align:center">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--white)">${rows.length}</div>
      <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700">Boats</div>
    </div>
    <div style="flex:1;background:rgba(45,198,83,.08);border:1px solid rgba(45,198,83,.2);border-radius:10px;padding:10px;text-align:center">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--success)">${rows.length-missing.length}</div>
      <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700">Rated</div>
    </div>
    ${missing.length?`<div style="flex:1;background:rgba(230,57,70,.08);border:1px solid rgba(230,57,70,.3);border-radius:10px;padding:10px;text-align:center">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;color:var(--danger)">${missing.length}</div>
      <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700">No Rating</div>
    </div>`:''}
  </div>`;

  const rowsHtml=rows.length?rows.map(r=>{
    const baseEcho=r.match&&r.match.echo?r.match.echo:'';
    const irc=r.match&&r.match.ircTCC?r.match.ircTCC:'';
    const curEcho=halEcho.current[normBoatName(r.boat.name)];
    const nextEcho=halEcho.next[normBoatName(r.boat.name)];
    return `<div style="display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06);${!r.found?'background:rgba(230,57,70,.05);margin:0 -4px;padding-left:4px;padding-right:4px;border-radius:6px':''}">
      <div style="flex:1;min-width:0">
        <div style="font-size:.88rem;font-weight:700;color:${r.found?'var(--white)':'var(--danger)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(r.boat.name)}</div>
        ${r.match?`<div style="font-size:.85rem;color:var(--muted)">${escHtml(r.match.model||'')}${r.match.sailNo?' · '+escHtml(r.match.sailNo):''}</div>`
          :`<div style="font-size:.85rem;color:var(--danger)">⚠ No rating found</div>`}
        ${(()=>{ const oc=FEAT.orcRatings&&orcCertFor(r.boat,orcCerts||[]); return oc?`<div style="font-size:.78rem;color:var(--teal)">${escHtml(orcSummary(oc))}</div>`:''; })()}
      </div>
      <div style="text-align:right;flex-shrink:0;min-width:46px">
        <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em">Base ECHO</div>
        <div style="font-size:.82rem;font-weight:700;color:${baseEcho?'var(--white)':'var(--muted)'}">${baseEcho||'—'}</div>
      </div>
      <div style="text-align:right;flex-shrink:0;min-width:46px">
        <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em">Current</div>
        <div style="font-size:.82rem;font-weight:700;color:${curEcho!=null?'var(--teal)':'var(--muted)'}">${curEcho!=null?curEcho:'—'}</div>
      </div>
      <div style="text-align:right;flex-shrink:0;min-width:46px">
        <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em">Next</div>
        <div style="font-size:.82rem;font-weight:700;color:${nextEcho!=null?'var(--success)':'var(--muted)'}">${nextEcho!=null?nextEcho:'—'}</div>
      </div>
      <div style="text-align:right;flex-shrink:0;min-width:46px">
        <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.04em">IRC</div>
        <div style="font-size:.82rem;font-weight:700;color:${irc?'var(--white)':'var(--muted)'}">${irc||'—'}</div>
      </div>
    </div>`;
  }).join(''):'<div style="text-align:center;padding:24px 0;color:var(--muted);font-size:.85rem">No boats registered yet.</div>';

  body.innerHTML=summaryHtml+
    `<div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin-bottom:8px">Boats (${rows.length})</div>`+
    rowsHtml+
    `<div style="font-size:.85rem;color:var(--muted);text-align:center;margin-top:16px;line-height:1.5">${(()=>{
      const src=ratingsSourceLabel();
      return 'Boat names are matched against Irish Sailing'+(src?' and '+src:'')+' automatically — a mismatch here may just mean a naming difference, not a missing certificate.'
        +(src?' Current ECHO is the handicap used in each boat\'s most recent race; Next is the ECHO that race produced — the number that will apply next time out. Both are blank for boats that haven\'t raced under '+src+' scoring yet this season'+(src==='Sail Scoring'?', and Next is blank for series scored on a fixed ECHO':'')+'.':'');
    })()}<br>Sources: Irish Sailing ECHO/IRC Ratings${FEAT.orcRatings?(orcCerts?' · ORC certificates (ORC, Ireland)':' · ORC certificates could not be loaded'):''}${fetchedAt?' (updated '+new Date(fetchedAt).toLocaleDateString('en-IE',{timeZone:'Europe/Dublin'})+')':''}${ratingsSourceLabel()?' · '+ratingsSourceLabel():''}</div>`;
}

// ═══════════════════════════════════════════════════════════════
// BOAT PROFILE (Skipper) — name, sail number, IRC + next ECHO for just
// this one boat. Reuses the exact same national-register + Halsail
// fetches as the Handicaps panel, just narrowed to the current boat.
// ═══════════════════════════════════════════════════════════════
let _bpLastNational=[], _bpLastHalEcho={current:{},next:{}}; // cached so the dashboard strip and panel don't both fetch

// localStorage TTL cache for the two rating fetches below — separate from
// halFetch's own cache:'no-store' (that stays untouched; the interactive
// Results panel genuinely needs to see a just-published race immediately).
// This is for the passive dashboard-summary/boat-profile use, which just
// needs "not embarrassingly stale": IRC TCC changes maybe once a year,
// HalSail's current ECHO only changes between races, so re-fetching both
// on every single login/panel-open was pure waste. get() returns null on
// a miss/expiry/corrupt-JSON — caller re-fetches exactly as before.
function _ttlCacheGet(key,ttlMs){
  try{
    const raw=localStorage.getItem(key);
    if(!raw) return null;
    const {t,v}=JSON.parse(raw);
    if(!t||Date.now()-t>ttlMs) return null;
    return v;
  }catch(e){ return null; }
}
function _ttlCacheSet(key,value){
  try{ localStorage.setItem(key,JSON.stringify({t:Date.now(),v:value})); }catch(e){}
}
const NATIONAL_RATINGS_TTL_MS=24*3600*1000; // IRC TCC etc. — national register, changes rarely
const HAL_ECHO_TTL_MS=4*3600*1000;          // HalSail's "current ECHO used" — changes between races, not every page load

async function _fetchBoatRatingData(){
  const clubName=_C.name||''; // empty, not GBSC's real name — see _C.name fallback comment above loadHandicaps()
  const clubKey=(window.CLUB&&window.CLUB.slug)||'club'; // keyed per club so a device that's ever viewed >1 club can't cross-contaminate
  const nationalKey='__ratings_national_'+clubKey;
  try{ await _settingsReady; }catch(e){}
  const haleKey='__ratings_echo_'+(ratingsSourceLabel()||'none').replace(/\s/g,'')+'_'+clubKey; // per source, so a switch doesn't show the old system's ECHO

  let national=_ttlCacheGet(nationalKey,NATIONAL_RATINGS_TTL_MS);
  let halEcho=_ttlCacheGet(haleKey,HAL_ECHO_TTL_MS);

  const fetches=[];
  if(national==null){
    fetches.push((async()=>{
      const res=await fetch('/.netlify/functions/echo-irc-ratings?club='+encodeURIComponent(clubName));
      const data=await res.json();
      if(!res.ok||data.error) throw new Error(data.error||'HTTP '+res.status);
      national=data.boats||[];
      _ttlCacheSet(nationalKey,national);
    })());
  }
  if(halEcho==null){
    fetches.push(loadClubCurrentEcho().then(v=>{ halEcho=v; _ttlCacheSet(haleKey,halEcho); }));
  }
  await Promise.all(fetches);

  _bpLastNational=national; _bpLastHalEcho=halEcho;
  return {national:_bpLastNational, halEcho:_bpLastHalEcho};
}

// Fills in the boat card's name/photo from already-known local data — no
// fetch needed, so this can (and should) run before loadBoatSummaryStrip()'s
// network calls resolve. Also called after a photo upload so the dashboard
// thumbnail updates immediately, not just the Boat Profile panel.
function updateDashBoatCard(){
  if(!currentBoat) return;
  const nameEl=document.getElementById('dashBoatName');
  if(nameEl) nameEl.textContent=currentBoat.name;
  const img=document.getElementById('dashBoatPhotoImg');
  const fallback=document.getElementById('dashBoatIconFallback');
  if(currentBoat.photoUrl){
    if(img){ img.src=currentBoat.photoUrl; img.style.display=''; }
    if(fallback) fallback.style.display='none';
  } else {
    if(img) img.style.display='none';
    if(fallback){ fallback.textContent=currentBoat.icon||'⛵'; fallback.style.display=''; }
  }
}

// Boat summary card on the Skipper dashboard (photo/name/type/Sail No/IRC/
// Next ECHO) — boat-specific, not race-specific, so this only needs to run
// once per login, not on every race change like updateSkipperDash().
async function loadBoatSummaryStrip(){
  if(!currentBoat) return;
  updateDashBoatCard();
  const sailEl=document.getElementById('dash-sailno');
  if(sailEl) sailEl.textContent=currentBoat.sailNumber||'—'; // known instantly, no need to wait on the fetch below
  try{
    const {national,halEcho}=await _fetchBoatRatingData();
    const byNorm={};
    national.forEach(b=>{ byNorm[normBoatName(b.boatName)]=b; });
    const norm=normBoatName(currentBoat.name);
    const match=byNorm[norm];
    const irc=match&&match.ircTCC?match.ircTCC:'';
    const nextEcho=halEcho&&halEcho.next?halEcho.next[norm]:null;
    const ircEl=document.getElementById('dash-irc');
    const echoEl=document.getElementById('dash-nextecho');
    const typeEl=document.getElementById('dashBoatType');
    if(ircEl) ircEl.textContent=irc||'—';
    if(echoEl) echoEl.textContent=nextEcho!=null?nextEcho:'—';
    if(typeEl) typeEl.textContent=(match&&match.model)?match.model:' ';
    if(FEAT.orcRatings){
      const oc=orcCertFor(currentBoat,await loadOrcCerts().catch(()=>[]));
      const orcEl=document.getElementById('dash-orc');
      if(orcEl){ orcEl.textContent=oc&&oc.totInshore!=null?Number(oc.totInshore).toFixed(4):'—'; orcEl.parentElement.title=oc?orcSummary(oc):'No ORC certificate found'; }
    }
  }catch(e){
    // Silent — passive dashboard card, not worth an error toast on every load
  }
}

// ── Boat Info (066_boat_info.sql) ────────────────────────────────────────
// A free-text markdown repository, per boat, for whatever a skipper wants
// their crew to have on hand — safety gear locations, engine start
// procedure, WiFi code, house rules. Deliberately no in-app authoring: the
// skipper writes the .md file in their own editor (as most already do —
// see e.g. a real boat's knowledge-base file used to test this) and
// uploads it here; the app just reads that file's text client-side
// (file.text(), no storage bucket needed) and stores it as-is. Re-uploading
// replaces the stored content outright — there's no version history.
//
// Fetched/saved via its own isolated request rather than folded into
// BOATS_SELECT — an unknown column there 400s the WHOLE boat roster for
// every club that hasn't applied 066 yet (same reasoning as every other
// SCHEMA_HAS_* isolated fetch in this app — see loadRnliBaseAmount()'s
// comment for the actual incident that taught this lesson, confirmed live
// 2026-09-02).
//
// info_public controls whether openBoatSummary() below (the existing
// no-PIN, tap-a-boat-from-Starting-Line flow) also shows this — off by
// default, so a skipper opts IN to sharing rather than crew content
// appearing publicly by surprise, and saves immediately on toggle (matches
// every other on/off switch in this app — e.g. saveFeatureSetting() — none
// of them wait for a separate Save step). Same caveat as every PIN here:
// a UI-level gate, not a real security boundary (see 066_boat_info.sql).
const BOAT_INFO_MAX_BYTES=500*1024; // generous for text — catches an accidental wrong-file pick, not a real limit
async function openBoatInfoPanel(){
  if(!currentBoat) return;
  openPanel('boatInfoPanel');
  const toggle=document.getElementById('boatInfoPublicToggle');
  const preview=document.getElementById('boatInfoPreview');
  if(preview) preview.innerHTML='<div style="color:var(--muted);font-size:.85rem">Loading…</div>';
  const r=await sbFetch('/rest/v1/boats?id=eq.'+currentBoat.id+'&select=info_md,info_public');
  const row=(Array.isArray(r)&&r[0])?r[0]:{info_md:'',info_public:false};
  if(toggle) toggle.checked=!!row.info_public;
  updateBoatInfoPublicLabel(!!row.info_public);
  await renderBoatInfoPreview(row.info_md||'',true);
}
function updateBoatInfoPublicLabel(on){
  const label=document.getElementById('boatInfoPublicLabel');
  if(label) label.textContent=on
    ?'Visible to crew — no PIN needed'
    :'Skipper only — needs the boat PIN';
}
async function saveBoatInfoPublicToggle(checked){
  if(!currentBoat) return;
  updateBoatInfoPublicLabel(checked); // optimistic — matches saveFeatureSetting()'s own pattern elsewhere
  const r=await sbSaveBoatConfig(currentBoat.id,{info_public:checked});
  if(!r||r._err){
    toast('⚠ Could not save — check connection');
    const toggle=document.getElementById('boatInfoPublicToggle');
    if(toggle) toggle.checked=!checked;
    updateBoatInfoPublicLabel(!checked);
  }
}
// Rendered for the skipper's own edit view AND the read-only public view
// (openBoatInfoReadOnly() below) — same content, same styling either way.
// isEditView adds the "no file yet" empty state's upload hint, which makes
// no sense to a public viewer who can't upload anything.
async function renderBoatInfoPreview(md,isEditView){
  const preview=document.getElementById('boatInfoPreview');
  if(!preview) return;
  if(!md||!md.trim()){
    preview.innerHTML='<div style="text-align:center;padding:24px 12px;color:var(--muted)">'
      +'<div style="font-size:1.8rem;margin-bottom:8px">📄</div>'
      +'<div>No Boat Info uploaded yet</div>'
      +(isEditView?'<div style="font-size:.85rem;margin-top:4px">Tap Upload above to add your .md file</div>':'')
      +'</div>';
    return;
  }
  preview.innerHTML=addBoatInfoToc(await renderMarkdownSafe(md));
}
// Prepends a jump-to contents list built from the rendered content's own
// h2/h3 headings — this file format tends to run to dozens of numbered
// sections (a real boat's knowledge-base .md, used to test this, has 24
// top-level sections plus subsections like 8.1-8.7), long enough that
// finding "the bit about the engine" by scrolling is real friction.
// h1 is skipped (normally just the document title, appearing once); ids
// are prefixed bi- to guarantee no collision with the rest of this
// single-page app's own element ids. #boatInfoPreview is a plain
// overflow-y:auto block (.panel-body), so a native <a href="#id"> jump
// already scrolls correctly with no custom JS needed.
function addBoatInfoToc(html){
  const container=document.createElement('div');
  container.innerHTML=html;
  const headings=Array.from(container.querySelectorAll('h2,h3'));
  if(headings.length<2) return html; // not worth a contents list for one or two headings
  const seen={};
  const items=headings.map(h=>{
    let slug='bi-'+(h.textContent||'').toLowerCase().trim()
      .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'section';
    if(seen[slug]!=null){ seen[slug]++; slug+='-'+seen[slug]; } else { seen[slug]=0; }
    h.id=slug;
    return {isSub:h.tagName==='H3', text:h.textContent||'', id:slug};
  });
  const tocList=items.map(it=>
    `<a href="#${it.id}" style="display:block;padding:${it.isSub?'3px 0 3px 16px':'5px 0'};`
    +`font-size:${it.isSub?'.83rem':'.88rem'};color:${it.isSub?'var(--muted)':'var(--teal)'};`
    +`text-decoration:none;font-weight:${it.isSub?'400':'700'}">${escHtml(it.text)}</a>`
  ).join('');
  const toc=`<div style="background:rgba(255,255,255,.03);border:1px solid var(--border);border-radius:10px;padding:12px 14px 8px;margin-bottom:18px">`
    +`<div style="font-size:.78rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:6px">📑 Contents</div>`
    +tocList+`</div>`;
  return toc+container.innerHTML;
}
async function onBoatInfoFileSelected(input){
  const file=input.files&&input.files[0];
  if(!file||!currentBoat) return;
  if(file.size>BOAT_INFO_MAX_BYTES){ toast('⚠ File too large — that doesn\'t look like a plain markdown file'); input.value=''; return; }
  try{
    const text=await file.text();
    const preview=document.getElementById('boatInfoPreview');
    if(preview) preview.innerHTML='<div style="color:var(--muted);font-size:.85rem">Uploading…</div>';
    const r=await sbSaveBoatConfig(currentBoat.id,{info_md:text});
    if(!r||r._err){ toast('⚠ Could not save — check connection'); await renderBoatInfoPreview('',true); return; }
    toast('📖 Boat Info updated');
    await renderBoatInfoPreview(text,true);
  }catch(e){
    toast('⚠ Could not read that file');
  }finally{
    input.value=''; // lets the same filename be re-selected later (e.g. after editing it again) and still fire onchange
  }
}
// Read-only view for anyone WITHOUT the boat's PIN — reached only from
// openBoatSummary() below, and only when that boat's own info_public is
// on. Reuses boatInfoPanel but hides the upload/toggle row entirely, since
// a public viewer (no login at all) has nothing here to manage.
async function openBoatInfoReadOnly(){
  closeSheet('boatSummarySheet'); // otherwise it's still open underneath, blocking this panel
  openPanel('boatInfoPanel');
  const controls=document.getElementById('boatInfoControlsRow');
  if(controls) controls.style.display='none';
  await renderBoatInfoPreview(_boatSummaryInfoMd,false);
}
// closePanel('boatInfoPanel') doesn't know which mode it was opened in —
// restore the upload/toggle row every time, so the NEXT open (e.g. the
// skipper's own, right after browsing a public boat's info) isn't stuck
// read-only from the last visit.
function closeBoatInfoPanel(){
  closePanel('boatInfoPanel');
  const controls=document.getElementById('boatInfoControlsRow');
  if(controls) controls.style.display='';
}

async function loadBoatProfile(){
  const body=document.getElementById('boatProfileBody');
  if(!body||!currentBoat) return;
  body.innerHTML='<div class="empty-state"><div class="icon">⏳</div><div>Loading ratings…</div></div>';
  try{
    const {national,halEcho}=await _fetchBoatRatingData();
    renderBoatProfile(national,halEcho);
  }catch(e){
    body.innerHTML='<div class="empty-state" style="margin:0;padding:18px"><div class="icon">⚠</div><div>Could not load ratings — '+escHtml(String(e.message||e)).slice(0,80)+'</div></div>';
  }
}

function renderBoatProfile(nationalBoats,halEcho){
  const body=document.getElementById('boatProfileBody');
  if(!body||!currentBoat) return;

  const byNorm={};
  nationalBoats.forEach(b=>{ byNorm[normBoatName(b.boatName)]=b; });
  const norm=normBoatName(currentBoat.name);
  const match=byNorm[norm];
  const irc=match&&match.ircTCC?match.ircTCC:'';
  const nextEcho=halEcho&&halEcho.next?halEcho.next[norm]:null;
  const currentEcho=halEcho&&halEcho.current?halEcho.current[norm]:null;

  const photoUrl=currentBoat.photoUrl||'';
  const photoBox=photoUrl
    ?`<div onclick="triggerBoatPhotoUpload()" style="width:180px;height:180px;border-radius:12px;overflow:hidden;
        cursor:pointer;position:relative;margin:0 auto 16px">
        <img src="${escHtml(photoUrl)}" alt="${escHtml(currentBoat.name)}" style="width:100%;height:100%;object-fit:contain;background:rgba(255,255,255,.04);display:block">
        <div style="position:absolute;bottom:4px;right:4px;background:rgba(8,21,41,.75);border-radius:6px;
          padding:3px 7px;font-size:.85rem;font-weight:700;color:var(--white);font-family:'Barlow Condensed',sans-serif;
          letter-spacing:.03em">📷 Change</div>
      </div>`
    :`<div onclick="triggerBoatPhotoUpload()" style="width:180px;height:180px;border-radius:12px;
        border:1px dashed var(--border);cursor:pointer;margin:0 auto 16px;
        display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:var(--muted)">
        <div style="font-size:1.5rem">📷</div>
        <div style="font-size:.85rem;font-weight:700;font-family:'Barlow Condensed',sans-serif">Add a photo</div>
      </div>`;

  body.innerHTML=`
    <input type="file" id="bp-photo-input" accept="image/*" style="display:none" onchange="onBoatPhotoSelected(this)">
    ${photoBox}
    <div style="text-align:center;margin-bottom:20px">
      <div style="font-size:3rem;margin-bottom:8px">${escHtml(currentBoat.icon||'⛵')}</div>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;color:var(--white)">${escHtml(currentBoat.name)}</div>
      ${match&&match.model?`<div style="font-size:.8rem;color:var(--muted);margin-top:2px">${escHtml(match.model)}</div>`:''}
    </div>

    <div class="form-group" style="margin-bottom:18px">
      <label style="font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase">Sail Number</label>
      <input type="text" id="bp-sail-number" value="${escHtml(currentBoat.sailNumber||'')}" placeholder="e.g. IRL 1234"
        style="margin-top:8px;background:var(--navy);border:1px solid var(--border);border-radius:8px;
        color:var(--white);font-family:'Barlow',sans-serif;font-size:.9rem;padding:10px 12px;
        outline:none;width:100%;box-sizing:border-box" onchange="saveBoatProfileSailNumber()">
    </div>

    <div style="display:flex;gap:10px;margin-bottom:8px">
      <div style="flex:1;background:rgba(255,255,255,.05);border:1px solid var(--border);border-radius:10px;padding:14px;text-align:center">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;color:${irc?'var(--white)':'var(--muted)'}">${irc||'—'}</div>
        <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;font-weight:700;margin-top:2px">IRC TCC</div>
      </div>
      <div style="flex:1;background:rgba(45,198,83,.08);border:1px solid rgba(45,198,83,.2);border-radius:10px;padding:14px;text-align:center">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;color:${nextEcho!=null?'var(--success)':'var(--muted)'}">${nextEcho!=null?nextEcho:'—'}</div>
        <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;font-weight:700;margin-top:2px">Next ECHO</div>
      </div>
    </div>
    ${currentEcho!=null?`<div style="text-align:center;font-size:.85rem;color:var(--muted);margin-top:4px">Current ECHO: ${currentEcho}</div>`:''}
    ${!match?`<div style="text-align:center;font-size:.85rem;color:var(--danger);margin-top:16px">⚠ No Irish Sailing rating found for this boat name — check it matches the national register spelling.</div>`:''}
    <div style="font-size:.85rem;color:var(--muted);text-align:center;margin-top:20px;line-height:1.5">IRC TCC from Irish Sailing's national register${ratingsSourceLabel()?'; Next ECHO from '+ratingsSourceLabel()+'\'s race-by-race scoring':''} (see the Handicaps tile for the full explanation).</div>
  `;
}

async function saveBoatProfileSailNumber(){
  if(!currentBoat) return;
  const input=document.getElementById('bp-sail-number');
  const sailNumber=(input?.value||'').trim();
  const prev=currentBoat.sailNumber||'';
  currentBoat.sailNumber=sailNumber; // optimistic — same object as the boats[] entry
  const result=await sbSaveBoatConfig(currentBoat.id,{sail_number:sailNumber});
  if(!result||result._err){
    currentBoat.sailNumber=prev;
    if(input) input.value=prev;
    toast('⚠ Could not save sail number — check connection');
    return;
  }
  toast('Sail number saved ✓');
}

function triggerBoatPhotoUpload(){
  document.getElementById('bp-photo-input')?.click();
}

// Uploads directly to Supabase Storage's REST API (no SDK needed, same
// anon key already used for everything else). Each upload gets a fresh
// timestamped path rather than overwriting the boat's existing file, so
// there's no stale-cache risk from browsers/CDNs caching the old image at
// the same URL.
async function onBoatPhotoSelected(input){
  const file=input.files&&input.files[0];
  if(!file||!currentBoat) return;
  const maxBytes=5*1024*1024;
  if(file.size>maxBytes){ toast('⚠ Photo too large — max 5MB'); input.value=''; return; }
  if(!file.type.startsWith('image/')){ toast('⚠ Please choose an image file'); input.value=''; return; }

  const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
  const path=currentBoat.id+'-'+Date.now()+'.'+ext;
  toast('⏳ Uploading photo…');
  try{
    const r=await fetch(SB_URL+'/storage/v1/object/boat-photos/'+path,{
      method:'POST',
      headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':file.type},
      body:file
    });
    if(!r.ok){ toast('⚠ Upload failed — HTTP '+r.status); return; }
    const publicUrl=SB_URL+'/storage/v1/object/public/boat-photos/'+path;
    const result=await sbSaveBoatConfig(currentBoat.id,{photo_url:publicUrl});
    if(!result||result._err){ toast('⚠ Photo uploaded but could not save — try again'); return; }
    currentBoat.photoUrl=publicUrl; // same object as the boats[] entry
    toast('Photo updated ✓');
    renderBoatProfile(_bpLastNational,_bpLastHalEcho);
    updateDashBoatCard(); // refresh the dashboard thumbnail too, not just this panel
  }catch(e){
    toast('⚠ Upload failed — check connection');
  }finally{
    input.value='';
  }
}

// Pulls a folder ID out of any of Drive's link formats — /drive/folders/<id>,
// /drive/u/0/folders/<id>, embeddedfolderview?id=<id>, open?id=<id> — so a
// club can paste whatever link Drive's own "Get link" button gives them and
// still get the app's own card rendering, not just a raw iframe of Drive's UI.
function extractDriveFolderId(url){
  if(!url.includes('drive.google.com')) return null;
  const m=url.match(/(?:\/folders\/|[?&]id=)([a-zA-Z0-9_-]{10,})/);
  return m?m[1]:null;
}

async function loadAndRenderDocs(){
  const el=document.getElementById('docsList'); if(!el) return;
  const noticeboardUrl=(_C.noticeboardUrl||'').trim();
  const driveFolderId=noticeboardUrl?extractDriveFolderId(noticeboardUrl):null;
  if(noticeboardUrl && !driveFolderId){
    // Not a recognizable Drive folder link — treat it as an arbitrary
    // noticeboard page (e.g. a club's own site) and embed it. Many club sites
    // refuse to be framed (X-Frame-Options: SAMEORIGIN — hyc.ie does), which
    // leaves a blank box the app can't detect, so an open-in-browser link
    // always comes first.
    const safeUrl=escHtml(noticeboardUrl);
    el.innerHTML=`<a href="${safeUrl}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:12px;padding:12px 16px;margin-bottom:10px;color:var(--white);text-decoration:none">
        <span style="display:flex;align-items:center;gap:10px"><span style="font-size:1.4rem">📌</span><span style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:1rem">Open noticeboard</span></span>
        <span style="color:var(--teal);font-size:.9rem;font-weight:700">↗</span>
      </a>
      <div style="font-size:.78rem;color:var(--muted);margin:0 2px 10px">If the page below stays blank, the club's website doesn't allow it to be shown inside the app — use the button above.</div>
      <iframe src="${safeUrl}" style="width:100%;height:calc(100vh - 280px);border:none;border-radius:10px;background:#fff"></iframe>`;
    return;
  }
  el.innerHTML='<div class="empty-state" style="margin:0;padding:18px"><div class="icon">⏳</div><div>Loading documents…</div></div>';
  try{
    // club= always: on the shared host the function would otherwise resolve
    // every club as the default (GBSC) and list GBSC's folder
    const qs='?club='+encodeURIComponent(_C.slug||'')+(driveFolderId?('&folder='+encodeURIComponent(driveFolderId)):'');
    const res=await fetch('/.netlify/functions/drive-docs'+qs);
    if(!res.ok) throw new Error('HTTP '+res.status);
    const files=await res.json();
    if(!Array.isArray(files)||!files.length){
      el.innerHTML='<div class="empty-state" style="margin:0;padding:18px"><div class="icon">📄</div><div>No documents available</div></div>';
      return;
    }
    const si=files.filter(f=>/sailing.instruct/i.test(f.name));
    const nor=files.filter(f=>/notice.of.race/i.test(f.name));
    const other=files.filter(f=>!/sailing.instruct|notice.of.race/i.test(f.name));
    let html='';
    if(si.length){
      html+='<div style="font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin-bottom:8px">Always Available</div>';
      si.forEach(f=>{ html+=docCard({id:f.id,title:f.name.replace(/\.pdf$/i,''),subtitle:''},'📋'); });
    }
    if(nor.length){
      html+='<div style="font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin:16px 0 8px">Notice of Race</div>';
      nor.forEach(f=>{ html+=docCard({id:f.id,title:f.name.replace(/\.pdf$/i,''),subtitle:''},'🏁'); });
    }
    if(other.length){
      html+='<div style="font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin:16px 0 8px">Other Documents</div>';
      other.forEach(f=>{ html+=docCard({id:f.id,title:f.name.replace(/\.pdf$/i,''),subtitle:''},'📄'); });
    }
    el.innerHTML=html;
  }catch(e){
    el.innerHTML='<div class="empty-state" style="margin:0;padding:18px"><div class="icon">⚠️</div><div>Could not load documents</div></div>';
    console.error('drive-docs error',e);
  }
}

function renderDocs(){
  loadAndRenderDocs();
}
function docCard(doc,icon){
  return'<div style="background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:12px;padding:14px 16px;margin-bottom:10px;display:flex;align-items:center;gap:14px;">'+
    '<div style="font-size:1.8rem;flex-shrink:0">'+icon+'</div>'+
    '<div style="flex:1;min-width:0">'+
      '<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:1rem;font-weight:800;color:var(--white)">'+doc.title+'</div>'+
      '<div style="font-size:.8rem;color:var(--muted);margin-top:2px">'+doc.subtitle+'</div>'+
    '</div>'+
    '<button onclick="openDoc(\''+doc.id+'\',\''+doc.title.replace(/'/g,'&#39;')+'\')"\n'+
    '  style="flex-shrink:0;background:var(--teal);color:var(--navy-dark);border:none;border-radius:8px;'+
    '  padding:8px 14px;font-family:\'Barlow Condensed\',sans-serif;font-weight:800;font-size:.85rem;cursor:pointer;">'+
    'View</button></div>';
}
function openDoc(fileId,title){
  document.getElementById('pdfTitle').textContent=title;
  document.getElementById('pdfFrame').src='https://drive.google.com/file/d/'+fileId+'/preview';
  document.getElementById('pdfOverlay').style.display='flex';
}
function closeDoc(){
  document.getElementById('pdfOverlay').style.display='none';
  document.getElementById('pdfFrame').src='';
}

// ═══════════════════════════════════════════════════════════════
// SPONSORS
// ═══════════════════════════════════════════════════════════════
// Sponsors come from clubSettings.sponsors (settings.sponsors, DB) — match
// strings are compiled to RegExp here. Each entry: {match:"regex-string",
// name, tagline, logo, url}. Used to live in CLUB_CONFIG_<SLUG>.sponsors
// (a Netlify env var) — moved to the DB after adding one sponsor there
// pushed GBSC's combined env vars over AWS Lambda's 4KB total-size limit
// and silently broke every subsequent deploy (chat 2026-08-03). Read
// fresh from clubSettings each call rather than precomputed once, since
// clubSettings loads asynchronously (unlike the old window.CLUB, which
// was always ready before app.js even started) — see the two call sites
// (buildBoatGrid + _settingsReady) for why it's called from both places.
function showSponsor(raceName){
  const widget=document.getElementById('sponsorWidget');
  if(!raceName||!widget){return;}
  const sponsors=(clubSettings.sponsors||[]).map(s=>({...s, match:new RegExp(s.match,'i')}));
  const sponsor=sponsors.find(s=>s.match.test(raceName));
  if(!sponsor){widget.style.display='none';return;}
  const logo=document.getElementById('sponsorLogo');
  // The <img> starts with src="" in the HTML, which browsers treat as a
  // failed load and fires onerror (this.style.display='none') immediately
  // on page load, before any real sponsor is ever set — clear that inline
  // override here or a genuinely successful load stays invisible forever.
  logo.style.display='';
  logo.src=sponsor.logo;
  logo.alt=sponsor.name;
  document.getElementById('sponsorName').textContent=sponsor.name+(sponsor.tagline?' — '+sponsor.tagline:'');
  widget.href=sponsor.url;
  widget.style.display='flex';
}
let calLoaded=false, calView='date', calSchedule=[];

async function loadCalendarIfNeeded(){
  if(calLoaded) return;
  calLoaded=true;

  // Club doesn't use Halsail — build calendar from DB races (allRaces)
  if(!await halsailActiveReady()){
    calSchedule=allRaces.map(r=>({
      RaceID: r.id,
      Race:   r.label,
      Series: r.series||'Racing',
      Notes:  '',
      Start:  r.date.toISOString(),
      dateObj:r.date,
      Class:  'IRC',
    })).sort((a,b)=>a.dateObj-b.dateObj);
    setCalView(calView);
    return;
  }

  document.getElementById('calendarContent').innerHTML=
    '<div class="empty-state"><div class="icon">⏳</div><div>Loading schedule from Halsail…</div></div>';

  const raw=await halFetch('/GetSchedule/'+HAL_CLUB);
  if(!raw||raw._err||!Array.isArray(raw)){
    calLoaded=false;
    document.getElementById('calendarContent').innerHTML=
      '<div class="empty-state"><div class="icon">⚠</div>'+
      '<div>Could not load schedule<br><span style="font-size:.85rem;color:var(--muted)">'+(raw&&raw._err?raw._err:'No data')+'</span></div>'+
      '<button class="btn btn-ghost" style="padding:8px 16px;margin-top:10px" onclick="calLoaded=false;loadCalendarIfNeeded()">Try Again</button></div>';
    return;
  }

  // Filter to cruiser classes only, deduplicate by RaceID, sort by date
  const seen=new Set();
  calSchedule=raw
    .filter(r=>isCruiserClass(r.Class))
    .filter(r=>{ if(seen.has(r.RaceID))return false; seen.add(r.RaceID); return true; })
    .map(r=>({...r,dateObj:new Date(r.Start)}))
    .sort((a,b)=>a.dateObj-b.dateObj);

  // Share schedule data with Results tab if it hasn't loaded yet
  if(!halSchedule) halSchedule=raw;

  setCalView(calView);
}

function setCalView(v){
  calView=v;
  const activeStyle='font-family:Barlow Condensed,sans-serif;font-size:.85rem;font-weight:700;padding:5px 10px;border-radius:7px;cursor:pointer;border:1px solid var(--teal);background:var(--teal);color:var(--navy-dark);';
  const inactiveStyle='font-family:Barlow Condensed,sans-serif;font-size:.85rem;font-weight:700;padding:5px 10px;border-radius:7px;cursor:pointer;border:1px solid var(--border);background:transparent;color:var(--muted);';
  document.getElementById('calSeriesBtn').style.cssText=v==='series'?activeStyle:inactiveStyle;
  document.getElementById('calDateBtn').style.cssText=v==='date'?activeStyle:inactiveStyle;
  renderCalendar();
}

function renderCalendar(){
  if(calView==='date') renderCalByDate();
  else renderCalList();
}

function renderCalList(){
  const wrap=document.getElementById('calendarContent');
  if(!calSchedule.length){wrap.innerHTML='<div class="empty-state"><div class="icon">📅</div><div>No races found</div></div>';return;}

  const now=new Date();
  const nextEvt=calSchedule.find(r=>r.dateObj>=now);

  // Group by series
  const groups={};
  calSchedule.forEach(r=>{
    if(!groups[r.Series]) groups[r.Series]={series:r.Series,races:[]};
    if(!groups[r.Series].races.find(x=>x.RaceID===r.RaceID))
      groups[r.Series].races.push(r);
  });
  const sorted=Object.values(groups).sort((a,b)=>a.races[0].dateObj-b.races[0].dateObj);

  let html='';
  sorted.forEach(g=>{
    const isKotb=g.series.toLowerCase().includes('king');
    html+=`<div class="cal-group"><div class="cal-group-title">${g.series}</div>`;
    g.races.forEach(r=>{
      const d=r.dateObj;
      const isPast=d<now;
      const isNext=nextEvt&&r.RaceID===nextEvt.RaceID;
      const dayNum=d.getDate();
      const mon=d.toLocaleDateString('en-IE',{month:'short',timeZone:'Europe/Dublin'});
      const weekday=d.toLocaleDateString('en-IE',{weekday:'short',timeZone:'Europe/Dublin'});
      const time=d.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
      html+=`<div class="cal-race-row${isNext?' next-race':''}${isPast?' past':''}">
        <div class="cal-date${isPast?' past':''}">
          <div class="cal-date-day">${dayNum}</div>
          <div class="cal-date-mon">${mon}</div>
        </div>
        <div class="cal-info">
          <div class="cal-race-name">${halRaceLabel(r)}</div>
          <div class="cal-series-name">${weekday} · ${time}</div>
        </div>
        ${isNext?'<div class="cal-badge next">Next</div>':isKotb&&!isPast?'<div class="cal-badge kotb">KOTB</div>':isPast?'<div class="cal-badge past">Done</div>':''}
      </div>`;
    });
    html+='</div>';
  });
  wrap.innerHTML=html;
}

function renderCalByDate(){
  const wrap=document.getElementById('calendarContent');
  if(!calSchedule.length){wrap.innerHTML='<div class="empty-state"><div class="icon">📅</div><div>No races found</div></div>';return;}

  const now=new Date();
  const nextEvt=calSchedule.find(r=>r.dateObj>=now);

  // Group by month label e.g. "May 2026"
  const months={};
  calSchedule.forEach(r=>{
    const key=r.dateObj.toLocaleDateString('en-IE',{month:'long',year:'numeric',timeZone:'Europe/Dublin'});
    if(!months[key]) months[key]=[];
    months[key].push(r);
  });

  let html='';
  Object.entries(months).forEach(([monthLabel,races])=>{
    const isKotbGroup=races.some(r=>r.Series.toLowerCase().includes('king'));
    html+=`<div class="cal-group"><div class="cal-group-title">${monthLabel}</div>`;
    races.forEach(r=>{
      const d=r.dateObj;
      const isPast=d<now;
      const isNext=nextEvt&&r.RaceID===nextEvt.RaceID;
      const isKotb=r.Series.toLowerCase().includes('king');
      const dayNum=d.getDate();
      const mon=d.toLocaleDateString('en-IE',{month:'short',timeZone:'Europe/Dublin'});
      const weekday=d.toLocaleDateString('en-IE',{weekday:'short',timeZone:'Europe/Dublin'});
      const time=d.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
      const raceName=halRaceLabel(r);
      html+=`<div class="cal-race-row${isNext?' next-race':''}${isPast?' past':''}">
        <div class="cal-date${isPast?' past':''}">
          <div class="cal-date-day">${dayNum}</div>
          <div class="cal-date-mon">${mon}</div>
        </div>
        <div class="cal-info">
          <div class="cal-race-name">${raceName}</div>
          <div class="cal-series-name">${weekday} · ${time} · ${r.Series}</div>
        </div>
        ${isNext?'<div class="cal-badge next">Next</div>':isKotb&&!isPast?'<div class="cal-badge kotb">KOTB</div>':isPast?'<div class="cal-badge past">Done</div>':''}
      </div>`;
    });
    html+='</div>';
  });
  wrap.innerHTML=html;
  const nextEl=wrap.querySelector('.next-race');
  if(nextEl) nextEl.scrollIntoView({block:'center',behavior:'smooth'});
}

function bearing(lat1,lng1,lat2,lng2){
  const dLng=(lng2-lng1)*Math.PI/180;
  const l1=lat1*Math.PI/180,l2=lat2*Math.PI/180;
  const y=Math.sin(dLng)*Math.cos(l2);
  const x=Math.cos(l1)*Math.sin(l2)-Math.sin(l1)*Math.cos(l2)*Math.cos(dLng);
  return((Math.atan2(y,x)*180/Math.PI)+360)%360;
}
function dist(lat1,lng1,lat2,lng2){
  const R=6371000;
  const dLat=(lat2-lat1)*Math.PI/180,dLng=(lng2-lng1)*Math.PI/180;
  const a=Math.sin(dLat/2)**2+Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}

// ═══════════════════════════════════════════════════════════════
// COURSE DIAGRAM (SVG)
// ═══════════════════════════════════════════════════════════════
async function loadAndDrawCourse(){
  const [c]=await Promise.all([sbLoadCourse(), loadMarks(), loadLines()]);
  if(c){
    publishedCourse=c;
    if(isRO){
      roDashCoursePublished=true;
      updateROChips(roDashRegsCount,roDashProtestsCount,roDashCoursePublished);
    }
  }
  renderCourseDiagram();
}

// Skipper-side counterpart to loadAndDrawCourse() (left untouched above —
// still used by the RO login branch and the pre-login guest boot, neither
// of which has a specific boat to resolve a race for). Per-race courses
// (057): resolves THIS boat's own current race via its fleet, then loads
// THAT race's course instead of the club-wide 'current' one.
async function loadAndDrawCourseForBoat(){
  myResolvedRace=SCHEMA_HAS_PER_RACE_COURSES?getNextRaceForBoat(currentBoat):null;
  const [c]=await Promise.all([sbLoadCourseForRace(myResolvedRace), loadMarks(), loadLines()]);
  // Explicit reset (c||null), NOT loadAndDrawCourse()'s "only assign if
  // truthy" — as a boat's resolved race rolls forward over time, leaving
  // publishedCourse at its old value would show the PREVIOUS race's
  // course under the new race's context. Harmless in the single-course
  // model (only one durable row ever existed); a real bug once multiple
  // race-scoped rows exist.
  publishedCourse=c||null;
  renderCourseDiagram('courseDisplay',undefined,myResolvedRace);
}

// course/race are optional (per-race courses, 057) — default to the exact
// globals every existing bare call already used, so every zero-argument
// call site (RO chips, home chips, roCourseViewPanel) stays byte-identical.
// A boat-scoped caller (loadAndDrawCourseForBoat()) passes its own
// resolved course/race instead.
function getCourseState(course,race){
  course=course!==undefined?course:publishedCourse;
  race=race!==undefined?race:(myResolvedRace||nextRace);
  // Returns 'none' | 'pending' | 'stale' | 'live'
  // none    — no course has ever been published
  // pending — within pre-race window but course not yet published today
  // stale   — outside pre-race window, showing a previous course for reference
  // live    — course published within the pre-race window; treat as today's course
  if(!course) return 'none';
  const hasMarks=course.marks&&course.marks.length;
  const hasCourseCard=course.courseNumber&&Array.isArray(course.rounds)&&course.rounds.length;
  const hasLaidCourse=!!course.courseType;
  if(!hasMarks&&!hasCourseCard&&!hasLaidCourse) return 'none';
  const now=new Date();
  const windowMs=(clubSettings.pre_race_window_hours||12)*3600000;
  const hoursToRace=race?(race.date-now):Infinity;
  const hoursSincePublish=course.published_at?(now-new Date(course.published_at)):Infinity;
  const withinWindow=hoursToRace>=0&&hoursToRace<=windowMs;  // race is coming up soon
  const publishedRecently=hoursSincePublish<=windowMs;         // published within the window period
  if(withinWindow&&!publishedRecently) return 'pending';       // race soon, no course yet
  if(withinWindow&&publishedRecently)  return 'live';          // race soon AND course published
  return 'stale';                                              // no imminent race — show for reference
}

// ── GPX export ───────────────────────────────────────────────────────────────
// source: 'builder' → use live courseMarks from the RO Course Builder
//         'published' → use the last published course (skipper view)
function downloadCourseGpx(source){
  let markEntries;
  if(source==='builder'){
    if(_laidCourseMode){toast('Laid courses have no fixed marks — no GPX to export');return;}
    if(!courseMarks.length){toast('Add at least one mark first');return;}
    markEntries=courseMarks;
  } else {
    if(publishedCourse&&publishedCourse.courseType){toast('Laid courses have no fixed marks — no GPX to export');return;}
    if(!publishedCourse||!publishedCourse.marks||!publishedCourse.marks.length){
      toast(publishedCourse&&publishedCourse.courseNumber?'Course card courses have no GPX — marks not plotted':'No course published yet');
      return;
    }
    markEntries=(publishedCourse.marks||[]).map(m=>typeof m==='string'?{id:m,rounding:'port'}:m);
  }

  const resolvedMarks=markEntries.map(me=>{
    const m=MARKS.find(x=>x.id===me.id);
    return m?{...m,rounding:me.rounding||'port'}:null;
  }).filter(Boolean);

  // Determine which lines to use
  const gpxStartLine=source==='builder'
    ?getLineById(selectedStartLineId)
    :getLineById((publishedCourse&&publishedCourse.startLineId)||'club');
  const gpxFinishLine=source==='builder'
    ?getLineById(selectedFinishLineId)
    :getLineById((publishedCourse&&publishedCourse.finishLineId)||'club');
  const gpxStartPos=lineMidpoint(gpxStartLine);
  const gpxFinishPos=lineMidpoint(gpxFinishLine);
  const gpxSameLine=gpxStartLine.id===gpxFinishLine.id;

  // Neutral fallback, not GBSC's real name — see applyClubBranding() comment
  const clubShort=(window.CLUB&&window.CLUB.short)||'Club';
  const clubName=clubShort+' Racing';
  const raceName=nextRace?nextRace.label:'Course';

  // nextRace.date may be a string from the DB or a Date object — normalise it
  const rawDate=nextRace?nextRace.date:null;
  const raceDate=rawDate
    ?(rawDate instanceof Date?rawDate:new Date(rawDate)).toISOString()
    :new Date().toISOString();
  const dateStr=raceDate.split('T')[0];

  // ── Waypoints — include both endpoints so chart plotters can show the physical line ──
  const wptLines=[];
  // Start line endpoints
  wptLines.push(
    `  <wpt lat="${gpxStartLine.lat1.toFixed(6)}" lon="${gpxStartLine.lng1.toFixed(6)}">\n`+
    `    <name>${gpxStartLine.name} — Pin End</name>\n    <sym>Flag, Green</sym>\n  </wpt>`
  );
  wptLines.push(
    `  <wpt lat="${gpxStartLine.lat2.toFixed(6)}" lon="${gpxStartLine.lng2.toFixed(6)}">\n`+
    `    <name>${gpxStartLine.name} — Boat End</name>\n    <sym>Flag, Blue</sym>\n  </wpt>`
  );
  // Finish line endpoints (skip if same as start)
  if(!gpxSameLine){
    wptLines.push(
      `  <wpt lat="${gpxFinishLine.lat1.toFixed(6)}" lon="${gpxFinishLine.lng1.toFixed(6)}">\n`+
      `    <name>${gpxFinishLine.name} — Pin End</name>\n    <sym>Flag, Green</sym>\n  </wpt>`
    );
    wptLines.push(
      `  <wpt lat="${gpxFinishLine.lat2.toFixed(6)}" lon="${gpxFinishLine.lng2.toFixed(6)}">\n`+
      `    <name>${gpxFinishLine.name} — Boat End</name>\n    <sym>Flag, Red</sym>\n  </wpt>`
    );
  }
  resolvedMarks.forEach((m,i)=>{
    wptLines.push(
      `  <wpt lat="${m.lat.toFixed(6)}" lon="${m.lng.toFixed(6)}">\n`+
      `    <name>${m.name}</name>\n`+
      `    <desc>Mark ${i+1} \u2014 ${m.rounding==='port'?'Port rounding':'Starboard rounding'}</desc>\n`+
      `    <sym>Waypoint</sym>\n  </wpt>`
    );
  });

  // ── Route — midpoints used for the route line ──────────────────
  const rteptLines=[];
  rteptLines.push(
    `    <rtept lat="${gpxStartPos.lat.toFixed(6)}" lon="${gpxStartPos.lng.toFixed(6)}">\n      <name>Start — ${gpxStartLine.name}</name>\n    </rtept>`
  );
  resolvedMarks.forEach(m=>{
    rteptLines.push(
      `    <rtept lat="${m.lat.toFixed(6)}" lon="${m.lng.toFixed(6)}">\n`+
      `      <name>${m.name}</name>\n`+
      `      <desc>${m.rounding==='port'?'Port':'Stbd'}</desc>\n    </rtept>`
    );
  });
  rteptLines.push(
    `    <rtept lat="${gpxFinishPos.lat.toFixed(6)}" lon="${gpxFinishPos.lng.toFixed(6)}">\n      <name>Finish — ${gpxFinishLine.name}</name>\n    </rtept>`
  );

  const gpx=
`<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="${clubName}"
  xmlns="http://www.topografix.com/GPX/1/1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${raceName}</name>
    <desc>Course published by ${clubName}</desc>
    <time>${raceDate}</time>
  </metadata>
${wptLines.join('\n')}
  <rte>
    <name>${raceName}</name>
${rteptLines.join('\n')}
  </rte>
</gpx>`;

  const filename=`${clubShort.toLowerCase()}-course-${dateStr}.gpx`;
  const blob=new Blob([gpx],{type:'application/gpx+xml'});

  // Web Share API — iOS Safari 15+ and Android Chrome 86+.
  // Use text/xml (in Chrome's allowlist); apps identify GPX by .gpx extension.
  const shareFile=new File([blob],filename,{type:'text/xml'});
  if(navigator.share && navigator.canShare && navigator.canShare({files:[shareFile]})){
    navigator.share({files:[shareFile],title:raceName})
      .catch(e=>{ if(e.name!=='AbortError') _gpxAnchorDownload(blob,filename); });
    return;
  }

  // Desktop / older browser fallback: anchor download
  _gpxAnchorDownload(blob,filename);
}

function _gpxAnchorDownload(blob,filename){
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.setAttribute('download',filename);
  document.body.appendChild(a);
  a.click();
  setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},1000);
  toast('GPX downloaded — check your Downloads folder');
}

// ── Shared SVG builder — used by both the published diagram and the RO live preview ──
// startLine / finishLine: objects from LINES[]. When omitted, falls back to LINES[0] (club).
function buildCourseSvg(markEntries, wDeg, startLine, finishLine){
  const _sl=startLine||getLineById('club');
  const _fl=finishLine||getLineById('club');
  const sameLine=_sl.id===_fl.id;

  const resolvedMarks=markEntries.map(me=>{
    const m=MARKS.find(x=>x.id===me.id);
    return m?{...m,rounding:me.rounding||'port',stage:me.stage}:null;
  }).filter(Boolean);
  // Course-card entries tag each mark with a "stage" (round) index so
  // repeat visits to the same mark from different rounds read as distinct
  // legs instead of overlapping — see parseCourseCardMarks(). Avoids red/
  // green since those already mean port/starboard rounding on each mark.
  const STAGE_COLORS=['#00b4d8','#fee01e','#ff8c42','#9b59b6','#5c9bd6','#e91e8c'];
  const hasStages=resolvedMarks.some(m=>m.stage!=null);

  // Build geo list: start endpoints first, then finish endpoints (if different), then marks.
  // Index map:  0=sl.p1  1=sl.p2  [2=fl.p1  3=fl.p2 if different]  then marks
  const geoList=[
    {lat:_sl.lat1,lng:_sl.lng1},
    {lat:_sl.lat2,lng:_sl.lng2},
    ...(!sameLine?[{lat:_fl.lat1,lng:_fl.lng1},{lat:_fl.lat2,lng:_fl.lng2}]:[]),
    ...resolvedMarks.map(m=>({lat:m.lat,lng:m.lng}))
  ];
  const refLat=geoList.reduce((s,p)=>s+p.lat,0)/geoList.length;
  const refLng=geoList.reduce((s,p)=>s+p.lng,0)/geoList.length;
  const cosLat=Math.cos(refLat*Math.PI/180);
  const raw=geoList.map(p=>({x:(p.lng-refLng)*cosLat,y:-(p.lat-refLat)}));

  const SVG_W=320,SVG_H=300,PAD=44;
  const rawXs=raw.map(p=>p.x),rawYs=raw.map(p=>p.y);
  const minX=Math.min(...rawXs),maxX=Math.max(...rawXs);
  const minY=Math.min(...rawYs),maxY=Math.max(...rawYs);
  const rangeX=maxX-minX||0.001,rangeY=maxY-minY||0.001;
  const usableW=SVG_W-PAD*2,usableH=SVG_H-PAD*2;
  const scale=Math.min(usableW/rangeX,usableH/rangeY);
  const scaledW=rangeX*scale,scaledH=rangeY*scale;
  const ox=PAD+(usableW-scaledW)/2-minX*scale;
  const oy=PAD+(usableH-scaledH)/2-minY*scale;
  const toSvg=p=>({x:p.x*scale+ox,y:p.y*scale+oy});
  const svgPts=raw.map(toSvg);

  const slP1=svgPts[0], slP2=svgPts[1];
  const slMid={x:(slP1.x+slP2.x)/2, y:(slP1.y+slP2.y)/2};
  const flP1=sameLine?slP1:svgPts[2], flP2=sameLine?slP2:svgPts[3];
  const flMid=sameLine?slMid:{x:(flP1.x+flP2.x)/2, y:(flP1.y+flP2.y)/2};
  const markOffset=sameLine?2:4;
  // markPts is each mark's TRUE projected position — course legs always
  // connect to it exactly, so the route stays geographically accurate.
  const markPts=svgPts.slice(markOffset);
  const route=[slMid,...markPts,flMid];

  let svgParts=[];
  const satFilter=mapTileMode!=='off'?`<filter id="ts" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="1.8" flood-color="rgba(0,0,0,0.95)"/></filter>`:'';
  const tf=mapTileMode!=='off'?' filter="url(#ts)"':'';
  svgParts.push(`<defs>
    <marker id="ca" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
      <path d="M0,0.5 L0,3.5 L4,2 z" fill="rgba(0,180,216,0.8)"/>
    </marker>
    <marker id="cr" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
      <path d="M0,0.5 L0,3.5 L4,2 z" fill="rgba(122,143,166,0.45)"/>
    </marker>
    <marker id="cw" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
      <path d="M0,0.5 L0,3.5 L4,2 z" fill="rgba(255,170,0,0.9)"/>
    </marker>
    ${hasStages?STAGE_COLORS.map((col,i)=>`<marker id="ca-s${i}" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto"><path d="M0,0.5 L0,3.5 L4,2 z" fill="${col}"/></marker>`).join(''):''}
    ${satFilter}
  </defs>`);

  if(mapTileMode!=='off'){
    svgParts.push(...buildSatTiles(refLat,refLng,cosLat,scale,ox,oy,SVG_W,SVG_H));
  }

  const NR=4;
  for(let i=0;i<route.length-1;i++){
    const p1=route[i],p2=route[i+1];
    const dx=p2.x-p1.x,dy=p2.y-p1.y,len=Math.sqrt(dx*dx+dy*dy)||1;
    const sx=p1.x+dx/len*NR,sy=p1.y+dy/len*NR;
    const ex=p2.x-dx/len*(NR+2),ey=p2.y-dy/len*(NR+2);
    // Colour each leg by the stage of the mark it's approaching — falls
    // back to the original fixed teal when no mark carries a stage (the
    // manual Course Builder never sets one).
    const destIdx=i<resolvedMarks.length?i:resolvedMarks.length-1;
    const destStage=resolvedMarks[destIdx]&&resolvedMarks[destIdx].stage;
    const legStroke=hasStages&&destStage!=null?STAGE_COLORS[destStage%STAGE_COLORS.length]:'rgba(0,180,216,0.6)';
    const legMarker=hasStages&&destStage!=null?`url(#ca-s${destStage%STAGE_COLORS.length})`:'url(#ca)';
    svgParts.push(`<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${legStroke}" stroke-width="1.8" marker-end="${legMarker}"/>`);
  }

  // A mark rounded more than once (course-card "Cage (S)" in round 1, then
  // "Cage (P)" in round 2 — same real buoy) is drawn ONCE, at its one true
  // position — no duplicate circles, no offsetting. Each rounding just adds
  // its own PORT/STBD line, stacked in course order under the mark's name.
  const uniqueMarks=[];
  const uniqueIdx={};
  resolvedMarks.forEach((m,i)=>{
    if(uniqueIdx[m.id]===undefined){
      uniqueIdx[m.id]=uniqueMarks.length;
      uniqueMarks.push({...m, roundings:[m.rounding], ptIndex:i});
    } else {
      uniqueMarks[uniqueIdx[m.id]].roundings.push(m.rounding);
    }
  });
  uniqueMarks.forEach(m=>{
    const p=markPts[m.ptIndex];
    const cx=p.x.toFixed(1), cy=p.y.toFixed(1);
    const r=NR, top=(p.y-r).toFixed(1), bot=(p.y+r).toFixed(1);
    if(m.roundings.length===1){
      const rnd=m.roundings[0];
      const rndCol=rnd==='port'?'#e63946':'#2dc653';
      // Half-circle paths split vertically at cx:
      //   left  half: arc sweeps counterclockwise (flag 0)
      //   right half: arc sweeps clockwise       (flag 1)
      const leftHalf =`M ${cx} ${top} A ${r} ${r} 0 0 0 ${cx} ${bot} Z`;
      const rightHalf=`M ${cx} ${top} A ${r} ${r} 0 0 1 ${cx} ${bot} Z`;
      // Port rounding  → red   left half,  mark-colour right half
      // Stbd rounding  → mark-colour left, green right half
      const [leftFill,rightFill]=rnd==='port'
        ?[rndCol, m.colour+'cc']
        :[m.colour+'cc', rndCol];
      svgParts.push(`<circle cx="${cx}" cy="${cy}" r="${r+3}" fill="${m.colour}12" stroke="${m.colour}" stroke-width="0.7" opacity="0.55"/>`);
      svgParts.push(`<path d="${leftHalf}"  fill="${leftFill}"  opacity="0.85"/>`);
      svgParts.push(`<path d="${rightHalf}" fill="${rightFill}" opacity="0.85"/>`);
    } else {
      // Rounded more than once with (potentially) different sides on each
      // pass — a single half-circle split can't represent that, so the
      // circle stays neutral and the stacked text below carries each one.
      svgParts.push(`<circle cx="${cx}" cy="${cy}" r="${r+3}" fill="${m.colour}12" stroke="${m.colour}" stroke-width="0.7" opacity="0.55"/>`);
      svgParts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${m.colour}55"/>`);
    }
    // Circle outline & centre dot
    svgParts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${m.colour}" stroke-width="1.5"/>`);
    svgParts.push(`<circle cx="${cx}" cy="${cy}" r="1.5" fill="${m.colour}"/>`);
    // Label: name above, PORT/STBD below — one line per rounding, in
    // course order, first on top.
    const labelLeft=p.x<=SVG_W/2;
    const lx=(labelLeft?p.x-r-4:p.x+r+4).toFixed(1);
    const anchor=labelLeft?'end':'start';
    svgParts.push(`<text x="${lx}" y="${(p.y-2).toFixed(1)}" text-anchor="${anchor}" fill="${m.colour}" font-family="Barlow Condensed,sans-serif" font-size="9" font-weight="400"${tf}>${m.name}</text>`);
    m.roundings.forEach((rnd,idx)=>{
      const rndCol=rnd==='port'?'#e63946':'#2dc653';
      const ly=(p.y+7+idx*9).toFixed(1);
      svgParts.push(`<text x="${lx}" y="${ly}" text-anchor="${anchor}" fill="${rndCol}" font-family="Barlow Condensed,sans-serif" font-size="7.5" font-weight="700"${tf}>${rnd==='port'?'PORT':'STBD'}</text>`);
    });
  });

  // ── Start / finish line rendering ────────────────────────────────────────
  // drawRaceLine(p1, p2, label, col) — draws the physical line + endpoint dots + label
  const drawRaceLine=(p1,p2,label,col)=>{
    const isPoint=Math.abs(p1.x-p2.x)<0.5&&Math.abs(p1.y-p2.y)<0.5; // same coords = placeholder
    if(isPoint){
      // Fallback: single decorated circle (same as old S/F rendering)
      const R=NR+1,px=p1.x.toFixed(1),py=p1.y.toFixed(1);
      svgParts.push(`<circle cx="${px}" cy="${py}" r="${R+4}" fill="none" stroke="${col}" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.55"/>`);
      svgParts.push(`<circle cx="${px}" cy="${py}" r="${R}" fill="${col}26" stroke="${col}" stroke-width="2"/>`);
      svgParts.push(`<text x="${px}" y="${(p1.y+0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="${col}" font-family="Barlow Condensed,sans-serif" font-size="8" font-weight="800"${tf}>${label}</text>`);
    } else {
      // Real two-point line
      svgParts.push(`<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${col}" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>`);
      svgParts.push(`<circle cx="${p1.x.toFixed(1)}" cy="${p1.y.toFixed(1)}" r="3" fill="${col}" opacity="0.9"/>`);
      svgParts.push(`<circle cx="${p2.x.toFixed(1)}" cy="${p2.y.toFixed(1)}" r="3" fill="${col}" opacity="0.9"/>`);
      const mx=((p1.x+p2.x)/2).toFixed(1), my=((p1.y+p2.y)/2-6).toFixed(1);
      svgParts.push(`<text x="${mx}" y="${my}" text-anchor="middle" fill="${col}" font-family="Barlow Condensed,sans-serif" font-size="8" font-weight="800"${tf}>${label}</text>`);
    }
  };
  if(sameLine){
    drawRaceLine(slP1,slP2,'S/F','#00b4d8');
  } else {
    drawRaceLine(slP1,slP2,'START','#00b4d8');
    drawRaceLine(flP1,flP2,'FINISH','#2dc653');
  }

  {
    const nx=SVG_W-18,ny=32,nh=14;
    svgParts.push(`<line x1="${nx}" y1="${ny+nh/2}" x2="${nx}" y2="${ny-nh/2}" stroke="rgba(180,200,220,0.55)" stroke-width="1.5" marker-end="url(#ca)"/>`);
    svgParts.push(`<text x="${nx}" y="${ny+nh/2+10}" text-anchor="middle" fill="rgba(122,143,166,0.65)" font-family="Barlow Condensed,sans-serif" font-size="8" font-weight="700"${tf}>N</text>`);
  }

  if(wDeg!=null){
    const wCX=20,wCY=24,wLen=13;
    const wRad=(wDeg+180)*Math.PI/180;
    const arrowX=(wCX+Math.sin(wRad)*wLen).toFixed(1);
    const arrowY=(wCY-Math.cos(wRad)*wLen).toFixed(1);
    svgParts.push(`<line x1="${wCX}" y1="${wCY}" x2="${arrowX}" y2="${arrowY}" stroke="rgba(255,170,0,0.75)" stroke-width="2" marker-end="url(#cw)"/>`);
    svgParts.push(`<text x="${wCX}" y="${wCY+13}" text-anchor="middle" fill="rgba(255,170,0,0.75)" font-family="Barlow Condensed,sans-serif" font-size="8" font-weight="700"${tf}>${wDeg}°</text>`);
  }

  return `<svg viewBox="0 0 ${SVG_W} ${SVG_H}" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block">${svgParts.join('\n')}</svg>`;
}

// ── RO live course preview ────────────────────────────────────────────────
function renderRoCoursePreview(){
  const wrap=document.getElementById('roCoursePreview');
  if(!wrap) return;
  if(_laidCourseMode){
    if(!_laidCourseType){
      wrap.innerHTML='<div class="ro-preview-empty">Pick a course shape above to preview</div>';
      return;
    }
    const wl=_laidCourseType==='windward_leeward';
    wrap.innerHTML=buildLaidCourseSvg(_laidCourseType, resolveWindDeg(), _laidCourseLaps, wl?_laidStartPct:null, wl&&_laidSpreader);
    return;
  }
  if(!courseMarks.length){
    wrap.innerHTML='<div class="ro-preview-empty">Tap marks above to preview the course</div>';
    return;
  }
  wrap.innerHTML=buildCourseSvg(courseMarks, resolveWindDeg(),
    getLineById(selectedStartLineId), getLineById(selectedFinishLineId));
}

// ── Course mode toggle (Marks-Based vs Laid Course) ───────────────────────
function setCourseMode(mode){
  _laidCourseMode=(mode==='laid');
  const marksBtn=document.getElementById('courseModeMarksBtn');
  const laidBtn=document.getElementById('courseModeLaidBtn');
  const marksSec=document.getElementById('courseMarksSection');
  const laidSec=document.getElementById('courseLaidSection');
  if(marksBtn) marksBtn.classList.toggle('active',!_laidCourseMode);
  if(laidBtn) laidBtn.classList.toggle('active',_laidCourseMode);
  if(marksSec) marksSec.style.display=_laidCourseMode?'none':'';
  if(laidSec) laidSec.style.display=_laidCourseMode?'':'none';
  renderRoCoursePreview();
}
function setLaidCourseType(type){
  _laidCourseType=type;
  ['windward_leeward','triangle','trapezoid'].forEach(t=>{
    const btn=document.getElementById('laidTypeBtn-'+t);
    if(btn) btn.classList.toggle('active',t===type);
  });
  const row=document.getElementById('laidStartRow');
  if(row) row.style.display=type==='windward_leeward'&&SCHEMA_HAS_LAID_START_OFFSET?'':'none';
  const spRow=document.getElementById('laidSpreaderRow');
  if(spRow) spRow.style.display=type==='windward_leeward'&&SCHEMA_HAS_LAID_SPREADER?'':'none';
  renderRoCoursePreview();
}
// Start/finish position control (windward-leeward): read it into _laidStartPct
function updateLaidStartPos(){
  const above=(document.getElementById('laidStartPos')||{}).value==='above';
  const pctEl=document.getElementById('laidStartPct');
  let pct=Math.round(parseFloat(pctEl&&pctEl.value));
  if(!(pct>=1&&pct<=90)) pct=20;
  _laidStartPct=above?pct:null;
  _syncLaidStartUi();
  renderRoCoursePreview();
}
// ...and set it from a saved course / template
function setLaidStartPct(pct){
  _laidStartPct=pct>=1&&pct<=90?Math.round(pct):null;
  const sel=document.getElementById('laidStartPos'), pctEl=document.getElementById('laidStartPct');
  if(sel) sel.value=_laidStartPct?'above':'below';
  if(pctEl&&_laidStartPct) pctEl.value=_laidStartPct;
  _syncLaidStartUi();
}
function updateLaidSpreader(on){
  _laidSpreader=!!on;
  renderRoCoursePreview();
}
function setLaidSpreader(on){
  _laidSpreader=!!on;
  const cb=document.getElementById('laidSpreader');
  if(cb) cb.checked=_laidSpreader;
}
function _syncLaidStartUi(){
  const pr=document.getElementById('laidStartPctRow'), hint=document.getElementById('laidStartHint');
  if(pr) pr.style.display=_laidStartPct?'':'none';
  if(hint) hint.textContent=_laidStartPct
    ?'The line sits '+_laidStartPct+'% of the way from the leeward mark to the windward mark. Boats finish upwind: round the last leeward mark and sail up to the line.'
    :'';
}
function updateLaidLaps(v){
  _laidCourseLaps=Math.max(1,Math.min(10,parseInt(v)||1));
  renderRoCoursePreview();
}

// ── Laid Course conceptual diagram ─────────────────────────────────────────
// No fixed mark coordinates exist for a laid course — this draws a stylised,
// schematic view of the course SHAPE (dashed legs = "not to exact bearing"),
// reusing the same visual language (colours, wind/north arrows) as
// buildCourseSvg so it feels consistent with the real mark-based diagram.
function buildLaidCourseSvg(courseType, wDeg, laps, startPct, spreader){
  // Wider than the other course types need on their own so a true
  // equilateral triangle (mark 2 pulled a full sin(60°)·side off the 1-3
  // axis, per RRS Appendix S's actual 60-60-60 proportions) still has
  // clearance from the left edge for its mark circle — see triangle block.
  const SVG_W=360, SVG_H=300;
  const cx=SVG_W/2, startY=SVG_H-40, windY=46;
  const RED='#e63946', YEL='#fee01e', GRN='#2dc653', TEAL='#00b4d8';
  const sf={x:cx,y:startY};
  let pts=[]; // [{x,y,label,colour}]
  let legs=[]; // ordered points incl. sf at start/end
  if(courseType==='triangle'){
    // A real club triangle sits on the same windward/leeward axis as a
    // normal W/L leg — 1 (windward) directly above 3 (leeward) — with a
    // single gybe mark (2) offset to one side, conventionally the left.
    // Only the first time up the course goes via the gybe mark: RRS
    // Appendix S Course TW only sails the full triangle once, every extra
    // lap is a direct 1-3 (TW3 = Start-1-2-3-1-3-Finish, not -1-2-3-1-2-3-).
    //
    // Genuinely equilateral (60-60-60), not just "offset to the left": with
    // 1 and 3 on the same vertical (side length L = leeY-windY), mark 2 sits
    // at the triangle's apex — perpendicular distance L·sin(60°) from the
    // 1-3 axis, level with its midpoint — matching RRS Appendix S's diagram
    // instead of the previous shallow "kite" shape.
    const leeY=206, L=leeY-windY;
    const p1={x:cx,y:windY,label:'1 · Windward',colour:RED};
    const p2={x:cx-L*Math.sin(Math.PI/3),y:(windY+leeY)/2,label:'2 · Gybe',colour:YEL,labelSide:'right'};
    const p3={x:cx,y:leeY,label:'3 · Leeward',colour:GRN};
    pts=[p1,p2,p3];
    legs=[sf,p1,p2,p3];
    for(let i=1;i<laps;i++) legs.push(p1,p3);
    legs.push(sf);
  } else if(courseType==='trapezoid'){
    // Not an Appendix S term (no official "Olympic course" in the current
    // RRS) — matches RRS Appendix S's "offset mark" idea instead (Course
    // LA/WA's mark "1a"): a spreader/offset mark right beside the windward
    // mark, letting boats bear away cleanly after a crowded rounding. Per
    // club convention (chat 2026-07-24): spreader to the LEFT of windward,
    // with a second leeward mark (4) directly below it forming a parallel
    // downwind leg — a true trapezoid shape (1-3 axis on the right, 2-4
    // axis on the left). ROs run as many standard 1-3 windward/leeward laps
    // as they like; only the FINAL lap peels off via the spreader down the
    // parallel leg to the second leeward mark, where the fleet finishes.
    const p1={x:cx,y:windY,label:'1 · Windward',colour:RED,labelSide:'right'};
    const p2={x:cx-42,y:windY+22,label:'2 · Spreader',colour:YEL};
    const p3={x:cx,y:206,label:'3 · Leeward',colour:GRN};
    const p4={x:cx-42,y:206,label:'4 · Leeward (Fin)',colour:GRN};
    // Mark 3 only actually gets rounded on laps 2+ — on a single-lap
    // trapezoid the fleet goes straight from the spreader to the finish
    // mark, so leave it off the diagram rather than show an unused mark.
    pts=laps>1?[p1,p2,p3,p4]:[p1,p2,p4];
    legs=[sf];
    for(let i=1;i<laps;i++) legs.push(p1,p3);
    legs.push(p1,p2,p4,sf);
  } else { // windward_leeward
    const p1={x:cx,y:windY,label:'Windward',colour:RED};
    const lee={x:cx,y:206,label:'Leeward',colour:GRN};
    // Line above the leeward mark: startPct of the way from leeward to windward
    if(startPct) sf.y=lee.y-(lee.y-windY)*startPct/100;
    // Optional spreader (offset) mark: same place as the trapezoid's — left
    // of and just below windward. With it the beat (leeward -> windward) and
    // the run (spreader -> leeward) are different lines, each sailed one way,
    // so they're drawn as single filleted lines instead of the two-lane
    // "running track" a plain up-and-down leg gets.
    const sp=spreader?{x:cx-42,y:windY+22,label:'Spreader',colour:YEL}:null;
    const top=sp?[p1,sp]:[p1]; // what "going round the windward end" visits
    pts=sp?[p1,sp,lee]:[p1,lee];
    legs=[sf];
    for(let i=0;i<laps;i++) legs.push(...top,lee);
    // With the line between the marks the fleet finishes UPWIND — round the
    // last leeward mark and beat up to the line. Below the leeward mark the
    // finish stays downwind from the windward end, as before.
    if(startPct) legs.push(sf);
    else legs.push(...top,sf);
  }

  let svgParts=[];
  svgParts.push(`<defs>
    <marker id="lca" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
      <path d="M0,0.5 L0,3.5 L4,2 z" fill="rgba(0,180,216,0.7)"/>
    </marker>
  </defs>`);

  // Route rendering. Two genuinely different situations, per club
  // convention (chat 2026-07-26) — these are conceptual diagrams, not
  // accurate ones, so a small constant offset is enough, no need to taper
  // it in from a true single centreline:
  //  - A leg sailed in BOTH directions (e.g. the windward/leeward leg, or a
  //    triangle's direct 1-3 leg on later laps) is drawn as two parallel
  //    lines offset a small fixed distance either side of the true
  //    mark-to-mark line — one lane per direction, each with its own arrow
  //    — closed off at each end by a true semicircular arc that goes
  //    around the mark itself, exactly like a running track's rounded end.
  //    "×N laps" already tells the reader how many times it's sailed, so
  //    this is drawn once no matter the lap count.
  //  - A leg sailed in ONE direction only (e.g. the triangle's gybe mark,
  //    or the trapezoid's spreader) is a single line, corner-filleted with
  //    a true tangent-circle arc at the mark so the curve's sweep matches
  //    the boat's actual turn angle.
  const allPts=[sf,...pts];
  const idOf=new Map(allPts.map((p,i)=>[p,i]));
  const trimKey=(p,dx,dy)=>p.x.toFixed(1)+','+p.y.toFixed(1)+':'+dx.toFixed(2)+','+dy.toFixed(2);
  const trims=new Map();
  const R_FILLET=11, LANE=10;

  // Windward-leeward WITH a spreader: an explicit, geometrically true track.
  // Every mark is rounded to port, i.e. anticlockwise as drawn: the run comes
  // down the LEFT of the leeward mark and loops under it, the beat goes up the
  // RIGHT side, over the top of windward, above and round the spreader, and
  // back down. Each mark is a circle of radius LANE; each leg is the straight
  // line touching its two marks on the port side (offset LANE to the left of
  // the direction of travel), joined by an arc round each mark. Start/finish
  // are points, offset the same way, so the start and the beat share one lane
  // and an upwind finish arrives up it. Segments sailed again on later laps
  // are drawn once. Every other layout keeps the generic drawing below.
  let customRoute=false;
  if(courseType==='windward_leeward'&&spreader){
    customRoute=true;
    const ST='rgba(0,180,216,0.7)';
    const off=(a,b)=>{ const dx=b.x-a.x, dy=b.y-a.y, l=Math.hypot(dx,dy)||1; return {x:-dy/l*LANE, y:dx/l*LANE}; };
    const ends=[];
    for(let i=0;i<legs.length-1;i++){
      const a=legs[i], b=legs[i+1], n=off(a,b);
      ends.push({a,b,A:{x:a.x+n.x,y:a.y+n.y},B:{x:b.x+n.x,y:b.y+n.y}});
    }
    const segs=new Set(), arcs=new Set();
    ends.forEach((e,i)=>{
      const k=idOf.get(e.a)+'>'+idOf.get(e.b);
      if(!segs.has(k)){
        segs.add(k);
        svgParts.push(`<line x1="${e.A.x.toFixed(1)}" y1="${e.A.y.toFixed(1)}" x2="${e.B.x.toFixed(1)}" y2="${e.B.y.toFixed(1)}" stroke="${ST}" stroke-width="1.8" marker-end="url(#lca)"/>`);
      }
      const nx=ends[i+1];
      if(!nx||!pts.includes(e.b)) return;
      const ka=k+'>'+idOf.get(nx.b);
      if(arcs.has(ka)) return;
      arcs.add(ka);
      const m=e.b;
      const aIn=Math.atan2(e.B.y-m.y,e.B.x-m.x), aOut=Math.atan2(nx.A.y-m.y,nx.A.x-m.x);
      const delta=(((aIn-aOut)%(2*Math.PI))+2*Math.PI)%(2*Math.PI); // anticlockwise sweep, as drawn
      if(delta<0.01) return;
      svgParts.push(`<path d="M${e.B.x.toFixed(1)},${e.B.y.toFixed(1)} A${LANE},${LANE} 0 ${delta>Math.PI?1:0},0 ${nx.A.x.toFixed(1)},${nx.A.y.toFixed(1)}" fill="none" stroke="${ST}" stroke-width="1.8"/>`);
    });
  }

  // Which undirected leg-keys get sailed in both directions somewhere in
  // the route (repeat laps on a W/L-type leg) vs. only ever one way. Only
  // counts between two real marks — the start/finish point reuses the
  // windward mark's line for both the opening leg and the final approach,
  // which share a key but aren't actually a repeat-sailed leg the way a
  // genuine W/L up-and-down leg is, so sf never gets a lane pair.
  const pointByIdx=new Map(allPts.map((p,i)=>[i,p]));
  const dirsOnLeg=new Map();
  for(let i=0;i<legs.length-1;i++){
    const ia=idOf.get(legs[i]), ib=idOf.get(legs[i+1]);
    const k=ia<ib?ia+'-'+ib:ib+'-'+ia;
    if(!dirsOnLeg.has(k)) dirsOnLeg.set(k,new Set());
    dirsOnLeg.get(k).add(ia<ib?'f':'r');
  }
  const bothWays=new Set([...dirsOnLeg].filter(([k,s])=>{
    if(s.size<=1) return false;
    const [loI,hiI]=k.split('-');
    return pts.includes(pointByIdx.get(+loI)) && pts.includes(pointByIdx.get(+hiI));
  }).map(([k])=>k));

  // Corner fillets — one per distinct one-way rounding actually on the
  // course (dedup handles repeat laps reusing the same in/out pair). A
  // genuine reversal (dot≈-1) is skipped entirely — that's handled by the
  // stadium cap below, not a fillet. Where one side of a real corner leads
  // straight into a stadium leg (e.g. the triangle's leeward mark, entered
  // from the gybe mark but then repeating 1-3 for extra laps), the fillet
  // still rounds the corner but bridges straight to the true mark position
  // on that side rather than trying to line up with the lane's small
  // sideways offset — close enough for a conceptual diagram.
  const seenCorner=new Set();
  for(let i=1;!customRoute&&i<legs.length-1;i++){
    const mark=legs[i];
    if(!pts.includes(mark)) continue; // only real course marks get rounding treatment
    const prev=legs[i-1], next=legs[i+1];
    const ia=idOf.get(prev), im=idOf.get(mark), ib=idOf.get(next);
    const kIn=ia<im?ia+'-'+im:im+'-'+ia, kOut=im<ib?im+'-'+ib:ib+'-'+im;
    const dinx=mark.x-prev.x, diny=mark.y-prev.y, dinLen=Math.sqrt(dinx*dinx+diny*diny)||1;
    const doutx=next.x-mark.x, douty=next.y-mark.y, doutLen=Math.sqrt(doutx*doutx+douty*douty)||1;
    const uinx=dinx/dinLen, uiny=diny/dinLen, uoutx=doutx/doutLen, uouty=douty/doutLen;
    if(uinx*uoutx+uiny*uouty<-0.85) continue; // reversal — handled by the stadium cap
    const sig=pts.indexOf(mark)+'|'+uinx.toFixed(2)+','+uiny.toFixed(2)+'|'+uoutx.toFixed(2)+','+uouty.toFixed(2);
    if(seenCorner.has(sig)) continue;
    seenCorner.add(sig);
    const rinx=-uinx, riny=-uiny;
    const phi=Math.acos(Math.max(-1,Math.min(1,rinx*uoutx+riny*uouty)));
    if(phi>0.08){
      const t=R_FILLET/Math.tan(phi/2);
      const A={x:mark.x+rinx*t, y:mark.y+riny*t};
      const B={x:mark.x+uoutx*t, y:mark.y+uouty*t};
      const sweepFlag=(uinx*uouty-uiny*uoutx)>0?1:0;
      svgParts.push(`<path d="M${A.x.toFixed(1)},${A.y.toFixed(1)} A${R_FILLET},${R_FILLET} 0 0,${sweepFlag} ${B.x.toFixed(1)},${B.y.toFixed(1)}" fill="none" stroke="rgba(0,180,216,0.7)" stroke-width="1.8"/>`);
      if(bothWays.has(kIn)){
        svgParts.push(`<line x1="${mark.x.toFixed(1)}" y1="${mark.y.toFixed(1)}" x2="${A.x.toFixed(1)}" y2="${A.y.toFixed(1)}" stroke="rgba(0,180,216,0.7)" stroke-width="1.8"/>`);
      } else {
        trims.set(trimKey(mark,-uinx,-uiny), t);
      }
      if(bothWays.has(kOut)){
        svgParts.push(`<line x1="${B.x.toFixed(1)}" y1="${B.y.toFixed(1)}" x2="${mark.x.toFixed(1)}" y2="${mark.y.toFixed(1)}" stroke="rgba(0,180,216,0.7)" stroke-width="1.8"/>`);
      } else {
        trims.set(trimKey(mark,uoutx,uouty), t);
      }
    }
  }

  // Draw each leg exactly once, whichever way it's actually sailed.
  const drawnLegs=new Set();
  for(let i=0;!customRoute&&i<legs.length-1;i++){
    const a=legs[i], b=legs[i+1];
    const ia=idOf.get(a), ib=idOf.get(b);
    const k=ia<ib?ia+'-'+ib:ib+'-'+ia;
    if(drawnLegs.has(k)) continue;
    drawnLegs.add(k);
    const lo=ia<ib?a:b, hi=ia<ib?b:a;
    if(bothWays.has(k)){
      const dx=hi.x-lo.x, dy=hi.y-lo.y, len=Math.sqrt(dx*dx+dy*dy)||1;
      const ux=dx/len, uy=dy/len, px=-uy, py=ux;
      const A1={x:lo.x+px*LANE, y:lo.y+py*LANE}, A2={x:hi.x+px*LANE, y:hi.y+py*LANE};
      const B1={x:lo.x-px*LANE, y:lo.y-py*LANE}, B2={x:hi.x-px*LANE, y:hi.y-py*LANE};
      svgParts.push(`<line x1="${A1.x.toFixed(1)}" y1="${A1.y.toFixed(1)}" x2="${A2.x.toFixed(1)}" y2="${A2.y.toFixed(1)}" stroke="rgba(0,180,216,0.7)" stroke-width="1.8" marker-end="url(#lca)"/>`);
      svgParts.push(`<line x1="${B2.x.toFixed(1)}" y1="${B2.y.toFixed(1)}" x2="${B1.x.toFixed(1)}" y2="${B1.y.toFixed(1)}" stroke="rgba(0,180,216,0.7)" stroke-width="1.8" marker-end="url(#lca)"/>`);
      // Semicircular end caps — go around the actual mark, LANE px out, on
      // the far side from the other end of the leg (sweep=0 always works
      // out to the outward side here, given how A1/B1/A2/B2 are built above).
      if(pts.includes(lo)){
        svgParts.push(`<path d="M${B1.x.toFixed(1)},${B1.y.toFixed(1)} A${LANE},${LANE} 0 0,0 ${A1.x.toFixed(1)},${A1.y.toFixed(1)}" fill="none" stroke="rgba(0,180,216,0.7)" stroke-width="1.8"/>`);
      }
      if(pts.includes(hi)){
        svgParts.push(`<path d="M${A2.x.toFixed(1)},${A2.y.toFixed(1)} A${LANE},${LANE} 0 0,0 ${B2.x.toFixed(1)},${B2.y.toFixed(1)}" fill="none" stroke="rgba(0,180,216,0.7)" stroke-width="1.8"/>`);
      }
    } else {
      const dx=b.x-a.x, dy=b.y-a.y, len=Math.sqrt(dx*dx+dy*dy)||1;
      const ux=dx/len, uy=dy/len;
      const trimA=trims.get(trimKey(a,ux,uy))||0;
      const trimB=trims.get(trimKey(b,-ux,-uy))||0;
      const sx=(a.x+ux*trimA).toFixed(1), sy=(a.y+uy*trimA).toFixed(1);
      const ex=(b.x-ux*trimB).toFixed(1), ey=(b.y-uy*trimB).toFixed(1);
      svgParts.push(`<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="rgba(0,180,216,0.7)" stroke-width="1.8" marker-end="url(#lca)"/>`);
    }
  }

  // Start/Finish line
  svgParts.push(`<line x1="${(sf.x-26).toFixed(1)}" y1="${sf.y}" x2="${(sf.x+26).toFixed(1)}" y2="${sf.y}" stroke="${TEAL}" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>`);
  svgParts.push(`<circle cx="${(sf.x-26).toFixed(1)}" cy="${sf.y}" r="3" fill="${TEAL}"/>`);
  svgParts.push(`<circle cx="${(sf.x+26).toFixed(1)}" cy="${sf.y}" r="3" fill="${TEAL}"/>`);
  svgParts.push(sf.y<startY
    ?`<text x="${sf.x+34}" y="${sf.y+3}" text-anchor="start" fill="${TEAL}" font-family="Barlow Condensed,sans-serif" font-size="9" font-weight="800">START/FINISH</text>`
    :`<text x="${sf.x}" y="${sf.y+18}" text-anchor="middle" fill="${TEAL}" font-family="Barlow Condensed,sans-serif" font-size="9" font-weight="800">START/FINISH</text>`);

  // Marks
  pts.forEach(p=>{
    svgParts.push(`<circle cx="${p.x}" cy="${p.y}" r="7" fill="${p.colour}33" stroke="${p.colour}" stroke-width="1.8"/>`);
    svgParts.push(`<circle cx="${p.x}" cy="${p.y}" r="2" fill="${p.colour}"/>`);
    // Auto-side by position, unless a point explicitly overrides it
    // (e.g. trapezoid's windward mark sits dead-centre with the spreader
    // mark close by on the left, so it needs to be forced right to avoid
    // the two labels colliding; triangle's gybe mark is pulled far left
    // for a true equilateral shape and needs its label forced back toward
    // the canvas interior so it doesn't run off the left edge).
    const labelRight=p.labelSide?p.labelSide==='right':p.x>cx;
    const lx=labelRight?p.x+12:p.x-12;
    svgParts.push(`<text x="${lx}" y="${p.y+3}" text-anchor="${labelRight?'start':'end'}" fill="${p.colour}" font-family="Barlow Condensed,sans-serif" font-size="9" font-weight="700">${p.label}</text>`);
  });

  // A laid course is set straight into the wind, so the diagram's "up" IS
  // the wind direction: the wind arrow always blows straight down the course
  // from the windward mark (labelled with its true bearing), and the north
  // arrow is turned to match — so the compass stays right instead of the
  // wind arrow pointing across a course drawn vertically. No wind known:
  // north up, no wind arrow, as before.
  // North arrow (top-right)
  {
    const nx=SVG_W-18,ny=30,nh=14;
    const nRad=(wDeg!=null?-wDeg:0)*Math.PI/180; // north's bearing relative to diagram-up
    const tx=nx+Math.sin(nRad)*nh/2, ty=ny-Math.cos(nRad)*nh/2;  // tip
    const bx=nx-Math.sin(nRad)*nh/2, by=ny+Math.cos(nRad)*nh/2;  // tail
    svgParts.push(`<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="rgba(180,200,220,0.55)" stroke-width="1.5" marker-end="url(#lca)"/>`);
    svgParts.push(`<text x="${(nx+Math.sin(nRad)*(nh/2+8)).toFixed(1)}" y="${(ny-Math.cos(nRad)*(nh/2+8)+3).toFixed(1)}" text-anchor="middle" fill="rgba(122,143,166,0.65)" font-family="Barlow Condensed,sans-serif" font-size="8" font-weight="700">N</text>`);
  }

  // Wind arrow (top-left) — blowing down the course
  if(wDeg!=null){
    const wCX=20,wCY=22,wLen=13;
    svgParts.push(`<line x1="${wCX}" y1="${wCY-wLen/2}" x2="${wCX}" y2="${wCY+wLen/2}" stroke="rgba(255,170,0,0.75)" stroke-width="2" marker-end="url(#lca)"/>`);
    svgParts.push(`<text x="${wCX}" y="${wCY+wLen/2+11}" text-anchor="middle" fill="rgba(255,170,0,0.75)" font-family="Barlow Condensed,sans-serif" font-size="8" font-weight="700">${wDeg}°</text>`);
  }

  // Laps badge
  if(laps>1){
    svgParts.push(`<text x="${cx}" y="${SVG_H-8}" text-anchor="middle" fill="rgba(255,224,30,0.8)" font-family="Barlow Condensed,sans-serif" font-size="10" font-weight="800">× ${laps} LAPS</text>`);
  }

  return `<svg viewBox="0 0 ${SVG_W} ${SVG_H}" xmlns="http://www.w3.org/2000/svg" style="max-width:100%;height:auto;display:block">${svgParts.join('\n')}</svg>`;
}

// courseOverride/raceOverride are optional (per-race courses, 057) —
// default to the exact globals every existing bare call already used, so
// every existing call site (roCourseViewPanel's read-only view, and this
// function's own re-render after publishCourse()) stays byte-identical.
// loadAndDrawCourseForBoat() passes its own resolved course/race instead.
function renderCourseDiagram(targetId,courseOverride,raceOverride){
  const wrap=document.getElementById(targetId||'courseDisplay');
  const course=courseOverride!==undefined?courseOverride:publishedCourse;
  const race=raceOverride!==undefined?raceOverride:(myResolvedRace||nextRace);
  const state=getCourseState(course,race);

  if(state==='none'){
    wrap.innerHTML='<div class="no-course-state"><div class="icon">🗺</div><div>No course published yet</div></div>';
    return;
  }

  if(state==='pending'){
    const raceTime=race?race.date.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'}):'today';
    wrap.innerHTML=
      '<div class="no-course-state" style="gap:10px">'+
        '<div class="icon">🕐</div>'+
        '<div style="font-size:1rem;font-weight:700;color:var(--white)">Course Not Yet Set</div>'+
        '<div style="font-size:.82rem;color:var(--muted);line-height:1.5;max-width:260px;text-align:center">'+
          'The Race Officer will publish today\'s course before the '+(race?race.date.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'}):'')+' start.<br>Check back closer to race time.'+
        '</div>'+
      '</div>';
    return;
  }

  // stale or live — render the full diagram with a banner if stale
  const isStale=state==='stale';
  const c=course;

  // ── Course card (RCYC) rendering path — round-by-round text display ──────────
  const rounds=Array.isArray(c.rounds)&&c.rounds.length?c.rounds:null;
  if(rounds&&c.courseNumber){
    // Live forecast wind if available; falls back to the RO's wind reading
    // at publish time, which can be hours stale by race time.
    const effectiveWind2=forecastWindDeg!=null?forecastWindDeg:c.windDeg;
    const windDegDisp2=effectiveWind2!=null?effectiveWind2+'° '+wxCardinal(effectiveWind2):'—';
    const lastDist=rounds[rounds.length-1].distance_nm;
    const gwNote=rounds.some(r=>r.note)
      ?'<div style="margin-top:10px;padding:9px 12px;background:rgba(232,160,32,.08);border:1px solid rgba(232,160,32,.25);border-radius:8px;font-size:.8rem;color:var(--gold)">'+
        rounds.filter(r=>r.note).map(r=>'ℹ '+r.note).join('<br>')+
        '</div>':''
    ;
    const STAGE_COLORS=['#00b4d8','#fee01e','#ff8c42','#9b59b6','#5c9bd6','#e91e8c'];
    // Re-parsed at render time rather than stored at publish — if the RO
    // adds a missing mark to Marks Manager after publishing, this diagram
    // improves next render without needing to republish. See chat 2026-07-26.
    const {markEntries:cardMarkEntries,unresolved:cardUnresolved}=parseCourseCardMarks(c);
    const cardDiagramHtml=cardMarkEntries.length
      ?buildCourseSvg(cardMarkEntries,c.windDeg,getLineById(c.startLineId||'club'),getLineById(c.finishLineId||'club'))
      :'';
    const cardUnresolvedNote=cardUnresolved.length
      ?`<div style="margin-top:8px;font-size:.85rem;color:var(--gold)">⚠ Not shown on diagram (not in Marks Manager yet): ${cardUnresolved.join(', ')}</div>`
      :'';
    wrap.innerHTML=`
      <div class="course-diagram-wrap">
        ${isStale?`
        <div style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(232,160,32,.1);border:1px solid rgba(232,160,32,.35);border-radius:10px;margin-bottom:12px">
          <span>⚠️</span><div>
            <div style="font-size:.85rem;font-weight:700;color:var(--gold);text-transform:uppercase">Previous Course — For Reference Only</div>
            <div style="font-size:.85rem;color:var(--muted)">Today's course has not been published yet.</div>
          </div>
        </div>`:''}
        <div class="course-header">
          <div>
            <div class="course-title-label">${isStale?'Last Published Course':'Course'}</div>
            <div class="course-name-text">${c.name||'Course '+c.courseNumber}</div>
            <div style="font-size:.85rem;color:${isStale?'var(--muted)':'var(--teal)'};margin-top:2px">
              ${c.published_at?'Set '+new Date(c.published_at).toLocaleString('en-IE',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px">
            <div class="wind-badge"><span class="wind-badge-arrow">💨</span><span class="wind-badge-label">${windDegDisp2}</span></div>
            <div style="background:rgba(0,174,239,.08);border:1px solid rgba(0,174,239,.2);border-radius:20px;padding:3px 10px;font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;color:var(--teal)">📏 ${lastDist} nm</div>
          </div>
        </div>
        ${c.notes?`<div style="margin-top:10px;padding:9px 12px;background:rgba(232,160,32,.08);border:1px solid rgba(232,160,32,.25);border-radius:8px;font-size:.82rem;color:var(--gold)">📋 ${c.notes}</div>`:''}
        ${cardDiagramHtml?`<div style="margin-top:14px;background:var(--navy);border-radius:10px;padding:8px;${isStale?'opacity:0.6':''}">${cardDiagramHtml}</div>`:''}
        ${cardUnresolvedNote}
        <div style="margin-top:14px;${isStale?'opacity:0.6':''}">
          ${rounds.map((r,i)=>`
            <div style="background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:10px;padding:12px 14px;margin-bottom:8px">
              <div style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;color:${STAGE_COLORS[i%STAGE_COLORS.length]};letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px">
                ${r.label} · ${r.distance_nm} nm
              </div>
              <div style="font-size:.95rem;color:var(--white);line-height:1.5">${r.marks}</div>
              ${r.note?`<div style="font-size:.85rem;color:var(--gold);margin-top:5px">ℹ ${r.note}</div>`:''}
            </div>
          `).join('')}
        </div>
        ${gwNote}
      </div>
    `;
    return;
  }

  // ── Laid Course rendering path — course shape, no fixed marks ────────────
  if(c.courseType){
    const dirs3=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
    const windDegDisp3=c.windDeg!=null?c.windDeg+'° '+dirs3[Math.round(c.windDeg/22.5)%16]:'—';
    const laps=c.laps||1;
    // Triangle: RRS Appendix S Course TW — the full triangle (1-2-3) is
    // only sailed once; every extra lap is a direct 1-3, not the whole
    // triangle again (e.g. TW3 = Start-1-2-3-1-3-Finish).
    const triangleLegs='1 (Windward) – 2 (Gybe) – 3 (Leeward)'+(' – 1 – 3'.repeat(Math.max(0,laps-1)));
    // Trapezoid: not an Appendix S term — club convention (chat 2026-07-24):
    // standard 1 (Windward) – 3 (Leeward) laps as usual, then on the final
    // lap the fleet peels off via 2 (Spreader) down the parallel leg to
    // 4 (Leeward), which is also the finish.
    const trapezoidStops=[];
    for(let i=1;i<laps;i++) trapezoidStops.push('1 (Windward)','3 (Leeward)');
    trapezoidStops.push('1 (Windward)','2 (Spreader)','4 (Leeward)');
    const trapezoidLegs=trapezoidStops.join(' – ');
    const legText={
      windward_leeward:c.startOffsetPct
        ?'Start/Finish ('+c.startOffsetPct+'% up from leeward) – Windward'+(c.spreader?' – Spreader':'')+' – Leeward'+(laps>1?' (× '+laps+')':'')+' – Finish (upwind)'
        :'Start/Finish – Windward'+(c.spreader?' – Spreader':'')+' – Leeward'+(laps>1?' (× '+laps+')':'')+' – Windward'+(c.spreader?' – Spreader':'')+' – Finish',
      triangle:'Start/Finish – '+triangleLegs+' – Finish',
      trapezoid:'Start – '+trapezoidLegs+' – Finish'
    }[c.courseType]||'';
    wrap.innerHTML=`
      <div class="course-diagram-wrap">
        ${isStale?`
        <div style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(232,160,32,.1);border:1px solid rgba(232,160,32,.35);border-radius:10px;margin-bottom:12px">
          <span>⚠️</span><div>
            <div style="font-size:.85rem;font-weight:700;color:var(--gold);text-transform:uppercase">Previous Course — For Reference Only</div>
            <div style="font-size:.85rem;color:var(--muted)">Today's course has not been published yet.</div>
          </div>
        </div>`:''}
        <div class="course-header">
          <div>
            <div class="course-title-label">${isStale?'Last Published Course':'Course'}</div>
            <div class="course-name-text">${c.name||LAID_COURSE_LABELS[c.courseType]||'Laid Course'}</div>
            <div style="font-size:.85rem;color:${isStale?'var(--muted)':'var(--teal)'};margin-top:2px">
              ${c.published_at?'Set '+new Date(c.published_at).toLocaleString('en-IE',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}
            </div>
          </div>
          <div class="wind-badge"><span class="wind-badge-arrow">💨</span><span class="wind-badge-label">${windDegDisp3}</span></div>
        </div>
        <div style="margin-top:8px;padding:8px 12px;background:rgba(0,174,239,.08);border:1px solid rgba(0,174,239,.2);border-radius:8px;font-size:.85rem;color:var(--teal)">
          🌊 Laid course — marks are set on the day; positions below are conceptual, not exact bearings.
        </div>
        ${c.notes?`<div style="margin-top:10px;padding:9px 12px;background:rgba(232,160,32,.08);border:1px solid rgba(232,160,32,.25);border-radius:8px;font-size:.82rem;color:var(--gold)">📋 ${c.notes}</div>`:''}
        <div style="margin-top:14px;${isStale?'opacity:0.6':''}">${buildLaidCourseSvg(c.courseType,c.windDeg,laps,c.courseType==='windward_leeward'?c.startOffsetPct:null,c.courseType==='windward_leeward'&&c.spreader)}</div>
        <div style="margin-top:10px;font-size:.85rem;color:var(--white);line-height:1.5;text-align:center">${legText}</div>
      </div>
    `;
    return;
  }

  const markEntries=(c.marks||[]).map(m=>typeof m==='string'?{id:m,rounding:'port'}:m);
  const dirs=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  // Use live forecast wind if available; fall back to RO-set wind from publish time
  const effectiveWind=forecastWindDeg!=null?forecastWindDeg:c.windDeg;
  const windDir=effectiveWind!=null?dirs[Math.round(effectiveWind/22.5)%16]:'—';
  const windDegDisp=effectiveWind!=null?effectiveWind+'° '+windDir:'—';

  const pubStartLine=getLineById(c.startLineId||'club');
  const pubFinishLine=getLineById(c.finishLineId||'club');
  const pubStartPos=lineMidpoint(pubStartLine);
  const pubFinishPos=lineMidpoint(pubFinishLine);
  const svgEl=buildCourseSvg(markEntries, effectiveWind, pubStartLine, pubFinishLine);

  // ── Leg table ──────────────────────────────────────────────────
  let legRows='';
  let prevLat=pubStartPos.lat,prevLng=pubStartPos.lng;
  legRows+=`<div class="leg-row">
    <span class="leg-num" style="color:var(--teal)">S</span>
    <span class="mark-colour" style="background:#00b4d8"></span>
    <span class="leg-mark">${pubStartLine.name}</span>
    <span class="leg-rounding" style="background:rgba(0,180,216,.1);color:var(--teal);border:1px solid rgba(0,180,216,.3)">START</span>
    <span class="leg-detail" style="color:var(--muted)">—</span>
  </div>`;
  markEntries.forEach((me,i)=>{
    const m=MARKS.find(x=>x.id===me.id); if(!m)return;
    const brg=Math.round(bearing(prevLat,prevLng,m.lat,m.lng));
    const d=Math.round(dist(prevLat,prevLng,m.lat,m.lng)/1852*10)/10;
    const dir=dirs[Math.round(brg/22.5)%16];
    const rnd=me.rounding||'port';
    const rndLabel=rnd==='port'?'◄ Port':'Stbd ►';
    legRows+=`<div class="leg-row" onclick="showMarkCoords('${m.name.replace(/'/g,"\\'")}',${m.lat},${m.lng})" style="cursor:pointer">
      <span class="leg-num">${i+1}</span>
      <span class="mark-colour" style="background:${m.colour}"></span>
      <span class="leg-mark">${m.name}</span>
      <span class="leg-rounding ${rnd}">${rndLabel}</span>
      <span class="leg-detail">${brg}° · ${d}nm</span>
    </div>`;
    prevLat=m.lat; prevLng=m.lng;
  });
  const retBrg=Math.round(bearing(prevLat,prevLng,pubFinishPos.lat,pubFinishPos.lng));
  const retD=Math.round(dist(prevLat,prevLng,pubFinishPos.lat,pubFinishPos.lng)/1852*10)/10;
  legRows+=`<div class="leg-row">
    <span class="leg-num">${markEntries.length+1}</span>
    <span class="mark-colour" style="background:#2dc653"></span>
    <span class="leg-mark">${pubFinishLine.name}</span>
    <span class="leg-rounding" style="background:rgba(45,198,83,.1);color:#2dc653;border:1px solid rgba(45,198,83,.3)">FINISH</span>
    <span class="leg-detail">${retBrg}° · ${retD}nm</span>
  </div>`;

  let totalDist=0,tLat=pubStartPos.lat,tLng=pubStartPos.lng;
  markEntries.forEach(me=>{
    const m=MARKS.find(x=>x.id===me.id); if(!m)return;
    totalDist+=dist(tLat,tLng,m.lat,m.lng); tLat=m.lat; tLng=m.lng;
  });
  totalDist+=dist(tLat,tLng,pubFinishPos.lat,pubFinishPos.lng);
  const totalNm=Math.round(totalDist/1852*10)/10;

  wrap.innerHTML=`
    <div class="course-diagram-wrap">
      ${isStale?`
      <div style="display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(232,160,32,.1);border:1px solid rgba(232,160,32,.35);border-radius:10px;margin-bottom:12px">
        <span style="font-size:1.1rem">⚠️</span>
        <div>
          <div style="font-size:.85rem;font-weight:700;color:var(--gold);letter-spacing:.04em;text-transform:uppercase">Previous Course — For Reference Only</div>
          <div style="font-size:.85rem;color:var(--muted);margin-top:1px">Today's course has not been published yet. Check back before race time.</div>
        </div>
      </div>`:''}
      <div class="course-header">
        <div>
          <div class="course-title-label">${isStale?'Last Published Course':'Course'}</div>
          <div class="course-name-text">${c.name||'Published Course'}</div>
          <div style="font-size:.85rem;color:${isStale?'var(--muted)':'var(--teal)'};margin-top:2px">
            ${c.published_at?'Set '+new Date(c.published_at).toLocaleString('en-IE',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px">
          <div class="wind-badge">
            <span class="wind-badge-arrow">💨</span>
            <span class="wind-badge-label">${windDegDisp}</span>
          </div>
          <div style="display:flex;align-items:center;gap:5px;background:rgba(0,174,239,.08);border:1px solid rgba(0,174,239,.2);border-radius:20px;padding:3px 10px">
            <span style="font-size:.8rem">📏</span>
            <span style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;color:var(--teal)">${totalNm} nm</span>
          </div>
          <button onclick="toggleMapMode()" style="font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;letter-spacing:.04em;padding:3px 10px;border-radius:20px;cursor:pointer;transition:all .2s;${mapTileMode!=='off'?'border:1px solid rgba(0,174,239,.6);background:rgba(0,174,239,.15);color:var(--teal)':'border:1px solid var(--border);background:transparent;color:var(--muted)'}">🛰 Satellite</button>
        </div>
      </div>
      ${c.notes?`<div style="margin-top:10px;padding:9px 12px;background:rgba(232,160,32,.08);border:1px solid rgba(232,160,32,.25);border-radius:8px;font-size:.82rem;color:var(--gold);line-height:1.4">📋 ${c.notes}</div>`:''}
      <div class="course-legs-list" style="margin-top:12px;${isStale?'opacity:0.6':''}">
        ${legRows}
      </div>
      <div class="course-svg-wrap" style="margin-top:12px;border:1px solid var(--border);border-radius:12px;overflow:hidden;background:${mapTileMode!=='off'?'#060d1c':'rgba(4,14,32,0.7)'};${isStale?'opacity:0.6':''}">
        ${svgEl}
      </div>
      <button onclick="downloadCourseGpx('published')"
        style="width:100%;margin-top:12px;padding:10px;background:transparent;
        border:1px solid rgba(0,174,239,.3);border-radius:10px;color:var(--teal);
        font-family:'Barlow Condensed',sans-serif;font-size:.9rem;font-weight:700;
        letter-spacing:.04em;cursor:pointer;display:flex;align-items:center;
        justify-content:center;gap:7px">
        ⬇ Download GPX for chartplotter / navigation app
      </button>
    </div>
  `;
}

// ═══════════════════════════════════════════════════════════════
// RACE OFFICER — COURSE BUILDER
// ═══════════════════════════════════════════════════════════════
function buildMarksGrid(){
  const g=document.getElementById('marksGrid'); g.innerHTML='';
  MARKS.filter(m=>m.active!==false).forEach(m=>{
    const el=document.createElement('div');
    el.className='mark-toggle'; el.id='mt-'+m.id;
    el.innerHTML=
      '<div class="mark-toggle-id" style="display:flex;align-items:center;gap:4px">'+
        '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:'+m.colour+';flex-shrink:0"></span>'+
        m.name+'</div>'+
      '<div style="font-size:.85rem;color:var(--teal);margin-top:3px;font-family:Barlow Condensed,sans-serif;font-weight:600">+ ADD</div>';
    el.onclick=()=>addMarkToSequence(m.id);
    g.appendChild(el);
  });
}
function addMarkToSequence(id){
  // Always append — marks can appear multiple times
  courseMarks.push({id, rounding:'port'});
  // Highlight grid button to show mark is in use
  const btn=document.getElementById('mt-'+id);
  if(btn) btn.classList.add('selected');
  renderSelectedOrder();
  renderRoCoursePreview();
}
function removeMarkFromSequence(idx){
  const removed=courseMarks[idx];
  courseMarks.splice(idx,1);
  // Remove highlight if this mark no longer appears anywhere in the sequence
  if(!courseMarks.some(x=>x.id===removed.id)){
    const btn=document.getElementById('mt-'+removed.id);
    if(btn) btn.classList.remove('selected');
  }
  renderSelectedOrder();
  renderRoCoursePreview();
}
function setRounding(idx,rnd){
  if(courseMarks[idx]) courseMarks[idx].rounding=rnd;
  renderSelectedOrder();
  renderRoCoursePreview();
}
function renderSelectedOrder(){
  const wrap=document.getElementById('selectedMarksOrder');
  const list=document.getElementById('smoList');
  list.innerHTML='';
  if(!courseMarks.length){wrap.style.display='none';return;}
  wrap.style.display='block';
  const dirs=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  // Legs run from the course's chosen start line and back to its chosen
  // finish line (they differ for destination finishes), each at its midpoint
  const startPt=lineMidpoint(getLineById(selectedStartLineId));
  const finishPt=lineMidpoint(getLineById(selectedFinishLineId));
  let prevLat=startPt.lat, prevLng=startPt.lng;
  let totalDist=0;
  courseMarks.forEach((entry,i)=>{
    const m=MARKS.find(x=>x.id===entry.id);
    const colour=m?m.colour:'#888';
    const isPort=entry.rounding==='port';
    const brg=m?Math.round(bearing(prevLat,prevLng,m.lat,m.lng)):null;
    const d=m?Math.round(dist(prevLat,prevLng,m.lat,m.lng)/1852*10)/10:null;
    const dir=brg!=null?dirs[Math.round(brg/22.5)%16]:'';
    if(m){totalDist+=dist(prevLat,prevLng,m.lat,m.lng);prevLat=m.lat;prevLng=m.lng;}
    const el=document.createElement('div');
    el.className='smo-item';
    el.style.cssText='display:flex;align-items:center;gap:6px;background:var(--navy);border:1px solid var(--border);border-radius:10px;padding:7px 10px;margin-bottom:6px;';
    el.innerHTML=
      '<span style="font-family:Barlow Condensed,sans-serif;font-size:.85rem;color:var(--teal);font-weight:700;min-width:16px">'+(i+1)+'.</span>'+
      '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:'+colour+';flex-shrink:0"></span>'+
      '<span style="flex:1;min-width:0">'+
        '<span style="display:block;font-family:Barlow Condensed,sans-serif;font-weight:800;font-size:.95rem">'+(m?m.name:entry.id)+'</span>'+
        (brg!=null?'<span style="display:block;font-family:Barlow Condensed,sans-serif;font-size:.85rem;color:var(--muted);margin-top:1px">'+brg+'° '+dir+' · '+d+'nm</span>':'')+
      '</span>'+
      '<button onclick="setRounding('+i+',\'port\')" style="font-size:.85rem;font-family:Barlow Condensed,sans-serif;font-weight:700;padding:3px 7px;border-radius:6px;border:1px solid '+(isPort?'#e63946':'var(--border)')+';background:'+(isPort?'rgba(230,57,70,.2)':'transparent')+';color:'+(isPort?'#e63946':'var(--muted)')+';cursor:pointer">◄ Port</button>'+
      '<button onclick="setRounding('+i+',\'stbd\')" style="font-size:.85rem;font-family:Barlow Condensed,sans-serif;font-weight:700;padding:3px 7px;border-radius:6px;border:1px solid '+(isPort?'var(--border)':'#2dc653')+';background:'+(isPort?'transparent':'rgba(45,198,83,.2)')+';color:'+(isPort?'var(--muted)':'#2dc653')+';cursor:pointer">Stbd ►</button>'+
      '<span onclick="removeMarkFromSequence('+i+')" style="color:var(--muted);cursor:pointer;font-size:.9rem;padding:0 2px;line-height:1" title="Remove">✕</span>';
    list.appendChild(el);
  });
  // Return leg + total distance summary
  const retBrg=Math.round(bearing(prevLat,prevLng,finishPt.lat,finishPt.lng));
  const retD=Math.round(dist(prevLat,prevLng,finishPt.lat,finishPt.lng)/1852*10)/10;
  totalDist+=dist(prevLat,prevLng,finishPt.lat,finishPt.lng);
  const totalNm=Math.round(totalDist/1852*10)/10;
  const retDir=dirs[Math.round(retBrg/22.5)%16];
  const summary=document.createElement('div');
  summary.style.cssText='display:flex;align-items:center;justify-content:space-between;padding:6px 10px;border:1px solid rgba(0,174,239,.2);border-radius:8px;background:rgba(0,174,239,.05);margin-top:2px';
  summary.innerHTML=
    '<span style="font-family:Barlow Condensed,sans-serif;font-size:.85rem;color:var(--muted)">↩ Finish: '+retBrg+'° '+retDir+' · '+retD+'nm</span>'+
    '<span style="font-family:Barlow Condensed,sans-serif;font-size:.85rem;font-weight:700;color:var(--teal)">📏 '+totalNm+'nm</span>';
  list.appendChild(summary);
}
// ── Line selector helpers ─────────────────────────────────────────────────
function populateLineSelects(){
  const startSel=document.getElementById('startLineSelect');
  const finishSel=document.getElementById('finishLineSelect');
  if(!startSel||!finishSel) return;
  const makeOpts=(selectedId)=>LINES.filter(l=>l.isActive!==false||l.isDefault).map(l=>
    `<option value="${l.id}"${l.id===selectedId?' selected':''}>${l.isDefault?'★ ':''}${l.name}</option>`
  ).join('');
  startSel.innerHTML=makeOpts(selectedStartLineId);
  finishSel.innerHTML=makeOpts(selectedFinishLineId);
}
// Per-race courses (057) — populates the RO's race selector from allRaces,
// defaulting to nextRace. Index-based value, mirroring the same pattern
// buildRoReportDropdown() already uses for its own "pick a race" selector.
function populateRoCourseRaceSelect(){
  const sel=document.getElementById('roCourseRaceSelect'); if(!sel) return;
  sel.innerHTML='';
  allRaces.forEach((r,i)=>{
    const o=document.createElement('option');
    o.value=i;
    o.textContent=r.date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'})+' · '+r.label;
    sel.appendChild(o);
  });
  const defaultRace=nextRace||allRaces[0];
  const defaultIdx=defaultRace?allRaces.indexOf(defaultRace):-1;
  if(defaultIdx>=0){
    sel.value=defaultIdx;
    onRoCourseRaceSelect(sel,true);
  }
}
function onRoCourseRaceSelect(el,silent){
  const i=parseInt(el.value,10); if(isNaN(i)||!allRaces[i]) return;
  _roCourseRace=allRaces[i];
  // Blank the builder on every race switch — without this, an RO who just
  // built a course for one race could switch to a race with nothing
  // published yet, not notice the previous race's marks are still on
  // screen, and publish them under the wrong race's id.
  clearCourse();
  loadDraftIfExists();
  if(!silent) toast('Building course for '+_roCourseRace.label);
}
function updateStartLine(id){
  selectedStartLineId=id;
  renderSelectedOrder(); // leg distances are measured from the start line
  renderRoCoursePreview();
}
function updateFinishLine(id){
  selectedFinishLineId=id;
  renderSelectedOrder(); // ...and back to the finish line
  renderRoCoursePreview();
}

// Resolves the wind direction to use RIGHT NOW for course-building. The
// manual wind slider is gone (redundant now live/forecast data exists) —
// every former reader of the `windDeg` global resolves a fresh value here
// instead. Preference order: live Galway Port buoy (GBSC-only, opt-in) >
// hourly forecast > hardcoded last resort.
//
// Always returns a definite number, never null. buildCourseSvg()/
// buildLaidCourseSvg() tolerate a null wDeg fine (they just omit the
// arrow) — but the cardinal-direction lookup below does not: null/
// undefined there silently resolves to "N" rather than failing loudly,
// and that gets published to skippers. Hence the fallback constant.
const WIND_FALLBACK_DEG=225; // SW — matches the old slider's default value
function resolveWindDeg(){
  if(FEAT.livePortWeather&&livePortWx&&livePortWx.dir!=null) return Math.round(livePortWx.dir);
  if(forecastWindDeg!=null) return forecastWindDeg;
  return WIND_FALLBACK_DEG;
}

function _buildCoursePayload(id){
  const wDeg=resolveWindDeg();
  const dir=wxCardinal(wDeg);
  const notes=(document.getElementById('courseNotes')||{}).value||'';
  // Per-race courses (057): once a race is picked in the RO builder, every
  // save/publish targets THAT race's row ('race_<id>'/'draft_race_<id>')
  // instead of the club-wide 'current'/'draft' singleton. _roCourseRace
  // stays null (and this collapses to today's exact behavior) on any club
  // that hasn't applied 057 or hasn't picked a race yet.
  const race=SCHEMA_HAS_PER_RACE_COURSES?_roCourseRace:null;
  const rowId=race?(id==='draft'?'draft_race_'+race.id:'race_'+race.id):id;
  const raceLabel=race?race.label:(selectedRace?selectedRace.label:'');
  if(_laidCourseMode){
    const label=LAID_COURSE_LABELS[_laidCourseType]||'Laid Course';
    return{
      id:rowId,
      raceId:race?race.id:null,
      name:label+' × '+_laidCourseLaps,
      marks:[],
      windDeg:wDeg,
      windDir:dir,
      race_name:raceLabel,
      notes:notes.trim(),
      published_at:new Date().toISOString(),
      startLineId:selectedStartLineId,
      finishLineId:selectedFinishLineId,
      courseType:_laidCourseType,
      laps:_laidCourseLaps,
      startOffsetPct:_laidCourseType==='windward_leeward'?_laidStartPct:null,
      spreader:_laidCourseType==='windward_leeward'&&_laidSpreader
    };
  }
  const name='S/F – '+courseMarks.map(x=>{const m=MARKS.find(mk=>mk.id===x.id);return m?m.name:x.id;}).join(' – ')+' – Finish';
  return{
    id:rowId,
    raceId:race?race.id:null,
    name,
    marks:courseMarks,
    windDeg:wDeg,
    windDir:dir,
    race_name:raceLabel,
    notes:notes.trim(),
    published_at:new Date().toISOString(),
    startLineId:selectedStartLineId,
    finishLineId:selectedFinishLineId
  };
}

async function saveDraft(){
  if(SCHEMA_HAS_PER_RACE_COURSES && !_roCourseRace){toast('Pick a race first');return;}
  if(_laidCourseMode){
    if(!_laidCourseType){toast('Pick a course shape first');return;}
  } else if(!courseMarks.length){toast('Add at least one mark first');return;}
  setSyncStatus('syncing');
  const ok=await sbSaveCourse(_buildCoursePayload('draft'));
  if(ok){
    setSyncStatus('ok');
    const bar=document.getElementById('draftStatusBar');
    if(bar) bar.style.display='';
    toast('💾 Draft saved — not yet visible to skippers');
  } else {
    setSyncStatus('offline');
    toast('⚠ Could not save draft');
  }
}

async function loadDraftIfExists(){
  // Prefer draft; fall back to the active published course. Per-race
  // (057): resolve against _roCourseRace's own row ids once a race is
  // picked; otherwise the legacy club-wide 'draft'/'current' singleton,
  // exactly as today.
  const isPerRace=SCHEMA_HAS_PER_RACE_COURSES&&!!_roCourseRace;
  const draftId=isPerRace?'draft_race_'+_roCourseRace.id:'draft';
  const liveId=isPerRace?'race_'+_roCourseRace.id:'current';
  let r=await sbFetch('/rest/v1/published_courses?id=eq.'+draftId+'&limit=1');
  const isDraft=r&&r.length>0;
  if(!isDraft){
    r=await sbFetch('/rest/v1/published_courses?id=eq.'+liveId+'&limit=1');
  }
  if(!r||!r.length) return;
  const row=r[0];
  if(row.course_type){
    // Laid course — restore into laid-course mode
    setCourseMode('laid');
    setLaidCourseType(row.course_type);
    _laidCourseLaps=row.laps||1;
    const lapsInput=document.getElementById('laidLaps');
    if(lapsInput) lapsInput.value=_laidCourseLaps;
    setLaidStartPct(row.start_offset_pct||null);
    setLaidSpreader(!!row.spreader);
    if(row.notes){const n=document.getElementById('courseNotes');if(n)n.value=row.notes;}
    if(row.start_line_id) selectedStartLineId=row.start_line_id;
    if(row.finish_line_id) selectedFinishLineId=row.finish_line_id;
    populateLineSelects();
    renderRoCoursePreview();
    const bar=document.getElementById('draftStatusBar');
    if(isDraft){ if(bar) bar.style.display=''; toast('📝 Draft course loaded'); }
    else { if(bar) bar.style.display='none'; toast('📋 Active course loaded into builder'); }
    return;
  }
  let marks=row.marks||[];
  if(typeof marks==='string'){try{marks=JSON.parse(marks);}catch(e){marks=[];}}
  if(!marks.length) return;
  // Restore into builder
  setCourseMode('marks');
  courseMarks=marks;
  if(row.notes){const n=document.getElementById('courseNotes');if(n)n.value=row.notes;}
  if(row.start_line_id) selectedStartLineId=row.start_line_id;
  if(row.finish_line_id) selectedFinishLineId=row.finish_line_id;
  // Highlight marks in the grid that are part of the course
  courseMarks.forEach(entry=>{
    const btn=document.getElementById('mt-'+entry.id);
    if(btn) btn.classList.add('selected');
  });
  populateLineSelects();
  renderSelectedOrder();
  renderRoCoursePreview();
  const bar=document.getElementById('draftStatusBar');
  if(isDraft){
    if(bar) bar.style.display='';
    toast('📝 Draft course loaded');
  } else {
    if(bar) bar.style.display='none';
    toast('📋 Active course loaded into builder');
  }
}

// ── Course Templates ─────────────────────────────────────────────────────
// A reusable, named course (mark-builder or laid-course only — see
// 063_course_templates.sql for why course-card mode doesn't need this)
// that an RO builds once and reloads into the builder for a future race,
// instead of rebuilding the same "usual Wednesday course" from scratch
// every week. Deliberately separate from Draft (per-race, tied to one
// race's row) and from published_courses generally (id there is a routing
// key, not a name) — see the migration file for the full reasoning.
let _courseTemplates=[];

async function loadCourseTemplates(){
  const list=document.getElementById('courseTemplatesList');
  if(list) list.innerHTML='<div class="empty-state"><div class="icon">📂</div><div>Loading…</div></div>';
  const rows=await sbFetch('/rest/v1/course_templates?select=*&order=name.asc');
  _courseTemplates=Array.isArray(rows)?rows.map(row=>{
    let marks=row.marks||[];
    if(typeof marks==='string'){try{marks=JSON.parse(marks);}catch(e){marks=[];}}
    return{...row,marks};
  }):[];
  renderCourseTemplatesList();
}

function openCourseTemplatesPanel(){
  openPanel('courseTemplatesPanel');
  loadCourseTemplates();
}

function renderCourseTemplatesList(){
  const list=document.getElementById('courseTemplatesList');
  if(!list) return;
  if(!_courseTemplates.length){
    list.innerHTML='<div class="empty-state"><div class="icon">📂</div><div>No saved templates yet</div></div>';
    return;
  }
  list.innerHTML=_courseTemplates.map(t=>{
    const summary=t.course_type
      ?(LAID_COURSE_LABELS[t.course_type]||t.course_type)+' × '+(t.laps||1)
      :t.marks.map(x=>{const m=MARKS.find(mk=>mk.id===x.id);return m?m.name:x.id;}).join(' – ')||'No marks';
    return `<div style="background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:10px;
      padding:12px 14px;margin-bottom:8px;display:flex;align-items:center;gap:10px">
      <div style="flex:1;min-width:0;cursor:pointer" onclick="loadCourseTemplateIntoBuilder(${t.id})">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.02rem;font-weight:800;color:var(--white)">${escHtml(t.name)}</div>
        <div style="font-size:.8rem;color:var(--muted);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(summary)}</div>
      </div>
      <button class="btn btn-ghost" style="padding:8px 12px;flex-shrink:0" onclick="loadCourseTemplateIntoBuilder(${t.id})">Load</button>
      <button onclick="deleteCourseTemplate(${t.id})" title="Delete template" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:8px 10px;flex-shrink:0;border-radius:6px;border:1px solid rgba(230,57,70,.4);background:transparent;color:#e63946;cursor:pointer">🗑</button>
    </div>`;
  }).join('');
}

function _buildCourseTemplatePayload(name){
  const notes=(document.getElementById('courseNotes')||{}).value||'';
  if(_laidCourseMode){
    return{
      name,
      marks:[],
      course_type:_laidCourseType,
      laps:_laidCourseLaps,
      ...(SCHEMA_HAS_LAID_START_OFFSET?{start_offset_pct:_laidCourseType==='windward_leeward'?_laidStartPct:null}:{}),
      ...(SCHEMA_HAS_LAID_SPREADER?{spreader:_laidCourseType==='windward_leeward'&&_laidSpreader}:{}),
      start_line_id:selectedStartLineId||null,
      finish_line_id:selectedFinishLineId||null,
      notes:notes.trim()
    };
  }
  return{
    name,
    marks:courseMarks,
    course_type:null,
    laps:null,
    start_line_id:selectedStartLineId||null,
    finish_line_id:selectedFinishLineId||null,
    notes:notes.trim()
  };
}

async function saveCourseAsTemplate(){
  const input=document.getElementById('courseTemplateNameInput');
  const name=(input&&input.value||'').trim();
  if(!name){toast('Name this course first');return;}
  if(_laidCourseMode){
    if(!_laidCourseType){toast('Pick a course shape first');return;}
  } else if(!courseMarks.length){toast('Add at least one mark first');return;}
  const r=await sbFetch('/rest/v1/course_templates',{
    method:'POST',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify(_buildCourseTemplatePayload(name))
  });
  if(!r||r._err){toast('⚠ Could not save template');return;}
  if(input) input.value='';
  toast('💾 Saved "'+name+'" as a template');
  loadCourseTemplates();
}

function loadCourseTemplateIntoBuilder(id){
  const t=_courseTemplates.find(x=>x.id===id);
  if(!t) return;
  if(t.course_type){
    setCourseMode('laid');
    setLaidCourseType(t.course_type);
    _laidCourseLaps=t.laps||1;
    const lapsInput=document.getElementById('laidLaps');
    if(lapsInput) lapsInput.value=_laidCourseLaps;
    setLaidStartPct(t.start_offset_pct||null);
    setLaidSpreader(!!t.spreader);
  } else {
    setCourseMode('marks');
    courseMarks=t.marks.map(m=>({...m}));
    document.querySelectorAll('.mark-toggle').forEach(el=>el.classList.remove('selected'));
    courseMarks.forEach(entry=>{
      const btn=document.getElementById('mt-'+entry.id);
      if(btn) btn.classList.add('selected');
    });
    renderSelectedOrder();
  }
  if(t.start_line_id) selectedStartLineId=t.start_line_id;
  if(t.finish_line_id) selectedFinishLineId=t.finish_line_id;
  populateLineSelects();
  const notesEl=document.getElementById('courseNotes');
  if(notesEl) notesEl.value=t.notes||'';
  renderRoCoursePreview();
  closePanel('courseTemplatesPanel');
  toast('📂 Loaded "'+t.name+'" — remember to Publish or Save Draft');
}

async function deleteCourseTemplate(id){
  const t=_courseTemplates.find(x=>x.id===id);
  if(!t||!confirm('Delete template "'+t.name+'"?')) return;
  const r=await sbFetch('/rest/v1/course_templates?id=eq.'+id,{method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}});
  if(!r||r._err){toast('⚠ Could not delete template');return;}
  toast('🗑 Deleted "'+t.name+'"');
  loadCourseTemplates();
}

async function publishCourse(){
  if(SCHEMA_HAS_PER_RACE_COURSES && !_roCourseRace){toast('Pick a race first');return;}
  if(_laidCourseMode){
    if(!_laidCourseType){toast('Pick a course shape first');return;}
  } else if(!courseMarks.length){toast('Select at least one mark');return;}
  setSyncStatus('syncing');
  const course=_buildCoursePayload('current');
  // Check whether this race already had a published course, BEFORE
  // overwriting it — decides which push to send: a first-ever publish is
  // a wider pre-race announcement, a later edit is a narrower "it changed"
  // alert. Checked fresh at publish time (not cached) so it's correct even
  // if another RO device already published for this race meanwhile.
  let hadPriorPublish=false;
  if(SCHEMA_HAS_PER_RACE_COURSES && _roCourseRace){
    const existing=await sbFetch('/rest/v1/published_courses?id=eq.'+encodeURIComponent(course.id)+'&select=id&limit=1');
    hadPriorPublish=!!(existing&&existing.length);
  }
  const ok=await sbSaveCourse(course);
  if(ok){
    // Clear the draft row so it doesn't reload next time
    const draftId=SCHEMA_HAS_PER_RACE_COURSES&&_roCourseRace?'draft_race_'+_roCourseRace.id:'draft';
    sbFetch('/rest/v1/published_courses?id=eq.'+draftId,{method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}}).catch(()=>{});
    publishedCourse=course;
    setSyncStatus('ok');
    const bar=document.getElementById('draftStatusBar');
    if(bar) bar.style.display='none';
    try{renderCourseDiagram();}catch(e){console.error('renderCourseDiagram error',e);}
    roDashCoursePublished=true;
    updateROChips(roDashRegsCount,roDashProtestsCount,roDashCoursePublished);
    updateHomeChips();
    toast('✅ Course published to all skippers!');
    if(SCHEMA_HAS_PER_RACE_COURSES && _roCourseRace){
      const pushType=hadPriorPublish?'course_updated':'course_published';
      if(_roCourseRace.fleetId){
        // A genuine multi-fleet club (e.g. MSC) — scope to just this
        // race's own fleet, so a Cruisers course change doesn't also
        // notify Ruffians boats about a course that isn't theirs.
        _pushCourseUpdateBoatIds(_roCourseRace).then(boatIds=>{
          notifyPush(pushType,{raceLabel:_roCourseRace.label,boatIds});
        });
      } else {
        // No fleet on this race — broadcast to everyone, exactly like the
        // original pre-057 course_published call always did. Scoping by
        // "currently registered boats" here would be a real regression:
        // push_subscriptions.boat_id is only ever set for skipper-role
        // rows, so boatIds-scoping silently excludes every crew
        // subscriber, plus any boat that hasn't registered yet — for a
        // club that never asked for per-race scoping in the first place.
        // Root-caused live 2026-08-13: GBSC (no fleets at all) published
        // a course successfully but other devices weren't getting
        // notified, traced to this over-scoping.
        notifyPush(pushType,{raceLabel:_roCourseRace.label});
      }
    } else {
      notifyPush('course_published',{raceLabel:selectedRace?selectedRace.label:''});
    }
  } else {
    setSyncStatus('offline');
    toast('⚠ Could not save to database');
  }
}
async function buildPinMgmtList(){
  const list=document.getElementById('pinMgmtList'); if(!list)return;
  list.innerHTML='';
  // PINs are hashed (migration 040) — can't be displayed anymore, only reset.
  // The RO's "PIN" button now resets to a new known value (reset_boat_pin RPC)
  // rather than showing the old one, same idea as any other password reset.
  const active=activeFleets();
  const boatRow=b=>{
    const row=document.createElement('div');
    row.id='pinrow-'+b.id;
    row.style.cssText='display:flex;align-items:center;justify-content:space-between;background:var(--navy);border-radius:10px;padding:9px 12px;margin-bottom:5px;';
    row.innerHTML=
      '<div style="display:flex;align-items:center;gap:8px">'+
        '<button onclick="openIconPicker(\''+b.id+'\')" title="Change icon" '+
          'style="font-size:1.4rem;padding:0;border:none;background:none;cursor:pointer;line-height:1">'+b.icon+'</button>'+
        '<span style="font-family:Barlow Condensed,sans-serif;font-weight:700;font-size:.9rem">'+b.name+'</span>'+
      '</div>'+
      '<div style="display:flex;align-items:center;gap:6px">'+
        '<input type="text" value="'+escHtml(b.sailNumber||'')+'" placeholder="Sail No" title="Sail number — used for HalSail finish exports" '+
          'onchange="updateBoatSailNumber(\''+b.id+'\',this.value)" '+
          'style="width:64px;background:var(--navy-input);border:1px solid var(--border);border-radius:6px;color:var(--white);font-family:Barlow Condensed,sans-serif;font-size:.8rem;padding:3px 6px;text-align:center">'+
        '<input type="number" min="0" max="30" step="0.5" value="'+(b.bowOffsetM!=null?b.bowOffsetM:'')+'" placeholder="Bow m" '+
          'title="Distance from the tracked phone to the bow, in metres — projected forward using GPS heading for finish/OCS detection. Leave blank if unknown." '+
          'onchange="updateBoatBowOffset(\''+b.id+'\',this.value)" '+
          'style="width:56px;background:var(--navy-input);border:1px solid var(--border);border-radius:6px;color:var(--white);font-family:Barlow Condensed,sans-serif;font-size:.8rem;padding:3px 6px;text-align:center">'+
        (active.length?(
          '<select onchange="updateBoatFleet(\''+b.id+'\',this.value)" title="Fleet" '+
            'style="width:88px;background:var(--navy-input);border:1px solid var(--border);border-radius:6px;color:var(--white);font-family:Barlow Condensed,sans-serif;font-size:.8rem;padding:3px 4px">'+
            '<option value=""'+(b.fleetId?'':' selected')+'>— Unassigned —</option>'+
            active.map(f=>'<option value="'+f.id+'"'+(b.fleetId===f.id?' selected':'')+'>'+escHtml(f.name)+'</option>').join('')+
          '</select>'
        ):'')+
        '<button onclick="openChangePinForBoat(\''+b.id+'\')" style="font-size:.8rem;font-family:Barlow Condensed,sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid var(--border);background:transparent;color:var(--teal);cursor:pointer">Reset PIN</button>'+
        '<button onclick="deleteBoat(\''+b.id+'\')" style="font-size:.8rem;font-family:Barlow Condensed,sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(230,57,70,.4);background:transparent;color:#e63946;cursor:pointer">Delete</button>'+
      '</div>';
    return row;
  };
  if(!active.length){
    boats.forEach(b=>list.appendChild(boatRow(b)));
  } else {
    // Grouped only once a club has actual fleets — subheading style
    // matches loadAndRenderDocs()'s document categories, same as the
    // Starting Line list above.
    groupBoatsByFleet(boats).forEach((g,i)=>{
      const heading=document.createElement('div');
      heading.style.cssText='font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;'+(i===0?'margin-bottom:8px':'margin:16px 0 8px');
      heading.textContent=g.name;
      list.appendChild(heading);
      g.boats.forEach(b=>list.appendChild(boatRow(b)));
    });
  }
  const roRow=document.createElement('div');
  roRow.style.cssText='display:flex;align-items:center;justify-content:space-between;background:rgba(254,224,30,.06);border:1px solid rgba(254,224,30,.2);border-radius:10px;padding:9px 12px;margin-top:4px;';
  roRow.innerHTML=
    '<div style="display:flex;align-items:center;gap:8px">'+
      '<span style="font-family:Barlow Condensed,sans-serif;font-weight:700;font-size:.9rem;color:var(--ro)">🎌 Race Officer</span>'+
    '</div>'+
    '<div style="display:flex;align-items:center;gap:6px">'+
      '<button onclick="openChangePinForBoat(\'ro\')" style="font-size:.8rem;font-family:Barlow Condensed,sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(254,224,30,.4);background:transparent;color:var(--ro);cursor:pointer">Change PIN</button>'+
    '</div>';
  list.appendChild(roRow);

  // Admin PIN (migration 042) — Boat Management is a Club Admin tile (071),
  // so being here already means _currentAdminPin is set.
  const adminRow=document.createElement('div');
  adminRow.style.cssText='display:flex;align-items:center;justify-content:space-between;background:rgba(167,139,250,.08);border:1px solid rgba(167,139,250,.25);border-radius:10px;padding:9px 12px;margin-top:4px;';
  adminRow.innerHTML=
    '<div style="display:flex;align-items:center;gap:8px">'+
      '<span style="font-family:Barlow Condensed,sans-serif;font-weight:700;font-size:.9rem;color:#a78bfa">🔑 Club Admin</span>'+
    '</div>'+
    '<div style="display:flex;align-items:center;gap:6px">'+
      '<button onclick="openChangePinForAdmin()" style="font-size:.8rem;font-family:Barlow Condensed,sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(167,139,250,.4);background:transparent;color:#a78bfa;cursor:pointer">Change PIN</button>'+
    '</div>';
  list.appendChild(adminRow);
}

async function updateBoatSailNumber(id,value){
  const sailNumber=(value||'').trim();
  const b=boats.find(x=>x.id===id); if(!b) return;
  const prev=b.sailNumber||'';
  b.sailNumber=sailNumber; // optimistic
  const result=await sbSaveBoatConfig(id,{sail_number:sailNumber});
  if(!result||result._err){
    b.sailNumber=prev;
    toast('⚠ Could not save sail number — check connection');
    buildPinMgmtList();
  }
}

async function updateBoatBowOffset(id,value){
  const b=boats.find(x=>x.id===id); if(!b) return;
  // No "unset" state anymore — the column is NOT NULL DEFAULT 6 (migration
  // 049), so a blank field is invalid input, not "clear it", same as any
  // other out-of-range value: reject and revert to the last-saved number.
  const offset=parseFloat((value||'').trim());
  if(isNaN(offset)||offset<0||offset>30){
    toast('⚠ Bow offset must be between 0 and 30 metres');
    buildPinMgmtList(); // revert the input to the last-saved value
    return;
  }
  const prev=b.bowOffsetM;
  b.bowOffsetM=offset; // optimistic
  const result=await sbSaveBoatConfig(id,{bow_offset_m:offset});
  if(!result||result._err){
    b.bowOffsetM=prev;
    toast('⚠ Could not save bow offset — check connection');
    buildPinMgmtList();
  }
}

async function updateBoatFleet(id,value){
  const b=boats.find(x=>x.id===id); if(!b) return;
  const fleetId=value||null;
  const prev=b.fleetId;
  b.fleetId=fleetId; // optimistic
  const result=await sbSaveBoatConfig(id,{fleet_id:fleetId});
  if(!result||result._err){
    b.fleetId=prev;
    toast('⚠ Could not save fleet — check connection');
  }
  // Unlike sail-number/bow-offset above, re-render on success too — a
  // fleet change needs to visually move the boat to a different group,
  // not just show a new value in the same place.
  buildPinMgmtList();
}

function openIconPicker(boatId){
  const b=boats.find(x=>x.id===boatId); if(!b) return;
  const old=document.getElementById('iconPickerOverlay'); if(old) old.remove();
  // Curated emoji palette — nautical, birds, animals, nature, bold, drinks/party,
  // weather, mythical. Widened 2026-07-26 (was 62 icons) — this is only ever a
  // suggested palette, not a restriction: boats.icon is free text, so any emoji
  // (or none of these — e.g. "After Fizzer" already uses 🥂) still works fine.
  const emojis=[
    '⛵','🚢','🛥️','⚓','🌊','🏄','🎣','🧭','💨','🌬️','🏖️','🪝',
    '🛟','🛶','🚤','⛴️','🚣','🏝️','🗺️','🌅','🌄',
    '🦅','🦜','🐦','🦢','🦩','🦆','🦉','🦚','🦋','🐧',
    '🦭','🐬','🐳','🦈','🐙','🦀','🦞','🐠','🐟','🐡','🦑','🦐','🐚',
    '🌴','🌿','🍀','🌸','🌺','⭐','🌟','💫','☀️','🌙','🌈','⚡',
    '⛈️','🌪️','❄️',
    '🔥','💥','😈','🏴‍☠️','🎯','🏆','💎','🚀','🦊','🐺','🦁','🐯',
    '🍺','🥂','🍾','🍻','🥃','🍷','🍸','🍹',
    '🎪','🎭','🎸','🥊','🏋️','⚔️','🛡️','🔱','♟️','🏁','🎉',
    '🧜','🐉','🦄','👑','😎','🤙'
  ];
  const overlay=document.createElement('div');
  overlay.id='iconPickerOverlay';
  overlay.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:flex-end;justify-content:center';
  overlay.onclick=e=>{ if(e.target===overlay) overlay.remove(); };
  overlay.innerHTML=`
    <div style="background:var(--card);border-radius:18px 18px 0 0;padding:20px 16px 32px;width:100%;max-width:480px;max-height:55vh;overflow-y:auto">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
        <span style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:1.05rem">
          ${b.icon} Change icon · ${b.name}
        </span>
        <button onclick="document.getElementById('iconPickerOverlay').remove()"
          style="background:none;border:none;color:var(--muted);font-size:1.3rem;cursor:pointer;padding:0;line-height:1">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px">
        ${emojis.map(e=>`<button onclick="setBoatIcon('${boatId}','${e}')"
          style="font-size:1.5rem;padding:7px 4px;border-radius:8px;cursor:pointer;line-height:1;
          border:2px solid ${e===b.icon?'var(--teal)':'transparent'};
          background:${e===b.icon?'rgba(0,174,239,.1)':'var(--navy)'}">${e}</button>`).join('')}
      </div>
    </div>`;
  document.body.appendChild(overlay);
}

async function setBoatIcon(boatId, emoji){
  const b=boats.find(x=>x.id===boatId); if(!b) return;
  b.icon=emoji;
  saveCustom(boats); // update localStorage cache
  await sbFetch('/rest/v1/boats?id=eq.'+encodeURIComponent(boatId),{
    method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({icon:emoji})
  });
  const overlay=document.getElementById('iconPickerOverlay'); if(overlay) overlay.remove();
  renderBoatGrid();
  buildPinMgmtList();
  toast(b.name+' icon updated');
}

async function deleteBoat(id){
  const b=boats.find(x=>x.id===id);
  if(!b){return;}
  if(!confirm('Delete '+b.name+'?\n\nThis will remove the boat and all its crew from the database. This cannot be undone.')){return;}

  // Remove from DB — cascade will delete crew too
  const ok=await sbFetch('/rest/v1/boats?id=eq.'+id,{method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}});
  if(ok===null){toast('⚠ Could not delete from database');return;}

  // Remove from in-memory list
  boats=boats.filter(x=>x.id!==id);

  // Remove from localStorage custom list
  const c=loadCustom().filter(x=>x.id!==id);
  saveCustom(c);

  // Remove pin/config cache
  try{localStorage.removeItem('pin_'+id);localStorage.removeItem('cfg_'+id);}catch(e){}

  // Refresh the panel and boat grid
  buildPinMgmtList();
  toast('✅ '+b.name+' deleted');
}
function clearCourse(){
  courseMarks=[];
  selectedStartLineId='club';
  selectedFinishLineId='club';
  _laidCourseType=null;
  _laidCourseLaps=1;
  setLaidStartPct(null);
  setLaidSpreader(false);
  const lapsInput=document.getElementById('laidLaps');
  if(lapsInput) lapsInput.value=1;
  ['windward_leeward','triangle','trapezoid'].forEach(t=>{
    const btn=document.getElementById('laidTypeBtn-'+t);
    if(btn) btn.classList.remove('active');
  });
  populateLineSelects();
  document.querySelectorAll('.mark-toggle').forEach(el=>el.classList.remove('selected'));
  document.getElementById('courseNotes').value='';
  renderSelectedOrder();
  renderRoCoursePreview();
}
// Same index-based <select> pattern as populateRoCourseRaceSelect() —
// deliberately not reinvented. Shown/hidden by allRaces.length>1 (no
// schema-capability gate needed — multi-row-per-day has always been
// legal at the DB level, since before migration 006 even).
function populateRoRegsRaceSelect(){
  const row=document.getElementById('roRegsRaceRow');
  const sel=document.getElementById('roRegsRaceSelect');
  if(!row||!sel) return;
  row.style.display=allRaces.length>1?'flex':'none';
  sel.innerHTML='';
  allRaces.forEach((r,i)=>{
    const o=document.createElement('option');
    o.value=i;
    o.textContent=r.date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'})+' '+
      r.date.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'})+' · '+r.label;
    sel.appendChild(o);
  });
  const defaultRace=nextRace||allRaces[0];
  const defaultIdx=defaultRace?allRaces.indexOf(defaultRace):-1;
  if(defaultIdx>=0){
    sel.value=defaultIdx;
    onRoRegsRaceSelect(sel,true);
  }
}
function onRoRegsRaceSelect(el,silent){
  const i=parseInt(el.value,10); if(isNaN(i)||!allRaces[i]) return;
  _roRegsRace=allRaces[i];
  roHideForceRegForm(); // don't leave a stale "add missing boat" form open across a race switch
  loadRegistrations();
  if(!silent) toast('Showing registrations for '+_roRegsRace.label);
}

function shareRegistrationInvite(){
  const race=_roRegsRace||nextRace;
  if(!race){toast('No upcoming race found');return;}

  const raceName=race.label;
  const raceDate=race.date.toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Dublin'});
  const raceTime=race.date.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
  const appUrl=window.location.href.split('#')[0];

  const msg=
    '⛵ *'+(_C.short||'Club')+' Racing — Registration Open*\n\n'+
    '*'+raceName+'*\n'+
    raceDate+' · '+raceTime+'\n\n'+
    'Register your boat in the racing app:\n'+
    appUrl+'\n\n'+
    '_Open the link, select your boat and tap Register._';

  if(isMobile()){
    window.open('https://api.whatsapp.com/send?text='+encodeURIComponent(msg),'_blank');
  } else {
    // On desktop copy to clipboard and prompt to paste into WhatsApp Web
    navigator.clipboard.writeText(msg).then(()=>{
      toast('📋 Message copied — paste into WhatsApp');
    }).catch(()=>{
      // Fallback — show in a prompt so they can copy manually
      window.prompt('Copy this message and paste into WhatsApp:',msg);
    });
  }
}

// Only the dashboard's own count/chip is nextRace-scoped — that's what
// the RO tile always means, regardless of what a picker elsewhere is
// currently showing. Switching this panel's picker to a different same-day
// race must not overwrite it with that other race's count.
function _isDashboardScopedRace(race){
  return !!(race&&nextRace&&raceKey(race)===raceKey(nextRace));
}
async function loadRegistrations(){
  const race=_roRegsRace||nextRace;
  const list=document.getElementById('regList');
  if(!race){list.innerHTML='<div class="empty-state" style="padding:16px"><div class="icon">⛵</div>No upcoming race found</div>';return;}
  list.innerHTML='<div style="color:var(--muted);font-size:.82rem;padding:8px 0">Loading…</div>';
  const regs=await sbLoadRegistrations(race);
  registeredBoatIds=new Set(regs.map(r=>r.boat_id));
  if(!regs.length){
    list.innerHTML='<div class="empty-state" style="padding:16px"><div class="icon" style="font-size:1.6rem">⛵</div><div>No boats registered yet</div></div>';
    if(_isDashboardScopedRace(race)){
      roDashRegsCount=0;
      updateROChips(roDashRegsCount,roDashProtestsCount,roDashCoursePublished);
    }
    return;
  }
  list.innerHTML='';
  // Sort by registration time
  regs.sort((a,b)=>new Date(a.registered_at)-new Date(b.registered_at));
  regs.forEach((r,i)=>{
    const boat=boats.find(b=>b.id===r.boat_id);
    const icon=boat?boat.icon:'⛵';
    const name=boat?boat.name:r.boat_id;
    // Visual nudge only — a boat whose fleet requires a sail number but
    // whose registration doesn't have one. Nothing here blocks racing.
    const missingSail=fleetRequiresSailNumber(boat)&&!r.sail_number;
    const t=new Date(r.registered_at).toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
    const row=document.createElement('div'); row.className='reg-row';
    row.innerHTML=
      '<div style="display:flex;align-items:center;gap:10px">'+
        '<span style="font-size:1.2rem">'+icon+'</span>'+
        '<div><div class="reg-boat-name">'+name+(missingSail?' <span title="No sail number on file" style="font-size:.8rem">⚠️</span>':'')+'</div>'+
        '<div class="reg-meta">Registered '+t+'</div></div>'+
      '</div>'+
      '<div style="display:flex;align-items:center;gap:8px">'+
        '<div class="reg-status paid">#'+(i+1)+'</div>'+
        '<button onclick="roUnregisterBoat(\''+r.boat_id+'\',\''+name+'\')" title="Remove registration" '+
        'style="background:transparent;border:1px solid var(--border);border-radius:6px;color:var(--muted);'+
        'font-size:.8rem;padding:3px 7px;cursor:pointer;line-height:1">🗑</button>'+
      '</div>';
    list.appendChild(row);
  });
  if(_isDashboardScopedRace(race)){
    roDashRegsCount=regs.length;
    updateROChips(roDashRegsCount,roDashProtestsCount,roDashCoursePublished);
  }
}

async function roUnregisterBoat(boatId,boatName){
  if(!confirm('Remove '+boatName+' from this race?'))return;
  const race=_roRegsRace||nextRace;
  await sbUnregisterBoat(boatId,race);
  registeredBoatIds.delete(boatId);
  // Remove row from DOM immediately
  const list=document.getElementById('regList');
  const rows=list.querySelectorAll('.reg-row');
  rows.forEach(row=>{ if(row.innerHTML.includes(boatName)) row.remove(); });
  // Renumber remaining rows
  list.querySelectorAll('.reg-row').forEach((row,i)=>{
    const badge=row.querySelector('.reg-status');
    if(badge) badge.textContent='#'+(i+1);
  });
  if(_isDashboardScopedRace(race)){
    roDashRegsCount=Math.max(0,roDashRegsCount-1);
    updateROChips(roDashRegsCount,roDashProtestsCount,roDashCoursePublished);
  }
  if(!list.querySelector('.reg-row')){
    list.innerHTML='<div class="empty-state" style="padding:16px"><div class="icon" style="font-size:1.6rem">⛵</div><div>No boats registered yet</div></div>';
  }
  // Update skipper's own registered pill if they're logged in as the boat
  // just unregistered, and their dashboard is currently viewing this same
  // race — mySelectedRaceRegistered tracks selectedRace, not nextRace,
  // which can differ (skipper's own race dropdown can point elsewhere).
  // updateRegStatus() never existed (confirmed via git log -S — broken
  // since the original commit that added this function); this is the
  // actual function/state it should have been driving all along.
  if(currentBoat&&currentBoat.id===boatId&&selectedRace&&race&&raceKey(selectedRace)===raceKey(race)){
    mySelectedRaceRegistered=false;
  }
  updateRegisterButton();
  toast(boatName+' unregistered');
}

function roShowForceRegForm(){
  const btn=document.getElementById('roForceRegBtn');
  const form=document.getElementById('roForceRegForm');
  const sel=document.getElementById('roForceRegSelect');
  if(!btn||!form||!sel) return;
  // Populate with boats not yet registered
  const unregistered=boats.filter(b=>!registeredBoatIds.has(b.id));
  if(!unregistered.length){toast('All boats are already registered');return;}
  sel.innerHTML=unregistered.map(b=>`<option value="${b.id}" style="background:var(--navy-input);color:var(--white)">${b.icon} ${b.name}</option>`).join('');
  btn.style.display='none';
  form.style.display='block';
}

function roHideForceRegForm(){
  const btn=document.getElementById('roForceRegBtn');
  const form=document.getElementById('roForceRegForm');
  if(btn) btn.style.display='';
  if(form) form.style.display='none';
}

async function roForceRegister(){
  const sel=document.getElementById('roForceRegSelect');
  if(!sel||!sel.value) return;
  const boatId=sel.value;
  const boat=boats.find(b=>b.id===boatId);
  const name=boat?boat.name:boatId;
  const race=_roRegsRace||nextRace;
  if(!race){toast('No current race found');return;}
  const ok=await sbRegisterBoat(boatId,race);
  if(ok){
    registeredBoatIds.add(boatId);
    roHideForceRegForm();
    await loadRegistrations();
    toast(name+' registered by RO');
  }
}

// ═══════════════════════════════════════════════════════════════
// FEE STATEMENTS
// ═══════════════════════════════════════════════════════════════

let feeStmtBoatId=null, feeStmtShareText='';

function openFeeStatement(boatId){
  feeStmtBoatId=boatId||currentBoat?.id||(isRO&&boats[0]?.id)||null;
  const panel=document.getElementById('feeStatementPanel');
  if(!panel) return;
  const sel=document.getElementById('feeStmtBoatSel');
  if(sel){
    if(isRO){
      sel.style.display='';
      sel.innerHTML=boats.map(b=>`<option value="${b.id}"${b.id===feeStmtBoatId?' selected':''}>${b.icon} ${b.name}</option>`).join('');
    } else {
      sel.style.display='none';
    }
  }
  openPanel('feeStatementPanel');
  renderFeeStatement();
}

async function renderFeeStatement(){
  const body=document.getElementById('feeStmtBody');
  if(!body||!feeStmtBoatId) return;
  const boat=boats.find(b=>b.id===feeStmtBoatId)||{name:feeStmtBoatId,icon:'⛵'};
  document.getElementById('feeStmtTitle').textContent=`${boat.icon} ${boat.name}`;
  body.innerHTML='<div style="color:var(--muted);font-size:.85rem;padding:12px 0;text-align:center">Loading…</div>';

  const [regs,selfPays,racePays]=await Promise.all([
    sbLoadBoatRegistrations(feeStmtBoatId),
    sbLoadAllBoatPayments(feeStmtBoatId),
    sbLoadAllBoatRacePayments(feeStmtBoatId)
  ]);

  if(!regs||!selfPays||!racePays){
    body.innerHTML='<div style="color:var(--muted);padding:16px;text-align:center">Could not load data — check connection</div>';
    return;
  }

  // Merge both payment sources — deduplicate by crew_id+race_key (or
  // +race_date once day-scoped, see SCHEMA_HAS_DAY_SCOPED_PAYMENTS) so a
  // crew member recorded in both tables (self-pay + skipper-marked) counts
  // only once. race_payments (skipper-confirmed) takes priority.
  // Minimum-viable day-scoping fix: keying by race_date (instead of
  // race_key) means BOTH of a multi-race day's registration rows find the
  // same shared payment record below — still renders as two lines, not
  // collapsed into one; that deeper reshape is deliberately deferred.
  const payMap={};
  const seenCrewRace=new Set();
  const mapKey=p=>SCHEMA_HAS_DAY_SCOPED_PAYMENTS?p.race_date:p.race_key;
  const addToMap=p=>{
    const k=mapKey(p);
    const dedupKey=`${p.crew_id}|${k}`;
    if(seenCrewRace.has(dedupKey)) return;
    seenCrewRace.add(dedupKey);
    if(!payMap[k]) payMap[k]={total:0,byMethod:{},count:0};
    payMap[k].total+=(p.amount||0);
    if(p.method) payMap[k].byMethod[p.method]=(payMap[k].byMethod[p.method]||0)+(p.amount||0);
    payMap[k].count++;
  };
  // Process race_payments first so they take priority in dedup
  racePays.forEach(addToMap);
  selfPays.forEach(addToMap);

  if(!regs.length){
    body.innerHTML='<div style="color:var(--muted);padding:20px;text-align:center;font-size:.9rem">No past races found for this boat.</div>';
    return;
  }

  let totalPaid=0, outstandingCount=0;
  const fmtDate=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-IE',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Dublin'});
  const club=window.CLUB?.name||'Sailing Club';
  const today=new Date().toLocaleDateString('en-IE',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Dublin'});
  const shareLines=[];
  // Skipper view: rows are clickable and drill into race fees for that race
  const clickable=!isRO&&feeStmtBoatId===currentBoat?.id;

  let html='';
  for(const r of regs){
    const pay=payMap[SCHEMA_HAS_DAY_SCOPED_PAYMENTS?r.race_date:r.race_key];
    const dateStr=fmtDate(r.race_date);
    const clickAttr=clickable?`onclick="feeStmtOpenRace('${r.race_key}')" style="cursor:pointer"`:'';
    if(pay){
      totalPaid+=pay.total;
      // Per-method breakdown, not just a list of which methods were used —
      // e.g. "Revolut €12, Card €16, Cash €4" so a mixed-method race (common
      // once >1 crew member paid) shows exactly how much came in each way.
      const methods=Object.entries(pay.byMethod).map(([m,amt])=>`${m} €${amt}`).join(', ')||'—';
      const crewNote=pay.count>1?` · ${pay.count} paid`:'';
      shareLines.push(`✓ ${r.race_name} (${dateStr}) — €${pay.total} ${methods}`);
      html+=`
        <div ${clickAttr} style="display:flex;align-items:flex-start;gap:10px;padding:11px 0;border-bottom:1px solid var(--border)${clickable?';active:opacity:.7':''}">
          <div style="color:#4caf50;font-size:1.1rem;margin-top:1px;flex-shrink:0">✓</div>
          <div style="flex:1;min-width:0">
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:700;color:var(--white);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.race_name}</div>
            <div style="font-size:.85rem;color:var(--muted);margin-top:1px">${dateStr}${crewNote}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
            <div style="text-align:right">
              <div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800;color:#4caf50">€${pay.total}</div>
              <div style="font-size:.85rem;color:var(--muted)">${methods}</div>
            </div>
            ${clickable?'<div style="color:var(--muted);font-size:.8rem">›</div>':''}
          </div>
        </div>`;
    } else {
      outstandingCount++;
      shareLines.push(`⚠ ${r.race_name} (${dateStr}) — no payment recorded`);
      html+=`
        <div ${clickAttr} style="display:flex;align-items:flex-start;gap:10px;padding:11px 0;border-bottom:1px solid var(--border)">
          <div style="color:#f59e0b;font-size:1.1rem;margin-top:1px;flex-shrink:0">⚠</div>
          <div style="flex:1;min-width:0">
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:700;color:var(--white);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.race_name}</div>
            <div style="font-size:.85rem;color:var(--muted);margin-top:1px">${dateStr}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:.9rem;font-weight:700;color:#f59e0b">Outstanding</div>
            ${clickable?'<div style="color:var(--muted);font-size:.8rem">›</div>':''}
          </div>
        </div>`;
    }
  }

  // Summary footer
  html+=`
    <div style="margin-top:14px;padding:12px 14px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid var(--border)">
      <div style="display:flex;justify-content:space-between;margin-bottom:6px">
        <span style="font-size:.85rem;color:var(--muted)">Total paid</span>
        <span style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800;color:#4caf50">€${totalPaid}</span>
      </div>
      <div style="display:flex;justify-content:space-between">
        <span style="font-size:.85rem;color:var(--muted)">Races outstanding</span>
        <span style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800;color:${outstandingCount?'#f59e0b':'#4caf50'}">${outstandingCount}</span>
      </div>
    </div>`;

  if(clickable){
    html+='<div style="font-size:.85rem;color:var(--muted);text-align:center;padding:10px 0 2px">Tap a race to open Race Fees</div>';
  }

  body.innerHTML=html;
  feeStmtShareText=`${club} — Race Fee Statement\nBoat: ${boat.name}\nGenerated: ${today}\n\n${shareLines.join('\n')}\n\nTotal paid: €${totalPaid} | Outstanding races: ${outstandingCount}`;
}

async function feeStmtOpenRace(key){
  // Find the race in allRaces by race_key
  const race=allRaces.find(r=>raceKey(r)===key);
  if(!race){toast('Race not found');return;}
  // Switch to that race
  selectedRace=race;
  const idx=allRaces.indexOf(race);
  const dd=document.getElementById('raceDropdown');
  if(dd) dd.value=idx;
  updateSkipperDash();
  // Close fee statement and open race fees
  closePanel('feeStatementPanel');
  await openRaceFeesPanel();
}

function shareFeeStatement(){
  if(!feeStmtShareText){toast('Nothing to share yet');return;}
  const boat=boats.find(b=>b.id===feeStmtBoatId)||{name:'Boat'};
  if(navigator.share){
    navigator.share({title:`${boat.name} Fee Statement`,text:feeStmtShareText}).catch(()=>{});
  } else {
    navigator.clipboard?.writeText(feeStmtShareText)
      .then(()=>toast('Statement copied to clipboard'))
      .catch(()=>toast('Copy not supported — try long-pressing the text'));
  }
}

// ═══════════════════════════════════════════════════════════════
// HALSAIL RESULTS
// ═══════════════════════════════════════════════════════════════
const HAL_URL='https://halsail.com/HalApi';
let HAL_CLUB=_C.halClub||0; // updated from DB settings in _applyDbClubConfig
// Whether this club uses Halsail at all: its Results Source is Halsail AND it
// has a Halsail club ID. A club on Sail Scoring (or none) makes no Halsail
// call anywhere — results, calendar, start times, ECHO — even if an old
// hal_club is still saved. Depends on the club's settings, so callers that
// can run at startup await _settingsReady first (see halsailActiveReady).
function halsailActive(){ return ssResultsSource()==='halsail'&&!!HAL_CLUB; }
async function halsailActiveReady(){
  try{ await _settingsReady; }catch(e){ /* settings failed — go with what we have */ }
  return halsailActive();
}
// GBSC Halsail convention:
//   GetSchedule only ever returns ECHO entries (Class "Cru - E")
//   IRC is a tandem series — its SeryID is always echoId + 1
//   Both pull from GetSeriesResult; Halsail handles the different handicapping
function isEchoClass(name){ return /cru\s*-\s*e\b/i.test(name); }
function isCruiserClass(name){ return /cru\s*-/i.test(name); } // matches Cru-E, Cru-IRC, Cru-ORC etc.

function halRaceLabel(r) {
  const base = r.Race.replace(/_/g, ' ').trim();
  if (r.Notes && r.Notes.trim()) return r.Notes.trim();
  if (r.Class) {
    const cls = r.Class.replace(/[-_]/g, ' ').replace(/\s+/g, ' ').trim();
    const re  = new RegExp('^' + cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+', 'i');
    const stripped = base.replace(re, '').trim();
    if (stripped) return stripped;
  }
  return base;
}

let halSchedule=null;       // raw GetSchedule response
let halSeriesList=[];        // [{label, ircId, echoId}] — one per series name
let halCurrentFleet='irc';  // 'irc' | 'echo' — auto-set to whichever has data
let halCurrentSeries=null;  // currently selected {label, ircId, echoId}
let halResultsCache={};     // seriesId -> GetSeriesResult response (cleared on each panel open)
let halBoatCache={};        // BoatID -> {name, sailText, helm} (cleared on each panel open)
// Curated mode — set only when the RO has explicitly picked which real HalSail
// series to show (Club Settings > Results Setup). null = untouched default
// behaviour below (GBSC's Cru-E/Cru-IRC auto-detection). Array = a flat list
// of {classId,name,seryId} the RO checked off; each is independently fetched
// and shown, no tandem/ECHO-IRC-pairing logic at all — the RO already chose
// exactly which real series matter, nothing left to guess.
let halCuratedActive=null;
// The RO's flat picks often bundle several independently-scored fleets under
// one real-world series (e.g. IRC + Echo Sat + Echo Thu all under "Cruisers
// 0") — grouped by the same family-prefix heuristic the RO's own picker
// uses (halConfigGroupKey), so skippers get a Series-then-Fleet flow instead
// of a flat list of raw Halsail class names. See chat 2026-07-25.
let halCuratedGroups=[];    // [{key, members:[{classId,name,seryId,fleetLabel}]}]
let halCuratedGroupIdx=0;   // index into halCuratedGroups of the selected series

// Halsail fetch — tries direct first, falls back to Supabase proxy if CORS blocks it
const HAL_PROXY='/.netlify/functions/halsail-proxy'; // Netlify function proxy — avoids CORS on direct Halsail calls
// Always via the proxy: Halsail's JSON API needs an API key (header halsailapikey),
// which only the server-side function may hold — a direct browser call has no key.
let halUsesProxy=true;

async function halFetch(path){
  const url=(halUsesProxy?HAL_PROXY+'?path=':HAL_URL)+path;
  // cache:'no-store' bypasses the browser HTTP cache so schedule changes on Halsail
  // are always picked up immediately rather than being served stale for up to an hour.
  const opts=halUsesProxy?{cache:'no-store'}:{mode:'cors',cache:'no-store'};
  try{
    const r=await fetch(url,opts);
    if(!r.ok){
      console.error('Halsail',r.status,path);
      // Halsail's 404 body says why ({Status,ErrorMessage}) and key failures
      // say so too ({MessageLine1}) — surface that rather than a bare "HTTP 404".
      let why='';
      try{ const eb=await r.json(); why=(eb&&(eb.ErrorMessage||eb.MessageLine1||eb.error))||''; }catch(e){}
      return {_err:why?String(why).slice(0,120):'HTTP '+r.status};
    }
    return await r.json();
  }catch(e){
    // If direct fetch fails with a TypeError (CORS / network), try proxy once
    if(!halUsesProxy&&(e instanceof TypeError)){
      console.warn('Halsail direct blocked, trying proxy',e.message);
      halUsesProxy=true;
      return halFetch(path);
    }
    console.error('Halsail fetch error',e.message,path);
    return {_err: e.message||'Network error'};
  }
}

// Fetches a public Halsail HTML report page (e.g. the ECHO race analysis page) via the
// proxy — these live under /Result/ on halsail.com's root, not /HalApi, and unlike the
// JSON API are CORS-blocked from a direct browser fetch, so always go via the proxy.
async function halFetchHtml(path){
  try{
    const r=await fetch(HAL_PROXY+'?path='+encodeURIComponent(path),{cache:'no-store'});
    if(!r.ok) return null;
    return await r.text();
  }catch(e){
    return null;
  }
}

// Parses the results table on Halsail's public ECHO race analysis page
// (/Result/EchoAnalysisRace/{raceId}) into {normalizedBoatName: nextRaceHandicap}.
// Column order confirmed live: Place, Sail No, Boat, Elapsed, Hcap used, Corrected,
// Elapsed to win, Hcap achieved, Hcap for next race, Hcap change. This page computes
// the analysis live from the race's results — it doesn't depend on the RO having run
// or saved Halsail's own "Analyse handicaps" tool.
function parseEchoAnalysisNextHcap(html){
  const result={};
  if(!html) return result;
  const rows=[...html.matchAll(/<tr>[\s\S]*?<\/tr>/gi)];
  rows.forEach(rowMatch=>{
    const cells=[...rowMatch[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>m[1].replace(/<[^>]+>/g,'').trim());
    if(cells.length<9) return; // header row (th, not td) or malformed
    const boatName=cells[2];
    const nextHcap=parseFloat(cells[8]);
    if(boatName&&!isNaN(nextHcap)) result[normBoatName(boatName)]=nextHcap;
  });
  return result;
}

async function refreshResults(){
  // Manual refresh button — just delegate to the standard load (which always fetches fresh now)
  await loadResultsIfNeeded();
}
async function loadResultsIfNeeded(){
  // The source (Halsail / Sail Scoring) is a club setting. Right after a
  // reload clubSettings has no `features` until the DB answers, and
  // ssResultsSource() then defaults to Halsail — so tapping Results quickly
  // showed GBSC's curated Halsail series (one series, 2 races) instead of its
  // Sail Scoring results, varying from load to load. Wait for the settings.
  try{ await _settingsReady; }catch(e){ /* settings failed — go with what we have */ }
  const _src=ssResultsSource();
  ssActive=_src==='sailscoring';
  const roCtl=document.getElementById('ssRoControls');
  if(roCtl&&(!isRO||!ssActive)) roCtl.style.display='none'; // RO race-day controls: openRoResults() only
  // 'none' = no integrated results at all; 'halsail' with no club ID behaves the same
  if(_src==='none'||(_src==='halsail'&&!HAL_CLUB)){
    document.getElementById('resultSeriesSelect').innerHTML='<option value="">—</option>';
    const resultsUrl=(_C.resultsUrl||'').trim();
    document.getElementById('resultsContent').innerHTML= resultsUrl
      ? `<iframe src="${resultsUrl}" style="width:100%;height:calc(100vh - 200px);border:none;border-radius:10px;background:#fff"></iframe>`
      : `<div class="empty-state" style="padding:40px 20px">
          <div class="icon" style="font-size:2rem">🏆</div>
          <div style="font-weight:700;font-size:1.05rem;margin-bottom:8px">Results</div>
          <div style="font-size:.85rem;color:var(--muted);line-height:1.5">Results are published on the club website.</div>
        </div>`;
    return;
  }
  if(isResultsBlocked()){
    document.getElementById('resultSeriesSelect').innerHTML='<option value="">—</option>';
    document.getElementById('resultsContent').innerHTML=
      `<div class="empty-state" style="padding:40px 20px">
        <div class="icon" style="font-size:2rem">🏆</div>
        <div style="font-weight:700;font-size:1.05rem;margin-bottom:8px">Results not yet announced</div>
        <div style="font-size:.85rem;color:var(--muted);line-height:1.5">Tonight's results will be announced at the bar.<br>Check back shortly.</div>
      </div>`;
    return;
  }

  if(ssActive){ await loadSailScoringResults(); return; }

  // Curated mode — RO has explicitly picked real series in Results Setup.
  // Completely separate path from the default logic below: no schedule
  // scan, no isEchoClass filter, no tandem detection. Untouched default
  // behaviour (GBSC today) only runs when this is empty.
  const curated=(clubSettings&&clubSettings.features&&Array.isArray(clubSettings.features.halVisibleSeries))
    ?clubSettings.features.halVisibleSeries:null;
  if(curated&&curated.length){
    await loadCuratedResults(curated);
    return;
  }
  halCuratedActive=null;
  const _ssPills=document.getElementById('resultFleetPills');
  if(_ssPills){ _ssPills.style.display='none'; _ssPills.innerHTML=''; }

  // Always fetch live from Halsail — no session cache so results are never stale.
  // Clear result/boat caches but preserve the user's current series selection.
  const prevSeriesLabel=halCurrentSeries?halCurrentSeries.label:null;
  halResultsCache={};
  halBoatCache={};
  halSeriesList=[];

  // Show eStela link if a tracking URL is currently set
  const elink=document.getElementById('resultEstellaLink');
  if(elink){const url=(clubSettings.estella_url||'').trim();if(url){elink.href=url;elink.style.display='flex';}else{elink.style.display='none';}}

  const wrap=document.getElementById('resultsContent');
  wrap.innerHTML='<div class="empty-state"><div class="icon" style="font-size:1.6rem">⏳</div><div>Loading '+(_C.short||'club')+' results from Halsail…</div></div>';
  document.getElementById('resultSeriesSelect').innerHTML='<option value="">Loading…</option>';

  const schedule=await halFetch('/GetSchedule/'+HAL_CLUB);

  if(!schedule||schedule._err||!Array.isArray(schedule)){
    const errMsg=schedule&&schedule._err?schedule._err:'No data returned';

    wrap.innerHTML=`
      <div class="empty-state">
        <div class="icon">⚠</div>
        <div style="margin-bottom:10px">Could not reach Halsail<br><span style="font-size:.85rem;color:var(--muted)">${errMsg}</span></div>
        <button class="btn btn-ghost" style="padding:8px 16px" onclick="loadResultsIfNeeded()">Try Again</button>
      </div>`;
    return;
  }
  halSchedule=schedule;

  // Build series list from ECHO entries; IRC SeryID = echoId + 1 (Halsail tandem convention)
  const seriesMap={};
  schedule.forEach(r=>{
    if(!isEchoClass(r.Class)) return; // skip non-ECHO entries
    const key=r.Series;
    if(!seriesMap[key]) seriesMap[key]={label:key,ircId:null,echoId:null,echoClassId:null,ircClassId:null,firstStart:null};
    seriesMap[key].echoId=r.SeryID;
    seriesMap[key].ircId=r.SeryID+1; // IRC tandem series is always echoId + 1
    // ClassID (handicap namespace) — store alongside SeryID so TCC lookup uses the right ID
    if(r.ClassID){seriesMap[key].echoClassId=r.ClassID;seriesMap[key].ircClassId=r.ClassID+1;}
    // Track earliest start for chronological ordering
    const d=new Date(r.Start);
    if(!seriesMap[key].firstStart||d<seriesMap[key].firstStart) seriesMap[key].firstStart=d;
  });

  // Sort chronologically by first race start
  halSeriesList=Object.values(seriesMap)
    .filter(s=>s.ircId||s.echoId)
    .sort((a,b)=>a.firstStart-b.firstStart);

  // Restore previous selection if still available; otherwise default to the next race's series
  const currentLabel=nextRace?nextRace.label.toLowerCase():'';
  let defaultIdx=prevSeriesLabel
    ?halSeriesList.findIndex(s=>s.label===prevSeriesLabel)
    :-1;
  if(defaultIdx<0) defaultIdx=halSeriesList.findIndex(s=>currentLabel.includes(s.label.toLowerCase()));
  if(defaultIdx<0) defaultIdx=0;

  // Populate selector
  const sel=document.getElementById('resultSeriesSelect');
  sel.innerHTML='';
  halSeriesList.forEach((s,i)=>{
    const o=document.createElement('option');
    o.value=i;
    o.textContent=s.label;
    if(i===defaultIdx) o.selected=true;
    sel.appendChild(o);
  });

  if(halSeriesList.length){
    halCurrentSeries=halSeriesList[defaultIdx];
    // Both IRC and ECHO always present; default to IRC
    halCurrentFleet='irc';
    showFleet(halCurrentFleet);
    await renderResultsForSeries(halCurrentSeries);
  } else {
    document.getElementById('resultsContent').innerHTML=
      '<div class="empty-state"><div class="icon">🏆</div><div>No IRC or ECHO cruiser series found</div></div>';
  }
}

async function onResultSeriesChange(){
  const i=parseInt(document.getElementById('resultSeriesSelect').value);
  if(isNaN(i)) return;
  if(ssActive){ ssSelectSeries(i); return; }
  if(halCuratedActive){ await selectCuratedGroup(i); return; }
  halCurrentSeries=halSeriesList[i];
  await renderResultsForSeries(halCurrentSeries);
}

// ── Curated results mode ────────────────────────────────────────────────
// Populates the same dropdown/content elements as the default path above,
// but from the RO's explicit selection (Results Setup) rather than
// auto-detection. The RO's flat picks are grouped into real-world series by
// stripping the same Echo/IRC/day-suffix pattern the RO's own picker uses
// (halConfigGroupKey) — a club like DBSC checks off "Cruisers 0 IRC",
// "Cruisers 0 Echo Sat", "Cruisers 0 Echo Thu" as three separate Halsail
// classes, but a skipper thinks of that as one series ("Cruisers 0") with
// three fleets, same mental model as the default IRC/ECHO toggle below.
async function loadCuratedResults(curated){
  halCuratedActive=curated;
  halResultsCache={};
  halBoatCache={};

  const elink=document.getElementById('resultEstellaLink');
  if(elink){const url=(clubSettings.estella_url||'').trim();if(url){elink.href=url;elink.style.display='flex';}else{elink.style.display='none';}}

  // No fixed IRC/ECHO tandem in curated mode — fleets are shown as dynamic
  // pills instead (renderFleetPills), sized to however many real classes are
  // grouped under each series. (showFleet(), if the default path ever runs
  // later in this session, overwrites these buttons' full style and
  // naturally un-hides them.)
  const ircBtnEl=document.getElementById('ircBtn'), echoBtnEl=document.getElementById('echoBtn');
  if(ircBtnEl) ircBtnEl.style.display='none';
  if(echoBtnEl) echoBtnEl.style.display='none';

  const seriesNames=(clubSettings&&clubSettings.features&&clubSettings.features.halSeriesNames)||{};
  const groups={};
  curated.forEach(c=>{
    const key=halConfigGroupKey(c.name);
    (groups[key]=groups[key]||[]).push(c);
  });
  halCuratedGroups=Object.keys(groups).map(key=>{
    const members=groups[key];
    // seriesNames[key] is the RO's friendly override (Results Setup) — Halsail's
    // own naming ("Cruisers 0", "Cru - E") often isn't what a skipper expects.
    return {key, displayName:seriesNames[key]||key, members:members.map(c=>({...c, fleetLabel:members.length>1?halFleetLabel(c.name,key):null}))};
  });

  const sel=document.getElementById('resultSeriesSelect');
  sel.innerHTML='';
  halCuratedGroups.forEach((g,i)=>{
    const o=document.createElement('option');
    o.value=i;
    o.textContent=g.displayName;
    sel.appendChild(o);
  });

  if(!halCuratedGroups.length){
    const pillsEl=document.getElementById('resultFleetPills');
    if(pillsEl){ pillsEl.style.display='none'; pillsEl.innerHTML=''; }
    document.getElementById('resultsContent').innerHTML=
      '<div class="empty-state"><div class="icon">🏆</div><div>No series configured yet</div></div>';
    return;
  }
  await selectCuratedGroup(0);
}

// Series changed (dropdown) — (re)render its fleet pills and show the first
// (or only) fleet in that series.
async function selectCuratedGroup(groupIdx){
  const g=halCuratedGroups[groupIdx];
  if(!g) return;
  halCuratedGroupIdx=groupIdx;
  renderFleetPills(g);
  await renderCuratedSeries(g.members[0]);
}

// Renders one pill per fleet within the selected series — hidden entirely
// when there's only one, same as a single-fleet series needing no toggle.
function renderFleetPills(group){
  const wrap=document.getElementById('resultFleetPills');
  if(!wrap) return;
  if(!group||group.members.length<2){ wrap.style.display='none'; wrap.innerHTML=''; return; }
  wrap.style.display='flex';
  wrap.innerHTML=group.members.map((m,i)=>
    `<button onclick="selectCuratedFleet(${i})" style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:7px 12px;border-radius:8px;cursor:pointer;`
    +(i===0?'border:1px solid var(--teal);background:var(--teal);color:var(--navy);':'border:1px solid var(--border);background:transparent;color:var(--muted);')
    +`">${escHtml(m.fleetLabel||m.name)}</button>`
  ).join('');
}

async function selectCuratedFleet(memberIdx){
  const g=halCuratedGroups[halCuratedGroupIdx];
  if(!g) return;
  const wrap=document.getElementById('resultFleetPills');
  if(wrap) [...wrap.children].forEach((btn,i)=>{
    btn.style.cssText='font-family:Barlow Condensed,sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:7px 12px;border-radius:8px;cursor:pointer;'
      +(i===memberIdx?'border:1px solid var(--teal);background:var(--teal);color:var(--navy);':'border:1px solid var(--border);background:transparent;color:var(--muted);');
  });
  await renderCuratedSeries(g.members[memberIdx]);
}

async function renderCuratedSeries(entry){
  const wrap=document.getElementById('resultsContent');
  if(!entry) return;
  wrap.innerHTML='<div class="empty-state"><div class="icon" style="font-size:1.4rem">⏳</div><div>Loading…</div></div>';

  if(!halResultsCache[entry.seryId]){
    const data=await halFetch('/GetSeriesResult/'+entry.seryId);
    if(!data||data._err){
      wrap.innerHTML=`<div class="empty-state"><div class="icon">⚠</div><div>Could not load results<br><span style="font-size:.85rem;color:var(--muted)">${data&&data._err?data._err:'No data'}</span></div></div>`;
      return;
    }
    halResultsCache[entry.seryId]=data;
  }
  const data=halResultsCache[entry.seryId];

  const boatIds=[...new Set((data.ResultsOverall||[]).map(b=>b.BoatID).filter(Boolean))];
  await Promise.all(boatIds.filter(id=>!halBoatCache[id]).map(async id=>{
    const b=await halFetch('/GetBoat/'+id);
    if(b&&!b._err) halBoatCache[id]={name:b.Name||'',sailText:b.SailText||'',helm:b.Helm||'',handicaps:b.Handicaps||[]};
  }));

  // Prefer the RO's friendly series name + fleet label over Halsail's raw
  // class name (e.g. "Wednesday Cruisers — IRC" instead of "Cruisers 0 IRC").
  const group=halCuratedGroups[halCuratedGroupIdx];
  const title=group?(group.displayName+(entry.fleetLabel?' — '+entry.fleetLabel:'')):entry.name;
  buildResultsTable(data, '', title, wrap, entry.seryId, null);
}

// ── Results Setup panel (RO) ────────────────────────────────────────────
// Lets the RO fetch the club's real Halsail class/series map (see
// netlify/functions/halsail-class-map.js) and pick which series show up in
// the skipper/crew Results tab — saved to settings.features.halVisibleSeries,
// consumed by loadCuratedResults() above. Leaving nothing checked falls back
// to the default Cru-E/Cru-IRC auto-detection untouched.
let halConfigClasses=[];
let halConfigSelected=new Set();
// Friendly names for series groups — Halsail's own class names are often
// clumsy ("Cruisers 0", "Cru - E"), so the RO can override the group
// heading with something a skipper would actually recognise ("Wednesday
// Cruisers"). Keyed by halConfigGroupKey(), saved to
// settings.features.halSeriesNames, consumed by loadCuratedResults() for
// the skipper-facing Series dropdown. Falls back to the raw group key when
// nothing's been set. See chat 2026-07-25.
let halConfigNames={};

async function loadHalConfigPanel(){
  const status=document.getElementById('halConfigStatus');
  const search=document.getElementById('halConfigSearch');
  const list=document.getElementById('halConfigList');
  status.style.display=''; status.textContent='Loading classes from Halsail…';
  search.style.display='none';
  list.innerHTML='';

  if(!HAL_CLUB){
    status.textContent='No Halsail Club ID set — configure it in Club Settings first.';
    return;
  }

  const existing=(clubSettings&&clubSettings.features&&Array.isArray(clubSettings.features.halVisibleSeries))
    ?clubSettings.features.halVisibleSeries:[];
  halConfigSelected=new Set(existing.map(c=>c.seryId));
  halConfigNames=Object.assign({},(clubSettings&&clubSettings.features&&clubSettings.features.halSeriesNames)||{});

  try{
    const r=await fetch('/.netlify/functions/halsail-class-map?hal='+HAL_CLUB);
    const data=await r.json();
    if(!r.ok||data.error){
      status.textContent='⚠ Could not load classes: '+(data.error||('HTTP '+r.status));
      return;
    }
    halConfigClasses=data.classes||[];
  }catch(e){
    status.textContent='⚠ Network error loading classes';
    return;
  }

  if(!halConfigClasses.length){
    status.textContent='No classes found for this Halsail club';
    return;
  }
  status.style.display='none';
  search.style.display='';
  renderHalConfigList();
}

// Purely cosmetic display grouping — strips common scoring-view suffixes
// (Echo/IRC/Scratch/VPRS/one-design sub-fleet) to find a shared class-family
// prefix. Never affects what gets selected or saved: the exact name and
// seryId are always what's shown and stored. A wrong guess here just puts a
// checkbox under a slightly odd group heading — unlike guessing at scoring
// meaning, there's no functional risk in getting this wrong.
function halConfigGroupKey(name){
  return name
    .replace(/\s*-\s*(J109|Sigma\s?33)\s*$/i,'')
    // GBSC's own real convention: a bare single-letter Echo abbreviation,
    // always hyphen-separated ("Cru - E" alongside "Cru - IRC") — hyphen
    // required here specifically because a bare trailing "E" preceded by
    // just whitespace is too short/common to safely strip on its own.
    .replace(/\s*-\s*E\s*$/i,'')
    // Trailing fleet/scoring suffix, space- or hyphen-separated, with an
    // optional day-of-week qualifying a scoring split within the same real
    // series (e.g. "Cruisers 0 Echo Sat" / "Echo Thu" / "IRC" are one
    // series, three fleets — the exact multi-day-scoring case this whole
    // curated-mode feature was built for).
    .replace(/[-\s]+(Echo|IRC|Scratch|NS VPRS)(\s+(Mon|Tue|Wed|Thu|Fri|Sat|Sun))?\s*(\([^)]*\))?\s*$/i,'')
    .replace(/[AB]$/,'')
    .trim() || name;
}

// The fleet-specific remainder once the shared group key is stripped back
// out (e.g. "Cru - E" minus "Cru" -> "E", not "- E") — a plain string
// replace leaves the separator behind since the key itself never included
// it, so that leftover hyphen/space needs trimming off the front too.
function halFleetLabel(name,key){
  return name.replace(key,'').replace(/^[\s-]+/,'').trim() || name;
}

function renderHalConfigList(){
  const q=(document.getElementById('halConfigSearch').value||'').toLowerCase().trim();
  const groups={};
  halConfigClasses.forEach(c=>{
    if(q&&!c.name.toLowerCase().includes(q)) return;
    const key=halConfigGroupKey(c.name);
    (groups[key]=groups[key]||[]).push(c);
  });
  const list=document.getElementById('halConfigList');
  const keys=Object.keys(groups).sort();
  if(!keys.length){ list.innerHTML='<div style="text-align:center;padding:16px;color:var(--muted);font-size:.85rem">No matches</div>'; return; }
  list.innerHTML=keys.map(key=>{
    const items=groups[key];
    const rows=items.map(c=>{
      const subLabel=items.length>1?halFleetLabel(c.name,key):c.name;
      return `<label style="display:flex;align-items:center;gap:10px;padding:6px 0;cursor:pointer">
        <input type="checkbox" data-seryid="${c.seryId}" onchange="onHalConfigCheck(this)"
          ${halConfigSelected.has(c.seryId)?'checked':''}
          style="width:18px;height:18px;accent-color:#00aeef;cursor:pointer;flex-shrink:0">
        <span style="font-size:.86rem;color:var(--white);flex:1">${subLabel}</span>
      </label>`;
    }).join('');
    return `<div style="background:var(--navy-mid);border:1px solid var(--border);border-radius:10px;padding:10px 14px;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
        <input type="text" value="${escHtml(halConfigNames[key]||'')}" placeholder="Rename “${escHtml(key)}”…"
          onchange="onHalConfigNameChange('${escHtml(key).replace(/'/g,"\\'")}',this.value)"
          title="Friendly name shown to skippers — Halsail's own name (${escHtml(key)}) is used if left blank"
          style="flex:1;min-width:0;background:var(--navy-input);border:1px solid var(--border);border-radius:7px;color:var(--white);font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:.85rem;padding:7px 10px;outline:none;">
        <span aria-hidden="true" style="font-size:.85rem;color:var(--muted);flex-shrink:0">✎</span>
      </div>
      ${rows}
    </div>`;
  }).join('');
  updateHalConfigCount();
}

function onHalConfigCheck(el){
  const seryId=el.dataset.seryid;
  if(el.checked) halConfigSelected.add(seryId);
  else halConfigSelected.delete(seryId);
  updateHalConfigCount();
}

function onHalConfigNameChange(key,value){
  const trimmed=value.trim();
  if(trimmed) halConfigNames[key]=trimmed;
  else delete halConfigNames[key]; // blank = fall back to Halsail's own name
}

function updateHalConfigCount(){
  const el=document.getElementById('halConfigCount');
  if(el) el.textContent=halConfigSelected.size;
}

async function saveHalConfig(){
  const selected=halConfigClasses
    .filter(c=>halConfigSelected.has(c.seryId))
    .map(c=>({seryId:c.seryId, classId:c.classId, name:c.name}));
  await saveFeatureSetting('halVisibleSeries', selected);
  await saveFeatureSetting('halSeriesNames', halConfigNames);
  closePanel('roHalConfigPanel');
}

function showFleet(fleet){
  halCurrentFleet=fleet;
  document.getElementById('ircBtn').className='';
  document.getElementById('echoBtn').className='';
  document.getElementById('ircBtn').style.cssText='font-family:Barlow Condensed,sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:7px 12px;border-radius:8px;cursor:pointer;'+(fleet==='irc'?'border:1px solid var(--teal);background:var(--teal);color:var(--navy);':'border:1px solid var(--border);background:transparent;color:var(--muted);');
  document.getElementById('echoBtn').style.cssText='font-family:Barlow Condensed,sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:7px 12px;border-radius:8px;cursor:pointer;'+(fleet==='echo'?'border:1px solid var(--teal);background:var(--teal);color:var(--navy);':'border:1px solid var(--border);background:transparent;color:var(--muted);');
  if(halCurrentSeries) renderResultsForSeries(halCurrentSeries);
}

async function renderResultsForSeries(series){
  const seriesId=halCurrentFleet==='irc'?series.ircId:series.echoId;
  const fleetLabel=halCurrentFleet==='irc'?'Cruiser (IRC)':'Cruiser (ECHO)';
  const wrap=document.getElementById('resultsContent');

  if(!seriesId){
    wrap.innerHTML='<div class="empty-state"><div class="icon">🏆</div><div>No '+fleetLabel+' results for this series</div></div>';
    return;
  }

  wrap.innerHTML='<div class="empty-state"><div class="icon" style="font-size:1.4rem">⏳</div><div>Loading…</div></div>';

  // Use cache if available
  if(!halResultsCache[seriesId]){
    const data=await halFetch('/GetSeriesResult/'+seriesId);
    if(!data||data._err){
      wrap.innerHTML=`<div class="empty-state"><div class="icon">⚠</div><div>Could not load results<br><span style="font-size:.85rem;color:var(--muted)">${data&&data._err?data._err:'No data'}</span></div></div>`;
      return;
    }
    halResultsCache[seriesId]=data;
  }
  const data=halResultsCache[seriesId];

  // Fetch boat details for any BoatIDs not yet cached
  const boatIds=[...new Set((data.ResultsOverall||[]).map(b=>b.BoatID).filter(Boolean))];
  await Promise.all(boatIds.filter(id=>!halBoatCache[id]).map(async id=>{
    const b=await halFetch('/GetBoat/'+id);
    if(b&&!b._err) halBoatCache[id]={name:b.Name||'',sailText:b.SailText||'',helm:b.Helm||'',handicaps:b.Handicaps||[]};
  }));

  // Resolve ClassID for TCC lookup — GetSchedule doesn't include ClassID, so discover it
  // by scanning handicap entries across all fetched boats. IRC and ECHO always have
  // consecutive ClassIDs (e.g. 31396/31397), so find the first pair differing by 1.
  let echoClassId=series.echoClassId;  // may already be set if schedule included it
  let ircClassId=series.ircClassId;
  if(echoClassId==null){
    const classIds=new Set();
    boatIds.forEach(id=>{ const b=halBoatCache[id]; if(b)(b.handicaps||[]).forEach(h=>{ if(h.ClassID)classIds.add(+h.ClassID); }); });
    const sorted=[...classIds].filter(n=>n>0).sort((a,b)=>a-b);
    for(let i=0;i<sorted.length-1;i++){
      if(sorted[i+1]===sorted[i]+1){ ircClassId=sorted[i]; echoClassId=sorted[i+1]; break; }
    }
  }
  const handicapClassId=halCurrentFleet==='irc'?ircClassId:echoClassId;
  buildResultsTable(data, series.label, fleetLabel, wrap, seriesId, handicapClassId);
}

// Return the current TCC for a boat's cached handicap list, matching the given Halsail ClassID.
// Picks the most-recent entry whose ValidDateTime is on or before now.
function halCurrentTCC(handicaps, classId){
  const now=Date.now();
  const classIdN=+classId;
  const valid=(handicaps||[])
    .filter(h=>+h.ClassID===classIdN)
    .map(h=>({h, ms:parseInt((h.ValidDateTime||'').replace(/\/Date\((-?\d+)\)\//,'$1'))||0}))
    .filter(({ms})=>ms<=now)
    .sort((a,b)=>b.ms-a.ms);
  return valid.length?valid[0].h.Handicap:null;
}

// Current + next-race ECHO ratings from Halsail, each keyed by normalized boat name.
// Halsail only exposes a boat's numeric BoatID through race results, not a standalone
// fleet lookup, so this scans the most recent ECHO series' results to discover BoatIDs,
// then reads each boat's current handicap via /GetBoat. Boats that haven't raced under
// Halsail scoring this season simply won't appear — never throws, returns empty maps on
// failure.
//
// Halsail's ECHO scheme recalculates a boat's handicap after every race, but that new
// number only lands in the Boat Register (and so /GetBoat) once the RO manually runs
// Results > Analyse Handicaps and clicks Save — confirmed against GBSC's own live data,
// where /GetBoat's saved handicap was still the one used in a boat's *previous* race,
// one full race behind what /GetSeriesResult showed had actually been raced under most
// recently. So "current" is sourced from the boat's own last race result rather than
// the Boat Register's saved value, falling back to /GetBoat's history only when no
// result is found. "Next" comes from Halsail's public ECHO race analysis page
// (/Result/EchoAnalysisRace/{raceId}) — this is computed live from the race results and
// doesn't depend on that RO save step at all.
async function loadHalsailCurrentEcho(){
  if(!HAL_CLUB) return {current:{}, next:{}};
  try{
    let schedule=halSchedule;
    if(!schedule){
      schedule=await halFetch('/GetSchedule/'+HAL_CLUB);
      if(!schedule||schedule._err||!Array.isArray(schedule)) return {current:{}, next:{}};
    }

    const seriesMap={};
    schedule.forEach(r=>{
      if(!isEchoClass(r.Class)||!r.SeryID) return;
      const d=new Date(r.Start);
      if(!seriesMap[r.Series]||d<seriesMap[r.Series].firstStart) seriesMap[r.Series]={echoId:r.SeryID,firstStart:d};
    });
    // Only series that have actually started have any results — a future series sorts
    // first by date but always has zero results, so filter to the past before sorting.
    const now=new Date();
    const seriesList=Object.values(seriesMap)
      .filter(s=>s.firstStart<=now)
      .sort((a,b)=>b.firstStart-a.firstStart); // most recently started first
    if(!seriesList.length) return {current:{}, next:{}};

    // Scan the 2 most recent series' ECHO results — collects BoatID coverage, and (more
    // importantly) the handicap actually used in each boat's most recent race, and which
    // RaceID that was (needed for the "next" lookup below).
    const boatIds=new Set();
    const latestRaceHandicap={}; // BoatID -> {handicap, ms, raceId}
    for(const s of seriesList.slice(0,2)){
      const data=await halFetch('/GetSeriesResult/'+s.echoId);
      if(data&&!data._err&&Array.isArray(data.ResultsOverall)){
        data.ResultsOverall.forEach(b=>{
          if(!b.BoatID) return;
          boatIds.add(b.BoatID);
          (b.Results||[]).forEach(res=>{
            if(res.Handicap==null) return;
            const ms=parseInt((res.FinishTime||'').replace(/\/Date\((-?\d+)\)\//,'$1'))||0;
            const prev=latestRaceHandicap[b.BoatID];
            if(!prev||ms>prev.ms) latestRaceHandicap[b.BoatID]={handicap:res.Handicap,ms,raceId:res.RaceID};
          });
        });
      }
    }
    if(!boatIds.size) return {current:{}, next:{}};

    // Fetch full boat records — needed to resolve ClassID (below), and as a fallback
    // rating source for any boat with no usable race-result handicap found above.
    const boatData={};
    await Promise.all([...boatIds].map(async id=>{
      const b=await halFetch('/GetBoat/'+id);
      if(b&&!b._err&&b.Name) boatData[id]=b;
    }));

    // GetSchedule doesn't reliably include ClassID (confirmed on GBSC's own club — it's
    // simply absent from every entry), so discover it the same way the Results tab does:
    // IRC and ECHO always have consecutive ClassIDs, so find the first such pair across
    // the handicap entries of the boats we just fetched.
    const classIds=new Set();
    Object.values(boatData).forEach(b=>(b.Handicaps||[]).forEach(h=>{ if(h.ClassID) classIds.add(+h.ClassID); }));
    const sorted=[...classIds].filter(n=>n>0).sort((a,b)=>a-b);
    let echoClassId=null;
    for(let i=0;i<sorted.length-1;i++){
      if(sorted[i+1]===sorted[i]+1){ echoClassId=sorted[i+1]; break; }
    }
    if(echoClassId==null) return {current:{}, next:{}};

    const current={};
    Object.entries(boatData).forEach(([id,b])=>{
      const fresh=latestRaceHandicap[id];
      const rating=fresh?fresh.handicap:halCurrentTCC(b.Handicaps,echoClassId);
      if(rating!=null) current[normBoatName(b.Name)]=rating;
    });

    // One analysis-page fetch per distinct most-recent RaceID (usually just one, shared
    // by the whole fleet) rather than one per boat. Merge most-recent-race-first so a
    // boat whose true latest race was in an older scanned series can't have its value
    // clobbered by a less-recent race's analysis page that happens to also list them —
    // Promise.all gives no ordering guarantee, so this can't rely on fetch completion order.
    const raceIdMs={};
    Object.values(latestRaceHandicap).forEach(v=>{ if(v.raceId) raceIdMs[v.raceId]=v.ms; });
    const raceIds=Object.keys(raceIdMs).sort((a,b)=>raceIdMs[b]-raceIdMs[a]);
    const pages=await Promise.all(raceIds.map(raceId=>halFetchHtml('/Result/EchoAnalysisRace/'+raceId)));
    const next={};
    raceIds.forEach((raceId,i)=>{
      Object.entries(parseEchoAnalysisNextHcap(pages[i])).forEach(([name,val])=>{
        if(!(name in next)) next[name]=val;
      });
    });

    return {current, next};
  }catch(e){
    return {current:{}, next:{}};
  }
}
function buildResultsTable(data, seriesLabel, fleetLabel, wrap, seriesId, handicapClassId){
  const resultBoats=data.ResultsOverall||[];
  if(!resultBoats.length){ wrap.innerHTML='<div class="empty-state"><div class="icon">🏆</div><div>No results yet</div></div>'; return; }

  // Find my boat by matching current boat name against Halsail boat name (from GetBoat cache)
  const myBoatName=currentBoat&&!isRO?currentBoat.name.toLowerCase():'';
  const myResult=resultBoats.find(b=>{
    const boatData=halBoatCache[b.BoatID];
    if(boatData) return myBoatName&&boatData.name.toLowerCase()===myBoatName;
    // Fallback: helm name match
    return myBoatName&&(b.HelmOrGuestName||'').toLowerCase().includes(myBoatName.split(' ')[0]);
  });

  // Gather all unique RaceIDs in order
  const raceIds=[];
  resultBoats.forEach(b=>(b.Results||[]).forEach(r=>{ if(!raceIds.includes(r.RaceID)) raceIds.push(r.RaceID); }));
  raceIds.sort((a,b)=>a-b);

  // My position summary card
  let summaryHtml='';
  if(myResult){
    summaryHtml=`<div class="results-my-pos">
      <div class="results-my-rank">${myResult.RankString||'—'}</div>
      <div>
        <div class="results-my-label">${currentBoat.name} — ${fleetLabel}</div>
        <div class="results-my-pts">${myResult.NetPointsString} pts · ${myResult.Results?myResult.Results.length:0} races</div>
      </div>
    </div>`;
  }

  // Race column headers — tappable to open that race on Halsail
  const raceHeaders=raceIds.map((rid,i)=>
    `<th class="num" style="min-width:32px;cursor:pointer;color:var(--teal)"
      onclick="window.open('https://halsail.com/Result/Race/${rid}','_blank')"
      title="View Race ${i+1} on Halsail">R${i+1}</th>`
  ).join('');

  function resolveBoatDisplay(halBoat){
    const boatData=halBoatCache[halBoat.BoatID];
    const tcc=boatData&&handicapClassId!=null?halCurrentTCC(boatData.handicaps,handicapClassId):null;
    if(boatData&&boatData.name){
      return {primary:boatData.name, secondary:boatData.sailText||boatData.helm||null, tcc};
    }
    return {primary:halBoat.HelmOrGuestName||'—', secondary:null, tcc:null};
  }

  // Rows
  const rows=resultBoats.map((b,bi)=>{
    const rank=b.Rank||bi+1;
    const podiumClass=rank===1?'podium-1':rank===2?'podium-2':rank===3?'podium-3':'';
    const isMe=b===myResult;
    const display=resolveBoatDisplay(b);

    const tccBadge=display.tcc!=null
      ?`<span style="font-size:.85rem;color:var(--muted);font-weight:400;margin-left:4px">(${display.tcc})</span>`
      :'';
    const nameCell=display.secondary
      ? `<div style="font-weight:600;line-height:1.2">${display.primary}${tccBadge}</div>`+
        `<div style="font-size:.8rem;color:var(--muted)">${display.secondary}</div>`
      : `<div style="font-weight:600">${display.primary}${tccBadge}</div>`;

    // Per-race points cells
    const raceCells=raceIds.map(rid=>{
      const r=(b.Results||[]).find(x=>x.RaceID===rid);
      if(!r) return '<td class="num"><span class="race-pts dns">—</span></td>';
      const pts=r.PointsString||'';
      const isDiscard=pts.startsWith('(');
      const isOk=r.StatusString==='OK'||r.StatusString==='';
      const cls=isDiscard?'discarded':(!isOk?'dns':'ok');
      // Keep the (n) from Halsail as-is for discards — standard sailing
      // results convention, matches the "Points in () are discards"
      // caption below the table (previously stripped, leaving only the
      // grey styling with nothing explaining what it meant).
      return `<td class="num"><span class="race-pts ${cls}">${pts}</span></td>`;
    }).join('');

    return `<tr class="${isMe?'my-boat':''} ${podiumClass}">
      <td class="rank-cell">${rank}</td>
      <td class="boat-name${isMe?' ':''}">${nameCell}</td>
      <td class="num" style="color:var(--teal);font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800">${b.NetPointsString}</td>
      ${raceCells}
    </tr>`;
  }).join('');

  wrap.innerHTML=`
    ${summaryHtml}
    <div class="results-race-header">
      <div class="results-series-name">${seriesLabel} · ${fleetLabel}</div>
      <div class="results-updated">via Halsail</div>
    </div>
    <div style="overflow-x:auto;">
      <table class="results-table">
        <thead>
          <tr>
            <th style="width:28px"></th>
            <th>Boat</th>
            <th class="num">Pts</th>
            ${raceHeaders}
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div style="font-size:.8rem;color:var(--muted);margin-top:10px;text-align:center">
      Points in () are discards · Red = DNS/DNF/OCS
    </div>
    <div style="margin-top:14px;text-align:center">
      <button onclick="window.open('https://halsail.com/Result/Club/${HAL_CLUB}','_blank')"
        style="display:inline-flex;align-items:center;gap:6px;padding:9px 16px;
        border-radius:10px;background:transparent;border:1px solid rgba(0,174,239,.3);
        color:var(--teal);font-family:'Barlow Condensed',sans-serif;font-size:.88rem;
        font-weight:700;letter-spacing:.04em;cursor:pointer">
        Full results on Halsail ↗
      </button>
    </div>
  `;
}
// ═══════════════════════════════════════════════════════════════
// SAIL SCORING RESULTS SOURCE — alternative to Halsail
// ═══════════════════════════════════════════════════════════════
// Reads Sail Scoring's published results API (docs/public-api.md in
// github.com/sailscoring/sailscoring — versioned, additive-only, the stable
// contract for apps) and, for publications without an API link or when it
// fails, the public `.sailscoring.json` file beside each series' results
// page (docs/public-export-format.md — not a stable API). Both are CORS-open
// and keyless, so no server proxy. The data file is still read for one thing
// the API lacks: the next ECHO each race produces (newTcf). Opt-in per club via
// settings.features.resultsSource ('halsail' | 'sailscoring' | 'none') plus
// ssWorkspace / ssSeriesUrls — all in the existing features JSON, so no
// migration. Only when resultsSource is 'sailscoring' does the Results tab
// use this path; otherwise loadResultsIfNeeded() is exactly as before.
//
// The standings rows' `name` is a PERSON's name, not the boat — boat names
// come from competitors[].boatName, matched by sail number.
// Newest export format checked against Sail Scoring's docs
// (docs/public-export-format.md, "Versioning"). Newer files are still read —
// Sail Scoring bumps the version for any field whose meaning changes, mostly
// ones this app never reads (v9, 2026-10: an ORC course `north` field), and
// refusing them took the Results tab down until the cap was raised. Instead
// ssParseExport() checks the fields it does read and fails only if those
// have changed shape. Raise this after checking the docs, to drop the
// "newer format" note.
const SS_MAX_VERSION=9;
let ssActive=false;
let ssModels=[];          // [{url, model|null, error|null}] for the current Results load
let ssCurrentIdx=0;
let ssCurrentFleetIdx=0;

function ssFeatures(){ return (clubSettings&&clubSettings.features)||{}; }
function ssSourceUrls(){
  const u=ssFeatures().ssSeriesUrls;
  return Array.isArray(u)?u.filter(x=>typeof x==='string'&&x.trim()):[];
}
// Which system feeds the Results tab: 'halsail' | 'sailscoring' | 'none'.
// Clubs that saved the earlier Sail Scoring on/off switch (features.sailScoring)
// before this selector existed keep their choice until they pick one here.
function ssResultsSource(feats){
  const f=feats||ssFeatures();
  if(f.resultsSource==='halsail'||f.resultsSource==='sailscoring'||f.resultsSource==='none') return f.resultsSource;
  return f.sailScoring?'sailscoring':'halsail';
}

// The club's Sail Scoring workspace (the "u-…" slug in /p/<workspace>/…) is the
// one config point everything else hangs off: Sail Scoring's machine-readable
// index (/p/<ws>/index.json and /p/<ws>/<season>/index.json, live since
// 2026-10, github.com/sailscoring/sailscoring issue 669) lists every published
// series, so saved series addresses are only a fallback.
const SS_ORIGIN='https://app.sailscoring.ie';
function ssWorkspace(){ const w=ssFeatures().ssWorkspace; return typeof w==='string'&&/^[A-Za-z0-9_-]+$/.test(w)?w:''; }
function ssWorkspaceBase(ws){ return SS_ORIGIN+'/p/'+ws; }
// Accepts the bare slug or any Sail Scoring link containing /p/<workspace>
function ssParseWorkspaceInput(raw){
  raw=(raw||'').trim();
  if(!raw) return {slug:''};
  let slug=raw;
  if(/^https?:/i.test(raw)){
    let u; try{ u=new URL(raw); }catch(e){ return {error:'Not a valid web address'}; }
    if(u.hostname!=='sailscoring.ie'&&!u.hostname.endsWith('.sailscoring.ie')) return {error:'Must be a sailscoring.ie address'};
    const m=u.pathname.match(/^\/p\/([^\/]+)/);
    if(!m) return {error:'No workspace found — expected an address containing /p/<workspace>/'};
    slug=m[1];
  }
  if(!/^[A-Za-z0-9_-]+$/.test(slug)) return {error:'Workspace names only use letters, numbers, - and _'};
  return {slug};
}

// Reads Sail Scoring's series index for the workspace (docs/public-index-
// format.md). Returns [{api, data}] — `api` the publication's results API
// address (absent on publications made before the API existed, until
// they're republished), `data` its .sailscoring.json address (null if the
// series publishes none) — or null when the index isn't available / isn't
// in a shape we recognise, and callers fall back to the manually saved
// addresses. Format (version 1): { version, workspace, seasons:[{label,
// current, index}], publications:[{name, season, url, pages, data, api,
// fleets, publishedAt, firstRaceDate, lastRaceDate}] }.
// Current season first, then the whole workspace.
async function ssDiscoverSeries(ws){
  const year=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Dublin'}).slice(0,4);
  for(const path of ['/'+year+'/index.json','/index.json']){
    try{
      const r=await fetch(ssWorkspaceBase(ws)+path,{cache:'no-cache'});
      if(!r.ok) continue;
      const j=await r.json();
      if(!j||typeof j!=='object') continue;
      if(typeof j.version==='number'&&j.version>1) continue;
      const list=Array.isArray(j)?j:(['publications','series','entries','items'].map(k=>j[k]).find(Array.isArray)||null);
      if(!list) continue;
      const out=[];
      list.forEach(e=>{
        if(!e) return;
        const v=typeof e.data==='string'?ssValidateUrl(e.data.startsWith('/')?SS_ORIGIN+e.data:e.data):null;
        const data=(v&&v.url)||null;
        const api=ssValidApiUrl(e.api);
        if((api||data)&&!out.some(s=>(api&&s.api===api)||(data&&s.data===data))) out.push({api,data});
      });
      if(out.length) return out.slice(0,15);
    }catch(e){ /* try the next path, else fall back */ }
  }
  return null;
}
// The index's sources plus any data-file addresses saved in Sail Scoring
// Setup that it doesn't already cover
function ssMergeSources(discovered){
  const out=[...(discovered||[])];
  ssSourceUrls().forEach(u=>{
    const v=ssValidateUrl(u), data=v.url||u;
    if(!out.some(s=>s.data===data)) out.push({api:null,data});
  });
  return out;
}
function ssValidApiUrl(raw){
  if(typeof raw!=='string') return null;
  let u; try{ u=new URL(raw); }catch(e){ return null; }
  if(u.protocol!=='https:'||(u.hostname!=='sailscoring.ie'&&!u.hostname.endsWith('.sailscoring.ie'))) return null;
  return /^\/api\/public\/v1\/publications\/[A-Za-z0-9_-]+$/.test(u.pathname)?u.origin+u.pathname:null;
}
// escHtml() returns '' for the number 0 — a 0 score or rank must still show
function ssEsc(v){ return escHtml(v==null?'':String(v)); }
function ssSailKey(s){ return String(s==null?'':s).replace(/[^a-z0-9]/gi,'').toUpperCase(); }

function ssValidateUrl(raw){
  let u;
  try{ u=new URL((raw||'').trim()); }catch(e){ return {error:'Not a valid web address'}; }
  if(u.protocol!=='https:') return {error:'Must start with https://'};
  if(u.hostname!=='sailscoring.ie'&&!u.hostname.endsWith('.sailscoring.ie')) return {error:'Must be a sailscoring.ie address'};
  if(!/\.sailscoring\.json$/i.test(u.pathname)) return {error:'Must end in .sailscoring.json — use the “Data” link in the published results page footer'};
  return {url:u.toString()};
}

async function ssGetJson(url){
  const ctl=new AbortController();
  const timer=setTimeout(()=>ctl.abort(),15000);
  try{
    // no-cache = always revalidate (data file and API are ETag'd — the
    // browser sends If-None-Match itself), so a fresh publish shows immediately
    const r=await fetch(url,{cache:'no-cache',signal:ctl.signal});
    if(!r.ok) throw new Error(r.status===404?'Not found — has the series been published?':r.status===429?'Sail Scoring is rate-limiting requests — try again shortly':'HTTP '+r.status);
    try{ return await r.json(); }catch(e){ throw new Error('Response was not valid JSON'); }
  }catch(e){
    if(e&&e.name==='AbortError') throw new Error('Timed out reaching Sail Scoring');
    if(e instanceof TypeError) throw new Error('Could not reach Sail Scoring');
    throw e;
  }finally{ clearTimeout(timer); }
}
async function ssFetchExport(url){ return ssParseExport(await ssGetJson(url),url); }

// ── Published results API (docs/public-api.md) ──
// A publication plus its standings is enough for the series table; ratings,
// times and next ECHO come per race (ssLoadDetail) for the series on show.
async function ssFetchApi(src){
  const [pub,st]=await Promise.all([ssGetJson(src.api),ssGetJson(src.api+'/standings')]);
  return ssParseApi(pub,st,src);
}
// Codes the API puts in a score's single `code` that are scored finishes,
// not non-finishes: redress, and penalties added to a finishing place
const SS_PENALTY_RE=/^(SCP|ZFP|ZPF|DPI|STP)$/i;
// Same neutral model as ssParseExport(), plus api/data/labels. Race columns
// are the union of every fleet's races by race number (a fleet that sat
// races out has its own column labels — kept per fleet in `labels`).
function ssParseApi(pub,st,src){
  if(!pub||typeof pub!=='object'||!st||!Array.isArray(st.tables)) throw new Error('Unexpected reply from Sail Scoring');
  let tables=st.tables.filter(t=>t&&t.fleet&&Array.isArray(t.races)&&Array.isArray(t.rows));
  if(tables.some(t=>!t.subSeries)) tables=tables.filter(t=>!t.subSeries); // whole-series tables only
  const byNo={};
  tables.forEach(t=>t.races.forEach(r=>{
    if(r&&Number.isInteger(r.race)&&!byNo[r.race]) byNo[r.race]={number:r.race,date:r.date||''};
  }));
  const races=Object.values(byNo).sort((a,b)=>a.number-b.number);
  const idxOf={}; races.forEach((r,i)=>{ idxOf[r.number]=i; });
  const sysOf={};
  (Array.isArray(pub.fleets)?pub.fleets:[]).forEach(f=>{ if(f&&f.key) sysOf[f.key]=f.scoringSystem; });
  const fleets=tables.map(t=>{
    const labels=races.map(()=>null);
    const col=t.races.map(r=>{
      const i=r&&Number.isInteger(r.race)?idxOf[r.race]:undefined;
      if(i!=null) labels[i]=r.label||null;
      return i;
    });
    const rows=t.rows.filter(Boolean).map(r=>{
      const c=r.competitor||{};
      const cells=races.map(()=>({pts:null,code:null,discard:false,excluded:false,penalty:null,redress:false}));
      (Array.isArray(r.scores)?r.scores:[]).forEach((s,j)=>{
        const i=col[j];
        if(i==null||!s) return;
        const code=s.code||null;
        const redress=!!code&&/^RDG/i.test(code);
        const penalty=code&&!redress&&SS_PENALTY_RE.test(code)?code:null;
        cells[i]={pts:typeof s.points==='number'?s.points:null,code:redress||penalty?null:code,
          discard:!!s.discarded,excluded:!!s.excluded,penalty,redress};
      });
      const people=Array.isArray(c.helms)&&c.helms.length?c.helms:(Array.isArray(c.names)?c.names:[]);
      return {
        sailKey:ssSailKey(c.sailNumber),baseRating:null,
        rank:r.rank,unranked:r.rank==null,sail:c.sailNumber||'',
        boat:c.boatName||'',helm:people.join(', '),
        club:(Array.isArray(c.clubs)&&c.clubs[0])||'',
        rating:null,next:null,net:r.net,total:r.total,cells,
      };
    });
    return {name:t.fleet.name||t.fleet.key,key:t.fleet.key,system:t.scoringSystem||sysOf[t.fleet.key]||'',order:0,labels,rows};
  });
  const dates=races.map(r=>r.date).filter(Boolean).sort();
  return {
    url:src.api,api:src.api,data:pub.data||src.data||null,
    pageUrl:pub.page||pub.url||'',
    name:pub.name||'Series',venue:'',startDate:dates[0]||'',endDate:dates[dates.length-1]||'',
    exportedAt:st.publishedAt||pub.publishedAt||'',final:pub.status==='final',version:null,newer:false,
    races,fleets,
  };
}

// The API's standings carry no ratings or times — those are per race
// (/races/{n}: each boat's finish, elapsed and corrected time and the rating
// applied). Fetched once per series, when it's first shown. The next ECHO a
// race produces isn't in the API (raised with Sail Scoring 2026-10), so
// it's still read from the series' data file, when it has one.
function ssLoadDetail(model){
  if(!model||!model.api) return Promise.resolve();
  if(!model._detail) model._detail=(async()=>{
    const [details,dm]=await Promise.all([
      Promise.all(model.races.map(r=>ssGetJson(model.api+'/races/'+r.number).catch(()=>null))),
      model.data?ssFetchExport(model.data).catch(()=>null):Promise.resolve(null),
    ]);
    details.forEach((d,i)=>{
      if(!d||!Array.isArray(d.fleets)) return;
      const byFleet={};
      d.fleets.forEach(f=>{
        if(!f||!f.fleet||f.subSeries||byFleet[f.fleet.key]) return;
        const results={};
        (Array.isArray(f.results)?f.results:[]).forEach(x=>{
          const k=x&&x.competitor&&ssSailKey(x.competitor.sailNumber);
          if(k) results[k]={finishTime:x.finishTime||null,elapsedSecs:ssHmsToSecs(x.elapsed),
            correctedSecs:ssHmsToSecs(x.corrected),rating:typeof x.rating==='number'?x.rating:null};
        });
        byFleet[f.fleet.key]={startTime:f.startTime||'',ratingLabel:f.ratingLabel||'',results};
      });
      model.races[i].api=byFleet;
    });
    model.dataModel=dm;
    // Each boat's rating in the table: the one applied in the latest race it
    // has one for; next ECHO from the data file's fleet of the same name
    model.fleets.forEach(fl=>{
      const dfl=dm&&dm.fleets.find(f=>f.key===fl.name);
      fl.rows.forEach(row=>{
        for(let i=model.races.length-1;i>=0;i--){
          const a=model.races[i].api&&model.races[i].api[fl.key];
          const x=a&&a.results[row.sailKey];
          if(x&&x.rating!=null){ row.rating=x.rating; break; }
        }
        if(fl.system==='echo'&&dfl){
          const d=dfl.rows.find(r=>r.sailKey===row.sailKey);
          row.next=d?d.next:null;
        }
      });
    });
    model.detailReady=true;
  })();
  return model._detail;
}

// Converts a PublicSeriesExport (any version — see SS_MAX_VERSION) into a
// small neutral model the renderer needs. Per-race arrays in standings rows
// line up index-for-index with export.races (see championshipStandingRows()
// in the Sail Scoring source). Throws a readable Error on anything unusable.
function ssParseExport(raw,url){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)) throw new Error('Not a Sail Scoring results file');
  if(typeof raw.version!=='number') throw new Error('Missing format version — not a Sail Scoring results file');
  const newer=raw.version>SS_MAX_VERSION;
  if(newer) console.warn('Sail Scoring export v'+raw.version+' is newer than the v'+SS_MAX_VERSION+' this app was checked against — reading it anyway',url);
  ['fleets','competitors','races','standings'].forEach(k=>{
    if(!Array.isArray(raw[k])) throw new Error('Results file is missing “'+k+'”'+(newer?' (format v'+raw.version+' — the app needs updating)':''));
  });
  // The standings fields the table is built from. A newer format that has
  // renamed or reshaped one of these must fail loudly, not show wrong points.
  const badRow=raw.standings.some(st=>!st||typeof st.fleetName!=='string'||!Array.isArray(st.rows)
    ||st.rows.some(r=>!r||typeof r.netPoints!=='number'||!('rank' in r)||!('sailNumber' in r)||(r.racePoints!=null&&!Array.isArray(r.racePoints))));
  if(badRow) throw new Error(newer
    ?'This file uses Sail Scoring format v'+raw.version+', which this app cannot read yet — the app needs updating'
    :'Results file standings are not in the expected layout');
  const s=raw.series||{};
  const bySail={};
  raw.competitors.forEach(c=>{ const k=ssSailKey(c.sailNumber); if(k&&!bySail[k]) bySail[k]=c; });
  const fleetDefs={};
  raw.fleets.forEach(f=>{ fleetDefs[f.name]=f; });
  const races=raw.races.map(r=>({number:r.raceNumber,date:r.date||'',byFleet:r.echoByFleet||{}}));

  // Per-race detail for the race sheet (ssOpenRace): each fleet's start time,
  // each boat's finish (time or elapsed, and code) and ECHO applied → next.
  // Finishes are keyed by sail number via the competitor ref where present.
  const sailByRef={};
  raw.competitors.forEach(c=>{ if(c&&c.ref!=null) sailByRef[c.ref]=ssSailKey(c.sailNumber); });
  const raceDetail=raw.races.map(r=>{
    const startByFleet={};
    (Array.isArray(r.starts)?r.starts:[]).forEach(st=>{
      (st&&Array.isArray(st.fleetNames)?st.fleetNames:[]).forEach(fn=>{ if(st.startTime) startByFleet[fn]=st.startTime; });
    });
    const finishes={};
    (Array.isArray(r.finishes)?r.finishes:[]).forEach(f=>{
      if(!f) return;
      const k=(f.competitorRef!=null&&sailByRef[f.competitorRef])||ssSailKey(f.sailNumber);
      if(!k) return;
      finishes[k]={finishTime:typeof f.finishTime==='string'?f.finishTime:null,
        elapsedSecs:typeof f.elapsedSecs==='number'?f.elapsedSecs:null,
        code:f.resultCode||null};
    });
    const echo={};
    Object.entries(r.echoByFleet||{}).forEach(([fn,fr])=>{
      echo[fn]={};
      (fr&&Array.isArray(fr.rows)?fr.rows:[]).forEach(x=>{
        echo[fn][ssSailKey(x.sailNumber)]={applied:typeof x.tcfApplied==='number'?x.tcfApplied:null,next:typeof x.newTcf==='number'?x.newTcf:null};
      });
    });
    return {startByFleet,finishes,echo};
  });

  // Rating shown beside a boat, per the fleet's scoring system. ECHO is
  // progressive: the rating she raced under in the latest race that fleet
  // sailed, plus the new rating that race produced (the "next ECHO").
  function ratingFor(def,comp,sailKey){
    const sys=def&&def.scoringSystem;
    if(!comp) return {rating:null,next:null};
    if(sys==='irc') return {rating:comp.ircTcc!=null?comp.ircTcc:null,next:null};
    if(sys==='echo'){
      for(let i=races.length-1;i>=0;i--){
        const fr=races[i].byFleet[def.name];
        const row=fr&&Array.isArray(fr.rows)?fr.rows.find(x=>ssSailKey(x.sailNumber)===sailKey):null;
        if(row) return {rating:row.tcfApplied!=null?row.tcfApplied:null,next:row.newTcf!=null?row.newTcf:null};
      }
      return {rating:comp.echoStartingTcf!=null?comp.echoStartingTcf:null,next:null};
    }
    if(sys==='nhc') return {rating:comp.nhcStartingTcf!=null?comp.nhcStartingTcf:null,next:null};
    if(sys==='vprs') return {rating:comp.vprsTcc!=null?comp.vprsTcc:null,next:null};
    if(sys==='tcf') return {rating:comp.fixedTcf!=null?comp.fixedTcf:null,next:null};
    if(sys==='py') return {rating:comp.pyNumber!=null?comp.pyNumber:null,next:null};
    return {rating:null,next:null};
  }

  const fleets=raw.standings.map(st=>{
    const def=fleetDefs[st.fleetName]||null;
    const rows=(st.rows||[]).map(r=>{
      const key=ssSailKey(r.sailNumber);
      const comp=bySail[key]||null;
      const rt=ratingFor(def,comp,key);
      const cells=races.map((_,i)=>({
        pts:r.racePoints?r.racePoints[i]:null,
        code:r.raceCodes?r.raceCodes[i]:null,
        discard:!!(r.raceDiscards&&r.raceDiscards[i]),
        excluded:!!(r.raceExcluded&&r.raceExcluded[i])||!!(r.raceNotScored&&r.raceNotScored[i]),
        penalty:r.racePenaltyCodes?r.racePenaltyCodes[i]:null,
        redress:!!(r.raceRedressFlags&&r.raceRedressFlags[i]),
      }));
      return {
        sailKey:key,
        // series-level rating, for races the file has no per-race rating for
        baseRating:def&&def.scoringSystem!=='echo'?rt.rating:null,
        rank:r.rank,unranked:!!r.unranked,sail:r.sailNumber||'',
        boat:(comp&&comp.boatName)||'',helm:r.name||'',
        club:(comp&&Array.isArray(comp.clubs)&&comp.clubs[0])||'',
        rating:rt.rating,next:rt.next,net:r.netPoints,total:r.totalPoints,cells,
      };
    });
    return {name:(def&&(def.label||def.name))||st.fleetName,key:st.fleetName,system:def?def.scoringSystem:'',order:def&&def.displayOrder!=null?def.displayOrder:0,rows};
  }).sort((a,b)=>a.order-b.order);

  return {
    url,
    // The season index the file sits in (e.g. …/p/<workspace>/2026) — the series' own page URL isn't derivable from the data file's name
    pageUrl:url.replace(/\/[^\/]*$/,''),
    name:s.name||'Series',venue:s.venue||'',startDate:s.startDate||'',endDate:s.endDate||'',
    exportedAt:raw.exportedAt||'',final:s.resultsStatus==='final',version:raw.version,newer,
    races:races.map((r,i)=>({number:r.number,date:r.date,...raceDetail[i]})),
    fleets,
  };
}

async function loadSailScoringResults(){
  const ws=ssWorkspace();
  const discovered=ws?await ssDiscoverSeries(ws):null;
  const sources=ssMergeSources(discovered);
  const sel=document.getElementById('resultSeriesSelect');
  const wrap=document.getElementById('resultsContent');
  const ircBtnEl=document.getElementById('ircBtn'), echoBtnEl=document.getElementById('echoBtn');
  if(ircBtnEl) ircBtnEl.style.display='none';
  if(echoBtnEl) echoBtnEl.style.display='none';
  const elink=document.getElementById('resultEstellaLink');
  if(elink){const url=(clubSettings.estella_url||'').trim();if(url){elink.href=url;elink.style.display='flex';}else{elink.style.display='none';}}
  sel.innerHTML='<option value="">Loading…</option>';
  wrap.innerHTML='<div class="empty-state"><div class="icon" style="font-size:1.6rem">⏳</div><div>Loading '+escHtml(_C.short||'club')+' results from Sail Scoring…</div></div>';
  if(!sources.length){
    sel.innerHTML='<option value="">—</option>';
    wrap.innerHTML=`<div class="empty-state"><div class="icon">🏆</div>
      <div style="margin-bottom:10px">No series found<br><span style="font-size:.85rem;color:var(--muted)">Sail Scoring's series list isn't available for this workspace yet.${isRO?' Add a series address in Sail Scoring Setup.':''}</span></div>
      ${ws?`<a href="${escHtml(ssWorkspaceBase(ws))}" target="_blank" rel="noopener" style="color:var(--teal);font-size:.88rem">Open results on Sail Scoring ↗</a>`:''}</div>`;
    return;
  }

  // The results API where the publication has one; its data file otherwise,
  // or if the API fails (the file carries the same results)
  ssModels=await Promise.all(sources.map(async src=>{
    const url=src.api||src.data;
    try{ return {url,model:src.api?await ssFetchApi(src):await ssFetchExport(src.data),error:null}; }
    catch(e){
      if(src.api&&src.data){
        console.warn('Sail Scoring API failed, using the data file instead',src.api,e);
        try{ return {url,model:await ssFetchExport(src.data),error:null}; }catch(e2){ /* report the API's error */ }
      }
      return {url,model:null,error:(e&&e.message)||'Failed to load'};
    }
  }));
  if(ssModels.every(m=>!m.model)){
    sel.innerHTML='<option value="">—</option>';
    wrap.innerHTML=`<div class="empty-state"><div class="icon">⚠</div>
      <div style="margin-bottom:10px">Could not load results from Sail Scoring<br><span style="font-size:.85rem;color:var(--muted)">${escHtml(ssModels[0].error)}</span></div>
      <button class="btn btn-ghost" style="padding:8px 16px" onclick="loadResultsIfNeeded()">Try Again</button></div>`;
    return;
  }
  // Chronological, unavailable series last
  ssModels.sort((a,b)=>{
    if(!a.model||!b.model) return a.model?-1:(b.model?1:0);
    return (a.model.startDate||'').localeCompare(b.model.startDate||'');
  });
  const today=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Dublin'});
  let defaultIdx=-1;
  ssModels.forEach((m,i)=>{ if(m.model&&m.model.startDate&&m.model.startDate<=today) defaultIdx=i; });
  if(defaultIdx<0) defaultIdx=ssModels.findIndex(m=>m.model);
  sel.innerHTML='';
  ssModels.forEach((m,i)=>{
    const o=document.createElement('option');
    o.value=i;
    o.textContent=m.model?m.model.name:'⚠ Unavailable — '+m.url.split('/').pop();
    if(i===defaultIdx) o.selected=true;
    sel.appendChild(o);
  });
  ssSelectSeries(defaultIdx);
}

function ssSelectSeries(i){
  ssCurrentIdx=i; ssCurrentFleetIdx=0;
  const m=ssModels[i];
  if(!m||!m.model){
    const pills=document.getElementById('resultFleetPills');
    if(pills){ pills.style.display='none'; pills.innerHTML=''; }
    document.getElementById('resultsContent').innerHTML=
      `<div class="empty-state"><div class="icon">⚠</div><div>Could not load this series<br><span style="font-size:.85rem;color:var(--muted)">${escHtml(m?m.error:'No data')}</span></div></div>`;
    return;
  }
  ssRenderFleetPills();
  ssRenderResults();
  // API series: ratings (and next ECHO) arrive with the per-race detail
  if(m.model.api&&!m.model.detailReady) ssLoadDetail(m.model).then(()=>{
    if(ssModels[ssCurrentIdx]!==m) return;
    ssRenderResults();
    const sheet=document.getElementById('ssRaceSheet');
    if(sheet&&sheet.classList.contains('open')) ssRenderRaceSheet();
  });
}

function ssPillStyle(active){
  return "font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:7px 12px;border-radius:8px;cursor:pointer;"
    +(active?'border:1px solid var(--teal);background:var(--teal);color:var(--navy);':'border:1px solid var(--border);background:transparent;color:var(--muted);');
}
function ssRenderFleetPills(){
  const wrap=document.getElementById('resultFleetPills');
  if(!wrap) return;
  const model=ssModels[ssCurrentIdx]&&ssModels[ssCurrentIdx].model;
  if(!model||model.fleets.length<2){ wrap.style.display='none'; wrap.innerHTML=''; return; }
  wrap.style.display='flex';
  wrap.innerHTML=model.fleets.map((f,i)=>
    `<button onclick="ssSelectFleet(${i})" style="${ssPillStyle(i===ssCurrentFleetIdx)}">${escHtml(f.name)}</button>`).join('');
}
function ssSelectFleet(i){
  ssCurrentFleetIdx=i;
  const wrap=document.getElementById('resultFleetPills');
  if(wrap) [...wrap.children].forEach((btn,j)=>{ btn.style.cssText=ssPillStyle(j===i); });
  ssRenderResults();
}

// Same markup/classes as buildResultsTable() so it looks identical — kept as
// a sibling rather than a refactor so the Halsail path is untouched.
function ssRenderResults(){
  const wrap=document.getElementById('resultsContent');
  const entry=ssModels[ssCurrentIdx];
  const model=entry&&entry.model;
  if(!model){ return; }
  const fleet=model.fleets[ssCurrentFleetIdx]||model.fleets[0];
  if(!fleet||!fleet.rows.length){ wrap.innerHTML='<div class="empty-state"><div class="icon">🏆</div><div>No results yet</div></div>'; return; }

  const myName=currentBoat&&!isRO?normBoatName(currentBoat.name):'';
  const mySail=currentBoat&&!isRO?ssSailKey(currentBoat.sailNumber):'';
  const myResult=fleet.rows.find(r=>(myName&&r.boat&&normBoatName(r.boat)===myName)||(mySail&&ssSailKey(r.sail)===mySail));

  const summaryHtml=myResult?`<div class="results-my-pos">
      <div class="results-my-rank">${myResult.unranked?'—':ssEsc(myResult.rank)}</div>
      <div>
        <div class="results-my-label">${escHtml(currentBoat.name)} — ${escHtml(fleet.name)}</div>
        <div class="results-my-pts">${ssEsc(myResult.net)} pts · ${model.races.length} races</div>
      </div>
    </div>`:'';

  // Tap a race column for that race's detail (ssOpenRace)
  const raceHeaders=model.races.map((r,i)=>
    `<th class="num" onclick="ssOpenRace(${i})" style="min-width:32px;cursor:pointer;color:var(--teal);text-decoration:underline dotted;text-underline-offset:3px" title="${escHtml((r.date?'Race '+r.number+' · '+r.date:'Race '+r.number)+' — tap for race details')}">${ssEsc((fleet.labels&&fleet.labels[i])||'R'+r.number)}</th>`).join('');

  const showNext=fleet.system==='echo'&&fleet.rows.some(r=>r.next!=null);
  const fmtR=v=>(Math.round(v*1000)/1000).toString();
  const rows=fleet.rows.map((r,i)=>{
    const rank=r.unranked?'—':(r.rank||i+1);
    const podiumClass=rank===1?'podium-1':rank===2?'podium-2':rank===3?'podium-3':'';
    const isMe=r===myResult;
    const primary=r.boat||r.helm||r.sail||'—';
    const secondary=r.boat?(r.sail||''):'';
    const ratingBadge=r.rating!=null
      ?`<span style="font-size:.85rem;color:var(--muted);font-weight:400;margin-left:4px">(${fmtR(r.rating)}${showNext&&r.next!=null?' → '+fmtR(r.next):''})</span>`:'';
    const nameCell=secondary
      ?`<div style="font-weight:600;line-height:1.2">${escHtml(primary)}${ratingBadge}</div><div style="font-size:.8rem;color:var(--muted)">${escHtml(secondary)}</div>`
      :`<div style="font-weight:600">${escHtml(primary)}${ratingBadge}</div>`;
    const raceCells=r.cells.map(c=>{
      if(c.excluded||c.pts==null) return '<td class="num"><span class="race-pts dns">—</span></td>';
      const label=c.discard?'('+c.pts+')':String(c.pts);
      const cls=c.discard?'discarded':(c.code?'dns':'ok');
      const tip=[c.code,c.penalty,c.redress?'Redress':''].filter(Boolean).join(' · ');
      return `<td class="num"><span class="race-pts ${cls}"${tip?` title="${escHtml(tip)}"`:''}>${escHtml(label)}</span></td>`;
    }).join('');
    return `<tr class="${isMe?'my-boat':''} ${podiumClass}">
      <td class="rank-cell">${ssEsc(rank)}</td>
      <td class="boat-name">${nameCell}</td>
      <td class="num" style="color:var(--teal);font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800">${ssEsc(r.net)}</td>
      ${raceCells}
    </tr>`;
  }).join('');

  let updated='';
  if(model.exportedAt){
    const d=new Date(model.exportedAt);
    if(!isNaN(d)) updated=' · Updated '+d.toLocaleString('en-IE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
  }
  wrap.innerHTML=`
    ${summaryHtml}
    <div class="results-race-header">
      <div class="results-series-name">${escHtml(model.name)} · ${escHtml(fleet.name)}</div>
      <div class="results-updated">via Sail Scoring · ${model.final?'Final':'Provisional'}${escHtml(updated)}${model.newer?' · format v'+model.version:''}</div>
    </div>
    <div style="overflow-x:auto;">
      <table class="results-table">
        <thead>
          <tr>
            <th style="width:28px"></th>
            <th>Boat</th>
            <th class="num">Pts</th>
            ${raceHeaders}
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div style="font-size:.8rem;color:var(--muted);margin-top:10px;text-align:center">
      Tap a race (R1, R2…) for its details · Points in () are discards · Red = DNC/DNS/DNF/OCS${showNext?' · Rating (→ next ECHO)':''}
    </div>
    <div style="margin-top:14px;text-align:center">
      <a href="${escHtml(model.pageUrl)}" target="_blank" rel="noopener"
        style="display:inline-flex;align-items:center;gap:6px;padding:9px 16px;
        border-radius:10px;background:transparent;border:1px solid rgba(0,174,239,.3);
        color:var(--teal);font-family:'Barlow Condensed',sans-serif;font-size:.88rem;
        font-weight:700;letter-spacing:.04em;text-decoration:none">
        Full results on Sail Scoring ↗
      </a>
    </div>`;
}

// ── Sail Scoring race sheet ─────────────────────────────────────────────
// Tapping a race column (R1, R2…) in the series table opens that race for
// the fleet on show: each boat's finish time, elapsed and corrected time,
// time behind the winner, rating (ECHO applied → next) and points.
// Positions/points are Sail Scoring's own (standings, incl. penalties and
// redress). For API series, times, corrected times and ratings are Sail
// Scoring's own, from /races/{n}. For data-file series they're worked out
// here from the file's start and finish
// times. The file only carries a per-race rating for ECHO fleets — IRC and
// fixed-TCF fleets carry one rating per boat, which is wrong for races
// before a mid-series rating change — so the corrected times are checked
// against Sail Scoring's finishing order and the rating/corrected/behind
// columns are left out for that race whenever the two disagree.
let ssRaceIdx=0;

function ssHmsToSecs(t){
  const m=/^(\d{1,2}):(\d{2})(?::(\d{2}(?:\.\d+)?))?$/.exec(t||'');
  return m?(+m[1])*3600+(+m[2])*60+(+(m[3]||0)):null;
}
function ssFmtDur(secs){
  if(secs==null||!isFinite(secs)) return '';
  secs=Math.round(secs);
  const h=Math.floor(secs/3600), m=Math.floor(secs%3600/60), s=secs%60;
  return (h?h+':'+String(m).padStart(2,'0'):String(m))+':'+String(s).padStart(2,'0');
}
// Corrected time for the fleet's scoring system: time-on-time for ratings
// that multiply (IRC TCC, ECHO/NHC/VPRS/fixed TCF), Portsmouth divides by
// PN/1000; scratch is just elapsed.
function ssCorrected(system,elapsed,rating){
  if(elapsed==null) return null;
  if(system==='scratch'||!system) return elapsed;
  if(rating==null||!(rating>0)) return null;
  return system==='py'?elapsed*1000/rating:elapsed*rating;
}

function ssOpenRace(i){
  const model=ssModels[ssCurrentIdx]&&ssModels[ssCurrentIdx].model;
  if(!model||!model.races[i]) return;
  ssRaceIdx=i;
  if(model.api&&!model.detailReady){
    document.getElementById('ssRaceSheetBody').innerHTML='<div class="empty-state"><div class="icon" style="font-size:1.6rem">⏳</div><div>Loading race details…</div></div>';
    ssLoadDetail(model).then(()=>{ if(ssModels[ssCurrentIdx]&&ssModels[ssCurrentIdx].model===model) ssRenderRaceSheet(); });
  } else ssRenderRaceSheet();
  document.getElementById('ssRaceSheet').classList.add('open');
}
function ssRaceStep(d){
  const model=ssModels[ssCurrentIdx]&&ssModels[ssCurrentIdx].model;
  if(!model) return;
  const n=ssRaceIdx+d;
  if(n<0||n>=model.races.length) return;
  ssRaceIdx=n; ssRenderRaceSheet();
}
function ssRaceFleet(i){
  ssSelectFleet(i); // keeps the series table behind the sheet on the same fleet
  ssRenderRaceSheet();
}

function ssRenderRaceSheet(){
  const body=document.getElementById('ssRaceSheetBody');
  const model=ssModels[ssCurrentIdx]&&ssModels[ssCurrentIdx].model;
  if(!body||!model) return;
  const fleet=model.fleets[ssCurrentFleetIdx]||model.fleets[0];
  const race=model.races[ssRaceIdx];
  const sys=fleet.system;
  const isEcho=sys==='echo';
  // API series: Sail Scoring's own times, corrected times and the rating
  // each boat raced under (null if this race's detail didn't load). Next
  // ECHO only from the data file, matched by race number and fleet name.
  const viaApi=!!model.api;
  const api=viaApi?((race.api||{})[fleet.key]||null):null;
  const startTime=api?api.startTime:((race.startByFleet||{})[fleet.key]||'');
  const startSecs=ssHmsToSecs(startTime);
  let echo=(race.echo||{})[fleet.key]||{};
  if(viaApi){
    const dr=model.dataModel&&model.dataModel.races.find(x=>x.number===race.number);
    echo=(dr&&dr.echo[fleet.name])||{};
  }

  const entries=fleet.rows.map(r=>{
    const c=r.cells[ssRaceIdx]||{};
    const fin=api?(api.results[r.sailKey]||null):((race.finishes||{})[r.sailKey]||null);
    let elapsed=fin&&fin.elapsedSecs!=null?fin.elapsedSecs:null;
    if(elapsed==null&&fin&&fin.finishTime&&startSecs!=null){
      const f=ssHmsToSecs(fin.finishTime);
      if(f!=null) elapsed=f-startSecs<0?f-startSecs+86400:f-startSecs;
    }
    const e=echo[r.sailKey];
    const rating=api?(fin&&fin.rating!=null?fin.rating:(isEcho&&e?e.applied:null))
      :(isEcho?(e?e.applied:null):r.baseRating);
    // The standings' code is authoritative. The finishes array can't be
    // trusted for it: Sail Scoring exports every finisher of an
    // elapsed-time race (no finish clock time) with resultCode "DNF" while
    // scoring them as finishers.
    const code=c.pts!=null?(c.code||null):((fin&&fin.code)||null);
    const finished=!code&&!c.excluded&&elapsed!=null;
    return {r,c,fin,code,finished,elapsed,rating,next:isEcho&&e?e.next:null,
      corrected:!finished?null:api?(fin&&fin.correctedSecs!=null?fin.correctedSecs:null):ssCorrected(sys,elapsed,rating)};
  }).filter(x=>x.c.pts!=null||x.fin); // boats with nothing at all in this race aren't listed

  // Finishers by Sail Scoring's points (their order is the official result),
  // then coded boats, then anyone without points
  entries.sort((a,b)=>{
    const ga=a.finished?0:(a.c.pts!=null?1:2), gb=b.finished?0:(b.c.pts!=null?1:2);
    if(ga!==gb) return ga-gb;
    return (a.c.pts??1e9)-(b.c.pts??1e9);
  });
  const finishers=entries.filter(x=>x.finished);

  // Does our corrected-time order agree with Sail Scoring's? Penalised or
  // redressed boats are left out of the check — their points aren't their
  // finishing place.
  const clean=finishers.filter(x=>!x.c.penalty&&!x.c.redress&&x.corrected!=null);
  let timesAgree=finishers.length>0&&clean.length===finishers.filter(x=>!x.c.penalty&&!x.c.redress).length;
  for(let i=1;timesAgree&&i<clean.length;i++){
    if(Math.round(clean[i].corrected)<Math.round(clean[i-1].corrected)&&clean[i].c.pts>clean[i-1].c.pts) timesAgree=false;
  }
  // A fixed-TCF fleet's rating can be set per race (GBSC's migrated ECHO
  // fleets: Halsail's ECHO changed every race) and the file only has one
  // per boat, so corrected times there could be wrong even with the order
  // agreeing — never shown. ECHO fleets carry the applied rating per race.
  const ratingPerRaceKnown=sys!=='tcf';
  // The API's corrected times are Sail Scoring's own — no check needed
  const showCorr=api?finishers.some(x=>x.corrected!=null)
    :(!viaApi&&timesAgree&&ratingPerRaceKnown&&sys!=='scratch');
  const pool=api?finishers.filter(x=>x.corrected!=null):clean;
  const best=showCorr?Math.min(...pool.map(x=>x.corrected)):null;

  const fmtR=v=>v==null?'':Number(v).toFixed(3);
  const myName=currentBoat&&!isRO?normBoatName(currentBoat.name):'';
  const mySail=currentBoat&&!isRO?ssSailKey(currentBoat.sailNumber):'';

  const rowsHtml=entries.map((x,i)=>{
    const r=x.r;
    const isMe=(myName&&r.boat&&normBoatName(r.boat)===myName)||(mySail&&r.sailKey===mySail);
    const pos=x.finished?String(finishers.indexOf(x)+1):(x.code||'—');
    const primary=r.boat||r.helm||r.sail||'—';
    const sub=[r.boat?r.sail:'',r.boat&&r.helm?r.helm:''].filter(Boolean).join(' · ');
    const bits=[];
    if(x.finished){
      if(x.fin&&x.fin.finishTime) bits.push('Fin '+escHtml(x.fin.finishTime));
      bits.push('Elapsed '+ssFmtDur(x.elapsed));
      if(showCorr&&x.corrected!=null){
        bits.push('Corr '+ssFmtDur(x.corrected));
        const behind=x.corrected-best;
        bits.push(Math.round(behind)<=0?'<span style="color:var(--teal)">Winner</span>':'+'+ssFmtDur(behind));
      }
    }
    if(showCorr||isEcho){
      const rt=isEcho&&x.rating!=null?'ECHO '+fmtR(x.rating)+(x.next!=null?' → '+fmtR(x.next):'')
        :(x.rating!=null?(api&&api.ratingLabel?escHtml(api.ratingLabel)+' ':'')+fmtR(x.rating):'');
      if(rt) bits.push(rt);
    }
    const ptsLabel=x.c.pts==null?'—':(x.c.discard?'('+x.c.pts+')':String(x.c.pts));
    const tags=[x.c.penalty,x.c.redress?'Redress':''].filter(Boolean).join(' · ');
    return `<div style="display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:10px;margin-bottom:6px;
        background:${isMe?'rgba(0,174,239,.12)':'var(--navy)'};border:1px solid ${isMe?'rgba(0,174,239,.45)':'var(--border)'}">
      <div style="min-width:30px;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:${x.finished?'1.15rem':'.8rem'};
        color:${x.finished?'var(--white)':'var(--danger)'};line-height:1.3">${escHtml(pos)}</div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:700;line-height:1.25">${escHtml(primary)}${tags?` <span style="font-size:.75rem;color:var(--gold)">${escHtml(tags)}</span>`:''}</div>
        ${sub?`<div style="font-size:.78rem;color:var(--muted)">${escHtml(sub)}</div>`:''}
        ${bits.length?`<div style="font-size:.8rem;color:var(--white);margin-top:3px;line-height:1.5">${bits.join(' · ')}</div>`:''}
      </div>
      <div style="text-align:right;font-family:'Barlow Condensed',sans-serif">
        <div style="font-size:1.05rem;font-weight:800;color:var(--teal)">${escHtml(ptsLabel)}</div>
        <div style="font-size:.7rem;color:var(--muted)">pts</div>
      </div>
    </div>`;
  }).join('');

  const dateStr=race.date?new Date(race.date+'T12:00:00').toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'}):'';
  const navBtn=(d,label,dis)=>`<button onclick="ssRaceStep(${d})" ${dis?'disabled':''} style="background:transparent;border:1px solid var(--border);border-radius:8px;color:${dis?'var(--border)':'var(--teal)'};padding:6px 12px;font-size:1rem;cursor:${dis?'default':'pointer'}">${label}</button>`;
  const pills=model.fleets.length>1?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 4px">${model.fleets.map((f,i)=>
    `<button onclick="ssRaceFleet(${i})" style="${ssPillStyle(i===ssCurrentFleetIdx)}">${escHtml(f.name)}</button>`).join('')}</div>`:'';
  const note=viaApi
    ?(api?'':`<div style="font-size:.78rem;color:var(--muted);margin:6px 0 10px;line-height:1.4">Times for this race couldn't be loaded from Sail Scoring. Places and points are Sail Scoring's.</div>`)
    :!showCorr&&finishers.length&&sys!=='scratch'
    ?`<div style="font-size:.78rem;color:var(--muted);margin:6px 0 10px;line-height:1.4">${ratingPerRaceKnown
      ?"Corrected times aren't shown for this race — the ratings in the results file don't reproduce Sail Scoring's finishing order (e.g. a rating changed part-way through the series)."
      :"Corrected times aren't shown — this fleet's rating can change from race to race and the results file doesn't record which one each race used."} Places and points are Sail Scoring's.</div>`:'';

  body.innerHTML=`
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      ${navBtn(-1,'‹',ssRaceIdx===0)}
      <div style="text-align:center;flex:1;min-width:0">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.25rem;font-weight:800">Race ${ssEsc(race.number)} · ${escHtml(fleet.name)}</div>
        <div style="font-size:.82rem;color:var(--muted)">${escHtml([dateStr,startTime?'Start '+startTime.slice(0,5):''].filter(Boolean).join(' · '))}</div>
      </div>
      ${navBtn(1,'›',ssRaceIdx>=model.races.length-1)}
    </div>
    ${pills}
    <div style="font-size:.78rem;color:var(--muted);margin:6px 0 10px">${escHtml(model.name)}</div>
    ${note}
    ${entries.length?rowsHtml:'<div class="empty-state"><div class="icon">⛵</div><div>No results for this race</div></div>'}`;
}

// ── Sail Scoring Setup panel (RO) ───────────────────────────────────────
// One address per series (each series publishes its own file). Save checks
// every address by fetching + parsing it first, so a typo shows up here, not
// as a broken Results tab for every skipper.
function ssConfigRowHtml(value){
  return `<div class="ss-cfg-row" style="background:var(--navy-mid);border:1px solid var(--border);border-radius:10px;padding:10px 12px;">
    <div style="display:flex;gap:8px;align-items:center">
      <input type="url" class="ss-cfg-url" value="${escHtml(value||'')}" placeholder="https://app.sailscoring.ie/p/…/series.sailscoring.json" autocomplete="off"
        style="flex:1;min-width:0;background:var(--navy-input);border:1px solid var(--border);border-radius:7px;color:var(--white);font-family:'Barlow',sans-serif;font-size:.82rem;padding:8px 10px;outline:none;">
      <button onclick="ssConfigRemoveRow(this)" title="Remove" style="background:transparent;border:1px solid var(--border);border-radius:7px;color:var(--muted);cursor:pointer;padding:6px 9px;line-height:1">✕</button>
    </div>
    <div class="ss-cfg-status" style="font-size:.8rem;margin-top:6px;line-height:1.4"></div>
  </div>`;
}
function loadSsConfigPanel(){
  const urls=ssSourceUrls();
  document.getElementById('ssConfigList').innerHTML=(urls.length?urls:['']).map(ssConfigRowHtml).join('');
  const wsIn=document.getElementById('ssWorkspaceInput'), wsSt=document.getElementById('ssWorkspaceStatus');
  if(wsIn) wsIn.value=ssWorkspace();
  if(wsSt) wsSt.textContent='';
  const note=document.getElementById('ssConfigToggleNote');
  if(note) note.style.display=ssResultsSource()==='sailscoring'?'none':'block';
  refreshSsConnection(false);
}

// ── Sail Scoring connection (connected-app OAuth, migration 076) ──
// ss-connect.js holds and checks everything server side; the browser only
// ever sees whether the club is connected and to which workspace. Every
// call carries this login's RO or Club Admin PIN, which the function
// checks against the club's database.
function _ssConnPin(){ return _currentRoPin||_currentAdminPin||''; }
async function _ssConnCall(action,extra){
  try{
    const r=await fetch(_clubFnUrl('ss-connect'),{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,pin:_ssConnPin(),...(extra||{})})});
    let body=null; try{ body=await r.json(); }catch(e){}
    return {status:r.status,body:body||{}};
  }catch(e){ return {status:0,body:{message:'Could not reach the server'}}; }
}
function _ssConnBtn(label,onclick,primary){
  return `<button class="btn ${primary?'btn-primary':'btn-ghost'}" style="padding:8px 14px" onclick="${onclick}">${label}</button>`;
}
// The club's registration with Sail Scoring (ss_client): Sail Scoring
// issues each club's client id (and secret) for that club's own callback.
// Open by default until the club is registered, folded away after.
const SS_CALLBACK_PATH='/.netlify/functions/ss-oauth-callback';
let _ssRegOpen=false;
function _ssRegHtml(reg){
  const r=reg||{};
  const inputStyle="margin-top:4px;background:var(--navy-input);border:1px solid var(--border);border-radius:8px;color:var(--white);font-family:'Barlow',sans-serif;font-size:.85rem;padding:9px 11px;outline:none;width:100%;box-sizing:border-box;";
  const label=t=>`<label style="display:block;margin-top:10px;font-size:.78rem;color:var(--muted);font-weight:600;letter-spacing:.06em;text-transform:uppercase">${t}</label>`;
  return `<div style="border-top:1px solid var(--border);padding-top:10px">
    <div style="font-size:.85rem;color:var(--white);font-weight:600">Sail Scoring registration</div>
    <div style="font-size:.8rem;color:var(--muted);margin-top:4px;line-height:1.4">From Sail Scoring when it registers this club's RaceOps. Give them the redirect URI below exactly as shown.</div>
    ${label('Redirect URI')}
    <input id="ssRegRedirect" type="url" autocomplete="off" style="${inputStyle}" value="${escHtml(r.redirectUri||(location.origin+SS_CALLBACK_PATH))}">
    ${label('Client ID')}
    <input id="ssRegClientId" type="text" autocomplete="off" style="${inputStyle}" value="${escHtml(r.clientId||'')}" placeholder="Issued by Sail Scoring">
    ${label('Client secret')}
    <input id="ssRegSecret" type="password" autocomplete="new-password" style="${inputStyle}" placeholder="${r.hasSecret?'Saved — leave blank to keep it':'Issued with the client ID'}">
    <div style="font-size:.78rem;color:var(--muted);margin-top:4px">Stored in the club's own database and never shown again.</div>
    <div style="display:flex;gap:8px;margin-top:10px">
      <button class="btn btn-primary" style="padding:8px 14px" onclick="ssSaveRegistration()">Save registration</button>
      ${r.clientId?'<button class="btn btn-ghost" style="padding:8px 14px" onclick="_ssRegOpen=false;refreshSsConnection(false)">Cancel</button>':''}
    </div>
  </div>`;
}
async function ssSaveRegistration(){
  const v=id=>((document.getElementById(id)||{}).value||'').trim();
  const {status,body}=await _ssConnCall('register',{clientId:v('ssRegClientId'),clientSecret:v('ssRegSecret'),redirectUri:v('ssRegRedirect')});
  if(status!==200){ toast('⚠ '+(body.message||'Could not save (HTTP '+status+')')); return; }
  toast('✓ Sail Scoring registration saved');
  _ssRegOpen=false;
  refreshSsConnection(false);
}
async function refreshSsConnection(check){
  const st=document.getElementById('ssConnStatus'), btns=document.getElementById('ssConnBtns'), regEl=document.getElementById('ssRegWrap');
  if(!st||!btns) return;
  st.style.color='var(--muted)'; st.textContent=check?'Testing the connection…':'Checking…'; btns.innerHTML='';
  if(regEl) regEl.innerHTML='';
  const {status,body}=await _ssConnCall('status',{check:!!check});
  // The last Connect attempt's failure (handleSsConnectReturn), shown in
  // full under whatever the status is, for half an hour
  let lastFail='';
  try{
    const lr=JSON.parse(sessionStorage.getItem('ssConnectResult')||'null');
    if(lr&&lr.outcome!=='ok'&&Date.now()-lr.at<30*60000)
      lastFail='<div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:rgba(230,57,70,.1);border:1px solid rgba(230,57,70,.35);color:var(--white);font-size:.8rem;line-height:1.45">'
        +'<b>Last attempt '+(lr.outcome==='denied'?'not allowed':'failed')+'</b>'+(lr.msg?': '+escHtml(lr.msg):'')+'</div>';
  }catch(e){}
  const say=(msg,colour)=>{ st.style.color=colour||'var(--muted)'; st.innerHTML=msg+lastFail; };
  if(status===403){ say('Sign in again as RO or Club Admin to manage the connection.'); return; }
  if(status!==200){ say('⚠ '+escHtml(body.message||'Could not check the connection (HTTP '+status+')'),'var(--warn)'); return; }
  if(body.migration===false){ say('Needs database migration 076 before the club can connect.'); return; }
  // Registration: the form while unregistered (or being edited), else a link to edit it
  if(regEl){
    regEl.innerHTML=(!body.configured||_ssRegOpen)?_ssRegHtml(body.registration)
      :`<button onclick="_ssRegOpen=true;refreshSsConnection(false)" style="background:none;border:none;padding:0;color:var(--teal);font-size:.8rem;cursor:pointer;text-decoration:underline">Registration: client ${escHtml((body.registration&&body.registration.clientId)||'')} — edit</button>`;
  }
  if(!body.configured&&!body.connected){ say("Not registered with Sail Scoring yet — enter the details Sail Scoring issued for this club below."); return; }
  if(body.refreshLock===false){ say('Needs database migration 078 before the club can connect.'); return; }
  if(body.connected){
    const ws=body.workspace?escHtml(body.workspace.name)+' <span style="color:var(--muted)">('+escHtml(body.workspace.slug)+')</span>':'its workspace';
    const since=body.connectedAt?' · since '+new Date(body.connectedAt).toLocaleDateString('en-IE',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Dublin'}):'';
    const tested=body.check==='ok'?' · ✓ tested just now':(body.check?' · ⚠ test failed: '+escHtml(body.check):'');
    say('✓ Connected to '+ws+'<span style="color:var(--muted)">'+escHtml(since)+tested+'</span>','var(--success)');
    btns.innerHTML=_ssConnBtn('Test','refreshSsConnection(true)')+_ssConnBtn('Reconnect','ssConnect()')+_ssConnBtn('Disconnect','ssDisconnect()');
    return;
  }
  if(body.lapsed){
    say('⚠ The connection has ended'+(body.lastError?' — '+escHtml(body.lastError):'')+'. Reconnect to carry on.','var(--warn)');
    btns.innerHTML=_ssConnBtn('Reconnect','ssConnect()',true)+_ssConnBtn('Remove','ssDisconnect()');
    return;
  }
  say('Not connected.');
  btns.innerHTML=_ssConnBtn('Connect to Sail Scoring','ssConnect()',true);
}
async function ssConnect(){
  const st=document.getElementById('ssConnStatus');
  if(st){ st.style.color='var(--muted)'; st.textContent='Opening Sail Scoring…'; }
  try{ sessionStorage.removeItem('ssConnectResult'); }catch(e){}
  const {status,body}=await _ssConnCall('start',{returnTo:location.origin+location.pathname+location.search});
  if(status===200&&body.url){ location.href=body.url; return; }
  toast('⚠ '+(body.message||'Could not start connecting (HTTP '+status+')'));
  refreshSsConnection(false);
}
async function ssDisconnect(){
  if(!confirm('Disconnect RaceOps from Sail Scoring? The app will stop acting in the club\'s workspace until someone connects again.')) return;
  const {status,body}=await _ssConnCall('disconnect');
  toast(status===200?'Disconnected from Sail Scoring':'⚠ '+(body.message||'Could not disconnect'));
  refreshSsConnection(false);
}

// ── RO race-day controls in Sail Scoring (ss-ro.js) ─────────────────────
// The RO's Results tile opens the same Results view crew see, with the
// day's races in Sail Scoring above it: each start's gun (change it, or
// cancel the start), cancelling a race that has no finishes yet, and
// republishing each series. These read Sail Scoring through the club's
// connection, so they see the day's races before anything is published.
// Every call carries this login's RO/Admin PIN, checked server side.
let _ssRoDay=null; // the last 'day' reply: {date, races, series}
async function _ssRoCall(action,extra){
  try{
    const r=await fetch(_clubFnUrl('ss-ro'),{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,pin:_ssConnPin(),...(extra||{})})});
    let body=null; try{ body=await r.json(); }catch(e){}
    return {status:r.status,body:body||{}};
  }catch(e){ return {status:0,body:{message:'Could not reach the server — check your connection'}}; }
}
function _ssRoToday(){ return new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Dublin'}); }
// The app's race list was just brought in step with Sail Scoring (ss-ro.js
// syncs after every change, or on 'sync'): reload it and what shows it
async function ssAppRacesChanged(){
  await loadRaceSchedule();
  try{ updateGuestDashCancellation(); updateHomeChips(); updateRODash(); renderCalendar(); }catch(e){ console.warn('refresh after Sail Scoring sync',e); }
}
function _ssSyncSummary(s){
  if(!s) return '';
  if(s.error||s.skipped) return 'calendar not updated: '+(s.error||s.skipped);
  const bits=[s.added&&s.added+' added',s.linked&&s.linked+' linked',s.updated&&s.updated+' updated',s.deactivated&&s.deactivated+' removed'].filter(Boolean);
  return bits.length?'calendar: '+bits.join(', '):'calendar already up to date';
}
// An RO signing in syncs the race list with Sail Scoring if the last sync
// (scheduled or otherwise) is over 2 hours old — every call wakes Sail
// Scoring's database, so a quiet off-season costs it nothing until an RO is
// actually here, and a busy race day doesn't sync once per login.
async function ssSyncOnOpen(){
  try{ await _settingsReady; }catch(e){}
  if(!isRO||ssResultsSource()!=='sailscoring') return;
  const {status,body}=await _ssRoCall('sync',{maxAgeMinutes:120});
  const s=body&&body.sync;
  if(status===200&&body.ran&&s&&(s.added||s.linked||s.updated||s.deactivated)) ssAppRacesChanged();
}
async function ssRoSync(){
  toast('Updating the calendar from Sail Scoring…');
  const {status,body}=await _ssRoCall('sync');
  if(status!==200){ toast('⚠ '+(body.message||'Could not update (HTTP '+status+')')); return; }
  toast('✓ '+_ssSyncSummary(body.sync).replace(/^./,c=>c.toUpperCase()));
  await ssAppRacesChanged();
}
function openRoResults(){
  openPanel('resultsPanel');
  loadResultsIfNeeded();
  const el=document.getElementById('ssRoControls');
  if(el) el.style.display='block';
  ssRoLoadDay((_ssRoDay&&_ssRoDay.date)||_ssRoToday());
}
async function ssRoLoadDay(date){
  const el=document.getElementById('ssRoControls'); if(!el) return;
  _ssRoDay={date,races:null,series:[]};
  ssRoRender('Loading the day from Sail Scoring…');
  const {status,body}=await _ssRoCall('day',{date});
  if(!_ssRoDay||_ssRoDay.date!==date) return; // another date picked meanwhile
  if(status!==200){ ssRoRender('⚠ '+(body.message||'Could not reach Sail Scoring (HTTP '+status+')')); return; }
  _ssRoDay={date,races:body.races||[],series:body.series||[]};
  ssRoRender();
}
function _ssRoBtn(label,onclick,tone){
  const colour=tone==='danger'?'color:var(--danger);border-color:rgba(230,57,70,.4);':tone==='primary'?'':'';
  return `<button class="btn ${tone==='primary'?'btn-primary':'btn-ghost'}" style="padding:6px 10px;font-size:.8rem;${colour}" onclick="${onclick}">${label}</button>`;
}
function ssRoRender(message){
  const el=document.getElementById('ssRoControls'); if(!el||!_ssRoDay) return;
  const d=_ssRoDay;
  const head=`<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <div style="flex:1;min-width:140px;font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--ro,var(--gold))">Race day in Sail Scoring</div>
      <input type="date" value="${escHtml(d.date)}" onchange="if(this.value)ssRoLoadDay(this.value)"
        style="background:var(--navy-input);border:1px solid var(--border);border-radius:8px;color:var(--white);font-family:'Barlow',sans-serif;font-size:.85rem;padding:6px 8px">
      <button class="btn btn-ghost" style="padding:6px 10px" onclick="ssRoLoadDay('${escHtml(d.date)}')" title="Reload">↺</button>
    </div>
    <div style="display:flex;align-items:center;gap:8px;margin-top:8px;font-size:.78rem;color:var(--muted)">
      <div style="flex:1;line-height:1.4">The app's calendar follows Sail Scoring automatically — every few hours around race days, less often when there's no racing near — and after each change here. Tap Update now for right away.</div>
      ${_ssRoBtn('⟳ Update now','ssRoSync()')}
    </div>
    ${_roOnDutyInput()}`;
  let body='';
  if(message) body=`<div style="font-size:.85rem;color:var(--muted);margin-top:10px">${message.startsWith('⚠')?'<span style="color:var(--warn)">'+escHtml(message)+'</span>':escHtml(message)}</div>`;
  else if(!d.races.length) body=`<div style="font-size:.85rem;color:var(--muted);margin-top:10px">No races in Sail Scoring on this day. The scorer adds races there; they appear here once they do.</div>`;
  else body=d.series.map(s=>{
    const races=d.races.map((r,i)=>({r,i})).filter(x=>x.r.seriesId===s.id);
    const pub=s.publication;
    const pubLine=pub
      ?`Published ${pub.publishedAt?new Date(pub.publishedAt).toLocaleString('en-IE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'}):''}${pub.url?` · <a href="${escHtml(pub.url)}" target="_blank" rel="noopener" style="color:var(--teal)">view</a>`:''}`
      :'Not published yet — publish it once in Sail Scoring';
    return `<div style="margin-top:12px;border:1px solid var(--border);border-radius:10px;padding:10px 12px;background:var(--navy)">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <div style="flex:1;min-width:0">
          <div style="font-weight:700;color:var(--white)">${escHtml(s.name)}</div>
          <div style="font-size:.78rem;color:var(--muted)">${pubLine}</div>
        </div>
        ${pub?_ssRoBtn('📢 Publish results',`ssRoPublish('${escHtml(s.id)}')`,'primary'):''}
      </div>
      ${races.map(({r,i})=>{
        const subs=r.submissions||[];
        const subLine=subs.length?subs.map(x=>'Finish sheet rev '+x.revision+' · '+(x.status==='pending'?'waiting for the scorer':x.status)).join('<br>'):'';
        const finLine=r.finishes==null?'':(r.finishes?r.finishes+' finish'+(r.finishes===1?'':'es')+' in the results':'No finishes yet');
        return `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border)">
          <div style="display:flex;align-items:center;gap:8px">
            <div style="flex:1;font-family:'Barlow Condensed',sans-serif;font-weight:800;color:var(--white)">Race ${escHtml(r.number)}${r.name?' · '+escHtml(r.name):''}</div>
            ${r.finishes===0?_ssRoBtn('✕ Cancel race',`ssRoCancelRace(${i})`,'danger'):''}
          </div>
          ${r.starts.map((st,j)=>`<div id="ssRoStart_${i}_${j}" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px">
              <div style="flex:1;min-width:120px;font-size:.85rem;color:var(--white)">${escHtml(st.fleets.join(', ')||'Start')} · <b>${escHtml(st.startTime||'no time')}</b></div>
              ${_ssRoBtn('🕐 Change time',`ssRoEditStart(${i},${j})`)}${_ssRoBtn('✕',`ssRoCancelStart(${i},${j})`,'danger')}
            </div>`).join('')||'<div style="font-size:.85rem;color:var(--muted);margin-top:6px">No starts</div>'}
          ${finLine||subLine?`<div style="font-size:.78rem;color:var(--muted);margin-top:6px;line-height:1.45">${escHtml(finLine)}${finLine&&subLine?'<br>':''}${subLine}</div>`:''}
        </div>`;
      }).join('')}
    </div>`;
  }).join('');
  el.innerHTML=`<div style="border:1px solid rgba(254,224,30,.35);border-radius:12px;padding:12px;background:var(--navy-mid)">${head}${body}</div>`;
}
function ssRoEditStart(i,j){
  const r=_ssRoDay.races[i], st=r&&r.starts[j]; if(!st) return;
  const row=document.getElementById('ssRoStart_'+i+'_'+j); if(!row) return;
  row.innerHTML=`<div style="flex:1;min-width:120px;font-size:.85rem;color:var(--white)">${escHtml(st.fleets.join(', ')||'Start')}</div>
    <input type="time" step="1" id="ssRoTime_${i}_${j}" value="${escHtml(st.startTime||'')}"
      style="background:var(--navy-input);border:1px solid var(--border);border-radius:8px;color:var(--white);font-size:.9rem;padding:5px 8px">
    ${_ssRoBtn('Save',`ssRoSaveStart(${i},${j})`,'primary')}${_ssRoBtn('Cancel','ssRoRender()')}`;
}
async function ssRoSaveStart(i,j){
  const r=_ssRoDay.races[i], st=r&&r.starts[j]; if(!st) return;
  let t=((document.getElementById('ssRoTime_'+i+'_'+j)||{}).value||'').trim();
  if(/^\d\d:\d\d$/.test(t)) t+=':00';
  if(!/^\d\d:\d\d:\d\d$/.test(t)){ toast('Enter a time'); return; }
  if(!confirm('Move the '+(st.fleets.join(', ')||'')+' gun for '+r.seriesName+' Race '+r.number+' to '+t+'?')) return;
  const {status,body}=await _ssRoCall('startTime',{raceId:r.id,startId:st.id,startTime:t});
  toast(status===200?'✓ Start time changed in Sail Scoring':'⚠ '+(body.message||'Could not change it (HTTP '+status+')'));
  if(status===200&&body.sync) ssAppRacesChanged();
  ssRoLoadDay(_ssRoDay.date);
}
async function ssRoCancelStart(i,j){
  const r=_ssRoDay.races[i], st=r&&r.starts[j]; if(!st) return;
  if(!confirm('Cancel the '+(st.fleets.join(', ')||'')+' start in '+r.seriesName+' Race '+r.number+'? It is removed from the race in Sail Scoring.')) return;
  const {status,body}=await _ssRoCall('deleteStart',{raceId:r.id,startId:st.id});
  toast(status===200?'Start cancelled in Sail Scoring':'⚠ '+(body.message||'Could not cancel it (HTTP '+status+')'));
  if(status===200&&body.sync) ssAppRacesChanged();
  ssRoLoadDay(_ssRoDay.date);
}
async function ssRoCancelRace(i){
  const r=_ssRoDay.races[i]; if(!r) return;
  if(!confirm('Cancel '+r.seriesName+' Race '+r.number+'? It is deleted from the series in Sail Scoring, and later races are renumbered.')) return;
  const {status,body}=await _ssRoCall('deleteRace',{seriesId:r.seriesId,raceId:r.id});
  toast(status===200?'Race cancelled in Sail Scoring':'⚠ '+(body.message||'Could not cancel it (HTTP '+status+')'));
  if(status===200&&body.sync) ssAppRacesChanged();
  ssRoLoadDay(_ssRoDay.date);
}
async function ssRoPublish(seriesId){
  const s=(_ssRoDay.series||[]).find(x=>x.id===seriesId); if(!s) return;
  if(!confirm('Publish the results of '+s.name+' now? Everyone sees them straight away.')) return;
  const {status,body}=await _ssRoCall('publish',{seriesId});
  if(status!==200){ toast('⚠ '+(body.message||'Could not publish (HTTP '+status+')')); return; }
  toast('📢 '+s.name+' published');
  ssRoLoadDay(_ssRoDay.date);
  setTimeout(()=>{ if(ssActive) loadSailScoringResults(); },3000); // the published API clears its cache on publish
}
function ssConfigAddRow(){
  document.getElementById('ssConfigList').insertAdjacentHTML('beforeend',ssConfigRowHtml(''));
}
function ssConfigRemoveRow(btn){
  const row=btn.closest('.ss-cfg-row'); if(row) row.remove();
}
async function saveSsConfig(){
  const wsIn=document.getElementById('ssWorkspaceInput'), wsSt=document.getElementById('ssWorkspaceStatus');
  const wsParsed=ssParseWorkspaceInput(wsIn?wsIn.value:'');
  if(wsParsed.error){
    wsSt.style.color='var(--danger)'; wsSt.textContent='⚠ '+wsParsed.error;
    toast('⚠ Fix the workspace first — nothing saved'); return;
  }
  const rows=[...document.querySelectorAll('#ssConfigList .ss-cfg-row')];
  const seen=new Set(), ok=[]; let bad=0;
  const saveBtn=document.getElementById('ssConfigSaveBtn');
  if(saveBtn){ saveBtn.disabled=true; saveBtn.textContent='Checking…'; }
  await Promise.all(rows.map(async row=>{
    const input=row.querySelector('.ss-cfg-url'), st=row.querySelector('.ss-cfg-status');
    const raw=input.value.trim();
    if(!raw){ st.textContent=''; return; }
    const v=ssValidateUrl(raw);
    if(v.error){ st.style.color='var(--danger)'; st.textContent='⚠ '+v.error; bad++; return; }
    if(seen.has(v.url)){ st.style.color='var(--muted)'; st.textContent='Duplicate — ignored'; return; }
    seen.add(v.url);
    st.style.color='var(--muted)'; st.textContent='Checking…';
    try{
      const m=await ssFetchExport(v.url);
      const boats=Math.max(0,...m.fleets.map(f=>f.rows.length));
      st.style.color='var(--success)';
      st.textContent='✓ '+m.name+' — '+m.fleets.length+' fleet'+(m.fleets.length===1?'':'s')+', '+boats+' boats, '+m.races.length+' race'+(m.races.length===1?'':'s');
      ok.push(v.url);
    }catch(e){
      st.style.color='var(--danger)'; st.textContent='⚠ '+((e&&e.message)||'Could not load'); bad++;
    }
  }));
  if(saveBtn){ saveBtn.disabled=false; saveBtn.textContent='Save'; }
  if(bad){ toast('⚠ Fix the highlighted addresses first — nothing saved'); return; }
  await saveFeatureSetting('ssSeriesUrls',ok);
  await saveFeatureSetting('ssWorkspace',wsParsed.slug);
  if(wsParsed.slug){
    wsSt.style.color='var(--muted)'; wsSt.textContent='Checking for a series list…';
    const found=await ssDiscoverSeries(wsParsed.slug);
    wsSt.style.color=found?'var(--success)':'var(--muted)';
    wsSt.textContent=found?'✓ Series list found — '+found.length+' series':'Saved. No series list available from Sail Scoring yet — using the addresses below.';
  } else { wsSt.textContent=''; }
}

function closeSheet(id){
  document.getElementById(id).classList.remove('open');
  if(id==='collectSheet'||id==='pnSheet') renderCrew();
  if(id==='agentSetupSheet') _stopAgentStatusPoll();
}

// Static, shareable link straight to the RNLI donation panel — e.g. for
// posting into a WhatsApp group — rather than "open the app, find the RNLI
// tile yourself". Deliberately just a bare hash (#rnli), no payload to
// encode (unlike #pay/ below, which carries a specific crew member's fee
// details) — always opens fresh at the amount-picker step for whoever
// taps it, from any device, logged in or not (RNLI giving is a public
// tile — see FEAT_TILE_MAP.rnli). Called once schema capabilities and
// club settings are both ready (see its call site) so it never fires
// before openRnliPanel()'s own SCHEMA_HAS_RNLI/FEAT.rnli checks are valid.
function checkRnliHash(){
  if(window.location.hash==='#rnli') openRnliPanel();
}

// ── Crew Pay Page (opened via shared QR link) ─────────────────
function checkPayHash(){
  const hash=window.location.hash;
  let raw;
  if(hash.startsWith('#pay/')){
    // base64url: restore standard base64 chars and re-add padding
    const b64url=hash.slice(5);
    const b64=b64url.replace(/-/g,'+').replace(/_/g,'/');
    raw=b64+'=='.slice(0,(4-b64.length%4)%4);
  } else if(hash.startsWith('#pay=')){
    raw=hash.slice(5); // legacy format — backward compat
  } else return;
  try{
    const data=JSON.parse(decodeURIComponent(escape(atob(raw))));
    showCrewPayPage(data);
  }catch(e){ console.warn('Invalid pay hash',e); }
}
function showCrewPayPage(data){
  const overlay=document.createElement('div');
  overlay.style.cssText='position:fixed;inset:0;background:#0a1628;z-index:900;overflow-y:auto;'+
    'padding:24px 16px;font-family:Barlow,sans-serif;color:#f0f4f8;';
  document.body.appendChild(overlay);

  const memberLabel=t=>t==='full'?'Full Member':t==='crew'?'Crew Member':t==='student'?'Student':t==='kid'?'Junior':'Visitor';

  const pageHeader=`
    <div style="text-align:center;margin-bottom:24px;">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.8rem;font-weight:800;
        letter-spacing:.04em;color:#00b4d8;margin-bottom:2px">${_C.short||'Club'} Racing</div>
      <div style="font-size:.85rem;color:#7a8fa6">${data.race} · ${data.boat}</div>
    </div>`;

  // Payment receipt — never GBSC's real name as a fallback here of all
  // places (a misconfigured club's crew would see "collected on behalf of
  // Galway Bay Sailing Club" on their own payment page).
  const footer=`<div style="text-align:center;font-size:.8rem;color:#4a5568;margin-top:24px">
    RaceOps Crest · Race fees collected on behalf of ${_C.name||'the organizing club'}
  </div>`;

  // ── Step 1: Who are you? ───────────────────────────────────────
  function showStep1(){
    const crewBtns=data.crew.map((c,i)=>`
      <button onclick="window._cpStep2(${i})"
        style="display:flex;align-items:center;justify-content:space-between;width:100%;
        padding:16px 18px;background:#112240;border:1px solid rgba(0,180,216,.2);
        border-radius:14px;margin-bottom:10px;cursor:pointer;color:#f0f4f8;text-align:left;
        transition:background .15s;">
        <div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.15rem;font-weight:700;letter-spacing:.02em">${c.n}</div>
          <div style="font-size:.8rem;color:#7a8fa6;text-transform:uppercase;letter-spacing:.06em;margin-top:2px">${memberLabel(c.t)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-shrink:0">
          <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.5rem;font-weight:800;color:#00b4d8">€${c.a}</span>
          <span style="font-size:1rem;color:#7a8fa6">›</span>
        </div>
      </button>`).join('');

    overlay.innerHTML=`
      <div style="max-width:420px;margin:0 auto;">
        ${pageHeader}
        <div style="margin-bottom:20px;">
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.25rem;font-weight:800;
            color:#f0f4f8;margin-bottom:4px">Race Fees Due</div>
          <div style="font-size:.85rem;color:#7a8fa6">Tap your name to pay your fee</div>
        </div>
        ${crewBtns}
        ${footer}
      </div>`;
  }

  // ── Step 2: Personal payment screen ───────────────────────────
  window._cpStep2=function(idx){
    const c=data.crew[idx];
    // Prefer clubSettings (loaded at startup); fall back to embedded stripeLinks for old shared URLs.
    // Old shared links may still carry a `rev` (Revolut handle) — ignored since
    // Revolut direct payment was retired 2026-11-05 (Revolut Pay is in Stripe).
    const sl=data.stripeLinks||{};
    const stripeUrl=stripeLinkWithRef(getStripeLink(c.t)||(c.t==='student'?sl.student:c.t==='visitor'?sl.visitor:sl.member)||data.stripe||'',
      data.b,c.i,data.k,data.race);

    const stripeBtn=stripeUrl?`
      <a href="${stripeUrl}" target="_blank"
        style="display:flex;align-items:center;justify-content:center;gap:10px;
        background:linear-gradient(135deg,#0d6efd,#0dcaf0);color:white;border-radius:14px;
        padding:18px;text-decoration:none;font-family:'Barlow Condensed',sans-serif;
        font-size:1.2rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;
        margin-bottom:12px;box-shadow:0 4px 24px rgba(13,110,253,.3);">
        💳 Pay €${c.a} by Card / Apple Pay / Revolut
      </a>`:'';

    const noOptions=!stripeUrl?`
      <div style="background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);
        border-radius:12px;padding:16px;text-align:center;font-size:.9rem;color:#7a8fa6;margin-bottom:12px;">
        Pay your skipper directly by cash or bank transfer
      </div>`:'';

    overlay.innerHTML=`
      <div style="max-width:420px;margin:0 auto;">
        ${pageHeader}
        <div style="background:#112240;border:1px solid rgba(0,180,216,.22);border-radius:16px;
          padding:24px 20px;margin-bottom:20px;text-align:center;">
          <div style="font-size:.85rem;color:#7a8fa6;font-weight:700;letter-spacing:.12em;
            text-transform:uppercase;margin-bottom:10px">Your Race Fee</div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.2rem;font-weight:700;
            color:#f0f4f8;margin-bottom:8px">${c.n}</div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:3.5rem;font-weight:800;
            color:#00b4d8;line-height:1;margin-bottom:6px">€${c.a}</div>
          <div style="font-size:.8rem;color:#7a8fa6;text-transform:uppercase;letter-spacing:.06em">${memberLabel(c.t)}</div>
        </div>
        ${stripeBtn}${noOptions}
        <button onclick="window._cpBack()"
          style="display:block;width:100%;padding:13px;background:transparent;
          border:1px solid rgba(255,255,255,.12);border-radius:10px;color:#7a8fa6;cursor:pointer;
          font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:700;
          letter-spacing:.06em;text-transform:uppercase;">
          ← Back to crew list
        </button>
        ${footer}
      </div>`;
  };

  window._cpBack=function(){ showStep1(); };
  showStep1();
}
let _tt;
function toast(msg,ms=2600){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(_tt);_tt=setTimeout(()=>t.classList.remove('show'),ms);}
function showMarkCoords(name,lat,lng){
  function toDM(deg,pos,neg){
    const d=Math.floor(Math.abs(deg));
    const m=((Math.abs(deg)-d)*60).toFixed(3);
    return `${d}° ${m}' ${deg>=0?pos:neg}`;
  }
  toast(`📍 ${name}  ${toDM(lat,'N','S')}  ${toDM(lng,'E','W')}`,4500);
}
document.addEventListener('click',function(e){
  ['collectSheet','editSheet','pnSheet','shareSheet','settingsSheet','protestSheet','roClubSettingsSheet','agentSetupSheet'].forEach(id=>{
    const el=document.getElementById(id);
    if(el&&el.classList.contains('open')&&e.target===el)closeSheet(id);
  });
});

// ═══════════════════════════════════════════════════════════════
// WIND WIDGET — Open-Meteo (no API key required)
// ═══════════════════════════════════════════════════════════════
// fetchOpenMeteo uses _C.windLat/_C.windLng (or GBSC_LAT/GBSC_LNG fallback) — see above

async function loadWindWidget(){
  // Fetches forecast wind direction into forecastWindDeg — feeds resolveWindDeg()
  // (the RO course builder's manual slider is gone; see resolveWindDeg() above
  // _buildCoursePayload()) and the read-only published-course diagram.
  // The visible wind widget was removed from the summary card — use the Race Weather tab.
  try{
    let wx=null;
    try{
      const c=JSON.parse(localStorage.getItem('__race_weather_v3__')||'null');
      if(c&&Date.now()-c.ts<3600000) wx=c.wx;
    }catch(e){}
    if(!wx) wx=await fetchRaceWeather();
    if(!wx||!wx.hourly) return;
    const race=nextRace||getNextRace();
    const raceDate=race?race.date:new Date();
    const now=new Date();
    const targetTs=Math.floor((raceDate.toDateString()===now.toDateString()
      ?Math.max(now.getTime(),raceDate.getTime()):raceDate.getTime())/1000);
    const times=wx.hourly.time;
    let idx=times.findIndex(t=>t>=targetTs);
    if(idx<0) idx=times.length-1;
    forecastWindDeg=Math.round(wx.hourly.wind_direction_10m[Math.min(Math.max(idx,0),times.length-1)]);
    // Re-render course diagram with forecast wind now that it's available —
    // renderCourseDiagram() often runs before this async fetch resolves,
    // so the diagram's first paint otherwise falls through to the RO's
    // (possibly hours-stale) wind reading from publish time.
    try{renderCourseDiagram();}catch(e){}
    try{renderCourseDiagram('roCourseDisplay');}catch(e){}
  }catch(e){ console.warn('Wind widget error:',e); }
}

// ═══════════════════════════════════════════════════════════════
// PORT OF GALWAY LIVE WEATHER — GBSC's home-waters weather station
// ═══════════════════════════════════════════════════════════════
// Gated by FEAT.livePortWeather (GBSC-only hardware — opt-in per club via
// Settings → Features, not a hardcoded club-slug check). A direct browser
// fetch to the upstream API 503s from this app's real origin, so this
// always goes through netlify/functions/port-galway-proxy.js — never
// direct, unlike halFetch()'s try-direct-then-fallback pattern (the
// port's block is a clean HTTP response, not a thrown network error, so a
// direct-first attempt would just silently get an empty 503 every time).
// {speed,gust,dir,pressure,temp,humidity,time,tide} or null. Only the
// single latest reading is kept — this tile is "current conditions", not
// a trend/history view. tide: {level (m, LAD datum),trend,time} or null
// if the tide fetch failed (weather succeeding is the hard requirement;
// tide is a bonus that degrades independently).
let livePortWx=null;
async function fetchLivePortWeather(){
  try{
    const c=JSON.parse(localStorage.getItem('__port_weather_v1__')||'null');
    // 4-min TTL, not the forecast's 1hr — the source itself refreshes ~every 5 min
    if(c&&Date.now()-c.ts<240000) return c.data;
  }catch(e){}
  try{
    // hours=24, not 1 — confirmed live 2026-08-16 that the station itself
    // has real gaps (observed ~10h with nothing newer), and a 1h window
    // turned a genuinely-stale-but-real reading into a false "unavailable".
    // The 1h PORT_WX_STALE_MS check in renderWeather() already handles
    // flagging an old reading as stale — this window just needs to be wide
    // enough to actually find the last real one. 24h matches the proxy's
    // own clamp, so "truly nothing" only fires on a genuine day-long outage.
    const [wxRes,tideRes,buoyRes]=await Promise.all([
      fetch('/.netlify/functions/port-galway-proxy?type=weather&hours=24'),
      fetch('/.netlify/functions/port-galway-proxy?type=tide&hours=24'),
      fetch('/.netlify/functions/port-galway-proxy?type=buoy&hours=24'),
    ]);
    if(!wxRes.ok) return null;
    const wxArr=await wxRes.json();
    if(!Array.isArray(wxArr)||!wxArr.length) return null;
    const latest=wxArr[wxArr.length-1]; // API returns oldest-first

    // Tide: live sensor reading (water_level_lad, metres above Lowest
    // Astronomical Tide — the datum charts are drawn against, so this is
    // directly "how much water is there right now over charted depth").
    // water_level_id is the same physical reading on a different chart
    // datum (a fixed offset apart in every sample checked) — not shown
    // separately, would just be a near-duplicate number. Complements,
    // doesn't replace, the existing High/Low predictions in tidesBlock.
    let tide=null;
    if(tideRes.ok){
      try{
        const tideArr=await tideRes.json();
        if(Array.isArray(tideArr)&&tideArr.length){
          const latestTide=tideArr[tideArr.length-1];
          const cutoffMs=new Date(latestTide.time).getTime()-30*60000;
          const prior=[...tideArr].reverse().find(r=>new Date(r.time).getTime()<=cutoffMs);
          // Raw direction only — 'steady' on its own doesn't say WHICH turning
          // point we're at (full or low), and this function has no access to
          // the predicted High/Low extremes (a separate fetch, only available
          // where renderWeather() builds the display) to work that out. Kept
          // as a plain direction string so renderWeather() can pick the label.
          let direction='steady';
          if(prior&&latestTide.water_level_lad!=null&&prior.water_level_lad!=null){
            const d=latestTide.water_level_lad-prior.water_level_lad;
            direction=d>0.05?'rising':d<-0.05?'falling':'steady';
          }
          if(latestTide.water_level_lad!=null) tide={level:latestTide.water_level_lad,time:latestTide.time,direction};
        }
      }catch(e){}
    }

    // Wave buoy — significant_wave_height (the conventional "wave height" a
    // sailor means: average of the highest third of waves) and
    // maximum_wave_height, both already in metres. Originally left out of
    // this proxy as too unreliable (real multi-hour gaps observed) — still
    // true, so unlike wind/tide this is only trusted within the last 3h;
    // past that it's more likely to mislead than inform, so it's just
    // omitted rather than shown stale with a caveat.
    const WAVE_STALE_MS=3*3600000;
    let wave=null;
    if(buoyRes.ok){
      try{
        const buoyArr=await buoyRes.json();
        if(Array.isArray(buoyArr)&&buoyArr.length){
          const latestBuoy=buoyArr[buoyArr.length-1];
          const buoyAgeMs=Date.now()-new Date(latestBuoy.time).getTime();
          if(latestBuoy.significant_wave_height!=null&&buoyAgeMs<WAVE_STALE_MS){
            wave={height:latestBuoy.significant_wave_height, max:latestBuoy.maximum_wave_height, time:latestBuoy.time};
          }
        }
      }catch(e){}
    }

    // wind_speed/wind_gust come off the station in m/s, not knots — confirmed
    // live 2026-09-16: station read 12.19 (displayed as "12kt" pre-fix) while
    // the Port of Galway's own site showed 23.7kt for the same instant;
    // 12.19 * 1.94384 = 23.7 exactly. Every other wind source in this app
    // (Met Éireann, Open-Meteo, the Geolocation API) already converts to
    // knots before it reaches renderWeather() — this was the one that
    // didn't, so the live figure (and the Beaufort description computed
    // from it, wxBeaufort() explicitly expects knots) both read roughly
    // half of the real value.
    const MPS_TO_KT=1.94384;
    const data={
      speed:latest.wind_speed!=null?latest.wind_speed*MPS_TO_KT:null,
      gust:latest.wind_gust!=null?latest.wind_gust*MPS_TO_KT:null,
      dir:latest.wind_direction,
      pressure:latest.air_pressure, temp:latest.air_temperature, humidity:latest.air_humidity,
      time:latest.time, tide, wave,
    };
    try{ localStorage.setItem('__port_weather_v1__',JSON.stringify({ts:Date.now(),data})); }catch(e){}
    return data;
  }catch(e){ return null; }
}
async function loadLivePortWeather(){
  if(!FEAT.livePortWeather) return null;
  livePortWx=await fetchLivePortWeather();
  try{renderRoCoursePreview();}catch(e){}
  return livePortWx;
}

// ═══════════════════════════════════════════════════════════════
// MARKS MANAGER
// ═══════════════════════════════════════════════════════════════
async function loadMarks(){
  const rows=await sbFetch('/rest/v1/marks?order=sort_order.asc,name.asc');
  if(rows&&rows.length){
    MARKS=rows.map(r=>({
      id:r.id, name:r.name, lat:r.lat, lng:r.lng,
      colour:r.colour||'#f4a261', desc:r.description||'', active:r.active!==false
    }));
  }
  // If RO is logged in, refresh the marks grid and manager list
  if(isRO){
    buildMarksGrid();
    buildMarksMgrList();
  }
}
async function loadLines(){
  const rows=await sbFetch('/rest/v1/start_finish_lines?order=sort_order.asc,name.asc');
  if(rows&&rows.length){
    LINES=rows.map(r=>({
      id:r.id, name:r.name,
      lat1:r.lat1, lng1:r.lng1,
      lat2:r.lat2, lng2:r.lng2,
      isDefault:r.is_default||false,
      isActive:r.is_active!==false
    }));
  } else {
    LINES=_fallbackLines(); // rebuilt now the DB start position (settings.start_lat) is known
  }
  if(isRO) buildLinesMgrList();
}

function buildMarksMgrList(){
  const list=document.getElementById('marksMgrList');
  if(!list)return;
  list.innerHTML='';
  MARKS.forEach(m=>{
    const row=document.createElement('div');
    row.style.cssText='display:flex;align-items:center;gap:10px;background:var(--navy);border-radius:10px;padding:9px 12px;';
    row.innerHTML=
      `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${m.colour};flex-shrink:0"></span>`+
      `<div style="flex:1;min-width:0;">`+
        `<div style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:.9rem;${m.active?'':'opacity:.45'}">${m.name}</div>`+
        `<div style="font-size:.85rem;color:var(--muted)">${m.desc||''}</div>`+
      `</div>`+
      `<div style="display:flex;align-items:center;gap:5px">`+
        `<button onclick="toggleMarkActive('${m.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;cursor:pointer;`+
        (m.active?'border:1px solid var(--teal);background:transparent;color:var(--teal)':'border:1px solid var(--border);background:transparent;color:var(--muted)')+`">`+
        (m.active?'On':'Off')+`</button>`+
        `<button onclick="openEditMark('${m.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(0,174,239,.4);background:transparent;color:var(--teal);cursor:pointer">✏</button>`+
        `<button onclick="deleteMark('${m.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(230,57,70,.4);background:transparent;color:#e63946;cursor:pointer">🗑</button>`+
      `</div>`;
    list.appendChild(row);
  });
}

async function toggleMarkActive(id){
  const m=MARKS.find(x=>x.id===id);
  if(!m)return;
  const newActive=!m.active;
  const r=await sbFetch('/rest/v1/marks?id=eq.'+id,{method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({active:newActive})});
  if(!r||r._err){toast('⚠ Could not update mark: '+(r&&r._err||'network error'));return;}
  m.active=newActive;
  buildMarksMgrList();
  buildMarksGrid(); // refresh course builder
  toast((newActive?'✅ '+m.name+' now in play':'⛔ '+m.name+' disabled'));
}

function showMarkAddForm(){
  document.getElementById('markAddForm').style.display='block';
  document.getElementById('markAddBtn').style.display='none';
  document.getElementById('mk-id').focus();
}
let editingMarkId=null;
function hideMarkAddForm(){
  document.getElementById('markAddForm').style.display='none';
  document.getElementById('markAddBtn').style.display='block';
  ['mk-id','mk-name','mk-lat-d','mk-lat-m','mk-lng-d','mk-lng-m','mk-desc'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('mk-lat-h').value='N';
  document.getElementById('mk-lng-h').value='W';
  document.getElementById('mk-colour').value='#f4a261';
  document.getElementById('mk-id').readOnly=false;
  document.getElementById('markFormTitle').textContent='New Mark';
  document.getElementById('markFormSubmitBtn').textContent='Add Mark';
  editingMarkId=null;
}
function openEditMark(id){
  const m=MARKS.find(x=>x.id===id); if(!m)return;
  editingMarkId=id;
  document.getElementById('mk-id').value=m.id;
  document.getElementById('mk-id').readOnly=true; // ID is the primary key — don't allow changing
  document.getElementById('mk-name').value=m.name;
  function toDF(dec){return{d:Math.floor(Math.abs(dec)),m:((Math.abs(dec)-Math.floor(Math.abs(dec)))*60).toFixed(3)};}
  const latDM=toDF(m.lat), lngDM=toDF(m.lng);
  document.getElementById('mk-lat-d').value=latDM.d;
  document.getElementById('mk-lat-m').value=latDM.m;
  document.getElementById('mk-lat-h').value=m.lat>=0?'N':'S';
  document.getElementById('mk-lng-d').value=lngDM.d;
  document.getElementById('mk-lng-m').value=lngDM.m;
  document.getElementById('mk-lng-h').value=m.lng>=0?'E':'W';
  document.getElementById('mk-desc').value=m.desc||'';
  document.getElementById('mk-colour').value=m.colour||'#f4a261';
  document.getElementById('markFormTitle').textContent='Edit Mark';
  document.getElementById('markFormSubmitBtn').textContent='Save Changes';
  document.getElementById('markAddForm').style.display='block';
  document.getElementById('markAddBtn').style.display='none';
  document.getElementById('mk-name').focus();
}
async function deleteMark(id){
  const m=MARKS.find(x=>x.id===id); if(!m)return;
  if(!confirm('Delete '+m.name+'?\n\nThis cannot be undone.'))return;
  const r=await sbFetch('/rest/v1/marks?id=eq.'+id,{method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}});
  if(!r||r._err){toast('⚠ Could not delete mark: '+(r&&r._err||'network error'));return;}
  MARKS.splice(MARKS.indexOf(m),1);
  buildMarksMgrList();
  buildMarksGrid();
  toast('🗑 '+m.name+' deleted');
}

async function submitAddMark(){
  // marks_insert's RLS policy only permits lowercase ids (^[a-z0-9_-]{1,60}$)
  // — every existing mark was seeded directly via SQL, which is why this
  // uppercasing (presumably meant to normalise the RO's typed input for
  // display) went unnoticed: it made every "Add Mark" submission from the
  // app itself fail RLS outright. See chat 2026-07-26.
  const id=document.getElementById('mk-id').value.trim().toLowerCase();
  const name=document.getElementById('mk-name').value.trim();
  const latD=parseFloat(document.getElementById('mk-lat-d').value);
  const latM=parseFloat(document.getElementById('mk-lat-m').value);
  const latH=document.getElementById('mk-lat-h').value;
  const lngD=parseFloat(document.getElementById('mk-lng-d').value);
  const lngM=parseFloat(document.getElementById('mk-lng-m').value);
  const lngH=document.getElementById('mk-lng-h').value;
  const desc=document.getElementById('mk-desc').value.trim();
  const colour=document.getElementById('mk-colour').value;

  if(!id||!name){toast('Enter an ID and name');return;}
  if(isNaN(latD)||isNaN(latM)||isNaN(lngD)||isNaN(lngM)){toast('Enter valid coordinates');return;}
  const lat=(latD+latM/60)*(latH==='S'?-1:1);
  const lng=(lngD+lngM/60)*(lngH==='W'?-1:1);

  if(editingMarkId){
    // Edit existing mark
    const r=await sbFetch('/rest/v1/marks?id=eq.'+editingMarkId,{method:'PATCH',
      headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify({name,lat,lng,colour,description:desc})});
    if(!r||r._err){toast('⚠ Could not save changes: '+(r&&r._err||'network error'));return;}
    const m=MARKS.find(x=>x.id===editingMarkId);
    if(m){Object.assign(m,{name,lat,lng,colour,desc});}
    hideMarkAddForm();
    buildMarksMgrList();
    buildMarksGrid();
    toast('✅ '+name+' updated');
  } else {
    // Add new mark
    if(MARKS.find(m=>m.id===id)){toast('Mark ID already exists');return;}
    const r=await sbFetch('/rest/v1/marks',{method:'POST',
      headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify({id,name,lat,lng,colour,description:desc,active:true,sort_order:99})});
    if(!r||r._err){toast('⚠ Could not save mark: '+(r&&r._err||'network error'));return;}
    // Reload marks from DB to confirm save and pick up server-generated fields
    await loadMarks();
    hideMarkAddForm();
    toast('✅ '+name+' added');
  }
}

// ── Lines Manager ──────────────────────────────────────────────────────────
function fmtDM(dec,isLat){
  const h=dec>=0?(isLat?'N':'E'):(isLat?'S':'W');
  const abs=Math.abs(dec);
  const d=Math.floor(abs);
  const m=((abs-d)*60).toFixed(3);
  return d+'°'+m+"'"+h;
}
function buildLinesMgrList(){
  const list=document.getElementById('linesMgrList');
  if(!list)return;
  list.innerHTML='';
  LINES.forEach(l=>{
    const row=document.createElement('div');
    row.style.cssText='display:flex;align-items:center;gap:10px;background:var(--navy);border-radius:10px;padding:9px 12px;';
    const inactive=l.isActive===false;
    row.innerHTML=
      `<div style="flex:1;min-width:0;">`+
        `<div style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:.9rem;${inactive?'opacity:.45':''}">${l.name}${l.isDefault?' ★':''}</div>`+
        `<div style="font-size:.85rem;color:var(--muted)">Pin: ${fmtDM(l.lat1,true)} ${fmtDM(l.lng1,false)}</div>`+
      `</div>`+
      `<div style="display:flex;align-items:center;gap:5px">`+
        `<button onclick="toggleLineActive('${l.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;cursor:pointer;`+
        (!inactive?'border:1px solid var(--teal);background:transparent;color:var(--teal)':'border:1px solid var(--border);background:transparent;color:var(--muted)')+`">`+
        (!inactive?'On':'Off')+`</button>`+
        `<button onclick="openEditLine('${l.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(0,174,239,.4);background:transparent;color:var(--teal);cursor:pointer">✏</button>`+
        `<button onclick="deleteLine('${l.id}')" ${l.isDefault?'disabled':''} style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(230,57,70,.4);background:transparent;color:#e63946;cursor:pointer;${l.isDefault?'opacity:.35;cursor:not-allowed':''}">🗑</button>`+
      `</div>`;
    list.appendChild(row);
  });
}
async function toggleLineActive(id){
  const l=LINES.find(x=>x.id===id); if(!l)return;
  const newActive=!l.isActive;
  const r=await sbFetch('/rest/v1/start_finish_lines?id=eq.'+id,{method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({is_active:newActive})});
  if(!r||r._err){toast('⚠ Could not update line');return;}
  l.isActive=newActive;
  buildLinesMgrList();
  populateLineSelects();
  toast((newActive?'✅ '+l.name+' active':'⛔ '+l.name+' disabled'));
}
function showLineAddForm(){
  document.getElementById('lineAddForm').style.display='block';
  document.getElementById('lineAddBtn').style.display='none';
}
let editingLineId=null;
function hideLineAddForm(){
  document.getElementById('lineAddForm').style.display='none';
  document.getElementById('lineAddBtn').style.display='block';
  ['ln-name','ln-lat1-d','ln-lat1-m','ln-lng1-d','ln-lng1-m','ln-lat2-d','ln-lat2-m','ln-lng2-d','ln-lng2-m'].forEach(fid=>document.getElementById(fid).value='');
  document.getElementById('ln-lat1-h').value='N';
  document.getElementById('ln-lng1-h').value='W';
  document.getElementById('ln-lat2-h').value='N';
  document.getElementById('ln-lng2-h').value='W';
  document.getElementById('lineFormTitle').textContent='New Line';
  document.getElementById('lineFormSubmitBtn').textContent='Add Line';
  editingLineId=null;
}
function openEditLine(id){
  const l=LINES.find(x=>x.id===id); if(!l)return;
  editingLineId=id;
  function toDF(dec){return{d:Math.floor(Math.abs(dec)),m:((Math.abs(dec)-Math.floor(Math.abs(dec)))*60).toFixed(4)};}
  document.getElementById('ln-name').value=l.name;
  const lat1DM=toDF(l.lat1), lng1DM=toDF(l.lng1);
  document.getElementById('ln-lat1-d').value=lat1DM.d;
  document.getElementById('ln-lat1-m').value=lat1DM.m;
  document.getElementById('ln-lat1-h').value=l.lat1>=0?'N':'S';
  document.getElementById('ln-lng1-d').value=lng1DM.d;
  document.getElementById('ln-lng1-m').value=lng1DM.m;
  document.getElementById('ln-lng1-h').value=l.lng1>=0?'E':'W';
  const lat2DM=toDF(l.lat2), lng2DM=toDF(l.lng2);
  document.getElementById('ln-lat2-d').value=lat2DM.d;
  document.getElementById('ln-lat2-m').value=lat2DM.m;
  document.getElementById('ln-lat2-h').value=l.lat2>=0?'N':'S';
  document.getElementById('ln-lng2-d').value=lng2DM.d;
  document.getElementById('ln-lng2-m').value=lng2DM.m;
  document.getElementById('ln-lng2-h').value=l.lng2>=0?'E':'W';
  document.getElementById('lineFormTitle').textContent='Edit Line';
  document.getElementById('lineFormSubmitBtn').textContent='Save Changes';
  document.getElementById('lineAddForm').style.display='block';
  document.getElementById('lineAddBtn').style.display='none';
  document.getElementById('ln-name').focus();
}
async function deleteLine(id){
  const l=LINES.find(x=>x.id===id); if(!l)return;
  if(l.isDefault){toast('Cannot delete the default club line');return;}
  if(!confirm('Delete "'+l.name+'"?\n\nThis cannot be undone.'))return;
  const r=await sbFetch('/rest/v1/start_finish_lines?id=eq.'+id,{method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}});
  if(!r||r._err){toast('⚠ Could not delete: '+(r&&r._err||'network error'));return;}
  LINES.splice(LINES.indexOf(l),1);
  buildLinesMgrList();
  populateLineSelects();
  toast('🗑 '+l.name+' deleted');
}
async function submitAddLine(){
  const name=document.getElementById('ln-name').value.trim();
  const lat1D=parseFloat(document.getElementById('ln-lat1-d').value);
  const lat1M=parseFloat(document.getElementById('ln-lat1-m').value);
  const lat1H=document.getElementById('ln-lat1-h').value;
  const lng1D=parseFloat(document.getElementById('ln-lng1-d').value);
  const lng1M=parseFloat(document.getElementById('ln-lng1-m').value);
  const lng1H=document.getElementById('ln-lng1-h').value;
  const lat2D=parseFloat(document.getElementById('ln-lat2-d').value);
  const lat2M=parseFloat(document.getElementById('ln-lat2-m').value);
  const lat2H=document.getElementById('ln-lat2-h').value;
  const lng2D=parseFloat(document.getElementById('ln-lng2-d').value);
  const lng2M=parseFloat(document.getElementById('ln-lng2-m').value);
  const lng2H=document.getElementById('ln-lng2-h').value;

  if(!name){toast('Enter a line name');return;}
  if(isNaN(lat1D)||isNaN(lat1M)||isNaN(lng1D)||isNaN(lng1M)||
     isNaN(lat2D)||isNaN(lat2M)||isNaN(lng2D)||isNaN(lng2M)){
    toast('Enter valid coordinates for both endpoints');return;
  }
  const lat1=(lat1D+lat1M/60)*(lat1H==='S'?-1:1);
  const lng1=(lng1D+lng1M/60)*(lng1H==='W'?-1:1);
  const lat2=(lat2D+lat2M/60)*(lat2H==='S'?-1:1);
  const lng2=(lng2D+lng2M/60)*(lng2H==='W'?-1:1);

  if(editingLineId){
    const r=await sbFetch('/rest/v1/start_finish_lines?id=eq.'+editingLineId,{method:'PATCH',
      headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify({name,lat1,lng1,lat2,lng2})});
    if(!r||r._err){toast('⚠ Could not save changes: '+(r&&r._err||'network error'));return;}
    const l=LINES.find(x=>x.id===editingLineId);
    if(l){Object.assign(l,{name,lat1,lng1,lat2,lng2});}
    hideLineAddForm();
    buildLinesMgrList();
    populateLineSelects();
    toast('✅ '+name+' updated');
  } else {
    const newId=name.toLowerCase().replace(/\s+/g,'_').replace(/[^a-z0-9_]/g,'').substring(0,40);
    const r=await sbFetch('/rest/v1/start_finish_lines',{method:'POST',
      headers:{...SBH,'Prefer':'resolution=ignore-duplicates,return=minimal'},
      body:JSON.stringify({id:newId,name,lat1,lng1,lat2,lng2,is_default:false,is_active:true,sort_order:99})});
    if(!r||r._err){toast('⚠ Could not save line: '+(r&&r._err||'network error'));return;}
    LINES.push({id:newId,name,lat1,lng1,lat2,lng2,isDefault:false,isActive:true});
    hideLineAddForm();
    buildLinesMgrList();
    populateLineSelects();
    toast('✅ '+name+' added');
  }
}

// ═══════════════════════════════════════════════════════════════
// FLEETS MANAGER
// ═══════════════════════════════════════════════════════════════
// Optional per-club grouping for boats and starts (migration 051) — same
// list/add/edit/delete shape as the Marks Manager above, minus coordinates
// (a fleet has no position). Most clubs never touch this; it exists so a
// club that needs it (more than one fleet racing the same night, separate
// starts — e.g. MSC's Cruisers + Ruffian 23) can turn it on themselves,
// the same way they'd add a mark, rather than needing it hand-set up.
//
// `fleets` (global, loaded in buildBoatGrid) holds every row, active or
// not — this manager needs to see disabled fleets to re-enable them.
// Every other consumer (grouping, selectors) goes through activeFleets().
function activeFleets(){ return fleets.filter(f=>f.active!==false); }

// Checks the FULL fleets array, not activeFleets() — a disabled fleet's
// sail-number requirement still binds its boats; disabling a fleet from
// selectors is a different concern from waiving a safety-relevant
// requirement. Returns false with no boat, no fleet, or before migration
// 056 (fleets never carry requiresSailNumber at all in that case).
function fleetRequiresSailNumber(boat){
  if(!boat||!boat.fleetId) return false;
  const f=fleets.find(x=>x.id===boat.fleetId);
  return !!(f&&f.requiresSailNumber);
}

// Same shape as activeFleets() — raceAreas stays empty ([]) for any club
// that hasn't applied migration 055 or hasn't added any areas yet, so this
// safely no-ops (renderRfAreaOptions() hides its whole wrapper) rather
// than needing its own SCHEMA_HAS_RACE_AREAS check here.
function activeRaceAreas(){ return raceAreas.filter(a=>a.active!==false); }

// Buckets a boat list by fleet, in the fleets table's own sort order, with
// a trailing "Unassigned" group only if at least one boat actually has
// none (or references a since-disabled fleet). Callers check
// activeFleets().length themselves first — this only ever runs once
// there's something to group by, never for the 4 single-fleet clubs.
function groupBoatsByFleet(boatList){
  const active=activeFleets();
  const groups=active.map(f=>({id:f.id,name:f.name,boats:boatList.filter(b=>b.fleetId===f.id)})).filter(g=>g.boats.length);
  const unassigned=boatList.filter(b=>!b.fleetId||!active.find(f=>f.id===b.fleetId));
  if(unassigned.length) groups.push({id:null,name:'Unassigned',boats:unassigned});
  return groups;
}

async function loadFleets(){
  const rows=await sbFetch('/rest/v1/fleets?order=sort_order.asc,name.asc&select='+fleetsSelect());
  if(Array.isArray(rows)) fleets=rows.map(f=>({id:f.id,name:f.name,colour:f.colour||'#00b4d8',sortOrder:f.sort_order,active:f.active!==false,requiresSailNumber:!!f.requires_sail_number}));
  if(isRO) buildFleetsMgrList();
}

function buildFleetsMgrList(){
  const list=document.getElementById('fleetsMgrList');
  if(!list)return;
  if(!fleets.length){
    list.innerHTML='<div style="font-size:.82rem;color:var(--muted);text-align:center;padding:10px 0">No fleets yet — most clubs don\'t need this. Add one only if you race more than one fleet a night with separate starts.</div>';
    return;
  }
  list.innerHTML='';
  fleets.forEach(f=>{
    const row=document.createElement('div');
    row.style.cssText='display:flex;align-items:center;gap:10px;background:var(--navy);border-radius:10px;padding:9px 12px;';
    row.innerHTML=
      `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${f.colour};flex-shrink:0"></span>`+
      `<div style="flex:1;min-width:0;">`+
        `<div style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:.9rem;${f.active?'':'opacity:.45'}">${escHtml(f.name)}</div>`+
      `</div>`+
      `<div style="display:flex;align-items:center;gap:5px">`+
        `<button onclick="toggleFleetActive('${f.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;cursor:pointer;`+
        (f.active?'border:1px solid var(--teal);background:transparent;color:var(--teal)':'border:1px solid var(--border);background:transparent;color:var(--muted)')+`">`+
        (f.active?'On':'Off')+`</button>`+
        `<button onclick="openEditFleet('${f.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(0,174,239,.4);background:transparent;color:var(--teal);cursor:pointer">✏</button>`+
        `<button onclick="deleteFleet('${f.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(230,57,70,.4);background:transparent;color:#e63946;cursor:pointer">🗑</button>`+
      `</div>`;
    list.appendChild(row);
  });
}

async function toggleFleetActive(id){
  const f=fleets.find(x=>x.id===id); if(!f)return;
  const newActive=!f.active;
  const r=await sbFetch('/rest/v1/fleets?id=eq.'+id,{method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({active:newActive})});
  if(!r||r._err){toast('⚠ Could not update fleet: '+(r&&r._err||'network error'));return;}
  f.active=newActive;
  buildFleetsMgrList();
  toast(newActive?'✅ '+f.name+' active':'⛔ '+f.name+' disabled');
}

function showFleetAddForm(){
  document.getElementById('fleetAddForm').style.display='block';
  document.getElementById('fleetAddBtn').style.display='none';
  document.getElementById('fl-id').focus();
}
let editingFleetId=null;
function hideFleetAddForm(){
  document.getElementById('fleetAddForm').style.display='none';
  document.getElementById('fleetAddBtn').style.display='block';
  ['fl-id','fl-name'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('fl-colour').value='#00b4d8';
  const rsResetEl=document.getElementById('fl-requires-sail'); if(rsResetEl) rsResetEl.checked=false;
  document.getElementById('fl-id').readOnly=false;
  document.getElementById('fleetFormTitle').textContent='New Fleet';
  document.getElementById('fleetFormSubmitBtn').textContent='Add Fleet';
  editingFleetId=null;
}
function openEditFleet(id){
  const f=fleets.find(x=>x.id===id); if(!f)return;
  editingFleetId=id;
  document.getElementById('fl-id').value=f.id;
  document.getElementById('fl-id').readOnly=true; // ID is the primary key — don't allow changing
  document.getElementById('fl-name').value=f.name;
  document.getElementById('fl-colour').value=f.colour||'#00b4d8';
  const rsEditEl=document.getElementById('fl-requires-sail'); if(rsEditEl) rsEditEl.checked=!!f.requiresSailNumber;
  document.getElementById('fleetFormTitle').textContent='Edit Fleet';
  document.getElementById('fleetFormSubmitBtn').textContent='Save Changes';
  document.getElementById('fleetAddForm').style.display='block';
  document.getElementById('fleetAddBtn').style.display='none';
  document.getElementById('fl-name').focus();
}
async function deleteFleet(id){
  const f=fleets.find(x=>x.id===id); if(!f)return;
  if(!confirm('Delete '+f.name+'?\n\nBoats assigned to it become Unassigned. This cannot be undone.'))return;
  const r=await sbFetch('/rest/v1/fleets?id=eq.'+id,{method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}});
  if(!r||r._err){toast('⚠ Could not delete fleet: '+(r&&r._err||'network error'));return;}
  fleets.splice(fleets.indexOf(f),1);
  boats.forEach(b=>{ if(b.fleetId===id) b.fleetId=null; }); // mirrors the server's ON DELETE SET NULL
  buildFleetsMgrList();
  if(isRO) buildPinMgmtList();
  toast('🗑 '+f.name+' deleted');
}

async function submitAddFleet(){
  const id=document.getElementById('fl-id').value.trim().toLowerCase();
  const name=document.getElementById('fl-name').value.trim();
  const colour=document.getElementById('fl-colour').value;
  if(!id||!name){toast('Enter an ID and name');return;}
  if(!/^[a-z0-9_-]{1,60}$/.test(id)){toast('ID can only contain lowercase letters, numbers, - and _');return;}
  // Only sent once this club's DB has the column (migration 056) — same
  // reasoning as fleet_id/race_area_id: sending it regardless breaks the
  // save outright on any club that hasn't applied it yet.
  const requiresSailNumber=SCHEMA_HAS_SAIL_NUMBER_REQ&&!!document.getElementById('fl-requires-sail')?.checked;

  if(editingFleetId){
    const payload={name,colour};
    if(SCHEMA_HAS_SAIL_NUMBER_REQ) payload.requires_sail_number=requiresSailNumber;
    const r=await sbFetch('/rest/v1/fleets?id=eq.'+editingFleetId,{method:'PATCH',
      headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify(payload)});
    if(!r||r._err){toast('⚠ Could not save changes: '+(r&&r._err||'network error'));return;}
    const f=fleets.find(x=>x.id===editingFleetId);
    if(f) Object.assign(f,{name,colour,requiresSailNumber});
    hideFleetAddForm();
    buildFleetsMgrList();
    toast('✅ '+name+' updated');
  } else {
    if(fleets.find(f=>f.id===id)){toast('Fleet ID already exists');return;}
    const payload={id,name,colour,active:true,sort_order:99};
    if(SCHEMA_HAS_SAIL_NUMBER_REQ) payload.requires_sail_number=requiresSailNumber;
    const r=await sbFetch('/rest/v1/fleets',{method:'POST',
      headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify(payload)});
    if(!r||r._err){toast('⚠ Could not save fleet: '+(r&&r._err||'network error'));return;}
    await loadFleets();
    hideFleetAddForm();
    if(isRO) buildPinMgmtList(); // each boat row's fleet dropdown needs to offer the new fleet
    toast('✅ '+name+' added');
  }
}

// ═══════════════════════════════════════════════════════════════
// RACE AREAS — WHERE a race happens, distinct from fleet (WHO). One-to-one
// clone of the Fleets Manager block above — same shape, same RLS/grant
// pattern (see migration 055). Empty until an RO adds rows, so every club
// that doesn't need this sees zero change.
// ═══════════════════════════════════════════════════════════════
async function loadRaceAreas(){
  const rows=await sbFetch('/rest/v1/race_areas?order=sort_order.asc,name.asc&select=id,name,colour,sort_order,active');
  if(Array.isArray(rows)) raceAreas=rows.map(a=>({id:a.id,name:a.name,colour:a.colour||'#00b4d8',sortOrder:a.sort_order,active:a.active!==false}));
  if(isRO) buildAreasMgrList();
}

function buildAreasMgrList(){
  const list=document.getElementById('areasMgrList');
  if(!list)return;
  if(!raceAreas.length){
    list.innerHTML='<div style="font-size:.82rem;color:var(--muted);text-align:center;padding:10px 0">No areas yet — most clubs don\'t need this. Add one only if you run races in more than one location at once (e.g. a regatta with a harbour fleet and an offshore fleet).</div>';
    return;
  }
  list.innerHTML='';
  raceAreas.forEach(a=>{
    const row=document.createElement('div');
    row.style.cssText='display:flex;align-items:center;gap:10px;background:var(--navy);border-radius:10px;padding:9px 12px;';
    row.innerHTML=
      `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${a.colour};flex-shrink:0"></span>`+
      `<div style="flex:1;min-width:0;">`+
        `<div style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:.9rem;${a.active?'':'opacity:.45'}">${escHtml(a.name)}</div>`+
      `</div>`+
      `<div style="display:flex;align-items:center;gap:5px">`+
        `<button onclick="toggleAreaActive('${a.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;cursor:pointer;`+
        (a.active?'border:1px solid var(--teal);background:transparent;color:var(--teal)':'border:1px solid var(--border);background:transparent;color:var(--muted)')+`">`+
        (a.active?'On':'Off')+`</button>`+
        `<button onclick="openEditArea('${a.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(0,174,239,.4);background:transparent;color:var(--teal);cursor:pointer">✏</button>`+
        `<button onclick="deleteArea('${a.id}')" style="font-size:.85rem;font-family:'Barlow Condensed',sans-serif;font-weight:700;padding:3px 8px;border-radius:6px;border:1px solid rgba(230,57,70,.4);background:transparent;color:#e63946;cursor:pointer">🗑</button>`+
      `</div>`;
    list.appendChild(row);
  });
}

async function toggleAreaActive(id){
  const a=raceAreas.find(x=>x.id===id); if(!a)return;
  const newActive=!a.active;
  const r=await sbFetch('/rest/v1/race_areas?id=eq.'+id,{method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({active:newActive})});
  if(!r||r._err){toast('⚠ Could not update area: '+(r&&r._err||'network error'));return;}
  a.active=newActive;
  buildAreasMgrList();
  toast(newActive?'✅ '+a.name+' active':'⛔ '+a.name+' disabled');
}

function showAreaAddForm(){
  document.getElementById('areaAddForm').style.display='block';
  document.getElementById('areaAddBtn').style.display='none';
  document.getElementById('ra-id').focus();
}
let editingAreaId=null;
function hideAreaAddForm(){
  document.getElementById('areaAddForm').style.display='none';
  document.getElementById('areaAddBtn').style.display='block';
  ['ra-id','ra-name'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('ra-colour').value='#00b4d8';
  document.getElementById('ra-id').readOnly=false;
  document.getElementById('areaFormTitle').textContent='New Area';
  document.getElementById('areaFormSubmitBtn').textContent='Add Area';
  editingAreaId=null;
}
function openEditArea(id){
  const a=raceAreas.find(x=>x.id===id); if(!a)return;
  editingAreaId=id;
  document.getElementById('ra-id').value=a.id;
  document.getElementById('ra-id').readOnly=true; // ID is the primary key — don't allow changing
  document.getElementById('ra-name').value=a.name;
  document.getElementById('ra-colour').value=a.colour||'#00b4d8';
  document.getElementById('areaFormTitle').textContent='Edit Area';
  document.getElementById('areaFormSubmitBtn').textContent='Save Changes';
  document.getElementById('areaAddForm').style.display='block';
  document.getElementById('areaAddBtn').style.display='none';
  document.getElementById('ra-name').focus();
}
async function deleteArea(id){
  const a=raceAreas.find(x=>x.id===id); if(!a)return;
  if(!confirm('Delete '+a.name+'?\n\nRaces tagged with it become area-less. This cannot be undone.'))return;
  const r=await sbFetch('/rest/v1/race_areas?id=eq.'+id,{method:'DELETE',headers:{...SBH,'Prefer':'return=minimal'}});
  if(!r||r._err){toast('⚠ Could not delete area: '+(r&&r._err||'network error'));return;}
  raceAreas.splice(raceAreas.indexOf(a),1);
  buildAreasMgrList();
  toast('🗑 '+a.name+' deleted');
}

async function submitAddArea(){
  const id=document.getElementById('ra-id').value.trim().toLowerCase();
  const name=document.getElementById('ra-name').value.trim();
  const colour=document.getElementById('ra-colour').value;
  if(!id||!name){toast('Enter an ID and name');return;}
  if(!/^[a-z0-9_-]{1,60}$/.test(id)){toast('ID can only contain lowercase letters, numbers, - and _');return;}

  if(editingAreaId){
    const r=await sbFetch('/rest/v1/race_areas?id=eq.'+editingAreaId,{method:'PATCH',
      headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify({name,colour})});
    if(!r||r._err){toast('⚠ Could not save changes: '+(r&&r._err||'network error'));return;}
    const a=raceAreas.find(x=>x.id===editingAreaId);
    if(a) Object.assign(a,{name,colour});
    hideAreaAddForm();
    buildAreasMgrList();
    toast('✅ '+name+' updated');
  } else {
    if(raceAreas.find(a=>a.id===id)){toast('Area ID already exists');return;}
    const r=await sbFetch('/rest/v1/race_areas',{method:'POST',
      headers:{...SBH,'Prefer':'return=minimal'},
      body:JSON.stringify({id,name,colour,active:true,sort_order:99})});
    if(!r||r._err){toast('⚠ Could not save area: '+(r&&r._err||'network error'));return;}
    await loadRaceAreas();
    hideAreaAddForm();
    toast('✅ '+name+' added');
  }
}

// ═══════════════════════════════════════════════════════════════
// PROTESTS
// ═══════════════════════════════════════════════════════════════
async function checkForProtestsAgainstMe(){
  const notice=document.getElementById('protestNotice');
  const body=document.getElementById('myProtestBody');
  if(!notice||!currentBoat) return;
  notice.style.display='none';

  // Query all active protests where this boat is the protestee —
  // no race filter: a protest stands until the RO reaches a decision (any outcome clears it)
  const r=await sbFetch('/rest/v1/protests?protestee_id=eq.'+encodeURIComponent(currentBoat.id)
    +'&status=in.(Pending,Hearing Scheduled)'
    +'&order=filed_at.desc');
  if(!r||r._err||!r.length) return;

  const p=r[0]; // Show most recent protest if multiple
  const protestor=boats.find(b=>b.id===p.protestor_id);
  const filedTime=new Date(p.filed_at).toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
  const filedDate=new Date(p.filed_at).toLocaleDateString('en-IE',{day:'numeric',month:'short',timeZone:'Europe/Dublin'});
  const rules=(p.rules_broken||[]).join(', ')||'Not specified';

  // Show the banner
  const detail=document.getElementById('protestNoticeDetail');
  if(detail) detail.textContent=(protestor?protestor.name:'Another boat')+' · '+p.race_name+' · '+filedDate;
  notice.style.display='flex';

  // Populate the detail panel
  if(body) body.innerHTML=`
    <div style="background:rgba(220,38,38,.1);border:1px solid rgba(220,38,38,.3);
      border-radius:12px;padding:16px;margin-bottom:16px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;
        letter-spacing:.12em;text-transform:uppercase;color:#f87171;margin-bottom:6px">Protestor</div>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.4rem;font-weight:800;
        color:var(--white)">${protestor?protestor.name:'Unknown boat'}</div>
      <div style="font-size:.82rem;color:var(--muted);margin-top:2px">Filed ${filedDate} at ${filedTime}</div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
      <div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:12px">
        <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;
          letter-spacing:.1em;font-weight:700;margin-bottom:4px">Race</div>
        <div style="font-size:.9rem;color:var(--white);font-weight:600">${p.race_name}</div>
      </div>
      <div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:12px">
        <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;
          letter-spacing:.1em;font-weight:700;margin-bottom:4px">Status</div>
        <div style="font-size:.9rem;font-weight:700;color:${p.status==='Pending'?'#f87171':p.status==='Upheld'?'var(--warn)':'var(--teal)'}">${p.status}</div>
      </div>
      <div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:12px">
        <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;
          letter-spacing:.1em;font-weight:700;margin-bottom:4px">Where</div>
        <div style="font-size:.9rem;color:var(--white)">${p.incident_where||'—'}</div>
      </div>
      <div style="background:var(--card);border:1px solid var(--border);border-radius:10px;padding:12px">
        <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;
          letter-spacing:.1em;font-weight:700;margin-bottom:4px">Time</div>
        <div style="font-size:.9rem;color:var(--white)">${p.incident_time||'—'}</div>
      </div>
    </div>

    <div style="background:var(--card);border:1px solid var(--border);border-radius:10px;
      padding:14px;margin-bottom:12px">
      <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;
        letter-spacing:.1em;font-weight:700;margin-bottom:6px">Rules Alleged</div>
      <div style="font-size:.9rem;color:var(--white);font-weight:600">${rules}</div>
    </div>

    <div style="background:var(--card);border:1px solid var(--border);border-radius:10px;
      padding:14px;margin-bottom:16px">
      <div style="font-size:.85rem;color:var(--muted);text-transform:uppercase;
        letter-spacing:.1em;font-weight:700;margin-bottom:6px">Description</div>
      <div style="font-size:.9rem;color:var(--white);line-height:1.5">${p.description||'—'}</div>
    </div>

    ${p.hearing_at?`<div style="background:rgba(0,174,239,.12);border:1px solid rgba(0,174,239,.35);
      border-radius:10px;padding:14px;margin-bottom:12px">
      <div style="font-size:.85rem;color:var(--teal);text-transform:uppercase;letter-spacing:.1em;
        font-weight:700;margin-bottom:4px">⚖ Hearing Scheduled</div>
      <div style="font-size:1rem;color:var(--white);font-weight:700">${new Date(p.hearing_at).toLocaleString('en-IE',{weekday:'long',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</div>
      ${p.hearing_location?`<div style="font-size:.85rem;color:var(--muted);margin-top:2px">${p.hearing_location}</div>`:''}
    </div>`:''}
    <div style="background:rgba(0,174,239,.08);border:1px solid rgba(0,174,239,.2);
      border-radius:10px;padding:14px;margin-bottom:16px">
      <div style="font-size:.85rem;color:var(--teal);font-weight:700;margin-bottom:6px">
        Your rights under RRS Rule 63</div>
      <div style="font-size:.82rem;color:var(--muted);line-height:1.5">
        You are entitled to be present throughout the hearing, to hear all evidence,
        and to call witnesses.${p.hearing_at?'':' Contact the Race Officer to confirm the hearing time and location.'}
      </div>
    </div>

    ${r.length>1?`<div style="font-size:.85rem;color:var(--muted);text-align:center;padding:4px">
      ${r.length} protests filed against you for this race</div>`:''}
  `;
}

async function sbSaveProtest(p){
  return sbFetch('/rest/v1/protests',{method:'POST',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify(p)});
}
async function sbLoadProtests(raceName,archived){
  let filter=raceName?'race_name=eq.'+encodeURIComponent(raceName)+'&':'';
  // archived is only ever true/false (never undefined) once
  // SCHEMA_HAS_PROTEST_ARCHIVE is on — omitted entirely otherwise, since
  // the column doesn't exist yet on clubs that haven't applied 059.
  if(SCHEMA_HAS_PROTEST_ARCHIVE&&archived!==undefined){
    filter+='archived_at='+(archived?'not.is.null&':'is.null&');
  }
  const r=await sbFetch('/rest/v1/protests?'+filter+'order=filed_at.desc');
  return r||[];
}
async function sbDeleteProtest(id){
  // Use return=representation so Supabase returns the deleted row.
  // If the array is empty, RLS silently blocked the delete (still 204).
  return sbFetch('/rest/v1/protests?id=eq.'+id,{method:'DELETE',headers:{...SBH,'Prefer':'return=representation'}});
}
async function sbUpdateProtest(id,fields){
  return sbFetch('/rest/v1/protests?id=eq.'+id,{method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify(fields)});
}

// ── Start sequence ──────────────────────────────────────────────
async function sbArmStart(fields){
  return sbFetch('/rest/v1/race_starts',{method:'POST',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify(fields)});
}
// Cancels only a still-pending row (not yet fired) for the given fleet —
// never a row whose gun has already gone. A fired start is a completed
// race, permanent history, not a draft: arming a fleet's next start must
// never retroactively mark that fleet's earlier, already-run race as
// "cancelled". fleetId=null is the no-fleet/"all fleets" bucket, i.e.
// every club that's never touched fleets keeps today's exact behavior —
// there's only ever one pending row possible for them, so this is
// equivalent to the old blanket cancel in every observable way.
async function sbCancelArmedStartsForFleet(fleetId){
  // Pre-051, race_starts has no fleet_id column at all — filtering on it
  // fails the whole request (not just a no-op), so omit the filter
  // entirely rather than send fleet_id=is.null. That correctly falls back
  // to the exact old global behavior: cancel any pending row, unscoped.
  const fleetQ=SCHEMA_HAS_FLEETS?(fleetId?'&fleet_id=eq.'+encodeURIComponent(fleetId):'&fleet_id=is.null'):'';
  // A postponement is cleared whatever its time (its original gun may have
  // passed while AP was up); an armed start only while it's still to come.
  return sbFetch('/rest/v1/race_starts?or=(status.eq.postponed,and(status.eq.armed,start_time.gt.'+encodeURIComponent(new Date().toISOString())+'))'+fleetQ,{method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({status:'cancelled'})});
}
async function sbPostponeStart(id){
  return sbFetch('/rest/v1/race_starts?id=eq.'+id+'&status=eq.armed',{method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({status:'postponed'})});
}
async function sbCancelStart(id){
  return sbFetch('/rest/v1/race_starts?id=eq.'+id+'&status=in.(armed,postponed)',{method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({status:'cancelled'})});
}
async function sbLoadActiveStart(){
  const r=await sbFetch('/rest/v1/race_starts?status=in.(armed,postponed)&order=start_time.desc&limit=1');
  return (r&&!r._err&&r.length)?r[0]:null;
}
// Same shape as sbLoadActiveStart() but scoped to one fleet (or the
// null-fleet bucket) — used to resolve "my fleet's" start instead of
// whichever fleet happened to arm most recently club-wide.
async function sbLoadActiveStartForFleet(fleetId){
  // Same pre-051 fallback as sbCancelArmedStartsForFleet() above — omit
  // the filter entirely rather than reference a column that isn't there.
  const fleetQ=SCHEMA_HAS_FLEETS?(fleetId?'&fleet_id=eq.'+encodeURIComponent(fleetId):'&fleet_id=is.null'):'';
  const r=await sbFetch('/rest/v1/race_starts?status=in.(armed,postponed)'+fleetQ+'&order=start_time.desc&limit=1');
  return (r&&!r._err&&r.length)?r[0]:null;
}
// Every one of today's race_starts rows, any status/fleet — the RO's
// "tonight's starts" log (the full annotated history, not just whatever's
// currently live).
async function sbLoadTodayStarts(){
  const midnight=new Date(); midnight.setHours(0,0,0,0);
  const r=await sbFetch('/rest/v1/race_starts?start_time=gte.'+encodeURIComponent(midnight.toISOString())+'&order=start_time.desc');
  return (r&&!r._err)?r:[];
}

// A start sequence has no further value once well past the gun — stop treating
// it as "active" 15 minutes after start_time (used both for the live countdown
// cutoff and for whether a row still counts as the current armed start).
const START_SEQ_STALE_MS=15*60*1000;

const START_FLAG_NOTES={
  P:     'Standard start — a boat that is OCS must return and restart; no extra penalty.',
  I:     'I Flag (Round-the-Ends Rule) — a boat on the course side in the last minute must sail around either end of the line before starting (RRS 30.1).',
  Z:     'Z Flag — a boat in the triangle formed by the line and first mark in the last minute gets a 20% scoring penalty, without a hearing (RRS 30.2).',
  U:     'U Flag — a boat OCS in the last minute is disqualified without a hearing, but not if the race is restarted or resailed (RRS 30.3).',
  Black: 'Black Flag — a boat OCS in the last minute, or in the triangle formed by the line and first mark, is disqualified without a hearing — even if the race is restarted or resailed (RRS 30.4).',
};
const START_SEQ_LEN_NOTE={
  5:'Warning at 5 min, preparatory at 4 min, one-minute at 1 min, start at 0.',
  3:'Warning at 3 min, preparatory at 2 min, one-minute at 1 min, start at 0.'
};
let _roStartFlagSystem='P', _roStartClassFlag='E', _roStartSequenceMins=5, _roStartFleet=null;

async function openRoStartPanel(){
  openPanel('roStartPanel');
  renderFlagSelectorSwatches();
  roSelectFlagSystem('P');
  roSelectClassFlag('E');
  roSelectSequenceMins(5);
  roSetStartOffset(5);
  renderRoStartFleetSelector();
  await renderRoStartsLog();
}

function roSelectSequenceMins(mins){
  _roStartSequenceMins=mins;
  document.querySelectorAll('#roStartSeqLenBtns .pr-type-btn').forEach(b=>b.classList.toggle('active',Number(b.dataset.val)===mins));
  document.getElementById('roStartSeqLenNote').textContent=START_SEQ_LEN_NOTE[mins]||'';
}

// Hidden entirely for clubs with no active fleets — group + buttons only
// appear once an RO has actually created a fleet via the Fleets Manager.
function renderRoStartFleetSelector(){
  const group=document.getElementById('roStartFleetGroup');
  const wrap=document.getElementById('roStartFleetBtns');
  const active=activeFleets();
  if(!active.length){
    group.style.display='none';
    _roStartFleet=null;
    return;
  }
  group.style.display='block';
  if(!_roStartFleet||!active.find(f=>f.id===_roStartFleet)) _roStartFleet=active[0].id;
  wrap.innerHTML=active.map(f=>
    '<button class="pr-type-btn'+(f.id===_roStartFleet?' active':'')+'" data-val="'+f.id+'" onclick="roSelectFleet(\''+f.id+'\')">'+escHtml(f.name)+'</button>'
  ).join('');
}
function roSelectFleet(id){
  _roStartFleet=id;
  document.querySelectorAll('#roStartFleetBtns .pr-type-btn').forEach(b=>b.classList.toggle('active',b.dataset.val===id));
}

// Renders #roStartsLog. Two genuinely different outputs, not one output
// styled two ways: with no active fleets, this reproduces the exact
// single-card markup the old roStartActiveCard always rendered (same
// classes, same copy, same Postpone/Cancel placement) so the 4 existing
// clubs see zero visible change — just re-sourced from the same "today's
// starts" query instead of a separate single-row fetch. With fleets, it
// shows the full annotated list of tonight's starts across every fleet.
async function renderRoStartsLog(){
  const wrap=document.getElementById('roStartsLog');
  if(!wrap) return;
  const rows=await sbLoadTodayStarts();
  const isStale=r=>r.status==='armed'&&new Date(r.start_time)<new Date(Date.now()-START_SEQ_STALE_MS);

  if(!activeFleets().length){
    const relevant=rows.find(r=>(r.status==='armed'||r.status==='postponed')&&!isStale(r));
    if(!relevant){ wrap.innerHTML=''; return; }
    const t=new Date(relevant.start_time);
    if(relevant.status==='postponed'){
      wrap.innerHTML=
        '<div style="background:rgba(244,162,97,.1);border:1px solid rgba(244,162,97,.35);border-radius:12px;padding:14px">'+
          '<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--warn);margin-bottom:6px">Postponed (AP)</div>'+
          '<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">'+apPennantSmall()+
            '<div><div style="font-size:.95rem;color:var(--white);font-weight:700;margin-bottom:2px">AP flying — racing postponed</div>'+
            '<div style="font-size:.85rem;color:var(--muted)">Lower AP to start: the warning signal follows one minute later</div></div>'+
          '</div>'+
          '<div style="display:flex;gap:8px">'+
            '<button class="btn btn-primary" style="flex:2;padding:10px" onclick="roLowerAp('+relevant.id+')">⬇ Lower AP — warning in 1 min</button>'+
            '<button class="btn btn-ghost" style="flex:1;padding:10px;color:var(--danger);border-color:rgba(230,57,70,.4)" onclick="roCancelStartRow('+relevant.id+')">✕ Cancel</button>'+
          '</div>'+
        '</div>';
    } else {
      wrap.innerHTML=
        '<div style="background:rgba(45,198,83,.08);border:1px solid rgba(45,198,83,.3);border-radius:12px;padding:14px">'+
          '<div style="font-family:\'Barlow Condensed\',sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--success);margin-bottom:6px">Active Start</div>'+
          '<div style="font-size:.95rem;color:var(--white);font-weight:700;margin-bottom:2px">'+t.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'})+' · '+relevant.flag_system+' flag · Class '+relevant.class_flag+'</div>'+
          '<div style="font-size:.85rem;color:var(--muted);margin-bottom:12px">'+(t>new Date()?'Counting down…':'Started')+'</div>'+
          '<div style="display:flex;gap:8px">'+
            '<button class="btn btn-ghost" style="flex:1;padding:10px;color:var(--warn);border-color:rgba(244,162,97,.4)" onclick="roPostponeStartRow('+relevant.id+')">⏸ Postpone (AP)</button>'+
            '<button class="btn btn-ghost" style="flex:1;padding:10px;color:var(--danger);border-color:rgba(230,57,70,.4)" onclick="roCancelStartRow('+relevant.id+')">✕ Cancel</button>'+
          '</div>'+
        '</div>';
    }
    return;
  }

  if(!rows.length){ wrap.innerHTML=''; return; }
  const fleetName=id=>id?((fleets.find(f=>f.id===id)||{}).name||id):'All Fleets';
  wrap.innerHTML='<div style="font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin-bottom:8px">Tonight\'s Starts</div>'+
    rows.map(r=>{
      const t=new Date(r.start_time);
      const pending=(r.status==='armed'||r.status==='postponed')&&!isStale(r);
      const statusColor=r.status==='cancelled'?'var(--muted)':r.status==='postponed'?'var(--warn)':(t>new Date()?'var(--success)':'var(--white)');
      const statusText=r.status==='cancelled'?'Cancelled':r.status==='postponed'?'Postponed (AP)':(t>new Date()?'Counting down':'Started');
      const actions=pending?
        '<div style="display:flex;gap:6px;margin-top:8px">'+
          (r.status==='armed'?'<button class="btn btn-ghost" style="flex:1;padding:6px;font-size:.85rem;color:var(--warn);border-color:rgba(244,162,97,.4)" onclick="roPostponeStartRow('+r.id+')">⏸ Postpone</button>':'')+
          (r.status==='postponed'?'<button class="btn btn-primary" style="flex:2;padding:6px;font-size:.85rem" onclick="roLowerAp('+r.id+')">⬇ Lower AP — warning in 1 min</button>':'')+
          '<button class="btn btn-ghost" style="flex:1;padding:6px;font-size:.85rem;color:var(--danger);border-color:rgba(230,57,70,.4)" onclick="roCancelStartRow('+r.id+')">✕ Cancel</button>'+
        '</div>':'';
      return '<div style="background:var(--navy);border-radius:10px;padding:10px 12px;margin-bottom:6px'+(pending?';border:1px solid rgba(45,198,83,.25)':'')+'">'+
        '<div style="display:flex;justify-content:space-between;align-items:baseline">'+
          '<span style="font-family:\'Barlow Condensed\',sans-serif;font-weight:700;font-size:.9rem;color:var(--white)">'+escHtml(fleetName(r.fleet_id))+'</span>'+
          '<span style="font-size:.85rem;font-weight:700;color:'+statusColor+'">'+(r.status==='postponed'?'AP':t.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'}))+'</span>'+
        '</div>'+
        '<div style="font-size:.85rem;color:var(--muted);margin-top:2px">'+statusText+' · '+r.flag_system+' flag · Class '+r.class_flag+'</div>'+
        actions+
      '</div>';
    }).join('');
}

// The Answering Pennant as a small inline swatch for the RO's cards (the
// full-size one is renderApPennantGraphic, on the start display).
function apPennantSmall(){
  const stripes='linear-gradient(90deg,'+FLAG_RED+' 0% 20%,#fff 20% 40%,'+FLAG_RED+' 40% 60%,#fff 60% 80%,'+FLAG_RED+' 80% 100%)';
  return '<div title="AP — Answering Pennant" style="width:54px;aspect-ratio:3/2;flex-shrink:0;border-radius:3px;box-shadow:0 2px 6px rgba(0,0,0,.4);background:'+stripes+';clip-path:polygon(0 0,100% 50%,0 100%)"></div>';
}

// AP before any sequence: postpone racing for the selected fleet (or the
// club) with no start time yet — the usual case, since AP normally goes up
// ashore or before the warning signal. The row needs a start_time; a
// placeholder later today is stored and never shown (a postponed start
// displays "AP", not a time).
async function roPostponeNow(){
  if(activeFleets().length&&!_roStartFleet){toast('Select a fleet');return;}
  if(!confirm('Hoist AP? Racing'+(activeFleets().length?' for this fleet':'')+' is postponed until you lower it.'))return;
  await sbCancelArmedStartsForFleet(_roStartFleet);
  const fields={
    start_time:new Date(Date.now()+2*3600000).toISOString(),
    flag_system:_roStartFlagSystem,
    class_flag:_roStartClassFlag,
    status:'postponed'
  };
  if(SCHEMA_HAS_FLEETS) fields.fleet_id=_roStartFleet;
  if(SCHEMA_HAS_SEQUENCE_MINS) fields.sequence_mins=_roStartSequenceMins;
  const r=await sbArmStart(fields);
  if(r&&r._err){toast('⚠ Could not postpone — '+r._err.slice(0,60));return;}
  toast('⏸ AP — racing postponed');
  await renderRoStartsLog();
  refreshRoStartSeqTile();
}

// Lower AP (RRS Race Signals: "the warning signal will be made 1 minute
// after removal"): re-arm with the same fleet, flags and sequence length so
// the warning signal falls exactly one minute from now.
async function roLowerAp(id){
  const rows=await sbFetch('/rest/v1/race_starts?id=eq.'+encodeURIComponent(id)+'&select=*');
  const row=Array.isArray(rows)&&rows[0];
  if(!row||row.status!=='postponed'){toast('That start is no longer postponed');await renderRoStartsLog();return;}
  const seq=row.sequence_mins||_roStartSequenceMins||5;
  const startTime=new Date(Date.now()+60000+seq*60000);
  if(!confirm('Lower AP now? Warning signal in 1 minute, start at '+startTime.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Europe/Dublin'})+'.'))return;
  await sbCancelArmedStartsForFleet(row.fleet_id||null);
  const fields={start_time:startTime.toISOString(),flag_system:row.flag_system,class_flag:row.class_flag,status:'armed'};
  if(SCHEMA_HAS_FLEETS) fields.fleet_id=row.fleet_id||null;
  if(SCHEMA_HAS_SEQUENCE_MINS) fields.sequence_mins=seq;
  const r=await sbArmStart(fields);
  if(r&&r._err){toast('⚠ Could not lower AP — '+r._err.slice(0,60));return;}
  toast('⬇ AP down — warning signal in 1 minute');
  await renderRoStartsLog();
  refreshRoStartSeqTile();
}

async function roPostponeStartRow(id){
  if(!confirm('Postpone this start? AP will fly until you set a new time or cancel.'))return;
  await sbPostponeStart(id);
  toast('⏸ AP — start postponed');
  await renderRoStartsLog();
  refreshRoStartSeqTile();
}
async function roCancelStartRow(id){
  if(!confirm('Cancel this start sequence?'))return;
  await sbCancelStart(id);
  toast('Start sequence cancelled');
  await renderRoStartsLog();
  refreshRoStartSeqTile();
}

// Used only to prefill a sensible default when the panel opens — the RO
// always reviews/adjusts the actual time field before arming. Rounds UP to
// the next full minute (a <input type="time"> field has no seconds, so
// rounding down here would silently shave up to 59s off the requested
// offset — the RO clicking "+5 min" got a countdown already most of a
// minute short of 5 by the time crew saw it).
function roSetStartOffset(mins){
  const t=new Date(Date.now()+mins*60000);
  if(t.getSeconds()>0) t.setMinutes(t.getMinutes()+1);
  const hh=String(t.getHours()).padStart(2,'0'), mm=String(t.getMinutes()).padStart(2,'0');
  document.getElementById('ro-start-time').value=hh+':'+mm;
}

function roSelectFlagSystem(val){
  _roStartFlagSystem=val;
  document.querySelectorAll('#roStartFlagSystemBtns .pr-type-btn').forEach(b=>b.classList.toggle('active',b.dataset.val===val));
  document.getElementById('roStartFlagNote').textContent=START_FLAG_NOTES[val]||'';
}
function roSelectClassFlag(val){
  _roStartClassFlag=val;
  document.querySelectorAll('#roStartClassFlagBtns .pr-type-btn').forEach(b=>b.classList.toggle('active',b.dataset.val===val));
}

async function roArmStart(){
  const timeVal=document.getElementById('ro-start-time').value;
  if(!timeVal){toast('Set a start time');return;}
  if(activeFleets().length&&!_roStartFleet){toast('Select a fleet');return;}
  const [hh,mm]=timeVal.split(':').map(Number);
  const startTime=new Date();
  startTime.setHours(hh,mm,0,0);
  if(startTime.getTime()<Date.now()-300000){toast('That time has already passed');return;}

  await sbCancelArmedStartsForFleet(_roStartFleet);
  const fields={
    start_time:startTime.toISOString(),
    flag_system:_roStartFlagSystem,
    class_flag:_roStartClassFlag,
    status:'armed'
  };
  // Each only sent once its own migration has actually landed here —
  // race_starts.fleet_id (051) and .sequence_mins (052) are separate
  // ALTER TABLEs, so a club can be current on one and not the other.
  // Sending either against a DB that lacks the column fails the whole
  // arm-start request (PGRST204), not just that field.
  if(SCHEMA_HAS_FLEETS) fields.fleet_id=_roStartFleet;
  if(SCHEMA_HAS_SEQUENCE_MINS) fields.sequence_mins=_roStartSequenceMins;
  const r=await sbArmStart(fields);
  if(r&&r._err){toast('⚠ Could not arm start — '+r._err.slice(0,60));return;}
  toast('🚦 Start sequence armed for '+startTime.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'}));
  await renderRoStartsLog();
  refreshRoStartSeqTile();
}

// ── Public start sequence viewer — full-screen, readable from a distance ──
let _startSeqTimer=null, _startSeqPollTimer=null;
let _startSeqActive=null, _startSeqLastStatus=null;
let _startSeqAudioCtx=null;
let _startSeqWakeLock=null;
let _startSeqHornTimers=[];

// ── Spoken flag countdown (listener-side, opt-in) ────────────────────────
// A per-DEVICE preference, not an RO setting or DB column — deliberately:
// this is "do I personally want a voice counting me into each flag", the
// same kind of choice as a phone's own ringer volume, not something that
// should broadcast to or be controlled by anyone else watching the same
// sequence. Persisted in localStorage so it survives a reload/re-open on
// this device without needing a login.
let _startSeqSpeechOn=(function(){ try{ return localStorage.getItem('_startSeqSpokenCountdown')==='1'; }catch(e){ return false; } })();
let _startSeqVoices=null;
// Web Speech API has no "tone"/"emotion" parameter — there's no literal
// "affirmative voice" to select. Approximated instead with a brisk rate and
// a slightly lowered pitch (reads as more assertive than the flatter
// default), plus preferring a LOCAL (on-device) English voice over a
// network one — a network voice's extra latency could easily blow past the
// 1s tolerance window below, arriving late enough to read as "4" when the
// flag's already gone up on "3".
function _pickStartSeqVoice(){
  try{
    if(!_startSeqVoices||!_startSeqVoices.length) _startSeqVoices=window.speechSynthesis.getVoices();
    if(!_startSeqVoices.length) return null;
    return _startSeqVoices.find(v=>v.lang.startsWith('en')&&v.localService)
      ||_startSeqVoices.find(v=>v.lang.startsWith('en'))
      ||_startSeqVoices[0];
  }catch(e){ return null; }
}
// Voices often load asynchronously (empty on the first getVoices() call,
// populated once 'voiceschanged' fires) — call this once, early, so a real
// voice is already cached by the time the first number needs speaking.
let _startSeqVoicesPrimed=false;
function _primeStartSeqVoices(){
  if(_startSeqVoicesPrimed||!('speechSynthesis' in window)) return;
  _startSeqVoicesPrimed=true;
  _startSeqVoices=window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged=()=>{ _startSeqVoices=window.speechSynthesis.getVoices(); };
}
function _speakStartSeqNumber(n){
  try{
    if(!('speechSynthesis' in window)) return;
    const u=new SpeechSynthesisUtterance(String(n));
    u.rate=1.15;
    u.pitch=0.85;
    u.volume=1;
    const voice=_pickStartSeqVoice();
    if(voice) u.voice=voice;
    window.speechSynthesis.cancel(); // don't let a late-finishing previous number overlap the next
    window.speechSynthesis.speak(u);
  }catch(e){}
}
function toggleStartSeqSpeech(){
  _startSeqSpeechOn=!_startSeqSpeechOn;
  try{localStorage.setItem('_startSeqSpokenCountdown',_startSeqSpeechOn?'1':'0');}catch(e){}
  if(_startSeqSpeechOn) _primeStartSeqVoices();
  _updateStartSeqSpeechButton();
  _scheduleStartSeqHorns(); // re-pin now, so turning it on mid-sequence still catches the remaining flag events
}
function _updateStartSeqSpeechButton(){
  const btn=document.getElementById('startSeqSpeechToggle');
  if(!btn) return;
  btn.textContent=_startSeqSpeechOn?'🔊 Countdown':'🔇 Countdown';
  btn.style.borderColor=_startSeqSpeechOn?'var(--teal)':'var(--border)';
  btn.style.color=_startSeqSpeechOn?'var(--teal)':'var(--white)';
}

// Horns are scheduled with precise setTimeouts pinned to the exact signal
// instant, rather than being detected by the 250ms display-tick polling loop
// (that approach could lag the real moment by up to 250ms). Re-run whenever
// the active start's data refreshes, so a re-arm/postpone/resume reschedules
// cleanly and clock drift gets self-corrected every poll.
function _clearStartSeqHornTimers(){
  _startSeqHornTimers.forEach(id=>clearTimeout(id));
  _startSeqHornTimers=[];
}
// Shared by both display (getStartPhase, below) and horn timing here — was
// two independent hardcoded literal sets before race_starts.sequence_mins
// existed, which is exactly the duplication that let a 3rd sequence length
// slip out of sync if only one were ever updated. Only warning/preparatory
// scale with sequence length; one-minute and the gun itself never move.
function startSeqBoundarySecs(sequenceMins){
  const n=sequenceMins||5;
  return {warn:n*60, prep:(n-1)*60, oneMin:60, start:0};
}
function _scheduleStartSeqHorns(){
  _clearStartSeqHornTimers();
  if(!_startSeqActive||_startSeqActive.status!=='armed') return;
  const startMs=new Date(_startSeqActive.start_time).getTime();
  const b=startSeqBoundarySecs(_startSeqActive.sequence_mins);
  const boundaries=[
    {ms:startMs-b.warn*1000,   isLong:false}, // warning signal
    {ms:startMs-b.prep*1000,   isLong:false}, // preparatory signal
    {ms:startMs-b.oneMin*1000, isLong:true},  // one-minute — RRS 26: one LONG sound
    {ms:startMs-b.start*1000,  isLong:false}  // starting signal
  ];
  const now=Date.now();
  boundaries.forEach(b=>{
    const delay=b.ms-now;
    if(delay<0) return; // already passed — don't replay a signal that already happened
    const id=setTimeout(()=>{
      // If a backgrounded/throttled tab delayed this timer past its target,
      // the moment has already passed — a horn now would be for a stale
      // signal, not "now", so skip it (display still catches up via the tick loop).
      if(Date.now()-b.ms<2000) playStartHorn(b.isLong);
    },delay);
    _startSeqHornTimers.push(id);
    // Spoken 5-4-3-2-1 into this same flag event, opt-in per listener (see
    // toggleStartSeqSpeech() above) — pinned to the same instant the horn
    // targets, just 5..1 seconds earlier, so "1" lands right before the
    // flag/horn rather than on top of it. Tighter 1s staleness tolerance
    // than the horn's 2s: a horn a couple seconds late just sounds a beat
    // slow, but a spoken "5" arriving late enough to nearly collide with
    // "4" is actively confusing, so a badly-delayed one is skipped outright
    // rather than played out of step.
    if(_startSeqSpeechOn){
      for(let s=5;s>=1;s--){
        const numMs=b.ms-s*1000;
        const speakDelay=numMs-now;
        if(speakDelay<0) continue;
        const sid=setTimeout(()=>{
          if(Date.now()-numMs<1000) _speakStartSeqNumber(s);
        },speakDelay);
        _startSeqHornTimers.push(sid);
      }
    }
  });
}
// Real ICS numeral pennants taper from full height at the hoist to half
// height at the fly (a truncated point, not a full swallow-point) — traced
// from the official ICS Pennant Zero/One/Two SVGs (Wikimedia Commons).
const NUMERAL_PENNANT_CLIP='polygon(0% 0%,100% 25%,100% 75%,0% 100%)';

// Keeps the screen from sleeping while the countdown is on-screen — a crew
// member propping the phone up to watch the flags shouldn't have it lock
// mid-sequence. Unsupported browsers (or a denied/unavailable request, e.g.
// low battery mode) just fail silently; the countdown itself still works.
async function _acquireStartSeqWakeLock(){
  if(!('wakeLock' in navigator)) return;
  try{
    _startSeqWakeLock=await navigator.wakeLock.request('screen');
    _startSeqWakeLock.addEventListener('release',()=>{ _startSeqWakeLock=null; });
  }catch(e){
    _startSeqWakeLock=null;
  }
}
function _releaseStartSeqWakeLock(){
  if(_startSeqWakeLock){ _startSeqWakeLock.release().catch(()=>{}); _startSeqWakeLock=null; }
}
// The OS/browser force-releases the wake lock whenever the tab is hidden
// (switching apps, screen lock) — it does not come back on its own once the
// tab is visible again, so re-request it here if the countdown is still open.
document.addEventListener('visibilitychange', () => {
  if(document.visibilityState!=='visible') return;
  const overlay=document.getElementById('startSeqOverlay');
  if(overlay&&overlay.classList.contains('open')) _acquireStartSeqWakeLock();
});

async function openStartSeq(){
  // Use the standard panel-overlay open path (class-toggle, not raw style.display)
  // so this participates in the back-button history stack like every other
  // panel-overlay in the app (see the MutationObserver near BACK BUTTON below).
  openPanel('startSeqOverlay');
  _ensureStartSeqAudio(); // unlock AudioContext on this user gesture
  _acquireStartSeqWakeLock();
  _updateStartSeqSpeechButton();
  if(_startSeqSpeechOn) _primeStartSeqVoices();
  await refreshStartSeqData();
  if(_startSeqTimer) clearInterval(_startSeqTimer);
  if(_startSeqPollTimer) clearInterval(_startSeqPollTimer);
  _startSeqTimer=setInterval(tickStartSeq,250);
  // 2s, not the old 15s — an RO postpone/recall/abandon is safety-relevant
  // and every device showing this screen should reflect it almost
  // immediately, not up to 15s late. Only runs while this overlay is open
  // (see closeStartSeq()), so the extra request volume is bounded to
  // however many devices currently have Start Sequence on screen.
  _startSeqPollTimer=setInterval(refreshStartSeqData,2000);
  tickStartSeq();
}

function closeStartSeq(){
  closePanel('startSeqOverlay');
  _releaseStartSeqWakeLock();
  if(_startSeqTimer){ clearInterval(_startSeqTimer); _startSeqTimer=null; }
  if(_startSeqPollTimer){ clearInterval(_startSeqPollTimer); _startSeqPollTimer=null; }
  _clearStartSeqHornTimers();
  try{ if('speechSynthesis' in window) window.speechSynthesis.cancel(); }catch(e){} // don't keep talking after leaving the screen
}

async function refreshStartSeqData(){
  // A logged-in boat resolves its OWN fleet's start (null fleetId — every
  // boat at a club that's never touched fleets, always — matches the
  // null-fleet/"all fleets" row exactly as before). A public/spectator
  // viewer has no boat to scope by, so it keeps the old unscoped query —
  // whichever fleet armed most recently club-wide, same as pre-fleets.
  const active=currentBoat?await sbLoadActiveStartForFleet(currentBoat.fleetId||null):await sbLoadActiveStart();
  // Staleness only applies to a live countdown — a postponement has no fixed
  // time to measure "15 minutes past" from, and should persist until the RO
  // explicitly resolves it.
  const stale=active&&active.status==='armed'&&new Date(active.start_time)<new Date(Date.now()-START_SEQ_STALE_MS);
  _startSeqActive=(active&&!stale)?active:null;
  const newStatus=_startSeqActive?_startSeqActive.status:null;
  if(newStatus==='postponed'&&_startSeqLastStatus!=='postponed') playPostponeHorn();
  _startSeqLastStatus=newStatus;
  // tickStartSeq() stops the local timer once a start goes past the 15-minute
  // cutoff — restart it here if a newly-armed start shows up while the
  // overlay is still open and the tick loop had gone quiet.
  if(_startSeqActive&&!_startSeqTimer&&document.getElementById('startSeqOverlay').style.display!=='none'){
    _startSeqTimer=setInterval(tickStartSeq,250);
  }
  _scheduleStartSeqHorns(); // re-pin precise horn timers to the (possibly new) start time
  updatePubStartSeqSub();
  checkOwnOcsAlert().catch(e=>console.error('checkOwnOcsAlert',e)); // never let this break the countdown poll
}

// Skipper-only: was MY boat detected on the course side at this start's gun
// (RRS 29.1)? Rides the same 15s poll refreshStartSeqData already runs —
// no separate timer needed. RO/public viewers have no currentBoat, so this
// is a no-op for them; a push notification (server-side, detect-finishes.js)
// is the backup channel for when this view isn't even open. Purely
// informational — this never asserts a final result, since a boat can
// clear an OCS by returning and restarting correctly.
async function checkOwnOcsAlert(){
  const wrap=document.getElementById('startSeqOcsAlert');
  if(!wrap) return;
  if(!currentBoat||!_startSeqActive||_startSeqActive.status!=='armed'){ wrap.style.display='none'; return; }
  const startId=_startSeqActive.id;
  const ackKey='ocsAck_'+startId+'_'+currentBoat.id;
  if(localStorage.getItem(ackKey)){ wrap.style.display='none'; return; }
  const r=await sbFetch('/rest/v1/race_ocs?start_id=eq.'+startId+'&boat_id=eq.'+encodeURIComponent(currentBoat.id)+'&select=id');
  if(!r||r._err||!r.length){ wrap.style.display='none'; return; }
  document.getElementById('startSeqOcsBoatName').textContent=currentBoat.name||'Your boat';
  renderXFlagGraphic();
  wrap.style.display='flex';
}
function dismissOcsAlert(){
  if(_startSeqActive&&currentBoat) localStorage.setItem('ocsAck_'+_startSeqActive.id+'_'+currentBoat.id,'1');
  document.getElementById('startSeqOcsAlert').style.display='none';
}

function updatePubStartSeqSub(){
  const subs=['pubStartSeqSub','skStartSeqSub'].map(id=>document.getElementById(id)).filter(Boolean);
  if(!subs.length) return;
  let text;
  if(_startSeqActive){
    const t=new Date(_startSeqActive.start_time);
    text=(t>new Date()?'Armed for ':'Started ')+t.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
  } else {
    text='Flags & countdown';
  }
  subs.forEach(sub=>{ sub.textContent=text; });
}

function getStartPhase(secsToStart,sequenceMins){
  const b=startSeqBoundarySecs(sequenceMins);
  if(secsToStart>b.warn)    return {phase:'waiting', label:'Waiting for Warning Signal', showClass:false, showPrep:false};
  if(secsToStart>b.prep)    return {phase:'warning', label:'Warning Signal', showClass:true,  showPrep:false};
  if(secsToStart>b.oneMin)  return {phase:'prep',    label:'Preparatory Signal', showClass:true, showPrep:true};
  if(secsToStart>b.start)   return {phase:'onemin',  label:'One Minute', showClass:true, showPrep:false};
  if(secsToStart>-60) return {phase:'started', label:'Starting Signal — Go', showClass:false, showPrep:false};
  return {phase:'racing', label:'Racing', showClass:false, showPrep:false};
}

function formatStartCountdown(secs){
  const sign=secs<0?'+':'';
  const abs=Math.abs(Math.round(secs));
  const h=Math.floor(abs/3600), m=Math.floor((abs%3600)/60), s=abs%60;
  const mm=String(m).padStart(2,'0'), ss=String(s).padStart(2,'0');
  return sign+(h>0?h+':'+mm+':'+ss:mm+':'+ss);
}

function tickStartSeq(){
  // Purely display/phase-label updates — horns fire from precise setTimeouts
  // scheduled in _scheduleStartSeqHorns(), not from this 250ms polling loop,
  // so they land on the exact signal instant instead of lagging by up to 250ms.
  const empty=document.getElementById('startSeqEmpty');
  const body=document.getElementById('startSeqBody');
  if(!_startSeqActive){
    empty.style.display='flex'; body.style.display='none';
    return;
  }

  if(_startSeqActive.status==='postponed'){
    // Nothing to count down to — render once and stop the fast local timer;
    // the background poll picks up when the RO resumes or cancels.
    renderPostponedState();
    if(_startSeqTimer){ clearInterval(_startSeqTimer); _startSeqTimer=null; }
    return;
  }

  const startMs=new Date(_startSeqActive.start_time).getTime();
  const secsToStart=(startMs-Date.now())/1000;
  if(Date.now()-startMs>START_SEQ_STALE_MS){
    // Past the 15-minute cutoff — no value in an ever-growing elapsed clock.
    // Stop the local timer immediately rather than waiting on the next poll.
    _startSeqActive=null;
    if(_startSeqTimer){ clearInterval(_startSeqTimer); _startSeqTimer=null; }
    _clearStartSeqHornTimers();
    empty.style.display='flex'; body.style.display='none';
    updatePubStartSeqSub();
    return;
  }
  empty.style.display='none'; body.style.display='flex';

  const phase=getStartPhase(secsToStart,_startSeqActive.sequence_mins);

  document.getElementById('startSeqPhaseLabel').textContent=phase.label;
  const clockEl=document.getElementById('startSeqClock');
  clockEl.textContent=formatStartCountdown(secsToStart);
  clockEl.style.color=(phase.phase==='onemin'||phase.phase==='started')?'var(--danger)':'var(--white)';
  document.getElementById('startSeqClockLabel').textContent=
    secsToStart>0?'Time to start':(phase.phase==='started'?'GO!':'Elapsed since start');

  const classWrap=document.getElementById('startSeqClassFlagWrap');
  if(phase.showClass){
    classWrap.style.display='flex';
    renderClassFlagGraphic(_startSeqActive.class_flag);
  } else {
    classWrap.style.display='none';
  }

  const prepWrap=document.getElementById('startSeqPrepFlagWrap');
  if(phase.showPrep){
    prepWrap.style.display='flex';
    renderPrepFlagGraphic(_startSeqActive.flag_system);
    document.getElementById('startSeqPrepLabel').textContent=_startSeqActive.flag_system+' Flag';
  } else {
    prepWrap.style.display='none';
  }

  const flagsEmpty=document.getElementById('startSeqFlagsEmpty');
  if(!phase.showClass&&!phase.showPrep){
    flagsEmpty.style.display='flex';
    flagsEmpty.textContent=phase.phase==='waiting'?'Flags will appear at the Warning Signal':'🏁 Racing';
  } else {
    flagsEmpty.style.display='none';
  }

  document.getElementById('startSeqNote').textContent=
    (phase.phase==='prep'||phase.phase==='onemin')?(START_FLAG_NOTES[_startSeqActive.flag_system]||''):'';
}

function renderPostponedState(){
  document.getElementById('startSeqEmpty').style.display='none';
  document.getElementById('startSeqBody').style.display='flex';

  document.getElementById('startSeqPhaseLabel').textContent='Postponed';
  const clockEl=document.getElementById('startSeqClock');
  clockEl.textContent='AP';
  clockEl.style.color='var(--warn)';
  document.getElementById('startSeqClockLabel').textContent='Wait for further signals';

  document.getElementById('startSeqPrepFlagWrap').style.display='none';
  document.getElementById('startSeqClassFlagWrap').style.display='none';
  const flagsEmpty=document.getElementById('startSeqFlagsEmpty');
  flagsEmpty.style.display='flex';
  renderApPennantGraphic(flagsEmpty);

  document.getElementById('startSeqNote').textContent=
    'AP — Answering Pennant. All races postponed; not yet started. The RO will set a new time or signal further postponement.';
}

function renderApPennantGraphic(container){
  // Real AP design: 5 equal VERTICAL bands, red/white/red/white/red
  // (confirmed against museum-catalogued examples — not horizontal stripes)
  const stripes='linear-gradient(90deg,'+FLAG_RED+' 0% 20%,#fff 20% 40%,'+FLAG_RED+' 40% 60%,#fff 60% 80%,'+FLAG_RED+' 80% 100%)';
  container.innerHTML=
    '<div style="text-align:center">'
    +'<div style="width:min(88vw,50vh,420px);aspect-ratio:3/2;border-radius:6px;box-shadow:0 6px 20px rgba(0,0,0,.5);margin:0 auto;'
    +'background:'+stripes+';'
    +'clip-path:polygon(0 0,100% 50%,0 100%)"></div>'
    +'<div style="font-size:.8rem;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;font-weight:700;margin-top:10px">AP — Answering Pennant</div>'
    +'</div>';
}

function playPostponeHorn(){
  playStartHorn(false);
  setTimeout(()=>playStartHorn(false),550);
}

// International code flag colours (approximate standard maritime signal shades)
const FLAG_BLUE='#0033a0', FLAG_RED='#c8102e';

// Pure style descriptors for each flag design — {background, border, html}.
// Single source of truth for what a flag actually looks like, shared by the
// big countdown display (renderPrepFlagGraphic) and the small swatches on
// the RO's start-setup buttons (renderFlagSelectorSwatches), so the two
// never drift out of sync.
function prepFlagStyle(system){
  if(system==='P'){
    // Blue Peter — blue field, white rectangle inset (not touching the edges)
    return {background:FLAG_BLUE, html:'<div style="position:absolute;inset:20% 30%;background:#fff"></div>'};
  } else if(system==='U'){
    // Uniform — quartered red/white checkerboard (red top-left & bottom-right)
    return {background:'', html:
      '<div style="position:absolute;inset:0 50% 50% 0;background:'+FLAG_RED+'"></div>'
      +'<div style="position:absolute;inset:0 0 50% 50%;background:#fff"></div>'
      +'<div style="position:absolute;inset:50% 50% 0 0;background:#fff"></div>'
      +'<div style="position:absolute;inset:50% 0 0 50%;background:'+FLAG_RED+'"></div>'};
  } else if(system==='I'){
    // India — yellow field, black disc
    return {background:'#ffd100', html:'<div style="position:absolute;inset:22%;border-radius:50%;background:#111"></div>'};
  } else if(system==='Z'){
    // Zulu — quartered yellow (top) / red (fly) / black (bottom) / blue (hoist)
    return {background:'', html:
      '<div style="position:absolute;inset:0;clip-path:polygon(0 0,100% 0,50% 50%);background:#ffd100"></div>'
      +'<div style="position:absolute;inset:0;clip-path:polygon(100% 0,100% 100%,50% 50%);background:'+FLAG_RED+'"></div>'
      +'<div style="position:absolute;inset:0;clip-path:polygon(100% 100%,0 100%,50% 50%);background:#111"></div>'
      +'<div style="position:absolute;inset:0;clip-path:polygon(0 100%,0 0,50% 50%);background:'+FLAG_BLUE+'"></div>'};
  } else {
    // Black flag — no international code flag, just a black flag
    return {background:'#0a0a0a', border:'2px solid rgba(255,255,255,.35)', html:''};
  }
}
function renderPrepFlagGraphic(system){
  const el=document.getElementById('startSeqPrepFlag');
  const s=prepFlagStyle(system);
  el.style.background=s.background;
  el.style.border=s.border||'';
  el.innerHTML=s.html;
}

// Class flags: E (Echo, ICS letter), T (Tango) and W (Whiskey, both ICS
// letters — verified against the real flag designs, not just picked for
// looking distinct) sit alongside the three numeral pennants (0/1/2) as
// six total identifiers for a multi-class start sequence.
function classFlagStyle(classFlag){
  if(classFlag==='E'){
    // Echo — blue over red, split horizontally
    return {aspectRatio:'3/2', clipPath:'', background:'', html:
      '<div style="position:absolute;inset:0 0 50% 0;background:'+FLAG_BLUE+'"></div>'+
      '<div style="position:absolute;inset:50% 0 0 0;background:'+FLAG_RED+'"></div>'};
  } else if(classFlag==='T'){
    // Tango — three equal vertical stripes, hoist to fly: red, white, blue
    return {aspectRatio:'3/2', clipPath:'', background:FLAG_RED, html:
      '<div style="position:absolute;inset:0 33.33% 0 33.33%;background:#fff"></div>'+
      '<div style="position:absolute;inset:0 0 0 66.66%;background:'+FLAG_BLUE+'"></div>'};
  } else if(classFlag==='W'){
    // Whiskey — concentric squares: blue border, white middle, red centre
    return {aspectRatio:'3/2', clipPath:'', background:FLAG_BLUE, html:
      '<div style="position:absolute;inset:20%;background:#fff"></div>'+
      '<div style="position:absolute;inset:40%;background:'+FLAG_RED+'"></div>'};
  } else {
    // Numeral pennants — standard ICS designs, not free-form colour + digit.
    // 0: yellow with a red vertical band. 1: white with a red hoist disc.
    // 2: blue with a white hoist disc.
    const disc=(colour)=>'<div style="position:absolute;left:27.8%;top:50%;width:27.9%;aspect-ratio:1;'
      +'transform:translate(-50%,-50%);border-radius:50%;background:'+colour+'"></div>';
    const base={aspectRatio:'9/5', clipPath:NUMERAL_PENNANT_CLIP}; // real ICS pennant hoist:fly proportion (5:9)
    if(classFlag==='0'){
      return {...base, background:'#ffd100', html:'<div style="position:absolute;inset:0;'
        +'clip-path:polygon(32.9% 8.7%,67.1% 17.3%,67.1% 82.7%,32.9% 91.3%);background:'+FLAG_RED+'"></div>'};
    } else if(classFlag==='2'){
      return {...base, background:FLAG_BLUE, html:disc('#fff')};
    } else {
      // '1' (and any other numeral, since only 0/1/2 are wired up)
      return {...base, background:'#fff', html:disc(FLAG_RED)};
    }
  }
}
function renderClassFlagGraphic(classFlag){
  const el=document.getElementById('startSeqClassFlag');
  const s=classFlagStyle(classFlag);
  el.style.aspectRatio=s.aspectRatio;
  el.style.clipPath=s.clipPath;
  el.style.background=s.background;
  el.style.border='';
  el.innerHTML=s.html;
}

// X (X-ray) — the individual recall flag, flown/hailed after the start for
// boats that were on the course side at the gun (RRS 29.1). White field,
// blue St. George's Cross — a straight upright cross, not a diagonal
// saltire (verified against the real ICS flag design, same precedent as
// the class flags above). Square, unlike the 3:2 prep/class flags.
function xFlagStyle(){
  return {aspectRatio:'1/1', background:'#fff', html:
    '<div style="position:absolute;inset:0 40% 0 40%;background:'+FLAG_BLUE+'"></div>'
    +'<div style="position:absolute;inset:40% 0 40% 0;background:'+FLAG_BLUE+'"></div>'};
}
function renderXFlagGraphic(){
  const el=document.getElementById('startSeqOcsFlag');
  if(!el) return;
  const s=xFlagStyle();
  el.style.aspectRatio=s.aspectRatio;
  el.style.background=s.background;
  el.innerHTML=s.html;
}

// Small flag swatches on the RO's start-setup buttons (roStartPanel) —
// shows the actual flag instead of just naming it, so the RO recognizes
// it rather than having to remember what "Z" or "Tango" looks like.
function renderFlagSelectorSwatches(){
  document.querySelectorAll('#roStartFlagSystemBtns .flag-swatch').forEach(el=>{
    const s=prepFlagStyle(el.closest('button').dataset.val);
    el.style.background=s.background;
    el.style.border=s.border||'';
    el.innerHTML=s.html;
  });
  document.querySelectorAll('#roStartClassFlagBtns .flag-swatch').forEach(el=>{
    const s=classFlagStyle(el.closest('button').dataset.val);
    el.style.aspectRatio=s.aspectRatio;
    el.style.clipPath=s.clipPath;
    el.style.background=s.background;
    el.style.border=s.border||'';
    el.innerHTML=s.html;
  });
}

function _ensureStartSeqAudio(){
  try{
    if(!_startSeqAudioCtx) _startSeqAudioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(_startSeqAudioCtx.state==='suspended') _startSeqAudioCtx.resume();
  }catch(e){}
}

// Synthesized air-horn — three detuned sawtooth layers (fundamental, a close
// detune, and a fifth up) give it the buzzy/brassy beating of a real air horn,
// a fast pitch "spin-up" mimics the horn building pressure, a slow tremolo LFO
// adds the characteristic warble, and a compressor glues the layers together
// without harsh clipping. No external audio file — can't fail to load mid-race.
// isLong should be true only for the one-minute signal — per RRS 26 that's
// the one specified as "one long sound"; warning/preparatory/starting are
// each just "one" (short) sound.
function playStartHorn(isLong){
  try{
    _ensureStartSeqAudio();
    const ctx=_startSeqAudioCtx;
    const now=ctx.currentTime;
    const dur=isLong?1.4:0.9;
    const baseFreq=isLong?349:294;

    const master=ctx.createGain();
    master.gain.setValueAtTime(0,now);
    master.connect(ctx.destination);

    const comp=ctx.createDynamicsCompressor();
    comp.threshold.value=-18; comp.knee.value=12; comp.ratio.value=8;
    comp.attack.value=0.003; comp.release.value=0.15;
    comp.connect(master);

    // Amplitude tremolo — the buzzy "beat" of an air horn
    const tremolo=ctx.createGain();
    tremolo.gain.value=1;
    const lfo=ctx.createOscillator();
    lfo.frequency.value=9;
    const lfoGain=ctx.createGain();
    lfoGain.gain.value=0.18;
    lfo.connect(lfoGain); lfoGain.connect(tremolo.gain);
    tremolo.connect(comp);

    // Gentle lowpass to warm the raw sawtooth edge — raised from 2200 to let
    // more of the brighter harmonics through (was landing too bassy/dull)
    const filter=ctx.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.value=3800;
    filter.Q.value=0.7;
    filter.connect(tremolo);

    [1,1.006,1.5].forEach((mult,i)=>{
      const osc=ctx.createOscillator();
      osc.type='sawtooth';
      const freq=baseFreq*mult;
      osc.frequency.setValueAtTime(freq*0.85,now);
      osc.frequency.exponentialRampToValueAtTime(freq,now+0.08);
      const oscGain=ctx.createGain();
      oscGain.gain.value=i===2?0.35:0.55;
      osc.connect(oscGain); oscGain.connect(filter);
      osc.start(now); osc.stop(now+dur+0.05);
    });
    lfo.start(now); lfo.stop(now+dur+0.05);

    master.gain.linearRampToValueAtTime(0.35,now+0.04);
    master.gain.setValueAtTime(0.35,now+dur-0.08);
    master.gain.linearRampToValueAtTime(0,now+dur);
  }catch(e){}
}

// ── Session logging ──────────────────────────────────────────────
async function sbStartSession(type, boatId, boatName){
  const post=t=>sbFetch('/rest/v1/session_logs',{method:'POST',
    headers:{...SBH,'Prefer':'return=representation'},
    body:JSON.stringify({session_type:t,boat_id:boatId||null,boat_name:boatName||null})});
  let r=await post(type);
  // 'admin' needs migration 077 — before it, the check constraint refuses
  // it (23514), so log the Club Admin as an RO session instead
  if(type==='admin'&&r&&r._err&&/23514|session_type_check/.test(String(r._err))) r=await post('ro');
  return Array.isArray(r)&&r.length?r[0].id:null;
}
async function sbEndSession(sessionId){
  if(!sessionId)return;
  return sbFetch('/rest/v1/session_logs?id=eq.'+sessionId,{method:'PATCH',
    headers:{...SBH,'Prefer':'return=minimal'},
    body:JSON.stringify({logged_out_at:new Date().toISOString()})});
}
async function sbLoadSessionStats(){
  // All sessions, newest first, capped at 500 for stats
  return sbFetch('/rest/v1/session_logs?order=logged_in_at.desc&limit=500');
}

const PROTEST_STATUSES=['Pending','Hearing Scheduled','Upheld','Dismissed','Withdrawn'];

const RRS_RULES={
  'Rule 10':  'On Opposite Tacks — a port-tack boat shall keep clear of a starboard-tack boat.',
  'Rule 11':  'On the Same Tack, Overlapping — when boats are on the same tack and overlapping, a windward boat shall keep clear of a leeward boat.',
  'Rule 12':  'On the Same Tack, Not Overlapping — when boats are on the same tack and not overlapping, a boat clear astern shall keep clear of a boat clear ahead.',
  'Rule 13':  'While Tacking — after a boat passes head to wind, she shall keep clear of other boats until she is on a close-hauled course.',
  'Rule 14':  'Avoiding Contact — a boat shall avoid contact with another boat if reasonably possible.',
  'Rule 15':  'Acquiring Right of Way — when a boat acquires right of way, she shall initially give the other boat room to keep clear.',
  'Rule 16':  'Changing Course — when a right-of-way boat changes course, she shall give the other boat room to keep clear.',
  'Rule 17':  'On the Same Tack; Proper Course — if a boat clear astern becomes overlapped within two of her hull lengths to leeward, she shall not sail above her proper course.',
  'Rule 18':  'Mark-Room — when boats are required to leave a mark on the same side and the first of them reaches the zone, room shall be given to a boat on the inside.',
  'Rule 19':  'Room to Pass an Obstruction — a right-of-way boat may choose the side on which to pass an obstruction; the give-way boat shall keep clear.',
  'Rule 20':  'Room to Tack at an Obstruction — a boat may hail for room to tack when approaching an obstruction.',
  'Rule 21':  'Exoneration: a boat is exonerated if compelled to break a rule by another vessel.',
  'Rule 31':  'Touching a Mark — while racing, a boat shall not touch a starting mark before starting, a mark that begins, bounds or ends the leg of the course, or a finishing mark after finishing.',
  'Rule 42':  'Propulsion — a boat shall compete using only the wind and water to increase, maintain or decrease her speed.',
  'Rule 44':  'Penalties at the Time of an Incident — a boat that may have broken a rule shall take a penalty.',
};

let _loadedProtests=[];

async function printProtest(protestId){
  let p=_loadedProtests.find(x=>String(x.id)===String(protestId));
  if(!p){
    const rows=await sbFetch('/rest/v1/protests?id=eq.'+encodeURIComponent(protestId));
    p=rows&&rows[0];
  }
  if(!p){toast('Protest not found');return;}
  const type=p.type||'protest';
  const protestor=boats.find(b=>b.id===p.protestor_id);
  const protestee=p.protestee_id?boats.find(b=>b.id===p.protestee_id):null;
  const protestorName=p.protestor_id?(protestor?protestor.name:'Unknown'):'Race Committee';
  const protesteeName=p.protestee_id?(protestee?protestee.name:'Unknown'):'Race Committee';
  const filedAt=new Date(p.filed_at).toLocaleString('en-IE',{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
  const rules=(p.rules_broken||[]);
  const ruleRows=rules.map(r=>{
    const m=r.match(/^(Rule \d+)/);
    const desc=m?(RRS_RULES[m[1]]||''):'';
    return `<tr><td style="font-weight:700;white-space:nowrap;padding:5px 10px 5px 0;vertical-align:top;color:#1B3E93">${r}</td><td style="padding:5px 0 5px 10px;color:#333;line-height:1.5">${desc}</td></tr>`;
  }).join('');

  const PRINT_META={
    protest:{
      formTitle:'Protest Form',
      partiesHead:'Parties to the Protest',
      protestorLabel:'Protestor (Boat Filing Protest)',
      protesteeLabel:'Protestee (Boat Protested Against)',
      incidentHead:'Incident Details (RRS Rule 60.3)',
      showRequirements:true,
      rulesHead:'Rules Alleged to Have Been Broken',
      rulesEmpty:'No rules specified',
      rulesFootnote:'Racing Rules of Sailing 2025–2028, World Sailing. The hearing committee will determine which rules, if any, were broken (RRS Rule 63.5).',
      sigLabel:'Protestor Signature',
      docLabel:'Protest',
    },
    redress:{
      formTitle:'Request for Redress',
      partiesHead:'Parties',
      protestorLabel:'Requesting Boat',
      protesteeLabel:'Boat / Committee Concerned',
      incidentHead:'Details of the Incident (RRS Rule 61.2)',
      showRequirements:false,
      rulesHead:'Grounds for Redress (RRS Rule 61.4)',
      rulesEmpty:'No grounds specified',
      rulesFootnote:'Racing Rules of Sailing 2025–2028, World Sailing. RRS Rule 61.4: a request for redress shall identify one of the grounds listed above.',
      sigLabel:'Requesting Boat Signature',
      docLabel:'Redress Request',
    },
    scoring_enquiry:{
      formTitle:'Scoring Enquiry',
      partiesHead:'Parties',
      protestorLabel:'Enquiring Boat',
      protesteeLabel:'Boat Concerned',
      incidentHead:'Details of the Enquiry',
      showRequirements:false,
      rulesHead:'',
      rulesEmpty:'',
      rulesFootnote:'',
      sigLabel:'Enquiring Boat Signature',
      docLabel:'Scoring Enquiry',
    },
    ro_protest:{
      formTitle:'Race Committee Protest',
      partiesHead:'Parties to the Protest',
      protestorLabel:'Protestor',
      protesteeLabel:'Protestee (Boat Protested Against)',
      incidentHead:'Incident Details (RRS Rule 60.3)',
      showRequirements:false,
      rulesHead:'Rules Alleged to Have Been Broken',
      rulesEmpty:'No rules specified',
      rulesFootnote:'Racing Rules of Sailing 2025–2028, World Sailing. The hearing committee will determine which rules, if any, were broken (RRS Rule 63.5).',
      sigLabel:'Protestor Signature',
      docLabel:'Committee Protest',
    },
  }[type];

  const statusColour={
    'Pending':'#c0392b','Hearing Scheduled':'#e67e22',
    'Upheld':'#1B3E93','Dismissed':'#27ae60','Withdrawn':'#888'
  }[p.status]||'#333';

  const html=`<!DOCTYPE html>
<html><head><meta charset="UTF-8">
<title>Protest — ${p.race_name}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Barlow',sans-serif;color:#1a1a2e;padding:32px;max-width:780px;margin:0 auto;font-size:13px;line-height:1.5;}
  h1{font-family:'Barlow Condensed',sans-serif;font-size:1.8rem;font-weight:800;color:#1B3E93;letter-spacing:.04em;text-transform:uppercase;}
  .section{margin-bottom:20px;border:1px solid #dde4f0;border-radius:6px;overflow:hidden;}
  .section-head{background:#1B3E93;color:#fff;font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:6px 12px;}
  .section-body{padding:12px;}
  .field{margin-bottom:10px;}
  .field-label{font-size:.85rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#666;margin-bottom:2px;}
  .field-value{font-size:.95rem;color:#1a1a2e;}
  .two-col{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
  .three-col{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;}
  .status-badge{display:inline-block;padding:3px 12px;border-radius:20px;font-weight:700;font-family:'Barlow Condensed',sans-serif;font-size:.9rem;color:${statusColour};border:2px solid ${statusColour};letter-spacing:.04em;}
  .rrs-ref{font-size:.85rem;color:#555;font-style:italic;margin-top:12px;padding-top:10px;border-top:1px solid #e0e8f5;}
  .check{color:#1B3E93;font-weight:700;}
  .cross{color:#c0392b;font-weight:700;}
  .footer{margin-top:28px;padding-top:14px;border-top:2px solid #1B3E93;display:flex;justify-content:space-between;font-size:.85rem;color:#888;}
  .sig-block{margin-top:28px;display:grid;grid-template-columns:1fr 1fr;gap:32px;}
  .sig-line{border-top:1px solid #333;margin-top:36px;padding-top:4px;font-size:.85rem;color:#666;}
  @media print{body{padding:16px;}@page{margin:15mm;size:A4;}button{display:none;}}
</style>
</head><body>
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px">
    <div>
      <h1>${PRINT_META.formTitle}</h1>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;color:#555;margin-top:2px">
        Racing Rules of Sailing 2025–2028 · World Sailing
      </div>
    </div>
    <div style="text-align:right">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:700;color:#1B3E93">RaceOps Crest</div>
      <div style="font-size:.8rem;color:#888;margin-top:2px">Generated ${new Date().toLocaleString('en-IE')}</div>
      <button onclick="window.print()" style="margin-top:8px;padding:6px 16px;background:#1B3E93;color:#fff;border:none;border-radius:4px;font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;cursor:pointer;letter-spacing:.04em">🖨 Print / Save PDF</button>
    </div>
  </div>

  <!-- Race & Filing Info -->
  <div class="section">
    <div class="section-head">Race &amp; Filing Details</div>
    <div class="section-body three-col">
      <div class="field"><div class="field-label">Race</div><div class="field-value">${p.race_name}</div></div>
      <div class="field"><div class="field-label">Date / Time Filed</div><div class="field-value">${filedAt}</div></div>
      <div class="field"><div class="field-label">Status</div><div class="field-value"><span class="status-badge">${p.status}</span></div></div>
    </div>
  </div>

  <!-- Parties -->
  <div class="section">
    <div class="section-head">${PRINT_META.partiesHead}</div>
    <div class="section-body two-col">
      <div class="field"><div class="field-label">${PRINT_META.protestorLabel}</div><div class="field-value" style="font-size:1.1rem;font-weight:700">${protestorName}</div></div>
      <div class="field"><div class="field-label">${PRINT_META.protesteeLabel}</div><div class="field-value" style="font-size:1.1rem;font-weight:700;color:#c0392b">${protesteeName}</div></div>
    </div>
  </div>

  <!-- Incident -->
  <div class="section">
    <div class="section-head">${PRINT_META.incidentHead}</div>
    <div class="section-body">
      ${(PROTEST_TYPE_META[type]||PROTEST_TYPE_META.protest).showWhereWhen?`<div class="two-col" style="margin-bottom:12px">
        <div class="field"><div class="field-label">Where did the incident occur?</div><div class="field-value">${p.incident_where}</div></div>
        <div class="field"><div class="field-label">Approximate time</div><div class="field-value">${p.incident_time}</div></div>
      </div>`:''}
      <div class="field"><div class="field-label">Description</div>
        <div class="field-value" style="background:#f5f8ff;border:1px solid #dde4f0;border-radius:4px;padding:10px;white-space:pre-wrap;line-height:1.6">${p.description}</div>
      </div>
    </div>
  </div>

  ${PRINT_META.showRequirements?`
  <!-- Protest requirements -->
  <div class="section">
    <div class="section-head">Protest Requirements (RRS Rule 61.1)</div>
    <div class="section-body two-col">
      <div class="field">
        <div class="field-label">Red Flag Displayed</div>
        <div class="field-value">${p.flag_displayed?'<span class="check">✔ Yes — flag displayed at first reasonable opportunity</span>':'<span class="cross">✘ No flag displayed</span>'}</div>
      </div>
      <div class="field">
        <div class="field-label">Protest Hailed</div>
        <div class="field-value">${p.protest_hailed?'<span class="check">✔ Yes — "Protest" hailed at first reasonable opportunity</span>':'<span class="cross">✘ Not hailed</span>'}</div>
      </div>
    </div>
    <div class="rrs-ref">RRS Rule 61.1(a): A boat intending to protest shall hail "Protest" at the first reasonable opportunity and display a red flag at the first reasonable opportunity.</div>
  </div>`:''}

  ${PRINT_META.rulesHead?`
  <!-- Rules/Grounds -->
  <div class="section">
    <div class="section-head">${PRINT_META.rulesHead}</div>
    <div class="section-body">
      ${rules.length?`<table style="width:100%;border-collapse:collapse">${ruleRows}</table>`:`<div style="color:#888;font-style:italic">${PRINT_META.rulesEmpty}</div>`}
      <div class="rrs-ref">${PRINT_META.rulesFootnote}</div>
    </div>
  </div>`:''}

  ${p.ro_notes?`
  <!-- RO Decision -->
  <div class="section">
    <div class="section-head">Race Committee Decision (RRS Rules 63–65)</div>
    <div class="section-body">
      <div class="field"><div class="field-label">Decision</div><div class="field-value"><span class="status-badge">${p.status}</span></div></div>
      <div class="field" style="margin-top:10px"><div class="field-label">Race Officer Notes</div>
        <div class="field-value" style="background:#f5f8ff;border:1px solid #dde4f0;border-radius:4px;padding:10px;white-space:pre-wrap;line-height:1.6">${p.ro_notes}</div>
      </div>
      <div class="rrs-ref">RRS Rule 64: The protest committee shall decide whether a boat that is party to a protest hearing has broken a rule. RRS Rule 65: After a hearing the protest committee shall inform all parties of the decision.</div>
    </div>
  </div>`:''}

  <!-- Signature blocks -->
  <div class="sig-block">
    <div>
      <div style="font-size:.8rem;font-weight:700;color:#666;text-transform:uppercase;letter-spacing:.06em">${PRINT_META.sigLabel}</div>
      <div class="sig-line">${protestorName}</div>
    </div>
    <div>
      <div style="font-size:.8rem;font-weight:700;color:#666;text-transform:uppercase;letter-spacing:.06em">Race Officer Signature</div>
      <div class="sig-line">Race Officer</div>
    </div>
  </div>

  <div class="footer">
    <span>RaceOps Crest · ${PRINT_META.docLabel} #${p.id}</span>
    <span>Racing Rules of Sailing 2025–2028 · World Sailing</span>
  </div>
</body></html>`;

  const blob=new Blob([html],{type:'text/html'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.target='_blank'; a.rel='noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}

// ── Protest type — Protest (RRS 60) / Redress (RRS 61) / Scoring Enquiry ──
// RRS 2025-2028 renumbered Part 5 — Protest Requirements moved from 61 to
// 60.3, Redress moved from 62 to 61, and a new Rule 62 (Support Persons)
// was inserted. See chat 2026-07-23.
let prType='protest';
const PROTEST_TYPE_META={
  protest:{
    title:'🚩 File a Protest',
    sub:'Under RRS Rule 60.3 — must be submitted within 2 hours of the last boat finishing.',
    protesteeLabel:'Boat being protested',
    showProtestee:true,
    protesteeRequired:true,
    showWhereWhen:true,
    descLabel:'Description of incident',
    showFlagHail:true,
    rulesSection:'rules',
    rulesRequired:true,
    submitLabel:'🚩 File Protest',
    filedToast:'🚩 Protest filed successfully',
  },
  redress:{
    title:'⚖ Request Redress',
    sub:'Under RRS Rule 61 — submit within the time limit set by the race committee, or 2 hours after finishing if none is set.',
    protesteeLabel:'Boat / committee concerned (optional)',
    showProtestee:true,
    protesteeRequired:false,
    showWhereWhen:true,
    descLabel:'Description of what happened',
    showFlagHail:false,
    rulesSection:'redress',
    rulesRequired:true,
    submitLabel:'⚖ Request Redress',
    filedToast:'⚖ Redress request filed',
  },
  scoring_enquiry:{
    title:'📊 Scoring Enquiry',
    sub:'Query a suspected results or scoring error — the RO may treat this as a request for redress if a scoring error is confirmed.',
    protesteeLabel:'Boat concerned',
    showProtestee:false,
    protesteeRequired:false,
    showWhereWhen:false,
    descLabel:'Describe the scoring issue',
    showFlagHail:false,
    rulesSection:'none',
    rulesRequired:false,
    submitLabel:'📊 Submit Enquiry',
    filedToast:'📊 Scoring enquiry filed',
  },
  ro_protest:{
    title:'🎌 Race Committee Protest',
    sub:'Under RRS Rule 60.2/60.3 — the race committee may protest a boat directly; no flag or hail is required (RRS Rule 61.1(c)).',
    protesteeLabel:'Boat being protested',
    showProtestee:true,
    protesteeRequired:true,
    showWhereWhen:true,
    descLabel:'Description of incident',
    showFlagHail:false,
    rulesSection:'rules',
    rulesRequired:true,
    submitLabel:'🎌 File Committee Protest',
    filedToast:'🎌 Committee protest filed',
  },
};

function setProtestType(type){
  prType=type;
  const meta=PROTEST_TYPE_META[type];
  document.querySelectorAll('.pr-type-btn').forEach(b=>b.classList.remove('active'));
  const btn=document.getElementById('pr-type-'+type);
  if(btn) btn.classList.add('active');
  document.getElementById('pr-sheet-title').textContent=meta.title;
  document.getElementById('pr-sheet-sub').textContent=meta.sub;
  document.getElementById('pr-protestee-group').style.display=meta.showProtestee?'block':'none';
  document.getElementById('pr-protestee-label').textContent=meta.protesteeLabel;
  document.getElementById('pr-where-when-row').style.display=meta.showWhereWhen?'grid':'none';
  document.getElementById('pr-description-label').textContent=meta.descLabel;
  document.getElementById('pr-flag-hail-row').style.display=meta.showFlagHail?'grid':'none';
  document.getElementById('pr-rules-section').style.display=meta.rulesSection==='rules'?'block':'none';
  document.getElementById('pr-redress-section').style.display=meta.rulesSection==='redress'?'block':'none';
  document.getElementById('pr-submit-btn').textContent=meta.submitLabel;
}

function openProtestSheet(){
  if(!selectedRace){toast('Select a race first');return;}
  _roProtestRace=null;
  const roTypeBtn=document.getElementById('pr-type-ro_protest');
  if(roTypeBtn) roTypeBtn.style.display='none';
  setProtestType('protest');
  const deadlineRow=document.getElementById('pr-deadline-row');
  if(selectedRace.protestDeadline){
    const past=Date.now()>selectedRace.protestDeadline.getTime();
    const when=selectedRace.protestDeadline.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
    deadlineRow.style.display='block';
    deadlineRow.style.color=past?'var(--danger)':'var(--teal)';
    deadlineRow.textContent=past?'⚠ Protest deadline was '+when+' — filing late may require showing good cause':'⏱ Protest deadline: '+when;
  } else {
    deadlineRow.style.display='none';
  }
  const sel=document.getElementById('pr-protestee');
  sel.innerHTML='<option value="">Select boat…</option>';
  boats.filter(b=>b.id!==currentBoat.id).forEach(b=>{
    const o=document.createElement('option');
    o.value=b.id; o.textContent=b.name;
    sel.appendChild(o);
  });
  document.getElementById('pr-where').value='';
  document.getElementById('pr-time').value=new Date().toTimeString().slice(0,5);
  document.getElementById('pr-description').value='';
  document.querySelectorAll('.pr-rule-btn').forEach(b=>{b.classList.remove('active'); delete b.dataset.rule;});
  ['pr-flag','pr-hail'].forEach(id=>{
    document.getElementById(id).style.borderColor='';
    document.getElementById(id).style.background='var(--navy)';
    document.getElementById(id+'-check').innerHTML='';
    document.getElementById(id+'-check').style.borderColor='var(--muted)';
    document.getElementById(id+'-check').style.background='';
  });
  document.getElementById('protestSheet').classList.add('open');
}

// RO/Race Committee protest (RRS 60.2/60.3) — the committee protesting a
// boat directly, rather than a boat protesting another boat. Uses
// _roProtestRace (RO-scoped, see its declaration) instead of selectedRace,
// which is always null in an RO session. The protestee dropdown lists
// every boat with no self-exclusion, since there's no "current boat" for
// the committee to exclude.
function openRoProtestSheet(){
  _roProtestRace=getNextRace();
  if(!_roProtestRace){toast('No race to protest against yet');return;}
  const roTypeBtn=document.getElementById('pr-type-ro_protest');
  if(roTypeBtn) roTypeBtn.style.display='';
  setProtestType('ro_protest');
  const deadlineRow=document.getElementById('pr-deadline-row');
  deadlineRow.style.display='none';
  const sel=document.getElementById('pr-protestee');
  sel.innerHTML='<option value="">Select boat…</option>';
  boats.forEach(b=>{
    const o=document.createElement('option');
    o.value=b.id; o.textContent=b.name;
    sel.appendChild(o);
  });
  document.getElementById('pr-where').value='';
  document.getElementById('pr-time').value=new Date().toTimeString().slice(0,5);
  document.getElementById('pr-description').value='';
  document.querySelectorAll('.pr-rule-btn').forEach(b=>{b.classList.remove('active'); delete b.dataset.rule;});
  document.getElementById('protestSheet').classList.add('open');
}

function toggleProtest(id){
  const el=document.getElementById(id);
  const check=document.getElementById(id+'-check');
  const active=el.dataset.active==='1';
  el.dataset.active=active?'0':'1';
  if(!active){
    el.style.borderColor='var(--success)';
    el.style.background='rgba(45,198,83,.08)';
    check.innerHTML='<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#2dc653" stroke-width="2.5" stroke-linecap="round"><polyline points="2,6 5,9 10,3"/></svg>';
    check.style.borderColor='var(--success)';
    check.style.background='rgba(45,198,83,.15)';
  } else {
    el.style.borderColor='';
    el.style.background='var(--navy)';
    check.innerHTML='';
    check.style.borderColor='var(--muted)';
    check.style.background='';
  }
}

function toggleRule(btn,rule){
  const active=btn.classList.toggle('active');
  if(active) btn.dataset.rule=rule; else delete btn.dataset.rule;
}

async function submitProtest(){
  const meta=PROTEST_TYPE_META[prType];
  const protesteeId=meta.showProtestee?document.getElementById('pr-protestee').value:'';
  const where=meta.showWhereWhen?document.getElementById('pr-where').value.trim():'';
  const time=meta.showWhereWhen?document.getElementById('pr-time').value:'';
  const description=document.getElementById('pr-description').value.trim();
  const flagDisplayed=meta.showFlagHail&&document.getElementById('pr-flag').dataset.active==='1';
  const protestHailed=meta.showFlagHail&&document.getElementById('pr-hail').dataset.active==='1';
  const rulesBroken=Array.from(document.querySelectorAll('.pr-rule-btn.active')).map(b=>b.dataset.rule||b.textContent.trim());

  if(meta.protesteeRequired&&!protesteeId){toast('Select the boat you are protesting');return;}
  if(meta.showWhereWhen&&!where){toast('Enter where the incident occurred');return;}
  if(!description){toast('Describe what happened');return;}
  if(meta.rulesRequired&&rulesBroken.length===0){toast(prType==='redress'?'Select at least one ground for redress':'Select at least one rule');return;}

  const race=prType==='ro_protest'?_roProtestRace:selectedRace;
  const result=await sbSaveProtest({
    type:prType,
    race_name:race.label,
    race_date:race.date.toISOString().split('T')[0],
    protestor_id:prType==='ro_protest'?null:currentBoat.id,
    protestee_id:protesteeId||null,
    incident_where:where,
    incident_time:time,
    flag_displayed:flagDisplayed,
    protest_hailed:protestHailed,
    rules_broken:rulesBroken,
    description,
    status:'Pending'
  });

  if(result&&result._err){
    toast('⚠ Could not file — '+result._err.slice(0,60));
    return;
  }
  // Informational heads-up only — this is NOT the formal RRS 60.2 notice
  // (that happens on the water, hail + red flag) but it's the first moment
  // the protestee's phone can plausibly know before opening the app.
  if(protesteeId) notifyPush('protest_filed',{boatIds:[protesteeId],boatName:prType==='ro_protest'?'Race Committee':currentBoat.name,raceLabel:race.label});
  // ...and the RO always, unless the RO filed it
  if(prType!=='ro_protest') notifyPush('protest_filed_ro',{boatName:currentBoat.name,
    protesteeName:protesteeId?((boats.find(b=>b.id===protesteeId)||{}).name||''):'',
    kind:({protest:'Protest',redress:'Redress request',scoring_enquiry:'Scoring enquiry'})[prType]||'Protest',raceLabel:race.label});
  closeSheet('protestSheet');
  toast(meta.filedToast);
}

// Which tab the RO's Protests panel is showing — skippers never see
// archived protests at all (their own "no longer relevant" filed
// protests aren't useful to keep surfacing), so this only matters for RO.
let _protestView='active';
function setProtestView(view){
  _protestView=view;
  const tabActive=document.getElementById('protestTabActive'), tabArchived=document.getElementById('protestTabArchived');
  if(tabActive) tabActive.classList.toggle('active',view==='active');
  if(tabArchived) tabArchived.classList.toggle('active',view==='archived');
  loadProtests();
}

async function loadProtests(){
  const list=document.getElementById('protestList');
  if(!list)return;
  list.innerHTML='<div style="color:var(--muted);font-size:.82rem;padding:8px">Loading…</div>';
  const showingArchived=isRO&&_protestView==='archived';

  // RO sees all protests across all races (scoped by the Active/Archived
  // toggle); skipper always sees just their current race's active protests.
  const protests=await sbLoadProtests(isRO?null:nextRace?.label, isRO?showingArchived:false);
  // The dashboard badge/count is always the ACTIVE total, regardless of
  // which tab is currently open — don't let browsing Archived make it
  // look like outstanding protests disappeared.
  if(!showingArchived){
    roDashProtestsCount=protests.length;
    updateROChips(roDashRegsCount,roDashProtestsCount,roDashCoursePublished);
  }
  if(!protests.length){
    const emptyMsg=showingArchived?'No archived protests':(isRO?'No protests filed yet':'No protests filed for this race');
    list.innerHTML='<div class="empty-state" style="padding:16px"><div class="icon">🚩</div><div>'+emptyMsg+'</div></div>';
    return;
  }

  _loadedProtests=protests;
  const typeLabel={protest:'🚩 Protest',redress:'⚖ Redress',scoring_enquiry:'📊 Scoring Enquiry',ro_protest:'🎌 Committee Protest'};
  // Same on/off switch loadRaceTracker()'s own tile uses — no point offering
  // "View Track" on a club that's never opted into GPS tracking at all.
  const _ptf=(clubSettings&&clubSettings.features)||{};
  const trackerFeatureOn=_ptf.raceTracker!==undefined?_ptf.raceTracker:FEAT_DEFAULTS.raceTracker;
  list.innerHTML=protests.map(p=>{
    const type=p.type||'protest';
    const protestor=boats.find(b=>b.id===p.protestor_id);
    const protestee=p.protestee_id?boats.find(b=>b.id===p.protestee_id):null;
    const protestorLabel=p.protestor_id?(protestor?protestor.name:'Unknown'):'Race Committee';
    const protesteeLabel=p.protestee_id?(protestee?protestee.name:'Unknown'):'Race Committee';
    const filedAt=new Date(p.filed_at).toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
    const filedDate=new Date(p.filed_at).toLocaleDateString('en-IE',{day:'numeric',month:'short',timeZone:'Europe/Dublin'});
    const rules=(p.rules_broken||[]).join(', ');
    const statusOpts=PROTEST_STATUSES.map(s=>
      `<option value="${s}"${p.status===s?' selected':''}>${s}</option>`).join('');
    const waMsg=`Hi — regarding the ${typeLabel[type]||typeLabel.protest} filed for ${p.race_name}, please check the RaceOps app for details.`;
    const protestorWa=isRO&&protestor&&protestor.whatsapp?waLink(protestor.whatsapp,waMsg):'';
    const protesteeWa=isRO&&protestee&&protestee.whatsapp?waLink(protestee.whatsapp,waMsg):'';
    const waBtn=(url,title)=>url?`<a href="${url}" target="_blank" rel="noopener" title="${title} via WhatsApp"
      style="color:#25d366;text-decoration:none;font-size:.85rem;margin-left:4px">💬</a>`:'';
    return`<div class="protest-card status-${p.status.toLowerCase().replace(' ','-')}" data-protest-id="${p.id}">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <div>
          <span class="protest-type-badge" style="margin-right:6px">${typeLabel[type]||typeLabel.protest}</span>
          <span style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:.95rem">${protestorLabel}</span>${waBtn(protestorWa,'Message '+protestorLabel)}
          <span style="color:var(--muted);font-size:.8rem"> → </span>
          <span style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:.95rem;color:var(--danger)">${protesteeLabel}</span>${waBtn(protesteeWa,'Message '+protesteeLabel)}
        </div>
        <div style="display:flex;align-items:center;gap:6px">
          <span class="protest-status ${p.status}">${p.status}</span>
          ${trackerFeatureOn&&(PROTEST_TYPE_META[type]||PROTEST_TYPE_META.protest).showWhereWhen?`<button onclick="viewProtestTrack('${p.id}')" title="View GPS track around the incident"
            style="background:transparent;border:1px solid var(--border);border-radius:6px;color:var(--muted);
            font-size:.8rem;padding:3px 7px;cursor:pointer;line-height:1">📍</button>`:''}
          <button onclick="printProtest('${p.id}')" title="Print / PDF"
            style="background:transparent;border:1px solid var(--border);border-radius:6px;color:var(--muted);
            font-size:.8rem;padding:3px 7px;cursor:pointer;line-height:1">🖨</button>
          ${isRO&&SCHEMA_HAS_PROTEST_ARCHIVE?(p.archived_at
            ?`<button onclick="unarchiveProtest('${p.id}')" title="Restore to active"
                style="background:transparent;border:1px solid var(--border);border-radius:6px;color:var(--teal);
                font-size:.8rem;padding:3px 7px;cursor:pointer;line-height:1">♻️</button>`
            :(PROTEST_DECISION_STATUSES.includes(p.status)
              ?`<button onclick="archiveProtest('${p.id}')" title="Archive — decided and no longer relevant"
                  style="background:transparent;border:1px solid var(--border);border-radius:6px;color:var(--muted);
                  font-size:.8rem;padding:3px 7px;cursor:pointer;line-height:1">🗄</button>`
              :'')):''}
          <button onclick="deleteProtest('${p.id}')" title="Delete protest"
            style="background:transparent;border:1px solid var(--border);border-radius:6px;color:var(--muted);
            font-size:.8rem;padding:3px 7px;cursor:pointer;line-height:1">🗑</button>
        </div>
      </div>
      ${isRO?`<div style="font-size:.85rem;color:var(--teal);font-weight:700;margin-bottom:6px">${p.race_name} · ${filedDate}</div>`:''}
      <div style="font-size:.85rem;color:var(--muted);margin-bottom:6px">${(PROTEST_TYPE_META[type]||PROTEST_TYPE_META.protest).showWhereWhen?`📍 ${p.incident_where} · ⏱ ${p.incident_time} · `:''}Filed ${filedAt}</div>
      ${(PROTEST_TYPE_META[type]||PROTEST_TYPE_META.protest).showFlagHail?`<div style="font-size:.85rem;color:var(--muted);margin-bottom:6px">${p.flag_displayed?'🚩 Flag displayed':'⚠ No flag'} · ${p.protest_hailed?'📣 Hailed':'⚠ Not hailed'}</div>`:''}
      <div style="font-size:.85rem;color:var(--teal);margin-bottom:8px">${rules}</div>
      <div style="font-size:.82rem;color:var(--white);margin-bottom:12px;line-height:1.4">${p.description}</div>
      ${p.hearing_at?`<div style="font-size:.85rem;color:var(--white);background:rgba(0,174,239,.08);border:1px solid rgba(0,174,239,.25);border-radius:8px;padding:7px 10px;margin-bottom:10px">⚖ Hearing: ${new Date(p.hearing_at).toLocaleString('en-IE',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}${p.hearing_location?' · '+p.hearing_location:''}</div>`:''}
      ${isRO&&type==='protest'&&p.protestee_id?`
      <div style="border-top:1px solid var(--border);padding-top:10px;margin-bottom:10px">
        <div style="font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px">Arbitration (Appendix T)</div>
        <select onchange="updateProtestArbitration('${p.id}',this.value)"
          style="width:100%;background:var(--navy-input);border:1px solid var(--border);border-radius:8px;
          color:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;
          padding:7px 10px;outline:none;${p.arbitration_status!=='none'?'margin-bottom:6px':''}">${ARBITRATION_OPTS.map(o=>
          `<option value="${o.value}"${(p.arbitration_status||'none')===o.value?' selected':''}>${o.label}</option>`).join('')}</select>
        ${p.arbitration_status&&p.arbitration_status!=='none'?`<textarea placeholder="Arbitration notes…" onchange="updateProtestArbitrationNotes('${p.id}',this.value)"
          style="width:100%;background:var(--navy-input);border:1px solid var(--border);border-radius:8px;
          color:var(--white);font-family:'Barlow',sans-serif;font-size:.8rem;padding:7px 8px;
          outline:none;box-sizing:border-box;resize:none;height:44px;line-height:1.4">${p.arbitration_notes||''}</textarea>`:''}
      </div>`:''}
      <div style="border-top:1px solid var(--border);padding-top:10px">
        <div style="font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px">RO Decision</div>
        <select onchange="updateProtestStatus('${p.id}',this.value)"
          style="width:100%;background:var(--navy-input);border:1px solid var(--border);border-radius:8px;
          color:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:.88rem;font-weight:700;
          padding:7px 10px;outline:none;margin-bottom:8px">${statusOpts}</select>
        ${p.status==='Hearing Scheduled'?`<div style="margin-bottom:8px">
          <div style="font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px">Hearing — time &amp; place (RRS 63.1)</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">
            <input type="datetime-local" id="ph-when-${p.id}" value="${p.hearing_at?toLocalDatetimeValue(new Date(p.hearing_at)):''}"
              style="background:var(--navy-input);border:1px solid var(--border);border-radius:8px;color:var(--white);
              font-family:'Barlow',sans-serif;font-size:.82rem;padding:7px 8px;outline:none;color-scheme:dark">
            <input type="text" id="ph-loc-${p.id}" placeholder="Location" value="${escHtml(p.hearing_location||'')}"
              style="background:var(--navy-input);border:1px solid var(--border);border-radius:8px;color:var(--white);
              font-family:'Barlow',sans-serif;font-size:.82rem;padding:7px 8px;outline:none">
          </div>
          <button onclick="saveProtestHearing('${p.id}')"
            style="width:100%;padding:7px;background:rgba(0,174,239,.12);border:1px solid rgba(0,174,239,.35);
            border-radius:8px;color:var(--teal);font-family:'Barlow Condensed',sans-serif;font-weight:700;
            font-size:.8rem;cursor:pointer">📣 Save &amp; Notify Parties</button>
        </div>`:''}
        <textarea placeholder="RO notes…" onchange="updateProtestNotes('${p.id}',this.value)"
          style="width:100%;background:var(--navy-input);border:1px solid var(--border);border-radius:8px;
          color:var(--white);font-family:'Barlow',sans-serif;font-size:.82rem;padding:8px 10px;
          outline:none;box-sizing:border-box;resize:none;height:56px;line-height:1.4"
          >${p.ro_notes||''}</textarea>
      </div>
    </div>`;
  }).join('');
}

// A filed protest's incident_time is a plain "HH:MM" string (the <input
// type="time"> value at filing, see submitProtest()) paired with race_date
// (a date-only column) — not a real timestamp. It's captured correctly at
// filing (whoever files a protest is physically at the club, so their
// browser's local time genuinely IS Dublin time) — but resolving it back
// to a real instant must use dublinInstant(), not another local-time
// construction: whoever later opens this protest to review the track
// (viewProtestTrack()) may not be in Ireland at all, and their OWN local
// time has nothing to do with when the incident actually happened. Same
// bug, same fix, as loadRaceSchedule()'s race times — see dublinInstant().
// Returns null (not a guess) when there's nothing usable to parse — redress/
// scoring-enquiry protests never collect this field at all (see
// PROTEST_TYPE_META.showWhereWhen), and viewProtestTrack() below treats null
// as "open the full replay, un-seeked" rather than failing outright.
function _parseProtestIncidentMs(p){
  if(!p.race_date||!p.incident_time) return null;
  const m=/^(\d{1,2}):(\d{2})$/.exec(String(p.incident_time).trim());
  if(!m) return null;
  const ms=dublinInstant(p.race_date,+m[1],+m[2]).getTime();
  return isNaN(ms)?null:ms;
}

// Jump from a filed protest straight to the Race Tracker replay, seeked to
// the incident time and with the protestor's marker popped open — the RO
// (or either party, in a hearing) shouldn't have to separately open the
// tracker, re-pick the race, and manually scrub to roughly the right minute.
// Matches the protest up to a race by (label, date) rather than an id — this
// app's protests table has no race_id FK (see schema.sql), just the same
// race_name/race_date pair raceKey() would derive an id from.
//
// selectedRace is a global the app reuses for "whichever race is currently
// on screen" — loadRaceTracker() and loadReplayData() both read it (falling
// back to nextRace) rather than taking a race as a parameter. It's swapped
// to the protest's race only long enough for both of those to do their one-
// time read, then restored, so this doesn't leave the RO's dashboard/course
// builder pointed at a different race afterward.
async function viewProtestTrack(protestId){
  const p=_loadedProtests.find(x=>String(x.id)===String(protestId));
  if(!p) return;
  const race=allRaces.find(r=>r.label===p.race_name&&dayDateStr(r.date)===p.race_date);
  if(!race){ toast('⚠ Could not find that race to replay — it may be from a previous season'); return; }
  const prevSelected=selectedRace;
  selectedRace=race;
  openPanel('raceTrackerPanel');
  await loadRaceTracker(); // opens in live mode first, same as every other entry into this panel
  // Switch into replay ourselves rather than via setTrackerMode('replay') —
  // that fires loadReplayData() without awaiting it, and this needs to wait
  // for it to finish (still reading `selectedRace`) before restoring it.
  _trackerMode='replay';
  updateTrackerModeButtons();
  pauseReplay();
  Object.values(_trackerMarkers).forEach(m=>_trackerMap.removeLayer(m));
  _trackerMarkers={};
  clearReplayTrails();
  if(_trackerPollTimer){ clearInterval(_trackerPollTimer); _trackerPollTimer=null; }
  await loadReplayData();
  selectedRace=prevSelected;
  if(!_replayData){ toast('No tracked positions for that race'); return; }
  const incidentMs=_parseProtestIncidentMs(p);
  if(incidentMs!=null) seekReplay(Math.max(0,incidentMs-_replayStart));
  const marker=_trackerMarkers[p.protestor_id];
  if(marker) marker.openPopup();
  const protestorName=(boats.find(b=>b.id===p.protestor_id)||{}).name||'that boat';
  toast(incidentMs!=null?'📍 '+protestorName+'\'s track, around the reported incident time':'📍 '+protestorName+'\'s track — scrub to the incident manually');
}

// Statuses that represent the hearing committee having actually decided
// something (RRS Rule 63.6 — committee must promptly inform parties of the
// decision) vs. still-pending states that don't warrant a "decision" push.
const PROTEST_DECISION_STATUSES=['Upheld','Dismissed','Withdrawn'];
async function updateProtestStatus(id,status){
  const r=await sbUpdateProtest(id,{status});
  if(r===null){ toast('⚠ Could not update status'); return; }
  toast('✅ Status updated');
  if(PROTEST_DECISION_STATUSES.includes(status)){
    const p=_loadedProtests.find(x=>String(x.id)===String(id));
    const boatIds=p?[p.protestor_id,p.protestee_id].filter(Boolean):[];
    if(boatIds.length) notifyPush('protest_decision',{boatIds,status});
  }
  // Reload rather than a light DOM patch — the hearing-scheduling block
  // only appears for "Hearing Scheduled", so the card shape itself changes.
  loadProtests();
}
async function updateProtestNotes(id,notes){
  await sbUpdateProtest(id,{ro_notes:notes});
}

function toLocalDatetimeValue(d){
  // Format for <input type="datetime-local">'s value attribute, in local
  // time (that input has no timezone of its own — the browser always means
  // "local" — so this must NOT go through toISOString(), which is UTC).
  const pad=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
}
async function saveProtestHearing(id){
  const whenVal=document.getElementById('ph-when-'+id).value;
  const loc=document.getElementById('ph-loc-'+id).value.trim();
  if(!whenVal){ toast('Set a date/time first'); return; }
  const hearingAt=new Date(whenVal).toISOString();
  const r=await sbUpdateProtest(id,{hearing_at:hearingAt,hearing_location:loc});
  if(r===null){ toast('⚠ Could not save hearing details'); return; }
  const p=_loadedProtests.find(x=>String(x.id)===String(id));
  const boatIds=p?[p.protestor_id,p.protestee_id].filter(Boolean):[];
  if(boatIds.length){
    notifyPush('protest_hearing_scheduled',{boatIds,hearingAt,hearingLocation:loc});
  }
  toast('✅ Hearing saved — parties notified');
  if(p){ p.hearing_at=hearingAt; p.hearing_location=loc; }
}

// ── Arbitration (RRS Appendix T) — a lighter pre-hearing step the RO can
// offer for two-boat protests before scheduling a full hearing. This app
// doesn't compute the arbitrator's opinion or scoring penalties — it just
// gives the RO a structured place to log that the step happened and its
// outcome, which was the actual gap flagged (a National Race Officer
// reviewing the app, 2026-07-23): encouraging arbitration as a first step.
const ARBITRATION_OPTS=[
  {value:'none',              label:'Not offered'},
  {value:'offered',           label:'Offered — awaiting outcome'},
  {value:'penalty_accepted',  label:'✅ Penalty accepted (Appendix T4)'},
  {value:'withdrawn',         label:'✅ Protest withdrawn'},
  {value:'proceeding',        label:'→ Proceeding to full hearing'},
];
async function updateProtestArbitration(id,status){
  const r=await sbUpdateProtest(id,{arbitration_status:status});
  if(r===null){ toast('⚠ Could not update arbitration status'); return; }
  toast('✅ Arbitration status updated');
  loadProtests(); // notes field's visibility depends on status — simplest to re-render
}
async function updateProtestArbitrationNotes(id,notes){
  await sbUpdateProtest(id,{arbitration_notes:notes});
}

function waLink(number,text){
  const digits=(number||'').replace(/[^0-9]/g,'');
  if(!digits) return '';
  return 'https://wa.me/'+digits+(text?'?text='+encodeURIComponent(text):'');
}
async function deleteProtest(id){
  if(!confirm('Delete this protest? This cannot be undone.'))return;
  const r=await sbDeleteProtest(id);
  if(!r||r._err){ toast('⚠ Could not delete protest'+(r&&r._err?': '+r._err.slice(0,50):'')); return; }
  // r is the array of deleted rows — if empty, RLS silently blocked the delete
  if(Array.isArray(r)&&r.length===0){ toast('⚠ Delete blocked — check RLS policy on protests table'); return; }
  // Remove card from DOM immediately
  const card=document.querySelector(`.protest-card[data-protest-id="${id}"]`);
  if(card) card.remove();
  roDashProtestsCount=Math.max(0,roDashProtestsCount-1);
  updateROChips(roDashRegsCount,roDashProtestsCount,roDashCoursePublished);
  const list=document.getElementById('protestList');
  if(list&&!list.querySelector('.protest-card')){
    list.innerHTML='<div class="empty-state" style="padding:16px"><div class="icon">🚩</div><div>No protests filed for this race</div></div>';
  }
  toast('Protest deleted');
}

// Archive/restore — the soft alternative to deleteProtest(), same "don't
// destroy history, just get it out of the way" pattern this app already
// uses for races (deactivate, never hard-delete). A protest can only be
// archived once it's reached a decision (PROTEST_DECISION_STATUSES) —
// the button itself is hidden otherwise, but the guard is repeated here
// since nothing stops a stale/cached button from firing regardless.
async function archiveProtest(id){
  const p=_loadedProtests.find(x=>String(x.id)===String(id));
  if(p&&!PROTEST_DECISION_STATUSES.includes(p.status)){
    toast('⚠ Only decided protests (Upheld/Dismissed/Withdrawn) can be archived');
    return;
  }
  const r=await sbUpdateProtest(id,{archived_at:new Date().toISOString()});
  if(r===null){ toast('⚠ Could not archive protest'); return; }
  toast('Protest archived');
  loadProtests();
}
async function unarchiveProtest(id){
  const r=await sbUpdateProtest(id,{archived_at:null});
  if(r===null){ toast('⚠ Could not restore protest'); return; }
  toast('Protest restored to active');
  loadProtests();
}

// ═══════════════════════════════════════════════════════════════
// BACK BUTTON — keep Android hardware/gesture back inside the app
// ═══════════════════════════════════════════════════════════════
(function(){
  const SKIP_IDS = new Set(['pinOverlay','changePinOverlay']);
  let _depth = 0;

  // Baseline entry — the very first back press fires popstate instead of exiting
  history.pushState({gbsc:_depth}, '');

  // Push a history entry each time a panel or sheet opens, so each
  // back press maps 1:1 to closing one layer of UI.
  const obs = new MutationObserver(mutations => {
    for(const m of mutations){
      if(m.attributeName !== 'class') continue;
      const el = m.target;
      if(!el.matches('.overlay,.panel-overlay')) continue;
      if(SKIP_IDS.has(el.id)) continue;
      const hadOpen = (m.oldValue||'').split(/\s+/).includes('open');
      const hasOpen = el.classList.contains('open');
      if(hasOpen && !hadOpen){
        _depth++;
        history.pushState({gbsc:_depth, id:el.id}, '');
      }
    }
  });
  obs.observe(document.body, {subtree:true, attributes:true, attributeOldValue:true, attributeFilter:['class']});

  window.addEventListener('popstate', () => {
    // Always re-push — belt-and-suspenders so the stack never runs dry
    // even if MutationObserver and actual open-state drift slightly.
    _depth++;
    history.pushState({gbsc:_depth}, '');

    // Dynamic QR overlays
    const qr = document.getElementById('_stripeQROverlay');
    if(qr){ qr.remove(); return; }

    // Bottom sheets (.overlay.open) — skip pin overlays
    const sheets = [...document.querySelectorAll('.overlay.open')].filter(el=>!SKIP_IDS.has(el.id));
    if(sheets.length){
      const top = sheets[sheets.length-1];
      top.classList.remove('open');
      if(top.id==='collectSheet'||top.id==='pnSheet') renderCrew();
      return;
    }

    // Full-screen panels (.panel-overlay.open)
    const panels = [...document.querySelectorAll('.panel-overlay.open')];
    if(panels.length){
      const top = panels[panels.length-1];
      top.classList.remove('open');
      setTimeout(()=>{top.style.display='none';}, 300);
      return;
    }

    // Nothing open — back pressed from the home screen
    if(currentBoat||isRO) showLogoutConfirm();
    // Guest: silently swallowed — re-push above keeps the app alive
  });

  // Mobile browsers can restore the whole page from the back-forward cache
  // (bfcache) on a back/forward navigation — a frozen DOM/JS snapshot, with
  // no script re-execution. If a feature flag, RO PIN, or course changed
  // server-side while this tab was backgrounded, the restored snapshot
  // shows the old state (e.g. a tile that was toggled on afterward stays
  // hidden). pageshow with event.persisted=true fires specifically for a
  // bfcache restore — re-pull settings so the DOM reflects current reality.
  window.addEventListener('pageshow', (e) => {
    if(e.persisted) loadClubSettings();
  });
})();

function showLogoutConfirm(){
  document.getElementById('logoutConfirmSheet').classList.add('open');
}
function closeLogoutConfirm(){
  document.getElementById('logoutConfirmSheet').classList.remove('open');
}
function confirmLogout(){
  closeLogoutConfirm();
  switchBoat(); // returns to guest/home view
}

// ═══════════════════════════════════════════════════════════════
// ── Start Timer integration ───────────────────────────────────────────────
// Launches "Voice Sail Start Timer" by Egor Leonenko.
// Android: Intent URL with known package name — reliable launch or Play Store.
// iOS:     Try custom URL scheme; if app not installed, visibilitychange
//          detection bounces to App Store after 1.5s.
// URL scheme 'starttimer://' is an educated guess — confirm with developer
// at support@starttimerapp.com and update ST_IOS_SCHEME if different.
const ST_IOS_SCHEME   = 'starttimer://';
const ST_IOS_STORE    = 'https://apps.apple.com/app/id1492557181';
const ST_ANDROID_INTENT = 'intent://open#Intent;scheme=starttimer;package=info.leonenko.starttimer;S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dinfo.leonenko.starttimer;end';

function openStartTimer(){
  const ua = navigator.userAgent;
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);

  if(isAndroid){
    // Intent URL: Chrome launches the app if installed, Play Store if not
    window.location.href = ST_ANDROID_INTENT;
    return;
  }

  if(isIOS){
    // Attempt to open via URL scheme; if page stays visible after 1.5s
    // the app isn't installed — redirect to App Store instead
    const t = Date.now();
    window.location.href = ST_IOS_SCHEME;
    setTimeout(()=>{
      // If we're still here and the page wasn't hidden, scheme didn't work
      if(Date.now() - t < 2000) window.location.href = ST_IOS_STORE;
    }, 1500);
    return;
  }

  // Desktop / unknown — open the website
  window.open('https://starttimerapp.com', '_blank');
}

// ═══════════════════════════════════════════════════════════════
// FINISH RECORDING — offline-first finish capture, exports CSV for HalSail
// ═══════════════════════════════════════════════════════════════
// HalSail's own phone UI requires a live connection and a long-press per
// boat — unusable with no signal at the finish line, and easy to fat-finger.
// This records locally (survives reload/offline) and exports a CSV matching
// HalSail's documented import format (Sail No / Finish / Status / Notes,
// title row, stops at the first blank Sail No) for upload once back in range.
let _finishRecordRace=null;
let _finishRecordBoats=[];
let _finishRecords={}; // boatId -> {sailNumber, name, time:'HH:MM:SS'|null, status:'', auto:bool}
let _autoFinishes={}; // boatId -> 'HH:MM:SS' — from race_finishes, refreshed each panel open; not persisted itself
const FINISH_STATUSES=['OCS','RET','DNF','DSQ','DNS'];

function _finishRecordKey(race){
  // Namespaced by club slug — localStorage is shared across ?club= variants
  // on this one origin, and finish data must never leak between clubs.
  return 'finishRecord_'+(_C.slug||'club')+'_'+raceKey(race);
}

// A race synced from Sail Scoring (ss-sync.js) with no boats registered in
// the app records against its series' Sail Scoring entry list instead, so
// each boat goes to the scorer as its entry. The list is kept on the phone:
// opened once ashore, the panel still works out of range.
function _ssFlCacheKey(){ return 'ssFinishCache_'+(_C.slug||'club'); }
function _ssFlCache(){ try{ return JSON.parse(localStorage.getItem(_ssFlCacheKey())||'{}')||{}; }catch(e){ return {}; } }
function _ssFlCacheSet(c){ try{ localStorage.setItem(_ssFlCacheKey(),JSON.stringify(c)); }catch(e){} }
// The Finish Line's roster for a race synced from Sail Scoring. Sail
// Scoring's entry list is the master — it's who the scorer can score — and
// RaceOps registrations order it:
//   registered  entries that also registered for this race in RaceOps
//               (matched by sail number, then boat name): listed first
//   other       entries that didn't register: folded away below, so a
//               boat that turns up unregistered can still be recorded
//   unentered   RaceOps registrations with no Sail Scoring entry:
//               flagged, still recordable, sent by sail number for the
//               scorer to add
// A boat that is a RaceOps boat keeps its RaceOps id, so auto-detected
// finishes and anything already recorded line up; an entry with no
// RaceOps boat is "ss:<entry id>".
function _ssCombinedRoster(entries,registered){
  const sk=v=>String(v||'').replace(/[^a-z0-9]/gi,'').toUpperCase();
  const fleetOf=e=>(e.fleets&&e.fleets[0])||'';
  const used=new Set();
  const entryFor=b=>{
    const s=sk(b.sailNumber), n=normBoatName(b.name);
    return (s&&entries.find(e=>!used.has(e.id)&&sk(e.sailNumber)===s))
      ||(n&&entries.find(e=>!used.has(e.id)&&normBoatName(e.boatName)===n))||null;
  };
  const out=[];
  registered.forEach(b=>{
    const e=entryFor(b);
    if(e){ used.add(e.id); out.push({...b,ssCompetitorId:e.id,ssFleet:fleetOf(e),group:'registered'}); }
    else out.push({...b,group:'unentered'});
  });
  entries.forEach(e=>{
    if(used.has(e.id)) return;
    const s=sk(e.sailNumber), n=normBoatName(e.boatName);
    const b=boats.find(x=>(s&&sk(x.sailNumber)===s)||(!sk(x.sailNumber)&&n&&normBoatName(x.name)===n));
    out.push({id:b?b.id:'ss:'+e.id,name:e.boatName||(b&&b.name)||e.sailNumber||'Entry',sailNumber:e.sailNumber||'',
      ssCompetitorId:e.id,ssFleet:fleetOf(e),group:'other'});
  });
  return out;
}
let _ssOthersOpen=false; // "Others in the series" folded open, kept across re-renders

async function _ssFinishEntries(seriesId){
  const {status,body}=await _ssRoCall('entries',{seriesId});
  const c=_ssFlCache(); c.entries=c.entries||{};
  if(status===200){ c.entries[seriesId]=body.entries||[]; _ssFlCacheSet(c); return c.entries[seriesId]; }
  return c.entries[seriesId]||null;
}
function _loadFinishRecords(race){
  try{
    const raw=localStorage.getItem(_finishRecordKey(race));
    return raw?JSON.parse(raw):{};
  }catch(e){ return {}; }
}
function _saveFinishRecords(){
  if(!_finishRecordRace) return;
  try{ localStorage.setItem(_finishRecordKey(_finishRecordRace),JSON.stringify(_finishRecords)); }catch(e){}
  updateFinishRecordTile();
  if(document.getElementById('ssFinishSend')?.style.display==='block') renderSsFinishSend(); // "changed since last send"
}

let _autoFinishPollTimer=null;
function stopAutoFinishPolling(){
  if(_autoFinishPollTimer){ clearInterval(_autoFinishPollTimer); _autoFinishPollTimer=null; }
}
// Same index-based <select> pattern as Course Builder's/Registrations'
// race pickers. Shown whenever there's more than one race in the season
// (not just same-day siblings) — lets the RO pull up any race's finish
// list, matching the other two pickers' own scope.
function populateRoFinishRaceSelect(){
  const row=document.getElementById('roFinishRaceRow');
  const sel=document.getElementById('roFinishRaceSelect');
  if(!row||!sel) return;
  row.style.display=allRaces.length>1?'flex':'none';
  sel.innerHTML='';
  allRaces.forEach((r,i)=>{
    const o=document.createElement('option');
    o.value=i;
    o.textContent=r.date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'})+' '+
      r.date.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'})+' · '+r.label;
    sel.appendChild(o);
  });
  const defaultRace=_finishRecordRace||selectedRace||nextRace||allRaces[0];
  const defaultIdx=defaultRace?allRaces.indexOf(defaultRace):-1;
  if(defaultIdx>=0){
    sel.value=defaultIdx;
    onRoFinishRaceSelect(sel,true);
  }
}
async function onRoFinishRaceSelect(el,silent){
  const i=parseInt(el.value,10); if(isNaN(i)||!allRaces[i]) return;
  _finishRecordRace=allRaces[i];
  await _loadFinishRecordDataForRace();
  if(!silent) toast('Recording finishes for '+_finishRecordRace.label);
}
// Extracted from openFinishRecordPanel() so a race switch (onRoFinishRaceSelect)
// can re-run the exact same load, not a hand-duplicated copy of it. Already
// calls stopAutoFinishPolling() before conditionally starting a new poll —
// that ordering is what stops two 20s auto-finish polls from ever running
// concurrently across a race switch, not just across a fresh open.
async function _loadFinishRecordDataForRace(){
  const nameEl=document.getElementById('finishRecordRaceName');
  if(nameEl) nameEl.textContent=_finishRecordRace?_finishRecordRace.label:'No upcoming race';
  if(!_finishRecordRace){
    document.getElementById('finishRecordList').innerHTML='<div class="empty-state" style="padding:16px"><div class="icon">🏁</div><div>No race scheduled</div></div>';
    stopAutoFinishPolling();
    return;
  }
  _finishRecords=_loadFinishRecords(_finishRecordRace);
  _ssGunRows.date=null; // re-read the start sequence's guns
  const list=document.getElementById('finishRecordList');
  list.innerHTML='<div style="text-align:center;padding:16px;color:var(--muted);font-size:.85rem">Loading registered boats…</div>';
  const race=_finishRecordRace;
  const regs=await sbLoadRegistrations(race);
  const regIds=new Set((regs||[]).map(r=>r.boat_id));
  const registered=boats.filter(b=>regIds.has(b.id));
  _finishRecordBoats=registered;
  if(race.ssSeriesId&&isRO&&ssResultsSource()==='sailscoring'){
    // A race synced from Sail Scoring: its series' entry list there is the
    // roster (who can be scored), with RaceOps registrations deciding who
    // comes first (_ssCombinedRoster)
    list.innerHTML='<div style="text-align:center;padding:16px;color:var(--muted);font-size:.85rem">Loading the entry list from Sail Scoring…</div>';
    const entries=await _ssFinishEntries(race.ssSeriesId);
    if(_finishRecordRace!==race) return; // switched race meanwhile
    if(entries) _finishRecordBoats=_ssCombinedRoster(entries,registered);
  }
  _finishRecordBoats.sort((a,b)=>a.name.localeCompare(b.name));
  _finishRecordBoats.forEach(b=>{
    if(!_finishRecords[b.id]) _finishRecords[b.id]={sailNumber:b.sailNumber||'',name:b.name,time:null,status:''};
  });
  await refreshAutoFinishes();
  renderFinishRecordList();
  renderSsFinishSend();
  stopAutoFinishPolling();
  if(_finishRecordRace.automated){
    _autoFinishPollTimer=setInterval(async()=>{ await refreshAutoFinishes(); renderFinishRecordList(); },20000);
  }
}
async function openFinishRecordPanel(){
  openPanel('roFinishPanel');
  populateRoFinishRaceSelect();
}

// Auto-detected finishes (races.automated) — a separate, unpersisted overlay
// on top of _finishRecords, refreshed from race_finishes each time the
// panel opens (or the RO taps Refresh). Kept apart from _finishRecords so
// "detected but not yet reviewed" stays visually distinct from an RO's own
// confirmed entry, and so re-opening the panel never silently overwrites
// something the RO already accepted or corrected locally.
async function refreshAutoFinishes(){
  if(!_finishRecordRace) return;
  const key=raceKey(_finishRecordRace);
  const rows=await sbFetch('/rest/v1/race_finishes?race_key=eq.'+encodeURIComponent(key)+'&select=boat_id,finish_time');
  _autoFinishes={};
  (rows||[]).forEach(r=>{
    if(r&&r.boat_id) _autoFinishes[r.boat_id]=new Date(r.finish_time).toTimeString().slice(0,8);
  });
}
function acceptAllAutoFinishes(){
  let n=0;
  _finishRecordBoats.forEach(b=>{
    const rec=_finishRecords[b.id];
    const autoTime=_autoFinishes[b.id];
    if(autoTime&&rec&&!rec.time&&!rec.status){ rec.time=autoTime; rec.auto=true; n++; }
  });
  if(n){ _saveFinishRecords(); renderFinishRecordList(); toast('✓ Accepted '+n+' detected finish'+(n===1?'':'es')); }
}

// Compact single-line card: tap the name/time area to record a finish (or
// undo one), the status dropdown replaces what used to be 5 separate
// OCS/RET/DNF/DSQ/DNS buttons — same statuses, one control instead of a
// whole row, so meaningfully more boats fit on screen at once. Grouped by
// fleet (reusing groupBoatsByFleet(), same helper/subheading style as
// Starting Line and Boat Management) only once a club actually has
// fleets — a flat list, unchanged, for every club that doesn't.
function renderFinishRecordList(){
  const list=document.getElementById('finishRecordList'); if(!list) return;
  if(!_finishRecordBoats.length){
    list.innerHTML='<div class="empty-state" style="padding:16px"><div class="icon">⛵</div><div>No boats registered for this race yet</div></div>';
    return;
  }
  const rowHtml=(b)=>{
    const rec=_finishRecords[b.id]||{time:null,status:''};
    const done=!!(rec.time||rec.status);
    const pendingAuto=!done&&_autoFinishes[b.id]; // detected, not yet reviewed
    const borderColour=done?'var(--success)':(pendingAuto?'var(--teal)':'var(--border)');
    const timeColour=rec.time?'var(--success)':(pendingAuto?'var(--teal)':'var(--muted)');
    const timeText=rec.time?((rec.auto?'🤖 ':'✓ ')+rec.time):(pendingAuto?('🤖 '+_autoFinishes[b.id]):(rec.status?rec.status:'Tap to finish'));
    const statusOpts=FINISH_STATUSES.map(s=>`<option value="${s}"${rec.status===s?' selected':''}>${s}</option>`).join('');
    return `<div style="background:var(--card);border:1px solid ${borderColour};border-radius:10px;padding:8px 10px;margin-bottom:6px;display:flex;align-items:center;gap:8px">
      <div onclick="recordFinish('${b.id}')" style="flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;cursor:pointer;gap:8px">
        <div style="min-width:0">
          <div style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:1rem;color:var(--white);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(b.name)}${b.group==='unentered'?' <span title="Not entered in Sail Scoring" style="color:var(--gold)">⚠</span>':''}</div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:.8rem;color:${b.sailNumber?'var(--gold)':'var(--muted)'}">${escHtml(b.sailNumber||'No sail no.')}</div>
        </div>
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:${pendingAuto&&!rec.time?'.85rem':'1.1rem'};font-weight:800;color:${timeColour};flex-shrink:0;text-align:right;white-space:nowrap">${timeText}</div>
      </div>
      <select onclick="event.stopPropagation()" onchange="setFinishStatus('${b.id}',this.value)" title="Non-finish status (OCS/RET/DNF/DSQ/DNS)"
        style="flex-shrink:0;width:58px;background:var(--navy-input);border:1px solid ${rec.status?'var(--danger)':'var(--border)'};border-radius:6px;color:${rec.status?'#e63946':'var(--muted)'};font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;padding:5px 2px;text-align:center;cursor:pointer">
        <option value=""${rec.status?'':' selected'}>—</option>
        ${statusOpts}
      </select>
    </div>`;
  };
  const sectionHtml=(boatList,heading)=>{
    if(!boatList.length) return '';
    let html=heading?`<div style="font-size:.9rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin:14px 0 8px">${heading}</div>`:'';
    // Boats from a Sail Scoring entry list: grouped by its fleets, where
    // this section has more than one
    const ssFleets=[...new Set(boatList.map(b=>b.ssFleet||''))];
    if(_finishRecordBoats.some(b=>b.ssCompetitorId)){
      html+=ssFleets.length<2?boatList.map(rowHtml).join('')
        :ssFleets.map(fn=>{ const g=boatList.filter(b=>(b.ssFleet||'')===fn); return g.length
          ?`<div style="font-size:.85rem;color:var(--teal);text-transform:uppercase;letter-spacing:.06em;font-weight:700;margin:8px 0 4px">${escHtml(fn||'Other')} (${g.length})</div>`+g.map(rowHtml).join(''):''; }).join('');
    } else if(!activeFleets().length){
      html+=boatList.map(rowHtml).join('');
    } else {
      html+=groupBoatsByFleet(boatList).map(g=>
        `<div style="font-size:.85rem;color:var(--teal);text-transform:uppercase;letter-spacing:.06em;font-weight:700;margin:8px 0 4px">${escHtml(g.name)} (${g.boats.length})</div>`+
        g.boats.map(rowHtml).join('')
      ).join('');
    }
    return html;
  };
  const finished=_finishRecordBoats.filter(b=>_finishRecords[b.id]&&_finishRecords[b.id].time);
  const nonFinishers=_finishRecordBoats.filter(b=>_finishRecords[b.id]&&_finishRecords[b.id].status);
  const remaining=_finishRecordBoats.filter(b=>!(_finishRecords[b.id]&&(_finishRecords[b.id].time||_finishRecords[b.id].status)));
  const pendingCount=remaining.filter(b=>_autoFinishes[b.id]).length;
  let html='';
  if(pendingCount>1) html+=`<button onclick="acceptAllAutoFinishes()" style="width:100%;padding:10px;margin-bottom:12px;background:rgba(0,174,239,.12);border:1px solid rgba(0,174,239,.35);border-radius:10px;color:var(--teal);font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:.9rem;cursor:pointer">🤖 Accept all ${pendingCount} detected finishes</button>`;
  // Synced races: registered boats first, then registrations Sail Scoring
  // has no entry for, then the rest of the series' entries folded away
  const remReg=remaining.filter(b=>b.group!=='other'&&b.group!=='unentered');
  const remUnentered=remaining.filter(b=>b.group==='unentered');
  const remOther=remaining.filter(b=>b.group==='other');
  html+=sectionHtml(remReg,'');
  if(remUnentered.length) html+=sectionHtml(remUnentered,`⚠ Registered, not entered in Sail Scoring (${remUnentered.length})`)
    +'<div style="font-size:.78rem;color:var(--muted);margin:-2px 0 8px;line-height:1.4">Record them as usual — they go to the scorer by sail number to add to the entries.</div>';
  if(remOther.length){
    const open=_ssOthersOpen||!remReg.length&&!remUnentered.length;
    html+=`<details ${open?'open':''} ontoggle="_ssOthersOpen=this.open" style="margin-top:12px">
      <summary style="cursor:pointer;font-size:.9rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700;padding:6px 0">Others in the series — not registered (${remOther.length})</summary>
      ${sectionHtml(remOther,'')}
    </details>`;
  }
  html+=sectionHtml(finished,`Finished (${finished.length})`);
  html+=sectionHtml(nonFinishers,`Not Finishing (${nonFinishers.length})`);
  list.innerHTML=html;
  updateFinishRecordTile();
}

function recordFinish(boatId){
  const rec=_finishRecords[boatId]; if(!rec) return;
  if(rec.time){
    rec.time=null; rec.auto=false; // tap again to undo
  } else {
    const autoTime=_autoFinishes[boatId];
    // A pending auto-detected time gets accepted as-is (it's already the
    // precise interpolated crossing instant) rather than overwritten with
    // the device's own clock — that's the whole point of detecting it.
    rec.time=autoTime||new Date().toTimeString().slice(0,8);
    rec.auto=!!autoTime;
    rec.status=''; // a recorded finish supersedes any status
  }
  _saveFinishRecords();
  renderFinishRecordList();
}

function setFinishStatus(boatId,status){
  const rec=_finishRecords[boatId]; if(!rec) return;
  // Dropdown always sets explicitly (no toggle semantics needed, unlike
  // the old button row) — the "—" option (empty value) clears it.
  rec.status=status;
  if(rec.status) rec.time=null; // status supersedes a recorded time
  _saveFinishRecords();
  renderFinishRecordList();
}

function clearFinishRecords(){
  if(!_finishRecordRace) return;
  if(!confirm('Clear all recorded finishes for this race? This cannot be undone.')) return;
  _finishRecordBoats.forEach(b=>{ _finishRecords[b.id]={sailNumber:b.sailNumber||'',name:b.name,time:null,status:''}; });
  _saveFinishRecords();
  renderFinishRecordList();
}

function _csvField(v){
  v=String(v==null?'':v);
  return /[",\n]/.test(v) ? '"'+v.replace(/"/g,'""')+'"' : v;
}
async function exportFinishRecordCsv(){
  if(!_finishRecordRace){ toast('No race selected'); return; }
  const rows=_finishRecordBoats
    .map(b=>_finishRecords[b.id])
    .filter(rec=>rec&&(rec.time||rec.status));
  if(!rows.length){ toast('No finishes recorded yet'); return; }
  const lines=['Sail No,Finish,Status,Notes'];
  rows.forEach(rec=>{
    lines.push([_csvField(rec.sailNumber),_csvField(rec.time||''),_csvField(rec.status||''),''].join(','));
  });
  const csv=lines.join('\r\n');
  const filename='finishes_'+raceKey(_finishRecordRace)+'.csv';

  // Prefer native sharing — gets the file off the phone in one tap (AirDrop,
  // email, WhatsApp, Drive, whatever's already set up) instead of leaving it
  // sitting in a Downloads folder nobody checks on a phone. Falls back to a
  // plain download on browsers/desktops without file-sharing support.
  try{
    const file=new File([csv],filename,{type:'text/csv'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:filename,text:'Finish times for '+_finishRecordRace.label});
      return;
    }
  }catch(e){
    if(e&&e.name==='AbortError') return; // user cancelled the share sheet — don't also force a download
    // any other failure falls through to the download below
  }

  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast('⬇ CSV downloaded — upload it in HalSail\'s results import');
}

// ── Finish Line → Sail Scoring (ss-ro.js 'submit') ─────────────────────
// For Sail Scoring clubs the recording goes to the scorer as a finish-sheet
// submission on the race in Sail Scoring: nothing is written to the results
// directly — the scorer reviews it, then applies or dismisses it. Each send
// is the whole recording at the next revision of one submission (its id is
// ours), so resending after more boats finish, or after an undo, simply
// replaces the last one; a phone reconnecting late can't overwrite a newer
// send. Which Sail Scoring race, the submission id and the last revision
// sent are kept per app race, beside the recording itself.
let _ssFinishDay=null; // {date, races, error} — the day's races in Sail Scoring, for the race picker
function _ssFinishStateKey(){ return _finishRecordRace?_finishRecordKey(_finishRecordRace)+'_ss':null; }
function _ssFinishState(){
  const k=_ssFinishStateKey(); if(!k) return {};
  try{ return JSON.parse(localStorage.getItem(k)||'{}')||{}; }catch(e){ return {}; }
}
function _ssFinishSave(st){
  const k=_ssFinishStateKey(); if(!k) return;
  try{ localStorage.setItem(k,JSON.stringify(st)); }catch(e){}
}
// The recording as submission rows: finishers in crossing order, then the
// boats with a status
function _ssFinishRows(){
  const recs=_finishRecordBoats.map(b=>({b,rec:_finishRecords[b.id]})).filter(x=>x.rec&&(x.rec.time||x.rec.status));
  const fin=recs.filter(x=>x.rec.time).sort((a,b)=>a.rec.time.localeCompare(b.rec.time));
  const non=recs.filter(x=>!x.rec.time&&x.rec.status);
  const who=b=>({id:b.id,sailNumber:b.sailNumber||'',boatName:b.name,...(b.ssCompetitorId?{competitorId:b.ssCompetitorId}:{})});
  return fin.map(x=>({...who(x.b),finishTime:x.rec.time}))
    .concat(non.map(x=>({...who(x.b),resultCode:x.rec.status})));
}
// The RO on duty, by name: Sail Scoring sees the club's account for every
// change, so the app records who was on duty (Mark's "Connecting through a
// club's account"). Kept on the device for the day, entered in the Finish
// Line or the RO Results tile, and sent as a submission's recordedBy.
function _roOnDutyKey(){ return 'roOnDuty_'+(_C.slug||'club'); }
function roOnDuty(){
  try{ const v=JSON.parse(localStorage.getItem(_roOnDutyKey())||'null'); return v&&v.date===_ssRoToday()?v.name:''; }catch(e){ return ''; }
}
function setRoOnDuty(name){
  try{ localStorage.setItem(_roOnDutyKey(),JSON.stringify({name:String(name||'').trim().slice(0,60),date:_ssRoToday()})); }catch(e){}
}
function _roOnDutyInput(){
  return `<input type="text" placeholder="Officer on duty — your name" value="${escHtml(roOnDuty())}" maxlength="60" onchange="setRoOnDuty(this.value)"
    style="width:100%;box-sizing:border-box;margin-top:8px;background:var(--navy-input);border:1px solid var(--border);border-radius:8px;color:var(--white);font-family:'Barlow',sans-serif;font-size:.85rem;padding:8px 10px;outline:none">`;
}

// The guns as actually fired, from the start sequence (race_starts), for the
// Sail Scoring starts of a race: each Sail Scoring start takes the last gun
// fired for one of its fleets (or for all fleets, with none set) between 20
// minutes before its scheduled time and 45 minutes after — stopping short
// of the same fleets' next start that day — so a general recall's restart
// wins over the recalled gun, and the 11:30 race's gun isn't taken for the
// 11:00. Sent with the finishes so the scorer has the real start.
let _ssGunRows={date:null,rows:[]};
async function _ssLoadGuns(date){
  if(_ssGunRows.date===date) return _ssGunRows.rows;
  const from=dublinInstant(date,0,0), to=new Date(from.getTime()+24*3600000);
  const r=await sbFetch('/rest/v1/race_starts?start_time=gte.'+encodeURIComponent(from.toISOString())+'&start_time=lt.'+encodeURIComponent(to.toISOString())+'&order=start_time.asc');
  _ssGunRows={date,rows:Array.isArray(r)?r:[]};
  return _ssGunRows.rows;
}
function _ssGunTimes(race,dayRaces,rows){
  const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const fleetName=id=>((fleets||[]).find(f=>f.id===id)||{}).name||'';
  const now=Date.now();
  const fired=rows.filter(r=>r.status==='armed'&&new Date(r.start_time).getTime()<=now);
  const secs=t=>{ const [h,m,s]=String(t).split(':').map(Number); return h*3600+m*60+(s||0); };
  const dayStarts=(dayRaces||[]).flatMap(r=>(r.starts||[]).map(s=>({...s,raceId:r.id}))).filter(s=>s.startTime);
  const dayBase=dublinInstant(dayDateStr(_finishRecordRace.date),0,0).getTime();
  const out=[];
  (race.starts||[]).forEach(s=>{
    if(!s.startTime) return;
    const names=new Set((s.fleets||[]).map(norm));
    const shares=o=>(o.fleets||[]).some(f=>names.has(norm(f)));
    const sched=secs(s.startTime);
    const nextOwn=dayStarts.filter(o=>o.id!==s.id&&shares(o)&&secs(o.startTime)>sched).map(o=>secs(o.startTime)).sort((a,b)=>a-b)[0];
    const lo=dayBase+(sched-20*60)*1000;
    const hi=dayBase+Math.min(sched+45*60,nextOwn!=null?nextOwn-5*60:Infinity)*1000;
    const gun=fired.filter(r=>{
      const t=new Date(r.start_time).getTime();
      if(t<lo||t>hi) return false;
      return !r.fleet_id||names.has(norm(fleetName(r.fleet_id)));
    }).pop();
    if(gun) out.push({startId:s.id,fleets:s.fleets||[],
      startTime:new Date(gun.start_time).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false,timeZone:'Europe/Dublin'})});
  });
  return out;
}

async function renderSsFinishSend(reload){
  const wrap=document.getElementById('ssFinishSend'); if(!wrap) return;
  if(!isRO||ssResultsSource()!=='sailscoring'||!_finishRecordRace){ wrap.style.display='none'; return; }
  wrap.style.display='block';
  const date=dayDateStr(_finishRecordRace.date);
  if(reload||!_ssFinishDay||_ssFinishDay.date!==date){
    wrap.innerHTML='<div style="color:var(--muted);font-size:.85rem">Finding the race in Sail Scoring…</div>';
    const {status,body}=await _ssRoCall('day',{date});
    _ssFinishDay={date,races:status===200?(body.races||[]):[],error:status===200?'':(body.message||'Could not reach Sail Scoring (HTTP '+status+')')};
    if(!_finishRecordRace||dayDateStr(_finishRecordRace.date)!==date) return; // race changed meanwhile
  }
  let st=_ssFinishState();
  let races=_ssFinishDay.races;
  const linked=_finishRecordRace.ssRaceId;
  if(linked){
    // Synced from Sail Scoring: it's that race, no choosing
    races=races.filter(r=>r.id===linked);
    if(st.raceId!==linked){ st={raceId:linked,seriesId:_finishRecordRace.ssSeriesId}; _ssFinishSave(st); }
    // Out of range the day can't be loaded, but the race is known
    if(!races.length) races=[{id:linked,seriesId:_finishRecordRace.ssSeriesId,seriesName:_finishRecordRace.label,number:null,starts:[]}];
  }
  // Default: the one remembered for this app race, else the only race that day
  if(!st.raceId&&races.length===1){ st.raceId=races[0].id; st.seriesId=races[0].seriesId; _ssFinishSave(st); }
  const rows=_ssFinishRows();
  const changed=st.sentRows!==JSON.stringify(rows);
  // The start sequence's guns for the chosen race
  const chosen=races.find(r=>r.id===st.raceId);
  const guns=chosen?_ssGunTimes(chosen,_ssFinishDay.races,await _ssLoadGuns(date)):[];
  const gunLine=!chosen?'':guns.length
    ?`<label style="display:flex;align-items:flex-start;gap:8px;margin-top:8px;font-size:.82rem;color:var(--white);line-height:1.4">
        <input type="checkbox" ${st.noGuns?'':'checked'} onchange="_ssFinishSave({..._ssFinishState(),noGuns:!this.checked})" style="margin-top:2px">
        <span>Include the start sequence's guns: ${guns.map(g=>escHtml((g.fleets.join(', ')||'Start')+' '+g.startTime)).join(' · ')}</span>
      </label>`
    :'<div style="font-size:.78rem;color:var(--muted);margin-top:8px">No start-sequence guns found for this race — the scorer uses the scheduled times.</div>';
  const opt=r=>`<option value="${escHtml(r.id)}"${r.id===st.raceId?' selected':''}>${escHtml(r.seriesName)}${r.number!=null?' · Race '+escHtml(r.number):''}${r.starts.length?' · '+escHtml(r.starts.map(s=>(s.startTime||'').slice(0,5)).filter(Boolean).join(', ')):''}</option>`;
  const statusLine=st.revision
    ?`Sent revision ${st.revision}${st.sentAt?' at '+new Date(st.sentAt).toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'}):''} · <b>${escHtml(st.status==='applied'?'applied by the scorer':st.status==='dismissed'?'dismissed by the scorer':'waiting for the scorer')}</b>`
      +(st.unknown&&st.unknown.length?`<div style="color:var(--gold);margin-top:3px">Sail numbers the scorer will need to match: ${escHtml(st.unknown.join(', '))}</div>`:'')
      +(changed?'<div style="color:var(--warn);margin-top:3px">Changed since — send again to update it</div>':'')
    :(rows.length?'Not sent yet':'Nothing recorded yet');
  wrap.innerHTML=`<div style="border:1px solid var(--border);border-radius:10px;padding:12px;background:var(--navy-mid)">
    <div style="font-size:.85rem;color:var(--muted);font-weight:600;letter-spacing:.08em;text-transform:uppercase">Sail Scoring</div>
    ${_ssFinishDay.error&&!linked?`<div style="font-size:.85rem;color:var(--warn);margin-top:8px">${escHtml(_ssFinishDay.error)}</div>`
      :!races.length?`<div style="font-size:.85rem;color:var(--muted);margin-top:8px">No race in Sail Scoring on ${escHtml(date)} — the scorer adds the day's races there.</div>`
      :`<select id="ssFinishRace" onchange="ssFinishPickRace(this.value)" style="margin-top:8px;width:100%;background:var(--card);border:1px solid var(--border);border-radius:8px;color:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:.9rem;padding:7px 10px">
          ${st.raceId?'':'<option value="">Choose the race in Sail Scoring…</option>'}${races.map(opt).join('')}
        </select>
        ${gunLine}
        ${_roOnDutyInput()}
        <label style="display:flex;align-items:center;gap:8px;margin-top:10px;font-size:.85rem;color:var(--white)">
          <input type="checkbox" id="ssFinishComplete" ${st.complete?'checked':''} onchange="_ssFinishSave({..._ssFinishState(),complete:this.checked})"> All boats accounted for
        </label>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="btn btn-primary" style="flex:1;padding:11px" onclick="ssSendFinishes()" ${st.raceId&&rows.length?'':'disabled'}>📤 Send to Sail Scoring</button>
          ${st.revision?'<button class="btn btn-ghost" style="padding:11px 12px" onclick="ssCheckFinishes()" title="Check with the scorer">↺</button>':''}
        </div>
        <div style="font-size:.8rem;color:var(--muted);margin-top:8px;line-height:1.45">${statusLine}</div>`}
    <div style="font-size:.75rem;color:var(--muted);margin-top:8px;line-height:1.4">The scorer reviews it in Sail Scoring before anything reaches the results. Send again any time — each send replaces the last.</div>
  </div>`;
}
function ssFinishPickRace(id){
  const r=(_ssFinishDay&&_ssFinishDay.races||[]).find(x=>x.id===id);
  if(!r) return;
  const st=_ssFinishState();
  // A different race is a new submission
  if(st.raceId!==r.id) _ssFinishSave({raceId:r.id,seriesId:r.seriesId});
  renderSsFinishSend();
}
async function ssSendFinishes(){
  const st=_ssFinishState();
  const rows=_ssFinishRows();
  if(!st.raceId||!rows.length) return;
  const complete=!!(document.getElementById('ssFinishComplete')||{}).checked;
  const submissionId=st.submissionId||crypto.randomUUID();
  const race=(_ssFinishDay&&_ssFinishDay.races||[]).find(r=>r.id===st.raceId);
  const starts=st.noGuns||!race||!_finishRecordRace?[]
    :_ssGunTimes(race,_ssFinishDay.races,await _ssLoadGuns(dayDateStr(_finishRecordRace.date))).map(g=>({startId:g.startId,startTime:g.startTime}));
  const who=roOnDuty();
  const {status,body}=await _ssRoCall('submit',{raceId:st.raceId,seriesId:st.seriesId,submissionId,revision:(st.revision||0)+1,rows,complete,
    starts,recordedBy:who?'RaceOps · '+who:''});
  if(status!==200||!body.submission){ toast('⚠ '+(body.message||'Could not send (HTTP '+status+')')); return; }
  const s=body.submission;
  _ssFinishSave({...st,submissionId:s.id||submissionId,revision:s.revision,status:s.status,unknown:s.unknownSailNumbers||[],complete,sentRows:JSON.stringify(rows),sentAt:Date.now()});
  toast('✓ Sent to Sail Scoring — revision '+s.revision);
  renderSsFinishSend();
}
async function ssCheckFinishes(){
  const st=_ssFinishState();
  if(!st.raceId||!st.submissionId) return;
  const {status,body}=await _ssRoCall('submission',{raceId:st.raceId,submissionId:st.submissionId});
  if(status!==200){ toast('⚠ '+(body.message||'Could not check (HTTP '+status+')')); return; }
  if(body.submission) _ssFinishSave({...st,status:body.submission.status,unknown:body.submission.unknownSailNumbers||st.unknown});
  renderSsFinishSend();
}

function updateFinishRecordTile(){
  const sub=document.getElementById('finishRecordStatus'); if(!sub) return;
  const recorded=Object.values(_finishRecords).filter(r=>r&&(r.time||r.status)).length;
  // Unregistered series entries aren't expected out — they count once recorded
  const total=_finishRecordBoats.filter(b=>b.group!=='other'||(_finishRecords[b.id]&&(_finishRecords[b.id].time||_finishRecords[b.id].status))).length;
  sub.textContent=total?(recorded+' of '+total+' recorded'):'No finishes recorded';
}

// ── Halsail integration ───────────────────────────────────────────────────
// Halsail is a PWA (no native app). Open in a new tab — the RO will already
// be logged in on their device and can navigate straight to the active race.
function openHalsail(){
  window.open('https://halsail.com', '_blank');
}

// ═══════════════════════════════════════════════════════════════
// USAGE STATS (RO only)
// ═══════════════════════════════════════════════════════════════
async function loadUsageStats(){
  openPanel('usagePanel');
  const el=document.getElementById('usageContent');
  el.innerHTML='<div class="empty-state"><div class="icon">⏳</div>Loading…</div>';
  const rows=await sbLoadSessionStats();
  if(!rows||rows._err){
    el.innerHTML='<div class="empty-state"><div class="icon">⚠️</div>Could not load stats</div>';
    return;
  }
  if(!rows.length){
    el.innerHTML='<div class="empty-state"><div class="icon">📊</div>No sessions recorded yet</div>';
    return;
  }

  // Aggregate
  const total=rows.length;
  const guests=rows.filter(r=>r.session_type==='guest').length;
  const skippers=rows.filter(r=>r.session_type==='skipper').length;
  const ros=rows.filter(r=>r.session_type==='ro').length;
  const uniqueBoats=new Set(rows.filter(r=>r.boat_id).map(r=>r.boat_id)).size;
  const now=new Date();
  const monthStart=new Date(now.getFullYear(),now.getMonth(),1).toISOString();
  const thisMonth=rows.filter(r=>r.logged_in_at>=monthStart).length;

  function dur(r){
    if(!r.logged_out_at)return'—';
    const ms=new Date(r.logged_out_at)-new Date(r.logged_in_at);
    const m=Math.floor(ms/60000); const s=Math.floor((ms%60000)/1000);
    return m>0?m+'m '+s+'s':s+'s';
  }
  function fmt(iso){
    const d=new Date(iso);
    return d.toLocaleDateString('en-IE',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Dublin'})+
      ' '+d.toLocaleTimeString('en-IE',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Dublin'});
  }
  function badge(type){
    if(type==='ro')return'<span class="usage-badge ro">RO</span>';
    if(type==='guest')return'<span class="usage-badge guest">Guest</span>';
    return'<span class="usage-badge skipper">Skipper</span>';
  }

  const recentRows=rows.slice(0,50).map(r=>`
    <div class="usage-row">
      <div class="usage-row-who">${badge(r.session_type)} ${r.boat_name||'—'}</div>
      <div class="usage-row-meta">${fmt(r.logged_in_at)} · ${dur(r)}</div>
    </div>`).join('');

  el.innerHTML=`
    <div class="usage-strip">
      <div class="usage-stat"><div class="usage-val">${total}</div><div class="usage-lbl">Total Sessions</div></div>
      <div class="usage-sep"></div>
      <div class="usage-stat"><div class="usage-val">${thisMonth}</div><div class="usage-lbl">This Month</div></div>
      <div class="usage-sep"></div>
      <div class="usage-stat"><div class="usage-val">${uniqueBoats}</div><div class="usage-lbl">Unique Boats</div></div>
    </div>
    <div class="usage-strip" style="margin-top:8px">
      <div class="usage-stat"><div class="usage-val">${skippers}</div><div class="usage-lbl">Skipper</div></div>
      <div class="usage-sep"></div>
      <div class="usage-stat"><div class="usage-val">${ros}</div><div class="usage-lbl">RO</div></div>
      <div class="usage-sep"></div>
      <div class="usage-stat"><div class="usage-val">${guests}</div><div class="usage-lbl">Guest</div></div>
    </div>
    <div class="sec-head" style="margin-top:20px"><div class="sec-title">Recent Sessions</div><div style="font-size:.85rem;color:var(--muted)">Last 50</div></div>
    <div class="usage-log">${recentRows}</div>`;
}

// ═══════════════════════════════════════════════════════════════
// PUBLIC HOME — chips & countdown
// ═══════════════════════════════════════════════════════════════
function updateEstellaLink(){
  const link=document.getElementById('estellaLink'); if(!link)return;
  const url=(clubSettings.estella_url||'').trim();
  if(url){ link.href=url; link.style.display='flex'; }
  else { link.style.display='none'; }
}

function updateHomeChips(){
  const chips=document.getElementById('guestDashChips'); if(!chips)return;
  // Nothing scheduled: no registrations or course to report on
  if(!nextRace){ chips.innerHTML=''; refreshStartSeqData(); return; }
  const count=registeredBoatIds.size;
  const state=getCourseState();
  const regChip=count>0
    ?`<span class="dash-chip regs">⛵ ${count} boat${count===1?'':'s'} registered</span>`
    :'<span class="dash-chip course-no">No registrations yet</span>';
  let courseChip='';
  if(state==='live')  courseChip='<span class="dash-chip course-ok" style="cursor:pointer" onclick="openPanel(\'coursePanel\')">🟢 Course live</span>';
  else if(state==='pending') courseChip='<span class="dash-chip course-no">🕐 Course pending</span>';
  // Informational only — this card can't take race-scoped actions
  // (registration happens on the skipper's own card), so no expansion,
  // just awareness that there's more than one race today.
  const todayCount=nextRace?getRacesForDay(nextRace.date).length:1;
  const todayChip=todayCount>1?'<span class="dash-chip">📅 '+todayCount+' races today</span>':'';
  chips.innerHTML=regChip+courseChip+todayChip;
  refreshStartSeqData();
}

let _countdownInterval=null;
function startCountdown(){
  if(_countdownInterval){clearInterval(_countdownInterval);_countdownInterval=null;}
  function tick(){
    const el=document.getElementById('guestDashCountdown'); if(!el||!nextRace)return;
    const now=new Date();
    const diffMs=nextRace.date-now;
    const isToday=nextRace.date.toDateString()===now.toDateString();
    if(!isToday){el.style.display='none';return;}
    if(diffMs<=-3600000){el.style.display='none';return;} // race >1h ago
    if(diffMs<=0){
      el.style.display='block';
      el.style.color='var(--success)';
      el.textContent='🏁 Race in progress';
      return;
    }
    const hrs=Math.floor(diffMs/3600000);
    const mins=Math.floor((diffMs%3600000)/60000);
    const secs=Math.floor((diffMs%60000)/1000);
    let txt='⏱ ';
    if(hrs>0) txt+=hrs+'h ';
    txt+=String(mins).padStart(2,'0')+'m ';
    txt+=String(secs).padStart(2,'0')+'s to start';
    el.style.display='block';
    el.style.color='var(--warn)';
    el.textContent=txt;
  }
  tick();
  _countdownInterval=setInterval(tick,1000);
}

// ═══════════════════════════════════════════════════════════════
// INIT — open directly to public view, no login gate
// ═══════════════════════════════════════════════════════════════
loadWindWidget();
loadLivePortWeather();
// Back from Sail Scoring's sign-in (ss-oauth-callback.js adds ?ss_connect=):
// say how it went and tidy the address bar, keeping ?club= and the rest
(function handleSsConnectReturn(){
  const params=new URLSearchParams(window.location.search);
  const outcome=params.get('ss_connect');
  if(!outcome) return;
  const msg=params.get('ss_connect_msg')||'';
  params.delete('ss_connect'); params.delete('ss_connect_msg');
  const rest=params.toString();
  history.replaceState({},'',window.location.pathname+(rest?'?'+rest:''));
  // Kept for the Connection card, which shows the reason in full
  try{ sessionStorage.setItem('ssConnectResult',JSON.stringify({outcome,msg,at:Date.now()})); }catch(e){}
  setTimeout(()=>toast(outcome==='ok'?'✓ Connected to Sail Scoring'
    :outcome==='denied'?'Sail Scoring connection not allowed'
    :'⚠ Could not connect to Sail Scoring — details in Sail Scoring Setup'),800);
})();
// Handle Stripe success redirect — auto-confirm Card payment without extra tap.
// Two flows share this entry point:
//   • Single-crew self-pay (sp_pending in sessionStorage) → writes self_payments row
//   • Bulk pay from crew panel (bulk_pending + ?bulk_ref=…)→ writes N race_payments rows
(function handleStripeReturn(){
  const params=new URLSearchParams(window.location.search);
  if(params.get('stripe_success')!=='1') return;

  // ── Bulk pay return ────────────────────────────────────────────
  const bulkRef=params.get('bulk_ref');
  if(bulkRef){
    history.replaceState({},'',window.location.pathname);
    try{
      const pending=JSON.parse(sessionStorage.getItem('bulk_pending')||'null');
      if(!pending||pending.paymentRef!==bulkRef){
        console.warn('bulk pay return: no matching pending context');
        return;
      }
      sessionStorage.removeItem('bulk_pending');
      // Write N race_payments rows sharing the same payment_ref
      pending.crew.forEach(c=>{
        sbUpsertRacePayment({
          boat_id:pending.boatId, crew_id:c.id,
          race_key:pending.raceKey, race_name:pending.raceName,
          race_date:pending.raceDate,
          method:'Card', amount:c.amount, payment_ref:pending.paymentRef
        });
      });
      // If the same boat is still logged in, update in-memory state immediately
      if(currentBoat&&currentBoat.id===pending.boatId){
        const paidIds=new Set(pending.crew.map(c=>c.id));
        roster.forEach(p=>{ if(paidIds.has(p.id)){ p.paid=true; p.payMethod='Card'; } });
        renderCrew();
        if(document.getElementById('raceFeesPanel')?.classList.contains('open')){
          renderRaceFeesPanel();
        }
        autoSaveRaceRecord();
        if(roster.filter(q=>q.selected).every(q=>q.paid)) incrementVisitorOutings();
      }
      toast(`✅ €${pending.total} paid — ${pending.crew.length} crew marked Card`);
    }catch(e){ console.error('bulk return handler',e); }
    return;
  }

  // ── RNLI Card contribution return ───────────────────────────────
  // Own distinguishing ref (not bulk_ref/sp_pending) so a Stripe return
  // for a contribution is never mistaken for a race-fee payment, and vice
  // versa, if both happened in the same tab session.
  const rnliRef=params.get('rnli_ref');
  if(rnliRef){
    history.replaceState({},'',window.location.pathname);
    (async()=>{
      try{
        const pending=JSON.parse(sessionStorage.getItem('rnli_pending')||'null');
        if(!pending||pending.paymentRef!==rnliRef){
          console.warn('RNLI return: no matching pending context');
          return;
        }
        sessionStorage.removeItem('rnli_pending');
        // stripe-webhook.js may already have recorded this gift server-side
        const existing=await sbFetch('/rest/v1/rnli_contributions?payment_ref=eq.'+encodeURIComponent(rnliRef)+'&select=id');
        if(Array.isArray(existing)&&existing.length){
          toast(`✅ Thank you — €${pending.amount} given to the RNLI`);
          rnliRefreshTotals();
          return;
        }
        await sbSaveRnliContribution({
          amount:pending.amount, method:'Card',
          boat_id:pending.boatId||null, payment_ref:rnliRef
        });
        toast(`✅ Thank you — €${pending.amount} given to the RNLI`);
        rnliRefreshTotals();
      }catch(e){ console.error('RNLI return handler',e); }
    })();
    return;
  }

  // ── Single-crew self-pay return (existing flow) ────────────────
  history.replaceState({},'',window.location.pathname);
  try{
    const ctx=JSON.parse(sessionStorage.getItem('sp_pending')||'null');
    if(!ctx) return;
    sessionStorage.removeItem('sp_pending');
    sbSaveSelfPayment({
      boat_id:ctx.boatId, crew_id:ctx.crewId,
      race_key:ctx.raceKey, race_name:ctx.raceName,
      race_date:ctx.raceDate, method:'Card', amount:ctx.amount
    }).then(()=>toast('✅ Card payment recorded'));
  }catch(e){}
})();
// Load club settings first so the pay page has stripe links available, then check hash
// Also re-populates the sponsor widget once settings actually arrive — unlike the old
// window.CLUB.sponsors (always ready before app.js started), clubSettings.sponsors loads
// async, so whichever of this or buildBoatGrid()'s own showSponsor() call finishes last
// is the one that actually has both nextRace and sponsor data ready.
const _settingsReady=loadClubSettings().then(()=>{updateEstellaLink();checkPayHash();if(nextRace) showSponsor(nextRace.label);});
showTab('registeredTab', null);
// Kicked off here, shared by buildBoatGrid() below AND the guest-boot
// chain's loadAndDrawCourseForBoat() call — both read SCHEMA_HAS_* flags
// and must not run before this settles. Previously only buildBoatGrid()
// awaited its own private call to this function; loadRaceSchedule() (a
// single lightweight query) reliably resolves faster than buildBoatGrid()
// (schema check + a 3-way Promise.all), so the guest-boot chain almost
// always ran with every SCHEMA_HAS_* flag still at its false default —
// silently falling back to legacy club-wide course resolution every time,
// not just occasionally. Root-caused live 2026-08-13 reproducing exactly
// this: a fresh, fully-up-to-date pre-login load kept resolving the
// legacy 'current' row instead of the real per-race one. One shared
// promise removes the ordering race entirely — whichever of the two
// consumers awaits it first just waits for the same in-flight request.
const _schemaCapabilitiesReady=checkSchemaCapabilities();
// RNLI running total — independent of the race-schedule
// chain below, just needs FEAT.rnli (from _settingsReady) and
// SCHEMA_HAS_RNLI (from _schemaCapabilitiesReady) both resolved; the
// callee no-ops while either is still off, so safe to fire unconditionally.
Promise.all([_schemaCapabilitiesReady,_settingsReady]).then(()=>{
  loadRnliBaseAmount().then(rnliRefreshTotals);
  // Same "fire once both are ready, no-ops until its own migration is in"
  // shape as the RNLI pair above — shows the full-screen notice on this
  // fresh load if the RO left racing marked cancelled.
  loadRacingCancelledStatus();
  // Static #rnli link straight to the donation panel (e.g. for sharing in
  // a WhatsApp group) — checked here, not earlier, so SCHEMA_HAS_RNLI/
  // FEAT.rnli are already resolved before openRnliPanel() reads them;
  // opening it any sooner risks the "isn't set up yet" bail firing wrongly
  // on a perfectly configured club that just hasn't finished loading yet.
  checkRnliHash();
});
// Load schedule from DB; fall back to hardcoded GBSC schedule if unavailable
loadRaceSchedule().then(async()=>{
  if(!allRaces.length){ buildAllRaces(); nextRace=getNextRace(); }
  updateGuestDashCancellation();
  updateWeatherVisibility();
  startCountdown();
  // Pre-login/guest view has no logged-in boat (currentBoat is null here)
  // — getNextRaceForBoat(null) degrades to plain getNextRace(), the same
  // club-wide race this already resolved. Was left on the legacy
  // loadAndDrawCourse() deliberately when per-race courses (057) shipped,
  // on the reasoning "no boat to resolve a race by" — that reasoning was
  // wrong, since resolving the race itself never needed a boat, only the
  // FLEET-scoping nuance did. Root-caused live 2026-08-13: a club with a
  // real per-race course published had guests/anyone-not-logged-in still
  // checking the old club-wide 'current' row and seeing it as unpublished.
  await _schemaCapabilitiesReady;
  loadAndDrawCourseForBoat().then(()=>updateHomeChips());
  patchRaceTimesFromHalsail(); // patch start times from Halsail in background (no-op unless the club uses Halsail)
});
buildBoatGrid(); // loads boats async — triggers renderRegisteredTab once boats are ready
loadNewsFeed();
fetch('/version.json').then(r=>r.ok?r.json():null).then(v=>{
  if(!v) return;
  const el=document.getElementById('buildBadge');
  if(el) el.textContent=v.commit+' · '+v.built;
  if(window.Sentry) Sentry.setTag('release', v.commit);
}).catch(()=>{});

// Keyboard support for PIN overlays (digits, Backspace, Escape)
document.addEventListener('keydown', function(e){
  const pinOpen = document.getElementById('pinOverlay')?.classList.contains('open');
  const cpOpen  = document.getElementById('changePinOverlay')?.classList.contains('open');
  if(!pinOpen && !cpOpen) return;
  if(e.key>='0'&&e.key<='9'){
    e.preventDefault();
    if(pinOpen) pinKey(e.key); else cpKey(e.key);
  } else if(e.key==='Backspace'){
    e.preventDefault();
    if(pinOpen) pinBack(); else cpBack();
  } else if(e.key==='Escape'){
    e.preventDefault();
    if(pinOpen) closePinOverlay(); else closeChangePinOverlay();
  }
});

// ═══════════════════════════════════════════════════════════════
// NEWS FEED
// ═══════════════════════════════════════════════════════════════
let _newsItems = [];          // cache of active items from Supabase
let _newsTickerTimer = null;  // cycling interval handle
let _newsTickerIdx = 0;       // which item is currently shown

async function loadNewsFeed(){
  const el = document.getElementById('newsTicker');
  if(!el || !SB_URL) return;
  const data = await sbFetch('/rest/v1/news_items?active=eq.true&order=display_order.asc,created_at.desc&select=id,title,url,body&limit=3');
  if(!data || !Array.isArray(data) || !data.length){ el.style.display='none'; stopNewsTicker(); return; }
  _newsItems = data;
  el.style.display = 'flex';
  _newsTickerIdx = 0;
  showNewsTickerItem(0);
  stopNewsTicker();
  if(data.length > 1){
    _newsTickerTimer = setInterval(()=>{
      _newsTickerIdx = (_newsTickerIdx + 1) % _newsItems.length;
      fadeNewsTickerTo(_newsTickerIdx);
    }, 5000);
  }
}

function showNewsTickerItem(idx){
  const txt = document.getElementById('newsTickerText');
  if(!txt || !_newsItems[idx]) return;
  txt.textContent = _newsItems[idx].title;
}

function fadeNewsTickerTo(idx){
  const inner = document.getElementById('newsTickerInner');
  if(!inner) return;
  inner.style.transition = 'opacity .35s';
  inner.style.opacity = '0';
  setTimeout(()=>{ showNewsTickerItem(idx); inner.style.opacity='1'; }, 380);
}

function stopNewsTicker(){
  if(_newsTickerTimer){ clearInterval(_newsTickerTimer); _newsTickerTimer=null; }
}

function openNewsDetail(){
  const item = _newsItems[_newsTickerIdx];
  if(!item) return;
  const content = document.getElementById('newsDetailContent');
  if(!content) return;
  let html = `<div style="font-family:'Barlow Condensed',sans-serif;font-size:1.15rem;font-weight:800;color:var(--white);margin-bottom:10px;letter-spacing:.02em">${escHtml(item.title)}</div>`;
  if(item.body) html += `<p style="font-size:.9rem;color:rgba(255,255,255,.75);line-height:1.55;margin:0 0 12px">${escHtml(item.body)}</p>`;
  if(item.url) html += `<a href="${escHtml(item.url)}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;gap:6px;padding:11px;border-radius:10px;background:rgba(0,174,239,.12);border:1px solid rgba(0,174,239,.3);color:var(--teal);font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:700;letter-spacing:.04em;text-decoration:none">Read more →</a>`;
  content.innerHTML = html;
  const sheet = document.getElementById('newsDetailSheet');
  sheet.style.display = 'flex';
  requestAnimationFrame(()=>requestAnimationFrame(()=> sheet.classList.add('open')));
}

function closeNewsDetail(){
  const sheet = document.getElementById('newsDetailSheet');
  sheet.classList.remove('open');
  setTimeout(()=>{ sheet.style.display='none'; }, 300);
}

// ── RO: manage news items ────────────────────────────────────
let _roNewsCache = {};  // id → item, for edit lookups

async function renderRONewsList(){
  const list = document.getElementById('roNewsItemsList');
  const sub = document.getElementById('roNewsSub');
  if(!list) return;
  list.innerHTML = '<div style="color:var(--muted);font-size:.85rem;padding:8px 0">Loading…</div>';
  const data = await sbFetch('/rest/v1/news_items?order=display_order.asc,created_at.desc&select=id,title,url,body,active&limit=10');
  if(!data || data._err){ list.innerHTML = '<div style="color:#f87171;font-size:.85rem">Failed to load.</div>'; return; }
  _roNewsCache = {};
  data.forEach(i=>{ _roNewsCache[i.id]=i; });
  const active = data.filter(i=>i.active);
  if(sub) sub.textContent = active.length ? active.length+' active item'+(active.length>1?'s':'') : 'No active items';
  if(!data.length){ list.innerHTML = '<div style="color:var(--muted);font-size:.85rem;padding:8px 0">No items yet. Add one below.</div>'; return; }
  list.innerHTML = data.map(item=>`
    <div style="background:rgba(255,255,255,.05);border:1px solid var(--border);border-radius:10px;padding:12px 14px;margin-bottom:8px">
      <div style="display:flex;align-items:flex-start;gap:10px">
        <div style="flex:1;min-width:0">
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:.95rem;font-weight:800;color:var(--white);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(item.title)}</div>
          ${item.url?`<div style="font-size:.85rem;color:var(--teal);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(item.url)}</div>`:''}
          ${item.body?`<div style="font-size:.85rem;color:var(--muted);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(item.body)}</div>`:''}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0">
          <button onclick="toggleNewsActive('${item.id}',${!item.active})" style="padding:5px 10px;border-radius:7px;border:1px solid ${item.active?'rgba(0,174,239,.4)':'var(--border)'};background:${item.active?'rgba(0,174,239,.12)':'transparent'};color:${item.active?'var(--teal)':'var(--muted)'};font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;cursor:pointer">${item.active?'Active':'Inactive'}</button>
          <button onclick="openEditNewsItem('${item.id}')" style="padding:5px 10px;border-radius:7px;border:1px solid var(--border);background:transparent;color:var(--muted);font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;cursor:pointer">Edit</button>
          <button onclick="deleteNewsItem('${item.id}')" style="padding:5px 10px;border-radius:7px;border:1px solid rgba(220,38,38,.3);background:transparent;color:#f87171;font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;cursor:pointer">Delete</button>
        </div>
      </div>
    </div>`).join('');
}

function openAddNewsItem(){
  document.getElementById('newsItemId').value = '';
  document.getElementById('newsItemTitle').value = '';
  document.getElementById('newsItemUrl').value = '';
  document.getElementById('newsItemBody').value = '';
  document.getElementById('newsItemSheetTitle').textContent = 'Add News Item';
  const sheet = document.getElementById('newsItemSheet');
  sheet.style.display = 'flex';
  requestAnimationFrame(()=>requestAnimationFrame(()=>sheet.classList.add('open')));
}

function openEditNewsItem(id){
  const item = _roNewsCache[id];
  if(!item) return;
  document.getElementById('newsItemId').value = item.id;
  document.getElementById('newsItemTitle').value = item.title || '';
  document.getElementById('newsItemUrl').value = item.url || '';
  document.getElementById('newsItemBody').value = item.body || '';
  document.getElementById('newsItemSheetTitle').textContent = 'Edit News Item';
  const sheet = document.getElementById('newsItemSheet');
  sheet.style.display = 'flex';
  requestAnimationFrame(()=>requestAnimationFrame(()=>sheet.classList.add('open')));
}

function closeNewsItemSheet(){
  const sheet = document.getElementById('newsItemSheet');
  sheet.classList.remove('open');
  setTimeout(()=>{ sheet.style.display='none'; }, 300);
}

async function saveNewsItem(){
  const id = document.getElementById('newsItemId').value.trim();
  const title = document.getElementById('newsItemTitle').value.trim();
  const url = document.getElementById('newsItemUrl').value.trim();
  const body = document.getElementById('newsItemBody').value.trim();
  if(!title){ alert('Title is required.'); return; }
  const payload = { title, url: url||null, body: body||null };
  let ok;
  if(id){
    ok = await sbFetch('/rest/v1/news_items?id=eq.'+id, {method:'PATCH', headers:{...SBH,'Prefer':'return=minimal'}, body:JSON.stringify(payload)});
  } else {
    // Check active count before adding
    const active = await sbFetch('/rest/v1/news_items?active=eq.true&select=id');
    if(active && Array.isArray(active) && active.length >= 3){ alert('Maximum 3 active items. Deactivate one first.'); return; }
    ok = await sbFetch('/rest/v1/news_items', {method:'POST', headers:{...SBH,'Prefer':'return=minimal'}, body:JSON.stringify({...payload, active:true, display_order:0})});
  }
  if(!ok || ok._err){ alert('Save failed.'); return; }
  closeNewsItemSheet();
  renderRONewsList();
  loadNewsFeed();
}

async function toggleNewsActive(id, newActive){
  // Enforce max 3 active
  if(newActive){
    const active = await sbFetch('/rest/v1/news_items?active=eq.true&select=id');
    if(active && Array.isArray(active) && active.length >= 3){ alert('Maximum 3 active items. Deactivate one first.'); return; }
  }
  const ok = await sbFetch('/rest/v1/news_items?id=eq.'+id, {method:'PATCH', headers:{...SBH,'Prefer':'return=minimal'}, body:JSON.stringify({active:newActive})});
  if(!ok || ok._err){ alert('Update failed.'); return; }
  renderRONewsList();
  loadNewsFeed();
}

async function deleteNewsItem(id){
  if(!confirm('Delete this news item?')) return;
  const ok = await sbFetch('/rest/v1/news_items?id=eq.'+id, {method:'DELETE', headers:{...SBH,'Prefer':'return=minimal'}});
  if(!ok || ok._err){ alert('Delete failed.'); return; }
  renderRONewsList();
  loadNewsFeed();
}

function escHtml(s){ return s?String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'):''; }

// ═══════════════════════════════════════════════════════════════
// OUTSTANDING BALANCES REPORT
// ═══════════════════════════════════════════════════════════════
let _outstandingHtml = '';  // cached for print

function openOutstandingReport(){
  openPanel('roOutstandingPanel');
}

async function loadOutstandingReport(){
  const body = document.getElementById('roOutstandingBody');
  const printBtn = document.getElementById('roOutstandingPrintBtn');
  const subEl = document.getElementById('roOutstandingSub');
  if(!body) return;
  body.innerHTML = '<div class="empty-state"><div class="icon">⏳</div>Loading…</div>';
  if(printBtn) printBtn.style.display = 'none';

  // race_records.total_paid is a snapshot saved only when the skipper is
  // actively in the Race Fees panel (autoSaveRaceRecord/confirmSubmit). A
  // crew member who pays afterwards via the public self-pay link never
  // touches race_records — spConfirm() only writes self_payments — so that
  // snapshot goes stale the moment anyone self-pays post-submission, and
  // this report would show the balance as owing forever. Recompute "paid"
  // live instead of trusting the stored total_paid — same reconciliation
  // renderFeeStatement() already does.
  // Identity column for the cross-table reconciliation below: race_date
  // once SCHEMA_HAS_DAY_SCOPED_PAYMENTS is on (migration 058 — a boat's
  // whole multi-race day is one record), race_key otherwise. See
  // computeDayPaymentStatus() for the per-boat equivalent the Fee Wizard
  // uses — this stays a bulk all-boats pass for efficiency (one query per
  // table for the whole club, not one per boat).
  const identCol=SCHEMA_HAS_DAY_SCOPED_PAYMENTS?'race_date':'race_key';
  const [records, selfPays, racePays] = await Promise.all([
    sbFetch('/rest/v1/race_records?select=boat_id,race_key,race_date,total_due,total_paid,crew_snapshot,submitted_at&order='+identCol+'.asc'),
    sbFetch('/rest/v1/self_payments?select=boat_id,race_key,race_date,crew_id'),
    sbFetch('/rest/v1/race_payments?select=boat_id,race_key,race_date,crew_id')
  ]);
  if(!records || records._err || !Array.isArray(selfPays) || !Array.isArray(racePays)){
    body.innerHTML = '<div style="color:#f87171;padding:16px;text-align:center">Could not load data — check connection.</div>';
    return;
  }

  // A crew member counts as paid if EITHER the snapshot already said so at
  // submission time (covers the older Collect Payments sheet — markPaidCollect/
  // confirmPayNote — which marks the roster paid and relies on the eventual
  // race_records submit to persist it, but never writes a race_payments row
  // at all) OR a live payment row now exists for them (covers self-pay/
  // rfMarkPaid, which can land after that submission). This only ever adds
  // to what the snapshot recorded, never subtracts, so a fully-paid-but-
  // never-logged-as-a-row race can't be flipped to "unpaid" by this pass.
  const livePaidSet=new Set();
  selfPays.forEach(p=>livePaidSet.add(p.boat_id+'|'+p[identCol]+'|'+p.crew_id));
  racePays.forEach(p=>livePaidSet.add(p.boat_id+'|'+p[identCol]+'|'+p.crew_id));
  records.forEach(r=>{
    const snap=r.crew_snapshot||[];
    r.total_paid=snap.reduce((sum,p)=>{
      const isPaid=p.paid||livePaidSet.has(r.boat_id+'|'+r[identCol]+'|'+p.id);
      return sum+(isPaid?fee(p):0);
    },0);
  });

  // Filter to only records with outstanding balance
  const outstanding = records.filter(r => (r.total_due||0) - (r.total_paid||0) > 0);

  if(!outstanding.length){
    body.innerHTML = '<div class="empty-state"><div class="icon">✅</div><div>No outstanding balances</div></div>';
    if(subEl) subEl.textContent = 'All clear';
    _outstandingHtml = '';
    return;
  }

  // Group by boat
  const byBoat = {};
  outstanding.forEach(r => {
    if(!byBoat[r.boat_id]) byBoat[r.boat_id] = [];
    byBoat[r.boat_id].push(r);
  });

  // Build a race label lookup from the identity value (race_key,
  // YYYY-MM-DD_labelslug — or once day-scoped, a bare YYYY-MM-DD race_date
  // covering the whole day, possibly several races).
  function raceLabel(key){
    const datePart = key.split('_')[0];
    const d = new Date(datePart+'T00:00:00');
    if(identCol==='race_date' && !isNaN(d)){
      const dayRaces=getRacesForDay(d);
      if(dayRaces.length){
        const label=dayRaces.length>1?dayRaces[0].series+' ('+dayRaces.length+' races)':dayRaces[0].label;
        return { label, date: dayRaces[0].date };
      }
    }
    const matched = allRaces.find(r => raceKey(r) === key);
    if(matched) return { label: matched.label, date: matched.date };
    // fallback: parse date from key
    return { label: key.replace(/_/g,' '), date: isNaN(d)?null:d };
  }

  // Sort boats by total outstanding descending
  const boatTotals = Object.entries(byBoat).map(([boatId, recs]) => {
    const boat = boats.find(b => b.id === boatId) || { name: boatId, icon: '⛵' };
    const totalOwed = recs.reduce((s,r) => s + (r.total_due||0) - (r.total_paid||0), 0);
    return { boat, recs, totalOwed };
  }).sort((a,b) => b.totalOwed - a.totalOwed);

  const grandTotal = boatTotals.reduce((s,b) => s + b.totalOwed, 0);
  if(subEl) subEl.textContent = `€${grandTotal} across ${boatTotals.length} boat${boatTotals.length>1?'s':''}`;

  // ── In-panel summary ──────────────────────────────────────
  body.innerHTML = boatTotals.map(({ boat, recs, totalOwed }) => {
    const raceRows = recs.map(r => {
      const { label, date } = raceLabel(r[identCol]);
      const owed = (r.total_due||0) - (r.total_paid||0);
      const dateStr = date ? date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'}) : '';
      return `<div style="display:flex;justify-content:space-between;align-items:baseline;
        padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:.83rem">
        <div>
          <span style="color:var(--white);font-weight:600">${escHtml(label)}</span>
          ${dateStr?`<span style="color:var(--muted);margin-left:8px">${dateStr}</span>`:''}
        </div>
        <span style="color:#f87171;font-weight:700;flex-shrink:0;margin-left:12px">€${owed}</span>
      </div>`;
    }).join('');

    return `<div style="background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:10px;padding:12px 14px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:1rem;font-weight:800;color:var(--white)">${boat.icon} ${escHtml(boat.name)}</div>
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:800;color:#f87171">€${totalOwed}</div>
      </div>
      ${raceRows}
    </div>`;
  }).join('') +
  `<div style="display:flex;justify-content:space-between;align-items:center;
    padding:12px 14px;border-top:2px solid rgba(255,255,255,.12);margin-top:4px">
    <span style="font-family:'Barlow Condensed',sans-serif;font-size:.85rem;font-weight:700;
      letter-spacing:.08em;text-transform:uppercase;color:var(--muted)">Total Outstanding</span>
    <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.3rem;font-weight:800;color:#f87171">€${grandTotal}</span>
  </div>`;

  // ── Build print HTML ──────────────────────────────────────
  const printBoatSections = boatTotals.map(({ boat, recs, totalOwed }) => {
    const raceRows = recs.map(r => {
      const { label, date } = raceLabel(r[identCol]);
      const owed = (r.total_due||0) - (r.total_paid||0);
      const dateStr = date ? date.toLocaleDateString('en-IE',{weekday:'short',day:'numeric',month:'short',timeZone:'Europe/Dublin'}) : '';
      // List unpaid crew from snapshot
      const unpaidCrew = (r.crew_snapshot||[]).filter(p=>!p.paid);
      const crewStr = unpaidCrew.length ? unpaidCrew.map(p=>`${p.first} ${p.last}`).join(', ') : '—';
      return `<tr>
        <td style="padding:5px 8px">${escHtml(label)}</td>
        <td style="padding:5px 8px;color:#888">${dateStr}</td>
        <td style="padding:5px 8px;color:#888;font-size:.8em">${escHtml(crewStr)}</td>
        <td style="padding:5px 8px;color:#c0392b;font-weight:700;text-align:right">€${owed}</td>
      </tr>`;
    }).join('');

    return `<div style="margin-bottom:24px;page-break-inside:avoid">
      <div style="display:flex;justify-content:space-between;align-items:baseline;
        border-bottom:2px solid #1B3E93;padding-bottom:4px;margin-bottom:8px">
        <h3 style="font-size:1rem;color:#1B3E93;margin:0">${boat.icon} ${escHtml(boat.name)}</h3>
        <span style="font-size:.95rem;font-weight:800;color:#c0392b">€${totalOwed} outstanding</span>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:.85rem">
        <thead>
          <tr style="background:#f0f4ff">
            <th style="text-align:left;padding:4px 8px;font-weight:600">Race</th>
            <th style="text-align:left;padding:4px 8px;font-weight:600">Date</th>
            <th style="text-align:left;padding:4px 8px;font-weight:600">Unpaid crew</th>
            <th style="text-align:right;padding:4px 8px;font-weight:600">Owed</th>
          </tr>
        </thead>
        <tbody>${raceRows}</tbody>
      </table>
    </div>`;
  }).join('');

  _outstandingHtml = `<!DOCTYPE html>
<html><head><meta charset="UTF-8">
<title>Outstanding Balances — RaceOps Crest</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Barlow',sans-serif;color:#1a1a2e;padding:32px;max-width:800px;margin:0 auto;font-size:13px;}
  h1{font-family:'Barlow Condensed',sans-serif;font-size:1.6rem;font-weight:800;color:#1B3E93;letter-spacing:.04em;}
  h2{font-family:'Barlow Condensed',sans-serif;font-size:.8rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#666;margin-bottom:20px;}
  table td, table th{padding:4px 8px;border-bottom:1px solid #e8eef8;}
  @media print{body{padding:16px;}@page{margin:15mm;}}
</style>
</head><body>
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px">
    <div>
      <h1>Outstanding Balances</h1>
      <h2>Race Fees — As of ${new Date().toLocaleDateString('en-IE',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Dublin'})}</h2>
    </div>
    <div style="text-align:right;font-size:.8rem;color:#888">
      Generated ${new Date().toLocaleString('en-IE')}<br>
      RaceOps Crest
    </div>
  </div>

  <div style="display:flex;gap:24px;background:#fff3f3;border:2px solid #e8a0a0;border-radius:8px;padding:14px;margin-bottom:28px;flex-wrap:wrap;">
    <div><div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">Boats with Balance</div>
      <div style="font-size:1.6rem;font-weight:800;color:#c0392b;font-family:'Barlow Condensed',sans-serif">${boatTotals.length}</div></div>
    <div><div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">Races Affected</div>
      <div style="font-size:1.6rem;font-weight:800;color:#c0392b;font-family:'Barlow Condensed',sans-serif">${outstanding.length}</div></div>
    <div><div style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:#666;font-weight:600">Total Outstanding</div>
      <div style="font-size:1.6rem;font-weight:800;color:#c0392b;font-family:'Barlow Condensed',sans-serif">€${grandTotal}</div></div>
  </div>

  ${printBoatSections}

  <div style="border-top:3px solid #1B3E93;margin-top:8px;padding-top:10px;display:flex;justify-content:flex-end">
    <span style="font-family:'Barlow Condensed',sans-serif;font-size:1.1rem;font-weight:800;color:#c0392b">Total Outstanding: €${grandTotal}</span>
  </div>
</body></html>`;

  if(printBtn) printBtn.style.display = '';
}

function printOutstandingReport(){
  if(!_outstandingHtml) return;
  const w = window.open('','_blank');
  w.document.write(_outstandingHtml);
  w.document.close();
  w.focus();
  setTimeout(()=>w.print(), 600);
}
