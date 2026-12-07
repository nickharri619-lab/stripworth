const PHONE = "+13479460494";
const CONTACT_EMAIL = "stripworth.leads@gmail.com";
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
if ($("sellForm")) $("sellForm").src = tallySrc($("sellForm").dataset.buyer || "");
function pickBuyer(n) { $("sellForm").src = tallySrc(n); $("sellForm").scrollIntoView({behavior: "smooth"}); }
const BUYERS = [
  {name: "Paul — NYC (all 5 boroughs)", state: "NY", areas: ["new york city", "nyc", "manhattan", "brooklyn", "queens", "bronx", "staten island"],
   pickup: true, pays: "Cash · Zelle", speed: "Paid on the spot", buys: "Diabetic supplies", recurring: true, verified: true},
  {name: "Diabetic Supply Guys — Orlando", state: "FL", areas: ["orlando"],
   pickup: true, pays: "Ask when you request an offer", speed: "Local pickup", buys: "Strips · CGMs · Omnipods", recurring: false, verified: false},
];
const STATES = {ny: "NY", "new york": "NY", fl: "FL", florida: "FL", ca: "CA", california: "CA", me: "ME", maine: "ME", pa: "PA", pennsylvania: "PA"};
const CITY_STATE = {"new york city": "NY", nyc: "NY", manhattan: "NY", brooklyn: "NY", queens: "NY", bronx: "NY", "staten island": "NY", "long island": "NY",
  miami: "FL", orlando: "FL", tampa: "FL", jacksonville: "FL", "fort lauderdale": "FL", "los angeles": "CA", "san diego": "CA", "san francisco": "CA",
  sacramento: "CA", "san jose": "CA", portland: "ME", bangor: "ME", lewiston: "ME", philadelphia: "PA", pittsburgh: "PA", allentown: "PA",
  harrisburg: "PA", scranton: "PA"};
function card(b, near) {
  return `<div class="card buyer"><h3>${b.name}</h3>
  <div style="margin:4px 0 8px">${b.verified ? '<span class="pill">✓ Verified by StripWorth</span> '
    : '<span class="pill" style="background:#fff4e5;color:#8a5a00" title="Listed from public info. StripWorth has not checked this buyer yet.">Unverified</span> '}${
    near ? '<span class="pill" style="background:#eef1f7;color:var(--muted)">Serves your area</span>' : ''}</div>
  <ul><li>${b.pickup ? "Picks up locally" : "Mail-in only"}</li><li>Pays: ${b.pays} · ${b.speed}</li><li>Buys: ${b.buys}</li>${
    b.recurring ? "<li>Better rates for regular sellers</li>" : ""}</ul>
  <a class="btn" href="#offer" onclick="pickBuyer('${b.name.replace(/'/g, "")}');return false">Get an offer</a></div>`;
}
if ($("city")) {
  const box = $("localResults"), cityIn = $("city");
  const find = () => {
    const t = cityIn.value.trim().toLowerCase();
    if (!t) { box.innerHTML = ""; return; }
    const ck = Object.keys(CITY_STATE).find(c => c.startsWith(t));
    const st = STATES[t] || CITY_STATE[t] || (ck && CITY_STATE[ck]);
    const near = BUYERS.filter(b => b.areas.some(a => a.includes(t) || t.includes(a)));
    const state = BUYERS.filter(b => b.state === st && !near.includes(b));
    box.innerHTML = near.map(b => card(b, true)).join("") + state.map(b => card(b, false)).join("") ||
      `<div class="card" style="grid-column:1/-1"><h3 style="margin-top:0">No local buyer here yet</h3><p style="margin:0">Send us your details below anyway and we'll find you one, or <a href="prices.html#mail">sell by mail</a> with a free shipping label.</p></div>`;
  };
  $("findBtn").onclick = find;
  cityIn.onkeydown = e => { if (e.key === "Enter") find(); };
}
