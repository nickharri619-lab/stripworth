const PHONE = "+13479460494";
const CONTACT_EMAIL = "leads@stripworth.com";
const SMS = "sms:" + PHONE + "?&body=" + encodeURIComponent("Hi StripWorth, I have some supplies to sell: ");
const $ = id => document.getElementById(id);
document.querySelectorAll("[data-sms]").forEach(a => a.href = SMS);
document.querySelectorAll("[data-email]").forEach(a => a.href = "mailto:" + CONTACT_EMAIL + "?subject=" +
  encodeURIComponent("Selling diabetic supplies") + "&body=" +
  encodeURIComponent("Hi StripWorth,\n\nWhat I have (brand, box size, how many):\n\nZIP code:\n\n"));
const GROUP = {strips: "strips", cgm: "cgm", pump: "pump", lancets: "other", meters: "other", needles: "other"};
const norm = s => s.toLowerCase().replace(/[-\s]/g, "");
if (typeof PRICES !== "undefined") {
  document.querySelectorAll("[data-updated]").forEach(e => e.textContent = "Updated " +
    new Date(PRICES.built + "T12:00").toLocaleDateString("en-US", {month: "long", year: "numeric"}));
  document.querySelectorAll("[data-count]").forEach(e => e.textContent = PRICES.items.length);
}
if ($("rows")) {
  let cat = "all";
  const rows = $("rows"), q = $("q");
  const draw = () => {
    const s = norm(q.value);
    rows.innerHTML = PRICES.items.filter(p => (cat === "all" || GROUP[p.cat] === cat) && norm(p.name).includes(s))
      .map(p => {
        const t = p.tiers;
        return `<tr><td>${p.name}</td><td class="num">$${t[0].pay}</td><td style="font-size:14px;color:var(--muted)">${
          t.length > 1 || t[0].label ? t.map(x => (x.label || "Mint") + ": $" + x.pay).join(" · ") : ""}</td></tr>`;
      }).join("") || '<tr><td colspan="3">No match. Try another brand, or <a href="index.html#offer">ask us</a>.</td></tr>';
  };
  $("tabs").onclick = e => {
    if (e.target.tagName !== "BUTTON") return;
    document.querySelectorAll("#tabs button").forEach(b => b.classList.remove("on"));
    e.target.classList.add("on"); cat = e.target.dataset.cat; draw();
  };
  q.oninput = draw;
  const pre = new URLSearchParams(location.search).get("q");
  if (pre) q.value = pre;
  draw();
}
if ($("quick")) {
  const POPULAR = ["Freestyle Lite 100ct", "Accu Chek Aviva Plus 100ct", "Contour Next 7312 100ct",
    "Dexcom G7 Retail Sensor 012", "Libre 3 Plus Sensor", "Omnipod 5 5 Pack G6/G7 Retail"];
  const box = $("quick"), q = $("qq");
  const show = list => box.innerHTML = list.slice(0, 6).map(p =>
    `<div class="qi"><span>${p.name}</span><b>up to $${p.tiers[0].pay}</b></div>`).join("") ||
    `<div class="qi"><span>No match yet. <a href="prices.html">Browse all prices</a> or text us a photo.</span></div>`;
  const draw = () => {
    const s = norm(q.value);
    show(s ? PRICES.items.filter(p => norm(p.name).includes(s))
           : POPULAR.map(n => PRICES.items.find(p => p.name === n)).filter(Boolean));
    $("qmore").href = "prices.html" + (s ? "?q=" + encodeURIComponent(q.value) : "");
  };
  q.oninput = draw; draw();
}
const TALLY_ID = "EqXWkr";
const tallySrc = buyer => `https://tally.so/embed/${TALLY_ID}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1` +
  (buyer ? `&buyer=${encodeURIComponent(buyer)}` : "");
if ($("sellForm")) {
  const f = $("sellForm");
  f.dataset.tallySrc = tallySrc(f.dataset.buyer || "");
  // Tally's own embed script sizes the iframe to the form so Submit is always visible
  const t = document.createElement("script");
  t.src = "https://tally.so/widgets/embed.js";
  t.onload = () => { if (window.Tally) Tally.loadEmbeds(); else f.src = f.dataset.tallySrc; };
  t.onerror = () => { f.src = f.dataset.tallySrc; };
  document.body.appendChild(t);
}
function pickBuyer(n) {
  const f = $("sellForm"), u = tallySrc(n);
  f.dataset.tallySrc = u; f.src = u;
  f.scrollIntoView({behavior: "smooth"});
}
const VERIFIED = [];
const STATE_NAMES = {AL:"alabama",AK:"alaska",AZ:"arizona",AR:"arkansas",CA:"california",CO:"colorado",CT:"connecticut",DE:"delaware",DC:"washington dc",
  FL:"florida",GA:"georgia",HI:"hawaii",ID:"idaho",IL:"illinois",IN:"indiana",IA:"iowa",KS:"kansas",KY:"kentucky",LA:"louisiana",ME:"maine",MD:"maryland",
  MA:"massachusetts",MI:"michigan",MN:"minnesota",MS:"mississippi",MO:"missouri",MT:"montana",NE:"nebraska",NV:"nevada",NH:"new hampshire",NJ:"new jersey",
  NM:"new mexico",NY:"new york",NC:"north carolina",ND:"north dakota",OH:"ohio",OK:"oklahoma",OR:"oregon",PA:"pennsylvania",RI:"rhode island",
  SC:"south carolina",SD:"south dakota",TN:"tennessee",TX:"texas",UT:"utah",VT:"vermont",VA:"virginia",WA:"washington",WV:"west virginia",WI:"wisconsin",WY:"wyoming"};
const NYC = ["new york city", "nyc", "manhattan", "brooklyn", "queens", "bronx", "staten island"];
const esc = s => String(s || "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const DIRLIST = (typeof BUYERS_DIR !== "undefined" ? BUYERS_DIR : []).map(b => ({...b, verified: swVerified(b.n)}));
const ALL = VERIFIED.concat(DIRLIST);
function card(b, near) {
  return `<div class="card buyer"><h3>${esc(b.n)}</h3>
  <div style="margin:4px 0 8px">${b.own ? '<span class="pill">StripWorth</span> ' : b.verified ? '<span class="pill">✓ Verified by StripWorth</span> '
    : '<span class="pill warn" title="Found in public listings. Not checked by StripWorth and not affiliated.">Unverified</span> '}${
    near ? '<span class="pill soft">Serves your area</span>' : ''}</div>
  <ul><li>${esc(b.a)}</li><li>${esc(b.how)}</li><li>Buys: ${esc(b.buys)}</li>${b.pay ? `<li>Pays: ${esc(b.pay)}</li>` : ""}</ul>
  <a class="btn" href="#offer" onclick='pickBuyer(${JSON.stringify(b.n).replace(/'/g, "")});return false'>Request an offer</a></div>`;
}
function stateOf(t) {
  if (NYC.includes(t)) return "NY";
  const up = t.toUpperCase();
  if (STATE_NAMES[up]) return up;
  return Object.keys(STATE_NAMES).find(k => STATE_NAMES[k] === t) || null;
}
// ZIP code -> state (first 3 digits)
const ZIP3 = [["DC",200,205],["AL",350,369],["AK",995,999],["AZ",850,865],["AR",716,729],["CA",900,961],["CO",800,816],["CT",60,69],["DE",197,199],
  ["FL",320,349],["GA",300,319],["GA",398,399],["HI",967,968],["ID",832,838],["IL",600,629],["IN",460,479],["IA",500,528],["KS",660,679],["KY",400,427],
  ["LA",700,714],["ME",39,49],["MD",206,219],["MA",10,27],["MI",480,499],["MN",550,567],["MS",386,397],["MO",630,658],["MT",590,599],["NE",680,693],
  ["NV",889,898],["NH",30,38],["NJ",70,89],["NM",870,884],["NY",100,149],["NC",270,289],["ND",580,588],["OH",430,459],["OK",730,749],["OR",970,979],
  ["PA",150,196],["RI",28,29],["SC",290,299],["SD",570,577],["TN",370,385],["TX",750,799],["TX",885,885],["UT",840,847],["VT",50,59],["VA",201,201],
  ["VA",220,246],["WA",980,994],["WV",247,268],["WI",530,549],["WY",820,831]];
const NYC_ZIP3 = [100,101,102,103,104,110,111,112,113,114,116];
const titleCase = s => s.replace(/\b\w/g, c => c.toUpperCase());
// StripWorth's own NYC pickup network (see sell-test-strips-nyc.html) is listed first for NYC searches
const SW_NYC = {n: "StripWorth NYC pickup", s: "NY", m: "NYC", a: "All 5 boroughs: Brooklyn, Queens, the Bronx, Manhattan, Staten Island",
  how: "A local buyer comes to you, usually the same day", buys: "Sealed test strips, CGM sensors, pump supplies", pay: "Cash or Zelle on the spot", verified: true, own: true};
function findBuyers(raw) {
  let t = raw.trim().toLowerCase().replace(/,?\s+usa?$/, "");
  if (!t) return null;
  let label = titleCase(raw.trim());
  const zip = t.match(/^\d{5}/);
  if (zip) {
    const z3 = +zip[0].slice(0, 3);
    if (NYC_ZIP3.includes(z3)) { t = "nyc"; label = "New York City"; }
    else {
      const hit = ZIP3.find(([, a, b]) => z3 >= a && z3 <= b);
      if (!hit) return {near: [], state: [], code: null, label: zip[0]};
      t = STATE_NAMES[hit[0]]; label = titleCase(t) + " (" + zip[0] + ")";
    }
  }
  t = t.replace(/,\s*[a-z]{2}$/, "").trim();          // "houston, tx" -> "houston"
  if (!zip) label = titleCase(t);
  let near, code;
  if (NYC.includes(t)) {
    code = "NY";
    near = [SW_NYC].concat(ALL.filter(b => /nyc|new york city|brooklyn|queens|bronx|manhattan|staten/i.test(b.m + " " + b.a)));
  } else {
    const st = stateOf(t);
    near = st ? [] : ALL.filter(b => (b.a + " " + b.m).toLowerCase().includes(t));
    code = st || (near[0] && near[0].s) || null;
  }
  const state = code ? ALL.filter(b => b.s === code && !near.includes(b)) : [];
  near.sort(swPriority); state.sort(swPriority);
  return {near, state, code, label};
}
function drawBuyers(box, raw) {
  const r = findBuyers(raw);
  if (!r) { box.innerHTML = ""; return; }
  const nearShown = r.near.slice(0, 12), stateShown = r.state.slice(0, Math.max(3, 9 - nearShown.length));
  const list = nearShown.map(b => card(b, true)).concat(stateShown.map(b => card(b, false)));
  const total = r.near.length + r.state.length;
  const stName = r.code ? titleCase(STATE_NAMES[r.code]) : "";
  const isState = r.code && !r.near.length;
  const head = !list.length ? "" : `<p class="found" style="grid-column:1/-1">` + (isState
    ? `<b>${r.state.length} buyer${r.state.length === 1 ? "" : "s"} in ${esc(stName)}.</b>`
    : `<b>${r.near.length} buyer${r.near.length === 1 ? "" : "s"} near ${esc(r.label)}</b>${stateShown.length ? `, plus ${r.state.length} more in ${esc(stName)}` : ""}.`) +
    ` Pick one to request an offer, or text us and we'll pick the best one for you.</p>`;
  box.innerHTML = head + (list.join("") ||
    `<div class="card" style="grid-column:1/-1"><h3>No listed buyer near ${esc(r.label)} yet</h3><p style="margin:6px 0 0;color:var(--muted)">Text us a photo or fill in the form below and we'll find you an offer anyway, or <a href="sell-to-stripworth.html">sell directly to StripWorth</a> by mail with a free label.</p></div>`) +
    (r.code ? `<p class="note" style="grid-column:1/-1;margin:0"><a href="sell-test-strips-${STATE_NAMES[r.code].replace(/[^a-z]+/g, "-")}.html">See all buyers in ${titleCase(STATE_NAMES[r.code])} →</a></p>` : "");
  if (typeof gtag === "function") gtag("event", "search", {search_term: raw.trim(), results: total});
}
if ($("city")) {
  const box = $("localResults"), cityIn = $("city");
  const go = () => { drawBuyers(box, cityIn.value); try { localStorage.setItem("sw_near", cityIn.value.trim()); } catch (e) {} };
  $("findBtn").onclick = go;
  cityIn.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  document.querySelectorAll("[data-city]").forEach(c => c.onclick = () => { cityIn.value = c.dataset.city; go(); });
  let start = new URLSearchParams(location.search).get("near") || cityIn.dataset.near || "";
  try { start = start || localStorage.getItem("sw_near") || ""; } catch (e) {}
  if (start) { cityIn.value = start; drawBuyers(box, start); }
  const focusIfAsked = () => { if (/^#(offer|near)$/.test(location.hash) && matchMedia("(hover:hover)").matches) cityIn.focus({preventScroll: true}); };
  focusIfAsked(); addEventListener("hashchange", focusIfAsked);
}

// Apply reviewed, unexpired business status to pre-rendered city/state cards.
const buyerGroups = new Set();
document.querySelectorAll('.card.buyer').forEach(el => {
  const name = el.querySelector('h3')?.textContent.trim();
  const badge = el.querySelector('.pill');
  if (!badge || !/Unverified|Verified by StripWorth/.test(badge.textContent)) return;
  const active = swVerified(name);
  badge.textContent = active ? '✓ Verified by StripWorth' : 'Unverified';
  badge.classList.toggle('warn', !active);
  badge.title = active ? 'Business contact and identity reviewed by StripWorth; membership current. Not a guarantee of payment or service.' : 'Not currently verified by StripWorth.';
  el.dataset.verified = active ? '1' : '0';
  buyerGroups.add(el.parentElement);
});
buyerGroups.forEach(group => {
  Array.from(group.children).filter(el => el.matches('.card.buyer'))
    .sort((a,b) => Number(b.dataset.verified || 0) - Number(a.dataset.verified || 0))
    .forEach(el => group.appendChild(el));
});
