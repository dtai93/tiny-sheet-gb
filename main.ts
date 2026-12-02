import*as f from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output',er=x=>x?.e,V={e:'#VALUE!'},N={e:'#NUM!'},D={e:'#DIV/0!'},Q={e:'#REF!'},A={e:'#N/A'},M={e:'#NAME?'},X={e:'#CIRC!'},R=/^\$?([A-Z])\$?(\d{1,3})$/,isN=x=>typeof x==='number',isS=x=>typeof x==='string',isB=x=>typeof x==='boolean',tr=Math.trunc,ab=Math.abs,utc=Date.UTC,fin=Number.isFinite;
function lex(s){return[...s.matchAll(/\s*("(?:[^"]|"")*"|\$?[A-Z]\$?\d{1,3}|\d*\.\d+|\d+|[A-Za-z_]\w*|<=|>=|<>|\S)/g)].map(m=>m[1][0]==='"'?'\0'+m[1].slice(1,-1).replaceAll('""','"'):m[1]).concat('')}
function parse(s){let a=lex(s),i=0,d=[],p=()=>a[i],T=()=>a[i++],is=x=>p()===x;
function atom(){let v=T(),n;if(v[0]==='\0')n=[0,v.slice(1)];else if(!isNaN(v))n=[0,+v];else if(v==='('){n=ex(0);T()}else if(R.test(v)){let r=v.replaceAll('$','');d.push(r);n=[1,r];if(is(':')){T();let b=T().replaceAll('$','');d.push(...rg(r,b));n=[2,r,b]}}else{let f=v.toUpperCase();if(f==='TRUE'||f==='FALSE')n=[0,f==='TRUE'];else if(is('(')){T();let q=[];if(!is(')'))do{q.push(ex(0));if(!is(','))break;T()}while(1);T();n=[4,f,q]}else n=[3]}while(is('%')){T();n=[5,n]}return n}
function ex(m){let x;if(is('-')||is('+'))x=[6,T(),ex(6)];else x=atom();let pr={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};while(p()&&(pr[p()]||0)>m){let o=T();x=[7,o,x,ex(pr[o])]}return x}
let x=ex(0);return[x,d]}
const C=s=>s.charCodeAt()-64,rg=(a,b)=>{let x=R.exec(a),y=R.exec(b),q=[];for(let r=Math.min(+x[2],+y[2]);r<=Math.max(+x[2],+y[2]);r++)for(let c=Math.min(C(x[1]),C(y[1]));c<=Math.max(C(x[1]),C(y[1]));c++)q.push(String.fromCharCode(c|64)+r);return q};
const dm=t=>{let a=R.exec(t[1]),b=R.exec(t[0]===1?t[1]:t[2]);return[ab(+a[2]-+b[2])+1,ab(C(a[1])-C(b[1]))+1]};
for(let id of f.readdirSync(I)){
let cs={},fs=[];for(let l of f.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n'))if(l){let z=l.indexOf('\t'),r=l.slice(0,z),s=l.slice(z+1);if(s[0]==='='){let q=parse(s.slice(1));cs[r]=[q[0],q[1]];fs.push(r)}else cs[r]=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(?:\.\d+)?$/.test(s)?+s:s}
let done=new Set,st=[],cy=new Set;function visit(v){st.push(v);for(let w of cs[v][1])if(Array.isArray(cs[w])){let i=st.indexOf(w);if(i<0){if(!done.has(w))visit(w)}else for(;i<st.length;i++)cy.add(st[i])}done.add(v);st.pop()}
for(let r of fs)if(!done.has(r))visit(r);
function nu(x){if(er(x))return x;if(x==null)return 0;if(isN(x))return x;if(isB(x))return+x;if(isS(x)){let m=/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%)?$/i.exec(x.trim());return m?+m[1]/(m[2]?100:1):V}return V}
function tx(x){if(er(x))return x;if(x==null)return'';if(isB(x))return x?'TRUE':'FALSE';if(isN(x))return''+ +x.toPrecision(15);return isS(x)?x:V}
function bo(x){if(er(x))return x;if(x==null)return false;if(isB(x))return x;if(isN(x))return x!==0;if(isS(x))return /^true$/i.test(x)?true:/^false$/i.test(x)?false:V;return V}
function ki(x){return isN(x)?0:isS(x)?1:isB(x)?2:-1}
function cm(a,b){let z=[0,'',false];if(a==null)a=z[ki(b)]??0;if(b==null)b=z[ki(a)]??0;let x=ki(a),y=ki(b);if(x!==y)return x-y;if(x&1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0}
function sc(x){return x&&x.r?V:x}
function get(r){if(cy.has(r))return X;let c=cs[r];if(!Array.isArray(c))return c??null;if(c.length<3)c[2]=val(c[0]);return c[2]}
function ev(n){if(n[0]<4)return n[0]===0?n[1]:n[0]===1?get(n[1]):n[0]===2?{r:rg(n[1],n[2])}:M;
if(n[0]===5||n[0]===6){let x=val(n[0]===5?n[1]:n[2]);if(er(x))return x;if(n[0]===6&&n[1]==='+')return x;x=nu(x);if(er(x))return x;return n[0]===5?x/100:n[1]==='-'?(x?-x:0):x}
if(n[0]===7){let o=n[1],a=val(n[2]);if(er(a))return a;let b=val(n[3]);if(er(b))return b;if(o==='&'){let x=tx(a),y=tx(b);return er(x)?x:er(y)?y:x+y}if('<>='.includes(o[0])){let c=cm(a,b);return({'=':c===0,'<>':c!==0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0})[o]}let x=nu(a);if(er(x))return x;let y=nu(b);if(er(y))return y;if(o==='/'&&y===0||o==='^'&&!x&&!y)return o==='/'?D:N;if(o==='^'&&!x&&y<0)return D;let z=[x+y,x-y,x*y,x/y,x**y]['+-*/^'.indexOf(o)];return fin(z)?z||0:N}return call(n)}
const val=x=>sc(ev(x)),arg=x=>nu(val(x)),integer=x=>{x=arg(x);return er(x)?x:tr(x)};
function call(n){let a=n[2],f=n[1],bad=(l,h=l)=>a.length<l||a.length>h;if(f==='IF'){if(bad(2,3))return V;let c=bo(val(a[0]));return er(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false}
if(/^(SUM|AVERAGE|MIN|MAX|COUNT|CONCAT)$/.test(f)){if(!a.length)return V;let g=a.map(x=>[x[0]>0&&x[0]<3,x[0]===1?[get(x[1])]:x[0]===2?rg(x[1],x[2]).map(get):[val(x)]]);if(f==='CONCAT'){let s='';for(let q of g)for(let x of q[1]){x=tx(x);if(er(x))return x;s+=x}return s}
if(f==='COUNT'){let c=0;for(let q of g)for(let x of q[1])if(!er(x)&&(q[0]?isN(x):isN(x)||isB(x)||isS(x)&&!er(nu(x))))c++;return c}
let v=[];for(let q of g)for(let x of q[1]){if(er(x))return x;if(q[0]){if(isN(x))v.push(x)}else{x=nu(x);if(er(x))return x;v.push(x)}}if(f==='MIN')return v.length?Math.min(...v):0;if(f==='MAX')return v.length?Math.max(...v):0;if(f==='AVERAGE'&&!v.length)return D;let s=0;for(let x of v){s+=x;if(!fin(s))return N}return f==='AVERAGE'?s/v.length:s}
if(f==='LEN'||f==='LEFT'||f==='RIGHT'){if(bad(1,f==='LEN'?1:2))return V;let s=tx(val(a[0]));if(er(s))return s;if(f==='LEN')return s.length;let q=a.length>1?integer(a[1]):1;if(er(q))return q;if(q<0)return V;return f==='LEFT'?s.slice(0,q):q?s.slice(-q):''}
if(f==='INDEX'){if(bad(2,3))return V;let t=a[0];if(t[0]!==1&&t[0]!==2)return V;let[h,w]=dm(t),rr=t[0]===1?[t[1]]:rg(t[1],t[2]),row=1,col=1,q;if(a.length===2){q=integer(a[1]);if(er(q))return q;if(h===1&&w>1)col=q;else row=q}else{row=integer(a[1]);if(er(row))return row;col=integer(a[2]);if(er(col))return col}if(row<1||col<1)return V;if(row>h||col>w)return Q;return get(rr[(row-1)*w+col-1])}
if(f==='VLOOKUP'||f==='MATCH'){if(bad(2,f==='MATCH'?3:4))return V;let x=val(a[0]);if(er(x))return x;if(x==null)return A;let t=a[1];if(t[0]!==1&&t[0]!==2)return V;let rr=t[0]===1?[t[1]]:rg(t[1],t[2]),[h,w]=dm(t),type=1;if(f==='VLOOKUP'){let c=integer(a[2]);if(er(c))return c;let ap=true;if(a.length===4){ap=bo(val(a[3]));if(er(ap))return ap}if(c<1)return V;if(c>w)return Q;type=ap?1:0;let j=fd(x,rr.filter((_,i)=>i%w===0).map(get),type);return j<0?A:get(rr[j*w+c-1])}
if(h>1&&w>1)return A;if(a.length===3){let q=integer(a[2]);if(er(q))return q;type=Math.sign(q)}let j=fd(x,rr.map(get),type);return j<0?A:j+1}
if(f==='DATE'){if(bad(3))return V;let d=[];for(let x of a){x=integer(x);if(er(x))return x;d.push(x)}if(d[0]<1900||d[0]>9999)return N;let s=(utc(d[0],d[1]-1,d[2])-utc(1899,11,30))/864e5;return s<61||s>2958465?N:s}
if(/^(YEAR|MONTH|DAY)$/.test(f)){if(bad(1))return V;let s=arg(a[0]);if(er(s))return s;s=Math.floor(s);if(s<61||s>2958465)return N;let d=new Date(utc(1899,11,30)+s*864e5);return f==='YEAR'?d.getUTCFullYear():f==='MONTH'?d.getUTCMonth()+1:d.getUTCDate()}return M}
function fd(x,a,t){let j=-1;for(let i=0;i<a.length;i++){let y=a[i];if(y==null||er(y)||ki(x)!==ki(y))continue;let c=cm(y,x);if(!t&&!c)return i;if(t&&(t>0?c>0:c<0))break;if(t)j=i}return j}
const fmt=x=>x?.e||(isS(x)?JSON.stringify(x):isB(x)?x?'TRUE':'FALSE':x||0);
f.mkdirSync(O+'/'+id,{recursive:true});f.writeFileSync(O+'/'+id+'/values.txt',fs.map(r=>r+'\t'+fmt(get(r))+'\n').join(''))
}
