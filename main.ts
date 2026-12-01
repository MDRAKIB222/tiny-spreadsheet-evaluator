// Tiny spreadsheet evaluator: SPEC.md's formula subset, written fresh.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const VE='#VALUE!',NU='#NUM!',NA='#N/A',RF='#REF!',DV='#DIV/0!',NM='#NAME?',CI='#CIRC!';
const e=c=>Symbol(c),X=v=>typeof v==='symbol';
const D=Date.UTC(1899,11,30);
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function P(s){
const ts=[...s.matchAll(TOK)];
let i=0;
const o=v=>ts[i]?.[5]===v;
const b=(n,p)=>()=>{
let a=n();
while(p.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];
return a;
};
const q=()=>{
let a;
const t=ts[i++];
if(t[1]||t[2])a=['l',t[1]?+t[1]:t[2].slice(1,-1).replace(/""/g,'"')];
else if(t[3]){
const[p,w=p]=t[3].replaceAll('$','').split(':').map(at);
a=['g',Math.min(p[0],w[0]),Math.min(p[1],w[1]),Math.max(p[0],w[0]),Math.max(p[1],w[1]),w===p?1:0];
}
else if(t[4]){
const w=t[4].toUpperCase();
if(o('(')){
const z=[];
for(i++;!o(')');o(',')&&i++)z.push(y());
i++;
a=['f',w,z];
}else a=['l',({TRUE:true,FALSE:false}[w]??e(NM))];
}
else{a=y();i++;}
while(o('%')){i++;a=['n','%',a];}
return a;
};
const u=()=>(o('-')||o('+')?['n',ts[i++][5],u()]:q());
const y=b(b(b(b(b(u,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return y();
}
function W(t){
const cells={},order=[],forms=[];
for(const l of t.split('\n')){
if(!l)continue;
const d=l.indexOf('\t'),r=l.slice(0,d),s=l.slice(d+1),[c,n]=at(r),x={c,r:n};
if(s[0]==='='){x.a=P(s.slice(1));order.push(r);forms.push(x);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:s&&s==+s?+s:s;
cells[n*32+c]=x;
}
for(const f of forms){
const out=new Set();
const w=n=>{
const k=n[0];
if(k==='g'){for(const g of forms)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])out.add(g);}
else if(k==='b'){w(n[2]);w(n[3]);}
else if(k==='n')w(n[2]);
else if(k==='f'){for(const a of n[2])w(a);}
};
w(f.a);
f.d=[...out];
}
const circ=new Set();
for(const f of forms){
const seen=new Set([f]),st=[...f.d];
let hit=false;
while(st.length){
const w=st.pop();
if(w===f){hit=true;break;}
if(!seen.has(w)){seen.add(w);st.push(...w.d);}
}
if(hit)circ.add(f);
}
const V=(c,r)=>{
const x=cells[r*32+c];
return!x?null:!x.a?x.v:circ.has(x)?e(CI):x.v===undefined?x.v=K(x.a)??0:x.v;
};
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const NV=v=>{const m=NR.exec(v);return m===null?e(VE):m[2]?+m[1]/100:+m[1];};
const N=v=>typeof v==='number'?v:v===null?0:X(v)?v:typeof v==='boolean'?v?1:0:NV(v);
const T=v=>typeof v==='string'?v:v===null?'':X(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':v===0?'0':String(Number(v.toPrecision(15)));
const B=v=>typeof v==='boolean'?v:X(v)?v:v===null?false:typeof v==='number'?v!==0:({TRUE:true,FALSE:false}[v.toUpperCase()]??e(VE));
const R=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const AC=(a,l,h)=>a.length<l||a.length>h;
const O=(a,b)=>{
const x=R(a),y=R(b);
if(x!==y)return(x>y)-(x<y);
if(x===1){a=a.toLowerCase();b=b.toLowerCase();return(a>b)-(a<b);}
a=Number(a);b=Number(b);return(a>b)-(a<b);
};
const Q=n=>n[0]==='g'?n.slice(1,5):null;
const C=q=>{
const o=[];
for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(V(c,r));
return o;
};
const f=x=>Number.isFinite(x)?x:e(NU);
const H=v=>X(v)?v:Math.trunc(v);
const IA=a=>H(N(K(a)));
const A=a=>{
let t=0,c=0,n=0,x=0;
const add=v=>{
if(X(v))return v;
if(typeof v==='number'){
if(!c)n=x=v;
else{if(v<n)n=v;if(v>x)x=v;}
t+=v;c++;
}
};
for(const y of a){
const q=Q(y);
if(q)for(const v of C(q)){const r=add(v);if(r)return r;}
else{const r=add(N(K(y)));if(r)return r;}
}
return[t,c,n,x];
};
const L=(v,l,t)=>{
let h=-1;
for(let k=0;k<l.length;k++){
const x=l[k];
if(x===null||X(x)||R(x)!==R(v))continue;
const o=O(x,v);
if(!t){if(!o)return k;}
else if(t>0?o<=0:o>=0)h=k;
else break;
}
return h;
};
const Y=(a,l)=>{
if(AC(a,1,2))return e(VE);
const t=T(K(a[0]));
if(X(t))return t;
const n=a.length===2?IA(a[1]):1;
if(X(n))return n;
if(n<0)return e(VE);
return l?t.slice(0,n):n===0?'':t.slice(-n);
};
const Z=(a,k)=>{
if(AC(a,1,1))return e(VE);
let n=N(K(a[0]));
if(X(n))return n;
n=Math.floor(n);
if(n<61||n>2958465)return e(NU);
const d=new Date(D+n*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];
};
const G={
SUM:a=>{const g=A(a);return X(g)?g:f(g[0]);},
AVERAGE:a=>{const g=A(a);return X(g)?g:g[1]?f(g[0]/g[1]):e(DV);},
MIN:a=>{const g=A(a);return X(g)?g:g[2];},
MAX:a=>{const g=A(a);return X(g)?g:g[3];},
COUNT:a=>{
let n=0;
for(const x of a){
const q=Q(x);
if(q){for(const v of C(q))n+=typeof v==='number';continue;}
const v=K(x);
n+=typeof v==='number'||typeof v==='boolean'||typeof v==='string'&&!X(N(v));
}
return n;
},
IF:a=>{
if(AC(a,2,3))return e(VE);
const c=B(K(a[0]));
if(X(c))return c;
if(c)return K(a[1]);
return a.length===3?K(a[2]):false;
},
VLOOKUP:a=>{
if(AC(a,3,4))return e(VE);
const v=K(a[0]);
if(X(v))return v;
if(v===null)return e(NA);
const q=Q(a[1]);
if(!q)return e(VE);
const c=IA(a[2]);
if(X(c))return c;
const p=a.length===4?B(K(a[3])):true;
if(X(p))return p;
if(c<1)return e(VE);
if(c>q[2]-q[0]+1)return e(RF);
const k=L(v,C([q[0],q[1],q[0],q[3]]),p?1:0);
if(k<0)return e(NA);
return V(q[0]+c-1,q[1]+k);
},
INDEX:a=>{
if(AC(a,2,3))return e(VE);
const q=Q(a[0]);
if(!q)return e(VE);
let r=IA(a[1]);
if(X(r))return r;
let c=1;
if(a.length===3){
c=IA(a[2]);
if(X(c))return c;
}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}
if(r<1||c<1)return e(VE);
if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return e(RF);
return V(q[0]+c-1,q[1]+r-1);
},
MATCH:a=>{
if(AC(a,2,3))return e(VE);
const v=K(a[0]);
if(X(v))return v;
if(v===null)return e(NA);
const q=Q(a[1]);
if(!q)return e(VE);
let t=1;
if(a.length===3){
t=IA(a[2]);
if(X(t))return t;
t=Math.sign(t);
}
if(q[1]!==q[3]&&q[0]!==q[2])return e(NA);
const k=L(v,C(q),t);
return k<0?e(NA):k+1;
},
CONCAT:a=>{
let s='';
for(const x of a){
const q=Q(x);
for(const v of q?C(q):[K(x)]){
const t=T(v);
if(X(t))return t;
s+=t;
}
}
return s;
},
LEFT:a=>Y(a,1),
RIGHT:a=>Y(a,0),
LEN:a=>{
if(AC(a,1,1))return e(VE);
const t=T(K(a[0]));
return X(t)?t:t.length;
},
DATE:a=>{
if(AC(a,3,3))return e(VE);
const p=[];
for(const x of a){
const v=IA(x);
if(X(v))return v;
p.push(v);
}
const[y,m,d]=p;
if(y<1900||y>9999)return e(NU);
const s=(Date.UTC(y,m-1,d)-D)/864e5;
if(s<61||s>2958465)return e(NU);
return s;
},
YEAR:a=>Z(a,0),
MONTH:a=>Z(a,1),
DAY:a=>Z(a,2),
};
function J(o,a,b){
if(o==='&'){
const s=T(a);
if(X(s))return s;
const t=T(b);
return X(t)?t:s+t;
}
if('<=>'.includes(o[0])){
if(X(a))return a;
if(X(b))return b;
if(a===null)a=typeof b==='number'?0:typeof b==='string'?'':false;
if(b===null)b=typeof a==='number'?0:typeof a==='string'?'':false;
const n=O(a,b);
return o==='='?n===0:o==='<>'?n!==0:o==='<'?n<0:o==='>'?n>0:o==='<='?n<=0:n>=0;
}
const x=N(a);
if(X(x))return x;
const y=N(b);
if(X(y))return y;
if(o==='+'||o==='-'||o==='*')return f(o==='+'?x+y:o==='-'?x-y:x*y);
if(o==='/')return y===0?e(DV):f(x/y);
if(x===0&&y===0)return e(NU);
if(x===0&&y<0)return e(DV);
const p=x**y;
return isNaN(p)?e(NU):f(p);
}
function K(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[5]?V(n[1],n[2]):e(VE);
if(k==='n'){
const v=K(n[2]);
if(n[1]==='+')return v;
const x=N(v);
return X(x)?x:n[1]==='%'?x/100:x?-x:0;
}
if(k==='f'){
const g=G[n[1]];
return g?g(n[2]):e(NM);
}
return J(n[1],K(n[2]),K(n[3]));
}
return order.map(r=>{
const[c,n]=at(r),v=V(c,n);
return r+'\t'+(X(v)?v.description:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?v?'TRUE':'FALSE':String(v||0))+'\n';
}).join('');
}
for(const id of readdirSync(I)){
mkdirSync(O+'/'+id,{recursive:true});
writeFileSync(O+'/'+id+'/values.txt',W(readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
