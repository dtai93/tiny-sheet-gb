import*as f from'node:fs'
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output',er=x=>x?.e,V={e:'#VALUE!'},N={e:'#NUM!'},D={e:'#DIV/0!'},Q={e:'#REF!'},A={e:'#N/A'},M={e:'#NAME?'},X={e:'#CIRC!'},Z='(()=>{throw M})()',J=/^\$?([A-Z])\$?(\d{1,3})$/,nn=x=>typeof x==='number',ss=x=>typeof x==='string',bb=x=>typeof x==='boolean',tr=Math.trunc,ab=Math.abs,utc=Date.UTC,fin=isFinite,mn=Math.min,mx=Math.max,C=s=>s.charCodeAt()-64;
const nu=x=>{if(er(x))return x;if(x==null)return 0;if(nn(x)||bb(x))return+x;if(ss(x)){let m=/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%)?$/i.exec(x.trim());return m?+m[1]/(m[2]?100:1):V}return V}
const tx=x=>{if(er(x))return x;if(x==null)return'';if(bb(x))return x?'TRUE':'FALSE';if(nn(x))return''+ +x.toPrecision(15);return ss(x)?x:V}
const bo=x=>{if(er(x))return x;if(x==null)return false;if(bb(x))return x;if(nn(x))return x!==0;if(ss(x))return /^true$/i.test(x)?true:/^false$/i.test(x)?false:V;return V}
const ki=x=>nn(x)?0:ss(x)?1:bb(x)?2:-1
const cm=(a,b)=>{let z=[0,'',false];if(a==null)a=z[ki(b)]??0;if(b==null)b=z[ki(a)]??0;let x=ki(a),y=ki(b);if(x!==y)return x-y;if(x&1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0}
const rg=(a,b)=>{let x=J.exec(a),y=J.exec(b),q=[];for(let r=mn(+x[2],+y[2]);r<=mx(+x[2],+y[2]);r++)for(let c=mn(C(x[1]),C(y[1]));c<=mx(C(x[1]),C(y[1]));c++)q.push(String.fromCharCode(c|64)+r);return q};
const lex=s=>[...s.matchAll(/\s*("(?:[^"]|"")*"|\$?[A-Z]\$?\d{1,3}|\d*\.\d+|\d+|\w+|<=|>=|<>|\S)/g)].map(m=>m[1][0]==='"'?'\0'+m[1].slice(1,-1).replaceAll('""','"'):m[1])
const parse=s=>{let a=lex(s),i=0,d=[],p=()=>a[i],T=()=>a[i++],is=x=>p()==x;
const atom=()=>{let v=T(),n;if(v[0]==='\0')n=JSON.stringify(v.slice(1));else if(!isNaN(v))n=v;else if(v==='('){n=ex(0);T()}else if(J.test(v)){let r=v.replaceAll('$','');d.push(r);n='G("'+r+'")';if(is(':')){T();let b=T().replaceAll('$','');d.push(...rg(r,b));n='R("'+r+'","'+b+'")'}}else{let fn=v.toUpperCase();if(fn==='TRUE'||fn==='FALSE')n=fn.toLowerCase();else if(is('(')){T();let q=[];if(!is(')'))do{q.push(ex(0));if(!is(','))break;T()}while(1);T();n=fn==='IF'?'(B('+q[0]+')?'+(q[1]===undefined?'false':q[1])+':'+(q[2]===undefined?'false':q[2])+')':fn in F?'F.'+fn+'('+q.join(',')+')':Z}else n=Z}while(is('%')){T();n='(U('+n+')/100)'}return n}
let pr={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5},op={'=':'!K(@,#)','<>':'!!K(@,#)','<':'K(@,#)<0','>':'K(@,#)>0','<=':'K(@,#)<1','>=':'K(@,#)>-1','&':'T(@)+T(#)','+':'U(@)+U(#)','-':'U(@)-U(#)','*':'U(@)*U(#)','/':'W(U(@),U(#))','^':'P(U(@),U(#))'};
const ex=m=>{let x;if(is('-')||is('+')){let o=T();x=o==='-'?'-(U('+ex(6)+'))':ex(6)}else x=atom();while(p()&&(pr[p()]||0)>m){let o=T(),r=ex(pr[o]);x=op[o].replace('#',r).replace('@',x)}return x}
let x=ex(0);return[x,d]}
const P=(a,b)=>{if(!a&&!b)throw N;if(!a&&b<0)throw D;let z=a**b;if(!fin(z))throw N;return z||0};const W=(a,b)=>{if(!b)throw D;let z=a/b;if(!fin(z))throw N;return z||0}
function fd(x,a,t){let j=-1;for(let i=0;i<a.length;i++){let y=a[i];if(y==null||er(y))continue;let c=cm(y,x);if(!t&&!c)return i;if(t&&(t>0?c>0:c<0))break;if(t)j=i}return j}
const F={
SUM:(...a)=>agg(0,a),
AVERAGE:(...a)=>agg(1,a),
MIN:(...a)=>agg(2,a),
MAX:(...a)=>agg(3,a),
COUNT:(...a)=>agg(4,a),
CONCAT:(...a)=>agg(5,a),
LEN:s=>text(0,s),
LEFT:(s,n=1)=>text(1,s,n),
RIGHT:(s,n=1)=>text(2,s,n),
INDEX:(t,r,c)=>{let z=sh(t);if(!z)throw V;let[rr,hh,ww]=z,row=1,col=1;if(c===undefined){let q=int(r);if(er(q))throw q;if(hh<2&&ww>1)col=q;else row=q}else{row=int(r);if(er(row))throw row;col=int(c);if(er(col))throw col}if(row<1||col<1)throw V;if(row>hh||col>ww)throw Q;return rr[(row-1)*ww+col-1]},
VLOOKUP:(x,t,c,ap=true)=>look(0,x,t,c,ap),
MATCH:(x,t,q)=>look(1,x,t,q),
DATE:(y,m,d)=>{let a=[y,m,d].map(int);for(let v of a)if(er(v))throw v;if(a[0]<1900||a[0]>9999)throw N;let s=(utc(a[0],a[1]-1,a[2])-utc(1899,11,30))/864e5;if(s<61||s>2958465)throw N;return s},
YEAR:s=>date(s,0),
MONTH:s=>date(s,1),
DAY:s=>date(s,2)
};
function sh(t){return t?.r?[t.r,t.h,t.w]:ss(t)?[[t],1,1]:null}
function look(k,x,t,c,q){if(er(x))throw x;if(x==null)throw A;let z=sh(t);if(!t?.r)throw V;let[r,h,w]=z;if(k){if(h>1&&w>1)throw A;if(c!==undefined){c=int(c);if(er(c))throw c;c=Math.sign(c)}else c=1;let j=fd(x,r,c);return j<0?A:j+1}c=int(c);if(er(c))throw c;let a=bo(q);if(er(a))throw a;if(c<1)throw V;if(c>w)throw Q;let j=fd(x,r.filter((_,i)=>i%w===0),a?1:0);return j<0?A:r[j*w+c-1]}
function agg(k,a){if(k>3&&!a.length)throw V;let v=[],s=0,c=0,t='';for(let q of a){let r=q?.r;for(let x of r||[q]){if(k===4){if(!er(x)&&(r?nn(x):nn(x)||bb(x)||ss(x)&&!er(nu(x))))c++;continue}if(er(x))throw x;if(k===5){x=tx(x);if(er(x))throw x;t+=x;continue}if(r){if(nn(x))v.push(x)}else{x=nu(x);if(er(x))throw x;v.push(x)}}}if(k===4)return c;if(k===5)return t;if(k<2){if(k&&!v.length)throw D;for(let x of v){s+=x;if(!fin(s))throw N}return k?s/v.length:s}return v.length?(k===2?mn(...v):mx(...v)):0}
function text(k,s,n=1){let t=tx(s);if(er(t))throw t;if(!k)return t.length;let q=int(n);if(er(q))throw q;if(q<0)throw V;return k===1?t.slice(0,q):q?t.slice(-q):''}
function date(s,k){let n=nu(s);if(er(n))throw n;n=tr(n);if(n<61||n>2958465)throw N;let d=new Date(utc(1899,11,30)+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
function int(x){return er(x=nu(x))?x:tr(x)}
let G,R,U,T,K,B,H;
for(let id of f.readdirSync(I)){
let cs={},fs=[],code={};
for(let l of f.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n'))if(l){let z=l.indexOf('\t'),r=l.slice(0,z),s=l.slice(z+1);if(s[0]==='='){let[js,d]=parse(s.slice(1));code[r]=js;cs[r]=d;fs.push(r)}else cs[r]=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(?:\.\d+)?$/.test(s)?+s:s}
let done=new Set,st=[],cy=new Set,visit=v=>{st.push(v);for(let w of cs[v]||[])if(code[w]!==undefined){let i=st.indexOf(w);if(i<0)done.has(w)||visit(w);else while(i<st.length)cy.add(st[i++])}done.add(v);st.pop()}
for(let r of fs)done.has(r)||visit(r);
let memo={};
G=r=>{if(cy.has(r))return X;let c=cs[r];if(code[r]===undefined)return c??null;if(memo[r]!==undefined)return memo[r];let v;try{v=eval(code[r])}catch(e){v=e&&e.e?e:V}return memo[r]=v?.r?V:v};
R=(a,b)=>{let x=J.exec(a),y=J.exec(b);return{r:rg(a,b).map(G),h:ab(+x[2]-+y[2])+1,w:ab(C(x[1])-C(y[1]))+1}};
H=(x,f)=>{let v=f(x);if(er(v))throw v;return v};B=x=>H(x,bo);U=x=>H(x,nu);T=x=>H(x,tx);
K=(a,b)=>cm(a,b);
Object.assign(globalThis,{G,R,U,T,K,B,F,M,P,W});
const fmt=x=>x?.e||(ss(x)?JSON.stringify(x):bb(x)?x?'TRUE':'FALSE':x||0);
f.mkdirSync(O+'/'+id,{recursive:true});f.writeFileSync(O+'/'+id+'/values.txt',fs.map(r=>{let v;try{v=G(r)}catch(e){v=e&&e.e?e:V}return r+'\t'+fmt(v)+'\n'}).join(''))
}
