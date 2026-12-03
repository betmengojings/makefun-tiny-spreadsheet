import{mkdirSync as M,readdirSync as D,readFileSync as R,writeFileSync as W}from'node:fs';
import{join as J}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)],fl=Math.floor,E=c=>({e:c}),isE=v=>v!==null&&typeof v=='object'&&!!v.e;
const EV=E('#VALUE!'),EN=E('#NUM!'),ED=E('#DIV/0!'),EA=E('#N/A'),EF=E('#REF!'),EM=E('#NAME?'),EC=E('#CIRC!');
function parse(src){
const ts=[];let m,i=0;TK.lastIndex=0;
while(TK.lastIndex<src.length&&(m=TK.exec(src)))ts.push([...m]);
const op=v=>ts[i]?.[5]===v,bin=(nx,os)=>()=>{let a=nx();while(ts[i]&&os.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a};
const prim=()=>{const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',{c1:Math.min(p[0],q[0]),r1:Math.min(p[1],q[1]),c2:Math.max(p[0],q[0]),r2:Math.max(p[1],q[1])},p===q]}
if(t[4]){const w=t[4].toUpperCase(),as=[];
if(!op('('))return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['w',w];
for(i++;!op(')');op(',')&&i++)as.push(cmp());
i++;return['f',w,as]}
const e=cmp();i++;return e};
const un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:prim();
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp()}
const days=(y,m,d)=>{y-=m<=2?1:0;const e=fl(y/400),o=y-e*400;return e*146097+o*365+fl(o/4)-fl(o/100)+fl((153*(m+(m>2?-3:9))+2)/5)+d-1-719468};
const civil=z=>{z+=719468;const e=fl(z/146097),de=z-e*146097,o=fl((de-fl(de/1460)+fl(de/36524)-fl(de/146096))/365),dy=de-(365*o+fl(o/4)-fl(o/100)),mp=fl((5*dy+2)/153),m=mp+(mp<10?3:-9);return[o+e*400+(m<=2?1:0),m,dy-fl((153*mp+2)/5)+1]};
const EP=days(1899,12,30);
function book(text){
const C=new Map(),ord=[];
for(const ln of text.split('\n')){if(!ln)continue;const[rf,s]=ln.split('\t'),[c,r]=at(rf),x={};
if(s[0]=='='){x.a=parse(s.slice(1));ord.push(rf)}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
C.set(r*32+c,x)}
const Fs=[...C.entries()].filter(([,x])=>x.a),dep=new Map();
for(const[k,x]of Fs){const out=new Set(),wk=n=>{
if(n[0]=='g'){const q=n[1];if(n[2]){if(C.get(q.r1*32+q.c1)?.a)out.add(q.r1*32+q.c1)}else for(const[k2]of Fs){const c2=k2%32,r2=fl(k2/32);if(c2>=q.c1&&c2<=q.c2&&r2>=q.r1&&r2<=q.r2)out.add(k2)}}
else if(n[0]=='b'){wk(n[2]);wk(n[3])}else if(n[0]=='n')wk(n[2]);else if(n[0]=='p')wk(n[1]);else if(n[0]=='f')n[2].forEach(wk)};
wk(x.a);dep.set(k,out)}
const circ=new Set();
for(const[k]of Fs){const sn=new Set(),st=[...dep.get(k)];while(st.length){const u=st.pop();if(u===k){circ.add(k);break}if(!sn.has(u)){sn.add(u);st.push(...dep.get(u))}}}
const get=(c,r)=>{const x=C.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(circ.has(r*32+c))return EC;if(!('v'in x)){const v=ev(x.a);x.v=v===null?0:v}return x.v};
const N=v=>isE(v)?v:typeof v=='number'?v:v===null?0:typeof v=='boolean'?+v:(()=>{const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);return m?+m[1]/(m[2]?100:1):EV})();
const S=v=>isE(v)?v:typeof v=='string'?v:v===null?'':typeof v=='boolean'?v?'TRUE':'FALSE':v===0?'0':String(Number(v.toPrecision(15)));
const B=v=>isE(v)?v:typeof v=='boolean'?v:v===null?false:typeof v=='number'?v!==0:v.toUpperCase()=='TRUE'?true:v.toUpperCase()=='FALSE'?false:EV;
const fin=x=>Number.isFinite(x)?x:EN,rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const od=(a,b)=>{if(a===null||b===null){if(a===null&&b===null)return 0;if(a===null)a=typeof b=='number'?0:typeof b=='string'?'':false;else b=typeof a=='number'?0:typeof a=='string'?'':false}
const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x==1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}const p=Number(a),q=Number(b);return p<q?-1:p>q?1:0};
const rc=n=>n[0]=='g'?n[1]:null,all=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const n of a){const q=rc(n);if(q)for(const v of all(q)){if(isE(v))return v;if(typeof v=='number')o.push(v)}else{const v=N(ev(n));if(isE(v))return v;o.push(v)}}return o};
const sm=x=>x.reduce((s,y)=>s+y,0),Z=n=>{const v=N(ev(n));return isE(v)?v:Math.trunc(v)};
const agg=(a,f)=>{const x=nums(a);return isE(x)?x:f(x)};
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!==rk(v))continue;const o=od(x,v);if(t===0){if(o===0)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const sd=(a,L)=>{const t=S(ev(a[0]));if(isE(t))return t;const n=a[1]?Z(a[1]):1;if(isE(n))return n;return n<0?EV:L?t.slice(0,n):n?t.slice(-n):''};
const pt=(a,k)=>{let n=N(ev(a[0]));if(isE(n))return n;n=fl(n);return n<61||n>2958465?EN:civil(n+EP)[k]};
const F={
SUM:a=>agg(a,x=>fin(sm(x))),
AVERAGE:a=>agg(a,x=>x.length?fin(sm(x)/x.length):ED),
MIN:a=>agg(a,x=>x.length?Math.min(...x):0),
MAX:a=>agg(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q)n+=all(q).filter(v=>typeof v=='number').length;else{const v=ev(x);if(typeof v=='number'||typeof v=='boolean'||(typeof v=='string'&&!isE(N(v))))n++}}return n},
IF:a=>{if(a.length<2||a.length>3)return EV;const c=B(ev(a[0]));return isE(c)?c:c?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP:a=>{if(a.length<3||a.length>4)return EV;const v=ev(a[0]);if(isE(v))return v;if(v===null)return EA;const q=rc(a[1]);if(!q)return EV;const co=Z(a[2]);if(isE(co))return co;const ap=a[3]?B(ev(a[3])):true;if(isE(ap))return ap;if(co<1)return EV;if(co>q.c2-q.c1+1)return EF;const k=lk(v,all({c1:q.c1,r1:q.r1,c2:q.c1,r2:q.r2}),ap?1:0);return k<0?EA:get(q.c1+co-1,q.r1+k)},
INDEX:a=>{if(a.length<2||a.length>3)return EV;const q=rc(a[0]);if(!q)return EV;let rw=Z(a[1]);if(isE(rw))return rw;let co=1;if(a[2]){co=Z(a[2]);if(isE(co))return co}else if(q.r1===q.r2&&q.c2>q.c1){co=rw;rw=1}if(rw<1||co<1)return EV;return rw>q.r2-q.r1+1||co>q.c2-q.c1+1?EF:get(q.c1+co-1,q.r1+rw-1)},
MATCH:a=>{if(a.length<2||a.length>3)return EV;const v=ev(a[0]);if(isE(v))return v;if(v===null)return EA;const q=rc(a[1]);if(!q)return EV;let t=1;if(a[2]){t=Z(a[2]);if(isE(t))return t;t=Math.sign(t)}if(q.r1!==q.r2&&q.c1!==q.c2)return EA;const k=lk(v,all(q),t);return k<0?EA:k+1},
CONCAT:a=>{let s='';for(const n of a){const q=rc(n);for(const v of q?all(q):[ev(n)]){const t=S(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
LEN:a=>{if(a.length!=1)return EV;const t=S(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(a.length!=3)return EV;const p=[];for(const n of a){const x=Z(n);if(isE(x))return x;p.push(x)}const[y,m,d]=p;if(y<1900||y>9999)return EN;const t=y*12+m-1,yy=fl(t/12),s=days(yy,t-yy*12+1,1)+d-1-EP;return s<61||s>2958465?EN:s},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)};
function ev(n){const[k,a,b,c]=n;
if(k=='l')return a;if(k=='w')return EM;
if(k=='g')return b?get(a.c1,a.r1):EV;
if(k=='n'){if(a=='+')return ev(b);const x=N(ev(b));return isE(x)?x:x===0?0:-x}
if(k=='p'){const x=N(ev(a));return isE(x)?x:x/100}
if(k=='f')return F[a]?F[a](b):EM;
if(a=='&'){const s=S(ev(b));if(isE(s))return s;const t=S(ev(c));return isE(t)?t:s+t}
if('=<>'.includes(a[0])){const x=ev(b);if(isE(x))return x;const y=ev(c);if(isE(y))return y;const o=od(x,y);return a=='='?o===0:a=='<>'?o!==0:a=='<'?o<0:a=='>'?o>0:a=='<='?o<=0:o>=0}
const x=N(ev(b));if(isE(x))return x;const y=N(ev(c));if(isE(y))return y;
if(a=='+')return fin(x+y);if(a=='-')return fin(x-y);if(a=='*')return fin(x*y);
if(a=='/')return y===0?ED:fin(x/y);
if(x===0&&y===0)return EN;if(x===0&&y<0)return ED;
const p=Math.pow(x,y);return Number.isNaN(p)?EN:fin(p)}
const fmt=v=>isE(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?v?'TRUE':'FALSE':v===null?'0':String(v||0);
return ord.map(rf=>`${rf}\t${fmt(get(at(rf)[0],at(rf)[1]))}\n`).join('')}
for(const id of D(I).sort()){M(J(O,id),{recursive:true});W(J(O,id,'values.txt'),book(R(J(I,id,'workbook.txt'),'utf8')))}
