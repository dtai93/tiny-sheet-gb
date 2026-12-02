import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';import{join}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output',E=e=>({e}),er=x=>x?.e,V=E('#VALUE!'),N=E('#NUM!'),D=E('#DIV/0!'),Q=E('#REF!'),A=E('#N/A'),M=E('#NAME?'),X=E('#CIRC!'),R=/^\$?([A-Z])\$?(\d{1,3})$/,isN=x=>typeof x==='number',isS=x=>typeof x==='string',isB=x=>typeof x==='boolean',tr=Math.trunc,ab=Math.abs,utc=Date.UTC,fin=Number.isFinite;
function lex(s){return[...s.matchAll(/\s*("(?:[^"]|"")*"|\$?[A-Za-z]\$?\d{1,3}|\d+(?:\.\d+)?|\.\d+|[A-Za-z_]\w*|<=|>=|<>|[+\-*\/^%&=<>():,])/g)].map(m=>m[1][0]==='"'?'\0'+m[1].slice(1,-1).replace(/""/g,'"'):m[1]).concat('')}
function parse(s){let a=lex(s),i=0,d=new Set,p=()=>a[i],T=()=>a[i++],is=x=>p()===x;
function atom(){let v=T(),n;if(v[0]==='\0')n=[0,v.slice(1)];else if(/^(?:\d|\.)/.test(v))n=[0,+v];else if(v==='('){n=ex(0);T()}else if(R.test(v)){let r=v.replace(/\$/g,'');d.add(r);n=[1,r];if(is(':')){T();let b=T().replace(/\$/g,'');for(let x of range(r,b))d.add(x);n=[2,r,b]}}else if(/^[A-Za-z_]/.test(v)){let f=v.toUpperCase();if(f==='TRUE'||f==='FALSE')n=[0,f==='TRUE'];else if(is('(')){T();let q=[];if(!is(')'))do{q.push(ex(0));if(!is(','))break;T()}while(1);T();n=[4,f,q]}else n=[3]}else throw Error('formula');while(is('%')){T();n=[5,n]}return n}
function ex(m){let x;if(is('-')||is('+'))x=[6,T(),ex(6)];else x=atom();let pr={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};while(p()&&(pr[p()]||0)>m){let o=T();x=[7,o,x,ex(pr[o])]}return x}
let x=ex(0);if(p())throw Error('tail');return[x,d]}
const C=s=>s.charCodeAt(0)-64,range=(a,b)=>{let x=R.exec(a),y=R.exec(b),q=[];for(let r=Math.min(+x[2],+y[2]);r<=Math.max(+x[2],+y[2]);r++)for(let c=Math.min(C(x[1]),C(y[1]));c<=Math.max(C(x[1]),C(y[1]));c++)q.push(String.fromCharCode(c+64)+r);return q};
const dim=t=>{let a=R.exec(t[1]),b=R.exec(t[0]===1?t[1]:t[2]);return[ab(+a[2]-+b[2])+1,ab(C(a[1])-C(b[1]))+1]};
for(let id of readdirSync(I).sort()){
let cells=new Map,fs=[];for(let l of readFileSync(join(I,id,'workbook.txt'),'utf8').split('\n'))if(l){let z=l.indexOf('\t'),r=l.slice(0,z),s=l.slice(z+1);if(s[0]==='='){let q=parse(s.slice(1));cells.set(r,{a:q[0]});cells.get(r).d=q[1];fs.push(r)}else cells.set(r,{v:s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(?:\.\d+)?$/.test(s)?+s:s})}
let g=new Map;for(let r of fs)g.set(r,[...cells.get(r).d].filter(x=>cells.get(x)?.a))
let seen=new Map,path=[],cy=new Set;function visit(v){seen.set(v,1);path.push(v);for(let w of g.get(v)){if(seen.get(w)===1)for(let i=path.lastIndexOf(w);i<path.length;i++)cy.add(path[i]);else if(!seen.has(w))visit(w)}path.pop();seen.set(v,2)}
for(let r of fs)if(!seen.has(r))visit(r);
let memo=new Map;
function num(x){if(er(x))return x;if(x==null)return 0;if(isN(x))return x;if(isB(x))return+x;if(isS(x)){let m=/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)(%)?$/.exec(x.trim());return m?+m[1]/(m[2]?100:1):V}return V}
function text(x){if(er(x))return x;if(x==null)return'';if(isB(x))return x?'TRUE':'FALSE';if(isN(x))return String(+x.toPrecision(15));return isS(x)?x:V}
function boolean(x){if(er(x))return x;if(x==null)return false;if(isB(x))return x;if(isN(x))return x!==0;if(isS(x))return /^true$/i.test(x)?true:/^false$/i.test(x)?false:V;return V}
function kind(x){return isN(x)?0:isS(x)?1:isB(x)?2:-1}
function cmp(a,b){if(a==null&&b==null)return 0;if(a==null)a=kind(b)===0?0:kind(b)===1?'':false;if(b==null)b=kind(a)===0?0:kind(a)===1?'':false;let x=kind(a),y=kind(b);if(x!==y)return x-y;if(x===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0}
function sc(x){return x&&x.r?V:x}
function cell(r){if(cy.has(r))return X;if(memo.has(r))return memo.get(r);let c=cells.get(r);if(!c)return null;let v=c.a?sc(ev(c.a)):c.v;memo.set(r,v);return v}
function ev(n){if(n[0]===0)return n[1];if(n[0]===1)return cell(n[1]);if(n[0]===2)return{r:range(n[1],n[2])};if(n[0]===3)return M;
if(n[0]===5||n[0]===6){let x=sc(ev(n[0]===5?n[1]:n[2]));if(er(x))return x;if(n[0]===6&&n[1]==='+')return x;x=num(x);if(er(x))return x;return n[0]===5?x/100:n[1]==='-'?(x?-x:0):x}
if(n[0]===7){let o=n[1],a=sc(ev(n[2]));if(er(a))return a;let b=sc(ev(n[3]));if(er(b))return b;if(o==='&'){let x=text(a),y=text(b);return er(x)?x:er(y)?y:x+y}if('<>='.includes(o[0])){let c=cmp(a,b);return({'=':c===0,'<>':c!==0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0})[o]}let x=num(a);if(er(x))return x;let y=num(b);if(er(y))return y;if(o==='/'&&y===0||o==='^'&&!x&&!y)return o==='/'?D:N;if(o==='^'&&!x&&y<0)return D;let z=o==='+'?x+y:o==='-'?x-y:o==='*'?x*y:o==='/'?x/y:x**y;return fin(z)?z||0:N}return call(n)}
const val=x=>sc(ev(x)),arg=x=>num(val(x));
function call(n){let a=n[2],f=n[1],bad=(l,h=l)=>a.length<l||a.length>h;if(f==='IF'){if(bad(2,3))return V;let c=boolean(val(a[0]));return er(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false}
if(/^(SUM|AVERAGE|MIN|MAX|COUNT|CONCAT)$/.test(f)){if(!a.length)return V;let g=a.map(x=>[x[0]>0&&x[0]<3,x[0]===1?[cell(x[1])]:x[0]===2?range(x[1],x[2]).map(cell):[val(x)]]);if(f==='CONCAT'){let s='';for(let q of g)for(let x of q[1]){x=text(x);if(er(x))return x;s+=x}return s}
if(f==='COUNT'){let c=0;for(let q of g)for(let x of q[1])if(!er(x)&&(q[0]?isN(x):isN(x)||isB(x)||isS(x)&&!er(num(x))))c++;return c}
let v=[];for(let q of g)for(let x of q[1]){if(er(x))return x;if(q[0]){if(isN(x))v.push(x)}else{x=num(x);if(er(x))return x;v.push(x)}}if(f==='MIN')return v.length?Math.min(...v):0;if(f==='MAX')return v.length?Math.max(...v):0;if(f==='AVERAGE'&&!v.length)return D;let s=0;for(let x of v){s+=x;if(!fin(s))return N}return f==='AVERAGE'?s/v.length:s}
if(f==='LEN'||f==='LEFT'||f==='RIGHT'){if(bad(1,f==='LEN'?1:2))return V;let s=text(val(a[0]));if(er(s))return s;if(f==='LEN')return s.length;let q=a.length>1?arg(a[1]):1;if(er(q))return q;q=tr(q);if(q<0)return V;return f==='LEFT'?s.slice(0,q):q?s.slice(-q):''}
if(f==='INDEX'){if(bad(2,3))return V;let t=a[0];if(t[0]!==1&&t[0]!==2)return V;let[h,w]=dim(t),rr=t[0]===1?[t[1]]:range(t[1],t[2]),row=1,col=1,q;if(a.length===2){q=arg(a[1]);if(er(q))return q;if(h===1&&w>1)col=tr(q);else row=tr(q)}else{q=arg(a[1]);if(er(q))return q;row=tr(q);q=arg(a[2]);if(er(q))return q;col=tr(q)}if(row<1||col<1)return V;if(row>h||col>w)return Q;return cell(rr[(row-1)*w+col-1])}
if(f==='VLOOKUP'||f==='MATCH'){if(bad(2,f==='MATCH'?3:4))return V;let x=val(a[0]);if(er(x))return x;if(x==null)return A;let t=a[1];if(t[0]!==1&&t[0]!==2)return V;let rr=t[0]===1?[t[1]]:range(t[1],t[2]),[h,w]=dim(t),type=1;if(f==='VLOOKUP'){let q=arg(a[2]);if(er(q))return q;let c=tr(q),ap=true;if(a.length===4){ap=boolean(val(a[3]));if(er(ap))return ap}if(c<1)return V;if(c>w)return Q;type=ap?1:0;let j=find(x,rr.filter((_,i)=>i%w===0).map(cell),type);return j<0?A:cell(rr[j*w+c-1])}
if(h>1&&w>1)return A;if(a.length===3){let q=arg(a[2]);if(er(q))return q;type=Math.sign(tr(q))}let j=find(x,rr.map(cell),type);return j<0?A:j+1}
if(f==='DATE'){if(bad(3))return V;let d=[];for(let x of a){x=arg(x);if(er(x))return x;d.push(tr(x))}if(d[0]<1900||d[0]>9999)return N;let s=(utc(d[0],d[1]-1,d[2])-utc(1899,11,30))/864e5;return s<61||s>2958465?N:s}
if(f==='YEAR'||f==='MONTH'||f==='DAY'){if(bad(1))return V;let s=arg(a[0]);if(er(s))return s;s=Math.floor(s);if(s<61||s>2958465)return N;let d=new Date(utc(1899,11,30)+s*864e5);return f==='YEAR'?d.getUTCFullYear():f==='MONTH'?d.getUTCMonth()+1:d.getUTCDate()}return M}
function find(x,a,t){let j=-1;for(let i=0;i<a.length;i++){let y=a[i];if(y==null||er(y)||kind(x)!==kind(y))continue;let c=cmp(y,x);if(!t){if(!c)return i;continue}if(t>0){if(c>0)break;j=i}else{if(c<0)break;j=i}}return j}
function fmt(x){return er(x)?x.e:isS(x)?JSON.stringify(x):isB(x)?x?'TRUE':'FALSE':x||0}
mkdirSync(join(O,id),{recursive:true});writeFileSync(join(O,id,'values.txt'),fs.map(r=>r+'\t'+fmt(cell(r))+'\n').join(''))
}
