import*as f from'node:fs'
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output',er=x=>x?.[0]==='#',V='#VALUE!',N='#NUM!',D='#DIV/0!',Q='#REF!',A='#N/A',M='#NAME?',X='#CIRC!',J=/^\$?([A-Z])\$?(\d{1,3})$/,nn=x=>typeof x==='number',ss=x=>typeof x==='string',bb=x=>typeof x==='boolean',tr=Math.trunc,ab=Math.abs,utc=Date.UTC,fin=isFinite,mn=Math.min,mx=Math.max,C=s=>s.charCodeAt()-64;
const cv=(x,k)=>{if(er(x))return x;if(x==null)return[0,'',false][k];if(k===1)return bb(x)?x?'TRUE':'FALSE':nn(x)?''+ +x.toPrecision(15):ss(x)?x:V;if(k===2)return bb(x)?x:nn(x)?!!x:ss(x)?/^true$/i.test(x)?true:/^false$/i.test(x)?false:V:V;if(nn(x)||bb(x))return+x;let m=ss(x)&&/^([+-]?\d*\.?\d+)(%)?$/.exec(x.trim());return m?+m[1]/(m[2]?100:1):V}
const ki=x=>nn(x)?0:ss(x)?1:bb(x)?2:-1
const cm=(a,b)=>{let z=[0,'',false];if(a==null)a=z[ki(b)]??0;if(b==null)b=z[ki(a)]??0;let x=ki(a),y=ki(b);if(x!==y)return x-y;if(x&1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0}
const rg=(a,b)=>{let x=J.exec(a),y=J.exec(b),q=[];for(let r=mn(+x[2],+y[2]);r<=mx(+x[2],+y[2]);r++)for(let c=mn(C(x[1]),C(y[1]));c<=mx(C(x[1]),C(y[1]));c++)q.push(String.fromCharCode(c|64)+r);q.h=ab(+x[2]-+y[2])+1;q.w=ab(C(x[1])-C(y[1]))+1;return q};
const lex=s=>[...s.matchAll(/\s*("[^"]*"|\$?[A-Z]\$?\d{1,3}|\d*\.\d+|\d+|\w+|<=|>=|<>|\S)/g)].map(m=>m[1])
const parse=s=>{let a=lex(s),i=0,d=[],p=()=>a[i],T=()=>a[i++],is=x=>p()==x;
const atom=()=>{let v=T(),n;if(v[0]==='"')n=JSON.stringify(v.slice(1,-1));else if(!isNaN(v))n=v;else if(v==='('){n=ex(0);T()}else if(J.test(v)){let r=v.replaceAll('$','');d.push(r);n='G("'+r+'")';if(is(':')){T();let b=T().replaceAll('$','');d.push(...rg(r,b));n='R("'+r+'","'+b+'")'}}else{let fn=v;if(fn==='TRUE'||fn==='FALSE')n=fn.toLowerCase();else if(is('(')){T();let q=[];do{q.push(ex(0));if(!is(','))break;T()}while(1);T();n=fn==='IF'?'(B('+q[0]+')?'+q[1]+':'+q[2]+')':F[fn]?'F.'+fn+'('+q.join(',')+')':'M'}else n='M'}while(is('%')){T();n='(U('+n+')/100)'}return n}
let pr={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5},op={'=':'!K(@,#)','<>':'!!K(@,#)','<':'K(@,#)<0','>':'K(@,#)>0','<=':'K(@,#)<1','>=':'K(@,#)>-1','&':'T(@)+T(#)','+':'U(@)+U(#)','-':'U(@)-U(#)','*':'U(@)*U(#)','/':'PW(0,U(@),U(#))','^':'PW(1,U(@),U(#))'};
const ex=m=>{let x;if(is('-')){T();x='-U('+ex(6)+')'}else x=atom();while(p()&&(pr[p()]||0)>m){let o=T(),r=ex(pr[o]);x=op[o].replace('#',r).replace('@',x)}return x}
let x=ex(0);return[x,d]}
const PW=(k,a,b)=>{if(k?!a&&!b:!b)throw k?N:D;if(k&&!a&&b<0)throw D;let z=k?a**b:a/b;if(!fin(z))throw N;return z||0}
function fd(x,a,t,s=1){let j=-1;for(let i=0;i<a.length;i+=s){let c=cm(a[i],x);if(!t&&!c)return i/s;if(t&&(t>0?c>0:c<0))break;if(t)j=i/s}return j}
const F={
...Object.fromEntries('SUM AVERAGE MIN MAX COUNT CONCAT'.split(' ').map((n,i)=>[n,(...a)=>agg(i,a)])),
LEN:s=>text(0,s),
LEFT:(s,n)=>text(1,s,n),
RIGHT:(s,n)=>text(2,s,n),
INDEX:(t,r,c)=>{let{r:rr,h:hh,w:ww}=t,row=int(r),col=c===undefined?1:int(c);if(row<1||col<1)throw V;if(row>hh||col>ww)throw Q;return rr[(row-1)*ww+col-1]},
VLOOKUP:(x,t,c,ap=true)=>look(0,x,t,c,ap),
MATCH:(x,t,q)=>look(1,x,t,q),
DATE:(y,m,d)=>{let a=[y,m,d].map(int),s=(utc(a[0],a[1]-1,a[2])-utc(1899,11,30))/864e5;if(s<61)throw N;return s},
YEAR:s=>date(s,0),
MONTH:s=>date(s,1),
DAY:s=>date(s,2)
};
function look(k,x,t,c,q){let{r,w}=t;if(k){let j=fd(x,r,c??1);return j<0?A:j+1}c=int(c);let a=B(q);if(c>w)throw Q;let j=fd(x,r,a?1:0,w);return j<0?A:r[j*w+c-1]}
function agg(k,a){let v=[],s=0,c=0,t='';for(let q of a){let r=q?.r;for(let x of r||[q]){if(k===4){if(r?nn(x):x!=null&&fin(cv(x,0)))c++;continue}if(k===5){t+=T(x);continue}if(r){if(er(x))throw x;if(nn(x))v.push(x)}else v.push(U(x))}}if(k===4)return c;if(k===5)return t;if(k<2){for(let x of v)s+=x;return k?s/v.length:s}return v.length?(k===2?mn(...v):mx(...v)):0}
function text(k,s,n=1){let t=T(s);if(!k)return t.length;let q=int(n);return k===1?t.slice(0,q):q?t.slice(-q):''}
function date(s,k){let n=tr(U(s)),d=new Date(utc(1899,11,30)+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
function int(x){return tr(U(x))}
let G,R,U,T,K,B,H;
for(let id of f.readdirSync(I)){
let cs={},fs=[];
for(let l of f.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n'))if(l){let z=l.indexOf('\t'),r=l.slice(0,z),s=l.slice(z+1);if(s[0]==='='){let[js,d]=parse(s.slice(1));cs[r]={j:js,d};fs.push(r)}else cs[r]=s[0]=="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:isNaN(s)?s:+s}
let done={},st=[],cy={},visit=v=>{let i=st.indexOf(v);if(i>=0){while(i<st.length)cy[st[i++]]=1;return}if(done[v])return;st.push(v);for(let w of cs[v]?.d||[])if(cs[w]?.d)visit(w);done[v]=1;st.pop()}
for(let r of fs)visit(r);
let memo={};
G=r=>{if(cy[r])return X;let c=cs[r];if(!c?.j)return c??null;if(r in memo)return memo[r];let v;try{v=eval(c.j)}catch(e){v=er(e)?e:V}return memo[r]=v};
R=(a,b)=>{let q=rg(a,b);q.r=q.map(G);return q};
H=(x,k)=>{if(er(x=cv(x,k)))throw x;return x};B=x=>H(x,2);U=x=>H(x,0);T=x=>H(x,1);
K=cm;
const fmt=x=>er(x)?x:ss(x)?JSON.stringify(x):bb(x)?x?'TRUE':'FALSE':x||0;
f.mkdirSync(O+'/'+id,{recursive:true});f.writeFileSync(O+'/'+id+'/values.txt',fs.map(r=>r+'\t'+fmt(G(r))+'\n').join(''))
}
