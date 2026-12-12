// Public status only. Never put identity documents, email, phone or Stripe IDs here.
const SW_APPROVALS = [];
function swVerified(name, now = Date.now()) {
  return SW_APPROVALS.some(r => r.name === name && Number.isFinite(Date.parse(r.until)) && Date.parse(r.until) > now);
}
function swPriority(a, b) { return Number(!!b.verified) - Number(!!a.verified); }
