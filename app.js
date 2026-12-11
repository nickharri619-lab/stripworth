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
const DIRLIST = (typeof BUYERS_DIR !== "undefined" ? BUYERS_DIR : []).map(b => ({...b, verified: false}));
const ALL = VERIFIED.concat(DIRLIST);
function card(b, near) {
  return `<div class="card buyer"><h3>${esc(b.n)}</h3>
  <div style="margin:4px 0 8px">${b.verified ? '<span class="pill">✓ Verified by StripWorth</span> '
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
if ($("city")) {
  const box = $("localResults"), cityIn = $("city");
  const find = () => {
    const t = cityIn.value.trim().toLowerCase();
    if (!t) { box.innerHTML = ""; return; }
    const st = stateOf(t);
    const near = st ? [] : ALL.filter(b => (b.a + " " + b.m).toLowerCase().includes(t));
    const nearSt = near[0] && near[0].s;
    const state = ALL.filter(b => b.s === (st || nearSt) && !near.includes(b));
    const list = near.map(b => card(b, true)).concat(state.slice(0, 9).map(b => card(b, false)));
    const code = st || nearSt;
    box.innerHTML = (list.join("") ||
      `<div class="card" style="grid-column:1/-1"><h3 style="margin-top:0">No listed buyer here yet</h3><p style="margin:0">Send us your details below anyway and we'll find you an offer, or <a href="sell-to-stripworth.html">sell directly to StripWorth</a> by mail with a free label.</p></div>`) +
      (code ? `<p class="note" style="grid-column:1/-1;margin:0"><a href="sell-test-strips-${STATE_NAMES[code].replace(/[^a-z]+/g, "-")}.html">See all buyers in ${STATE_NAMES[code].replace(/\b\w/g, c => c.toUpperCase())} →</a></p>` : "");
  };
  $("findBtn").onclick = find;
  cityIn.onkeydown = e => { if (e.key === "Enter") find(); };
}
