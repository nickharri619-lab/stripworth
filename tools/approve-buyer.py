"""Publish only reviewed business status. Input is a private review JSON outside this repo."""
import argparse,json,re
from pathlib import Path
from datetime import datetime,timezone
p=argparse.ArgumentParser();p.add_argument('review_file');args=p.parse_args()
root=Path(__file__).resolve().parents[1];source=Path(args.review_file).resolve()
if source.is_relative_to(root):raise SystemExit('Review file must stay outside the public repository')
r=json.loads(source.read_text())
for field in ['business_evidence','authority_confirmation','reviewer','reviewed_at','stripe_subscription_id','stripe_checked_at']:
 if not isinstance(r.get(field),str) or not r[field].strip():raise SystemExit('Missing '+field)
if r.get('decision')!='approved' or r.get('subscription_status')!='active':raise SystemExit('Requires approved review and active subscription')
now=datetime.now(timezone.utc)
for field in ['reviewed_at','stripe_checked_at']:
 d=datetime.fromisoformat(r[field].replace('Z','+00:00'))
 if d.tzinfo is None or (now-d).total_seconds() not in range(0,172801):
  # Accept fractional seconds with an explicit comparison.
  if d.tzinfo is None or not 0 <= (now-d).total_seconds() <= 172800:raise SystemExit('Review and Stripe checks must be within 48 hours')
until=datetime.fromisoformat(r['paid_through'].replace('Z','+00:00'))
if until.tzinfo is None or not 0<(until-now).total_seconds()<=32*86400:raise SystemExit('Paid-through must be a future monthly billing-period end, within 32 days')
buyers=json.loads(re.search(r'BUYERS_DIR=(\[.*?\]);',(root/'buyers.js').read_text(),re.S)[1])
if r['name'] not in {b['n'] for b in buyers}:raise SystemExit('Use exact directory business name')
f=root/'verification.js';s=f.read_text();m=re.search(r'const SW_APPROVALS = (\[.*?\]);',s,re.S);rows=json.loads(m[1]);rows=[x for x in rows if x['name']!=r['name']];rows.append({'name':r['name'],'until':until.isoformat()})
f.write_text(s[:m.start(1)]+json.dumps(rows,indent=2)+s[m.end(1):]);print('Status updated locally. Review diff, test and publish; no deployment performed.')
