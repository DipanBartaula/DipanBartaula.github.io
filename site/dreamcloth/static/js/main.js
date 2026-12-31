/* ---- 01 ---- */
(()=>{
const vids = [...document.querySelectorAll('#top video')], btn = document.querySelector('#top .toggle');
let on = !matchMedia('(prefers-reduced-motion:reduce)').matches, seen = false;
const sync = () => {
  vids.forEach(v => { v.muted = true; if (on && seen) v.play().catch(() => {}); else v.pause(); });
  btn.classList.toggle('off', !on);
  btn.lastElementChild.textContent = on ? 'Pause clips' : 'Play clips';
};
btn.hidden = false;
btn.addEventListener('click', () => { on = !on; sync(); });
new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; sync(); }).observe(document.querySelector('#top .clips'));
sync();

// Section nav: anchors that are not on the page (single-section preview) are ignored.
const nav = document.getElementById('secnav'), list = nav.querySelector('ul');
const items = [...nav.querySelectorAll('li a')].map(a => [a, document.getElementById(a.hash.slice(1))]).filter(i => i[1]);
let cur = null, queued = false, pin = null;
// A clicked link stays marked until the reader scrolls: the last sections may be too short to reach the top.
const mark = () => {
  queued = false;
  nav.classList.toggle('scrolled', scrollY > 8);
  let now = null;
  for (const [a, t] of items) if (t.getBoundingClientRect().top <= innerHeight * 0.3) now = a;
  if (items.length && scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) now = items[items.length - 1][0];
  if (pin) now = pin;
  if (now === cur) return;
  cur?.removeAttribute('aria-current');
  now?.setAttribute('aria-current', 'location');
  cur = now;
  list.scrollLeft = now ? now.offsetLeft - (list.clientWidth - now.offsetWidth) / 2 : 0;
};
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(mark); } };
items.forEach(([a]) => a.addEventListener('click', () => { pin = a; queue(); }));
// Jump instead of smooth-scrolling: the page is long, and a slow device can drop the animated scroll.
nav.addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a) return;
  if (a.classList.contains('home')) { pin = null; queue(); }
  const root = document.documentElement;
  root.style.scrollBehavior = 'auto';
  setTimeout(() => { root.style.scrollBehavior = ''; }, 300);
});
const free = e => { if (e.type !== 'keydown' || !['Enter', 'Tab', 'Shift'].includes(e.key)) pin = null; };
['wheel', 'touchmove', 'keydown'].forEach(t => addEventListener(t, free, { passive: true }));
addEventListener('pointerdown', e => { if (!nav.contains(e.target)) pin = null; }, { passive: true });
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
mark();
// On narrow screens keep the focused link fully visible inside the scrolling bar.
list.addEventListener('focusin', e => {
  const a = e.target, x = a.offsetLeft, m = 24;
  if (x - m < list.scrollLeft) list.scrollLeft = x - m;
  else if (x + a.offsetWidth + m > list.scrollLeft + list.clientWidth) list.scrollLeft = x + a.offsetWidth + m - list.clientWidth;
});

})();
/* ---- 02 ---- */
(()=>{
/* ==== CHAPTERS: [label, start in seconds]. PLACEHOLDER TIMES, edit to match the final video. ==== */
const CHAPTERS = [['Problem', 0], ['Scene', 15.6], ['Simulator', 32.7], ['Video model', 49.2], ['Four renders', 62.6], ['Contrast', 75.6], ['Optimization', 94.2], ['Results', 109.5]];
/* ==== end CHAPTERS ==== */
{
 const v=document.querySelector('#video video'),box=document.querySelector('#video .chapters');
 const chips=CHAPTERS.map(([name,t])=>{
  const b=document.createElement('button'),s=document.createElement('span');b.type='button';
  s.className='t';s.textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  b.append(s,name);
  b.addEventListener('click',()=>{want=t;mark(t);if(v.readyState>0)seek();v.play().catch(()=>{})});
  return b});
 let want=null;
 const seek=()=>{if(want!==null){v.currentTime=want;want=null}};
 const mark=t=>{let k=-1;CHAPTERS.forEach((c,i)=>{if(t>=c[1]-.05)k=i});chips.forEach((b,i)=>i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))};
 v.addEventListener('loadedmetadata',seek); // a chip may be clicked before anything has loaded
 v.addEventListener('timeupdate',()=>{if(want===null&&!v.seeking)mark(v.currentTime)});
 v.addEventListener('seeked',()=>mark(v.currentTime));
 box.append(...chips);box.hidden=false;
}
const root=document.getElementById('overview'),fig=root.querySelector('figure'),steps=root.querySelector('.steps'),
 dim=root.querySelector('.dim'),crops=root.querySelector('.crops'),NS='http://www.w3.org/2000/svg',SRC='static/img/fig/overview.webp';
// Regions in the diagram's own pixels (2400 x 1374). hole: area kept clear. crop: [x,y,w,h] views enlarged on phones.
const R={
 1:{hole:'M0 0H556V1374H0Z',crop:[[0,0,556,1345]]},
 2:{hole:'M560 0H1034V655H1051V1155H560Z',crop:[[560,0,491,1155]]},
 '4a':{hole:'M1036 80H1984V722H1100V640H1036Z',crop:[[1109,80,881,642]]},
 '4b':{hole:'M1985 80H2400V779H1985Z',crop:[[1985,80,415,699]]},
 '4c':{hole:'M1500 780H2230V858H1920V1168H1108V858H1500Z',crop:[[1110,861,812,300]]},
 '4d':{hole:'M560 861H1056V1172H1976V856H2400V1340H560Z',crop:[[1976,861,412,291],[1084,1268,818,68],[568,863,482,291]]}
};
const el=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e};
const veils={};
for(const k in R){dim.append(veils[k]=el('path',{class:'veil',d:'M0 0H2400V1374H0Z'+R[k].hole}))}
for(const k of ['4d','1','2','4a','4b','4c']){const h=el('path',{class:'hit',d:R[k].hole});h.addEventListener('click',()=>pick(k===cur?'all':k));dim.append(h)}
let cur='all';
function pick(k){
 cur=k;
 steps.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.step===k));
 root.querySelectorAll('[data-note]').forEach(n=>n.classList.toggle('on',n.dataset.note===k));
 for(const i in veils)veils[i].classList.toggle('on',i===k);
 crops.hidden=k==='all';
 crops.replaceChildren(...(R[k]?R[k].crop:[]).map(c=>{const s=el('svg',{viewBox:c.join(' '),style:`width:min(100%,${Math.round(Math.min(.6,540/c[3])*c[2])}px)`});s.append(el('image',{href:SRC,width:2400,height:1374,style:`clip-path:path('${R[k].hole}')`}));return s}));
}
steps.addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(b.dataset.step)});
fig.classList.add('live');steps.hidden=false;

})();
/* ---- 03 ---- */
(()=>{
const demo=document.querySelector('#idea .demo');if(!demo)return;
const ctl=demo.querySelector('.ctl'),btns=[...ctl.children],tot=[...demo.querySelectorAll('tfoot td')];
const rows=[...demo.querySelectorAll('tbody tr')].map(r=>[...r.cells].slice(1).map(c=>+c.textContent.replace('−','-')));
const fmt=v=>v>0?'+'+v:v<0?'−'+-v:'0';
function set(n,focus){
  demo.dataset.n=n;
  btns.forEach((b,i)=>{const on=i===n-1;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;if(on&&focus)b.focus({preventScroll:true})});
  demo.querySelectorAll('[data-r]').forEach(e=>e.classList.toggle('off',+e.dataset.r>n));
  demo.querySelectorAll('tbody tr').forEach((r,i)=>[...r.cells].slice(1).forEach(c=>i<n?c.removeAttribute('aria-hidden'):c.setAttribute('aria-hidden','true')));
  tot.forEach((c,j)=>{const v=rows.slice(0,n).reduce((s,r)=>s+r[j],0);c.textContent=fmt(v);c.classList.toggle('on',v!==0);c.classList.toggle('want',j===3);
    demo.querySelectorAll(`[data-t="${j}"]`).forEach(e=>e.classList.toggle('gone',v===0&&+e.closest('[data-r]').dataset.r<=n));
    demo.querySelectorAll('tbody tr').forEach(r=>r.cells[j+1].classList.toggle('gone',v===0))});
}
btns.forEach((b,i)=>b.addEventListener('click',()=>set(i+1)));
ctl.addEventListener('keydown',e=>{
  const n=+demo.dataset.n,k={ArrowRight:n%4+1,ArrowDown:n%4+1,ArrowLeft:(n+2)%4+1,ArrowUp:(n+2)%4+1,Home:1,End:4}[e.key];
  if(k&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();set(k,true)}
});
ctl.hidden=ctl.previousElementSibling.hidden=false;set(4);

})();
/* ---- 04 ---- */
(()=>{
const root=document.getElementById('scene');if(!root)return;
const imgs=[...root.querySelectorAll('.lift-frame img')],steps=[...root.querySelectorAll('.lift-steps li')];
let cur=0;
const show=i=>{cur=i;
  imgs.forEach((m,k)=>{m.classList.toggle('on',k===i);m.setAttribute('aria-hidden',k!==i)});
  steps.forEach((s,k)=>{s.classList.toggle('on',k===i);s.querySelector('button').setAttribute('aria-pressed',k===i)});};
steps.forEach((s,i)=>s.addEventListener('click',()=>show(i)));
root.querySelector('.lift-frame').addEventListener('click',()=>show((cur+1)%steps.length));
show(0);
// the diagram is a tab stop only while it scrolls
const sc=root.querySelector('.s1-scroll');
const fit=()=>{if(sc.scrollWidth>sc.clientWidth+1){sc.tabIndex=0;sc.setAttribute('aria-describedby','s1-hint')}else{sc.removeAttribute('tabindex');sc.removeAttribute('aria-describedby')}};
new ResizeObserver(fit).observe(sc);

})();
/* ---- 05 ---- */
(()=>{
const root=document.getElementById('simulator');if(!root)return;
if(matchMedia('(max-width:640px)').matches)document.querySelector('#idea .terms').open=false;
/*SIM*/
// Extended position-based dynamics (XPBD) cape on a turning dress form. SI-like units, y up. Not the paper's MPM solver.
function makeSim(){
const R=22,S=72,N=(R+1)*S,r0=.135,r1=.74,FR=.82,TAU=Math.PI*2,SUB=8,DT=1/60/SUB,G=9.8;
const x=new Float64Array(N*3),p=new Float64Array(N*3),v=new Float64Array(N*3),nr=new Float32Array(N*3),area=new Float64Array(N),w=new Float64Array(N);
const P={rho:1,ks:1,h:1,mu:1};
// body: elliptical cross-sections by height [y, half width, half depth]
const K=[[.70,.150,.108],[.76,.172,.122],[.83,.178,.126],[.90,.170,.118],[1.02,.136,.097],[1.14,.153,.108],[1.26,.184,.121],[1.34,.206,.114],[1.39,.200,.098],[1.425,.158,.083],[1.455,.104,.070],[1.485,.069,.061],[1.53,.058,.057],[1.60,.057,.056]];
const LN=600,Y0=.70,Y1=1.60,A=new Float64Array(LN+1),B=new Float64Array(LN+1),DA=new Float64Array(LN+1),DB=new Float64Array(LN+1);
const sl=(i,c)=>i<=0||i>=K.length-1?0:(K[i+1][c]-K[i-1][c])/(K[i+1][0]-K[i-1][0]);
for(let i=0;i<=LN;i++){const y=Y0+(Y1-Y0)*i/LN;let k=0;while(k<K.length-2&&y>K[k+1][0])k++;
 const d=K[k+1][0]-K[k][0],t=(y-K[k][0])/d;for(const[c,V,D]of[[1,A,DA],[2,B,DB]]){const a=K[k][c],b=K[k+1][c],m=sl(k,c)*d,n=sl(k+1,c)*d;
 V[i]=(2*t**3-3*t*t+1)*a+(t**3-2*t*t+t)*m+(3*t*t-2*t**3)*b+(t**3-t*t)*n;D[i]=((6*t*t-6*t)*a+(3*t*t-4*t+1)*m+(6*t-6*t*t)*b+(3*t*t-2*t)*n)/d}}
const id=(i,j)=>i*S+((j%S)+S)%S,rad=i=>r0+(r1-r0)*i/R;
// constraints: a,b,rest,kind (0 stretch 1 shear 2.. bend), geometric factor
const ca=[],cb=[],cl=[],ck=[],cg=[];
const add=(a,b,L,k,g)=>{ca.push(a);cb.push(b);cl.push(L);ck.push(k);cg.push(g)};
const flat=(ra,rb,dj)=>{const an=dj*TAU*FR/S;return Math.sqrt(ra*ra+rb*rb-2*ra*rb*Math.cos(an))};
const dr=(r1-r0)/R,arc=i=>rad(i)*TAU*FR/S;
for(let i=0;i<=R;i++)for(let j=0;j<S;j++){const a=id(i,j);area[a]=arc(i)*dr*(i===0||i===R?.5:1);
 add(a,id(i,j+1),flat(rad(i),rad(i),1),i<2?9:0,arc(i)/dr);
 if(i<R){add(a,id(i+1,j),dr,0,dr/arc(i));add(a,id(i+1,j+1),flat(rad(i),rad(i+1),1),1,1);add(id(i,j+1),id(i+1,j),flat(rad(i),rad(i+1),1),1,1)}}
for(const k of[2,4,7])for(let i=1;i<=R;i++)for(let j=0;j<S;j++){const q=arc(i)*k;add(id(i,j),id(i,j+k),flat(rad(i),rad(i),k),2,q*q*q/dr)}
for(const k of[2,4])for(let i=0;i+k<=R;i++)for(let j=0;j<S;j++){const q=dr*k;add(id(i,j),id(i+k,j),q,2,q*q*q/arc(i))}
const M=ca.length,IA=Int32Array.from(ca),IB=Int32Array.from(cb),L=Float64Array.from(cl),KD=Uint8Array.from(ck),GF=Float64Array.from(cg),AL=new Float64Array(M);
let off=.005,mu=.35,mass=.2;
function set(o){Object.assign(P,o);mass=.2*P.rho*P.h;mu=.35*P.mu;off=.004+.003*P.h;
 const k=36*P.ks,kb=.9e-4*P.h**3;
 for(let c=0;c<M;c++)AL[c]=(KD[c]===0?GF[c]/k:KD[c]===1?3.2/k:KD[c]===9?GF[c]/4000:GF[c]/(kb*60))/(DT*DT);
 for(let a=0;a<N;a++)w[a]=1/(area[a]*mass*(a<S?12:a<2*S?6:a<3*S?3:1))}
let t=0;const amp=()=>Math.min(1,Math.max(0,(t-.9)/1.2));
// body pose: yaw, lean, sway -> matrix rows
function pose(t,o){const e=Math.min(1,Math.max(0,(t-.9)/1.2)),s=t-.9,yaw=.85*e*Math.sin(s*1.5),ln=.10*e*Math.sin(s*1.5+1.1),c=Math.cos(yaw),d=Math.sin(yaw),C=Math.cos(ln),D=Math.sin(ln);
 o[0]=C*c;o[1]=-D;o[2]=C*d;o[3]=D*c;o[4]=C;o[5]=D*d;o[6]=-d;o[7]=0;o[8]=c;o[9]=.05*e*Math.sin(s*1.5+.3);o[10]=yaw;return o}
const Q=pose(0,new Float64Array(11)),Qp=new Float64Array(11),PIV=.7;
function normals(){nr.fill(0);const acc=(a,b,c)=>{a*=3;b*=3;c*=3;const ux=x[b]-x[a],uy=x[b+1]-x[a+1],uz=x[b+2]-x[a+2],vx=x[c]-x[a],vy=x[c+1]-x[a+1],vz=x[c+2]-x[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
 nr[a]+=nx;nr[a+1]+=ny;nr[a+2]+=nz;nr[b]+=nx;nr[b+1]+=ny;nr[b+2]+=nz;nr[c]+=nx;nr[c+1]+=ny;nr[c+2]+=nz};
 for(let i=0;i<R;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;acc(a,b,a+S);acc(b,b+S,a+S)}
 for(let a=0;a<N*3;a+=3){const l=Math.sqrt(nr[a]*nr[a]+nr[a+1]*nr[a+1]+nr[a+2]*nr[a+2])||1;nr[a]/=l;nr[a+1]/=l;nr[a+2]/=l}}
// collar rings carry the whole cape, so they get their own passes
const AO=Int32Array.from({length:M},(_,i)=>i),CB=AO.filter(c=>IA[c]<3*S&&IB[c]<3*S&&KD[c]!==2),ST=AO.filter(c=>KD[c]===0||KD[c]===9);
function solve(O,n){const m=O.length;for(let k=0;k<n;k++)for(let o=0;o<m;o++){const c=O[o],a=IA[c]*3,b=IB[c]*3,dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz);if(l<1e-9)continue;
  const wa=w[IA[c]],wb=w[IB[c]],e=l-L[c];let s=e/(wa+wb+AL[c]);
  if(KD[c]===0&&l>1.4*L[c])s=Math.max(s,(l-1.4*L[c])/(wa+wb));
  s/=l;const sa=s*wa,sb=s*wb;x[a]+=dx*sa;x[a+1]+=dy*sa;x[a+2]+=dz*sa;x[b]-=dx*sb;x[b+1]-=dy*sb;x[b+2]-=dz*sb}}

function sub(){Qp.set(Q);t+=DT;pose(t,Q);
 const gust=.75+.45*Math.sin(t*1.1)+.2*Math.sin(t*2.7),wx=-.9*gust,wz=.55*gust,dm=1-.8*DT;
 for(let a=0,q=0;a<N;a++,q+=3){let vx=v[q]*dm,vy=v[q+1]*dm-G*DT,vz=v[q+2]*dm;
  const nx=nr[q],ny=nr[q+1],nz=nr[q+2],rn=(wx-vx)*nx-vy*ny+(wz-vz)*nz,s=(.9*Math.abs(rn)+.25)*DT/mass,f=rn*s/(1+s);
  vx+=f*nx;vy+=f*ny;vz+=f*nz;p[q]=x[q];p[q+1]=x[q+1];p[q+2]=x[q+2];x[q]+=vx*DT;x[q+1]+=vy*DT;x[q+2]+=vz*DT}
 solve(AO,1);solve(CB,6);
 for(let q=0;q<N*3;q+=3){const X=x[q]-Q[9],Y=x[q+1]-PIV,Z=x[q+2];
  let lx=Q[0]*X+Q[3]*Y+Q[6]*Z,ly=Q[1]*X+Q[4]*Y,lz=Q[2]*X+Q[5]*Y+Q[8]*Z;const y=ly+PIV;
  if(y>Y0&&y<Y1&&lx*lx+lz*lz<.06){const i=(y-Y0)/(Y1-Y0)*LN,i0=i|0,fr=i-i0,i1=Math.min(LN,i0+1),a=A[i0]+(A[i1]-A[i0])*fr,b=B[i0]+(B[i1]-B[i0])*fr,da=DA[i0],db=DB[i0],
   s=Math.sqrt(lx*lx/(a*a)+lz*lz/(b*b))||1e-6;let gx=lx/(a*a*s),gz=lz/(b*b*s),gy=-(lx*lx*da/(a*a*a)+lz*lz*db/(b*b*b))/s;const gl=Math.sqrt(gx*gx+gy*gy+gz*gz),d=(s-1)/gl-off;
   if(d<0){const pen=Math.min(-d,.02);gx/=gl;gy/=gl;gz/=gl;
    const U=p[q]-Qp[9],V=p[q+1]-PIV,W=p[q+2],ox=Qp[0]*U+Qp[3]*V+Qp[6]*W,oy=Qp[1]*U+Qp[4]*V,oz=Qp[2]*U+Qp[5]*V+Qp[8]*W;
    lx+=gx*pen;ly+=gy*pen;lz+=gz*pen;let tx=lx-ox,ty=ly-oy,tz=lz-oz;const tn=tx*gx+ty*gy+tz*gz;tx-=tn*gx;ty-=tn*gy;tz-=tn*gz;
    const tl=Math.sqrt(tx*tx+ty*ty+tz*tz),k=tl<=mu*pen?1:mu*pen/tl;lx-=tx*k;ly-=ty*k;lz-=tz*k;
    x[q]=Q[0]*lx+Q[1]*ly+Q[2]*lz+Q[9];x[q+1]=Q[3]*lx+Q[4]*ly+Q[5]*lz+PIV;x[q+2]=Q[6]*lx+Q[8]*lz}}}
 for(let q=0;q<N*3;q++){let d=(x[q]-p[q])/DT;v[q]=d>5?5:d<-5?-5:d}
 // small internal damping along the weave, momentum preserving
 for(let o=0;o<ST.length;o++){const c=ST[o],i=IA[c],j=IB[c],a=i*3,b=j*3,f=.12/(w[i]+w[j]),fa=f*w[i],fb=f*w[j];for(let k=0;k<3;k++){const d=v[b+k]-v[a+k];v[a+k]+=d*fa;v[b+k]-=d*fb}}}
function step(){normals();for(let i=0;i<SUB;i++)sub()}
function reset(){t=0;pose(0,Q);v.fill(0);
 for(let i=0;i<=R;i++)for(let j=0;j<S;j++){const q=id(i,j)*3,r=rad(i),an=j/S*TAU,ru=1+.03*Math.sin(an*7+1)*i/R+.02*Math.sin(an*11)*i/R;
  x[q]=Math.sin(an)*r*FR*ru;x[q+2]=Math.cos(an)*r*FR*ru;x[q+1]=1.50-(r-r0)*Math.sqrt(1-FR*FR)*1.0}
 p.set(x);normals()}
function stats(){let s=0,m=0,hem=0,sx=0,sz=0;for(let c=0;c<M;c++)if(KD[c]===0&&Math.abs(L[c]-dr)<1e-9&&IB[c]===IA[c]+S){const a=IA[c]*3,b=IB[c]*3;s+=Math.hypot(x[b]-x[a],x[b+1]-x[a+1],x[b+2]-x[a+2])/dr;m++}
 // yaw of the collar ring relative to the body
 let cs=0,sn=0,cx=0,cz=0;for(let j=0;j<S;j++){cx+=x[(S*2+j)*3]/S;cz+=x[(S*2+j)*3+2]/S}
 for(let j=0;j<S;j++){const an=j/S*TAU,q=(S*2+j)*3,X=x[q]-cx,Z=x[q+2]-cz;cs+=X*Math.sin(an)+Z*Math.cos(an);sn+=X*Math.cos(an)-Z*Math.sin(an);}
 let hy=0,hr=0;for(let j=0;j<S;j++){const q=(R*S+j)*3;hy+=x[q+1]/S;hr+=Math.hypot(x[q]-Q[9],x[q+2])/S}
 let d=Math.atan2(sn,cs)-Q[10];d=Math.atan2(Math.sin(d),Math.cos(d));return{stretch:s/m-1,lag:d*180/Math.PI,hemY:hy,hemR:hr}}
set({});reset();
return{R,S,N,x,v,nr,P,Q,PIV,A,B,DA,DB,LN,Y0,Y1,set,reset,step,normals,stats,off:()=>off,get t(){return t}}}
/*END*/
const $=s=>root.querySelector(s),cv=$('.stage canvas'),form=$('.panel');
const vid=$('video');new IntersectionObserver(e=>{if(!e[0].isIntersecting)vid.pause()}).observe(vid);
const fail=()=>{cv.hidden=true;form.classList.add('nojs');$('.fail').hidden=false};
if(!window.WebGL2RenderingContext){fail();return}
form.classList.remove('nojs');
// WebGL and the simulation are set up only when the demo is about to scroll into view
new IntersectionObserver((e,o)=>{if(e.some(k=>k.isIntersecting)){o.disconnect();init()}},{rootMargin:'500px'}).observe(cv.parentNode);
function init(){
const gl=cv.getContext('webgl2',{antialias:true,alpha:false});
if(!gl){fail();return}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VS=`#version 300 es
in vec3 aP;in vec3 aN;in vec3 aL;uniform mat4 uVP,uM,uLP;uniform bool uCloth;out vec3 vN,vL,vW;out vec4 vS;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vL=aL;vS=uLP*vec4(w.xyz+normalize(vN)*.004,1.);gl_Position=uVP*w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vN,vL,vW;in vec4 vS;uniform sampler2DShadow uSh;uniform vec3 uEye;uniform bool uCloth;out vec4 o;
void main(){vec3 V=normalize(uEye-vW),n=normalize(vN);if(uCloth&&dot(n,V)<0.)n=-n;bool inner=uCloth&&dot(normalize(vN),V)<0.;
vec3 Lk=normalize(vec3(-.62,.85,.75));float d=dot(n,Lk),s=0.;vec3 q=vS.xyz/vS.w*.5+.5;
for(int i=0;i<16;i++){vec2 k=(vec2(i%4,i/4)-1.5)*.0011;s+=texture(uSh,vec3(q.xy+k,q.z-.0022));}s/=16.;
float key=max(d,0.)*mix(.12,1.,s),sky=.5+.5*n.y,fill=max(dot(n,normalize(vec3(.9,.2,.6))),0.);
vec3 c=uCloth?vec3(.50,.032,.026):vec3(.40,.43,.50);
if(uCloth){if(inner)c*=.55;float e=min(abs(vL.x),1.)*1.;c*=mix(.38,1.,smoothstep(.0028,.0042,vL.x));c*=mix(.72,1.,smoothstep(.0008,.0018,abs(vL.y-.018)));}
else if(vL.z>0.)c*=mix(.3,1.,smoothstep(.0014,.0026,abs(vL.x)));
float rim=pow(1.-max(dot(n,V),0.),3.);vec3 col=c*(key*1.0+sky*.36+fill*.22+.06)+(uCloth?c*.35:vec3(.05))*rim;
o=vec4(pow(col,vec3(1./2.2)),1.);}`;
const DV=`#version 300 es
in vec3 aP;uniform mat4 uLP,uM;void main(){gl_Position=uLP*uM*vec4(aP,1.);}`,DF=`#version 300 es
precision mediump float;void main(){}`;
const prog=(a,b)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 ['aP','aN','aL'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return p};
let pr,dp;try{pr=prog(VS,FS);dp=prog(DV,DF)}catch(e){fail();return}
const U=(p,n)=>gl.getUniformLocation(p,n);
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const look=(e,t)=>{const n=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],z=n([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=n(cr([0,1,0],z)),y=cr(z,x),d=v=>-(v[0]*e[0]+v[1]*e[1]+v[2]*e[2]);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,d(x),d(y),d(z),1])};
const persp=(f,n,r)=>new Float32Array([f,0,0,0,0,f,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]),orth=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
const eye=[.55,1.62,3.1],VP=mul(persp(5.0,1,8),look(eye,[0,1.10,0])),LP=mul(orth(.85,.5,5),look([-1.55,3.25,1.875],[0,1.1,0])),I4=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const sim=makeSim(),{S,R}=sim;
const buf=(d,t,u)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b};
const vao=(P,N,L,I,dyn)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const b=[P,N,L].map((d,i)=>{const h=buf(d,gl.ARRAY_BUFFER,dyn&&i<2?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0);return h});buf(I,gl.ELEMENT_ARRAY_BUFFER,gl.STATIC_DRAW);gl.bindVertexArray(null);return{v,b,n:I.length}};
// dress form
const body=(()=>{const P=[],N=[],I=[],m=110,s=72,ring=(y,a,b,f)=>{for(let j=0;j<=s;j++){const t=j/s*Math.PI*2,x=Math.sin(t),z=Math.cos(t);P.push(x*a,y-sim.PIV,z*b);const n=f(x,z),l=Math.hypot(...n);N.push(n[0]/l,n[1]/l,n[2]/l)}};let rows=0;const row=(...a)=>{ring(...a);rows++};
 const a0=sim.A[0],b0=sim.B[0],Lr=sim.LN;
 const pole=.013;row(.2,pole,pole,(x,z)=>[x,0,z]);row(.70,pole,pole,(x,z)=>[x,0,z]);row(.70,pole,pole,()=>[0,-1,0]);row(.70,a0,b0,()=>[0,-1,0]);
 for(let i=0;i<=m;i++){const k=Math.round(i/m*Lr),y=sim.Y0+(sim.Y1-sim.Y0)*k/Lr,a=sim.A[k],b=sim.B[k];row(y,a,b,(x,z)=>[x/a,-(x*x*sim.DA[k]/a+z*z*sim.DB[k]/b),z/b])}
 const a1=sim.A[Lr],b1=sim.B[Lr];for(let i=0;i<=6;i++){const u=i/6*Math.PI/2;row(1.60+.016*Math.sin(u),a1*Math.cos(u)+1e-4,b1*Math.cos(u)+1e-4,(x,z)=>[x*Math.cos(u),Math.sin(u)+1e-3,z*Math.cos(u)])}
 for(let i=0;i<rows-1;i++)for(let j=0;j<s;j++){const a=i*(s+1)+j,b=a+s+1;I.push(a,a+1,b,a+1,b+1,b)}
 const f=new Float32Array(P);return vao(f,new Float32Array(N),f,new Uint32Array(I))})();
// cape, refined 2x by Catmull-Rom so folds read smoothly
const S2=S*2,R2=R*2+1,V2=S2*R2,cp=new Float32Array(V2*3),cn=new Float32Array(V2*3),cape=(()=>{const L=new Float32Array(V2*3),I=[];
 for(let i=0;i<R2;i++)for(let j=0;j<S2;j++){const q=(i*S2+j)*3,r=.135+.605*i/(R2-1);L[q]=Math.min(j,S2-j)/S2*Math.PI*2*.82*r;L[q+1]=.605*(1-i/(R2-1));
  if(i<R2-1){const a=i*S2+j,b=i*S2+(j+1)%S2;I.push(a,a+S2,b,b,a+S2,b+S2)}}
 return vao(cp,cn,L,new Uint32Array(I),true)})();
const cr=(a,b,c,d)=>(9*(b+c)-a-d)/16;
function refine(){const o=sim.off()*.35;
 for(let i=0;i<=R;i++)for(let j=0;j<S;j++)for(let k=0;k<3;k++){const X=n=>{const q=(i*S+(n+S)%S)*3+k;return sim.x[q]+sim.nr[q]*0},q=(i*2*S2+j*2)*3+k;cp[q]=X(j);cp[q+3]=cr(X(j-1),X(j),X(j+1),X(j+2))}
 for(let i=0;i<R;i++)for(let j=0;j<S2*3;j++){const g=n=>cp[Math.max(0,Math.min(R,n))*2*S2*3+j];cp[(i*2+1)*S2*3+j]=cr(g(i-1),g(i),g(i+1),g(i+2))}
 for(let i=0;i<R2;i++)for(let j=0;j<S2;j++){const q=(i*S2+j)*3,a=(i*S2+(j+1)%S2)*3,b=(i*S2+(j+S2-1)%S2)*3,c=(Math.min(R2-1,i+1)*S2+j)*3,d=(Math.max(0,i-1)*S2+j)*3,ux=cp[a]-cp[b],uy=cp[a+1]-cp[b+1],uz=cp[a+2]-cp[b+2],vx=cp[c]-cp[d],vy=cp[c+1]-cp[d+1],vz=cp[c+2]-cp[d+2];
  const nx=vy*uz-vz*uy,ny=vz*ux-vx*uz,nz=vx*uy-vy*ux,l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;cn[q]=nx/l;cn[q+1]=ny/l;cn[q+2]=nz/l}}
const SM=1024,tex=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);
for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.enable(gl.DEPTH_TEST);
const read={};for(const k of['stretch','lag'])read[k]=root.querySelector(`[data-r=${k}]`);let tickR=0;
function draw(){const w=Math.round(cv.clientWidth*Math.min(2,devicePixelRatio||1));if(!w)return;if(cv.width!==w){cv.width=w;cv.height=w}
 refine();gl.bindVertexArray(null);[cp,cn].forEach((d,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,cape.b[i]);gl.bufferSubData(gl.ARRAY_BUFFER,0,d)});
 const q=sim.Q,M=new Float32Array([q[0],q[3],q[6],0,q[1],q[4],q[7],0,q[2],q[5],q[8],0,q[9],sim.PIV,0,1]);
 const pass=p=>{for(const[o,m,c]of[[body,M,0],[cape,I4,1]]){gl.uniformMatrix4fv(U(p,'uM'),false,m);if(p===pr)gl.uniform1i(U(p,'uCloth'),c);gl.bindVertexArray(o.v);gl.drawElements(gl.TRIANGLES,o.n,gl.UNSIGNED_INT,0)}};
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(dp);gl.uniformMatrix4fv(U(dp,'uLP'),false,LP);pass(dp);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,w);gl.clearColor(.961,.965,.973,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(pr);gl.uniformMatrix4fv(U(pr,'uVP'),false,VP);gl.uniformMatrix4fv(U(pr,'uLP'),false,LP);gl.uniform3fv(U(pr,'uEye'),eye);pass(pr);
 if(tickR++%12===0){const s=sim.stats();read.stretch.textContent=Math.max(0,s.stretch*100).toFixed(0)+'%';read.lag.textContent=Math.abs(s.lag).toFixed(0)+'°'}}
// controls: slider 0 is the demo default, ends are the extremes below
const ENDS={rho:[.35,4],ks:[.02,7],h:[.45,2.8],mu:[0,4]},ins=[...form.querySelectorAll('input')];
const val=i=>{const[a,b]=ENDS[i.dataset.k],u=i.value/100;return u<0?(a?Math.pow(a,-u):Math.pow(1+u,1.5)):Math.pow(b,u)};
function apply(){const o={};for(const i of ins){const v=val(i);o[i.dataset.k]=v;const s=(v>0&&v<.1?v.toFixed(2):v.toFixed(v<1?2:1))+' × default';i.parentNode.querySelector('output').textContent=v?s:'none';i.setAttribute('aria-valuetext',v?s:'none')}sim.set(o)}
let playing=!still,seen=false,ready=false,last=0,acc=0,job=0;const btn=form.querySelector('[data-a=play]');
const label=()=>{btn.textContent=playing?'Pause':'Play'};
// advance without showing every frame (first drape, or a slider moved while paused)
function settle(n,done){const id=++job;(function go(){if(id!==job)return;const t=performance.now();while(n>0&&performance.now()-t<24){sim.step();n--}if(n>0)return requestAnimationFrame(go);sim.normals();tickR=0;draw();done&&done()})()}
let raf=0;
function frame(now){raf=0;if(!playing||!seen||!ready||document.hidden){last=0;return}raf=requestAnimationFrame(frame);if(last)acc+=Math.min(34,now-last);last=now;if(acc<16.6&&acc>15.5)acc=16.7;let k=0;while(acc>=16.6&&k<2){sim.step();acc-=16.6667;k++}if(k){acc=Math.max(0,Math.min(acc,17));draw()}}
const go=()=>{if(playing&&seen&&ready&&!raf){last=0;acc=17;raf=requestAnimationFrame(frame)}};
function start(){cv.hidden=false;cv.style.visibility='hidden';settle(still?150:55,()=>{ready=true;cv.style.visibility='';go()})}
cv.addEventListener('webglcontextlost',()=>{playing=ready=false;job++;fail()});apply();label();
form.addEventListener('submit',e=>e.preventDefault());
let deb;form.addEventListener('input',()=>{apply();if(!playing&&ready){clearTimeout(deb);deb=setTimeout(()=>settle(70),120)}});
btn.addEventListener('click',()=>{playing=!playing;if(ready)job++;label();if(playing)go();else last=0});
form.querySelector('[data-a=reset]').addEventListener('click',()=>{for(const i of ins)i.value=0;apply();sim.reset();if(ready&&!playing)settle(150)});
start();
new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()}).observe(cv.parentNode);
document.addEventListener('visibilitychange',go);
addEventListener('resize',()=>{if(ready&&!(playing&&seen))draw()});
}

})();
/* ---- 06 ---- */
(()=>{
const S=document.getElementById('rollouts'),$=q=>S.querySelector(q),$$=q=>[...S.querySelectorAll(q)];
const press=(list,on)=>list.forEach(b=>b.setAttribute('aria-pressed',String(on===b)));
const gs=$$('button[data-g]'),frames=$$('.r-row img'),play=$('#r-play');
gs.forEach(b=>b.addEventListener('click',()=>{
  const g=b.dataset.g;press(gs,b);
  frames.forEach(i=>{const {k,f}=i.dataset;i.src=`static/img/s06/${g}_${f}_${k}.webp`;i.alt=`${k==='gt'?'Ground truth':'DreamCloth rollout'}, ${b.textContent}, frame ${f} of 5`});
  $$('.r-foot [data-for]').forEach(p=>{p.hidden=p.dataset.for!==g});
  play.href=`static/video/${g}.mp4`;$('.r-id').textContent=g;
}));

const dlg=$('#r-dlg'),vid=dlg.querySelector('video');
if(dlg.showModal){
  play.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();vid.src=play.getAttribute('href');dlg.showModal();vid.play().catch(()=>{})});
  dlg.querySelector('button').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
  dlg.addEventListener('close',()=>vid.pause());
}

$$('.z-box').forEach(box=>{
  const bar=box.querySelector('.z-bar');let p=50,s=null;
  const set=v=>{p=Math.max(0,Math.min(100,v));box.style.setProperty('--p',p+'%');const r=Math.round(p);bar.setAttribute('aria-valuenow',r);bar.setAttribute('aria-valuetext',r+'% ground truth')};
  const at=e=>{const r=box.getBoundingClientRect();set((e.clientX-r.left)/r.width*100)};
  box.addEventListener('pointerdown',e=>{
    if(e.button)return;
    s={x:e.clientX,y:e.clientY,on:e.pointerType==='mouse'};box.setPointerCapture(e.pointerId);
    if(s.on){e.preventDefault();bar.focus({preventScroll:true});at(e)}
  });
  // touch: wait for a sideways move, so a vertical swipe scrolls the page and leaves the divider alone
  box.addEventListener('pointermove',e=>{
    if(!s)return;
    const dx=Math.abs(e.clientX-s.x),dy=Math.abs(e.clientY-s.y);
    if(!s.on&&dx>4&&dx>dy)s.on=true;
    if(s.on)at(e);
  });
  for(const t of ['pointerup','pointercancel'])box.addEventListener(t,()=>{s=null});
  box.addEventListener('click',at);
  bar.addEventListener('keydown',e=>{
    const v={ArrowLeft:p-2,ArrowDown:p-2,ArrowRight:p+2,ArrowUp:p+2,PageDown:p-10,PageUp:p+10,Home:0,End:100}[e.key];
    if(v!==undefined){e.preventDefault();set(v)}
  });
});
const zs=$$('button[data-z]');
zs.forEach(b=>b.addEventListener('click',()=>{press(zs,b);$$('.z-item').forEach(i=>i.classList.toggle('on',i.dataset.zi===b.dataset.z))}));
// narrow screens scroll the strip sideways: open on frames 3 and 4, with frame 2 peeking in
const strip=$('.r-scroll');if(strip.scrollWidth>strip.clientWidth)strip.scrollLeft=$('.r-row img:nth-child(3)').offsetLeft-$('.r-row img').offsetLeft-28;

})();
/* ---- 07 ---- */
(()=>{
const S=document.getElementById('results'),box=S.querySelector('.chart'),ctl=S.querySelector('.ctl'),plot=box.querySelector('.plot'),svg=plot.querySelector('svg'),NS='http://www.w3.org/2000/svg';
const M={
 cd:{i:0,n:'Chamfer distance (CD) ×10³',lo:1,d:'distance to the ground-truth surface',ax:{'ActorsHQ':[0,1.2,.3],'4D-DRESS':[0,.6,.15]},f:1},
 mcd:{i:1,n:'Masked Chamfer distance ×10³',lo:1,d:'Chamfer distance on garment regions only',ax:{'ActorsHQ':[0,2.4,.6],'4D-DRESS':[0,1.2,.3]},f:1},
 f:{i:2,n:'F-score',d:'how much of the surface matches the ground truth',ax:{'ActorsHQ':[85,100,5],'4D-DRESS':[90,100,2]},f:0},
 lpips:{i:3,n:'LPIPS',lo:1,d:'perceptual difference between images',ax:{'ActorsHQ':[0,.06,.02],'4D-DRESS':[0,.024,.008]},f:3},
 psnr:{i:4,n:'PSNR (dB)',d:'pixel-level image fidelity',ax:{'ActorsHQ':[26,34,2],'4D-DRESS':[28,36,2]},f:0},
 ssim:{i:5,n:'SSIM',d:'structural similarity between images',ax:{'ActorsHQ':[.95,.99,.01],'4D-DRESS':[.96,1,.01]},f:2}};
// the table is the only copy of the numbers
const D={};
S.querySelectorAll('tbody').forEach(b=>D[b.dataset.ds]=[...b.querySelectorAll('tr[data-g]')].map(r=>({n:r.cells[0].textContent.replace('†',''),g:r.dataset.g,v:[...r.cells].slice(1).map(c=>c.textContent.trim())})));
const el=(t,a,p,s)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(s!=null)e.textContent=s;p&&p.appendChild(e);return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)'),TOP=8,ORD=['','first','second','third','fourth','fifth','sixth','seventh','last'];
const axis=el('g',{'aria-hidden':'true'},svg),rowsG=el('g',{'aria-hidden':'true'},svg),rows={};
Object.values(D).flat().forEach(r=>{if(rows[r.n])return;const g=el('g',{opacity:0},rowsG),ours=/ours/.test(r.n),bs=/base/.test(r.n);
 g.setAttribute('class','row'+(ours?' us':''));
 rows[r.n]={g,hit:el('rect',{class:'hit'},g),gd:el('line',{class:'gd'},g),p:el('path',{class:'mk-'+(bs?'s':r.g)},g),name:el('text',{class:ours?'best':''},g,r.n+(bs?' (baseline)':'')),val:el('text',{class:'val'},g),dl:el('text',{class:'dl'},g),s:null}});
let ds='ActorsHQ',m='cd',raf=0;
const paint=(R,s)=>{const r=Math.min(s.r,(s.b-s.a)/2),l=Math.min(s.l,(s.b-s.a)/2),h=s.h/2;
 R.g.setAttribute('transform',`translate(0 ${s.y.toFixed(2)})`);R.g.setAttribute('opacity',s.o);
 R.p.setAttribute('d',`M${s.a+l} ${-h}H${s.b-r}A${r} ${r} 0 0 1 ${s.b} ${r-h}V${h-r}A${r} ${r} 0 0 1 ${s.b-r} ${h}H${s.a+l}A${l} ${l} 0 0 1 ${s.a} ${h-l}V${l-h}A${l} ${l} 0 0 1 ${s.a+l} ${-h}Z`);
 R.val.setAttribute('x',s.b+8);R.dl.setAttribute('x',s.b+8+R.vw+8);R.s=s};
function draw(move){
 const W=plot.clientWidth;if(!W)return;
 const k=M[m],[a0,a1,st]=k.ax[ds],narrow=W<560,H=ds==='ActorsHQ'?(narrow?424:352):(narrow?290:240),L=narrow?0:272,Rt=W-(narrow?58:72),x=v=>L+(narrow&&!k.lo?14:0)+(v-a0)/(a1-a0)*(Rt-L-(narrow&&!k.lo?14:0));
 const list=D[ds].map(r=>({...r,x:+r.v[k.i]})).sort((p,q)=>k.lo?p.x-q.x:q.x-p.x),n=list.length,pitch=H/n;
 svg.setAttribute('viewBox',`0 0 ${W} ${TOP+H+50}`);svg.setAttribute('height',TOP+H+50);
 axis.textContent='';
 for(let i=0,c=Math.round((a1-a0)/st);i<=c;i++){const v=a0+i*st,X=x(v);
  el('line',{x1:X,x2:X,y1:TOP,y2:TOP+H,class:i||!k.lo?'grid':'base'},axis);
  el('text',{x:X,y:TOP+H+18,class:'tick','text-anchor':i||!narrow||!k.lo?'middle':'start'},axis,v===0?'0':v.toFixed(st===.15?2:k.f))}
 el('text',{x:narrow?0:L,y:TOP+H+40,class:'axn'},axis,k.lo?'Bars start at zero'+(narrow?'; change is vs base SDS':''):(narrow?'Axis':'Dots, because the axis')+` starts at ${a0.toFixed(k.f)}, not zero`+(narrow?'; change is vs base SDS':''));
 const to={};
 const base=list.find(r=>/base/.test(r.n)).x;
 list.forEach((r,i)=>{const R=rows[r.n],X=x(r.x);R.val.textContent=r.v[k.i];R.vw=R.val.getComputedTextLength();R.dl.setAttribute('y',narrow?14:5);
  // change against base SDS: percent for the error metrics, absolute for the others
  const hh=pitch-4;R.hit.setAttribute('x',-8);R.hit.setAttribute('y',-hh/2);R.hit.setAttribute('width',W+16);R.hit.setAttribute('height',hh);R.hit.setAttribute('rx',8);
  for(const [q,v] of [['x1',L],['x2',W],['y1',narrow?9:0],['y2',narrow?9:0]])R.gd.setAttribute(q,v);R.gd.setAttribute('visibility',k.lo?'hidden':'visible');
  R.dl.textContent='';if(r.g==='o'&&!/base/.test(r.n)){const dp=(r.v[k.i].split('.')[1]||'').length,q=k.lo?Math.round((r.x/base-1)*100):+(r.x-base).toFixed(dp);R.dl.textContent=(q?(q<0?'\u2212':'+')+(k.lo?Math.abs(q)+'%':Math.abs(q).toFixed(dp)):'no change')+(narrow?'':q?' vs base SDS':' from base SDS')}R.name.setAttribute('x',0);R.name.setAttribute('y',narrow?-7:5);R.val.setAttribute('y',narrow?14:5);R.p.setAttribute('transform',narrow?'translate(0 9)':'');
  to[r.n]=k.lo?{a:L,b:X,h:narrow?12:18,r:4,l:0,y:TOP+pitch*(i+.5),o:1}:{a:X-6.5,b:X+6.5,h:13,r:6.5,l:6.5,y:TOP+pitch*(i+.5),o:1}});
 cancelAnimationFrame(raf);
 const go=Object.entries(rows).map(([nm,R])=>{const t=to[nm]||{...(R.s||{a:L,b:L+1,h:12,r:0,l:0,y:TOP}),o:0};return[R,R.s&&R.s.o>0?R.s:{...t,o:0},t]});
 if(!move||calm.matches)go.forEach(([R,,t])=>paint(R,t));
 else{const t0=performance.now(),f=now=>{const p=Math.min(1,Math.max(0,(now-t0)/320)),e=1-(1-p)**3;go.forEach(([R,s,t])=>{const c={};for(const q in t)c[q]=p===1?t[q]:s[q]+(t[q]-s[q])*e;paint(R,c)});if(p<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
 box.querySelector('.ttl b').textContent=`${k.n}, ${k.lo?'lower':'higher'} is better.`;
 box.querySelector('.ttl span').textContent=k.d[0].toUpperCase()+k.d.slice(1)+'.';
 const o=list.find(r=>/ours/.test(r.n)),b=list.find(r=>/base/.test(r.n)),rank=1+list.filter(r=>k.lo?r.x<o.x:r.x>o.x).length;
 const say=`On ${ds}, DreamCloth with FSD and annealing reaches ${o.v[k.i]}, ${ORD[rank===n?8:rank]} of ${n===8?'eight':'five'}. Base SDS reaches ${b.v[k.i]}; the best method, ${list[0].n}, reaches ${list[0].v[k.i]}.`,sy=box.querySelector('.say');
 if(sy.textContent!==say)sy.textContent=say;
}
ctl.querySelectorAll('.seg').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ds)ds=b.dataset.ds;else m=b.dataset.m;
 g.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===b));draw(true)}));
ctl.hidden=box.hidden=false;draw();document.fonts.ready.then(()=>draw());
let w=plot.clientWidth;new ResizeObserver(()=>{if(plot.clientWidth!==w){w=plot.clientWidth;draw()}}).observe(plot);

})();
/* ---- 08 ---- */
(()=>{
// Charts are drawn from the HTML tables, so each number exists once.
const $=i=>document.getElementById(i),RED='#b3201a',INK='#1b2430';
if(!$('ablations'))return;
const rows=i=>[...$(i).tBodies[0].rows].map(r=>({r,c:[...r.cells].map(x=>x.textContent.trim())}));
const el=(n,a,p,t)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;p&&p.append(e);return e};
document.querySelectorAll('#ablations details').forEach(d=>d.open=false);

function chart(box,o){
 let last=0,cur=o.start;
 const draw=()=>{
  const W=Math.floor(box.clientWidth);if(!W||W===last)return;last=W;
  const had=box.contains(document.activeElement);
  const narrow=W<460,TX=narrow?0:o.tw,L=o.gutter+TX,R=narrow?(o.right||50):o.wide||64,LH=o.pick?(narrow?42:25):23,HH=narrow?26:0,GG=narrow?8:11;
  const f=o.log?Math.log:v=>v,[a,b]=o.domain.map(f),X=v=>L+(f(v)-a)/(b-a)*(W-L-R);
  const H=o.groups.reduce((s,g)=>s+HH+g.lanes.length*LH+GG,0),S=el('svg',{width:W,height:H+48,viewBox:`0 0 ${W} ${H+48}`,role:o.pick?'radiogroup':'img','aria-label':o.label});
  for(const t of (narrow&&o.few||o.ticks).filter((_,i)=>W>=320||i%2===0)){el('line',{class:'grid',x1:X(t),x2:X(t),y1:HH,y2:H},S);el('text',{x:X(t),y:H+18,'text-anchor':'middle'},S,String(t))}
  el('text',{x:narrow?0:L,y:H+40,class:'n'},S,o.axis);
  let y=0;const nodes=[];
  for(const g of o.groups){
   if(g.title)el('text',{x:0,y:y+(narrow?18:LH/2+5),class:'g'},S,g.title);
   y+=HH;const top=y;
   for(const d of g.lanes){
    const m=y+(o.pick&&narrow?13:LH/2),x=X(d.v),G=el('g',{},S);
    if(o.pick){el('rect',{class:'hit',x:TX-6,y:y+1,width:W-TX+6,height:LH-2,rx:4},G);
     G.setAttribute('role','radio');G.setAttribute('aria-label',d.aria);
     const i=nodes.push(G)-1,go=fo=>{cur=i;nodes.forEach((n,j)=>{n.setAttribute('aria-checked',j===i);n.setAttribute('tabindex',j===i?0:-1)});o.pick(d);fo&&nodes[i].focus({preventScroll:true})};
     G._go=go;G.addEventListener('pointermove',e=>e.pointerType==='mouse'&&cur!==i&&go());G.addEventListener('click',()=>go(1));G.addEventListener('focus',()=>cur!==i&&go());
     G.addEventListener('keydown',e=>{const k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();nodes[(i+k+nodes.length)%nodes.length]._go(1)}else if(e.key===' '||e.key==='Enter'){e.preventDefault();go()}})}
    el('text',{x:TX,y:m+5},G,d.label);
    el('line',{class:'lane',x1:L,x2:W-R,y1:m,y2:m},G);
    if(d.from!=null)el('line',{x1:X(d.from),x2:x,y1:m,y2:m,stroke:INK,'stroke-width':3},G);
    const c=d.color||INK;
    if(d.mark==='x')el('path',{d:`M${x-5} ${m-5}l10 10m0-10l-10 10`,stroke:c,'stroke-width':2.4,fill:'none'},G);
    else if(d.mark==='sq')el('rect',{x:x-5,y:m-5,width:10,height:10,fill:'#fff',stroke:'#5b6573','stroke-width':2},G);
    else el('circle',{cx:x,cy:m,r:d.mark==='o'?5:6,fill:d.mark==='o'?'#fff':c,stroke:d.mark==='o'?c:'#fff','stroke-width':2},G);
    const t=el('text',{x:x+12,y:m+5,class:'v','stroke-width':4,'paint-order':'stroke'},G,d.text);
    if(d.note)el('tspan',{class:'n',dx:6},t,narrow&&d.short||d.note);
    if(o.pick&&narrow)el('text',{x:0,y:y+35,class:'more'},G,d.more);
    y+=LH;
   }
   if(g.ref!=null)S.insertBefore(el('line',{x1:X(g.ref),x2:X(g.ref),y1:top+LH/2,y2:y-4,stroke:RED,'stroke-width':1,'stroke-dasharray':'3 3'}),S.querySelector('g'));
   y+=GG;
  }
  box.replaceChildren(S);
  if(o.pick)nodes[cur]._go(had);
 };
 draw();new ResizeObserver(draw).observe(box);
}

chart($('abl-c1'),{tw:52,right:114,wide:104,few:[.2,.3,.4],gutter:104,domain:[.2,.46],ticks:[.2,.25,.3,.35,.4,.45],axis:'Held-out CD (×10³), axis starts at 0.2',
 label:'Held-out Chamfer distance with four, three and two renders on three sequences. Values are in the table below.',
 groups:rows('abl-t1').map(({r,c})=>{const s=r.cells[1].hasAttribute('data-spsa'),n=i=>parseFloat(c[i]);return{title:c[0],ref:n(3),lanes:[
  {label:'Four renders',v:n(3),text:c[3],color:RED},
  {label:'Three renders',v:n(2),text:c[2],note:c[5],from:n(3)},
  {label:'Two renders',v:n(1),text:c[1].replace('*',''),mark:s?'sq':'',from:s?null:n(3),note:s?'not matched':'matched run',short:s?'not matched':'matched'}]}})});

const LIM={rho:[.1,3,'density'],ks:[50,2000,'stiffness'],h:[.8,1.2,'thickness']},read=$('abl-read');
const runs=rows('abl-t2').map(({c})=>{
 const p={rho:c[5],ks:c[6],h:c[7]},none=c[5]==='–',at=none?[]:Object.keys(LIM).flatMap(k=>+p[k]===LIM[k][0]?['lowest '+LIM[k][2]]:+p[k]===LIM[k][1]?['highest '+LIM[k][2]]:[]);
 const verdict=none?'This run diverged, so the paper reports no fitted parameters.':at.length?`Ends at the ${at.join(' and ')} the search allows, so the fit reflects the limits.`:'No parameter sits exactly on a search limit.';
 return{model:c[0],guide:c[1],geom:c[2],strain:c[3],sign:c[4],p,none,verdict,label:c[1],v:+c[2],text:c[2],note:at.length>1&&c[0].startsWith('LTX')?'density and stiffness at limits':'',short:'at limits',mark:none?'x':at.length?'o':'',color:c[1].includes('FSD')?RED:INK,
  more:none?'Diverged; no parameters reported':`Density ${c[5]}, stiffness ${c[6]}, thickness ${c[7]}`,
  aria:`${c[0]}, ${c[1]}: geometry error ${c[2]}, strain error ${c[3]}, sign agreement ${c[4]}. ${none?'':`Density ${c[5]}, stiffness ${c[6]} pascals, thickness ${c[7]}. `}${verdict}`}});
const models=[...new Set(runs.map(r=>r.model))];
read.hidden=false;
chart($('abl-c2'),{tw:134,gutter:124,right:64,few:[.01,.02,.07],log:true,domain:[.0055,.075],ticks:[.006,.01,.02,.04,.07],axis:'Geometry error (log scale)',label:'Runs by video model and guidance strategy',start:runs.findIndex(r=>r.model==='PhyWorld'),
 groups:models.map(m=>({title:m,lanes:runs.filter(r=>r.model===m)})),
 pick(d){read.querySelectorAll('[data-f]').forEach(e=>e.textContent=d[e.dataset.f]);
  read.querySelectorAll('.rng').forEach(e=>{const k=e.dataset.p,[a,b]=LIM[k],u=e.querySelector('u');e.querySelector(':scope>b').textContent=d.none?'not reported':d.p[k];u.hidden=d.none;u.style.display=d.none?'none':'';u.style.left=(d.p[k]-a)/(b-a)*100+'%'})}});

chart($('abl-c3'),{tw:84,few:[.4,.5],right:84,wide:92,gutter:134,domain:[.36,.54],ticks:[.4,.45,.5],axis:'Held-out CD (×10³), axis starts at 0.36',
 label:'Held-out Chamfer distance for plain SDS with mid (0.395), mid-to-low (0.402) and uniform (0.528) noise, with four-branch FSD at 0.405 and 0.375 with annealing.',
 groups:[{title:'Plain SDS',lanes:rows('abl-t3').filter(({r})=>r.dataset.l).map(({r,c})=>({label:r.dataset.l,v:+c[4],text:c[4],note:{'0.395':'best','0.528':'worst'}[c[4]]}))},
 {title:'FSD',lanes:[{label:'With annealing',v:.375,text:'0.375',color:RED},{label:'Without annealing',v:.405,text:'0.405',color:RED}]}]});

})();
/* ---- 09 ---- */
(()=>{
const s=document.getElementById('identified'),all=q=>[...s.querySelectorAll(q)];
const press=(bs,b)=>bs.forEach(x=>x.setAttribute('aria-pressed',x===b));
const cases=all('[data-pick]'),params=all('[data-param]');
const pick=b=>{press(cases,b);const k=b.dataset.pick;
  all('[data-text]').forEach(p=>p.classList.toggle('sel',p.dataset.text===k));
  all('.land li[data-case]').forEach(l=>l.classList.toggle('off',l.dataset.case!==k))};
const show=b=>{press(params,b);all('.seed .plot').forEach(p=>p.classList.toggle('sel',p.dataset.p===b.dataset.param))};
cases.forEach(b=>b.addEventListener('click',()=>pick(b)));
params.forEach(b=>b.addEventListener('click',()=>show(b)));
all('.seg').forEach(e=>e.hidden=false);
s.querySelector('.cases').classList.add('on');s.querySelector('.seed .plots').classList.add('on');
pick(cases[0]);show(params[1]);

})();
/* ---- 10 ---- */
(()=>{
const pre=document.getElementById('bibtex'),btn=document.querySelector('#cite .bib button'),say=document.querySelector('#cite [role=status]');
let t;btn.hidden=false;
const select=()=>{const s=getSelection(),r=document.createRange();r.selectNodeContents(pre);s.removeAllRanges();s.addRange(r)};
btn.addEventListener('click',async()=>{
  let ok=false;
  try{await navigator.clipboard.writeText(pre.textContent);ok=true}
  catch{select();try{ok=document.execCommand('copy')}catch{}if(ok)getSelection().removeAllRanges()}
  btn.textContent=say.textContent=ok?'Copied':'Selected, press Ctrl+C';
  clearTimeout(t);t=setTimeout(()=>{btn.textContent='Copy';say.textContent=''},2500);
});

})();
