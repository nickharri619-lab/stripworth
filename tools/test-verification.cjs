const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');const root=path.resolve(__dirname,'..');
const status=fs.readFileSync(root+'/verification.js','utf8'),app=fs.readFileSync(root+'/app.js','utf8'),buyers=fs.readFileSync(root+'/buyers.js','utf8');
function run(approvals,code){const ctx={document:{getElementById:()=>null,querySelectorAll:()=>[],querySelector:()=>null},console,URLSearchParams,location:{search:'',hash:''},Set,Date};vm.runInNewContext(status.replace('const SW_APPROVALS = [];','const SW_APPROVALS = '+JSON.stringify(approvals)+';')+'\n'+buyers+'\n'+app+'\n'+code,ctx);}
run([],`if(ALL.some(b=>b.verified))throw Error('unapproved buyer');`);
const name='Cleveland Diabetic Supply Buyback (clemedicalbuyback.com)';run([{name,until:'2099-01-01T00:00:00Z'}],`if(findBuyers('OH').state[0].n!==${JSON.stringify(name)})throw Error('priority'); if(!card(findBuyers('OH').state[0],false).includes('✓ Verified'))throw Error('badge');`);
run([{name,until:'2000-01-01T00:00:00Z'}],`if(ALL.some(b=>b.verified))throw Error('expired');`);
for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.html'))){let s=fs.readFileSync(root+'/'+f,'utf8');if(s.includes('src="app.js"'))assert(s.indexOf('src="verification.js"')<s.indexOf('src="app.js"')&&s.includes('src="verification.js"'),f);}
console.log('PASS: no unapproved badges, geographic search ranking, badge rendering, expiry, script order');
