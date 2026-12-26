
{





const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a), rint=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
var LAXR=null;
const d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const V3=THREE.Vector3;
const XE=1488,XMAX=1800,XMIN=436,ZLIM=520,BXW=870;
// ---- холмы и лес за шоссе ----
const sstep=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
function hillAmt(x,z){return x<=XE||x>2000?0:sstep((x-XE)/60);}
function rawH(x,z){return 6+5*Math.sin(x*0.021+1.3)*Math.cos(z*0.017)+3*Math.sin(x*0.047+z*0.031)+1.6*Math.cos(x*0.083-z*0.061);}
function gH0(x,z){const k=hillAmt(x,z);return k?k*Math.max(0,rawH(x,z))+bumpH(x,z):0;}
function bumpH(x,z){let y=0;for(const b of KOCHKI){const dx=x-b.x,dz=z-b.z;if(Math.abs(dx)>11||Math.abs(dz)>11)continue;const u=dx*b.dx+dz*b.dz,v=dx*b.dz-dz*b.dx;if(Math.abs(u)>9||Math.abs(v)>7.5)continue;y+=b.h*(0.5+0.5*Math.cos(u/9*Math.PI))*sstep((7.5-Math.abs(v))/2.5);}return y;}
function groundY(x,z){if(x>2000)return 0;if(x<=XE){const q=LAXR?LAXR.h(x,z):0;return q==null?0:q;}const S=4,gx=Math.floor(x/S)*S,gz=Math.floor(z/S)*S,fx=(x-gx)/S,fz=(z-gz)/S;const a=gH0(gx,gz),b=gH0(gx+S,gz),c=gH0(gx,gz+S),d=gH0(gx+S,gz+S);
  if(fx+fz<=1)return a+(b-a)*fx+(c-a)*fz;return d+(c-d)*(1-fx)+(b-d)*(1-fz);}
const offCity=P=>P.x>560&&P.x<2000;
function driveY(x,z){return surfY(x,z);}
function curbY(x,z){if(window.INTB)for(const k in INTB){const o=INTB[k].o;if(o&&Math.abs(x-o.x)<10.9&&z-o.z<7.9&&z-o.z>-15.8)return .29;}return groundY(x,z);}
const FROADS=[[[1472,19.7],[1512,19.7],[1560,34],[1624,74],[1672,20],[1655,-60],[1650,-140],[1650,-262],[1604,-340],[1540,-420.7],[1472,-420.7]],[[1624,74],[1700,130],[1712,250],[1640,340],[1566,300],[1536,170],[1560,34]]];
const KOCHKI=[];for(const L of FROADS){let acc=0;for(let i=0;i<L.length-1;i++){const [ax,az]=L[i],[bx,bz]=L[i+1];const len=Math.hypot(bx-ax,bz-az);
  for(let t=30-acc;t<len-10;t+=48){const x=ax+(bx-ax)*t/len,z=az+(bz-az)*t/len;if(hillAmt(x,z)>0.6)KOCHKI.push({x,z,dx:(bx-ax)/len,dz:(bz-az)/len,h:KOCHKI.length%3===1?1.4:0.95});}acc=(acc+len)%48;}}
function distRoad(x,z){let b=1e9;for(const L of FROADS)for(let i=0;i<L.length-1;i++){const [ax,az]=L[i],[bx,bz]=L[i+1];const vx=bx-ax,vz=bz-az;const t=clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1);const d=Math.hypot(x-ax-vx*t,z-az-vz*t);if(d<b)b=d;}return b;}
const CABIN={x:1676,z:-200};
// трамплины: x,z = начало, h = куда смотрит, len, w, top
const RAMPS=[
 {x:704,z:40,h:0,len:9,w:5.5,top:2.4},
 {x:700,z:-120,h:Math.PI,len:10,w:5.5,top:2.8},
 {x:706,z:250,h:0,len:9,w:5.5,top:2.4},
 {x:700,z:-330,h:Math.PI,len:9,w:5.5,top:2.4},
 {x:1610,z:-300,h:-Math.PI/2,len:11,w:6,top:3.4},
 {x:1740,z:20,h:Math.PI,len:11,w:6,top:3.4},
 {x:1590,z:170,h:0,len:11,w:6,top:3.6},
 {x:1600,z:-120,h:0,len:11,w:6,top:3.2},
];
function rampH(x,z){let best=-1e9;for(const r of RAMPS){const dx=x-r.x,dz=z-r.z;if(dx*dx+dz*dz>(r.len+4)*(r.len+4))continue;
  const sh=Math.sin(r.h),ch=Math.cos(r.h);const u=dx*sh+dz*ch,v=dx*ch-dz*sh;if(u<0||u>r.len||Math.abs(v)>r.w/2)continue;const y=(r.y0||0)+r.top*u/r.len;if(y>best)best=y;}return best;}
function nearRamp(P){for(const r of RAMPS){const dx=P.x-r.x,dz=P.z-r.z;if(dx*dx+dz*dz<(r.len+8)*(r.len+8))return true;}return false;}
function surfY(x,z){return Math.max(groundY(x,z),rampH(x,z));}
function rampClear(x,z,pad){for(const r of RAMPS){const dx=x-r.x,dz=z-r.z;const sh=Math.sin(r.h),ch=Math.cos(r.h);const u=dx*sh+dz*ch,v=dx*ch-dz*sh;if(u>-30-pad&&u<r.len+26&&Math.abs(v)<r.w/2+2+pad)return false;}return true;}


if(!window.THREE){$('load').textContent='Не удалось загрузить 3D-движок. Обнови страницу.';}

// ---------- RENDERER ----------
let LITE=false;try{LITE=('ontouchstart' in window)&&+(GAME_STORE.getItem('gd-crash45')||0)>0;GAME_STORE.setItem('gd-crash45',+(GAME_STORE.getItem('gd-crash45')||0)+1);}catch(e){}
const isTouch=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||(('ontouchstart' in window)&&navigator.maxTouchPoints>0);
if(isTouch)document.body.classList.add('touch');
const ADM={god:0,carGod:0,fly:0,carFly:0,noCops:0,sj:0,moon:0,slow:0,big:0,inf:0,fast:0,turbo:0};
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(LITE?1:Math.min(devicePixelRatio||1,isTouch?1.25:1.5));
renderer.setSize(innerWidth,innerHeight);renderer.domElement.classList.add('gl');
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;

renderer.domElement.id='cv';
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color('#8fd3ff');
scene.fog=new THREE.Fog('#cfe3f2',120,360);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,0.1,800);
scene.add(new THREE.HemisphereLight('#dff1ff','#5d6b4c',0.62));
const sun=new THREE.DirectionalLight('#fff0d8',0.92);sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.02;
sun.castShadow=true;sun.shadow.mapSize.set(LITE?1024:isTouch?2048:4096,LITE?1024:isTouch?2048:4096);
Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,far:320});
scene.add(sun,sun.target);
// sky dome with gradient, sun glow and clouds
const skyDome=(()=>{const geo=new THREE.SphereGeometry(700,32,16);const col=[];const pa=geo.attributes.position;const top=new THREE.Color('#3f8fe0'),mid=new THREE.Color('#8cc4f2'),hor=new THREE.Color('#d4e6f3'),low=new THREE.Color('#b9c9d4');const c=new THREE.Color();
  for(let i=0;i<pa.count;i++){const y=pa.getY(i)/700;if(y>0.25)c.copy(mid).lerp(top,Math.min(1,(y-0.25)/0.6));else if(y>0)c.copy(hor).lerp(mid,y/0.25);else c.copy(hor).lerp(low,Math.min(1,-y*4));col.push(c.r,c.g,c.b);}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));m.renderOrder=-10;scene.add(m);
  const glowT=canvasTex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,250,225,1)');g.addColorStop(0.12,'rgba(255,240,200,0.9)');g.addColorStop(0.4,'rgba(255,225,170,0.25)');g.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
  const sg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,fog:false,depthWrite:false,transparent:true,toneMapped:false}));sg.scale.set(160,160,1);sg.position.set(330,420,230);m.add(sg);
  const cloudT=canvasTex(256,128,(x)=>{for(let i=0;i<26;i++){const cx=40+Math.random()*176,cy=50+Math.random()*40,r=18+Math.random()*30;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,0.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}});
  for(let i=0;i<26;i++){const a=Math.random()*6.28,d=380+Math.random()*250,h=140+Math.random()*160;const cl=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudT,fog:false,depthWrite:false,transparent:true,opacity:0.75+Math.random()*0.25}));const sc=120+Math.random()*160;cl.scale.set(sc,sc*0.45,1);cl.position.set(Math.cos(a)*d,h,Math.sin(a)*d);m.add(cl);}
  return m;})();
scene.background=new THREE.Color('#9cc9ee');
// simple environment cube map for reflections (sky above, city/ground below)
const envMap=(()=>{const mk=(side)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
    if(side==='py'){const g=x.createRadialGradient(64,64,0,64,64,90);g.addColorStop(0,'#5aa3ea');g.addColorStop(1,'#9fcdf2');x.fillStyle=g;x.fillRect(0,0,128,128);}
    else if(side==='ny'){x.fillStyle='#3a3c40';x.fillRect(0,0,128,128);}
    else{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#4f98e2');g.addColorStop(0.45,'#cfe3f2');g.addColorStop(0.5,'#8d939b');g.addColorStop(1,'#34363a');x.fillStyle=g;x.fillRect(0,0,128,128);
      for(let i=0;i<9;i++){const w=8+Math.random()*16,h=8+Math.random()*30;x.fillStyle=['#7c8796','#9aa3ad','#6d7684','#b3a89a'][i%4];x.fillRect(i*14+Math.random()*4,64-h,w,h);}}
    return c;};
  const t=new THREE.CubeTexture(['px','nx','py','ny','pz','nz'].map(mk));t.needsUpdate=true;return t;})();
// ---- окружение для отражений и бликов (PMREM из нарисованной панорамы: небо, солнце, город на горизонте)
// iPhone может сбросить графику посреди игры: three.js поднимает её сам, а это восстанавливает то, что он не умеет
const GLBACK=[];
const mkEnvHDR=()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
  let gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#2f7fd6');gr.addColorStop(.6,'#8cc4f2');gr.addColorStop(1,'#e4eef5');x.fillStyle=gr;x.fillRect(0,0,1024,256);
  for(let i=0;i<14;i++){const X=Math.random()*1024,Y=60+Math.random()*130,w=80+Math.random()*160;x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(X,Y,w,w*.22,0,0,7);x.fill();}
  const sx=300,sy=70;let sg=x.createRadialGradient(sx,sy,0,sx,sy,90);sg.addColorStop(0,'#ffffff');sg.addColorStop(.12,'#fff6dc');sg.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=sg;x.fillRect(sx-90,sy-90,180,180);
  for(let X=0;X<1024;){const w=20+Math.random()*50,h=20+Math.random()*80;x.fillStyle=['#7b8794','#9aa3ad','#6d7684','#b3a89a','#8c7f72'][Math.random()*5|0];x.fillRect(X,256-h,w,h);
    x.fillStyle='rgba(255,255,230,.35)';for(let r=256-h+5;r<250;r+=9)for(let k=X+4;k<X+w-4;k+=8)if(Math.random()<.5)x.fillRect(k,r,4,5);X+=w+2;}
  gr=x.createLinearGradient(0,256,0,512);gr.addColorStop(0,'#5a5d62');gr.addColorStop(1,'#2c2e31');x.fillStyle=gr;x.fillRect(0,256,1024,256);
  const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;
  try{const pm=new THREE.PMREMGenerator(renderer);const rt=pm.fromEquirectangular(t);pm.dispose();return rt.texture;}catch(e){return null;}};
const envHDR=mkEnvHDR();
if(envHDR)scene.environment=envHDR;
let fitW=0,fitH=0;function fitView(){const w=Math.max(1,innerWidth||document.documentElement.clientWidth),h=Math.max(1,innerHeight||document.documentElement.clientHeight);if(w===fitW&&h===fitH)return;fitW=w;fitH=h;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
document.addEventListener('gesturestart',e=>e.preventDefault());let lastTE=0;document.addEventListener('touchend',e=>{const t=Date.now();if(t-lastTE<300&&!e.target.closest('button,.tb,input'))e.preventDefault();lastTE=t;},{passive:false});
addEventListener('resize',fitView);addEventListener('orientationchange',()=>{fitView();setTimeout(fitView,150);setTimeout(fitView,500);setTimeout(fitView,1200);});if(window.visualViewport)visualViewport.addEventListener('resize',fitView);setInterval(fitView,400);

const matC=new Map();
function M(c){let m=matC.get(c);if(!m){m=new THREE.MeshLambertMaterial({color:c});matC.set(c,m);}return m;}

function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);return t;}
const ADS=[
 {t:'ПИЦЦА ПЕПЕ',s:'Горячая за 15 минут!',a:'#e63946',b:'#ffd166',ic:'pizza'},
 {t:'МОДНЫЙ ЕНОТ',s:'Одежда для самых крутых',a:'#ff8fab',b:'#2b2d42',ic:'shirt'},
 {t:'РОМАШКА',s:'Продукты рядом с домом',a:'#06d6a0',b:'#ffffff',ic:'flower'},
 {t:'КАКТУС',s:'Лимонад со льдом',a:'#2a9d8f',b:'#fff3b0',ic:'cactus'},
 {t:'ТАКСИ ВЕНИС-БИЧ',s:'Домчим куда угодно',a:'#ffd60a',b:'#16161d',ic:'car'},
 {t:'WOB: WARS OF BANDS',s:'Новая игра от Луки',a:'#3a0ca3',b:'#ffd166',ic:'star'},
 {t:'VBO 2',s:'Venice Beach Outlaws 2. Скоро!',a:'#16161d',b:'#ff4d6d',ic:'star'},
 {t:'АВТОСАЛОН «ТУРБО»',s:'Спорткары со скидкой',a:'#3a86ff',b:'#ffffff',ic:'car'}];
function drawAd(x,w,h,ad){const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,ad.a);g.addColorStop(1,shade(ad.a,-40));x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#ffffff18';for(let i=-h;i<w;i+=h/3){x.beginPath();x.moveTo(i,h);x.lineTo(i+h/6,h);x.lineTo(i+h/6+h,0);x.lineTo(i+h,0);x.fill();}
  const cx=h*0.55,cy=h*0.5,r=h*0.34;x.save();x.translate(cx,cy);x.fillStyle=ad.b;x.strokeStyle=ad.b;x.lineWidth=h*0.04;
  if(ad.ic==='pizza'){x.beginPath();x.moveTo(0,-r);x.lineTo(r*0.9,r*0.8);x.lineTo(-r*0.9,r*0.8);x.closePath();x.fill();x.fillStyle=ad.a;for(const [a2,b2] of [[0,-r*0.2],[-r*0.3,r*0.4],[r*0.3,r*0.45]]){x.beginPath();x.arc(a2,b2,r*0.13,0,7);x.fill();}}
  else if(ad.ic==='shirt'){x.beginPath();x.moveTo(-r*0.4,-r*0.8);x.lineTo(-r,-r*0.4);x.lineTo(-r*0.7,0);x.lineTo(-r*0.5,-r*0.15);x.lineTo(-r*0.5,r*0.85);x.lineTo(r*0.5,r*0.85);x.lineTo(r*0.5,-r*0.15);x.lineTo(r*0.7,0);x.lineTo(r,-r*0.4);x.lineTo(r*0.4,-r*0.8);x.quadraticCurveTo(0,-r*0.5,-r*0.4,-r*0.8);x.fill();}
  else if(ad.ic==='flower'){for(let k=0;k<6;k++){x.beginPath();x.ellipse(Math.cos(k*1.047)*r*0.5,Math.sin(k*1.047)*r*0.5,r*0.36,r*0.2,k*1.047,0,7);x.fill();}x.fillStyle='#ffd166';x.beginPath();x.arc(0,0,r*0.28,0,7);x.fill();}
  else if(ad.ic==='cactus'){x.fillRect(-r*0.18,-r*0.9,r*0.36,r*1.8);x.fillRect(-r*0.7,-r*0.3,r*0.3,r*0.7);x.fillRect(-r*0.7,r*0.15,r*0.6,r*0.25);x.fillRect(r*0.4,-r*0.6,r*0.3,r*0.6);x.fillRect(r*0.1,-r*0.2,r*0.6,r*0.25);}
  else if(ad.ic==='car'){x.beginPath();x.roundRect?x.roundRect(-r,-r*0.05,r*2,r*0.6,r*0.15):x.rect(-r,-r*0.05,r*2,r*0.6);x.fill();x.beginPath();x.moveTo(-r*0.55,-r*0.05);x.lineTo(-r*0.3,-r*0.5);x.lineTo(r*0.35,-r*0.5);x.lineTo(r*0.6,-r*0.05);x.fill();x.fillStyle='#222';for(const a2 of [-r*0.55,r*0.55]){x.beginPath();x.arc(a2,r*0.58,r*0.22,0,7);x.fill();}}
  else{x.beginPath();for(let k=0;k<10;k++){const rr=k%2?r*0.45:r;x.lineTo(Math.cos(k*0.628-1.57)*rr,Math.sin(k*0.628-1.57)*rr);}x.fill();}
  x.restore();x.fillStyle=ad.b;x.textBaseline='middle';let fs=h*0.27;x.font=`${fs}px "Russo One",sans-serif`;const tx=h*1.05,mw=w-tx-h*0.12;while(x.measureText(ad.t).width>mw&&fs>10){fs-=2;x.font=`${fs}px "Russo One",sans-serif`;}
  x.fillText(ad.t,tx,h*0.4);x.globalAlpha=0.92;let f2=h*0.14;x.font=`${f2}px Rubik,sans-serif`;while(x.measureText(ad.s).width>mw&&f2>8){f2-=1;x.font=`${f2}px Rubik,sans-serif`;}x.fillText(ad.s,tx,h*0.68);x.globalAlpha=1;
  x.strokeStyle='#ffffff66';x.lineWidth=Math.max(2,h*0.02);x.strokeRect(h*0.03,h*0.03,w-h*0.06,h*0.06*0+h-h*0.06);}
function shade(c,a){const k=new THREE.Color(c);k.offsetHSL(0,0,a/255);return '#'+k.getHexString();}
const ADT=[];function adTex(i){if(!ADT[i])ADT[i]=canvasTex(512,256,(x,w,h)=>drawAd(x,w,h,ADS[i]));return ADT[i];}
function adURL(i,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;drawAd(c.getContext('2d'),w,h,ADS[i]);return c.toDataURL();}
function buildBillboards(){
  const legM=M('#3d405b'),backM=M('#2b2d42');let n=0;
  const spots=[[1477,-352,-Math.PI/2],[1477,-180,-Math.PI/2],[1477,84,-Math.PI/2],[1477,300,-Math.PI/2],[1477,440,-Math.PI/2],[760,-60,Math.PI/2],[776,300,Math.PI/2],[752,-392,Math.PI/2]];
  for(const [x,z,ry] of spots){const y0=groundY(x,z);const g=new THREE.Group();g.position.set(x,y0,z);g.rotation.y=ry;
    for(const sx of [-3.5,3.5]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,7,8),legM);l.position.set(sx,3.5,0);l.castShadow=true;g.add(l);}
    const bk=new THREE.Mesh(new THREE.BoxGeometry(12.6,5.6,.3),backM);bk.position.set(0,7.8,-.2);bk.castShadow=true;g.add(bk);
    const ad=new THREE.Mesh(new THREE.PlaneGeometry(12,5),new THREE.MeshBasicMaterial({map:adTex(n++%ADS.length)}));ad.position.set(0,7.8,-.03);g.add(ad);
    const wk=new THREE.Mesh(new THREE.BoxGeometry(12.6,.12,1),M('#555'));wk.position.set(0,4.95,.3);g.add(wk);
    for(const sx of [-4,0,4]){const lm=new THREE.Mesh(new THREE.BoxGeometry(.5,.18,.3),new THREE.MeshBasicMaterial({color:'#fff3b0'}));lm.position.set(sx,10.75,.5);g.add(lm);}
    scene.add(g);solidBox(x+Math.cos(ry)*3.5,z-Math.sin(ry)*3.5,0.5,0.5);solidBox(x-Math.cos(ry)*3.5,z+Math.sin(ry)*3.5,0.5,0.5);}
}
function textTex(txt,bg,fg){return canvasTex(512,96,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(4,4,w-8,h-8);x.fillStyle=fg;let fs=54;x.font=`${fs}px "Russo One",Rubik,sans-serif`;while(x.measureText(txt).width>w-30&&fs>20){fs-=2;x.font=`${fs}px "Russo One",Rubik,sans-serif`;}x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+3);});}
function iconTex(ch,bg,fg){return canvasTex(64,64,(x)=>{if(bg){x.fillStyle=bg;x.beginPath();x.arc(32,32,28,0,7);x.fill();x.lineWidth=4;x.strokeStyle='#000';x.stroke();}x.fillStyle=fg;x.font='bold 40px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,32,35);});}
const TEX={alert:iconTex('!','#ffd166','#e63946'),star:iconTex('★',null,'#ffd166'),talk:iconTex('…','#fff','#16161d')};

// ---------- CITY ----------
const outH=new Map(),OB=16;const okey=(i,j)=>i*10007+j;
function addRect(x0,z0,x1,z1){const r={x0,z0,x1,z1};for(let i=Math.floor((x0-3)/OB);i<=Math.floor((x1+3)/OB);i++)for(let j=Math.floor((z0-3)/OB);j<=Math.floor((z1+3)/OB);j++){const k=okey(i,j);let L=outH.get(k);if(!L){L=[];outH.set(k,L);}L.push(r);}return r;}
function cellOf(x,z){return outH.get(okey(Math.floor(x/OB),Math.floor(z/OB)))||null;}
function bumpPeople(P){for(const q of people){if(q.ko||q.inCar||!q.g.visible||q.kind==='actor')continue;const Q=q.g.position;const dx=P.x-Q.x,dz=P.z-Q.z,d=Math.hypot(dx,dz);if(d<0.75&&d>0.001){const k=(0.75-d);P.x+=dx/d*k;P.z+=dz/d*k;}}}
function pushOut(p,r){if(p.x>2500)return METRO.push(p,r);const hit=rectPush(p,r,cellOf(p.x,p.z));return clampW(p)||hit;}
function clampW(p){let hit=false;if(p.x<XMIN){p.x=XMIN;hit=true}if(p.x>XMAX){p.x=XMAX;hit=true}if(p.z<-ZLIM){p.z=-ZLIM;hit=true}if(p.z>ZLIM){p.z=ZLIM;hit=true}return hit;}
function rectPush(p,r,L){let hit=false;
  if(L)for(const q of L){if(q.dead)continue;if(q.poly){if(p.x<q.x0-r||p.x>q.x1+r||p.z<q.z0-r||p.z>q.z1+r)continue;const Q=q.poly,inn=LAXR.pip(Q,p.x,p.z);let bd=1e9,bx=0,bz=0;for(let i=0,j=Q.length-2;i<Q.length;j=i,i+=2){const vx=Q[i]-Q[j],vz=Q[i+1]-Q[j+1],t=clamp(((p.x-Q[j])*vx+(p.z-Q[j+1])*vz)/(vx*vx+vz*vz||1),0,1),x=Q[j]+vx*t,z=Q[j+1]+vz*t,e=Math.hypot(p.x-x,p.z-z);if(e<bd){bd=e;bx=x;bz=z;}}if(inn||bd<r){hit=true;const k=inn?-1:1;if(bd>1e-4){const nx=(p.x-bx)/bd*k,nz=(p.z-bz)/bd*k;p.x=bx+nx*r;p.z=bz+nz*r;}}continue;}const cx=clamp(p.x,q.x0,q.x1),cz=clamp(p.z,q.z0,q.z1);let dx=p.x-cx,dz=p.z-cz;const d=Math.hypot(dx,dz);
    if(d<r){hit=true;if(d<1e-4){const l=p.x-q.x0,rr=q.x1-p.x,t=p.z-q.z0,b=q.z1-p.z;const m=Math.min(l,rr,t,b);if(m===l)p.x=q.x0-r;else if(m===rr)p.x=q.x1+r;else if(m===t)p.z=q.z0-r;else p.z=q.z1+r;}
    else{p.x=cx+dx/d*r;p.z=cz+dz/d*r;}}}
  return hit;}
function solid(x,z){const L=cellOf(x,z);if(!L)return false;for(const q of L)if(!q.dead&&x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&(!q.poly||LAXR.pip(q.poly,x,z)))return true;return false;}
function los(a,b){const d=d2(a,b),n=Math.ceil(d/3);for(let i=1;i<n;i++){const t=i/n;if(solid(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;}

const SPEC=[
 {id:'home',name:'Дом Макса',px:1048,pz:180,col:'#f4a261',h:9,sign:'ДОМ МАКСА',blip:'#ffd166',L:'Д'},
 {id:'pizza',name:'Пицца Пепе',px:1084,pz:-249,col:'#e63946',h:10,sign:'ПИЦЦА ПЕПЕ',blip:'#e63946',L:'П'},
 {id:'shop1',name:'Продукты «Ромашка»',px:1315,pz:174,col:'#ffffff',h:8,sign:'РОМАШКА',store:1,blip:'#7CFC8A',L:'$'},
 {id:'shop2',name:'Продукты «Колосок»',px:1123,pz:-477,col:'#ffd166',h:8,sign:'КОЛОСОК',store:1,blip:'#7CFC8A',L:'$'},
 {id:'shop3',name:'Мини-Март',px:880,pz:114,col:'#06d6a0',h:8,sign:'МИНИ-МАРТ',store:1,blip:'#7CFC8A',L:'$'},
 {id:'guns',name:'Пушки Пита',px:1318,pz:-309,col:'#6c757d',h:10,sign:'ПУШКИ ПИТА',blip:'#adb5bd',L:'О'},
 {id:'clothes',name:'Модный Енот',px:1042,pz:-192,col:'#ff8fab',h:10,sign:'МОДНЫЙ ЕНОТ',blip:'#ff8fab',L:'Е'},
 {id:'bar',name:'Бар «Кактус»',px:1120,pz:108,col:'#2a9d8f',h:10,sign:'БАР КАКТУС',blip:'#2a9d8f',L:'К'},
 {id:'hosp',name:'Больница',px:1267,pz:-483,col:'#f1f3f5',h:22,sign:'БОЛЬНИЦА',blip:'#ff4d6d',L:'+'},
 {id:'police',name:'Полиция',px:1213,pz:-480,col:'#3a86ff',h:14,sign:'ПОЛИЦИЯ',blip:'#3a86ff',L:'П'},
 {id:'bank',name:'Банк «Золотой Кот»',px:1198,pz:108,col:'#e9c46a',h:14,sign:'БАНК ЗОЛОТОЙ КОТ',store:1,blip:'#ffd60a',L:'Б'},
 {id:'jewel',name:'Ювелирный «Блеск»',px:1162,pz:-303,col:'#c77dff',h:10,sign:'ЮВЕЛИРНЫЙ БЛЕСК',store:1,blip:'#c77dff',L:'Ю'},
 {id:'pawn',name:'Ломбард «Старый Енот»',px:1267,pz:174,col:'#bc6c25',h:8,sign:'ЛОМБАРД',blip:'#bc6c25',L:'Л'},
 {id:'bank2',name:'Банк «Морской Кредит»',px:1036,pz:111,col:'#8ecae6',h:14,sign:'МОРСКОЙ КРЕДИТ',store:1,blip:'#ffd60a',L:'Б'},
 {id:'jewel2',name:'Ювелирный «Луна»',px:1114,pz:-327,col:'#ff8fab',h:10,sign:'ЮВЕЛИРНЫЙ ЛУНА',store:1,blip:'#c77dff',L:'Ю'},
 {id:'museum',name:'Городской музей',px:1408,pz:171,col:'#a3b18a',h:12,sign:'ГОРОДСКОЙ МУЗЕЙ',store:1,blip:'#a3b18a',L:'М'},
 {id:'casino',name:'Казино «Фламинго»',px:1042,pz:-246,col:'#ff5d8f',h:12,sign:'КАЗИНО ФЛАМИНГО',store:1,blip:'#ff5d8f',L:'К'},
 {id:'shop6',name:'Продукты «Дельфин»',px:1114,pz:-249,col:'#48cae4',h:8,sign:'ДЕЛЬФИН',store:1,blip:'#7CFC8A',L:'$'},
 {id:'shop7',name:'Мини-маркет «24 часа»',px:1147,pz:108,col:'#ffb703',h:8,sign:'24 ЧАСА',store:1,blip:'#7CFC8A',L:'$'},
 {id:'gym',name:'Качалка «Гантеля»',px:982,pz:114,col:'#e85d04',h:10,sign:'КАЧАЛКА ГАНТЕЛЯ',blip:'#e85d04',L:'С'},
 {id:'garage',name:'Гараж Макса',px:991,pz:186,col:'#8d99ae',h:8,sign:'ГАРАЖ',blip:'#ffd166',L:'Г'},
 {id:'loft',name:'Лофт',px:925,pz:-324,col:'#a85a45',h:14,sign:'ЛОФТ',blip:'#ffd166',L:'Д'},
 {id:'villa',name:'Вилла «Закат»',px:790,pz:111,col:'#f4f1ea',h:9,sign:'ВИЛЛА ЗАКАТ',blip:'#ffd166',L:'Д'},
 {id:'barber',name:'Барбершоп «Бритва»',px:925,pz:114,col:'#33424f',h:8,sign:'БАРБЕРШОП',blip:'#ff5d8f',L:'Б'},
 {id:'mypz',name:'Пиццерия «Уголёк»',px:916,pz:-102,col:'#e63946',h:9,sign:'ПИЦЦЕРИЯ УГОЛЁК',blip:'#ff8c42',L:'У'},
 {id:'shop8',name:'Продукты «Пончик»',px:1228,pz:108,col:'#ff8fab',h:8,sign:'ПОНЧИК',store:1,blip:'#7CFC8A',L:'$'},
 {id:'shop4',name:'Продукты «Ёжик»',px:1375,pz:-228,col:'#90be6d',h:8,sign:'ЁЖИК',store:1,blip:'#7CFC8A',L:'$'},
 {id:'shop5',name:'Минимаркет «Чайка»',px:1117,pz:-387,col:'#8ecae6',h:8,sign:'ЧАЙКА',store:1,blip:'#7CFC8A',L:'$'},
 {id:'base',name:'Гнездо Воронов',px:1447,pz:168,col:'#3d405b',h:12,sign:'СКЛАД ВОРОНОВ',yard:1,blip:'#222',L:'В'},
];
const LOTB={"barber":5,"garage":5,"loft":5,"villa":5,"mypz":5,"gym":5,"bank2":19,"jewel2":19,"museum":19,"casino":19,"shop6":19,"shop7":19,"shop8":19,"home": 19, "pizza": 19, "shop1": 19, "shop2": 19, "shop3": 19, "shop4": 8, "shop5": 19, "guns": 8, "clothes": 8, "bar": 19, "bank": 19, "jewel": 19, "pawn": 19, "hosp": 19, "park": 8, "police": 22, "base": 23};
const PARK={x:1165,z:-432,r:[1152, -440, 1178, -411]};
const SP={};SPEC.forEach(s=>{SP[s.id]=s;s.lot=s.id==='police'?[s.px-22.5,s.pz-22,s.px+22.5,s.pz+21.5]:s.yard?[s.px-24,s.pz-23,s.px+24,s.pz+24]:[s.px-13,s.pz-LOTB[s.id],s.px+13,s.pz+21];s.door=new V3(s.px,0,s.pz+(s.yard?24.5:20.2));});
const MLOTS=[[1401.8,-217.6,1408.8,-207],[1212.8,-424.6,1219.8,-414]];
const LOTS=[...SPEC.map(s=>s.lot),PARK.r];
// участок: пол чуть выше тротуара, двор Воронов ещё выше
function lotY(x,z){for(const r of LOTS)if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])return r===SP.base.lot&&Math.abs(x-SP.base.px)<23&&z>SP.base.pz-4&&z<SP.base.pz+22?.35:.27;return 0;}
const doorOf=id=>SP[id].door.clone();

const CRATES=[[-10,6],[10,8],[-4,14],[6,16],[-15,13],[15,14],[0,19]];

function tex(w,h,draw,rep){const t=canvasTex(w,h,draw);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);return t;}
const NZ=(x,w,h,n,a,b)=>{for(let i=0;i<n;i++){const v=a+Math.random()*(b-a)|0;x.fillStyle=`rgba(${v},${v},${v},${0.05+Math.random()*0.08})`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3);}};
const DIRT=(x,w,h)=>{const g=x.createLinearGradient(0,h*0.7,0,h);g.addColorStop(0,'rgba(60,50,40,0)');g.addColorStop(1,'rgba(60,50,40,0.18)');x.fillStyle=g;x.fillRect(0,0,w,h);};
const WIN=(x,X,Y,W,H,fr,cross)=>{x.fillStyle='rgba(0,0,0,0.25)';x.fillRect(X-3,Y-3,W+6,H+8);x.fillStyle=fr;x.fillRect(X-2,Y-2,W+4,H+4);
  const g=x.createLinearGradient(X,Y,X+W*0.6,Y+H);g.addColorStop(0,'#9fb4c6');g.addColorStop(0.45,'#5b7186');g.addColorStop(1,'#2c3a48');x.fillStyle=g;x.fillRect(X,Y,W,H);
  x.fillStyle='rgba(255,255,255,0.22)';x.beginPath();x.moveTo(X+W*0.15,Y+H);x.lineTo(X+W*0.55,Y);x.lineTo(X+W*0.7,Y);x.lineTo(X+W*0.3,Y+H);x.fill();
  if(Math.random()<0.5){x.fillStyle=`rgba(${200+Math.random()*50|0},${180+Math.random()*40|0},150,0.35)`;x.fillRect(X+2,Y+2,W-4,H*0.35);}
  x.fillStyle=fr;if(cross){x.fillRect(X+W/2-1.5,Y,3,H);x.fillRect(X,Y+H*0.36,W,3);}
  x.fillStyle='#d9d6cf';x.fillRect(X-5,Y+H+2,W+10,4);x.fillStyle='rgba(0,0,0,0.3)';x.fillRect(X-5,Y+H+6,W+10,2);};
const STYLES=[
 tex(128,128,(x)=>{x.fillStyle='#f2f0ea';x.fillRect(0,0,128,128);NZ(x,128,128,900,90,255);x.fillStyle='rgba(0,0,0,0.07)';x.fillRect(0,118,128,10);x.fillStyle='rgba(255,255,255,0.5)';x.fillRect(0,116,128,2);WIN(x,30,26,68,72,'#e9e9e6',true);DIRT(x,128,128);}),
 tex(128,128,(x)=>{x.fillStyle='#d8d2cc';x.fillRect(0,0,128,128);for(let r=0;r<16;r++)for(let c=0;c<6;c++){const v=200+Math.random()*55|0;x.fillStyle=`rgb(${v},${v-8-Math.random()*10|0},${v-14-Math.random()*12|0})`;x.fillRect(((c*24)+(r%2)*12)%128-12+1,r*8+1,22,6);x.fillRect(((c*24)+(r%2)*12)%128+116,r*8+1,22,6);}
   NZ(x,128,128,500,60,200);x.fillStyle='#bfb9b0';x.fillRect(32,22,64,6);WIN(x,36,30,56,68,'#f4f4f2',true);x.fillStyle='#bfb9b0';x.fillRect(32,100,64,5);DIRT(x,128,128);}),
 tex(128,128,(x)=>{const g=x.createLinearGradient(0,0,128,128);g.addColorStop(0,'#a9c1d6');g.addColorStop(0.5,'#5e7a95');g.addColorStop(1,'#33475b');x.fillStyle=g;x.fillRect(0,0,128,128);
   x.fillStyle='rgba(255,255,255,0.18)';x.beginPath();x.moveTo(10,128);x.lineTo(70,0);x.lineTo(92,0);x.lineTo(32,128);x.fill();x.fillStyle='rgba(255,255,255,0.08)';x.fillRect(0,0,128,40);
   x.fillStyle='#2b2f35';x.fillRect(0,0,128,6);x.fillRect(0,0,4,128);x.fillRect(62,0,3,128);x.fillStyle='#8a929b';x.fillRect(0,6,128,1);}),
 tex(128,128,(x)=>{x.fillStyle='#eeeae3';x.fillRect(0,0,128,128);NZ(x,128,128,700,90,255);WIN(x,26,14,76,66,'#ffffff',false);
   x.fillStyle='#cfcac2';x.fillRect(10,86,108,8);x.fillStyle='rgba(0,0,0,0.25)';x.fillRect(10,94,108,3);x.fillStyle='#3a3d42';for(let i=12;i<118;i+=7)x.fillRect(i,98,2,22);x.fillRect(10,96,108,3);x.fillRect(10,118,108,3);DIRT(x,128,128);}),
];
const BCOLS=[['#e8dcc8','#d9c7a7','#c9b79c','#e3d5c1','#bfb5a8','#d6cbb8','#cdb89a','#e0c9a6','#b9a58c'],['#b5573f','#a34a35','#c06a48','#8f4a3a','#b8664c','#9c5b45'],['#e6edf2','#dbe6ee','#d5e0e6','#e9eef0'],['#ece4d8','#e2d6c6','#d9d0c4','#f0e8dc','#d6cdbf','#e8dfd4']];
function bGeo(w,h,d){const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv;
  for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;if(f===2||f===3)uv.setXY(i,0.02,0.98);else{const fw=(f<2?d:w);uv.setXY(i,uv.getX(i)*Math.max(1,Math.round(fw/5)),uv.getY(i)*Math.max(1,Math.round(h/3.6)));}}
  g.translate(0,h/2,0);return g;}
// ---- город в высоком разрешении (512px)
const ANI=Math.min(16,renderer.capabilities.getMaxAnisotropy());
function texHi(draw,rep){const t=tex(512,512,(x)=>{draw(x);},rep);t.anisotropy=ANI;return t;}
const RND=(a,b)=>Math.random()*(b-a)+a;
const grainHi=(x,a)=>{const id=x.getImageData(0,0,512,512),d=id.data;for(let i=0;i<d.length;i+=4){const v=(Math.random()-.5)*a;d[i]+=v;d[i+1]+=v;d[i+2]+=v;}x.putImageData(id,0,0);};
const stains=(x,n,c,a)=>{for(let i=0;i<n;i++){const X=RND(0,512),Y=RND(0,512),r=RND(8,60),g=x.createRadialGradient(X,Y,1,X,Y,r);g.addColorStop(0,`rgba(${c},${RND(a*.3,a)})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r);}};
const cracks=(x,n,c)=>{x.strokeStyle=c;for(let i=0;i<n;i++){let X=RND(0,512),Y=RND(0,512);x.lineWidth=RND(.6,1.6);x.beginPath();x.moveTo(X,Y);for(let k=0;k<RND(4,12);k++){X+=RND(-14,14);Y+=RND(-14,14);x.lineTo(X,Y);}x.stroke();}};
const streaks=(x,X0,X1,Y0,len)=>{for(let i=0;i<14;i++){const X=RND(X0,X1),g=x.createLinearGradient(0,Y0,0,Y0+len*RND(.4,1));g.addColorStop(0,'rgba(40,35,30,.22)');g.addColorStop(1,'rgba(40,35,30,0)');x.fillStyle=g;x.fillRect(X,Y0,RND(2,6),len);}};
function WINHI(x,X,Y,W,H,fr,cross,opt){opt=opt||{};
 x.fillStyle='rgba(0,0,0,.35)';x.fillRect(X-12,Y-12,W+24,H+30);
 x.fillStyle=fr;x.fillRect(X-9,Y-9,W+18,H+18);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(X-3,Y-3,W+6,H+6);
 const g=x.createLinearGradient(X,Y,X+W*.7,Y+H);g.addColorStop(0,'#b8cada');g.addColorStop(.42,'#5e7489');g.addColorStop(1,'#1f2b36');x.fillStyle=g;x.fillRect(X,Y,W,H);
 if(Math.random()<.55){const c=pick(['#e9dcc0','#c9d6e6','#e8c9c9','#d8e3c5','#f1e2b3']);x.fillStyle=c;x.globalAlpha=.85;x.fillRect(X+4,Y+4,W*.32,H-8);x.fillRect(X+W*.68-4,Y+4,W*.32,H-8);x.globalAlpha=1;
  x.strokeStyle='rgba(0,0,0,.18)';for(let k=0;k<6;k++){x.beginPath();x.moveTo(X+8+k*W*.05,Y+4);x.lineTo(X+8+k*W*.05,Y+H-4);x.stroke();}}
 else if(Math.random()<.5){x.fillStyle='rgba(255,220,150,.35)';x.fillRect(X+4,Y+H*.5,W-8,H*.5-4);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(X+W*.2,Y+H*.62,W*.3,H*.25);}
 x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.moveTo(X+W*.12,Y+H);x.lineTo(X+W*.5,Y);x.lineTo(X+W*.64,Y);x.lineTo(X+W*.26,Y+H);x.fill();
 x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.moveTo(X+W*.62,Y+H);x.lineTo(X+W*.86,Y);x.lineTo(X+W*.9,Y);x.lineTo(X+W*.66,Y+H);x.fill();
 x.fillStyle=fr;if(cross){x.fillRect(X+W/2-5,Y,10,H);x.fillRect(X,Y+H*.34,W,10);}
 x.fillStyle='#e2ddd4';x.fillRect(X-20,Y+H+8,W+40,14);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(X-20,Y+H+22,W+40,5);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(X-20,Y+H+8,W+40,2);
 streaks(x,X-10,X+W+10,Y+H+27,80);
 if(opt.ac&&Math.random()<.3){x.fillStyle='#d9d9d6';x.fillRect(X+W*.55,Y+H+30,W*.42,46);x.fillStyle='#8a8a86';for(let k=0;k<8;k++)x.fillRect(X+W*.57+k*W*.05,Y+H+36,3,34);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(X+W*.55,Y+H+76,W*.42,5);}}
const STYLES_HI=[
 texHi((x)=>{x.fillStyle='#f2f0ea';x.fillRect(0,0,512,512);grainHi(x,26);stains(x,26,'90,80,60',.12);cracks(x,10,'rgba(0,0,0,.18)');
  x.fillStyle='rgba(0,0,0,.1)';x.fillRect(0,466,512,46);x.fillStyle='#fbfaf6';x.fillRect(0,458,512,10);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,468,512,4);
  WINHI(x,120,100,272,292,'#ecebe7',true,{ac:1});DIRT(x,512,512);}),
 texHi((x)=>{x.fillStyle='#bdb5ab';x.fillRect(0,0,512,512);
  for(let r=0;r<32;r++)for(let c=-1;c<8;c++){const v=200+Math.random()*55|0,bx=c*66+(r%2)*33,by=r*16;x.fillStyle=`rgb(${v},${v-10-Math.random()*14|0},${v-18-Math.random()*16|0})`;x.fillRect(bx+2,by+2,62,12);
   x.fillStyle='rgba(255,255,255,.12)';x.fillRect(bx+2,by+2,62,2);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(bx+2,by+12,62,2);if(Math.random()<.2){x.fillStyle='rgba(0,0,0,.12)';x.fillRect(bx+RND(4,50),by+4,RND(4,10),6);}}
  grainHi(x,30);stains(x,14,'60,50,40',.18);
  x.fillStyle='#cfc8bc';x.fillRect(118,78,276,26);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(118,104,276,4);for(let k=0;k<9;k++){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(122+k*30,80,2,22);}
  WINHI(x,144,120,224,270,'#f4f4f2',true,{ac:1});DIRT(x,512,512);}),
 texHi((x)=>{const g=x.createLinearGradient(0,0,512,512);g.addColorStop(0,'#b9cfe2');g.addColorStop(.5,'#5e7a95');g.addColorStop(1,'#26384b');x.fillStyle=g;x.fillRect(0,0,512,512);
  for(let i=0;i<6;i++){x.fillStyle=`rgba(255,255,255,${RND(.05,.12)})`;x.beginPath();x.ellipse(RND(0,512),RND(0,200),RND(40,120),RND(10,24),0,0,7);x.fill();}
  if(Math.random()<1){x.fillStyle='rgba(255,236,190,.22)';x.fillRect(40,300,180,150);x.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<4;k++)x.fillRect(60+k*44,360,30,90);}
  x.fillStyle='rgba(255,255,255,.2)';x.beginPath();x.moveTo(40,512);x.lineTo(280,0);x.lineTo(370,0);x.lineTo(130,512);x.fill();
  x.fillStyle='#262a30';x.fillRect(0,0,512,22);x.fillRect(0,0,14,512);x.fillRect(250,0,10,512);x.fillStyle='#9aa3ad';x.fillRect(0,22,512,3);x.fillRect(14,0,3,512);x.fillRect(260,0,3,512);
  x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,250,512,8);}),
 texHi((x)=>{x.fillStyle='#eeeae3';x.fillRect(0,0,512,512);grainHi(x,24);stains(x,18,'90,80,60',.12);cracks(x,6,'rgba(0,0,0,.15)');
  WINHI(x,104,50,304,262,'#ffffff',false);
  x.fillStyle='#d6d1c8';x.fillRect(40,344,432,30);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(40,374,432,10);
  x.fillStyle='#34373c';for(let i=48;i<470;i+=26)x.fillRect(i,388,7,92);x.fillRect(40,384,432,10);x.fillRect(40,474,432,10);
  for(let i=0;i<3;i++){x.fillStyle=pick(['#e63946','#ffb703','#2a9d8f','#e76f51']);x.beginPath();x.arc(80+i*30,346,10,0,7);x.fill();x.fillStyle='#2d6a4f';x.fillRect(70+i*30,338,4,10);}
  DIRT(x,512,512);}),
];
for(let i=0;i<STYLES.length;i++){STYLES[i].image=STYLES_HI[i].image;STYLES[i].anisotropy=ANI;STYLES[i].needsUpdate=true;}
const BMATS=STYLES.map(t=>new THREE.MeshLambertMaterial({map:t}));
const winT=STYLES[0];
let mapBase=null;const footprints=[];
// ===== реалистичное окружение: фото-материалы (Poly Haven, CC0) и модели (см. «Авторы») =====
const RT=(()=>{const D=window.BLMAT||{},IM={};
  const img=(n,k)=>{const q=n+k;if(IM[q])return IM[q];const im=new Image(),r=IM[q]={im,L:[]};im.onload=()=>{const b=r.b=new THREE.Texture(im);b.wrapS=b.wrapT=THREE.RepeatWrapping;b.anisotropy=isTouch?4:ANI;up(r);};im.src=D[n][k];return r;};
  const up=r=>{r.b.needsUpdate=true;renderer.initTexture(r.b);for(const t of r.L)share(r.b,t);};
  GLBACK.push(()=>{for(const q in IM)if(IM[q].b)up(IM[q]);if(envHDR){const e=mkEnvHDR();if(e){const p=renderer.properties.get(e),q=renderer.properties.get(envHDR);q.__webglInit=true;q.__webglTexture=p.__webglTexture;q.__maxMipLevel=p.__maxMipLevel;}}});
  const share=(b,t)=>{const p=renderer.properties.get(b),q=renderer.properties.get(t);q.__webglInit=true;q.__webglTexture=p.__webglTexture;q.__maxMipLevel=p.__maxMipLevel;t.image=b.image;};
  return (n,rx,ry,k)=>{const r=img(n,k||'d'),t=new THREE.Texture(r.im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||rx||1);t.anisotropy=isTouch?4:ANI;r.L.push(t);if(r.b)share(r.b,t);return t;};})();
// материал с настоящей текстурой; rx,ry — повторы на единицу uv; far — крупные пятна, чтобы не было видно плитки
const RMC=new Map();
function RM(n,o){o=o||{};const key=n+JSON.stringify(o);if(RMC.has(key))return RMC.get(key);
  const m=new THREE.MeshStandardMaterial({map:RT(n,o.rx,o.ry),color:o.c||'#fff',roughness:o.r==null?.92:o.r,metalness:o.m||0,envMapIntensity:o.e==null?.45:o.e});
  if(BLMAT[n].n&&!o.flat){m.normalMap=RT(n,o.rx,o.ry,'n');const s=o.ns==null?.8:o.ns;m.normalScale.set(s,s);}
  if(o.em){m.emissive=new THREE.Color(o.c||'#fff').multiplyScalar(o.em);m.emissiveMap=m.map;}
  if(o.vc)m.vertexColors=true;if(o.ds)m.side=THREE.DoubleSide;
  if(o.far)m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec4 texelColor=texture2D(map,vUv);float bg=dot(texture2D(map,vUv*.117).rgb,vec3(.333)),b2=dot(texture2D(map,vUv*.031+.37).rgb,vec3(.333));
    texelColor.rgb*=clamp(1.+(bg-${o.far[0].toFixed(3)})*${o.far[1].toFixed(2)}+(b2-${o.far[0].toFixed(3)})*${o.far[1].toFixed(2)},.55,1.5);diffuseColor*=texelColor;`);};
  RMC.set(key,m);return m;}
// uv коробки в метрах
function boxUV(g){const p=g.parameters,u=g.attributes.uv;if(!p||p.width==null||!u||u.count!==24)return g;const q=[[p.depth,p.height],[p.depth,p.height],[p.width,p.depth],[p.width,p.depth],[p.width,p.height],[p.width,p.height]];
  for(let f=0;f<6;f++)for(let k=0;k<4;k++){const i=f*4+k;u.setXY(i,u.getX(i)*q[f][0],u.getY(i)*q[f][1]);}return g;}
const WOODS={'#b5835a':'#ffffff','#b08560':'#f4e6d4','#8d6e63':'#d8c0ac','#a1887f':'#e8d8c8','#6f4e37':'#a8825f','#7a4b2a':'#a87850','#5e3b1f':'#8a6242','#3d2b1f':'#6d4d38','#4a2c1a':'#80573a','#7f5539':'#b0845c','#9c6644':'#c99468','#5c4033':'#8a6650','#6c584c':'#a48a78'};
const softC=c=>{const k=new THREE.Color(c),h={};k.getHSL(h);k.setHSL(h.h,h.s*.6,Math.min(.9,h.l*.97));return '#'+k.getHexString();};
const woodM=c=>RM('oak',{c:WOODS[c],rx:.7,ry:.7,r:.5,e:.6});
const wallC=c=>{const k=new THREE.Color(softC(c)),h={};k.getHSL(h);k.setHSL(h.h,h.s*.42,Math.min(.74,h.l));return '#'+k.getHexString();};
const wallMt=c=>RM('stuc',{c:wallC(c),rx:.5,ry:.5,ns:.5,em:.42});

// ---- модели предметов
const PRP=(()=>{const D=window.BLPROP;const GE={},TX={},MT={};
  const U=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;};
  const TREE={palm1:1,palm2:1,pine1:1,pine2:1,tree1:1,tree2:1,bush:1,plant:1};
  const tx=h=>{if(TX[h])return TX[h];const im=new Image(),t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;im.onload=()=>{t.needsUpdate=true;};im.src=D.t[h].d;return TX[h]=t;};
  const LC={palm1:'#c2c4a4',palm2:'#8c9a72',tree1:'#8f9c74',tree2:'#8f9c74',pine1:'#b9c4a4',pine2:'#b9c4a4',bush:'#b4bf9c'};
  const mat=(m,tree,r,kk)=>{const k=m+tree;if(MT[k])return MT[k];let q;
    if(m==='glass')q=new THREE.MeshStandardMaterial({color:'#9fc0d6',transparent:true,opacity:.35,roughness:.08,metalness:.2,depthWrite:false});
    else if(m==='flat')q=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.6});
    else{const T=D.t[m];
      if(T.a){q=new THREE.MeshPhongMaterial({map:tx(m),alphaTest:.42,side:THREE.DoubleSide,shininess:6,specular:'#1c2418'});q.emissive=new THREE.Color('#10180a');
        if(LC[kk])q.color.set(LC[kk]);if(tree)q.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.0;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;');};
        q.dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tx(m),alphaTest:.42,side:THREE.DoubleSide});}
      else q=new THREE.MeshStandardMaterial({map:tx(m),roughness:clamp(r==null?.7:r,.35,.95),envMapIntensity:.6,metalness:0});}
    return MT[k]=q;};
  const geo=k=>{if(GE[k])return GE[k];const C=D.m[k];return GE[k]=C.g.map(e=>{const g=new THREE.BufferGeometry(),p=new Int16Array(U(e.p)),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]/C.s;
      const n=new Int8Array(U(e.n)),N=new Float32Array(n.length);for(let i=0;i<n.length;i++)N[i]=n[i]/127;const leaf=TREE[k]&&D.t[e.m]&&D.t[e.m].a;
      if(leaf){let y0=1e9,y1=-1e9;for(let i=1;i<P.length;i+=3){y0=Math.min(y0,P[i]);y1=Math.max(y1,P[i]);}const cy=y0+(y1-y0)*.35;for(let i=0;i<P.length;i+=3){let x=P[i],y=P[i+1]-cy+(y1-y0)*.12,z=P[i+2];const l=Math.hypot(x,y,z)||1;x=x/l*.8+N[i]*.2;y=y/l*.8+.35;z=z/l*.8+N[i+2]*.2;const q=Math.hypot(x,y,z);N[i]=x/q;N[i+1]=y/q;N[i+2]=z/q;}}
      g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));
      if(e.u){const u=new Int16Array(U(e.u)),V=new Float32Array(u.length);for(let i=0;i<u.length;i++)V[i]=u[i]/e.us;g.setAttribute('uv',new THREE.BufferAttribute(V,2));}
      if(e.c)g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(U(e.c)),3,true));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(U(e.i)),1));g.computeBoundingSphere();return {g,m:mat(e.m,TREE[k]?1:0,e.r,k)};});};
  const mk=(o,e)=>{o.castShadow=e.m.opacity===1;o.receiveShadow=!e.m.dm;if(e.m.dm)o.customDepthMaterial=e.m.dm;return o;};
  const put=(k,x,y,z,ry,s,par)=>{const g=new THREE.Group();for(const e of geo(k))g.add(mk(new THREE.Mesh(e.g,e.m),e));g.position.set(x,y,z);g.rotation.y=ry||0;g.scale.setScalar(s||1);(par||scene).add(g);return g;};
  const _q=new THREE.Quaternion(),_Y=new V3(0,1,0);
  const mx=(t,o)=>t.compose(new V3(o[0],o[1],o[2]),_q.setFromAxisAngle(_Y,o[3]||0),new V3(1,1,1).multiplyScalar(o[4]||1));
  // одинаковые предметы пачкой: L=[[x,y,z,поворот,масштаб,цвет]]
  const inst=(k,L)=>{const t=new THREE.Matrix4(),c=new THREE.Color();return geo(k).map(e=>{const im=mk(new THREE.InstancedMesh(e.g,e.m,L.length),e);L.forEach((o,n)=>{im.setMatrixAt(n,mx(t,o));if(o[5])im.setColorAt(n,c.set(o[5]));});im.frustumCulled=false;scene.add(im);return im;});};
  return {geo,put,inst,mk,mx,D,ok:!!D};})();

// ---- деревья: вблизи модель, вдали картинка на двух плоскостях
const FOL={K:{},t:9,key:'',R:isTouch?55:80};
function folShot(k){ // снимок модели сбоку в текстуру
  const d=PRP.D.m[k].d,w=Math.max(d[0],d[2])*1.04,h=d[1]*1.02,rt=new THREE.WebGLRenderTarget(256,512,{format:THREE.RGBAFormat,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight('#ffffff','#8a8f80',1.05));const dl=new THREE.DirectionalLight('#fff',.75);dl.position.set(3,6,5);sc.add(dl);
  for(const e of PRP.geo(k)){const m=new THREE.Mesh(e.g,e.m);m.frustumCulled=false;sc.add(m);}
  const cam=new THREE.OrthographicCamera(-w/2,w/2,h,0,.1,200);cam.position.set(0,0,60);cam.lookAt(0,0,0);
  const r=()=>{const a=renderer.getClearAlpha(),c=new THREE.Color();renderer.getClearColor(c);const sh=renderer.shadowMap.enabled,old=renderer.getRenderTarget();renderer.setRenderTarget(rt);renderer.setClearColor('#4c6a34',0);renderer.clear();renderer.render(sc,cam);renderer.setRenderTarget(old);renderer.setClearColor(c,a);};
  return {rt,w,h,r};}
function folAdd(k,x,y,z,ry,s,sx){const K=FOL.K[k]||(FOL.K[k]={L:[]});K.L.push([x,y,z,ry,s]);}
function folBuild(){if(!PRP.ok)return;const t=new THREE.Matrix4();
  for(const k in FOL.K){const K=FOL.K[k],n=K.L.length;const s=K.shot=folShot(k);
    const a=new THREE.PlaneGeometry(s.w,s.h).translate(0,s.h/2,0),b=a.clone().rotateY(Math.PI/2),P=[],N=[],T=[],I=[];[a,b].forEach((g,j)=>{P.push(...g.attributes.position.array);T.push(...g.attributes.uv.array);for(let i=0;i<4;i++)N.push(0,1,0);I.push(...[...g.index.array].map(v=>v+j*4));});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);
    const m=new THREE.MeshBasicMaterial({map:s.rt.texture,alphaTest:.35,side:THREE.DoubleSide});FIT.FAR.push(m);K.far=new THREE.InstancedMesh(g,m,n);K.far.frustumCulled=false;K.M=K.L.map((o,i)=>{const q=PRP.mx(new THREE.Matrix4(),o);K.far.setMatrixAt(i,q);return q;});scene.add(K.far);
    K.cap=Math.min(n,isTouch?70:140);K.near=PRP.geo(k).map(e=>{const im=PRP.mk(new THREE.InstancedMesh(e.g,e.m,K.cap),e);im.count=0;im.frustumCulled=false;scene.add(im);return im;});K.on=new Uint8Array(n);}
  let c=0;const tick=()=>{for(const k in FOL.K)FOL.K[k].shot.r();if(++c<4)setTimeout(tick,c*700);};setTimeout(tick,60);}
function updFol(){FOL.t+=dt;if(FOL.t<.3)return;FOL.t=0;const cx=camera.position.x,cz=camera.position.z,R2=FOL.R*FOL.R;
  for(const k in FOL.K){const K=FOL.K[k];if(!K.near)continue;let L=[];for(let i=0;i<K.L.length;i++){const o=K.L[i],a=o[0]-cx,b=o[2]-cz,d=a*a+b*b;if(d<R2)L.push([d,i]);}
    if(L.length>K.cap){L.sort((a,b)=>a[0]-b[0]);L.length=K.cap;}const key=L.map(q=>q[1]).sort((a,b)=>a-b).join();if(key===K.key)continue;K.key=key;
    const on=new Uint8Array(K.L.length);let n=0;for(const [,i] of L){on[i]=1;for(const im of K.near)im.setMatrixAt(n,K.M[i]);n++;}
    for(const im of K.near){im.count=n;im.instanceMatrix.needsUpdate=true;}for(let i=0;i<on.length;i++)if(on[i]!==K.on[i])K.far.setMatrixAt(i,on[i]?_m0:K.M[i]);K.on=on;K.far.instanceMatrix.needsUpdate=true;}}

const GEOC={};
function boxesGeo(L){const P=[],N=[],U=[];for(const [w,h,d,x,y,z] of L){const b=new THREE.BoxGeometry(w,h,d).translate(x,y,z).toNonIndexed();boxUV(b);P.push(...b.attributes.position.array);N.push(...b.attributes.normal.array);U.push(...b.attributes.uv.array);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return g;}
function crateGeo(){if(GEOC.c)return GEOC.c;const L=[[2.46,2.06,2.46,0,0,0]],a=1.22,t=.16;for(const s of [-1,1])for(const q of [-1,1]){L.push([2.6,t*1.4,t,0,s*.98,q*a],[t,t*1.4,2.6,q*a,s*.98,0],[t*1.4,2.2,t,s*1.18,0,q*a],[t,2.2,t*1.4,q*a,0,s*1.18]);}for(const q of [-1,1])for(const y of [-.33,.33])L.push([2.3,.5,.06,0,y,q*1.24],[.06,.5,2.3,q*1.24,y,0]);return GEOC.c=boxesGeo(L);}
function clothM(c){return RM('stuc',{c,rx:3,ry:3,ns:.35,r:.95});}
function teeGeo(){if(GEOC.t)return GEOC.t;const s=new THREE.Shape();[[-.07,0],[-.2,-.03],[-.36,-.24],[-.27,-.32],[-.2,-.24],[-.22,-.78],[.22,-.78],[.2,-.24],[.27,-.32],[.36,-.24],[.2,-.03],[.07,0],[0,-.05]].forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));return GEOC.t=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.02,bevelSegments:2});}
function curtGeo(){if(GEOC.u)return GEOC.u;const g=new THREE.PlaneGeometry(1.8,2.7,48,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*22)*.05);g.computeVertexNormals();return GEOC.u=g;}
function pawnItem(add,x,y,z){const r=Math.random(),c=['#7a5c3a','#4a4f55','#8b2f2f','#2f4a63','#b08d4a','#d0c9ba'][Math.random()*6|0];let g,h;
 if(r<.3){h=.3+Math.random()*.2;g=new THREE.LatheGeometry([[0,0],[.09,0],[.13,.35],[.1,.7],[.05,.85],[.08,1],[0,1]].map(a=>new THREE.Vector2(a[0],a[1]*h)),14);}
 else if(r<.6){h=.24;g=new THREE.BoxGeometry(.36,h,.26).translate(0,h/2,0);}
 else if(r<.8){h=.3;g=new THREE.CylinderGeometry(.13,.13,.05,18).rotateX(Math.PI/2).translate(0,.15,0);}
 else g=new THREE.SphereGeometry(.13,14,10).translate(0,.13,0);
 add(g,new THREE.MeshStandardMaterial({color:c,roughness:.4,metalness:r>.6?.7:.1}),x,y,z).castShadow=false;}
function solidBox(x,z,w,d){return addRect(x-w/2,z-d/2,x+w/2,z+d/2);}
// ---- ломаемые вещи у дороги ----
const BRK=[],BRKH=new Map(),DEB=[],WAT=[];const bkey=(x,z)=>Math.floor(x/10)*10007+Math.floor(z/10);
function addBreak(o){BRK.push(o);const k=bkey(o.x,o.z);let L=BRKH.get(k);if(!L){L=[];BRKH.set(k,L);}L.push(o);return o;}
const _m0=new THREE.Matrix4().makeScale(0,0,0);function hideInst(im,n){im.setMatrixAt(n,_m0);im.instanceMatrix.needsUpdate=true;}
const BRKDEF={lamp:{r:.25,slow:.8,cy:3.1,long:1,snd:600},tl:{r:.25,slow:.82,cy:2,long:1,snd:700},hyd:{r:.25,slow:.9,cy:.4,snd:500},bin:{r:.35,slow:.93,cy:.45,snd:300},bol:{r:.25,slow:.9,cy:.6,snd:650},bench:{r:.7,slow:.88,cy:.4,snd:250}};
function debMesh(kind){const g=new THREE.Group();const a=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
  if(kind==='lamp'){a(new THREE.CylinderGeometry(.1,.16,6.2,8),M('#3d405b'),0,0,0);a(new THREE.BoxGeometry(.5,.22,.7),new THREE.MeshBasicMaterial({color:'#fff3b0'}),0,3.1,.45);}
  else if(kind==='tl'){a(new THREE.CylinderGeometry(.08,.1,3.4,6),M('#2b2d42'),0,-.3,0);a(new THREE.BoxGeometry(.34,.9,.34),M('#16161d'),0,1.75,0);}
  else if(kind==='hyd'){a(new THREE.CylinderGeometry(.17,.2,.7,8),M('#d62828'),0,0,0);a(new THREE.SphereGeometry(.17,8,6),M('#d62828'),0,.37,0);}
  else if(kind==='bin'){a(new THREE.BoxGeometry(.6,.9,.6),M('#2d6a4f'),0,0,0);}
  else if(kind==='bol'){a(new THREE.CylinderGeometry(.22,.26,1.1,8),M('#3d405b'),0,0,0);a(new THREE.CylinderGeometry(.24,.24,.12,8),M('#ffd166'),0,.55,0);}
  else if(kind==='bench'){const b=benchMesh();b.position.y=-.4;g.add(b);}
  g.rotation.order='YXZ';return g;}
function smashProp(o,vx,vz){if(o.dead)return;o.dead=true;if(o.rect)o.rect.dead=true;o.hide();const D=BRKDEF[o.kind];
  const m=debMesh(o.kind);m.position.set(o.x,D.cy,o.z);m.rotation.y=Math.atan2(vx,vz);scene.add(m);const sp=Math.hypot(vx,vz);
  DEB.push({m,v:new V3(vx*0.75+rnd(-1,1),rnd(2.5,5)+sp*0.06,vz*0.75+rnd(-1,1)),w:new V3(D.long?rnd(2,4):rnd(-6,6),rnd(-2,2),rnd(-4,4)),rad:D.long?.18:(o.kind==='bench'?.3:.3),long:D.long,t:45,snd:1});
  noise(.22,D.snd,.32);noise(.08,2600,.12);for(let i=0;i<4;i++)puff(o.x+rnd(-.4,.4),.4,o.z+rnd(-.4,.4),'#c8c2b8',.7,.6,1.2,.6);
  if(o.kind==='hyd')WAT.push({x:o.x,z:o.z,t:12,e:0});
  if(o.kind==='bin')for(let i=0;i<8;i++)puff(o.x+rnd(-.5,.5),.6+rnd(0,.6),o.z+rnd(-.5,.5),pick(['#ffffff','#f1e3d3','#a8dadc']),.25,1.2,rnd(1,3),.95);}
function smashCheck(c){const sp=Math.abs(c.speed||0);if(sp<3.5)return;const P=c.g.position,h=c.heading,fx=Math.sin(h),fz=Math.cos(h);
  const hl=Math.abs(c.T.cs[0])+c.T.hw+0.15,hw=c.T.hw+0.15;const vx=c.vx!=null?c.vx:fx*c.speed,vz=c.vz!=null?c.vz:fz*c.speed;
  const i0=Math.floor(P.x/10),j0=Math.floor(P.z/10);
  for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const L=BRKH.get(i*10007+j);if(!L)continue;
    for(const o of L){if(o.dead)continue;const dx=o.x-P.x,dz=o.z-P.z;const lf=dx*fx+dz*fz,ls=dx*fz-dz*fx;const r=BRKDEF[o.kind].r;
      if(Math.abs(lf)<hl+r&&Math.abs(ls)<hw+r){smashProp(o,vx,vz);const k=BRKDEF[o.kind].slow*(c.T.big?1.08:1);if(c.vx!=null){c.vx*=Math.min(1,k);c.vz*=Math.min(1,k);}c.speed*=Math.min(1,k);if(c.ai==='player')shake=Math.max(shake,0.12);}}}}
function updDebris(){for(let i=DEB.length-1;i>=0;i--){const d=DEB[i];d.t-=dt;const m=d.m;
    if(!d.rest){d.v.y-=20*dt;m.position.addScaledVector(d.v,dt);m.rotation.x+=d.w.x*dt;m.rotation.z+=d.w.z*dt;m.rotation.y+=d.w.y*dt;
      const g=surfY(m.position.x,m.position.z)+d.rad;
      if(m.position.y<g){m.position.y=g;if(d.snd&&d.v.y<-3)noise(.05,d.small?4200:900,d.small?.05:.15);d.v.y*=-0.28;d.v.x*=0.55;d.v.z*=0.55;d.w.multiplyScalar(0.5);
        if(d.long){m.rotation.x+=(Math.PI/2-m.rotation.x)*0.6;m.rotation.z*=0.4;}
        if(Math.abs(d.v.y)<0.9&&Math.hypot(d.v.x,d.v.z)<0.6){d.rest=true;if(d.long){m.rotation.x=Math.PI/2;m.rotation.z=0;}}}}
    if(d.t<0&&(d.small||d2(m.position,WP)>60)){scene.remove(m);DEB.splice(i,1);}}
  for(let i=WAT.length-1;i>=0;i--){const w=WAT[i];w.t-=dt;w.e-=dt;if(w.e<=0&&d2(new V3(w.x,0,w.z),WP)<80){w.e=0.045;puff(w.x+rnd(-.1,.1),.5,w.z+rnd(-.1,.1),pick(['#cfefff','#ffffff','#9bd4ff']),.5,.9,rnd(5,8),.75);}if(w.t<0)WAT.splice(i,1);}}
const lotT=tex(64,64,(x)=>{x.fillStyle='#5a5e66';x.fillRect(0,0,64,64);for(let i=0;i<300;i++){const v=80+Math.random()*30|0;x.fillStyle=`rgb(${v},${v+2},${v+6})`;x.fillRect(Math.random()*64,Math.random()*64,1.5,1.5);}},[8,8]);

const BROT=0,BENP=[];
function benchMesh(){if(PRP.ok){const q=new THREE.Group();PRP.put('bench',0,0,0,BROT,1,q);return q;}const g=new THREE.Group();const wood=M('#a0673a'),iron=M('#2b2d42');
  for(let k=0;k<3;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(2.2,0.08,0.16),wood);s.position.set(0,0.5,-0.18+k*0.18);g.add(s);}
  for(let k=0;k<2;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(2.2,0.16,0.06),wood);s.position.set(0,0.72+k*0.2,0.3);s.rotation.x=-0.15;g.add(s);}
  for(const sx of [-0.95,0.95]){const l=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.5,0.6),iron);l.position.set(sx,0.25,0.05);g.add(l);const a=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.6,0.08),iron);a.position.set(sx,0.75,0.33);g.add(a);}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
// ---- дома из Blender: цоколь, утопленные окна с рамами и стёклами, карнизы, парапеты, входы с козырьками.
// Набор на 4 стиля, каждый из 3 частей (низ / этаж / крыша), складывается по высоте дома.
// Рядом с камерой (до KIT.R м) стоят модели, дальше — старые лёгкие коробки с картинкой окон.
const KIT={R:120,b:[],near:{},t:9,key:''};
function kitDec(e){const ab=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return u.buffer;};
  const p=new Int16Array(ab(e.p)),n=new Int8Array(ab(e.n)),c=new Uint8Array(ab(e.c));
  const P=new Float32Array(p.length),Nn=new Float32Array(p.length),Cc=new Float32Array(p.length);
  for(let k=0;k<p.length;k++){P[k]=p[k]/1000;Nn[k]=n[k]/127;Cc[k]=c[k]/255;}
  return {P,N:Nn,C:Cc,I:e.i32?new Uint32Array(ab(e.i)):new Uint16Array(ab(e.i))};}
const KITD=(()=>{const K=window.BLKIT;if(!K)return null;const o={};for(const st in K){o[st]={};for(const part in K[st]){o[st][part]={};for(const g in K[st][part])o[st][part][g]=kitDec(K[st][part][g]);}}return o;})();
function kitStack(st,h,grp){const K=KITD[st],G0=4.05,nf=Math.max(1,Math.round((h-G0)/3.6)),F=(h-G0)/nf;const parts=[];
  const add=(d,y0,sy)=>{if(d)parts.push([d,y0,sy]);};
  add(K.Ground[grp],0,1);for(let k=0;k<nf;k++)add(K.Floor[grp],G0+k*F,F/3.6);add(K.Roof[grp],h,1);
  let nv=0,ni=0;for(const [d] of parts){nv+=d.P.length/3;ni+=d.I.length;}
  const P=new Float32Array(nv*3),Nn=new Float32Array(nv*3),Cc=new Float32Array(nv*3),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let ov=0,oi=0;
  for(const [d,y0,sy] of parts){const n=d.P.length/3;
    for(let k=0;k<n;k++){const a=(ov+k)*3,b=k*3;P[a]=d.P[b];P[a+1]=d.P[b+1]*sy+y0;P[a+2]=d.P[b+2];
      let nx=d.N[b],ny=d.N[b+1]/sy,nz=d.N[b+2];const l=Math.hypot(nx,ny,nz)||1;Nn[a]=nx/l;Nn[a+1]=ny/l;Nn[a+2]=nz/l;}
    Cc.set(d.C,ov*3);for(let k=0;k<d.I.length;k++)I[oi+k]=d.I[k]+ov;ov+=n;oi+=d.I.length;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));
  g.setAttribute('color',new THREE.BufferAttribute(Cc,3));g.setIndex(new THREE.BufferAttribute(I,1));
  if(grp==='Wall'){const uv=new Float32Array(nv*2);for(let k=0;k<nv;k++){const x=P[k*3],y=P[k*3+1],z=P[k*3+2],ax=Math.abs(Nn[k*3]),ay=Math.abs(Nn[k*3+1]),az=Math.abs(Nn[k*3+2]);
      if(ay>0.7){uv[k*2]=x/4;uv[k*2+1]=z/4;}else if(ax>az){uv[k*2]=z/4;uv[k*2+1]=y/4;}else{uv[k*2]=x/4;uv[k*2+1]=y/4;}}
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}
  g.computeBoundingSphere();return g;}
const KITM=KITD&&(()=>{return {wall:[RM('plast',{rx:1,ry:1,far:[.86,.9]}),RM('brick',{rx:1.38,ry:1.38,ns:1.1}),RM('panel',{rx:1,ry:1,r:.75,ns:1}),RM('stuc',{rx:2,ry:2,ns:.6})],det:new THREE.MeshLambertMaterial({vertexColors:true}),
    glass:envHDR?new THREE.MeshStandardMaterial({color:'#6f8aa3',metalness:.85,roughness:.06,envMapIntensity:1.6}):new THREE.MeshPhongMaterial({color:'#18222c',specular:'#a8bccf',shininess:90,envMap,reflectivity:0.42,combine:THREE.MixOperation})};})();
function buildKit(lists,HC){if(!KITD)return;
  lists.forEach((L2,st)=>HC.forEach((h,hi)=>{const L=L2[hi];if(!L.length)return;const k=st+'_'+hi;const ms={};
    for(const [grp,mat] of [['Wall',KITM.wall[st]],['Det',KITM.det],['Glass',KITM.glass]]){const im=new THREE.InstancedMesh(kitStack(st,h,grp),mat,L.length);if(grp==='Wall')im.setColorAt(0,new THREE.Color('#fff'));im.count=0;im.frustumCulled=false;
      im.castShadow=grp==='Wall';im.receiveShadow=grp!=='Glass';scene.add(im);ms[grp]=im;}
    KIT.near[k]=ms;}));}
function kitAdd(st,hi,x,z,w,d,c,far){KIT.b.push({st,hi,x,z,w,d,c,far,on:false});}
function updKit(){if(!KITD||!KIT.b.length)return;KIT.t+=dt;if(KIT.t<0.35)return;KIT.t=0;
  const cx=camera.position.x,cz=camera.position.z,R2=KIT.R*KIT.R;let key='';const on=[];
  for(let n=0;n<KIT.b.length;n++){const b=KIT.b[n];const dx=Math.max(Math.abs(b.x-cx)-b.w/2,0),dz=Math.max(Math.abs(b.z-cz)-b.d/2,0);const v=dx*dx+dz*dz<R2;on.push(v);if(v)key+=n+',';}
  if(key===KIT.key)return;KIT.key=key;
  const mt=new THREE.Matrix4(),q=new THREE.Quaternion(),col=new THREE.Color(),cnt={};
  for(const k in KIT.near)for(const g in KIT.near[k])KIT.near[k][g].count=0;
  KIT.b.forEach((b,n)=>{const v=on[n];
    if(v!==b.on){for(const [im,i,m] of b.far){im.setMatrixAt(i,v?_m0:m);im.instanceMatrix.needsUpdate=true;}b.on=v;}
    if(!v)return;const ms=KIT.near[b.st+'_'+b.hi];if(!ms)return;
    mt.compose(new V3(b.x,0.25,b.z),q,new V3(b.w/20,1,b.d/20));
    for(const g in ms){const im=ms[g];im.setMatrixAt(im.count,mt);if(g==='Wall')im.setColorAt(im.count,col.set(b.c));im.count++;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;}});}
// ---- уличные вещи из Blender: фонари, светофоры, гидранты, урны, гранитный бордюр
const STG=(()=>{const D=window.BLST;if(!D)return null;const o={};for(const k in D){const d=kitDec(D[k]);const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(d.P,3));g.setAttribute('normal',new THREE.BufferAttribute(d.N,3));g.setAttribute('color',new THREE.BufferAttribute(d.C,3));g.setIndex(new THREE.BufferAttribute(d.I,1));g.computeBoundingSphere();o[k]=g;}return o;})();
const vcM=new THREE.MeshLambertMaterial({vertexColors:true});
// ===== ВЕНИС-БИЧ: наши места на настоящей карте. Фасад каждого места смотрит на улицу (+z) =====
function lotSlab(r,y,m){const g=new THREE.Mesh(boxUV(new THREE.BoxGeometry(r[2]-r[0],y,r[3]-r[1])),m);g.position.set((r[0]+r[2])/2,y/2,(r[1]+r[3])/2);g.receiveShadow=true;scene.add(g);return g;}
// край дороги перед местом: где поставить машину и куда она смотрит
function kerb(id,dx){const s=SP[id],x=s.px+(dx||0);let z=s.pz+21,k=0;while(k++<60&&LAXR.flatD(x,z)>-1.25)z+=.2;const e=LAXR.proj(new V3(x,0,z)),A=nodeP(e.a),B=nodeP(e.b),h=Math.atan2(B.x-A.x,B.z-A.z);return {p:new V3(x,0,z),h:Math.sin(h)>=0?h:h+Math.PI};}
function buildPlaces(){const mt=new THREE.Matrix4(),col=new THREE.Color(),q=new THREE.Quaternion(),sc=new V3(),pos=new V3(),conc=RM('conc',{rx:.25,ry:.25,c:'#8d8d8a',e:.2,far:[.58,1],r:.95}),tree=(x,z,s,k)=>{folAdd(k||(Math.random()<.5?'tree1':'tree2'),x,.25,z,rnd(0,6.28),s);solidBox(x,z,.7*s,.7*s);};
  for(const s of SPEC){const cx=s.px,cz=s.pz,r=s.lot;
    if(s.yard){const wh=new THREE.Mesh(bGeo(44,s.h,18),new THREE.MeshLambertMaterial({map:STYLES[1],color:'#8d99ae'}));wh.position.set(cx,0,cz-13);wh.castShadow=wh.receiveShadow=true;scene.add(wh);addRect(cx-22,cz-22,cx+22,cz-4);
      lotSlab(r,.27,conc);const yd=new THREE.Mesh(boxUV(new THREE.BoxGeometry(46,.3,26)),RM('conc',{rx:.25,ry:.25,c:'#8a867c',e:.2,far:[.58,1],r:.95}));yd.position.set(cx,.2,cz+9);yd.receiveShadow=true;scene.add(yd);
      const sg=new THREE.Mesh(new THREE.PlaneGeometry(20,3.6),new THREE.MeshBasicMaterial({map:textTex(s.sign,'#16161d','#e63946')}));sg.position.set(cx,8,cz-3.95);scene.add(sg);
      for(const [x,z] of CRATES){const c=new THREE.Mesh(crateGeo(),woodM('#b5835a'));c.position.set(cx+x,1.1+.3,cz+z);c.castShadow=c.receiveShadow=true;scene.add(c);solidBox(cx+x,cz+z,2.6,2.6);}
      for(const sx of [-1,1]){const fe=new THREE.Mesh(new THREE.BoxGeometry(.3,2,22),M('#6c757d'));fe.position.set(cx+sx*22.5,1.2,cz+9);fe.castShadow=true;scene.add(fe);solidBox(cx+sx*22.5,cz+9,.4,22);}
      // портовые контейнеры у забора
      const im=new THREE.InstancedMesh(new THREE.BoxGeometry(2.4,2.5,6),new THREE.MeshLambertMaterial({map:contTex()}),5);[[-20.6,3,0],[-20.6,9.4,0],[-20.6,3.2,1],[20.6,13,0],[20.6,13.2,1]].forEach(([x,z,l],n)=>{mt.makeTranslation(cx+x,.35+1.25+l*2.5,cz+z);im.setMatrixAt(n,mt);im.setColorAt(n,col.set(['#b5442e','#2f6690','#d9a441','#3f7d58','#8a8f98'][n]));if(!l)solidBox(cx+x,cz+z,2.4,6);});im.castShadow=im.receiveShadow=true;scene.add(im);
      footprints.push([cx,cz-13,44,18,'#3d405b'],[cx,cz+9,44,26,'#8d8d84']);continue;}
    lotSlab(r,.27,conc);
    if(IDEF[s.id]){const bk=r[1]<cz-15&&!SEC.is(s.id);
      if(bk){const w=24.6,d=7.6,hh=s.id==='bank'?13:7.5,m=new THREE.Mesh(boxUV(new THREE.BoxGeometry(w,hh,d).translate(0,hh/2,0)),s.id==='bank'?RM('plast',{rx:.4,ry:.4,c:'#e6dcc2',far:[.86,.8]}):RM('brick',{rx:.35,ry:.35,c:'#b9a596',ns:1.1}));m.position.set(cx,0,cz-15.1);m.castShadow=m.receiveShadow=true;scene.add(m);addRect(cx-w/2,cz-15.1-d/2,cx+w/2,cz-15.1+d/2);PRP.put('dump',cx+7.5,.27,cz-9.9,0);solidBox(cx+7.5,cz-9.9,1.4,2.2);footprints.push([cx,cz-15.1,w,d,'#b8b2a7']);}
      for(const sx of [-11.8,11.8])folAdd('bush',cx+sx,.27,cz+20.2,rnd(0,6),.6);footprints.push([cx,cz+9.5,24,18,s.col]);continue;}
    // полиция: 4 блока из Blender-набора
    addRect(cx-22,cz-22,cx+22,cz+18);
    if(KITD){const st=0;for(const grp of ['Wall','Det','Glass']){const im=new THREE.InstancedMesh(kitStack(st,s.h,grp),grp==='Wall'?KITM.wall[st]:grp==='Det'?KITM.det:KITM.glass,4);let n=0;for(const dx of [-11,11])for(const dz of [-10,10]){mt.compose(pos.set(cx+dx,.25,cz-2+dz),q.set(0,0,0,1),sc.set(1.1,1,1));im.setMatrixAt(n,mt);if(grp==='Wall')im.setColorAt(n,col.set('#8fa3b8'));n++;}im.castShadow=grp==='Wall';im.receiveShadow=grp!=='Glass';im.frustumCulled=false;scene.add(im);}}
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(18,3.4),new THREE.MeshBasicMaterial({map:textTex(s.sign,'#16161d','#ffd166')}));sg.position.set(cx,Math.min(s.h-2,6.6),cz+18.45);scene.add(sg);
    const dr=new THREE.Mesh(new THREE.BoxGeometry(3.2,3.4,.3),M('#7a4b2a'));dr.position.set(cx,1.95,cz+18.1);scene.add(dr);const kn=new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.2),M('#ffd166'));kn.position.set(cx+1.1,1.9,cz+18.3);scene.add(kn);const aw=new THREE.Mesh(new THREE.BoxGeometry(9,.3,2.6),M('#1d3557'));aw.position.set(cx,3.9,cz+19.3);aw.castShadow=true;scene.add(aw);
    footprints.push([cx,cz-2,44,40,s.col]);}
  // Старый парк: лужайка, лавочки и гараж Ящериц
  {const {x,z,r}=PARK;lotSlab(r,.27,RM('grass',{rx:.18,ry:.18,c:'#a3a596',far:[.32,1.9],r:1,e:.2}));const pth=new THREE.Mesh(boxUV(new THREE.BoxGeometry(3,.04,21)),RM('plaza',{rx:.38,ry:.38,c:'#c4beb4',e:.25,far:[.65,.7],r:.88}));pth.position.set(x,.275,z+10.4);pth.receiveShadow=true;scene.add(pth);
    const gb=new THREE.Mesh(boxUV(new THREE.BoxGeometry(8,3.4,5.6).translate(0,1.7,0)),RM('brick',{rx:.35,ry:.35,c:'#9fb08a',ns:1.1}));gb.position.set(x+2,.2,z-4.6);gb.castShadow=gb.receiveShadow=true;scene.add(gb);addRect(x-2,z-7.4,x+6,z-1.8);const rf=new THREE.Mesh(new THREE.BoxGeometry(8.6,.25,6.2),M('#4a4e57'));rf.position.set(x+2,3.7,z-4.6);rf.castShadow=true;scene.add(rf);
    const gd=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.6),new THREE.MeshLambertMaterial({map:canvasTex(256,196,(c,w,h)=>{c.fillStyle='#7f8a92';c.fillRect(0,0,w,h);for(let k=0;k<h;k+=14){c.fillStyle='#0003';c.fillRect(0,k,w,3);c.fillStyle='#fff3';c.fillRect(0,k+3,w,2);}c.fillStyle='#38b000';c.font='bold 40px "Russo One",sans-serif';c.textAlign='center';c.fillText('ЯЩЕРИЦЫ',w/2,h/2+14);})}));gd.position.set(x+3.6,1.55,z-1.78);scene.add(gd);
    for(const [a,b,k] of [[-9.5,4,.95],[9.5,5,1.05],[-9.8,15.5,.9],[9.8,16,.9],[-10,-5.4,.85],[10,-4.5,.8]])tree(x+a,z+b,k);for(const [a,b] of [[-4,-2.4],[-5.4,13],[5.4,13]]){folAdd('bush',x+a,.28,z+b,a,.95);solidBox(x+a,z+b,1.2,1.2);}
    for(const [a,b,ry] of [[-4.4,6.5,Math.PI/2],[4.4,6.5,-Math.PI/2],[-4.4,17,Math.PI/2],[4.4,17,-Math.PI/2]]){const b1=benchMesh();b1.position.set(x+a,.27,z+b);b1.rotation.y=ry;scene.add(b1);BENP.push(b1);addBreak({x:x+a,z:z+b,kind:'bench',rect:solidBox(x+a,z+b,.8,2.2),hide:()=>{b1.visible=false;}});}
    footprints.push([x,z+6.5,26,29,'#5fb35a'],[x+2,z-4.6,8,5.6,'#7d8a6a']);}}
let _ctT=null;function contTex(){return _ctT||(_ctT=canvasTex(128,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let k=0;k<w;k+=8){x.fillStyle='#0003';x.fillRect(k,0,3,h);x.fillStyle='#0001';x.fillRect(k+3,0,2,h);}x.fillStyle='#0004';x.fillRect(0,0,w,3);x.fillRect(0,h-4,w,4);}));}
function buildCity(){
  // море до горизонта и трава за холмами
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(1800,3000),new THREE.MeshStandardMaterial({color:'#2f7f9e',roughness:.14,metalness:.05,envMapIntensity:.8}));sea.rotation.x=-Math.PI/2;sea.position.set(-180,-.2,0);scene.add(sea);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(700,2400),RM('grass',{rx:117,ry:400,c:'#a3a596',far:[.32,1.9],r:1,e:.2}));ground.rotation.x=-Math.PI/2;ground.position.set(1836,-.3,0);scene.add(ground);
  buildTerrain();buildPlaces();
  const ringG=new THREE.RingGeometry(1.1,1.5,24);ringG.rotateX(-Math.PI/2);
  SPEC.forEach(s=>{const r=new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:'#ffd166',transparent:true,opacity:0.85}));r.position.set(s.door.x,.3,s.door.z);SPR.push(r);scene.add(r);});
  buildInteriors();LAX.build();buildSign();METRO.build();DEAL.build();GAGS.build();buildStreetProps();buildRamps();buildBillboards();folBuild();
}
// --- карта: слева море, посередине район, справа холмы
function mapHills(x){const O=600,X0=1484;for(let a=0;a<50;a++)for(let b=0;b<150;b++){const wx=X0+a*8+4,wz=b*8-O+4,k=hillAmt(wx,wz),y=k?groundY(wx,wz):0;x.fillStyle=`hsl(${115+y*0.6},${32+k*8}%,${Math.round(clamp(46-k*10+y*0.9,24,58))}%)`;x.fillRect(O+X0+a*8,b*8,8,8);}
  if(forestMap){x.fillStyle='#1b4332';for(const t of forestMap.pines)x.fillRect(t[0]+O-1.5,t[2]+O-1.5,3,3);x.fillStyle='#2d6a4f';for(const t of forestMap.oaks){x.beginPath();x.arc(t[0]+O,t[2]+O,2.4,0,7);x.fill();}}
  x.lineJoin='round';for(const [c,w] of [['#6b4f2a',9],['#d4b483',6]]){x.strokeStyle=c;x.lineWidth=w;for(const L of FROADS){x.beginPath();L.forEach((p,i)=>i?x.lineTo(p[0]+O,p[1]+O):x.moveTo(p[0]+O,p[1]+O));x.stroke();}}
  x.fillStyle='#8d8a84';x.fillRect(O+1486,0,16,1200);x.fillStyle='#7f5539';x.fillRect(CABIN.x+O-5,CABIN.z+O-4,10,8);}
function mapPlaces(x){const O=600;for(const f of footprints){x.fillStyle=f[4];x.fillRect(f[0]+O-f[2]/2,f[1]+O-f[3]/2,f[2],f[3]);x.strokeStyle='#0003';x.lineWidth=1;x.strokeRect(f[0]+O-f[2]/2,f[1]+O-f[3]/2,f[2],f[3]);}
  for(const r of RAMPS){const sh=Math.sin(r.h),ch=Math.cos(r.h);x.save();x.translate(r.x+sh*r.len/2+O,r.z+ch*r.len/2+O);x.rotate(-r.h);x.fillStyle='#f77f00';x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.moveTo(0,r.len/2+3);x.lineTo(-r.w/2-1.5,-r.len/2-1);x.lineTo(r.w/2+1.5,-r.len/2-1);x.closePath();x.fill();x.stroke();x.restore();}}
// --- большие буквы на холме
function buildSign(){const word='ВЕНИС-БИЧ',S=1.3,X0=1576,Zc=-20,cv=document.createElement('canvas');cv.width=24;cv.height=22;const cx=cv.getContext('2d'),cells=[];let u=0;
  for(const ch of word){cx.clearRect(0,0,24,22);cx.fillStyle='#000';cx.font='bold 19px Arial, sans-serif';cx.textBaseline='bottom';cx.fillText(ch,1,21);const w=Math.ceil(cx.measureText(ch).width)+1,d=cx.getImageData(0,0,24,22).data;let mr=0;for(let y=0;y<22;y++)for(let x=0;x<24;x++)if(d[(y*24+x)*4+3]>120)mr=Math.max(mr,y);
    cells.push({w,p:[],u});const C=cells[cells.length-1];for(let y=0;y<22;y++)for(let x=0;x<24;x++)if(d[(y*24+x)*4+3]>120)C.p.push([u+x*S,(mr-y)*S*1.5]);u+=w*S+2;}
  const all=[];for(const C of cells){const z=k=>Zc-u/2+k,m=C.u+C.w*S/2;let g=1e9;for(const t of [-1,0,1])g=Math.min(g,groundY(X0,z(m+t*C.w*S/3)));for(const [a,y] of C.p)all.push([z(a),g+y+S*.75+.3]);for(const t of [.25,.75]){all.push([z(C.u+C.w*S*t),g-1,1]);solidBox(X0,z(C.u+C.w*S*t),.8,.8);}}
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.9,S*1.5,S),new THREE.MeshLambertMaterial({color:'#ffffff',fog:false,emissive:'#3a3a3a'}),all.length),mt=new THREE.Matrix4(),q=new THREE.Quaternion();all.forEach((c,n)=>{if(c[2])mt.compose(new V3(X0+1.2,c[1],c[0]),q,new V3(.4,4/S,.4));else mt.makeTranslation(X0,c[1],c[0]);im.setMatrixAt(n,mt);});im.castShadow=true;scene.add(im);}
// ===== ВЕНИС-БИЧ: район по настоящей карте Лос-Анджелеса (улицы и дома: © OpenStreetMap contributors, ODbL) =====
const LAX=(()=>{const D=window.BLLAX;if(!D)return null;const S=D.S,BX=D.bx,Z0=D.Z0,Z1=D.Z1,X1=D.X1;
const U=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;},I16=b=>new Int16Array(U(b)),U32=b=>new Uint32Array(U(b));
let sd=12345;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647,ra=(a,b)=>a+rr()*(b-a),pk=a=>a[rr()*a.length|0];
const PZ=-470,PW=12,PX0=440,PX1=836,SKX=D.sk[0],SKZ=D.sk[1];
const ss=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const pierY=x=>x>PX1?.15:.15+3.05*ss((PX1-x)/34);
const coast=z=>{const k=clamp((z-D.cz0)/5,0,D.cx.length-1.001),i=k|0;return D.cx[i]+(D.cx[i+1]-D.cx[i])*(k-i);};
const sandY=(x,z)=>{const t=(x-coast(z))/22;return t>=1?.15:.15-.35*(1-t)*(1-t);};
// --- где ровный асфальт: оси улиц в сетке
const SG=I16(D.sg),HC=new Map(),HK=(i,j)=>i*4001+j;
for(let k=0;k<SG.length;k+=5){const w=SG[k+4]/S+1,a=SG[k]/S+900,b=SG[k+1]/S,c=SG[k+2]/S+900,d=SG[k+3]/S;
  for(let i=Math.floor((Math.min(a,c)-w)/16);i<=Math.floor((Math.max(a,c)+w)/16);i++)for(let j=Math.floor((Math.min(b,d)-w)/16);j<=Math.floor((Math.max(b,d)+w)/16);j++){const q=HK(i,j);let L=HC.get(q);if(!L)HC.set(q,L=[]);L.push([a,b,c-a,d-b,SG[k+4]/S]);}}
function flatD(x,z){let m=9;const L=HC.get(HK(Math.floor(x/16),Math.floor(z/16)));if(L)for(const [a,b,u,v,w] of L){const l=u*u+v*v,t=l?clamp(((x-a)*u+(z-b)*v)/l,0,1):0,d=Math.hypot(x-a-u*t,z-b-v*t)-w;if(d<m)m=d;}
  if(x>801&&x<853){const d=Math.max(803-x,x-851,75-z,z-300);if(d<m)m=d;}return m;}
const bowl=(x,z,cx,cz,r,dp)=>{const d=Math.hypot(x-cx,z-cz);return d>=r?0:d<r-dp*1.25?-dp:-dp+dp*(1-Math.sqrt(Math.max(0,1-Math.pow((d-(r-dp*1.25))/(dp*1.25),2))));};
function skateY(x,z){const u=x-SKX,v=z-SKZ;let y=Math.min(bowl(u,v,-13,0,10.5,2.4),bowl(u,v,-3.5,4.5,7,1.7));
  const f=(cx,cz,hw,hd,h,sl)=>{const a=Math.min((hw-Math.abs(u-cx))/sl,(hd-Math.abs(v-cz))/sl);return a>0?h*Math.min(1,a):0;};
  if(u>5)y=Math.max(y,f(14,-6,6,4,1.1,3),f(14,7,4,4,.8,4));if(u>21.5)y=Math.max(y,1.6*Math.pow((u-21.5)/3.5,2));return .16+y;}
function h(x,z){const ly=lotY(x,z);if(ly)return ly;if(x<470&&!(x>PX0&&Math.abs(z-PZ)<PW+.6))return -1.4;if(x>PX0&&x<PX1&&Math.abs(z-PZ)<PW+.6)return pierY(x);
  if(x<BX-6.5){if(Math.abs(x-SKX)<25&&Math.abs(z-SKZ)<15)return skateY(x,z);if(x>705&&flatD(x,z)<=0)return .19;return Math.max(-1.4,sandY(x,z));}
  const d=flatD(x,z);return d<=0?0:d<.5?.3*d:.15;}
// --- столкновения с домами любой формы
function polyRect(P){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let i=0;i<P.length;i+=2){x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);z0=Math.min(z0,P[i+1]);z1=Math.max(z1,P[i+1]);}const r=addRect(x0,z0,x1,z1);r.poly=P;return r;}
// --- сборщик сеток
const mkA=()=>({p:[],n:[],u:[],c:[],i:[]});
function quad(A,a,b,c,d,n,uv,col){const k=A.p.length/3;A.p.push(...a,...b,...c,...d);for(let i=0;i<4;i++)A.n.push(n[0],n[1],n[2]);if(uv)A.u.push(...uv);if(col)for(let i=0;i<4;i++)A.c.push(col[0],col[1],col[2]);A.i.push(k,k+1,k+2,k,k+2,k+3);}
function geoOf(A){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(A.p),3));const N=new Int8Array(A.n.length);for(let i=0;i<N.length;i++)N[i]=Math.round(A.n[i]*127);g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));if(A.u.length)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(A.u),2));if(A.c.length){const C=new Uint8Array(A.c.length);for(let i=0;i<C.length;i++)C[i]=clamp(Math.round(A.c[i]*255),0,255);g.setAttribute('color',new THREE.BufferAttribute(C,3,true));}g.setIndex(new THREE.BufferAttribute(new Uint32Array(A.i),1));g.computeBoundingSphere();return g;}
// коробка: центр x,y,z, полуразмеры вдоль оси (cos,sin) и поперёк
function bx3(A,x,y,z,hx,hy,hz,a,col,uvs){const c=Math.cos(a||0),s=Math.sin(a||0),k=(u,v,w)=>[x+u*hx*c-w*hz*s,y+v*hy,z+u*hx*s+w*hz*c],q=(p,n,L,M)=>quad(A,p[0],p[1],p[2],p[3],n,uvs?[0,0,L*uvs,0,L*uvs,M*uvs,0,M*uvs]:null,col);
  q([k(-1,-1,1),k(1,-1,1),k(1,1,1),k(-1,1,1)],[-s,0,c],2*hx,2*hy);q([k(1,-1,-1),k(-1,-1,-1),k(-1,1,-1),k(1,1,-1)],[s,0,-c],2*hx,2*hy);q([k(1,-1,1),k(1,-1,-1),k(1,1,-1),k(1,1,1)],[c,0,s],2*hz,2*hy);q([k(-1,-1,-1),k(-1,-1,1),k(-1,1,1),k(-1,1,-1)],[-c,0,-s],2*hz,2*hy);
  q([k(-1,1,1),k(1,1,1),k(1,1,-1),k(-1,1,-1)],[0,1,0],2*hx,2*hz);q([k(-1,-1,-1),k(1,-1,-1),k(1,-1,1),k(-1,-1,1)],[0,-1,0],2*hx,2*hz);}
const C3=(()=>{const m={},k=new THREE.Color();return c=>{if(m[c])return m[c];k.set(c);return m[c]=[k.r,k.g,k.b];};})();
let G=null,TL=[],tT=0,wheel=null,cabs=[];const hoops=[],WHS={v:.1};const SIGN={},gym={x:829,z:-41,B:[]};
function layer(n,y,mat,ry){const g=new THREE.BufferGeometry(),v=I16(D.G[n].v),N=v.length/2,P=new Float32Array(N*3),Q=new Float32Array(N*2),M=new Int8Array(N*3);for(let i=0;i<N;i++){const x=v[i*2]/S+900,z=v[i*2+1]/S;P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;Q[i*2]=x/4;Q[i*2+1]=z/4;M[i*3+1]=127;}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(M,3,true));g.setAttribute('uv',new THREE.BufferAttribute(Q,2));g.setIndex(new THREE.BufferAttribute(U32(D.G[n].i),1));const m=new THREE.Mesh(g,mat);m.receiveShadow=true;G.add(m);return m;}
const add=(A,mat,sh,par)=>{if(!A.p.length)return null;const m=new THREE.Mesh(geoOf(A),mat);m.castShadow=!!sh;m.receiveShadow=true;(par||G).add(m);return m;};
const PAL=['#f4efe4','#efe3cc','#f6f3ee','#e8d3b0','#bfe0dc','#a9d4e0','#f3c9b4','#f0b9a0','#f5dfa0','#d9e3c4','#c9c6e0','#e9e4dc','#d8d2c8','#f7ead2','#9cc7c4','#e4a98c','#c4d6e4','#b9b4aa'],MOD=['#f5f4f0','#8d9196','#55595f','#e6e2da','#b9b3a8','#3f444b'],WOODC=['#f2efe6','#a9c4cf','#c9d6b8','#e9d9a8','#d49a86','#8fb0b4','#e6e0d6','#7f98a8'];
const NAMES=[['СЁРФ У ЛЕО','#0f4c5c','#ffe8a3'],['ТАКО РОЗА','#c1121f','#fff'],['СМУЗИ БАР','#2a9d8f','#fff'],['ТАТУ «КРАКЕН»','#16161d','#ff4d6d'],['СКЕЙТ-ШОП 66','#ff7b00','#16161d'],['ОЧКИ И ШЛЯПЫ','#ffd166','#16161d'],['МОРОЖЕНОЕ','#ff8fab','#fff'],['СУВЕНИРЫ','#3a86ff','#fff'],['ВИНИЛ И КАССЕТЫ','#5a189a','#ffd6ff'],['КОФЕ «ЧАЙКА»','#6f4e37','#fff3d6'],['ПОКЕ И РОЛЛЫ','#ef476f','#fff'],['ВЕЛОПРОКАТ','#38b000','#fff'],['БУРГЕР «ПРИБОЙ»','#e63946','#ffe8a3'],['ГАЛЕРЕЯ','#f1faee','#1d3557'],['КНИГИ','#1d3557','#f1faee'],['ФУТБОЛКИ 2 ЗА $10','#ffbe0b','#d00000']];
function signTex(){return canvasTex(1024,1024,x=>{NAMES.forEach(([t,a,b],k)=>{const X=(k%2)*512,Y=(k>>1)*128;x.fillStyle=a;x.fillRect(X,Y,512,128);x.strokeStyle=b;x.lineWidth=5;x.strokeRect(X+9,Y+9,494,110);x.fillStyle=b;let f=70;do{x.font=`bold ${f}px "Russo One",Rubik,sans-serif`;f-=3;}while(x.measureText(t).width>455&&f>20);x.textAlign='center';x.textBaseline='middle';x.fillText(t,X+256,Y+68);});});}
function muralTex(k){return canvasTex(512,256,(x,w,H)=>{const g=x.createLinearGradient(0,0,0,H),A=[['#ff5d8f','#ffb703'],['#3a0ca3','#f72585'],['#00b4d8','#90e0ef'],['#ff7b00','#ffd166'],['#06d6a0','#118ab2'],['#ffafcc','#a2d2ff']][k%6];g.addColorStop(0,A[0]);g.addColorStop(1,A[1]);x.fillStyle=g;x.fillRect(0,0,w,H);
  if(k===0||k===3){x.fillStyle='#fff3b0';x.beginPath();x.arc(256,170,70,0,7);x.fill();x.fillStyle=A[1];for(let i=0;i<5;i++)x.fillRect(170,165+i*15,172,4+i);}
  if(k===1){for(let i=0;i<9;i++){x.strokeStyle=['#ffd166','#4cc9f0','#fff'][i%3];x.lineWidth=12;x.beginPath();x.arc(256,256,40+i*26,Math.PI,0);x.stroke();}}
  if(k===2){x.fillStyle='#023e8a';x.beginPath();x.moveTo(90,150);x.quadraticCurveTo(210,40,360,130);x.quadraticCurveTo(410,150,450,90);x.quadraticCurveTo(455,140,480,150);x.quadraticCurveTo(420,170,380,170);x.quadraticCurveTo(230,230,90,150);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(150,140,7,0,7);x.fill();x.fillStyle='#e0fbfc';x.beginPath();x.moveTo(110,160);x.quadraticCurveTo(230,215,370,170);x.quadraticCurveTo(230,190,110,160);x.fill();}
  if(k===4){for(let i=0;i<7;i++){x.strokeStyle=['#fff','#ffd166','#ef476f'][i%3];x.lineWidth=14;x.beginPath();for(let a=0;a<=512;a+=16)x.lineTo(a,50+i*30+Math.sin(a*.025+i)*22);x.stroke();}}
  if(k===5){for(let i=0;i<14;i++){x.fillStyle=['#fff','#ffc8dd','#bde0fe','#ff006e','#ffbe0b'][i%5];const X=(i*97)%512,Y=(i*61)%256;for(let q=0;q<6;q++){x.beginPath();x.arc(X+Math.cos(q)*18,Y+Math.sin(q)*18,14,0,7);x.fill();}x.fillStyle='#fb8500';x.beginPath();x.arc(X,Y,10,0,7);x.fill();}}
  if(k===0||k===3||k===1){x.strokeStyle=x.fillStyle='#22223b';for(const X of [70,120,420,462]){x.lineWidth=7;x.beginPath();x.moveTo(X,256);x.quadraticCurveTo(X+8,160,X+(X<200?14:-10),90);x.stroke();const px=X+(X<200?14:-10);for(let q=0;q<7;q++){const a=q/7*6.28;x.lineWidth=6;x.beginPath();x.moveTo(px,90);x.quadraticCurveTo(px+Math.cos(a)*24,72+Math.sin(a)*16,px+Math.cos(a)*42,96+Math.sin(a)*24);x.stroke();}}}});}
// --- окно: рамка из плоских полос, подоконник
function winGeo(){const A=mkA(),t=.09,o=.5,z=.07,F=[0,0,1];const q=(x0,y0,x1,y1,zz)=>quad(A,[x0,y0,zz],[x1,y0,zz],[x1,y1,zz],[x0,y1,zz],F);q(-o,-o,o,-o+t,z);q(-o,o-t,o,o,z);q(-o,-o+t,-o+t,o-t,z);q(o-t,-o+t,o,o-t,z);q(-.025,-o+t,.025,o-t,z*.8);
  quad(A,[-o,o,z],[o,o,z],[o,o,0],[-o,o,0],[0,1,0]);quad(A,[-o,-o,0],[-o,-o,z],[-o,o,z],[-o,o,0],[-1,0,0]);quad(A,[o,-o,z],[o,-o,0],[o,o,0],[o,o,z],[1,0,0]);
  const s=.58,y=-o-.06;quad(A,[-s,y,.16],[s,y,.16],[s,-o,.16],[-s,-o,.16],F);quad(A,[-s,-o,.16],[s,-o,.16],[s,-o,0],[-s,-o,0],[0,1,0]);return geoOf(A);}
function doorGeo(){const A=mkA(),F=[0,0,1];const b=(x0,y0,x1,y1,z,c)=>quad(A,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],F,null,c);b(-.62,0,.62,2.3,.03,[.93,.92,.88]);b(-.47,.02,.47,2.12,.06,[1,1,1]);for(const y of [.25,1.2])for(const x of [-.36,.04])b(x,y,x+.32,y+.75,.07,[.82,.82,.82]);b(.3,1.02,.4,1.1,.1,[.95,.8,.4]);
  quad(A,[-.75,0,.9],[.75,0,.9],[.75,.14,.9],[-.75,.14,.9],F,null,[.6,.6,.58]);quad(A,[-.75,.14,.9],[.75,.14,.9],[.75,.14,0],[-.75,.14,0],[0,1,0],null,[.7,.7,.68]);return geoOf(A);}
function inst(g,mat,L,T,sh){if(!L.length)return null;const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);q.boundingSphere=new THREE.Sphere(new V3(T.x,5,T.z),TS*.95);const im=new THREE.InstancedMesh(q,mat,L.length),m=new THREE.Matrix4(),c=new THREE.Color();L.forEach((o,i)=>{m.makeBasis(new V3(o[3]*o[5],0,o[4]*o[5]),new V3(0,o[6],0),new V3(-o[4],0,o[3]));m.setPosition(o[0],o[1],o[2]);im.setMatrixAt(i,m);if(o[7])im.setColorAt(i,c.set(o[7]));});im.castShadow=!!sh;im.receiveShadow=true;T.g2.add(im);return im;}
const TS=105,BZ=[...LOTS,...MLOTS];
// дом мешает нашему участку: его не строим
function inLots(P){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);}if(x1>1487)return true;const F=P.flat();for(const r of BZ){const a=r[0]-.6,b=r[1]-.6,c=r[2]+.6,d=r[3]+2;if(x1<a||x0>c||z1<b||z0>d)continue;if(P.some(p=>p[0]>a&&p[0]<c&&p[1]>b&&p[1]<d))return true;for(let x=a;x<=c;x+=2)for(let z=b;z<=d;z+=2)if(pip(F,x,z))return true;}return false;}
const inBuild=(x,z)=>BZ.some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<(r===SP.base.lot||r===PARK.r?r[3]:r[3]-2));
const inBZ=(x,z,m)=>BZ.some(r=>x>r[0]-m&&x<r[2]+m&&z>r[1]-m&&z<r[3]+m);
function build(){const T={};G=new THREE.Group();scene.add(G);
  const tile=(x,z)=>{const i=Math.floor(x/TS),j=Math.floor(z/TS),k=i+'_'+j;if(!T[k]){const g=new THREE.Group(),g2=new THREE.Group();g.add(g2);G.add(g);T[k]={x:(i+.5)*TS,z:(j+.5)*TS,g,g2,W:[mkA(),mkA(),mkA(),mkA()],roof:mkA(),trim:mkA(),glass:mkA(),sign:mkA(),win:[],gl:[],dr:[]};TL.push(T[k]);}return T[k];};
  // земля
  const cM=(c,r)=>RM('conc',{rx:r||1,ry:r||1,c,e:.2,far:[.58,1],r:.95}),asM=RM('asph',{rx:.36,ry:.36,c:'#b4b2b0',far:[.367,1.2],r:.9,ns:.7,e:.3}),grM=RM('grass',{rx:.67,ry:.67,c:'#a3a596',far:[.32,1.9],r:1,e:.2});
  layer('road',0,asM);layer('broad',.19,asM);layer('alley',.0,cM('#8b8984',.8));layer('side',.15,cM('#a5a199',1.2));layer('walk',.15,RM('plaza',{rx:1.5,ry:1.5,c:'#a3998a',e:.25,far:[.65,.7],r:.88}));layer('pave',.15,cM('#9a958b'));layer('grass',.15,grM);
  layer('bgrass',.19,grM);layer('bike',.2,cM('#8d8c89',.8));layer('bpath',.21,cM('#b3ab9c',1));
  const wM=new THREE.MeshStandardMaterial({color:'#1c4a4c',roughness:.18,metalness:0,envMapIntensity:.45,transparent:true,opacity:.92});layer('water',-.75,wM);
  const under=new THREE.Mesh(new THREE.PlaneGeometry(760,1500),M('#a9a49a'));under.rotation.x=-Math.PI/2;under.position.set(1244,-1.6,0);G.add(under);
  {const A=mkA(),cu=I16(D.curb),c=C3('#c9c4b8');for(let k=0;k<cu.length;k+=4){const a=cu[k]/S+900,b=cu[k+1]/S,e=cu[k+2]/S+900,f=cu[k+3]/S,L=Math.hypot(e-a,f-b)||1,nx=(f-b)/L,nz=-(e-a)/L;quad(A,[a,0,b],[e,0,f],[e,.16,f],[a,.16,b],[nx,0,nz],null,c);quad(A,[a,.16,b],[e,.16,f],[e-nx*.18,.16,f-nz*.18],[a-nx*.18,.16,b-nz*.18],[0,1,0],null,c);quad(A,[a,.16,b],[e,.16,f],[e+nx*.18,.16,f+nz*.18],[a+nx*.18,.16,b+nz*.18],[0,1,0],null,c);}
    const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});add(A,m);
    const B=mkA(),ba=I16(D.bank);for(let k=0;k<ba.length;k+=4){const a=ba[k]/S+900,b=ba[k+1]/S,e=ba[k+2]/S+900,f=ba[k+3]/S,L=Math.hypot(e-a,f-b);quad(B,[a,-1.6,b],[e,-1.6,f],[e,.17,f],[a,.17,b],[(f-b)/L,0,-(e-a)/L],null,C3('#9c958a'));
      for(let s=0;s<L;s+=6){const x0=a+(e-a)*s/L,z0=b+(f-b)*s/L,t=Math.min(L,s+6)/L,x1=a+(e-a)*t,z1=b+(f-b)*t;addRect(Math.min(x0,x1)-.15,Math.min(z0,z1)-.15,Math.max(x0,x1)+.15,Math.max(z0,z1)+.15);}
      for(let s=1;s<L;s+=2.5)bx3(B,a+(e-a)*s/L,.55,b+(f-b)*s/L,.05,.42,.05,0,C3('#f1ede2'));for(const y of [.95,.6])bx3(B,(a+e)/2,y,(b+f)/2,L/2,.03,.03,Math.atan2(f-b,e-a),C3('#f1ede2'));}
    add(B,m);}
  // разметка
  {const Y=mkA(),W=mkA(),cn=D.cn,deg=cn.map(()=>[]);D.ce.forEach(([a,b,w])=>{deg[a].push(w);deg[b].push(w);});const ln=(A,x,z,ux,uz,l,w,c,y)=>{const nx=-uz*w,nz=ux*w,a=[x-ux*l+nx,y,z-uz*l+nz],b=[x+ux*l+nx,y,z+uz*l+nz],e=[x+ux*l-nx,y,z+uz*l-nz],f=[x-ux*l-nx,y,z-uz*l-nz];quad(A,a,b,e,f,[0,1,0],null,c);};
    const ye=C3('#e0b03a'),wh=C3('#e9e6dc');for(const [a,b,w] of D.ce){const A=cn[a],B=cn[b],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,y=A[0]<BX-8?.22:.02,ia=deg[a].length>2?Math.max(...deg[a])+4:0,ib=deg[b].length>2?Math.max(...deg[b])+4:0;
      if(w>=5.8){for(const o of [-.14,.14]){const l=(L-ia-ib)/2;if(l>1)ln(W,(A[0]+ux*(ia+l))-uz*o,(A[1]+uz*(ia+l))+ux*o,ux,uz,l,.05,ye,y);}}else for(let s=ia+1.5;s<L-ib-1;s+=6)ln(W,A[0]+ux*s,A[1]+uz*s,ux,uz,1.2,.06,ye,y);
      for(const [n,P,k,i] of [[a,A,1,ia],[b,B,-1,ib]])if(i&&L>i+4)for(let o=-w+.7;o<w-.3;o+=1.05)ln(W,P[0]+ux*k*(i-2.2)-uz*o,P[1]+uz*k*(i-2.2)+ux*o,ux,uz,1.3,.24,wh,y+.005);}
    for(const x of [806,824,827,842,845])for(let z=77;z<299;z+=3)if(Math.abs(z-140)>8.5)ln(W,x,z,1,0,2.6,.05,wh,.22);
    const m=new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});add(W,m);}
  // песок и кромка моря
  {const A=mkA(),ys=(x,z)=>sandY(x,z),xe=BX-6.4;for(let z=Z0-45;z<Z1+45;z+=5)for(let x=Math.floor((Math.min(coast(z),coast(z+5))-20)/5)*5;x<xe;x+=5){if(x>=SKX-25&&x<SKX+25&&z>=SKZ-15&&z<SKZ+15)continue;const x2=Math.min(x+5,xe);quad(A,[x,ys(x,z+5),z+5],[x2,ys(x2,z+5),z+5],[x2,ys(x2,z),z],[x,ys(x,z),z],[0,1,0],[x/4,(z+5)/4,x2/4,(z+5)/4,x2/4,z/4,x/4,z/4]);}
    add(A,RM('sand',{rx:.8,ry:.8,c:'#78736a',far:[.77,1.1],r:1,e:.15}));
    const F=mkA();for(let z=Z0-45;z<Z1+45;z+=5){const a=coast(z),b=coast(z+5);quad(F,[a-2.2,-.17,z+5],[b+.6,-.17,z+5],[b+.6,-.17,z],[a-2.2,-.17,z],[0,1,0]);const c=Math.min(a,b);if(Math.abs(z+2.5-PZ)>PW+2.5)addRect(c-9,z-.2,c-7,z+5.2);}
    LAF=add(F,new THREE.MeshBasicMaterial({color:'#f4fbff',transparent:true,opacity:.65}));}
  // скейтпарк
  {const A=mkA();for(const [u0,u1,st] of [[-25,6,.25],[6,25,.5]])for(let u=u0;u<u1;u+=st)for(let v=-15;v<15;v+=st){const x=SKX+u,z=SKZ+v,a=skateY(x,z+st),b=skateY(x+st,z+st),c=skateY(x+st,z),d=skateY(x,z);const k=clamp(1+(.16-(a+c)/2)*-.05,.7,1.1);quad(A,[x,a,z+st],[x+st,b,z+st],[x+st,c,z],[x,d,z],[0,1,0],[x/4,(z+st)/4,(x+st)/4,(z+st)/4,(x+st)/4,z/4,x/4,z/4],d>.9&&u>5?[.95,.62,.3]:[k,k,k]);}
    const m=add(A,RM('conc',{rx:1,ry:1,c:'#b7b3aa',e:.2,r:.85,vc:1}));const Q=m.geometry.attributes.position,Nn=new Float32Array(Q.count*3),v=new V3();for(let i=0;i<Q.count;i++){const x=Q.getX(i),z=Q.getZ(i);v.set(skateY(x-.2,z)-skateY(x+.2,z),.4,skateY(x,z-.2)-skateY(x,z+.2)).normalize();Nn.set([v.x,v.y,v.z],i*3);}m.geometry.setAttribute('normal',new THREE.BufferAttribute(Nn,3));}
  // дома
  const sidT=canvasTex(256,256,x=>{x.fillStyle='#e9e7e2';x.fillRect(0,0,256,256);for(let k=0;k<16;k++){const g=x.createLinearGradient(0,k*16,0,k*16+16);g.addColorStop(0,'#fbfaf6');g.addColorStop(.8,'#dedbd3');g.addColorStop(.93,'#8f8c85');g.addColorStop(1,'#6f6c66');x.fillStyle=g;x.fillRect(0,k*16,256,16);x.fillStyle='#0000000d';for(let j=0;j<5;j++)x.fillRect((k*83+j*57)%256,k*16,30,14);x.fillStyle='#0004';x.fillRect((k*97)%256,k*16,1.5,15);}});sidT.wrapS=sidT.wrapT=THREE.RepeatWrapping;sidT.repeat.set(1.3,1.3);sidT.anisotropy=isTouch?4:8;
  const wallM=[RM('stuc',{rx:2,ry:2,ns:.6,vc:1}),RM('plast',{rx:1,ry:1,far:[.86,.9],vc:1}),RM('brick',{rx:1.38,ry:1.38,ns:1.1,vc:1}),new THREE.MeshLambertMaterial({map:sidT,vertexColors:true})],roofM=RM('stuc',{rx:1.2,ry:1.2,ns:.9,vc:1,r:1,c:'#b5b0a8',e:.2}),trimM2=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),glassMt=KITM?KITM.glass:M('#234');
  const sgT=signTex();sgT.anisotropy=4;const signM=new THREE.MeshLambertMaterial({map:sgT}),mur=[],acs=[];let nm=0;
  const bs=I16(D.b);let q=0;
  while(q<bs.length){const n=bs[q],ty=bs[q+1],hh=bs[q+2]/10;sd=bs[q+3]*7+13;rr();rr();q+=4;const P=[],F=[];for(let i=0;i<n;i++){P.push([bs[q]/S+900,bs[q+1]/S]);F.push(bs[q+2]);q+=3;}const R4=[];for(let i=0;i<4;i++){R4.push([bs[q]/S+900,bs[q+1]/S]);q+=2;}
    let cx=0,cz=0;for(const p of P){cx+=p[0]/n;cz+=p[1]/n;}const com=ty&1,house=ty>>1&1,t=tile(cx,cz),y0=.12,modern=!house&&!com&&rr()<.38,mt=com?pk([0,1,1,2,2]):house?pk([0,3,3,3]):modern?pk([1,1,3]):pk([0,0,1,3]),col=C3(mt===2?pk(['#ffffff','#f0d8c8','#ffe9dc']):modern?pk(MOD):mt===3?pk(WOODC):pk(PAL)),A=t.W[mt];
    const nf=Math.max(1,Math.round((hh-(house?.4:.2))/3.1)),fh=Math.min(3.4,hh/nf),top=y0+hh,par=house?0:.55;
    const wc=modern?'#2b2d33':pk(['#ffffff','#ffffff','#f4efe4','#3d5a6c','#2b2d33','#7a4b2a']),ww=modern?ra(1.7,2.4):ra(.95,1.5),wh=modern?ra(1.6,2):ra(1.15,1.55),gap=ww+ra(.9,1.7),tc=C3(wc==='#2b2d33'?'#4a4d55':'#efeade');
    if(inLots(P))continue;polyRect(P.flat());hAdd(P.flat(),top+(house?2.4:par+.5));
    let us=0;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=uz,nz=-ux,f=F[i],H=top+par;
      quad(A,[b[0],0,b[1]],[a[0],0,a[1]],[a[0],H,a[1]],[b[0],H,b[1]],[nx,0,nz],[(us+L)/4,0,us/4,0,us/4,H/4,(us+L)/4,H/4],col);us+=L;
      if(par&&L>.8){const ia=[a[0]-nx*.22,a[1]-nz*.22],ib=[b[0]-nx*.22,b[1]-nz*.22];quad(t.trim,[a[0]+nx*.05,H,a[1]+nz*.05],[b[0]+nx*.05,H,b[1]+nz*.05],[ib[0],H,ib[1]],[ia[0],H,ia[1]],[0,1,0],null,tc);quad(t.trim,[ia[0],top,ia[1]],[ib[0],top,ib[1]],[ib[0],H,ib[1]],[ia[0],H,ia[1]],[-nx,0,-nz],null,col);
        if(f>1||com&&f)bx3(t.trim,(a[0]+b[0])/2+nx*.06,H-.12,(a[1]+b[1])/2+nz*.06,L/2+.06,.13,.1,Math.atan2(uz,ux),tc);}
      if(!f)continue;const at=(s,y,o)=>[a[0]+ux*s+nx*o,y,a[1]+uz*s+nz*o];
      if(com&&f===1&&L>9&&hh>5&&nm<26&&rr()<.4){const w=Math.min(L-1.5,14),hm=Math.min(hh-1.6,w*.5);mur.push([at(L/2,y0+1+hm/2,.05),Math.atan2(nx,nz),w,hm,nm++%6]);continue;}
      if(f===3){// витрина, вывеска, навес
        const k=rr()*NAMES.length|0,un=Math.max(1,Math.round(L/6.5)),uw=L/un;for(let j=0;j<un;j++){const s0=j*uw+.35,s1=(j+1)*uw-.35,kk=(k+j*5)%NAMES.length,dS=s0+(s1-s0)*.5;const c=C3(NAMES[kk][1]);
          quad(t.glass,at(s1,y0+.55,.06),at(s0,y0+.55,.06),at(s0,y0+2.75,.06),at(s1,y0+2.75,.06),[nx,0,nz]);for(const s of [s0,dS-.55,dS+.55,s1])bx3(t.trim,...at(s,y0+1.4,.08),.05,1.4,.07,Math.atan2(uz,ux),C3('#24262c'));bx3(t.trim,...at((s0+s1)/2,y0+.27,.1),(s1-s0)/2,.28,.1,Math.atan2(uz,ux),C3(pk(['#5c4a3c','#d9d2c4','#39404a','#7d2f2a'])));bx3(t.trim,...at((s0+s1)/2,y0+2.8,.1),(s1-s0)/2,.06,.1,Math.atan2(uz,ux),C3('#24262c'));
          quad(t.trim,at(dS+.5,y0+.02,.13),at(dS-.5,y0+.02,.13),at(dS-.5,y0+2.2,.13),at(dS+.5,y0+2.2,.13),[nx,0,nz],null,C3(pk(['#1d3557','#6f1d1b','#2b2d33','#2a6f5e'])));
          {const sw=Math.min(s1-s0,4.6),m=(s0+s1)/2,X=(kk%2)*.5,Y=1-((kk>>1)+1)*.125,yy=y0+(hh>4?3.55:3.3);bx3(t.trim,...at(m,yy,.1),sw/2+.05,.6,.08,Math.atan2(uz,ux),C3('#1b1c20'));quad(t.sign,at(m+sw/2,yy-.55,.19),at(m-sw/2,yy-.55,.19),at(m-sw/2,yy+.55,.19),at(m+sw/2,yy+.55,.19),[nx,0,nz],[X,Y,X+.5,Y,X+.5,Y+.125,X,Y+.125]);}
          if(rr()<.7){const c2=C3('#f6f1e4');const sl=8;for(let e=0;e<sl;e++){const p0=s0+(s1-s0)*e/sl,p1=s0+(s1-s0)*(e+1)/sl;quad(t.trim,at(p1,y0+2.55,1.25),at(p0,y0+2.55,1.25),at(p0,y0+3.0,.08),at(p1,y0+3.0,.08),[nx*.35,.93,nz*.35],null,e%2?c:c2);quad(t.trim,at(p1,y0+2.33,1.25),at(p0,y0+2.33,1.25),at(p0,y0+2.55,1.25),at(p1,y0+2.55,1.25),[nx,0,nz],null,e%2?c:c2);}}}}
      const nw=Math.floor((L-.7)/gap),rot=[-ux,-uz];let ds=-9;if(f===2){ds=L*.5+(nw>1?gap*.5*(nw%2?0:1):0);if(L<3)ds=L/2;const dp=at(ds,y0,.02);t.dr.push([...dp,rot[0],rot[1],1,1,modern?pk(['#3a3d44','#a4632d','#e9e4da']):pk(['#8c2f2a','#24506b','#2f6b4f','#f2ede2','#d99a2b','#5b3a26'])]);if(rr()<.5&&!modern)bx3(t.trim,...at(ds,y0+2.55,.5),.95,.05,.5,Math.atan2(uz,ux),tc);}
      const st=(L-(nw-1)*gap)/2;for(let fl=f===3?1:0;fl<nf;fl++)for(let j=0;j<nw;j++){const s=st+j*gap;if(!fl&&Math.abs(s-ds)<ww/2+.8)continue;if(rr()<.1)continue;const y=y0+fl*fh+Math.min(fh-wh/2-.35,1+wh/2);const p=at(s,y,.015);t.win.push([...p,rot[0],rot[1],ww,wh,wc]);t.gl.push([...at(s,y,.03),rot[0],rot[1],ww*.86,wh*.86]);}
      if(f>=2&&nf>1&&L>4.5&&rr()<(modern?.75:.35)){const w=Math.min(L-1,ra(3,7)),d=1.3;for(let fl=1;fl<nf;fl++){const y=y0+fl*fh,an=Math.atan2(uz,ux);bx3(t.trim,...at(L/2,y-.08,d/2),w/2,.09,d/2,an,tc);if(modern)for(const [s,o,hw,ro] of [[L/2,d-.04,w/2,0]])quad(t.glass,at(s+hw,y,o),at(s-hw,y,o),at(s-hw,y+1,o),at(s+hw,y+1,o),[nx,0,nz]);else for(let s=-w/2;s<=w/2+.01;s+=.28)bx3(t.trim,...at(L/2+s,y+.5,d-.05),.018,.5,.018,an,C3('#3a3d44'));bx3(t.trim,...at(L/2,y+1.02,d-.05),w/2,.035,.035,an,C3(modern?'#c9ccd0':'#3a3d44'));for(const e of [-1,1])bx3(t.trim,...at(L/2+e*w/2,y+1.02,d/2),.035,.035,d/2,an,C3(modern?'#c9ccd0':'#3a3d44'));}}
    }
    // крыша
    if(house){const a=R4[0],b=R4[1],d=R4[3],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(d[0]-a[0],d[1]-a[1]);let O=a,u=[(b[0]-a[0])/l1,(b[1]-a[1])/l1],v=[(d[0]-a[0])/l2,(d[1]-a[1])/l2],L=l1,Wd=l2;if(l2>l1){[u,v]=[v,u];[L,Wd]=[l2,l1];}
      const ov=.45,rh=Wd*ra(.2,.32),hip=rr()<.45?Math.min(L/2-.3,Wd*.45):0,rc=C3(pk(['#8a7f78','#6e6a68','#8f5a42','#a0644a','#7a6a58','#5d6468','#94876f'])),pt=(s,t2,y)=>[O[0]+u[0]*s+v[0]*t2,y,O[1]+u[1]*s+v[1]*t2],ye=top-.05-rh*ov/(Wd/2),yr=top+rh;
      const e0=-ov,e1=L+ov,g0=-ov,g1=Wd+ov,A0=pt(e0,g0,ye),B0=pt(e1,g0,ye),C0=pt(e1,g1,ye),D0=pt(e0,g1,ye),r0=pt(hip?hip:e0,Wd/2,yr),r1=pt(hip?L-hip:e1,Wd/2,yr);const nr=(p,q2,r)=>{const ax=q2[0]-p[0],ay=q2[1]-p[1],az=q2[2]-p[2],bx=r[0]-p[0],by=r[1]-p[1],bz=r[2]-p[2];let N=[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx];const l=Math.hypot(...N)||1;const s=N[1]<0?-1:1;return [N.map(o=>o/l*s),s];};
      const rq=(p,q2,r,s)=>{const [N,k]=nr(p,q2,r),l=Math.hypot(q2[0]-p[0],q2[2]-p[2])/4,w=Math.hypot(s[0]-p[0],s[1]-p[1],s[2]-p[2])/4;k>0?quad(t.roof,p,q2,r,s,N,[0,0,l,0,l,w,0,w],rc):quad(t.roof,p,s,r,q2,N,[0,0,0,w,l,w,l,0],rc);};
      rq(A0,B0,r1,r0);rq(D0,C0,r1,r0);if(hip){rq(A0,D0,r0,r0);rq(B0,C0,r1,r1);}else for(const [s,sg] of [[0,-1],[L,1]]){const p=pt(s,0,top-.02),q2=pt(s,Wd,top-.02),r=pt(s,Wd/2,yr-.05);quad(A,p,q2,r,r,[u[0]*sg,0,u[1]*sg],[0,0,Wd/4,0,Wd/8,rh/4,Wd/8,rh/4],col);quad(A,q2,p,r,r,[u[0]*sg,0,u[1]*sg],[0,0,Wd/4,0,Wd/8,rh/4,Wd/8,rh/4],col);}
      for(const [p,q2] of [[A0,B0],[D0,C0]]){quad(t.trim,p,q2,[q2[0],q2[1]-.16,q2[2]],[p[0],p[1]-.16,p[2]],[v[0],0,v[1]],null,tc);}
      if(rr()<.3){const p=pt(L*.3,Wd*.3,top+rh*.6);bx3(t.W[2],p[0],p[1]+.4,p[2],.35,1,.35,Math.atan2(u[1],u[0]),C3('#e8cfc2'),.25);}
    }else{const pts=P.map(p=>new THREE.Vector2(p[0],p[1])),tr=THREE.ShapeUtils.triangulateShape(pts,[]),k=t.roof.p.length/3,rc=C3(pk(['#cfcac0','#a8a49c','#8c8984','#d9d6d0','#77726c']));for(const p of P){t.roof.p.push(p[0],top,p[1]);t.roof.n.push(0,1,0);t.roof.u.push(p[0]/4,p[1]/4);t.roof.c.push(...rc);}for(const [a,b,c] of tr){const X=(P[b][0]-P[a][0])*(P[c][1]-P[a][1])-(P[b][1]-P[a][1])*(P[c][0]-P[a][0]);X>0?t.roof.i.push(k+a,k+c,k+b):t.roof.i.push(k+a,k+b,k+c);}
      const inP=(x,z)=>pip(P.flat(),x,z);for(let j=0;j<(com?3:2);j++){const x=cx+ra(-3,3),z=cz+ra(-3,3);if(rr()<.6&&inP(x-1,z-1)&&inP(x+1,z+1)&&inP(x-1,z+1)&&inP(x+1,z-1)){const g=C3(pk(['#c4c7c9','#a9adb0','#d8d5cc']));bx3(t.trim,x,top+.45,z,.65,.45,.5,rr(),g);bx3(t.trim,x,top+.93,z,.4,.03,.35,0,C3('#4a4d55'));}}}
  }
  const wg=winGeo(),dg=doorGeo(),gg=new THREE.PlaneGeometry(1,1),winM=new THREE.MeshLambertMaterial({color:'#fff'});
  for(const t of TL){t.W.forEach((A,i)=>add(A,wallM[i],1,t.g));add(t.roof,roofM,1,t.g);add(t.trim,trimM2,0,t.g2);add(t.glass,glassMt,0,t.g2);add(t.sign,signM,0,t.g);inst(wg,winM,t.win,t);inst(gg,glassMt,t.gl,t);inst(dg,trimM2,t.dr,t);t.n=t.win.length;t.W=t.roof=t.trim=t.glass=t.sign=t.win=t.gl=t.dr=null;}
  const mm=[0,1,2,3,4,5].map(k=>new THREE.MeshLambertMaterial({map:muralTex(k)}));for(const [p,ry,w,hm,k] of mur){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,hm),mm[k]);m.position.set(...p);m.rotation.y=ry;G.add(m);}
  extras();
  // деревья
  const K=['palm1','palm2','tree1','tree2','bush'];for(const [k,x,z,s] of D.tr){if(x>1484||inBZ(x,z,k<4?1.2:.4))continue;if(Math.abs(x-gym.x)<15&&Math.abs(z-gym.z)<11)continue;if(x<726||x<PX1+3&&Math.abs(z-PZ)<PW+3)continue;folAdd(K[k],x,(h(x,z)||0)-(k<2?.22:.1)*s,z,rnd(0,6.28),s*(k<2?1.05:.8));if(k<4)addRect(x-.28,z-.28,x+.28,z+.28);}
  map();G.updateMatrixWorld(true);G.traverse(o=>{o.matrixAutoUpdate=false;});if(wheel)wheel.traverse(o=>{o.matrixAutoUpdate=true;});}
let LAF=null;
function pip(P,x,z){let c=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){const zi=P[i+1],zj=P[j+1];if((zi>z)!==(zj>z)&&x<(P[j]-P[i])*(z-zi)/(zj-zi)+P[i])c=!c;}return c;}
function text(t,w,hh,bg,fg,glow){const m=canvasTex(1024,Math.round(1024*hh/w),(x,W,H)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,W,H);}else x.clearRect(0,0,W,H);let f=H*.8;do{x.font=`bold ${f}px "Russo One",Rubik,sans-serif`;f-=4;}while(x.measureText(t).width>W*.93&&f>10);x.textAlign='center';x.textBaseline='middle';if(!bg){x.strokeStyle='#1b1c20';x.lineWidth=H*.09;x.lineJoin='round';x.strokeText(t,W/2,H*.53);}x.fillStyle=fg;x.fillText(t,W/2,H*.53);});m.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshBasicMaterial({map:m,transparent:!bg,alphaTest:bg?0:.4,side:THREE.DoubleSide}));}
function extras(){const A=mkA(),V=mkA(),w='#f1ede2';const trimM3=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});const put=(m,x,y,z,ry)=>{m.position.set(x,y,z);m.rotation.y=ry||0;G.add(m);return m;};
  // --- пирс
  {const R=mkA();for(let x=PX0;x<PX1;x+=4){const a=pierY(x),b=pierY(Math.min(PX1,x+4)),x2=Math.min(PX1,x+4);quad(R,[x,a,PZ+PW],[x2,b,PZ+PW],[x2,b,PZ-PW],[x,a,PZ-PW],[0,1,0],[PZ/4,x/4,PZ/4,x2/4,(PZ-24)/4,x2/4,(PZ-24)/4,x/4]);
      for(const s of [-1,1]){const z=PZ+s*PW;quad(V,[x,a-.6,z],[x2,b-.6,z],[x2,b,z],[x,a,z],[0,0,s],null,C3('#8a6a4c'));bx3(V,x,a+.55,z,.07,.55,.07,0,C3(w));for(const y of [1.05,.6])quad(V,[x,a+y-.05,z],[x2,b+y-.05,z],[x2,b+y+.05,z],[x,a+y+.05,z],[0,0,s],null,C3(w));}
      if(x%12===8&&x<806)for(const z of [-10,-3.5,3.5,10])bx3(V,x,(a-4)/2,PZ+z,.28,(a+4)/2,.28,0,C3('#6e5a45'));}
    add(R,RM('deck',{rx:1.6,ry:1.6,c:'#e6cdb4',r:.85}));for(let x=PX0;x<PX1;x+=14){addRect(x,PZ-PW-.4,Math.min(PX1,x+14),PZ-PW+.15);addRect(x,PZ+PW-.15,Math.min(PX1,x+14),PZ+PW+.4);}addRect(PX0-.6,PZ-PW,PX0,PZ+PW);quad(V,[PX0,2.6,PZ-PW],[PX0,2.6,PZ+PW],[PX0,4.3,PZ+PW],[PX0,4.3,PZ-PW],[-1,0,0],null,C3(w));
    // арка у входа
    for(const s of [-1,1])bx3(V,842,3.4,PZ+s*8.5,.3,3.3,.3,0,C3('#1d6fa5'));for(let k=0;k<16;k++){const a=k/16*Math.PI,b=(k+1)/16*Math.PI,f=q=>[-Math.cos(q)*8.5,6.5+Math.sin(q)*2.6];const [z0,y0]=f(a),[z1,y1]=f(b);quad(V,[842,y0-.25,PZ+z0],[842,y1-.25,PZ+z1],[842,y1+.25,PZ+z1],[842,y0+.25,PZ+z0],[1,0,0],null,C3('#1d6fa5'));}
    for(const s of [-1,1])addRect(841.6,PZ+s*8.5-.4,842.4,PZ+s*8.5+.4);const t=text('САНТА-МОНИКА · ПИРС',15,2.1,'#1d6fa5','#ffe8a3');put(t,842.1,7.4,PZ,Math.PI/2);
    // киоски
    [[770,-7.5,'#ef476f'],[755,7.5,'#ffd166'],[735,-7.5,'#06d6a0'],[715,7.5,'#118ab2'],[640,-7.5,'#f77f00'],[625,7.5,'#8338ec']].forEach(([x,z,c],i)=>{const y=pierY(x);bx3(V,x,y+1.4,PZ+z,2.4,1.4,1.9,0,C3(c));for(let e=0;e<8;e++)quad(V,[x-2.8+e*.7,y+2.7,PZ+z+(z>0?-3:3)],[x-2.1+e*.7,y+2.7,PZ+z+(z>0?-3:3)],[x-2.1+e*.7,y+3.3,PZ+z],[x-2.8+e*.7,y+3.3,PZ+z],[0,1,0],null,C3(e%2?c:'#fff8e8'));const s=text(['ХОТ-ДОГИ','ЧУРРОС','ЛИМОНАД','ТИР','СЛАДКАЯ ВАТА','СУВЕНИРЫ'][i],4,.8,'#1b1c20','#ffe8a3');put(s,x,y+3.6,PZ+z+(z>0?-2:2),z>0?Math.PI:0);addRect(x-2.5,PZ+z-2,x+2.5,PZ+z+2);});
    // колесо обозрения
    const Y=pierY(520),WX=500,HY=Y+16.5,R0=14.5,wh=new THREE.Group();wh.position.set(WX,HY,PZ);const wr=mkA();for(const o of [-1.2,1.2]){for(let k=0;k<48;k++){const a=k/48*6.2832,b=(k+1)/48*6.2832;for(const [r,t2] of [[R0,.18],[R0*.6,.1]])quad(wr,[o,Math.cos(a)*(r-t2),Math.sin(a)*(r-t2)],[o,Math.cos(b)*(r-t2),Math.sin(b)*(r-t2)],[o,Math.cos(b)*(r+t2),Math.sin(b)*(r+t2)],[o,Math.cos(a)*(r+t2),Math.sin(a)*(r+t2)],[1,0,0],null,C3(k%6<3?'#ffd166':'#ef476f'));}
      for(let k=0;k<20;k++){const a=k/20*6.2832,c=Math.cos(a),s=Math.sin(a);quad(wr,[o,-s*.07,c*.07],[o,s*.07,-c*.07],[o,c*R0+s*.07,s*R0-c*.07],[o,c*R0-s*.07,s*R0+c*.07],[1,0,0],null,C3('#f1faee'));}}
    add(wr,trimM3,1,wh);for(let k=0;k<20;k++){const a=k/20*6.2832,g=new THREE.Group();g.position.set(0,Math.cos(a)*R0,Math.sin(a)*R0);const C=mkA(),c=C3(['#e63946','#ffb703','#219ebc','#06d6a0','#8338ec'][k%5]);bx3(C,0,-1.9,0,.85,.45,.75,0,c);bx3(C,0,-.55,0,1,.08,.9,0,c);for(const x of [-.8,.8])for(const z of [-.7,.7])bx3(C,x,-1,z,.05,.5,.05,0,C3('#f1faee'));add(C,trimM3,1,g);wh.add(g);cabs.push(g);}G.add(wh);wheel=wh;
    for(const o of [-2.4,2.4])for(const s of [-1,1]){const Lh=HY-Y,a=.3;const L=new THREE.Mesh(new THREE.BoxGeometry(.45,Lh/Math.cos(a),.45),M('#e9ecef'));L.position.set(WX+o,Y+Lh/2,PZ+s*Lh*Math.tan(a)/2);L.rotation.x=s*a;L.castShadow=true;G.add(L);addRect(WX+o-.4,PZ+s*Lh*Math.tan(a)-.5,WX+o+.4,PZ+s*Lh*Math.tan(a)+.5);}
    // горки
    const pt=k=>{const a=k*6.2832,x=572+Math.cos(a)*42,z=PZ+Math.sin(a)*8.2,y=pierY(x)+4+3.6*Math.sin(a*2+.6)+2.6*Math.sin(a*3);return [x,Math.max(y,pierY(x)+1.4),z];};for(let k=0;k<120;k++){const p=pt(k/120),q=pt((k+1)/120),dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;for(const o of [-.55,.55]){for(const [oy,on] of [[.09,0],[0,.09]])quad(V,[p[0]+nx*(o-on),p[1]-oy,p[2]+nz*(o-on)],[q[0]+nx*(o-on),q[1]-oy,q[2]+nz*(o-on)],[q[0]+nx*(o+on),q[1]+oy,q[2]+nz*(o+on)],[p[0]+nx*(o+on),p[1]+oy,p[2]+nz*(o+on)],[0,1,0],null,C3('#ffd60a'));}
      quad(V,[p[0]-nx*.6,p[1],p[2]-nz*.6],[p[0]+nx*.6,p[1],p[2]+nz*.6],[p[0]+nx*.6+dx*.2,p[1],p[2]+nz*.6+dz*.2],[p[0]-nx*.6+dx*.2,p[1],p[2]-nz*.6+dz*.2],[0,1,0],null,C3('#e63946'));if(k%6===0){const y0=pierY(p[0]);bx3(V,p[0],(y0+p[1])/2,p[2],.1,(p[1]-y0)/2,.1,0,C3('#f1faee'));addRect(p[0]-.15,p[2]-.15,p[0]+.15,p[2]+.15);}}}
  // --- спасатели
  for(const z of [-400,-300,-130,20,240,360,470]){const x=coast(z)+42,y=.15;for(const [a,b] of [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]])bx3(V,x+a,y+1,z+b,.1,1.05,.1,0,C3('#c9b79a'));bx3(V,x,y+2.05,z,2.1,.08,1.9,0,C3('#c9b79a'));bx3(V,x+.1,y+3.2,z,1.35,1.1,1.3,0,C3('#8fc3d9'));for(const s of [-1,1])bx3(V,x+.1,y+3.45,z+s*1.31,.8,.45,.02,0,C3('#23343f'));bx3(V,x-1.26,y+3.45,z,.02,.45,.8,0,C3('#23343f'));quad(V,[x-2.3,y+4.2,z+2],[x+1.9,y+4.6,z+2],[x+1.9,y+4.6,z-2],[x-2.3,y+4.2,z-2],[0,1,0],null,C3('#e8eef0'));quad(V,[x+2.1,y+2.1,z-.6],[x+2.1,y+2.1,z+.6],[x+6,y,z+.6],[x+6,y,z-.6],[.45,.9,0],null,C3('#c9b79a'));addRect(x-2,z-1.9,x+2.1,z+1.9);bx3(V,x+.4,y+5.2,z-1.4,.03,.9,.03,0,C3('#eee'));quad(V,[x+.4,y+5.6,z-1.4],[x+1.3,y+5.6,z-1.4],[x+1.3,y+6.1,z-1.4],[x+.4,y+6.1,z-1.4],[0,0,1],null,C3('#ffd60a'));}
  // --- корты
  for(const [s,P] of D.pitch){let [a,b,c,d]=P,l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]);if(l2>l1){[a,b,c,d]=[b,c,d,a];[l1,l2]=[l2,l1];}const u=[(b[0]-a[0])/l1,(b[1]-a[1])/l1],v=[(c[0]-b[0])/l2,(c[1]-b[1])/l2],cx=(a[0]+c[0])/2,cz=(a[1]+c[1])/2,at=(p,q)=>[cx+u[0]*p+v[0]*q,cz+u[1]*p+v[1]*q],an=Math.atan2(u[1],u[0]);
    const slab=(p0,q0,p1,q1,col,y)=>{const A1=at(p0,q0),B=at(p1,q0),C=at(p1,q1),E=at(p0,q1);quad(V,[A1[0],y,A1[1]],[B[0],y,B[1]],[C[0],y,C[1]],[E[0],y,E[1]],[0,1,0],null,C3(col));},hl=l1/2,hw=l2/2,line=(p0,q0,p1,q1)=>slab(Math.min(p0,p1)-.05,Math.min(q0,q1)-.05,Math.max(p0,p1)+.05,Math.max(q0,q1)+.05,'#f4f1e6',.26);
    if(s==='beachvolleyball'){for(const e of [-1,1]){const p=at(0,e*hw*.8);bx3(V,p[0],1.35,p[1],.06,1.25,.06,0,C3('#ffd166'));addRect(p[0]-.12,p[1]-.12,p[0]+.12,p[1]+.12);}const n0=at(0,-hw*.8),n1=at(0,hw*.8);for(let k=0;k<6;k++){const y=1.55+k*.18;quad(V,[n0[0],y,n0[1]],[n1[0],y,n1[1]],[n1[0],y+.03,n1[1]],[n0[0],y+.03,n0[1]],[1,0,0],null,C3('#f4f1e6'));}for(let k=0;k<=16;k++){const p=[n0[0]+(n1[0]-n0[0])*k/16,n0[1]+(n1[1]-n0[1])*k/16];quad(V,[p[0]-.012,1.55,p[1]],[p[0]+.012,1.55,p[1]],[p[0]+.012,2.48,p[1]],[p[0]-.012,2.48,p[1]],[0,0,1],null,C3('#f4f1e6'));}continue;}
    slab(-hl,-hw,hl,hw,s==='basketball'?'#2f6690':s==='tennis'?'#3a7d5c':'#b5651d',.23);line(-hl+.4,-hw+.4,hl-.4,-hw+.4);line(-hl+.4,hw-.4,hl-.4,hw-.4);line(-hl+.4,-hw+.4,-hl+.4,hw-.4);line(hl-.4,-hw+.4,hl-.4,hw-.4);line(0,-hw+.4,0,hw-.4);
    if(s==='basketball')for(const e of [-1,1]){slab(e*(hl-3)-2.6,-1.9,e*(hl-3)+2.6,1.9,'#c1443c',.245);const p=at(e*(hl-.5),0),q=at(e*(hl-1.5),0);{const r=at(e*(hl-1.85),0);hoops.push({x:r[0],z:r[1],cx,cz});}bx3(V,p[0],2,p[1],.09,1.95,.09,0,C3('#3a3d44'));bx3(V,(p[0]+q[0])/2,3.6,(p[1]+q[1])/2,.5,.06,.06,an,C3('#3a3d44'));bx3(V,q[0],3.55,q[1],.03,.55,.9,an,C3('#f4f4f0'));for(let k=0;k<12;k++){const a1=k/12*6.283,a2=(k+1)/12*6.283,r0=at(e*(hl-1.85),0);quad(V,[r0[0]+Math.cos(a1)*.24,3.12,r0[1]+Math.sin(a1)*.24],[r0[0]+Math.cos(a2)*.24,3.12,r0[1]+Math.sin(a2)*.24],[r0[0]+Math.cos(a2)*.24,3.16,r0[1]+Math.sin(a2)*.24],[r0[0]+Math.cos(a1)*.24,3.16,r0[1]+Math.sin(a1)*.24],[0,0,1],null,C3('#ff7b00'));}addRect(p[0]-.15,p[1]-.15,p[0]+.15,p[1]+.15);}
    if(s==='tennis'){const p=at(0,0);bx3(V,p[0],.7,p[1],.02,.45,hw-.3,an,C3('#e9ecef'));for(let k=-hw+.3;k<hw;k+=3.8){const r=at(0,k);addRect(r[0]-.2,r[1]-.2,r[0]+.2,r[1]+.2);}}
    if(s==='american_handball'&&l1>6){const p=at(-hl,0);bx3(V,p[0],2.5,p[1],.12,2.4,hw,an,C3('#7fb7c9'));for(let k=-hw;k<=hw;k+=1){const r=at(-hl,k);addRect(r[0]-.3,r[1]-.5,r[0]+.3,r[1]+.5);}}}
  // --- качалка на пляже
  {const X=gym.x,Z=gym.z,y=.24;const fl=new THREE.Mesh(boxUV(new THREE.BoxGeometry(24,.12,16)),RM('stuc',{rx:1.2,ry:1.2,c:'#4a4f57',ns:.5}));fl.receiveShadow=true;put(fl,X,.19,Z);const bl=C3('#2f8fc4'),dk=C3('#24262c'),mt=C3('#b9bec4');
    const rail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/2),a=Math.atan2(z1-z0,x1-x0);for(let k=0;k<=n;k++)bx3(V,x0+(x1-x0)*k/n,.75,z0+(z1-z0)*k/n,.05,.55,.05,0,bl);for(const q of [1.28,.8,.4])bx3(V,(x0+x1)/2,q,(z0+z1)/2,L/2,.04,.04,a,bl);addRect(Math.min(x0,x1)-.15,Math.min(z0,z1)-.15,Math.max(x0,x1)+.15,Math.max(z0,z1)+.15);};
    rail(X-12,Z-8,X+12,Z-8);rail(X-12,Z+8,X+12,Z+8);rail(X-12,Z-8,X-12,Z+8);rail(X+12,Z-8,X+12,Z-2);rail(X+12,Z+2,X+12,Z+8);
    for(const s of [-1,1])bx3(V,X+12,2.6,Z+s*2.3,.15,2.4,.15,0,bl);put(text('MUSCLE BEACH',4.8,.95,'#2f8fc4','#fff'),X+12.18,4.6,Z,Math.PI/2);bx3(V,X+12,5.45,Z,.05,.05,3.4,0,mt);for(const s of [-1,1])for(const [o,r] of [[2.7,.55],[3,.42]])for(let k=0;k<14;k++){const a=k/14*6.283,b=(k+1)/14*6.283;quad(V,[X+12,5.45,Z+s*o],[X+12,5.45,Z+s*o],[X+12,5.45+Math.cos(b)*r,Z+s*o+Math.sin(b)*r*.35],[X+12,5.45+Math.cos(a)*r,Z+s*o+Math.sin(a)*r*.35],[1,0,0],null,dk);}
    gym.B=[];for(const [bx,bz] of [[-7,-3.6],[-2.5,-3.6],[2,-3.6]])gym.B.push(benchPress(V,X+bx,y,Z+bz));
    // турники и стойка с гантелями
    for(const bx of [-8,-5,-2,1]){bx3(V,X+bx,1.5,Z+5.5,.06,1.3,.06,0,bl);}bx3(V,X-3.5,2.75,Z+5.5,4.5,.04,.04,0,mt);addRect(X-8.2,Z+5.35,X+1.2,Z+5.65);for(const q of [.6,1.05])bx3(V,X+7,q,Z+6,2.2,.05,.3,0,dk);for(let k=0;k<8;k++)for(const q of [.75,1.2]){const x=X+5.1+k*.55;bx3(V,x,q,Z+6,.05,.05,.12,0,mt);for(const s of [-1,1])bx3(V,x,q,Z+6+s*.17,.1,.1,.06,0,dk);}addRect(X+4.7,Z+5.6,X+9.3,Z+6.4);}
  // --- вывеска VENICE над Виндворд-авеню
  {const X=1008,Z=-216.5;for(const s of [-1,1]){bx3(V,X,4.6,Z+s*8.4,.16,4.5,.16,0,C3('#c9ccd0'));addRect(X-.3,Z+s*8.4-.3,X+.3,Z+s*8.4+.3);}for(const y of [8.9,6.9])bx3(V,X,y,Z,.03,.03,8.4,0,C3('#5a5d63'));for(const e of [-1,1]){const t=put(text('VENICE',12.5,2.4,null,'#ffe9a8'),X+e*.06,7.9,Z,e*Math.PI/2);t.material.side=THREE.FrontSide;}const L=[];for(let k=0;k<34;k++)L.push([X,6.85,Z-8+k*.485]);const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,6,4),new THREE.MeshBasicMaterial({color:'#fff3b0'}),L.length),m=new THREE.Matrix4();L.forEach((p,i)=>{m.makeTranslation(...p);im.setMatrixAt(i,m);});im.frustumCulled=false;G.add(im);}
  // --- колоннада на Виндворд
  {const Q=mkA(),cc=C3('#f0e2c6'),c2=C3('#e2a07c');for(const [z,s] of [[-227.6,-1],[-206,1]])for(let x=884;x<1000;x+=4.6){if(flatD(x,z)<.3||flatD(x+4.6,z)<.3||solid(x,z)||solid(x+4.6,z))continue;for(let k=0;k<8;k++){const a=k/8*6.283,b=(k+1)/8*6.283,r=.2;quad(Q,[x+Math.cos(a)*r,.15,z+Math.sin(a)*r],[x+Math.cos(b)*r,.15,z+Math.sin(b)*r],[x+Math.cos(b)*r,3,z+Math.sin(b)*r],[x+Math.cos(a)*r,3,z+Math.sin(a)*r],[Math.cos(a),0,Math.sin(a)],null,cc);}bx3(Q,x,.3,z,.3,.15,.3,0,c2);bx3(Q,x,3.1,z,.32,.16,.32,0,c2);addRect(x-.25,z-.25,x+.25,z+.25);
      for(let k=0;k<8;k++){const f=t=>[x+.3+4*t,3.2+1.15*Math.sqrt(Math.max(0,1-Math.pow(2*t-1,2)))],[a,b]=f(k/8),[c,d]=f((k+1)/8);for(const o of [-.18,.18])quad(Q,[a,b,z+o],[c,d,z+o],[c,4.7,z+o],[a,4.7,z+o],[0,0,Math.sign(o)],null,cc);quad(Q,[a,b,z-.18],[c,d,z-.18],[c,d,z+.18],[a,b,z+.18],[0,-1,0],null,c2);}bx3(Q,x+2.3,4.75,z,2.3,.1,.3,0,c2);}add(Q,trimM3,1);}
  // --- столбы и провода в переулках
  {const Q=mkA(),L=[];for(const P0 of D.pol){const P=P0.filter(p=>p[0]<1484&&!inBZ(p[0],p[1],.4));P.forEach(([x,z],i)=>{const q=P[i+1]||P[i-1],a=Math.atan2(q[1]-z,q[0]-x)+Math.PI/2;bx3(Q,x,5,z,.13,5,.13,.3,C3('#6b5844'));for(const [y,l] of [[9.4,1.25],[8.5,.9]])bx3(Q,x,y,z,l,.07,.07,a,C3('#5c4a39'));if(i%2===0)bx3(Q,x+.4,7.6,z,.28,.45,.28,0,C3('#9aa0a6'));addRect(x-.18,z-.18,x+.18,z+.18);const n=P[i+1];if(n){const b=Math.atan2(n[1]-z,n[0]-x)+Math.PI/2;for(const [y,o] of [[9.5,-1.1],[9.5,0],[9.5,1.1],[8.6,-.7],[8.6,.7]]){let pr=null;for(let k=0;k<=6;k++){const t=k/6,c=[x+(n[0]-x)*t+Math.cos(b)*o,y-3.2*t*(1-t)*.9,z+(n[1]-z)*t+Math.sin(b)*o];if(pr)L.push(...pr,...c);pr=c;}}}});}
    add(Q,trimM3,1);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));G.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#2b2d33'})));}
  // --- края района: забор и эстакада
  {const wt=canvasTex(512,64,(x)=>{x.fillStyle='#b9b4aa';x.fillRect(0,0,512,64);for(let k=0;k<8;k++){x.fillStyle='#0002';x.fillRect(k*64,0,2,64);}['#ff006e','#3a86ff','#ffbe0b','#06d6a0'].forEach((c,k)=>{x.strokeStyle=c;x.lineWidth=7;x.lineCap='round';x.beginPath();for(let q=0;q<9;q++)x.lineTo(30+k*125+q*9,20+((q*37+k*11)%28));x.stroke();});});wt.wrapS=THREE.RepeatWrapping;const wm=new THREE.MeshLambertMaterial({map:wt}),Q=mkA();const wl=(x0,z0,x1,z1,nx,nz)=>{const L=Math.hypot(x1-x0,z1-z0)/24;quad(Q,[x0,0,z0],[x1,0,z1],[x1,3,z1],[x0,3,z0],[nx,0,nz],[0,0,L,0,L,1,0,1]);};
    wl(BX-6,Z0+.6,X1,Z0+.6,0,1);wl(X1,Z1-.6,BX-6,Z1-.6,0,-1);for(const [a,b] of [[Z0,-428],[-413.5,13],[26.5,Z1]])wl(X1-.6,a,X1-.6,b,-1,0);add(Q,wm,1);
    const E=mkA(),gc=C3('#a8a49b');for(let z=Z0;z<Z1;z+=30){if(Math.abs(z-19.7)<8||Math.abs(z+420.7)<8)continue;bx3(E,1494,3.6,z,1,3.6,1.6,0,gc);addRect(1493,z-1.6,1495,z+1.6);}bx3(E,1494,7.8,0,8,.7,Z1+60,0,gc);bx3(E,1486.2,9,0,.15,.6,Z1+60,0,gc);bx3(E,1501.8,9,0,.15,.6,Z1+60,0,gc);add(E,trimM3,1);const s=text('← ЛЕС     АЭРОПОРТ →',14,2.4,'#1b6b3c','#fff');put(s,1485.9,11.4,-20,-Math.PI/2);}
  add(A,trimM3,1);add(V,trimM3,1);}
// скамья для жима: возвращает место, где ложиться
function benchPress(V,x,y,z){const dk=C3('#24262c'),mt=C3('#b9bec4'),rd=C3('#b3261e');bx3(V,x,y+.42,z,.16,.05,.62,0,rd);for(const o of [-.5,.5])bx3(V,x,y+.2,z+o,.14,.2,.04,0,dk);for(const s of [-1,1]){bx3(V,x+s*.58,y+.55,z-.55,.04,.55,.04,0,dk);bx3(V,x+s*.58,y+.03,z-.45,.05,.03,.35,0,dk);}addRect(x-.35,z-.65,x+.35,z+.65);
  const b=new THREE.Group(),B=mkA();bx3(B,0,0,0,1.05,.016,.016,0,mt);for(const s of [-1,1])for(const [o,r] of [[.78,.22],[.84,.22],[.9,.16]])for(let k=0;k<12;k++){const a=k/12*6.283,c=(k+1)/12*6.283;for(const e of [-.025,.025])quad(B,[s*o+e,0,0],[s*o+e,0,0],[s*o+e,Math.cos(c)*r,Math.sin(c)*r],[s*o+e,Math.cos(a)*r,Math.sin(a)*r],[Math.sign(e),0,0],null,dk);quad(B,[s*o-.025,Math.cos(a)*r,Math.sin(a)*r],[s*o+.025,Math.cos(a)*r,Math.sin(a)*r],[s*o+.025,Math.cos(c)*r,Math.sin(c)*r],[s*o-.025,Math.cos(c)*r,Math.sin(c)*r],[0,Math.cos(a),Math.sin(a)],null,dk);}
  add(B,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),1,b);b.position.set(x,y+1.12,z-.5);scene.add(b);return {x,y,z,bar:b,by:y+1.12,bz:z-.5};}
// --- карта
let MC=null;function map(){const c=document.createElement('canvas');c.width=2500;c.height=1200;const x=c.getContext('2d');x.fillStyle='#2f9bd6';x.fillRect(0,0,2500,1200);const im=new Image();im.onload=()=>{const O=600;x.save();x.beginPath();x.rect(O+500,0,1000,1200);x.clip();x.drawImage(im,O+350,0);x.restore();mapHills(x);mapPlaces(x);
    x.fillStyle='#9c6b43';x.fillRect(O+PX0,O+PZ-PW,PX1-PX0,PW*2);x.strokeStyle='#ffd166';x.lineWidth=3;x.beginPath();x.arc(O+500,O+PZ,8,0,7);x.stroke();x.fillStyle='#b7b3aa';x.fillRect(O+SKX-25,O+SKZ-15,50,30);x.fillStyle='#8d8a84';x.beginPath();x.arc(O+SKX-12,O+SKZ,9,0,7);x.fill();x.fillStyle='#2f8fc4';x.fillRect(O+gym.x-12,O+gym.z-8,24,16);
    x.font='bold 18px sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='#0008';for(const [t,a,b] of [['Венис-Бич',760,-250],['Пирс Санта-Моника',640,-440],['Скейтпарк',770,-212],['Качалка',800,-22],['Каналы',1210,380],['Виндворд',1130,-222],['Эббот-Кинни',1390,-300],['Порт',1447,240],['Лес и холмы',1650,-30],['Старый парк',1108,-432]]){x.strokeText(t,O+a,O+b);x.fillStyle='#fff';x.fillText(t,O+a,O+b);}};im.src=D.map;mapBase=c;if(!MC){MC=1;GLBACK.push(map);
  const chk=()=>{if(document.hidden)return;try{if(!mapBase.getContext('2d').getImageData(1,1,1,1).data[3])map();}catch(e){}};
  document.addEventListener('visibilitychange',chk);addEventListener('pageshow',chk);}}
renderer.domElement.addEventListener('webglcontextrestored',()=>{for(const f of GLBACK)try{f();}catch(e){console.error(e);}try{for(const k in FOL.K)FOL.K[k].shot.r();}catch(e){console.error(e);}});
// --- видимость: дальние кварталы прячем
function upd(){const cx=camera.position.x,cz=camera.position.z;tT-=dt;if(tT<=0){tT=.25;const near=cx<2200;G.visible=near;
    if(near)for(const t of TL){const d=Math.hypot(Math.max(0,Math.abs(t.x-cx)-TS/2),Math.max(0,Math.abs(t.z-cz)-TS/2));t.g.visible=d<345;t.g2.visible=d<(isTouch?95:150);}}
  if(G.visible){if(wheel&&cx<900){wheel.rotation.x+=dt*WHS.v;for(const c of cabs)c.rotation.x=-wheel.rotation.x;}if(LAF){LAF.position.x=Math.sin(performance.now()/1500)*.9;LAF.updateMatrix();}}}
// --- улицы для машин и людей
D.ce=D.ce.filter(([a,b])=>Math.min(D.cn[a][0],D.cn[b][0])>740);D.cn[3][0]=1092.5;D.sp=D.sp.filter(s=>!inBZ(s[0],s[1],1.5));
const cn=D.cn.map(p=>new V3(p[0],0,p[1])),adj=cn.map(()=>[]),wd=new Map();for(const [a,b,w] of D.ce){adj[a].push(b);adj[b].push(a);wd.set(Math.min(a,b)*999+Math.max(a,b),w);}
const live=cn.map((p,i)=>i).filter(i=>adj[i].length);
const np=n=>cn[n[1]].clone(),nb=n=>adj[n[1]].map(k=>['L',k]);
const nearN=p=>{let b=0,d=1e9;for(const i of live){const e=(cn[i].x-p.x)**2+(cn[i].z-p.z)**2;if(e<d){d=e;b=i;}}return ['L',b];};
function lane(a,b,end){const A=nodeP(a),B=nodeP(b),L=A.distanceTo(B)||1,ux=(B.x-A.x)/L,uz=(B.z-A.z)/L,w=wd.get(Math.min(a[1],b[1])*999+Math.max(a[1],b[1]))||5,o=w<=5?1.5:w<6?2.1:2.7,k=Math.min(9,L*.35);const P=end?B:A,s=end?-1:1;return new V3(P.x-uz*o+ux*k*s,0,P.z+ux*o+uz*k*s);}
function traffic(near){for(let k=0;k<40;k++){const i=pick(live),d=d2(cn[i],near);if(d<80||d>210)continue;const n=['L',i],to=pick(nb(n));let t=pickType();for(let q=0;q<9&&(t==='bus'||t==='truck');q++)t=pickType();const c=addCar(t,null,0,0,0,'traffic');setupTraffic(c,n,to,rnd(.1,.9));c.driver=true;return c;}return null;}
function spot(a,b){for(let k=0;k<60;k++){const s=pick(D.sp),p=new V3(s[0],0,s[1]),d=d2(p,WP);if(d<a||d>b||cars.some(c=>d2(c.g.position,p)<5.5))continue;return {p,h:s[2]};}return null;}
const pn=D.pn,pa=pn.map(()=>[]);for(const [a,b] of D.pe){const A=pn[a],B=pn[b];if([0,.2,.4,.6,.8,1].some(t=>inBuild(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t)))continue;pa[a].push(b);pa[b].push(a);}const pl=pn.map((p,i)=>i).filter(i=>pa[i].length);
const pt=(p,i)=>new V3(pn[i][0]+(p.jx||0),0,pn[i][1]+(p.jz||0));
function ped(p,near,lo,hi){let i=0,k=0;do{i=pick(pl);k++;}while(k<90&&(Math.hypot(pn[i][0]-near.x,pn[i][1]-near.z)>(hi||130)||Math.hypot(pn[i][0]-near.x,pn[i][1]-near.z)<(lo||35)));
  p.jx=rnd(-.8,.8);p.jz=rnd(-.8,.8);const j=pick(pa[i]),A=pt(p,i),B=pt(p,j);p.lp=[i,j];p.g.position.lerpVectors(A,B,Math.random());pushOut(p.g.position,.4);p.tgt=B;p.state='walk';p.ko=p.dead=false;p.downT=0;p.hp=p.max;p.g.rotation.x=0;p.g.position.y=footY(p.g.position.x,p.g.position.z);p.g.visible=true;setIcon(p,null);p.walkSpd=rnd(1.2,1.8);}
function pedLater(p){const P=p.g.position;let b=0,d=1e9;pl.forEach(i=>{const q=pn[i],e=Math.hypot(q[0]-P.x,q[1]-P.z);if(e<d){d=e;b=i;}});p.jx=p.jz=0;p.lp=[b,b];p.tgt=pt(p,b);p.walkSpd=1.5;}
function pedStep(p){const d=moveTo(p,p.tgt.x,p.tgt.z,p.walkSpd||1.5);p.stk=p.spd<.2?(p.stk||0)+dt:0;if(d<.6||p.stk>3){p.stk=0;if(Math.random()<.2){p.idleT=rnd(2.5,6);p.act=pick(['phone','look','stretch','phone','wave']);}const [a,b]=p.lp,o=pa[b].filter(k=>k!==a),n=d<.6?(o.length?pick(o):a===b?pick(pa[b]):a):a;p.lp=[b,n];p.tgt=pt(p,n);}}
// --- маршрут на карте через оба города
const key=n=>n[0]+'_'+n[1];
function proj(p){let best=null,bd=1e9;D.ce.forEach(([a,b])=>{const A=cn[a],B=cn[b],vx=B.x-A.x,vz=B.z-A.z,t=clamp(((p.x-A.x)*vx+(p.z-A.z)*vz)/(vx*vx+vz*vz),0,1),x=A.x+vx*t,z=A.z+vz*t,d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best={pt:new V3(x,0,z),a:['L',a],b:['L',b]};}});return best;}
function route(from,to){const F=roadProj(from),T=roadProj(to);if(key(F.a)===key(T.a)&&key(F.b)===key(T.b))return [from.clone(),F.pt,T.pt,to.clone()];
  const dist={},prev={},done={},Q=[];for(const n of [T.a,T.b]){dist[key(n)]=d2(nodeP(n),T.pt);Q.push(n);}
  while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(dist[key(Q[i])]<dist[key(Q[bi])])bi=i;const n=Q.splice(bi,1)[0],k=key(n);if(done[k])continue;done[k]=1;const P=nodeP(n);for(const m of nbrs(n)){const q=key(m),d=dist[k]+d2(P,nodeP(m));if(dist[q]==null||d<dist[q]-.01){dist[q]=d;prev[q]=n;Q.push(m);}}}
  let cur=null,bs=1e9;for(const n of [F.a,F.b]){const v=d2(nodeP(n),F.pt)+(dist[key(n)]==null?1e8:dist[key(n)]);if(v<bs){bs=v;cur=n;}}const pts=[from.clone(),F.pt];for(let g=0;g<120&&cur;g++){pts.push(nodeP(cur));cur=prev[key(cur)];}pts.push(T.pt,to.clone());return pts;}
function next(P,tg){const r=route(P,tg);for(let i=2;i<r.length-1;i++)if(d2(r[i],P)>7)return r[i];return tg;}
return{next,h,build,upd,np,nb,edges:D.ce,live,nearN,lane,traffic,spot,ped,pedLater,pedStep,proj,route,pip,polyRect,coast,flatD,pierY,skateY,gym,benchPress,TL,cn,pn,hoops,get wheel(){return wheel;},cabs,get ws(){return WHS.v;},set ws(v){WHS.v=v;},get G(){return G;}};})();
LAXR=LAX;

function palmGeos(){const tr=new THREE.CylinderGeometry(0.17,0.32,9,7,9).translate(0,4.5,0);const p=tr.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+0.022*y*y);}tr.computeVertexNormals();
  const top=new V3(0.022*81,9,0);const leaves=[];
  for(let k=0;k<8;k++){const pos=[];const S=6;for(let s=0;s<S;s++){const a=s/S,b=(s+1)/S;const L0=a*5,L1=b*5;const h0=0.55*L0-0.13*L0*L0,h1=0.55*L1-0.13*L1*L1;const w0=0.6*Math.sin(Math.PI*a)+0.06,w1=0.6*Math.sin(Math.PI*b)+0.06;
      pos.push(L0,h0,-w0, L1,h1,-w1, L1,h1+0.15,0,  L0,h0,-w0, L1,h1+0.15,0, L0,h0+0.15,0,  L0,h0+0.15,0, L1,h1+0.15,0, L1,h1,w1,  L0,h0+0.15,0, L1,h1,w1, L0,h0,w0);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.rotateZ(rnd(-0.15,0.2));g.rotateY(k*Math.PI*2/8+rnd(-.2,.2));g.translate(top.x,top.y,top.z);leaves.push(g);}
  leaves.push(new THREE.IcosahedronGeometry(0.5,0).translate(top.x,top.y-0.2,0));
  return [tr,mergeG(leaves)];}

let RMAT=null;
function buildRamps(){for(const r of RAMPS)buildRamp(r);}
function buildRamp(r){if(!RMAT){
  const chevT=canvasTex(64,128,(x)=>{x.fillStyle='#e85d04';x.fillRect(0,0,64,128);x.fillStyle='#ffd166';for(let k=-1;k<5;k++){x.beginPath();x.moveTo(0,k*32+16);x.lineTo(32,k*32);x.lineTo(64,k*32+16);x.lineTo(64,k*32+28);x.lineTo(32,k*32+12);x.lineTo(0,k*32+28);x.fill();}
    x.fillStyle='#ffffff';x.fillRect(0,0,4,128);x.fillRect(60,0,4,128);});chevT.wrapT=THREE.RepeatWrapping;
  const sideM=M('#6c757d'),frameM=M('#3d405b');
RMAT={chevT,sideM,frameM};}
  const {chevT,sideM,frameM}=RMAT;
let y0=-1e9;const sh=Math.sin(r.h),ch=Math.cos(r.h);
    for(const u of [0,r.len*0.5,r.len])for(const v of [-r.w/2,0,r.w/2])y0=Math.max(y0,groundY(r.x+sh*u+ch*v,r.z+ch*u-sh*v));
    r.y0=y0;
    const g=new THREE.Group();g.position.set(r.x,y0,r.z);g.rotation.y=r.h;
    const sp=new THREE.Shape();sp.moveTo(0,-3);sp.lineTo(0,0.02);sp.lineTo(r.len,r.top);sp.lineTo(r.len,-3);sp.lineTo(0,-3);
    const eg=new THREE.ExtrudeGeometry(sp,{depth:r.w,bevelEnabled:false});eg.translate(0,0,-r.w/2);eg.rotateY(-Math.PI/2);
    const body=new THREE.Mesh(eg,sideM);body.castShadow=body.receiveShadow=true;g.add(body);
    const Ls=Math.hypot(r.len,r.top);const tg=new THREE.PlaneGeometry(r.w-0.1,Ls);tg.rotateX(-Math.PI/2);chevT.repeat.set(1,Ls/6);
    const top=new THREE.Mesh(tg,new THREE.MeshLambertMaterial({map:chevT}));top.position.set(0,r.top/2+0.04,r.len/2);top.rotation.x=-Math.atan2(r.top,r.len);top.receiveShadow=true;g.add(top);
    for(const sd of [-1,1]){const rail=new THREE.Mesh(new THREE.BoxGeometry(0.18,0.35,Ls),frameM);rail.position.set(sd*(r.w/2+0.05),r.top/2+0.2,r.len/2);rail.rotation.x=-Math.atan2(r.top,r.len);g.add(rail);
      const post=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.08,2.2,6),frameM);post.position.set(sd*(r.w/2+0.4),r.top+1.1,r.len-0.2);g.add(post);
      const fl=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.6),new THREE.MeshBasicMaterial({color:sd<0?'#e63946':'#ffd166',side:THREE.DoubleSide}));fl.position.set(sd*(r.w/2+0.4)+sd*0.45,r.top+1.9,r.len-0.2);fl.rotation.y=Math.PI/2;g.add(fl);
      const cone=new THREE.Mesh(new THREE.ConeGeometry(0.3,0.8,10),M('#f77f00'));cone.position.set(sd*(r.w/2+0.8),0.4,-1.5);g.add(cone);}
    scene.add(g);}

// ---------- INTERIORS ----------
const INT={},intRects=[],DOORS=[],SPR=[];const shopGlassM=new THREE.MeshPhongMaterial({color:'#a9d6f5',transparent:true,opacity:0.28,shininess:120,specular:'#fff',depthWrite:false,envMap,combine:THREE.MixOperation,reflectivity:0.3});const doorFrameM=new THREE.MeshPhongMaterial({color:'#2b2d31',shininess:60});
function roomAt(P){for(const id in INT){const I=INT[id];if(Math.abs(P.x-I.o.x)<11.4&&Math.abs(P.z-I.o.z)<8.6||inWing(I,P))return id;}return null;}
// ---- двери: створка на петлях, толкается телом, доводчик тянет её закрыться ----
let _dm=null;
function doorMats(){return _dm||(_dm={al:new THREE.MeshPhongMaterial({color:'#3a3e45',shininess:80,specular:'#8a929c',envMap,combine:THREE.MixOperation,reflectivity:.16}),st:new THREE.MeshPhongMaterial({color:'#c9ced4',shininess:140,specular:'#fff',envMap,combine:THREE.MixOperation,reflectivity:.38}),rub:M('#15171a'),
  steel:new THREE.MeshPhongMaterial({color:'#5d666e',shininess:35,specular:'#777'}),wood:woodM('#7a4a2b'),dark:new THREE.MeshBasicMaterial({color:'#07080a'}),push:new THREE.MeshLambertMaterial({map:doorPlate(),transparent:true})});}
function doorPlate(){const c=document.createElement('canvas');c.width=128;c.height=48;const x=c.getContext('2d');x.fillStyle='#1d3557';x.beginPath();x.roundRect?x.roundRect(2,2,124,44,8):x.rect(2,2,124,44);x.fill();x.fillStyle='#fff';x.font='bold 22px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('ТОЛКАЙ',64,25);const t=new THREE.CanvasTexture(c);return t;}
// полотно двери: петля в нуле, полотно уходит в сторону dir по x. kind: glass стекло в алюминии, steel железная, wood деревянная
function doorLeaf(pv,dir,L,H,kind){const m=doorMats(),y0=.02,G=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(dir*x,y,z);return g;},cyl=(r,h,x,y,z,ax)=>{const g=new THREE.CylinderGeometry(r,r,h,10);if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);g.translate(dir*x,y,z);return g;};
  const add=(list,mt,sh)=>{const x=new THREE.Mesh(mergeG(list),mt);x.castShadow=!!sh;x.receiveShadow=true;pv.add(x);return x;},T=.055,st=[],rb=[];
  if(kind==='glass'){const w=.095;add([G(w,H,T,w/2,y0+H/2,0),G(w,H,T,L-w/2,y0+H/2,0),G(L-2*w,.12,T,L/2,y0+H-.06,0),G(L-2*w,.27,T,L/2,y0+.135,0),G(L-2*w,.05,T,L/2,y0+1.02,0)],m.al,1);
    const gl=new THREE.Mesh(new THREE.BoxGeometry(L-2*w+.02,H-.38,.014),shopGlassM);gl.position.set(dir*L/2,y0+.27+(H-.38)/2,0);gl.renderOrder=2;pv.add(gl);
    rb.push(G(L-2*w,.016,T+.01,L/2,y0+.28,0),G(L-2*w,.016,T+.01,L/2,y0+H-.125,0),G(.016,H-.38,T+.01,w,y0+.27+(H-.38)/2,0),G(.016,H-.38,T+.01,L-w,y0+.27+(H-.38)/2,0));
    for(const s of [-1,1]){st.push(cyl(.017,.95,L-.17,1.18,s*.085),cyl(.011,.07,L-.17,.8,s*.05,'z'),cyl(.011,.07,L-.17,1.56,s*.05,'z'));const p=new THREE.Mesh(new THREE.PlaneGeometry(.3,.115),m.push);p.position.set(dir*(L*.5),1.62,s*.012);if(s<0)p.rotation.y=Math.PI;p.renderOrder=3;pv.add(p);}
  }else{const b=kind==='steel'?m.steel:m.wood,q=[G(L,H,.05,L/2,y0+H/2,0)];
    if(kind==='steel'){for(const s of [-1,1])q.push(G(L-.16,.05,.012,L/2,y0+.2,s*.03),G(L-.16,.05,.012,L/2,y0+H-.2,s*.03),G(.05,H-.4,.012,.1,y0+H/2,s*.03),G(.05,H-.4,.012,L-.1,y0+H/2,s*.03),G(L-.3,.05,.012,L/2,y0+H*.55,s*.03));for(const s of [-1,1])st.push(G(L-.12,.22,.006,L/2,.16,s*.029));}
    else for(const s of [-1,1])for(const [y,h] of [[H*.27,H*.36],[H*.72,H*.4]])q.push(G(L-.3,h,.014,L/2,y0+y,s*.028),G(L-.42,h-.12,.012,L/2,y0+y,s*.036));
    add(q,b,1);for(const s of [-1,1])st.push(cyl(.028,.012,L-.1,1.05,s*.032,'z'),cyl(.011,.05,L-.1,1.05,s*.055,'z'),cyl(.011,.13,L-.16,1.05,s*.08,'x'),cyl(.014,.01,L-.1,.93,s*.03,'z'));}
  for(const y of [.28,H*.5,H-.25])st.push(cyl(.016,.11,-.004,y,.034));// петли
  st.push(G(.26,.055,.05,.2,y0+H-.09,.055),G(.3,.012,.018,.34,y0+H-.05,.075));// доводчик
  add(st,m.st);if(rb.length)add(rb,m.rub);}
// отдельная дверь в стене: коробка, тёмный проём, створки. ry: куда смотрит фасад
function wallDoor(x,z,ry,o){const y=o.y!=null?o.y:footY(x+Math.sin(ry)*.8,z+Math.cos(ry)*.8),g=new THREE.Group(),m=doorMats(),W=o.w,H=o.h||2.35,fr=o.kind==='wood'?m.wood:m.steel,B=(w,h,d,px,py,pz,mt)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);q.position.set(px,py,pz);q.castShadow=q.receiveShadow=true;g.add(q);return q;};
  g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);const hole=new THREE.Mesh(new THREE.PlaneGeometry(W,H),m.dark);hole.position.set(0,H/2,.02);g.add(hole);
  B(.12,H+.12,.2,-W/2-.06,H/2+.06,.05,fr);B(.12,H+.12,.2,W/2+.06,H/2+.06,.05,fr);B(W+.24,.12,.2,0,H+.06,.05,fr);B(W+.1,.04,.3,0,.02,.1,m.rub);
  const lamp=B(.34,.1,.14,0,H+.28,.1,new THREE.MeshBasicMaterial({color:'#ffe9b0'}));lamp.castShadow=false;
  const piv=[],L=o.dbl?W/2-.01:W-.02;for(const s of o.dbl?[-1,1]:[1]){const pv=new THREE.Group();pv.position.set(s*W/2,0,.1);g.add(pv);doorLeaf(pv,-s,L,H-.03,o.kind);piv.push([pv,s]);}
  const D={x,z,ry,piv,id:o.id||'',len:L,hx:W/2,oz:.1,lim:[0,1.75],wall:1};DOORS.push(D);return D;}
let _dt=0;
function doorBody(d,P,isP,vx,vz){if(d.lk)return 0;const c=Math.cos(d.ry||0),s=Math.sin(d.ry||0),rx=P.x-d.x,rz=P.z-d.z,bx=rx*c-rz*s,bz=rx*s+rz*c-(d.oz||0),r=.34;let hit=0;
  for(const q of d.piv){const sx=q[1],hx=q[3]!=null?q[3]:sx*d.hx,u=-(bx-hx)*sx,v=bz,L=d.len,ro=Math.hypot(u,v);if(ro<r*.7||ro>L+r)continue;const a=q.a,t=u*Math.cos(a)+v*Math.sin(a),e=v*Math.cos(a)-u*Math.sin(a);if(t<.04||t>L+.12||Math.abs(e)>=r)continue;
    // с какой стороны подошёл, в ту и толкает
    const ph=Math.atan2(v,u),k=Math.asin(Math.min(1,r/ro));const sd=q.sd&&now-q.sdT<.25?q.sd:e>=0?1:-1;q.sd=sd;q.sdT=now;let na=ph-sd*k;const lo=d.lim?d.lim[0]:-1.75,hi=d.lim?d.lim[1]:1.75;na=clamp(na,lo,hi);const da=clamp(na-a,-7*dt,7*dt);
    if(Math.abs(da)>1e-4){if(Math.abs(a)<.05&&now>(q.snd||0)){q.snd=now+.6;if(d2(ppos,d)<22)doorSound(1,d);}q.a+=da;q.w=clamp(da/Math.max(dt,.004),-4,4)*.55;q.held=now;hit=Math.max(hit,Math.min(1,Math.abs(da)/dt/1.2+.25));}}
  return hit;}
function doorSound(open,d){const v=clamp(1.2-d2(ppos,d)/18,.1,1);if(open){noise(.05,700,.05*v);beep(d.wall?120:190,.09,'triangle',.018*v);if(!d.wall&&d.id&&!/_b$/.test(d.id))setTimeout(()=>{beep(1568,.16,'sine',.02*v);beep(1244,.24,'sine',.018*v,.13);},90);}else{noise(.07,260,.16*v);noise(.03,1500,.05*v);}}
function updDoors(){player.push=(player.push||0)*Math.exp(-dt*9);for(const d of DOORS){if(d.len==null){d.len=d.piv.length>1?1.74:1.55;d.hx=d.piv.length>1?1.8:.8;for(const q of d.piv)q[3]=q[0].position.x-d.x;}
    const far=Math.abs(d.x-ppos.x)>60||Math.abs(d.z-ppos.z)>60;let mv=0;for(const q of d.piv){if(q.a==null){q.a=0;q.w=0;}if(q.a||q.w||d.holdT>now)mv=1;}if(far&&!mv)continue;
    // доводчик: пружина держит дверь закрытой, у самого косяка притягивает сильнее
    for(const q of d.piv){if(q.a||q.w||d.holdT>now){const a0=q.a,n=2,h=dt/n;for(let i=0;i<n;i++){q.w+=(d.holdT>now?(1.45-q.a)*22-8*q.w:-(13+(Math.abs(q.a)<.22?16:0))*q.a-5.2*q.w)*h;q.a+=q.w*h;}if(d.lim&&(q.a<d.lim[0]||q.a>d.lim[1])){q.a=clamp(q.a,...d.lim);q.w*=-.18;}
        if(a0*q.a<=0&&Math.abs(q.w)>.25&&now>(q.cl||0)&&now-(q.held||0)>.15){q.cl=now+.8;if(d2(ppos,d)<22)doorSound(0,d);}if(Math.abs(q.a)<.004&&Math.abs(q.w)<.03)q.a=q.w=0;}}
    if(!far){if(!player.car&&player.g.visible&&!ADM.fly&&d2(ppos,d)<3.4){const h=doorBody(d,ppos,1);if(h)player.push=Math.max(player.push||0,h);}
      for(const p of people)if(!p.ko&&p.g.visible&&!p.inCar&&d2(p.g.position,d)<3.4){const h=doorBody(d,p.g.position);if(h)p.g.userData.push=h;}}
    d.open=Math.max(...d.piv.map(q=>Math.abs(q.a)))/1.4;for(const q of d.piv)q[0].rotation.y=q[1]*q.a;}
  player.g.userData.push=player.push;}
// выход из двери: человек начинает за порогом, толкает створку и идёт к своей точке. k: очередь
function walkOut(p,D,x,z,spd,fx,fz,k){const s=Math.sin(D.ry||0),c=Math.cos(D.ry||0),P=p.g.position,b=-.75-(k||0)*1.05;P.set(D.x+s*b,footY(D.x+s*.9,D.z+c*.9),D.z+c*b);if(INT.pizza&&D===SDOOR.kitchen)P.y=.29;p.g.rotation.y=D.ry||0;p.g.visible=true;p.cutGo={x:D.x+s*1.1,z:D.z+c*1.1,spd,full:1,next:{x,z,spd,full:1,aim:p.kind==='enemy',face:fx!=null?{x:fx,z:fz}:null}};}
function walkBack(p,D,spd){const s=Math.sin(D.ry||0),c=Math.cos(D.ry||0);D.holdT=now+2.4;p.cutGo={x:D.x+s*1.1,z:D.z+c*1.1,spd,full:1,next:{x:D.x-s*1.6,z:D.z-c*1.6,spd,full:1}};}
const SDOOR={};
// дверь дома рядом с точкой миссии: ищем стену в сторону (dx,dz)
function streetDoor(k,pos,dx,dz){if(SDOOR[k])return SDOOR[k];let t=99,o=0;for(let q=0;q<=11;q+=.5)for(const e of q?[q,-q]:[0]){let r=0;while(r<13&&!solid(pos.x+dx*r+dz*e,pos.z+dz*r+dx*e))r+=.05;let flat=1;for(const j of [-.8,.8])if(!solid(pos.x+dx*(r+.1)+dz*(e+j),pos.z+dz*(r+.1)+dx*(e+j))||solid(pos.x+dx*(r-.15)+dz*(e+j),pos.z+dz*(r-.15)+dx*(e+j)))flat=0;if(r>1.5&&r<13&&flat&&r+q*.8<t+Math.abs(o)*.8){t=r;o=e;}}if(t>20){t=5;o=0;}
  pos={x:pos.x+dz*o,z:pos.z+dx*o};return SDOOR[k]=wallDoor(pos.x+dx*(t-.08),pos.z+dz*(t-.08),Math.atan2(-dx,-dz),{w:1.05,h:2.3,kind:k==='truck'?'steel':'wood'});}
function baseDoor(){return SDOOR.base||(SDOOR.base=wallDoor(SP.base.px,SP.base.pz-3.98,0,{w:3,h:2.9,dbl:1,kind:'steel'}));}
function kitchenDoor(){const o=INT.pizza.o;return SDOOR.kitchen||(SDOOR.kitchen=wallDoor(o.x-2.6,o.z-7.93,0,{w:1,h:2.3,kind:'wood',y:.29}));}
// ===== detailed convenience store interior =====
let SHT=null;
function shopTex(){if(SHT)return SHT;const T={};
  T.floor=texHi((x)=>{const s=64;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=(i+j)%2?225:196;const r=RND(-6,6);x.fillStyle=`rgb(${v+r},${v+r},${v+r+4})`;x.fillRect(i*s,j*s,s,s);}x.fillStyle='rgba(120,120,130,.55)';for(let i=0;i<=8;i++){x.fillRect(i*64-1,0,2,512);x.fillRect(0,i*64-1,512,2);}
    for(let k=0;k<9000;k++){x.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},.05)`;x.fillRect(Math.random()*512,Math.random()*512,2,2);}stains(x,8,'90,80,60',.08);for(let k=0;k<6;k++){x.fillStyle='rgba(255,255,255,.18)';x.fillRect(RND(0,512),RND(0,512),RND(30,90),3);}},[5,4]);
  T.ceil=tex(128,128,(x)=>{x.fillStyle='#eeeae2';x.fillRect(0,0,128,128);for(let k=0;k<900;k++){x.fillStyle='rgba(0,0,0,.06)';x.fillRect(Math.random()*128,Math.random()*128,1.5,1.5);}x.fillStyle='#c9c4ba';x.fillRect(0,0,128,3);x.fillRect(0,0,3,128);},[9,6]);
  T.lab=canvasTex(256,256,(x)=>{// 4x4 package designs, multiplied by instance colour
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=i*64,Y=j*64;x.fillStyle='#fff';x.fillRect(X,Y,64,64);x.fillStyle='#ddd';x.fillRect(X,Y+(i*7%20)+6,64,16);x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.arc(X+20+j*6,Y+38,10+i*2,0,7);x.fill();
      x.fillStyle='#555';x.font='bold 11px sans-serif';x.fillText(['ХРУСТ','НЯМ','ЙО!','СОК','ЧИПС','ЖУЙ','МЯУ','ВАУ'][(i+j*3)%8],X+5,Y+14);x.fillStyle='#999';x.fillRect(X+40,Y+52,18,8);x.fillStyle='#222';for(let b=0;b<6;b++)x.fillRect(X+41+b*3,Y+53,1,6);}});
  T.lab.wrapS=T.lab.wrapT=THREE.RepeatWrapping;
  T.metal=tex(64,64,(x)=>{x.fillStyle='#cfd4d9';x.fillRect(0,0,64,64);for(let i=0;i<64;i+=4){x.fillStyle='rgba(0,0,0,.07)';x.fillRect(0,i,64,1);}for(let i=4;i<64;i+=8){x.fillStyle='#9aa1a8';x.fillRect(i,0,2,64);}},[1,1]);
  T.price=canvasTex(256,16,(x)=>{x.fillStyle='#fff8d6';x.fillRect(0,0,256,16);for(let i=0;i<8;i++){x.fillStyle='#e63946';x.fillRect(i*32+3,3,14,10);x.fillStyle='#fff';x.font='bold 9px sans-serif';x.fillText('$'+(1+i%5),i*32+4,12);x.fillStyle='#333';x.fillRect(i*32+20,5,9,1);x.fillRect(i*32+20,9,7,1);}});
  T.price.wrapS=THREE.RepeatWrapping;
  T.poster=(t1,t2,bg,fg)=>canvasTex(256,320,(x)=>{x.fillStyle=bg;x.fillRect(0,0,256,320);x.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<12;i++){x.beginPath();x.moveTo(128,170);x.arc(128,170,260,i*.52,i*.52+.26);x.fill();}
    x.fillStyle=fg;x.textAlign='center';x.font='bold 44px "Russo One",sans-serif';x.fillText(t1,128,70);x.font='bold 64px "Russo One",sans-serif';x.fillText(t2,128,270);x.strokeStyle=fg;x.lineWidth=8;x.strokeRect(6,6,244,308);});
  return SHT=T;}
function buildShopDetail(I,c){const {add,box,ox,oz,Hh}=c;const T=shopTex();const m4=new THREE.Matrix4(),c4=new THREE.Color(),q4=new THREE.Quaternion(),s4=new V3(),p4=new V3();
  const plane=(w,h,mat,x,y,z,ry)=>{const m=add(new THREE.PlaneGeometry(w,h),mat,x,y,z);m.rotation.y=ry||0;return m;};
  // floor + ceiling + lights
  const fl=add(new THREE.PlaneGeometry(22,16),new THREE.MeshPhongMaterial({map:T.floor,color:'#b9bcc2',shininess:70,specular:'#555'}),0,0.295,0);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;
  const cl=add(new THREE.PlaneGeometry(22,16),new THREE.MeshBasicMaterial({map:T.ceil,color:'#d9d5cc'}),0,Hh-0.01,0);cl.rotation.x=Math.PI/2;
  const lampM=new THREE.MeshBasicMaterial({color:'#fdfdf5'});for(const x of [-7,-2,3.5,8])for(const z of [-4,1.5,6]){add(new THREE.BoxGeometry(2.6,0.06,0.5),lampM,x,Hh-0.04,z);add(new THREE.BoxGeometry(2.8,0.08,0.7),M('#b8bcc2'),x,Hh-0.02,z);}
  const pl=new THREE.PointLight('#fff6e8',0.45,24,1.5);pl.position.set(ox-2,Hh-0.6,oz);scene.add(pl);const pl2=new THREE.PointLight('#fff6e8',0.3,16,1.5);pl2.position.set(ox+6,Hh-0.6,oz-3);scene.add(pl2);
  // skirting + wall stripe
  for(const [x,z,w,d] of [[0,-7.95,22,.1],[-10.95,0,.1,16],[10.95,0,.1,16]]){box(x,z,w,0.18,d,'#5c6670',0.3,false);box(x,z,w,0.35,d,I.id==='shop2'?'#e76f51':I.id==='shop3'?'#2a9d8f':'#e63946',3.6,false);}
  // ---- products ----
  const kinds={box:[new THREE.BoxGeometry(.34,.44,.12),[]],can:[new THREE.CylinderGeometry(.065,.065,.16,10),[]],bot:[mergeG([new THREE.CylinderGeometry(.075,.075,.24,10).translate(0,-.03,0),new THREE.CylinderGeometry(.03,.075,.08,10).translate(0,.13,0),new THREE.CylinderGeometry(.03,.03,.05,8).translate(0,.19,0)]),[]],bag:[new THREE.SphereGeometry(.18,12,8).scale(1,1.25,.38),[]],jar:[new THREE.CylinderGeometry(.09,.09,.18,10),[]]};
  const COLS=['#e63946','#ffd166','#06d6a0','#3a86ff','#f77f00','#ff8fab','#8338ec','#2b9348','#fb5607','#00b4d8','#ffbe0b','#9d4edd'];
  const rowOf=(kind,x0,x1,y,z,rot,col,step)=>{const st=step||({box:.38,can:.15,bot:.18,bag:.4,jar:.2}[kind]);const n=Math.floor((x1-x0)/st);const cc=col||pick(COLS);for(let i=0;i<n;i++){if(Math.random()<.07)continue;const hh={box:.22,can:.08,bot:.12,bag:.2,jar:.09}[kind];kinds[kind][1].push([x0+st/2+i*st,y+hh,z,rot,cc]);if(kind==='can'||kind==='bot'||kind==='jar')kinds[kind][1].push([x0+st/2+i*st,y+hh,z+(rot?0:.16)*(z>0?1:1),rot,cc]);}};
  // gondola shelves (along z), double sided
  const shelfM=new THREE.MeshLambertMaterial({map:T.metal}),priceM=new THREE.MeshBasicMaterial({map:T.price});
  const gond=(gx,z0,z1)=>{const L=z1-z0,zc=(z0+z1)/2;box(gx,zc,1.3,0.18,L,'#3d4148');box(gx,zc,0.08,1.95,L,shelfM,0.3,false);addRect(ox+gx-.65,oz+z0,ox+gx+.65,oz+z1);
    for(const e of [z0,z1]){box(gx,e,1.3,1.95,0.06,'#5c6670',0.3,false);}
    for(let k=0;k<4;k++){const y=0.48+k*0.45;box(gx,zc,1.2,0.04,L-.1,shelfM,y,false);for(const sd of [-1,1]){const pm=add(new THREE.PlaneGeometry(L-.1,0.07),priceM,gx+sd*0.61,y-0.01,zc);pm.rotation.y=sd*Math.PI/2;pm.material.map.repeat.set(L/2,1);
        const kind=pick(['box','box','can','bot','bag','jar']);for(let s=z0+.05;s<z1-.1;){const seg=Math.min(z1-.05-s,rnd(.9,1.6));rowOf(kind,s,s+seg,y+.02,gx+sd*.32,1,null);s+=seg;}}}
    {const sm=new THREE.MeshBasicMaterial({map:textTex(pick(['СНЕКИ','КРУПЫ','СЛАДОСТИ','ХЛЕБ','КОНСЕРВЫ','ЧАЙ И КОФЕ','БЫТ']),'#16324f','#fff')});for(const sd of [-1,1]){const t=add(new THREE.PlaneGeometry(2.2,0.5),sm,gx+sd*.02,3.5,zc);t.rotation.y=sd*Math.PI/2;}}
    for(const zz of [zc-.8,zc+.8])box(gx,zz,0.02,1.1,0.02,'#777',3.75,false);};
  gond(-8,-2.3,3.5);gond(-4.5,-2.3,3.5);gond(-1,-2.3,3.5);
  // left wall shelf
  box(-10.65,0.5,0.6,0.15,11,'#3d4148');box(-10.9,0.5,0.1,2.3,11,shelfM,0.3,false);addRect(ox-10.95,oz-5,ox-10.35,oz+6);
  for(let k=0;k<4;k++){const y=0.5+k*0.5;box(-10.65,0.5,0.6,0.04,11,shelfM,y,false);const pm=add(new THREE.PlaneGeometry(11,0.07),priceM,-10.34,y-.01,0.5);pm.rotation.y=Math.PI/2;for(let s=-4.9;s<5.9;){const seg=rnd(1,2);rowOf(pick(['box','bag','jar','can']),s,Math.min(5.9,s+seg),y+.02,-10.6,1);s+=seg;}}
  // fridge along back wall (x -7.6..0.4)
  const FX=-3.6,FZ=-7.4;box(FX,FZ-.35,8,2.6,0.1,'#2b2f36',0.3,false);box(FX,FZ,8,0.25,0.8,'#2b2f36',2.65,false);box(FX,FZ,8,0.3,0.8,'#2b2f36',0.3,false);for(const sx of [-1,1])box(FX+sx*3.95,FZ,0.1,2.6,0.8,'#2b2f36',0.3,false);addRect(ox+FX-4,oz+FZ-.4,ox+FX+4,oz+FZ+.45);
  const inner=add(new THREE.PlaneGeometry(7.6,2.1),new THREE.MeshBasicMaterial({color:'#eaf6ff'}),FX,1.55,FZ-.3);
  for(let k=0;k<5;k++){const y=0.62+k*0.42;box(FX,FZ+.05,7.6,0.03,0.55,'#c9d6df',y,false);for(let d=0;d<4;d++){const x0=FX-3.8+d*1.9;rowOf(pick(['bot','bot','can']),x0+.05,x0+1.85,y+.03,FZ+.15,0,pick(COLS));}}
  for(let d=0;d<4;d++){const x=FX-2.85+d*1.9;for(const [bx,by,bw,bh] of [[x-.88,1.55,.1,2.2],[x+.88,1.55,.1,2.2],[x,.5,1.86,.1],[x,2.6,1.86,.1]])add(new THREE.BoxGeometry(bw,bh,.06),M('#1d2025'),bx,by,FZ+.43);const g=add(new THREE.PlaneGeometry(1.6,2.0),shopGlassM,x,1.55,FZ+.46);g.renderOrder=3;box(x+.7,FZ+.5,0.05,0.7,0.08,chromeM,1.2,false);}
  const hdr=add(new THREE.PlaneGeometry(7.6,0.45),new THREE.MeshBasicMaterial({map:textTex('ХОЛОДНЫЕ НАПИТКИ','#0077b6','#fff')}),FX,2.65,FZ+.42);
  // counter + register + snacks
  box(5,-4,6,0.05,1.3,'#ffffff',1.1,false);box(5,-3.38,6,1.0,0.04,I.id==='shop2'?'#e76f51':'#e63946',0.1,false);
  box(4.6,-4.1,0.7,0.18,0.5,'#2b2d31',1.15,false);const scr=add(new THREE.BoxGeometry(0.55,0.38,0.05),M('#111'),4.6,1.62,-4.25);scr.rotation.x=-.35;const scrG=add(new THREE.PlaneGeometry(.48,.3),new THREE.MeshBasicMaterial({color:'#5ec8ff'}),4.6,1.62,-4.22);scrG.rotation.x=-.35;
  box(4.6,-4.1,0.5,0.08,0.4,'#495057',1.33,false);box(5.5,-3.9,0.16,0.04,0.28,'#222',1.16,false);box(5.5,-3.9,0.14,0.05,0.12,'#5ec8ff',1.2,false);
  // candy rack in front of the counter
  box(7.2,-3.05,1.4,0.9,0.35,'#ffd166',0.3,false);for(let k=0;k<3;k++)rowOf('jar',6.6,7.8,0.45+k*0.3,-2.9,0,pick(COLS),.13);
  // hot dog roller + coffee + slush behind
  box(2.8,-4.1,0.9,0.12,0.6,'#adb5bd',1.15,false);for(let k=0;k<5;k++){const r=add(new THREE.CylinderGeometry(.05,.05,.8,8),M('#b5651d'),2.8,1.33,-4.3+k*.1);r.rotation.z=Math.PI/2;}add(new THREE.BoxGeometry(.95,.3,.65),new THREE.MeshPhongMaterial({color:'#cfe8ff',transparent:true,opacity:.35}),2.8,1.45,-4.1);
  box(9.9,-6.2,1.8,1.0,3.2,'#6f4e37',0.3);box(9.9,-6.2,1.9,0.06,3.3,'#3d2b1f',1.3,false);
  box(9.9,-7.2,0.7,0.9,0.5,'#212529',1.36,false);add(new THREE.PlaneGeometry(.4,.15),new THREE.MeshBasicMaterial({color:'#ff7b00'}),9.65,2.05,-7.2).rotation.y=-Math.PI/2;
  for(const [k,cc] of [[0,'#00b4d8'],[1,'#e63946']]){const t=add(new THREE.CylinderGeometry(.22,.26,.6,12),new THREE.MeshPhongMaterial({color:cc,transparent:true,opacity:.8,shininess:90}),9.9,1.75,-5.8+k*0.6);box(9.9,-5.8+k*0.6,0.45,0.25,0.45,'#e9ecef',1.36,false);}
  for(let k=0;k<6;k++)add(new THREE.CylinderGeometry(.06,.05,.14,8),M('#fff'),9.5+(k%3)*.12,1.43,-4.95+Math.floor(k/3)*.14);
  // back shelf behind cashier (cigarettes-like small packs -> gum / batteries)
  box(4,-7.75,4,1.4,0.45,'#3d2b1f',0.3);for(let k=0;k<3;k++){box(4,-7.75,4,0.03,0.45,'#5c4033',0.6+k*0.4,false);rowOf(pick(['box','jar']),2.1,5.9,0.62+k*0.4,-7.65,0,null,.2);}
  const lot=add(new THREE.PlaneGeometry(3.6,0.6),new THREE.MeshBasicMaterial({map:textTex('ЛОТЕРЕЯ «ЖАБА-МИЛЛИОН»','#6a4c93','#ffd166')}),4,2.3,-7.98);
  // entrance: baskets, ATM, freezer, wet floor sign, newspapers, mirror
  for(let k=0;k<5;k++){box(3,6.8,0.6,0.12,0.42,'#e63946',0.3+k*0.12,false);}add(new THREE.BoxGeometry(.04,.3,.42),M('#222'),3,1.05,6.8);addRect(ox+2.6,oz+6.5,ox+3.4,oz+7.1);
  box(10.4,-1.2,1.0,2.0,1.1,'#495057');add(new THREE.PlaneGeometry(.5,.38),new THREE.MeshBasicMaterial({color:'#4ea8de'}),9.88,1.85,-1.2).rotation.y=-Math.PI/2;box(9.85,-1.2,0.12,0.1,0.6,'#adb5bd',1.35,false);
  add(new THREE.PlaneGeometry(.9,.25),new THREE.MeshBasicMaterial({map:textTex('БАНКОМАТ','#2b2d31','#ffd166')}),9.88,2.15,-1.2).rotation.y=-Math.PI/2;
  box(9.7,3,1.3,0.9,2.6,'#f1faee',0.3);const lid=add(new THREE.BoxGeometry(1.2,.05,2.5),new THREE.MeshPhongMaterial({color:'#cfe8ff',transparent:true,opacity:.45,shininess:100}),9.7,1.22,3);
  for(let k=0;k<10;k++)add(new THREE.BoxGeometry(.3,.12,.22),M(pick(['#ffafcc','#bde0fe','#fff','#ffc8dd','#caffbf'])),9.45+(k%2)*.5,1.1,2.0+k*.22);
  add(new THREE.PlaneGeometry(1.4,.4),new THREE.MeshBasicMaterial({map:textTex('МОРОЖЕНОЕ','#00b4d8','#fff')}),9.03,0.9,3).rotation.y=-Math.PI/2;
  const wet=new THREE.Group();for(const s of [-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.45,.75),new THREE.MeshLambertMaterial({map:textTex('МОКРО!','#ffd60a','#111'),side:THREE.DoubleSide}));p.position.set(0,.38,s*.12);p.rotation.x=s*.3;wet.add(p);}wet.position.set(ox-2.2,0.3,oz+5);wet.rotation.y=.4;scene.add(wet);
  box(-7,6.9,1.2,1.1,0.5,'#264653',0.3);for(let k=0;k<3;k++)add(new THREE.BoxGeometry(1.0,.02,.35),M(pick(['#f8f9fa','#e9ecef','#fff3bf'])),-7,1.42+k*.02,6.9).rotation.x=-.25;
  const mir=add(new THREE.SphereGeometry(.45,16,10,0,Math.PI*2,0,Math.PI/2),chromeM,-10.5,Hh-.5,-7.5);mir.rotation.x=-Math.PI/2-.6;mir.rotation.z=.7;
  // posters
  const PST=[['АКЦИЯ','2+1','#e63946','#fff'],['ХОТ-ДОГ','$2','#ffd166','#7a2e0e'],['СОК','-30%','#06d6a0','#073b4c'],['ЧИПСЫ','ХРУСТ!','#3a86ff','#fff']];
  [[10.94,3.6,-Math.PI/2,0],[10.94,-3.4,-Math.PI/2,1],[-10.94,-6.3,Math.PI/2,2],[-6.5,-7.94,0,3]].forEach(([x,z,ry,k])=>{const p=PST[k];const m=plane(1.3,1.6,new THREE.MeshLambertMaterial({map:T.poster(...p)}),x,2.75,z,ry);});
  // window stickers
  const st=add(new THREE.PlaneGeometry(1.6,.5),new THREE.MeshBasicMaterial({map:textTex('ОТКРЫТО 24/7','#e63946','#fff'),side:THREE.DoubleSide,transparent:true}),-6.4,2.9,8.02);
  // build product instances
  const CELLK={box:[0,0],can:[1,1],bot:[2,2],bag:[3,0],jar:[0,3]};for(const k in kinds){const g=kinds[k][0],uv=g.attributes.uv;if(!uv)continue;const [cu,cv]=CELLK[k];for(let i=0;i<uv.count;i++)uv.setXY(i,(cu+uv.getX(i)*.96+.02)/4,(cv+uv.getY(i)*.96+.02)/4);}
  for(const k in kinds){const [g,L]=kinds[k];if(!L.length)continue;const mat=new THREE.MeshLambertMaterial({map:k==='box'||k==='bag'||k==='can'||k==='jar'||k==='bot'?T.lab:null,color:'#fff'});
    if(k==='bot'){mat.transparent=false;}const im=new THREE.InstancedMesh(g,mat,L.length);
    L.forEach((p,n)=>{q4.setFromAxisAngle(new V3(0,1,0),p[3]?Math.PI/2+(p[2]>0?0:Math.PI):rnd(-.08,.08));m4.compose(p4.set(ox+(p[3]?p[2]:p[0]),p[1],oz+(p[3]?p[0]:p[2])),q4,s4.set(1,1,1));im.setMatrixAt(n,m4);im.setColorAt(n,c4.set(p[4]).lerp(new THREE.Color('#fff'),.12));});
    im.receiveShadow=false;scene.add(im);}
}
const IDEF={barber:{floor:'wood',wall:'#2f3b45'},garage:{floor:'gym',wall:'#c9ced4'},loft:{floor:'dark',wall:'#e8e2d8'},villa:{floor:'wood',wall:'#f7f4ee'},mypz:{floor:'check',wall:'#fff1e0'},gym:{floor:'gym',wall:'#8d949c'},home:{floor:'wood',wall:'#fde2c8'},pizza:{floor:'check',wall:'#fff1e0'},shop1:{floor:'tile',wall:'#e0fbfc'},shop2:{floor:'tile',wall:'#fff3c4'},shop3:{floor:'tile',wall:'#d8f3dc'},guns:{floor:'dark',wall:'#7f5539'},clothes:{floor:'wood',f0:'tile',wall:'#ffc8dd'},bar:{floor:'dark',wall:'#52796f'},hosp:{floor:'tile',wall:'#e9f5ff'},bank:{floor:'tile',wall:'#fefae0'},jewel:{floor:'dark',wall:'#e0d7f0'},pawn:{floor:'wood',wall:'#ddb892'},shop4:{floor:'tile',wall:'#e9f5db'},shop5:{floor:'tile',wall:'#e0f2fe'},shop6:{floor:'tile',wall:'#d7f3fa'},shop7:{floor:'tile',wall:'#fff1cc'},shop8:{floor:'tile',wall:'#ffe3ea'},bank2:{},jewel2:{},museum:{},casino:{}};
function roomTrim(id,add,W,D,Hh){if(HM(id))id='home';const shop=id.startsWith('shop'),wd=id==='bar'||id==='pawn'||id==='guns';
  if(!shop){const cl=add(new THREE.PlaneGeometry(W,D),wd?new THREE.MeshBasicMaterial({map:RT('fwood',5,3.6),color:'#8a7360'}):id==='home'?new THREE.MeshBasicMaterial({map:RT('stuc',5,4),color:'#e4ddd2'}):new THREE.MeshBasicMaterial({map:shopTex().ceil,color:'#cfcbc2'}),0,Hh-.01,0);cl.rotation.x=Math.PI/2;
    const lm=new THREE.MeshBasicMaterial({color:'#fff7e4'}),fr=M('#6a655e');
    if(wd||id==='home')for(const x of [-6.5,0,6.5])for(const z of [-3.5,3]){add(new THREE.CylinderGeometry(.02,.02,.9,5),fr,x,Hh-.45,z);add(new THREE.CylinderGeometry(.12,.34,.3,18,1,true),new THREE.MeshLambertMaterial({color:id==='home'?'#d9cdb8':'#2f3a36',side:THREE.DoubleSide}),x,Hh-1,z);add(new THREE.SphereGeometry(.13,12,8),lm,x,Hh-1.05,z);}
    else for(const x of [-7,-2.3,2.3,7])for(const z of [-5,0,5]){add(new THREE.BoxGeometry(1.7,.05,.6),lm,x,Hh-.03,z);add(new THREE.BoxGeometry(1.85,.05,.75),M('#b9b5ad'),x,Hh-.02,z);}
    if(wd)for(let x=-10;x<=10;x+=4)add(new THREE.BoxGeometry(.28,.3,D),woodM('#4a2c1a'),x,Hh-.15,0);}
  const sk=wd||id==='home'?woodM('#6f4e37'):M('#8f9499');for(const [x,z,w,d] of [[1.6,-D/2+.04,W-3.2,.08],[-W/2+.04,0,.08,D],[W/2-.04,0,.08,D]])add(new THREE.BoxGeometry(w,.26,d),sk,x,.42,z);
  const cr=wd||id==='home'?woodM('#6f4e37'):M('#d8d4cb');for(const [x,z,w,d] of [[0,-D/2+.06,W,.12],[-W/2+.06,0,.12,D],[W/2-.06,0,.12,D]])add(new THREE.BoxGeometry(w,.16,d),cr,x,Hh-.09,z);
  if(id==='home'||id==='bar'||id==='pizza'||id==='pawn'||id==='hosp'||id==='clothes'){const L=id==='home'?[[-3,2.9,-D/2+.05,0],[1.5,2.7,-D/2+.05,0],[6,2.9,-D/2+.05,0],[-W/2+.05,2.7,1,1],[W/2-.05,2.8,-1.5,-1]]:[[-W/2+.05,2.7,4,1],[-W/2+.05,2.7,-1,1],[W/2-.05,2.8,-1.5,-1],[W/2-.05,2.8,4,-1]];
    L.forEach(([x,y,z,r],n)=>{const w=n%2?1.7:1.25,h=n%2?1.15:1.6,ry=r*Math.PI/2,o=r?.0:0;const f=add(new THREE.BoxGeometry(w+.16,h+.16,.05),woodM('#3d2b1f'),x,y,z);f.rotation.y=ry;const q=add(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:paintTex(n+id.length),emissive:'#333'}),x+(r?r*.035:0),y,z+(r?0:.035));q.rotation.y=ry;});}}
const PTX=[];function paintTex(n){n%=6;if(PTX[n])return PTX[n];return PTX[n]=canvasTex(256,256,(x)=>{ // картины: закаты, море, горы
  const P=[['#f2a65a','#d9574a','#3b2a4a'],['#8fc4e8','#dfeef5','#2a6f97'],['#e8d6b0','#b8c7a8','#4f6f52'],['#2b3a67','#c86b85','#1a1a2e'],['#f6e3b4','#ef9a53','#7a4b2a'],['#a8c5da','#f3e9dc','#5b6c7d']][n];
  const g=x.createLinearGradient(0,0,0,170);g.addColorStop(0,P[0]);g.addColorStop(1,P[1]);x.fillStyle=g;x.fillRect(0,0,256,256);x.fillStyle='rgba(255,246,214,.9)';x.beginPath();x.arc(80+n*20,90,20,0,7);x.fill();
  for(let l=0;l<4;l++){x.globalAlpha=.45+l*.18;x.fillStyle=P[2];x.beginPath();x.moveTo(0,256);for(let i=0;i<=256;i+=4)x.lineTo(i,135+l*28+Math.sin(i*.021*(1+l*.4)+n*2+l)*18+Math.sin(i*.07+l*3)*5);x.lineTo(256,256);x.fill();}x.globalAlpha=1;
  for(let i=0;i<5000;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.06)';x.fillRect(Math.random()*256,Math.random()*256,7,1.5);}});}
const HBR=0,BEDR=0,OVR=0;
function rugTex(){return canvasTex(512,348,(x,w,h)=>{x.fillStyle='#6e2b2a';x.fillRect(0,0,w,h);for(const [o,c,l] of [[14,'#d8b98a',4],[24,'#2f3b52',14],[44,'#d8b98a',3],[54,'#8c3a34',10]]){x.strokeStyle=c;x.lineWidth=l;x.strokeRect(o,o,w-2*o,h-2*o);}
  for(let i=0;i<9;i++)for(let j=0;j<5;j++){const X=88+i*42,Y=88+j*43;x.fillStyle=(i+j)%2?'#d8b98a':'#3c4a66';x.beginPath();x.moveTo(X,Y-15);x.lineTo(X+15,Y);x.lineTo(X,Y+15);x.lineTo(X-15,Y);x.fill();x.fillStyle='#6e2b2a';x.fillRect(X-4,Y-4,8,8);}
  for(let i=0;i<14000;i++){x.fillStyle=Math.random()<.5?'rgba(0,0,0,.10)':'rgba(255,255,255,.07)';x.fillRect(Math.random()*w,Math.random()*h,1,3);}});}
function buildInteriors(){
  const FT={wood:RM('fwood',{rx:8,ry:6,r:.45,e:.6}),check:RM('check',{rx:7,ry:5,r:.3,e:.7}),tile:RM('tile',{rx:6,ry:4.4,r:.35,e:.6}),gym:RM('stuc',{rx:6,ry:4.4,r:.8,e:.2,c:'#5d636b'}),dark:RM('herr',{rx:9,ry:6.5,r:.42,e:.6})};
  Object.keys(IDEF).forEach((id,k)=>{const S0=SP[id];const W=22,D=16,Hh=5;const ox=S0.px,oz=S0.pz+18-D/2-0.5;const df=IDEF[id];const o=new V3(ox,0,oz);if(SEC.is(id)){INT[id]=SEC.build({id,o},ox,oz);return;}
    const add=(geo,mat,x,y,z)=>{if(mat.isMeshStandardMaterial)boxUV(geo);const m=new THREE.Mesh(geo,mat);m.position.set(ox+x,y,oz+z);scene.add(m);return m;};
    const prop=(k,x,z,ry,sc,w,d,y)=>{const g=PRP.put(k,ox+x,y==null?.29:y,oz+z,ry,sc);if(w)addRect(ox+x-w/2,oz+z-d/2,ox+x+w/2,oz+z+d/2);return g;};
    const box=(x,z,w,h,d,c,y0,solid)=>{const m=add(new THREE.BoxGeometry(w,h,d),typeof c==='string'?(c===df.wall?(id==='pizza'&&z<-7?RM('wtile',{rx:.6,ry:.6,r:.35}):wallMt(c)):WOODS[c]?woodM(c):M(c)):c,x,(y0||0)+h/2,z);m.castShadow=false;m.receiveShadow=true;if(solid!==false)addRect(ox+x-w/2,oz+z-d/2,ox+x+w/2,oz+z+d/2);return m;};
    const fl=add(new THREE.PlaneGeometry(W+1,D+1),id==='bank'?RM('marb',{rx:7,ry:5,r:.25,e:.35,c:'#c9c3b8'}):FT[df.floor],0,0.29,0);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;
    roomTrim(id,add,W,D,Hh);
    const robI=(id.startsWith('shop')||id==='clothes'||id==='bar'||id==='bank'||id==='jewel');if(robI){box(-11.15,-D/2-0.5,1.7,Hh,1,df.wall);box(1.65,-D/2-0.5,20.7,Hh,1,df.wall);box(-9.5,-D/2-0.5,1.6,Hh-3,1,df.wall,3,false);}else box(0,-D/2-0.5,W+2,Hh,1,df.wall);box(-W/2-0.5,0,1,Hh,D+2,df.wall);box(W/2+0.5,0,1,Hh,D+2,df.wall);
    // front wall with shop windows and a real door
    const fz=D/2+0.5,extM=S0.id==='loft'||S0.id==='pizza'||S0.id==='bar'||S0.id==='guns'||S0.id==='pawn'?RM('brick',{rx:.35,ry:.35,c:{loft:'#a85a45',pizza:'#c4584a',bar:'#5f8f86',guns:'#8b8f96',pawn:'#b98a62'}[S0.id],ns:1.1}):RM(S0.id==='bank'?'marb':'plast',{rx:.4,ry:.4,c:S0.id==='bank'?'#fff':softC(S0.col),far:[.86,.8]}),trimE=M('#3a3d44');
    for(const sx of [-1,1]){const cxw=sx*6.4;box(cxw,fz,9.2,1.0,1,df.wall);box(cxw,fz,9.2,Hh-3.2,1,df.wall,3.2,false);box(sx*10.75,fz,1.7,2.2,1,df.wall,1,false);box(sx*2.15,fz,0.7,2.2,1,df.wall,1,false);
      const gl=add(new THREE.PlaneGeometry(7.1,2.2),shopGlassM,cxw+sx*0.05,2.1,fz);gl.renderOrder=2;addRect(ox+cxw-4.6,oz+fz-0.5,ox+cxw+4.6,oz+fz+0.5);
      box(cxw,fz+0.56,9.3,1.0,0.12,extM,0,false);box(cxw,fz+0.56,9.3,Hh-3.2,0.12,extM,3.2,false);box(sx*10.75,fz+0.56,1.8,2.2,0.12,extM,1,false);box(sx*2.15,fz+0.56,0.8,2.2,0.12,extM,1,false);box(cxw,fz+0.6,7.3,0.15,0.3,trimE,1,false);}
    box(0,fz,3.6,Hh-3.4,1,df.wall,3.4,false);box(0,fz+0.56,3.7,Hh-3.4,0.12,extM,3.4,false);
    // outside skin, roof, sign, awning
    const skinT=new THREE.MeshLambertMaterial({map:STYLES[id==='hosp'?2:0],color:S0.col});
    for(const sx of [-1,1]){const w=add(new THREE.BoxGeometry(0.15,Hh+0.6,D+2.3),extM,sx*(W/2+1.08),(Hh+0.6)/2,0);w.castShadow=true;}
    if(!robI){const bw=add(new THREE.BoxGeometry(W+2.3,Hh+0.6,0.15),extM,0,(Hh+0.6)/2,-D/2-1.08);bw.castShadow=true;}else{const bw=add(new THREE.BoxGeometry(10.1,Hh+0.6,0.15),extM,7.1,(Hh+0.6)/2,-D/2-1.08);bw.castShadow=true;}
    const roof=add(new THREE.BoxGeometry(W+2.6,0.5,D+2.6),M('#55585f'),0,Hh+0.35,0);roof.castShadow=false;
    for(const [x,z,w,d] of [[0,D/2+1.2,W+2.6,0.3],[0,-D/2-1.2,W+2.6,0.3],[W/2+1.2,0,0.3,D+2.6],[-W/2-1.2,0,0.3,D+2.6]]){const pp=add(new THREE.BoxGeometry(w,0.6,d),extM,x,Hh+0.9,z);}
    if(id==='hosp'){const up=add(bGeo(W+1.6,14,D+1.6),skinT,0,Hh+0.6,0);up.castShadow=true;const cr=add(new THREE.BoxGeometry(6,1.6,0.3),M('#e63946'),0,Hh+10,D/2+0.95);const cr2=add(new THREE.BoxGeometry(1.6,6,0.3),M('#e63946'),0,Hh+10,D/2+0.95);}
    const sgn=add(new THREE.PlaneGeometry(13,2.3),new THREE.MeshBasicMaterial({map:textTex(S0.sign,id==='hosp'?'#fff':'#16161d',id==='hosp'?'#e63946':'#ffd166')}),0,Hh+1.75,fz+0.75);
    {const bb=add(new THREE.BoxGeometry(13.4,2.6,0.3),M('#2b2d31'),0,Hh+1.75,fz+0.55);if(id==='loft'||id==='villa'||id==='garage'){bb.scale.set(.5,.5,.6);bb.position.y=4.72;bb.position.z=oz+fz+.66;}}
    for(const sx of [-1,1])add(new THREE.BoxGeometry(1,Hh+.6,.12),extM,sx*11.52,(Hh+.6)/2,fz+.555);if(id==='loft'||id==='villa'||id==='garage'){sgn.scale.setScalar(.5);sgn.position.y=4.72;sgn.position.z=oz+fz+.76;}
    const aw=add(new THREE.BoxGeometry(5.4,0.25,1.9),M(id==='pizza'?'#2a9d8f':'#e63946'),0,3.75,fz+1.4);aw.rotation.x=0.18;aw.castShadow=true;
    // swinging glass doors
    const dpiv=[];for(const sx of [-1,1]){const pv=new THREE.Group();pv.position.set(ox+sx*1.8,0,oz+fz);scene.add(pv);pv.position.y=.27;doorLeaf(pv,-sx,1.78,2.55,'glass');dpiv.push([pv,sx]);}
    {const dmt=doorMats();for(const [w,h,x,y] of [[.14,3.12,-1.87,1.83],[.14,3.12,1.87,1.83],[3.74,.1,0,2.89],[3.74,.12,0,3.36]]){const j=add(new THREE.BoxGeometry(w,h,.2),dmt.al,x,y,fz);j.castShadow=true;}const tg=add(new THREE.PlaneGeometry(3.6,.38),shopGlassM,0,3.12,fz);tg.renderOrder=2;add(new THREE.BoxGeometry(3.6,.03,.3),dmt.st,0,.285,fz);}
    DOORS.push({x:ox,z:oz+fz,piv:dpiv,open:0,id});
    const mat=add(new THREE.PlaneGeometry(3,1.6),M('#e63946'),0,0.30,D/2-1);mat.rotation.x=-Math.PI/2;
    const I={id,o,exit:new V3(ox,0,oz+D/2-1.2),spot:null,clerk:null};
    const clerk=(look,x,z)=>{const p=addPerson('clerk',look,ox+x,oz+z);p.g.rotation.y=0;p.keep=true;p.home=new V3(ox+x,0,oz+z);I.clerk=p;return p;};
    const counter=(x,z,w,c)=>{box(x,z,w,1.1,1.2,c||'#b5835a');box(x,z,w+0.2,0.1,1.4,'#6f4e37',1.1,false);};
    if(HM(id))HOUSE.hall(id,I,{add,box,ox,oz,prop});if(id==='barber')BARB.hall(I,{add,box,ox,oz,prop,clerk});if(id==='garage')HOUSE.garage(I,{add,box,ox,oz,prop});
    if(id==='pizza'){counter(0,-3,10);prop('oven',-6.4,-6.6,OVR,1,3.6,2.4);prop('fridge',4,-7.4,0,1.1,1.1,1);prop('fridge',5.2,-7.4,0,1.1,1.1,1);box(8,-7.4,3.6,.95,.9,'#adb5bd');box(8,-7.7,3.6,.06,.4,'#7a4b2a',1.9,false);prop('plant',10,6.6,0,1,.8,.8);prop('plant',-10,6.6,2,1,.8,.8);
      for(const [x,z,r] of [[-7,2.6,0],[6.6,2.6,.3],[-3.6,1,1.2],[3.4,.6,1.8]])prop('cafe',x,z,r,1,1.5,2);
      clerk(NPC.pepe,0,-4.6);I.spot=new V3(ox,0,oz-1.8);}
    if(id.startsWith('shop')){counter(5,-4,6);buildShopDetail(I,{add,box,ox,oz,Hh});
      clerk({m:'fshirt',shirt:'#06d6a0',pants:'#22223b',skin:'#ffdbac',hair:'#e8c37a'},5,-5.4);I.spot=new V3(ox+5,0,oz-2.6);}
    if(id==='gym')FIT.hall(I,{add,box,ox,oz,prop,clerk});
    if(id==='mypz')BIZ.hall(I,{add,box,ox,oz,prop,clerk});
    if(id==='guns'){counter(0,-4,10,'#6f4e37');for(let i=-3;i<=3;i++){const gk=Object.keys(GUNG).filter(k=>k!=='grenade'),kk=gk[(i+3)%gk.length],gn=add(GUNG[kk],GUNM[kk],i*2.2,1.75+(i&1)*.75,-7.78);gn.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0,0,-1),new V3(-1,0,0),new V3(0,1,0)));gn.scale.setScalar(kk==='pistol'?2:1.6);if(!i)box(0,-7.92,16,1.9,.08,'#5e3b1f',1.25,false);}
      box(-8,4,3,1,3,'#3d405b');box(8,4,3,1,3,'#3d405b');const t=add(new THREE.PlaneGeometry(8,2.4),new THREE.MeshBasicMaterial({map:textTex('ТОЛЬКО БЕЗ ГЛУПОСТЕЙ','#3d2b1f','#ffd166')}),0,3.8,-7.95);
      clerk(NPC.pit,0,-5.4);I.spot=new V3(ox,0,oz-2.7);}
    if(id==='clothes'){counter(-5,-4.5,4,'#fff');for(const z of [-1,3])for(const x of [-6,0,6]){box(x,z,4,0.1,0.1,'#999',2,false);box(x-1.9,z,0.1,2,0.1,'#999',0,false);box(x+1.9,z,0.1,2,0.1,'#999',0,false);intRects.push({x0:ox+x-2,z0:oz+z-0.4,x1:ox+x+2,z1:oz+z+0.4});
        for(let s=-1.6;s<=1.61;s+=0.2){const t=add(teeGeo(),clothM(pick(['#7d8a99','#39424e','#a34a45','#d8d2c4','#4d6b57','#8a6d4f','#c98f3d','#31445f'])),x+s,1.96,z);t.rotation.set(0,Math.PI/2+Math.sin(s*9)*.12,0);t.castShadow=true;}}
      box(-10.9,1,0.1,3,2.4,'#cfe8ff',0.5,false);{box(7,-7.4,4,3,.2,'#9c6644');for(const q of [5,7,9])box(q,-6,.12,3,2.8,'#9c6644');box(7,-4.6,4.12,.16,.16,'#5e3b1f',2.9,false);for(const q of [6,8]){const c=add(curtGeo(),clothM('#7c2f3c'),q,1.55,-4.62);c.castShadow=true;}addRect(ox+5,oz-7.4,ox+9,oz-4.5);}clerk({m:'fshirt',hs:2,shirt:'#ff8fab',pants:'#444',skin:'#c68642',hair:'#111'},-5,-5.8);I.spot=new V3(ox-5,0,oz-3.3);}
    if(id==='bar'){counter(0,-4,12,'#4a2c1a');for(let y=0;y<3;y++)box(0,-7.6,12,0.1,0.6,'#3d2b1f',1.2+y*0.9,false);
      const bt=[];for(let y=0;y<3;y++)for(let x=-5.5;x<=5.5;x+=0.3)bt.push([x,1.3+y*0.9]);const im=new THREE.InstancedMesh(new THREE.LatheGeometry([[0,-.3],[.09,-.3],[.095,-.27],[.095,.04],[.08,.1],[.035,.17],[.032,.27],[.04,.28],[.04,.31],[0,.31]].map(a=>new THREE.Vector2(a[0],a[1])),12),new THREE.MeshStandardMaterial({color:'#fff',roughness:.12,metalness:.15}),bt.length);const m4=new THREE.Matrix4(),c4=new THREE.Color();bt.forEach((b,n)=>{m4.makeTranslation(ox+b[0],b[1]+0.3,oz-7.6);im.setMatrixAt(n,m4);im.setColorAt(n,c4.set(pick(['#2c4a2f','#6b3a17','#8a5a1c','#c9d6d8','#3a2a1c','#7a1f22'])));});scene.add(im);
      for(const x of [-5,-3.6,3.6,5])prop('stool',x,-2.7,x,1,.5,.5);prop('cafe',-7.5,3.6,.3,1,1.5,2.2);prop('cafe',-3.4,5.2,1.3,1,2,1.5);prop('pool',7,2.6,0,1.15,1.6,3);prop('plant',10.2,-6.8,0,1,.8,.8);
      const sg=add(new THREE.PlaneGeometry(6,1.5),new THREE.MeshBasicMaterial({map:textTex('КАКТУС','#1b4332','#95d5b2')}),0,4,-7.95);
      clerk({m:'jacket',shirt:'#1b4332',pants:'#111',skin:'#8d5524',hair:'#111',hat:'#95d5b2'},0,-5.4);I.spot=new V3(ox,0,oz-2.6);}
    if(id==='hosp'){counter(0,-3.2,8,'#fff');for(const [x,z] of [[-8,-5],[-8,0],[8,-5],[8,0]]){prop('hbed',x,z,HBR,1.1,1.6,2.6);box(x+(x>0?1.5:-1.5),z-.9,.6,.8,.6,'#dfe7ec');}
      clerk({m:'shirt',sk:'mm',shirt:'#fff',pants:'#8fb8c8',skin:'#f1c27d',hair:'#777'},0,-4.6);I.spot=new V3(ox,0,oz-1.9);}
    buildBigShop(id,I,{add,box,ox,oz,Hh});
    if(id.startsWith('shop')||id==='clothes'||id==='bar'||id==='bank'||id==='jewel'){I.rob=true;const sx=I.spot.x-ox;
      const al=box(sx+2.6,-7.6,0.5,0.6,0.25,'#c1121f',1.6,false);const alL=add(new THREE.SphereGeometry(0.14,10,8),new THREE.MeshBasicMaterial({color:'#550000'}),sx+2.6,2.55,-7.55);I.alarm=new V3(ox+sx+2.6,0,oz-6.6);I.alarmM=alL;
      buildStaff(I,{add,box,ox,oz,Hh,df,extM,FT,id});
      const cam=new THREE.Group();cam.position.set(ox+W/2-0.6,Hh-0.4,oz+D/2-0.6);const cb=new THREE.Mesh(new THREE.BoxGeometry(0.35,0.3,0.6),M('#e9ecef'));cb.rotation.y=-2.4;cam.add(cb);const lens=new THREE.Mesh(new THREE.SphereGeometry(0.08,8,6),M('#111'));lens.position.set(-0.2,0,-0.2);cam.add(lens);const led=new THREE.Mesh(new THREE.SphereGeometry(0.04,6,4),new THREE.MeshBasicMaterial({color:'#ff2030'}));led.position.set(0,0.17,0);cam.add(led);scene.add(cam);I.cam=cam;I.camLed=led;}
    I.clerk&&(I.clerk.g.rotation.y=0);INT[id]=I;});}

function mergeG(list){let n=0;const ps=[],ns=[];for(const g0 of list){const g=g0.index?g0.toNonIndexed():g0;g.computeVertexNormals();ps.push(g.attributes.position.array);ns.push(g.attributes.normal.array);n+=g.attributes.position.count;}
  const P=new Float32Array(n*3),Nn=new Float32Array(n*3);let o=0;for(let k=0;k<ps.length;k++){P.set(ps[k],o);Nn.set(ns[k],o);o+=ps[k].length;}const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(Nn,3));return r;}
window.BLTREE={"crown": {"p": "AAA7CgAA5wLiCuT95P7gCpb8aQW6DBH89gTvDAAAnPweCwAAD/+LC+QCqgI8C/AB7QU8DxP+Yf6cDAL7wQGaDJn6AAA8D375afnDDAAAxfo9DDP87fk8Dwf+Vv43DSAFHPtuDI4DLPw8D0QF3QT7DIgD6QFeDOIFFwQ8D6IFcQM8D0P7aPw8Dw77OPk8DzQCAAA8Dw0HWgc8D2QC9AFkEv/5YQVYExf8/ABiFPr8gvqhEgL8Uv6XEtb6Cf0qFdj96vphErIDyPkUEwAAMf3bFAsCuQEFEk0FJf7yErcFDQG+FD0D7wU0EgAAmAS+ElYDMgQFFgAAAAA2FgAAtgPFCF4BpQX9Cfb/5AKqCdf+awcsC6z+JwjVCl4BtAA+CV4B8wLnCbUD0gW6CeYCggjkDM//NgIRC7/8HgXICgr9tgPkDET8K/8wC14BRADqCt3+ev7kDKv/GALuClgGLwDfCu4DtgDkDH8FJwdMC94DAQX0ClcFPAfkDDcGEgfkDL78YADkDMf8+v3kDDsDtgPkDBoGMAjkDNICOAVUD7v8bAe6D6z+nASYEZv+bv+JD0L+SwK5DwL9oQENEdv/pf9nD1IEfP+BD14B2wGaELcCBAUAD2IFNALpDwMGhgQmEd4DKAgdD14BhwfPDyQEmQaQEV4BtgMAEl4BrvyNCT7+9f7dCZb80/vtCZ37hQCAC3T7jgB8Cz7+vPm1CT7+9PtuCnoAz/4XCsr/zABIDej8RfuRC+b55v1zC3z6rvxIDV75N/ibCz7+L/lHC7P7tPdIDaD8PvuJC6wCSvlWC7UAjflIDY0CngB1CxoBB/5DC2MCBgBIDdgCdP9IDWz6eflIDdT53PdIDc//rvxIDYsDPQFIDbn/Jv6pD7j5fwAzEHj7b/08Eev7FPmCD6D7fPutD4/6ffqpEaf8MvlvD8YAUvj6Dz7+QPokEgIA7P1LDxICKftTEOwCk/32Ef4AcwGqDz7+1/+yD4oAN/9iET7+rvy7Ej7+ZACkEMgAZAJWEFT/k/8gEET+5QO2ET3+SASIEcgAXf7gEMgAp/9uEA8DVgJrEDICbQRWE3j/H//MEeD8dAG9EYH9ZABWE2D8A/yxEcgAxf3WEeH+ZfxWE3z/S/+PESoEj/23EdcCo/1WE5IEtgPMETIDcgHBEQYENwNWE6sEJQNWE/78xv1WEy79APxWEzUCZABWE/YEmQRWEyYCfwEgFWH9zwPyFUz+FAHuFqv+K/1UFXH+K//IFQT9N/6xFzP/+/xyFUID1fyJFcgAeP4tFy0CkAE8FWQEKP/NFZMEDAHEFswC0wSNFcgAwAPnFTkDpAL5FsgAZACOF8gA1P5FC+gDxAAoC4ACGf4zC6oB5QGkDK4BrAJIDOgDY/waC+gDIP5PCxAGrABMCz8FzgIQDp0Ck/2LDA0AEwAyDBMA1P4QDuv+kfp3DOgD9ftrDNIBjvoQDoUCl/2QDLYHNfyQDM8Fe/wQDiQHXQJtDHkG+f9ZDG0HXQEQDmUHOwEQDpkAQfwQDlwAWfoQDl0F1P4QDuEHFAMQDkkF/P/uD1oAcAEOEAMCjP/VEbEBGvteEDMB2/0BEOsA0PwXEnECpPsIEDkGwvqUEOgDufxFEm8FCgAGEKIHhv2rEOoHiv/LERkGBQMpEOgDOQKnEF8GowD+EOgD1P4JEugDkAGyChj8bwPeCrz63gDwCvT5BQQoDE/6NAX8Cxj8pv9aCxj8/ABmC+D9YgPxCmr9uQWsDb76YAA7DG/4wQLjC274kAGsDWL4Kf5lDBj8C/87DET6jf2sDcr6bABJDJz/H/9GDN798/6sDbH/FAQeDOz9zwLNC+7/sQOsDQf/LASsDYH4Df+sDaP4jv2sDWX9kAGsDfD/ogWsDWv9xAKfD2P4FgSZD0P6QAJFEfv5gP6RD975hADDD+D4yf86Ec36SP6zD3r+hf0sEBj8zf8yEWD9oQJmD2H/ggDJD1j/MwICEQ7+JwV3Dxj8YwTUDyX+ggPSEBj8kAHrERj8TASJDtT+1wXgDrX9zgNCD1H9AgfuD9z8XwfDD9T+UgLKDtT+ygMxD2QAFAaFDh8AegcwEcz9VwMHEOP7UAWrD7X7TAQwEQX76wDsD9T+uAG2D/T8NAEwEdP9OgPkDx4C0wHFD6AANQIwEbQBHgfhD+EAZAWLDzMChAYwEeIBdQYwEdr7HQIwEdP7DgEwEeL/TAQwEdACygcwEff/ewUaEzD7sQYEExf95wRZFPj8pQHUEuf8WwMTE+37mAKYFJf9DQKUEnYAHwEnE9T+rQJvFAIAawUBE0kCWQMVE78B+AS1FOUAQQeqEtT+HQdWE+AARwZlFNT+TATbFNT+tPsTDiwBcv0vDuj/IPuHDmT/cf6HDy//qf5tDywBifkrDiwBG/tzDgMDVP1cDloCYf/MEPr/v/qjDzr+h/yPD6H+tPvMEDr9iPicDywBCflEDzz/SPjMEA8ArvqOD1IEAPlADyMDePnMED8EQ/6dDwgDn/xrDwAEtP3MEO0Dov3MEIT+uPnMEHH+dvjMEDoCtPvMECEFcf/MEGMC0/ycErn9Jv6qEmX/PvyfE4P/1fiSEhb/vfq5EjX+DfoaFPn/uvijElUDhfjEEiwBMfrSE0UC4PyyEsgEovrwEncEVvwdFB8D/P5wEiwBdf7nEiwDrP38EywBtPtNFCwB", "n": "/YIOL4zr847KYs/AXqsB14gK8I0zLYwbePPX5cGVG7+X+/WCksH+r7+3igDS3LBcvq5HvPJqUaswFqpbRgRqRvyWwfqSiP0p+fp/e/IdGTSPWTa3BGq6qC2x5kCV2XHVqTlJlEIE0W4qJ0Bn5UZnEWVLdywCTkRKPm8F9n/9DoICLY3h9Y3LVbDOZbQFw5EC9401L5AkfPvm4recHqqnAPuBm7T6sq3Jh/Dc5MNstqs7vflrV7Q0HqlYR/JoTfWbuvCXiPQnBQJ/e/UeHjeSX0DIDW/EpkXI5EaaynHuq0o7o1YEzHEbGjpu6UdnCW1AeCkBV0Q+QmwE63wOAoINMY/g9JHEYtDAbb79x48I8o00KIsfevPf67yXH7uaB/mBksEErrPGhvrd4K9csq47rfVgXrkvFKZYTAllS/KauwGWiPopBvx/ffwVFjiQWj/ADmu9rEC64kiczmXGmi87kT4AwGgiMTtl4z1rLGNCdTAKVURBRGsBDX3u9oIGJIri5o3RWcO9arsC0ooA64wuIosjevje2sKYHbadB/uBmbf2rLHLi/vP57Rjt6g3vOtpU7lBFrJiQPNtQfqTrfChhvwkA/B+evMgGzyTTka5G2vBmSrD6z2TzG7doD05jzr90m8pGD5s7UZpFG87dDT/TUtELnYEEn0KAoEEKovm7IrVXsq+Z7f2z4sH7IwvHogbcwDL0bejK7WjAAuBl7kDsbTAi+7T1chqtbNEt+5mVsFFGLlmPfxvWAult/mYjvI3APh/e/ohKEOcVEjDI2rErzWu6kSX33DPoihLkT4I03EkISxz4TVvI3MqaEbpU0w7O3DzInr/8IMNNZLd343WWbvFZLIAxJEJ3o0pK44kdvzS18eWI7yb+QaBo6kCrqrUi+TW17RduaEtu+xpW8RBJ8BmTAFlTvqcufaXi94lCQx+cvc2ITmTWEzNH2zErTiy4D2W0W3TrDtLlUT82XAsJTFv8EVqG2pBZ0n4UkZDSWj+C34H84L4Iozb8I3NYcXHbL311IkB54wsJ4oaegfd36ynFqyk9vGCi88AsbTAhgHc0LVar7M9pwhbY8o5GrFgUPtiV/qksfmdiQcr9gF/ff4WJjyXZTzQGG7Gniu81kCby2vVoS9GjDMLv2IwHTRwxzxgDHA7dS/uYzwzSmbxA3/6/4EALZHV95S+UcaxY7EGx4/+9485MZIpdvrR5bibHbWdAOeDi9ACrb+6hvfe5rZkp7w8sfJjUr1GJ7NeTOljSfCZt/iYhfcdBuh9du8rLT6bVUS/Fm/Hoy633USb1nLcnTY6kT0Cz3IdLDBt2UZiDXUvbz31XT47PW7xAX/3", "i": "AAACAAEAAwAEAAEAAAAFAAIAAAAGAAUAAAAHAAYAAwAIAAQACQALAAoADAAOAA0ADwARABAAEgAUABMAAwAVAAgACQAWAAsADAAXAA4ADwAYABEAEgAZABQAGgAcABsAHQAfAB4AIAAiACEAIwAlACQAJgAoACcAKAApACUAKAAlACcAJwAlACMAJQApACIAJQAiACQAJAAiACAAIgApAB8AIgAfACEAIQAfAB0AHwApABwAHwAcAB4AHgAcABoAHAApACgAHAAoABsAGwAoACYAGQAmACcAGQAnABQAFAAnACMAGAAjACQAGAAkABEAEQAkACAAFwAgACEAFwAhAA4ADgAhAB0AFgAdAB4AFgAeAAsACwAeABoAFQAaABsAFQAbAAgACAAbACYAFAAjABgAFAAYABMAEwAYAA8AEQAgABcAEQAXABAAEAAXAAwADgAdABYADgAWAA0ADQAWAAkACwAaABUACwAVAAoACgAVAAMACAAmABkACAAZAAQABAAZABIABwASABMABwATAAYABgATAA8ABgAPABAABgAQAAUABQAQAAwABQAMAA0ABQANAAIAAgANAAkABAASAAcABAAHAAEAAQAHAAAAAgAJAAoAAgAKAAEAAQAKAAMAKgAsACsALQAuACsAKgAvACwAKgAwAC8AKgAxADAALQAyAC4AMwA1ADQANgA4ADcAOQA7ADoAPAA+AD0ALQA/ADIAMwBAADUANgBBADgAOQBCADsAPABDAD4ARABGAEUARwBJAEgASgBMAEsATQBPAE4AUABSAFEAUgBTAE8AUgBPAFEAUQBPAE0ATwBTAEwATwBMAE4ATgBMAEoATABTAEkATABJAEsASwBJAEcASQBTAEYASQBGAEgASABGAEQARgBTAFIARgBSAEUARQBSAFAAQwBQAFEAQwBRAD4APgBRAE0AQgBNAE4AQgBOADsAOwBOAEoAQQBKAEsAQQBLADgAOABLAEcAQABHAEgAQABIADUANQBIAEQAPwBEAEUAPwBFADIAMgBFAFAAPgBNAEIAPgBCAD0APQBCADkAOwBKAEEAOwBBADoAOgBBADYAOABHAEAAOABAADcANwBAADMANQBEAD8ANQA/ADQANAA/AC0AMgBQAEMAMgBDAC4ALgBDADwAMQA8AD0AMQA9ADAAMAA9ADkAMAA5ADoAMAA6AC8ALwA6ADYALwA2ADcALwA3ACwALAA3ADMALgA8ADEALgAxACsAKwAxACoALAAzADQALAA0ACsAKwA0AC0AVABWAFUAVwBYAFUAVABZAFYAVABaAFkAVABbAFoAVwBcAFgAXQBfAF4AYABiAGEAYwBlAGQAZgBoAGcAVwBpAFwAXQBqAF8AYABrAGIAYwBsAGUAZgBtAGgAbgBwAG8AcQBzAHIAdAB2AHUAdwB5AHgAegB8AHsAfAB9AHkAfAB5AHsAewB5AHcAeQB9AHYAeQB2AHgAeAB2AHQAdgB9AHMAdgBzAHUAdQBzAHEAcwB9AHAAcwBwAHIAcgBwAG4AcAB9AHwAcAB8AG8AbwB8AHoAbQB6AHsAbQB7AGgAaAB7AHcAbAB3AHgAbAB4AGUAZQB4AHQAawB0AHUAawB1AGIAYgB1AHEAagBxAHIAagByAF8AXwByAG4AaQBuAG8AaQBvAFwAXABvAHoAaAB3AGwAaABsAGcAZwBsAGMAZQB0AGsAZQBrAGQAZABrAGAAYgBxAGoAYgBqAGEAYQBqAF0AXwBuAGkAXwBpAF4AXgBpAFcAXAB6AG0AXABtAFgAWABtAGYAWwBmAGcAWwBnAFoAWgBnAGMAWgBjAGQAWgBkAFkAWQBkAGAAWQBgAGEAWQBhAFYAVgBhAF0AWABmAFsAWABbAFUAVQBbAFQAVgBdAF4AVgBeAFUAVQBeAFcAfgCAAH8AgQCCAH8AfgCDAIAAfgCEAIMAfgCFAIQAgQCGAIIAhwCJAIgAigCMAIsAjQCPAI4AkACSAJEAgQCTAIYAhwCUAIkAigCVAIwAjQCWAI8AkACXAJIAmACaAJkAmwCdAJwAngCgAJ8AoQCjAKIApACmAKUApgCnAKMApgCjAKUApQCjAKEAowCnAKAAowCgAKIAogCgAJ4AoACnAJ0AoACdAJ8AnwCdAJsAnQCnAJoAnQCaAJwAnACaAJgAmgCnAKYAmgCmAJkAmQCmAKQAlwCkAKUAlwClAJIAkgClAKEAlgChAKIAlgCiAI8AjwCiAJ4AlQCeAJ8AlQCfAIwAjACfAJsAlACbAJwAlACcAIkAiQCcAJgAkwCYAJkAkwCZAIYAhgCZAKQAkgChAJYAkgCWAJEAkQCWAI0AjwCeAJUAjwCVAI4AjgCVAIoAjACbAJQAjACUAIsAiwCUAIcAiQCYAJMAiQCTAIgAiACTAIEAhgCkAJcAhgCXAIIAggCXAJAAhQCQAJEAhQCRAIQAhACRAI0AhACNAI4AhACOAIMAgwCOAIoAgwCKAIsAgwCLAIAAgACLAIcAggCQAIUAggCFAH8AfwCFAH4AgACHAIgAgACIAH8AfwCIAIEAqACqAKkAqwCsAKkAqACtAKoAqACuAK0AqACvAK4AqwCwAKwAsQCzALIAtAC2ALUAtwC5ALgAugC8ALsAqwC9ALAAsQC+ALMAtAC/ALYAtwDAALkAugDBALwAwgDEAMMAxQDHAMYAyADKAMkAywDNAMwAzgDQAM8A0ADRAM0A0ADNAM8AzwDNAMsAzQDRAMoAzQDKAMwAzADKAMgAygDRAMcAygDHAMkAyQDHAMUAxwDRAMQAxwDEAMYAxgDEAMIAxADRANAAxADQAMMAwwDQAM4AwQDOAM8AwQDPALwAvADPAMsAwADLAMwAwADMALkAuQDMAMgAvwDIAMkAvwDJALYAtgDJAMUAvgDFAMYAvgDGALMAswDGAMIAvQDCAMMAvQDDALAAsADDAM4AvADLAMAAvADAALsAuwDAALcAuQDIAL8AuQC/ALgAuAC/ALQAtgDFAL4AtgC+ALUAtQC+ALEAswDCAL0AswC9ALIAsgC9AKsAsADOAMEAsADBAKwArADBALoArwC6ALsArwC7AK4ArgC7ALcArgC3ALgArgC4AK0ArQC4ALQArQC0ALUArQC1AKoAqgC1ALEArAC6AK8ArACvAKkAqQCvAKgAqgCxALIAqgCyAKkAqQCyAKsA0gDUANMA1QDWANMA0gDXANQA0gDYANcA0gDZANgA1QDaANYA2wDdANwA3gDgAN8A4QDjAOIA5ADmAOUA1QDnANoA2wDoAN0A3gDpAOAA4QDqAOMA5ADrAOYA7ADuAO0A7wDxAPAA8gD0APMA9QD3APYA+AD6APkA+gD7APcA+gD3APkA+QD3APUA9wD7APQA9wD0APYA9gD0APIA9AD7APEA9ADxAPMA8wDxAO8A8QD7AO4A8QDuAPAA8ADuAOwA7gD7APoA7gD6AO0A7QD6APgA6wD4APkA6wD5AOYA5gD5APUA6gD1APYA6gD2AOMA4wD2APIA6QDyAPMA6QDzAOAA4ADzAO8A6ADvAPAA6ADwAN0A3QDwAOwA5wDsAO0A5wDtANoA2gDtAPgA5gD1AOoA5gDqAOUA5QDqAOEA4wDyAOkA4wDpAOIA4gDpAN4A4ADvAOgA4ADoAN8A3wDoANsA3QDsAOcA3QDnANwA3ADnANUA2gD4AOsA2gDrANYA1gDrAOQA2QDkAOUA2QDlANgA2ADlAOEA2ADhAOIA2ADiANcA1wDiAN4A1wDeAN8A1wDfANQA1ADfANsA1gDkANkA1gDZANMA0wDZANIA1ADbANwA1ADcANMA0wDcANUA/AD+AP0A/wAAAf0A/AABAf4A/AACAQEB/AADAQIB/wAEAQABBQEHAQYBCAEKAQkBCwENAQwBDgEQAQ8B/wARAQQBBQESAQcBCAETAQoBCwEUAQ0BDgEVARABFgEYARcBGQEbARoBHAEeAR0BHwEhASABIgEkASMBJAElASEBJAEhASMBIwEhAR8BIQElAR4BIQEeASABIAEeARwBHgElARsBHgEbAR0BHQEbARkBGwElARgBGwEYARoBGgEYARYBGAElASQBGAEkARcBFwEkASIBFQEiASMBFQEjARABEAEjAR8BFAEfASABFAEgAQ0BDQEgARwBEwEcAR0BEwEdAQoBCgEdARkBEgEZARoBEgEaAQcBBwEaARYBEQEWARcBEQEXAQQBBAEXASIBEAEfARQBEAEUAQ8BDwEUAQsBDQEcARMBDQETAQwBDAETAQgBCgEZARIBCgESAQkBCQESAQUBBwEWAREBBwERAQYBBgERAf8ABAEiARUBBAEVAQABAAEVAQ4BAwEOAQ8BAwEPAQIBAgEPAQsBAgELAQwBAgEMAQEBAQEMAQgBAQEIAQkBAQEJAf4A/gAJAQUBAAEOAQMBAAEDAf0A/QADAfwA/gAFAQYB/gAGAf0A/QAGAf8AJgEoAScBKQEqAScBJgErASgBJgEsASsBJgEtASwBKQEuASoBLwExATABMgE0ATMBNQE3ATYBOAE6ATkBKQE7AS4BLwE8ATEBMgE9ATQBNQE+ATcBOAE/AToBQAFCAUEBQwFFAUQBRgFIAUcBSQFLAUoBTAFOAU0BTgFPAUsBTgFLAU0BTQFLAUkBSwFPAUgBSwFIAUoBSgFIAUYBSAFPAUUBSAFFAUcBRwFFAUMBRQFPAUIBRQFCAUQBRAFCAUABQgFPAU4BQgFOAUEBQQFOAUwBPwFMAU0BPwFNAToBOgFNAUkBPgFJAUoBPgFKATcBNwFKAUYBPQFGAUcBPQFHATQBNAFHAUMBPAFDAUQBPAFEATEBMQFEAUABOwFAAUEBOwFBAS4BLgFBAUwBOgFJAT4BOgE+ATkBOQE+ATUBNwFGAT0BNwE9ATYBNgE9ATIBNAFDATwBNAE8ATMBMwE8AS8BMQFAATsBMQE7ATABMAE7ASkBLgFMAT8BLgE/ASoBKgE/ATgBLQE4ATkBLQE5ASwBLAE5ATUBLAE1ATYBLAE2ASsBKwE2ATIBKwEyATMBKwEzASgBKAEzAS8BKgE4AS0BKgEtAScBJwEtASYBKAEvATABKAEwAScBJwEwASkB"}, "trunk": {"p": "/wD6//8A2P/+/2YBGQBTC+8AzgBQC7AA2P/+/2YBz/4EAMAAeP9WC4kAGQBTC+8Az/4EAMAArP4HAIn/Yv9YC8v/eP9WC4kArP4HAIn/if8EAKz+6f9XC0T/Yv9YC8v/if8EAKz+wAD//8/+pwBTC1r/6f9XC0T/wAD//8/+ZgH6/9j/DQFQC/v/pwBTC1r/ZgH6/9j//wD6//8AzgBQC7AADQFQC/v/cABJCFIAEgB+CIkAfwM9DWcBpwMmDU8BEgB+CIkAvf/ICFkAWwNcDVIBfwM9DWcBvf/ICFkAsv/tCOb/VgNsDSEBWwNcDVIBsv/tCOb/9//SCIf/cwNhDfgAVgNsDSEB9//SCIf/WgCMCIL/ngNDDfYAcwNhDfgAWgCMCIL/kABOCN3/tQMoDR0BngNDDfYAkABOCN3/cABJCFIApwMmDU8BtQMoDR0BZgCxCUgADgCBCX0A2vy5DaD+/PzLDYz+DgCBCX0Awv85CVMAvfydDZD+2vy5DaD+wv85CVMAu/8OCev/uvyMDWj+vfydDZD+u/8OCev///8hCZP/1PyUDUb+uvyMDWj+//8hCZP/WgBjCY3/9/ytDUT+1PyUDUb+WgBjCY3/iACjCd3/Cf3GDWP+9/ytDUT+iACjCd3/ZgCxCUgA/PzLDYz+Cf3GDWP+dAC8ClYADwCzCm4AWgAiD+YChAAmD9wCDwCzCm4Avf/XCjoANwAyD9ACWgAiD+YCvf/XCjoAu/8PC+L/NwBJD6sCNwAyD9ACu/8PC+L/CwAvC6j/WABWD5MCNwBJD6sCCwAvC6j/cQAgC7j/ggBQD5oCWABWD5MCcQAgC7j/oADsCgUAlgA7D7oCggBQD5oCoADsCgUAdAC8ClYAhAAmD9wClgA7D7oC", "n": "KgR4KgR4KgR4KgR4vQZrvQZrvQZrvQZrgggOgggOgggOgggOpgimpgimpgimpgimDgaCDgaCDgaCDgaCbAS9bAS9bAS9bAS9eAMqeAMqeAMqeAMqJtBvJtBvJtBvJtBvzRBzzRBzzRBzzRBznEchnEchnEchnEchuk23uk23uk23uk23DhyFDhyFDhyFDhyFW9qwW9qwW9qwW9qwZrgYZrgYZrgYZrgYG0NpG0NpG0NpG0NpwgJvwgJvwgJvwgJvlcMglcMglcMglcMgtra4tra4tra4tra4DOSFDOSFDOSFDOSFViutViutViutViutXVUSXVUSXVUSXVUSH8NrH8NrH8NrH8Nrs9Nas9Nas9Nas9NaggkIggkIggkIggkIrzyyrzyyrzyyrzyyGkaZGkaZGkaZGkaZcR/QcR/QcR/QcR/Qc+Utc+Utc+Utc+Ut", "i": "AAACAAEAAAADAAIABAAGAAUABAAHAAYACAAKAAkACAALAAoADAAOAA0ADAAPAA4AEAASABEAEAATABIAFAAWABUAFAAXABYAGAAaABkAGAAbABoAHAAeAB0AHAAfAB4AIAAiACEAIAAjACIAJAAmACUAJAAnACYAKAAqACkAKAArACoALAAuAC0ALAAvAC4AMAAyADEAMAAzADIANAA2ADUANAA3ADYAOAA6ADkAOAA7ADoAPAA+AD0APAA/AD4AQABCAEEAQABDAEIARABGAEUARABHAEYASABKAEkASABLAEoATABOAE0ATABPAE4AUABSAFEAUABTAFIAVABWAFUAVABXAFYAWABaAFkAWABbAFoAXABeAF0AXABfAF4AYABiAGEAYABjAGIAZABmAGUAZABnAGYAaABqAGkAaABrAGoAbABuAG0AbABvAG4A"}};
function blGeo(d){const ab=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;};const P=new Int16Array(ab(d.p)),Nn=new Int8Array(ab(d.n)),I=new Uint16Array(ab(d.i));const pos=new Float32Array(P.length),nor=new Float32Array(Nn.length);for(let i=0;i<P.length;i++)pos[i]=P[i]/1000;for(let i=0;i<Nn.length;i++)nor[i]=Nn[i]/127;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();return g;}
let _crG=null,_trG=null;function trunkGeo(){if(!window.BLTREE)return new THREE.CylinderGeometry(0.3,0.4,2.4,6).translate(0,1.2,0);return _trG||(_trG=blGeo(BLTREE.trunk));}
function crownGeo(){if(window.BLTREE)return _crG||(_crG=blGeo(BLTREE.crown));return mergeG([new THREE.IcosahedronGeometry(1.7,1).translate(0,3.9,0),new THREE.IcosahedronGeometry(1.3,1).translate(.9,3.3,.3),new THREE.IcosahedronGeometry(1.25,1).translate(-.8,3.4,-.4),new THREE.IcosahedronGeometry(1.1,1).translate(.1,4.9,.2)]);}
const CROT=0;
function buildTerrain(grassT){const W0=1484,W1=1884,D0=-640,D1=640,S=4;const nx=(W1-W0)/S,nz=(D1-D0)/S;
  const geo=new THREE.PlaneGeometry(W1-W0,D1-D0,nx,nz).rotateX(-Math.PI/2).translate((W0+W1)/2,0,(D0+D1)/2);
  const p=geo.attributes.position,cols=new Float32Array(p.count*3),c=new THREE.Color(),c1=new THREE.Color('#ffffff'),c2=new THREE.Color('#7f9f6a'),c3=new THREE.Color('#c9b48a');
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const k=hillAmt(x,z);const y=k?gH0(x,z):-0.06;p.setY(i,y);c.copy(c1).lerp(c2,k*0.6);if(k>0.2&&distRoad(x,z)<6)c.copy(c3);cols[i*3]=c.r;cols[i*3+1]=c.g;cols[i*3+2]=c.b;}
  geo.setAttribute('color',new THREE.BufferAttribute(cols,3));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,RM('grass',{rx:(W1-W0)/6,ry:(D1-D0)/6,c:'#a3a596',far:[.32,1.9],vc:1,r:1,e:.2}));m.receiveShadow=true;scene.add(m);
  // dirt roads that follow the hills
  const pos=[],uv=[],idx=[];let base=0;
  for(const L of FROADS)for(let s2=0;s2<L.length-1;s2++){const [ax,az]=L[s2],[bx,bz]=L[s2+1];const len=Math.hypot(bx-ax,bz-az),n=Math.ceil(len/1.5);const dx=(bx-ax)/len,dz=(bz-az)/len,rx=-dz*4.5,rz=dx*4.5,CR=[-1,-.67,-.33,0,.33,.67,1];
    for(let k=0;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;for(const sd of CR){const X=x+rx*sd,Z=z+rz*sd;pos.push(X,groundY(X,Z)+(Math.abs(sd)>.9?.03:.14),Z);uv.push((sd+1)/2,t*len/8);}
      if(k<n)for(let c=0;c<6;c++){const a=base+k*7+c;idx.push(a,a+1,a+7,a+1,a+8,a+7);}}base+=(n+1)*7;}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));rg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));rg.setIndex(idx);rg.computeVertexNormals();
  const rm=new THREE.Mesh(rg,RM('dirt',{rx:2,ry:1.8,ds:1,r:1,e:.15,c:'#b8ae9e'}));rm.receiveShadow=true;scene.add(rm);
  // forest
  const pines=[],oaks=[],rocks=[];
  for(let k=0;k<5200&&pines.length+oaks.length<1000;k++){const x=rnd(1500,XMAX+70),z=rnd(-ZLIM-60,ZLIM+60);const a=hillAmt(x,z);if(a<0.25||Math.random()>a)continue;if(distRoad(x,z)<8)continue;if(Math.hypot(x-CABIN.x,z-CABIN.z)<30)continue;if(x>1562&&x<1600&&z>-112&&z<72||x<1576&&Math.random()<.6&&Math.abs(z+20)<100)continue;if(!rampClear(x,z,3))continue;
    const y=groundY(x,z),s3=rnd(0.8,1.5);(Math.random()<0.75?pines:oaks).push([x,y,z,s3]);if(x<XMAX&&Math.abs(z)<ZLIM)solidBox(x,z,0.7*s3,0.7*s3);}
  for(let k=0;k<160;k++){const x=rnd(1500,XMAX),z=rnd(-ZLIM,ZLIM);if(hillAmt(x,z)<0.5||distRoad(x,z)<8||!rampClear(x,z,3))continue;rocks.push([x,groundY(x,z),z,rnd(0.6,2.2)]);}
  const mt=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new V3(),ps=new V3(),col=new THREE.Color();
  pines.forEach(t=>folAdd(Math.random()<.5?'pine1':'pine2',t[0],t[1]-.15,t[2],Math.random()*6,t[3]*rnd(.75,1.05)));
  oaks.forEach(t=>folAdd(Math.random()<.5?'tree1':'tree2',t[0],t[1]-.15,t[2],Math.random()*6,t[3]*.95));
  const rk=new THREE.InstancedMesh((()=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.16*Math.sin(v.x*5.1+v.y*3.3)+.13*Math.sin(v.z*6.3-v.y*4.1)+.07*Math.sin(v.x*11+v.z*9);p.setXYZ(i,v.x*k,v.y*k,v.z*k);}g.computeVertexNormals();return g;})(),RM('rock',{rx:2,ry:1.5,r:.95}),rocks.length);rocks.forEach((r,n)=>{mt.compose(ps.set(r[0],r[1]+r[3]*0.3,r[2]),q.setFromAxisAngle(new V3(0.3,1,0.2).normalize(),Math.random()*6),sc.set(r[3],r[3]*0.7,r[3]*1.1));rk.setMatrixAt(n,mt);solidBox(r[0],r[2],r[3]*1.6,r[3]*1.6);});scene.add(rk);
  // hunter's cabin (Toad's hideout)
  const cy=groundY(CABIN.x,CABIN.z);const cab=new THREE.Group();cab.position.set(CABIN.x,cy,CABIN.z);
  PRP.put('cabin',0,0,0,CROT,1,cab);scene.add(cab);solidBox(CABIN.x,CABIN.z,9,7);
  forestMap={pines,oaks};}
let forestMap=null;
// ---- street life: traffic lights, bus stops, hydrants, bins ----
let tlHead=null,tlAxis=[],tlPhase=-1;
function lightState(axis){const t=now%20;const g=axis===0?t<8:(t>=10&&t<18),y=axis===0?(t>=8&&t<10):t>=18;return g?'g':y?'y':'r';}
function redAhead(){return false;}
const SROT=0;
// фонари, гидранты и урны вдоль настоящих улиц
function buildStreetProps(){const mt=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new V3(0,1,0),one=new V3(1,1,1),lamps=[],hy=[],bi=[],used=[];
  const ok=(x,z,r)=>{if(LAXR.flatD(x,z)<.45||solid(x,z)||used.some(p=>Math.hypot(p[0]-x,p[1]-z)<r))return false;for(const a of [-.7,.7])if(solid(x+a,z)||solid(x,z+a))return false;for(const s of SPEC)if(Math.abs(s.door.x-x)<5&&Math.abs(s.door.z+3-z)<8)return false;for(const s of METRO.ST)if(Math.hypot(s.p[0]-x,s.p[1]+4-z)<6)return false;return !(x>758&&x<805&&z>235&&z<277);};
  let sd=0;for(const [a,b,w] of LAXR.edges){const A=LAXR.cn[a],B=LAXR.cn[b],L=Math.hypot(B.x-A.x,B.z-A.z);if(L<24||A.x<BXW&&B.x<BXW)continue;const ux=(B.x-A.x)/L,uz=(B.z-A.z)/L;for(let s=12;s<L-8;s+=27){sd^=1;for(const e of [sd?1:-1,sd?-1:1]){let o=w-1;while(o<w+5&&LAXR.flatD(A.x+ux*s-uz*o*e,A.z+uz*s+ux*o*e)<.6)o+=.2;const x=A.x+ux*s-uz*o*e,z=A.z+uz*s+ux*o*e;if(!ok(x,z,11))continue;used.push([x,z]);lamps.push([x,z,Math.atan2(uz*e,-ux*e)]);
        const x2=x+ux*7,z2=z+uz*7;if(Math.random()<.32&&ok(x2,z2,3)){used.push([x2,z2]);hy.push([x2,z2]);}const x3=x-ux*1.4,z3=z-uz*1.4;if(Math.random()<.4&&ok(x3,z3,.9)){used.push([x3,z3]);bi.push([x3,z3]);}break;}}}
  if(!STG)return;const lp=new THREE.InstancedMesh(STG.lampPole,vcM,lamps.length),lh=new THREE.InstancedMesh(STG.lampLens,new THREE.MeshBasicMaterial({color:'#fff1c4'}),lamps.length),lg=FIT.lampGlow(lamps,STG.lampLens);lamps.forEach(([x,z,ry],n)=>{mt.compose(new V3(x,.15,z),q.setFromAxisAngle(up,ry),one);lp.setMatrixAt(n,mt);lh.setMatrixAt(n,mt);addBreak({x,z,kind:'lamp',rect:solidBox(x,z,.35,.35),hide:()=>{hideInst(lp,n);hideInst(lh,n);hideInst(lg,n);}});});lp.castShadow=true;lp.frustumCulled=lh.frustumCulled=false;
  const hm=new THREE.InstancedMesh(STG.hydrant,vcM,hy.length),bm=new THREE.InstancedMesh(STG.bin,vcM,bi.length);hy.forEach(([x,z],n)=>{mt.makeTranslation(x,.15,z);hm.setMatrixAt(n,mt);addBreak({x,z,kind:'hyd',rect:solidBox(x,z,.4,.4),hide:()=>hideInst(hm,n)});});bi.forEach(([x,z],n)=>{mt.makeTranslation(x,.15,z);bm.setMatrixAt(n,mt);addBreak({x,z,kind:'bin',rect:solidBox(x,z,.6,.6),hide:()=>hideInst(bm,n)});});hm.frustumCulled=bm.frustumCulled=false;scene.add(lp,lh,hm,bm);}
function updLights(){const t=Math.floor(now%20);const ph=t<8?0:t<10?1:t<18?2:3;if(ph===tlPhase||!tlHead)return;tlPhase=ph;const C={g:new THREE.Color('#38ff5a'),y:new THREE.Color('#ffd60a'),r:new THREE.Color('#ff2d2d')};
  for(let n=0;n<tlAxis.length;n++)tlHead.setColorAt(n,C[lightState(tlAxis[n])]);tlHead.instanceColor.needsUpdate=true;}
function curbSpot(min,max){return LAX.spot(min,max);}
function spawnParked(min,max){const s2=curbSpot(min,max);if(!s2)return null;const c=addCar(pick(['sedan','sedan','taxi','sport','pickup','van','truck']),null,s2.p.x,s2.p.z,s2.h,'parked');c.curb=true;return c;}
// ---------- HUMANS ----------
const G={thigh:new THREE.CylinderGeometry(.15,.122,.48,12).translate(0,-.24,0),shin:new THREE.CylinderGeometry(.122,.092,.44,12).translate(0,-.22,0),knee:new THREE.SphereGeometry(.124,12,8),
 shoe:new THREE.SphereGeometry(.13,12,8,0,Math.PI*2,0,Math.PI/2).scale(.78,.75,1.45),sole:new THREE.CylinderGeometry(.13,.13,.045,12).scale(.8,1,1.48),
 hip:new THREE.CylinderGeometry(.3,.31,.28,16).scale(1,1,.64),
 body:new THREE.LatheGeometry([[0,.95],[.27,.95],[.285,1.08],[.31,1.24],[.36,1.42],[.37,1.52],[.34,1.62],[.24,1.71],[.11,1.75],[0,1.76]].map(q=>new THREE.Vector2(q[0],q[1])),18).scale(1,1,.6),
 collar:new THREE.TorusGeometry(.12,.035,6,16).rotateX(Math.PI/2),belt:new THREE.CylinderGeometry(.287,.287,.06,16).scale(1,1,.64),buckle:new THREE.BoxGeometry(.08,.055,.02),
 shoulder:new THREE.SphereGeometry(.122,12,8),upper:new THREE.CylinderGeometry(.105,.09,.36,10).translate(0,-.18,0),fore:new THREE.CylinderGeometry(.09,.072,.32,10).translate(0,-.16,0),elbow:new THREE.SphereGeometry(.092,10,6),
 hand:new THREE.SphereGeometry(.085,10,8).scale(.85,1.2,.72),thumb:new THREE.SphereGeometry(.035,6,5).scale(1,1.6,1),
 neck:new THREE.CylinderGeometry(.085,.1,.2,10),head:new THREE.SphereGeometry(.235,22,16).scale(.92,1.04,.98),jaw:new THREE.SphereGeometry(.2,16,10).scale(.84,.6,.9),ear:new THREE.SphereGeometry(.05,8,6).scale(.5,1,.8),
 hair:new THREE.SphereGeometry(.252,18,10,0,Math.PI*2,0,Math.PI*.55).scale(.95,1.08,1.02),hairBack:new THREE.SphereGeometry(.235,14,10).scale(.96,.86,.86),spike:new THREE.ConeGeometry(.06,.18,6),hairLong:new THREE.BoxGeometry(.4,.34,.1),
 eyeW:new THREE.SphereGeometry(.048,10,8).scale(1,1.12,.55),eye:new THREE.SphereGeometry(.026,8,6),brow:new THREE.BoxGeometry(.1,.024,.03),mouth:new THREE.BoxGeometry(.085,.02,.02),
 nose:new THREE.SphereGeometry(.046,10,8).scale(.72,1,1.25),cap:new THREE.SphereGeometry(.262,16,8,0,Math.PI*2,0,Math.PI*.5).scale(.97,1,1.02),brim:new THREE.CylinderGeometry(.2,.2,.028,18).scale(1.05,1,.8),phone:new THREE.BoxGeometry(.05,.16,.09)};
// ================= ЛЮДИ: гладкие модели со скелетом, лицом, одеждой и волосами (основа MakeHuman, CC0; сборка blender-assets/people/) =================
const PPL=(()=>{const D=window.BLPPL,TX=window.BLPTX;if(!D||!TX)return null;
 const ab=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;};
 const f32=(b,k)=>{const a=new Int16Array(ab(b)),o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]/k;return o;};
 const N4=b=>{const a=new Int8Array(ab(b)),o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]/127;return new THREE.BufferAttribute(o,3);};
 const BN=D.BONES,TC={},MC={},GC={};
 const isSm=(typeof isTouch!=='undefined')&&isTouch;
 function tex(k,rep){if(TC[k])return TC[k];const t=new THREE.Texture(),im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;};im.src=TX[k].d;t.anisotropy=isSm?2:4;TC[k]=t;return t;}
 function geo(L,morph){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(f32(L.p,12000),3));g.setAttribute('normal',N4(L.nr));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(ab(L.uv)),2,true));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(ab(L.wi)),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(ab(L.ww)),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(ab(L.i)),1));
  if(L.m){g.morphTargetsRelative=true;g.morphAttributes.position=L.m.map(m=>{const q=new Uint16Array(ab(m.i)),d=new Int8Array(ab(m.d)),o=new Float32Array(L.n*3);for(let i=0;i<q.length;i++)for(let c=0;c<3;c++)o[q[i]*3+c]=d[i*3+c]/2500;return new THREE.BufferAttribute(o,3);});}
  L.g.forEach((x,i)=>g.addGroup(x[1],x[2],i));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.95,0),1.5);g.boundingBox=new THREE.Box3(new THREE.Vector3(-1.2,-.3,-1.2),new THREE.Vector3(1.2,2.3,1.2));return g;}
 function hgeo(m,k){const key=m+'/'+k;if(GC[key])return GC[key];const L=D[m].hair[k];if(!L)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(f32(L.p,30000),3));g.setAttribute('normal',N4(L.nr));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(ab(L.uv)),2,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(ab(L.i)),1));g.computeBoundingSphere();return GC[key]=g;}
 const bagM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 function mouthBag(n){const k='bag'+n;if(GC[k])return GC[k];const L=GC[n].l0,p=L.attributes.position.array,m=L.morphAttributes.position[1].array;let mx=0,b=-1;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i])<.006)mx=Math.max(mx,-m[i+1]);for(let i=0;i<p.length;i+=3)if(Math.abs(p[i])<.006&&-m[i+1]>mx*.6&&(b<0||p[i+1]>p[b+1]))b=i;
  const y=p[b+1],z=p[b+2],a=new THREE.SphereGeometry(1,14,8,Math.PI,Math.PI),mt=new THREE.Matrix4();a.applyMatrix4(mt.makeScale(.031,.03,.034));a.translate(0,y-.005,z-.034);const t=new THREE.CylinderGeometry(.03,.027,.0085,14,1,true,-1,2);t.translate(0,y+.0035,z-.045);
  const q=[a.toNonIndexed(),t.toNonIndexed()],P=[],N=[],C=[];q.forEach((g,j)=>{const c=j?[.93,.9,.84]:[.085,.022,.024];P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(...c);});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.applyMatrix4(GC[n].inv[BN.indexOf('head')]);g.computeBoundingSphere();return GC[k]=g;}
 function model(n){if(GC[n])return GC[n];const d=D[n],q=new THREE.Quaternion(),one=new THREE.Vector3(1,1,1);const bind=d.b.map(b=>new THREE.Matrix4().compose(new THREE.Vector3(b[0],b[1],b[2]),q.clone().set(b[3],b[4],b[5],b[6]),one));
  return GC[n]={d,bind,inv:bind.map(m=>m.clone().invert()),l0:geo(d.lod[0]),l1:geo(d.lod[1]),P:i=>new THREE.Vector3().setFromMatrixPosition(bind[BN.indexOf(i)])};}
 const col=(c,k)=>{const x=new THREE.Color(c);x.r=Math.min(1.25,x.r*k);x.g=Math.min(1.25,x.g*k);x.b=Math.min(1.25,x.b*k);return x;};
 function mat(key,mk){return MC[key]||(MC[key]=mk());}
 const std=o=>new THREE.MeshStandardMaterial(Object.assign({skinning:true,metalness:0,envMapIntensity:.45},o));
 const OUT={tee:['tee','tee','06'],shirt:['shirt','shirt','01'],jacket:['jacket','jacket','02'],work:['work','work','04'],suit:['suit',null,'04'],maxj:['jacket','jacket','06'],maxs:['suit',null,'04'],ftee:['ftee','ftee','05'],fshirt:['fshirt','fshirt','04'],granny:['fshirt','fshirt','01']};
 const BROW={tee:'001',shirt:'008',jacket:'002',work:'008',suit:'009',maxj:'001',maxs:'001',ftee:'006',fshirt:'005',granny:'011'};
 const KA={tee:1.12,shirt:1.35,jacket:1.12,work:1.15,suit:1.25,ftee:1.12,fshirt:1.4};
 function clothMat(m,part,c){const [t,n]=OUT[m];return mat('c'+t+part+c,()=>{const o={map:tex('cl_'+t),color:col(c,part==='pants'&&m!=='fshirt'&&m!=='granny'?1:KA[t]||1.15),roughness:m==='suit'?.72:.92,side:THREE.DoubleSide};if(n){o.normalMap=tex('cn_'+n);o.normalScale=new THREE.Vector2(.9,.9);}return std(o);});}
 function skinKey(o,m){if(o.sk)return o.sk;const f=m==='ftee'||m==='fshirt'||m==='granny',c=new THREE.Color(o.skin||'#f1c27d'),l=c.r*.4+c.g*.45+c.b*.15;if(m==='granny')return 'fo';if(m==='suit')return 'mo';return (f?'f':'m')+(l>.68?'l':l>.52?'a':'d');}
 function skinMat(k,skin,lod){return mat('s'+k+skin+lod,()=>{const a=TX['sk_'+k].c,s=new THREE.Color(skin||'#f1c27d'),x=new THREE.Color();const l=(s.r+s.g+s.b)*255/(a[0]+a[1]+a[2]),v=Math.min(1.0,Math.max(.62,.87+(l-1)*.6));x.setRGB(v,v,v);
   const t=std({map:tex('sk_'+k),color:x,roughness:.56,envMapIntensity:.35,morphTargets:!lod});t.onBeforeCompile=sh=>{ // мягкий тёплый свет по краям, как у настоящей кожи
    sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.5);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.32,.13,.09)*(.25+fr);}');};return t;});}
 const eyeMat=e=>mat('e'+e,()=>std({map:tex('ey_'+e),roughness:.12,envMapIntensity:.9}));
 const browMat=(b,c)=>mat('b'+b+c,()=>std({map:tex('br_'+b),color:new THREE.Color(c).multiplyScalar(.75),transparent:true,depthWrite:false,alphaTest:.06,roughness:1,morphTargets:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 const hairMat=(h,c)=>mat('h'+h+c,()=>std({skinning:false,map:tex('ha_'+h),color:new THREE.Color(c).multiplyScalar(1.05),roughness:.5,envMapIntensity:.55,alphaTest:.2,alphaToCoverage:true,side:THREE.DoubleSide}));
 const shoeMat=s=>mat('o'+s,()=>std({map:tex('sh_'+s),roughness:.6}));
 function capTex(){return TC.cap||(TC.cap=(()=>{const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#e6e6e6';x.fillRect(0,0,512,128);for(let i=0;i<9000;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*.09})`;x.fillRect(Math.random()*512,Math.random()*128,1.5,1.5);}for(let k=0;k<=6;k++){const u=k*512/6;x.fillStyle='rgba(0,0,0,.35)';x.fillRect(u-1,0,2,128);x.fillStyle='rgba(255,255,255,.35)';for(let y=0;y<128;y+=6){x.fillRect(u-6,y,1.5,3);x.fillRect(u+5,y,1.5,3);}}const t=new THREE.CanvasTexture(c);return t;})());}
 const capMat=c=>mat('k'+c,()=>std({skinning:false,map:capTex(),color:new THREE.Color(c),roughness:.9}));
 const HN={short02:'short02',short01:'short01',short03:'short03',short04:'short04',afro01:'afro01',ponytail01:'ponytail01',bob01:'bob01',bob02:'bob02',long01:'long01',Braid01:'braid01'};
 const V=new THREE.Vector3(),Q0=new THREE.Quaternion(),cl=(x,a,b)=>x<a?a:x>b?b:x;let far2=16*16;
 function mats(m,o,lod){const L=D[m].lod[lod].g,e=o.eye||'brown';return L.map(([g])=>g==='skin'?skinMat(skinKey(o,m),o.skin,lod):g==='eyes'?eyeMat(e):g==='brow'?browMat(BROW[m],o.hair||'#3b2a1a'):g==='shoes'?shoeMat(o.shoe||OUT[m][2]):clothMat(m,g,g==='pants'?o.pants:g==='inner'?'#ffffff':o.shirt));}
 function headwear(u,o){const h=u.hairG;while(h.children.length)h.remove(h.children[0]);const m=u.model,H=D[m].hair,ks=Object.keys(H).filter(k=>HN[k]);let k=o.hs2||ks[(u.hsi||0)%ks.length];if(!H[k]){const T=['tee','jacket',...Object.keys(D)].find(q=>D[q]&&D[q].hair&&D[q].hair[o.hs2]);if(o.hs2&&HN[o.hs2]&&T&&!o.hat){const x=new THREE.Mesh(hgeo(T,o.hs2),hairMat(HN[o.hs2],o.hair||'#3b2a1a'));x.castShadow=true;h.add(x);return;}k=ks[0];}
  const add=(g,mt)=>{const x=new THREE.Mesh(g,mt);x.castShadow=true;h.add(x);return x;};
  if(o.hat){const kc=H[k+'_cap']?k:ks.find(q=>H[q+'_cap']);if(kc&&!o.bald)add(hgeo(m,kc+'_cap'),hairMat(HN[kc],o.hair||'#3b2a1a'));add(hgeo(m,o.peak?'PEAK':'CAP'),capMat(o.hat));if(o.peak)u.peak=1;}
  else if(!o.bald)add(hgeo(m,k),hairMat(HN[k],o.hair||'#3b2a1a'));}
 function make(o){const g=new THREE.Group();g.rotation.order='YXZ';const m=o.m&&D[o.m]?o.m:'tee',R=model(m),d=R.d;
  const lift=new THREE.Group();g.add(lift);const root=new THREE.Group();lift.add(root);const pv=(p,par,rel)=>{const x=new THREE.Group();x.position.copy(p);if(rel)x.position.sub(rel);par.add(x);return x;};
  const O=new THREE.Vector3();const B={};B.hip=root;const torso=B.torso=pv(O,root);B.waistH=pv(O,root);const hp=R.P('head');const headG=B.head=pv(hp,torso);B.neckH=pv(hp,torso);
  for(const s of 'LR'){const h=R.P('leg'+s),k=R.P('knee'+s),a=R.P('foot'+s),sh=R.P('arm'+s),e=R.P('elb'+s);
   B['leg'+s]=pv(h,root);B['legH'+s]=pv(h,root);const kp=new THREE.Vector3(0,-h.distanceTo(k),0);B['knee'+s]=pv(kp,B['leg'+s]);B['kneeH'+s]=pv(kp,B['leg'+s]);B['foot'+s]=pv(new THREE.Vector3(0,-k.distanceTo(a),0),B['knee'+s]);
   sh.y-=.034;sh.x*=.94;B['arm'+s]=pv(sh,torso);B['armH'+s]=pv(sh,torso);const ep=new THREE.Vector3(0,-sh.distanceTo(e),0);B['elb'+s]=pv(ep,B['arm'+s]);B['elbH'+s]=pv(ep,B['arm'+s]);
   for(const [c,p] of [['fin','elb'],['fin2','fin'],['th','elb']]){const M4=R.inv[BN.indexOf(p+s)].clone().multiply(R.bind[BN.indexOf(c+s)]);const x=new THREE.Group();M4.decompose(x.position,x.quaternion,x.scale);x.scale.set(1,1,1);x.userData.q0=x.quaternion.clone();B[p+s].add(x);B[c+s]=x;}}
  const sk=new THREE.Skeleton(BN.map(b=>B[b]),R.inv);
  const mk=(geo,lod)=>{const x=new THREE.SkinnedMesh(geo,mats(m,o,lod));x.skeleton=sk;x.bindMatrix.identity();x.castShadow=true;x.receiveShadow=false;root.add(x);return x;};
  const b0=mk(R.l0,0),b1=mk(R.l1,1);b1.visible=false;b0.morphTargetInfluences=[0,0,0,0];
  const id=o.id!=null?o.id:Math.random()*2-1;b0.morphTargetInfluences[2]=Math.max(0,id);b0.morphTargetInfluences[3]=Math.max(0,-id);
  const bag=new THREE.Mesh(mouthBag(m),bagM);bag.visible=false;headG.add(bag);b0.userData.bag=bag;
  const hairG=new THREE.Group();headG.add(hairG);
  const hand=R.P('elbR').distanceTo(R.P('finR'));const gp=typeof G!=='undefined'&&G.phone;
  const add=(geo,mt,y,z,p)=>{const x=new THREE.Mesh(geo,mt);x.position.set(0,y,z);p.add(x);return x;};
  const gun=gp?add(GUNG.pistol,GUNM.pistol,-hand,.035,B.elbL):new THREE.Object3D(),phone=gp?add(G.phone,PMat('#20232a'),-hand,.05,B.elbL):new THREE.Object3D();gun.visible=phone.visible=false;gun.castShadow=true;
  const dm=()=>new THREE.Object3D();const u=g.userData={ppl:1,model:m,B,lift,hairG,b0,b1,sk,hand,hipY:R.P('legL').y,l1:-B.kneeL.position.y,l2:-B.footL.position.y,phone,root,torso,headG,legL:B.legL,legR:B.legR,kneeL:B.kneeL,kneeR:B.kneeR,armL:B.armL,armR:B.armR,elbL:B.elbL,elbR:B.elbR,gun,eyes:[dm(),dm(),dm(),dm()],mouth:dm(),gk:'pistol',phS:'L',hof:new THREE.Vector3(),air:0,ph:Math.random()*20,hsi:o.hs!=null?o.hs:0,grip:.32,parts:{}};
  u.eyes[0].scale.y=u.eyes[1].scale.y=.5;u.mouth.scale.y=.6;headwear(u,o);
  g.updateMatrixWorld=function(f){sync(g,g.userData);THREE.Object3D.prototype.updateMatrixWorld.call(this,f);};return g;}
 const half=(h,a)=>{h.quaternion.copy(Q0).slerp(a.quaternion,.5);};const X1=new THREE.Vector3(1,0,0),qx=new THREE.Quaternion();
 function sync(g,u){if(!g.visible)return;const B=u.B;
  if(typeof camera!=='undefined'){V.setFromMatrixPosition(g.matrixWorld);const near=V.distanceToSquared(camera.position)<far2;u.b0.visible=near;u.b1.visible=!near;}
  if(ANM)ANM.smooth(u);const mo=ANM&&u.mo;half(B.waistH,B.torso);if(mo){V.set(0,u.hipY+.1,0);B.waistH.position.copy(V).sub(V.clone().applyQuaternion(B.waistH.quaternion));}else B.waistH.position.set(0,0,0);B.waistH.scale.copy(B.torso.scale);half(B.neckH,B.head);
  for(const s of 'LR'){half(B['legH'+s],B['leg'+s]);half(B['kneeH'+s],B['knee'+s]);half(B['armH'+s],B['arm'+s]);half(B['elbH'+s],B['elb'+s]);
   if(!mo&&u.gl!==2){const lx=B['leg'+s].rotation.x,kx=B['knee'+s].rotation.x;B['foot'+s].rotation.x=cl(-(lx+kx)*.55,-.35,.6);}
   const c=u.fist?1.5:s==='L'&&u.gun.visible&&u.gk!=='grenade'||s===(u.phS||'R')&&u.phone.visible?1.2:s==='L'&&u.gun.visible?.75:s==='R'&&u.gun.visible?(u.gk==='pistol'?1.2:1.0):u.grip;for(const [b,k] of [['fin',1],['fin2',1.15],['th',c>1?.55:.2]]){const q=B[b+s];q.quaternion.copy(q.userData.q0).multiply(qx.setFromAxisAngle(X1,c*k));}}
  // опора на ногу: таз опускается ровно настолько, чтобы стопа стояла на земле
  const ext=s=>{const a=B['leg'+s].rotation.x;return u.l1*Math.cos(a)+u.l2*Math.cos(a+B['knee'+s].rotation.x);};
  if(mo)u.lift.position.y=ANM.lift(u);else if(u.gl===2)u.lift.position.y=0;else if(u.gl)u.lift.position.y=Math.max(ext('L'),ext('R'))-(u.l1+u.l2);else{const f=cl(Math.min(Math.abs(u.legL.rotation.x),Math.abs(u.legR.rotation.x))/1.2,0,1);u.lift.position.y=-(u.hipY-.92)*f;}
  if(u.S){const S=u.S,y=u.lift.position.y;if(S.yo){S.yo=0;S.y=S.ly-y;}if(S.nw){S.nw=0;S.yw=S.w;}if(S.yw)u.lift.position.y+=S.y*S.yw;S.ly=u.lift.position.y;}
  if(u.b0.visible){const i=u.b0.morphTargetInfluences;i[0]=Math.max(.13,cl((.5-u.eyes[0].scale.y)/.38,0,1));i[1]=cl((u.mouth.scale.y-.6)/2.2,0,1)*.72;}u.b0.userData.bag.visible=u.b0.visible&&u.b0.morphTargetInfluences[1]>.04;}
 function dress(g,o){let u=g.userData;const nm=o.m&&D[o.m]?o.m:'tee';if(nm!==u.model){const id=u.b0.morphTargetInfluences,n=make(o);u.sk.dispose();g.remove(u.lift);g.add(n.userData.lift);Object.assign(u,n.userData);u.b0.morphTargetInfluences[2]=id[2];u.b0.morphTargetInfluences[3]=id[3];}const m=u.model;u.b0.material=mats(m,o,0);u.b1.material=mats(m,o,1);headwear(u,o);}
 // бронежилет полиции
 function vestTex(){return TC.vest||(TC.vest=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#1b2028';x.fillRect(0,0,1024,512);
   for(let i=0;i<26000;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.16)';x.fillRect(Math.random()*1024,Math.random()*512,2,1);}
   for(const o of [0,512]){for(let y=250;y<480;y+=30){x.fillStyle='rgba(255,255,255,.06)';x.fillRect(o+30,y,452,13);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(o+30,y+13,452,2);for(let k=o+30;k<o+482;k+=38){x.fillStyle='rgba(0,0,0,.45)';x.fillRect(k,y,2,13);}}
    x.fillStyle='#0f1217';x.fillRect(o+(o?96:110),o?120:150,o?320:292,o?78:58);x.fillStyle='#f2f4f6';x.font='bold '+(o?62:46)+'px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('ПОЛИЦИЯ',o+256,o?161:181,o?300:270);}
   return new THREE.CanvasTexture(c);})());}
 function vest(g){const u=g.userData,d=D[u.model].vest;if(!d)return;const ge=GC.vest||(GC.vest=geo(d));const x=new THREE.SkinnedMesh(ge,mat('vest',()=>std({map:vestTex(),roughness:.85,side:THREE.DoubleSide})));x.skeleton=u.sk;x.bindMatrix.identity();x.castShadow=true;u.root.add(x);u.vest=x;}
 function dispose(g){const u=g.userData;if(u&&u.sk){u.sk.dispose();}}
 function preload(){for(const k in TX)tex(k);}
 return {make,dress,vest,dispose,D,mat,std,tex,preload,hgeo,model};})();
PPL.preload();
function makeHuman(o){return PPL.make(o);}
function dress(g,o){PPL.dress(g,o);}
function voAmp(){if(!voSrc||!cut.an){cut.amp=null;return;}if(cut.at===now)return;cut.at=now;cut.an.getByteTimeDomainData(cut.ab);let m=0;for(let i=0;i<256;i+=2){const v=Math.abs(cut.ab[i]-128);if(v>m)m=v;}cut.amp=(cut.amp||0)+(Math.min(1,m/52)-(cut.amp||0))*.55;}
function faceAnim(u,t,talk){if(talk&&cut.active)voAmp();const ph=u.ph||0;const bt=(t+ph)%3.7;const bl=bt<0.12?0.12:1;for(let i=0;i<2;i++)u.eyes[i].scale.y=bl*.5;for(let i=2;i<4;i++)u.eyes[i].visible=bl>0.5;
  if(u.mouth)u.mouth.scale.set(talk?0.68:.8,talk?.6+(cut.active&&cut.amp!=null?cut.amp*2.6:Math.abs(Math.sin(t*13+ph))*2.4):.6,1);}
function animHuman(g,spd,t,aim,talk,act){if(ANM&&g.userData.ppl)ANM.human(g,spd,t,aim,talk,act);else animOld(g,spd,t,aim,talk);}
function animOld(g,spd,t,aim,talk){const u=g.userData;if(ANM&&u.ppl){ANM.reset(u);ANM.gunRest(u);u.key='o';}u.gl=1;u.fist=0;u.elbL.rotation.z=u.elbR.rotation.z=0;u.headG.rotation.z=0;if(u.eyes)faceAnim(u,t,talk);if(u.phone)u.phone.visible=false;u.root.rotation.y=0;const s=Math.min(spd/3.8,1.25),run=spd>4.6;const ph=t*(run?10.5:7.2);const sn=Math.sin(ph),cs=Math.cos(ph);
  const sw=(run?0.95:0.62)*s;const fw=a=>a>0?a:a*0.72;u.legL.rotation.x=fw(sn)*sw;u.legR.rotation.x=fw(-sn)*sw;u.legL.rotation.z=u.legR.rotation.z=0;
  const kb=run?1.35:0.75;u.kneeL.rotation.x=0.05+s*kb*Math.max(0,cs)*(run?1:0.9)+(run?0.25*s:0);u.kneeR.rotation.x=0.05+s*kb*Math.max(0,-cs)*(run?1:0.9)+(run?0.25*s:0);
  const tp=t+(u.ph||0);const breathe=Math.sin(tp*2.2)*0.012;
  u.root.position.y=s>0.05?Math.abs(cs)*(run?0.09:0.045)*Math.min(1,s)-0.02*s:breathe;u.root.rotation.x=run?0.2*s:0.05*s;
  u.root.position.x=s<0.05?Math.sin(tp*0.45)*0.03:-sn*(run?0.02:0.03)*Math.min(1,s);u.root.rotation.z=s<0.05?Math.sin(tp*0.45)*0.025:sn*0.035*s;u.root.rotation.y=s<0.05?0:-sn*(run?0.12:0.09)*Math.min(1,s);
  u.torso.rotation.y=sn*(run?0.26:0.2)*Math.min(1.2,s);u.torso.rotation.z=s<0.05?Math.sin(tp*1.1)*0.015:0;u.torso.scale.set(1,1+(s<0.05?Math.sin(tp*2.2)*0.008:0),1);
  const look=s<0.05&&!talk&&!aim?Math.sin(tp*0.33)*0.55*Math.max(0,Math.sin(tp*0.17)):0;
  u.headG.rotation.x=talk?Math.sin(t*8)*0.09:(s<0.05?Math.sin(tp*0.7)*0.04:0.05*s);u.headG.rotation.y=talk?Math.sin(t*2.3)*0.15:-u.torso.rotation.y*0.8+look;
  const ab=(run?0.9:0.55)*s;
  u.armL.rotation.x=talk?-0.6+Math.sin(t*9)*0.4:-sn*ab;u.armL.rotation.z=s<0.05?-0.09-Math.sin(tp*2.2)*0.01:-0.1;u.elbL.rotation.x=talk?-0.9:-(run?1.45+0.2*sn:0.3+0.3*Math.max(0,-sn))*Math.max(0.15,Math.min(1,s))-(s<0.05?0.15:0);
  if(aim){u.armR.rotation.x=-Math.PI/2;u.armR.rotation.z=0;u.elbR.rotation.x=0;u.armL.rotation.x=-1.52;u.armL.rotation.z=0.52;u.elbL.rotation.x=-0.12;}
  else{u.armR.rotation.x=talk?-0.3+Math.sin(t*7)*0.3:sn*ab;u.armR.rotation.z=s<0.05?0.09+Math.sin(tp*2.2)*0.01:0.1;u.elbR.rotation.x=talk?-0.6:-(run?1.45-0.2*sn:0.3+0.3*Math.max(0,sn))*Math.max(0.15,Math.min(1,s))-(s<0.05?0.15:0);}}
function posePhone(g,t){const u=g.userData;if(ANM&&u.mo){ANM.phone(u);return;}u.armR.rotation.x=-0.35;u.armR.rotation.z=-0.55;u.elbR.rotation.x=-2.35;if(u.phone)u.phone.visible=true;u.headG.rotation.z=-0.12;u.headG.rotation.y=Math.sin(t*0.8)*0.25;u.armL.rotation.x=Math.sin(t*1.7)*0.25-0.2;u.elbL.rotation.x=-0.6;}
function poseLook(g,t){const u=g.userData;u.headG.rotation.y=Math.sin(t*0.9)*0.9;u.armL.rotation.z=-0.5;u.armR.rotation.z=0.5;u.elbL.rotation.x=u.elbR.rotation.x=-1.25;u.elbL.rotation.z=1.0;u.elbR.rotation.z=-1.0;u.armL.rotation.x=u.armR.rotation.x=0.4;}
function poseStretch(g,t){const u=g.userData;const k=Math.max(0,Math.sin(t*1.3));u.armL.rotation.x=u.armR.rotation.x=-2.8*k;u.elbL.rotation.x=u.elbR.rotation.x=-0.5*k;u.root.rotation.x=-0.12*k;u.headG.rotation.x=-0.3*k;}
function poseWave(g,t){const u=g.userData;u.armR.rotation.x=-2.7;u.armR.rotation.z=-0.3+Math.sin(t*9)*0.35;u.elbR.rotation.x=-0.4;}
function poseKO(g){const u=g.userData;if(ANM){ANM.reset(u);u.key='ko';}u.gl=0;u.armL.rotation.z=-0.95;u.armR.rotation.z=0.75;u.armL.rotation.x=u.armR.rotation.x=-0.3;u.elbL.rotation.x=u.elbR.rotation.x=-0.3;u.legL.rotation.z=-0.16;u.legR.rotation.z=0.12;u.legL.rotation.x=u.legR.rotation.x=0;u.kneeL.rotation.x=0.4;u.kneeR.rotation.x=0.1;u.headG.rotation.y=0.6;u.root.position.y=0;u.root.rotation.x=0;if(u.eyes){u.eyes[0].scale.y=u.eyes[1].scale.y=0.12;u.eyes[2].visible=u.eyes[3].visible=false;}}
function poseGuard(g,pn,t,s){const u=g.userData;if(ANM&&u.mo){ANM.guard(g,pn,s||0,t);return;}u.fist=1;const bob=Math.sin(t*6)*0.05;u.armL.rotation.x=u.armR.rotation.x=-0.75+bob;u.armL.rotation.z=-0.12;u.armR.rotation.z=0.12;u.elbL.rotation.x=u.elbR.rotation.x=-1.95;
  if(pn===1){u.armR.rotation.x=-1.6;u.armR.rotation.z=-0.1;u.elbR.rotation.x=-0.12;u.torso.rotation.y=-0.3;}else if(pn===2){u.armL.rotation.x=-1.6;u.armL.rotation.z=0.1;u.elbL.rotation.x=-0.12;u.torso.rotation.y=0.3;}u.headG.rotation.x=0.12;}
function poseHandsUp(g,t){const u=g.userData;if(ANM){ANM.reset(u);u.key='up';}u.armL.rotation.x=u.armR.rotation.x=-2.9;u.armL.rotation.z=-0.28;u.armR.rotation.z=0.28;u.elbL.rotation.x=u.elbR.rotation.x=-0.35+Math.sin(t*6)*0.05;u.legL.rotation.x=u.legR.rotation.x=0;u.kneeL.rotation.x=u.kneeR.rotation.x=0.05;u.headG.rotation.x=0.1;}
function poseHit(g,k){const u=g.userData;if(ANM&&u.mo){ANM.hit(u,k);return;}u.root.rotation.x=-0.35*k;u.headG.rotation.x=-0.4*k;u.armL.rotation.x=u.armR.rotation.x=-0.6*k;u.armL.rotation.z=-0.6*k;u.armR.rotation.z=0.6*k;}
function poseSit(g){const u=g.userData;if(ANM){ANM.reset(u);u.key='sit';}u.gl=0;u.legL.rotation.x=u.legR.rotation.x=-1.35;u.kneeL.rotation.x=u.kneeR.rotation.x=1.45;u.armL.rotation.x=u.armR.rotation.x=-1.0;u.elbL.rotation.x=u.elbR.rotation.x=-0.5;u.root.position.y=0;u.root.rotation.x=0.1;u.torso.rotation.y=0;}
const RS={z:.3,y:.2,rx:.3,lx:-1.35,k:1.25,L:[-.22,-.28,-1.2],R:[-.3,-.08,-1.2]};
const RIDE={z:.56,y:-.04,rx:.2,lx:-1.5,lz:.3,k:1.5,hx:-.14,ax:-1.05,az:.45,e:-.4};
// посадка: таз на сиденье, стопы на опоре, ладони на руле. Точки заданы от таза, нога и рука сами сгибаются
const _sa=new V3(),_sb=new V3(),_sc=new V3(),_sd=new V3(),_sm=new THREE.Matrix4(),_sq=new THREE.Quaternion();
function legTo(u,s,x,y,z,px,pitch){const A=u['leg'+s],K=u['knee'+s],a=u.l1,b=u.l2;_sa.set(x,y,z).sub(A.position);const L=clamp(_sa.length(),.25,(a+b)*.985);_sa.normalize();const ca=clamp((a*a+L*L-b*b)/(2*a*L),-1,1),sa=Math.sqrt(1-ca*ca);
  _sb.set(px,1,.7);_sb.addScaledVector(_sa,-_sb.dot(_sa)).normalize();_sc.copy(_sa).multiplyScalar(ca).addScaledVector(_sb,sa);_sd.copy(_sa).multiplyScalar(L).addScaledVector(_sc,-a).normalize();const c=clamp(_sc.dot(_sd),-1,1);
  _sa.copy(_sc).multiplyScalar(c).sub(_sd);if(_sa.lengthSq()<1e-6)_sa.copy(_sb);_sa.normalize();_sc.negate();_sb.crossVectors(_sc,_sa);_sm.makeBasis(_sb,_sc,_sa);A.quaternion.setFromRotationMatrix(_sm);K.rotation.set(Math.acos(c),0,0);
  _sq.copy(A.quaternion).multiply(K.quaternion).invert();u.B['foot'+s].quaternion.copy(_sq).multiply(_sm.identity()&&new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch||0,(s==='L'?-1:1)*.12,0,'YXZ')));}
// o: lift подъём таза над стойкой, lean наклон спины, hand[x,y,z] и foot[x,y,z] от таза, kn развод коленей
function seatPose(g,o){const u=g.userData;poseSit(g);u.gl=2;u.root.rotation.set(0,0,0);u.torso.rotation.set(o.lean,0,o.side||0);u.headG.rotation.set(-o.lean*.75,0,-(o.side||0)*.7);u.hof.set(0,o.dy||0,0);ANM.pivots(u);u.fist=o.hand?1:0;if(u.phone)u.phone.visible=false;
  const hy=u.hipY,ha=u.hipY-u.l1-u.l2,f=o.foot;legTo(u,'L',-f[0],hy+f[1]+ha,f[2],-(o.kn||.25),o.pitch);legTo(u,'R',f[0],hy+f[1]+ha,f[2],o.kn||.25,o.pitch);
  if(o.hand){const h=o.hand,y0=hy+(o.dy||0);_sq.copy(u.torso.quaternion).invert();for(const s of 'LR'){const e=s==='L'?-1:1;_sa.set(e*h[0],y0+h[1],h[2]).sub(u.root.position).sub(u.torso.position).applyQuaternion(_sq);_sb.set(e*(o.el||.75),-1,-.35);ANM.reach(u,s,_sa,_sb,-e*(o.tw==null?.9:o.tw));}}
  else{u.armL.rotation.set(-.55,0,.05);u.armR.rotation.set(-.55,0,-.05);u.elbL.rotation.x=u.elbR.rotation.x=-.8;}}
// скутер и мотоцикл: где таз, руль и подножки (от центра, y от земли)
const RID={scooter:{hip:[.97,-.17],lean:.1,hand:[.31,1.09,.25],foot:[.13,.335,.2],kn:.3},moto:{hip:[.88,-.33],lean:.27,hand:[.33,1.1,.24],foot:[.2,.3,-.03],kn:.42,pitch:.12}};
function poseRide(g,m){if(!ANM||!PRP.ok&&!m)return poseRide0(g,m);const u=g.userData,r0=RID[m?'moto':'scooter'],w=u.rw||0,r=w>.01||u.rl?Object.assign({},r0,{lean:r0.lean-w*.5+(u.rl||0)}):r0,y=m?RIDE.y:RS.y,z=-(m?RIDE.z:RS.z),dy=r.hip[0]-y-u.hipY,dz=r.hip[1]-z;
  seatPose(g,{lean:r.lean,side:u.rs||0,dy,kn:r.kn,pitch:r.pitch,el:.8,hand:[r.hand[0],r.hand[1]-r.hip[0],r.hand[2]-r.hip[1]],foot:[r.foot[0],r.foot[1]-r.hip[0],r.foot[2]-r.hip[1]]});u.root.position.z+=dz;u.key='ride';u.inT=.25;}
function poseRide0(g,m){if(m){const u=g.userData,r=RIDE;poseSit(g);u.fist=1;u.root.rotation.x=r.rx;u.legL.rotation.x=u.legR.rotation.x=r.lx;u.legL.rotation.z=-r.lz;u.legR.rotation.z=r.lz;u.kneeL.rotation.x=u.kneeR.rotation.x=r.k;u.headG.rotation.x=r.hx;u.armL.rotation.x=u.armR.rotation.x=r.ax;u.armL.rotation.z=-r.az;u.armR.rotation.z=r.az;u.elbL.rotation.x=u.elbR.rotation.x=r.e;return;}const u=g.userData;poseSit(g);u.fist=1;if(PRP.ok){const r=RS;u.root.rotation.x=r.rx;u.legL.rotation.x=u.legR.rotation.x=r.lx;u.legL.rotation.z=-.16;u.legR.rotation.z=.16;u.kneeL.rotation.x=u.kneeR.rotation.x=r.k;u.headG.rotation.x=-.1;u.armL.rotation.x=r.L[0];u.armL.rotation.z=r.L[1];u.elbL.rotation.x=r.L[2];u.armR.rotation.x=r.R[0];u.armR.rotation.z=r.R[1];u.elbR.rotation.x=r.R[2];return;}u.root.rotation.x=0.52;u.legL.rotation.x=u.legR.rotation.x=-1.55;u.legL.rotation.z=-0.3;u.legR.rotation.z=0.3;u.kneeL.rotation.x=u.kneeR.rotation.x=1.3;u.headG.rotation.x=-0.38;u.armL.rotation.x=u.armR.rotation.x=-1.62;u.armL.rotation.z=-0.17;u.armR.rotation.z=0.17;u.elbL.rotation.x=u.elbR.rotation.x=-0.12;}
// оружие в руке: ствол смотрит по -y, верх по +z
const GUNI={},GUNM={},GUNG=(()=>{const D=window.BLGUN,TX={},o={};
 const U=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;};
 // d: куда смотрит ствол у исходной модели, gy/gz: место ладони, muz: дуло, sup: вторая рука, mag: магазин
 const I={pistol:{d:-1,gy:.052,gz:.078,muz:[0,-.19,.08],sup:[.035,-.012,-.012],mag:[.01,.01,-.11],tw:.8,me:.55,r:.42},smg:{d:1,gy:.075,gz:-.07,muz:[0,-.42,.16],sup:[.012,-.27,.075],mag:[0,-.2,-.03],tw:1.2,me:.5,r:.5},shotgun:{d:-1,gy:.105,gz:.215,muz:[0,-.72,.06],sup:[.012,-.35,-.01],mag:[0,-.12,-.01],tw:2.4,me:.35,r:.5},grenade:{d:1,gy:.045,gz:0,muz:[0,0,0],sup:null,me:.3,r:.6}};
 const tx=h=>{if(TX[h])return TX[h];const im=new Image(),t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;im.onload=()=>{t.needsUpdate=true;};im.src=D.t[h].d;return TX[h]=t;};
 for(const k in I){const q=GUNI[k]=I[k],C=D.m['g_'+k],P=[],N=[],UV=[],X=[];const g=new THREE.BufferGeometry(),M2=[];
  for(const e of C.g){const p=new Int16Array(U(e.p)),n=new Int8Array(U(e.n)),u=e.u?new Int16Array(U(e.u)):null,ix=new Uint16Array(U(e.i)),b=P.length/3,s=q.d;
   for(let i=0;i<p.length;i+=3){P.push(p[i]/C.s*s,-(p[i+2]/C.s-q.gz)*s,p[i+1]/C.s-q.gy);N.push(n[i]/127*s,-n[i+2]/127*s,n[i+1]/127);}for(let i=0;i<p.length/3*2;i++)UV.push(u?u[i]/e.us:0);
   g.addGroup(X.length,ix.length,M2.length);for(const i of ix)X.push(b+i);const T=D.t[e.m];M2.push(new THREE.MeshStandardMaterial({map:T?tx(e.m):null,color:T?(k==='smg'?'#c9ccd2':'#ffffff'):'#444a52',roughness:q.r,metalness:q.me,envMapIntensity:.9}));}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(X);g.computeBoundingSphere();o[k]=g;GUNM[k]=M2;}
 return o;})();
function gunMuz(u,out){u.gun.updateWorldMatrix(true,false);return u.gun.localToWorld(out.fromArray((GUNI[u.gk]||GUNI.pistol).muz));}
function setGun(u,k){if(!GUNG[k])k='pistol';u.gk=k;const g=GUNG[k];if(u.gun&&u.gun.isMesh&&u.gun.geometry!==g){u.gun.geometry=g;u.gun.material=GUNM[k];}}
// ================= ЖИВЫЕ ДВИЖЕНИЯ: записи настоящих людей (100STYLE CC BY 4.0, CMU, Microsoft Rocketbox MIT; сборка blender-assets/anim/) =================
const ANM=(()=>{const D=window.BLANM;if(!D||!PPL)return null;
 const i16=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Int16Array(u.buffer);};
 const C={};for(const k in D.C){const c=D.C[k],q=i16(c.q),p=i16(c.p),Q=new Float32Array(q.length),P=new Float32Array(p.length);for(let i=0;i<q.length;i++)Q[i]=q[i]/32767;for(let i=0;i<p.length;i++)P[i]=p[i]/8000;C[k]={n:c.n,d:c.d,v:c.v,h:c.h,Q,P,once:/^(jab|cross)/.test(k)};}
 // l записи = R игры (левая рука персонажа у +x)
 const JN=['root','torso','headG','legR','legL','kneeR','kneeL','footR','footL','armR','armL','elbR','elbL'];
 const B=(u,i)=>i===7?u.B.footR:i===8?u.B.footL:u[JN[i]];
 const FEM={ftee:1,fshirt:1,granny:1};
 const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),qc=new THREE.Quaternion(),qi=new THREE.Quaternion(),v1=new THREE.Vector3(),v2=new THREE.Vector3(),v3=new THREE.Vector3(),v4=new THREE.Vector3(),v5=new THREE.Vector3(),v6=new THREE.Vector3(),m4=new THREE.Matrix4(),UP=new THREE.Vector3(0,1,0),AX=new THREE.Vector3(1,0,0),AZ=new THREE.Vector3(0,0,1);
 const cl=(x,a,b)=>x<a?a:x>b?b:x,wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),st=x=>{x=cl(x,0,1);return x*x*(3-2*x);};
 // записать кадр клипа в суставы (маска: с какого по какой)
 function put(u,c,ph,from,to,amp){const n=c.n;let f,i,j;if(c.once){f=cl(ph,0,1)*(n-1);i=Math.min(n-2,f|0);j=i+1;}else{f=(ph-Math.floor(ph))*n;i=(f|0)%n;j=(i+1)%n;}const w=f-Math.floor(f);const Q=c.Q;
  for(let k=from;k<to;k++){const a=(i*13+k)*4,b=(j*13+k)*4;let x=Q[a]+(Q[b]-Q[a])*w,y=Q[a+1]+(Q[b+1]-Q[a+1])*w,z=Q[a+2]+(Q[b+2]-Q[a+2])*w,s=Q[a+3]+(Q[b+3]-Q[a+3])*w;
   if(Q[a]*Q[b]+Q[a+1]*Q[b+1]+Q[a+2]*Q[b+2]+Q[a+3]*Q[b+3]<0){x=Q[a];y=Q[a+1];z=Q[a+2];s=Q[a+3];}
   const o=B(u,k).quaternion.set(x,y,z,s).normalize();if(amp&&amp!==1&&k>2){qa.copy(o);if(qa.w<0)qa.set(-qa.x,-qa.y,-qa.z,-qa.w);const an=2*Math.acos(Math.min(1,qa.w)),sn=Math.sqrt(Math.max(0,1-qa.w*qa.w));if(sn>1e-3){v1.set(qa.x/sn,qa.y/sn,qa.z/sn);o.setFromAxisAngle(v1,an*amp);}}}
  if(from===0){const P=c.P,a=i*4,b=j*4,s=u.hipY/c.h;u.hof.set((P[a]+(P[b]-P[a])*w)*s,0,(P[a+2]+(P[b+2]-P[a+2])*w)*s);u.air=Math.max(0,P[a+3]+(P[b+3]-P[a+3])*w)*s;}}
 // таз и поясница поворачиваются вокруг себя, а не вокруг пола
 function pivots(u){v1.set(0,u.hipY,0);v2.copy(v1).applyQuaternion(u.root.quaternion);u.root.position.copy(v1).sub(v2).add(u.hof);
  v1.set(0,u.hipY+.1,0);v2.copy(v1).applyQuaternion(u.torso.quaternion);u.torso.position.copy(v1).sub(v2);}
 function reset(u){for(let i=0;i<13;i++)B(u,i).rotation.set(0,0,0);u.root.position.set(0,0,0);u.torso.position.set(0,0,0);u.torso.scale.set(1,1,1);u.mo=0;u.fr=1;}
 const rx=(o,a)=>o.quaternion.multiply(qb.setFromAxisAngle(AX,a));
 function crouch(u,a){for(const s of 'LR'){rx(u['leg'+s],-a);rx(u['knee'+s],a*1.75);rx(u.B['foot'+s],-a*.75);}}
 // рука тянется к точке (в осях корпуса): T точка ладони, pole куда смотрит локоть, tw поворот кисти
 function reach(u,s,T,pole,tw){const A=u['arm'+s],E=u['elb'+s],a=-E.position.y,b=u.hand-.035;v1.copy(T).sub(A.position);const L=cl(v1.length(),Math.abs(a-b)+.02,(a+b)*.995);v1.normalize();const ca=cl((a*a+L*L-b*b)/(2*a*L),-1,1),sa=Math.sqrt(1-ca*ca);
  v2.copy(pole).addScaledVector(v1,-pole.dot(v1)).normalize();v3.copy(v1).multiplyScalar(ca).addScaledVector(v2,sa);v4.copy(v1).multiplyScalar(L).addScaledVector(v3,-a).normalize();
  const c=cl(v3.dot(v4),-1,1);v5.copy(v4).addScaledVector(v3,-c);if(v5.lengthSq()<1e-6)v5.copy(v2).negate();v5.normalize();v2.copy(v3).negate();v6.crossVectors(v2,v5);m4.makeBasis(v6,v2,v5);A.quaternion.setFromRotationMatrix(m4);E.quaternion.setFromAxisAngle(AX,-Math.acos(c));if(tw)E.quaternion.multiply(qb.setFromAxisAngle(UP,tw));}
 const f0=new THREE.Vector3(),up0=new THREE.Vector3(),T1=new THREE.Vector3(),T2=new THREE.Vector3(),mid=new THREE.Vector3(),pl=new THREE.Vector3(),gq=new THREE.Quaternion(),tq=new THREE.Quaternion(),off=new THREE.Vector3();
 // ружьё держат руки: h место хвата от середины плеч, f направление ствола, r наклон, sup рука на цевье
 function hold(u,h,f,roll,sup,supT,sw){const G=GUNI[u.gk]||GUNI.pistol;tq.copy(u.root.quaternion).multiply(u.torso.quaternion).invert();mid.copy(u.armL.position).add(u.armR.position).multiplyScalar(.5);
  f0.copy(f).normalize().applyQuaternion(tq);up0.copy(UP).applyQuaternion(tq);if(roll)up0.applyAxisAngle(f0,roll);
  v1.copy(f0).negate();v2.copy(up0).addScaledVector(v1,-up0.dot(v1)).normalize();v3.crossVectors(v1,v2);m4.makeBasis(v3,v1,v2);gq.setFromRotationMatrix(m4);
  T1.copy(h).applyQuaternion(tq).add(mid);pl.set(-.55,-1,-.15).applyQuaternion(tq);reach(u,'L',T1,pl,0);
  qc.copy(u.armL.quaternion).multiply(u.elbL.quaternion).invert();u.gun.quaternion.copy(qc).multiply(gq);u.gun.position.set(.022,-u.hand+.04,.012);
  // где на самом деле оказалось оружие
  off.copy(u.gun.position).applyQuaternion(u.elbL.quaternion).add(u.elbL.position).applyQuaternion(u.armL.quaternion).add(u.armL.position);
  if(sup){T2.fromArray(sup).applyQuaternion(gq).add(off);if(supT){v1.copy(supT).applyQuaternion(tq).add(mid);T2.lerp(v1,sw);}pl.set(.5,-1,.1).applyQuaternion(tq);reach(u,'R',T2,pl,G.tw||0);}}
 function phone(u){u.phone.visible=true;qc.copy(u.headG.quaternion);u.headG.quaternion.multiply(qa.setFromAxisAngle(AZ,.1));T1.set(-.135,.045,.065).applyQuaternion(qc).add(u.headG.position);pl.set(-.5,-1,.25);reach(u,'L',T1,pl,0);qa.copy(u.armL.quaternion).multiply(u.elbL.quaternion).invert();
  u.phone.quaternion.copy(qa).multiply(qc).multiply(qb.setFromAxisAngle(AX,-.5));u.phone.scale.set(.3,.95,.85);v1.set(-.1,.045,.06).applyQuaternion(qc).add(u.headG.position);v2.copy(u.elbL.position).applyQuaternion(u.armL.quaternion).add(u.armL.position);u.phone.position.copy(v1.sub(v2)).applyQuaternion(qa);}
 function gunRest(u){u.gun.quaternion.set(0,0,0,1);u.gun.position.set(u.gk==='grenade'?.045:.022,-u.hand+(u.gk==='grenade'?-.01:.04),.012);}
 const ID=new THREE.Quaternion(),hv=new THREE.Vector3(),fv=new THREE.Vector3(),sv=new THREE.Vector3();
 function upright(u,yaw,pitch,k){// корпус ровно к цели, как бы ни шли ноги
  qa.setFromAxisAngle(UP,yaw).multiply(qb.setFromAxisAngle(AX,pitch));qc.copy(u.root.quaternion).invert().multiply(qa);u.torso.quaternion.slerp(qc,k);}
 function headTo(u,yaw,pitch,k){qa.setFromAxisAngle(UP,yaw).multiply(qb.setFromAxisAngle(AX,pitch));qc.copy(u.root.quaternion).multiply(u.torso.quaternion).invert().multiply(qa);u.headG.quaternion.slerp(qc,k);}
 function human(g,spd,t,aim,talk,act){const u=g.userData,fem=FEM[u.model];
  const A=u.an||(u.an={t:t,x:g.position.x,z:g.position.z,vx:0,vz:0,ry:g.rotation.y,yr:0,ph:Math.random(),id:(Math.random()*997)|0,rc:0});
  let d=t-A.t;A.t=t;if(!(d>0&&d<.3))d=.016;
  const dx=g.position.x-A.x,dz=g.position.z-A.z,jump=Math.hypot(dx,dz)>1.5,k=1-Math.exp(-d*12);if(!jump){A.vx+=(dx/d-A.vx)*k;A.vz+=(dz/d-A.vz)*k;}A.x=g.position.x;A.z=g.position.z;
  A.yr+=(cl(wr(g.rotation.y-A.ry)/d,-6,6)-A.yr)*(1-Math.exp(-d*7));A.ry=g.rotation.y;A.rc*=Math.exp(-d*13);
  reset(u);u.mo=1;u.gl=0;u.fist=0;if(u.eyes)faceAnim(u,t,talk);if(u.phone)u.phone.visible=false;
  const armed=u.gun.visible,long=armed&&(u.gk==='smg'||u.gk==='shotgun');
  let nm,ph,amp=1,yaw=0;
  const step=spd<.25&&!act&&!u.brk&&Math.abs(A.yr)>1.3;
  if(step){nm='walk';amp=.42;A.ph+=d*Math.min(1.9,.9+Math.abs(A.yr)*.16);A.ph-=Math.floor(A.ph);ph=A.ph;}
  else if(spd<.25){nm=act||(talk&&!aim?(fem?'ft':'mt')+(1+(A.id+Math.floor(t/7))%3):(fem?'fi':'mi')+(1+(A.id+Math.floor((t+A.id)/14))%4));if(!C[nm])nm='mi1';ph=(t+(act?0:A.id))/C[nm].d;}
  else{const rel=aim?wr(Math.atan2(A.vx,A.vz)-g.rotation.y):0;let bk=false;if(aim){if(Math.abs(rel)>1.75){bk=true;yaw=wr(rel-Math.PI);}else yaw=rel;yaw=cl(yaw,-1.2,1.2);A.yw=(A.yw||0)+(yaw-(A.yw||0))*(1-Math.exp(-d*10));yaw=A.yw;}
   if(spd<2.3)nm=bk?'back':aim||armed?'walk':(u.model==='granny'?'old':u.wk||(u.wk=fem?['strut','walk2','walk','strut'][A.id%4]:['walk','walk2','pock','walk','proud','rush'][A.id%6]));
   else nm=spd<4.9?'jog':'run';
   if(u.model==='granny'&&nm!=='old')amp=.75;
   if(u.brk)nm='walk';const c=C[nm],v=c.v*u.hipY/c.h,r=cl(spd/v,.55,nm==='run'?1.45:1.5);if(spd/v>r)amp*=Math.min(1.22,1+(spd/v-r)*.5);
   if(u.brk){amp=.85;A.ph+=d*3.3;}else A.ph+=d/c.d*r*(bk&&nm!=='back'?-1:1);A.ph-=Math.floor(A.ph);ph=A.ph;}
  u.key=nm;u.inT=.24;put(u,C[nm],ph,0,13,amp);if(u.brk){u.key='brk';u.inT=.1;u.air=0;{const r=u.brkA||0;v1.set(Math.cos(r),0,-Math.sin(r));u.root.quaternion.premultiply(qa.setFromAxisAngle(v1,-.27*u.brk));}crouch(u,.34*u.brk);rx(u.torso,.12*u.brk);rx(u.headG,.14*u.brk);u.armL.quaternion.premultiply(qa.setFromAxisAngle(AZ,-.42*u.brk));u.armR.quaternion.premultiply(qa.setFromAxisAngle(AZ,.42*u.brk));u.hof.y=0;}
  if(u.model==='granny'&&nm==='old'){u.root.quaternion.slerp(ID,.45);u.torso.quaternion.slerp(ID,.5);u.headG.quaternion.slerp(ID,.4);}else if(nm==='walk'||nm==='walk2')rx(u.headG,-.14);
  if(yaw)u.root.quaternion.premultiply(qa.setFromAxisAngle(UP,yaw));
  else if(spd>1){const P=u.trn!=null,ln=P?cl(-Math.atan(A.yr*spd/9.8)*.34,-.36,.36):cl(-A.yr*spd*.012,-.2,.2);u.root.quaternion.premultiply(qa.setFromAxisAngle(AZ,ln));if(P&&!aim)u.headG.quaternion.premultiply(qa.setFromAxisAngle(AZ,-ln*.6));}
  if(!aim&&u.trn){u.torso.quaternion.premultiply(qa.setFromAxisAngle(UP,u.trn*.2));u.headG.quaternion.premultiply(qa.setFromAxisAngle(UP,u.trn*.42));}
  if(!aim&&u.acl&&!u.brk){u.root.quaternion.premultiply(qa.setFromAxisAngle(AX,cl(u.acl*.013,-.2,.17)));rx(u.headG,-cl(u.acl*.008,-.12,.1));if(u.acl<-3)crouch(u,Math.min(.16,-u.acl*.01));}
  if(u.dip>0){u.dip=Math.max(0,u.dip-d*3.2);crouch(u,Math.sin(Math.min(1,u.dip)*Math.PI)*.45);}
  gunRest(u);
  if(u.rel!=null){// перезарядка: рука достаёт новый магазин с пояса
   const q=u.rel,G=GUNI[u.gk]||GUNI.pistol;upright(u,-.12,.1,.85);u.key+='r';const lg=long;hv.set(lg?-.17:-.1,lg?-.2:-.12,lg?.2:.36);fv.set(.28,.3,.9);
   let w;if(u.gk==='shotgun'){w=.5-.5*Math.cos(q*Math.PI*2*3);sv.set(.12,-.5,.16);}else{w=q<.18?0:q<.45?st((q-.18)/.27):q<.75?1-st((q-.45)/.3):0;sv.set(.2,-.6,.05);}
   hold(u,hv,fv,-.35,q>.86||q<.08?G.sup:G.mag||G.sup,sv,w);headTo(u,-.05,.35,.8);}
  else if(u.thr!=null&&u.thr<1){// бросок гранаты
   const q=u.thr;u.key+='t';upright(u,q<.3?-.5:-.5+st((q-.3)/.35)*.95,q<.3?-.12:.18*st((q-.3)/.3),.9);tq.copy(u.root.quaternion).multiply(u.torso.quaternion).invert();mid.copy(u.armL.position);
   if(q<.3)hv.set(-.16,.3,-.18);else{const e=st((q-.3)/.28),e2=st((q-.58)/.4);hv.set(-.16+e*.12+e2*.18,.3-e*.12-e2*.6,-.18+e*.72-e2*.25);}
   T1.copy(hv).applyQuaternion(tq).add(mid);pl.set(-.8,-.5,-.2).applyQuaternion(tq);reach(u,'L',T1,pl,0);headTo(u,0,0,.8);}
  else if(aim&&u.gk==='grenade'){upright(u,-.45,-.04,.9);u.key+='g';tq.copy(u.root.quaternion).multiply(u.torso.quaternion).invert();T1.set(-.17,.22,-.12).applyQuaternion(tq).add(u.armL.position);pl.set(-.8,-.5,-.2).applyQuaternion(tq);reach(u,'L',T1,pl,0);T2.set(-.02,.02,.5).applyQuaternion(tq).add(u.armR.position);pl.set(.6,-1,0).applyQuaternion(tq);reach(u,'R',T2,pl,0);headTo(u,0,-(u.ap||0),.85);}
  else if(aim){u.key+='a';u.inT=.16;const p=cl(u.ap||0,-.7,.7),bl=long?-.42:-.05,sw=Math.sin(t*1.7)*.006,rc=A.rc;if(spd<.25){u.root.quaternion.premultiply(qa.setFromAxisAngle(UP,bl*.8));crouch(u,.13);}
   upright(u,bl,.1-p*.55-rc*.05,.92);const G=GUNI[u.gk]||GUNI.pistol;const cp=Math.cos(p),sp=Math.sin(p),y=(long?-.07:.03)+sw,z=(u.gk==='shotgun'?.21:long?.27:.5)-rc*.045;hv.set(long?-.085:-.015,y*cp+z*sp,z*cp-y*sp);const pe=p+rc*(long?.07:.16);fv.set(0,Math.sin(pe),Math.cos(pe));
   hold(u,hv,fv,0,G.sup);headTo(u,long?-.04:0,.04-p,.88);if(long)u.headG.quaternion.multiply(qa.setFromAxisAngle(AZ,.13));}
  else if(long){u.key+='l';const run=spd>2.3,b=spd>.25?Math.sin(ph*Math.PI*4)*.018*(run?1.6:1):Math.sin(t*1.6)*.005;hv.set(-.13,(run?-.3:-.38)+b,.24);fv.set(.62,run?.12:-.42,.5);if(spd<.25)upright(u,0,.03,.4);const G=GUNI[u.gk];hold(u,hv,fv,.1,G.sup);}
  else if(armed){rx(u.elbL,-.12);}
  if(u.carry&&!aim){u.key+='c';const y=u.armL.position.y-.36;for(const [s,e] of [['L',-1],['R',1]]){T1.set(e*.205,y,.34);pl.set(e*.7,-1,-.4);reach(u,s,T1,pl,-e*.5);}}
  else if(u.push>.12&&!aim&&!long){u.key+='d';u.inT=.14;const w=Math.min(1,u.push*1.6);tq.copy(u.root.quaternion).multiply(u.torso.quaternion).invert();for(const [s,e] of spd>4?[['L',-1],['R',1]]:[['R',1]]){hv.set(e*.02,-.1,.3+.2*w).applyQuaternion(tq);T1.copy(u['arm'+s].position).add(hv);pl.set(e*.6,-1,-.1).applyQuaternion(tq);reach(u,s,T1,pl,-e*.3);}}
  pivots(u);}
 function guard(g,pn,s,t){// боксёрская стойка и удары
  const u=g.userData,A=u.an;if(!A||!u.mo)return;const still=!/^(walk|jog|run|back|old|strut|proud|pock|rush)/.test(u.key);u.fist=1;u.inT=.13;let c,ph;
  if(pn){c=C[pn===1?(A.id++&1?'jab2':'jab'):(A.id&1?'cross2':'cross')];if(A.pc&&A.ps===s)c=A.pc;A.pc=c;A.ps=s;ph=.18+(t-s)/c.d;u.key=u.key+'p'+s;}else{c=C.bg;ph=t/c.d;u.key+='b';}
  const yw=u.root.quaternion.clone();put(u,c,ph,still?0:1,still?13:3);if(!still)u.root.quaternion.copy(yw);put(u,c,ph,9,13);if(!still){qa.copy(u.torso.quaternion);u.torso.quaternion.slerp(qb.copy(yw).invert().multiply(qa),.6);}pivots(u);}
 function hit(u,k){rx(u.torso,-.32*k);u.torso.quaternion.multiply(qb.setFromAxisAngle(UP,.25*k));rx(u.headG,-.3*k);if(u.mo){crouch(u,.18*k);pivots(u);}}
 // сглаживание: новая поза не включается рывком, а вытекает из старой
  function smooth(u){if(!u.fr)return;u.fr=0;const n=now;let S=u.S;if(!S)S=u.S={o:[],l:[],t:9,T:.2,key:'',n:-9,p:new THREE.Vector3(),lp:new THREE.Vector3(),tp:new THREE.Vector3(),lt:new THREE.Vector3(),y:0,ly:0};
  const dl=n-S.n,ok=S.o.length&&dl<.35&&dl>=0;let ch=u.key!==S.key;if(!S.o.length)for(let i=0;i<13;i++){S.o.push(new THREE.Quaternion());S.l.push(new THREE.Quaternion());}
  if(ok&&!ch)for(let i=0;i<13;i++){const o=B(u,i).quaternion,l=S.r&&S.r[i];if(l&&Math.abs(o.dot(l))<.92){ch=true;break;}}
  S.t+=dl;if(!ok)S.t=9;else if(ch){S.t=dl;S.T=u.inT||.22;for(let i=0;i<13;i++){const o=S.o[i].copy(S.l[i]).multiply(qi.copy(B(u,i).quaternion).invert());if(o.w<0)o.set(-o.x,-o.y,-o.z,-o.w);}S.p.copy(S.lp).sub(u.root.position);S.tp.copy(S.lt).sub(u.torso.position);S.yo=1;}
  S.key=u.key;S.n=n;if(!S.r){S.r=[];for(let i=0;i<13;i++)S.r.push(new THREE.Quaternion());}
  const x=S.t/S.T,w=x>=1?0:(1-x)*(1-x)*(1+2*x);S.w=w;
  for(let i=0;i<13;i++){const o=B(u,i).quaternion;S.r[i].copy(o);if(w)o.premultiply(qa.copy(ID).slerp(S.o[i],w));S.l[i].copy(o);}
  if(w){u.root.position.addScaledVector(S.p,w);u.torso.position.addScaledVector(S.tp,w);}S.lp.copy(u.root.position);S.lt.copy(u.torso.position);S.nw=1;}
 // самая низкая точка стоп стоит на земле
 function lift(u){let lo=9;for(const s of 'LR'){const L=u['leg'+s],F=u.B['foot'+s],ha=u.hipY-u.l1-u.l2;v1.copy(L.position);v2.set(0,-u.l1,0).applyQuaternion(L.quaternion);v1.add(v2);qa.copy(L.quaternion).multiply(u['knee'+s].quaternion);v2.set(0,-u.l2,0).applyQuaternion(qa);v1.add(v2);qa.multiply(F.quaternion);
   for(const [z,up] of [[.15,0],[-.06,0],[.215,.015]]){v3.set(0,-ha+up,z).applyQuaternion(qa).add(v1).applyQuaternion(u.root.quaternion);if(v3.y<lo)lo=v3.y;}}return -(lo+u.root.position.y)+(u.air||0);}
 return {C,look:headTo,human,guard,reset,crouch,hit,smooth,lift,pivots,rx,reach,phone,gunRest,put};})();
function poseJump(g,vy){const u=g.userData,k=vy>0?1:.6;if(!ANM||!u.mo)return;u.key=vy>0?'j1':'j2';u.inT=.2;const Q=(o,x,z)=>o.rotation.set(x,0,z||0);Q(u.legL,-1.0*k);Q(u.kneeL,1.45*k);Q(u.legR,vy>0?.35:-.25);Q(u.kneeR,vy>0?.75:.55);Q(u.B.footL,.35);Q(u.B.footR,.5);u.air=0;u.hof.set(0,0,0);
 if(!player.aiming){Q(u.armL,vy>0?.35:-.3,-.55);Q(u.armR,vy>0?-1.0:-.4,.6);Q(u.elbL,-.9);Q(u.elbR,-1.0);if(u.gun.visible)ANM.gunRest(u);}ANM.pivots(u);u.jmp=1;}

const SKIN=['#f6cfb0','#ecb98f','#cf9468','#9c6440','#ffe0c8','#7a4a2c'],HAIR=['#3b2a1a','#111','#a0522d','#e8c37a','#777','#a8481c'];
const SHIRT=['#7b2d26','#e9d8a6','#5f0f40','#94d2bd','#9b8b7a','#264653','#f4a261','#bde0fe','#ef476f','#118ab2','#06d6a0','#ffd166','#2a6f97','#8338ec','#3a86ff','#fb5607','#adb5bd','#fff','#2b9348'],PANTS=['#111318','#a58e6f','#7d8597','#d8cfc0','#22223b','#4a4e69','#3d405b','#6b705c','#1d3557','#5e503f'];
const PMOD=['tee','tee','tee','shirt','shirt','shirt','jacket','jacket','jacket','work','suit','ftee','ftee','ftee','ftee','fshirt','fshirt','fshirt','granny'],SUITC=['#2b2d42','#343a40','#3d2b1f','#1d3557','#495057'];
const randLook=()=>{const m=pick(PMOD),f=m[0]==='f'||m==='granny',old=m==='suit'||m==='granny';return {m,shirt:m==='suit'?pick(SUITC):pick(SHIRT),pants:pick(PANTS),skin:pick(SKIN),hair:old?pick(['#8a8a8a','#c9c9c9','#5b4a3c']):pick(HAIR),hat:!old&&Math.random()<(f?0.08:0.22)?pick(SHIRT):null,hs:rint(0,3),bald:m!=='granny'&&!f&&Math.random()<.07,eye:pick(['brown','brown','brown','blue','green','grey'])};};
const NPC={
 pepe:{m:'shirt',sk:'mm',shirt:'#fff',pants:'#e63946',skin:'#f1c27d',hair:'#111',hat:'#ffffff'},
 toad:{m:'suit',shirt:'#6a040f',pants:'#111',skin:'#e0ac69',hair:'#4a5a3a',hat:null},
 crow:{m:'work',shirt:'#212529',pants:'#343a40',skin:'#e0ac69',hair:'#111',hat:'#d00000'},
 bingo:{m:'tee',eye:'brown',shirt:'#38b000',pants:'#22223b',skin:'#c68642',hair:'#111',hat:'#004b23'},
 gena:{m:'jacket',shirt:'#ffbe0b',pants:'#3a0ca3',skin:'#f1c27d',hair:'#6c584c',hat:null},thief:{m:'work',shirt:'#111',pants:'#111',skin:'#e0ac69',hair:'#111',hat:'#ff006e'},racer:{m:'tee',shirt:'#ff006e',pants:'#111',skin:'#c68642',hair:'#111',hat:'#ff006e'},
 red:{m:'shirt',sk:'ml',eye:'green',shirt:'#70e000',pants:'#3d405b',skin:'#ffdbac',hair:'#e85d04'},
 den:{m:'jacket',shirt:'#2b9348',pants:'#1d3557',skin:'#8d5524',hair:'#111'},
 pit:{m:'jacket',sk:'mm',shirt:'#6c757d',pants:'#343a40',skin:'#e0ac69',hair:'#bbb',hat:'#5e503f'},
 cop:{m:'work',peak:1,shirt:'#3a86ff',pants:'#1d3557',skin:'#e0ac69',hair:'#111',hat:'#1d3557'},
};
const OUTFITS=[
 {name:'форма курьера',id:0,hs:0,eye:'blue',shirt:'#e63946',pants:'#264653',hat:'#e63946',skin:'#f1c27d',hair:'#5a3825',price:0},
 {name:'синяя куртка',m:'maxj',id:0,hs:0,eye:'blue',shirt:'#3a86ff',pants:'#22223b',hat:null,skin:'#f1c27d',hair:'#5a3825',price:150},
 {name:'зелёная толстовка',m:'maxj',id:0,hs:0,eye:'blue',shirt:'#2a9d8f',pants:'#3d405b',hat:'#264653',skin:'#f1c27d',hair:'#5a3825',price:150},
 {name:'жёлтая футболка',id:0,hs:0,eye:'blue',shirt:'#ffd166',pants:'#577590',hat:null,skin:'#f1c27d',hair:'#5a3825',price:120},
 {name:'чёрный костюм',m:'maxs',id:0,hs:0,eye:'blue',shirt:'#222',pants:'#111',hat:'#111',skin:'#f1c27d',hair:'#5a3825',price:400},
 {name:'розовая рубашка',id:0,hs:0,eye:'blue',shirt:'#ff8fab',pants:'#f1faee',hat:'#ff8fab',skin:'#f1c27d',hair:'#5a3825',price:200},
 {name:'спортивный костюм',id:0,hs:0,eye:'blue',shirt:'#f8f9fa',pants:'#1d3557',hat:'#e76f51',skin:'#f1c27d',hair:'#5a3825',price:250},
];

// ---------- PEOPLE ----------
const people=[];let uid=0;
// ---- экипировка полицейских из Blender: бронежилет с подсумками, рацией и надписью ПОЛИЦИЯ, пояс с кобурой и дубинкой
const GEAR=(()=>{const D=window.BLGEAR;if(!D)return null;const o={};for(const k in D){const d=kitDec(D[k]);const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(d.P,3));g.setAttribute('normal',new THREE.BufferAttribute(d.N,3));g.setAttribute('color',new THREE.BufferAttribute(d.C,3));g.setIndex(new THREE.BufferAttribute(d.I,1));g.computeBoundingSphere();o[k]=g;}return o;})();
function addGear(g){PPL.vest(g);}
function addPerson(kind,o,x,z){if(o===NPC.cop||o===NPC.crow)o=Object.assign({},o,{skin:pick(SKIN),hair:pick(HAIR.slice(0,3)),hs:rint(0,2)});const g=makeHuman(o);if(kind==='cop')addGear(g);if(ADM.big)g.userData.headG.scale.setScalar(1.9);g.position.set(x,0,z);scene.add(g);const p={kind,g,o,hp:100,max:100,t:Math.random()*9,state:'walk',timer:0,ko:false,id:++uid,spd:0,nextShot:0};people.push(p);return p;}
function removePerson(p){if(!p)return;if(p.folk)FOLK.un(p);scene.remove(p.g);PPL.dispose(p.g);if(p.icon)scene.remove(p.icon);const i=people.indexOf(p);if(i>=0)people.splice(i,1);}
function setIcon(p,tex){if(p.icon){scene.remove(p.icon);p.icon=null;}if(!tex)return;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false}));s.scale.set(0.8,0.8,0.8);s.renderOrder=9;p.icon=s;scene.add(s);}
function face(p,x,z){const g=p.g||p;g.rotation.y=Math.atan2(x-g.position.x,z-g.position.z);}
function placePed(p,near){LAX.ped(p,near||WP);}
function spawnPed(near){const p=addPerson('ped',randLook(),0,0);{const h=rnd(.93,1.06),w=h*rnd(.96,1.15);p.g.scale.set(w,h,w);}placePed(p,near);return p;}

// ---------- CARS ----------
const cars=[];
const CARCOL=[['#a3151d','красный'],['#1f4f94','синий'],['#d9b23a','жёлтый'],['#1f5c43','зелёный'],['#eceff1','белый'],['#1b1d22','чёрный'],['#c98a9a','розовый'],['#c4561a','оранжевый']];
const CT={sedan:{name:'седан',lat:24,rear:1.35,max:30,acc:15,turn:2.3,r:2.1,cs:[1.38,0,-1.38],hw:1.02,cruise:12},
 van:{name:'фургон',lat:18,rear:1.35,max:24,acc:11,turn:1.9,r:2.4,cs:[1.38,0,-1.38],hw:1.05,cruise:11},
 scooter:{name:'скутер',lat:22,rear:0.62,max:21,acc:16,turn:2.8,r:1.1,cs:[0.55,-0.55],hw:0.42,bike:1,cruise:11},
 police:{name:'полицейская машина',lat:24,rear:1.35,max:25,acc:12,turn:2.2,r:2.1,cs:[1.38,0,-1.38],hw:1.02,cruise:12},
 sport:{name:'спорткар',lat:30,rear:1.35,max:40,acc:24,turn:2.5,r:2.1,cs:[1.38,0,-1.38],hw:1.02,cruise:17},
 taxi:{name:'такси',lat:24,rear:1.35,max:31,acc:15,turn:2.3,r:2.1,cs:[1.38,0,-1.38],hw:1.02,cruise:13},
 pickup:{name:'пикап',lat:20,rear:1.5,max:27,acc:13,turn:2.0,r:2.3,cs:[1.25,-1.25],hw:1.05,cruise:12},
 truck:{name:'грузовик',lat:13,rear:2.5,max:19,acc:7,turn:1.5,r:3.6,cs:[2.6,0,-2.6],hw:1.25,cruise:9,big:1},
 bus:{name:'автобус',lat:12,rear:3.2,max:17,acc:6,turn:1.35,r:5,cs:[3.8,1.3,-1.3,-3.8],hw:1.3,cruise:8,big:1},
 moto:{name:'мотоцикл',lat:26,rear:0.7,max:36,acc:22,turn:3.0,r:1.1,cs:[0.6,-0.6],hw:0.42,bike:1,cruise:15}};
const TRAFFIC_MIX=[['sedan',30],['taxi',12],['sport',9],['van',10],['pickup',11],['truck',9],['bus',7],['moto',9],['scooter',8]];
function pickType(){let r=Math.random()*TRAFFIC_MIX.reduce((a,b)=>a+b[1],0);for(const [t,w] of TRAFFIC_MIX){if((r-=w)<0)return t;}return 'sedan';}
function carPts(c){const h=c.heading,fx=Math.sin(h),fz=Math.cos(h),P=c.g.position;return c.T.cs.map(o=>({x:P.x+fx*o,z:P.z+fz*o}));}
// ---- car damage: dents, broken lights, lost bumpers, smoke, fire, burnout
const fx3=[];const puffT=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.6,'rgba(255,255,255,0.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
function puff(x,y,z,col,size,life,vy,op){if(fx3.length>140)return;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:col,transparent:true,depthWrite:false,opacity:op||0.7}));m.position.set(x,y,z);m.scale.setScalar(size);scene.add(m);fx3.push({m,t:0,life,vy:vy||1.2,vx:rnd(-0.4,0.4),vz:rnd(-0.4,0.4),s0:size,op:op||0.7});}
function updFx3(){for(let i=fx3.length-1;i>=0;i--){const f=fx3[i];f.t+=dt;const k=f.t/f.life;if(k>=1){scene.remove(f.m);f.m.material.dispose();fx3.splice(i,1);continue;}f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;f.m.scale.setScalar(f.s0*(1+k*1.6));f.m.material.opacity=f.op*(1-k);}
  for(let i=debris.length-1;i>=0;i--){const d=debris[i];d.t+=dt;const P=d.m.position;if(d.t<4){d.vy-=18*dt;P.x+=d.vx*dt;P.y+=d.vy*dt;P.z+=d.vz*dt;d.m.rotation.x+=d.rx*dt;d.m.rotation.z+=d.rz*dt;if(P.y<0.08){P.y=0.08;d.vy=Math.abs(d.vy)*0.3;d.vx*=0.6;d.vz*=0.6;d.rx*=0.5;d.rz*=0.5;}}
    if(d.t>40||d2(P,WP)>200){scene.remove(d.m);debris.splice(i,1);}}
  for(const c of [...cars])if(c.burnt&&now-c.deadT>90&&d2(c.g.position,WP)>90&&c!==player.lastCar)removeCar(c);
  for(const c of cars){if(!c.dmg||c.dmg<45)continue;if(d2(c.g.position,WP)>120)continue;c.smT=(c.smT||0)-dt;if(c.smT>0)continue;const h=c.heading,P=c.g.position,hl=Math.abs(c.T.cs[0])+0.8;
    const hx=P.x+Math.sin(h)*hl,hz=P.z+Math.cos(h)*hl;
    if(c.burnt){c.smT=0.18;puff(P.x+rnd(-.5,.5),P.y+1.3,P.z+rnd(-.5,.5),'#2b2b2b',1.6,2.6,2.2,0.6);if(c.fireT>0){c.fireT-=0.18;puff(P.x+rnd(-.8,.8),P.y+1.0,P.z+rnd(-.8,.8),Math.random()<.5?'#ff7b00':'#ffd166',1.1,0.6,2.5,0.9);}}
    else if(c.dmg>=80){c.smT=0.12;puff(hx,P.y+1.1,hz,'#333',1.1,1.8,1.8,0.65);if(Math.random()<0.5)puff(hx,P.y+1.0,hz,'#ff7b00',0.7,0.45,2,0.9);}
    else{c.smT=c.dmg>=60?0.16:0.3;puff(hx,P.y+1.0,hz,c.dmg>=60?'#777':'#bbb',0.8,1.6,1.4,0.55);}}}
const debris=[];
function dropPart(c,m){if(!m||!m.parent)return;m.updateMatrixWorld();const wp=new V3(),wq=new THREE.Quaternion(),ws=new V3();m.matrixWorld.decompose(wp,wq,ws);m.parent.remove(m);m.position.copy(wp);m.quaternion.copy(wq);m.scale.copy(ws);scene.add(m);
  debris.push({m,t:0,vx:Math.sin(c.heading)*(c.speed||0)*0.4+rnd(-2,2),vy:rnd(2,4),vz:Math.cos(c.heading)*(c.speed||0)*0.4+rnd(-2,2),rx:rnd(-4,4),rz:rnd(-4,4)});}
function sparks(x,y,z,n){for(let i=0;i<n;i++)puff(x+rnd(-.3,.3),y+rnd(0,.4),z+rnd(-.3,.3),Math.random()<.5?'#ffd166':'#fff3a0',0.25,0.25,rnd(1,3),1);}
function dentCar(c,wx,wz,depth){const g=c.g;g.updateMatrixWorld();const inv=new THREE.Matrix4();const lp=new V3();const cen=new V3();const v=new V3();
  g.traverse(m=>{if(!m.isMesh||!m.userData.body)return;if(!m.userData.own){m.geometry=m.geometry.clone();m.userData.own=1;}
    inv.copy(m.matrixWorld).invert();lp.set(wx,(c.T.big?1.2:0.75)+g.position.y,wz).applyMatrix4(inv);cen.set(0,0,0).applyMatrix4(inv.copy(m.matrixWorld).invert().multiply(g.matrixWorld));
    const pa=m.geometry.attributes.position;let ch=false;const R=1.15;for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i);const d=v.distanceTo(lp);if(d>R)continue;const k=(1-d/R);const dir=new V3(cen.x-lp.x,0,cen.z-lp.z);const dl=dir.length()||1;
      const amt=depth*k*k;v.x+=dir.x/dl*amt;v.z+=dir.z/dl*amt;v.y-=amt*0.25;pa.setXYZ(i,v.x,v.y,v.z);ch=true;}
    if(ch){pa.needsUpdate=true;m.geometry.computeVertexNormals();}});}
function carImpact(c,imp,wx,wz){if(ADM.carGod&&c===player.car)return;if(!c||c.burnt||c.noDmg||imp<5)return;const mine=c===player.car||c===player.lastCar;if(mine&&imp<9)return;const old=c.dmg||0;const add=(imp-(mine?9:5))*(c.T.big?0.9:1.6)*(mine?0.4:1);c.dmg=Math.min((mission||c.story)?79:100,old+add);
  const P=c.g.position;const h=c.heading;const lx=(wx-P.x)*Math.cos(h)-(wz-P.z)*Math.sin(h),lz=(wx-P.x)*Math.sin(h)+(wz-P.z)*Math.cos(h);
  dentCar(c,wx,wz,Math.min(0.32,imp*0.014));if(imp>9)sparks(wx,P.y+0.6,wz,Math.min(10,imp|0));
  const u=c.g.userData;const front=lz>0.6,back=lz<-0.6;
  if(imp>11){for(const L of (front?u.heads:back?u.tails:[])||[]){if(Math.sign(L.position.x)===Math.sign(-lx)||Math.abs(lx)<0.5){L.material=M('#333');}}
    if(front&&u.bumpF&&c.dmg>30){dropPart(c,u.bumpF);u.bumpF=null;}if(back&&u.bumpR&&c.dmg>30){dropPart(c,u.bumpR);u.bumpR=null;}
    if(c.dmg>25&&u.mirrors&&u.mirrors.length&&Math.abs(lx)>0.6&&!front&&!back){const mi=u.mirrors.findIndex(m=>Math.sign(m.position.x)===Math.sign(-lx));if(mi>=0){dropPart(c,u.mirrors[mi]);u.mirrors.splice(mi,1);}}}
  if(c.dmg>40&&!u.cracked){u.cracked=true;c.g.traverse(m=>{if(m.isMesh&&m.material===glassM)m.material=crackedGlassM;});}
  if(c===player.car&&imp>14){if(c.dmg>=80&&!c.fireTold){c.fireTold=1;toast('Машина горит!');}}
  if(c.dmg>=100)burnCar(c);}
function burnCar(c){if(ADM.carGod&&c===player.car)return;if(c.burnt)return;c.burnt=true;c.fireT=14;c.speed=0;if(c.vx!=null){c.vx=c.vz=0;}const P=c.g.position;
  const char=M('#2a2522'),char2=M('#3a3330');c.g.traverse(m=>{if(!m.isMesh)return;if(m.material===headM||m.material===tailM)m.material=char2;if(m.userData.body||m.material===glassM||m.material===crackedGlassM)m.material=m.material===glassM||m.material===crackedGlassM?char2:char;});
  for(let i=0;i<14;i++)puff(P.x+rnd(-1.5,1.5),P.y+rnd(0.5,2),P.z+rnd(-1.5,1.5),Math.random()<.5?'#ff7b00':'#ffd166',rnd(1.5,2.8),0.7,rnd(1,4),1);
  for(let i=0;i<8;i++)puff(P.x+rnd(-1,1),P.y+1.5,P.z+rnd(-1,1),'#222',2.2,2.5,2.5,0.7);
  const fl=new THREE.PointLight('#ff9a3c',3,22);fl.position.set(P.x,P.y+2,P.z);scene.add(fl);setTimeout(()=>scene.remove(fl),350);
  noise(0.9,120,0.6);noise(0.4,900,0.25);if(d2(P,WP)<40)shake=0.6;
  if(c.rider)addPerson('ped',c.look,P.x+.8,P.z);
  for(const p of people){if(p.ko||p.kind==='actor'||p.kind==='ally'||!p.g.visible)continue;if(d2(p.g.position,P)<5.5)damage(p,999,false);}
  if(player.car===c){exitCar(true);hurtPlayer(30);toast('Машина сгорела! Макс успел выскочить');}else if(!player.car&&d2(ppos,P)<5)hurtPlayer(25);
  if(c.ai==='traffic'||c.ai==='police'){c.ai='parked';c.driver=false;}c.deadT=now;}
function carHit(c){let hit=false;const P=c.g.position;for(const q of carPts(c)){const x0=q.x,z0=q.z;if(pushOut(q,c.T.hw)){hit=true;P.x+=q.x-x0;P.z+=q.z-z0;}}return hit;}
function nearCar(c,pos,r){return carPts(c).some(q=>Math.hypot(q.x-pos.x,q.z-pos.z)<c.T.hw+r);}
function chaikin(pts,it){for(let k=0;k<it;k++){const o=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}pts=o;}return pts;}
function extr(pts,w,bev,sm){if(sm)pts=chaikin(pts,sm);const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))sh.lineTo(p[0],p[1]);
  const b=bev||0;const geo=new THREE.ExtrudeGeometry(sh,{depth:w-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:sm?3:2,curveSegments:4});geo.translate(0,0,-(w-2*b)/2);geo.rotateY(-Math.PI/2);return geo;}
const PM=new Map();function PMat(c){let m=PM.get(c);if(!m){m=new THREE.MeshPhysicalMaterial({color:c,metalness:.35,roughness:.42,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.25});PM.set(c,m);}return m;}
const glassM=new THREE.MeshPhysicalMaterial({color:'#1b2c3b',metalness:.2,roughness:.03,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.8,transparent:true,opacity:0.78,depthWrite:false}),chromeM=envHDR?new THREE.MeshStandardMaterial({color:'#e8ecf0',metalness:1,roughness:.12,envMapIntensity:1.3}):new THREE.MeshPhongMaterial({color:'#e4e8ec',shininess:120,specular:'#fff',envMap,combine:THREE.MixOperation,reflectivity:0.6}),tyreM=M('#1a1a1a'),trimM=M('#2a2a2e');
const headM=new THREE.MeshBasicMaterial({color:'#fffbe8'}),tailM=new THREE.MeshBasicMaterial({color:'#ff1a1a'}),plateM=M('#f4f4f4');
const lensM=new THREE.MeshPhongMaterial({color:'#ffffff',shininess:200,specular:'#fff',envMap,combine:THREE.MixOperation,reflectivity:0.5,transparent:true,opacity:0.28,depthWrite:false});
const tLensM=new THREE.MeshPhongMaterial({color:'#b00010',shininess:200,specular:'#fff',envMap,combine:THREE.MixOperation,reflectivity:0.35,transparent:true,opacity:0.55,depthWrite:false});
const housM=M('#121417'),tHousM=M('#2a0608'),revM=new THREE.MeshBasicMaterial({color:'#e8e8e8'}),seatM=M('#2b2d33'),seat2M=M('#3d4049'),dashM=M('#1d1f24');
const grilleT=canvasTex(64,32,(x)=>{x.fillStyle='#0b0c0e';x.fillRect(0,0,64,32);x.strokeStyle='#3a3d44';x.lineWidth=1.4;for(let r=0;r<6;r++)for(let c=0;c<12;c++){const cx=c*6+(r%2)*3,cy=r*6+3;x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;x.lineTo(cx+2.6*Math.cos(a),cy+2.6*Math.sin(a));}x.closePath();x.stroke();}x.fillStyle='#ffffff22';x.fillRect(0,0,64,3);});
const grilleM=new THREE.MeshPhongMaterial({map:grilleT,shininess:60});
const PLATES=['А 123 ВС','М 777 ОР','К 404 НЕ','Т 512 АК','Е 908 ХТ','Р 246 МУ'].map(t=>new THREE.MeshLambertMaterial({map:canvasTex(128,32,(x)=>{x.fillStyle='#f7f7f2';x.fillRect(0,0,128,32);x.strokeStyle='#111';x.lineWidth=2;x.strokeRect(2,2,124,28);x.fillStyle='#111';x.font='bold 21px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(t,58,17);x.fillStyle='#1d4ed8';x.fillRect(104,4,20,24);x.fillStyle='#fff';x.font='bold 9px Arial';x.fillText('RUS',114,22);})}));
const glowT=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.25,'rgba(255,250,220,0.55)');g.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
const glowHM=new THREE.SpriteMaterial({map:glowT,color:'#fff6d8',blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.55});
const glowTM=new THREE.SpriteMaterial({map:glowT,color:'#ff2020',blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.45});
const blobT=canvasTex(64,128,(x)=>{const g=x.createRadialGradient(32,64,4,32,64,32);g.addColorStop(0,'rgba(0,0,0,0.55)');g.addColorStop(0.6,'rgba(0,0,0,0.3)');g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.scale(1,2);x.translate(0,-32);x.fillStyle=g;x.fillRect(0,0,64,128);x.restore();});
const blobM=new THREE.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const darkPM=new Map();function darkP(c){let m=darkPM.get(c);if(!m){const cc=new THREE.Color(c).multiplyScalar(0.62);m=new THREE.MeshPhongMaterial({color:cc,shininess:80,specular:'#444'});darkPM.set(c,m);}return m;}


const CG={sedanBody:extr([[-2.15,.32],[-2.22,.72],[-2.12,1.0],[-1.5,1.06],[1.15,1.04],[2.02,.9],[2.2,.62],[2.14,.32]],1.86,0.09,2),
 sedanCab:extr([[-1.5,1.0],[-1.02,1.6],[.42,1.6],[1.15,1.0]],1.66,0.07,2),
 vanBody:extr([[-2.3,.34],[-2.34,2.3],[1.15,2.3],[1.95,1.38],[2.3,1.18],[2.32,.34]],1.92,0.09,2),
 vanGlass:extr([[1.2,2.2],[1.9,1.42],[1.97,1.47],[1.27,2.25]],1.78),
 tyre:new THREE.CylinderGeometry(.42,.42,.3,22).rotateZ(Math.PI/2),rim:new THREE.CylinderGeometry(.26,.26,.31,18).rotateZ(Math.PI/2),hub:new THREE.CylinderGeometry(.08,.08,.34,10).rotateZ(Math.PI/2),spoke:new THREE.BoxGeometry(.33,.05,.2),sidewall:new THREE.TorusGeometry(.34,.05,6,22).rotateY(Math.PI/2),
 sTyre:new THREE.CylinderGeometry(.3,.3,.16,14).rotateZ(Math.PI/2),sRim:new THREE.CylinderGeometry(.17,.17,.18,8).rotateZ(Math.PI/2),
 scBody:extr([[-1.0,.42],[-1.06,.78],[-.85,1.0],[-.2,.98],[-.12,.5],[.42,.46],[.56,1.32],[.7,1.36],[.74,.42]],.56,.05),
 fender:extr([[.5,.62],[.62,.78],[1.0,.72],[1.08,.6]],.3,.03),
 sportBody:extr([[-2.2,.3],[-2.26,.68],[-2.05,.86],[1.0,.82],[2.12,.6],[2.24,.3]],1.9,0.09,2),sportCab:extr([[-1.6,.8],[-0.75,1.26],[.3,1.26],[1.1,.8]],1.6,0.07,2),
 pickBody:extr([[-2.42,.35],[-2.44,1.08],[2.05,1.04],[2.3,.78],[2.33,.35]],1.95,0.09,2),pickCab:extr([[-.35,1.0],[-.1,1.78],[.85,1.78],[1.5,1.0]],1.74,0.07,2),
 motoBody:extr([[-.9,.55],[-.75,.95],[-.1,.95],[.35,1.1],[.75,1.05],[.55,.6]],.34,.05),
 bigTyre:new THREE.CylinderGeometry(.52,.52,.4,22).rotateZ(Math.PI/2),bigRim:new THREE.CylinderGeometry(.3,.3,.42,10).rotateZ(Math.PI/2)};
{const B=window.BLCARS;if(B){const ab=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;};
 const dec=k=>{const d=B[k];if(!d)return null;const P=new Int16Array(ab(d.p)),Nn=new Int8Array(ab(d.n)),I=new Uint16Array(ab(d.i));const pos=new Float32Array(P.length),nor=new Float32Array(Nn.length);for(let i=0;i<P.length;i++)pos[i]=P[i]/1000;for(let i=0;i<Nn.length;i++)nor[i]=Nn[i]/127;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();return g;};
 for(const k in B){const g=dec(k);if(g)CG[k]=g;}}}
CG.bumper=new THREE.CylinderGeometry(.085,.085,1.9,14).rotateZ(Math.PI/2).scale(1,1.25,.7);CG.lampRing=new THREE.TorusGeometry(.12,.02,4,14);CG.lampRing.scale(1.6,1,1);
const crackedGlassM=new THREE.MeshPhongMaterial({color:'#5c6b78',shininess:60,specular:'#888',map:canvasTex(128,128,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,128,128);x.strokeStyle='#33393f';x.lineWidth=1.4;for(let k=0;k<3;k++){const cx=20+Math.random()*88,cy=20+Math.random()*88;for(let i=0;i<9;i++){x.beginPath();x.moveTo(cx,cy);const a=Math.random()*6.28,l=20+Math.random()*50;x.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);x.stroke();}x.beginPath();x.arc(cx,cy,8+Math.random()*10,0,7);x.stroke();}})});
const rimDarkM=new THREE.MeshPhongMaterial({color:'#4a4f57',shininess:90,specular:'#999',envMap,combine:THREE.MixOperation,reflectivity:0.35});
const taxiSignT=textTex('ТАКСИ','#ffd60a','#16161d'),busT=tex(64,32,(x)=>{x.fillStyle='#24323f';x.fillRect(0,0,64,32);x.fillStyle='#4e6a85';x.fillRect(4,4,24,24);x.fillRect(34,4,24,24);x.fillStyle='#8fb3dd';x.fillRect(6,6,8,8);x.fillRect(36,6,8,8);});
function carDetails(g,type,paint,pol,fz,rz,van,pick2,sport,add,box){
  const bw=van?.97:(pick2?.99:.95),bodyC=pol?'#16161d':'#'+paint.color.getHexString();
  // салон за стеклом: сиденья, руль, панель
  const cab=sport?{f:.55,r:-.95,y:.55}:pick2?{f:1.05,r:.05,y:.95}:van?{f:1.3,r:.4,y:1.05}:{f:.8,r:-1.05,y:.75};
  for(const sx of [-.42,.42]){box(.46,.12,.5,seatM,sx,cab.y+.1,cab.f-.95);const bk=box(.46,.62,.12,seat2M,sx,cab.y+.42,cab.f-1.22);bk.rotation.x=-.15;box(.26,.16,.1,seatM,sx,cab.y+.82,cab.f-1.27);}
  if(!pick2&&!sport)box(1.3,.5,.14,seat2M,0,cab.y+.38,cab.r+.05);
  box(1.55,.22,.35,dashM,0,cab.y+.38,cab.f-.12);
  const sw=add(new THREE.TorusGeometry(.17,.028,6,18),M('#111'),-.42,cab.y+.55,cab.f-.42);sw.rotation.x=-0.45;sw.castShadow=false;
  // стойки крыши и рамки стёкол
  const CABP=sport?[[-1.6,.8],[-0.75,1.26],[.3,1.26],[1.1,.8],.79]:pick2?[[-.35,1.0],[-.1,1.78],[.85,1.78],[1.5,1.0],.86]:van?null:[[-1.5,1.0],[-1.02,1.6],[.42,1.6],[1.15,1.0],.82];
  const hasFr=!van&&CG[(sport?'sport':pick2?'pick':'sedan')+'Frame'];
  if(CABP&&!hasFr){const hw=CABP[4],pm=pol?PMat('#16161d'):paint,fm=M('#121316');
    const beam=(a,b,x,th,m)=>{const dz=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dz,dy);const o=add(new THREE.BoxGeometry(th,th*1.3,L+.04),m,x,(a[1]+b[1])/2,(a[0]+b[0])/2);o.rotation.x=-Math.atan2(dy,dz);o.castShadow=false;return o;};
    for(const sx of [-1,1]){const x=sx*(hw+.005);beam(CABP[3],CABP[2],x,.1,pm);beam(CABP[0],CABP[1],x,.13,pm);beam(CABP[1],CABP[2],x,.07,pm);beam(CABP[0],CABP[3],x,.05,fm);}
    beam([CABP[2][0],CABP[2][1]],[CABP[2][0]+.001,CABP[2][1]],0,.06,fm);
    const fr=add(new THREE.BoxGeometry(hw*2,.06,.06),pm,0,CABP[2][1]-.02,CABP[2][0]);fr.castShadow=false;const rr=add(new THREE.BoxGeometry(hw*2,.06,.06),pm,0,CABP[1][1]-.02,CABP[1][0]);rr.castShadow=false;}
  // колёсные арки, молдинг, дворники, выхлоп, антенна
  const arch=new THREE.TorusGeometry(.5,.055,5,16,Math.PI);arch.rotateY(Math.PI/2);
  for(const sx of [-1,1]){if(!CG[(sport?'sport':pick2?'pick':van?'van':'sedan')+'Lip'])for(const z of [1.35,-1.35])add(arch,M('#16171a'),sx*(bw+.03),.42,z).castShadow=false;
    box(.025,.035,3.2,darkP(bodyC),sx*(bw+.012),.93,-.1).castShadow=false;
    box(.02,.02,3.0,new THREE.MeshPhongMaterial({color:'#dfe3e8',shininess:120,specular:'#fff'}),sx*(bw+.015),.55,-.1).castShadow=false;}
  if(!van){const wy=sport?(hasFr?.97:.86):pick2?1.06:1.03,wz=sport?1.06:pick2?1.45:1.1;for(const x of [-.35,.3]){const w=box(.55,.025,.025,M('#0d0d0d'),x,wy,wz);w.rotation.z=x<0?.08:-.08;w.castShadow=false;}}
  const ex=add(new THREE.CylinderGeometry(.05,.055,.25,10).rotateX(Math.PI/2),new THREE.MeshPhongMaterial({color:'#9aa0a6',shininess:120,specular:'#fff'}),.5,.3,rz-.05);ex.castShadow=false;
  add(new THREE.CylinderGeometry(.035,.035,.02,10).rotateX(Math.PI/2),M('#111'),.5,.3,rz-.18);
  if(!sport&&!van&&!pick2){const an=box(.012,.45,.012,M('#111'),.45,1.9,-1.2);an.rotation.x=-.25;an.castShadow=false;}
  if(pick2||van)for(const sx of [-.6,.6])box(.05,.05,van?3.6:1.0,M('#2a2a2e'),sx,van?2.33:1.88,van?-.2:.4);
  // мягкая тень под машиной
  const bl=new THREE.Mesh(new THREE.PlaneGeometry(2.5,5.2),blobM);bl.rotation.x=-Math.PI/2;bl.position.y=.03;bl.castShadow=false;bl.renderOrder=1;g.add(bl);g.userData.blob=bl;}
// ---- рисованные текстуры машин (атлас: правый бок, левый бок, перед, зад, верх)
const CTP={sedan:{doors:[.95,-.12,-1.12],belt:.94,hood:1.18,trunk:-1.55,cab:[-1.5,-1.02,.42,1.15],W:.93,ty:.88,fuel:1},
 sport:{doors:[.95,-.55],belt:.84,hood:1.12,trunk:-1.65,cab:[-1.6,-.75,.3,1.1],W:.95,ty:.88},
 pick:{doors:[1.45,-.3],belt:.94,hood:1.55,trunk:null,cab:[-.35,-.1,.85,1.5],W:.975,ty:.88},
 van:{doors:[1.2,.15,-2.2],belt:1.3,hood:null,trunk:null,cab:null,W:.96,ty:.95}};
const CTX={},CTG={};
function carTexMat(bt,variant){const k=bt+variant;if(CTX[k])return CTX[k];
 const S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),P=CTP[bt],pol=variant==='pol',taxi=variant==='taxi';
 const R=(a,b,c,d)=>Math.random()*(b-a)+a;
 const base=pol?'#15161c':'#ffffff';
 x.fillStyle=base;x.fillRect(0,0,S,S);
 const rr=(x0,y0,w,h,r)=>{x.beginPath();x.moveTo(x0+r,y0);x.arcTo(x0+w,y0,x0+w,y0+h,r);x.arcTo(x0+w,y0+h,x0,y0+h,r);x.arcTo(x0,y0+h,x0,y0,r);x.arcTo(x0,y0,x0+w,y0,r);x.closePath();};
 const dirt=(x0,y0,w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${R(70,110)|0},${R(55,85)|0},${R(35,60)|0},${R(.03,a)})`;const r=R(.6,2.6);x.beginPath();x.arc(x0+R(0,w),y0+R(0,h),r,0,7);x.fill();}};
 // --- бока
 for(const side of [0,1]){const v0=side?.375:0,SZ=z=>(z+2.5)/5*S,SY=y=>(1-(v0+.375*(y-.1)/2.4))*S,pz=204.8,py=160;
  const top=SY(2.5),bot=SY(.1);
  // нижняя тень и блик на плече
  let g=x.createLinearGradient(0,SY(.3),0,SY(.8));g.addColorStop(0,'rgba(0,0,0,.38)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,SY(.8),S,SY(.3)-SY(.8));
  g=x.createLinearGradient(0,SY(P.belt-.2),0,SY(P.belt+.02));g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(0,0,0,.18)');x.fillStyle=g;x.fillRect(0,SY(P.belt+.02),S,SY(P.belt-.2)-SY(P.belt+.02));
  if(pol){const dz=P.doors;x.fillStyle='#f4f5f7';x.fillRect(SZ(dz[dz.length-1]),SY(P.belt),SZ(dz[0])-SZ(dz[dz.length-1]),SY(.45)-SY(P.belt));x.fillRect(0,SY(2.5),S,SY(P.belt+.02)-SY(2.5));}
  if(taxi){for(let i=0;i<60;i++)for(let j=0;j<2;j++)if((i+j)%2){x.fillStyle='#111';x.fillRect(SZ(-2.4)+i*14,SY(.72)+j*12-12,14,12);}}
  // арки: тень вокруг колёс
  for(const wz of [1.35,-1.35]){const gr=x.createRadialGradient(SZ(wz),SY(.42),.4*py,SZ(wz),SY(.42),.75*py);gr.addColorStop(0,'rgba(0,0,0,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(SZ(wz)-pz,SY(1.3),2*pz,SY(.1)-SY(1.3));}
  // порог
  x.fillStyle='rgba(20,20,24,.85)';x.fillRect(0,SY(.44),S,SY(.3)-SY(.44));x.fillStyle='rgba(255,255,255,.25)';x.fillRect(0,SY(.445),S,2);
  // молдинг по линии окон + уплотнитель
  x.fillStyle='#0c0c0e';x.fillRect(0,SY(P.belt+.07),S,SY(P.belt-.01)-SY(P.belt+.07));
  x.fillStyle='#d9dde2';x.fillRect(0,SY(P.belt-.015),S,4);
  // защитный молдинг на дверях
  x.fillStyle='rgba(15,15,18,.9)';x.fillRect(SZ(-1.9),SY(.62),SZ(1.9)-SZ(-1.9),7);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(SZ(-1.9),SY(.62),SZ(1.9)-SZ(-1.9),1);
  // швы дверей и ручки
  const ds=P.doors.slice().sort((a,b)=>b-a);
  for(const dz of ds){x.fillStyle='rgba(0,0,0,.75)';x.fillRect(SZ(dz)-1.5,SY(P.belt+.03),3,SY(.4)-SY(P.belt+.03));x.fillStyle='rgba(255,255,255,.35)';x.fillRect(SZ(dz)+1.5,SY(P.belt+.03),1,SY(.4)-SY(P.belt+.03));}
  for(let i=0;i+1<ds.length;i++){const hz=ds[i+1]+.32,hy=P.belt-.12;
   x.fillStyle='rgba(0,0,0,.5)';rr(SZ(hz)-26,SY(hy)-6,52,16,7);x.fill();
   const hg=x.createLinearGradient(0,SY(hy)-6,0,SY(hy)+8);hg.addColorStop(0,'#f4f6f8');hg.addColorStop(1,'#7d858c');x.fillStyle=hg;rr(SZ(hz)-24,SY(hy)-7,48,11,5);x.fill();
   x.fillStyle='#222';x.fillRect(SZ(hz)+14,SY(hy)-4,6,5);}
  // нижний шов кузова и линия капота сбоку
  if(P.hood){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(SZ(P.hood)-1,SY(P.belt+.02),3,SY(P.belt-.25)-SY(P.belt+.02));}
  // поворотник на крыле
  x.fillStyle='#ff9f1c';rr(SZ(Math.min(P.doors[0]+.3,1.95))-10,SY(.78)-5,20,10,4);x.fill();x.strokeStyle='#333';x.lineWidth=1.5;x.stroke();
  // лючок бензобака
  if(P.fuel&&!side){x.strokeStyle='rgba(0,0,0,.65)';x.lineWidth=2;x.beginPath();x.arc(SZ(-1.75),SY(P.belt-.15),12,0,7);x.stroke();}
  // чёрная средняя стойка
  if(P.cab&&bt!=='pick'){const bz=bt==='sport'?-.6:-.12;x.fillStyle='#0d0d10';x.fillRect(SZ(bz)-14,SY(2.4),28,SY(P.belt+.06)-SY(2.4));}
  // надписи
  if(pol||taxi){x.save();x.translate(SZ(.4),SY(P.belt-.28));if(!side)x.scale(-1,1);x.scale(1,1.3);x.font='bold 46px Arial';x.textAlign='center';x.textBaseline='middle';
   if(pol){x.fillStyle='#1d4ed8';x.fillText('ПОЛИЦИЯ',0,0);}else{x.fillStyle='#111';x.font='bold 40px Arial';x.fillText('ТАКСИ',0,-20);}x.restore();
   if(pol){x.fillStyle='#1d4ed8';x.fillRect(SZ(-2.2),SY(.56),SZ(2.2)-SZ(-2.2),14);x.fillStyle='#e11d48';x.fillRect(SZ(-2.2),SY(.56)+14,SZ(2.2)-SZ(-2.2),5);}}
  if(bt==='van'&&!pol){x.save();x.translate(SZ(-.6),SY(1.6));if(!side)x.scale(-1,1);x.fillStyle='rgba(0,0,0,.18)';x.font='bold 64px Arial';x.textAlign='center';x.fillText('ДОСТАВКА',0,0);x.restore();}
  dirt(0,SY(.75),S,SY(.3)-SY(.75),2600,.35);dirt(0,top,S,bot-top,1500,.08);
 }
 // --- перед и зад
 for(const rear of [0,1]){const u0=rear?.5:0,FX=xx=>(u0+.25+(rear?xx:-xx)/1.1*.25)*S,FY=y=>(1-(.75+.125*(y-.1)/2.4))*S,px=116,py=53;
  const w2=FX(1.1)-FX(-1.1);
  let g=x.createLinearGradient(0,FY(.3),0,FY(.75));g.addColorStop(0,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(u0*S,FY(.75),S/2,FY(.3)-FY(.75));
  if(pol){x.fillStyle='#15161c';}
  if(!rear){// решётка
   x.fillStyle='#141416';rr(FX(.46),FY(.79),FX(-.46)-FX(.46),FY(.53)-FY(.79),6);x.fill();
   for(let yy=FY(.78);yy<FY(.54);yy+=5){x.fillStyle='#b9c0c7';x.fillRect(FX(.44),yy,FX(-.44)-FX(.44),1.5);}
   x.strokeStyle='#e6e9ec';x.lineWidth=3;rr(FX(.46),FY(.79),FX(-.46)-FX(.46),FY(.53)-FY(.79),6);x.stroke();
   x.fillStyle='#e6e9ec';x.beginPath();x.arc(FX(0),FY(.66),6,0,7);x.fill();
   for(const sx of [-1,1]){x.fillStyle='#101012';rr(FX(sx*.9)<FX(sx*.42)?FX(sx*.9):FX(sx*.42),FY(.9),Math.abs(FX(sx*.9)-FX(sx*.42)),FY(.66)-FY(.9),5);x.fill();
    x.fillStyle='#e8eef5';x.beginPath();x.arc(FX(sx*.75),FY(.41),5,0,7);x.fill();}
   x.fillStyle='#0e0e10';rr(FX(.62),FY(.47),FX(-.62)-FX(.62),FY(.36)-FY(.47),4);x.fill();
   for(let xx=FX(.6);xx<FX(-.6);xx+=6){x.fillStyle='#2a2a2e';x.fillRect(xx,FY(.46),2,FY(.37)-FY(.46));}
  }else{const ty=P.ty;
   for(const sx of [-1,1]){const a=FX(sx*.9),b=FX(sx*.42);x.fillStyle='#3a0b0e';rr(Math.min(a,b),FY(ty+.13),Math.abs(a-b),FY(ty-.13)-FY(ty+.13),5);x.fill();
    x.fillStyle='#d61f2c';x.fillRect(Math.min(a,b)+3,FY(ty+.1),Math.abs(a-b)-6,9);x.fillStyle='#f2f2f2';x.fillRect(Math.min(a,b)+6,FY(ty-.02),18,7);}
   x.fillStyle='#111';rr(FX(.32),FY(.72),FX(-.32)-FX(.32),FY(.52)-FY(.72),4);x.fill();
   x.fillStyle='rgba(0,0,0,.6)';x.fillRect(FX(-1.1),FY(.5),w2,FY(.3)-FY(.5));
   const sg=x.createRadialGradient(FX(.5),FY(.32),2,FX(.5),FY(.32),30);sg.addColorStop(0,'rgba(0,0,0,.8)');sg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=sg;x.fillRect(FX(.5)-30,FY(.32)-30,60,60);
   if(P.trunk){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(FX(-.8),FY(ty+.18),FX(.8)-FX(-.8),2);}}
  dirt(u0*S,FY(.7),S/2,FY(.2)-FY(.7),700,.3);
 }
 // --- верх
 {const TZ=z=>(z+2.5)/5*S,TX=xx=>(1-(.875+.125*(xx+1.1)/2.2))*S;
  if(pol){x.fillStyle='#15161c';x.fillRect(0,0,S,S*.125);if(P.cab){x.fillStyle='#f4f5f7';x.fillRect(TZ(P.cab[0]),0,TZ(P.cab[3])-TZ(P.cab[0]),S*.125);}}
  const g=x.createLinearGradient(0,TX(1),0,TX(-1));g.addColorStop(0,'rgba(0,0,0,.15)');g.addColorStop(.5,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,.15)');x.fillStyle=g;x.fillRect(0,0,S,S*.125);
  x.fillStyle='rgba(0,0,0,.7)';
  if(P.hood){x.fillRect(TZ(P.hood)-1,TX(P.W-.15),3,TX(-P.W+.15)-TX(P.W-.15));for(const s of [-1,1])x.fillRect(TZ(P.hood),TX(s*(P.W-.2))-1,TZ(2.2)-TZ(P.hood),3);}
  if(P.trunk){x.fillRect(TZ(P.trunk)-1,TX(P.W-.15),3,TX(-P.W+.15)-TX(P.W-.15));}
  if(P.cab){x.fillStyle='#0b0b0d';x.fillRect(TZ(P.cab[3])-4,TX(.8),18,TX(-.8)-TX(.8));
   if(bt==='sport'){x.fillStyle='#0b0b0d';rr(TZ(-.5),TX(.45),TZ(.15)-TZ(-.5),TX(-.45)-TX(.45),6);x.fill();}
   if(taxi){}}
  dirt(0,0,S,S*.125,500,.12);}
 const t=new THREE.CanvasTexture(cv);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const m=new THREE.MeshPhysicalMaterial({color:'#fff',map:t,metalness:.35,roughness:.42,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.25});
 CTX[k]=m;return m;}
function carUV(bt,part){const k=bt+part;if(CTG[k])return CTG[k];const src=CG[k];if(!src)return null;
 const g=src.index?src.toNonIndexed():src.clone(),p=g.attributes.position.array,n=p.length/3,uv=new Float32Array(n*2);
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 for(let t=0;t<n;t+=3){a.fromArray(p,t*3);b.fromArray(p,t*3+3);c.fromArray(p,t*3+6);b.sub(a);c.sub(a);const fn=b.cross(c).normalize();
  const ax=Math.abs(fn.x),ay=Math.abs(fn.y),az=Math.abs(fn.z);
  for(let i=0;i<3;i++){const X=p[(t+i)*3],Y=p[(t+i)*3+1],Z=p[(t+i)*3+2];let u,v;
   if(ax>=ay*.9&&ax>=az){u=(Z+2.5)/5;v=(fn.x>0?0:.375)+.375*(Y-.1)/2.4;}
   else if(ay>=az){u=(Z+2.5)/5;v=.875+.125*(X+1.1)/2.2;}
   else if(fn.z>0){u=.25-X/1.1*.25;v=.75+.125*(Y-.1)/2.4;}
   else{u=.75+X/1.1*.25;v=.75+.125*(Y-.1)/2.4;}
   uv[(t+i)*2]=u;uv[(t+i)*2+1]=Math.min(Math.max(v,0),1);}}
 g.setAttribute('uv',new THREE.BufferAttribute(uv,2));CTG[k]=g;return g;}
const CTPM={};function texPaint(bt,variant,col){const k=bt+variant+(variant==='pol'?'':col);if(CTPM[k])return CTPM[k];const m=carTexMat(bt,variant).clone();m.color.set(variant==='pol'?'#ffffff':col);CTPM[k]=m;return m;}
// ---- детали машин из Blender: колёса (шина с протектором, литой диск 10 спиц, гайки, тормозной диск) и бампер с решёткой и противотуманками
const CP=(()=>{const D=window.BLCARP;if(!D)return null;const o={};for(const k in D){const d=kitDec(D[k]);const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(d.P,3));g.setAttribute('normal',new THREE.BufferAttribute(d.N,3));g.setIndex(new THREE.BufferAttribute(d.I,1));g.computeBoundingSphere();o[k]=g;}
  o.bumpR=o.bump.clone().rotateY(Math.PI);o.gR=o.bGrille;return o;})();
const alloyM=[['#d5dade',.38],['#9aa1a9',.3],['#2b2e33',.18],['#c9a86a',.3]].map(([c,r])=>envHDR?new THREE.MeshStandardMaterial({color:c,metalness:.9,roughness:.25+r*.3,envMapIntensity:1.2}):new THREE.MeshPhongMaterial({color:c,shininess:90,specular:'#cfd6dd',envMap,combine:THREE.MixOperation,reflectivity:r}));
const fogM=new THREE.MeshBasicMaterial({color:'#fff4d6'}),reflM=new THREE.MeshBasicMaterial({color:'#b3121e'});
// реалистичные машины (модели: см. «Авторы»)
const RC=(()=>{const D=window.BLRC;if(!D)return null;
  const U=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;};
  const BY={};for(const k in D.cars)(BY[D.cars[k].type]=BY[D.cars[k].type]||[]).push(k);
  const TX={},MT={},GE={};
  const tx=h=>{if(TX[h])return TX[h];const im=new Image(),t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;im.onload=()=>{t.needsUpdate=true;};im.src=D.tex[h].d;return TX[h]=t;};
  const mat=(m,tint)=>{const k=m+(tint||'');if(MT[k])return MT[k];let r;
    if(m==='flat')r=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.15,envMapIntensity:.8});
    else{const h=m.slice(1),T=D.tex[h],map=tx(h);
      r=new THREE.MeshStandardMaterial({map,roughness:T.k==='body'?.38:T.k==='rim'?.4:T.k==='light'?.15:.6,metalness:T.k==='body'?.25:T.k==='rim'?.3:.1,envMapIntensity:T.k==='trim'?.6:1});
      if(T.k==='light'){r.emissive=new THREE.Color('#fff');r.emissiveMap=map;r.emissiveIntensity=.35;}
      if(T.a){r.transparent=true;r.alphaTest=.35;}if(tint)r.color.set(tint);}
    return MT[k]=r;};
  const geo=k=>{if(GE[k])return GE[k];const C=D.cars[k];return GE[k]=C.g.map(e=>{const g=new THREE.BufferGeometry(),p=new Int16Array(U(e.p)),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]/4000;
      g.setAttribute('position',new THREE.BufferAttribute(P,3));const n=new Int8Array(U(e.n)),N=new Float32Array(n.length);for(let i=0;i<n.length;i++)N[i]=n[i]/127;g.setAttribute('normal',new THREE.BufferAttribute(N,3));
      if(e.u){const u=new Int16Array(U(e.u)),V=new Float32Array(u.length);for(let i=0;i<u.length;i++)V[i]=u[i]/4096;for(let i=1;i<V.length;i+=2)V[i]=V[i];g.setAttribute('uv',new THREE.BufferAttribute(V,2));}
      if(e.c)g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(U(e.c)),3,true));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(U(e.i)),1));g.computeBoundingSphere();return {part:e.part,m:e.m,g};});};
  const FT=c=>{const k='far'+c;if(!MT[k]){MT[k]=mat('flat').clone();MT[k].color.set(c);}return MT[k];};
  const has=t=>!!BY[t];
  function make(type,col,g,name){const k=name||BY[type][Math.random()*BY[type].length|0],C=D.cars[k],G=geo(k),ud=g.userData;ud.model=k;
    const paint=PMat(col),tint=type==='van'?col:null;
    const near=new THREE.Group(),far=new THREE.Group();g.add(near,far);far.visible=false;
    const M=m=>m==='paint'?paint:m==='glass'?glassM:mat(m,tint&&D.tex[m.slice(1)]&&D.tex[m.slice(1)].k==='body'?tint:null);
    const put=(e,p,body)=>{const o=new THREE.Mesh(e.g,tint&&e.part==='far'?FT(col):M(e.m));o.castShadow=e.m!=='glass';if(e.m==='glass')o.renderOrder=3;if(body)o.userData.body=1;p.add(o);return o;};
    for(const [q,key] of [['bumpF','cF'],['bumpR','cR']])if(C[key]){const b=new THREE.Group();b.position.set(...C[key]);near.add(b);ud[q]=b;}
    for(const e of G){if(e.part==='body')put(e,near,1);else if(e.part==='bumpF'||e.part==='bumpR')put(e,ud[e.part],1);else if(e.part==='far')put(e,far,1).castShadow=true;}
    const wheels=[],hasF=G.some(e=>e.part==='wheelF');
    for(const w of C.W){const t=new THREE.Group();t.position.set(w[0],w[1],w[2]);t.userData.r=w[3];const s=new THREE.Group();if(w[0]<0)s.rotation.y=Math.PI;t.add(s);
      for(const e of G)if(e.part===(hasF&&w[2]>0?'wheelF':'wheel'))put(e,s);g.add(t);wheels.push(t);}
    ud.wheels=wheels;ud.near=near;ud.far=far;
    const bl=new THREE.Mesh(new THREE.PlaneGeometry(C.w*1.3,C.L*1.1),blobM);bl.rotation.x=-Math.PI/2;bl.position.y=.03;bl.renderOrder=1;g.add(bl);ud.blob=bl;
    const bike=type==='moto',sp=(m,x,y,z,s)=>{const q=new THREE.Sprite(m);q.position.set(x,y,z);q.scale.set(s,s*.7,1);near.add(q);};
    for(const x of bike?[0]:[-C.hl[0],C.hl[0]]){sp(glowHM,x,bike?.86:C.hl[1],(bike?.72:C.hl[2])+.06,bike?.6:.8);if(!bike)sp(glowTM,Math.sign(x)*C.tl[0],C.tl[1],C.tl[2]-.05,.5);}
    if(C.bar){const b=C.bar,W=(b[3]-b[0])/2;ud.lights=[['#7a1d24',b[0]+W/2],['#1d3557',b[3]-W/2]].map(([c,x])=>{const o=new THREE.Mesh(new THREE.BoxGeometry(W*.94,b[4]-b[1],b[5]-b[2]),new THREE.MeshBasicMaterial({color:c}));o.position.set(x,(b[1]+b[4])/2,(b[2]+b[5])/2);near.add(o);return o;});}
    return g;}
  // издалека машина рисуется упрощённой
  function lod(c){const u=c.g.userData;if(!u.far)return;const on=c.g.position.distanceToSquared(camera.position)<(isTouch?1600:2500);if(on===c.detOn)return;c.detOn=on;u.near.visible=on;u.far.visible=!on;for(const w of u.wheels)w.visible=on;}
  // ---- водительская дверь: вырезается из кузова, когда она нужна, и вешается на петли ----
  // модель: зад, перед, низ, верх проёма (метры от центра машины и от земли), s = наклон боковых стёкол
  const DR={sedan:[-.12,.88,.27,1.17],sedan10:[-.18,1,.27,1.33],compact:[-.58,.75,.27,1.34],suv:[-.17,.95,.33,1.43],pol:[-.18,.8,.27,1.15],taxi:[0,.93,.28,1.42],proto:[-.42,.88,.22,1.2],muscle:[-.72,.75,.3,1.22],hatch:[-.6,1,.28,1.5],pick:[0,.95,.52,1.58],pick90:[-.1,1,.52,1.54],van:[.3,1.22,.32,1.85],box:[1.75,3.25,.85,2.45]};
  const DW={},CUT={};
  const doorBox=k=>{if(DW[k]!==undefined)return DW[k];const r=DR[k];if(!r)return DW[k]=null;let hw=0;for(const e of geo(k))if(e.part==='body'){const p=e.g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i);if(y>r[2]+.15&&y<r[2]+(r[3]-r[2])*.5&&z>r[0]&&z<r[1])hw=Math.max(hw,p.getX(i));}}
    return DW[k]={z0:r[0],z1:r[1],y0:r[2],y1:r[3],hw,L:r[1]-r[0],belt:r[2]+(r[3]-r[2])*.56};};
  const AN=['position','normal','uv','color'];
  function split(g,b){const at=AN.filter(n=>g.attributes[n]).map(n=>g.attributes[n]),st=at.reduce((s,a)=>s+a.itemSize,0),I=g.index,nT=(I?I.count:at[0].count)/3,In=[],Out=[],xb=b.hw-.17,sl=.24;
    const D=[v=>v[2]-b.z0,v=>b.z1-v[2],v=>v[1]-b.y0,v=>b.y1-v[1],v=>v[0]-xb+Math.max(0,v[1]-b.y0-.3)*sl];
    const vert=i=>{const o=[];for(const a of at){const q=a.itemSize,A=a.array,k=a.normalized?1/255:1;for(let j=0;j<q;j++)o.push(A[i*q+j]*k);}return o;};
    const emit=(L,P)=>{for(let i=1;i<P.length-1;i++)L.push(P[0],P[i],P[i+1]);};
    for(let t=0;t<nT;t++){const T=[0,1,2].map(j=>vert(I?I.array[t*3+j]:t*3+j));
      const zc=(T[0][2]+T[1][2]+T[2][2])/3;if(T.every(v=>v[0]>b.hw+.012&&v[1]>b.y0+.45)&&zc>b.z0&&zc<b.z1+.35){emit(In,T);continue;}// зеркало едет вместе с дверью
      let P=T,all=false;for(const f of D)if(T.every(v=>f(v)<=0)){all=true;break;}if(all){emit(Out,T);continue;}
      for(const f of D){const ds=P.map(f);if(ds.every(d=>d>=0))continue;const a=[],o=[];for(let i=0;i<P.length;i++){const j=(i+1)%P.length,v=P[i],d=ds[i],e=ds[j];if(d>=0)a.push(v);if(d<=0)o.push(v);if(d*e<0){const q=d/(d-e),w=P[j],m=v.map((x,n)=>x+(w[n]-x)*q);a.push(m);o.push(m);}}
        if(o.length>2)emit(Out,o);P=a;if(P.length<3)break;}
      if(P.length>2)emit(In,P);}
    const mk=L=>{if(!L.length)return null;const r=new THREE.BufferGeometry();let off=0;for(const a of at){const q=a.itemSize,F=new Float32Array(L.length*q);for(let i=0;i<L.length;i++)for(let j=0;j<q;j++)F[i*q+j]=L[i][off+j];r.setAttribute(AN.find(n=>g.attributes[n]===a),new THREE.BufferAttribute(F,q));off+=q;}return r;};
    const door=mk(In);if(door)door.translate(-b.hw+.02,0,-b.z1);return{door,rest:mk(Out)};}
  const UB=new THREE.BoxGeometry(1,1,1),hdK=new THREE.MeshStandardMaterial({color:'#2e3138',roughness:.85}),inM=new THREE.MeshStandardMaterial({color:'#24262b',roughness:.9,side:THREE.DoubleSide}),bkM=new THREE.MeshStandardMaterial({color:'#1d1f24',roughness:.9,side:THREE.BackSide}),hdM=new THREE.MeshStandardMaterial({color:'#6d7178',roughness:.4,metalness:.7});
  // открыть проём: кузов без двери + дверь отдельной группой. Вернёт null, если у машины такой двери нет
  function doorOn(c){const ud=c.g.userData,k=ud.model,b=k&&doorBox(k);if(!b||!ud.near)return null;if(ud.door)return ud.door;
    const g=new THREE.Group();g.position.set(b.hw-.02,0,b.z1);const sw=[],extra=new THREE.Group();let n=0;
    for(const m of [...ud.near.children]){if(!m.isMesh||!m.userData.body)continue;const id=k+':'+(n++),own=m.userData.own;const S=own?split(m.geometry,b):CUT[id]||(CUT[id]=split(m.geometry,b));if(!S.door)continue;
      sw.push([m,m.geometry,S.rest,own]);if(S.rest)m.geometry=S.rest;else m.visible=false;
      const d=new THREE.Mesh(S.door,m.material);d.castShadow=m.castShadow;d.renderOrder=m.renderOrder;d.userData.tmp=own;g.add(d);if(m.material!==glassM&&m.material!==crackedGlassM)g.add(new THREE.Mesh(S.door,bkM));}
    const bx=(p,w,h,l,x,y,z,mt)=>{const o=new THREE.Mesh(UB,mt);o.scale.set(w,h,l);o.position.set(x,y,z);p.add(o);return o;},H=b.belt-b.y0;
    bx(g,.03,H-.06,b.L-.08,-.12,b.y0+H/2,-b.L/2,inM);bx(g,.07,.06,b.L*.5,-.16,b.y0+H*.72,-b.L*.55,hdK);bx(g,.02,.03,.13,-.15,b.y0+H*.86,-b.L*.3,hdM);
    bx(extra,.2,.02,b.L,b.hw-.12,b.y0,b.z1-b.L/2,inM);bx(extra,.2,H,.02,b.hw-.13,b.y0+H/2,b.z1,inM);bx(extra,.2,H,.02,b.hw-.13,b.y0+H/2,b.z0,inM);
    if(k==='van'||k==='box'){const w=b.hw*2-.24,cz=k==='van'?.25:.0,q=bx(extra,w,b.y1-b.y0-.1,b.L+cz+.5,0,(b.y1+b.y0)/2,b.z1-(b.L+cz)/2+.1,bkM);q.castShadow=false;for(const x of [.42,-.42]){bx(extra,.5,.16,.5,x,b.y0+.42,b.z0+.3,hdK);bx(extra,.48,.7,.14,x,b.y0+.8,b.z0+.05,hdK);}}
    if(k==='hatch'){bx(extra,1.7,.03,2.1,0,b.y0+.02,.15,inM);for(const x of [.36,-.36]){bx(extra,.46,.14,.48,x,.36,b.z0+.42,hdK);bx(extra,.44,.66,.12,x,.72,b.z0+.16,hdK);}}
    ud.near.add(g,extra);return ud.door={g,b,sw,extra,a:0,t:0,v:0};}
  function doorOff(c){const ud=c.g.userData,d=ud.door;if(!d)return;for(const [m,g0,r,own] of d.sw){if(m.geometry===r||!r)m.geometry=g0;else{m.geometry.dispose();m.geometry=g0;}m.visible=true;if(own&&r)r.dispose();}for(const m of d.g.children)if(m.userData.tmp)m.geometry.dispose();ud.near.remove(d.g,d.extra);ud.door=null;}
  return {make,has,lod,D,doorBox,doorOn,doorOff};})();

const SCROT=0;
function makeCarMesh(type,col,name){const g=new THREE.Group();g.rotation.order='YXZ';if(RC&&RC.has(type))return RC.make(type,col,g,name);if(type==='scooter'&&PRP.ok){PRP.put('scooter',-.06,0,0,SCROT,1,g);g.userData.wheels=[];return g;}const add=(geo,m,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;(p||g).add(o);if(!p&&(m===paint||m===glassM||((m.isMeshPhysicalMaterial||m.isMeshPhongMaterial&&m.envMap)&&m!==chromeM&&m!==rimDarkM&&geo.type!=='CylinderGeometry')))o.userData.body=1;if(m===glassM)o.renderOrder=3;if(m===headM)(g.userData.heads=g.userData.heads||[]).push(o);if(m===tailM)(g.userData.tails=g.userData.tails||[]).push(o);return o;};const box=(w,h,d,m,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);const wheels=[];
  const paint=PMat(col);
  if(type==='moto'&&window.BLMOTO){const B=BLMOTO,bp=PMat(pick(['#ff9500','#ff8000','#ffaa00','#ff9500','#2ec4b6','#ff3b30'])),nv=PMat('#1e2b4d'),mt=new THREE.MeshPhongMaterial({color:'#a9b2bb',shininess:90,specular:'#ddd'}),bk=M('#1b1c20'),orM=PMat('#ff8c1a');
    add(B.g.mOrange,bp,0,0,0);add(B.g.mNavy,nv,0,0,0);add(B.g.mMetal,mt,0,0,0);add(B.g.mBlack,bk,0,0,0);add(B.g.mBolt,M('#ffd166'),0,0,0).castShadow=false;
    add(new THREE.CircleGeometry(.085,14),headM,0,1.08,1.075);box(.14,.07,.04,tailM,0,.93,-1.03);
    for(const z of [.82,-.72]){const t=add(B.g.wTyre,tyreM,0,.34,z);add(B.g.wRim,orM,0,0,0,t).scale.set(2.6,1,1);add(B.g.wHub,nv,0,0,0,t).scale.set(1,.86,.86);add(B.g.wHole,mt,0,0,0,t).castShadow=false;wheels.push(t);}}
  else if(type==='moto'){add(CG.motoBody,paint,0,0,0);box(.3,.12,.7,M('#1d1d1d'),0,1.0,-.4);box(.06,.6,.06,chromeM,0,1.0,.72);box(.7,.05,.05,M('#222'),0,1.3,.68);add(new THREE.SphereGeometry(.11,10,8),headM,0,1.1,.82);box(.14,.07,.04,tailM,0,.9,-.95);
    box(.12,.12,.7,chromeM,.22,.45,-.45);for(const z of [.8,-.7]){const t=add(CG.sTyre,tyreM,0,.3,z);add(CG.sRim,chromeM,0,0,0,t);wheels.push(t);}}
  else if(type==='truck'||type==='bus'){const bus=type==='bus',L2=bus?5:3.75;
    if(bus){box(2.5,2.6,10,paint,0,1.75,0);const w1=new THREE.MeshLambertMaterial({map:busT});busT.wrapS=THREE.RepeatWrapping;busT.repeat.set(5,1);for(const x of [-1.26,1.26])box(.04,.9,8.6,w1,x,2.3,-.3);box(2.3,1.1,.05,glassM,0,2.2,5.01);box(2.52,.3,10.02,M('#fff'),0,1.45,0);}
    else{box(2.4,2.3,2.2,paint,0,1.6,2.6);box(2.2,.9,.05,glassM,0,2.2,3.71);for(const x of [-1.21,1.21])box(.04,.7,1.1,glassM,x,2.2,2.8);box(2.5,3.0,5.4,M('#e9ecef'),0,2.05,-1.15);box(2.52,.5,5.42,paint,0,3.3,-1.15);box(2.5,.4,7.4,trimM,0,.65,-.1);}
    box(2.3,.3,.2,trimM,0,.55,L2+.05);for(const x of [-.85,.85]){box(.4,.22,.05,headM,x,.95,L2+.02);box(.35,.2,.05,tailM,x,1.0,-L2-.02);}
    const zs=bus?[3.4,-3.2]:[2.6,-1.6,-3.0];for(const z of zs)for(const x of [-1.05,1.05]){const t=add(CG.bigTyre,tyreM,x,.52,z);add(CG.bigRim,chromeM,0,0,0,t);wheels.push(t);}}
  else if(type==='scooter'){add(CG.scBody,paint,0,0,0);add(CG.fender,paint,0,0,0);
    box(.4,.14,.85,M('#1d1d1d'),0,1.06,-.45);box(.07,.75,.07,chromeM,0,1.05,.8);box(.78,.06,.06,M('#222'),0,1.47,.8);
    for(const x of [-.37,.37])box(.08,.09,.14,M('#111'),x,1.47,.8);
    add(new THREE.SphereGeometry(.12,10,8),headM,0,1.36,.86);box(.16,.08,.04,tailM,0,.86,-1.06);
    box(.04,.5,.04,chromeM,.18,.85,.78);box(.04,.5,.04,chromeM,-.18,.85,.78);
    box(.62,.05,.62,chromeM,0,1.0,-.75);box(.72,.42,.72,M('#f4d35e'),0,1.24,-.75);box(.5,.02,.3,M('#e63946'),0,1.46,-.75);
    for(const z of [.82,-.7]){const t=add(CG.sTyre,tyreM,0,.3,z);add(CG.sRim,chromeM,0,0,0,t);wheels.push(t);}}
  else{const van=type==='van',pol=type==='police';
    const sport=type==='sport',pick2=type==='pickup',taxi=type==='taxi';
    const bt=sport?'sport':pick2?'pick':van?'van':'sedan',tp=texPaint(bt,pol?'pol':taxi?'taxi':'n',col),cU=k=>carUV(bt,k)||CG[bt+k];
    if(sport){add(cU('Body'),tp,0,0,0);if(CG.sportFrame){add(cU('Frame'),tp,0,0,0);add(CG.sportGlass,glassM,0,0,0);add(cU('Lip'),tp,0,0,0);}else{add(CG.sportCab,glassM,0,0,0);add(new THREE.BoxGeometry(1.42,.05,.9),paint,0,1.33,-.25);}box(1.8,.06,.4,trimM,0,1.0,-2.05);for(const x of [-.7,.7])box(.06,.2,.1,trimM,x,.9,-2.05);box(.3,.04,1.6,M('#fff'),0,.86,.3);}
    else if(pick2){add(cU('Body'),tp,0,0,0);if(CG.pickFrame){add(cU('Frame'),tp,0,0,0);add(CG.pickGlass,glassM,0,0,0);add(cU('Lip'),tp,0,0,0);}else{add(CG.pickCab,glassM,0,0,0);add(new THREE.BoxGeometry(1.62,.05,.8),paint,0,1.85,.38);}box(1.9,.05,2.0,M('#333'),0,1.05,-1.3);for(const x of [-.95,.95])box(.08,.35,2.1,paint,x,1.25,-1.3);box(1.9,.35,.08,paint,0,1.25,-2.38);}
    else if(van){add(cU('Body'),tp,0,0,0);if(CG.vanLip)add(cU('Lip'),tp,0,0,0);add(CG.vanGlass,glassM,0,0,0);
      for(const x of [-.97,.97])box(.03,.5,.75,glassM,x,1.72,1.1);box(1.94,.06,4.5,M('#ddd'),0,1.25,0);}
    else{if(taxi){const sg=new THREE.Mesh(new THREE.BoxGeometry(.9,.3,.3),new THREE.MeshBasicMaterial({map:taxiSignT}));sg.position.set(0,1.82,-.3);g.add(sg);}add(cU('Body'),tp,0,0,0);
      if(CG.sedanFrame){add(cU('Frame'),tp,0,0,0);add(CG.sedanGlass,glassM,0,0,0);add(cU('Lip'),tp,0,0,0);}
      else{add(CG.sedanCab,glassM,0,0,0);add(new THREE.BoxGeometry(1.48,.05,1.12),pol?PMat('#f8f9fa'):paint,0,1.668,-.3);
      for(const x of [-.82,.82])box(.05,.56,.07,pol?PMat('#f8f9fa'):paint,x,1.3,-.28);}
      
      for(const x of [-1.0,1.0])box(.16,.1,.12,pol?PMat('#16161d'):paint,x,1.06,.9);}
    const fz=van?2.33:(pick2?2.34:2.21),rz=van?-2.35:(pick2?-2.45:-2.23);
    const bmpM=pol?trimM:CP?paint:PMat('#1e2b4d');if(CP){const bf=g.userData.bumpF=add(CP.bump,bmpM,0,.42,fz-.04);add(CP.bGrille,trimM,0,0,0,bf).castShadow=false;add(CP.bFog,fogM,0,0,0,bf).castShadow=false;
      const br=g.userData.bumpR=add(CP.bumpR,bmpM,0,.42,rz+.04);for(const sx of [-1,1])add(new THREE.BoxGeometry(.16,.035,.02),reflM,sx*.6,.02,-.09,br).castShadow=false;}
    else{g.userData.bumpF=add(CG.bumper,bmpM,0,.42,fz-.02);g.userData.bumpR=add(CG.bumper,bmpM,0,.42,rz+.02);}
    const d0=g.children.length;box(.9,.2,.04,grilleM,0,.66,fz+.02);
    const ty=van?.95:.88;
    for(const x of [-.66,.66]){const sx=Math.sign(x);
      box(.42,.2,.06,housM,x,.78,fz-.01);
      for(const dx of [-.09,.09])add(new THREE.SphereGeometry(.058,10,8),headM,x+dx,.79,fz+.015);
      box(.36,.026,.03,headM,x,.7,fz+.022);
      box(.43,.21,.02,lensM,x,.78,fz+.045).castShadow=false;
      const gl=new THREE.Sprite(glowHM);gl.scale.set(.9,.6,1);gl.position.set(x,.78,fz+.12);g.add(gl);
      box(.38,.17,.05,tHousM,x,ty,rz+.01);
      box(.32,.045,.03,tailM,x,ty+.045,rz-.015);box(.045,.13,.03,tailM,x+sx*.15,ty,rz-.015);box(.1,.05,.03,revM,x-sx*.08,ty-.035,rz-.015);
      box(.39,.18,.02,tLensM,x,ty,rz-.035).castShadow=false;
      const gt=new THREE.Sprite(glowTM);gt.scale.set(.6,.4,1);gt.position.set(x,ty,rz-.1);g.add(gt);}
    {const pm=pick(PLATES);const pf=new THREE.Mesh(new THREE.PlaneGeometry(.52,.13),pm);pf.position.set(0,CP?.52:.42,fz+(CP?.075:.125));g.add(pf);const pr=new THREE.Mesh(new THREE.PlaneGeometry(.52,.13),pm);pr.position.set(0,.62,rz-.045);pr.rotation.y=Math.PI;g.add(pr);
      box(.54,.15,.02,M('#222'),0,CP?.52:.42,fz+(CP?.06:.11));box(.54,.15,.02,M('#222'),0,.62,rz-.03);}
    carDetails(g,type,paint,pol,fz,rz,van,pick2,sport,add,box);g.userData.det=g.children.slice(d0).filter(o=>o!==g.userData.blob);
    const carRimM=PMat(pick(['#ff8c1a','#ff8c1a','#ffd166','#2ec4b6'])),carHubM=PMat('#1e2b4d'),alM=pol?alloyM[2]:pick([alloyM[0],alloyM[0],alloyM[1],alloyM[2],alloyM[3]]);for(const [x,z] of [[-.93,1.35],[.93,1.35],[-.93,-1.35],[.93,-1.35]]){let t;if(CP){t=add(CP.wTyre,tyreM,x,.42,z);add(CP.wRim,alM,0,0,0,t);add(CP.wDark,rimDarkM,0,0,0,t).castShadow=false;if(x<0)t.scale.x=-1;}else if(window.BLMOTO&&!pol){const B=BLMOTO.g;t=add(B.wTyre,tyreM,x,.42,z);t.scale.set(1.9,1.16,1.16);add(B.wRim,carRimM,0,0,0,t).scale.set(1.45,1,1);add(B.wHub,carHubM,0,0,0,t).scale.set(.6,.86,.86);add(B.wHole,chromeM,0,0,0,t).castShadow=false;}else{t=add(CG.tyre,tyreM,x,.42,z);add(CG.rim,rimDarkM,0,0,0,t);add(CG.hub,chromeM,0,0,0,t);for(let k=0;k<5;k++){const sp=add(CG.spoke,chromeM,0,0,0,t);sp.castShadow=false;sp.rotation.x=k*Math.PI*2/5;sp.position.set(0,0,0);}for(const sx of [-1,1])add(CG.sidewall,M('#2b2b2b'),sx*.15,0,0,t);}wheels.push(t);}
    // doors, handles, mirrors, grille, side skirts
    const bodyM=pol?PMat('#16161d'):paint;const bw=van?.97:(pick2?.99:.95);
    if(!pol&&!CP){const nvM=PMat('#1e2b4d'),blM=M('#ffd166');for(const sx of [-1,1]){box(.07,.13,1.62,nvM,sx*(bw+.015),.5,0);for(const bz of [-.6,0,.6])box(.03,.05,.05,blM,sx*(bw+.055),.5,bz).castShadow=false;}}
    if(!sport)for(const sx of [-1,1]){box(.012,.5,.02,trimM,sx*(bw+.035),.78,van?.6:.15);if(!van&&!pick2)box(.012,.5,.02,trimM,sx*(bw+.035),.78,-1.0);
      box(.03,.05,.16,chromeM,sx*(bw+.04),.95,van?.4:-.05);if(!van&&!pick2)box(.03,.05,.16,chromeM,sx*(bw+.04),.95,-1.2);}
    for(const sx of [-1,1]){const mr=box(.18,.11,.09,bodyM,sx*(bw+.12),van?1.55:1.08,van?1.5:.75);mr.userData.body=0;(g.userData.mirrors=g.userData.mirrors||[]).push(mr);box(.02,.08,.07,chromeM,sx*(bw+.21),van?1.55:1.08,van?1.48:.73);
      box(.05,.1,3.0,trimM,sx*(bw+.02),.38,0);}
    for(let k=0;k<3;k++)box(.84,.025,.03,chromeM,0,.6+k*.05,fz+.04);
    for(const x of [-.66,.66]){const ring=add(CG.lampRing,chromeM,x,.78,fz+.005);}
    if(pol){const a=box(.55,.16,.32,new THREE.MeshBasicMaterial({color:'#e63946'}),-.3,1.75,-.3),b=box(.55,.16,.32,new THREE.MeshBasicMaterial({color:'#3a86ff'}),.3,1.75,-.3);g.userData.lights=[a,b];}}
  g.userData.wheels=wheels;return g;}
let cid=0;
function addCar(type,ci,x,z,heading,ai,name){const col=type==='police'?['#16161d','полицейская']:type==='taxi'?['#ffd60a','жёлтое']:type==='bus'?pick([['#e63946','красный'],['#3a86ff','синий'],['#2a9d8f','зелёный']]):CARCOL[ci==null?rint(0,CARCOL.length-1):ci];const g=makeCarMesh(type,col[0],name);g.position.set(x,0,z);g.rotation.y=heading;scene.add(g);
  const c={id:++cid,g,type,T:CT[type],col:col[0],colName:col[1],heading,speed:0,ai,stuck:0,rev:0,blockT:0};cars.push(c);return c;}
// водитель мотоцикла или скутера: сидит на своём месте и наклоняется вместе с ним
function updRider(c){const need=c.driver&&c!==player.car&&!c.hold&&!c.burnt&&c.ai!=='parked'&&(PRP.ok||c.type==='moto');if(!need){if(c.rider)dropRider(c);return;}
  const d=c.g.position.distanceToSquared(camera.position);if(!c.rider){if(d>14000)return;c.look=c.look||randLook();const g=c.rider=makeHuman(c.look),u=g.userData;u.gun.visible=false;g.rotation.order='YXZ';c.g.add(g);c.ride0=1;}
  const g=c.rider;g.visible=d<16000;if(!g.visible||!c.ride0&&d>2500)return;c.ride0=0;const m=c.type==='moto'&&RC;
  g.position.set(0,m?RIDE.y:PRP.ok?RS.y:.27,-(m?RIDE.z:PRP.ok?RS.z:.54));
  const w=wrapA(c.heading-(c.rh==null?c.heading:c.rh))/Math.max(dt,.001);c.rh=c.heading;c.rl=(c.rl||0)+(clamp(w*.25,-.3,.3)-(c.rl||0))*Math.min(1,dt*4);g.userData.rs=-c.rl*.5;poseRide(g,m);g.userData.headG.rotation.y+=c.rl;}
function dropRider(c){c.g.remove(c.rider);PPL.dispose(c.rider);c.rider=null;}
function removeCar(c){if(c.rider)dropRider(c);if(c.jack&&c.jack.jack&&c.jack.jack.t<0)removePerson(c.jack);scene.remove(c.g);const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);}
const carDesc=c=>c.type==='police'?'полицейская машина':`${c.colName} ${c.T.name}`;
// тяга: у старта держит сцепление шин, дальше мощность делится на скорость, наверху мешает воздух
const GEARS={scooter:1,moto:6,sport:6,truck:7,bus:6,van:5};
const gearTop=(i,n,mx)=>mx*1.04*Math.pow(i/n,.8);
function pull(c,v,mx){const T=c.T,n=GEARS[c.type]||5,vb=T.max*.34,u=Math.max(0,v)/(mx*1.03);
  let k=(T.big?1.55:c.type==='van'?.85:.7)*Math.min(1,vb/Math.max(v,.1))*Math.max(0,1-Math.pow(u,5));
  if(n===1){c.gear=1;c.rpm=clamp(.35+v/mx*.6,0,1);return T.acc*k*1.15;}
  if(!c.gear||c.gear>n)c.gear=1;c.rpm=clamp(v/gearTop(c.gear,n,mx),0,1);
  if(c.shT>0)return T.acc*k*.12;
  if(c.rpm>.96&&c.gear<n){c.gear++;c.shT=T.bike||c.type==='sport'?.11:T.big?.3:.18;c.shUp=1;}
  return T.acc*k*(.82+.34*Math.sin(Math.min(1,c.rpm)*2.5));}
function gearIdle(c,v,mx){c.shT=Math.max(0,(c.shT||0)-dt);const n=GEARS[c.type]||5;if(n===1)return;if(!c.gear)c.gear=1;while(c.gear>1&&v<gearTop(c.gear-1,n,mx)*.72){c.gear--;}c.rpm=clamp(v/gearTop(c.gear,n,mx),0,1);}
function driveCar(c,thr,steer,brake,dt,trick){const T=c.T;let a=0;
  if(c.ai==='player')return playerDrive(c,thr,steer,brake,dt,trick);
  if(c.vx!=null){c.vx=null;c.wl=0;c.yawV=0;c.sRoll=0;}
  if(d2(c.g.position,WP)<160)carBody(c,dt,c.speed,false);else{c.y=null;if(offCity(c.g.position)||c.g.position.y||nearRamp(c.g.position)){const s0=slope(c);c.g.position.y=s0.y;c.g.rotation.x=-s0.p;c.g.rotation.z=s0.r;}}
  if(thr>0)a=c.speed<-0.5?28:pull(c,c.speed,T.max)*thr;else if(thr<0)a=c.speed>0.5?-28*-thr:-T.acc*0.6*-thr;
  gearIdle(c,c.speed,T.max);c.speed+=a*dt;if(!thr)c.speed*=1-1.1*dt;if(brake)c.speed*=1-3.5*dt;
  c.speed=clamp(c.speed,-T.max*0.4,T.max);
  const sf=clamp(Math.abs(c.speed)/7,0,1)*Math.sign(c.speed);
  c.heading=wrapA(c.heading+steer*T.turn*sf*dt*(brake?1.5:1));
  const p=c.g.position;p.x+=Math.sin(c.heading)*c.speed*dt;p.z+=Math.cos(c.heading)*c.speed*dt;if(c.ai==='police'||c.ai==='script'||d2(p,WP)<60)smashCheck(c);
  const hx=p.x,hz=p.z;if(carHit(c)){const ex=p.x-hx,ez=p.z-hz,en=Math.hypot(ex,ez)||1,al=Math.abs(ex*Math.sin(c.heading)+ez*Math.cos(c.heading))/en;if(Math.abs(c.speed)>12&&c.ai==='player')shake=0.3;if(Math.abs(c.speed)>5&&now>(c.impT||0)){c.impT=now+0.3;const hl=(Math.abs(c.T.cs[0])+c.T.hw)*Math.sign(c.speed);carImpact(c,Math.abs(c.speed),p.x+Math.sin(c.heading)*hl,p.z+Math.cos(c.heading)*hl);}c.speed*=al>.75?0:1-al*al;}
  c.g.rotation.y=c.heading;for(const w of c.g.userData.wheels)w.rotation.x+=c.speed*dt/0.42;}

const DMODES={normal:{n:'Обычный',d:'Держит дорогу, ручник даёт занос'},drift:{n:'Дрифт',d:'Скользкие колёса, легко уходить в занос'},wheelie:{n:'Вилли',d:'Только на мотоцикле и скутере: синяя кнопка (Shift) поднимает на заднее колесо'}};
let skid=null,skidN=0,skidT=0;
function skidMark(x,z,h){if(!skid){skid=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3,0.75).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#111',transparent:true,opacity:0.45,depthWrite:false}),400);skid.count=0;skid.frustumCulled=false;scene.add(skid);}
  const m=new THREE.Matrix4().makeRotationY(h);m.setPosition(x,0.07,z);skid.setMatrixAt(skidN%400,m);skidN++;skid.count=Math.min(400,skidN);skid.instanceMatrix.needsUpdate=true;}
function slope(c){const P=c.g.position;if(!offCity(P)&&!nearRamp(P))return {y:0,p:0,r:0};const groundY=surfY;const h=c.heading,fx=Math.sin(h),fz=Math.cos(h),L=c.T.rear||1.3;
  const yf=groundY(P.x+fx*L,P.z+fz*L),yb=groundY(P.x-fx*L,P.z-fz*L),yl=groundY(P.x+fz*0.9,P.z-fx*0.9),yr=groundY(P.x-fz*0.9,P.z+fx*0.9);return {y:(yf+yb)/2,p:Math.atan2(yf-yb,2*L),r:Math.atan2(yl-yr,1.8)*-1};}
// ---- вес машины: кузов на 4 пружинах, гравитация, наклоны ----
const SUS_K=17,SUS_C=3.2,SUS_R=0.45,SUS_EQ=9.8/(4*SUS_K),SUS_RIDE=SUS_R-SUS_EQ;
function carBody(c,dt,vf,isP){const P=c.g.position,T=c.T;c.bT=now;
  if(!c.wpts){const ws=c.g.userData.wheels||[];c.wpts=ws.map(w=>({w,x:c.T.bike?0:w.position.x,z:w.position.z,y0:w.position.y,comp:SUS_EQ}));
    // у цельной модели (скутер) отдельных колёс нет: опоры ставим сами
    if(!c.wpts.length)c.wpts=(T.bike?[[0,.62],[0,-.62]]:[[-.8,1.3],[.8,1.3],[-.8,-1.3],[.8,-1.3]]).map(([x,z])=>({w:null,x,z,y0:0,comp:SUS_EQ}));
    let a=0,b=0;for(const q of c.wpts){a+=q.z*q.z;b+=q.x*q.x;}c.Ip=1.1*a/c.wpts.length+0.35;c.Ir=1.1*b/Math.max(1,c.wpts.length)+0.2;c.kw=4*SUS_K/c.wpts.length;c.cw=4*SUS_C/c.wpts.length;}
  const gc=driveY(P.x,P.z);
  if(c.y==null||Math.abs(c.y-gc)>40){c.y=gc+SUS_RIDE;c.vy=0;c.p=0;c.r=0;c.wpv=0;c.wr=0;c.air=0;c.tipT=0;}
  const h=c.heading,fx=Math.sin(h),fz=Math.cos(h),sx=fz,sz=-fx;
  const acc=c.lvf==null?0:clamp((vf-c.lvf)/Math.max(dt,1e-3),-30,30);c.lvf=vf;
  for(const q of c.wpts)q.g=driveY(P.x+sx*q.x+fx*q.z,P.z+sz*q.x+fz*q.z);
  const n=4,sdt=dt/n;let touched=0,hitV=0;
  for(let it=0;it<n;it++){let ay=-9.8*(ADM.moon?0.3:1)+(isP&&ADM.carFly&&(keys.Space||tbtn.jump||tbtn.trick||tbtn.gas&&c.air>0.3)?(ADM.moon?6:21):0),ap=0,ar=0,cnt=0;const sp=Math.sin(c.p),sr=Math.sin(c.r),cp=Math.cos(c.p),cr=Math.cos(c.r);
    for(const q of c.wpts){const g=q.g;
      const ay2=c.y+q.z*sp+q.x*sr;const comp=g+SUS_R-ay2;q.comp=comp;if(comp<=0)continue;cnt++;
      const vel=c.vy+q.z*cp*c.wpv+q.x*cr*c.wr;if(-vel>hitV)hitV=-vel;
      let F=c.kw*Math.min(comp,SUS_R)-c.cw*vel;if(comp>SUS_R)F+=c.kw*14*(comp-SUS_R)-c.cw*3*vel;F=Math.max(0,F);
      ay+=F;ap+=F*q.z/c.Ip;ar+=F*q.x/c.Ir;}
    if(cnt){touched++;ap+=acc*0.09;c.wpv*=1-2.5*sdt;c.wr*=1-3*sdt;}else{c.wpv*=1-0.3*sdt;c.wr*=1-0.3*sdt;}
    c.vy+=ay*sdt;c.wpv+=ap*sdt;c.wr+=ar*sdt;
    if(T.bike){c.wr=0;c.r=0;}
    c.y+=c.vy*sdt;c.p+=c.wpv*sdt;c.r+=c.wr*sdt;
    // кузов не проваливается сквозь землю
    const minY=gc+0.12;if(c.y<minY){c.y=minY;if(c.vy<0)c.vy*=-0.2;c.wpv*=0.6;c.wr*=0.6;}}
  c.p=clamp(c.p,-1.25,1.25);c.r=clamp(c.r,-1.25,1.25);
  // перевернулась — через пару секунд встаёт обратно на колёса
  const tipped=(Math.abs(c.r)>0.75||Math.abs(c.p)>0.8)&&c.y<gc+1.4;
  if(tipped){c.tipT=(c.tipT||0)+dt;if(c.tipT>1.6){if(isP&&!c.tipMsg){c.tipMsg=1;toast('Перевернулся! Ставлю на колёса…');}c.r*=1-dt*3;c.p*=1-dt*3;c.wr=c.wpv=0;c.y=Math.max(c.y,gc+SUS_RIDE);}}else{c.tipT=0;c.tipMsg=0;}
  const wasAir=c.air||0;
  if(touched===0){if(!wasAir)c.airFrom={x:P.x,z:P.z};c.air=wasAir+dt;}
  else{if(wasAir>0.3&&isP){shake=Math.min(0.45,0.06+hitV*0.025);noise(.18,260,.3);if(hitV>7)noise(.12,900,.12);
      const fr=c.airFrom;const dist=fr?Math.hypot(P.x-fr.x,P.z-fr.z):0;
      if(wasAir>0.7&&dist>8){const bonus=Math.min(150,Math.round(dist*2));give(bonus);toast('Прыжок '+Math.round(dist)+' м · '+wasAir.toFixed(1)+' сек! +$'+bonus);sfx.cash();
        const best=+GAME_STORE.getItem('gd-jump-best')||0;if(dist>best){GAME_STORE.setItem('gd-jump-best',dist.toFixed(0));if(best>0)toast('Новый рекорд прыжка: '+Math.round(dist)+' м!');}}
      if(hitV>17)carImpact(c,(hitV-12)*1.2,P.x,P.z);}
    c.air=0;}
  // колёса ходят вверх-вниз на пружинах
  for(const q of c.wpts){const off=clamp(q.comp-SUS_EQ,-0.3,0.3);if(q.w)q.w.position.y=q.y0+off;}
  if(c.g.userData.blob){const b=c.g.userData.blob;b.visible=c.y<gc+SUS_RIDE+1.2;b.position.y=.03+(gc-(c.y-SUS_RIDE));}c.g.rotation.x=-(c.wl||0)-c.p;c.g.rotation.z=(c.sRoll||0)+c.r;c.g.position.y=c.y-SUS_RIDE+T.rear*Math.sin(c.wl||0);}
// удар о стену: скорость в стену пропадает целиком, вдоль стены её съедает трение, кузов клюёт носом
function wallStop(c,vn,nx,nz){let tx=c.vx-vn*nx,tz=c.vz-vn*nz;const t=Math.hypot(tx,tz),k=t>1e-4?Math.max(0,1-.55*-vn/t):0;c.vx=tx*k;c.vz=tz*k;hitDip(c,-vn,-(nx*Math.sin(c.heading)+nz*Math.cos(c.heading)));}
function hitDip(c,imp,f){if(imp<3)return;if(c.wpv!=null&&!c.air)c.wpv-=clamp(imp*.14,0,1.9)*f;c.hitK=Math.max(c.hitK||0,clamp(imp/14,0,1)*Math.max(0,f));c.yawV=(c.yawV||0)*.3;}
const carM=c=>(c.T.big?5:c.T.bike?.3:1.5)*(c===player.car||c.driver?1:2.5);
// машина в машину: слипаются и вместе теряют скорость, стоячую немного сдвигает. n смотрит от a к b
function carBump(a,b,nx,nz){const V=c=>c.vx!=null?[c.vx,c.vz]:[Math.sin(c.heading)*c.speed+(c.kx||0),Math.cos(c.heading)*c.speed+(c.kz||0)];const va=V(a),vb=V(b),vr=(va[0]-vb[0])*nx+(va[1]-vb[1])*nz;if(vr<=0)return 0;
  const ma=carM(a),mb=carM(b),J=vr/(1/ma+1/mb);const put=(c,v,s,m)=>{const x=(v[0]+s*J/m*nx)*.94,z=(v[1]+s*J/m*nz)*.94,fx=Math.sin(c.heading),fz=Math.cos(c.heading);hitDip(c,J/m,-s*(nx*fx+nz*fz));if(c.vx!=null){c.vx=x;c.vz=z;c.speed=x*fx+z*fz;}else{const f=x*fx+z*fz;c.speed=c.driver?f:0;c.kx=x-fx*c.speed;c.kz=z-fz*c.speed;}};
  put(a,va,-1,ma);put(b,vb,1,mb);return vr;}
// сдвиг от удара быстро гасится трением шин
function carKnock(c){if(!c.kx&&!c.kz)return;const v=Math.hypot(c.kx,c.kz),n=Math.max(0,v-11*dt);if(c.vx!=null||n<.05){c.kx=c.kz=0;return;}c.kx*=n/v;c.kz*=n/v;const P=c.g.position;P.x+=c.kx*dt;P.z+=c.kz*dt;if(carHit(c))c.kx=c.kz=0;}
function playerDrive(c,thr,steer,brake,dt,trick){if(c.burnt){thr=0;brake=true;}else if(c.dmg>60){thr*=c.dmg>80?0.55:0.75;}const T=c.T,mode=player.driveMode==='wheelie'&&!T.bike?'normal':player.driveMode,drift=mode==='drift';const P=c.g.position;
  let h=c.heading,fx=Math.sin(h),fz=Math.cos(h);
  if(c.vx==null){c.vx=fx*c.speed;c.vz=fz*c.speed;c.wl=0;c.yawV=0;c.sliding=false;}
  let vf=c.vx*fx+c.vz*fz,vl=c.vx*fz-c.vz*fx;
  const inAir=(c.air||0)>0.08;if(inAir&&!ADM.carFly){thr=0;brake=false;steer*=0.15;}
  if(!inAir)vf-=Math.sin(c.p||0)*9.8*dt*0.8;
  // engine and brakes
  const wlOn=c.wl>0.15;
  const nOn=player.nitroOn&&player.nitro>0&&thr>0&&!inAir&&!c.burnt;c.nOn=nOn;if(nOn){player.nitro=Math.max(0,player.nitro-dt/3.2);}else if(!player.nitroOn)player.nitro=Math.min(1,player.nitro+dt/22);
  const mxV=T.max*(wlOn?1.08:1)*(ADM.turbo?1.8:1)*(nOn?1.45:1);gearIdle(c,vf,mxV);
  {const q=c.ped||0;c.ped=thr*q<0?0:q+clamp(thr-q,-dt*(thr?5:9),dt*(thr?5:9));}const pd=c.ped;
  if(thr>0){const F=vf<-0.5?26:pull(c,vf,mxV)*(wlOn?1.15:1)*(ADM.turbo?2.2:1)*(nOn?2.1:1);vf+=F*pd*dt;
    c.spin=vf>=0&&vf<5&&pd>.8&&T.acc>=15&&!inAir&&!wlOn;if(c.spin&&now>(c.spT||0)){c.spT=now+.09;const b=-T.rear;puff(P.x+fx*b+rnd(-.7,.7),.25,P.z+fz*b+rnd(-.7,.7),'#c9ccd1',.28,.7,rnd(.5,1.1),.4);if(T.acc>=20)noise(.12,2300+Math.random()*500,.035);}}
  else if(thr<0){if(vf>0.5)vf-=24*-pd*dt;else vf-=T.acc*0.42*-pd*dt;}
  else{const s=Math.sign(vf);vf*=1-(inAir?0.03:0.3)*dt;if(!inAir)vf=s*Math.max(0,Math.abs(vf)-(1.1+(c.gear&&c.gear<3?1.2:0))*dt);}
  if(brake&&mode!=='wheelie')vf*=1-0.9*dt;
  if(!inAir)vf-=Math.sin(c.p||0)*9*dt;
  if(!inAir){const mx=T.max*(wlOn?1.08:1)*(ADM.turbo?1.8:1)*(nOn?1.45:1);vf=Math.max(vf,-T.max*0.4);if(vf>mx)vf=nOn?mx:Math.max(mx,vf-9*dt);}else vf=clamp(vf,-T.max*0.4,T.max*1.3);
  // steering
  const spd=Math.hypot(vf,vl);let yr=steer*T.turn*clamp(Math.abs(vf)/7,0,1)*Math.sign(vf||1);
  const hb=brake&&mode!=='wheelie'&&Math.abs(vf)>6;
  if(!drift&&!hb&&!c.sliding&&spd>4)yr=clamp(yr,-T.lat*0.92/spd,T.lat*0.92/spd);
  if(hb||c.sliding)yr*=drift?1.45:1.2;
  if(wlOn)yr*=0.55;
  c.yawV+=(yr-c.yawV)*Math.min(1,dt*(c.sliding?4:9));
  // rotate body, velocity keeps going the old way (that makes the slide)
  const vx=fx*vf+fz*vl,vz=fz*vf-fx*vl;
  h=wrapA(h+c.yawV*dt);c.heading=h;fx=Math.sin(h);fz=Math.cos(h);
  vf=vx*fx+vz*fz;vl=vx*fz-vz*fx;
  // tyre grip pulls the velocity back in line
  let lat=T.lat*(drift?0.5:1);if(hb)lat=drift?2.5:5;if(c.sliding)lat*=drift?0.45:0.6;if(inAir)lat=0.3;
  const al=Math.abs(vl);if(al>(drift?2.2:4))c.sliding=true;else if(al<1)c.sliding=false;
  const nl=Math.max(0,al-lat*dt);const gain=(al*al-nl*nl)*(c.sliding?0.75:0.95);vl=Math.sign(vl)*nl;vf=Math.sign(vf||1)*Math.sqrt(vf*vf+Math.max(0,gain));
  c.vx=fx*vf+fz*vl;c.vz=fz*vf-fx*vl;
  // move + walls
  const ox=P.x,oz=P.z;P.x+=c.vx*dt;P.z+=c.vz*dt;smashCheck(c);const bx=P.x,bz=P.z;
  if(carHit(c)){let nx=P.x-bx,nz=P.z-bz;const nn=Math.hypot(nx,nz);
    if(nn>1e-5){nx/=nn;nz/=nn;const vn=c.vx*nx+c.vz*nz;if(vn<0){if(vn<-12)shake=0.3;if(-vn>5&&now>(c.impT||0)){c.impT=now+0.25;const hl=Math.abs(c.T.cs[0])+c.T.hw;const lf=-(nx*fx+nz*fz),ls=-(nx*fz-nz*fx);const sc=Math.min(hl/Math.max(Math.abs(lf),1e-3),c.T.hw/Math.max(Math.abs(ls),1e-3));carImpact(c,-vn,P.x+(fx*lf+fz*ls)*sc,P.z+(fz*lf-fx*ls)*sc);}wallStop(c,vn,nx,nz);}}else{c.vx=c.vz=0;}
    vf=c.vx*fx+c.vz*fz;vl=c.vx*fz-c.vz*fx;}
  c.speed=vf;c.slip=vl;
  carBody(c,dt,vf,true);
  // wheelie
  const canW=mode==='wheelie'&&trick&&vf>3;const wmax=c.T.bike?0.62:(c.type==='van'?0.22:0.34);
  if(canW)c.wl+=(wmax*(thr>0?1:0.75)-c.wl)*dt*2.6;else c.wl=Math.max(0,c.wl-dt*(c.wl>0.05?1.6:3));
  if(c.wl>0.15){player.wlT=(player.wlT||0)+dt;const el=$('wheelie');el.classList.remove('hide');el.textContent='ВИЛЛИ '+player.wlT.toFixed(1)+' сек';}
  else if(player.wlT){const t=player.wlT;player.wlT=0;$('wheelie').classList.add('hide');if(c.wl<0.05)shake=0.12;
    if(t>1.5){const best=+GAME_STORE.getItem('gd-wheelie-best')||0;if(t>best){GAME_STORE.setItem('gd-wheelie-best',t.toFixed(1));toast('Новый рекорд вилли: '+t.toFixed(1)+' сек!');sfx.ok();}else toast('Вилли '+t.toFixed(1)+' сек (рекорд '+best.toFixed(1)+')');}}
  // pose: pitch for wheelie, roll in turns
  const roll=c.T.bike?-clamp(Math.atan(c.yawV*vf/9.8*.62),-0.62,0.62):clamp(c.yawV*vf*0.006+vl*0.004,-0.095,0.095);
  c.sRoll=(c.sRoll||0)+(roll-(c.sRoll||0))*Math.min(1,dt*(c.T.bike?5.5:7));c.g.rotation.x=-c.wl-c.p;c.g.rotation.z=c.sRoll+c.r;c.g.position.y=c.y-SUS_RIDE+T.rear*Math.sin(c.wl);c.g.rotation.y=h;
  for(const w of c.g.userData.wheels)w.rotation.x+=vf*dt/0.42;
  // skid marks and tyre squeal
  if((al>3.2&&spd>6)||(hb&&spd>8)){skidT-=dt;if(skidT<=0){skidT=0.035;const rr=-T.rear,bx2=P.x+fx*rr,bz2=P.z+fz*rr;
      if(c.T.bike)skidMark(bx2,bz2,h);else for(const sd of [-0.9,0.9])skidMark(bx2+fz*sd,bz2-fx*sd,h);}
    if(now>(player.scrT||0)){player.scrT=now+0.16;noise(.18,2600+Math.random()*900,.06);}}}
// road graph
const nodeP=n=>LAX.np(n);
const nbrs=n=>LAX.nb(n);
const laneWp=(a,b,atEnd)=>LAX.lane(a,b,atEnd);
const nearNode=p=>LAX.nearN(p);
function setupTraffic(c,from,to,t){c.ai='traffic';c.from=from;c.to=to;c.phase='seg';c.wp=laneWp(from,to,true);
  if(t!=null){const s=laneWp(from,to,false);c.g.position.lerpVectors(s,c.wp,t);c.heading=Math.atan2(c.wp.x-s.x,c.wp.z-s.z);c.g.rotation.y=c.heading;c.speed=8;}}
function trafficFromHere(c){const n=nearNode(c.g.position);const nb=nbrs(n);let best=nb[0],bs=-9;const f=new V3(Math.sin(c.heading),0,Math.cos(c.heading));
  for(const m of nb){const d=nodeP(m).sub(nodeP(n)).normalize();const s=d.dot(f);if(s>bs){bs=s;best=m;}}setupTraffic(c,n,best);}
function trafficNext(c){const opts=nbrs(c.to).filter(n=>!(n[0]===c.from[0]&&n[1]===c.from[1]));const nx=opts.length?pick(opts):c.from;c.from=c.to;c.to=nx;c.wp2=laneWp(c.from,c.to,false);c.wp=laneWp(c.from,c.to,true);c.phase='turn';}
function spawnTraffic(near){return LAX.traffic(near);}
function aheadBlocked(c,range){const fx=Math.sin(c.heading),fz=Math.cos(c.heading),P=c.g.position;
  const lw=P.x>600?1.95:2.4;const chk=q=>{const dx=q.x-P.x,dz=q.z-P.z;const ah=dx*fx+dz*fz;if(ah<0.8||ah>range)return false;return Math.abs(-dx*fz+dz*fx)<lw;};
  for(const o of cars)if(o!==c&&chk(o.g.position))return true;
  if(!player.car&&chk(ppos))return true;
  for(const p of people)if(!p.ko&&p.g.visible&&chk(p.g.position))return true;return false;}

// ---------- PLAYER ----------
const player={g:makeHuman(OUTFITS[0]),hp:100,armor:0,car:null,yaw:0,pitch:0.18,vy:0,money:0,weapons:{fists:1},ammo:{pistol:0,smg:0,shotgun:0},cur:'fists',outfit:0,owned:[0],lastCar:null,lastCarT:-99,nextShot:0,t:0,spd:0,bustT:0,mouseT:-9,nitro:1,nitroOn:false};
player.driveMode=GAME_STORE.getItem('gd-drive-mode')||'normal';if(!DMODES[player.driveMode])player.driveMode='normal';
player.g.rotation.order='YXZ';scene.add(player.g);
const ppos=player.g.position;
const WEAP={fists:{name:'Кулаки',dmg:34,rate:.45,range:2.6,melee:1},pistol:{name:'Пистолет',dmg:40,rate:.3,range:60,price:300,ap:60,pack:30},smg:{name:'Автомат',dmg:22,rate:.1,range:55,price:900,ap:120,pack:90},shotgun:{name:'Дробовик',dmg:24,pell:6,rate:.85,range:24,price:1200,ap:90,pack:16},grenade:{name:'Гранаты',dmg:0,rate:.9,range:30,price:700,ap:150,pack:5,thr:1}};
const WORDER=['fists','pistol','smg','shotgun','grenade'];
let save={story:0,side:{},stats:{deliv:0,rob:0,contracts:0}};

// ---------- AUDIO ----------
let AC=null,siren=null,voiceOn=true;
function audio(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}if(AC&&AC.state==='suspended'){try{AC.resume();}catch(e){}}}
function noise(dur,freq,vol){if(!AC)return;try{const n=AC.sampleRate*dur,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;
  const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;const g=AC.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();}catch(e){}}
function beep(fr,dur,type,vol,delay){if(!AC)return;try{const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=fr;g.gain.setValueAtTime(vol||0.12,AC.currentTime+(delay||0));g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+(delay||0)+dur);o.connect(g);g.connect(AC.destination);o.start(AC.currentTime+(delay||0));o.stop(AC.currentTime+(delay||0)+dur+0.05);}catch(e){}}
const sfx={boost:()=>{noise(.5,700,.35);beep(180,.4,'sawtooth',.05);},gun:(v=1)=>noise(.14,2200,.35*v),shot:(v=1)=>noise(.3,1100,.45*v),punch:()=>noise(.07,500,.5),cash:()=>{beep(988,.1,'square',.07);beep(1319,.25,'square',.07,.09);},ko:()=>beep(330,.25,'triangle',.12),ok:()=>{beep(523,.12,'square',.08);beep(659,.12,'square',.08,.12);beep(784,.3,'square',.08,.24);},bad:()=>{beep(300,.2,'sawtooth',.08);beep(200,.4,'sawtooth',.08,.2);}};
function sirenOn(on){if(!AC)return;try{if(on&&!siren){const o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain();o.type='square';o.frequency.value=700;l.frequency.value=1.6;lg.gain.value=180;l.connect(lg);lg.connect(o.frequency);g.gain.value=0.025;o.connect(g);g.connect(AC.destination);o.start();l.start();siren={o,l,g};}
  else if(!on&&siren){siren.o.stop();siren.l.stop();siren=null;}}catch(e){}}

let eng=null,amb=null;
function engineStart(type){audio();if(!AC)return;engineStop();try{const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=type==='scooter'?1500:650;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(AC.destination);o.start();o2.start();eng={o,o2,g,type};}catch(e){}}
function engineStop(){if(eng){try{eng.o.stop();eng.o2.stop();}catch(e){}eng=null;}}
function engineUpd(c,thr){if(!eng||!AC)return;const sc=eng.type==='scooter',big=c.T.big,r=c.speed<-.5?clamp(-c.speed/(c.T.max*.4),0,1):c.rpm||0;const rv=Math.max(r,c.spin?.75:thr>0&&Math.abs(c.speed)<1?.35:0);const f=(sc?62:big?26:36)+(sc?165:big?52:92)*rv+(thr>0&&!(c.shT>0)?8:0);const t=AC.currentTime;
  eng.o.frequency.setTargetAtTime(f,t,0.06);eng.o2.frequency.setTargetAtTime(f*(sc?2.01:1.01),t,0.06);eng.g.gain.setTargetAtTime(cut.active?0.008:(0.028+(thr>0&&!(c.shT>0)?0.032:0)+(c.rpm||0)*.008),t,0.08);}
function engineMute(){if(eng&&AC)eng.g.gain.setTargetAtTime(0,AC.currentTime,0.05);}
function ambStart(){if(!AC||amb)return;try{const n=AC.sampleRate*3,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*0.985+(Math.random()*2-1)*0.015;d[i]=l*4;}
  const s=AC.createBufferSource();s.buffer=b;s.loop=true;const g=AC.createGain();g.gain.value=0.05;s.connect(g);g.connect(AC.destination);s.start();amb={s,g};}catch(e){}}
function vol3d(pos,r){return clamp(1-d2(pos,ppos)/(r||60),0,1);}
function honk(pos){const v=vol3d(pos,70);if(v<0.05)return;beep(392,.32,'square',.05*v);beep(494,.32,'square',.05*v);}
function chirp(){beep(2900,.06,'sine',.025);beep(3500,.05,'sine',.025,.08);beep(3100,.07,'sine',.02,.2);}
const clunk=()=>noise(.09,650,.35);
// ---------- VOICES ----------
const VOX={gang:{n:'Гангстер',p:.45,r:1,c:'#e5383b'},dude:{n:'Парень',p:1.15,r:1.1,c:'#90be6d'},work:{n:'Рабочий',p:.75,r:1,c:'#f9844a'},odd:{n:'Чудак',p:1.2,r:1.1,c:'#ffb703'},rap:{n:'Рэпер',p:.9,r:1.15,c:'#ffd60a'},fan:{n:'Фанатка',p:1.5,r:1.1,c:'#ff8fab'},grump:{n:'Задира',p:.6,r:1,c:'#ff6b6b'},blind:{n:'Слепой мужчина',p:.9,r:.95,c:'#a8dadc'},wheel:{n:'Парень на коляске',p:1.1,r:1.05,c:'#2ec4b6'},lady:{n:'Девушка',p:1.4,r:1.05,c:'#ffc8dd'},driver:{n:'Мужчина с портфелем',p:.9,r:1.1,c:'#cad2c5'},bum:{n:'Бродяга',p:.6,r:.9,c:'#b08968'},sell:{n:'Продавец машин',p:1,r:1.1,c:'#90e0ef'},metro:{n:'Метро',p:1.1,r:1,c:'#8ecae6'},dj:{n:'Венис FM',p:1.05,r:1.12,c:'#4cc9f0'},granny:{n:'Бабушка',p:1.5,r:0.85,c:'#c77dff'},buyer:{n:'Покупатель',p:0.9,r:1.0,c:'#90e0ef'},guard:{n:'Охранник',p:0.6,r:0.9,c:'#adb5bd'},max:{n:'Макс',p:1.0,r:1.05,c:'#ffd166'},pepe:{n:'Синьор Пепе',p:0.75,r:1.12,c:'#ff6b6b'},toad:{n:'Жаба',p:0.2,r:0.85,c:'#a7c957'},crow:{n:'Ворон',p:0.55,r:1.0,c:'#ced4da'},
 bingo:{n:'Бинго',p:1.05,r:1.05,c:'#38b000'},red:{n:'Рыжий',p:1.5,r:1.15,c:'#f77f00'},den:{n:'Дэн',p:0.65,r:0.95,c:'#4cc9f0'},pit:{n:'Пит',p:0.45,r:0.9,c:'#adb5bd'},cashier:{n:'Кассир',p:1.8,r:1.3,c:'#ffafcc'},bar:{n:'Бармен',p:0.8,r:1,c:'#2a9d8f'},cop:{n:'Полицейский',p:0.7,r:1.1,c:'#3a86ff'},gena:{n:'Гена Скользкий',p:1.2,r:1.1,c:'#ffbe0b'}};
let ruVoices=[];
function loadVoices(){try{ruVoices=speechSynthesis.getVoices().filter(v=>/^ru/i.test(v.lang));}catch(e){}}
try{loadVoices();speechSynthesis.onvoiceschanged=loadVoices;}catch(e){}
const VKEYS=Object.keys(VOX);
function utter(who,text){if(!voiceOn||!window.speechSynthesis)return null;try{speechSynthesis.cancel();const v=VOX[who];const u=new SpeechSynthesisUtterance(text);u.lang='ru-RU';
  if(ruVoices.length)u.voice=ruVoices[VKEYS.indexOf(who)%ruVoices.length];u.pitch=v.p;u.rate=v.r;speechSynthesis.speak(u);return u;}catch(e){return null;}}
function vh(s){let h=5381;for(const ch of s)h=((h*33)^ch.codePointAt(0))>>>0;return h.toString(36);}
const voBuf={};let voSrc=null;
function loadVo(who,text){const k=vh(who+'|'+text);if(voBuf[k]&&voBuf[k].then)return voBuf[k];if(voBuf[k]!==undefined)return Promise.resolve(voBuf[k]);
  const pr=(window.VOD&&VOD[k]?Promise.resolve(Uint8Array.from(atob(VOD[k]),c=>c.charCodeAt(0)).buffer):fetch('vo/'+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();})).then(ab=>{audio();if(!AC)throw 0;return new Promise((res,rej)=>AC.decodeAudioData(ab,res,rej));}).then(b=>voBuf[k]=b,()=>voBuf[k]=false);
  voBuf[k]=pr;return pr;}
function voReady(who,text){const b=voBuf[vh(who+'|'+text)];return b&&!b.then?b:null;}
function stopVo(){if(voSrc){try{voSrc.onended=null;voSrc.stop();}catch(e){}voSrc=null;}}
const VOFX={};const shapeC={};
function shCurve(k){if(shapeC[k])return shapeC[k];const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(k*x)/Math.tanh(k);}return shapeC[k]=c;}
function voOut(s,who,vol){const f=VOFX[who];const g=AC.createGain();g.gain.value=vol;if(!f){s.connect(g);g.connect(AC.destination);return;}
  s.playbackRate.value=f[0];const ls=AC.createBiquadFilter();ls.type='lowshelf';ls.frequency.value=220;ls.gain.value=f[2];const ws=AC.createWaveShaper();ws.curve=shCurve(f[1]);ws.oversample='2x';
  s.connect(ls);ls.connect(ws);ws.connect(g);g.gain.value=vol*0.85;g.connect(AC.destination);}
function playVo(buf,who){stopVo();audio();try{const s=AC.createBufferSource();s.buffer=buf;voOut(s,who,1.6);if(!cut.an){cut.an=AC.createAnalyser();cut.an.fftSize=256;cut.ab=new Uint8Array(256);}s.connect(cut.an);s.start();voSrc=s;return s;}catch(e){return null;}}
const NPCL={"ped_flee":["Ай!","Помогите!","Бежим!","Мама!","Спасите!"],"ped_call":["Алло, полиция?","Я всё видел!"],"ped_hurt":["Ой!","Эй, осторожнее!","Больно же!"],"cop":["Стоять! Полиция!","Руки вверх!","Ты арестован!","Не уйдёшь!"],"crow":["Вон он!","Мочи его!","Это тот самый курьер!","Ах ты, падла!","Тебе хана, курьер!","Какого хрена?! Это же Макс!","Вот падла, шустрый!","Бляха, он здесь!"]};
const CURS={drv:["Куда прёшь, баран!","Какого хрена ты делаешь?!","Совсем охренел?!","Бляха, моя тачка!","Бляха, смотри, куда едешь!","Твою мать, только из ремонта!","Вали нахрен с дороги!"],stop:["Чё встал, бляха?!","Вали нахрен с дороги!","Какого хрена стоим?!"],maxHit:["Бляха, больно!","Твою мать!","Вот падла!"],maxCar:["Бляха, моя тачка!","Вот же хрень!","Нахрена я сюда попёрся?"]};const DRV=["driver","grump","rap"];
function curse(who,cat,pos,gap){const K="t_"+cat;if(!voiceOn||cut.active||now<(CURS[K]||0)||now<npcSayT)return;const v=pos?vol3d(pos,45):.8;if(v<.08)return;const b=voReady(who,pick(CURS[cat]));if(!b)return;CURS[K]=now+(gap||4);npcSayT=now+1.4;playBuf(b,v*1.5,who);}
const PEDV=['pedm1','pedm2','pedf1','pedf2'];
function npcWho(p,cat){return cat==='cop'||cat==='crow'?cat:(p.voice||(p.voice=pick(PEDV)));}
function preloadNpc(){for(const c of ['drv','stop'])for(const t of CURS[c])DRV.forEach(w=>loadVo(w,t));for(const c of ['maxHit','maxCar'])for(const t of CURS[c])loadVo('max',t);for(const cat in NPCL)for(const t of NPCL[cat]){if(cat.startsWith('ped'))PEDV.forEach(w=>loadVo(w,t));else loadVo(cat,t);}}
let npcSayT=0;
function playBuf(b,vol,who){audio();if(!AC)return;try{const s=AC.createBufferSource();s.buffer=b;voOut(s,who,vol);s.start();}catch(e){}}
function npcSay(p,cat){if(!voiceOn||cut.active||now<npcSayT||!p||!p.g)return;const v=vol3d(p.g.position,42);if(v<0.06)return;const who=npcWho(p,cat),text=pick(NPCL[cat]);const b=voReady(who,text);if(!b)return;npcSayT=now+1.2;playBuf(b,v*1.4,who);}
function showSub(who,text){const v=VOX[who];$('sub').innerHTML='';const b=document.createElement('b');b.style.color=v.c;b.textContent=v.n+':';$('sub').append(b,document.createTextNode(text));$('sub').classList.remove('hide');}
let barkT=null;
function bark(who,text){showSub(who,text);if(voiceOn){const t0=Date.now();loadVo(who,text).then(b=>{if(b&&Date.now()-t0<1500)playVo(b,who);else if(!b)utter(who,text);});}clearTimeout(barkT);barkT=setTimeout(()=>{if(!cut.active)$('sub').classList.add('hide');},Math.min(10000,2200+text.length*60));}


// ---------- RADIO ----------
const RADL={"intro": ["Вы слушаете Венис FM! Музыка и новости нашего города.", "Венис FM снова с вами! Пристегнитесь, едем дальше.", "Это Венис FM. Самое громкое радио в самом солнечном городе."], "story0": ["Новости города. Пиццерия «Пицца Пепе» взяла нового курьера, Макса. Говорят, он уже доставил пиццу горячей. Невероятно!"], "story1": ["Срочно! Курьера видели с подозрительной посылкой. Жители спрашивают: что внутри, пепперони или неприятности?"], "story2": ["На дороге за городом засада! Банда Ящериц напала на курьера. А потом, говорят, они вместе пили лимонад. Странный день."], "story3": ["Магазин «Ромашка» ограблен! Грабители ушли от полиции на фургоне. Полиция обещает найти их. Когда-нибудь."], "story4": ["В «Гнезде Воронов» была большая драка! Банда Воронов разбита. Город прощается с Рыжим. Спасибо тебе, Рыжий."], "race": ["Гонка с Тараканами закончилась! Тараканы проиграли и теперь ездят только на велосипедах."], "pizza2": ["Пицца-марафон! Какой-то курьер развёз гору пиццы за один вечер. Пепе плачет от счастья."], "truck": ["Грузовик с игрушками доехал! Дети Венис-Бич получили подарки. Водитель, говорят, рулил как герой."], "thief": ["Вор пойман! Он бежал быстро, но курьер бежал быстрее. Мораль: не воруйте у курьеров."], "cabin": ["Тайник Жабы в лесу найден! Жаба, тебе привет из эфира. Твоя хижина теперь музей."], "shop1": ["Опять ограбили «Ромашку»! Кассир говорит, что грабитель был очень вежливый. Почти."], "shop2": ["Ограбление в магазине «Колосок»! Грабитель унёс деньги, но оставил батон. Спасибо и на этом."], "shop3": ["«Мини-Март» ограблен! Директор магазина решил поставить на кассу сразу три камеры. И собаку."], "rob": ["Снова ограбление в Венис-Бич! Полиция советует: прячьте деньги в носок."], "escape": ["Полиция снова упустила преступника! Шеф полиции ушёл в отпуск от расстройства.", "Погоня по всему городу! Подозреваемый скрылся. Полицейские доедают пончики и не сдаются."], "shift": ["Курьер «Пицца Пепе» закрыл смену. Город сыт и доволен!"], "contract": ["В баре «Кактус» говорят, что очередной заказ выполнен. Подробности не рассказывают. Ничего не видели."], "raid": ["Вороны снова напали на курьера и снова проиграли. Ребята, может, хватит?"], "filler": ["Погода в Венис-Бич: солнце, жара и пробки. Всё как обычно.", "Реклама! Шины «Липучка»: держат дорогу даже на крыше.", "Совет водителям: на красный свет не едем. Даже если очень хочется.", "Реклама! Газировка «Бульк»: пузырьки прямо в нос!", "Пробка на центральной улице. Кто-то снова прыгнул с трамплина прямо на автобус.", "Слушатель спрашивает: почему у нас столько курьеров? Отвечаем: потому что все любят пиццу.", "Реклама! Автомойка «Блеск»: отмоем даже машину после погони.", "А сейчас немного музыки. Не переключайтесь!"]};
const RAD={on:GAME_STORE.getItem('gd-radio')!=='0',news:[],nextT:0,inT:0,bar:0,barT:0,bus:null,was:false,pre:false,talkT:0};
function radioNews(k){if(!RADL[k])return;RAD.news=RAD.news.filter(n=>n.k!==k);RAD.news.push({k,t:now});if(RAD.news.length>6)RAD.news.shift();}
function radioPre(){if(RAD.pre)return;RAD.pre=true;for(const k in RADL)for(const t of RADL[k])loadVo('dj',t);}
const CHORDS=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]];const mf=n=>440*Math.pow(2,(n-69)/12);
function radBar(t0){const A=AC,bus=RAD.bus,B=60/100,ch=CHORDS[RAD.bar%4];RAD.bar++;
  const tone=(f,st,du,ty,v,lp)=>{const o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0.0001,st);g.gain.exponentialRampToValueAtTime(v,st+0.02);g.gain.exponentialRampToValueAtTime(0.0001,st+du);if(lp){const f2=A.createBiquadFilter();f2.type='lowpass';f2.frequency.value=lp;o.connect(f2);f2.connect(g);}else o.connect(g);g.connect(bus);o.start(st);o.stop(st+du+0.05);};
  for(let i=0;i<4;i++){const st=t0+i*B;tone(mf(ch[0]-24),st,B*0.9,'triangle',0.5);
    const k=A.createOscillator(),kg=A.createGain();k.frequency.setValueAtTime(120,st);k.frequency.exponentialRampToValueAtTime(40,st+0.12);kg.gain.setValueAtTime(i%2?0.25:0.6,st);kg.gain.exponentialRampToValueAtTime(0.001,st+0.15);k.connect(kg);kg.connect(bus);k.start(st);k.stop(st+0.2);
    for(const h of [0,0.5]){const n=A.createBufferSource();if(!RAD.hb){const b=A.createBuffer(1,A.sampleRate*0.05,A.sampleRate),d=b.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=(Math.random()*2-1)*(1-j/d.length)**3;RAD.hb=b;}n.buffer=RAD.hb;const hf=A.createBiquadFilter();hf.type='highpass';hf.frequency.value=7000;const hg=A.createGain();hg.gain.value=0.18;n.connect(hf);hf.connect(hg);hg.connect(bus);n.start(st+h*B);}}
  for(const n of ch)tone(mf(n),t0,B*3.8,'sawtooth',0.07,1400);
  const mel=[ch[2]+12,ch[1]+12,ch[0]+12,ch[1]+12,ch[2]+12,ch[2]+14,ch[1]+12,ch[0]+12];for(let i=0;i<8;i++)if((RAD.bar*7+i*3)%5!==0)tone(mf(mel[(i+RAD.bar)%8]),t0+i*B/2,B*0.45,'square',0.06,2600);
  return t0+4*B;}
function updRadio(){const act=(RAD.on&&player.car||HOUSE.mus())&&state==='play'&&!paused&&!cut.active&&!busyRespawn&&!mapOpen;
  if(act&&!RAD.was){RAD.was=true;radioPre();RAD.nextT=Math.max(RAD.nextT,now+5);audio();}
  if(!act){if(RAD.was){RAD.was=false;if(RAD.bus){const b=RAD.bus;b.gain.setTargetAtTime(0,AC.currentTime,0.05);setTimeout(()=>{try{b.disconnect();}catch(e){}},400);RAD.bus=null;}}return;}
  if(!AC)return;if(!RAD.bus){RAD.bus=AC.createGain();RAD.bus.gain.value=0.5;RAD.bus.connect(AC.destination);RAD.barT=AC.currentTime+0.1;}
  if(AC.currentTime>RAD.barT-0.4)RAD.barT=radBar(Math.max(RAD.barT,AC.currentTime+0.05));
  const talking=now<RAD.talkT;RAD.bus.gain.setTargetAtTime(talking?0.12:0.5,AC.currentTime,0.2);
  if(now>RAD.nextT&&$('sub').classList.contains('hide')){const fresh=RAD.news.filter(n=>now-n.t<600);let text;
    if(fresh.length){const n=fresh[fresh.length-1];RAD.news.splice(RAD.news.indexOf(n),1);text=pick(RADL[n.k]);}
    else text=Math.random()<0.3?pick(RADL.intro):pick(RADL.filler);
    RAD.nextT=now+rnd(45,70);RAD.talkT=now+2.4+text.length*0.075;beep(880,.12,'sine',.06);beep(1320,.18,'sine',.06,.13);setTimeout(()=>{if(player.car&&RAD.on)bark('dj',text);},450);}}

// ---------- CUTSCENES ----------
const cut={active:false,skip:null,skipAll:false,cam:null,look:null,cast:{},speaker:null};
function say(who,text,vt){return new Promise(res=>{let done=false,to=null;const fin=()=>{if(done)return;done=true;clearTimeout(to);stopVo();cut.skip=null;res();};cut.skip=fin;
  showSub(who,text);cut.speaker=who==='max'?player:cut.cast[who];
  const buf=voiceOn?voReady(who,vt||text):null;if(buf){const s=playVo(buf,who);if(s){s.onended=()=>setTimeout(fin,280);to=setTimeout(fin,buf.duration*1000+2500);return;}}
  const u=ruVoices.length?utter(who,text):null;
  if(u){u.onend=()=>setTimeout(fin,300);to=setTimeout(fin,5000+text.length*110);}else to=setTimeout(fin,1600+text.length*62);});}
const waitReal=s=>new Promise(r=>setTimeout(r,s*1000));
// ---- режиссёр сцен: сам ставит камеру на того, кто говорит, ручная камера, крупные планы, взгляды ----
const _h1=new V3(),_h2=new V3(),_c1=new V3(),_c2=new V3(),_c3=new V3();
const headPos=(p,v)=>{p.g.userData.headG.getWorldPosition(v);v.y+=.07*p.g.scale.y;return v;};
const cutWho=w=>w==='max'?player:cut.cast[w];
const cutOK=p=>p&&p.g&&p.g.visible&&p.g.parent&&!p.inCar;
function cutPeople(){const r=player.car?[]:[player];for(const p of people)if(p.g.visible&&!p.ko&&!p.inCar&&d2(p.g.position,ppos)<16)r.push(p);return r;}
// можно ли поставить сюда камеру: не в стене, не в машине, никто не загораживает
function camFree(c,H,S,Q){const I=player.inside&&INT[player.inside];if(I){if(Math.abs(c.x-I.o.x)>10.2||c.z-I.o.z>6.9||c.z-I.o.z<(I.sec?-25.8:-7.2)||I.sec&&(solid(c.x,c.z)||!los(c,H)))return false;}
  else for(let k=0;k<=5;k++){const x=c.x+(H.x-c.x)*k/6,z=c.z+(H.z-c.z)*k/6;if(solid(x,z))return false;}
  for(const q of cars)if(d2(q.g.position,c)<9&&(nearCar(q,c,.25)||q.type!=='scooter'&&q.type!=='moto'&&(q.T.big||q.type==='van')&&[.3,.6].some(k=>nearCar(q,{x:c.x+(H.x-c.x)*k,z:c.z+(H.z-c.z)*k},.05))))return false;
  const dx=H.x-c.x,dz=H.z-c.z,L=Math.hypot(dx,dz)||1;for(const p of cutPeople()){if(p===S)continue;const ax=p.g.position.x-c.x,az=p.g.position.z-c.z,t=(ax*dx+az*dz)/L,o=Math.abs(ax*dz-az*dx)/L;if(p===Q){if(o<.2&&t>.1&&t<L)return false;continue;}if(t>-.35&&t<L-.3&&o<.42)return false;}return true;}
// план: cu крупный, ots через плечо собеседника, med по пояс
function mkShot(kind,S,Q,side){const k=S.g.scale.y,vil=/toad|crow/.test(S.who||'')||S===cut.cast.toad||S===cut.cast.crow;return ()=>{const H=headPos(S,_h1);let dx,dz,L=9;if(Q){headPos(Q,_h2);dx=_h2.x-H.x;dz=_h2.z-H.z;L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;}else{dx=Math.sin(S.g.rotation.y);dz=Math.cos(S.g.rotation.y);}
    const sx=dz*side,sz=-dx*side;if(kind==='ots')return{c:_c1.set(_h2.x-dx*1.2+sx*.5,_h2.y+.1,_h2.z-dz*1.2+sz*.5),l:_c2.set(H.x-sx*.22,H.y-.12,H.z-sz*.22),f:36};
    if(kind==='cu')return{c:_c1.set(H.x+(dx*1.45+sx*.8)*k,H.y+(vil?-.34:.0),H.z+(dz*1.45+sz*.8)*k),l:_c2.set(H.x+sx*-.13+dx*.05,H.y-.07,H.z+sz*-.13+dz*.05),f:31};
    return{c:_c1.set(H.x+(dx*2.5+sx*1.5)*k,H.y-(vil?.5:.1),H.z+(dz*2.5+sz*1.5)*k),l:_c2.set(H.x,H.y-.3,H.z),f:38};};}
function pickShot(S,Q,kinds){for(const k of kinds){if(k==='ots'&&(!Q||d2(S.g.position,Q.g.position)>5.5||d2(S.g.position,Q.g.position)<1.1))continue;for(const sd of [cut.side||1,-(cut.side||1)]){const f=mkShot(k,S,Q,sd),r=f();if(camFree(r.c,_h1,S,Q)){cut.side=sd;cut.kind=k;return f;}}}return null;}
function autoShots(L,S){let Q=cut.last&&cut.last!==S&&cutOK(cut.last)&&!cut.last.lie&&!cut.last.kneel?cut.last:null;if(!Q||d2(Q.g.position,S.g.position)>9){Q=null;let b=9;for(const p of cutPeople())if(p!==S&&!p.lie&&!p.kneel&&(p===player||Object.values(cut.cast).includes(p))){const d=d2(p.g.position,S.g.position);if(d<b){b=d;Q=p;}}}
  cut.to=Q;const same=cut.lastS===S;const f=pickShot(S,Q,same?(cut.kind==='cu'?['med','ots','cu']:['cu','med','ots']):[['ots','med','cu'],['ots','cu','med'],['cu','ots','med'],['med','ots','cu'],['cu','med','ots']][(cut.n2=(cut.n2||0)+1)%5]);if(!f)return null;const seq=[[0,f]];
  if(L.t.length>72&&Q&&!Q.lie&&!Q.kneel){const T=L.t.length*.058,kd=cut.kind,g=pickShot(Q,S,['cu','med']);cut.kind=kd;if(g){seq.push([T*.5,g]);const b=pickShot(S,Q,['cu','med']);seq.push([T*.5+1.5,b||f]);}}return seq;}
function setShot(seq,cam){cut.seq=seq;cut.t0=now;cut.si=-1;cut.cam=cam||cut.cam||new V3();}
// авторский кадр (общий план): медленно подъезжает, следит за движением
function wideShot(cam){const ev=()=>{const cm=typeof cam==='function'?cam():cam;let y=0,yl=0;if(!player.inside){yl=groundY(cm[3],cm[5]);y=Math.max(groundY(cm[0],cm[2]),yl);}return[cm[0],cm[1]+y,cm[2],cm[3],cm[4]+yl,cm[5]];};let base=ev();const live=typeof cam==='function';return t=>{if(live)base=ev();const k=Math.min(.14,t*.022);return{c:_c1.set(base[0]+(base[3]-base[0])*k,base[1]+(base[4]-base[1])*k*.5,base[2]+(base[5]-base[2])*k),l:_c2.set(base[3],base[4],base[5]),f:50};};}
function cutCamera(){const t=now-cut.t0;let i=0;while(i+1<cut.seq.length&&t>=cut.seq[i+1][0])i++;const r=cut.seq[i][1](t-cut.seq[i][0]),snap=i!==cut.si;cut.si=i;
  if(snap){cut.cp=(cut.cp||new V3()).copy(r.c);cut.lp=(cut.lp||new V3()).copy(r.l);}else{cut.cp.lerp(r.c,1-Math.exp(-dt*5));cut.lp.lerp(r.l,1-Math.exp(-dt*6));}
  const q=now,d=cut.cp.distanceTo(cut.lp),a=.006+.0022*d;camera.position.copy(cut.cp);camera.position.x+=Math.sin(q*.83)*a+Math.sin(q*2.1+1)*a*.4;camera.position.y+=Math.sin(q*1.13+2)*a*.8+Math.sin(q*2.7)*a*.3;camera.position.z+=Math.sin(q*.71+4)*a;
  const g=(player.inside?.29:footY(camera.position.x,camera.position.z))+.35;if(camera.position.y<g)camera.position.y=g;camLook.copy(cut.lp);camLook.x+=Math.sin(q*.67+3)*a*.9;camLook.y+=Math.sin(q*.92)*a*.8;
  if(shake>0){camLook.x+=rnd(-shake,shake)*.3;camLook.y+=rnd(-shake,shake)*.3;shake=Math.max(0,shake-dt*.9);}camera.lookAt(camLook);if(Math.abs(camera.fov-r.f)>.01){camera.fov=r.f;camera.updateProjectionMatrix();}}
// долгих проходов нет: кто далеко от своей точки, начинает уже рядом (full: важный выход из двери)
function cutShorten(){for(const p of [player,...people]){const G=p.cutGo;if(!G||G.full||G.cut)continue;G.cut=1;const P=p.g.position,dx=P.x-G.x,dz=P.z-G.z,d=Math.hypot(dx,dz),m=(G.spd||3)>3.9?4.2:2.9;if(d<=m)continue;const x=G.x+dx/d*m,z=G.z+dz/d*m;if(solid(x,z))continue;P.x=x;P.z=z;}}
// живые паузы: переступают, поворачиваются к говорящему, смотрят в глаза, кивают
function cutLive(p,isP){const g=p.g,u=g.userData,P=g.position,S=cut.speaker,me=S===p,T=me?cut.to||cut.last:S||cut.to,c=p.cl||(p.cl={t:now+rnd(1,3),o:0,hy:0,hp:0,nod:-9,ry:null,s0:null,id:Math.random()*9});
  const ok=T&&T!==p&&T.g&&T.g.visible&&d2(T.g.position,P)<25;if(now>c.t){c.t=now+rnd(2.6,6);c.o=rnd(-.38,.38);if(!me&&Math.random()<.45)c.nod=now;}if(c.s0!==S){if(!me&&c.s0&&Math.random()<.5)c.nod=now+.25;c.s0=S;if(me&&/^(Нет|Не )/.test(cut.text||''))c.sh=now;}
  if(!p.cutAim&&!p.noTurn){let w=ok?Math.atan2(T.g.position.x-P.x,T.g.position.z-P.z):c.ry==null?(c.ry=g.rotation.y):c.ry;w+=c.o*(me?.5:1);const da=wrapA(w-g.rotation.y);if(Math.abs(da)>.42)c.tr=1;if(c.tr){g.rotation.y+=clamp(da*4,-2.3,2.3)*dt;if(Math.abs(da)<.06)c.tr=0;}}
  if(isP){u.gun.visible=false;u.acl=0;u.trn=0;}animHuman(g,0,p.t,!!p.cutAim,me);if(!ANM||!u.ppl||p.cutAim)return;
  let y=0,x=0;if(ok){const a=headPos(p,_c3),b=headPos(T,_h2),d=Math.hypot(b.x-a.x,b.z-a.z);y=clamp(wrapA(Math.atan2(b.x-a.x,b.z-a.z)-g.rotation.y),-1.05,1.05);x=clamp(-(b.y-a.y)/Math.max(.6,d),-.4,.4);const gl=Math.sin(now*.55+c.id*3);if(gl>.86){y+=.35*(c.id>4.5?1:-1);x+=.1;}}
  const k=1-Math.exp(-dt*6);c.hy+=(y-c.hy)*k;c.hp+=(x-c.hp)*k;let nx=0,ny=0;const n=now-c.nod;if(n>0&&n<.9)nx=Math.sin(n/.9*Math.PI*4)*.09*(1-n/.9)+.05*Math.sin(n/.9*Math.PI);if(c.sh&&now-c.sh<1.1)ny=Math.sin((now-c.sh)*13)*.2*(1-(now-c.sh)/1.1);if(me){nx+=(cut.amp||0)*.09;}
  ANM.look(u,c.hy+ny,c.hp+nx,.8);if(me)ANM.rx(u.torso,.02+(cut.amp||0)*.05);}
function cutPlayerWalk(G,d,dx,dz){const g=player.g;player.t+=dt;const sp=Math.min(G.spd||3,1+d*3.2),st=Math.min(d,sp*dt);ppos.x+=dx/d*st;ppos.z+=dz/d*st;ppos.y+=(footOf()-ppos.y)*Math.min(1,dt*16);g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*10);animHuman(g,sp,player.t,false,false);}
const footOf=()=>player.inside?.29:footY(ppos.x,ppos.z);
// вещь в руках
function carry(p,m){const u=p.g.userData;if(u.carry){u.carry.parent&&u.carry.parent.remove(u.carry);u.carry=null;}if(m){m.position.set(0,u.armL.position.y-.34,.37);m.rotation.set(0,0,0);u.torso.add(m);u.carry=m;}return m;}
function pizzaStack(n){const g=new THREE.Group(),m=M('#d9b382'),r=M('#c1121f');for(let i=0;i<n;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.4,.045,.4),m);b.position.set(rnd(-.008,.008),i*.05,rnd(-.008,.008));b.rotation.y=rnd(-.05,.05);b.castShadow=true;g.add(b);}const t=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.004,20),r);t.position.y=n*.05-.022;g.add(t);return g;}
function parcel(){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(.42,.28,.34),M('#b98b5a'));b.castShadow=true;const t=new THREE.Mesh(new THREE.BoxGeometry(.075,.284,.344),M('#e8d9b0'));g.add(b,t);g.children.forEach(o=>o.position.y=.09);return g;}
function cineIn(){const f=$('fade');f.style.transition='none';f.style.opacity=1;void f.offsetWidth;f.style.transition='';}
function cutTitle(){if(!mission||mission.titled)return;mission.titled=1;const e=$('ctitle');e.innerHTML='';const a=document.createElement('b');a.textContent=mission.name;const s=document.createElement('span');s.textContent=mission.side?'Дополнительная миссия':'Венис-Бич';e.append(s,a);e.classList.remove('go');void e.offsetWidth;e.classList.add('go');}
async function cutscene(lines){player.cutGo=null;cut.n=(cut.n||0)+1;cut.active=true;cut.skipAll=false;cut.last=cut.lastS=cut.to=null;cut.side=Math.random()<.5?1:-1;cut.kind='';document.body.classList.add('cine');exitLock();for(const p of [player,...people])p.cl=null;
  const intro=lines[0].snap&&!lines[0].noFade;if(!player.car&&!player.anim)ppos.y=footOf();if(intro){cineIn();if(!player.inside)for(const c of [...cars])if(c.ai==='traffic'&&d2(c.g.position,ppos)<16)removeCar(c);for(const q of [...people])if(q.kind==='ped'&&!q.job&&d2(q.g.position,ppos)<8)placePed(q,ppos);}cut.hold=true;for(const r of SPR)r.visible=false;if(voiceOn)await Promise.race([Promise.all(lines.filter(L=>L.t).map(L=>loadVo(L.who,L.vt||L.t))),waitReal(4)]);cut.hold=false;if(!player.car&&!player.anim)ppos.y=footOf();
  try{let first=1;for(const L of lines){if(L.do)L.do();if(cut.skipAll)continue;cutShorten();const S=L.t?cutWho(L.who):null;if(S&&S!==player&&!S.who)S.who=L.who;let seq=null;
      if(S&&cutOK(S)&&!S.lie&&!S.kneel&&!L.keep){S.g.updateMatrixWorld(true);seq=autoShots(L,S);if(seq&&first&&L.cam){for(const q of seq)q[0]+=1.7;seq.unshift([0,wideShot(L.cam)]);}}
      if(!seq&&L.cam)seq=[[0,wideShot(L.cam)]];if(seq)setShot(seq);if(first){first=0;if(intro)fade(0);cutTitle();}
      if(L.until){let brk=false;cut.skip=()=>{brk=true;};const t0=now,r0=performance.now();while(!brk&&!cut.skipAll&&!L.until()&&now-t0<(L.max||6)&&performance.now()-r0<25000)await waitReal(0.05);cut.skip=null;}
      if(L.t){cut.text=L.t;await say(L.who,L.t,L.vt);cut.last=cut.lastS=S;}else if(L.wait)await waitReal(L.wait);}}
  finally{cut.hold=false;for(const r of SPR)r.visible=true;stopVo();if(intro)fade(0);if(player.cutGo){const G2=player.cutGo;player.cutGo=null;ppos.x=G2.x;ppos.z=G2.z;if(G2.face)face(player,G2.face.x,G2.face.z);}if(!player.car&&!player.anim)ppos.y=footOf();cut.active=false;cut.cam=null;cut.seq=null;cut.speaker=null;document.body.classList.remove('cine');$('sub').classList.add('hide');try{speechSynthesis.cancel();}catch(e){}}}
function actor(o,x,z,fx,fz){const p=addPerson('actor',o,x,z);if(fx!=null)face(p,fx,fz);return p;}

// ---------- UI ----------
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;$('toasts').append(d);setTimeout(()=>d.remove(),2500);while($('toasts').children.length>3)$('toasts').firstChild.remove();}
let bigT=null;function big(t,s,dur){$('bigt').textContent=t;$('bigs').textContent=s||'';toast(s?t+' · '+s:t);return;$('big').classList.remove('hide');clearTimeout(bigT);bigT=setTimeout(()=>$('big').classList.add('hide'),(dur||3)*1000);}
let objText='';function objective(t){objText=t||'';if(isTouch)objText=objText.replace(/нажми E/g,'нажми МАШИНА').replace(/Нажми F/g,'Нажми ДЕЙСТВИЕ').replace(/нажми E/gi,'нажми МАШИНА');$('obj').textContent=objText;$('obj').classList.toggle('hide',!objText);}
function give(n){player.money=Math.max(0,player.money+n);}
let shake=0;
function hurtFlash(){$('hit').style.opacity=0.8;setTimeout(()=>$('hit').style.opacity=0,120);}
const fade=(on)=>{$('fade').style.opacity=on?1:0;};

// ---------- MISSIONS ----------
const waiters=[];let mission=null,now=0,dt=0;
function until(cond){const m=mission;return new Promise((res,rej)=>waiters.push({cond,res,rej,m}));}
const sleep=s=>{const t=now+s;return until(()=>now>=t);};
function tickWaiters(){for(let i=waiters.length-1;i>=0;i--){const w=waiters[i];if(w.m&&w.m.dead){waiters.splice(i,1);w.rej('abort');continue;}let ok=false;try{ok=w.cond();}catch(e){console.error(e);}if(ok){waiters.splice(i,1);w.res();}}}
let target=null,deadlineT=0,deadlineMsg='';
function setTarget(p){target=p;}
function deadline(s,msg){deadlineT=now+s;deadlineMsg=msg;}
function clearDeadline(){deadlineT=0;$('timer').classList.add('hide');}
function failMission(reason){if(!mission||mission.dead)return;mission.dead=true;mission.reason=reason;}
async function startMission(name,fn){if(mission)return false;const m={name,cleanup:[],dead:false};mission=m;let ok=false;
  try{await fn(m);ok=!m.dead;}catch(e){if(e!=='abort')console.error(e);}
  finally{m.cleanup.forEach(f=>{try{f()}catch(e){}});if(mission===m)mission=null;objective('');target=null;clearDeadline();hideProg();}
  if(!ok&&m.reason){sfx.bad();big('Задание провалено',m.reason,3.5);}
  return ok;}
function goTo(pos,text,o={}){setTarget(pos);objective(text);return until(()=>d2(o.foot&&player.car?player.car.g.position:ppos,pos)<(o.r||4)&&(!o.foot||!player.car));}
function holdAt(pos,sec,label){let t=0;$('progt').textContent=label;$('prog').classList.remove('hide');
  return until(()=>{if(!player.car&&d2(ppos,pos)<4.5)t+=dt;else t=Math.max(0,t-dt*0.5);$('prog').querySelector('i').style.width=(t/sec*100)+'%';if(t>=sec){hideProg();return true;}return false;});}
function hideProg(){$('prog').classList.add('hide');}
const WP=new V3();
function enterGoal(id,text){setTarget(SP[id].door);objective(text+': толкни дверь и заходи');return until(()=>player.inside===id);}
function placeInside(id,x,z,fx,fz){player.inside=id;placePlayer(x,z,fx,fz,true);}
let busyDoor=false;
async function goInside(id){if(busyDoor||player.inside)return;busyDoor=true;fade(1);clunk();await waitReal(0.35);const I=INT[id];player.inside=id;ppos.set(I.exit.x,0,I.exit.z-0.5);player.yaw=Math.PI;player.g.rotation.y=Math.PI;
  camera.position.set(ppos.x,3,ppos.z-3);beep(1319,.12,'sine',.05);beep(988,.25,'sine',.05,.12);fade(0);busyDoor=false;}
async function goOutside(){if(busyDoor||!player.inside)return;busyDoor=true;fade(1);clunk();await waitReal(0.35);const s=SP[player.inside];player.inside=null;ppos.set(s.door.x,0,s.door.z+1.6);player.yaw=0;player.g.rotation.y=0;
  camera.position.set(ppos.x,4,ppos.z-6);fade(0);busyDoor=false;}
function placePlayer(x,z,fx,fz,keepInside){if(player.car)exitCar();player.anim=null;if(!keepInside)player.inside=null;ppos.set(x,0,z);if(fx!=null){player.g.rotation.y=Math.atan2(fx-x,fz-z);player.yaw=player.g.rotation.y;}}

// ---------- WANTED ----------
const W={level:0,state:'none',last:new V3(),seenT:0,searchT:0,outfit:-1,carId:null,carDesc:'',crimeId:0,reported:{}};
let crimeSeq=0,lastShootCrime=-9;
function crimeCar(pos){if(player.car)return player.car;if(player.lastCar&&now-player.lastCarT<70&&d2(player.lastCar.g.position,pos)<50)return player.lastCar;return null;}
function report(sev,pos,car,cid){if(ADM.noCops)return;if(cid&&W.reported[cid])return;if(cid)W.reported[cid]=1;W.level=clamp(W.level+sev,1,5);W.outfit=player.outfit;W.carId=car?car.id:null;W.carDesc=car?carDesc(car):'';W.last.copy(pos);if(W.state==='none')W.state='search';W.searchT=0;
  toast(car?`Полиции сообщили приметы: ${OUTFITS[player.outfit].name} и ${W.carDesc}`:`Полиции сообщили приметы: ${OUTFITS[player.outfit].name}`);}
function copNear(pos,r){for(const p of people)if(p.kind==='cop'&&!p.ko&&d2(p.g.position,pos)<r&&los(p.g.position,pos))return true;for(const c of cars)if(c.type==='police'&&c.ai==='police'&&d2(c.g.position,pos)<r&&los(c.g.position,pos))return true;return false;}
function crime(sev,pos){if(mission&&mission.noCops)return;const cid=++crimeSeq;const car=crimeCar(pos);
  if(copNear(pos,45)){report(sev,pos,car,cid);W.state='chase';W.seenT=0;return;}
  let callers=0;const willCall=Math.random()<(sev>=2?0.55:0.3);
  for(const p of people){if(p.kind!=='ped'||p.ko||p.downT>now)continue;const d=d2(p.g.position,pos);if(d>32)continue;
    if(willCall&&p.state!=='calling'&&callers<2&&Math.random()<0.5&&los(p.g.position,pos)){p.state='calling';p.timer=rnd(3,4.5);p.rep={sev,pos:pos.clone(),car,cid};setIcon(p,TEX.alert);callers++;if(callers===1)npcSay(p,'ped_call');beep(1400,.08,'square',.03*vol3d(p.g.position),.3);}
    else if(p.state!=='calling'){p.state='flee';p.timer=rnd(5,8);p.threat=pos.clone();if(Math.random()<0.5)npcSay(p,'ped_flee');}}}
function clearWanted(msg){if(W.level&&msg)toast(msg);W.inZone=false;W.level=0;W.state='none';W.outfit=-1;W.carId=null;W.carDesc='';W.reported={};
  for(const c of cars)if(c.type==='police'&&c.ai==='police'){trafficFromHere(c);c.retire=true;c.driver=true;}
  for(const p of people)if(p.kind==='cop'){p.state='leave';p.leaveDir=rnd(0,6.28);}}
function zoneR(){return 30+W.level*12;}
function matches(){if(player.car)return player.car.id===W.carId;return player.outfit===W.outfit;}
let seeTick=0;
function updWanted(){updHomeSafe();if(!W.level){sirenOn(false);return;}
  seeTick-=dt;if(seeTick<=0){seeTick=0.25;const m=matches();const rng=W.state==='chase'?(m?60:22):(m?42:7);let seen=false;if(player.inside)seen=false;else
    for(const p of people)if(p.kind==='cop'&&!p.ko&&p.state!=='leave'&&d2(p.g.position,ppos)<rng&&los(p.g.position,ppos)){seen=true;break;}
    if(!seen)for(const c of cars)if(c.type==='police'&&c.ai==='police'&&d2(c.g.position,ppos)<rng&&los(c.g.position,ppos)){seen=true;break;}
    W.seen=seen;}
  if(W.seen&&!player.inside){if(W.state!=='chase'){toast('Полиция тебя заметила!');const cp=people.find(p=>p.kind==='cop'&&!p.ko);if(cp)npcSay(cp,'cop');}W.state='chase';W.seenT=0;W.searchT=0;W.last.copy(WP);}
  else{W.seenT+=dt;if(W.state==='chase'&&W.seenT>5){W.state='search';W.searchT=0;toast('Полиция потеряла тебя из виду. Спрячься!');}
    if(W.state==='search'){const inZ=d2(WP,W.last)<zoneR();W.inZone=inZ;W.searchT+=dt*(inZ?0.3:1);if(W.searchT>10+W.level*5){if(W.level>=2)radioNews('escape');clearWanted('Ты ушёл от полиции!');}}}
  let near=false;for(const c of cars)if(c.type==='police'&&c.ai==='police'&&d2(c.g.position,ppos)<90)near=true;sirenOn(near&&W.state==='chase');}
let polSpawnT=0;const roadblocks=[];let heli=null,rbT=5;
function makeHeli(){const g=new THREE.Group();const bodyM=PMat('#1d3557'),wM=PMat('#f1faee');
  const body=new THREE.Mesh(new THREE.SphereGeometry(1.5,16,12).scale(1,0.85,1.7),bodyM);body.castShadow=true;g.add(body);
  const stripe=new THREE.Mesh(new THREE.SphereGeometry(1.52,16,12,0,Math.PI*2,1.2,0.5).scale(1,0.85,1.7),wM);g.add(stripe);
  const win=new THREE.Mesh(new THREE.SphereGeometry(1.2,14,10,0,Math.PI*2,0,1.1).scale(1,0.8,1.2).rotateX(1.25),glassM);win.position.set(0,0.1,1.2);g.add(win);
  const tail=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.35,4.5,10).rotateX(Math.PI/2),bodyM);tail.position.set(0,0.35,-4.2);g.add(tail);
  const fin=new THREE.Mesh(new THREE.BoxGeometry(0.1,1.2,0.8),bodyM);fin.position.set(0,0.9,-6.2);g.add(fin);
  for(const x of [-1,1]){const sk=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,3.4,6).rotateX(Math.PI/2),chromeM);sk.position.set(x*1.1,-1.55,0);g.add(sk);for(const z of [-0.8,0.8]){const st=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.5,0.06),chromeM);st.position.set(x*1.0,-1.3,z);g.add(st);}}
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,0.5,8),trimM);mast.position.y=1.4;g.add(mast);
  const rotor=new THREE.Group();rotor.position.y=1.65;g.add(rotor);for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.04,5.2),trimM);b.rotation.y=k*Math.PI/2;b.position.set(0,0,0);rotor.add(b);}
  const tr=new THREE.Group();tr.position.set(0.15,0.9,-6.3);g.add(tr);for(let k=0;k<2;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(0.03,1.2,0.12),trimM);b.rotation.x=k*Math.PI/2;tr.add(b);}
  const lr=new THREE.Mesh(new THREE.SphereGeometry(0.15,8,6),new THREE.MeshBasicMaterial({color:'#ff2030'}));lr.position.set(0,-1.1,1.6);g.add(lr);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(7,1,24,1,true).translate(0,-0.5,0),new THREE.MeshBasicMaterial({color:'#fff6c8',transparent:true,opacity:0.13,depthWrite:false,side:THREE.DoubleSide}));scene.add(cone);
  const spot=new THREE.Mesh(new THREE.CircleGeometry(7,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#fff8d6',transparent:true,opacity:0.33,depthWrite:false}));scene.add(spot);
  scene.add(g);return {g,rotor,tr,cone,spot,lr,sp:new V3(),t:0};}
function updHeli(){const want=W.level>=4&&!cut.active&&!(mission&&mission.noCops);
  if(want&&!heli){heli=makeHeli();heli.g.position.set(WP.x-120,40,WP.z-120);heli.sp.copy(WP);toast('Полицейский вертолёт в воздухе!');}
  if(!heli)return;const h=heli,G2=h.g.position;h.t+=dt;h.rotor.rotation.y+=dt*28;h.tr.rotation.x+=dt*30;h.lr.visible=(now*2|0)%2===0;
  let tg;if(!want){tg=new V3(G2.x+(G2.x-WP.x),60,G2.z+(G2.z-WP.z));}else if(W.state==='chase')tg=WP;else tg=new V3(W.last.x+Math.sin(h.t*0.5)*zoneR()*0.6,0,W.last.z+Math.cos(h.t*0.37)*zoneR()*0.6);
  const ox=tg.x-8,oz=tg.z-8;const dx=ox-G2.x,dz=oz-G2.z,d=Math.hypot(dx,dz);const sp=Math.min(d,(W.state==='chase'?26:14)*dt);if(d>0.1){G2.x+=dx/d*sp;G2.z+=dz/d*sp;h.g.rotation.y+=wrapA(Math.atan2(dx,dz)-h.g.rotation.y)*Math.min(1,dt*1.5);}
  G2.y+=((want?34:70)-G2.y)*dt*0.5;h.g.rotation.x=Math.min(0.25,d*0.01);
  h.sp.x+=(tg.x-h.sp.x)*Math.min(1,dt*(W.state==='chase'?2.2:0.8));h.sp.z+=(tg.z-h.sp.z)*Math.min(1,dt*(W.state==='chase'?2.2:0.8));const gy=offCity(h.sp)?groundY(h.sp.x,h.sp.z):0;
  h.spot.position.set(h.sp.x,gy+0.08,h.sp.z);const top=new V3(G2.x,G2.y-1.2,G2.z);const L=top.distanceTo(h.spot.position);h.cone.position.copy(top);h.cone.scale.set(1,L,1);h.cone.lookAt(h.spot.position);h.cone.rotateX(-Math.PI/2);
  h.cone.visible=h.spot.visible=want;
  if(want&&!player.inside&&!METRO.on&&d2(h.sp,WP)<7){W.seen=true;}
  if(!want&&G2.y>65){scene.remove(h.g,h.cone,h.spot);heli=null;}}
function clearRoadblocks(){for(const rb of roadblocks){for(const c of rb.cars)removeCar(c);for(const p of rb.cops)if(people.includes(p)&&!p.ko)p.state='leave';}roadblocks.length=0;}
function updRoadblocks(){if(!W.level||W.level<3||(mission&&mission.noCops)){if(roadblocks.length)clearRoadblocks();return;}
  for(let i=roadblocks.length-1;i>=0;i--){const rb=roadblocks[i];if(Math.hypot(rb.x-WP.x,rb.z-WP.z)>230){for(const c of rb.cars)removeCar(c);for(const p of rb.cops)if(people.includes(p))removePerson(p);roadblocks.splice(i,1);}}
  rbT-=dt;if(rbT>0||player.inside||cut.active)return;rbT=14;if(roadblocks.length>=(W.level>=5?2:1))return;
  const c0=player.car;const hd=c0?c0.heading:player.g.rotation.y;let P=null;
  for(const dist of [95,120,75,140])for(const da of [0,0.5,-0.5]){if(P)break;const ahead=new V3(WP.x+Math.sin(hd+da)*dist,0,WP.z+Math.cos(hd+da)*dist);const nq=nearNode(ahead),q=nodeP(nq);q.n=nq;const dd=d2(q,WP);if(dd>55&&dd<160&&!roadblocks.some(r=>Math.hypot(r.x-q.x,r.z-q.z)<40))P=q;}
  if(!P){rbT=3;return;}
  // перекрываем ту улицу, которая ведёт к игроку
  const dx=WP.x-P.x,dz=WP.z-P.z;let ax=0,az=1,bs=-9;for(const m of nbrs(P.n)){const e=nodeP(m).sub(P),l=Math.hypot(e.x,e.z)||1;if(l<24)continue;const s=(e.x*dx+e.z*dz)/l;if(s>bs){bs=s;ax=e.x/l;az=e.z/l;}}
  const cx=P.x+ax*15,cz=P.z+az*15;const perp=Math.atan2(az,-ax);const rb={x:cx,z:cz,cars:[],cops:[]};
  for(const o of [-1,1]){const c=addCar('police',null,cx+(-az)*o*2.7,cz+ax*o*2.7,perp+(o>0?0:Math.PI),'parked');c.deployed=true;c.driver=false;c.roadblock=true;rb.cars.push(c);}
  for(const o of [-1,1]){const cp=addPerson('cop',NPC.cop,cx-ax*3+(-az)*o*2,cz-az*3+ax*o*2);cp.state='hunt';cp.hp=cp.max=80;rb.cops.push(cp);}
  roadblocks.push(rb);toast('Впереди полицейский блокпост!');}
function updPoliceSpawn(){if(!W.level)return;polSpawnT-=dt;if(polSpawnT>0)return;polSpawnT=5;
  const n=cars.filter(c=>c.type==='police'&&c.ai==='police').length;const foot=people.filter(p=>p.kind==='cop'&&!p.ko&&p.state!=='leave').length;
  if(n+foot*0.5>=Math.min(1+W.level,4))return;
  const ref=W.state==='chase'?WP:W.last;
  for(let k=0;k<60;k++){const P=LAX.cn[pick(LAX.live)];const d=d2(P,ref);if(d<70||d>150)continue;const c=addCar('police',null,P.x,P.z,0,'police');c.driver=true;c.nav=null;c.heading=Math.atan2(ref.x-P.x,ref.z-P.z);return;}}
function copOut(p,at){const r=roomAt(p.g.position)||'home',s=SP[r]||SP.home,D=s.door;if(at&&!roomAt(at)){p.g.position.set(at.x,0,at.z);return;}p.g.position.set(D.x+rnd(-1.5,1.5),0,D.z+rnd(3,5));}
// дом Макса: полиция туда не входит, ждёт снаружи и расходится
function updHomeSafe(){if(player.inside&&player.inside!=='home'&&(HM(player.inside)||player.inside==='garage'))for(const p of people)if(p.kind==='cop'&&!p.ko&&roomAt(p.g.position)===player.inside)copOut(p);const o=INT.home&&INT.home.o;if(!o)return;for(const p of people)if(p.kind==='cop'&&!p.ko){const q=p.g.position;if(d2(q,o)<26&&roomAt(q)==='home')copOut(p);}}
function updPoliceCar(c){const P=c.g.position;const tgt=W.state==='chase'?WP:(c.sp&&d2(P,c.sp)>8?c.sp:(c.sp=new V3(W.last.x+rnd(-1,1)*zoneR()*0.7,0,W.last.z+rnd(-1,1)*zoneR()*0.7)));
  const d=d2(P,tgt);let aim;
  if(d<28&&los(P,tgt))aim=tgt;else{if(!c.lnv||d2(P,c.lnv)<7||now>c.lnT){c.lnv=LAX.next(P,tgt);c.lnT=now+3;}aim=c.lnv;}
  let diff=wrapA(Math.atan2(aim.x-P.x,aim.z-P.z)-c.heading);let thr=1;
  if(W.state==='chase'&&d<12)thr=Math.abs(c.speed)>3?-0.6:0;
  if(Math.abs(diff)>1.2&&c.speed>14)thr=-0.4;
  if(c.rev>0){c.rev-=dt;thr=-1;diff=-diff;}else if(thr>0&&Math.abs(c.speed)<1.2){c.stuck+=dt;if(c.stuck>1.2){c.rev=1;c.stuck=0;}}else c.stuck=0;
  driveCar(c,thr,clamp(diff*2.2,-1,1),false,dt);
  if(W.state==='chase'&&d<16&&!c.deployed&&(!player.car||Math.abs(player.car.speed)<4)&&Math.abs(c.speed)<4){c.deployed=true;c.ai='parked';c.driver=false;
    for(let k=0;k<(W.level>=3?2:1);k++){const cp=addPerson('cop',NPC.cop,P.x+rnd(-2,2),P.z+rnd(-2,2));pushOut(cp.g.position,0.4);if(roomAt(cp.g.position))copOut(cp,P);cp.state='hunt';cp.hp=cp.max=80;}}  if(player.car&&d<6.5&&Math.abs(player.car.speed)<2&&W.state==='chase')player.bustT+=dt*0.8;}

// ---------- COMBAT ----------
const tracers=[];
const trMat=new THREE.LineBasicMaterial({color:'#fff3a0'});
function tracer(a,b){const g=new THREE.BufferGeometry().setFromPoints([a,b]);const l=new THREE.Line(g,trMat);scene.add(l);tracers.push({l,t:0.07});}
function hurtPlayer(d){if(ADM.god)return;d*=0.6;if(cut.active||busyRespawn)return;if(player.car)d*=0.5;if(player.armor>0){const a=Math.min(player.armor,d*0.7);player.armor-=a;d-=a;}player.hp-=d;hurtFlash();player.hitT=now;if(player.hp>0&&Math.random()<.4)curse('max','maxHit',null,16);if(player.hp<=0){player.hp=0;respawn('hosp');}}
function hitPop(p,d){const Q=p.g.position;sparks(Q.x,Q.y+1.25,Q.z,d>60?7:4);puff(Q.x,Q.y+1.3,Q.z,'#ffffff',0.55,0.18,0.2,0.9);p.wobT=now;}
function damage(p,d,byPlayer){if(p.folk&&p.folk.safe)return;if(p.ko||p.kind==='actor'&&!p.prank)return;if(byPlayer&&(p.kind==='cop'||p.kind==='enemy'||p.kind==='target'))d*=1.6;p.hitT=now;hitPop(p,d);if(p.invuln){p.hp=Math.max(30,p.hp-d);return;}p.hp-=d;
  if(p.kind==='ped'&&p.state!=='calling'){p.state='flee';p.timer=8;p.threat=ppos.clone();if(p.hp>0)npcSay(p,'ped_hurt');}
  if(p.kind==='enemy'||p.kind==='target')p.aggro=true;
  if(p.prank&&p.hp>0&&p.onHurt)p.onHurt(p);
  if(p.hp<=0)knockOut(p,byPlayer);}
// ---------- ГИБЕЛЬ И КРОВЬ ----------
// босс и друзья только теряют сознание (над ними звезда), остальные погибают
const mortal=p=>!(p.boss||p.kind==='ally'||p.kind==='friend');
const BLOOD=[],bloodTs=[1,2,3].map(n=>canvasTex(128,128,x=>{let q=n*7919;const R=()=>(q=(q*16807)%2147483647)/2147483647;const a=R()*6,b=R()*6;x.fillStyle='#fff';x.beginPath();
  for(let i=0;i<=48;i++){const t=i/48*Math.PI*2,d=44+5*Math.sin(t*2+a)+4*Math.sin(t*3+b)+2*Math.sin(t*5+a);x.lineTo(64+Math.cos(t)*d,64+Math.sin(t)*d);}x.fill();
  for(let i=0;i<3;i++){const t=R()*6.28,d=54+R()*4;x.beginPath();x.arc(64+Math.cos(t)*d,64+Math.sin(t)*d,2+R()*2.5,0,7);x.fill();}}));
function bloodPool(p){const P=p.g.position,h=p.g.rotation.y,k=(p.koF||-1)*1.15*(p.g.scale.y||1),x=P.x+Math.sin(h)*k,z=P.z+Math.cos(h)*k,R=rnd(.42,.56)*(p.poolR||1),N=8;
  const g=new THREE.PlaneGeometry(R*2,R*2,N,N).rotateX(-Math.PI/2).rotateY(rnd(0,6.28)),A=g.attributes.position;
  for(let i=0;i<A.count;i++)A.setY(i,(p.poolY!=null?p.poolY:footY(x+A.getX(i),z+A.getZ(i)))+.02);
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:pick(bloodTs),color:'#8f1219',transparent:true,opacity:.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
  m.position.set(x,0,z);m.scale.set(.15,1,.15);m.renderOrder=1;scene.add(m);BLOOD.push({m,t:0});if(BLOOD.length>24)dropBlood(0);}
function dropBlood(i){const b=BLOOD[i];scene.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();BLOOD.splice(i,1);}
function clearBlood(){while(BLOOD.length)dropBlood(0);}
function updBlood(){updCarBlood();for(let i=BLOOD.length-1;i>=0;i--){const b=BLOOD[i];b.t+=dt;const q=Math.min(1,b.t/3),e=.15+.85*(1-(1-q)*(1-q));b.m.scale.set(e,1,e);if(b.t>90){b.m.material.opacity=.88*(1-(b.t-90)/6);if(b.t>96)dropBlood(i);}}}
// брызги на машине: сетка точек проецируется лучами на кузов с той стороны, куда пришёлся удар
const CARBL=[],splatT=[1,2].map(n=>canvasTex(128,128,x=>{let q=n*104729;const R=()=>(q=(q*16807)%2147483647)/2147483647;x.fillStyle='#fff';const B=(X,Y,r)=>{x.beginPath();x.arc(X,Y,r,0,7);x.fill();};B(62,58,15);B(74,64,10);B(50,64,9);
  for(let i=0;i<26;i++){const a=R()*6.28,d=16+R()*38;B(64+Math.cos(a)*d,60+Math.sin(a)*d*.85,1+R()*R()*6);}for(let i=0;i<4;i++){const X=46+R()*34,l=14+R()*26;x.fillRect(X,60,2.4,l);B(X+1.2,60+l,2);}}));
const _ray=new THREE.Raycaster();
function carBlood(c,px,pz){const g=c.g,u=g.userData,T=c.T;if(T.bike||c.burnt||CARBL.filter(b=>b.c===c).length>=3)return;g.updateMatrixWorld(true);const root=u.near||g,l=g.worldToLocal(new V3(px,g.position.y,pz)),end=Math.abs(T.cs[0]),fr=Math.abs(l.z)>end,s=(fr?l.z:l.x)>0?1:-1;
  const c0=fr?clamp(l.x,-T.hw*.5,T.hw*.5):clamp(l.z,-end,end),y0=T.big?1.15:.8,W=1.05,H=.8,nx=7,ny=6,far=(fr?end+T.hw:T.hw)+1.2,ms=[];
  root.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh&&m.visible&&m!==u.blob&&!m.userData.blood)ms.push(m);});
  const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),dir=new V3(fr?0:-s,0,fr?-s:0).transformDirection(g.matrixWorld),pos=[],uv=[],ok=[],ix=[],o=new V3();
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=c0+(i/nx-.5)*W,y=y0+(j/ny-.5)*H;o.set(fr?a:s*far,y,fr?s*far:a);g.localToWorld(o);_ray.set(o,dir);_ray.near=0;_ray.far=fr?2.6:1.8;const h=_ray.intersectObjects(ms,false)[0];uv.push(i/nx,j/ny);
    if(h){o.copy(h.point).addScaledVector(dir,-.018);o.y+=.008;o.applyMatrix4(inv);pos.push(o.x,o.y,o.z);ok.push(h.distance);}else{pos.push(0,0,0);ok.push(-1);}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,q=[a,a+1,a+nx+2,a+nx+1],d=q.map(k=>ok[k]);if(Math.min(...d)<0||Math.max(...d)-Math.min(...d)>.4)continue;ix.push(q[0],q[1],q[2],q[0],q[2],q[3]);}
  if(!ix.length)return;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);G.computeVertexNormals();
  const M=new THREE.MeshBasicMaterial({map:pick(splatT),color:'#7a0f15',transparent:true,opacity:.92,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),m=new THREE.Mesh(G,M);m.userData.blood=1;m.renderOrder=4;root.add(m);CARBL.push({c,m,M,t:0});}
function updCarBlood(){for(let i=CARBL.length-1;i>=0;i--){const b=CARBL[i];b.t+=dt;if(b.t>150)b.M.opacity=.92*(1-(b.t-150)/10);if(b.t>160||!cars.includes(b.c)){if(b.m.parent)b.m.parent.remove(b.m);b.m.geometry.dispose();b.M.dispose();CARBL.splice(i,1);}}}
// тело лежит, пока игрок рядом и смотрит; если тел много, старые убираются раньше
function bodyGone(p){const d=d2(p.g.position,ppos);if(p.koT>90)return true;let n=0;for(const q of people)if(q.dead&&q.koT<p.koT)n++;return n>=8&&p.koT>7||p.koT>20&&d>25&&!CITY.seen(p.g.position.x,p.g.position.z);}
function knockOut(p,byPlayer){p.ko=true;p.koT=0;p.dead=mortal(p);p.bled=false;setIcon(p,p.dead?null:TEX.star);if(p.dead)noise(.12,240,.3);else sfx.ko();if(p.prank){dropProps(p);p.pact=null;}if(p.kind==='clerk'){for(const k in INT)if(INT[k].clerk===p){INT[k].killed=true;p.scared=false;p.reach=false;p.calling=false;if(p.pact){dropProps(p);p.pact=null;}}}
  if(byPlayer){if(p.kind==='ped'||p.prank)crime(1,p.g.position.clone());else if(p.kind==='cop')crime(2,p.g.position.clone());else if(p.kind==='target')crime(2,p.g.position.clone());else if(p.kind==='enemy'&&p.crimeKO)crime(1,p.g.position.clone());}
  if(p.onKO)p.onKO();}
function aimDown(){for(const p of people){if(p.kind!=='ped'||p.folk&&p.folk.safe||p.ko||!p.g.visible||p.downT>now)continue;const P=p.g.position;const dx=P.x-ppos.x,dz=P.z-ppos.z,d=Math.hypot(dx,dz);if(d>20||d<0.3)continue;if(Math.abs(wrapA(Math.atan2(dx,dz)-player.yaw))>0.35+0.8/d||!los(ppos,P))continue;
  p.downT=now+60;if(p.state==='calling'){setIcon(p,null);}p.state='down';p.act=null;p.idleT=0;if(Math.random()<0.6)npcSay(p,'ped_flee');}}
function camAimDir(from){const v=new V3();camera.getWorldDirection(v);const h=Math.hypot(v.x,v.z);if(h<0.05)return player.yaw;const dx=v.x/h,dz=v.z/h,cx=camera.position.x,cz=camera.position.z;
  const s0=Math.hypot(from.x-cx,from.z-cz)+0.6;let best=null,bt=1e9;
  for(const p of people){if(p.ko||!p.g.visible||p.kind==='ally'||p.kind==='friend'||p.inCar)continue;const qx=p.g.position.x-cx,qz=p.g.position.z-cz;const t=qx*dx+qz*dz;if(t<s0||t>80)continue;const off=Math.abs(qx*dz-qz*dx);if(off<0.55+t*0.012&&t<bt){bt=t;best=p;}}
  let L=80;for(let s2=s0;s2<80;s2+=0.5)if(solid(cx+dx*s2,cz+dz*s2)){L=s2;break;}
  const T=best&&bt<L?bt:L;const px=cx+dx*T,pz=cz+dz*T;if(Math.hypot(px-from.x,pz-from.z)<1)return player.yaw;return Math.atan2(px-from.x,pz-from.z);}
function findTarget(from,dir,range,cone,filter){let best=null,bs=1e9;for(const p of people){if(p.ko||p.folk&&p.folk.safe||!p.g.visible||p.kind==='actor'&&!p.prank||p.kind==='ally'||p.kind==='friend'||p.kind==='clerk'&&!(p.canHit&&OW()&&!mission&&player.inside))continue;if(filter&&!filter(p))continue;
  const dx=p.g.position.x-from.x,dz=p.g.position.z-from.z;const d=Math.hypot(dx,dz);if(d>range||d<0.1)continue;const ang=Math.abs(wrapA(Math.atan2(dx,dz)-dir));if(ang>cone+0.6/d)continue;const s=ang*10+d*0.05;if(s<bs&&los(from,p.g.position)){bs=s;best=p;}}return best;}
const MAG={pistol:12,smg:30,shotgun:6,grenade:99},RELT={pistol:1.3,smg:2.0,shotgun:2.4,grenade:0.3};
const RECOIL={pistol:{kick:.035,heat:.28,base:.012},smg:{kick:.016,heat:.11,base:.028},shotgun:{kick:.085,heat:.7,base:.11}};
function magOf(w){player.mag=player.mag||{};const tot=player.ammo[w]||0;if(player.mag[w]==null)player.mag[w]=Math.min(MAG[w],tot);if(player.mag[w]>tot)player.mag[w]=tot;return player.mag[w];}
function startReload(){const w=player.cur;if(WEAP[w].melee||player.car||player.relT)return;const tot=player.ammo[w]||0;if(magOf(w)>=Math.min(MAG[w],tot)){if(!tot&&now-(player.noAmmoT||0)>1){toast('Нет патронов! Купи в «Пушках Пита»');player.noAmmoT=now;}return;}
  player.relT=now+RELT[w];player.relS=now;player.relW=w;beep(320,.06,'square',.06);noise(.05,1500,.12);}
const muzM=new THREE.SpriteMaterial({map:glowT,color:'#ffb347',blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
const muz=new THREE.Sprite(muzM);muz.visible=false;scene.add(muz);const muzL=new THREE.PointLight('#ffb347',0,10);scene.add(muzL);let muzT=0;
const shellG=new THREE.CylinderGeometry(.018,.018,.06,6),shellM=new THREE.MeshPhongMaterial({color:'#d4a017',shininess:120,specular:'#fff'});
const holeG=new THREE.CircleGeometry(.065,10),holeM=new THREE.MeshBasicMaterial({color:'#151515',transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});const holes=[];
function bulletHole(x,y,z,dir){const m=holes.length>=50?holes.shift():new THREE.Mesh(holeG,holeM);m.position.set(x-Math.sin(dir)*0.03,y,z-Math.cos(dir)*0.03);m.rotation.set(0,dir+Math.PI,0);scene.add(m);holes.push(m);
  puff(x-Math.sin(dir)*0.2,y,z-Math.cos(dir)*0.2,'#bdb7ab',.45,.5,.5,.6);sparks(x-Math.sin(dir)*0.1,y-0.2,z-Math.cos(dir)*0.1,2);noise(.03,3200,.05);}
function hitFx(x,y,z){for(let i=0;i<6;i++)puff(x+rnd(-.2,.2),y+rnd(-.2,.25),z+rnd(-.2,.2),pick(['#ffffff','#ffd166','#fff3a0']),.3,.28,rnd(1,3),.95);
  const cr=$('cross');cr.classList.add('hit');clearTimeout(cr._ht);cr._ht=setTimeout(()=>cr.classList.remove('hit'),120);noise(.05,320,.25);}
const NADES=[],nadeG=GUNG.grenade.clone().rotateX(-Math.PI/2).scale(1.5,1.5,1.5),nadeM=GUNM.grenade,nadeEM=nadeM.map(m=>{m=m.clone();m.emissive=new THREE.Color('#ff3b30');m.emissiveIntensity=.55;return m;});
function enemyNade(p,T){const P=p.g.position;const m=new THREE.Mesh(nadeG,nadeEM);m.position.set(P.x,P.y+1.6,P.z);scene.add(m);const tf=1.15,tx=T.x+rnd(-1.5,1.5),tz=T.z+rnd(-1.5,1.5);
  NADES.push({m,vx:(tx-P.x)/tf,vz:(tz-P.z)/tf,vy:(0.5*18*tf*tf-1.5)/tf,t:0,fuse:1.9,by:false});p.punchT=now+0.3;npcSay(p,'crow');if(d2(P,WP)<30&&now>(player.nadeWarnT||0)){player.nadeWarnT=now+6;toast('Граната! Отбегай!');}}
function throwNade(from){const m=new THREE.Mesh(nadeG,nadeM);m.position.copy(from);m.castShadow=true;scene.add(m);const pw=clamp(0.38-player.pitch*0.8,0.1,0.9);const sp=14;
  NADES.push({m,vx:Math.sin(player.yaw)*sp*Math.cos(pw),vz:Math.cos(player.yaw)*sp*Math.cos(pw),vy:sp*Math.sin(pw)+2,t:0});player.thrS=now;beep(320,.08,'triangle',.05);}
function explode(x,y,z,R,byPlayer){const P=new V3(x,y,z);
  for(let i=0;i<16;i++)puff(x+rnd(-1.2,1.2),y+rnd(0.2,1.6),z+rnd(-1.2,1.2),pick(['#ff7b00','#ffd166','#ff4d00','#fff3a0']),rnd(1.4,2.6),0.55,rnd(1,4),1);
  for(let i=0;i<10;i++)puff(x+rnd(-1.5,1.5),y+1,z+rnd(-1.5,1.5),pick(['#222','#3a3a3a','#555']),rnd(1.8,2.8),rnd(1.8,2.8),rnd(1.5,3),0.7);
  for(let i=0;i<10;i++)puff(x,y+0.3,z,'#d8c8a8',0.8,0.5,0,0.6);
  muzL.position.set(x,y+2,z);muzL.distance=24;muzL.intensity=2.6;muzT=now+0.25;
  noise(0.8,110,0.7);noise(0.3,900,0.3);const dP=d2(P,WP);if(dP<45)shake=Math.max(shake,0.7*(1-dP/45));
  for(const p of people){if(p.ko||p.kind==='actor'&&!p.prank||!p.g.visible||p.kind==='ally'||p.kind==='friend')continue;const d=d2(p.g.position,P);if(d<R){const k=1-d/R;damage(p,20+120*k,byPlayer);const dx=(p.g.position.x-x)/(d||1),dz=(p.g.position.z-z)/(d||1);p.shove={vx:dx*(6+10*k),vz:dz*(6+10*k),t:0.45};}}
  for(const c of cars){if(c.noDmg)continue;const d=d2(c.g.position,P);if(d<R+1.5){const k=1-d/(R+1.5);carImpact(c,10+55*k);if(c.vy!=null)c.vy+=5*k;c.air=Math.max(c.air||0,0.01);}}
  if(!player.car&&d2(ppos,P)<R)hurtPlayer(35*(1-d2(ppos,P)/R));else if(player.car&&d2(player.car.g.position,P)<R+1)shake=Math.max(shake,0.5);
  if(byPlayer&&now-lastShootCrime>2){lastShootCrime=now;crime(2,P.clone());}}
window.__blood=BLOOD;window.__carbl=CARBL;window.__nade={explode,get N(){return NADES},setRaid(v){raidT=v;},get raid(){return raid}};
function updNades(){for(let i=NADES.length-1;i>=0;i--){const n=NADES[i],P=n.m.position;n.t+=dt;n.vy-=18*dt;P.x+=n.vx*dt;P.y+=n.vy*dt;P.z+=n.vz*dt;n.m.rotation.x+=dt*8;
  const gy=player.inside?.29:surfY(P.x,P.z);if(P.y<gy+0.13){P.y=gy+0.13;n.vy=Math.abs(n.vy)*0.35;n.vx*=0.6;n.vz*=0.6;}
  const o=P.clone();if(pushOut(o,0.13)){n.vx*=-0.5;n.vz*=-0.5;P.copy(o);}
  if(n.by===false&&n.t%0.3<dt)n.m.visible=!n.m.visible;if(n.t>(n.fuse||1.7)){scene.remove(n.m);NADES.splice(i,1);explode(P.x,P.y,P.z,n.by===false?5.5:7,n.by!==false);}}
  for(const p of people){const S=p.shove;if(!S)continue;S.t-=dt;p.g.position.x+=S.vx*dt;p.g.position.z+=S.vz*dt;S.vx*=0.9;S.vz*=0.9;pushOut(p.g.position,0.4);if(S.t<=0)p.shove=null;}}
let raid=null,raidT=150;
function updRaid(){if(!raid){if(!OW()||mission||player.inside||cut.active||busyRespawn||ADM.noCops||now<raidT||RB)return;
    const pts=[];for(const i of LAX.live){const {x,z}=LAX.cn[i],d=Math.hypot(x-WP.x,z-WP.z);if(d>60&&d<120)pts.push([x,z]);}if(!pts.length){raidT=now+20;return;}
    const [x,z]=pick(pts);const c=addCar('sedan',null,x,z,Math.atan2(WP.x-x,WP.z-z),'chaser');c.y=null;pushOut(c.g.position,1.2);c.g.traverse(o=>{if(o.material&&o.material.type==='MeshPhongMaterial'&&o.material!==glassM&&o.material!==chromeM)o.material=PMat('#16161d');});c.want=23;c.driver=true;c.raid=true;
    raid={c,t:now,crew:[],out:false};toast('Вороны мстят! Чёрная машина банды едет за тобой!');beep(220,.4,'sawtooth',.05);return;}
  const c=raid.c,tg=player.car?player.car.g.position:ppos;
  if(!raid.out){if(c.burnt||!cars.includes(c)){raid=null;raidT=now+rnd(120,180);toast('Ты остановил машину Воронов!');give(300);return;}
    {const dd=d2(c.g.position,tg);if(dd<26){c.ai='chaser';c.want=20;}else if(now>(raid.rt||0)){raid.rt=now+3;try{const pts=route(c.g.position.clone(),tg.clone()).slice(2);scriptCar(c,pts,23);c.keepSpeed=false;}catch(e){c.ai='chaser';}}}
    if(d2(c.g.position,tg)<13||now-raid.t>35){raid.out=true;c.ai='parked';c.speed=0;const h=c.heading;
      for(let k=0;k<3;k++){const sx=k-1,e=addPerson('enemy',NPC.crow,c.g.position.x+Math.cos(h)*2.2*(sx||1)+sx,c.g.position.z-Math.sin(h)*2.2*(sx||1));pushOut(e.g.position,0.4);e.hp=e.max=60;e.dmg=6;e.aggro=true;e.aggroR=45;e.range=12;e.nade=k===1||Math.random()<0.3;e.onKO=()=>{give(150);toast('+$150');};raid.crew.push(e);}
      big('Банда Воронов!','Отбейся от бандитов',2);}
    return;}
  const left=raid.crew.filter(e=>!e.ko&&people.includes(e));
  if(!left.length){radioNews('raid');raid=null;raidT=now+rnd(140,200);toast('Ты отбился от Воронов! +$400');give(400);sfx.cash();return;}
  if(now-raid.t>150||left.every(e=>d2(e.g.position,WP)>140)){left.forEach(removePerson);raid=null;raidT=now+rnd(140,200);}}
function updGunFx(){updNades();if(state==='play')updRaid();if(now>muzT&&muzL.intensity>0){muz.visible=false;muzL.intensity=0;muzL.distance=10;}
  player.heat=Math.max(0,(player.heat||0)-dt*2.2);player.kick=(player.kick||0)*Math.exp(-dt*9);
  if(player.relT&&(player.relW!==player.cur||player.car))player.relT=0;
  if(player.relT&&now>=player.relT){const w=player.relW;player.mag[w]=Math.min(MAG[w],player.ammo[w]||0);player.relT=0;beep(520,.05,'square',.07);noise(.06,1900,.14);}
  const rl=$('rel');if(player.relT){rl.classList.remove('hide');rl.firstChild.style.width=((now-player.relS)/(player.relT-player.relS)*100).toFixed(0)+'%';}else rl.classList.add('hide');}
function playerShoot(){const w=WEAP[player.cur];if(now<player.nextShot||player.car)return;
  if(w.melee){player.nextShot=now+w.rate;player.g.rotation.y=player.yaw;player.aimT=now+0.6;const from=ppos.clone();from.y=ppos.y+1.4;player.punchT=now+0.36;player.punchS=now;player.punchSide=!player.punchSide;const t=findTarget(from,player.yaw,w.range+(player.aiming?0.6:0),player.aiming?0.6:0.9);if(t){sfx.punch();damage(t,w.dmg*FIT.hit(),true);hitFx(t.g.position.x,1.5,t.g.position.z);t.g.position.x+=Math.sin(player.yaw)*0.6;t.g.position.z+=Math.cos(player.yaw)*0.6;}return;}
  if(player.relT)return;
  const tot=player.ammo[player.cur]||0,mg=magOf(player.cur);
  if(!(mg>0)){if(tot>0)startReload();else if(now-(player.noAmmoT||0)>1){toast('Нет патронов! Купи в «Пушках Пита»');player.noAmmoT=now;}return;}
  player.nextShot=now+w.rate;player.g.rotation.y=player.yaw;player.aimT=now+0.6;
  const from=ppos.clone();from.y=ppos.y+1.4;
  if(!ADM.inf){player.ammo[player.cur]--;player.mag[player.cur]--;}
  if(w.thr){throwNade(from);return;}
  (player.cur==='shotgun'?sfx.shot:sfx.gun)();noise(.12,180,.18);shootCams(from,player.yaw);shootSec(from,player.yaw);shootCases(from,player.yaw);
  if(now-lastShootCrime>4){lastShootCrime=now;crime(1,ppos.clone());}
  const K=RECOIL[player.cur];const moving=(player.aSpd||0)>1;const aimK=(rmb||isTouch)?0.6:1;
  const spread=K.base*(1+(player.heat||0)*2.2)*(moving?1.7:1)*aimK;
  player.heat=Math.min(1,(player.heat||0)+K.heat);player.kick=(player.kick||0)+K.kick;player.yaw+=rnd(-1,1)*K.kick*0.25;
  const fy=camAimDir(from);const muzzle=gunMuz(player.g.userData,new V3());if(player.g.userData.an)player.g.userData.an.rc=1;
  muz.position.copy(muzzle);muz.scale.setScalar(player.cur==='shotgun'?1.3:rnd(.6,.9));muz.material.rotation=rnd(0,6.28);muz.visible=true;muzL.position.copy(muzzle);muzL.intensity=player.cur==='shotgun'?3:2;muzT=now+0.05;
  {const sh=new THREE.Mesh(shellG,shellM);sh.position.set(muzzle.x-Math.sin(fy)*0.4,muzzle.y,muzzle.z-Math.cos(fy)*0.4);sh.rotation.order='YXZ';scene.add(sh);
   DEB.push({m:sh,v:new V3(Math.cos(fy)*rnd(2,3),rnd(2,3.5),-Math.sin(fy)*rnd(2,3)),w:new V3(rnd(-15,15),rnd(-5,5),rnd(-15,15)),rad:.02,t:4,small:1,snd:1});if(DEB.filter(d=>d.small).length>30){const k=DEB.findIndex(d=>d.small);scene.remove(DEB[k].m);DEB.splice(k,1);}}
  const n=w.pell||1;
  for(let k=0;k<n;k++){const dir=fy+rnd(-1,1)*(n>1?0.11*aimK:spread);const sd=Math.sin(dir),cd=Math.cos(dir);
    let L=w.range,wall=false;for(let s2=1;s2<w.range;s2+=1.5)if(solid(from.x+sd*s2,from.z+cd*s2)){let a=s2-1.5,b=s2;for(let q=0;q<7;q++){const m=(a+b)/2;if(solid(from.x+sd*m,from.z+cd*m))b=m;else a=m;}L=b;wall=true;break;}
    const t=findTarget(from,dir,w.range,(n>1?0.12:0.13)*(isTouch?1.4:1));const tD=t?Math.hypot(t.g.position.x-from.x,t.g.position.z-from.z):1e9;
    let car=null,cD=1e9;for(const c of cars){if(c===player.car||c.burnt&&false)continue;const dx=c.g.position.x-from.x,dz=c.g.position.z-from.z;const tt=dx*sd+dz*cd;if(tt<0.6||tt>L||tt>cD||tt>w.range)continue;if(Math.abs(dx*cd-dz*sd)<c.T.hw+0.1){cD=tt;car=c;}}
    const hy=clamp(ppos.y+1.4-(player.pitch-0.18)*Math.min(L,25)*0.55,0.15,ppos.y+8);
    if(t&&tD<=L+0.6&&tD<=cD+0.3){const e=t.g.position.clone();e.y=t.g.position.y+1.3;tracer(muzzle,e);damage(t,w.dmg,true);hitFx(e.x,e.y,e.z);t.g.position.x+=sd*0.12;t.g.position.z+=cd*0.12;}
    else if(car){const x=from.x+sd*(cD-0.9),z=from.z+cd*(cD-0.9),y=clamp(hy,0.4,1.4);tracer(muzzle,new V3(x,y,z));sparks(x,y,z,3);noise(.04,2600,.14);carImpact(car,5+w.dmg*0.18,x,z);}
    else{const x=from.x+sd*L,z=from.z+cd*L;tracer(muzzle,new V3(x,hy,z));if(wall)bulletHole(x,hy,z,dir);else puff(x,0.2,z,'#c8bfa8',.5,.5,.6,.5);}}}
function npcShoot(p,tgtPos,hitChance,dmg,onHit){const a=p.g.position.clone();a.y=1.45;if(p.g.userData.gun.visible){gunMuz(p.g.userData,a);if(p.g.userData.an)p.g.userData.an.rc=1;}const b=tgtPos.clone();b.y=1.2;if(Math.random()>hitChance){b.x+=rnd(-2,2);b.z+=rnd(-2,2);}else onHit();tracer(a,b);const v=clamp(1-d2(a,ppos)/80,0.05,1);sfx.gun(v*0.6);p.aimT=now+0.5;}

// ---------- ENTER / EXIT CAR ----------
let allies=[];
// двери машин, посадка, выход и угон. Местные координаты машины: +z перёд, +x сторона водителя
const CDOORS=[],DOPEN=-1.13;
const SEAT={sedan:[.36,.38,.16,-.36],sedan10:[.36,.51,.08,-.2],compact:[.36,.48,-.02,-.2],suv:[.37,.49,.16,-.24],pol:[.36,.37,.12,-.36],taxi:[.36,.6,.36,-.26],proto:[.36,.35,.12,-.36],muscle:[.36,.37,-.14,-.36],hatch:[.36,.52,-.28,-.16],pick:[.38,.75,.25,-.2],pick90:[.36,.75,.25,-.2],van:[.42,.9,.52,-.1],box:[.5,1.44,1.95,-.1]};
function carW(c,x,z,out){const h=c.heading,s=Math.sin(h),k=Math.cos(h),P=c.g.position;return (out||new V3()).set(P.x+k*x+s*z,0,P.z-s*x+k*z);}
function carL(c,p){const h=c.heading,s=Math.sin(h),k=Math.cos(h),x=p.x-c.g.position.x,z=p.z-c.g.position.z;return{x:k*x-s*z,z:s*x+k*z};}
function carFit(c){const k=c.g.userData.model,b=RC&&k&&RC.doorBox(k);if(b){const s=SEAT[k]||[.36,.55];return{b,hw:b.hw,zd:b.z0-.14,zs:b.z0+Math.min(.45,b.L*.42),ln:s[3],sx:s[0],sy:s[1],sz:s[2]==null?b.z0+.3:s[2]};}
  if(c.T.bike){const s=carL(c,scooterSeat(c));return{hw:.3,zd:s.z,zs:s.z,sx:0,sy:.75,sz:s.z,bike:1};}
  return{hw:c.T.hw,zd:c.T.big?2.6:.3,zs:c.T.big?2.6:.3,sx:c.T.hw*.4,sy:1,sz:c.T.big?2.6:.3};}
const footY=(x,z)=>offCity({x,z})?groundY(x,z):Math.max(surfY(x,z),curbY(x,z));
const ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
function doorSnd(open){if(open){noise(.03,2600,.12);setTimeout(()=>noise(.12,420,.1),60);}else{noise(.11,190,.55);noise(.025,1900,.14);}}
function carDoorOpen(c){const d=RC&&RC.doorOn(c);if(!d)return null;if(!d.t)doorSnd(true);d.t=DOPEN;if(!CDOORS.includes(c))CDOORS.push(c);return d;}
function carDoorShut(c){const d=c.g.userData.door;if(d)d.t=0;}
function updCarDoors(){const A=player.anim;for(let i=CDOORS.length-1;i>=0;i--){const c=CDOORS[i],d=c.g.userData.door;if(!d||!c.g.parent){CDOORS.splice(i,1);continue;}
    if(d.t&&!(A&&A.car===c)&&!(c.jack&&c.jack.jack&&c.jack.jack.t<.6))d.t=0;// дверь никто не держит: закрыть
    const s=Math.min(.05,dt);d.a+=(d.t-d.a)*(1-Math.exp(-s*(d.t?9:12)))+(d.t?0:Math.min(-d.a,s*.9));if(!d.t&&d.a>-.02){d.a=0;doorSnd(false);RC.doorOff(c);CDOORS.splice(i,1);continue;}d.g.rotation.y=d.a;}
  if(CARH.c){const c=CARH.c;if(!(A&&A.car===c&&A.type==='in')){if(c!==player.car)c.hold=false;CARH.c=null;if(c.jack&&c.jack.jack&&c.jack.jack.t<0)c.jack.jack.t=0;}}}
const CARH={c:null};
// рука тянется к точке мира (s: 'L' правая рука персонажа, 'R' левая)
const _rt=new V3(),_rp=new V3();
function handTo(g,s,x,y,z){if(!ANM)return;const u=g.userData;g.updateMatrixWorld(true);u.torso.worldToLocal(_rt.set(x,y,z));_rp.set(s==='L'?-.5:.5,-1,-.1);ANM.reach(u,s,_rt,_rp,0);}
function handleAt(c,F){const d=c.g.userData.door,b=F.b,o=.1,L=b.L-.12;const a=d?d.a:0;const x=b.hw-.02-Math.sin(a)*L+Math.cos(a)*o*.4,z=b.z1-Math.cos(a)*L-Math.sin(a)*o*.4;const p=carW(c,x,z);p.y=c.g.position.y+b.y0+(b.belt-b.y0)*.86;return p;}
// сидит за рулём (k: насколько уже сел)
function sitPose(g,k,wheel){const u=g.userData,d=u.sf||.25;seatPose(g,{lean:(wheel?1:.4)*(u.sl==null?-.2:u.sl),kn:.18,pitch:-.35,foot:[.1,-d+.03,.86-d*.35],hand:wheel?[.17,.36,.44]:null,el:.6,tw:.5});u.key='car';u.inT=.3;}
const seatY=(c,F,u)=>{u.sf=F.sy-(F.b?F.b.y0+.04:.5);u.sl=F.ln;return c.g.position.y+F.sy-(u.hipY||.95);};
function enterCar(animate){if(player.anim)return;let best=null,bd=4.5;for(const c of cars){const d=d2(c.g.position,ppos)-(c.T.big?1.5:0);if(d<bd){bd=d;best=c;}}if(!best)return;if(best.burnt){toast('Эта машина сгорела');return;}
  const c=best,F=carFit(c);let ped=null;if(c.ai==='traffic'||(c.ai==='police'&&c.driver)){const at=carW(c,F.hw+1.1,F.zs);ped=addPerson(c.type==='police'?'cop':'ped',c.type==='police'?NPC.cop:c.look||randLook(),at.x,at.z);
    if(ped.kind==='ped'){ped.bx=0;ped.bz=0;ped.state='flee';ped.timer=7;ped.threat=ppos.clone();placeLater(ped);}else ped.state='hunt';
    if(animate){ped.jack={c,F,t:-1};c.jack=ped;updJack(ped);}else pushOut(ped.g.position,.4);
    if(!mission||!mission.noCrime)crime(c.type==='police'?2:1,c.g.position.clone());}
  if(animate){c.ai='parked';c.driver=false;c.hold=true;CARH.c=c;const p=carL(c,ppos),R=[];const S1={x:F.hw+(F.bike?.3:.5),z:F.zd};
    if(p.x<F.hw+.25&&!F.bike){const e=(Math.abs(c.T.cs[0])+c.T.r*.75),f=p.z>(c.T.big?1:.2)?e:-e;if(p.x<F.hw)R.push({x:Math.min(p.x,-F.hw*.6),z:f});R.push({x:F.hw+.5,z:f});}R.push(S1);
    player.anim={type:'in',car:c,t:0,st:0,F,R,ped,w:0};return;}
  finishEnter(c);}
function carDoor(c){const h=c.heading,o=c.T.bike?1.0:1.9;return new V3(c.g.position.x+Math.cos(h)*o,0,c.g.position.z-Math.sin(h)*o);}
function finishEnter(c){carry(player,null);c.hold=false;c.ai='player';c.driver=true;player.car=c;player.g.visible=!!c.T.bike;player.anim=null;c.speed*=0.5;engineStart(c.T.bike?'scooter':c.type);
  if(c.type==='scooter')beep(180,.25,'sawtooth',.05);else if(!RC||!c.g.userData.door)clunk();
  for(const a of allies)if(d2(a.g.position,ppos)<30){a.inCar=true;a.g.visible=false;}}
function placeLater(p){LAX.pedLater(p);}
function exitCar(animate){const c=player.car;if(!c)return;const h=c.heading,F=carFit(c);const door=carDoor(c);door.x+=Math.cos(h)*0.3;door.z-=Math.sin(h)*0.3;pushOut(door,0.5);engineStop();
  player.anim=null;const u=player.g.userData;u.legL.rotation.x=u.legR.rotation.x=0;
  if(animate){player.anim={type:'out',car:c,t:0,st:0,F,p0:ppos.clone()};if(!F.bike)carW(c,F.sx,F.sz,ppos);if(F.b)carDoorOpen(c);else clunk();}else{ppos.copy(door);ppos.y=0;}
  c.ai='parked';c.driver=false;player.car=null;player.g.rotation.x=player.g.rotation.z=0;player.wlT=0;$('wheelie').classList.add('hide');player.g.visible=true;player.lastCar=c;player.lastCarT=now;player.g.rotation.y=h;player.aSpd=0;player.vy=0;if(animate)updAnim();
  allies.forEach((a,i)=>{if(a.inCar){a.inCar=false;a.g.visible=true;a.g.position.set(c.g.position.x-Math.cos(h)*2.2+rnd(-1,1),0,c.g.position.z+Math.sin(h)*2.2+i*1.2-1);pushOut(a.g.position,0.4);}});}
// водителя вытащили: сидит, вылетает наружу, падает, встаёт и убегает
function updJack(p){const J=p.jack,c=J.c,F=J.F,g=p.g,u=g.userData,P=g.position,h=c.heading;u.gun.visible=false;
  if(J.t<0){if(!c.g.parent){J.t=.6;return;}carW(c,F.sx,F.sz,P);P.y=F.bike?scooterSeat(c).y:seatY(c,F,u);g.rotation.set(0,h,0);if(F.bike)poseRide(g,c.type==='moto'&&RC);else sitPose(g,1,true);return;}
  J.t+=dt;const t=J.t,T=.55;
  if(t<T){const k=t/T,x=k<.4?F.sx+(F.hw+.15-F.sx)*ease(k/.4):F.hw+.15+(k-.4)/.6*1.0,z=F.sz+(F.zs-F.sz)*ease(k/.4)-(F.b?.05:0)*k;carW(c,x,z,P);const g0=footY(P.x,P.z),y0=F.bike?scooterSeat(c).y:seatY(c,F,u);P.y=y0+(g0-y0)*ease(k*1.15)+Math.sin(k*Math.PI)*.1;g.rotation.y=h+Math.PI/2*ease(k*1.3);g.rotation.x=.36*ease((k-.45)/.55);
    const w=Math.sin(t*26);sitPose(g,1,false);u.key='jk';u.inT=.2;const q=ease((k-.25)/.6);u.root.rotation.x=.25+.3*q;u.legL.rotation.x=-1.3+1.0*q;u.legR.rotation.x=-1.3+.6*q;u.kneeL.rotation.x=1.2-.5*q;u.kneeR.rotation.x=1.2-.1*q;u.armL.rotation.set(-1.9+w*.35,0,-.55);u.armR.rotation.set(-1.7-w*.35,0,.55);u.elbL.rotation.x=u.elbR.rotation.x=-.5;u.headG.rotation.x=-.3;if(ANM){u.hof.set(0,0,0);ANM.pivots(u);}return;}
  const gy=footY(P.x,P.z),D=T+1.75,UPT=.75;
  if(!J.f){J.f=1;P.y=gy;noise(.12,170,.45);puff(P.x,.3,P.z,'#cfc6b4',.7,.5,.4,.6);g.rotation.order='YXZ';}
  if(t<D){fallPose(g,Math.min(1.6,(t-T)+.42),1);const s=(t-T)<.4?dt*2*(1-(t-T)/.4):0;P.x+=Math.sin(g.rotation.y)*s;P.z+=Math.cos(g.rotation.y)*s;pushOut(P,.4);P.y=gy+.2*Math.min(1,(t-T)/.33);return;}
  const k=(t-D)/UPT;if(k<1){// встаёт: через колено
    animOld(g,0,p.t,false,false);u.key='up';u.inT=.3;const q=ease(k),b=Math.sin(q*Math.PI);g.rotation.x=Math.PI/2*(1-ease(k*1.5));P.y=gy+.2*(1-ease(k*1.5));u.gl=0;u.legL.rotation.x=-1.5*b;u.kneeL.rotation.x=1.9*b;u.legR.rotation.x=.1*b;u.kneeR.rotation.x=1.7*b;u.root.position.y=-.42*b;u.root.rotation.x=.45*b;u.armL.rotation.x=-1.3*b-.3;u.armR.rotation.x=-1.3*b-.3;u.elbL.rotation.x=u.elbR.rotation.x=-.4;return;}
  g.rotation.x=0;p.jack=null;if(c.jack===p)c.jack=null;if(p.kind==='ped'){p.state='flee';p.timer=6;p.threat=ppos.clone();placeLater(p);}}

// ---------- NPC UPDATE ----------
function moveTo(p,tx,tz,spd){const P=p.g.position;const dx=tx-P.x,dz=tz-P.z;const d=Math.hypot(dx,dz);if(d<0.05){p.spd=0;return d;}const s=Math.min(spd*dt,d);const x0=P.x,z0=P.z;P.x+=dx/d*s;P.z+=dz/d*s;const ry=Math.atan2(dx,dz);p.g.rotation.y+=wrapA(ry-p.g.rotation.y)*Math.min(1,dt*10);if(!(p.cutGo&&p.cutGo.full))pushOut(P,0.4);
  const mv=dt>0?Math.hypot(P.x-x0,P.z-z0)/dt:spd;p.aSpd=(p.aSpd==null?mv:p.aSpd+(mv-p.aSpd)*Math.min(1,dt*10));p.spd=p.aSpd<0.4?0:Math.min(spd,p.aSpd);return d;}
const FEMM={ftee:1,fshirt:1,granny:1};
// падение: подгибаются колени, тело падает с ускорением и чуть подпрыгивает
function fallPose(g,t,dir){const u=g.userData,q=Math.min(1,t/.72);g.rotation.x=dir*Math.PI/2*(q<1?q*q*(1.4*q-.4*q*q):1-Math.max(0,Math.sin((t-.72)*14))*.05*Math.exp(-(t-.72)*7));
  if(t<.5){const k=Math.sin(Math.min(1,t/.5)*Math.PI*.75);animOld(g,0,0,false,false);u.key='f1';u.inT=.12;u.legL.rotation.x=-.7*k;u.kneeL.rotation.x=1.5*k;u.legR.rotation.x=-.5*k;u.kneeR.rotation.x=1.2*k;u.torso.rotation.x=.35*k*-dir;u.B.footL.rotation.x=-.8*k;u.B.footR.rotation.x=-.7*k;if(ANM){u.mo=1;u.air=0;u.hof.set(0,0,0);ANM.pivots(u);}u.headG.rotation.x=.4*k*-dir;u.armL.rotation.set(-.7*k,0,-.7*k);u.armR.rotation.set(-.5*k,0,.8*k);u.elbL.rotation.x=u.elbR.rotation.x=-.7*k;}
  else{poseKO(g);u.key='f2';u.inT=.3;if(u.model==='granny'||u.model==='fshirt'){u.legL.rotation.z=.035;u.legR.rotation.z=-.035;u.kneeL.rotation.x=u.kneeR.rotation.x=.08;}if(dir>0){u.armL.rotation.set(-2.1,0,.5);u.elbL.rotation.x=-1.1;u.armR.rotation.set(-.2,0,.4);u.kneeL.rotation.x=.5;u.headG.rotation.y=.9;}}}
function updPerson(p){const P=p.g.position;p.t+=dt;const gy=footY(P.x,P.z);
  if(p.jack&&!p.ko){updJack(p);return;}
  if(p.ko){if(p.jack){if(p.jack.c.jack===p)p.jack.c.jack=null;p.jack=null;}p.koT+=dt;if(p.koF==null||p.koT<dt*1.5)p.koF=Math.random()<.35?1:-1;fallPose(p.g,p.koT,p.koF);P.y=p.float!=null?p.float+Math.sin(now*1.5+p.id)*.05:gy+0.2*Math.min(1,p.koT/.75);if(p.icon){p.icon.position.set(P.x,1.4,P.z);p.icon.material.rotation+=dt*3;}
    if(p.dead&&!p.bled&&p.koT>.75){p.bled=true;if(p.g.visible&&!p.inCar)bloodPool(p);}
    if(!p.keep&&(p.dead?bodyGone(p):p.koT>7)){if(p.kind==='ped'){if(p.dead||d2(P,ppos)>25)placePed(p,ppos);}else if(p.corpse||p.kind==='cop'||p.kind==='enemy'&&!p.mission)removePerson(p);}return;}
  if(p.lie){if(p.shot&&!p.bled&&p.g.rotation.x<-1.3){p.bled=true;bloodPool(p);}p.g.rotation.x+=(-Math.PI/2-p.g.rotation.x)*Math.min(1,dt*(p.lieSpd||4));P.y=gy+0.25*Math.min(1,-p.g.rotation.x/1.4);poseKO(p.g);if(p.lieTalk)faceAnim(p.g.userData,p.t,cut.speaker===p);return;}
  if(p.kneel){if(p.cutGo){const G2=p.cutGo;const d=moveTo(p,G2.x,G2.z,G2.spd||3);animHuman(p.g,p.spd,p.t,false,false);if(d<0.25){p.cutGo=null;if(G2.face)face(p,G2.face.x,G2.face.z);}return;}
    animOld(p.g,0,p.t,false,cut.speaker===p);const u=p.g.userData;u.gl=2;const br=Math.sin(now*1.7+(p.g.id%7)),r=.1,Z=(o,x)=>o.rotation.set(x,0,0);Z(u.legL,-1.55-r);Z(u.kneeL,1.55);Z(u.legR,-r+.05);Z(u.kneeR,1.68);if(u.B){Z(u.B.footL,0);Z(u.B.footR,.5);}u.root.position.y=.065+u.l1-u.hipY;u.root.rotation.set(r,0,0);u.torso.rotation.set(.2+br*.02,0,Math.sin(now*.6+p.g.id)*.03);u.armL.rotation.x=-.85+br*.03;u.armR.rotation.x=-.7;u.elbL.rotation.x=-.6-br*.03;u.elbR.rotation.x=-.8;u.headG.rotation.set(.4+Math.sin(now*.9+p.g.id)*.07,Math.sin(now*.45+p.g.id)*.12,0);P.y=gy;return;}
  if(!p.inCar)P.y=gy;
  p.spd=0;let aim=p.aimT>now;
  if(p.icon){p.icon.position.set(P.x,2.75,P.z);}
  if(p.fn){p.fn(p);if(p.hitT&&now-p.hitT<.3)poseHit(p.g,1-(now-p.hitT)/.3);return;}
  if((p.prankFn||p.pact)&&prankPerson(p))return;
  if(p.cutGo&&!(cut.active&&cut.hold)){const G2=p.cutGo;const d=moveTo(p,G2.x,G2.z,G2.spd||3);animHuman(p.g,p.spd,p.t,!!G2.aim,false);if(d<0.25){p.cutGo=G2.next||null;if(!p.cutGo&&G2.face&&!cut.active)face(p,G2.face.x,G2.face.z);}return;}
  if(cut.active&&p.kind!=='ped'){if(d2(P,ppos)<45)cutLive(p);else animHuman(p.g,0,p.t,!!p.cutAim,false);return;}
  switch(p.kind){
  case 'ped':case 'target':
    if(p.downT){if(p.downT>now){const u=p.g.userData;p.g.rotation.x+=(Math.PI/2-p.g.rotation.x)*Math.min(1,dt*6);P.y=gy+0.2;poseKO(p.g);u.armL.rotation.x=u.armR.rotation.x=-2.8;u.armL.rotation.z=0.5;u.armR.rotation.z=-0.5;u.elbL.rotation.x=u.elbR.rotation.x=-1.6+Math.sin(p.t*3)*0.05;u.headG.rotation.y=0;u.legL.rotation.z=0.12;u.legR.rotation.z=-0.12;if(u.eyes){u.eyes[0].scale.y=u.eyes[1].scale.y=1;}return;}else{p.downT=0;p.g.rotation.x=0;p.state='flee';p.timer=5;p.threat=ppos.clone();}}
    if(p.kind==='target'&&p.aggro){p.state='flee';p.threat=ppos.clone();p.timer=3;}
    if(p.state==='calling'){p.timer-=dt;animHuman(p.g,0,p.t,false,true,'phone');posePhone(p.g,p.t);face(p,ppos.x,ppos.z);if(p.timer<=0){setIcon(p,null);report(p.rep.sev,p.rep.pos,p.rep.car,p.rep.cid);p.state='flee';p.timer=6;p.threat=p.rep.pos;}return;}
    if(p.state==='flee'){if(p.role)CITY.free(p);p.act=null;p.idleT=0;p.timer-=dt;const dx=P.x-p.threat.x,dz=P.z-p.threat.z,d=Math.hypot(dx,dz)||1;moveTo(p,P.x+dx/d*3,P.z+dz/d*3,4.6);if(p.timer<=0){p.state='walk';placeLater(p);}break;}
    if(p.role){CITY.role(p);if(p.hitT&&now-p.hitT<0.3)poseHit(p.g,1-(now-p.hitT)/0.3);return;}
    if(p.idleT>0){p.idleT-=dt;if(p.idleT<=0)p.act=null;break;}
    if(!p.lp)LAX.pedLater(p);LAX.pedStep(p);
    break;
  case 'cop':{
    if(p.state==='leave'){moveTo(p,P.x+Math.sin(p.leaveDir)*5,P.z+Math.cos(p.leaveDir)*5,2);if(d2(P,ppos)>70)removePerson(p);break;}
    if(!W.level){p.state='leave';break;}
    const chase=W.state==='chase'&&!player.inside;let tg=chase?ppos:W.last;const hr=HM(player.inside)||player.inside==='garage'?player.inside:!chase&&HM(roomAt(tg))?roomAt(tg):null;if(hr){const D=SP[hr].door;if(!p.wt||p.wtT<now){p.wtT=now+rnd(5,9);p.wt=new V3(D.x+rnd(-9,9),0,D.z+rnd(5,9));}tg=p.wt;}const d=d2(P,tg);const shooter=W.level>=3;
    if(chase&&!player.car&&FUN.on!=='boat'&&!(FUN.on==='heli'&&ppos.y>4)&&d<1.9)player.bustT+=dt*(shooter?0.6:1);
    if(d>(shooter&&chase?10:1.4))moveTo(p,tg.x,tg.z,chase?4.3:2.6);
    if(chase){face(p,ppos.x,ppos.z);if(now>(p.sayT||0)){p.sayT=now+rnd(5,9);npcSay(p,'cop');}}
    if(shooter&&chase&&d<32&&now>p.nextShot&&los(P,ppos)){p.nextShot=now+rnd(1.1,1.7);npcShoot(p,ppos,0.4,5,()=>hurtPlayer(5));}
    aim=aim||(shooter&&chase);break;}
  case 'enemy':{
    if(!p.aggro){if(d2(P,ppos)<(p.aggroR||24)&&los(P,ppos))p.aggro=true;else if(p.leader&&!p.leader.ko){const L=p.leader.g.position;if(d2(P,L)>2.6)moveTo(p,L.x+1.5,L.z+1,p.leader.spd||1.5);}else if(p.leader&&p.leader.ko)p.aggro=true;break;}
    if(now>(p.sayT||0)){p.sayT=now+rnd(6,12);npcSay(p,'crow');}
    let tg=player.car?player.car.g.position:ppos,isP=true;let bd=d2(P,tg);for(const a of allies){if(a.inCar||a.ko)continue;const d=d2(P,a.g.position);if(d<bd-6){bd=d;tg=a.g.position;isP=false;}}
    if(p.nade&&isP&&bd>6&&bd<22&&now>(p.nadeT||now+0)&&los(P,tg)){p.nadeT=now+rnd(8,13);enemyNade(p,tg);}else if(p.nade&&!p.nadeT)p.nadeT=now+rnd(3,7);
    if(p.useCover&&covers.length){coverAI(p,tg,bd,isP);aim=p.peek||!p.cov;break;}
    if(bd>(p.range||11))moveTo(p,tg.x,tg.z,4.2);else if(bd<5)moveTo(p,P.x-(tg.x-P.x),P.z-(tg.z-P.z),2.5);
    face(p,tg.x,tg.z);aim=true;
    if(bd<36&&now>p.nextShot&&los(P,tg)){p.nextShot=now+rnd(1.0,1.7)*(p.boss?0.6:1);const T=tg;npcShoot(p,T,isP?0.38:0.5,p.dmg||6,()=>{if(isP)hurtPlayer(p.dmg||6);else{const a=allies.find(x=>x.g.position===T);if(a)damage(a,10);}});}
    break;}
  case 'ally':{
    if(p.inCar){P.copy(player.car?player.car.g.position:ppos);break;}
    let en=null,bd=34;for(const e of people){if(e.kind!=='enemy'||e.ko||!e.aggro)continue;const d=d2(P,e.g.position);if(d<bd){bd=d;en=e;}}
    const pd=d2(P,ppos);
    if(en){if(bd>14)moveTo(p,en.g.position.x,en.g.position.z,4.5);face(p,en.g.position.x,en.g.position.z);aim=true;if(now>p.nextShot&&los(P,en.g.position)){p.nextShot=now+rnd(0.8,1.3);npcShoot(p,en.g.position,0.55,0,()=>damage(en,28,false));}}
    else if(pd>4.5&&!(player.inside&&!roomAt(P))){const a=p.slot||0;moveTo(p,ppos.x+Math.sin(a)*2.5,ppos.z+Math.cos(a)*2.5,pd>9?6:3.5);}
    if(player.inside&&!roomAt(P)){p.spd=0;break;}
    if(pd>60&&!player.car){P.set(ppos.x+rnd(-3,3),0,ppos.z+rnd(-3,3));pushOut(P,0.4);}
    p.hp=Math.min(p.max,p.hp+dt*6);break;}
  case 'friend':face(p,ppos.x,ppos.z);break;
  case 'clerk':if(d2(P,ppos)<9)p.g.rotation.y+=wrapA(Math.atan2(ppos.x-P.x,ppos.z-P.z)-p.g.rotation.y)*Math.min(1,dt*5);
    if(p.scared){animOld(p.g,0,p.t,false,false);p.g.userData.armL.rotation.x=p.g.userData.armR.rotation.x=-2.9+Math.sin(p.t*14)*0.12;return;}
    if(p.calling){animHuman(p.g,0,p.t,false,true,'phone');posePhone(p.g,p.t);return;}
    if(p.reach){animOld(p.g,0,p.t,false,false);p.g.userData.armR.rotation.x=-1.4;p.g.userData.armR.rotation.z=-0.6;return;}break;
  }
  const u=p.g.userData;u.gun.visible=p.kind==='cop'||p.kind==='enemy'||(p.kind==='ally'&&save.story>=4);
  if(p.kind==='enemy'&&!p.gset){p.gset=1;setGun(u,p.boss?'shotgun':Math.random()<.4?'smg':'pistol');}
  const act=p.act&&p.spd<.1&&p.kind==='ped'?p.act==='phone'?'phone':p.act==='stretch'?'str':p.act==='look'?'nerv':FEMM[u.model]?'wavef':'wave':null;
  if(p.folk&&FOLK.anim(p)){if(p.hitT&&now-p.hitT<.3&&!p.folk.o)poseHit(p.g,1-(now-p.hitT)/.3);return;}if(p.state!=='calling')animHuman(p.g,p.spd,p.t,aim,cut.speaker===p,act);if(act==='phone')posePhone(p.g,p.t);else if(p.kind==='ped'&&!act)CITY.ped(p);
  if(p.hitT&&now-p.hitT<0.3){poseHit(p.g,1-(now-p.hitT)/0.3);}
  if(p.crouch&&p.kind==='enemy'&&p.spd<0.5)ANM.crouch(u,.85);}

function updTrafficCar(c){const tg=c.phase==='turn'?c.wp2:c.wp;const P=c.g.position;
  if(d2(P,tg)<3.2){if(c.phase==='turn')c.phase='seg';else trafficNext(c);}
  const diff=wrapA(Math.atan2(tg.x-P.x,tg.z-P.z)-c.heading);let want=Math.abs(diff)>0.35?(c.T.big?4.5:6):(c.retire?16:c.T.cruise);if(redAhead(c))want=0;if(cut.active&&!player.inside){const ex=ppos.x-P.x,ez=ppos.z-P.z,e=Math.hypot(ex,ez);if(e<34&&(ex*Math.sin(c.heading)+ez*Math.cos(c.heading))/e>.55)want=0;}
  let bl=false;if(c.blockT<4)bl=aheadBlocked(c,9+(c.T.cs[0]-1.15));
  if(bl){c.blockT+=dt;want=0;if(c.blockT>1.3&&!c.honked&&d2(P,ppos)<20){c.honked=true;honk(P);if(Math.random()<.45)setTimeout(()=>curse(c.vw||(c.vw=pick(DRV)),'stop',P,12),500);}}else c.honked=false;
  if(bl){}else{c.blockT=Math.max(0,c.blockT-dt*0.5);if(c.blockT>=4)c.blockT=c.blockT>5.5?0:c.blockT+dt*2;}
  const thr=c.speed<want-0.5?1:0;driveCar(c,thr,clamp(diff*3,-1,1),want===0||c.speed>want+2,dt);}

function updScriptCar(c){const P=c.g.position;if(!c.path||!c.path.length){driveCar(c,c.speed>0.5?-1:0,0,false,dt);return;}
  const tg=c.path[0];const d=d2(P,tg);
  if(d<(c.path.length>1?(c.race?7:4):1.6)){c.path.shift();if(c.onPt)c.onPt(c);if(!c.path.length){c.speed=Math.min(c.speed,c.keepSpeed?c.speed:2);if(c.onDone){const f=c.onDone;c.onDone=null;f(c);}}return;}
  const diff=wrapA(Math.atan2(tg.x-P.x,tg.z-P.z)-c.heading);let want=c.want||14;if(Math.abs(diff)>0.45)want=Math.min(want,c.race?11:8);
  if(c.path.length>1&&!c.race){const n2=c.path[1];const a1=Math.atan2(tg.x-P.x,tg.z-P.z),a2=Math.atan2(n2.x-tg.x,n2.z-tg.z);if(Math.abs(wrapA(a2-a1))>0.6&&d<18)want=Math.min(want,9);}
  if(c.race&&c.path.length>1){const n2=c.path[1];const a1=Math.atan2(tg.x-P.x,tg.z-P.z),a2=Math.atan2(n2.x-tg.x,n2.z-tg.z);if(Math.abs(wrapA(a2-a1))>0.6&&d<22)want=Math.min(want,12);}
  if(c.path.length===1&&!c.keepSpeed)want=Math.min(want,Math.max(2.5,d*1.2));
  const thr=c.speed<want-0.5?1:(c.speed>want+1.5?-1:0);driveCar(c,thr,clamp(diff*3,-1,1),false,dt);}
function updChaser(c){const P=c.g.position;const tg=player.car?player.car.g.position:ppos;const d=d2(P,tg);const diff=wrapA(Math.atan2(tg.x-P.x,tg.z-P.z)-c.heading);
  let want=d<8?4:c.want||22;if(Math.abs(diff)>0.6)want=Math.min(want,10);const thr=c.speed<want-0.5?1:(c.speed>want+1.5?-1:0);driveCar(c,thr,clamp(diff*3,-1,1),false,dt);
  if(Math.abs(c.speed)<1&&d>9){c.stuck=(c.stuck||0)+dt;if(c.stuck>2){c.speed=-6;c.stuck=0;}}}
function scriptCar(c,pts,want,onDone){c.ai='script';c.path=pts.map(p=>new V3(p.x,0,p.z));c.want=want;c.onDone=onDone||null;c.driver=true;return c;}
// ---- cover fighting ----
let covers=[];
function coverAI(p,tg,bd,isP){const P=p.g.position;
  if(!p.cov||now>p.covT||d2(p.cov,tg)<4){let best=null,bs=1e9;for(const C of covers){const dc=d2(C,tg);if(dc<6||dc>36)continue;const sc=d2(P,C)+Math.abs(dc-15)*0.7+(C.taken&&C.taken!==p&&!C.taken.ko?60:0);if(sc<bs){bs=sc;best=C;}}
    if(p.cov&&p.cov.taken===p)p.cov.taken=null;p.cov=best;if(best)best.taken=p;p.covT=now+rnd(9,15);p.side=Math.random()<.5?-1:1;p.peekT=now+rnd(0.8,2);p.peek=false;}
  const C=p.cov;if(!C){if(bd>11)moveTo(p,tg.x,tg.z,4.2);face(p,tg.x,tg.z);p.peek=true;}
  else{let dx=C.x-tg.x,dz=C.z-tg.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;const hx=C.x+dx*(C.r+0.9),hz=C.z+dz*(C.r+0.9);
    if(now>p.peekT){p.peek=!p.peek;p.peekT=now+(p.peek?rnd(1.3,2.3):rnd(1.2,2.8));}
    const gx=p.peek?hx-dz*p.side*(C.r+0.9):hx,gz=p.peek?hz+dx*p.side*(C.r+0.9):hz;const far=Math.hypot(P.x-hx,P.z-hz)>3;
    if(Math.hypot(P.x-gx,P.z-gz)>0.25)moveTo(p,gx,gz,far?4.8:2.6);if(!far||p.peek)face(p,tg.x,tg.z);}
  if((p.peek||!C)&&bd<38&&now>p.nextShot&&los(P,tg)){p.nextShot=now+rnd(0.9,1.6);const T=tg;npcShoot(p,T,isP?0.36:0.5,p.dmg||6,()=>{if(isP)hurtPlayer(p.dmg||6);else{const a=allies.find(x=>x.g.position===T);if(a)damage(a,10);}});}
  p.crouch=!!C&&!p.peek;}
function addCover(x,z,r,kind){const g=new THREE.Group();g.position.set(x,groundY(x,z),z);
  if(kind==='barrel'){for(const [a,b] of [[-.45,-.3],[.45,.2],[0,.5]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,1.25,10),M(pick(['#2a9d8f','#e76f51','#3d405b'])));m.position.set(a,.63,b);m.castShadow=true;g.add(m);}}
  else if(kind==='logs'){for(let k=0;k<3;k++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,r*2,8).rotateZ(Math.PI/2),M('#7f5539'));m.position.set(0,.35+k*.6,(k%2)*.1);m.castShadow=true;g.add(m);}}
  else{const m=new THREE.Mesh(new THREE.BoxGeometry(r*2,1.5,r*2*0.55),M('#adb5bd'));m.position.y=.75;m.castShadow=true;g.add(m);}
  scene.add(g);solidBox(x,z,r*2,kind==='logs'?1.6:r*2*0.55+(kind==='barrel'?0.9:0));const C={x,z,r,g};covers.push(C);return C;}
// ---------- INPUT ----------
const keys={};let mouseDown=false,locked=false,hadLock=false;
const canvas=renderer.domElement;
function exitLock(){try{if(document.pointerLockElement)document.exitPointerLock();}catch(e){}}
canvas.addEventListener('click',()=>{audio();if(!isTouch&&state==='play'&&!paused&&!cut.active){try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(e){}}});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;if(locked)hadLock=true;else if(state==='play'&&!paused&&!cut.active&&hadLock&&!panelOpen&&!mapOpen)pause(true);});
let rmb=false;canvas.addEventListener('mousedown',e=>{if(e.button===0)mouseDown=true;if(e.button===2)rmb=true;});
addEventListener('mouseup',e=>{if(e.button===0)mouseDown=false;if(e.button===2)rmb=false;});
let mouseX=-1,mouseY=-1;addEventListener('mousemove',e=>{mouseX=e.clientX;mouseY=e.clientY;if(state!=='play'||paused||cut.active||panelOpen||mapOpen||isTouch)return;const mx=e.movementX||0,my=e.movementY||0;if(Math.abs(mx)>200||Math.abs(my)>200)return;player.yaw-=mx*0.0026*CAMS.sens;player.pitch=clamp(player.pitch+my*0.0022*CAMS.sens*(CAMS.inv?-1:1),-0.35,0.9);player.mouseT=now;});
addEventListener('mouseout',e=>{if(!e.relatedTarget)mouseX=-1;});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseDown=false;});
addEventListener('keydown',e=>{audio();if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(keys[e.code]&&e.repeat)return;keys[e.code]=true;handleKey(e);});
function handleKey(e){
  if(cut.active){if(e.code==='Space'&&cut.skip)cut.skip();if(e.code==='Enter'){cut.skipAll=true;if(cut.skip)cut.skip();}return;}
  if(state!=='play')return;
  if(e.code==='Escape'||e.code==='KeyP'){if(camSetOn)camSet(false);else if(panelOpen)closePanel();else if(mapOpen)toggleMap();else pause(!paused);return;}
  if(paused)return;
  if(e.code==='KeyM'){toggleMap();return;}
  if(e.code==='KeyV'||e.code==='Tab'){if(e.preventDefault)e.preventDefault();if(player.car&&!cut.active)carMenu();return;}
  if(mapOpen||panelOpen)return;
  if(FUN.key(e.code))return;
  if(e.code==='KeyE'){if(busyRespawn||player.anim)return;if(player.car){if(Math.abs(player.car.speed)<14)exitCar(true);else toast('Сначала притормози!');}else enterCar(true);}
  if(e.code==='KeyF')interact();
  const wi=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(wi>=0){const w=WORDER[wi];if(player.weapons[w]){player.cur=w;}else toast(`У тебя нет: ${WEAP[w].name}`);}
  if(e.code==='KeyR'){startReload();}
  if(e.code==='KeyQ'){const own=WORDER.filter(w=>player.weapons[w]);player.cur=own[(own.indexOf(player.cur)+1)%own.length];if(isTouch)toast(WEAP[player.cur].name);}}
const doKey=code=>handleKey({code});
// ---------- TOUCH ----------
const joy={x:0,y:0,id:null,ox:0,oy:0},look={id:null,x:0,y:0},tbtn={fire:false,jump:false};
{const jz=$('joyz'),lz=$('lookz'),jb=$('joyb'),jk=$('joyk');
 const tfind=(e,id)=>{if(id==null)return null;for(const t of e.changedTouches)if(t.identifier===id)return t;return null;};
 jz.addEventListener('touchstart',e=>{e.preventDefault();audio();const t=e.changedTouches[0];joy.id=t.identifier;joy.ox=t.clientX;joy.oy=t.clientY;joy.x=joy.y=0;jb.style.left=t.clientX+'px';jb.style.top=t.clientY+'px';jb.style.display='block';jk.style.transform='';},{passive:false});
 lz.addEventListener('touchstart',e=>{e.preventDefault();audio();const t=e.changedTouches[0];look.id=t.identifier;look.x=t.clientX;look.y=t.clientY;},{passive:false});
 addEventListener('touchmove',e=>{const t=tfind(e,joy.id);if(t){let dx=t.clientX-joy.ox,dy=t.clientY-joy.oy;const l=Math.hypot(dx,dy),m=55;if(l>m){dx*=m/l;dy*=m/l;}joy.x=dx/m;joy.y=dy/m;jk.style.transform=`translate(${dx}px,${dy}px)`;}
   const u=tfind(e,look.id);if(u&&state==='play'&&!paused&&!cut.active){player.yaw-=(u.clientX-look.x)*0.007*CAMS.sens;player.pitch=clamp(player.pitch+(u.clientY-look.y)*0.004*CAMS.sens*(CAMS.inv?-1:1),-0.25,0.9);look.x=u.clientX;look.y=u.clientY;player.mouseT=now;}},{passive:true});
 const tend=e=>{if(tfind(e,joy.id)){joy.id=null;joy.x=joy.y=0;jb.style.display='none';}if(tfind(e,look.id))look.id=null;};
 addEventListener('touchend',tend);addEventListener('touchcancel',tend);
 const tb=(id,down,up)=>{const b=$(id);b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();audio();b.classList.add('on');if(down)down();},{passive:false});const u=e=>{e.preventDefault();b.classList.remove('on');if(up)up();};b.addEventListener('touchend',u);b.addEventListener('touchcancel',u);};
 tb('tFire',()=>tbtn.fire=true,()=>tbtn.fire=false);tb('tCloth',()=>tbtn.cloth=true,()=>tbtn.cloth=false);tb('tLeft',()=>tbtn.left=true,()=>tbtn.left=false);tb('tRight',()=>tbtn.right=true,()=>tbtn.right=false);tb('tGas',()=>tbtn.gas=true,()=>tbtn.gas=false);tb('tBrake',()=>tbtn.brake=true,()=>tbtn.brake=false);tb('tJump',()=>tbtn.jump=true,()=>tbtn.jump=false);
 {const n=document.createElement('div');n.className='tb car';n.id='tNitro';n.style.cssText='right:calc(max(18px,env(safe-area-inset-right)) + 206px);bottom:118px;width:62px;height:62px;background:#ff7b00ee;color:#fff';n.innerHTML='<svg viewBox="0 0 48 48"><path class="f" d="M27 4L10 27h11l-4 17 18-25H24z"/></svg>';$('tTrick').parentNode.appendChild(n);}
 {const n=document.createElement('div');n.className='tb';n.id='tAim';n.style.cssText='right:calc(max(18px,env(safe-area-inset-right)) + 22px);bottom:212px;width:60px;height:60px;background:#16161dcc;color:#ffd166;border-color:#ffd166';$('tTrick').parentNode.appendChild(n);const st=document.createElement('style');st.textContent='body.incar #tAim,body.cine #tAim{display:none}';document.head.appendChild(st);}
 tb('tAim',()=>tbtn.aim=true,()=>tbtn.aim=false);
 tb('tNitro',()=>tbtn.nitro=true,()=>tbtn.nitro=false);
 tb('tTrick',()=>tbtn.trick=true,()=>tbtn.trick=false);tb('tCarMenu',()=>doKey('KeyV'));
 tb('tCar',()=>doKey('KeyE'));tb('tAct',()=>{tbtn.act=true;doKey('KeyF');},()=>tbtn.act=false);tb('tWeap',()=>doKey('KeyQ'));tb('tRel',()=>startReload());tb('tMap',()=>doKey('KeyM'));tb('tPause',()=>doKey('Escape'));}
$('skipBtn').onclick=e=>{e.stopPropagation();cut.skipAll=true;if(cut.skip)cut.skip();};
document.addEventListener('pointerdown',e=>{if(cut.active&&e.target!==$('skipBtn')&&cut.skip)cut.skip();});
// ---------- TILT ----------
const tilt={on:false,steer:0,got:false};
function onMotion(e){const g=e.accelerationIncludingGravity;if(!g||g.y==null)return;tilt.got=true;const ang=(screen.orientation&&screen.orientation.angle!=null)?screen.orientation.angle:(window.orientation||0);
  let v=ang===90?-g.y:(ang===270||ang===-90)?g.y:-g.x;v/=4.5;if(Math.abs(v)<0.08)v=0;tilt.steer=clamp(v,-1,1);}
function setTilt(on){tilt.on=on;$('bTilt').textContent='Руль наклоном: '+(on?'вкл':'выкл');if(!on){tilt.steer=0;return;}
  const go=()=>{addEventListener('devicemotion',onMotion);setTimeout(()=>{if(tilt.on&&!tilt.got){toast('Наклон здесь не работает. Рули джойстиком (в версии на GitHub наклон работает)');setTilt(false);}},2500);};
  try{if(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission==='function'){DeviceMotionEvent.requestPermission().then(r=>{if(r==='granted')go();else{toast('Наклон не разрешён');setTilt(false);}}).catch(()=>setTilt(false));}else go();}catch(e){setTilt(false);}}

$('bTilt').onclick=()=>setTilt(!tilt.on);
addEventListener('keyup',e=>{keys[e.code]=false;});

// ---------- INTERACT / SHOPS ----------
const ICO={
 aim:'<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="6"/><path d="M24 2v10M24 36v10M2 24h10M36 24h10"/>',
 fire:'<circle cx="24" cy="24" r="14"/><circle class="f" cx="24" cy="24" r="3.5"/><path d="M24 4v9M24 35v9M4 24h9M35 24h9"/>',
 left:'<path class="f" d="M31 9L13 24l18 15z"/>',right:'<path class="f" d="M17 9l18 15-18 15z"/>',
 gas:'<rect x="15" y="5" width="18" height="30" rx="5"/><path d="M20 13h8M20 20h8M20 27h8M24 35v8"/>',
 brake:'<rect x="7" y="12" width="34" height="19" rx="6"/><path d="M14 21.5h20M24 31v11"/>',
 hand:'<path d="M14 42L33 10"/><circle class="f" cx="34" cy="9" r="5"/><path d="M6 42h22"/>',
 wheelie:'<circle cx="13" cy="36" r="7"/><circle cx="35" cy="15" r="7"/><path d="M13 36L35 15M22 27l-4-9h7"/><path d="M4 45h20"/>',
 menu:'<path d="M8 13h32M8 24h32M8 35h32"/><circle class="f" cx="16" cy="13" r="4"/><circle class="f" cx="31" cy="24" r="4"/><circle class="f" cx="21" cy="35" r="4"/>',
 jump:'<circle class="f" cx="24" cy="8" r="4.5"/><path d="M24 14v13M24 27l-7 9M24 27l7 9M15 18l9 3 9-3"/><path d="M8 44h32"/>',
 car:'<path d="M5 31v-7l6-9h21l8 9h3v7z"/><circle class="f" cx="14" cy="33" r="4.5"/><circle class="f" cx="34" cy="33" r="4.5"/><path d="M14 16v8M24 15v9"/>',
 act:'<path d="M17 26V12a3 3 0 0 1 6 0v11M23 22V9a3 3 0 0 1 6 0v13M29 22v-9a3 3 0 0 1 6 0v15c0 9-5 14-12 14s-10-4-13-9l-3-6a3 3 0 0 1 5-3l4 5"/>',
 weap:'<path class="f" d="M5 13h34v9H23l-2 4h-4l-2 13H8l2-13-5-4z"/><path d="M39 13v-3"/>',
 cloth:'<path d="M17 8L6 14l4 9 5-2v19h18V21l5 2 4-9-11-6c-1 4-4 6-7 6s-6-2-7-6z"/>',
 map:'<path d="M6 12l11-4 14 4 11-4v28l-11 4-14-4-11 4z"/><path d="M17 8v28M31 12v28"/>',
 rel:'<path d="M37 24a13 13 0 1 1-4-9.4"/><path class="f" d="M38 9v11H27z"/>',
 pause:'<rect class="f" x="13" y="10" width="7" height="28" rx="2"/><rect class="f" x="28" y="10" width="7" height="28" rx="2"/>'};
const svgI=k=>'<svg viewBox="0 0 48 48">'+ICO[k]+'</svg>';
for(const [id,k] of [['tFire','fire'],['tLeft','left'],['tRight','right'],['tGas','gas'],['tBrake','brake'],['tTrick','hand'],['tCarMenu','menu'],['tJump','jump'],['tCar','car'],['tAct','act'],['tWeap','weap'],['tCloth','cloth'],['tMap','map'],['tPause','pause'],['tRel','rel'],['tAim','aim']])if($(id))$(id).innerHTML=svgI(k);
let panelOpen=false,mapOpen=false;
function nearDoor(){if(player.inside)return null;for(const s of SPEC)if(d2(ppos,s.door)<2.8)return s;return null;}
function promptText(){const t=promptText0();return isTouch?t.replace(/^F —/,'ДЕЙСТВИЕ:').replace(/^E —/,'МАШИНА:').replace('(1–4)','(кнопка ОРУЖИЕ)'):t;}
function promptText0(){if(player.car||cut.active||busyRespawn||busyDoor||player.anim)return '';if(METRO.on)return METRO.prompt();if(FUN.on)return FUN.prompt();{const q=FIT.prompt()||PET.prompt()||HOUSE.prompt()||CRAFT.prompt();if(q)return q;}
  if(player.inside){const I=INT[player.inside];if(I.sec){const q=SEC.prompt(I);if(q!=null)return q;}if(I.rob&&OW()&&!RB&&(!mission||!mission.sec)){if(!I.alarmOff&&d2(ppos,I.alarm)<1.8)return 'Держи F — сломать сигнализацию';if(I.pc&&!I.pcBroken&&d2(ppos,I.pc)<1.6)return 'Держи F — сломать компьютер с камерами';if(I.safe&&d2(ppos,I.safe)<1.9)return I.code?'Держи F — открыть сейф кодом':'Сейф на коде: долго целься в кассира';if(I.spot&&d2(ppos,I.spot)<3)return player.cur==='fists'?'Возьми оружие (1–4), чтобы ограбить кассу':'Наведи оружие на кассира, чтобы ограбить';return '';}if(RB&&!RB.done)return '';if(I.spot&&d2(ppos,I.spot)<2.2)return spotLabel(player.inside);return '';}
  const fk=FOLK.prompt();if(fk)return fk;const fu=FUN.prompt();if(fu)return fu;const smn=nearSide();if(smn)return 'F — начать миссию «'+smn.name+'»';
  const sd=SEC.outPrompt();if(sd)return sd;const s=nearDoor();
  if(s){if(s.id==='police')return 'Полиция: туда лучше не заходить';if(s.yard)return '';if(INT[s.id])return '';return 'F — войти: '+s.name;}
  for(const p of people)if(p.kind==='friend'&&d2(p.g.position,ppos)<3)return 'F — поговорить';
  let c=null;for(const k of cars)if(nearCar(k,ppos,2.6)){c=k;break;}if(c)return 'E — сесть: '+carDesc(c);return '';}
function spotLabel(id){if(INT[id]&&INT[id].rob&&OW())return '';if(SP[id].store){if(mission&&mission.robSpot)return '';return OW()?(player.cur==='fists'?'Возьми оружие (1–4), чтобы ограбить кассу':'F — ограбить кассу'):'Кассир: «Здравствуйте! Хорошего дня!»';}
  if(id==='pawn')return 'F — сдать украшения'+(player.jewels?` ($${player.jewels})`:'');
  if(id==='garage')return HOUSE.own(id)?'':'F — купить гараж ($'+HOUSE.PR.garage+')';if(id==='loft'||id==='villa')return HOUSE.own(id)?'F — кровать: сохраниться и поспать':'F — купить: '+HOUSE.NM[id]+' ($'+HOUSE.PR[id]+')';return {barber:'F — сесть в кресло: причёска, борода, цвет',home:'F — кровать: сохраниться и поспать',mypz:OW()?(BIZ.B.own?'F — управлять пиццерией':'F — купить пиццерию ($'+BIZ.price+')'):'Кассир: «Скоро откроемся!»',pizza:OW()?(mission&&mission.pizza?'F — закончить смену':'F — работа курьером'):'Пепе: «Работай хорошо, Макс!»',guns:'F — купить оружие',clothes:'F — выбрать одежду',bar:OW()?'F — взять заказ у бармена':'Бармен: «Заходи позже»',hosp:'F — вылечиться ($100)'}[id]||'';}
function interact(){if(player.car||busyRespawn||busyDoor||player.anim)return;if(METRO.on){METRO.act();return;}if(FUN.on){FUN.act();return;}if(FIT.act()||PET.act()||HOUSE.doAct()||CRAFT.act())return;
  if(player.inside){const id=player.inside,I=INT[id];if(!I.spot||d2(ppos,I.spot)>2.2)return;
    if(id==='pawn'){pawnSell();return;}
    if(I.rob&&OW()&&(RB&&RB.id===id||!['clothes','bar'].includes(id)||player.aiming)){if(RB&&RB.id===id&&!RB.bag&&!RB.faint){RB.hurry=now+2.5;bark('max',pick(['Быстрее!','Шевелись, бляха!','Я жду!']));}else if(!RB&&player.cur==='fists')toast('Без оружия кассир не испугается');return;}
    if(SP[id].store)return;
    switch(id){case 'home':openHome('home');break;case 'barber':BARB.act();break;case 'loft':case 'villa':case 'garage':HOUSE.act(id);break;case 'mypz':if(OW())BIZ.act();break;case 'guns':openGuns();break;case 'clothes':openClothes();break;
     case 'hosp':if(player.hp>=100)toast('Ты и так здоров!');else if(player.money<100)toast('Нужно $100');else{give(-100);player.hp=100;sfx.ok();toast('Доктор тебя подлечил');}break;
     case 'pizza':if(!OW())break;if(mission&&mission.pizza){mission.stop=true;failMission('');}else if(mission)toast('Сначала закончи текущее дело');else startMission('Смена курьера',pizzaJob);break;
     case 'bar':if(!OW())break;if(mission)toast('Сначала закончи текущее дело');else startMission('Заказ',contract);break;}return;}
  if(FOLK.act())return;if(FUN.act())return;const smn=nearSide();if(smn){startSide(smn);return;}
  const s=nearDoor();
  if(!s){const f=people.find(p=>p.kind==='friend'&&d2(p.g.position,ppos)<3);if(f)bark(f.who,pick(f.lines));return;}
  if(s.id==='police'){toast('Полицейский участок закрыт для гостей');return;}if(s.yard)return;
}
function openPanel(t,s,items){panelOpen=true;exitLock();beep(1175,.15,'sine',.06);beep(880,.3,'sine',.06,.12);engineMute();$('pt').textContent=t;$('ps').textContent=s;const L=$('pl');L.innerHTML='';
  for(const it of items){const d=document.createElement('div');d.className='item';if(it.col){const sw=document.createElement('span');sw.className='sw';sw.style.background=it.col;d.append(sw);}
    const tx=document.createElement('div');tx.textContent=it.label;const sm=document.createElement('small');sm.textContent=it.sub||'';tx.append(sm);d.append(tx);
    const b=document.createElement('button');b.className='btn';b.textContent=it.btn;b.disabled=!!it.dis;b.onclick=()=>{it.act();try{updHud();}catch(e){}if(panelOpen&&it.reopen)it.reopen();};d.append(b);L.append(d);}
  $('panel').classList.remove('hide');}
function carMenu(){const items=[];
  const bk=player.car&&player.car.T.bike;for(const k of Object.keys(DMODES))if(k!=='wheelie'||bk)items.push({label:'Езда: '+DMODES[k].n,sub:DMODES[k].d,btn:player.driveMode===k?'Выбран':'Выбрать',dis:player.driveMode===k,act:()=>{player.driveMode=k;GAME_STORE.setItem('gd-drive-mode',k);toast('Режим езды: '+DMODES[k].n);},reopen:carMenu});
  for(const w of WORDER)if(player.weapons[w])items.push({label:'Оружие: '+WEAP[w].name,sub:w==='fists'?'':'Патроны: '+(player.ammo[w]||0),btn:player.cur===w?'В руках':'Взять',dis:player.cur===w,act:()=>{player.cur=w;},reopen:carMenu});
  items.push({label:'Радио Венис FM',sub:'Музыка и новости про твои дела',btn:RAD.on?'Выключить':'Включить',act:()=>{RAD.on=!RAD.on;GAME_STORE.setItem('gd-radio',RAD.on?'1':'0');toast('Радио '+(RAD.on?'включено':'выключено'));},reopen:carMenu});
  items.push({label:'Камера',sub:'Ближе, дальше, выше',btn:'Настроить',act:()=>{closePanel();camSet(true);}});
  items.push({label:'Карта города',sub:'Посмотреть, куда ехать',btn:'Открыть',act:()=>{closePanel();toggleMap();}});
  if(player.car&&(player.car.dmg||0)>10&&!player.car.burnt)items.push({label:'Починить машину за рекламу',sub:'Посмотри короткую рекламу',btn:'Смотреть',act:()=>{closePanel();const c=player.car;showRewardAd('починка машины',()=>{if(c){c.dmg=0;sfx.ok();toast('Мотор как новый!');}});}});
  items.push({label:'Пауза',sub:'Сохранение и выход',btn:'Открыть',act:()=>{closePanel();pause(true);}});
  openPanel('Меню машины','Выбери режим езды, оружие или открой карту',items);}
function closePanel(){panelOpen=false;$('panel').classList.add('hide');}
$('pclose').onclick=closePanel;
// ===== реклама за награду =====
// Сюда позже можно подключить настоящую рекламу (например, SDK игрового сайта). Пока показываем рекламу мест из игры.
let adBusy=false;
function showRewardAd(reward,onDone){if(adBusy)return;adBusy=true;let left=5;const i=rint(0,ADS.length-1);$('advImg').src=adURL(i,640,320);$('adv').classList.remove('hide');const b=$('advBtn');b.disabled=true;
  const tick2=()=>{$('advT').textContent=left>0?`Награда через ${left} сек: ${reward}`:`Награда: ${reward}`;b.textContent=left>0?'Подожди…':'Забрать награду';};tick2();
  const iv=setInterval(()=>{left--;if(left===2)$('advImg').src=adURL((i+1)%ADS.length,640,320);tick2();if(left<=0){clearInterval(iv);b.disabled=false;}},1000);
  b.onclick=()=>{if(b.disabled)return;$('adv').classList.add('hide');adBusy=false;onDone();};}
function adCashOk(){return now>(player.adCashT||0);}
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isStandalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
if(isStandalone())document.body.classList.add('standalone');
function fsHelp(){const d=document.createElement('div');d.id='fsHelp';d.innerHTML=isIOS?'<div class="card"><h2 style="margin:0 0 6px">На весь экран на iPhone</h2>На iPhone Safari не даёт играм открываться на весь экран сразу. Но можно сделать игру как приложение:<ol><li>Открой сайт игры в <b>Safari</b>.</li><li>Нажми кнопку <b>Поделиться</b> (квадрат со стрелкой вверх).</li><li>Выбери <b>«На экран „Домой“»</b> и нажми <b>Добавить</b>.</li><li>Запускай игру с новой иконки на экране телефона: она откроется на весь экран!</li></ol><button class="btn" id="fsOk">Понятно</button></div>':'<div class="card"><h2 style="margin:0 0 6px">На весь экран</h2>Браузер не разрешил полный экран здесь. Открой сайт игры отдельно (не внутри другой страницы) и нажми кнопку ещё раз, или нажми F11 на компьютере.<br><br><button class="btn" id="fsOk">Понятно</button></div>';document.body.append(d);d.querySelector('#fsOk').onclick=()=>d.remove();}
function goFull(){if(isStandalone()){toast('Игра уже на весь экран');return;}const el=document.documentElement;const rq=el.requestFullscreen||el.webkitRequestFullscreen;
  if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return;}
  if(rq&&!/iPhone|iPod/.test(navigator.userAgent)){try{const r=rq.call(el,{navigationUI:'hide'});if(r&&r.then)r.then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}).catch(()=>fsHelp());}catch(e){fsHelp();}}else fsHelp();}
$('bFull').onclick=goFull;$('bFull2').onclick=goFull;
$('bAdCash').onclick=()=>{if(!adCashOk()){toast('Следующая награда через '+Math.ceil(player.adCashT-now)+' сек');return;}showRewardAd('+$1000',()=>{give(1000);sfx.cash();player.adCashT=now+120;toast('+$1000!');});};
// ===== секретная админ-панель =====
let admOn=GAME_STORE.getItem('gd-admin')==='1';
const ADM_CODES=['ЛУКА777','LUKA777'];
function admShow(){$('admBtn').classList.toggle('hide',!(admOn&&state==='play'));$('bAdm').classList.toggle('hide',!admOn);}
$('admCorner').onclick=()=>{$('admCode').classList.remove('hide');$('admIn').value='';$('admMsg').textContent=admOn?'Админ уже включён. Можно выключить кодом ещё раз.':'';setTimeout(()=>$('admIn').focus(),50);};
$('admX').onclick=()=>$('admCode').classList.add('hide');
function admTry(){const v=$('admIn').value.toUpperCase().replace(/\s/g,'');
  if(ADM_CODES.includes(v)){admOn=!admOn;GAME_STORE.setItem('gd-admin',admOn?'1':'0');$('admMsg').textContent=admOn?'Код верный! Админ включён. В игре нажми кнопку АДМИН вверху или клавишу ` (Ё).':'Админ выключен.';beep(880,.12,'square',.07);beep(1320,.2,'square',.07,.1);admShow();setTimeout(()=>$('admCode').classList.add('hide'),admOn?1800:900);}
  else{$('admMsg').textContent='Неверный код';beep(200,.25,'sawtooth',.06);}}
$('admOk').onclick=admTry;$('admIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')admTry();});
$('admBtn').onclick=()=>{if(panelOpen){closePanel();return;}if(state==='play'&&!cut.active)admPanel();};
$('bAdm').onclick=()=>{pause(false);admPanel();};
addEventListener('keydown',e=>{if(e.code==='Backquote'&&admOn&&state==='play'&&!cut.active){if(panelOpen)closePanel();else admPanel();}});
const onOff=v=>v?'ВКЛ ✓':'ВЫКЛ';
function admFront(d){const f=player.car?player.car.heading:player.yaw;return {x:ppos.x+Math.sin(f)*d,z:ppos.z+Math.cos(f)*d,h:f};}
function admTog(k,label,sub,back,after){return {label,sub,btn:onOff(ADM[k]),act:()=>{ADM[k]=ADM[k]?0:1;if(after)after(ADM[k]);toast(label+': '+(ADM[k]?'включено':'выключено'));},reopen:back};}
function admPanel(){if(player.inside&&false)return;openPanel('Админ-панель','Секретное меню. Выбери раздел',[
  {label:'Я и сила',sub:'бессмертие, полёт, супер-прыжок, бег, деньги, оружие',btn:'Открыть',act:admMe},
  {label:'Машины',sub:'спавн любой машины, турбо, неубиваемая, летающая, перекраска',btn:'Открыть',act:admCars},
  {label:'Люди',sub:'прохожие, толпа, Вороны, полиция, большие головы',btn:'Открыть',act:admPeople},
  {label:'Мир',sub:'трамплины, дождь из машин, луна, замедление, полиция',btn:'Открыть',act:admWorld},
  {label:'Телепорт',sub:'мгновенно в любое место города',btn:'Открыть',act:admTp}]);}
function admMe(){openPanel('Админ: я и сила','',[
  admTog('god','Бессмертие','тебя нельзя ранить',admMe,v=>{if(v)player.hp=100;}),
  admTog('fly','Полёт','W — лететь куда смотришь, Пробел/ПРЫЖОК — вверх, Z — вниз',admMe,v=>{if(!v)player.vy=0;}),
  admTog('sj','Супер-прыжок','прыжок в 3 раза выше',admMe),
  admTog('fast','Супер-бег','бегаешь в 2 раза быстрее',admMe),
  admTog('inf','Бесконечные патроны','стреляй сколько хочешь',admMe),
  {label:'+ $10 000',sub:'деньги на счёт',btn:'Дать',act:()=>{give(10000);sfx.cash();toast('+$10 000!');},reopen:admMe},
  {label:'Всё оружие',sub:'пистолет, автомат, дробовик и 999 патронов',btn:'Дать',act:()=>{for(const w of WORDER){player.weapons[w]=1;if(w!=='fists')player.ammo[w]=999;}sfx.ok();toast('Всё оружие выдано!');},reopen:admMe},
  {label:'Броня и здоровье',sub:'полное здоровье и бронежилет',btn:'Дать',act:()=>{player.hp=100;player.armor=100;sfx.ok();toast('Здоровье и броня полные!');},reopen:admMe},
  {label:'Назад',sub:'',btn:'‹',act:admPanel}]);}
const ADM_CARS=['sedan','taxi','sport','pickup','van','police','truck','bus','moto','scooter'];
function admSpawnCar(t){if(player.inside){toast('Выйди на улицу');return;}const F=admFront(t==='bus'||t==='truck'?10:7);const c=addCar(t,null,F.x,F.z,F.h,'parked');c.y=null;c.admin=true;sfx.ok();toast('Появился '+c.T.name+'!');}
function admCars(){const it=ADM_CARS.map(t=>({label:'Спавн: '+CT[t].name,sub:'появится перед тобой',btn:'Создать',act:()=>{closePanel();admSpawnCar(t);}}));
  it.push(admTog('turbo','Турбо','машина в 2 раза быстрее',admCars),admTog('carGod','Неубиваемая машина','не мнётся и не горит',admCars),admTog('carFly','Летающая машина','держи РУЧНИК или Пробел — машина взлетает, в воздухе ГАЗ тоже поднимает',admCars),
   {label:'Починить машину',sub:'убрать дым и огонь',btn:'Починить',act:()=>{const c=player.car||player.lastCar;if(c&&!c.burnt){c.dmg=0;sfx.ok();toast('Мотор как новый!');}else toast('Сядь в машину');},reopen:admCars},
   {label:'Перекрасить машину',sub:'случайный цвет',btn:'Красить',act:()=>{const c=player.car;if(!c){toast('Сядь в машину');return;}const old=PMat(c.col);const nc=pick(CARCOL);c.col=nc[0];c.colName=nc[1];const nm=PMat(nc[0]);c.g.traverse(m=>{if(m.isMesh&&m.material===old)m.material=nm;});sfx.ok();},reopen:admCars},
   {label:'Взорвать машину рядом',sub:'ближайшую чужую машину',btn:'Бум!',act:()=>{let b=null,bd=40;for(const c of cars){if(c===player.car||c.burnt)continue;const d=d2(c.g.position,ppos);if(d<bd){bd=d;b=c;}}if(b){closePanel();burnCar(b);}else toast('Рядом нет машин');}},
   {label:'Назад',sub:'',btn:'‹',act:admPanel});openPanel('Админ: машины','',it);}
function admPeople(){const sp1=(fn,n)=>()=>{if(player.inside){toast('Выйди на улицу');return;}closePanel();for(let k=0;k<n;k++){const F=admFront(5+k*0.6);fn(F.x+rnd(-2,2),F.z+rnd(-2,2));}};
  openPanel('Админ: люди','',[
  {label:'Прохожий',sub:'появится перед тобой',btn:'Создать',act:sp1((x,z)=>{const p=addPerson('ped',randLook(),x,z);},1)},
  {label:'Толпа',sub:'10 прохожих сразу',btn:'Создать',act:sp1((x,z)=>{addPerson('ped',randLook(),x,z);},10)},
  {label:'Ворон-бандит',sub:'нападёт на тебя!',btn:'Создать',act:sp1((x,z)=>{const e=addPerson('enemy',NPC.crow,x,z);e.hp=e.max=45;e.dmg=4;e.aggroR=40;},1)},
  {label:'Банда Воронов',sub:'5 бандитов',btn:'Создать',act:sp1((x,z)=>{const e=addPerson('enemy',NPC.crow,x,z);e.hp=e.max=45;e.dmg=4;e.aggroR=40;},5)},
  {label:'Друзья-Ящерицы',sub:'Бинго и Дэн пойдут за тобой',btn:'Позвать',act:()=>{closePanel();try{ensureDuo();toast('Бинго и Дэн с тобой!');}catch(e){}}},
  {label:'Полиция',sub:'+1 звезда розыска',btn:'Позвать',act:()=>{closePanel();const o=ADM.noCops;ADM.noCops=0;report(1,ppos.clone(),player.car,null);ADM.noCops=o;}},
  admTog('big','Большие головы','у всех огромные головы',admPeople,v=>{for(const p of [...people,player])p.g.userData.headG.scale.setScalar(v?1.9:1);}),
  {label:'Убрать всех прохожих',sub:'город пустеет',btn:'Убрать',act:()=>{for(const p of [...people])if(p.kind==='ped')removePerson(p);toast('Улицы пусты');},reopen:admPeople},
  {label:'Назад',sub:'',btn:'‹',act:admPanel}]);}
function admWorld(){openPanel('Админ: мир','',[
  {label:'Трамплин',sub:'появится перед тобой',btn:'Создать',act:()=>{if(player.inside){toast('Выйди на улицу');return;}closePanel();const F=admFront(9);const r={x:F.x,z:F.z,h:F.h,len:10,w:6,top:3};RAMPS.push(r);buildRamp(r);sfx.ok();toast('Трамплин готов! Разгоняйся!');}},
  {label:'Мега-трамплин',sub:'огромный, лететь далеко',btn:'Создать',act:()=>{if(player.inside){toast('Выйди на улицу');return;}closePanel();const F=admFront(12);const r={x:F.x,z:F.z,h:F.h,len:16,w:8,top:7};RAMPS.push(r);buildRamp(r);sfx.ok();}},
  {label:'Дождь из машин',sub:'машины падают с неба',btn:'Начать',act:()=>{if(player.inside){toast('Выйди на улицу');return;}closePanel();for(let k=0;k<6;k++){const x=ppos.x+rnd(-14,14),z=ppos.z+rnd(-14,14);const c=addCar(pick(['sedan','taxi','sport','pickup','van']),null,x,z,rnd(0,6.28),'parked');c.y=surfY(x,z)+16+k*5;c.vy=-0.1;c.p=0;c.r=0;c.wpv=rnd(-1.5,1.5);c.wr=rnd(-1.5,1.5);c.air=0;}}},
  {label:'Подбросить машины',sub:'все машины рядом подлетят',btn:'Вверх!',act:()=>{closePanel();for(const c of cars){if(d2(c.g.position,ppos)>45||c===player.car)continue;if(c.y==null){c.y=surfY(c.g.position.x,c.g.position.z)+SUS_RIDE;c.p=0;c.r=0;}c.vy=rnd(9,15);c.wpv=rnd(-1.5,1.5);c.wr=rnd(-2,2);}shake=0.3;}},
  admTog('moon','Луна','слабая гравитация: всё летает дольше',admWorld),
  admTog('slow','Замедление','всё как в кино, медленно',admWorld),
  admTog('noCops','Без полиции','полиция тебя не ищет',admWorld,v=>{if(v)clearWanted('Розыск снят');}),
  {label:'Снять розыск',sub:'убрать звёзды',btn:'Снять',act:()=>clearWanted('Розыск снят'),reopen:admWorld},
  {label:'Спрятать экран',sub:'убрать деньги и карту для скриншотов',btn:'Скрыть',act:()=>{closePanel();$('hud').classList.toggle('hide');}},
  {label:'Назад',sub:'',btn:'‹',act:admPanel}]);}
function admTp(){const it=SPEC.map(s=>({label:s.name,sub:'',btn:'Туда',act:()=>admGo(s.door.x,s.door.z+(s.yard?4:2.5))}));
  it.push({label:'Хижина Жабы в лесу',sub:'',btn:'Туда',act:()=>admGo(CABIN.x+8,CABIN.z+8)},{label:'Трамплин на холме',sub:'',btn:'Туда',act:()=>{const r=RAMPS[6];admGo(r.x-Math.sin(r.h)*30,r.z-Math.cos(r.h)*30);}},
   {label:'К цели (метка)',sub:'',btn:'Туда',act:()=>{if(target)admGo(target.x+2,target.z+2);else toast('Нет цели');}},{label:'Назад',sub:'',btn:'‹',act:admPanel});
  openPanel('Админ: телепорт','Куда переместиться?',it);}
function admGo(x,z){closePanel();if(player.inside&&!player.car){player.inside=null;}const c=player.car;if(c){c.g.position.set(x,0,z);c.y=null;c.vx=c.vz=0;c.speed=0;}ppos.set(x,surfY(x,z),z);player.vy=0;fade(1);setTimeout(()=>fade(0),250);toast('Телепорт!');}
function buy(price){if(player.money<price){toast('Не хватает денег');sfx.bad();return false;}give(-price);sfx.cash();return true;}
function openGuns(){const it=[];
  for(const k of ['pistol','smg','shotgun','grenade']){const w=WEAP[k];if(!player.weapons[k])it.push({label:w.name,sub:`$${w.price} · ${w.pack} ${k==='grenade'?'штук':'патронов в комплекте'}`,btn:'Купить',act:()=>{if(buy(w.price)){player.weapons[k]=1;player.ammo[k]=(player.ammo[k]||0)+w.pack;player.cur=k;toast(`Куплено: ${w.name}`);}},reopen:openGuns});
    else it.push({label:k==='grenade'?'Ещё гранаты':`Патроны: ${w.name}`,sub:`$${w.ap} · +${w.pack} (сейчас ${player.ammo[k]})`,btn:'Купить',act:()=>{if(buy(w.ap)){player.ammo[k]=(player.ammo[k]||0)+w.pack;}},reopen:openGuns});}
  it.push({label:'Бронежилет',sub:`$400 · защищает от пуль (сейчас ${Math.round(player.armor)})`,btn:'Купить',dis:player.armor>=100,act:()=>{if(buy(400))player.armor=100;},reopen:openGuns});
  openPanel('Пушки Пита',`У тебя $${player.money}. Пит: «Выбирай, только без глупостей в моём магазине».`,it);}
function openClothes(){const it=OUTFITS.map((o,i)=>({col:o.shirt,label:o.name[0].toUpperCase()+o.name.slice(1),sub:player.outfit===i?'Надето сейчас':player.nextOutfit===i?'Выбрано: держи кнопку смены одежды 5 секунд':player.owned.includes(i)?'Уже куплено':`$${o.price}`,btn:player.outfit===i?'Надето':player.owned.includes(i)?'Выбрать':'Купить',dis:player.outfit===i,
  act:()=>{if(!player.owned.includes(i)){if(!buy(o.price))return;player.owned.push(i);}player.nextOutfit=i;toast(isTouch?'Зажми кнопку ОДЕЖДА на 5 секунд, чтобы переодеться':'Зажми C на 5 секунд, чтобы переодеться');},reopen:openClothes}));
  openPanel('Модный Енот',`У тебя $${player.money}. Выбери одежду, потом зажми ${isTouch?'кнопку ОДЕЖДА':'C'} на 5 секунд. Полиция ищет человека в той одежде, в которой его видели.`,it);}
function setOutfit(i){player.outfit=i;BARB.redo();}
function openHome(h){h=h||'home';openPanel(HOUSE.NM[h],'Здесь можно сохраниться и отдохнуть.',[
  {label:'Сохранить игру',sub:mission?'Нельзя во время задания':'Прогресс, деньги, оружие и одежда',btn:'Сохранить',dis:!!mission,act:()=>{saveGame();closePanel();}},
  {label:'Поспать',sub:'До утра: здоровье, силы и рост мышц',btn:'Поспать',act:()=>{closePanel();FIT.sleep();}},
  {label:'Мебель',sub:'Кровати, диваны, телевизоры, аквариум и другое',btn:'Выбрать',dis:!!mission,act:()=>HOUSE.shop(h)},
  {label:'Тело Макса',sub:'Сила, выносливость, мышцы и жир',btn:'Посмотреть',act:()=>FIT.body()}]);}

// ---------- SAVE ----------
const SKEY='goryachaya-dostavka-save-v1';
function saveGame(silent){const d={v:1,story:save.story,free:!!save.free,side:save.side||{},cars:save.cars||[],stats:save.stats,money:player.money,hp:player.hp,armor:player.armor,weapons:player.weapons,ammo:player.ammo,cur:player.cur,outfit:player.outfit,owned:player.owned,jewels:player.jewels||0,fit:Object.assign({},FIT.F),biz:Object.assign({},BIZ.B),house:HOUSE.S,look:BARB.L,toys:PARKF.toys,craft:CRAFT.O,dog:PET.D,t:Date.now()};
  try{GAME_STORE.setItem(SKEY,JSON.stringify(d));if(!silent)toast('Игра сохранена!');else toast('Автосохранение');}catch(e){toast('Браузер не дал сохранить игру');}}
function loadData(){try{const d=JSON.parse(GAME_STORE.getItem(SKEY));return d&&d.v===1?d:null;}catch(e){return null;}}

// ---------- RESPAWN ----------
let busyRespawn=false;
async function respawn(kind){if(busyRespawn)return;busyRespawn=true;if(kind!=='hosp'&&!player.car){animOld(player.g,0,0,false,false);poseHandsUp(player.g,0);for(const p of people)if(p.kind==='cop'&&!p.ko){face(p,ppos.x,ppos.z);p.aimT=now+3;}}failMission(kind==='hosp'?'Макс потерял сознание':'Макса поймала полиция');
  sfx.bad();big(kind==='hosp'?'Ты в отключке':'АРЕСТОВАН!',kind==='hosp'?'Врачи уже едут…':'Руки вверх! Полиция забирает часть денег…',2.6);
  await waitReal(1.6);fade(1);await waitReal(0.8);
  if(player.car)exitCar();player.anim=null;engineStop();const lost=Math.min(player.money,kind==='hosp'?100:Math.round(player.money*0.1)+50);give(-lost);
  clearWanted();for(const p of [...people])if(p.kind==='cop')removePerson(p);for(const c of [...cars])if(c.type==='police'&&(c.ai==='police'||c.retire))removeCar(c);
  player.inside=null;const d=doorOf(kind==='hosp'?'hosp':'police');ppos.set(d.x,0,d.z+2);player.yaw=0;player.g.rotation.set(0,0,0);player.hp=100;player.bustT=0;player.vy=0;
  allies.forEach((a,i)=>{a.inCar=false;a.g.visible=true;a.g.position.set(d.x-2+i*2,0,d.z+4);});
  fade(0);toast(lost?`Потеряно $${lost}`:'Ты снова в строю');busyRespawn=false;}

// ---------- STORY ----------
function ensureAllies(){if(allies.length)return;const pk={x:PARK.x,z:PARK.z+7};[['bingo',-1.5],['red',0],['den',1.5]].forEach(([w,o],i)=>{const near=d2(ppos,pk)>40?ppos:pk;const a=addPerson('ally',NPC[w],near.x+o*1.5,near.z+2);a.who=w;a.slot=Math.PI+(i-1)*0.9;a.hp=a.max=150;a.keep=true;cut.cast[w]=a;allies.push(a);});}
function removeAllies(){allies.forEach(removePerson);allies=[];}
function ensureScooter(){const P=doorOf('pizza');let sc=cars.find(c=>c.T.bike&&c.story);if(sc&&d2(sc.g.position,P)>40&&player.car!==sc){removeCar(sc);sc=null;}
  if(!sc){const K=kerb('pizza',5);sc=addCar('scooter',0,K.p.x,K.p.z,K.h,'parked');sc.story=true;}return sc;}
function walkIn(p,x,z,spd,fx,fz){p.cutGo={x,z,spd:spd||3,face:fx!=null?{x:fx,z:fz}:null};}
const arrived=(...ps)=>()=>ps.every(p=>!p||!p.cutGo);
function ambushPlan(){const c=player.car;if(!c||Math.abs(c.speed)<3)return null;const P=c.g.position;const F=roadProj(P);if(d2(F.pt,P)>7)return null;
  const A=nodeP(F.a),B=nodeP(F.b);const fx=Math.sin(c.heading),fz=Math.cos(c.heading);const n=((B.x-A.x)*fx+(B.z-A.z)*fz)>0?F.b:F.a;const NP=nodeP(n);const d=d2(NP,P);if(d<28||d>55)return null;
  const rl=Math.hypot(NP.x-P.x,NP.z-P.z)||1,rdx=(NP.x-P.x)/rl,rdz=(NP.z-P.z)/rl;
  // боковая улица: оттуда вылетит фургон
  const sides=nbrs(n).map(m=>{const e=nodeP(m).sub(NP),l=Math.hypot(e.x,e.z)||1;return [e.x/l,e.z/l,l];}).filter(([x,z,l])=>l>26&&Math.abs(x*rdx+z*rdz)<.75);if(!sides.length)return null;const [sx,sz,sl]=pick(sides);
  const rx=sz,rz=-sx,o=1.9;const v=Math.abs(c.speed),stopD=Math.min(d-8,v*v/48+12),far=Math.min(44,sl-3);const start=new V3(NP.x+sx*far+rx*o,0,NP.z+sz*far+rz*o),mid=new V3(NP.x+sx*8+rx*o,0,NP.z+sz*8+rz*o),corner=new V3(NP.x-rdx*3+sx*1.2,0,NP.z-rdz*3+sz*1.2),stop=new V3(P.x+rdx*stopD+sx,0,P.z+rdz*stopD+sz);
  return {start,pts:[mid,corner,stop],stop,NP,sx,sz,rdx,rdz};}
let baseCovers=null;
function baseCoverSetup(){if(baseCovers)return;const cx=SP.base.px,cz=SP.base.pz;const keep=covers;covers=[];
  for(const [x,z] of CRATES)covers.push({x:cx+x,z:cz+z,r:1.35});
  addCover(cx-8,cz+21.5,1.3,'barrel');addCover(cx+9,cz+22,1.3,'barrel');addCover(cx-17,cz+7,1.6,'block');addCover(cx+18,cz+6,1.6,'block');addCover(cx-3,cz+9,1.3,'barrel');addCover(cx+12,cz+1,1.6,'block');addCover(cx-11,cz+0.5,1.6,'block');
  baseCovers=covers;covers=keep;}
const STORY=[
{name:'Горячая пицца',run:async m=>{
  const I=INT.pizza,o=I.o;
  if(player.inside!=='pizza')await enterGoal('pizza','Иди на работу в пиццерию «Пицца Пепе»');
  placeInside('pizza',o.x+0.6,o.z-1.6,o.x,o.z-4.6);
  const pepe=I.clerk;cut.cast.pepe=pepe;const ph=pepe.home||pepe.g.position.clone();walkOut(pepe,kitchenDoor(),ph.x,ph.z,2.6,ppos.x,ppos.z);carry(pepe,pizzaStack(4));m.cleanup.push(()=>{carry(pepe,null);carry(player,null);});
  const sc=ensureScooter();
  await cutscene([
   {cam:[o.x+2.6,1.9,o.z-1.2,o.x-1.6,1.45,o.z-6],snap:1,until:arrived(pepe),max:4},
   {who:'pepe',t:'Макс! Наконец-то! У нас срочный заказ: четыре большие пиццы.'},
   {who:'max',t:'Куда везти, синьор Пепе?'},
   {cam:[o.x-2.5,2,o.z-1,o.x,1.8,o.z-4.6],who:'pepe',t:'В порт, на старый склад. Там живёт какой-то Жаба. Говорят, он очень не любит ждать.'},
   {do:()=>{const b=carry(pepe,null);carry(player,pizzaStack(4));noise(.06,900,.08);},who:'max',t:'Жаба? Смешное имя. Уже лечу!'},
  ]);
  setTarget(SP.pizza.door);objective('Выйди на улицу через дверь');
  await until(()=>!player.inside);
  setTarget(sc.g.position);objective('Садись на скутер с пиццей: подойди к нему и нажми E');
  await until(()=>player.car===sc);
  const B=doorOf('base');deadline(170,'Пицца остыла, Жаба очень зол.');
  await goTo(B,'Отвези пиццу на склад в порту. Быстрее, пока горячая! Голубая линия покажет дорогу.',{r:7});
  clearDeadline();
  const y={x:B.x,z:SP.base.pz+2.5},GT=baseDoor();placePlayer(y.x,y.z+6,y.x,y.z);carry(player,pizzaStack(4));m.cleanup.push(()=>carry(player,null));
  const toad=actor(NPC.toad,y.x,y.z-9,y.x,y.z+6);toad.g.scale.setScalar(1.25);const c1=actor(NPC.crow,y.x-1.5,y.z-10,y.x,y.z+6),c2=actor(NPC.crow,y.x+1.5,y.z-10,y.x,y.z+6);
  walkOut(c1,GT,y.x-2.3,y.z+.6,3.2,y.x,y.z+6,0);walkOut(c2,GT,y.x+2.3,y.z+.6,3.2,y.x,y.z+6,1);walkOut(toad,GT,y.x,y.z+1.6,2.6,y.x,y.z+6,1.6);carry(c2,parcel());face(player,y.x,y.z);
  cut.cast.toad=toad;cut.cast.crow=c1;m.cleanup.push(()=>{[toad,c1,c2].forEach(removePerson);});
  await cutscene([
   {cam:[y.x+3.6,1.5,y.z+4.5,y.x,1.7,y.z-5],snap:1,until:arrived(toad,c1,c2),max:5.5},
   {who:'toad',t:'Ква-ха-ха! Пицца приехала. А ты быстрый, курьер.'},
   {cam:[y.x-2,2,y.z+9.5,y.x,1.7,y.z+6],who:'max',t:'С вас сорок монет, пожалуйста.'},
   {cam:[y.x+1.5,2.4,y.z+3.5,y.x,2.1,y.z-1],who:'toad',t:'Бабок не будет. Будет работа. Видишь эту коробку? Это моя особая посылка.'},
   {do:()=>{const b=c2.g.userData.carry;carry(c2,pizzaStack(4));carry(player,b?parcel():null);noise(.06,500,.1);},who:'crow',t:'Шеф, а вдруг он свалит?'},
   {cam:[y.x+1.5,2.4,y.z+3.5,y.x,2.1,y.z-1],who:'toad',t:'Не сбежит. Прошлый курьер сбежал. Теперь он кормит рыб на дне порта.'},
   {who:'toad',t:'Отвезёшь посылку Гене Скользкому в Солнечный квартал. И чтобы ни один мент тебя не заметил!'},
   {cam:[y.x+2,1.9,y.z+9,y.x,1.7,y.z+6],who:'max',t:'Во что я, нахрен, ввязался…'},
  ]);
}},
{name:'Подозрительная посылка',run:async m=>{
  const dest=LAX.proj(GENA).pt.clone();m.noCrime=true;
  deadline(240,'Посылка не доставлена вовремя.');
  m.watch=()=>{if(W.level>=2)failMission('Полиция заметила посылку!');};
  const d0=Math.max(150,d2(WP,dest));
  if(!player.car){const sc=cars.find(c=>c.T.bike&&c.story);if(sc&&d2(sc.g.position,ppos)<60){setTarget(sc.g.position);objective('Садись на скутер: подойди и нажми E');await until(()=>!!player.car);}}
  setTarget(dest);objective('Отвези посылку Жабы Гене Скользкому в Солнечный квартал. Не нарушай правила!');
  let plan=null;await until(()=>{if(player.inside)return false;const dd=d2(ppos,dest);if(dd<d0*0.62||dd<45){plan=ambushPlan();if(plan)return true;}return dd<d0*0.4||dd<35;});
  clearDeadline();m.watch=null;
  for(const c of [...cars])if(c.ai==='traffic'&&d2(c.g.position,ppos)<70)removeCar(c);
  const pc=player.car;const h0=pc?pc.heading:player.g.rotation.y;
  if(!plan){const F=roadProj(ppos);const A=nodeP(F.a),B2=nodeP(F.b);let dx=B2.x-A.x,dz=B2.z-A.z;{const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;}const run=q=>{let l=0;while(l<45&&LAX.flatD(F.pt.x+dx*q*(l+3),F.pt.z+dz*q*(l+3))<-1)l+=3;return l;},ra=run(1),rb=run(-1);if(rb>ra){dx=-dx;dz=-dz;}const sl=Math.max(14,ra,rb);
    const st=new V3(F.pt.x+dx*sl-dz*1.9,0,F.pt.z+dz*sl+dx*1.9);const tx=ppos.x-F.pt.x,tz=ppos.z-F.pt.z,tl=Math.hypot(tx,tz)||1;const stop=new V3(F.pt.x+dx*7+tx/tl*2.5,0,F.pt.z+dz*7+tz/tl*2.5);
    plan={start:st,pts:[stop],stop,sx:-dz,sz:dx,rdx:-dx,rdz:-dz};}
  const van=addCar('van',3,plan.start.x,plan.start.z,Math.atan2(plan.pts[0].x-plan.start.x,plan.pts[0].z-plan.start.z),'parked');van.lizard=true;van.home=true;
  scriptCar(van,plan.pts,17,()=>{van.ai='parked';honk(van.g.position);});
  const b=actor(NPC.bingo,0,-999,0,0),r=actor(NPC.red,0,-999,0,0),dn=actor(NPC.den,0,-999,0,0);[b,r,dn].forEach(a=>a.g.visible=false);
  Object.assign(cut.cast,{bingo:b,red:r,den:dn});
  let ok=false;m.cleanup.push(()=>{if(!ok){[b,r,dn].forEach(removePerson);removeCar(van);}});
  let P=ppos.clone(),fx=Math.sin(h0),fz=Math.cos(h0),sx=Math.cos(h0),sz=-Math.sin(h0);
  const vanCam=()=>{const V=van.g.position,C=player.car?player.car.g.position:ppos;return [C.x-plan.rdx*7-plan.sx*2.5,3.6,C.z-plan.rdz*7-plan.sz*2.5,V.x,1.2,V.z];};
  const maxCam=()=>{const C=player.car?player.car.g.position:ppos;return [C.x-fx*7+sx*4,2.6,C.z-fz*7+sz*4,C.x+fx*6,1.2,C.z+fz*6];};
  await cutscene([
   {cam:vanCam,snap:1,wait:0.6},
   {cam:vanCam,until:()=>van.ai==='parked'||d2(van.g.position,plan.stop)<2.5,max:7},
   {do:()=>{shake=0.2;noise(.4,2400,.12);},cam:maxCam,until:()=>!player.car||Math.abs(player.car.speed)<0.6,max:3},
   {do:()=>{const C=player.car?player.car.g.position:ppos;P=C.clone();P.y=0;const V=van.g.position;let ddx=V.x-P.x,ddz=V.z-P.z;const dl=Math.hypot(ddx,ddz)||1;fx=ddx/dl;fz=ddz/dl;sx=fz;sz=-fx;
     const vh=van.heading,vrx=Math.cos(vh),vrz=-Math.sin(vh),vfx=Math.sin(vh),vfz=Math.cos(vh);
     const pl=[[b,V.x+vrx*1.7+vfx*0.8,V.z+vrz*1.7+vfz*0.8,0],[r,V.x-vfx*2.9,V.z-vfz*2.9,2.4],[dn,V.x-vrx*1.7+vfx*0.2,V.z-vrz*1.7+vfz*0.2,-2.4]];
     carDoorOpen(van);const dd=clamp(dl*0.45,2.6,3.6);pl.forEach(([a,x,z,o])=>{a.g.position.set(x,0,z);pushOut(a.g.position,0.4);a.g.visible=true;walkIn(a,P.x+fx*dd+sx*o,P.z+fz*dd+sz*o,3.4,P.x,P.z);});clunk();},
    cam:()=>[P.x-fx*4+sx*3,2.4,P.z-fz*4+sz*3,P.x+fx*7,1.4,P.z+fz*7],snap:1,until:arrived(b,r,dn),max:7},
   {do:()=>{if(player.car)exitCar(true);},wait:0.9},
   {do:()=>{face(player,b.g.position.x,b.g.position.z);}},
  ]);
  const cam=(dx,dy,dz,lx,lz)=>[P.x+fx*dz+sx*dx,dy,P.z+fz*dz+sz*dx,P.x+fx*lz+sx*lx,1.5,P.z+fz*lz+sz*lx];
  await cutscene([
   {cam:cam(6,3,-4,0,4),snap:1,who:'bingo',t:'Стоять, бляха! Приехали, курьер. Вылезай!'},
   {cam:cam(-4,2.2,2,2.4,6.5),who:'den',t:'Гони бабки и скутер, фраер. Это наш район!'},
   {cam:cam(2.5,2,4,0,0),who:'max',t:'Полегче, пацаны! Скутер не мой, и бабки не мои. Я просто пиццу вожу.'},
   {cam:cam(4.5,2.2,2,-2.4,6.5),who:'red',t:'А это чё за коробка у тебя? Посылка Воронов?'},
   {cam:cam(2.5,2,4,0,0),who:'max',t:'Да. Жаба заставляет меня возить эту хрень. Сказал, если откажусь, его Вороны меня закопают.'},
   {cam:cam(-3,2.2,2,0,6),who:'bingo',t:'Жаба… Эта зелёная мразь и нам жить не даёт.'},
   {cam:cam(-4,2.2,2,2.4,6.5),who:'den',t:'Его Вороны подмяли весь порт и кошмарят весь город.'},
   {cam:cam(-3,2.2,2,0,6),who:'bingo',t:'Ладно, братан, извини за наезд. Я Бинго, это Рыжий и Дэн. Мы банда Ящериц.'},
   {who:'bingo',t:'Давай вместе вышвырнем Воронов нахрен из города.'},
   {cam:cam(2.5,2,4,0,0),who:'max',t:'Я в деле! Только у них стволы, а у меня, бляха, пицца.'},
   {cam:cam(4.5,2.2,2,-2.4,6.5),who:'red',t:'Значит, нужны бабки на стволы. Я знаю один магазин… Продукты «Ромашка». Касса там всегда полная.'},
   {cam:cam(6,3,-4,0,4),who:'bingo',t:'Решено. К Гене не поедем. Садись в наш фургон, поехали!'},
  ]);
  ok=true;[[b,'bingo'],[r,'red'],[dn,'den']].forEach(([a,w],i)=>{a.kind='ally';a.who=w;a.slot=Math.PI+(i-1)*0.9;a.hp=a.max=150;a.keep=true;allies.push(a);});
}},
{name:'Касса «Ромашки»',run:async m=>{
  ensureAllies();const S=doorOf('shop1');const I=INT.shop1;m.robSpot=true;
  await goTo(S,'Едь с бандой к магазину «Ромашка». Можно взять фургон Ящериц или любую машину (E)',{r:6});
  if(player.car)exitCar(true);allies.forEach((a,i)=>{if(a.inCar){a.inCar=false;a.g.visible=true;a.g.position.set(ppos.x+rnd(-1,1),0,ppos.z+rnd(-1,1));pushOut(a.g.position,0.4);}walkIn(a,S.x-3+i*3,S.z+3,2.6,S.x,S.z);});
  await cutscene([
   {cam:[S.x+4.5,1.9,S.z+6.5,S.x,1.5,S.z+1.5],snap:1,do:()=>{player.anim=null;player.cutGo={x:S.x,z:S.z+1.8,spd:3,face:{x:S.x,z:S.z}};},until:()=>arrived(...allies)()&&!player.cutGo,max:5},
   {who:'bingo',t:'Макс, заходи и требуй кассу. Мы постоим на шухере!'},
   {who:'max',t:'Ладно… Только быстро!'},
  ]);
  await enterGoal('shop1','Зайди в магазин «Ромашка»');
  setTarget(I.spot);objective('Подойди к кассиру и пригрози ему!');
  await until(()=>d2(ppos,I.spot)<2.5);
  bark('max','Это ограбление! Бабки в пакет, живо!');I.clerk.scared=true;m.cleanup.push(()=>I.clerk.scared=false);
  const t0=now;until(()=>now>t0+2.6).then(()=>bark('cashier','Ой-ой-ой! Берите всё, только не трогайте мои булочки!')).catch(()=>{});
  await holdAt(I.spot,6,'Кассир складывает деньги в пакет… не отходи!');
  give(1500);sfx.cash();toast('+$1500');bark('cashier','Алло, полиция! Нас грабят!');
  report(2,S.clone(),crimeCar(S),++crimeSeq);W.state='chase';W.level=Math.max(W.level,2);
  setTarget(S);objective('Выбегай на улицу, полиция уже едет!');
  await until(()=>!player.inside);setTarget(null);objective(isTouch?'Оторвись от полиции! Спрячься, смени машину или переоденься (держи ОДЕЖДА 5 секунд).':'Оторвись от полиции! Спрячься, смени машину или переоденься (держи C 5 секунд).');
  await until(()=>W.level===0);
  if(player.car)exitCar(true);
  allies.forEach((a,i)=>{if(a.inCar||d2(a.g.position,ppos)>15){a.inCar=false;a.g.visible=true;a.g.position.set(ppos.x+Math.sin(i*2.1)*6,0,ppos.z+Math.cos(i*2.1)*6);pushOut(a.g.position,0.4);}const tx=ppos.x+Math.sin(i*2.1)*2.4,tz=ppos.z+Math.cos(i*2.1)*2.4;walkIn(a,tx,tz,4.5,ppos.x,ppos.z);});
  await cutscene([
   {cam:[ppos.x+5,3,ppos.z+5,ppos.x,1.5,ppos.z],snap:1,until:arrived(...allies),max:4},
   {who:'den',t:'Фух, бляха! Кажись, оторвались!'},
   {who:'bingo',t:'Полтора куска! На стволы хватит.'},
   {who:'red',t:'Едем к Питу. Он толкает стволы и не задаёт лишних вопросов.'},
  ]);
}},
{name:'Пушки Пита',run:async m=>{
  ensureAllies();const S=doorOf('guns');const I=INT.guns,o=I.o;
  await goTo(S,'Едь в оружейный магазин «Пушки Пита»',{r:6});
  await enterGoal('guns','Заходи в «Пушки Пита»');
  placeInside('guns',o.x+0.6,o.z-2.6,o.x,o.z-5.4);
  allies.forEach((a,i)=>{a.inCar=false;a.g.visible=true;a.g.position.set(o.x+(i-1)*.95,0,o.z+9.6+i*.7);a.cutGo={x:o.x+(i-1)*.95,z:o.z+6.4,spd:3.6,full:1,next:{x:o.x-2.6+i*1.35,z:o.z-.6+(i&1)*.5,spd:3.6,full:1}};});
  const pit=I.clerk;cut.cast.pit=pit;const ph=pit.home||pit.g.position.clone();pit.g.position.set(ph.x+2.6,0,ph.z-0.8);walkIn(pit,ph.x,ph.z,2,ppos.x,ppos.z);
  await cutscene([
   {cam:[o.x+3.4,1.7,o.z-1.5,o.x-.4,1.35,o.z+6],snap:1,until:()=>arrived(pit,...allies)(),max:4.5},
   {who:'pit',t:'О, новые рожи. Чё надо, пацаны?'},
   {who:'max',t:'Нам нужны стволы. Идём мочить Воронов.'},
   {cam:[o.x+1.5,2,o.z-2.2,o.x,1.9,o.z-5.4],who:'pit',t:'Против Жабы? Тогда вам скидка! Держите стволы и автомат.'},
   {do:()=>{clunk();give(-1200);player.weapons.pistol=1;player.weapons.smg=1;player.ammo.pistol+=60;player.ammo.smg+=150;player.cur='pistol';}},
   {cam:[o.x-5,2.2,o.z+3,o.x-1,1.6,o.z+0.5],who:'bingo',t:'Ну всё, Жаба. Тебе хана. Мы идём за тобой.'},
   {who:'den',t:'Только осторожно. Эти твари просто так не сдадутся.'},
  ]);
  toast(isTouch?'Кнопка ОРУЖИЕ меняет пистолет и автомат. ОГОНЬ — стрелять':'Оружие: 1 — кулаки, 2 — пистолет, 3 — автомат. ЛКМ — стрелять');
}},
{name:'Гнездо Воронов',run:async m=>{
  ensureAllies();const B=doorOf('base');const cx=SP.base.px,cz=SP.base.pz;
  await goTo(B,'Едь к Гнезду Воронов в порту. Пора покончить с Жабой!',{r:16});
  baseCoverSetup();covers=baseCovers.slice();m.cleanup.push(()=>{covers=[];});m.noCops=true;m.noCrime=true;clearWanted();
  const en=[];m.cleanup.push(()=>en.forEach(removePerson));
  const crow=(x,z,hp)=>{const e=addPerson('enemy',NPC.crow,x,z);e.hp=e.max=hp||45;e.dmg=4;e.mission=true;e.keep=true;e.aggroR=40;e.useCover=true;e.nade=Math.random()<0.25;en.push(e);return e;};
  const red=allies.find(a=>a.who==='red');if(red)red.invuln=true;
  if(player.car){exitCar(true);}
  // wave 1: crows run out of the warehouse
  const w1=[];for(let k=0;k<4;k++){const e=crow(cx-3+k*1.8,cz-9);w1.push(e);}
  const toad=actor(NPC.toad,cx,cz-9.5,B.x,B.z);toad.g.scale.setScalar(1.3);cut.cast.toad=toad;m.cleanup.push(()=>removePerson(toad));
  const GT=baseDoor();w1.forEach((e,k)=>walkOut(e,GT,cx-9+k*6,cz+rnd(-1,2),5,B.x,B.z,k*.8));walkOut(toad,GT,cx,cz-1,3,B.x,B.z,3);
  await cutscene([
   {cam:[cx+4.5,1.3,cz+5.5,cx,1.7,cz-4],snap:1,until:arrived(toad,...w1),max:5},
   {cam:[cx+3,1.6,cz+3,cx,1.9,cz-1],who:'toad',t:'Опять этот курьер! И Ящерицы с ним! Вороны, мочи их!'},
   {do:()=>walkBack(toad,GT,3.2),cam:()=>[ppos.x-4,2.6,ppos.z+5,ppos.x,1.5,ppos.z-6],who:'bingo',t:'Вперёд, Ящерицы! За Венис-Бич!'},
  ]);
  removePerson(toad);
  toast(isTouch?'Прячься за ящиками и бочками! Вороны тоже прячутся.':'Прячься за ящиками и бочками! Вороны тоже прячутся.');
  const waveObj=(w)=>until(()=>{const left=en.filter(e=>!e.ko).length;objective(`Волна ${w} из 3. Осталось Воронов: ${left}`);const nx=en.find(e=>!e.ko);setTarget(nx?nx.g.position:null);return left===0;});
  w1.forEach(e=>e.aggro=true);big('Волна 1','Вороны прячутся за ящиками',2);
  await waveObj(1);player.hp=100;toast('Волна пройдена! Здоровье восстановлено');
  // wave 2: reinforcements in black vans
  big('Волна 2','Подкрепление Воронов!',2.5);sfx.bad();
  const vans=[];for(const [k,sd] of [[0,-1],[1,1]]){const rp=(d,o)=>{const q=LAX.proj(new V3(cx-d,0,cz+32)).pt;return new V3(q.x,0,q.z+o);},s0=rp(k?96:78,k?-1:1);const v=addCar('van',null,s0.x,s0.z,Math.PI/2,'parked');v.g.traverse(o=>{if(o.material&&o.material.color&&o.material.type==='MeshPhongMaterial'&&o.material!==glassM&&o.material!==chromeM)o.material=PMat('#16161d');});
    vans.push(v);m.cleanup.push(()=>removeCar(v));v.noDmg=true;scriptCar(v,[rp(48,0),rp(k?26:18,0),{x:cx+(k?-11:-2),z:cz+(k?29:27)}],16,()=>{if(v.spawned)return;v.spawned=true;v.ai='parked';for(let q=0;q<2;q++){const e=crow(v.g.position.x+rnd(-2,2),v.g.position.z-2-q);e.aggro=true;}honk(v.g.position);});}
  {const t0=now;await until(()=>vans.every(v=>v.spawned)||now>t0+12);}
  for(const v of vans)if(!v.spawned){v.spawned=true;v.ai='parked';v.path=null;const gx=v.g.position.x,gz=v.g.position.z;const okP=d2(v.g.position,new V3(cx,0,cz))<60;for(let q=0;q<2;q++){const e=crow(okP?gx+rnd(-2,2):cx+rnd(-4,4),okP?gz-2-q:cz+22-q);pushOut(e.g.position,0.4);e.aggro=true;}}
  await sleep(0.5);
  await waveObj(2);player.hp=100;toast('Волна пройдена! Здоровье восстановлено');
  // wave 3: Toad himself
  big('Волна 3','Жаба выходит сам!',2.5);
  const boss=addPerson('enemy',NPC.toad,cx,cz-9.5);boss.g.scale.setScalar(1.3);boss.hp=boss.max=280;boss.boss=true;boss.dmg=6;boss.mission=true;boss.keep=true;boss.range=14;en.push(boss);cut.cast.toad=boss;
  const w3=[];for(let k=0;k<2;k++){const e=crow(cx-4+k*5.2,cz-10,55);w3.push(e);walkOut(e,baseDoor(),cx-6+k*12,cz-1,5,B.x,B.z,k*.8);}
  walkOut(boss,baseDoor(),cx,cz-1,2.8,B.x,B.z,1.7);
  await cutscene([
   {cam:[cx+3.4,1,cz+4.5,cx,2,cz-4],snap:1,until:arrived(boss,...w3),max:5},
   {who:'toad',t:'Вы положили моих Воронов?! Ну всё, твари, теперь я сам вас порву!'},
  ]);
  en.forEach(e=>e.aggro=true);
  await until(()=>{const left=en.filter(e=>!e.ko).length;objective(`Волна 3 из 3. Победи Жабу! ${boss.ko?'':'Здоровье Жабы: '+Math.max(0,Math.round(boss.hp/boss.max*100))+'%'}${left-(boss.ko?0:1)>0?' · Воронов: '+(left-(boss.ko?0:1)):''}`);setTarget(boss.ko?(en.find(e=>!e.ko)||{g:{position:null}}).g.position:boss.g.position);return left===0;});
  if(player.car)exitCar();
  const P=ppos.clone();
  const cen=new V3(cx,0,cz);let fdx=cen.x-P.x,fdz=cen.z-P.z;{const l=Math.hypot(fdx,fdz)||1;fdx/=l;fdz/=l;}const sdx=fdz,sdz=-fdx;
  if(red){red.invuln=false;red.inCar=false;red.g.visible=true;red.g.position.set(P.x+sdx*2,0,P.z+sdz*2);pushOut(red.g.position,0.4);red.kind='actor';red.lie=false;red.ko=false;red.g.rotation.x=0;}
  const others=allies.filter(a=>a!==red);others.forEach((a,i)=>{a.inCar=false;a.g.visible=true;a.kind='actor';a.g.position.set(P.x-sdx*(2+i*1.8)+fdx*0.5,0,P.z-sdz*(2+i*1.8)+fdz*0.5);pushOut(a.g.position,0.4);face(a,P.x,P.z);});
  const bingoA=others.find(a=>a.who==='bingo')||others[0],denA=others.find(a=>a.who==='den')||others[1];
  face(player,cen.x,cen.z);if(red)face(red,P.x,P.z);
  const S=new V3(P.x-fdx*9+sdx*5,0,P.z-fdz*9+sdz*5);pushOut(S,0.5);const sn=actor(NPC.crow,S.x,S.z,P.x,P.z);sn.g.visible=false;cut.cast.crow=sn;m.cleanup.push(()=>removePerson(sn));
  const rp=()=>red?red.g.position:P,hp3=new V3(),RF=()=>{const r=red?red.g.rotation.y:0,h=red?headPos(red,hp3):P;return{hx:h.x,hz:h.z,fx:Math.sin(r),fz:Math.cos(r),sx:Math.cos(r),sz:-Math.sin(r)};},rc=(f,s,y,lf,ls,ly)=>()=>{const q=RF();return[q.hx+q.fx*f+q.sx*s,y,q.hz+q.fz*f+q.sz*s,q.hx+q.fx*lf+q.sx*ls,ly,q.hz+q.fz*lf+q.sz*ls];};const mid=new V3(P.x+(S.x-P.x)*0.16,0,P.z+(S.z-P.z)*0.16);
  await cutscene([
   {cam:[P.x+fdx*6+sdx*2,2.6,P.z+fdz*6+sdz*2,P.x,1.3,P.z],snap:1,who:'bingo',t:'Мы сделали это, братва! Воронам хана!'},
   {do:()=>{sn.g.visible=true;sn.cutAim=true;face(sn,P.x,P.z);noise(.2,600,.08);},cam:()=>{const l=d2(P,S)||1,ex=(P.x-S.x)/l,ez=(P.z-S.z)/l;for(const b of [1.5,1.05])for(const e of [.62,-.62]){const x=S.x-ex*b+ez*e,z=S.z-ez*b-ex*e;if([0,.35,.7,1.1,1.6].every(k=>!solid(x+ex*k,z+ez*k)&&!solid(x+ex*k+ez*.3,z+ez*k-ex*.3)&&!solid(x+ex*k-ez*.3,z+ez*k+ex*.3)))return[x,1.85,z,P.x,1.35,P.z];}return[S.x-ex*1.3,2.9,S.z-ez*1.3,P.x,1.2,P.z];},snap:1,keep:1,who:'crow',t:'Это тебе за босса, курьер!'},
   {do:()=>{if(red){red.cutGo={x:mid.x,z:mid.z,spd:7.5,face:{x:S.x,z:S.z}};}},cam:()=>{const R0=rp();return [R0.x+sdx*3+fdx*1.5,1.6,R0.z+sdz*3+fdz*1.5,R0.x,1.3,R0.z];},keep:1,who:'red',t:'Макс, берегись!'},
   {until:()=>!red||!red.cutGo,max:1.2},
   {do:()=>{const a=sn.g.position.clone();a.y=1.45;const b=rp().clone();b.y=1.3;tracer(a,b);sfx.gun(1);noise(.25,200,.3);hitFx(b.x,1.3,b.z);shake=0.45;if(red){red.lie=true;red.shot=1;red.lieSpd=2.2;red.lieTalk=true;red.cutGo=null;}},cam:()=>{const R0=rp();return [R0.x+sdx*2.2,1.2,R0.z+sdz*2.2,R0.x,0.8,R0.z];},snap:1,wait:1.5},
   {do:()=>{face(player,S.x,S.z);player.aimT=now+1.2;const a=ppos.clone();a.y=1.45;const b=sn.g.position.clone();b.y=1.3;tracer(a,b);sfx.gun(1);setTimeout(()=>{tracer(a,b);sfx.gun(1);hitFx(b.x,1.3,b.z);sn.cutAim=false;sn.lie=true;sn.shot=1;sn.lieSpd=5;},250);},cam:()=>[P.x-fdx*2.5+sdx*1.5,1.8,P.z-fdz*2.5+sdz*1.5,S.x,1,S.z],snap:1,wait:1.4},
   {do:()=>{const q=RF(),X=(f,s)=>[q.hx+q.fx*f+q.sx*s,q.hz+q.fz*f+q.sz*s],to=[q.hx+q.fx*.35,q.hz+q.fz*.35];walkIn(bingoA,...X(.5,1.12),4.5,...to);if(denA)walkIn(denA,...X(.55,-1.12),4.5,...to);const m1=X(2.35,-.35);player.cutGo={x:m1[0],z:m1[1],spd:4.5,face:{x:to[0],z:to[1]}};},
    cam:rc(-1.5,2.6,1.9,.7,0,.6),snap:1,until:()=>arrived(bingoA,denA)()&&!player.cutGo,max:3},
   {do:()=>{const q=RF();[bingoA,denA].forEach(a=>{if(a){a.kneel=true;face(a,q.hx+q.fx*.3,q.hz+q.fz*.3);}});},who:'den',t:'Ребята… Рыжий! Рыжего ранило!'},
   {cam:rc(-1.95,.1,1.5,.7,0,.72),snap:1,who:'red',t:'Ничего… Главное, что мы победили…'},
   {cam:rc(-.72,.42,.72,.35,-.06,.34),who:'red',t:'Макс… береги ребят. И пиццу… всегда вози горячей…'},
   {cam:rc(-1.35,-.35,1.15,.55,.55,.95),who:'bingo',t:'Рыжий! Нет… Держись, брат!'},
   {do:()=>fade(1),wait:1.4},
   {who:'max',t:'Мы никогда тебя не забудем, друг.'},
   {do:()=>{if(red){allies=allies.filter(a=>a!==red);removePerson(red);}[bingoA,denA].forEach(a=>{if(a)a.kneel=false;});sn.g.visible=false;},wait:0.5},
   {do:()=>fade(0),cam:[P.x+5,2.6,P.z+5,P.x,1.5,P.z],snap:1,who:'bingo',t:'Город свободен, Макс. Теперь он наш. Если что, ищи нас в Старом парке.'},
   {who:'max',t:'Спасибо, ребята. Рыжий был настоящим другом.'},
  ]);
  fade(0);removeAllies();give(2000);
}},
];
const OW=()=>save.story>=5||!!save.free;
async function storyOne(){if(mission||save.story>=STORY.length)return;const s=STORY[save.story];big(s.name,`Миссия ${save.story+1} из ${STORY.length}`,2.5);const ok=await startMission(s.name,s.run);if(ok){sfx.ok();radioNews('story'+save.story);save.story++;big('Миссия пройдена!','',2.5);saveGame(true);}}
async function storyLoop(){while(save.story<STORY.length){const s=STORY[save.story];big(s.name,`Миссия ${save.story+1} из ${STORY.length}`,2.5);
  const ok=await startMission(s.name,s.run);
  if(ok){sfx.ok();radioNews('story'+save.story);save.story++;big('Миссия пройдена!',save.story<STORY.length?'':'',2.5);saveGame(true);if(save.story>=STORY.length)openWorld(true);await sleep(2.5);}
  else{await until(()=>!busyRespawn);await sleep(3);}}}
function spawnFriends(){const pk={x:PARK.x,z:PARK.z+9};const lines=['Как дела, Макс? В парке всё спокойно.','Заходи почаще! Рыжий бы этому радовался.','Говорят, в баре «Кактус» есть работа.','В «Модном Еноте» новая одежда. Полиция тебя не узнает!'];
  [['bingo',-1.2],['den',1.2]].forEach(([w,o])=>{if(people.find(p=>p.kind==='friend'&&p.who===w))return;const f=addPerson('friend',NPC[w],pk.x+o,pk.z-2);f.who=w;f.lines=lines;f.keep=true;});}
function openWorld(first){if(save.story>=5)spawnFriends();if(first){big('Открытый мир!','Венис-Бич теперь твой',4);setTimeout(()=>{toast('На карте появились буквы — это 5 новых миссий! Подойди к букве и нажми F');},2500);
  const H2=doorOf('home');if(!cars.some(c=>c.home)){const K=kerb('home',6),c=addCar('sedan',1,K.p.x,K.p.z,K.h,'parked');c.home=true;toast('У дома тебя ждёт твоя машина');}}}


// ---------- NEW MISSIONS (after the story) ----------
function nodePath(start,n,avoid){const pts=[];let cur=start,prev=avoid||null;for(let k=0;k<n;k++){const opts=nbrs(cur).filter(q=>!prev||q[0]!==prev[0]||q[1]!==prev[1]);const nx=pick(opts.length?opts:nbrs(cur));prev=cur;cur=nx;pts.push(nodeP(cur));}return {pts,last:cur,prev};}
function ensureDuo(){removeAllies();[['bingo',-1],['den',1]].forEach(([w,o],i)=>{const a=addPerson('ally',NPC[w],ppos.x+o*1.5,ppos.z+2);a.who=w;a.slot=Math.PI+(i-0.5)*0.9;a.hp=a.max=150;a.keep=true;cut.cast[w]=a;allies.push(a);});
  people.filter(p=>p.kind==='friend').forEach(f=>f.g.visible=false);}
function duoDone(){removeAllies();people.filter(p=>p.kind==='friend').forEach(f=>f.g.visible=true);}
function boxMesh(x,z){const b=new THREE.Mesh(new THREE.BoxGeometry(.7,.5,.7),M('#c8a27a'));b.position.set(x,0.25+groundY(x,z),z);b.castShadow=true;scene.add(b);return b;}
async function raceMission(m,sm){const bingo=people.find(p=>p.kind==='friend'&&p.who==='bingo');const b=bingo||actor(NPC.bingo,sm.pos.x+2,sm.pos.z+1,ppos.x,ppos.z);cut.cast.bingo=b;if(!bingo)m.cleanup.push(()=>removePerson(b));face(player,b.g.position.x,b.g.position.z);{const Q=b.g.position,l=d2(Q,ppos)||1;walkIn(b,ppos.x+(Q.x-ppos.x)/l*1.7,ppos.z+(Q.z-ppos.z)/l*1.7,2.6,ppos.x,ppos.z);}
  await cutscene([
   {cam:()=>[ppos.x+3.2,1.9,ppos.z+3.2,b.g.position.x,1.45,b.g.position.z],snap:1,until:arrived(b),max:3},
   {who:'bingo',t:'Макс! Тараканы забили нам стрелку. Будет гонка, победитель забирает штуку баксов!'},
   {who:'max',t:'Гонка? Я же курьер. Я быстрее всех в этом городе!'},
   {who:'bingo',t:'Вот и докажи. Бери мой спорткар и жми на газ. Проезжай все жёлтые метки!'},
  ]);
  const st=new V3(1186,0,-406.3),cps=[104,96,105,90,19,20,21,23,24,26,27,28,29,77,32,33,34,35,36,37,43,113,5,4,3,126,1,0,130].map(i=>LAX.cn[i].clone()).filter((p,i,A)=>!i||d2(p,A[i-1])>15);cps.push(st.clone());const total=cps.length;
  for(const c of [...cars])if(c.ai==='traffic'&&d2(c.g.position,st)<90)removeCar(c);
  const mine=addCar('sport',4,st.x,st.z+2.6,Math.PI/2,'parked');m.cleanup.push(()=>{if(player.car!==mine&&!m.won)removeCar(mine);});
  const riv=[addCar('sport',0,st.x,st.z-1.6,Math.PI/2,'parked'),addCar('sport',6,st.x-8,st.z-.6,Math.PI/2,'parked')];riv.forEach(c=>{c.driver=true;m.cleanup.push(()=>removeCar(c));});
  if(player.car)exitCar();placePlayer(st.x,st.z+4.6,st.x+10,st.z+2);finishEnter(mine);
  let go=false,pc=0;const sp=mine.g.position.clone();
  m.watch=()=>{if(!go){mine.g.position.copy(sp);mine.heading=Math.PI/2;mine.vx=mine.vz=0;mine.speed=0;}};
  await cutscene([{cam:[st.x+14,3.4,st.z+4.4,st.x-3,1,st.z],snap:1,keep:1,who:'bingo',t:'На старт! Внимание!'}]);
  for(const n of ['3','2','1']){big(n,'',0.8);beep(660,.2,'square',.08);await sleep(0.9);}
  big('МАРШ!','',1);beep(1320,.4,'square',.1);go=true;
  riv.forEach((c,k)=>{scriptCar(c,cps.map(p=>({x:p.x+(k?-1:1),z:p.z+(k?1:-1)})),k?24:26);c.race=true;c.keepSpeed=true;c.onDone=()=>{c.done=true;c.ai='parked';};});
  m.watch=()=>{const rp=c=>c.done?total:total-c.path.length;for(const c of riv){if(c.ai!=='script')continue;const lead=rp(c)-pc;c.want=clamp((riv.indexOf(c)?24:26)-lead*2.2,17,33);}
    if(riv.some(c=>c.done)&&pc<total)failMission('Тараканы приехали первыми!');};
  while(pc<total){const cp=cps[pc];setTarget(cp);const place=1+riv.filter(c=>(c.done?total:total-c.path.length)>pc||((c.done?total:total-c.path.length)===pc&&d2(c.g.position,cp)<d2(WP,cp))).length;
    objective(`Гонка! Метка ${pc+1} из ${total} · Ты на ${place} месте`);
    await until(()=>{const pl=1+riv.filter(c=>(c.done?total:total-c.path.length)>pc).length;objective(`Гонка! Метка ${pc+1} из ${total} · Ты на ${pl} месте`);return d2(WP,cp)<13;});pc++;beep(1046,.12,'square',.07);}
  m.watch=null;m.won=true;mine.home=true;give(1000);toast('+$1000! Спорткар Бинго теперь твой');}
async function pizzaMarathon(m,sm){const D=doorOf('pizza');const pepe=actor(NPC.pepe,D.x,D.z-0.5,ppos.x,ppos.z);cut.cast.pepe=pepe;m.cleanup.push(()=>{carry(player,null);removePerson(pepe);});placePlayer(D.x+1.4,D.z+4.2,D.x,D.z);pepe.g.position.set(D.x-.9,0,D.z-2.6);pepe.cutGo={x:D.x-.9,z:D.z+.9,spd:3,full:1,next:{x:D.x,z:D.z+2.6,spd:3,full:1}};carry(pepe,pizzaStack(6));
  await cutscene([
   {cam:[D.x+3.6,1.6,D.z+4.6,D.x-.4,1.4,D.z],snap:1,until:arrived(pepe),max:4},
   {who:'pepe',t:'Макс, спаси! В городе праздник, и все хотят пиццу. Шесть заказов сразу!'},
   {who:'max',t:'Шесть? Охренеть, синьор Пепе, это же марафон!'},
   {do:()=>{carry(pepe,null);carry(player,pizzaStack(6));},who:'pepe',t:'Да, пицца-марафон! За каждую доставку дам ещё немного времени. Вперёд!'},
  ]);
  walkIn(pepe,D.x,D.z-0.5,2.4);const sc=ensureScooter();setTarget(sc.g.position);objective('Садись на скутер с пиццей (или в любую машину)');await until(()=>!!player.car);
  deadline(75,'Время вышло! Пицца остыла.');let earned=0;
  for(let k=1;k<=6;k++){const dest=randomDoorPt(80,220);await goTo(dest,`Пицца-марафон: доставка ${k} из 6`,{r:5});deadlineT+=30;const tip=60+k*10;give(tip);earned+=tip;save.stats.deliv++;sfx.cash();toast(`Доставлено! +$${tip} и +30 секунд`);}
  clearDeadline();give(600);big('Марафон пройден!',`+$${earned+600}`,3);}
async function truckMission(m,sm){const dn=actor(NPC.den,sm.pos.x+6,sm.pos.z,ppos.x,ppos.z);cut.cast.den=dn;m.cleanup.push(()=>removePerson(dn));{const SD=streetDoor('truck',sm.pos,-1,0);walkOut(dn,SD,Math.min(SD.x+2.2,ppos.x-1.3),SD.z+.4,3,ppos.x,ppos.z);if(d2(ppos,SD)<2.6||d2(ppos,SD)>5)placePlayer(SD.x+3.9,SD.z+.6,SD.x,SD.z);}
  await cutscene([
   {cam:[SDOOR.truck.x+4.7,1.7,SDOOR.truck.z-2.3,SDOOR.truck.x+.6,1.35,SDOOR.truck.z+.1],snap:1,until:arrived(dn),max:4},
   {who:'den',t:'Макс, Вороны, эти твари, угнали грузовик с игрушками для детского дома!'},
   {who:'max',t:'Игрушки у детей отжали? Вот твари! Где грузовик?'},
   {who:'den',t:'В порту, у причала. Его охраняют. Угони грузовик и пригони его в Старый парк, к нашему гаражу.'},
  ]);
  const T0=LAX.proj(new V3(1398,0,202)).pt.clone();T0.z-=2.2;const truck=addCar('truck',null,T0.x,T0.z,-Math.PI/2,'parked');truck.g.traverse(o=>{if(o.material===PMat(truck.col))o.material=PMat('#f8f9fa');});truck.story=true;m.cleanup.push(()=>removeCar(truck));
  const en=[];for(const [x,z] of [[-5,4],[-5,-5],[-8,0],[4,9]]){const e=addPerson('enemy',NPC.crow,T0.x+x,T0.z+z);e.hp=e.max=70;e.mission=true;e.keep=true;e.aggroR=26;en.push(e);}m.cleanup.push(()=>en.forEach(removePerson));
  await goTo(T0,'Едь в порт, к грузовику Воронов',{r:30});
  setTarget(truck.g.position);objective('Угони грузовик с игрушками: победи охрану или просто садись (E)');
  await until(()=>player.car===truck);en.forEach(e=>e.aggro=true);
  let hp=100;const chs=[];const spawnCh=()=>{const h=truck.heading;const q=LAX.proj(new V3(truck.g.position.x-Math.sin(h)*55,0,truck.g.position.z-Math.cos(h)*55)).pt,c=addCar('sedan',null,q.x,q.z,Math.atan2(truck.g.position.x-q.x,truck.g.position.z-q.z),'chaser');pushOut(c.g.position,1.2);c.g.traverse(o=>{if(o.material&&o.material.type==='MeshPhongMaterial'&&o.material!==glassM&&o.material!==chromeM)o.material=PMat('#16161d');});c.want=21;c.driver=true;chs.push(c);m.cleanup.push(()=>removeCar(c));};
  spawnCh();big('Погоня!','Вороны гонятся за грузовиком',2.2);sleep(6).then(spawnCh).catch(()=>{});
  const dest=LAX.proj(new V3(PARK.x+4,0,PARK.z+24)).pt.clone();dest.z-=2;
  m.watch=()=>{for(const c of chs){if(player.car===truck&&d2(c.g.position,truck.g.position)<5.2){hp-=dt*7;if(Math.random()<dt*3)shake=0.15;}}if(hp<=0)failMission('Вороны отбили грузовик!');};
  await until(()=>{const inT=player.car===truck;setTarget(inT?dest:truck.g.position);objective(inT?`Пригони грузовик в Старый парк. Прочность грузовика: ${Math.max(0,Math.round(hp))}%`:'Вернись в грузовик!');return inT&&d2(truck.g.position,dest)<9;});
  m.watch=null;for(const c of chs){c.ai='parked';}
  exitCar(true);const d2n=actor(NPC.den,dest.x-6,dest.z-6,ppos.x,ppos.z);cut.cast.den=d2n;m.cleanup.push(()=>removePerson(d2n));walkIn(d2n,dest.x-3,dest.z-3.4,3.2,ppos.x,ppos.z);
  await cutscene([
   {cam:[dest.x-9,3,dest.z+4,dest.x-1,1.5,dest.z-2],snap:1,until:arrived(d2n),max:4},
   {who:'den',t:'Ты сделал это! Завтра отвезём игрушки детям. Держи награду, герой.'},
  ]);give(1200);toast('+$1200');}
async function thiefMission(m,sm){const g=actor(NPC.gena,sm.pos.x+1.6,sm.pos.z,ppos.x,ppos.z);cut.cast.gena=g;m.cleanup.push(()=>removePerson(g));{const SD=streetDoor('gena',sm.pos,0,-1);if(d2(ppos,SD)<2.8||d2(ppos,SD)>5)placePlayer(SD.x+.5,SD.z+4,SD.x,SD.z);walkOut(g,SD,SD.x-.2,SD.z+2,2.8,ppos.x,ppos.z);}
  carry(g,parcel());m.cleanup.push(()=>carry(player,null));
  const F0=roadProj(g.g.position);const rd=F0.pt.clone();const fv=nodeP(F0.b).sub(nodeP(F0.a)).normalize(),sg=fv.x<0?-1:1,dx=fv.x*sg,dz=fv.z*sg;
  const moto=addCar('moto',2,rd.x-dx*55,rd.z-dz*55,Math.atan2(dx,dz),'parked');moto.noDmg=true;const th=addPerson('actor',NPC.thief,0,0);th.inCar=true;m.cleanup.push(()=>{removeCar(moto);removePerson(th);});
  const myCar=addCar('sedan',5,rd.x-dz*2.6+dx*9,rd.z+dx*2.6+dz*9,Math.atan2(dx,dz),'parked');myCar.story=true;
  await cutscene([
   {cam:()=>[ppos.x+3.4,1.8,ppos.z+1.2,g.g.position.x,1.4,g.g.position.z],snap:1,until:arrived(g),max:4},
   {who:'gena',t:'А, тот самый курьер! Посылку Жабы ты так и не привёз. Ну и хрен с ней.'},
   {who:'gena',t:'Смотри, что у меня есть: коллекция редких марок. Хочу подарить её городскому музею.'},
   {do:()=>{scriptCar(moto,[{x:rd.x-dx*2+dz*0.5,z:rd.z-dz*2+dx*0.5},{x:rd.x+dx*60,z:rd.z+dz*60}],20);moto.keepSpeed=true;},cam:[ppos.x+5,2,ppos.z+1,rd.x-dx*20,1,rd.z-dz*20],until:()=>d2(moto.g.position,rd)<6,max:6},
   {do:()=>{carry(g,null);noise(.3,900,.3);shake=.25;},who:'gena',t:'Эй! Мои марки! Держи эту крысу!'},
   {cam:()=>[ppos.x+3,2.4,ppos.z+3,ppos.x,1.5,ppos.z],who:'max',t:'Не дрейфь, Гена. Я эту крысу догоню!'},
   {who:'gena',t:'Бери мою машину, вон она стоит!'},
  ]);
  const ext=()=>{const n=nearNode(moto.g.position);const r2=nodePath(n,10,moto.lastN);moto.lastN=r2.prev;moto.path.push(...r2.pts);};
  moto.path=[];ext();moto.want=21;moto.ai='script';moto.onPt=c=>{if(c.path.length<3)ext();};moto.onDone=()=>{moto.ai='script';ext();};
  m.watch=()=>{const mh=moto.heading;th.g.position.set(moto.g.position.x-Math.sin(mh)*0.3,moto.g.position.y+0.2,moto.g.position.z-Math.cos(mh)*0.3);th.g.rotation.y=mh;poseSit(th.g);th.g.userData.armL.rotation.x=th.g.userData.armR.rotation.x=-1.2;if(d2(moto.g.position,WP)>230)failMission('Вор скрылся!');};
  await until(()=>{setTarget(moto.g.position);objective(player.car?'Догони вора на мотоцикле и тарань его!':'Садись в машину (E) и догони вора на мотоцикле!');return player.car&&d2(player.car.g.position,moto.g.position)<4.8&&Math.hypot(player.car.vx||0,player.car.vz||0)>4;});
  m.watch=null;moto.ai='parked';moto.speed=0;moto.g.rotation.z=1.4;shake=0.4;noise(.4,500,.4);
  removePerson(th);const t=addPerson('target',NPC.thief,moto.g.position.x+1.5,moto.g.position.z);t.hp=t.max=60;t.walkSpd=2.6;t.keep=true;t.aggro=true;m.cleanup.push(()=>removePerson(t));
  bark('max','Попался, крыса! Гони марки!');
  await until(()=>{setTarget(t.g.position);objective('Вор убегает! Догони и прикончи его');if(d2(t.g.position,WP)>150)failMission('Вор убежал!');return t.ko;});
  const bx=boxMesh(t.g.position.x+0.8,t.g.position.z);m.cleanup.push(()=>scene.remove(bx));
  await goTo(bx.position,'Подбери коробку с марками',{r:2.2,foot:true});scene.remove(bx);sfx.ok();
  await goTo(g.g.position,'Верни марки Гене Скользкому',{r:4,foot:true});
  face(player,g.g.position.x,g.g.position.z);carry(g,parcel());
  await cutscene([{cam:[ppos.x+4,2.4,ppos.z+4,g.g.position.x,1.6,g.g.position.z],snap:1,who:'gena',t:'Мои марки! Спасибо, курьер. Ты настоящий герой Венис-Бич!'}]);give(900);toast('+$900');}
let cabinCovers=null;
async function cabinMission(m,sm){const fb=people.find(p=>p.kind==='friend'&&p.who==='bingo');
  const b=actor(NPC.bingo,ppos.x+7,ppos.z+3,ppos.x,ppos.z),dn=actor(NPC.den,ppos.x+7,ppos.z-3,ppos.x,ppos.z);Object.assign(cut.cast,{bingo:b,den:dn});{const SD=streetDoor('cabin',sm.pos,1,0);if(d2(ppos,SD)<3||d2(ppos,SD)>5.5)placePlayer(SD.x-4.2,SD.z,SD.x,SD.z);walkOut(b,SD,ppos.x+2,ppos.z+1,3.2,ppos.x,ppos.z,0);walkOut(dn,SD,ppos.x+2.1,ppos.z-.9,3.2,ppos.x,ppos.z,1);}
  await cutscene([
   {cam:[ppos.x-1.8,1.7,ppos.z+2.6,SDOOR.cabin.x,1.4,SDOOR.cabin.z],snap:1,until:arrived(b,dn),max:4.5},
   {who:'bingo',t:'Макс, дело дрянь. Жаба, падла, очнулся и свалил в лес!'},
   {who:'den',t:'В глубине леса у него хижина. Там тайник с баблом и последние Вороны.'},
   {who:'max',t:'Тогда погнали. Пора завалить этого урода!'},
   {who:'bingo',t:'Бери пикап, по лесной дороге на нём удобно. Мы с тобой!'},
  ]);removePerson(b);removePerson(dn);ensureDuo();m.cleanup.push(duoDone);
  const kq=LAX.proj(new V3(PARK.x-2,0,PARK.z+24)).pt,pk=addCar('pickup',3,kq.x,kq.z-2.4,Math.PI/2,'parked');pk.story=true;
  const C0=new V3(CABIN.x-23,0,CABIN.z);
  await goTo(C0,'Едь по лесной дороге к хижине Жабы (метка на карте)',{r:14});
  if(!cabinCovers){const keep=covers;covers=[];for(const [x,z,k,r] of [[-12,10,'logs',1.6],[-6,16,'barrel',1.3],[6,15,'logs',1.6],[12,8,'block',1.6],[-14,-4,'logs',1.6],[0,22,'barrel',1.3],[10,-6,'block',1.6],[-4,8,'logs',1.6]])addCover(CABIN.x+x,CABIN.z+z,r,k);cabinCovers=covers;covers=keep;}
  covers=cabinCovers.slice();m.cleanup.push(()=>{covers=[];});m.noCops=true;m.noCrime=true;clearWanted();
  const en=[];m.cleanup.push(()=>en.forEach(removePerson));const crow=(x,z,hp)=>{const e=addPerson('enemy',NPC.crow,x,z);e.hp=e.max=hp||50;e.dmg=4;e.mission=true;e.keep=true;e.aggroR=45;e.useCover=true;en.push(e);return e;};
  if(player.car)exitCar(true);
  const w1=[];for(let k=0;k<4;k++){const a=k/4*Math.PI*2;w1.push(crow(CABIN.x+Math.cos(a)*30,CABIN.z+Math.sin(a)*30));}
  w1.forEach((e,k)=>{e.cutGo={x:CABIN.x+Math.cos(k/4*6.28)*16,z:CABIN.z+Math.sin(k/4*6.28)*16,spd:4,face:{x:ppos.x,z:ppos.z},aim:true};});
  await cutscene([
   {cam:[ppos.x-6,4,ppos.z+6,CABIN.x,2,CABIN.z],snap:1,until:arrived(...w1),max:5},
   {cam:()=>[ppos.x-3,2.4,ppos.z+3,ppos.x,1.5,ppos.z],who:'den',t:'Засада, бляха! Вороны за деревьями!'},
   {who:'max',t:'Прячемся за брёвнами и бочками. Вперёд!'},
  ]);
  const waveObj=(w)=>until(()=>{const left=en.filter(e=>!e.ko).length;objective(`Лесной бой. Волна ${w} из 3. Осталось Воронов: ${left}`);const nx=en.find(e=>!e.ko);setTarget(nx?nx.g.position:null);return left===0;});
  w1.forEach(e=>e.aggro=true);big('Волна 1','',1.8);await waveObj(1);player.hp=100;
  big('Волна 2','Вороны выбегают из хижины!',2.2);for(let k=0;k<3;k++){const e=crow(CABIN.x-2+k*2,CABIN.z+4.5);e.aggro=true;}await waveObj(2);player.hp=100;
  const boss=addPerson('enemy',NPC.toad,CABIN.x,CABIN.z+4.5);boss.g.scale.setScalar(1.3);boss.hp=boss.max=340;boss.boss=true;boss.dmg=6;boss.mission=true;boss.keep=true;boss.range=14;en.push(boss);cut.cast.toad=boss;
  for(let k=0;k<2;k++){const e=crow(CABIN.x-3+k*6,CABIN.z+5,55);e.cutGo={x:CABIN.x-8+k*16,z:CABIN.z+10,spd:4,aim:true};}boss.cutGo={x:CABIN.x,z:CABIN.z+8,spd:1.8,face:{x:ppos.x,z:ppos.z}};
  await cutscene([
   {cam:[CABIN.x+7,3,CABIN.z+16,CABIN.x,2,CABIN.z+5],snap:1,until:arrived(boss),max:4},
   {cam:[CABIN.x+2,2.4,CABIN.z+12,CABIN.x,2.2,CABIN.z+8],who:'toad',t:'Ква! Опять вы, твари?! Хрен вам, а не мой тайник!'},
  ]);
  en.forEach(e=>e.aggro=true);big('Волна 3','Последний бой с Жабой!',2.2);
  await until(()=>{const left=en.filter(e=>!e.ko).length;objective(`Волна 3 из 3. ${boss.ko?'':'Здоровье Жабы: '+Math.max(0,Math.round(boss.hp/boss.max*100))+'% · '}Воронов: ${left-(boss.ko?0:1)}`);const nx=boss.ko?en.find(e=>!e.ko):boss;setTarget(nx?nx.g.position:null);return left===0;});
  const T=boss.g.position.clone();const tq=actor(NPC.toad,T.x,T.z,ppos.x,ppos.z);tq.g.scale.setScalar(1.3);removePerson(boss);cut.cast.toad=tq;m.cleanup.push(()=>removePerson(tq));
  const [ab,ad]=[allies.find(a=>a.who==='bingo'),allies.find(a=>a.who==='den')];[ab,ad].forEach((a,i)=>{if(a){a.kind='actor';walkIn(a,T.x+(i?2:-2),T.z+2.5,3,T.x,T.z);}});face(player,T.x,T.z);
  const chest=boxMesh(CABIN.x+2,CABIN.z+5.5);chest.scale.set(1.6,1.4,1.1);chest.material=M('#b08968');m.cleanup.push(()=>scene.remove(chest));
  await cutscene([
   {cam:[T.x+4,2.4,T.z+5,T.x,1.4,T.z],snap:1,until:arrived(ab,ad),max:4},
   {do:()=>{tq.kneel=true;tq.g.userData.gun.visible=false;},who:'toad',t:'Ква… всё, сдаюсь! Забирайте бабло, только не мочите!'},
   {do:()=>{if(ab){ab.cutGo=null;ab.g.position.set(T.x-1.6,0,T.z+2.4);pushOut(ab.g.position,.4);ab.cutAim=true;ab.g.userData.gun.visible=true;face(ab,T.x,T.z);}},cam:[T.x+2.8,1.9,T.z+4.4,T.x-.8,1.25,T.z+.8],snap:1,keep:1,who:'bingo',t:'Поздно, падла. Это тебе за Рыжего.'},
   {do:()=>{const a=(ab?ab.g.position:ppos).clone();a.y+=1.45;const b=T.clone();b.y=tq.g.position.y+1.2;tracer(a,b);sfx.gun(1);noise(.25,200,.3);hitFx(b.x,b.y,b.z);shake=.4;tq.kneel=false;tq.lie=true;tq.shot=1;tq.lieSpd=4.5;},cam:[T.x+2.2,1.9,T.z+3.6,T.x-.2,.6,T.z-.6],snap:1,keep:1,wait:2.8},
   {do:()=>{if(ab){ab.cutAim=false;ab.g.userData.gun.visible=false;}},who:'den',t:'Вот и всё. Сдох, падла. Рыжий может спать спокойно.'},
   {cam:[CABIN.x+5,2.2,CABIN.z+9,CABIN.x+2,0.8,CABIN.z+5.5],who:'max',t:'Сундук! Охренеть, сколько тут бабла. Долю Рыжего отдадим его семье.'},
   {who:'den',t:'Ты лучший курьер на свете, Макс. И лучший друг.'},
  ]);
  give(5000);big('КОНЕЦ','Жаба мёртв. Теперь Венис-Бич твой',6);toast('+$5000 из тайника Жабы');}
// ===== БОЛЬШОЕ ОГРАБЛЕНИЕ: разведка, выбор плана, банк, сумка, уход =====
const HT={trail:[]};
// напарник идёт точно по следам игрока, поэтому не застревает в стенах и дверях; видит врага и стреляет
function mateFn(gap){return p=>{const P=p.g.position,T=HT.trail,u=p.g.userData;u.gun.visible=true;
  if(p.stay){const d=d2(P,p.stay)>.3?moveTo(p,p.stay.x,p.stay.z,3.4):0;if(!d){p.spd=0;const c=p.watch;if(c)face(p,c.x,c.z);}}
  if(p.hold){animHuman(p.g,p.spd,p.t,true,false);p.spd=0;}
  let en=null,bd=14;for(const e of people)if(e.kind==='enemy'&&!e.ko&&e.aggro){const d=d2(P,e.g.position);if(d<bd&&los(P,e.g.position)){bd=d;en=e;}}
  if(en){face(p,en.g.position.x,en.g.position.z);animHuman(p.g,0,p.t,true,false);if(now>(p.nextShot||0)){p.nextShot=now+rnd(.9,1.5);npcShoot(p,en.g.position,.5,0,()=>damage(en,24,false));}return;}
  if(p.stay||p.hold){animHuman(p.g,p.spd,p.t,!!p.watch&&!p.spd,false);p.spd=0;return;}
  let L=0,k=T.length-1;let a=ppos;while(k>=0&&L<gap){L+=d2(a,T[k]);a=T[k];k--;}
  if(L>=gap&&k>=0){// идём к точке следа впереди себя
    let bi=k,b=1e9;for(let i=Math.max(0,k-40);i<=k;i++){const d=d2(P,T[i]);if(d<b){b=d;bi=i;}}const G=T[Math.min(k,bi+2)],far=(k-bi)*.5+b;if(b>9){P.set(T[k].x,0,T[k].z);}else if(d2(P,G)>.15){const f=p.cutGo;p.cutGo={full:1};moveTo(p,G.x,G.z,far>4?6:far>1.2?3.9:1.8);p.cutGo=f;}else p.spd=0;}
  else p.spd=0;
  if(!p.spd&&d2(P,ppos)<6&&player.inside)p.g.rotation.y+=wrapA(player.g.rotation.y-p.g.rotation.y)*Math.min(1,dt*2);
  animHuman(p.g,p.spd,p.t,!p.spd&&!!HT.loud,false);};}
function trailUpd(){const T=HT.trail,q=T[T.length-1];if(player.car){T.length=0;return;}if(!q||d2(q,ppos)>.45)T.push({x:ppos.x,z:ppos.z});if(T.length>140)T.shift();}
const HK={bank:{id:'bank',van:81,go:'Едь к банку «Золотой Кот» на разведку',main:'Разведка. Главный вход',
  look:[[3,-2.6,'Осмотри кассу','Касса за толстым стеклом. Бляха, и кнопка тревоги прямо под рукой.','Смотришь на кассу…'],[-9.4,-2.4,'Осмотри служебную дверь слева от касс','Служебная дверь. Без карты хрен откроешь.','Смотришь на дверь…']],
  plan:'Как будем брать банк?',win:'Бляха, мы это сделали! Мы взяли «Золотого Кота»!',q:'Самое смешное: они узнают об этом только утром.',l:'Шуму было на весь город. Зато какая гонка!',e:'Рыжий бы нами гордился. Делим бабло и отдыхаем, братва!',open:'Охренеть, сколько тут бабла! Так, спокойно, берём и валим.',b:[5000,3000]},
 jewel:{id:'jewel',van:-328,go:'Едь к ювелирному «Блеск» на разведку',main:'Разведка. Главный вход ювелирного',
  look:[[-6.2,3.2,'Осмотри витрины с украшениями','Охренеть, красота! Но это мелочь. Алмаз лежит глубже, в хранилище.','Смотришь на витрины…'],[-9.4,-2.4,'Осмотри служебную дверь в углу зала','Опять дверь с картой. Бляха, я так и знал.','Смотришь на дверь…']],
  plan:'Как будем брать алмаз?',win:'Охренеть, какой он огромный! Мы взяли «Звезду Венис-Бич»!',q:'В витрине лежит стекляшка. Интересно, когда эти лохи заметят?',l:'Теперь нас каждый мент в этом городе знает.',e:'Отвезу камешек Гене. Пусть старый барыга раскошелится!',open:'Вот он, на подставке! Сияет как прожектор. Только бы не дрогнула рука.',b:[7000,4000]}};
const heistMission=(m,sm)=>heistRun(m,sm,HK.bank),jewelMission=(m,sm)=>heistRun(m,sm,HK.jewel);
async function heistRun(m,sm,K){const jw=K.id==='jewel';m.sec=true;m.scout=true;const I=INT[K.id],S=I.sec,B=SP[K.id],ox=S.ox,oz=S.oz,at=(x,z)=>new V3(ox+x,0,oz+z);SEC.reset(I);bankGuards(I);
  const fr=['bingo','den'].map((w,i)=>{const f=people.find(p=>p.kind==='friend'&&p.who===w);if(f)f.g.visible=false;const a=actor(NPC[w],ppos.x+(i?2.4:-2.2),ppos.z+(i?3:4),ppos.x,ppos.z);a.who=w;cut.cast[w]=a;return a;}),[bi,dn]=fr;
  m.cleanup.push(()=>{fr.forEach(removePerson);people.filter(p=>p.kind==='friend').forEach(f=>f.g.visible=true);SEC.bagOff();SEC.reset(I);HT.trail.length=0;HT.loud=0;closePanel();});
  walkIn(bi,ppos.x+1.6,ppos.z+1,2.6,ppos.x,ppos.z);walkIn(dn,ppos.x+1.7,ppos.z-.8,2.6,ppos.x,ppos.z);
  if(!jw)await cutscene([
   {cam:()=>[ppos.x-1.8,1.9,ppos.z+3.4,ppos.x+1.2,1.4,ppos.z],snap:1,until:arrived(bi,dn),max:4},
   {who:'bingo',t:'Макс, есть жирное дело. Банк «Золотой Кот». Вороны держат там весь свой общак.'},
   {who:'den',t:'Только банк защищён как крепость. Шлюз, камеры, лазеры и круглая стальная дверь.'},
   {who:'max',t:'Охренеть! Тогда сначала разведка. Схожу туда как обычный клиент.'},
   {who:'den',t:'Правильно. Осмотри зал, а потом найди чёрный ход. Я буду ждать в фургоне.'}]);
  else{const g=actor(NPC.gena,ppos.x+3.6,ppos.z-.6,ppos.x,ppos.z);m.cleanup.push(()=>removePerson(g));g.who='gena';cut.cast.gena=g;walkIn(g,ppos.x+1.7,ppos.z-.4,1.6,ppos.x,ppos.z);walkIn(bi,ppos.x-1,ppos.z+1.7,2.6,ppos.x,ppos.z);walkIn(dn,ppos.x+.5,ppos.z+1.9,2.6,ppos.x,ppos.z);face(player,g.g.position.x,g.g.position.z);
   await cutscene([{cam:()=>[ppos.x-2.4,1.9,ppos.z-3.2,ppos.x+.8,1.4,ppos.z+.4],snap:1,until:arrived(g),max:3},{who:'gena',t:'Курьер! Есть работа для тонких рук. В ювелирном «Блеск» появился алмаз «Звезда Венис-Бич».'},
    {who:'max',t:'Дай угадаю. Он в хранилище, а вокруг, бляха, лазеры и охрана?'},{who:'gena',t:'И ещё подставка с датчиком! Возьмёшь алмаз просто так, и завоет вся улица. Подмени его стекляшкой.'},
    {who:'bingo',t:'Мы с Дэном в деле. Сначала разведка, как в прошлый раз.'},{who:'max',t:'Ладно, хрен с тобой, уговорил. Погнали смотреть.'}]);removePerson(g);}
  fr.forEach(a=>a.g.visible=false);const hide=a=>{a.g.visible=false;a.g.position.set(ox-9,0,oz-60);};fr.forEach(hide);
  // --- разведка
  m.watch=()=>{trailUpd();if(m.scout&&S.al)failMission('Тебя раскрыли на разведке');};
  if(d2(ppos,B.door)>30)await goTo(B.door,K.go,{r:26});
  await enterGoal(K.id,K.main);
  await until(()=>{setTarget(at(0,3));objective('Пройди через шлюз: вторая дверь ждёт, пока закроется первая');return ppos.z<oz+4.4;});
  bark('max','Две двери по очереди и рамка. С улицы сюда не вбежишь.');
  const look=async(p,o,t,l)=>{setTarget(p);objective(o);await until(()=>d2(ppos,p)<2.6);await holdAt(p,2,l);bark('max',t);};
  for(const [x,z,o,t,l] of K.look)await look(at(x,z),o,t,l);
  setTarget(at(0,14));objective('Выйди на улицу');await until(()=>!player.inside);
  await goTo(at(-9.6,-28.4),'Обойди здание сзади и найди чёрный ход',{r:2.2,foot:true});bark('max','А вот и чёрный ход! Машину поставим прямо тут, на углу.');await sleep(1.5);
  // --- фургон на углу
  const vq=LAX.proj(new V3(ox-20,0,K.van)).pt,van=addCar('van',jw?2:0,vq.x+2.2,vq.z,Math.PI,'parked');van.story=true;m.cleanup.push(()=>{if(player.car!==van){removeCar(van);}else van.story=false;});
  const vp=van.g.position;const by=(a,dx,dz)=>{a.g.visible=true;a.g.position.set(vp.x+dx,footY(vp.x+dx,vp.z+dz),vp.z+dz);};
  by(bi,2.6,1);by(dn,2.7,-.8);face(bi,ox-9,oz-27);face(dn,ox-9,oz-27);
  await goTo(new V3(vp.x+4,0,vp.z),'Подойди к фургону Ящериц на углу',{r:3,foot:true});face(bi,ppos.x,ppos.z);face(dn,ppos.x,ppos.z);face(player,dn.g.position.x,dn.g.position.z);
  await cutscene([{cam:()=>[ppos.x+2.6,2,ppos.z+3.4,dn.g.position.x,1.4,dn.g.position.z],snap:1,who:'max',t:'Камеры, охранник внутри, лазеры и здоровенный замок. Как брать будем, пацаны?'},
   {who:'den',t:'Можно тихо: я сделал копию карты и заглушу камеры. Ты войдёшь сзади, как мышь.'},
   {who:'bingo',t:'А можно громко! Втроём через главный вход, с дрелью. Решай, Макс!'}]);
  let pT=0;const ask=()=>openPanel('План ограбления',K.plan,[
    {label:'Тихо',sub:'Один через чёрный ход. Карта уже есть, камеры выключены на 2 минуты. Полиция может ничего не узнать.',btn:'Выбрать',act:()=>{m.plan='quiet';closePanel();}},
    {label:'Громко',sub:'Втроём через главный вход. Дрель сама вскроет дверь, но прибежит охрана и приедет полиция.',btn:'Выбрать',act:()=>{m.plan='loud';closePanel();}}]);
  await until(()=>{if(m.plan)return true;if(!panelOpen&&now>pT){pT=now+1.2;ask();}return false;});
  const loud=m.plan==='loud';S.plan=m.plan;m.scout=false;HT.loud=loud;HT.trail.length=0;B.cool=now+420;
  if(player.cur==='fists'&&loud){if(!player.weapons.pistol){player.weapons.pistol=true;}player.ammo.pistol=Math.max(player.ammo.pistol||0,48);player.cur='pistol';}
  if(loud){// --- громко
    S.drill=1;S.lat='loud';bi.fn=mateFn(1.7);dn.fn=mateFn(3.1);bark('bingo','Маски надели? Погнали!');
    await until(()=>{setTarget(player.inside?at(0,2):B.door);objective(player.inside?'Проходи через шлюз в зал':'Заходи через главный вход вместе с командой');return player.inside===K.id&&ppos.z<oz+3.6;});
    bark('bingo','Всем лежать, бляха! Это ограбление!');I.clerk.scared=true;m.cleanup.push(()=>I.clerk.scared=false);await sleep(1.6);SEC.alarm(I,'Тревога! Полиция уже едет');
    if(jw)toast('Витрины можно разбить по дороге: держи F');await until(()=>{const g=(I.guards||[]).find(e=>!e.ko);if(S.card||S.forced)return true;if(g){setTarget(g.g.position);objective('Обезвредь охрану в зале');}else{setTarget(I.spot);objective('Нужна карта: забери её у охранника или держи кассира на прицеле');}return false;});
    bi.stay=at(-1,-1.6);bi.watch=at(0,8);
    await until(()=>{const p=S.grille?S.vp:S.gb;setTarget(p);objective(S.grille?'Поставь дрель на круглую дверь хранилища':'Через служебную дверь в комнату охраны: открой решётку');return S.dr;});
    dn.stay=at(1.2,-16.2);dn.watch=at(-8,-16.5);bark('den','Дрель пошла! Держите охрану подальше от меня!');
    const W3=[5,17,29];let wn=0;const wave=[];m.cleanup.push(()=>wave.forEach(removePerson));
    await until(()=>{const D=S.dr;if(wn<3&&D.t>W3[wn]){wn++;for(let i=0;i<(wn>1?3:2);i++){const e=addPerson('enemy',BGUARD,ox-9.6,oz-28-i*1.3);e.hp=e.max=50;e.dmg=4;e.mission=true;e.keep=true;e.guard=true;e.aggroR=45;wave.push(e);e.cutGo={x:ox-9.6,z:oz-25,spd:4,full:1,next:{x:ox-9.6,z:oz-16.5+i*.4,spd:4.2,full:1,next:{x:ox-6.8+i*.9,z:oz-16.9+i*.4,spd:3.5,full:1}}};e.aggro=true;}bark('den',pick(['Охрана, бляха! Держи дверь!','Ещё идут! Какого хрена их так много?']));}
      const n=wave.filter(e=>!e.ko).length;setTarget(S.dr.j?S.vp:null);objective(S.dr.j?'Дрель заклинило! Почини её':`Защищай дрель: ${Math.min(99,D.t/42*100|0)}%`+(n?` · охранников: ${n}`:''));return S.v>.6;});
    bark('den','Есть! Дверь открыта! Греби всё, живо!');
  }else{// --- тихо
    S.card=1;S.cardM.visible=false;walkIn(dn,vp.x+1.4,vp.z+.4,1.6);bark('den','Карта у тебя. Как войдёшь, глушу камеры. Удачи, мышь!');
    await until(()=>{setTarget(S.db);objective('Тихо зайди через чёрный ход: карта откроет дверь');return player.inside===K.id;});
    S.loop=now+120;let w30=0;toast('Камеры выключены на 2 минуты');
    await until(()=>{const g=S.guards.find(e=>!e.ko),left=S.loop-now;if(left<30&&left>0&&!w30){w30=1;bark('den','Осталось тридцать секунд, и камеры включатся!');}
      const c=left>0?` · камеры выключены ещё ${Math.ceil(left)} сек`:'';
      if(!I.alarmOff&&!S.al){setTarget(I.alarm);objective((g?'Обойди охранника или вырубай его со спины. ':'')+'Отключи сигнализацию в комнате охраны'+c);}
      else if(!S.grille){setTarget(S.gb);objective('Открой решётку кнопкой в комнате охраны'+c);}
      else{setTarget(S.vp);objective('Открой круглый замок: жми, когда стрелка в зелёном'+c);}return S.v>.6;});
    bark('max',K.open);
  }
  // --- добыча
  await until(()=>{const b=SEC.bag,w=b?b.w:0;if(b)b.hold=1;let q=null,qd=1e9;const st=S.loot.find(L=>L.kind==='star'&&L.n);if(st&&player.inside){setTarget(st.p);objective(S.al?'Хватай алмаз «Звезда Венис-Бич»!':'Подмени алмаз на стекляшку: жми, когда стрелка в зелёном');return false;}if(w<54)for(const L of S.loot)if(L.n){const d=d2(L.p,ppos)+(L.kind==='box'?5:0);if(d<qd){qd=d;q=L.p;}}
    setTarget(player.inside?q||S.db:null);objective(!b?'Набивай сумку: держи F у столов и ячеек':`Сумка ${w} из 60 кг, $${b.v}. Чем тяжелее, тем медленнее. Хватит, значит уходи через чёрный ход`);if(!player.inside&&st){setTarget(S.db);objective('Вернись за алмазом!');return false;}return b&&!player.inside;});
  const v=SEC.bag.v,clean=!S.al;for(const a of fr){a.stay=null;a.watch=null;}
  // --- уход
  if(loud){bark('bingo','В фургон, живо! Менты на хвосте!');fr.forEach(a=>{if(d2(a.g.position,ppos)>9)a.g.position.set(ppos.x+rnd(-1,1),0,ppos.z-1.5);});}else bark('bingo',clean?'Чисто! Ни одна падла не заметила. Садись за руль!':'В фургон, живо! Менты на хвосте!');
  await until(()=>{setTarget(vp);objective('Беги к фургону и садись за руль (нажми E)');return player.car===van;});fr.forEach(a=>{a.fn=null;hide(a);});
  const H=LAX.proj(new V3(PARK.x+4,0,PARK.z+26)).pt.clone();
  await until(()=>{setTarget(W.level?null:H);const c=player.car;objective(!c?'Вернись в фургон':W.level?'Оторвись от полиции! Спрячься или уезжай подальше':'Отвези добычу к парку, в убежище Ящериц');if(!c)setTarget(vp);if(van.burnt)failMission('Фургон с добычей сгорел');return c===van&&!W.level&&d2(vp,H)<9;});
  van.vx=van.vz=van.speed=0;exitCar(true);await sleep(1.4);fr.forEach((a,i)=>{a.g.visible=true;a.g.position.set(ppos.x+1.7,footY(ppos.x+1.7,ppos.z),ppos.z+(i?-.8:.9));face(a,ppos.x,ppos.z);});face(player,ppos.x+2,ppos.z);
  await cutscene([{cam:()=>[ppos.x-1.6,1.9,ppos.z+3.4,ppos.x+1,1.4,ppos.z],snap:1,who:'bingo',t:K.win},
   {who:'den',t:clean?K.q:K.l},
   {who:'max',t:K.e}]);
  SEC.bagOff();const bonus=K.b[clean?0:1];give(v+bonus);save.stats.rob++;sfx.cash();toast(`Твоя сумка: +$${v}`);toast(`Доля от команды: +$${bonus}`+(clean?' за чистую работу':''));radioNews(K.id);sm.cool=now+600;}
const SIDE=[
 {id:'heist',L:'О',name:'Ограбление «Золотого Кота»',run:heistMission,again:1,extra:1},
 {id:'heist2',L:'А',name:'Алмаз «Звезда Венис-Бич»',run:jewelMission,again:1,extra:1},
 {id:'race',L:'Б',name:'Гонка с Тараканами',run:raceMission},
 {id:'pizza2',L:'П',name:'Пицца-марафон',run:pizzaMarathon},
 {id:'truck',L:'Д',name:'Грузовик с игрушками',run:truckMission},
 {id:'thief',L:'Г',name:'Погоня за вором',run:thiefMission},
 {id:'cabin',L:'Т',name:'Тайник Жабы',run:cabinMission,final:1}];
const GENA=new V3(1200,0,-368);
function sidePos(){SIDE[0].pos=new V3(PARK.x+6.5,0,PARK.z+10);SIDE[1].pos=new V3(GENA.x-11,0,GENA.z+1.5);SIDE[2].pos=new V3(PARK.x-6.5,0,PARK.z+10);const d=doorOf('pizza');SIDE[3].pos=new V3(d.x+6,0,d.z+2.5);SIDE[4].pos=new V3(1060,0,-432);SIDE[5].pos=GENA.clone();SIDE[6].pos=new V3(PARK.x-7,0,PARK.z-4.4);for(const q of SIDE)q.pos.y=curbY(q.pos.x,q.pos.z);
  for(const sm of SIDE){const g=new THREE.Group();const ring=new THREE.Mesh(new THREE.RingGeometry(1.3,1.8,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ff7b00',transparent:true,opacity:0.85,depthWrite:false}));ring.position.y=0.08;g.add(ring);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:iconTex(sm.L,'#ff7b00','#fff'),depthTest:true}));sp.scale.set(1.4,1.4,1.4);sp.position.y=2.6;g.add(sp);g.userData.sp=sp;g.position.copy(sm.pos);g.visible=false;scene.add(g);sm.g=g;}}
function sideAvail(){if(!save||save.story<STORY.length&&!save.free)return [];const sd=save.side||{};const base=SIDE.filter(x=>!x.final&&!x.extra);return SIDE.filter(x=>(!sd[x.id]||x.again&&now>(x.cool||0))&&(!x.final||base.every(y=>sd[y.id])));}
function nearSide(){if(mission||player.inside||player.car)return null;return sideAvail().find(x=>d2(x.pos,ppos)<2.6)||null;}
function updSideMarkers(){const av=sideAvail();for(const sm of SIDE){if(!sm.g)continue;const on=av.includes(sm)&&!mission&&!player.inside&&!cut.active;sm.g.visible=on;if(on)sm.g.userData.sp.position.y=2.6+Math.sin(now*3)*0.25;}}
function startSide(sm){big(sm.name,'Новая миссия',2.5);startMission(sm.name,async m=>{m.side=true;await sm.run(m,sm);}).then(ok=>{if(ok){save.side=save.side||{};save.side[sm.id]=1;radioNews(sm.id);sfx.ok();if(sm.extra)big('Ограбление удалось!','Через 10 минут можно повторить',3.5);else if(!sm.final)big('Миссия пройдена!',sideAvail().some(x=>x.final)?'Открыта последняя миссия «Т» — Тайник Жабы!':'',3.5);saveGame(true);}});}

// ---------- OPEN WORLD JOBS ----------
function randomDoorPt(min,max){let b=null;for(let k=0;k<200;k++){const n=pick(LAX.pn),p=new V3(n[0],0,n[1]),d=d2(p,ppos);if(n[0]<850||solid(p.x,p.z))continue;b=p;if(d>=min&&d<=max)return p;}return b;}
async function pizzaJob(m){m.pizza=true;let earned=0;toast('Смена началась! Возьми скутер или любую машину.');
  if(!cars.some(c=>c.T.bike&&d2(c.g.position,ppos)<30))ensureScooter();
  for(let k=1;k<=5;k++){if(m.stop)break;const dest=randomDoorPt(90,260);const tl=Math.round(d2(dest,ppos)/8+20);deadline(tl,'Пицца остыла! Клиент отказался.');
    await goTo(dest,`Доставка ${k} из 5: отвези пиццу к метке. Чтобы закончить смену, зайди к Пепе.`,{r:5});
    const left=Math.max(0,deadlineT-now);const tip=40+Math.round(left*4);give(tip);earned+=tip;save.stats.deliv++;sfx.cash();toast(`Пицца доставлена! +$${tip}`);clearDeadline();}
  if(earned>0)radioNews('shift');big('Смена окончена',`Заработано $${earned}`,3);}
const NAMES=['Гоша Шнурок','Толик Бульдог','Вася Кирпич','Жора Таракан','Стасик Пончик','Лёха Ведро','Кеша Сосиска'];
async function contract(m){const name=pick(NAMES);const rew=rint(8,15)*100;
  await cutscene([{cam:[camera.position.x,camera.position.y,camera.position.z,ppos.x,1.6,ppos.z],who:'bar',t:`Есть заказ. Бандит ${name} кошмарит наш район. Завали его, и получишь ${rew} баксов.`,vt:'Есть заказ. Один бандит кошмарит наш район. Завали его, и получишь хорошие бабки.'}]);
  const p=randomDoorPt(120,250);const t=addPerson('target',{m:'jacket',shirt:'#7209b7',pants:'#222',skin:pick(SKIN),hair:'#111',hat:'#f72585'},p.x,p.z);placeLater(t);t.hp=t.max=120;t.walkSpd=1.3;t.keep=true;
  const gs=[0,1].map(i=>{const g=addPerson('enemy',{m:'work',shirt:'#3c096c',pants:'#222',skin:pick(SKIN),hair:'#111'},p.x+1+i,p.z+1);g.leader=t;g.hp=g.max=70;g.crimeKO=true;g.keep=true;g.aggroR=14;return g;});
  m.cleanup.push(()=>{removePerson(t);gs.forEach(removePerson);});
  t.onKO=()=>gs.forEach(g=>g.aggro=true);
  setTarget(t.g.position);objective(`Заказ: найди и убери бандита ${name} (метка на карте). С ним охрана!`);
  await until(()=>t.ko);radioNews('contract');give(rew);save.stats.contracts++;sfx.cash();big('Заказ выполнен',`+$${rew}`,2.5);await sleep(1);}
let RB=null;const robHud=()=>$('rob');
function robBag(I){const bag=new THREE.Mesh(new THREE.SphereGeometry(0.35,10,8).scale(1,1.1,0.9),M('#c9a66b'));bag.position.set(I.spot.x,1.45,I.spot.z-1.4);scene.add(bag);RB.bagM=bag;}
function robAimed(I){if(player.car||player.cur==='fists'||!I.clerk)return false;const C=I.clerk.g.position;const d=d2(ppos,C);if(d>9)return false;const a=Math.abs(wrapA(Math.atan2(C.x-ppos.x,C.z-ppos.z)-(player.aiming?player.yaw:player.g.rotation.y)));return a<0.5&&(player.aiming||d<4.6||isTouch);}
function holdF(){return !!(keys.KeyF||tbtn.act);}
function robTell(t,pr){const e=robHud();e.classList.remove('hide');e.querySelector('span').textContent=t;e.querySelector('i').style.width=Math.max(0,Math.min(100,pr*100))+'%';}
function updRob(){const S_=player.inside&&INT[player.inside];SEC.out();if(S_&&S_.sec&&SEC.act(S_))return;if(updBigShops())return;if(updStaff())return;const id=player.inside,I=id&&INT[id];if(mission&&mission.sec&&!RB)return;
  // police head start countdown after leaving with the money
  if(RB&&RB.done){const left=RB.headT-now;if(!RB.called){if(left>0)robTell(`Фора: ${Math.ceil(left)} сек до звонка в полицию`,left/RB.headMax);else{RB.called=true;const S=SP[RB.id];const Iq=INT[RB.id];if(Iq.clerk){Iq.clerk.calling=true;setTimeout(()=>{Iq.clerk.calling=false;},6000);}bark('cashier','Алло, полиция! Меня ограбили!');
      const quiet=Iq.pcBroken&&Iq.alarmOff&&!Iq.killed;const sev=(quiet?(Math.random()<0.7?0:1):2)+(Iq.big?1:0);if(quiet)toast(sev?'Тебя всё-таки заметили: 1 звезда':'Тихое ограбление! Полиция ничего не знает');
      if(!RB.alarmed&&sev){report(sev,S.door.clone(),crimeCar(S.door),++crimeSeq);if((RB.camBroken||Iq.pcBroken)&&!RB.selfie){W.outfit=-1;toast('Камера разбита: полиция не знает, как ты выглядишь!');}}robHud().classList.add('hide');RB=null;}}return;}
  if(!I||!I.rob||!OW()||(mission&&!RB)||cut.active){if(RB&&!RB.done){robHud().classList.add('hide');if(INT[RB.id].clerk)INT[RB.id].clerk.scared=false;if(!RB.bagTaken){if(RB.bagM)scene.remove(RB.bagM);RB=null;}}else if(!RB)robHud().classList.add('hide');
    if(RB&&!RB.done&&!I){} return;}
  const S=SP[id];
  // disable alarm (hold F)
  if(!I.alarmOff&&d2(ppos,I.alarm)<1.8&&holdF()){I.alarmT=(I.alarmT||0)+dt;robTell('Отключаешь сигнализацию…',I.alarmT/2.2);if(I.alarmT>=2.2){I.alarmOff=true;I.alarmM.material.color.set('#113311');sfx.ok();toast('Сигнализация отключена! Фора будет больше');}return;}else I.alarmT=0;
  // crack the safe (hold F)
  if(I.safe&&d2(ppos,I.safe)<1.9&&holdF()){if(now<(I.safeCool||0)){if(now>(I.safeMsg||0)){I.safeMsg=now+2;toast('Сейф пустой');}return;}if(!I.code){if(now>(I.safeMsg||0)){I.safeMsg=now+3;toast('Сейф на коде! Долго целься в кассира — он скажет код');}return;}I.safeT=(I.safeT||0)+dt;robTell('Вводишь код от сейфа…',I.safeT/1.6);if(Math.random()<dt*3)beep(1800+Math.random()*600,.03,'square',.02);
    if(I.safeT>=1.6){I.safeT=0;I.safeCool=now+240;const r=I.big?TAKE.vault:TAKE.safe;const v=Math.round(rnd(r[0],r[1])/50)*50;give(v);sfx.cash();toast(`Сейф открыт! +$${v}`);if(!RB)RB={id,money:0,max:0,t:now,reachT:0,safeOnly:true};}return;}else if(!holdF())I.safeT=0;
  if(!RB&&player.cur==='fists'&&player.aiming&&I.clerk&&d2(ppos,I.clerk.g.position)<6)prankBanana(I);
  if(!RB&&robAimed(I)){if(now<(S.cool||0)){if(now>(I.emptyMsg||0)){I.emptyMsg=now+3;bark('cashier','Касса пустая! Меня уже грабили!');}return;}
    RB={id,money:0,max:takeOf(id),t:now,reachT:0,camBroken:false};S.cool=now+(I.big?300:150);if(I.guards)for(const g of I.guards)if(!g.ko){g.aggro=true;}prankStart(id,I);I.clerk.scared=true;bark('max',pick(['Это ограбление! Гони бабки!','Не дёргайся! Бабки в пакет, и все живы!']));
    setTimeout(()=>bark('cashier',pick(['Ой! Не стреляйте! Сейчас, сейчас…','Хорошо, хорошо! Только не нервничайте!','Только не трогайте мои булочки!'])),1400);}
  if(!RB||RB.done)return;
  if(RB.safeOnly){if(robAimed(I)){RB.safeOnly=false;RB.max=takeOf(id);I.clerk.scared=true;S.cool=now+150;}else return;}
  if(I.cam&&!I.cam.userData.broken&&I.cam.visible===false){}
  const aimed=robAimed(I);const C=I.clerk;if(aimed&&I.sec)SEC.clerkCard(I);
  if(aimed&&I.safe&&!I.code){I.codeAim=(I.codeAim||0)+dt;if(I.codeAim>(I.big?14:9)){I.code=true;bark('cashier','Ладно, ладно! Код от сейфа: четыре, семь, один, девять!');toast('Код от сейфа: 4719. Сейф в подсобке!');}}
  if(!RB.bag){if(RB.faint){C.scared=false;C.reach=false;const nr=d2(ppos,I.spot)<2.4;if(nr&&holdF())RB.money=Math.min(RB.max,RB.money+150*dt);robTell(nr?`Держи F — собираешь деньги сам: $${RB.money|0} из $${RB.max}`:'Кассир в обмороке! Подойди к кассе и держи F',RB.money/RB.max);if(RB.money>=RB.max){RB.bag=true;robBag(I);}}
    else if(aimed){RB.reachT=Math.max(0,RB.reachT-dt*2);C.scared=true;C.reach=false;const rate=RB.max/(I.big?14:7)*(RB.hurry>now?2:1);if(!(RB.jam>now))RB.money=Math.min(RB.max,RB.money+rate*dt);robTell(`Кассир складывает деньги: $${RB.money|0} из $${RB.max}`+(RB.hurry>now?' (быстрее!)':' · F — поторопить'),RB.money/RB.max);
      if(RB.money>=RB.max){RB.bag=true;C.scared=true;if(!prankBagFull(I,C))bark('cashier','Всё! Больше нет! Берите пакет!');robBag(I);}}
    else if(!I.alarmOff&&!RB.alarmed){RB.reachT+=dt;C.scared=false;C.reach=true;robTell(RB.reachT<1?'Держи кассира на прицеле!':'Кассир тянется к кнопке тревоги! Наведи оружие!',1-RB.reachT/2.6);
      if(RB.reachT>2.6){RB.alarmed=true;C.reach=false;C.scared=true;I.alarmM.material.color.set('#ff2030');if(I.sec)I.sec.al=now;if(Math.random()<0.45)prankSong(S.door);else alarmBell(S.door);report(2,S.door.clone(),crimeCar(S.door),++crimeSeq);toast('Тревога! Полиция уже едет!');}}
    else{C.scared=true;robTell('Держи кассира на прицеле, пока он складывает деньги',RB.money/RB.max);}}
  else{robTell('F — забрать пакет с деньгами',1);if(d2(ppos,I.spot)<2.4&&holdF()){RB.bagTaken=true;RB.done=true;scene.remove(RB.bagM);if(PR&&PR.id===RB.id&&Math.random()<0.35)give(prankCoins(I));else give(RB.max);if(RB.extra)setTimeout(()=>toast('В пакете ещё банан и рулон бумаги!'),1200);save.stats.rob++;radioNews(INT[RB.id]&&RADL[RB.id]&&Math.random()<0.7?RB.id:'rob');sfx.cash();
      const head=RB.alarmed?0:(I.alarmOff?15:10);RB.headT=now+head;RB.headMax=Math.max(head,1);C.scared=false;toast(RB.alarmed?`+$${RB.max}! Беги!`:`+$${RB.max}! У тебя ${head} секунд форы. Беги!`);if(RB.alarmed){RB.called=true;robHud().classList.add('hide');RB=null;}}}}
// ---------- ROBBERY PRANKS ----------
const PRK={pool:['fee','selfie','watch','jam','faint','throw','granny','buyer','guard'],last:[]};let PR=null;const PFLY=[];
const propM={};function pM(c){return propM[c]||(propM[c]=new THREE.MeshLambertMaterial({color:c}));}
function mkProp(k){let g;
  if(k==='bag'){g=new THREE.Mesh(new THREE.BoxGeometry(.3,.38,.18),pM('#c9a66b'));}
  else if(k==='phone'){g=new THREE.Mesh(new THREE.BoxGeometry(.09,.17,.02),pM('#111'));}
  else if(k==='card'){g=new THREE.Mesh(new THREE.BoxGeometry(.16,.1,.01),pM('#ff4d8d'));}
  else if(k==='banana'){g=new THREE.Mesh(new THREE.TorusGeometry(.13,.035,6,12,2.2),pM('#ffd60a'));g.rotation.z=2.2;}
  else if(k==='roll'){g=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.13,12),pM('#ffffff'));}
  else if(k==='chips'){g=new THREE.Mesh(new THREE.BoxGeometry(.2,.26,.08),pM(pick(['#e63946','#ffb703','#3a86ff'])));}
  else if(k==='loaf'){g=new THREE.Mesh(new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(.07,.22,4,8):new THREE.CylinderGeometry(.07,.07,.3,8),pM('#c68b3c'));g.rotation.z=Math.PI/2;}
  else if(k==='money'){g=new THREE.Mesh(new THREE.BoxGeometry(.16,.04,.08),pM('#2d9d4f'));}
  else if(k==='coin'){g=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.015,10),pM('#ffd166'));}
  else if(k==='purse'){g=new THREE.Mesh(new THREE.BoxGeometry(.26,.2,.1),pM('#7b2cbf'));}
  else if(k==='chair'){g=new THREE.Group();const m=pM('#6c584c');const s=new THREE.Mesh(new THREE.BoxGeometry(.5,.08,.5),m);s.position.y=.47;g.add(s);const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.55,.06),m);b.position.set(0,.75,-.24);g.add(b);for(const x of [-.21,.21])for(const z of [-.21,.21]){const l=new THREE.Mesh(new THREE.BoxGeometry(.05,.47,.05),m);l.position.set(x,.23,z);g.add(l);}}
  g.castShadow=true;return g;}
function prHold(p,k,left){const u=(p.g||p).userData;const m=mkProp(k);m.position.set(0,-(u.hand||.4)-.05,.05);(left?u.elbL:u.elbR).add(m);(p.props||(p.props=[])).push(m);return m;}
function dropProps(p){if(!p||!p.props)return;for(const m of p.props)if(m.parent)m.parent.remove(m);p.props=[];}
function prAct(p,k,dur){dropProps(p);p.pact={k,t0:now,end:now+dur};}
function handPos(p,left){const u=p.g.userData;const v=new V3(0,-.45,.07);(left?u.elbL:u.elbR).localToWorld(v);return v;}
function prFly(k,from,to,dur,arc,onHit){const m=mkProp(k);m.position.copy(from);scene.add(m);PFLY.push({m,from:from.clone(),to:to.clone(),t:0,dur,arc,onHit});}
function poseAct(p){const u=p.g.userData,a=p.pact,t=now-a.t0,k=a.k;
  if(k==='bag'){u.armR.rotation.x=-1.55+Math.sin(t*5)*0.08;u.armR.rotation.z=0.1;u.elbR.rotation.x=-0.45;u.headG.rotation.z=0.15;}
  else if(k==='stuff'){const ph=Math.sin(t*11);u.armR.rotation.x=-0.5-1.1*Math.max(0,ph);u.armL.rotation.x=-0.5-1.1*Math.max(0,-ph);u.elbR.rotation.x=u.elbL.rotation.x=-0.6;u.torso.rotation.y=ph*0.35;u.root.rotation.x=0.18;}
  else if(k==='selfie'){u.armR.rotation.x=-1.75;u.armR.rotation.z=0.35;u.elbR.rotation.x=-0.15;u.armL.rotation.x=-2.5;u.armL.rotation.z=0.2;u.elbL.rotation.x=-1.3;u.headG.rotation.z=0.22;u.headG.rotation.y=0.2;if(u.mouth)u.mouth.scale.set(1.4,0.9,1);}
  else if(k==='watch'){u.armL.rotation.x=-1.1;u.armL.rotation.z=0.35;u.elbL.rotation.x=-1.75;u.headG.rotation.x=0.38;u.headG.rotation.y=-0.25;u.armR.rotation.x=-0.3+Math.sin(t*7)*0.25;u.elbR.rotation.x=-0.9;}
  else if(k==='bang'){const b=Math.abs(Math.sin(t*10));u.armR.rotation.x=-2.3+b*1.5;u.elbR.rotation.x=-0.9+b*0.6;u.armL.rotation.x=-0.6;u.elbL.rotation.x=-1.2;u.root.rotation.x=0.22;u.headG.rotation.x=0.35;}
  else if(k==='card'){u.armR.rotation.x=-1.5;u.elbR.rotation.x=-0.25;u.armR.rotation.z=0.15;u.headG.rotation.z=-0.18;u.armL.rotation.x=-0.4;u.elbL.rotation.x=-1.5;if(u.mouth)u.mouth.scale.set(1.5,0.8,1);}
  else if(k==='throw'){const q=t/0.7;if(q<0.55){u.armR.rotation.x=-2.9;u.elbR.rotation.x=-1.4;u.torso.rotation.y=0.45;u.root.rotation.x=-0.12;}else{u.armR.rotation.x=-0.7;u.elbR.rotation.x=-0.1;u.torso.rotation.y=-0.35;u.root.rotation.x=0.2;}}
  else if(k==='laugh'){const b=Math.sin(t*16);u.root.rotation.x=0.28+0.1*b;u.armL.rotation.x=u.armR.rotation.x=-0.55;u.armL.rotation.z=-0.35;u.armR.rotation.z=0.35;u.elbL.rotation.x=u.elbR.rotation.x=-1.6;u.headG.rotation.x=-0.3+0.12*b;if(u.mouth)u.mouth.scale.set(1.3,1.6+0.6*b,1);}
  else if(k==='faint'){const q=Math.min(1,t/0.9);p.g.rotation.x=-Math.PI/2*q*q;p.g.position.y+=0.22*q;poseKO(p.g);if(t<0.9){u.root.rotation.z=Math.sin(t*20)*0.15*(1-q);}}
  else if(k==='swing'){const ph=(t*2.2)%1;u.armR.rotation.x=ph<0.5?-2.6:-0.2;u.armR.rotation.z=ph<0.5?0.3:-0.4;u.elbR.rotation.x=-0.4;u.torso.rotation.y=ph<0.5?0.4:-0.4;u.root.rotation.x=0.1;}
  else if(k==='browse'){u.armR.rotation.x=-1.1+Math.sin(t*1.3)*0.5;u.elbR.rotation.x=-0.9;u.armL.rotation.x=-0.8;u.elbL.rotation.x=-1.3;u.headG.rotation.y=Math.sin(t*0.9)*0.5;u.headG.rotation.x=0.15;}
  else if(k==='sleep'){poseSit(p.g);u.headG.rotation.x=0.55+Math.sin(t*1.6)*0.08;u.armL.rotation.x=u.armR.rotation.x=-0.6;u.elbL.rotation.x=u.elbR.rotation.x=-0.9;u.root.position.y=-0.42;}
  else if(k==='wake'){const j=Math.sin(t*14);u.armL.rotation.x=u.armR.rotation.x=-2.7+j*0.4;u.armL.rotation.z=-0.4;u.armR.rotation.z=0.4;u.elbL.rotation.x=u.elbR.rotation.x=-0.3;u.root.position.y=Math.max(0,Math.sin(Math.min(t,0.4)*7.8))*0.25;u.headG.rotation.y=Math.sin(t*9)*0.5;if(u.eyes){for(const e of u.eyes)e.scale.y=1.4;}}
  else if(k==='hurry'){u.armR.rotation.x=-1.2+Math.sin(t*14)*0.5;u.elbR.rotation.x=-1.1;u.armL.rotation.x=-1.2-Math.sin(t*14)*0.5;u.elbL.rotation.x=-1.1;}}
// clerk + prank actor update; returns true if handled
function prankPerson(p){if(p.prankFn){p.prankFn(p);if(p.hitT&&now-p.hitT<.3)poseHit(p.g,1-(now-p.hitT)/.3);return true;}if(!p.pact)return false;if(p.kind==='clerk'&&p.pact.k!=='faint'){const P=p.g.position;p.g.rotation.y+=wrapA(Math.atan2(ppos.x-P.x,ppos.z-P.z)-p.g.rotation.y)*Math.min(1,dt*5);}
  if(now>p.pact.end){if(p.pact.k==='faint'){p.g.rotation.x=0;p.g.position.y=0;setIcon(p,null);}dropProps(p);p.pact=null;return false;}
  if(p.pact.k!=='faint')animOld(p.g,0,p.t,false,p.pact.talk&&now<p.pact.talk);poseAct(p);return true;}
function prEv(dt2,fn){if(PR)PR.ev.push({t:now+dt2,fn});}
function prAt(I,dx,dz){return new V3(I.spot.x+dx,0,I.spot.z+dz);}
function prankStart(id,I){prankEnd();const C=I.clerk;PR={id,I,C,ev:[],actors:[],t0:now,did:{}};
  const pool=PRK.pool.filter(k=>!PRK.last.includes(k));const pk=[];while(pk.length<2&&pool.length){const k=pool.splice(rint(0,pool.length-1),1)[0];if(k==='faint'&&pk.includes('jam')||k==='jam'&&pk.includes('faint'))continue;pk.push(k);}PRK.last=pk.slice();PR.pk=pk;
  for(const k of pk)prSetup[k](PR);}
const prSetup={
  fee:R=>prEv(4.2,()=>{prAct(R.C,'bag',3.2);prHold(R.C,'bag');bark('cashier','Пакет нужен? Он стоит два рубля.');prEv(3.4,()=>{bark('max','Да вы охренели?!');player.money=Math.max(0,player.money-2);toast('−$2 за пакет');});}),
  selfie:R=>prEv(4.5,()=>{prAct(R.C,'selfie',3);prHold(R.C,'phone');bark('cashier','Улыбочку! Это селфи для полиции.');prEv(1.9,()=>{const h=handPos(R.C);const L=new THREE.PointLight('#ffffff',6,9);L.position.copy(h);scene.add(L);puff(h.x,h.y,h.z,'#ffffff',1.2,0.2,0,1);beep(2400,.05,'square',.05);noise(.06,3000,.12);setTimeout(()=>scene.remove(L),120);if(RB)RB.selfie=true;toast('Кассир сфоткал тебя для полиции!');});}),
  watch:R=>prEv(3.5,()=>{prAct(R.C,'watch',2.8);R.C.pact.talk=now+2.6;bark('cashier','Можно побыстрее? У меня смена через пять минут кончается.');prEv(2.9,()=>{prAct(R.C,'hurry',2.5);if(RB)RB.hurry=now+8;});}),
  jam:R=>{R.jam=true;},
  faint:R=>{R.faint=true;},
  throw:R=>prEv(3.2,()=>{prAct(R.C,'throw',0.9);prHold(R.C,'loaf');bark('cashier','Вот тебе батон!');prEv(0.4,()=>{dropProps(R.C);const from=handPos(R.C);const to=ppos.clone();to.y=1.55;prFly('loaf',from,to,0.45,1.2,()=>{sfx.punch();hurtFlash();player.hitT=now;for(let i=0;i<6;i++)puff(ppos.x+rnd(-.3,.3),1.5,ppos.z+rnd(-.3,.3),'#e9c46a',0.25,0.5,rnd(-1,1),1);});prEv(1.3,()=>bark('cashier','Ладно, ладно, сдаюсь!'));});}),
  granny:R=>{const q=prAt(R.I,1.4,1.6);const g=addPerson('actor',{m:'granny',shirt:'#c77dff',pants:'#5a189a',skin:'#f6cfb0',hair:'#dddddd',hs:0},q.x,q.z);pushOut(g.g.position,0.4);g.g.scale.setScalar(0.9);prHold(g,'purse');g.home=g.g.position.clone();g.st='queue';g.hits=0;g.prank=1;g.hp=g.max=60;g.onHurt=p=>{if(p.st==='queue')p.st='go';};R.actors.push(g);
    g.prankFn=p=>{const P=p.g.position,u=p.g.userData;const d=d2(P,ppos);
      if(p.st==='queue'){face(p,ppos.x,ppos.z);animOld(p.g,0,p.t,false,p.talkT>now);u.armR.rotation.x=-0.25;u.elbR.rotation.x=-1.3;u.root.rotation.x=0.18;if(now-R.t0>2.6&&!p.said){p.said=1;p.talkT=now+2.5;bark('granny','Молодой человек, тут вообще-то очередь!');}if(now-R.t0>5.5&&p.hits<3)p.st='go';}
      else if(p.st==='go'){moveTo(p,ppos.x,ppos.z,2.4);animHuman(p.g,p.spd,p.t,false,false);if(d<1.1){p.st='hit';p.hitT0=now;p.nextHit=now+0.25;bark('granny','Вот тебе, хулиган! Вот тебе!');}}
      else if(p.st==='hit'){face(p,ppos.x,ppos.z);animOld(p.g,0,p.t,false,true);p.pact={k:'swing',t0:p.hitT0,end:1e9};poseAct(p);p.pact=null;if(d>1.6)p.st='go';
        if(now>p.nextHit){p.nextHit=now+0.45;p.hits++;sfx.punch();player.hitT=now;hurtFlash();if(!ADM.god)player.hp=Math.max(1,player.hp-2);puff(ppos.x,1.4,ppos.z,'#ffffff',0.5,0.15,0,0.9);if(p.hits===2)bark('max','Ай! Бабушка, больно!');}
        if(p.hits>=4){p.st='back';}}
      else if(p.st==='back'){const dd=moveTo(p,p.home.x,p.home.z,1.6);animHuman(p.g,p.spd,p.t,false,false);if(dd<0.2){p.st='queue';p.said=1;}}};},
  buyer:R=>{const q=prAt(R.I,-2.8,1.2);const b=addPerson('actor',{m:'tee',shirt:'#90e0ef',pants:'#023e8a',skin:'#e0ac69',hair:'#5c3d2e',hs:1},q.x,q.z);pushOut(b.g.position,0.4);b.g.rotation.y=-Math.PI/2;prHold(b,'chips');b.st='browse';b.prank=1;b.hp=b.max=60;b.onHurt=p=>{p.st='pay';};R.actors.push(b);
    b.prankFn=p=>{const u=p.g.userData;
      if(p.st==='browse'){animOld(p.g,0,p.t,false,p.talkT>now);p.pact={k:'browse',t0:R.t0,end:1e9};poseAct(p);p.pact=null;if(now-R.t0>3.5&&!p.said){p.said=1;p.talkT=now+2.5;bark('buyer','Хм, с паприкой или с сыром…');}if(Math.random()<dt*0.4&&p.props[0])p.props[0].material=pM(pick(['#e63946','#ffb703','#3a86ff','#06d6a0']));if(RB&&RB.done||!RB&&now-R.t0>4)p.st='pay';}
      else if(p.st==='pay'){const t=R.I.spot;const dd=moveTo(p,t.x+0.6,t.z,1.6);animOld(p.g,p.spd,p.t,false,p.talkT>now);u.armR.rotation.x=-1.2;u.elbR.rotation.x=-0.6;if(dd<0.3){face(p,R.C.g.position.x,R.C.g.position.z);if(!p.paid){p.paid=1;p.talkT=now+2.5;bark('buyer','Мне вот эти чипсы, пожалуйста.');}}}};},
  guard:R=>{const ex=R.I.exit;const cx=ex.x+2.3,cz=ex.z-0.6;const ch=mkProp('chair');ch.position.set(cx,0,cz);ch.rotation.y=Math.PI;scene.add(ch);R.chair=ch;
    const gd=addPerson('actor',{m:'work',peak:1,shirt:'#343a40',pants:'#212529',skin:'#c68642',hair:'#111',hat:'#212529'},cx,cz);gd.g.rotation.y=Math.PI;gd.st='sleep';gd.prank=1;gd.hp=gd.max=100;gd.onHurt=p=>{if(p.st!=='wake'){p.st='wake';p.w0=now;setIcon(p,TEX.alert);bark('guard','А? Что? Стоять!');}};R.actors.push(gd);const zt=iconTex('Z',null,'#ffffff');setIcon(gd,zt);gd.zt=zt;
    gd.prankFn=p=>{const P=p.g.position,u=p.g.userData;if(p.icon){p.icon.position.set(P.x+0.25,1.9+((now*0.6)%1)*0.5,P.z);p.icon.material.opacity=1-((now*0.6)%1);}
      if(p.st==='sleep'){animOld(p.g,0,p.t,false,false);p.pact={k:'sleep',t0:0,end:1e9};poseAct(p);p.pact=null;if(Math.random()<dt*0.25)noise(.4,180,.04);if(RB&&RB.done&&RB.id===R.id&&d2(ppos,P)<5){p.st='wake';p.w0=now;setIcon(p,TEX.alert);bark('guard','А? Что? Стоять!');}}
      else if(p.st==='wake'){face(p,ppos.x,ppos.z);animOld(p.g,0,p.t,false,true);p.pact={k:'wake',t0:p.w0,end:1e9};poseAct(p);p.pact=null;if(now-p.w0>2.4){p.st='back';p.w0=now;bark('guard','Хр-р-р… пять минуточек…');setIcon(p,p.zt);p.g.rotation.y=Math.PI;}}
      else if(p.st==='back'){animOld(p.g,0,p.t,false,true);p.pact={k:'sleep',t0:0,end:1e9};poseAct(p);p.pact=null;if(now-p.w0>2.5)p.st='zz';}
      else {animOld(p.g,0,p.t,false,false);p.pact={k:'sleep',t0:0,end:1e9};poseAct(p);p.pact=null;}};}
};
function prankEnd(){if(!PR)return;for(const a of PR.actors)removePerson(a);if(PR.chair)scene.remove(PR.chair);if(PR.C){if(PR.C.pact&&PR.C.pact.k==='faint'){PR.C.g.rotation.x=0;PR.C.g.position.y=0;setIcon(PR.C,null);}dropProps(PR.C);PR.C.pact=null;}PR=null;}
function prankBagFull(I,C){if(!PR||PR.faint||Math.random()>0.5)return false;prAct(C,'stuff',2.4);bark('cashier','Берите всё! Бананы тоже! И туалетную бумагу!');const bp=new V3(I.spot.x,1.45,I.spot.z-1.4);
  ['money','banana','money','roll','money','chips'].forEach((k,i)=>prEv(0.25+i*0.33,()=>{const f=C.g.position.clone();f.y=1.3;f.x+=rnd(-.4,.4);prFly(k,f,bp,0.45,0.7,()=>noise(.04,900,.05));}));RB.extra=true;return true;}
function prankCoins(I){const N=14,P0=new V3(I.spot.x,1.0,I.spot.z+0.3);bark('max','Бляха, бабки рассыпались!');noise(.3,2500,.12);const share=Math.round(RB.max*0.4/N);const cs=[];
  for(let i=0;i<N;i++){const m=mkProp('coin');m.position.copy(P0);scene.add(m);const a=rnd(0,Math.PI*2),s=rnd(1.5,4);cs.push({m,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(2,4.5),v:share});}
  PFLY.push({coins:cs,t:0});toast('Мешок порвался! Собери монеты!');return Math.round(RB.max*0.6);}
function prankBanana(I){if(now<(I.banT||0))return;I.banT=now+14;const C=I.clerk;const b=prHold(player,'banana');player.g.userData.elbR.rotation.x=-0.3;bark('max','Это ограбление! У меня… банан.');setTimeout(()=>{if(b.parent)b.parent.remove(b);},3200);
  setTimeout(()=>{prAct(C,'laugh',3);C.pact.talk=now+2.5;bark('cashier','Банан? Серьёзно? Ха-ха-ха!');},1700);}
function prankSong(pos){const mel=[67,64,64,65,62,62,60,62,64,65,67,67,67];mel.forEach((n,i)=>beep(440*Math.pow(2,(n-69)/12),.22,'triangle',.07*clamp(1-d2(pos,WP)/80,0.1,1),i*0.26));setTimeout(()=>bark('cashier','Ой, это не та кнопка…'),900);}
function updPranks(){for(let i=PFLY.length-1;i>=0;i--){const f=PFLY[i];f.t+=dt;
    if(f.coins){let left=0;for(const c of f.coins){if(!c.m.parent)continue;left++;c.vy-=12*dt;c.m.position.x+=c.vx*dt;c.m.position.z+=c.vz*dt;c.m.position.y+=c.vy*dt;c.m.rotation.x+=dt*9;c.m.rotation.y+=dt*6;if(c.m.position.y<0.05){c.m.position.y=0.05;c.vy*=-0.35;c.vx*=0.6;c.vz*=0.6;}pushOut(c.m.position,0.05);
      if(f.t>0.6&&d2(c.m.position,ppos)<1.1){scene.remove(c.m);give(c.v);beep(1500+rnd(0,400),.06,'square',.04);}}if(!left||f.t>20){for(const c of f.coins)scene.remove(c.m);PFLY.splice(i,1);}continue;}
    const q=Math.min(1,f.t/f.dur);f.m.position.lerpVectors(f.from,f.to,q);f.m.position.y+=Math.sin(q*Math.PI)*f.arc;f.m.rotation.x+=dt*10;f.m.rotation.z+=dt*7;if(q>=1){scene.remove(f.m);PFLY.splice(i,1);if(f.onHit)f.onHit();}}
  if(!PR)return;for(let i=PR.ev.length-1;i>=0;i--)if(now>=PR.ev[i].t){const e=PR.ev.splice(i,1)[0];try{e.fn();}catch(err){}}
  if(RB&&RB.id===PR.id&&!RB.bag&&!RB.done){const f=RB.money/RB.max;
    if(PR.jam&&!PR.did.jam&&f>0.4){PR.did.jam=1;RB.jam=now+3.2;prAct(PR.C,'bang',3.2);bark('cashier','Ну давай же, железяка! Открывайся!');for(let k=0;k<10;k++)prEv(0.1+k*0.3,()=>noise(.06,300,.2));prEv(3.2,()=>sfx.cash());}
    if(PR.faint&&!PR.did.faint&&f>0.3){PR.did.faint=1;RB.faint=true;bark('cashier','Ой… мне что-то плохо…');prEv(1.2,()=>{prAct(PR.C,'faint',1e6);setIcon(PR.C,TEX.star);noise(.25,200,.25);});prEv(3.2,()=>bark('max','Эй! Не спать! Ладно, сам соберу.'));}}
  if(RB&&RB.id===PR.id&&RB.bag&&!RB.done){RB.bagWait=(RB.bagWait||0)+dt;if(RB.bagWait>5&&!PR.did.card&&!PR.faint){PR.did.card=1;prAct(PR.C,'card',3.5);prHold(PR.C,'card');PR.C.pact.talk=now+3.3;bark('cashier','А у вас есть наша скидочная карта? Следующее ограбление со скидкой десять процентов!');}}
  if(RB&&RB.done&&PR.faint&&PR.C.pact&&PR.C.pact.k==='faint'&&PR.C.pact.end>now+5)PR.C.pact.end=now+4;
  if(player.inside!==PR.id){PR.out=(PR.out||0)+dt;if(PR.out>3)prankEnd();}else PR.out=0;}

// ---------- STAFF ROOM (back corridor, CCTV PC, alarm, safe) ----------
const SAFER=0;
function buildStaff(I,c){const {add,box,ox,oz,Hh,df,extM,FT}=c;const wallM=df.wall;
  const fl=add(new THREE.PlaneGeometry(12.6,7.6),RM('conc',{rx:4,ry:2.5,r:.7}),-5,0.305,-12.6);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;
  const cl=add(new THREE.PlaneGeometry(12.6,7.6),new THREE.MeshBasicMaterial({color:'#dcd6cc'}),-5,Hh,-12.6);cl.rotation.x=Math.PI/2;
  box(-11.5,-12.75,1,Hh,8.5,wallM);box(1.5,-12.75,1,Hh,8.5,wallM);
  box(-11.15,-16.5,1.7,Hh,1,wallM);box(-3.35,-16.5,10.7,Hh,1,wallM);box(-9.5,-16.5,1.6,Hh-3,1,wallM,3,false);
  box(-8,-10.5,0.3,Hh,3,'#cbbfae');box(-8,-14.8,0.3,Hh,2.4,'#cbbfae');box(-8,-12.8,0.3,Hh-3,1.6,'#cbbfae',3,false);
  // outside skin + roof of the wing
  for(const [x,z,w,d] of [[-12.08,-13.1,0.15,8.1],[2.08,-13.1,0.15,8.1],[-11.15,-17.08,1.85,0.15],[-3.25,-17.08,10.9,0.15]]){const m=add(new THREE.BoxGeometry(w,Hh+0.6,d),extM,x,(Hh+0.6)/2,z);m.castShadow=true;}
  add(new THREE.BoxGeometry(1.75,Hh-2.4,0.15),extM,-9.5,3+(Hh-2.4)/2,-17.08);
  const rf=add(new THREE.BoxGeometry(14.5,0.5,8.6),M('#55585f'),-5,Hh+0.35,-13);rf.castShadow=false;
  const sg=add(new THREE.PlaneGeometry(1.5,0.5),new THREE.MeshBasicMaterial({map:textTex('ПЕРСОНАЛ','#fff','#c1121f')}),-9.5,3.4,-7.98);
  const sg2=add(new THREE.PlaneGeometry(1.5,0.5),new THREE.MeshBasicMaterial({map:textTex('СЛУЖЕБНЫЙ ВХОД','#fff','#3a3d44')}),-9.5,3.4,-17.2);sg2.rotation.y=Math.PI;
  // back door (swings)
  const pv=new THREE.Group();pv.position.set(ox-10.3,0,oz-16.5);scene.add(pv);pv.position.y=.27;doorLeaf(pv,1,1.55,2.7,'steel');
  DOORS.push({x:ox-9.5,z:oz-16.5,piv:[[pv,-1]],open:0,id:I.id+'_b'});
  // furniture
  box(-4,-12.4,2.2,0.8,1.2,'#8d6e63');box(-4,-12.4,2.4,0.06,1.4,'#a1887f',0.8,false);PRP.put('sofa',ox-5.5,.29,oz-9.6,0,1);addRect(ox-6.8,oz-10.2,ox-4.2,oz-9);box(-11,-14,0.5,1.9,1.2,'#adb5bd');
  // security desk with CCTV PC
  box(0.3,-11.2,1.2,0.85,2.2,'#495057');const mon=add(new THREE.BoxGeometry(0.12,0.62,0.95),M('#111'),0.35,1.25,-11.2);
  const scrT=canvasTex(128,96,(x)=>{x.fillStyle='#1b263b';x.fillRect(0,0,128,96);x.strokeStyle='#415a77';for(let i=0;i<4;i++){x.strokeRect((i%2)*64+2,(i>>1)*48+2,60,44);}x.fillStyle='#e0e1dd';x.fillRect(10,30,14,18);x.fillRect(80,22,10,22);x.fillStyle='#ff2030';x.font='bold 14px sans-serif';x.fillText('● REC',4,92);});
  const scr=add(new THREE.PlaneGeometry(0.85,0.52),new THREE.MeshBasicMaterial({map:scrT}),0.28,1.27,-11.2);scr.rotation.y=-Math.PI/2;
  I.pc=new V3(ox-0.6,0,oz-11.2);I.pcM=scr;I.pcObj=mon;I.pcPos=new V3(ox+0.3,1.25,oz-11.2);
  // alarm control panel
  box(-2.2,-15.85,0.8,1,0.25,'#c1121f',1.2,false);const alL=add(new THREE.SphereGeometry(0.12,10,8),new THREE.MeshBasicMaterial({color:'#550000'}),-2.2,2.4,-15.7);
  I.alarm=new V3(ox-2.2,0,oz-15.1);I.alarmM=alL;I.alarmPos=new V3(ox-2.2,1.7,oz-15.7);
  // safe (not in every store)
  I.safe=null;if(I.big||Math.random()<0.65){PRP.put('safe',ox-6.5,.29,oz-15.3,SAFER,1.05);addRect(ox-7.2,oz-16,ox-5.8,oz-14.8);I.safe=new V3(ox-6.5,0,oz-14.1);}
  I.wing=true;I.clerk&&(I.clerk.canHit=true);}
function inWing(I,P){if(I.sec)return Math.abs(P.x-I.o.x)<11.4&&P.z>I.o.z-26.6&&P.z<=I.o.z-8.55;return I.wing&&P.x>I.o.x-11.4&&P.x<I.o.x+1.4&&P.z>I.o.z-16.4&&P.z<I.o.z-8.55;}
function breakSec(I,what,quiet){if(what==='pc'&&!I.pcBroken){I.pcBroken=true;I.pcM.material=new THREE.MeshBasicMaterial({color:'#050505'});I.pcObj.rotation.z=0.25;sparks(I.pcPos.x,I.pcPos.y,I.pcPos.z,10);noise(.2,1500,.25);toast('Компьютер с записями камер уничтожен!');}
  if(what==='alarm'&&!I.alarmOff){I.alarmOff=true;I.alarmM.material.color.set('#111');sparks(I.alarmPos.x,I.alarmPos.y,I.alarmPos.z,10);noise(.2,900,.25);toast('Сигнализация уничтожена!');}}
function shootSec(from,dir){for(const id in INT){const I=INT[id];if(!I.wing)continue;for(const [w,P] of [['pc',I.pcPos],['alarm',I.alarmPos]]){if(w==='pc'&&I.pcBroken||w==='alarm'&&I.alarmOff)continue;const d=d2(from,P);if(d>14)continue;const a=Math.abs(wrapA(Math.atan2(P.x-from.x,P.z-from.z)-dir));if(a<0.1+0.5/d&&los(from,P))breakSec(I,w);}}}
function updStaff(){const id=player.inside,I=id&&INT[id];
  for(const k in INT){const J=INT[k];if(!J.wing||!J.clerk)continue;const C=J.clerk;if(C.ko&&C.koT>40&&player.inside!==k&&d2(C.g.position,ppos)>40){C.ko=C.dead=false;C.hp=C.max;C.g.rotation.x=0;setIcon(C,null);J.tillTaken=false;J.killed=false;}}
  if(!I||!I.wing||!OW()||cut.active)return;const S=SP[id];const zone=inWing(I,ppos)?'wing':'store';
  if(!I.sec&&zone==='wing'&&I.lastZone==='store'&&!RB&&I.clerk&&!I.clerk.ko&&!(I.warnT>now-20)){I.warnT=now;I.warnLeft=6;bark('cashier','Эй! Туда нельзя! Только для персонала!');}
  if(I.warnLeft>0){if(zone!=='wing'||RB||I.clerk.ko)I.warnLeft=0;else{I.warnLeft-=dt;robTell('Кассир видел тебя! Выйди из подсобки',I.warnLeft/6);if(I.warnLeft<=0){I.clerk.calling=true;setTimeout(()=>{I.clerk.calling=false;},5000);bark('cashier','Я предупреждал! Вызываю полицию!');report(1,S.door.clone(),null,++crimeSeq);robHud().classList.add('hide');}}}
  I.lastZone=zone;
  // smash PC / alarm by holding F
  if(!I.pcBroken&&d2(ppos,I.pc)<1.6&&holdF()){I.pcT=(I.pcT||0)+dt;robTell('Ломаешь компьютер с записями камер…',I.pcT/1.8);if(Math.random()<dt*6)noise(.05,700,.12);if(I.pcT>=1.8)breakSec(I,'pc');return true;}else if(!holdF())I.pcT=0;
  // cashier knocked out: take the till yourself
  const C=I.clerk;if(C&&C.ko&&I.spot&&!I.tillTaken&&d2(ppos,I.spot)<2.4){if(RB&&!RB.done&&!RB.bag){robHud().classList.add('hide');RB=null;}
    if(!RB||RB.done){if(holdF()){I.tillT=(I.tillT||0)+dt;robTell('Забираешь деньги из кассы сам…',I.tillT/2.5);if(I.tillT>=2.5){I.tillT=0;I.tillTaken=true;const v=takeOf(id);give(v);save.stats.rob++;sfx.cash();S.cool=now+150;radioNews(RADL[id]?id:'rob');report(I.big?4:3,S.door.clone(),crimeCar(S.door),++crimeSeq);toast(`+$${v}! Кассир в отключке — полиция уже едет (${I.big?4:3} звезды)`);robHud().classList.add('hide');}}else{I.tillT=0;robTell('Держи F — забрать деньги из кассы',0);}return true;}}
  return false;}
const TAKE={shop:[600,1000],clothes:[700,1200],bar:[800,1300],safe:[1000,2000],bank:[4000,7000],bank2:[3500,6000],vault:[8000,15000],jewel:[400,800],jewel2:[400,800],museum:[500,900],casino:[3000,5500]};
function takeOf(id){const r=id.startsWith('shop')?TAKE.shop:TAKE[id]||TAKE.shop;return Math.round(rnd(r[0],r[1])/50)*50;}

// ---------- BANK / JEWELRY / PAWN ----------
function buildBigShop(id,I,c){const {add,box,ox,oz,Hh}=c;const counter=(x,z,w,col)=>{box(x,z,w,1.1,1.2,col||'#b5835a');box(x,z,w+0.2,0.1,1.4,'#6f4e37',1.1,false);};
  const clerk=(look,x,z)=>{const p=addPerson('clerk',look,ox+x,oz+z);p.g.rotation.y=0;p.keep=true;p.home=new V3(ox+x,0,oz+z);I.clerk=p;return p;};
  if(id==='bank'){counter(2,-4,14,'#e9ecef');for(let k=-2;k<=2;k++){const g=add(new THREE.BoxGeometry(0.05,1.6,1.1),shopGlassM,2+k*3,2,-4);g.renderOrder=2;}const gl=add(new THREE.BoxGeometry(14,1.6,0.05),shopGlassM,2,2,-3.45);gl.renderOrder=2;
    for(const x of [-9,9])add(new THREE.CylinderGeometry(0.45,0.5,Hh,14),M('#f8f9fa'),x,Hh/2,3);PRP.put('sofa',ox-6,.29,oz+3,Math.PI/2);addRect(ox-6.7,oz+1.6,ox-5.3,oz+4.4);for(const x of [-10,10]){PRP.put('plant',ox+x,.29,oz+6.8,x,1.1);addRect(ox+x-.4,oz+6.4,ox+x+.4,oz+7.2);}
    add(new THREE.PlaneGeometry(6,1.3),new THREE.MeshBasicMaterial({map:textTex('ЗОЛОТОЙ КОТ','#1d3557','#ffd166')}),2,4,-7.95);
    clerk({m:'fshirt',hs:1,shirt:'#1d3557',pants:'#1d3557',skin:'#f1c27d',hair:'#3b2a1a'},2,-5.4);I.spot=new V3(ox+2,0,oz-2.6);I.big=true;
    I.guardSpots=[new V3(ox-7,0,oz+5),new V3(ox+8,0,oz+5)];}
  if(id==='jewel'){counter(4,-5,8,'#2b2d42');I.cases=[];for(const [x,z] of [[-6,-3],[-6,1],[-6,5],[0,-1],[0,3],[6,3]]){box(x,z,2.4,0.9,1.2,'#2b2d42');const gl=add(new THREE.BoxGeometry(2.3,0.55,1.1),shopGlassM,x,1.18,z);gl.renderOrder=2;
      const gems=new THREE.Group();for(let k=0;k<5;k++){const gm=new THREE.Mesh(new THREE.OctahedronGeometry(0.09),new THREE.MeshStandardMaterial({color:pick(['#ffd166','#4cc9f0','#ff4d6d','#c77dff','#fff']),metalness:.6,roughness:.15}));gm.position.set(ox+x-0.8+k*0.4,1.02,oz+z);gems.add(gm);}scene.add(gems);
      I.cases.push({pos:new V3(ox+x,0,oz+z),gl,gems,broken:false});}
    add(new THREE.PlaneGeometry(6,1.3),new THREE.MeshBasicMaterial({map:textTex('БЛЕСК','#2b2d42','#ffd166')}),0,4,-7.95);
    clerk({m:'fshirt',shirt:'#2b2d42',pants:'#111',skin:'#e0ac69',hair:'#111'},4,-6.2);I.spot=new V3(ox+4,0,oz-3.6);}
  if(id==='pawn'){counter(0,-4,10,'#7f5539');for(let k=-3;k<=3;k++){{box(k*2.8,-7.85,2.2,2.6,.08,'#7a4b2a',0);addRect(ox+k*2.8-1.1,oz-7.9,ox+k*2.8+1.1,oz-7.2);for(const q of [-1.07,1.07])box(k*2.8+q,-7.6,.07,2.6,.6,'#9c6644',0,false);for(let y=0;y<4;y++){box(k*2.8,-7.6,2.2,.06,.6,'#9c6644',.31+y*.76,false);if(y<3)for(let q=-.75;q<=.76;q+=.5)pawnItem(add,k*2.8+q,.37+y*.76,-7.55);}}}for(const [x,z,cl] of [[-8,3,'#ffd166'],[8,3,'#adb5bd'],[-6,5,'#e63946']])box(x,z,1.2,1,1.2,cl);
    add(new THREE.PlaneGeometry(7,1.3),new THREE.MeshBasicMaterial({map:textTex('СТАРЫЙ ЕНОТ','#3d2b1f','#ffd166')}),0,4,-7.95);
    clerk({m:'jacket',sk:'mm',shirt:'#6f4e37',pants:'#3d2b1f',skin:'#c68642',hair:'#777',hat:'#3d2b1f'},0,-5.4);I.spot=new V3(ox,0,oz-2.6);}}
const BGUARD={m:'work',peak:1,shirt:'#343a40',pants:'#212529',skin:'#8d5524',hair:'#111',hat:'#212529'};
function bankGuards(I){if(!I.guardSpots)return;I.guards=(I.guards||[]).filter(g=>people.includes(g)&&!g.ko);for(const sp of I.guardSpots){if(I.guards.length>=2)break;const g=addPerson('enemy',BGUARD,sp.x,sp.z);g.hp=g.max=70;g.dmg=5;g.aggroR=0.01;g.crimeKO=true;g.guard=true;g.g.rotation.y=Math.PI;I.guards.push(g);}}
function smashCase(I,cs){if(cs.broken)return;cs.broken=true;cs.gl.visible=false;scene.remove(cs.gems);const P=cs.pos;sparks(P.x,1.2,P.z,10);noise(.25,3200,.3);for(let i=0;i<8;i++)puff(P.x+rnd(-1,1),1.2,P.z+rnd(-.5,.5),'#e0fbfc',0.25,0.4,rnd(0,2),0.9);
  const vr=cs.v||[800,1500],v=Math.round(rnd(vr[0],vr[1])/50)*50;if(cs.cash){give(v);sfx.cash();toast(`${cs.n}: +$${v}`);for(let i=0;i<10;i++)puff(P.x+rnd(-.3,.3),1.2,P.z+rnd(-.3,.3),'#ffd166',.12,.5,rnd(1,3),.9);}else{player.jewels=(player.jewels||0)+v;toast(`${cs.n||'Украшения'} на $${v}! Сдай в ломбард «Старый Енот»`);}
  if(!I.jewelHot){I.jewelHot=true;const S=SP[I.id];if(!I.alarmOff){I.alarmM.material.color.set('#ff2030');alarmBell(S.door);report(2,S.door.clone(),crimeCar(S.door),++crimeSeq);toast('Сработала сигнализация!');}
    else if(I.clerk&&!I.clerk.ko){setTimeout(()=>{if(I.clerk&&!I.clerk.ko){I.clerk.calling=true;bark('cashier','Алло, полиция! Меня ограбили!');report(I.pcBroken?1:2,S.door.clone(),null,++crimeSeq);setTimeout(()=>I.clerk.calling=false,5000);}},10000);}
    I.coolT=now+300;}}
function shootCases(from,dir){const id=player.inside,I=id&&INT[id];if(!I||!I.cases)return;for(const cs of I.cases){if(cs.broken)continue;const d=d2(from,cs.pos);if(d>14)continue;const a=Math.abs(wrapA(Math.atan2(cs.pos.x-from.x,cs.pos.z-from.z)-dir));if(a<0.1+1.1/d)smashCase(I,cs);}}
function updBigShops(){const id=player.inside,I=id&&INT[id];
  for(const B of SEC.ALL){const d=d2(ppos,B.o);if(player.inside!==B.id&&d>60&&d<130&&now>(SP[B.id].cool||0))bankGuards(B);}
  for(const J of SEC.ALL)if(J.cases&&player.inside!==J.id&&now>(J.coolT||0)&&d2(ppos,J.o)>60&&J.cases.some(c=>c.broken)){for(const cs of J.cases){if(cs.broken){cs.broken=false;cs.gl.visible=true;scene.add(cs.gems);}}J.jewelHot=false;}
  if(!I||!OW()||cut.active)return false;
  if(I.cases){const cs=I.cases.find(c=>!c.broken&&d2(ppos,c.pos)<1.9);if(cs){if(holdF()){I.caseT=(I.caseT||0)+dt;robTell(cs.cash?'Разбиваешь автомат…':'Разбиваешь витрину…',I.caseT/0.9);if(I.caseT>=0.9){I.caseT=0;smashCase(I,cs);robHud().classList.add('hide');}return true;}else I.caseT=0;}}
  return false;}
function pawnSell(){const v=player.jewels||0;if(!v){toast('У тебя нет украшений. Их можно добыть в ювелирном «Блеск»');return;}give(v);player.jewels=0;sfx.cash();toast(`Ломбард купил украшения: +$${v}`);}

let bellT=0;function alarmBell(pos){bellT=8;const ring=()=>{if(bellT<=0)return;bellT-=0.25;const v=clamp(1-d2(pos,WP)/80,0.05,1);beep(1650,.1,'square',.05*v);beep(1250,.1,'square',.05*v,.12);setTimeout(ring,250);};ring();}
function shootCams(from,dir){for(const id in INT){const I=INT[id];if(!I.cam||I.cam.userData.broken)continue;const C=I.cam.position;const d=d2(from,C);if(d>25)continue;const a=Math.abs(wrapA(Math.atan2(C.x-from.x,C.z-from.z)-dir));if(a<0.12+0.4/d&&player.pitch<0.2){I.cam.userData.broken=true;I.cam.rotation.z=0.9;I.camLed.visible=false;sparks(C.x,C.y-0.3,C.z,8);noise(.15,1200,.2);toast('Камера наблюдения разбита!');if(RB&&RB.id===id)RB.camBroken=true;else I.camBrokenT=now;}}}
async function robStore(m,s){if(now<(s.cool||0)){toast('Касса пустая. Приходи позже.');return;}m.robSpot=true;s.cool=now+150;const rew=rint(4,9)*100;const I=INT[s.id];I.clerk.scared=true;m.cleanup.push(()=>I.clerk.scared=false);
  bark('cashier',pick(['Ой! Не стреляйте! Берите деньги!','Опять грабители! Ладно, ладно…','Только не трогайте мои булочки!']));
  const t0=now;until(()=>now>t0+2.5).then(()=>{report(2,s.door.clone(),crimeCar(s.door),++crimeSeq);}).catch(()=>{});
  await holdAt(I.spot,6,'Кассир складывает деньги… не отходи!');give(rew);save.stats.rob++;sfx.cash();toast(`+$${rew}! Беги, полиция уже едет!`);}

// ---------- MAP ----------
/* ===== Автоподстройка интерфейса под размер экрана ===== */
const UI=(()=>{const st=document.documentElement.style,L={};let key='';
  const pr=document.createElement('div');pr.style.cssText='position:fixed;visibility:hidden;pointer-events:none;left:0;top:0;width:0;height:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(pr);
  // кнопки под правый палец: [от правого края, от низа, размер] при масштабе 1
  const RB={tFire:[0,0,96],tJump:[104,0,66],tWeap:[180,0,58],tRel:[186,68,48],tAct:[94,78,66],tCar:[12,108,66],tAim:[92,154,60],tGas:[0,0,96],tBrake:[108,0,80],tTrick:[112,90,66],tNitro:[196,84,62]};
  const LB={tLeft:[0,0,92],tRight:[108,0,92]};const RW=258,RH=220;
  const put=(id,o)=>{const e=$(id);if(e)for(const k in o)e.style[k]=typeof o[k]==='number'?Math.round(o[k])+'px':o[k];};
  const vis=id=>{const e=$(id);return e&&e.offsetParent!==null||e&&getComputedStyle(e).display!=='none';};
  function fit(){const W=innerWidth,H=innerHeight;if(!W||!H)return;const cs=getComputedStyle(pr),px=k=>parseFloat(cs[k])||0;
    const sl=Math.max(14,px('paddingLeft')),sr=Math.max(14,px('paddingRight')),sb=Math.max(16,px('paddingBottom')),st0=Math.max(isTouch?8:12,px('paddingTop'));
    const hud=$('hud'),obj=$('obj'),lvl=vis('wdesc')?1:0,adm=vis('admBtn')?1:0,rb=vis('rob')?1:0,bu=vis('bust')?1:0;
    const k2=[W,H,sl,sr,sb,st0,hud.offsetHeight,hud.offsetWidth,obj.offsetHeight,$('prompt').offsetHeight,lvl,adm,rb,bu,document.body.classList.contains('incar')].join();if(k2===key)return;key=k2;
    const u=isTouch?clamp(Math.min(W/844,H/390),.72,1.35):clamp(Math.min(W/1280,H/720),.62,1.7);
    const map=isTouch?clamp(H*.29,84,190):180*u;L.u=u;
    st.setProperty('--u',u.toFixed(3));st.setProperty('--map',Math.round(map)+'px');st.setProperty('--vh',H+'px');st.setProperty('--z',isTouch?'1':clamp(u,1,1.6).toFixed(2));
    put('hud',{left:sl,top:st0});put('right',{right:sr,top:st0});
    if(!isTouch){put('toasts',{right:sr,top:st0+map+56*u+(lvl?$('wdesc').offsetHeight+8:0)});const o=26*u,p1=o+(obj.offsetHeight?obj.offsetHeight+10*u:0);put('obj',{bottom:o});put('prompt',{bottom:p1});put('prog',{bottom:p1+$('prompt').offsetHeight+12*u});return;}
    // правая группа влезает между картой и нижним краем и не шире 45% экрана
    const k=clamp(Math.min((H-sb-st0-map-8-10)/RH,(W-sl-sr)*.45/RW,1.3),.55,1.3);L.k=k;
    for(const id in RB){const b=RB[id];put(id,{right:sr+b[0]*k,bottom:sb+b[1]*k,width:b[2]*k,height:b[2]*k,left:'auto',top:'auto'});}
    for(const id in LB){const b=LB[id];put(id,{left:sl+b[0]*k,bottom:sb+b[1]*k,width:b[2]*k,height:b[2]*k});}
    const s=Math.max(40,48*u),mr=sr+map+8+8;put('tMap',{right:mr,top:st0,width:s,height:s});put('tPause',{right:mr+s+8,top:st0,width:s,height:s});
    // звёзды и приметы встают левее карты, под кнопками карты и паузы
    put('stars',{position:'fixed',right:mr,top:st0+s+6});const wr=Math.max(mr,sr+158*k);put('wdesc',{position:'fixed',right:wr,top:st0+s+8+26*u,maxWidth:158*u});
    // слева под полосками здоровья: одежда или меню машины, рядом короткие сообщения
    const hb=st0+hud.offsetHeight+8,c=Math.max(44,56*k);put('tCloth',{left:sl,top:hb,width:c,height:c});put('tCarMenu',{left:sl,top:hb,width:c,height:c});
    const tx=sl+c+10;put('wheelie',{left:tx,top:hb});put('toasts',{left:tx,right:'auto',top:hb+22*u,alignItems:'flex-start',maxWidth:Math.min(230*u,W*.3)});
    // верх по центру: задание, под ним ограбление и арест
    const gl=sl+Math.max(130*u,hud.offsetWidth)+12,gr=mr+Math.max(s*2+8,lvl?158*u+wr-mr:0)+10,gw=W-gl-gr,t0=st0+(adm?36:0);
    put('admBtn',{left:gl+gw/2,top:st0});put('obj',{left:gl+gw/2,top:t0,maxWidth:gw});
    const ob=t0+(obj.offsetHeight?obj.offsetHeight+6:0);put('rob',{left:gl+gw/2,top:ob,width:Math.min(420*u,gw),maxWidth:'none'});put('bust',{left:gl+gw/2,top:ob+(rb?36:0),width:Math.min(84*u,gw)});
    if(rb||bu)put('toasts',{top:Math.max(hb+22*u,ob+rb*34+bu*18)});
    // низ по центру: режим езды, таймер, подсказка, полоска действия
    const a=sl+212*k+8,b=W-sr-RW*k,cw=b-a,cx=(a+b)/2;put('drvMode',{left:cx,bottom:sb-8,maxWidth:cw});put('timer',{left:cx,bottom:sb+16*u});
    put('prompt',{left:cx,bottom:sb+54*u,maxWidth:cw});put('prog',{left:cx,bottom:sb+58*u+($('prompt').offsetHeight?$('prompt').offsetHeight+6:0),width:Math.min(300*u,cw)});}
  return {fit,L};})();
setInterval(UI.fit,250);addEventListener('resize',UI.fit);UI.fit();
const mini=$('mini').getContext('2d'),bmc=$('bmc').getContext('2d');
function drawMap(ctx,size,cx,cz,scale,full){ctx.save();ctx.clearRect(0,0,size,size);ctx.fillStyle='#2f9bd6';ctx.fillRect(0,0,size,size);
  ctx.translate(size/2,size/2);ctx.scale(scale,scale);ctx.translate(-(cx+600),-(cz+600));ctx.drawImage(mapBase,0,0);ctx.fillRect(-200,-300,3000,379);ctx.fillRect(-200,1121,3000,400);
  const dot=(x,z,c,r)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+600,z+600,r/scale,0,7);ctx.fill();};
  for(const c of cars)if(c.type==='police'&&(c.ai==='police'))dot(c.g.position.x,c.g.position.z,(now*4|0)%2?'#e63946':'#3a86ff',4);
  for(const p of people){if(p.ko)continue;if(p.kind==='cop'&&p.state!=='leave')dot(p.g.position.x,p.g.position.z,'#3a86ff',3);else if(p.kind==='enemy'&&(p.aggro||p.mission))dot(p.g.position.x,p.g.position.z,'#e63946',3);else if(p.kind==='ally'&&!p.inCar)dot(p.g.position.x,p.g.position.z,'#38b000',3);}
  ctx.font=`${12/scale}px "Russo One",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  const isz=(full?11:9)/scale;for(const s2 of SPEC)mapIcon(ctx,s2.id,s2.door.x+600,s2.door.z+600,isz,s2.blip);
  for(const W2 of METRO.ST)mapIcon(ctx,'metro',W2.p[0]+600,W2.p[1]+600,isz,W2.c);mapIcon(ctx,'deal',DEAL.CX+600,DEAL.CZ+600,isz,'#e4572e');for(const [k,o] of [['f_tune',TUN],['f_pet',PET.pos],['f_park',PARKF.pos],['f_boat',CRAFT.bp],['f_heli',CRAFT.hp]])if(o&&OW()&&!mission)mapIcon(ctx,k,(o.X||o.x)+600,(o.Z||o.z)+600,isz*.8,({f_pet:'#2ec4b6',f_park:'#ff006e',f_boat:'#0077b6',f_heli:'#fb8500'})[k]||'#b14cff');for(const s of FUN.marks())mapIcon(ctx,'f_'+s.k,s.x+600,s.z+600,isz*.8,'#2ec4b6');for(const m of FOLK.marks())mapLetter(ctx,m.L,m.pos.x+600,m.pos.z+600,isz);for(const sm of sideAvail())mapLetter(ctx,sm.L,sm.pos.x+600,sm.pos.z+600,isz*1.1);
  if(!OW()&&!save.free){dot(PARK.x,PARK.z+7,'#38b000',5);}
  if(W.level&&W.state==='search'){const zr=zoneR();ctx.fillStyle=`rgba(58,134,255,${0.16+0.08*Math.sin(now*4)})`;ctx.beginPath();ctx.arc(W.last.x+600,W.last.z+600,zr,0,7);ctx.fill();ctx.strokeStyle='#3a86ff';ctx.lineWidth=3/scale;ctx.stroke();}
  for(const rb of roadblocks)dot(rb.x,rb.z,(now*4|0)%2?'#e63946':'#3a86ff',5);if(heli)dot(heli.g.position.x,heli.g.position.z,'#fff',5);
  if(gpsPts){ctx.strokeStyle='#16161d';ctx.lineWidth=7/scale;ctx.lineJoin='round';ctx.beginPath();gpsPts.forEach((q,i)=>i?ctx.lineTo(q.x+600,q.z+600):ctx.moveTo(q.x+600,q.z+600));ctx.stroke();ctx.strokeStyle='#2de2ff';ctx.lineWidth=4/scale;ctx.stroke();}
  if(target){dot(target.x,target.z,'#16161d',8);dot(target.x,target.z,'#ffd166',6);}
  ctx.restore();
  // player arrow
  if(full)drawLegend(ctx,size);
  ctx.save();const px=size/2+(WP.x-cx)*scale,pz=size/2+(WP.z-cz)*scale;ctx.translate(px,pz);const h=player.car?player.car.heading:player.g.rotation.y;ctx.rotate(-h+Math.PI);
  ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  if(target&&!full){const dx=(target.x-cx)*scale,dz=(target.z-cz)*scale;const r=Math.hypot(dx,dz);if(r>size/2-8){const a=Math.atan2(dz,dx);ctx.fillStyle='#ffd166';ctx.strokeStyle='#000';ctx.beginPath();ctx.arc(size/2+Math.cos(a)*(size/2-10),size/2+Math.sin(a)*(size/2-10),6,0,7);ctx.fill();ctx.stroke();}}}
// map pictograms (drawn in a 48x48 box)
const MAPI={home:'M10 25L24 12l14 13M14 22v14h20V22M21 36v-8h6v8',pizza:'M24 38L12 12c8-3 16-3 24 0z',shop1:'M8 12h5l4 16h18l4-12H15M19 36a2 2 0 1 0 .1 0M33 36a2 2 0 1 0 .1 0',
 guns:'M9 17h28v6H24l-2 3h-3l-2 10h-6l2-10-4-3z',clothes:'M18 11l-9 5 3 7 4-2v16h16V21l4 2 3-7-9-5c-1 3-3 5-6 5s-5-2-6-5z',bar:'M12 12h24L24 26zM24 26v10M17 37h14',
 hosp:'M20 10h8v10h10v8H28v10h-8V28H10v-8h10z',police:'M24 9l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z',base:'M6 22c6-6 12-6 18 2 6-8 12-8 18-2-6 1-10 4-12 10-2-3-4-4-6-4s-4 1-6 4c-2-6-6-9-12-10z'};
MAPI.deal='M7 30v-7l5-9h20l6 9 4 1v6zM12 23h25M15 33a4 4 0 1 0 .1 0M34 33a4 4 0 1 0 .1 0';MAPI.metro='M9 36L16 12h4l4 12 4-12h4l7 24M6 36h7M35 36h7';MAPI.shop2=MAPI.shop3=MAPI.shop4=MAPI.shop5=MAPI.shop6=MAPI.shop7=MAPI.shop8=MAPI.shop1;MAPI.museum='M9 20L24 10l15 10zM12 23v11M20 23v11M28 23v11M36 23v11M9 38h30';MAPI.casino='M12 12h24v24H12zM18 18a2 2 0 1 0 .1 0M30 18a2 2 0 1 0 .1 0M24 24a2 2 0 1 0 .1 0M18 30a2 2 0 1 0 .1 0M30 30a2 2 0 1 0 .1 0';MAPI.bank='M8 18L24 9l16 9zM11 21v12M18 21v12M30 21v12M37 21v12M8 37h32';MAPI.jewel='M15 13h18l6 8-15 16L9 21zM9 21h30M20 13l-3 8 7 16 7-16-3-8';MAPI.bank2=MAPI.bank;MAPI.gym='M8 18v12M13 14v20M35 14v20M40 18v12M13 24h22';MAPI.mypz=MAPI.pizza;MAPI.f_pet='M14 22a4 5 0 1 0 .1 0M34 22a4 5 0 1 0 .1 0M20 13a4 5 0 1 0 .1 0M28 13a4 5 0 1 0 .1 0M24 24c-7 0-11 10-6 12 3 1 4-1 6-1s3 2 6 1c5-2 1-12-6-12';MAPI.f_tune='M30 10a9 9 0 0 0-8 12L10 34l5 5 12-12a9 9 0 0 0 11-11l-6 5-5-5z';MAPI.loft=MAPI.villa=MAPI.home;MAPI.garage='M8 38V18l16-8 16 8v20M14 38V24h20v14M14 29h20M14 33h20';MAPI.barber='M14 12a5 5 0 1 0 .1 0M34 12a5 5 0 1 0 .1 0M17 20l17 18M31 20L14 38';MAPI.f_park='M6 36c6 0 6-20 13-20s6 14 11 14 4-10 12-10M10 36v-6M19 36V18M30 36v-5M40 36V22';MAPI.f_boat='M8 27h32l-6 9H14zM24 27V9l11 14H24';MAPI.f_heli='M8 13h32M24 13v5M14 26c0-5 4-8 10-8s9 4 9 8-4 7-9 7-10-2-10-7zM14 25L4 22M15 38h20';MAPI.f_coast=MAPI.f_park;MAPI.f_kart=MAPI.f_caro=MAPI.f_claw=MAPI.f_park;MAPI.f_wheel='M24 10a14 14 0 1 0 .1 0M24 10v28M10 24h28M14 14l20 20M34 14L14 34';MAPI.f_race='M14 24a7 7 0 1 0 .1 0M34 24a7 7 0 1 0 .1 0M14 31l6-13h11l3 13M20 18l6 13 5-13';MAPI.f_dog='M10 28c0-6 28-6 28 0s-28 6-28 0M12 23c4-6 20-6 24 0';MAPI.f_hoop='M24 10a14 14 0 1 0 .1 0M10 24h28M24 10v28M14 14c6 6 6 14 0 20M34 14c-6 6-6 14 0 20';MAPI.f_skate='M8 20c4 5 4 5 8 5h16c4 0 4 0 8-5M16 30a3 3 0 1 0 .1 0M32 30a3 3 0 1 0 .1 0';MAPI.f_fish='M10 24c6-10 18-10 24 0-6 10-18 10-24 0M34 24l7-6v12zM17 22v1';MAPI.f_tir='M24 10a14 14 0 1 0 .1 0M24 18a6 6 0 1 0 .1 0M24 23v2';MAPI.jewel2=MAPI.jewel;MAPI.pawn='M24 10v8M14 22a4 4 0 1 0 .1 0M34 22a4 4 0 1 0 .1 0M24 32a4 4 0 1 0 .1 0M14 18h20';
const MAPP={};
function mapIcon(ctx,id,X,Y,r,bg){ctx.save();ctx.translate(X,Y);ctx.fillStyle='#16161d';ctx.beginPath();ctx.arc(0,0,r*1.18,0,7);ctx.fill();ctx.fillStyle=bg;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();
  const p=MAPP[id]||(MAPP[id]=new Path2D(MAPI[id]));ctx.scale(r/20,r/20);ctx.translate(-24,-24);const light=id==='hosp'||id==='shop1'||id==='home'||id==='clothes'||id==='pizza'||id==='bank';
  ctx.lineWidth=3.2;ctx.lineJoin='round';ctx.lineCap='round';
  if(id==='hosp'){ctx.fillStyle='#e63946';ctx.fill(p);}else if(id==='pizza'){ctx.fillStyle='#ffd166';ctx.fill(p);ctx.strokeStyle='#7a3b00';ctx.stroke(p);ctx.fillStyle='#c1121f';for(const [a,b] of [[22,18],[27,24],[22,28]]){ctx.beginPath();ctx.arc(a,b,2.2,0,7);ctx.fill();}}
  else if(id==='guns'||id==='police'||id==='base'){ctx.fillStyle=id==='base'?'#fff':'#16161d';ctx.fill(p);}
  else{ctx.strokeStyle=light?'#16161d':'#fff';ctx.stroke(p);}
  ctx.restore();}
function mapLetter(ctx,L,X,Y,r){ctx.save();ctx.translate(X,Y);const pulse=1+0.12*Math.sin(now*5);ctx.fillStyle='#16161d';ctx.beginPath();ctx.arc(0,0,r*1.2*pulse,0,7);ctx.fill();ctx.fillStyle='#ff7b00';ctx.beginPath();ctx.arc(0,0,r*pulse,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.font=`${r*1.35}px "Russo One",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(L,0,r*0.08);ctx.restore();}
const LEGEND=[['home','Дома (сон и сохранение)'],['garage','Гараж'],['pizza','Пиццерия Пепе (работа)'],['shop1','Магазин (можно ограбить)'],['bank','Банки (большой куш)'],['jewel','Ювелирные (украшения)'],['museum','Музей (экспонаты и корона)'],['casino','Казино «Фламинго»'],['pawn','Ломбард (продать украшения)'],['guns','Оружие'],['gym','Качалка'],['mypz','Пиццерия на продажу'],['f_tune','Тюнинг'],['f_pet','Приют для собак'],['barber','Барбершоп'],['f_park','Фан-Парк'],['f_boat','Катер'],['f_heli','Вертолёт'],['clothes','Одежда'],['bar','Бар «Кактус» (заказы)'],['hosp','Больница'],['police','Полиция'],['base','Гнездо Воронов'],['metro','Метро (билет $10)'],['deal','Автосалон (купить машину)'],['f_wheel','Развлечения']];
function drawLegend(ctx,size){const h=LEGEND.length*24+16+(sideAvail().length?24:0);ctx.save();ctx.fillStyle='#16161dd9';ctx.fillRect(10,size-h-10,256,h);ctx.font='14px "Russo One",sans-serif';ctx.textBaseline='middle';
  LEGEND.forEach(([id,t],k)=>{const y=size-h+6+k*24+10;mapIcon(ctx,id,28,y,9,(SP[id]||{}).blip||({f_wheel:'#2ec4b6',f_pet:'#2ec4b6',f_tune:'#b14cff',f_park:'#ff006e',f_boat:'#0077b6',f_heli:'#fb8500'})[id]);ctx.fillStyle='#fff';ctx.fillText(t,46,y+1);});
  if(sideAvail().length){const y=size-22;mapLetter(ctx,'Б',28,y,9);ctx.fillStyle='#ffb366';ctx.fillText('Буквы — новые миссии',46,y+1);}ctx.restore();}
let mapAt=0;function toggleMap(){mapAt=performance.now();mapOpen=!mapOpen;$('bigmap').classList.toggle('hide',!mapOpen);if(mapOpen){exitLock();drawMap(bmc,800,WP.x>1300?1270:885,0,800/1200,true);}}
$('bigmap').onclick=()=>{if(performance.now()-mapAt>450)toggleMap();};
{const mc=$('mini');mc.style.pointerEvents='auto';$('right').style.zIndex='6';mc.style.cursor='pointer';const tap=e=>{e.preventDefault();e.stopPropagation();if(state==='play'&&!paused&&!mapOpen&&performance.now()-mapAt>450)toggleMap();};mc.addEventListener('pointerup',tap);for(const ev of ['pointerdown','touchstart','mousedown'])mc.addEventListener(ev,e=>e.stopPropagation(),{passive:true});}

// ---------- MARKER ----------
const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,40,16,1,true),new THREE.MeshBasicMaterial({color:'#ffd166',transparent:true,opacity:0.28,side:THREE.DoubleSide,depthWrite:false}));beam.position.y=20;scene.add(beam);
const arrow=new THREE.Mesh(new THREE.ConeGeometry(0.7,1.4,4).rotateX(Math.PI),M('#ffd166'));scene.add(arrow);

// ---------- GPS ----------
const roadProj=p=>LAX.proj(p);
const route=(from,to)=>LAX.route(from,to);
const gpsMat=new THREE.MeshBasicMaterial({color:'#2de2ff',transparent:true,opacity:0.8,depthWrite:false,side:THREE.DoubleSide});
const gpsMesh=new THREE.Mesh(new THREE.BufferGeometry(),gpsMat);gpsMesh.renderOrder=2;gpsMesh.frustumCulled=false;scene.add(gpsMesh);
let gpsPts=null,gpsT=0;
function updGps(){gpsT-=dt;if(cut.active||!target||d2(target,ppos)<10){gpsMesh.visible=false;gpsPts=null;return;}if(gpsT>0&&gpsPts)return;gpsT=0.4;
  if(target.x>2000||player.inside||METRO.on){gpsMesh.visible=false;gpsPts=player.inside&&target.x<2000?[WP.clone(),...route(WP,new V3(target.x,0,target.z)).slice(1)]:null;return;}
  gpsPts=route(new V3(ppos.x,0,ppos.z),new V3(target.x,0,target.z));const v=[],w=0.7,y=0.09;
  for(let i=0;i<gpsPts.length-1;i++){const a=gpsPts[i],b=gpsPts[i+1];const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<0.01)continue;const nx=-dz/l*w,nz=dx/l*w;const ex=dx/l*w,ez=dz/l*w;
    const A=[a.x-ex+nx,a.z-ez+nz],B=[a.x-ex-nx,a.z-ez-nz],C=[b.x+ex+nx,b.z+ez+nz],D=[b.x+ex-nx,b.z+ez-nz];if(l>9){const n=Math.ceil(l/8);for(let k=0;k<n;k++){const f=(P,Q2,t)=>[P[0]+(Q2[0]-P[0])*t,P[1]+(Q2[1]-P[1])*t],a1=f(A,C,k/n),b1=f(B,D,k/n),c1=f(A,C,(k+1)/n),d1=f(B,D,(k+1)/n);v.push(...[a1,b1,c1,b1,d1,c1].flatMap(o=>[o[0],groundY(o[0],o[1])+.1,o[1]]));}continue;}v.push(A[0],y,A[1],B[0],y,B[1],C[0],y,C[1],B[0],y,B[1],D[0],y,D[1],C[0],y,C[1]);}
  gpsMesh.geometry.dispose();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));gpsMesh.geometry=g;gpsMesh.visible=true;}
// ---------- HUD ----------
let hudTick=0;
// арест: пока полицейский рядом, шкала растёт; отбежал или отъехал, и она сразу гаснет
function updBust(){const L=player.bustL||0;if(player.bustT>0){const P=player.car?player.car.g.position:ppos;let d=99;if(W.level&&FUN.on!=='boat'&&!(FUN.on==='heli'&&ppos.y>4)){for(const p of people)if(p.kind==='cop'&&!p.ko&&p.state!=='leave')d=Math.min(d,d2(p.g.position,P));if(player.car)for(const c of cars)if(c.type==='police'&&c.ai==='police')d=Math.min(d,d2(c.g.position,P)-3);}
    const away=d>4.5||player.car&&Math.abs(player.car.speed)>4;if(away)player.bustT-=dt*3;else if(!player.car||player.bustT<=L)player.bustT-=dt*.4;if(player.bustT<0)player.bustT=0;}player.bustL=player.bustT;}
// сообщения гаснут через 10 секунд показа; счётчики в тексте показывают их ещё ненадолго
const MSG_T=10,MSG={};
function msgOld(id,text,d,show){const m=MSG[id]||(MSG[id]={k:'',t:0,n:''}),k=text.replace(/\d+/g,'#');if(k!==m.k){m.k=k;m.t=0;}else if(text!==m.n&&m.t>MSG_T-3)m.t=MSG_T-3;m.n=text;if(show)m.t+=d;return m.t>MSG_T;}
function updMsgs(){const d=Math.min(.3,Math.max(0,now-(MSG.now==null?now:MSG.now)));MSG.now=now;const on=!cut.active&&state==='play'&&!paused&&!panelOpen&&!mapOpen;
  $('obj').classList.toggle('gone',msgOld('obj',objText,d,on));
  const wd=$('wdesc');wd.classList.toggle('gone',msgOld('wdesc',W.level+W.state+wd.textContent,d,on));
  $('prompt').classList.toggle('gone',msgOld('prompt',$('prompt').textContent,d,on));
  $('drvMode').classList.toggle('gone',msgOld('drv',player.car?player.driveMode+player.car.id.toString().replace(/\d/g,c=>'abcdefghij'[c])+(player.nitroOn?'N':''):'',d,on));}
function updHud(){$('money').textContent='$'+player.money;$('hp').firstChild.style.width=Math.max(0,player.hp)+'%';$('arm').classList.toggle('hide',player.armor<=0);$('arm').firstChild.style.width=player.armor+'%';
  const w=WEAP[player.cur];$('weap').textContent=w.melee?w.name:w.thr?`${w.name} · ${player.ammo[player.cur]||0}`:(player.relT?`${w.name} · перезарядка…`:`${w.name} · ${magOf(player.cur)} / ${Math.max(0,(player.ammo[player.cur]||0)-magOf(player.cur))}`);
  let s='';for(let i=1;i<=5;i++)s+=i<=W.level?'<b>★</b>':'★';$('stars').innerHTML=W.level?s:'';$('stars').classList.toggle('flash',W.state==='chase');
  const wd=$('wdesc');if(W.level){const om=player.outfit===W.outfit;const cm=player.car&&player.car.id===W.carId;
    let h=`<div class="h">${W.state==='chase'?'ПОГОНЯ!':'Тебя ищут'}</div>`;if(W.state==='search')h+=W.inZone?'<div style="color:#7fb2ff">Выберись из синего круга на карте!</div>':'<div style="color:#9ef01a">Ты вне круга. Не попадайся на глаза!</div>';if(W.level>=3)h+='<div>Осторожно: блокпосты</div>';if(W.level>=4)h+='<div>За тобой следит вертолёт</div>';h+=`<div>Одежда: ${om?'':'<s>'}${OUTFITS[W.outfit]?OUTFITS[W.outfit].name:'?'}${om?'':'</s> (переоделся!)'}</div>`;
    if(W.carId)h+=`<div>Машина: ${cm?'':'<s>'}${W.carDesc}${cm?'':'</s> (не в ней)'}</div>`;wd.innerHTML=h;wd.classList.remove('hide');}else wd.classList.add('hide');
  const pt=promptText();$('prompt').textContent=pt;$('prompt').classList.toggle('hide',!pt);
  if(deadlineT){const l=Math.max(0,deadlineT-now);$('timer').textContent=`${Math.floor(l/60)}:${String(Math.floor(l%60)).padStart(2,'0')}`;$('timer').classList.remove('hide');}
  updMsgs();const bb=$('bust');if(player.bustT>0.15&&!busyRespawn){bb.classList.remove('hide');bb.firstChild.style.width=Math.min(100,player.bustT/2.2*100)+'%';}else bb.classList.add('hide');
  $('cross').classList.toggle('hide',!!player.car||cut.active);
  if(!player.car&&!cut.active){const w2=WEAP[player.cur];const cr=$('cross');const firing2=(mouseDown||tbtn.fire)&&!w2.melee;const sp2=7+(player.aSpd||0)*1.6+(player.heat||0)*16+(firing2?3:0)+(player.aiming?-3:0);cr.style.setProperty('--sp',Math.max(3,sp2).toFixed(1)+'px');cr.classList.toggle('melee',!!w2.melee);
    const tg2=findTarget(ppos,player.yaw,w2.range||40,0.1,q=>q.kind==='enemy'||q.kind==='cop'||q.kind==='target'||q.kind==='ped');cr.classList.toggle('on',!!tg2&&(tg2.kind!=='ped'||w2.melee));}
  document.body.classList.toggle('playing',state==='play'&&!paused&&!panelOpen&&!mapOpen&&!cut.active);document.body.classList.toggle('incar',!!player.car);}

// ---------- MAIN UPDATE ----------
const camLook=new V3();let state='load',paused=false;
const tmpV=new V3();
function updAnim(){const A=player.anim,g=player.g,u=g.userData,c=A.car,F=A.F,h=c.heading;A.t+=dt;A.w+=dt;player.t+=dt;player.aSpd=0;player.aiming=false;u.gun.visible=false;const turn=(a,k)=>{g.rotation.y+=wrapA(a-g.rotation.y)*Math.min(1,dt*(k||12));},next=s=>{A.st=s;A.t=0;};g.rotation.x=g.rotation.z=0;
  if(A.type==='in'){
    if(A.st===0){// подойти к двери вокруг машины
      const q=A.R[0],T=carW(c,q.x,q.z,tmpV),dx=T.x-ppos.x,dz=T.z-ppos.z,d=Math.hypot(dx,dz),sp=A.R.length>1||d>1.2?5.6:3.6,s=Math.min(d,sp*dt+Math.max(0,Math.abs(c.speed)*dt));if(d>.001){ppos.x+=dx/d*s;ppos.z+=dz/d*s;}ppos.y=footY(ppos.x,ppos.z);if(d>.15)turn(Math.atan2(dx,dz),14);
      animHuman(g,d>.05?sp:0,player.t,false,false);if(d<.12||A.w>2.6){if(A.R.length>1&&A.w<=2.6)A.R.shift();else{next(F.b?1:F.bike?(A.ped?2:4):A.ped?2:3);if(F.b)carDoorOpen(c);A.f=ppos.clone();}}return;}
    if(A.st===1||A.st===2){const S=carW(c,F.hw+(F.bike?.42:.5),F.zd-(A.st===2?.06:0),tmpV);ppos.x+=(S.x-ppos.x)*Math.min(1,dt*12);ppos.z+=(S.z-ppos.z)*Math.min(1,dt*12);ppos.y=footY(ppos.x,ppos.z);{const pj=A.st===2&&A.ped&&A.ped.jack;if(pj&&pj.t>=0){const q=A.ped.g.position;turn(Math.atan2(q.x-ppos.x,q.z-ppos.z),11);}else turn(h-Math.PI/2+.55);}animHuman(g,0,player.t,false,false);u.key='dr';u.inT=.16;
      if(A.st===1){const H=handleAt(c,F),k=A.t/.42;ANM&&ANM.rx(u.torso,.12);handTo(g,'R',H.x,H.y,H.z);if(k>=1)next(A.ped?2:3);}
      else{const p=A.ped,J=p.jack;if(!A.sn){A.sn=1;try{npcSay(p,p.kind==='cop'?'cop':'ped_hurt');}catch(e){}}const lean=A.t<.22?.42*ease(A.t/.22):.42-.75*ease((A.t-.22)/.25);ANM&&ANM.rx(u.torso,lean);if(ANM&&u.mo)ANM.crouch(u,.18);
        if(J&&J.t<.42){const q=p.g.position,y=q.y+(p.g.userData.hipY||.95)+.38;handTo(g,'R',q.x,y,q.z);handTo(g,'L',q.x,y-.12,q.z);}
        if(A.t>.26&&J&&J.t<0){J.t=0;noise(.1,500,.3);}if(A.t>(F.bike?.75:.85)||!J)next(F.bike?4:3);}
      return;}
    if(A.st===4){// на мотоцикл: перекинуть ногу
      const k=A.t/.5,s=scooterSeat(c),e=ease(k),f=A.f;if(A.t<=dt*1.5)f.copy(ppos);ppos.set(f.x+(s.x-f.x)*e,f.y+(s.y-f.y)*e+Math.sin(e*Math.PI)*.12,f.z+(s.z-f.z)*e);turn(h,14);
      if(k<.5){animHuman(g,0,player.t,false,false);u.key='mt';u.inT=.15;u.legL.rotation.set(.75,0,-.85);u.kneeL.rotation.x=.9;u.torso.rotation.x+=.45;ANM&&ANM.pivots(u);handTo(g,'R',s.x+Math.sin(h)*.75,s.y+1.05,s.z+Math.cos(h)*.75);}else{poseRide(g,c.type==='moto'&&RC);u.key='rd';u.inT=.25;}
      if(k>=1)finishEnter(c);return;}
    if(A.st===3){// сесть
      if(A.t<=dt*1.5)A.f=carL(c,ppos);const k=clamp(A.t/.68,0,1),y0=footY(ppos.x,ppos.z),y1=seatY(c,F,u),k1=ease(k/.42),k2=ease((k-.36)/.64),mx=F.hw+(F.b?.14:0);
      const x=A.f.x+(mx-A.f.x)*k1+(F.sx-mx)*k2,z=A.f.z+(F.zs-A.f.z)*k1+(F.sz-F.zs)*k2;carW(c,x,z,ppos);ppos.y=(k<.36?footY(ppos.x,ppos.z):y0)*(1-k2)+y1*k2;if(k>=.36&&A.y0==null)A.y0=y0;if(A.y0!=null)ppos.y=A.y0*(1-k2)+y1*k2;
      turn(k<.2?h-Math.PI/2+.7:h,k<.2?10:11);
      if(k<.38){animHuman(g,1.5,player.t,false,false);if(F.b){const H=handleAt(c,F);H.y+=.12;handTo(g,'R',H.x,H.y,H.z);}}
      else{sitPose(g,1,true);if(k<.68){u.key='sa';u.inT=.22;u.legR.rotation.x=-.75;u.kneeR.rotation.x=1.2;u.root.rotation.x=.3;u.headG.rotation.x=.35;u.torso.rotation.z=.12;if(ANM){u.hof.set(0,0,0);ANM.pivots(u);}}}
      if(k>=1){if(F.b)next(5);else finishEnter(c);}return;}
    if(A.st===5){carW(c,F.sx,F.sz,ppos);ppos.y=seatY(c,F,u);g.rotation.y=h;sitPose(g,1,true);const d=c.g.userData.door;if(d){const H=handleAt(c,F);if(A.t<.2||d.a<-.12)handTo(g,'R',H.x,H.y,H.z);if(A.t>.16)d.t=0;}if(A.t>.55||!d)finishEnter(c);return;}
    return;}
  // выход
  if(F.bike){const k=A.t/.5,e=ease(k),s=scooterSeat(c),T=carW(c,F.hw+.45,F.zd,tmpV),y=footY(T.x,T.z);ppos.set(s.x+(T.x-s.x)*e,s.y+(y-s.y)*e+Math.sin(e*Math.PI)*.12,s.z+(T.z-s.z)*e);animHuman(g,k>.6?1.2:0,player.t,false,false);if(k<.6){u.key='mt';u.inT=.18;u.legL.rotation.set(.75,0,-.85);u.kneeL.rotation.x=.9;u.torso.rotation.x+=.4;ANM&&ANM.pivots(u);}if(k>=1)exitDone();return;}
  if(A.st===0){carW(c,F.sx,F.sz,ppos);ppos.y=seatY(c,F,u);g.rotation.y=h;sitPose(g,1,!F.b);const d=c.g.userData.door;if(d&&d.a>-1){const H=handleAt(c,F);handTo(g,'R',H.x,H.y,H.z);}if(A.t>(F.b?.32:.1))next(1);return;}
  if(A.st===1){const k=clamp(A.t/.55,0,1),k1=ease(k/.6),k2=ease((k-.5)/.5),mx=F.hw+(F.b?.14:.5),y1=seatY(c,F,u);const x=F.sx+(mx-F.sx)*k1+.2*k2,z=F.sz+(F.zs-F.sz)*k1;carW(c,x,z,ppos);const y0=footY(ppos.x,ppos.z);ppos.y=y1+(y0-y1)*ease(k/.7);turn(h+(k<.8?.75:.2),9);
    if(k<.45){sitPose(g,1,false);u.key='sb';u.inT=.25;u.legR.rotation.x=-.8;u.kneeR.rotation.x=1.1;u.root.rotation.x=.35;u.headG.rotation.x=.2;if(ANM){u.hof.set(0,0,0);ANM.pivots(u);}}else animHuman(g,k>.75?1.5:0,player.t,false,false);
    if(k>=1){if(F.b){next(2);A.f=carL(c,ppos);}else exitDone();}return;}
  // отойти и захлопнуть дверь
  const k=clamp(A.t/.42,0,1),e=ease(k),d=c.g.userData.door;carW(c,A.f.x+(F.hw+.52-A.f.x)*e,A.f.z+(F.zd-.04-A.f.z)*e,ppos);ppos.y=footY(ppos.x,ppos.z);turn(h-.35,8);animHuman(g,1.6,player.t,false,false);if(d){if(k>.45)d.t=0;if(d.a<-.15){const H=handleAt(c,F);handTo(g,'R',H.x,H.y+.1,H.z);}}if(k>=1)exitDone();}
function exitDone(){player.g.rotation.x=player.g.rotation.z=0;pushOut(ppos,0.4);ppos.y=footY(ppos.x,ppos.z);player.vy=0;player.anim=null;}
function scooterSeat(c){const h=c.heading;if(c.type==='moto'&&RC)return new V3(c.g.position.x-Math.sin(h)*RIDE.z,RIDE.y+c.g.position.y,c.g.position.z-Math.cos(h)*RIDE.z);if(PRP.ok)return new V3(c.g.position.x-Math.sin(h)*RS.z,RS.y+c.g.position.y,c.g.position.z-Math.cos(h)*RS.z);return new V3(c.g.position.x-Math.sin(h)*0.54,0.27+c.g.position.y,c.g.position.z-Math.cos(h)*0.54);}
function nitroFx(c){const P=c.g.position,h=c.heading,fx=Math.sin(h),fz=Math.cos(h),L=(c.T.bike?1:2.35);
  if(c.nOn&&Math.random()<0.9){for(const sd of (c.T.bike?[0]:[-0.45,0.45])){const x=P.x-fx*L+fz*sd,z=P.z-fz*L-fx*sd;puff(x,P.y+0.5,z,Math.random()<.4?'#4cc9f0':'#ffb703',rnd(.55,.9),0.25,0.6,1);}}
  if(c.nOn&&!player.nSnd){player.nSnd=1;try{sfx.boost&&sfx.boost();}catch(e){}}if(!c.nOn)player.nSnd=0;
  const b=$('tNitro');if(b){const v=Math.round(player.nitro*100);if(b._v!==v){b._v=v;b.style.background=`linear-gradient(to top,#ff7b00ee ${v}%,#16161dcc ${v}%)`;}}}
// движение Макса: разгон и остановка не мгновенные, поворачивает дугой, на резком повороте тормозит шагами
function runMove(dx,dz,sp,aiming){sp*=SEC.slow();const M=player.mv||(player.mv={x:0,z:0}),v=Math.hypot(M.x,M.z),u=player.g.userData,air=ppos.y>(player.inside?.29:footY(ppos.x,ppos.z))+.1,want=Math.atan2(dx,dz),k=q=>1-Math.exp(-dt*q);let da=0;
  if(ADM.fly){M.x=dx*sp;M.z=dz*sp;player.brk=null;}
  else if(air){// в воздухе почти не свернуть
    if(sp){M.x+=(dx*sp-M.x)*k(2.6);M.z+=(dz*sp-M.z)*k(2.6);}player.brk=null;}
  else if(aiming){M.x+=(dx*sp-M.x)*k(11);M.z+=(dz*sp-M.z)*k(11);if(!sp&&v<.3)M.x=M.z=0;player.brk=null;}
  else if(!sp){// отпустил джойстик: пара шагов до остановки
    player.brk=null;const n=Math.max(0,v-dt*(v>4.5?20:15)),q=v>1e-4?n/v:0;M.x*=q;M.z*=q;player.om=0;}
  else{const cur=v>.6?Math.atan2(M.x,M.z):player.g.rotation.y;da=wrapA(want-cur);const blocked=(player.aSpd||0)<v*.4;
    if(!player.brk&&v>5&&Math.abs(da)>.95&&!blocked)player.brk={t:0,T:.26+.24*Math.abs(da)/Math.PI,v,a:cur,st:0};
    const b=player.brk;
    if(b){b.t+=dt;const k=Math.min(1,b.t/b.T);// как АБС: скорость падает рывками до трети, а не до нуля
      const q=b.v*(1-.67*k*(2-k))*(1+.13*Math.sin(b.t*46));const a=b.a+wrapA(want-b.a)*k*k*.55;M.x=Math.sin(a)*q;M.z=Math.cos(a)*q;
      b.st-=dt;if(b.st<=0){b.st=.075;noise(.03,1500,.07);puff(ppos.x+Math.sin(a)*.25,ppos.y+.08,ppos.z+Math.cos(a)*.25,'#b9b2a6',.3,.3,.35,.4);}
      if(k>=1){player.brk=null;player.brkEnd=now;player.om=0;const n=b.v*.33;M.x=dx*n;M.z=dz*n;}}
    else{// чем быстрее бежит, тем шире дуга; перед крутым поворотом сбавляет
      const W=11-Math.min(1,v/7)*5.6,ad=Math.abs(da);player.om=(player.om||0)+(clamp(da*9,-W,W)-(player.om||0))*k(17);let s=player.om*dt;if(Math.abs(s)>ad&&s*da>0)s=da;
      const tg=sp*(v<.6&&ad>.9?.22:1-.5*Math.min(1,ad/1.2)),n=v+clamp(tg-v,-14*dt,(v<3?17:9.5)*dt),a=cur+s;M.x=Math.sin(a)*n;M.z=Math.cos(a)*n;}}
  const n=Math.hypot(M.x,M.z);u.acl=(u.acl||0)+((air||aiming||ADM.fly?0:clamp((n-v)/Math.max(dt,.004),-18,14))-(u.acl||0))*k(9);u.trn=(u.trn||0)+(clamp(da,-1.3,1.3)-(u.trn||0))*k(10);
  u.brkA=wrapA(Math.atan2(M.x,M.z)-player.g.rotation.y);u.brk=player.brk?Math.min(1,player.brk.t/.07):0;{const q=1-.42*Math.min(1,player.push||0);ppos.x+=M.x*dt*q;ppos.z+=M.z*dt*q;}}
function gyP(){if(METRO.on)return METRO.gyU();const s=METRO.stairY(ppos.x,ppos.z);return s!=null?s:Math.max(surfY(ppos.x,ppos.z),curbY(ppos.x,ppos.z));}
function updPlayer(){if(FUN.on){FUN.play();return;}if(busyRespawn)return;const c=player.car;if(!c)player.nitro=Math.min(1,player.nitro+dt/22);if(!c&&!busyDoor)player.inside=roomAt(ppos);else if(c)player.inside=null;if(c||player.anim||cut.active){player.mv=null;player.brk=null;player.om=0;}if(player.anim&&!c){updAnim();return;}
  if(!locked){if(keys.ArrowLeft){player.yaw+=dt*2.2;player.mouseT=now;}if(keys.ArrowRight){player.yaw-=dt*2.2;player.mouseT=now;}
    if(!isTouch&&mouseX>=0&&!panelOpen&&!mapOpen&&!cut.active){const ex=mouseX/innerWidth;if(ex<0.05){player.yaw+=dt*2.4*(1-ex/0.05);player.mouseT=now;}else if(ex>0.95){player.yaw-=dt*2.4*((ex-0.95)/0.05);player.mouseT=now;}}}
  if(c){const thr=clamp((keys.KeyW||keys.ArrowUp||tbtn.gas?1:0)-(keys.KeyS||keys.ArrowDown||tbtn.brake?1:0),-1,1);const st=clamp((keys.KeyA||tbtn.left?1:0)-(keys.KeyD||tbtn.right?1:0),-1,1);
    if((keys.KeyC||tbtn.cloth)&&now>(player.chMsgT||0)){player.chMsgT=now+3;toast('Чтобы переодеться, выйди из машины');}
    const trickB=!!(keys.ShiftLeft||keys.ShiftRight||tbtn.trick),hbB=!!(keys.Space||tbtn.jump||(tbtn.trick&&!(player.driveMode==='wheelie'&&c.T.bike)));
    player.nitroOn=!cut.active&&!!(keys.KeyN||keys.KeyX||tbtn.nitro);
    if(!cut.active)driveCar(c,thr,st,hbB,dt,trickB);else driveCar(c,c.speed>0.5?-1:0,0,false,dt);
    nitroFx(c);
    if(c.T.bike){const m=c.type==='moto'&&RC,u=player.g.userData,G=c.g;G.rotation.y=c.heading;ppos.set(0,m?RIDE.y:PRP.ok?RS.y:.27,-(m?RIDE.z:PRP.ok?RS.z:.54)).applyEuler(G.rotation).add(G.position);player.g.rotation.set(G.rotation.x,c.heading,G.rotation.z,'YXZ');player.g.visible=true;
      const e=1-Math.exp(-dt*7),air=c.air?1:0;u.rw=(u.rw||0)+((c.wl||0)+air*.25-(u.rw||0))*e;u.rs=(u.rs||0)+(-clamp((c.yawV||0)*Math.min(1,Math.abs(c.speed)/9)*.13,-.24,.24)-(u.rs||0))*e;
      const ac=clamp((c.speed-(u.lv==null?c.speed:u.lv))/Math.max(dt,.004),-30,16);u.lv=c.speed;u.ra=(u.ra||0)+(ac-(u.ra||0))*(1-Math.exp(-dt*6));c.hitK=(c.hitK||0)*Math.exp(-dt*3.2);u.rk=(u.rk||0)+(c.hitK-(u.rk||0))*(1-Math.exp(-dt*18));
      u.rl=clamp(-u.ra*.011,-.13,.2)+u.rk*.42;poseRide(player.g,m);u.hy=(u.hy||0)+(clamp((c.yawV||0)*.42,-.6,.6)-(u.hy||0))*e;u.headG.rotation.y+=u.hy;u.headG.rotation.z+=-c.g.rotation.z*.55;u.gun.visible=false;}else ppos.copy(c.g.position);
    engineUpd(c,cut.active?0:thr);const wm=player.driveMode==='wheelie'&&c.T.bike;$('drvMode').textContent=`${Math.round(Math.abs(c.speed)*4.6)} км/ч · ${c.speed<-.5?'задний ход':(GEARS[c.type]===1?'автомат':(c.gear||1)+' передача')} · `+'Режим: '+(player.driveMode==='wheelie'&&!c.T.bike?'Обычный (вилли — только на мотоцикле)':DMODES[player.driveMode].n)+' · Нитро '+Math.round(player.nitro*100)+'%'+(isTouch?'':' (N)');if(player.trickI!==wm){player.trickI=wm;$('tTrick').innerHTML=svgI(wm?'wheelie':'hand');}
    if(now-player.mouseT>1.2)player.yaw+=wrapA(c.heading+(c.speed<-2?Math.PI:0)-player.yaw)*Math.min(1,dt*2.5);
    return;}
  if(cut.active){const G2=player.cutGo;if(G2&&!cut.hold){const dx=G2.x-ppos.x,dz=G2.z-ppos.z,d=Math.hypot(dx,dz);if(d<.12){player.cutGo=G2.next||null;}else{cutPlayerWalk(G2,d,dx,dz);return;}}
    player.t+=dt;ppos.y+=(footOf()-ppos.y)*Math.min(1,dt*16);if(player.aimT>now){player.g.userData.gun.visible=player.cur!=='fists';animHuman(player.g,0,player.t,true,false);}else cutLive(player,1);return;}
  const f=clamp((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,-1,1),s=clamp((keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x,-1,1);
  const fx=Math.sin(player.yaw),fz=Math.cos(player.yaw);let vx=fx*f-fz*s*-1*-1,vz=fz*f;
  vx=fx*f+(-fz)*s;vz=fz*f+fx*s;
  const l=Math.hypot(vx,vz);const run=keys.ShiftLeft||keys.ShiftRight||Math.hypot(joy.x,joy.y)>0.9,slow=isTouch&&!run&&Math.hypot(joy.x,joy.y)<.55||keys.AltLeft;const sp=l?(run?7*FIT.run():slow?1.7:3.8)*(ADM.fast?2.2:1)*(ADM.fly?2.6:1):0;
  const holdC=keys.KeyC||tbtn.cloth;
  if(holdC&&!player.chDone){if(player.owned.length<2&&player.nextOutfit==null){if(now>(player.chMsgT||0)){player.chMsgT=now+3;toast('Сначала купи одежду в «Модном Еноте»');}}
    else{if(l)player.chT=0;player.chT=(player.chT||0)+(l?0:dt);$('progt').textContent=l?'Стой на месте, чтобы переодеться':'Переодеваешься… держи кнопку';$('prog').classList.remove('hide');$('prog').querySelector('i').style.width=(player.chT/5*100)+'%';
      if(player.chT>=5){let nx=player.nextOutfit;if(nx==null||nx===player.outfit){const ow=[...player.owned].sort((a,b)=>a-b);nx=ow[(ow.indexOf(player.outfit)+1)%ow.length];}setOutfit(nx);player.nextOutfit=null;player.chT=0;player.chDone=true;hideProg();sfx.ok();
        toast(W.level&&W.outfit!==nx?'Переоделся! Полиции будет сложнее тебя узнать.':'Ты переоделся: '+OUTFITS[nx].name);}}}
  else if(!holdC){if(player.chT){player.chT=0;hideProg();}player.chDone=false;}
  const bx0=ppos.x,bz0=ppos.z;
  const firing=mouseDown||tbtn.fire;const aiming=firing||rmb||tbtn.aim||player.aimT>now;
  if(l){vx/=l;vz/=l;}runMove(l?vx:0,l?vz:0,sp,aiming);player.aiming=aiming;if(aiming&&player.cur!=='fists'&&now>(player.downScan||0)){player.downScan=now+0.2;aimDown();}
  if(aiming)player.g.rotation.y+=wrapA(player.yaw-player.g.rotation.y)*Math.min(1,dt*15);else{const M=player.mv,v=Math.hypot(M.x,M.z),bl=l&&(player.aSpd||0)<v*.5;if(l||v>.5)player.g.rotation.y+=wrapA((v>.35&&!player.brk&&!bl?Math.atan2(M.x,M.z):l?Math.atan2(vx,vz):player.g.rotation.y)-player.g.rotation.y)*Math.min(1,dt*(player.brk?6:12));}
  const gy=player.inside?.29:gyP();if(ppos.y<gy-0.5)ppos.y=gy;if(ADM.fly){player.vy=0;const up=(keys.Space||tbtn.jump?1:0)-(keys.KeyZ||keys.ControlLeft?1:0);ppos.y=Math.min(160,Math.max(gy,ppos.y+up*10*dt-(l&&f>0?Math.sin(player.pitch-0.18)*sp*f*dt:0)));}
  else{if((keys.Space||tbtn.jump)&&ppos.y<=gy+0.001)player.vy=ADM.sj?17:6;player.vy-=18*(ADM.moon?0.3:1)*dt;ppos.y=Math.max(gy,ppos.y+player.vy*dt);}if(ppos.y===gy)player.vy=Math.max(0,player.vy);
  if(!ADM.fly||ppos.y<1){pushOut(ppos,0.4);bumpPeople(ppos);}
  const moved=dt>0?Math.hypot(ppos.x-bx0,ppos.z-bz0)/dt:0;player.aSpd=(player.aSpd||0)+(Math.min(Math.max(sp,Math.hypot(player.mv.x,player.mv.z)),moved)-(player.aSpd||0))*Math.min(1,dt*14);{const M=player.mv,v=Math.hypot(M.x,M.z);if(!ADM.fly&&v>.5&&moved<v*.9&&dt>0){M.x=(ppos.x-bx0)/dt;M.z=(ppos.z-bz0)/dt;}}const asp=player.aSpd<0.4?0:player.aSpd;
  if(asp>0.5&&!player.brk){player.stepT=(player.stepT||0)-dt;if(player.stepT<=0&&ppos.y<=gy+0.001){player.stepT=asp>5?0.3:0.45;noise(.035,380,.1);}}
  if(l&&moved<sp*0.25&&sp>0&&now>(player.bonkT||0)){player.bonkT=now+0.6;}
  player.t+=dt;{const u=player.g.userData;u.wk='walk';setGun(u,player.cur);const th=player.thrS?(now-player.thrS)/.55:9;u.thr=th<1?.3+th*.7:null;u.gun.visible=player.cur!=='fists'&&!(th<1);u.rel=player.relT?clamp((now-player.relS)/(player.relT-player.relS),0,1):null;u.ap=-(player.pitch-.18)*.85;const air=ppos.y>gy+.05;if(u.jmp&&!air){u.jmp=0;u.dip=1;}}
  animHuman(player.g,asp,player.t,aiming&&player.cur!=='fists',false);if(player.hitT&&now-player.hitT<0.25)poseHit(player.g,0.6*(1-(now-player.hitT)/0.25));if(ppos.y>gy+0.05)poseJump(player.g,player.vy);
  if(aiming&&player.cur==='fists'&&!player.relT)poseGuard(player.g,player.punchT>now?(player.punchSide?2:1):0,now,player.punchS);
  if(firing&&!panelOpen)playerShoot();
}
function updCamera(){if(FUN.on&&!cut.active&&FUN.cam())return;if(cut.active&&cut.seq){cutCamera();return;}
  const c=player.car;const aimNow=!c&&(player.aiming||mouseDown||tbtn.fire)&&(player.cur!=='fists'||rmb||tbtn.aim);player.camAim=(player.camAim||0)+((aimNow?1:0)-(player.camAim||0))*Math.min(1,dt*8);const ca=player.camAim;
  const cspd=c?Math.abs(c.speed):0;const A=player.anim,cc=player.camC=(player.camC||0)+((c?1:A&&!A.F.bike?(A.type==='in'?A.st>2?.75:.45:.3):0)-(player.camC||0))*Math.min(1,dt*(c?5:4)),C=c||A&&A.car||player.lastCar;const dCar=((C&&C.T.bike?4.7:C&&C.T.big?11.5:6.7)+cspd*0.05)*CAMS.car,dFoot=((player.inside?Math.min(3,3/CAMS.foot):3.2)-ca*1.05/Math.max(1,CAMS.foot*.8)+((player.aSpd||0)>5?.35:0))*CAMS.foot;const dist=dFoot+(dCar-dFoot)*cc;const pitch=c?Math.max(0.2,player.pitch*0.8):player.pitch-(player.kick||0);
  const wantFov=c?62+Math.min(16,cspd*0.45)+(c.nOn?9:0):((player.aSpd||0)>5?66:60)-ca*8+CAMS.fov;camera.fov+=(wantFov-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();
  const gyc=player.inside?0:groundY(ppos.x,ppos.z);const sh=(1-cc)*(0.42+ca*0.16)*CAMS.side,pyc=player.anim?gyc:ppos.y;const rx=Math.cos(player.yaw),rz=-Math.sin(player.yaw);
  const bob=!c&&(player.aSpd||0)>0.5&&ppos.y<=gyc+0.01?Math.sin(player.t*((player.aSpd||0)>5?10.5:7.2)*2)*0.035*Math.min(1,(player.aSpd||0)/4):0;
  const tgt=tmpV.set(ppos.x-rx*sh,(c?1.45:1.55+ca*.03)+CAMS.h*(1-ca*.6)+gyc+(pyc-gyc)*(c?0.85:(ADM.fly?1:0.5))+bob,ppos.z-rz*sh);
  let cp=new V3(tgt.x-Math.sin(player.yaw)*Math.cos(pitch)*dist,tgt.y+Math.sin(pitch)*dist+0.4,tgt.z-Math.cos(player.yaw)*Math.cos(pitch)*dist);
  for(let i=1;i<=10;i++){const t=i/10;const x=tgt.x+(cp.x-tgt.x)*t,z=tgt.z+(cp.z-tgt.z)*t;if(solid(x,z)){const tt=Math.max(0.15,(i-1.5)/10);cp.set(tgt.x+(cp.x-tgt.x)*tt,tgt.y+(cp.y-tgt.y)*tt,tgt.z+(cp.z-tgt.z)*tt);break;}}
  if(!player.inside)cp.y=Math.max(cp.y,groundY(cp.x,cp.z)+1.2);else{cp.y=Math.min(cp.y,4.3);const I=INT[player.inside];if(I){if(I.sec)SEC.camClamp(cp,I);else if(inWing(I,ppos)){cp.x=clamp(cp.x,I.o.x-10.6,I.o.x+0.6);cp.z=clamp(cp.z,I.o.z-15.6,I.o.z-9.4);}else{cp.x=clamp(cp.x,I.o.x-10.6,I.o.x+10.6);cp.z=clamp(cp.z,I.o.z-7.6,I.o.z+7.6);}}}METRO.cam(cp);camera.position.lerp(cp,1-Math.exp(-dt*(c?9:16)));if(shake>0){shake-=dt;if(CAMS.shake){camera.position.x+=rnd(-.2,.2);camera.position.y+=rnd(-.2,.2);}}
  const la=c?2+cspd*0.12:2+ca*8;camLook.copy(tgt);camLook.x+=Math.sin(player.yaw)*la;camLook.z+=Math.cos(player.yaw)*la;if(!c)camLook.y-=Math.sin(player.pitch-0.18)*la*0.6;camera.lookAt(camLook);}
// ===== метро: четыре станции, спуск с улицы, турникеты, поезда =====
const METRO=(()=>{const V=(x,y,z)=>new V3(x,y,z),X0=3000,Z0=3000,GAP=260,PH=30,CE=44,TX=6.9,HW=1.42,TL=27.3,FARE=10;
const ST=[{n:'Тихая',c:'#2f7d55',d:'Холмы и лес',p:[1405,-213]},{n:'Центральный парк',c:'#c1272d',d:'Старый парк',p:[1216,-420]},{n:'Венис-Бич',c:'#1583a5',d:'Пляж и пирс',p:[886,-56]},{n:'Каналы',c:'#d9791c',d:'Набережная',p:[1082,272]}];
const DZ=[];for(let c=-1;c<=1;c++)for(const o of [-5.7,0,5.7])DZ.push(c*18.2+o);
const COL=[];for(const z of [-24,-16,-8,0,8,16,24])for(const x of [-2.7,2.7])COL.push([x,z]);
const BEN=[[0,-20],[0,-4],[0,12]];const GX=[-2.2,0,2.2];
let on=0,K=-1,G=null,ready=false,sg=[],tr=[],wp=V(0,0,0),bs=0,gate=[0,0,0],hum=null,PE=[],lampM,inTr=null,sunI=0,sgnT=[],stairs=[],pOrd=0,busy=0,lastMsg='';
const zK=k=>Z0+k*GAP;
// ---------- сборка геометрии: четырёхугольники с запечённым светом
function bag(){return{P:[],U:[],C:[],N:[],I:[]};}
const c3=new THREE.Color();
function quad(b,a,q,r,s,us,col,lit,nu,nv){// a->q ось u, a->s ось v
  nu=nu||Math.max(1,Math.round(a.distanceTo(q)/2));nv=nv||Math.max(1,Math.round(a.distanceTo(s)/2));const n=V().crossVectors(q.clone().sub(a),s.clone().sub(a)).normalize(),o=b.P.length/3,W=a.distanceTo(q),H=a.distanceTo(s);c3.set(col||'#fff');const cr=c3.r,cg=c3.g,cb=c3.b;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=a.clone().lerp(q,u),t=s.clone().lerp(r,u);p.lerp(t,v);const L=lit?lit(p,n):1;b.P.push(p.x,p.y,p.z);b.N.push(n.x,n.y,n.z);b.C.push(cr*L,cg*L,cb*L*.97);if(us===0)b.U.push(u,v);else b.U.push(u*W/us,v*H/us);}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=o+j*(nu+1)+i;b.I.push(k,k+1,k+nu+2,k,k+nu+2,k+nu+1);}}
function box(b,x0,y0,z0,x1,y1,z1,us,col,lit,skip){skip=skip||'';const p=(x,y,z)=>V(x,y,z);
  if(!skip.includes('x'))quad(b,p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0),us,col,lit);if(!skip.includes('X'))quad(b,p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),us,col,lit);
  if(!skip.includes('z'))quad(b,p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0),us,col,lit);if(!skip.includes('Z'))quad(b,p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),us,col,lit);
  if(!skip.includes('y'))quad(b,p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),us,col,lit);if(!skip.includes('Y'))quad(b,p(x0,y1,z1),p(x1,y1,z1),p(x1,y1,z0),p(x0,y1,z0),us,col,lit);}
function add(b,g,m){// любая готовая геометрия
  const o=b.P.length/3,q=g.index?g:null,A=g.attributes;c3.set(m.col||'#fff');for(let i=0;i<A.position.count;i++){const p=V(A.position.getX(i),A.position.getY(i),A.position.getZ(i)),n=V(A.normal.getX(i),A.normal.getY(i),A.normal.getZ(i)),L=m.lit?m.lit(p,n):1;b.P.push(p.x,p.y,p.z);b.N.push(n.x,n.y,n.z);b.C.push(c3.r*L,c3.g*L,c3.b*L*.97);b.U.push(A.uv?A.uv.getX(i)*(m.u||1):0,A.uv?A.uv.getY(i)*(m.v||1):0);}
  if(q)for(let i=0;i<g.index.count;i++)b.I.push(o+g.index.array[i]);else for(let i=0;i<A.position.count;i++)b.I.push(o+i);}
function geo(b){const g=new THREE.BufferGeometry(),n=b.P.length/3;g.setAttribute('position',new THREE.Float32BufferAttribute(b.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.U,2));g.setIndex(new THREE.BufferAttribute(new (n>65535?Uint32Array:Uint16Array)(b.I),1));return g;}
const cyl=(r,h,x,y,z,s,r2)=>new THREE.CylinderGeometry(r2==null?r:r2,r,h,s||12).translate(x,y,z);
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;}
const FT="'Russo One',Rubik,sans-serif";
// ---------- свет станции: две линии ламп вдоль платформы
function litS(p,n){let L=0;const q=clamp(p.z,-PH,PH);for(const lx of [-3.9,3.9])for(const dz of [-9,-3,0,3,9]){const lz=clamp(q+dz,-PH,PH),dx=lx-p.x,dy=4.35-p.y,ez=lz-p.z,d=dx*dx+dy*dy+ez*ez+.6,c=Math.max(0,(dx*n.x+dy*n.y+ez*n.z)/Math.sqrt(d));L+=c*2.1/d;}
  let e=.42+(n.y<-.2&&p.y>2.5?.24:0);if(p.y<-.02)e*=.55;let ao=1;if(n.y>.5&&p.y>=0)for(const [cx,cz] of COL){const d=Math.hypot(p.x-cx,p.z-cz);if(d<1)ao=Math.min(ao,.62+.38*d);}return Math.min(1.18,(e+L)*ao);}
function litC(p,n){const dz=p.z-37;let L=0;for(const lz of [33,37,41]){const dx=-p.x*.5,dy=3.2-p.y,ez=lz-p.z,d=dx*dx+dy*dy+ez*ez+.8;L+=1.5*Math.max(0,(dx*n.x+dy*n.y+ez*n.z)/Math.sqrt(d))/d;}return Math.min(1.12,.46+L+(n.y<-.5?.34:0));}
const LAMPZ=[-10,0,10];
function litT(p,n){let L=0;for(const lz of LAMPZ){const s=p.x>0?1:-1,dx=s*8.5-p.x,dy=2.2-p.y,ez=lz-p.z,d=dx*dx+dy*dy+ez*ez+.3;L+=1.1*Math.max(.12,(dx*n.x+dy*n.y+ez*n.z)/Math.sqrt(d))/d;}return Math.min(.9,.07+L);}
function litW(p,n){return Math.min(1.1,(n.y>.5?.8:n.y<-.5?.95:.86)*(p.y<.5?.84:1));}
// ---------- материалы
let MT;function mats(){const tile=cv(512,512,(x,w,h)=>{x.fillStyle='#b9bcb8';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=-1;c<5;c++){const a=c*128+(r%2?64:0),k=236+Math.floor(Math.random()*16);const g=x.createLinearGradient(0,r*64,0,r*64+64);g.addColorStop(0,`rgb(${k},${k},${k-4})`);g.addColorStop(.5,`rgb(${k-8},${k-7},${k-12})`);g.addColorStop(1,`rgb(${k-20},${k-19},${k-24})`);x.fillStyle=g;x.fillRect(a+2,r*64+2,124,60);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(a+6,r*64+5,112,3);}});tile.wrapS=tile.wrapT=THREE.RepeatWrapping;
  const flr=cv(512,512,(x,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){const k=172+((i*7+j*5)%4)*7;x.fillStyle=`rgb(${k},${k-2},${k-7})`;x.fillRect(i*128,j*128,128,128);}for(let i=0;i<9000;i++){const k=Math.random();x.fillStyle=k<.4?'rgba(60,58,55,.35)':k<.75?'rgba(240,238,230,.4)':'rgba(120,84,60,.3)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2.4,1+Math.random()*2.4);}x.strokeStyle='rgba(70,68,64,.75)';x.lineWidth=2;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke();}});flr.wrapS=flr.wrapT=THREE.RepeatWrapping;
  const B=(o)=>new THREE.MeshBasicMaterial(Object.assign({vertexColors:true},o)),con=RT('conc',1,1);
  MT={tile:B({map:tile}),conc:B({map:con}),col:B({}),st:new THREE.MeshPhongMaterial({vertexColors:true,envMap,combine:THREE.MixOperation,reflectivity:.16,emissive:'#2c2e30',shininess:60,specular:'#888'}),floor:new THREE.MeshLambertMaterial({map:flr,vertexColors:true,emissive:'#6d6d6d',emissiveMap:flr}),lamp:new THREE.MeshBasicMaterial({color:'#fffdf2'}),glass:new THREE.MeshPhongMaterial({color:'#bfe0ea',transparent:true,opacity:.12,depthWrite:false,envMap,combine:THREE.MixOperation,reflectivity:.15,side:THREE.DoubleSide})};
  MT.lamp.fog=false;}
function M(b,m,p,o){const q=new THREE.Mesh(b.isBufferGeometry?b:geo(b),m);q.frustumCulled=false;if(o)q.renderOrder=o;p.add(q);return q;}
// ---------- картины на стенах у каждой станции
function mural(k){return cv(2048,384,(x,w,h)=>{const sky=(a,b)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h);};const palm=(X,Y,s,c)=>{x.strokeStyle=c;x.lineWidth=9*s;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+12*s,Y-90*s,X+4*s,Y-190*s);x.stroke();x.lineWidth=7*s;for(let a=0;a<9;a++){const t=a/9*6.28;x.beginPath();x.moveTo(X+4*s,Y-190*s);x.quadraticCurveTo(X+4*s+Math.cos(t)*50*s,Y-190*s+Math.sin(t)*30*s-30*s,X+4*s+Math.cos(t)*82*s,Y-190*s+Math.sin(t)*34*s+22*s);x.stroke();}};
  if(k===0){sky('#a9d3c0','#f3e8c4');for(let r=0;r<3;r++){x.fillStyle=['#7fae8c','#4f8a66','#2f6b4f'][r];x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=8)x.lineTo(i,190+r*52+Math.sin(i*.006*(r+1)+r*2)*34+Math.sin(i*.021+r)*9);x.lineTo(w,h);x.fill();}for(let i=0;i<13;i++){const X=60+i*160,Y=330+Math.sin(i*2)*12;x.fillStyle='#5a3d28';x.fillRect(X-5,Y-30,10,42);x.fillStyle=i%2?'#1f5138':'#2c6d49';for(let q=0;q<3;q++){x.beginPath();x.moveTo(X-46+q*9,Y-28-q*34);x.lineTo(X,Y-104-q*34);x.lineTo(X+46-q*9,Y-28-q*34);x.fill();}}for(const X of [520,1370]){x.fillStyle='#f4a261';x.fillRect(X,236,130,92);x.fillStyle='#9c3d2e';x.beginPath();x.moveTo(X-16,238);x.lineTo(X+65,176);x.lineTo(X+146,238);x.fill();x.fillStyle='#fff3c4';x.fillRect(X+18,262,30,30);x.fillRect(X+82,262,30,30);}}
  if(k===1){sky('#f6d7a7','#e9784f');for(let i=0;i<60;i++){const X=(i*137)%w,H2=90+(i*53)%210,W2=46+(i*31)%50;x.fillStyle=['#5b2333','#7a2f3b','#43293f','#933f3c'][i%4];x.fillRect(X,h-H2,W2,H2);x.fillStyle='#ffd98a';for(let a=0;a<W2-14;a+=14)for(let b=12;b<H2-10;b+=18)if((a*7+b*3+i)%5<3)x.fillRect(X+8+a,h-H2+b,7,9);}for(const X of [430,1580]){x.save();x.translate(X,196);x.rotate(.2);x.fillStyle='#d89545';x.beginPath();x.arc(0,0,150,0,7);x.fill();x.fillStyle='#f4c95d';x.beginPath();x.arc(0,0,130,0,7);x.fill();x.strokeStyle='#d89545';x.lineWidth=4;for(let i=0;i<4;i++){x.beginPath();x.moveTo(-130*Math.cos(i*.785),-130*Math.sin(i*.785));x.lineTo(130*Math.cos(i*.785),130*Math.sin(i*.785));x.stroke();}x.fillStyle='#b5202a';for(let i=0;i<9;i++){x.beginPath();x.arc(Math.cos(i*2.4)*(30+i*9),Math.sin(i*2.4)*(30+i*9),19,0,7);x.fill();}x.fillStyle='#3f7d3a';for(let i=0;i<8;i++){x.beginPath();x.ellipse(Math.cos(i*1.7+1)*(96-i*8),Math.sin(i*1.7+1)*(96-i*8),14,7,i,0,7);x.fill();}x.restore();}}
  if(k===2){sky('#ff9e6d','#ffe2a0');x.fillStyle='#fff1b8';x.beginPath();x.arc(1024,232,92,0,7);x.fill();x.fillStyle='#1b7f9e';x.fillRect(0,236,w,80);x.fillStyle='rgba(255,240,190,.75)';for(let i=0;i<40;i++)x.fillRect(1024-70-(i*37)%90+Math.random()*60,240+i*1.9,60+Math.random()*90,2);x.fillStyle='#e7c98d';x.beginPath();x.moveTo(0,h);x.lineTo(0,300);x.quadraticCurveTo(700,330,1024,312);x.quadraticCurveTo(1500,290,w,318);x.lineTo(w,h);x.fill();x.strokeStyle='#8c2f39';x.lineWidth=7;x.beginPath();x.arc(1560,170,96,0,7);x.stroke();x.lineWidth=3;for(let i=0;i<12;i++){x.beginPath();x.moveTo(1560,170);x.lineTo(1560+96*Math.cos(i*.5236),170+96*Math.sin(i*.5236));x.stroke();x.fillStyle=i%2?'#ffd166':'#ef476f';x.fillRect(1560+96*Math.cos(i*.5236)-9,170+96*Math.sin(i*.5236),18,15);}x.lineWidth=9;x.beginPath();x.moveTo(1490,302);x.lineTo(1560,170);x.lineTo(1630,302);x.stroke();for(let i=0;i<9;i++)palm(90+i*170+(i>5?330:0),346,.95+.25*(i%3)*.5,'#23303a');x.fillStyle='#ef476f';for(const X of [300,760,1250]){x.save();x.translate(X,300);x.rotate(-.12);x.beginPath();x.ellipse(0,0,15,60,0,0,7);x.fill();x.fillStyle='#fff';x.fillRect(-3,-54,6,108);x.restore();x.fillStyle='#118ab2';}}
  if(k===3){sky('#ffcf8a','#f7e9cf');for(let i=0;i<13;i++){const X=i*160,c=['#d96c4f','#e9b44c','#8fb9aa','#f2e3bc','#b5651d'][i%5];x.fillStyle=c;x.fillRect(X+4,110+(i%3)*26,150,190);x.fillStyle='#7a3b2a';x.beginPath();x.moveTo(X-4,112+(i%3)*26);x.lineTo(X+79,60+(i%3)*26);x.lineTo(X+162,112+(i%3)*26);x.fill();x.fillStyle='#31546b';for(let a=0;a<3;a++)for(let b=0;b<2;b++)x.fillRect(X+22+a*42,136+(i%3)*26+b*58,24,36);}x.fillStyle='#2a8c9a';x.fillRect(0,272,w,112);x.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<70;i++)x.fillRect((i*271)%w,280+(i*37)%96,50+(i*13)%60,2.5);for(const X of [360,1024,1690]){x.strokeStyle='#f8f4ea';x.lineWidth=16;x.beginPath();x.arc(X,360,150,Math.PI*1.13,Math.PI*1.87);x.stroke();x.lineWidth=5;for(let i=0;i<9;i++){const a=Math.PI*(1.16+i*.085);x.beginPath();x.moveTo(X+150*Math.cos(a),360+150*Math.sin(a));x.lineTo(X+150*Math.cos(a),330+150*Math.sin(a));x.stroke();}x.lineWidth=7;x.beginPath();x.arc(X,328,150,Math.PI*1.13,Math.PI*1.87);x.stroke();}for(const X of [690,1350]){x.fillStyle='#8c2f39';x.beginPath();x.moveTo(X-70,330);x.quadraticCurveTo(X,372,X+70,330);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(X,326);x.lineTo(X,236);x.lineTo(X+52,318);x.fill();}}
  x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=1.5;for(let i=0;i<w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke();}for(let i=0;i<h;i+=32){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke();}});}
const nameT=(k)=>cv(1024,128,(x,w,h)=>{x.fillStyle=ST[k].c;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(0,8,w,5);x.fillRect(0,h-13,w,5);x.font='68px '+FT;x.textAlign='center';x.textBaseline='middle';x.fillText(ST[k].n.toUpperCase(),w/2,h/2+4);});
function dirT(k,s){const e=k+s<0||k+s>3;return cv(1024,160,(x,w,h)=>{x.fillStyle='#14171b';x.fillRect(0,0,w,h);x.textBaseline='middle';x.fillStyle='#fff';if(e){x.font='58px '+FT;x.textAlign='center';x.fillText('ВЫХОД ИЗ ПОЕЗДА',w/2,h/2);return;}const end=s>0?ST[3]:ST[0];x.fillStyle=ST[k+s].c;x.beginPath();x.arc(84,h/2,50,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.moveTo(84-24*s,h/2-26);x.lineTo(84+30*s,h/2);x.lineTo(84-24*s,h/2+26);x.fill();x.textAlign='left';x.font='54px '+FT;x.fillText(ST[k+s].n,160,58);x.font='30px '+FT;x.fillStyle='#b9c0c7';x.fillText(k+s===(s>0?3:0)?'Конечная · '+end.d:'и дальше до станции «'+end.n+'»',160,116);});}
function lineT(cur,nx){return cv(1024,128,(x,w,h)=>{x.fillStyle='#f4f5f3';x.fillRect(0,0,w,h);x.fillStyle='#59636e';x.fillRect(120,44,784,9);x.textAlign='center';x.textBaseline='middle';ST.forEach((s,i)=>{const X=120+i*261;x.fillStyle='#fff';x.beginPath();x.arc(X,48,21,0,7);x.fill();x.lineWidth=8;x.strokeStyle=s.c;x.stroke();if(i===nx){x.fillStyle=s.c;x.beginPath();x.arc(X,48,12,0,7);x.fill();}x.fillStyle=i===nx?'#111':'#59636e';x.font=(i===nx?30:26)+'px '+FT;x.fillText(s.n,X,100);});});}
// ---------- станция
function station(k){const g=new THREE.Group();g.position.set(X0,0,zK(k));const W=ST[k],T=bag(),C=bag(),S=bag(),F=bag(),D=bag(),L=bag(),GL=bag(),lt=litS;
  // пол платформы, край, тактильная полоса
  quad(F,V(-5,0,PH),V(5,0,PH),V(5,0,-PH),V(-5,0,-PH),2.4,'#fff',lt,10,40);quad(F,V(-5,0,CE),V(5,0,CE),V(5,0,PH),V(-5,0,PH),2.4,'#fff',litC,8,10);
  for(const s of [-1,1]){box(D,Math.min(s*4.3,s*4.55),0,-PH,Math.max(s*4.3,s*4.55),.012,PH,1,'#e8b923',lt,'xXzZy');box(C,Math.min(s*4.98,s*5.36),-1.2,-PH,Math.max(s*4.98,s*5.36),0,PH,2,'#c9c9c4',lt,s>0?'xy':'Xy');
    // путь
    quad(C,V(s>0?5.3:-8.9,-1.2,PH),V(s>0?8.9:-5.3,-1.2,PH),V(s>0?8.9:-5.3,-1.2,-PH),V(s>0?5.3:-8.9,-1.2,-PH),2,'#6d6a66',lt,2,30);
    for(const q of [-.72,.72])box(D,s*TX+q-.035,-1.05,-PH,s*TX+q+.035,-.92,PH,1,'#8d8880',lt,'yzZ');for(let z=-PH+.4;z<PH;z+=.8)box(C,s*TX-1.25,-1.2,z-.12,s*TX+1.25,-1.06,z+.12,2,'#8b8781',lt,'yxX');
    // дальняя стена: плитка, полоса с названием, картина
    const w=(y0,y1,b,us,c)=>s>0?quad(b,V(8.9,y0,-PH),V(8.9,y0,PH),V(8.9,y1,PH),V(8.9,y1,-PH),us,c,lt,40,Math.max(1,Math.round((y1-y0)))):quad(b,V(-8.9,y0,PH),V(-8.9,y0,-PH),V(-8.9,y1,-PH),V(-8.9,y1,PH),us,c,lt,40,Math.max(1,Math.round((y1-y0))));
    w(-1.2,-.1,C,2,'#96938e');w(-.1,.5,T,1.6,W.c);w(.5,3.3,T,1.6);w(3.3,3.5,T,1.6,W.c);}
  // свод
  const N=16,pt=i=>{const a=Math.PI*i/N;return[Math.cos(a)*8.9,3.5+Math.sin(a)*1.75];};for(let i=0;i<N;i++){const[a,b]=pt(i),[c,d]=pt(i+1);quad(C,V(a,b,-PH),V(a,b,PH),V(c,d,PH),V(c,d,-PH),3,'#f1efe8',lt,30,1);}
  for(let z=-PH+3;z<PH;z+=6)for(let i=0;i<N;i++){const[a,b]=pt(i),[c,d]=pt(i+1);const h=.86;quad(D,V(a*h*1.14,b-.02,z-.18),V(a*h*1.14,b-.02,z+.18),V(c*h*1.14,d-.02,z+.18),V(c*h*1.14,d-.02,z-.18),1,'#c9c6bd',lt,1,1);}
  // торцы над тоннелями и стены зала
  for(const e of [-1,1]){const z=e*PH;for(const s of [-1,1]){const a=s>0?5.2:-8.9,b=s>0?8.9:-5.2;const f=(x0,x1,y0,y1)=>e>0?quad(T,V(x1,y0,z),V(x0,y0,z),V(x0,y1,z),V(x1,y1,z),1.6,'#fff',lt):quad(T,V(x0,y0,z),V(x1,y0,z),V(x1,y1,z),V(x0,y1,z),1.6,'#fff',lt);f(a,b,2.75,5.3);}
    if(e<0)quad(T,V(-5.2,0,z),V(5.2,0,z),V(5.2,5.3,z),V(-5.2,5.3,z),1.6,'#fff',lt);else quad(T,V(5.2,3.2,z),V(-5.2,3.2,z),V(-5.2,5.3,z),V(5.2,5.3,z),1.6,'#fff',lt);}
  // вестибюль
  for(const s of [-1,1]){const f=(y0,y1,c)=>s>0?quad(T,V(5,y0,PH),V(5,y0,CE),V(5,y1,CE),V(5,y1,PH),1.6,c,litC,8,2):quad(T,V(-5,y0,CE),V(-5,y0,PH),V(-5,y1,PH),V(-5,y1,CE),1.6,c,litC,8,2);f(0,.5,W.c);f(.5,3.2);}
  quad(C,V(-5,3.2,PH),V(5,3.2,PH),V(5,3.2,CE),V(-5,3.2,CE),3,'#f1efe8',litC,6,8);for(const x of [-2.4,2.4])for(const z of [33,37,41])box(L,x-.7,3.14,z-.14,x+.7,3.19,z+.14,1,'#fff');
  for(const s of [-1,1]){const x0=s>0?1.75:-5,x1=s>0?5:-1.75;quad(T,V(x1,0,CE),V(x0,0,CE),V(x0,3.2,CE),V(x1,3.2,CE),1.6,'#fff',litC);}
  // лестница наверх
  const day=(p,n)=>Math.min(1.25,.5+.13*p.y+(n.y>.5?.16:0));for(let i=0;i<20;i++){const y=i*.18,z=CE+i*.3;quad(C,V(1.75,y,z),V(-1.75,y,z),V(-1.75,y+.18,z),V(1.75,y+.18,z),2,'#b9b6b0',day,1,1);quad(C,V(-1.75,y+.18,z+.3),V(1.75,y+.18,z+.3),V(1.75,y+.18,z),V(-1.75,y+.18,z),2,'#d5d2cb',day,1,1);box(D,-1.75,y+.165,z-.012,1.75,y+.183,z+.03,1,'#e8b923',day,'xXy');}
  for(const s of [-1,1]){const x=s*1.75,a=V(x,-.1,CE),b=V(x,3.5,CE+6),c=V(x,6.6,CE+6),d=V(x,3.2,CE);s>0?quad(T,a,b,c,d,1.6,'#fff',day,4,2):quad(T,b,a,d,c,1.6,'#fff',day,4,2);const r=new THREE.CylinderGeometry(.03,.03,7,8);r.rotateX(Math.atan2(6,3.6));r.translate(s*1.6,2.7,CE+3);add(S,r,{col:'#c9cdd2'});}
  quad(C,V(-1.75,3.2,CE),V(1.75,3.2,CE),V(1.75,6.6,CE+6),V(-1.75,6.6,CE+6),2,'#f1efe8',day,1,3);quad(L,V(1.75,3.4,CE+6),V(-1.75,3.4,CE+6),V(-1.75,6.7,CE+6),V(1.75,6.7,CE+6),1,'#fff');
  // колонны
  for(const [x,z] of COL){add(T,cyl(.36,4.95,x,2.47,z,20),{u:1.4,v:3.1,lit:(p,n)=>Math.min(1.15,lt(V(p.x+n.x*.3,p.y,p.z),n)+.1)});add(D,cyl(.4,.42,x,.21,z,20),{col:W.c,lit:lt});add(S,cyl(.385,.05,x,.445,z,20),{col:'#c9cdd2'});add(S,cyl(.42,.1,x,3.55,z,20),{col:'#c9cdd2'});}
  // скамейки, урны
  for(const [x,z] of BEN){for(let i=0;i<4;i++)box(D,-.36+i*.19,.44,z-1.2,-.2+i*.19,.49,z+1.2,1,'#9a6a3c',lt);for(const q of [-.95,.95]){box(S,-.34,0,z+q-.04,.34,.44,z+q+.04,1,'#7c838a');}add(S,cyl(.2,.62,x,.31,z+1.75,14),{col:'#8a9096'});add(D,cyl(.17,.02,x,.63,z+1.75,14),{col:'#1c1f22'});}
  // лампы
  for(const s of [-1,1])for(let z=-PH+2;z<PH;z+=4){box(L,s*3.9-.1,4.34,z-1.6,s*3.9+.1,4.4,z+1.6,1,'#fff');box(S,s*3.9-.16,4.4,z-1.7,s*3.9+.16,4.5,z+1.7,1,'#d5d9dd');for(const q of [-1.2,1.2])add(S,cyl(.012,.7,s*3.9,4.85,z+q,5),{col:'#8a9096'});}
  // стеклянное ограждение у края: проёмы напротив дверей поезда
  for(const s of [-1,1]){const x=s*5.05;let z=-PH;const ed=[];for(const d of DZ)ed.push([d-.85,d+.85]);ed.push([PH,PH]);for(const [a,b] of ed){if(a-z>.1){box(GL,x-.012,.12,z,x+.012,1.32,a,1,'#fff');box(S,x-.05,1.32,z,x+.05,1.4,a,1,'#c9cdd2');box(S,x-.05,0,z,x+.05,.12,a,1,'#8a9096');for(let q=z;q<=a+.01;q+=(a-z)/Math.max(1,Math.round((a-z)/1.6)))box(S,x-.045,0,q-.035,x+.045,1.4,q+.035,1,'#aeb4ba');}z=b;}}
  // касса-автоматы и турникеты
  for(const z of [36,37.3,38.6]){box(S,4.45,0,z-.42,4.99,1.95,z+.42,1,'#3c4650');box(D,4.44,1.05,z-.3,4.452,1.55,z+.3,1,'#7fd8ff');box(D,4.44,.72,z-.12,4.452,.86,z+.12,1,'#101315');box(D,4.44,1.62,z-.4,4.452,1.86,z+.4,1,W.c);box(D,4.44,.35,z-.25,4.452,.5,z+.25,1,'#c9cdd2');}
  for(const x of [-3.3,-1.1,1.1,3.3]){box(S,x-.16,0,30.3,x+.16,1.02,31.7,1,'#c3c8cd');box(D,x-.161,.86,30.29,x+.161,.98,30.5,1,W.c);box(D,x-.1,1.02,31.35,x+.1,1.035,31.6,1,'#22c55e');}
  for(const s of [-1,1]){box(GL,Math.min(s*3.46,s*5),.1,30.98,Math.max(s*3.46,s*5),1.5,31.02,1,'#fff');box(S,Math.min(s*3.46,s*5),1.5,30.96,Math.max(s*3.46,s*5),1.56,31.04,1,'#c9cdd2');}
  M(T,MT.tile,g);M(C,MT.conc,g);M(D,MT.col,g);M(S,MT.st,g);const f=M(F,MT.floor,g);f.receiveShadow=true;M(L,MT.lamp,g);M(GL,MT.glass,g,3);
  // таблички
  const nt=nameT(k),nm=new THREE.MeshBasicMaterial({map:nt}),pl=(w,h,m,x,y,z,ry)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry;g.add(q);return q;};
  const mm=new THREE.MeshBasicMaterial({map:mural(k),color:'#e8e8e8'});for(const s of [-1,1]){for(const z of [-20,0,20]){pl(4.6,.575,nm,s*8.86,2.95,z,-s*Math.PI/2);}for(const z of [-10,10])pl(9,1.69,mm,s*8.86,1.75,z,-s*Math.PI/2);}
  const dm=[-1,1].map(s=>new THREE.MeshBasicMaterial({map:dirT(k,s)}));[-1,1].forEach((s,i)=>{for(const z of [-12,4,20])for(const e of [0,Math.PI]){const q=pl(2.6,.406,dm[i],s*3.5,3.05,z+(e?-.03:.03),e);}for(const z of [-12,4,20])for(const q of [-1,1]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1.4,5),MT.lamp);r.material=stM;r.position.set(s*3.5+q*1.1,3.95,z);g.add(r);}});
  const mk=(t,bg,fg)=>new THREE.MeshBasicMaterial({map:cv(512,96,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font='50px '+FT;x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+3);})});
  pl(3.2,.6,mk('ВЫХОД В ГОРОД','#1d7a3e','#fff'),0,2.86,CE-.03,Math.PI);pl(2.6,.488,mk('БИЛЕТЫ  $'+FARE,W.c,'#fff'),4.96,2.35,37.3,-Math.PI/2);pl(3.4,.42,nm,0,3.8,PH-.05,Math.PI);pl(3.4,.42,nm,-4.96,2.35,37.3,Math.PI/2);
  const lp=pl(4.6,.575,new THREE.MeshBasicMaterial({map:lineT(k,k)}),-4.96,1.6,37.3,Math.PI/2);
  // створки турникетов
  g.userData.gt=GX.map(x=>[-1,1].map(s=>{const p=new THREE.Group();p.position.set(x+s*.92,.32,31);const q=new THREE.Mesh(new THREE.BoxGeometry(.86,.62,.03).translate(-s*.43,.31,0),leafM);p.add(q);g.add(p);return p;}));
  g.visible=false;G.add(g);return g;}
let stM,leafM;
// ---------- тоннель
function tunnel(){const C=bag(),D=bag(),L=bag();const lt=litT;for(const s of [-1,1]){const a=s>0?5.3:-8.9,b=s>0?8.9:-5.3,y1=2.9;quad(C,V(a,-1.2,10),V(b,-1.2,10),V(b,-1.2,-10),V(a,-1.2,-10),2,'#77736d',lt,2,10);quad(C,V(a,y1,-10),V(b,y1,-10),V(b,y1,10),V(a,y1,10),3,'#8d8a84',lt,2,10);quad(C,V(a,-1.2,10),V(a,-1.2,-10),V(a,y1,-10),V(a,y1,10),3,'#9b9791',lt,10,3);quad(C,V(b,-1.2,-10),V(b,-1.2,10),V(b,y1,10),V(b,y1,-10),3,'#9b9791',lt,10,3);
    for(const q of [-.72,.72])box(D,s*TX+q-.035,-1.05,-10,s*TX+q+.035,-.92,10,1,'#9a958c',lt,'yzZ');for(let z=-9.6;z<10;z+=.8)box(C,s*TX-1.25,-1.2,z-.12,s*TX+1.25,-1.06,z+.12,2,'#8b8781',lt,'yxX');
    for(const z of [-7.5,-2.5,2.5,7.5]){box(C,a,-1.2,z-.2,a+.14,y1,z+.2,3,'#b3afa8',lt,'xy');box(C,b-.14,-1.2,z-.2,b,y1,z+.2,3,'#b3afa8',lt,'Xy');box(C,a,y1-.14,z-.2,b,y1,z+.2,3,'#b3afa8',lt,'Y');}
    for(let i=0;i<4;i++){const x=s>0?a+.17:b-.17;const c=cyl(.03,20,x,.9+i*.14,0,6);c.translate(-x,-(.9+i*.14),0);c.rotateX(Math.PI/2);c.translate(x,.9+i*.14,0);add(D,c,{col:['#20242a','#20242a','#8c2f39','#20242a'][i],lit:lt});}
    box(L,s*8.72-.05,2.05,-.55,s*8.72+.05,2.2,.55,1,'#fff');}
  const zs=[];for(let k=-1;k<4;k++){const a=k<0?Z0-160:zK(k)+PH,b=k===3?zK(3)+PH+130:zK(k+1)-PH;for(let z=a;z<b-.1;z+=20)zs.push(z+10);}
  const o=new THREE.Object3D();for(const [b,m] of [[C,MT.conc],[D,MT.col],[L,MT.lamp]]){const q=new THREE.InstancedMesh(geo(b),m,zs.length);zs.forEach((z,i)=>{o.position.set(X0,0,z);o.updateMatrix();q.setMatrixAt(i,o.matrix);});q.frustumCulled=false;G.add(q);}}
// ---------- поезд
function train(s){const g=new THREE.Group(),B=bag(),S=bag(),I=bag(),L=bag(),GL=bag(),D=bag();const w=litW,out=(p,n)=>Math.min(1.1,.62+.3*Math.max(0,n.y)+.12*(p.y>1?1:0));const pf=-s;// платформа с этой стороны
  const RED='#c1272d',SIL='#b4babf';const seg=[];{let z=-TL;for(const d of DZ){seg.push([z,d-.75]);z=d+.75;}seg.push([z,TL]);}
  for(const sd of [-1,1]){const x=sd*HW,xi=sd*(HW-.1);const wall=(b,z0,z1,y0,y1,c,li,xx,f)=>{const o=sd*f>0;o?quad(b,V(xx,y0,z1),V(xx,y0,z0),V(xx,y1,z0),V(xx,y1,z1),1,c,li):quad(b,V(xx,y0,z0),V(xx,y0,z1),V(xx,y1,z1),V(xx,y1,z0),1,c,li);};
    const all=sd===pf?seg:[[-TL,TL]];const sl=sd===pf?seg:DZ.map((d,i)=>[i?DZ[i-1]+.75:-TL,d-.75]).concat([[DZ[8]+.75,TL]]);
    for(const [a,b] of all){wall(B,a,b,-.35,.1,'#4a5058',out,x,1);wall(B,a,b,.1,.42,RED,out,x,1);wall(B,a,b,.42,.86,SIL,out,x,1);wall(B,a,b,1.82,2.45,SIL,out,x,1);wall(I,a,b,0,.86,'#d9dad4',w,xi,-1);wall(I,a,b,1.82,2.25,'#eceae2',w,xi,-1);}
    if(sd===pf)for(const d of DZ){wall(B,d-.75,d+.75,-.35,0,'#4a5058',out,x,1);wall(B,d-.75,d+.75,2.08,2.45,SIL,out,x,1);wall(I,d-.75,d+.75,2.08,2.25,'#eceae2',w,xi,-1);for(const e of [-1,1]){const z=d+e*.75;box(I,Math.min(x,xi),0,Math.min(z,z+e*.02),Math.max(x,xi),2.08,Math.max(z,z+e*.02),1,'#b9bdc0',w);}}
    else for(const d of DZ){wall(B,d-.75,d+.75,.86,1.82,SIL,out,x,1);wall(I,d-.75,d+.75,.86,1.82,'#d0d2cc',w,xi,-1);}
    // окна
    for(const [a,b] of sl){const n=Math.max(1,Math.round((b-a)/2.1)),st=(b-a)/n;for(let i=0;i<=n;i++){const z=a+i*st;const e0=i===0?0:.09,e1=i===n?0:.09;wall(B,Math.max(a,z-.09),Math.min(b,z+.09),.86,1.82,SIL,out,x,1);wall(I,Math.max(a,z-.09),Math.min(b,z+.09),.86,1.82,'#e3e2db',w,xi,-1);}box(GL,x-.01,.86,a,x+.01,1.82,b,1,'#fff');}
    // сиденья
    for(const [a,b] of sl){if(b-a<2.2)continue;const z0=a+.25,z1=b-.25,x0=sd>0?HW-.55:-HW+.1,x1=sd>0?HW-.1:-HW+.55;box(D,x0,.4,z0,x1,.47,z1,1,'#b3261e',w);box(D,x0+(sd>0?.06:0),.05,z0+.05,x1-(sd>0?0:.06),.4,z1-.05,1,'#6b7278',w);const bx=sd>0?HW-.16:-HW+.1;box(D,bx,.47,z0,bx+.06,.98,z1,1,'#b3261e',w);const ns=Math.round((z1-z0)/.5);for(let i=1;i<ns;i++){const z=z0+(z1-z0)*i/ns;box(D,x0,.468,z-.008,x1,.476,z+.008,1,'#6d1410',w,'xXy');}
      for(const z of [z0-.03,z1+.03]){add(S,cyl(.018,1.9,sd*(HW-.56),1.18,z,8),{col:'#d5d9dd'});box(GL,Math.min(sd*(HW-.56),sd*(HW-.1)),.5,z-.008,Math.max(sd*(HW-.56),sd*(HW-.1)),1.35,z+.008,1,'#fff');}}
    // поручень под потолком
    {const c=new THREE.CylinderGeometry(.016,.016,TL*2-1,6);c.rotateX(Math.PI/2);c.translate(sd*.72,1.98,0);add(S,c,{col:'#d5d9dd'});for(let z=-TL+1.2;z<TL-1;z+=1.1){const t=new THREE.TorusGeometry(.055,.01,5,12);t.translate(sd*.72,1.8,z);add(D,t,{col:'#f2c230',lit:w});box(D,sd*.72-.01,1.855,z-.018,sd*.72+.01,1.97,z+.018,1,'#2b2f33',w);}}}
  // пол, потолок, крыша, лампы
  quad(I,V(-HW+.1,.005,TL),V(HW-.1,.005,TL),V(HW-.1,.005,-TL),V(-HW+.1,.005,-TL),1,'#5f666c',w,2,30);quad(I,V(-HW+.1,2.25,-TL),V(HW-.1,2.25,-TL),V(HW-.1,2.25,TL),V(-HW+.1,2.25,TL),1,'#f3f2ec',w,2,30);
  const R=[[HW,2.45],[HW-.12,2.6],[.8,2.72],[-.8,2.72],[-HW+.12,2.6],[-HW,2.45]];for(let i=0;i<5;i++)quad(B,V(R[i][0],R[i][1],-TL),V(R[i][0],R[i][1],TL),V(R[i+1][0],R[i+1][1],TL),V(R[i+1][0],R[i+1][1],-TL),1,'#aab0b5',out,20,1);
  quad(B,V(-HW,-.35,-TL),V(HW,-.35,-TL),V(HW,-.35,TL),V(-HW,-.35,TL),1,'#2a2e33',out,1,1);for(const x of [-.35,.35])box(L,x-.07,2.225,-TL+.5,x+.07,2.248,TL-.5,1,'#fff',null,'Y');
  for(const c of [-9.1,9.1]){for(const sd of [-1,1])box(I,sd>0?.95:-HW+.1,0,c-.12,sd>0?HW-.1:-.95,2.25,c+.12,1,'#a9aeb3',w);box(I,-.95,2.08,c-.12,.95,2.25,c+.12,1,'#a9aeb3',w);}
  for(const c of [-18.2,0,18.2])for(const o of [-5.7,0,5.7])add(S,cyl(.02,2.25,0,1.12,c+o,8),{col:'#e8c53a'});
  // тележки
  for(const c of [-24,-12.5,-5.7,5.7,12.5,24]){box(B,-1.1,-.75,c-1.1,1.1,-.35,c+1.1,1,'#24282c',out);for(const z of [-.75,.75])for(const x of [-.72,.72]){const q=new THREE.CylinderGeometry(.38,.38,.12,16);q.rotateZ(Math.PI/2);q.translate(x,-.55,c+z);add(B,q,{col:'#3a3f44',lit:out});}}
  // лобовые части
  for(const e of [-1,1]){const z=e*TL,z2=e*(TL+.75),f=(y0,y1,k0,k1,c,b)=>{const a=V(-HW*k0,y0,0),q=V(HW*k0,y0,0),r=V(HW*k1,y1,0),t=V(-HW*k1,y1,0);a.z=q.z=y0<.5?z2:z2;r.z=t.z=y1>2?z+e*.35:z2;e>0?quad(b,a,q,r,t,1,c,out):quad(b,q,a,t,r,1,c,out);};f(-.35,.1,.9,.92,'#30353b',B);f(.1,.95,.92,.92,RED,B);f(.95,2.05,.92,.9,'#0e1418',B);f(2.05,2.6,.9,.8,SIL,B);
    for(const s2 of [-1,1]){const p=[V(s2*HW,-.35,z),V(s2*HW*.92,-.35,z2),V(s2*HW*.9,2.55,z+e*.35),V(s2*HW,2.55,z)];(s2*e>0)?quad(B,p[1],p[0],p[3],p[2],1,SIL,out,1,3):quad(B,p[0],p[1],p[2],p[3],1,SIL,out,1,3);box(L,s2*.9-.16,.48,e>0?z2:z2-.03,s2*.9+.16,.6,e>0?z2+.03:z2,1,'#fff');}
    quad(B,...(e>0?[V(-HW*.8,2.58,z2-.4),V(HW*.8,2.58,z2-.4),V(HW,2.62,z),V(-HW,2.62,z)]:[V(HW*.8,2.58,z2+.4),V(-HW*.8,2.58,z2+.4),V(-HW,2.62,z),V(HW,2.62,z)]),1,'#aab0b5',out,1,1);
    e>0?quad(I,V(HW-.1,0,z-.02),V(-HW+.1,0,z-.02),V(-HW+.1,2.25,z-.02),V(HW-.1,2.25,z-.02),1,'#c3c6c4',w):quad(I,V(-HW+.1,0,z+.02),V(HW-.1,0,z+.02),V(HW-.1,2.25,z+.02),V(-HW+.1,2.25,z+.02),1,'#c3c6c4',w);}
  M(B,MT.st,g);M(I,MT.col,g);M(D,MT.col,g);M(S,MT.st,g);M(L,MT.lamp,g);M(GL,MT.glass,g,3);
  // двери: створки, двигаются вместе
  const lf=bag(),gf=bag();box(lf,-.05,0,-.375,.05,.86,.375,1,RED,(p,n)=>.95);box(lf,-.05,1.82,-.375,.05,2.08,.375,1,SIL,()=>.95);for(const z of [-1,1])box(lf,-.05,.86,Math.min(z*.375,z*.28),.05,1.82,Math.max(z*.375,z*.28),1,SIL,()=>.95);box(gf,-.012,.86,-.28,.012,1.82,.28,1,'#fff');
  const lg=geo(lf),gg=geo(gf),dr=[-1,1].map(e=>{const p=new THREE.Group();for(const d of DZ){const a=new THREE.Mesh(lg,MT.st),b=new THREE.Mesh(gg,MT.glass);b.renderOrder=3;a.frustumCulled=b.frustumCulled=false;for(const q of [a,b]){q.position.set(pf*(HW-.05),0,d+e*.376);p.add(q);}}g.add(p);return p;});
  // двери ограждения на платформе ездят вместе с дверями поезда
  const pg=bag();box(pg,-.012,.1,-.41,.012,1.3,.41,1,'#fff');const pg2=bag();box(pg2,-.03,1.3,-.41,.03,1.38,.41,1,'#c9cdd2');box(pg2,-.03,.02,-.41,.03,.1,.41,1,'#8a9096');
  const scr=new THREE.MeshBasicMaterial({map:lineT(1,1)});for(const d of DZ){const q=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.1625),scr);q.position.set(pf*(HW-.108),2.165,d);q.rotation.y=-pf*Math.PI/2;g.add(q);}
  g.position.set(X0+s*TX,0,Z0);G.add(g);return{s,g,dr,scr,z:0,v:0,st:'wait',t:3,k:0,open:0,pas:[],pgG:geo(pg),pgF:geo(pg2)};}
let edge=[];function edgeDoors(){for(const s of [-1,1]){const T=tr[s>0?1:0];edge.push([-1,1].map(e=>{const p=new THREE.Group();for(const d of DZ){const a=new THREE.Mesh(T.pgG,MT.glass),b=new THREE.Mesh(T.pgF,MT.st);a.renderOrder=3;a.frustumCulled=b.frustumCulled=false;for(const q of [a,b]){q.position.set(s*5.05,0,d+e*.425);p.add(q);}}G.add(p);return p;}));}}
// ---------- вход с улицы: настоящая лестница вниз сквозь асфальт
function entrance(k){const W=ST[k],[x,z]=W.p,y=footY(x,z),g=new THREE.Group();g.position.set(x,y,z);const day=(p,n)=>{const d=clamp(1+(p.y+.1)*.26,.12,1);return d*(n.y>.5?1:n.x>.5?.62:n.x<-.5?.86:.74);};
  const C=bag(),T=bag(),S=bag(),D=bag(),GL=bag(),O=bag(),L=bag();const lam=(p,n)=>1;
  // яма: ступени идут вниз от z=+3 к z=-3
  for(let i=0;i<20;i++){const a=3-i*.3,h=-i*.18;quad(C,V(-1.5,h-.18,a),V(1.5,h-.18,a),V(1.5,h,a),V(-1.5,h,a),2,'#a5a29b',day,1,1);quad(C,V(-1.5,h-.18,a),V(1.5,h-.18,a),V(1.5,h-.18,a-.3),V(-1.5,h-.18,a-.3),2,'#cfccc4',day,1,1);box(D,-1.5,h-.03,a-.06,1.5,h+.002,a+.005,1,'#e8b923',day,'xXy');}
  quad(T,V(1.5,-3.8,-3),V(1.5,-3.8,3),V(1.5,.02,3),V(1.5,.02,-3),1.6,'#fff',day,4,4);quad(T,V(-1.5,-3.8,3),V(-1.5,-3.8,-3),V(-1.5,.02,-3),V(-1.5,.02,3),1.6,'#fff',day,4,4);quad(T,V(-1.5,-3.8,-3),V(1.5,-3.8,-3),V(1.5,.02,-3),V(-1.5,.02,-3),1.6,'#fff',day,2,5);
  box(L,-1.1,-1.5,-2.99,1.1,-1.36,-2.96,1,'#fff');
  for(const [m,o] of [[holeS,.9],[holeM,1]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(3,6).rotateX(-Math.PI/2),m);q.position.y=.03;q.renderOrder=o;g.add(q);}
  M(C,MT.conc,g,2);M(T,MT.tile,g,2);M(D,MT.col,g,2);const lm=M(L,MT.lamp,g,2);
  // парапет, навес, вывеска
  const O2=(b,...a)=>box(b,...a);for(const s of [-1,1]){O2(O,s>0?1.5:-1.72,0,-3.22,s>0?1.72:-1.5,.55,3.1,2,'#c9c6be');O2(GL,s>0?1.6:-1.62,.55,-3.1,s>0?1.62:-1.6,1.15,3,1,'#fff');O2(S,s>0?1.56:-1.66,1.15,-3.2,s>0?1.66:-1.56,1.22,3.1,1,'#c9cdd2');for(const q of [-3.1,-1.05,1,3])O2(S,s>0?1.57:-1.65,.5,q-.04,s>0?1.65:-1.57,2.7,q+.04,1,'#5b636b');}
  O2(O,-1.72,0,-3.22,1.72,.55,-3,2,'#c9c6be');O2(GL,-1.6,.55,-3.12,1.6,1.15,-3.1,1,'#fff');O2(S,-1.66,1.15,-3.16,1.66,1.22,-3.06,1,'#c9cdd2');
  const N=8,P=i=>{const a=-1+2*i/N;return[a*1.85,2.7+.62*(1-a*a)];};for(let i=0;i<N;i++){const[a,b]=P(i),[c,d]=P(i+1);quad(GL,V(a,b,3.5),V(c,d,3.5),V(c,d,-3.4),V(a,b,-3.4),1,'#fff',null,1,1);for(const q of [-3.1,-1.05,1,3,3.46]){const dx=c-a,dy=d-b,L2=Math.hypot(dx,dy);const r=new THREE.BoxGeometry(L2+.02,.07,.07);r.rotateZ(Math.atan2(dy,dx));r.translate((a+c)/2,(b+d)/2,q);add(S,r,{col:'#5b636b'});}}
  for(const s of [-1,1])O2(S,s*1.85-.05,2.66,-3.4,s*1.85+.05,2.74,3.5,1,'#5b636b');
  const std=(b,m)=>{const q=new THREE.Mesh(geo(b),m);q.castShadow=q.receiveShadow=true;g.add(q);return q;};std(O,new THREE.MeshStandardMaterial({map:RT('conc',1,1),vertexColors:true,roughness:.9,envMapIntensity:.4}));std(S,vcMet);const gl=new THREE.Mesh(geo(GL),MT.glass);gl.renderOrder=4;g.add(gl);
  const sm=new THREE.MeshBasicMaterial({map:cv(1024,150,(x,w,h)=>{x.fillStyle=W.c;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='92px '+FT;x.textBaseline='middle';x.textAlign='center';x.fillText('М',80,h/2+5);x.fillRect(146,24,6,h-48);x.font=(W.n.length>12?62:74)+'px '+FT;x.fillText(W.n,(w+150)/2,h/2+5);})});
  for(const e of [0,Math.PI]){const q=new THREE.Mesh(new THREE.PlaneGeometry(3.3,.483),sm);q.position.set(0,2.62,3.52+(e?-.04:.02));q.rotation.y=e;g.add(q);}
  const cm=new THREE.MeshBasicMaterial({map:cv(256,256,(x,w)=>{x.fillStyle=W.c;x.fillRect(0,0,w,w);x.fillStyle='#fff';x.font='190px '+FT;x.textAlign='center';x.textBaseline='middle';x.fillText('М',w/2,w/2+14);})});const cube=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.8),cm);cube.position.set(2.45,3.6,3);cube.castShadow=true;g.add(cube);const po=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,3.3,10),stM2);po.position.set(2.45,1.65,3);po.castShadow=true;g.add(po);
  scene.add(g);window.__c1=C;solidBox(x-1.61,z-.05,.24,6.34);solidBox(x+1.61,z-.05,.24,6.34);solidBox(x,z-3.11,3.4,.24);solidBox(x+2.45,z+3,.24,.24);W.y=y;W.g=g;W.pos=V(x,0,z+4.6);}
let PG,holeM,holeS,vcMet,stM2;
function build(){mats();G=new THREE.Group();G.visible=false;scene.add(G);PG=new THREE.Group();G.add(PG);stM=new THREE.MeshBasicMaterial({color:'#7c838a'});leafM=new THREE.MeshPhongMaterial({color:'#ff8f8f',transparent:true,opacity:.55,side:THREE.DoubleSide,emissive:'#5a1512'});vcMet=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.6,envMapIntensity:.8});stM2=new THREE.MeshStandardMaterial({color:'#5b636b',roughness:.4,metalness:.6});
  const gl2=renderer.capabilities.isWebGL2;holeM=new THREE.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:gl2||renderer.extensions.get('EXT_frag_depth')?'void main(){gl_FragColor=vec4(.03,.03,.035,1.);gl_FragDepthEXT=1.;}':'void main(){gl_FragColor=vec4(.03,.03,.035,1.);}',extensions:{fragDepth:true},depthFunc:THREE.AlwaysDepth,stencilWrite:true,stencilRef:7,stencilFunc:THREE.EqualStencilFunc,stencilZPass:THREE.ZeroStencilOp});holeS=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,stencilWrite:true,stencilRef:7,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});if(gl2)holeM.fragmentShader=holeM.fragmentShader.replace('gl_FragDepthEXT','gl_FragDepth');
  for(let k=0;k<4;k++)entrance(k);}
// всё подземное строится при первом спуске, чтобы игра загружалась так же быстро
function buildU(){if(ready)return;ready=true;const t=performance.now();for(let k=0;k<4;k++)sg.push(station(k));tunnel();tr=[train(-1),train(1)];edgeDoors();window.__metroT=performance.now()-t;}
// ---------- пассажиры
const seatX=HW-.42;
function mkP(){const g=makeHuman(randLook());g.userData.gun&&(g.userData.gun.visible=false);g.traverse(o=>{if(o.isMesh)o.castShadow=!isTouch;});return{g,t:rnd(0,9),st:'idle',path:null,sp:0,ry:0};}
function crowd(){clearCrowd();const n=isTouch?6:10;for(let i=0;i<n;i++){const p=mkP();PG.add(p.g);PE.push(p);spotOn(p);}for(const T of tr){const m=isTouch?5:9;const used=[];for(let i=0;i<m;i++){const p=mkP();T.g.add(p.g);T.pas.push(p);sitIn(p,used);}}}
function clearCrowd(){for(const p of PE){PG.remove(p.g);PPL.dispose(p.g);}PE=[];for(const T of tr){for(const p of T.pas){T.g.remove(p.g);PPL.dispose(p.g);}T.pas=[];}}
function spotOn(p){for(let q=0;q<20;q++){const s=pick([-1,1]),x=s*rnd(1,4.1),z=rnd(-25,25);if(COL.some(([a,b])=>Math.hypot(a-x,b-z)<.9)||BEN.some(([a,b])=>Math.abs(x-a)<.9&&Math.abs(z-b)<2.2)||PE.some(o=>o!==p&&Math.hypot(o.g.position.x-x,o.g.position.z-(zK(K)-0)*0-z)<1))continue;p.g.position.set(x,0,z);p.lz=z;p.side=s;p.ry=s*Math.PI/2+rnd(-.5,.5);p.g.rotation.y=p.ry;p.st='idle';return;}}
function sitIn(p,used){const sd=pick([-1,1]),c=pick([-18.2,0,18.2]),o=pick([-2.85,2.85]),i=pick([-1,0,1]),z=c+o+i*.62,key=sd+'|'+z;if(used.includes(key)||Math.random()<.25){p.st='stand';p.g.position.set(pick([-.5,.5]),0,c+o+rnd(-1,1));p.ry=rnd(-3,3);}else{used.push(key);p.st='sit';p.g.position.set(sd*seatX,0,z);p.ry=-sd*Math.PI/2;}p.g.rotation.y=p.ry;}
function updPe(p,near){p.t+=dt;const g=p.g;if(p.path){const q=p.path[0],dx=q[0]-g.position.x,dz=q[1]-g.position.z,d=Math.hypot(dx,dz),st=Math.min(d,1.35*dt);if(d>.02){g.position.x+=dx/d*st;g.position.z+=dz/d*st;g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*8);}if(d<.06){p.path.shift();if(!p.path.length){p.path=null;const f=p.then;p.then=null;if(f)f();}}if(near)animHuman(g,1.35,p.t,false,false);return;}
  if(!near)return;if(p.st==='sit'){if(!p.pd||p.t-p.pd>.12){p.pd=p.t;seatPose(g,{lean:.05,side:0,dy:.47+.1-g.userData.hipY,kn:.22,foot:[.13,-.47,.42]});g.userData.headG.rotation.y=Math.sin(p.t*.4)*.3;}return;}g.rotation.y+=wrapA(p.ry-g.rotation.y)*Math.min(1,dt*3);animHuman(g,0,p.t,false,false);}
// ---------- игрок
const loc=()=>({x:ppos.x-X0,z:ppos.z-zK(K)});
function push(p,r){const q=p===ppos;if(!q||!on)return false;const x0=p.x,z0=p.z;let x=p.x-X0,z=p.z;
  if(inTr){const T=inTr,tx=T.s*TX,pf=-T.s;let lx=(x-tx)*pf,lz=z-T.z-Z0;const dn=T.open>.75&&T.st==='stop'&&DZ.find(d=>Math.abs(lz-d)<.75);
    if(dn!=null&&dn!==false&&lx>HW-.55){lz=clamp(lz,dn-.75+r*.8,dn+.75-r*.8);if(lx>HW+.55){inTr=null;}}
    else{const dv=DZ.some(d=>Math.abs(lz-d)<.95);const m=dv?HW-.1-r*.8:HW-.55-r*.35;lx=clamp(lx,dn!=null&&dn!==false?-99:-m,dn!=null&&dn!==false?99:m);lx=Math.max(lx,-m);lz=clamp(lz,-TL+r+.1,TL-r-.1);for(const c of [-9.1,9.1])if(Math.abs(lz-c)<.4)lx=clamp(lx,-.62,.62);for(const d of DZ){const e=Math.hypot(lx,lz-d);if(e<.24&&e>.001){lx*=.24/e;lz=d+(lz-d)*.24/e;}}}
    p.x=X0+tx+lx*pf;p.z=lz+T.z+Z0;return Math.abs(p.x-x0)+Math.abs(p.z-z0)>.001;}
  z-=zK(K);const m=5-.1-r;
  if(z<PH){for(const T of tr){if(T.open>.75&&T.st==='stop'&&T.k===K&&x*T.s>m-.02){const dz=DZ.find(d=>Math.abs(z-d)<.8);if(dz!=null){z=clamp(z,dz-.75+r*.8,dz+.75-r*.8);if(x*T.s>TX-HW+.35){inTr=T;}p.x=X0+x;p.z=z+zK(K);return true;}}}}
  x=clamp(x,-m,m);z=Math.max(z,-PH+r);if(z>CE-r&&Math.abs(x)>1.7-r)z<CE+.3?z=CE-r:x=clamp(x,-1.7+r,1.7-r);
  for(const [a,b] of COL){const dx=x-a,dz=z-b,d=Math.hypot(dx,dz),R2=.4+r*.8;if(d<R2&&d>.001){x=a+dx/d*R2;z=b+dz/d*R2;}}
  const rb=(a,b,c,d)=>{const e=r*.8;if(x>a-e&&x<b+e&&z>c-e&&z<d+e){const L=[x-a+e,b+e-x,z-c+e,d+e-z],i=L.indexOf(Math.min(...L));if(i===0)x=a-e;else if(i===1)x=b+e;else if(i===2)z=c-e;else z=d+e;}};
  for(const [a,b] of BEN)rb(-.4,.4,b-1.25,b+2);rb(4.4,5,35.5,39.1);
  if(ppos.y<.6){for(const c of [-3.3,-1.1,1.1,3.3])rb(c-.16,c+.16,30.3,31.7);rb(-5.2,-3.46,30.9,31.1);rb(3.46,5.2,30.9,31.1);GX.forEach((c,i)=>{if(gate[i]<.7)rb(c-.94,c+.94,30.96,31.04);});}
  p.x=X0+x;p.z=z+zK(K);return Math.abs(p.x-x0)+Math.abs(p.z-z0)>.001;}
let pz=0,free0=0;
async function go(k,down){if(busy)return;busy=1;busyDoor=true;player.mv=null;fade(1);await waitReal(.4);if(down){buildU();on=1;setK(k);inTr=null;enterG();crowd();ppos.set(X0,0,zK(k)+CE-1);player.yaw=Math.PI;player.g.rotation.y=Math.PI;pz=0;camera.position.set(X0,2.2,zK(k)+CE+1);for(const T of tr)place(T,k,T.s>0?2:9);sg.forEach((s,i)=>s.visible=Math.abs(i-K)<2);}
  else{const W=ST[k];leaveG();ppos.set(W.pos.x,W.y,W.pos.z);player.yaw=0;player.g.rotation.y=0;camera.position.set(W.pos.x,W.y+3,W.pos.z-4);}
  player.vy=0;await waitReal(.12);fade(0);busyDoor=false;busy=0;}
let sv=null;function enterG(){sv={f:scene.fog.color.clone(),n:scene.fog.near,r:scene.fog.far,s:sun.intensity,b:scene.background};scene.background=new THREE.Color('#050608');scene.fog.color.set('#0a0b0d');scene.fog.near=30;scene.fog.far=130;sun.intensity=.34;skyDome.visible=false;G.visible=true;}
function leaveG(){on=0;inTr=null;K=-1;G.visible=false;clearCrowd();if(sv){scene.fog.color.copy(sv.f);scene.fog.near=sv.n;scene.fog.far=sv.r;sun.intensity=sv.s;scene.background=sv.b;skyDome.visible=true;sv=null;}humV(0);}
// ---------- движение поездов: разгон и торможение
const VM=24,AC2=2.8;function place(T,k,t){T.k=k;T.st='wait';T.t=t;T.z=k*GAP-T.s*400;T.v=0;T.open=0;T.g.visible=false;}
function ding(a){if(a){beep(784,.35,'sine',.07);beep(659,.5,'sine',.07,.3);}else for(let i=0;i<3;i++)beep(1175,.09,'square',.025,i*.16);}
const LN=[['Следующая станция: Тихая.'],['Следующая станция: Центральный парк.'],['Следующая станция: Венис-Бич.'],['Следующая станция: Каналы. Конечная.']];const nextL=(k,s)=>k===0&&s<0?'Следующая станция: Тихая. Конечная.':LN[k][0];
function updT(T){const me=inTr===T,zs=T.k*GAP;const z0=T.z;
  if(T.st==='wait'){T.t-=dt;if(T.t<=0){T.st='in';T.z=zs-T.s*105;T.v=VM*.9;T.g.visible=true;setScr(T,T.k);if(d2t(T)<200)noise(1.6,220,.12);}}
  else if(T.st==='in'){const d=(zs-T.z)*T.s;const vmax=Math.sqrt(Math.max(0,2*2.6*d))+.12;T.v=Math.min(T.v+AC2*dt,VM,vmax);T.z+=T.s*Math.min(d,T.v*dt);if(d<.03){T.z=zs;T.v=0;T.st='stop';T.t=15;T.ch=0;ding(1);if(me){if(K!==T.k){setK(T.k);moveCrowd();}sg.forEach((s,i)=>s.visible=Math.abs(i-K)<2);if(K+T.s<0||K+T.s>3)toast('Конечная. Выходи на платформу');else toast('Станция «'+ST[K].n+'»');}board(T);}}
  else if(T.st==='stop'){T.t-=dt;const last=T.k+T.s<0||T.k+T.s>3;if(last&&me)T.t=Math.max(T.t,3.5);const cl=T.t<2.6;if(cl&&!T.ch){T.ch=1;ding(0);}
    // не прищемить того, кто стоит в проёме
    const x=Math.abs(ppos.x-X0),inD=K===T.k&&(ppos.x-X0)*T.s>0&&x>4.7&&x<TX-HW+.6;if(cl&&inD&&T.open>.5)T.t=2.6;const want=T.t<14.2&&!cl?1:0;T.open+=clamp(want-T.open,-dt*1.1,dt*1.1);
    if(T.t<=0&&T.open<=0){T.st='go';T.v=0;T.k0=T.k;if(me){T.k=clamp(T.k+T.s,0,3);setScr(T,T.k);bark('metro',nextL(T.k,T.s));}}}
  else if(T.st==='go'){if(me){const d=(T.k*GAP-T.z)*T.s;T.v=Math.min(T.v+AC2*dt,VM);T.z+=T.s*T.v*dt;if(d-T.v*dt<VM*VM/2/2.6+1){T.st='in';}const nk=Math.round(T.z/GAP);sg.forEach((s,i)=>s.visible=Math.abs(i-nk)<2&&Math.abs(i*GAP-T.z)<190);wpK(T);}
    else{T.v=Math.min(T.v+AC2*dt,VM);T.z+=T.s*T.v*dt;if(Math.abs(T.z-T.k*GAP)>120){place(T,K,rnd(7,11));}}}
  const dz=T.z-z0;T.g.position.z=Z0+T.z;if(me&&dz&&Math.abs(dz)<5){ppos.z+=dz;camera.position.z+=dz;}
  if(me&&T.v>3){T.g.position.x=X0+T.s*TX+Math.sin(now*9)*.004*T.v/VM;T.jt=(T.jt||0)-T.v*dt;if(T.jt<0){T.jt=18;noise(.05,260,.16);setTimeout(()=>noise(.05,230,.13),110);}}
  T.dr[0].position.z=-T.open*.72;T.dr[1].position.z=T.open*.72;const E=edge[T.s>0?1:0];if(T.st==='stop'||T.st==='wait'){const o=T.st==='stop'?T.open:0;E[0].position.z=Z0+T.k*GAP-o*.8;E[1].position.z=Z0+T.k*GAP+o*.8;}}
const d2t=T=>Math.abs(Z0+T.z-ppos.z);
function setScr(T,k){if(T.sk===k)return;T.sk=k;if(T.scr.map)T.scr.map.dispose();T.scr.map=lineT(k,k);T.scr.needsUpdate=true;}
function setK(k){K=k;PG.position.set(X0,0,zK(k));}
function wpK(T){if(K!==T.k&&Math.abs(T.z-T.k*GAP)<GAP/2){setK(T.k);moveCrowd();}}
function moveCrowd(){for(const p of PE){p.path=null;p.then=null;spotOn(p);}}
function board(T){if(T.k!==K)return;const pf=-T.s;// выходят
  for(const p of [...T.pas])if(p.st==='stand'&&Math.random()<.7&&PE.length<(isTouch?9:14)){const d=DZ.reduce((a,b)=>Math.abs(b-p.g.position.z)<Math.abs(a-p.g.position.z)?b:a);p.path=null;setTimeout(()=>{if(!on||T.st!=='stop'||T.open<.5||p.path)return;p.path=[[0,d+.3],[pf*(HW+.9),d+.3]];p.then=()=>{const i=T.pas.indexOf(p);if(i<0)return;T.pas.splice(i,1);const gx=p.g.position.x+T.s*TX,gz=p.g.position.z+T.z-K*GAP;T.g.remove(p.g);PG.add(p.g);p.g.position.set(gx,0,gz);PE.push(p);p.st='leave';p.path=[[T.s*3.7,gz],[T.s*3.7,28],[0,29.6],[0,34],[0,CE+3]];p.then=()=>{const j=PE.indexOf(p);if(j>=0)PE.splice(j,1);PG.remove(p.g);PPL.dispose(p.g);};};},1500+Math.random()*900);}
  // заходят
  let n=0;for(const p of PE){if(p.st!=='idle'||p.path||p.side!==T.s||n>=3)continue;n++;setTimeout(()=>{if(!on||T.k!==K||T.st!=='stop'||T.t<6||p.path||!PE.includes(p))return;const z=p.g.position.z,d=DZ.reduce((a,b)=>Math.abs(b-z)<Math.abs(a-z)?b:a);p.path=[[T.s*3.75,z],[T.s*3.75,d-.3],[T.s*(TX-.4),d-.3]];p.then=()=>{const i=PE.indexOf(p);if(i<0)return;PE.splice(i,1);PG.remove(p.g);T.g.add(p.g);p.g.position.set(-T.s*.4*-1*0+(-T.s*.4),0,p.g.position.z-(T.z-K*GAP));p.st='stand';p.ry=rnd(-3,3);T.pas.push(p);p.path=[[pick([-.4,.4]),d+pick([-1.6,1.6])]];};},2600+Math.random()*1800);}}
function humV(v){if(!AC)return;if(!hum){if(!v)return;try{const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*3;}const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=420;g.gain.value=0;s.connect(f);f.connect(g);g.connect(AC.destination);s.start();const o=AC.createOscillator(),og=AC.createGain();o.type='sawtooth';o.frequency.value=60;og.gain.value=0;const of=AC.createBiquadFilter();of.type='lowpass';of.frequency.value=600;o.connect(of);of.connect(og);og.connect(AC.destination);o.start();hum={g,f,o,og};}catch(e){return;}}
  const t=AC.currentTime;hum.g.gain.setTargetAtTime(v*.5,t,.15);hum.f.frequency.setTargetAtTime(180+v*520,t,.2);hum.o.frequency.setTargetAtTime(48+v*150,t,.1);hum.og.gain.setTargetAtTime(v*.02,t,.15);}
function stairY(x,z){for(const W of ST){if(!W.g)continue;const dx=x-W.p[0],dz=z-W.p[1];if(Math.abs(dx)<1.5&&dz<3&&dz>-3.2)return W.y-(3-dz)*.6;}return null;}
function setOrd(v){if(pOrd===v)return;pOrd=v;player.g.traverse(o=>{if(!o.isMesh)return;if(v){if(o.userData.ro0==null)o.userData.ro0=o.renderOrder;o.renderOrder=3;}else if(o.userData.ro0!=null)o.renderOrder=o.userData.ro0;});}
function upd(){if(!ST[0].g)return;if(!on){const cx=camera.position.x,cz=camera.position.z;for(const W of ST)W.g.visible=Math.hypot(cx-W.p[0],cz-W.p[1])<190;
    if(!player.car&&!player.inside&&!busy&&!cut.active&&!player.anim){const s=stairY(ppos.x,ppos.z);setOrd(s!=null?1:0);if(s!=null&&!ADM.fly){const k=ST.findIndex(W=>Math.hypot(ppos.x-W.p[0],ppos.z-W.p[1])<5);if(ppos.y<ST[k].y-2.1)go(k,1);}}else setOrd(0);return;}
  setOrd(0);if(ppos.x<2500){leaveG();return;}
  for(const T of tr)updT(T);const v=Math.max(...tr.map(T=>T.g.visible?T.v/VM*(inTr===T?.75:clamp(1-(d2t(T)-20)/80,0,1)*.6):0));humV(v);
  const l=loc();if(!inTr){GX.forEach((x,i)=>{const near=l.z<31&&l.z>28.6&&Math.abs(l.x-x)<.95;if(near)bs=0,gT[i]=now+1.4;});}
  GX.forEach((x,i)=>{const o=gT[i]>now||PE.some(p=>p.path&&Math.abs(p.g.position.x-x)<.6&&Math.abs(p.g.position.z-31)<1.6)?1:0;gate[i]+=clamp(o-gate[i],-dt*4,dt*4);const g=sg[K].userData.gt[i];g[0].rotation.y=gate[i]*1.45;g[1].rotation.y=-gate[i]*1.45;});
  if(!inTr){if(pz>31.05&&l.z<=31.05&&!paid&&!busy){if(ppos.y>.35){toast('Перепрыгнул турникет!');if(Math.random()<.35){W.last.copy(wp);report(1,wp.clone(),null,null);}}}if(l.z>31.6)paid=0;pz=l.z;if(l.z>CE+.35&&!busy)go(K,0);}
  for(const p of PE)updPe(p,Math.abs(p.g.position.z-(ppos.z-zK(K)))<45);for(const T of tr)if(T.g.visible)for(const p of T.pas)updPe(p,Math.abs(p.g.position.z+T.g.position.z-ppos.z)<(inTr===T?18:30));
  G.children.forEach(o=>{if(o.userData.pk)o.position.z=0;});}
const gT=[0,0,0];let paid=0;
function gyU(){const l=loc();return !inTr&&l.z>CE?Math.min(3.4,(l.z-CE)*.6):0;}
function prompt(){if(!on||busy||inTr)return '';const l=loc();if(l.z>31&&l.z<33.4&&!paid)return 'F — билет $'+FARE+' и проход';if(l.z>35&&l.z<39.6&&l.x>3)return 'Билет продаётся прямо у турникета';return '';}
function act(){if(!on)return false;const l=loc();if(!inTr&&l.z>31&&l.z<33.4){if(paid)return true;if(player.money<FARE){sfx.bad();toast('Нужно $'+FARE+'. Можно перепрыгнуть, но это нечестно');return true;}give(-FARE);sfx.ok();paid=1;toast('Билет куплен: -$'+FARE);let b=0;GX.forEach((x,i)=>{if(Math.abs(l.x-x)<Math.abs(l.x-GX[b]))b=i;});gT[b]=now+6;}return true;}
function cam(cp){if(!on)return;if(inTr){const T=inTr,x=X0+T.s*TX;cp.x=clamp(cp.x,x-.6,x+.6);cp.z=clamp(cp.z,Z0+T.z-TL+.3,Z0+T.z+TL-.3);cp.y=clamp(cp.y,.5,1.88);return;}
  const l=zK(K);cp.x=clamp(cp.x,X0-4.75,X0+4.75);cp.z=clamp(cp.z,l-PH+.3,l+CE+4.8);const z=cp.z-l;if(z>CE)cp.x=clamp(cp.x,X0-1.5,X0+1.5);cp.y=Math.min(cp.y,z>CE?2.9+(z-CE)*.6:z>PH-.5?2.95:4.1);}
return {kit:{bag,quad,box,add,geo,cyl,cv},build,upd,push,go,act,prompt,cam,gyU,stairY,ST,wp,FARE,get on(){return on;},get K(){return K;},get inTr(){return inTr;},get tr(){return tr;},get PE(){return PE;},get G(){return G;},WPT(){const W=ST[Math.max(0,K)];return wp.set(W.pos.x,0,W.pos.z);},X0,zK};})();
let recycleT=0,chirpT=5;
function update(){now+=dt;
  if(player.inside)WP.copy(SP[player.inside].door);else if(METRO.on)WP.copy(METRO.WPT());else WP.copy(ppos);
  updPlayer();
  for(const c of [...cars]){if(c===player.car)continue;
    if(c.gag)c.gag(c);else if(c.ai==='script'&&!cut.hold)updScriptCar(c);else if(c.ai==='chaser')updChaser(c);else if(c.ai==='traffic')updTrafficCar(c);else if(c.ai==='police'){if(W.level&&!cut.active)updPoliceCar(c);else driveCar(c,0,0,true,dt);}else driveCar(c,0,0,true,dt);
    if(c.type==='police'&&c.g.userData.lights){const on=(c.ai==='police'||c.deployed)&&W.level;const f=(now*6|0)%2;c.g.userData.lights[0].material.color.set(on&&f?'#ff2030':'#7a1d24');c.g.userData.lights[1].material.color.set(on&&!f?'#3a86ff':'#1d3557');}}
  // car collisions
  for(const q of cars)carKnock(q);
  for(let i=0;i<cars.length;i++){const a=cars[i];const pa=carPts(a);for(let j=i+1;j<cars.length;j++){const b=cars[j];if(d2(a.g.position,b.g.position)>Math.abs(a.T.cs[0])+Math.abs(b.T.cs[0])+a.T.hw+b.T.hw)continue;const pb=carPts(b);let dx=0,dz=0,d=99,mn=a.T.hw+b.T.hw;
      for(const u of pa)for(const v of pb){const ex=v.x-u.x,ez=v.z-u.z,e=Math.hypot(ex,ez);if(e<d){d=e;dx=ex;dz=ez;}}
      if(d<mn&&d>0.01){const wa=carM(b)/(carM(a)+carM(b)),pu=(mn-d)*wa,pv=(mn-d)*(1-wa);a.g.position.x-=dx/d*pu;a.g.position.z-=dz/d*pu;b.g.position.x+=dx/d*pv;b.g.position.z+=dz/d*pv;const rel=carBump(a,b,dx/d,dz/d);const cx2=(a.g.position.x+b.g.position.x)/2,cz2=(a.g.position.z+b.g.position.z)/2;if(rel>5&&!a.noDmg&&!b.noDmg&&now>(a.impT||0)&&now>(b.impT||0)){a.impT=b.impT=now+0.3;carImpact(a,rel,cx2,cz2);carImpact(b,rel,cx2,cz2);const o=a===player.car?b:b===player.car?a:null;if(o&&o.ai==='traffic'&&!o.jack)setTimeout(()=>curse(o.vw||(o.vw=pick(DRV)),'drv',o.g.position,5),350);else if(player.car&&rel>9&&(a===player.car||b===player.car))curse('max','maxCar',null,22);}
        if((a===player.car||b===player.car)&&rel>10){shake=0.25;noise(.2,600,.3);}}}
    if(Math.abs(a.speed)>5){for(const p of people){if(p.ko||p.inCar||!p.g.visible||p.kind==='actor'||p.kind==='friend'||p.kind==='ally'||p.kind==='clerk')continue;if(a===player.car&&p.kind==='ped'&&Math.abs(a.speed)>9&&now>(p.missT||0)&&nearCar(a,p.g.position,2.2)){p.missT=now+6;npcSay(p,'ped_hurt');}if(nearCar(a,p.g.position,0.35)){damage(p,999,a===player.car);if(p.ko){if(p.dead)carBlood(a,p.g.position.x,p.g.position.z);p.g.position.x+=Math.sin(a.heading)*2;p.g.position.z+=Math.cos(a.heading)*2;}}}
      if(!player.car&&!player.inside&&a.ai!=='player'&&nearCar(a,ppos,0.35)&&Math.abs(a.speed)>7){hurtPlayer(Math.abs(a.speed));ppos.x+=Math.sin(a.heading)*2.5;ppos.z+=Math.cos(a.heading)*2.5;a.speed*=0.3;}}}
  for(const p of [...people])updPerson(p);
  updBlood();updHeli();updRoadblocks();updFx3();updDoors();updCarDoors();updRob();updPranks();updRadio();LAX.upd();CITY.upd();METRO.upd();SEC.upd();SEC.updDrill();FOLK.upd();FUN.upd();FIT.upd();GAGS.upd();DEAL.upd();TUN.upd();BIZ.upd();HOUSE.upd();BARB.upd();PARKF.upd();CRAFT.upd();PET.upd();
  if(!cut.active){updWanted();updPoliceSpawn();updBust();if(player.bustT>2.2&&!busyRespawn)respawn('police');}
  if(mission){if(mission.watch)mission.watch();if(deadlineT&&now>deadlineT){failMission(deadlineMsg);clearDeadline();}}
  tickWaiters();updLights();updSideMarkers();
  chirpT-=dt;if(chirpT<=0){chirpT=rnd(3,8);if((WP.x>1500||d2(PARK,WP)<70)&&!player.inside)chirp();}
  // recycle world
  recycleT-=dt;if(recycleT<=0){recycleT=1;
    for(const p of people)if(p.kind==='ped'&&!p.ko&&p.state==='walk'&&d2(p.g.position,WP)>170)placePed(p,WP);
    for(const c of [...cars]){const d=d2(c.g.position,WP);if(c.ai==='traffic'&&d>230){if(c.retire)removeCar(c);else{removeCar(c);spawnTraffic(WP);}}
      else if(c.ai==='parked'&&d>260&&!c.home&&!c.story&&c!==player.lastCar)removeCar(c);}
    const tc=cars.filter(c=>c.ai==='traffic'&&!c.retire).length;if(tc<(isTouch?15:22))spawnTraffic(WP);
    if(!player.inside&&WP.x<1500){const pk=cars.filter(c=>c.curb&&c.ai==='parked'&&d2(c.g.position,WP)<200).length;if(pk<(isTouch?10:16))spawnParked(70,190);}
    const pc=people.filter(p=>p.kind==='ped').length;if(pc<(isTouch?28:42))spawnPed(WP);}
  for(const t of [...tracers]){t.t-=dt;if(t.t<=0){scene.remove(t.l);t.l.geometry.dispose();tracers.splice(tracers.indexOf(t),1);}}
  if(target&&!cut.active){beam.visible=d2(target,ppos)>18&&target.x<2000;arrow.visible=true;beam.position.x=arrow.position.x=target.x;beam.position.z=arrow.position.z=target.z;arrow.position.y=4+Math.sin(now*4)*0.4;arrow.rotation.y+=dt*2;}else beam.visible=arrow.visible=false;
  updDebris();updGunFx();
  for(const c of cars){if(RC)RC.lod(c);if(c.T.bike)updRider(c);const dt2=c.g.userData.det;if(!dt2)continue;const on=c.g.position.distanceToSquared(camera.position)<(isTouch?1600:2500);if(on!==c.detOn){c.detOn=on;for(const o of dt2)o.visible=on;}}
  for(const c of cars)if(c.bT!==now&&c.y!=null&&c.ai!=='player'&&d2(c.g.position,WP)<200&&((c.air||0)>0||Math.abs(c.vy||0)>0.03||Math.abs(c.wpv||0)>0.03||Math.abs(c.wr||0)>0.03||c.tipT>0))carBody(c,dt,0,false);
  updGps();
  sun.position.set(ppos.x+50,100,ppos.z+35);sun.target.position.copy(ppos);skyDome.position.set(camera.position.x,0,camera.position.z);
  updCamera();
  hudTick-=dt;if(hudTick<=0){hudTick=0.1;updHud();drawMap(mini,180,WP.x,WP.z,0.75);}}
// ===== живой город: компании, лавочки, собаки, продавцы, музыкант, голуби, листья, пар из люков =====
const CITY=(()=>{const V=(x,y,z)=>new V3(x,y,z),NS=isTouch?6:9,BEN=[],SPOTS=[];let spotT=0,ready=false;
// --- сборка мелких моделей с цветом вершин и гладкими нормалями
function mg(list){let n=0,ni=0;for(const [g] of list){n+=g.attributes.position.count;ni+=g.index.count;}const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),I=new (n>65535?Uint32Array:Uint16Array)(ni);let o=0,q=0;const c=new THREE.Color();
  for(const [g,col] of list){const p=g.attributes.position,k=p.count;P.set(p.array,o*3);N.set(g.attributes.normal.array,o*3);for(let i=0;i<k;i++){c.set(typeof col==='function'?col(p.getX(i),p.getY(i),p.getZ(i)):col);C[(o+i)*3]=c.r;C[(o+i)*3+1]=c.g;C[(o+i)*3+2]=c.b;}for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+o;o+=k;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(I,1));return g;}
const ell=(rx,ry,rz,x,y,z,a,b)=>{const g=new THREE.SphereGeometry(1,a||12,b||9);g.scale(rx,ry,rz);g.translate(x,y,z);return g;};
const tube=(p,q,r0,r1,s)=>{const d=V(q[0]-p[0],q[1]-p[1],q[2]-p[2]),L=d.length(),g=new THREE.CylinderGeometry(r1,r0,L,s||9,1);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));g.translate((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);return g;};
const lathe=(pts,sx,sy)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[1],p[0])),14);g.rotateX(Math.PI/2);g.scale(sx,sy,1);return g;};
const vm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0,envMapIntensity:.4}),vm2=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.55,envMapIntensity:.8,side:THREE.DoubleSide});
// --- собака
const COATS=[['#c98f4e','#ecd3a4'],['#2a2523','#8a5a34'],['#6b4226','#a9784f'],['#e9e2d6','#7a4b2c'],['#8d8a86','#dcd8d1']],DG={};
function dogGeo(k){if(DG[k])return DG[k];const [a,b]=COATS[k],body=(x,y,z)=>k===3?(Math.sin(z*17+1)+Math.cos(x*19+y*13)>.75?b:a):y<-.055?b:a;
  const B=lathe([[-.33,.015],[-.31,.075],[-.25,.115],[-.15,.12],[-.03,.112],[.08,.128],[.18,.142],[.27,.12],[.335,.06],[.35,.01]],.82,1.02),q=[[B,body],[tube([0,.03,.24],[0,.21,.375],.098,.068,11),a],[ell(.07,.075,.075,0,.0,-.28),a]];
  const H=[[ell(.076,.076,.092,0,.02,.02),a],[ell(.045,.04,.06,0,-.012,.115),b],[tube([0,-.004,.07],[0,-.018,.165],.05,.032,10),b],[ell(.019,.015,.014,0,.003,.185,8,6),'#0c0b0b'],[ell(.013,.013,.01,-.04,.038,.093,8,6),'#0d0a08'],[ell(.013,.013,.01,.04,.038,.093,8,6),'#0d0a08'],[tube([0,-.045,.05],[0,-.05,.14],.026,.018,8),a]];
  for(const s of [-1,1])H.push([ell(.02,.062,.036,s*.082,.012,-.005,9,7),k===3?b:k===1?a:'#'+new THREE.Color(a).multiplyScalar(.72).getHexString()]);
  const col=new THREE.TorusGeometry(.079,.011,6,16);col.rotateX(.95);col.translate(0,.155,.33);q.push([col,'#c1121f']);
  const leg=(f)=>mg(f?[[tube([0,.04,0],[0,-.19,-.012],.052,.03),a],[tube([0,-.19,-.012],[0,-.36,.008],.029,.022),b],[ell(.032,.022,.046,0,-.375,.02,8,6),b]]:[[ell(.056,.1,.075,0,-.02,0),a],[tube([0,-.06,.02],[0,-.2,-.06],.05,.028),a],[tube([0,-.2,-.06],[0,-.36,-.02],.027,.021),b],[ell(.031,.022,.045,0,-.375,-.004,8,6),b]]);
  return DG[k]={body:mg(q),head:mg(H),lf:leg(1),lb:leg(0),tail:mg([[tube([0,0,0],[0,.1,-.13],.026,.018,7),a],[tube([0,.1,-.13],[0,.21,-.17],.018,.006,7),b]])};}
const leashM=new THREE.MeshBasicMaterial({color:'#7a1020'}),leashG=new THREE.CylinderGeometry(.007,.007,1,5).translate(0,.5,0);
function mkDog(k0,s0){const k=k0!=null?k0:rint(0,COATS.length-1),D=dogGeo(k),g=new THREE.Group(),b=new THREE.Group(),m=(ge,p,x,y,z)=>{const q=new THREE.Mesh(ge,vm);q.position.set(x,y,z);q.castShadow=true;p.add(q);return q;};g.add(b);b.position.y=.5;const s=s0||pick([.72,.85,1,1.08]);g.scale.setScalar(s);
  const o={g,b,k,s,t:rnd(0,9),sp:0,ph:0,body:m(D.body,b,0,0,0),head:m(D.head,b,0,.25,.4),tail:m(D.tail,b,0,.06,-.32),L:[m(D.lf,g,-.078,.395,.2),m(D.lf,g,.078,.395,.2),m(D.lb,g,-.08,.395,-.24),m(D.lb,g,.08,.395,-.24)],leash:new THREE.Mesh(leashG,leashM),sit:0,y:0,bark:now+rnd(8,20)};scene.add(g);scene.add(o.leash);return o;}
const _a=V(0,0,0),_b=V(0,0,0),_q=new THREE.Quaternion(),UPV=V(0,1,0);
function updDog(o,p){const P=p.g.position,D=o.g.position,far=d2(P,camera.position)>75,vis=p.g.visible&&!far&&!p.inCar;o.g.visible=vis;o.leash.visible=vis&&p.state!=='flee'&&!p.ko&&!p.downT;const r=p.g.rotation.y;
  const wx=P.x+Math.sin(r)*.85+Math.cos(r)*.62,wz=P.z+Math.cos(r)*.85-Math.sin(r)*.62;let dx=wx-D.x,dz=wz-D.z,d=Math.hypot(dx,dz);if(d>9){D.x=wx;D.z=wz;d=0;o.g.rotation.y=r;}if(!vis){D.x=wx;D.z=wz;return;}
  const v=d<.18?0:Math.min(5.5,d*2.6),st=Math.min(d,v*dt);if(d>.01){D.x+=dx/d*st;D.z+=dz/d*st;}o.sp+=(v-o.sp)*Math.min(1,dt*7);const near=!player.car&&d2(D,ppos)<4.5;
  const want=o.sp>.35?Math.atan2(dx,dz):near?Math.atan2(ppos.x-D.x,ppos.z-D.z):r;o.g.rotation.y+=wrapA(want-o.g.rotation.y)*Math.min(1,dt*5);o.y+=(footY(D.x,D.z)-o.y)*Math.min(1,dt*12);D.y=o.y;
  o.t+=dt;o.ph+=o.sp*dt*7.2/o.s;const w=Math.min(1,o.sp/.5),A=w*(.42+Math.min(.3,o.sp*.05)),c=Math.sin(o.ph),run=o.sp>3.2,sit=o.sit+=((o.sp<.15&&p.spd<.1?1:0)-o.sit)*Math.min(1,dt*3);const f=[c,-c,run?c*.8:-c,run?-c*.8:c];o.L.forEach((l,i)=>{l.rotation.x=f[i]*A*-1+(i>1?-1.15*sit:.1*sit);if(i>1){l.position.set(i===2?-.09:.09,.395-.2*sit,-.24+.03*sit);}});
  o.b.position.y=.5+Math.abs(Math.cos(o.ph))*.016*w-.075*sit;o.b.rotation.x=-.42*sit;const snif=o.sp<.8&&!near&&Math.sin(o.t*.4+o.s*9)>.55;o.head.rotation.x+=((snif?.7:.05+.42*sit)+Math.sin(o.ph*2)*.04*w-o.head.rotation.x)*Math.min(1,dt*4);o.head.rotation.y+=((near?0:Math.sin(o.t*.7)*.45)-o.head.rotation.y)*Math.min(1,dt*3);o.tail.rotation.y=Math.sin(o.t*(near?17:7))*(near?.75:.35);o.tail.rotation.x=.2;
  if(near&&now>o.bark){o.bark=now+rnd(9,22);barkS(o);}
  if(o.leash.visible){const e=p.g.userData.B&&p.g.userData.B.finR||p.g.userData.elbR;e.getWorldPosition(_a);_b.set(0,.16,.31).applyMatrix4(o.b.matrixWorld);const L=_a.distanceTo(_b);o.leash.position.copy(_b);o.leash.scale.set(1,L,1);o.leash.quaternion.setFromUnitVectors(UPV,_a.sub(_b).normalize());}}
function barkS(o){const v=.5*vol3d(o.g.position,22);if(v<.02)return;const f=o.s>.9?300:480;for(let i=0;i<rint(1,3);i++){setTimeout(()=>{beep(f,.07,'sawtooth',.05*v);beep(f*.62,.1,'square',.035*v,.03);noise(.09,f*3,.12*v);},i*260);}}
// --- голуби
const NB=isTouch?16:27,FL=isTouch?2:3,birds=[],flocks=[];let bB,bL,bR;const _m=new THREE.Matrix4(),_o=new THREE.Object3D(),_w=new THREE.Object3D();
function mkBirds(){const g1='#7d8791',neck='#3f6b5c';const body=mg([[(()=>{const g=lathe([[-.15,.004],[-.09,.034],[0,.056],[.06,.05],[.1,.03],[.115,.004]],1,.95);g.rotateX(-.25);return g;})(),(x,y,z)=>z<-.07?'#434b54':z>.05?'#5d5f78':g1],[tube([0,.018,.075],[0,.085,.105],.032,.021,8),neck],[ell(.021,.022,.026,0,.1,.115,8,6),'#59636e'],[tube([0,.098,.135],[0,.09,.162],.008,.002,5),'#d8c9b0'],[ell(.005,.005,.003,-.018,.105,.122,5,4),'#ff7b00'],[ell(.005,.005,.003,.018,.105,.122,5,4),'#ff7b00'],[tube([-.02,-.04,.0],[-.022,-.105,.008],.005,.004,5),'#d1495b'],[tube([.02,-.04,.0],[.022,-.105,.008],.005,.004,5),'#d1495b']]);
  const wing=s=>{const P=[],C=[],I=[];const X=[0,.09,.17,.235],ch=[[.06,-.075],[.055,-.085],[.03,-.085],[-.035,-.075]],c1=new THREE.Color('#8f99a3'),c2=new THREE.Color('#2f353c');X.forEach((x,i)=>{for(const z of ch[i]){P.push(s*x,.004*(3-i),z);const c=i===3||i===1&&z<0?c2:c1;C.push(c.r,c.g,c.b);}});for(let i=0;i<3;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;};
  const wm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});bB=new THREE.InstancedMesh(body,vm,NB);bL=new THREE.InstancedMesh(wing(-1),wm,NB);bR=new THREE.InstancedMesh(wing(1),wm,NB);for(const m of [bB,bL,bR]){m.frustumCulled=false;m.castShadow=m!==bB?false:true;scene.add(m);}
  for(let f=0;f<FL;f++)flocks.push({x:9999,z:9999,st:'off',t:0});for(let i=0;i<NB;i++)birds.push({f:i%FL,p:V(0,-50,0),r:0,t:rnd(0,9),st:0,v:V(0,0,0),g:0,w:0,pk:0});}
const seen=(x,z)=>{const dx=x-camera.position.x,dz=z-camera.position.z,d=Math.hypot(dx,dz)||1;camera.getWorldDirection(_a);const h=Math.hypot(_a.x,_a.z)||1;return d<62&&(dx*_a.x+dz*_a.z)/d/h>.35;};
function openSpot(r0,r1,hid){for(let k=0;k<26;k++){const n=pick(LAX.pn),x=n[0]+rnd(-2.2,2.2),z=n[1]+rnd(-2.2,2.2);if(LAX.flatD(x,z)<1)continue;
    const d=Math.hypot(x-WP.x,z-WP.z);if(d<r0||d>r1)continue;if([[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>solid(x+a,z+b)))continue;if(hid&&seen(x,z)&&d<50)continue;if(SPOTS.some(s=>Math.hypot(s.x-x,s.z-z)<9))continue;return{x,z};}return null;}
function updBirds(){flocks.forEach((F,fi)=>{const d=Math.hypot(F.x-WP.x,F.z-WP.z);F.t-=dt;
    if(F.st==='off'){if(F.t<=0){F.t=2;const s=openSpot(16,48);if(s){F.x=s.x;F.z=s.z;F.st='land';F.t=3.2;F.a=rnd(0,6.28);birds.forEach(b=>{if(b.f===fi){b.st=2;b.tx=s.x+rnd(-1.8,1.8);b.tz=s.z+rnd(-1.8,1.8);b.p.set(s.x+Math.sin(F.a)*rnd(16,24),rnd(9,14),s.z+Math.cos(F.a)*rnd(16,24));b.k=rnd(.7,1);}});}}}
    else if(F.st==='gr'){let sc=null;const V1=player.car?Math.abs(player.car.speed):Math.hypot(player.mv?player.mv.x||0:0,player.mv?player.mv.z||0:0);if(d<(player.car?9:V1>4?5:3))sc=WP;else if(F.t<0){F.t=.25;for(const c of cars)if(Math.abs(c.speed)>4&&d2(c.g.position,F)<5){sc=c.g.position;break;}if(d>90)F.st='off',F.t=0;}
      if(player.shotT&&now-player.shotT<.3&&d<30)sc=WP;if(sc){F.st='fly';F.t=9;const a=Math.atan2(F.x-sc.x,F.z-sc.z);birds.forEach(b=>{if(b.f===fi){b.st=1;b.dl=rnd(0,.35);b.v.set(Math.sin(a+rnd(-.7,.7))*rnd(3,5),rnd(3,4.6),Math.cos(a+rnd(-.7,.7))*rnd(3,5));}});const v=vol3d(F,30);for(let i=0;i<9;i++)setTimeout(()=>noise(.045,1500+i*90,.13*v),i*55);}}
    else if(F.st==='land'){if(F.t<=0)F.st='gr',F.t=.3;}else if(F.st==='fly'&&F.t<=0){F.st='off';F.t=rnd(1,5);}});
  birds.forEach((b,i)=>{b.t+=dt;let fl=0,pitch=0,roll=0;if(b.st===0){b.g-=dt;if(b.g<=0){b.g=rnd(.5,2.6);b.md=Math.random()<.5?1:Math.random()<.5?2:0;b.dr=rnd(-1.6,1.6);}if(b.md===1){const F=flocks[b.f],a=Math.hypot(b.p.x-F.x,b.p.z-F.z)>2.6?wrapA(Math.atan2(F.x-b.p.x,F.z-b.p.z)-b.r):b.dr;b.r+=a*dt*1.6;b.p.x+=Math.sin(b.r)*.28*dt;b.p.z+=Math.cos(b.r)*.28*dt;b.p.y=b.gy+.105+Math.abs(Math.sin(b.t*9))*.006;}pitch=b.md===2?.5+.45*Math.max(0,Math.sin(b.t*9)):.04*Math.sin(b.t*9);}
    else if(b.st===1){if(b.dl>0)b.dl-=dt;else{b.p.addScaledVector(b.v,dt);b.v.y+=(1.6-b.v.y)*dt*.8;b.v.x*=1+dt*.35;b.v.z*=1+dt*.35;b.r+=wrapA(Math.atan2(b.v.x,b.v.z)-b.r)*Math.min(1,dt*8);fl=1;pitch=-.3;}if(b.p.y>45)b.p.y=-50;}
    else if(b.st===2){const dx=b.tx-b.p.x,dz=b.tz-b.p.z,d=Math.hypot(dx,dz),gy=b.gy=footY(b.tx,b.tz),sp=Math.min(8.5,d*1.7+.5)*b.k;fl=1;if(d<.12){b.st=0;b.p.y=gy+.105;b.g=0;}else{b.p.x+=dx/d*sp*dt;b.p.z+=dz/d*sp*dt;b.p.y+=(gy+.105+d*.5-b.p.y)*Math.min(1,dt*3.2);b.r=Math.atan2(dx,dz);pitch=d<3?-.45:-.05;}}
    _o.position.copy(b.p);_o.rotation.set(pitch,b.r,roll,'YXZ');_o.scale.setScalar(1.15);_o.updateMatrix();bB.setMatrixAt(i,_o.matrix);const w=fl?Math.sin(b.t*(b.st===2?26:34))*.95:-1.25;for(const [m,s] of [[bL,-1],[bR,1]]){_w.position.set(s*(fl?.03:.046),fl?.03:.034,fl?0:-.02);_w.rotation.set(fl?0:-.1,fl?0:s*1.15,s*(fl?w:-.35),'YXZ');_w.scale.setScalar(fl?1:.72);_w.updateMatrix();m.setMatrixAt(i,_m.multiplyMatrices(_o.matrix,_w.matrix));}});
  bB.instanceMatrix.needsUpdate=bL.instanceMatrix.needsUpdate=bR.instanceMatrix.needsUpdate=true;}
// --- листья и бумажки на ветру
const NL=isTouch?46:90,lv=[];let lM;function mkLeaves(){const s=new THREE.Shape();s.moveTo(0,-.07);s.quadraticCurveTo(.055,-.01,0,.08);s.quadraticCurveTo(-.055,-.01,0,-.07);const g=new THREE.ShapeGeometry(s,5);g.rotateX(-Math.PI/2);lM=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),NL);lM.frustumCulled=false;const c=new THREE.Color();for(let i=0;i<NL;i++){lM.setColorAt(i,c.set(i%11===0?'#ece8dc':pick(['#8a9a3b','#b08a2e','#a65f2a','#6f8433','#c7a23c','#7a4a22'])));lv.push({p:V(rnd(-32,32),0,rnd(-32,32)),h:i%3?0:rnd(1,6),r:rnd(0,6),g:0,s:i%11?rnd(.8,1.4):1.5,c:i%8,f:rnd(.6,1.4)});}scene.add(lM);}
let lk=0;function updLeaves(){lk=(lk+1)%8;const w=.35+.65*Math.max(0,Math.sin(now*.31)*Math.sin(now*.113+1)),wa=.7+Math.sin(now*.05)*.8,cx=WP.x,cz=WP.z;for(let i=0;i<NL;i++){const L=lv[i],g=Math.max(0,w-.42*L.f),sp=L.h>.02?1.3:g*4.2;let px=0;if(player.car&&Math.abs(player.car.speed)>5){const dx=L.p.x-cx,dz=L.p.z-cz;if(dx*dx+dz*dz<6){L.h=Math.max(L.h,rnd(.2,.9));px=1;}}
    L.p.x+=Math.sin(wa+Math.sin(now*L.f+i)*.7)*sp*dt;L.p.z+=Math.cos(wa+Math.sin(now*L.f+i)*.7)*sp*dt;let jump=0;for(const [k,c] of [['x',cx],['z',cz]]){const d=L.p[k]-c;if(d>33){L.p[k]-=66;jump=1;}else if(d<-33){L.p[k]+=66;jump=1;}if(Math.abs(d)>99)L.p[k]=c+rnd(-33,33);}
    if(jump||lk===L.c)L.g=footY(L.p.x,L.p.z);if(L.h>.02)L.h=Math.max(0,L.h-dt*(.55+.25*Math.sin(now*2.4+i)));else if(g>.3&&Math.random()<dt*.5)L.h=rnd(.1,.6);
    const air=L.h>.02;L.r+=dt*(air?2.4:sp*1.2);_o.position.set(L.p.x,L.g+.022+L.h,L.p.z);_o.rotation.set(air?Math.sin(now*3*L.f+i)*.9:sp>.4?Math.sin(now*9+i)*.5:.05,L.r,air?Math.cos(now*2.6*L.f+i)*.8:0);_o.scale.setScalar(L.s);_o.updateMatrix();lM.setMatrixAt(i,_o.matrix);}lM.instanceMatrix.needsUpdate=true;}
// --- люки с паром
const HOL=[];let holT=0;function mkHoles(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#2b2c2e';x.beginPath();x.arc(64,64,62,0,7);x.fill();x.strokeStyle='#55585c';x.lineWidth=5;x.beginPath();x.arc(64,64,54,0,7);x.stroke();x.lineWidth=4;for(let i=-40;i<=40;i+=13){const h=Math.sqrt(46*46-i*i);x.beginPath();x.moveTo(64+i,64-h);x.lineTo(64+i,64+h);x.stroke();x.beginPath();x.moveTo(64-h,64+i);x.lineTo(64+h,64+i);x.stroke();}
  const pts=[];LAX.edges.forEach(([a,b,w],i)=>{const A=LAX.cn[a],B=LAX.cn[b],L=d2(A,B);if(i%3||L<30||w<5||A.x<BXW)return;pts.push([A.x+(B.x-A.x)*.4-(B.z-A.z)/L*1.4,A.z+(B.z-A.z)*.4+(B.x-A.x)/L*1.4]);});const im=new THREE.InstancedMesh(new THREE.CircleGeometry(.42,24).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c),transparent:true,polygonOffset:true,polygonOffsetFactor:-2}),pts.length);pts.forEach(([a,b],i)=>{_o.position.set(a,groundY(a,b)+.035,b);_o.rotation.set(0,0,0);_o.scale.setScalar(1);_o.updateMatrix();im.setMatrixAt(i,_o.matrix);HOL.push({x:a,z:b,on:i%2===0});});im.frustumCulled=false;im.receiveShadow=true;scene.add(im);}
function updHoles(){holT-=dt;if(holT>0)return;holT=.16;for(const h of HOL)if(h.on&&Math.hypot(h.x-WP.x,h.z-WP.z)<48)puff(h.x+rnd(-.2,.2),.15,h.z+rnd(-.2,.2),'#e6e9ec',rnd(.5,.8),rnd(1.5,2.4),rnd(.7,1.1),.2);for(const c of CARTS)if(d2(c,WP)<34&&Math.random()<.6){const s=Math.sin(c.ry),k=Math.cos(c.ry);puff(c.x+k*.35,1.35,c.z-s*.35,'#ffffff',.22,1.1,.6,.28);}}
// --- тележка с хот-догами и уличный гитарист: стоят на площадях
const CARTS=[];function signT(t,bg,fg){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,128);x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(10,10,492,108);x.fillStyle=fg;x.font="bold 72px 'Russo One',Rubik,sans-serif";x.textAlign='center';x.textBaseline='middle';x.fillText(t,256,68);const q=new THREE.CanvasTexture(c);q.anisotropy=4;return q;}
function mkCart(x,z,ry){const g=new THREE.Group(),y=curbY(x,z),bx=(w,h,d,a,b,c)=>new THREE.BoxGeometry(w,h,d).translate(a,b,c),cy=(r,h,a,b,c,rz)=>{const q=new THREE.CylinderGeometry(r,r,h,18);if(rz)q.rotateZ(Math.PI/2);return q.translate(a,b,c);};
  const st='#d5dade',rd='#c1121f',L=[[bx(1.7,.62,.8,0,.75,0),rd],[bx(1.78,.05,.88,0,1.085,0),st],[bx(1.78,.05,.88,0,.44,0),st],[bx(.62,.12,.6,.38,1.16,0),st],[bx(.5,.16,.5,-.5,1.18,0),'#9aa3ab'],[cy(.025,1.5,-.0,1.85,-.3),'#e9ecef'],[bx(.05,.4,.05,-.75,.22,.32),'#30343a'],[bx(.05,.4,.05,-.75,.22,-.32),'#30343a'],[cy(.03,.75,-1.05,.95,0),st]];
  const tor=(a,c)=>{const t=new THREE.TorusGeometry(.27,.045,8,22);t.rotateY(0);t.translate(a,.31,c);return t;};for(const c of [.45,-.45]){L.push([tor(.5,c),'#17181b']);for(let i=0;i<4;i++){const s=new THREE.BoxGeometry(.52,.02,.02);s.rotateZ(i*Math.PI/4);L.push([s.translate(.5,.31,c),'#cfd4d9']);}}
  for(let i=0;i<5;i++){const s=new THREE.CylinderGeometry(.028,.028,.4,9);s.rotateX(Math.PI/2);L.push([s.translate(.2+i*.09,1.235,0),'#a4442b']);}for(const [a,c] of [[-.72,'#d62828'],[-.62,'#f2b705'],[-.52,'#f1f1ea']])L.push([cy(.032,.17,a,1.3,.3),c],[new THREE.ConeGeometry(.02,.06,8).translate(a,1.415,.3),c]);
  const m=new THREE.Mesh(mg(L),vm2);m.castShadow=m.receiveShadow=true;g.add(m);const um=new THREE.ConeGeometry(1.35,.5,8,1,true).toNonIndexed(),U=[],c1=new THREE.Color('#c1121f'),c2=new THREE.Color('#f8f4ea');for(let i=0;i<um.attributes.position.count;i++){const c=(i/6|0)%2?c1:c2;U.push(c.r,c.g,c.b);}um.setAttribute('color',new THREE.Float32BufferAttribute(U,3));const ub=new THREE.Mesh(um,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));ub.position.set(0,2.72,-.3);ub.castShadow=true;g.add(ub);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.45,.36),new THREE.MeshLambertMaterial({map:signT('ХОТ-ДОГИ','#fff4d6','#c1121f')}));sg.position.set(0,.76,.405);g.add(sg);g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);const v=Math.abs(Math.sin(ry))>.7;solidBox(x,z,v?.95:1.9,v?1.9:.95);CARTS.push({x,z,ry});}
let guit=null;function guitar(){const s=new THREE.Shape();s.moveTo(0,-.24);s.bezierCurveTo(.2,-.25,.21,-.03,.115,0);s.bezierCurveTo(.09,.03,.17,.05,.14,.14);s.bezierCurveTo(.12,.21,.04,.21,0,.21);s.bezierCurveTo(-.04,.21,-.12,.21,-.14,.14);s.bezierCurveTo(-.17,.05,-.09,.03,-.115,0);s.bezierCurveTo(-.21,-.03,-.2,-.25,0,-.24);const ix=g=>{if(g.index)return g;const n=g.attributes.position.count;g.setIndex([...Array(n).keys()]);return g;};const b=ix(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:10}));
  const g=mg([[b,(x,y,z)=>z>.075?'#d08a3e':'#6b3517'],[ix(new THREE.CircleGeometry(.045,18)).translate(0,.03,.0905),'#150c07'],[new THREE.BoxGeometry(.13,.02,.012).translate(0,-.12,.094),'#2a160b'],[new THREE.BoxGeometry(.044,.46,.024).translate(0,.4,.088),'#3b2212'],[new THREE.BoxGeometry(.066,.13,.02).translate(0,.68,.083),'#2a160b'],[new THREE.BoxGeometry(.026,.78,.002).translate(0,.26,.104),'#d9d9d9']]);const m=new THREE.Mesh(g,vm2);m.castShadow=true;return m;}
// --- места: где стоят, сидят и болтают
function sitOn(p,h,t,md){const u=p.g.userData;animOld(p.g,0,t,false,false);if(ANM)u.mo=1;u.key='bench'+md;u.inT=.5;u.gl=2;const a=-Math.acos(clamp((h-u.l2-.09)/u.l1,-.35,1)),S=(o,x,y,z)=>o.rotation.set(x,y||0,z||0),q=p.id*1.7,b=Math.sin(t*1.5+q);u.root.position.y=h-u.hipY;S(u.root,0);S(u.legL,a,0,.08);S(u.legR,a,0,-.08);S(u.kneeL,-a+.06);S(u.kneeR,-a-.05);S(u.B.footL,-.06);S(u.B.footR,.05);
  if(md===1){S(u.torso,.14+b*.012,0,0);S(u.armL,-.45,0,-.06);S(u.elbL,-1.5);S(u.armR,-.4,0,.08);S(u.elbR,-1.15);S(u.headG,.42+Math.sin(t*.4+q)*.06,Math.sin(t*.23+q)*.1,0);if(u.phone)u.phone.visible=true;}
  else{S(u.torso,-.1+b*.014,Math.sin(t*.3+q)*.08,0);S(u.armL,-.42,0,-.1);S(u.elbL,-.75+b*.02);S(u.armR,-.46,0,.1);S(u.elbR,-.7);S(u.headG,.05+Math.sin(t*.5+q)*.08,Math.sin(t*.37+q)*.6,0);if(md===2){const g=Math.max(0,Math.sin(t*1.9+q)*Math.sin(t*.7));u.armR.rotation.x-=.5*g;u.elbR.rotation.x-=.7*g;faceAnim(u,t,true);}}
  if(ANM)ANM.pivots(u);}
function free(p){p.role=null;p.act=null;const u=p.g.userData;if(u.phone)u.phone.visible=false;if(p.prop){p.prop.parent&&p.prop.parent.remove(p.prop);p.prop=null;}if(p.kind==='ped'&&!p.ko&&p.state==='walk')placeLater(p);}
function lookAt(p,T,k){const u=p.g.userData;if(!u.ppl||!ANM||!ANM.look)return;const a=u.headG.getWorldPosition(_a),y=clamp(wrapA(Math.atan2(T.x-a.x,T.z-a.z)-p.g.rotation.y),-1.1,1.1),x=clamp(((a.y)-(T.y+1.62))/Math.max(.7,Math.hypot(T.x-a.x,T.z-a.z)),-.35,.35);p.ly=(p.ly||0)+(y-(p.ly||0))*Math.min(1,dt*5);p.lx=(p.lx||0)+(x-(p.lx||0))*Math.min(1,dt*5);ANM.look(u,p.ly,p.lx,k||.8);}
function role(p){const S=p.role,P=p.g.position;if(!S.m.includes(p)||S.a&&!S.m.includes(S.a)){free(p);return;}p.spd=0;const nr=!player.car&&d2(P,ppos)<2.6&&!player.inside;const turn=(x,z,s)=>{p.g.rotation.y+=wrapA(Math.atan2(x-P.x,z-P.z)-p.g.rotation.y)*Math.min(1,dt*(s||3));};
  if(S.k==='bench'){const b=S.b;if(b.o&&b.o.visible===false){free(p);return;}P.set(b.x+Math.sin(b.ry)*.06+Math.cos(b.ry)*p.off,b.y,b.z+Math.cos(b.ry)*.06-Math.sin(b.ry)*p.off);p.g.rotation.y=b.ry;const talk=S.m.length>1&&S.sp===p;sitOn(p,.56,p.t,talk?2:S.m.length>1?3:p.md);if(nr)lookAt(p,ppos,.8);else if(S.m.length>1)lookAt(p,S.m[S.m[0]===p?1:0].g.position,.7);return;}
  if(S.k==='chat'){const T=nr&&S.sp!==p?ppos:S.sp===p?S.m[(S.m.indexOf(p)+1+S.n)%S.m.length].g.position:S.sp.g.position;const c=S;if(!nr)turn(c.x+Math.sin(p.t*.2+p.id)*.3,c.z,2);animHuman(p.g,0,p.t,false,S.sp===p);if(T!==P)lookAt(p,T,.8);return;}
  if(S.k==='cart'){const s=Math.sin(S.ry),c=Math.cos(S.ry);if(p===S.m[0]){turn(P.x+s,P.z+c);if(nr||S.m[1])turn((S.m[1]?S.m[1].g.position:ppos).x,(S.m[1]?S.m[1].g.position:ppos).z,2);animHuman(p.g,0,p.t,false,Math.sin(now*.7)>.1);lookAt(p,S.m[1]?S.m[1].g.position:ppos,.7);}else{turn(S.x,S.z);animHuman(p.g,0,p.t,false,Math.sin(now*.7)<-.2,null);lookAt(p,S.m[0].g.position,.7);}return;}
  if(S.k==='music'){if(p===S.m[0]){const u=p.g.userData;turn(S.x+Math.sin(S.ry)*4,S.z+Math.cos(S.ry)*4);animOld(p.g,0,p.t,false,false);u.key='guit';u.inT=.4;u.gl=2;const b=Math.sin(now*4.2),Z=(o,x,y,z)=>o.rotation.set(x,y||0,z||0);u.root.position.y=0;Z(u.legL,-.04,0,-.06);Z(u.legR,-.18,0,.08);Z(u.kneeL,.06);Z(u.kneeR,.3);Z(u.torso,.07,0,Math.sin(now*1.05)*.03);Z(u.headG,.24+b*.04,.2+Math.sin(now*.5)*.25,0);if(ANM){u.mo=1;const y=u.armL.position.y;ANM.reach(u,'L',_a.set(-.06+b*.015,y-.27+Math.sin(now*8.4)*.045,.27),_b.set(-1,-.5,-.5),.3);ANM.reach(u,'R',_a.set(.29+Math.sin(now*1.05)*.03,y-.18,.24),_b.set(1,-.9,-.2),-.6);ANM.pivots(u);}if(!p.prop){p.prop=guit||(guit=guitar());p.prop.position.set(-.05,u.armL.position.y-.33,.13);p.prop.rotation.set(-.12,0,-1.15);u.torso.add(p.prop);}music(P);}else{turn(S.m[0].g.position.x,S.m[0].g.position.z);animHuman(p.g,0,p.t,false,false,p.md===2&&now%14<3?(FEMM[p.g.userData.model]?'wavef':'wave'):null);lookAt(p,S.m[0].g.position,.8);}return;}}
let muT=0,muN=0;function music(P){if(now<muT||player.inside)return;const v=vol3d(P,26);muT=now+.24;const A=[[196,247,294,392],[165,196,247,330],[131,165,196,262],[147,185,220,294]][(muN>>3)%4],f=A[[0,2,1,3,2,1,3,2][muN&7]];muN++;if(v<.04||player.car&&vol3d(P,14)<.05)return;beep(f*2,.42,'triangle',.045*v);if((muN&7)===1)beep(f,.7,'triangle',.05*v);}
function borrow(n){const r=[];for(const p of people){if(p.kind!=='ped'||p.role||p.folk&&p.folk.k!=='item'||p.ko||p.state!=='walk'||p.dog||p.downT||p.jack||p.inCar||p.act||p.job)continue;const P=p.g.position,d=d2(P,WP);if(d>62||d>26&&!seen(P.x,P.z)){r.push(p);if(r.length===n)return r;}}return null;}
function mkSpot(){const have=k=>SPOTS.filter(s=>s.k===k).length;
  for(const k of ['music','cart']){const c=(k==='music'?MUS:CARTS).find(c=>!c.on&&d2(c,WP)<78&&(d2(c,WP)>45||!seen(c.x,c.z)));if(c){const n=k==='music'?rint(2,4):Math.random()<.65?2:1,m=borrow(n);if(!m)return;c.on=1;const S={k,x:c.x,z:c.z,ry:c.ry,m,c,n:0,a:m[0]},s=Math.sin(c.ry),q=Math.cos(c.ry);m.forEach((p,i)=>{const P=p.g.position;if(k==='cart'){const f=i?1.25:-.95,o=i?rnd(-.2,.3):0;P.set(c.x+s*f+q*o,0,c.z+q*f-s*o);}else if(i){const a=c.ry+(i-n/2)*.55,r=rnd(2.6,3.3);P.set(c.x+Math.sin(a)*r,0,c.z+Math.cos(a)*r);}else P.set(c.x,0,c.z);p.role=S;p.md=rint(0,2);p.g.rotation.y=i?c.ry+Math.PI:c.ry;});SPOTS.push(S);return;}}
  const B=Math.random()<.45?[]:BEN.filter(b=>!b.on&&!(b.o&&b.o.visible===false)&&d2(b,WP)>14&&d2(b,WP)<72&&(d2(b,WP)>50||!seen(b.x,b.z)));if(B.length&&have('bench')<(isTouch?3:4)){const b=pick(B),n=Math.random()<.45?2:1,m=borrow(n);if(!m)return;b.on=1;const S={k:'bench',b,x:b.x,z:b.z,m,c:b,n:0,sp:m[0],t:0};m.forEach((p,i)=>{p.off=n>1?(i?.42:-.42):rnd(-.35,.35);p.md=pick([0,1]);p.role=S;});SPOTS.push(S);return;}
  if(have('chat')<(isTouch?3:4)){const s=openSpot(17,66,1);if(!s)return;const n=Math.random()<.35?3:2,m=borrow(n);if(!m)return;const S={k:'chat',x:s.x,z:s.z,m,sp:m[0],t:0,n:0},a0=rnd(0,6.28);m.forEach((p,i)=>{const a=a0+i*Math.PI*2/n;p.g.position.set(s.x+Math.sin(a)*.62,0,s.z+Math.cos(a)*.62);p.g.rotation.y=a+Math.PI;p.role=S;});SPOTS.push(S);}}
const MUS=[];
function init(){ready=true;for(const g of BENP){g.updateMatrixWorld(true);const p=g.getWorldPosition(V(0,0,0));BEN.push({x:p.x,z:p.z,y:p.y,ry:new THREE.Euler().setFromQuaternion(g.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y,o:g});}
  for(const [x,z] of [[859,-54],[859,70],[859,-294],[859,208]])mkCart(x,z,Math.PI/2);for(const [x,z] of [[859,0],[859,-144],[859,-361],[859,287]])MUS.push({x,z,ry:Math.PI/2});mkBirds();mkLeaves();mkHoles();}
function upd(){if(!ready)init();if(WP.x>1500)return;const out=!offCity(WP);bB.visible=bL.visible=bR.visible=out;if(out){updBirds();updHoles();}lM.visible=!player.inside;if(!player.inside)updLeaves();
  let nd=0;for(const p of people)if(p.dog){if(p.g.parent&&p.kind==='ped'){nd++;updDog(p.dog,p);}}for(let i=DOGS.length-1;i>=0;i--){const o=DOGS[i];if(!o.p.g.parent){scene.remove(o.g);scene.remove(o.leash);DOGS.splice(i,1);}}
  spotT-=dt;if(spotT>0)return;spotT=.45;if(DOGS.length<(isTouch?3:5)){const p=people.find(p=>p.kind==='ped'&&!p.role&&!p.folk&&!p.dog&&!p.ko&&p.state==='walk'&&d2(p.g.position,WP)>45);if(p){const o=mkDog();o.p=p;p.dog=o;DOGS.push(o);p.walkSpd=Math.min(p.walkSpd||1.4,1.45);}}
  for(let i=SPOTS.length-1;i>=0;i--){const S=SPOTS[i];S.m=S.m.filter(p=>{const k=p.role===S&&!p.ko&&p.g.parent;if(!k&&p.role===S)free(p);return k;});S.t-=.45;if(S.sp&&S.t<=0){S.t=rnd(2,5);S.n=rint(0,1);S.sp=pick(S.m);}if(!S.m.length||S.k!=='bench'&&S.k!=='cart'&&S.m.length<2||S.a&&!S.m.includes(S.a)||d2(S,WP)>100){S.m.forEach(free);if(S.c)S.c.on=0;SPOTS.splice(i,1);}}
  if(out&&SPOTS.length<NS&&!cut.active)mkSpot();}
const DOGS=[];
// прохожий замечает Макса: поворачивает голову, отскакивает от машины
function ped(p){const P=p.g.position,c=player.car;if(c&&Math.abs(c.speed)>7&&p.state==='walk'&&!p.role){const C=c.g.position,s=Math.sign(c.speed),fx=Math.sin(c.heading)*s,fz=Math.cos(c.heading)*s,dx=P.x-C.x,dz=P.z-C.z,f=dx*fx+dz*fz,l=dx*fz-dz*fx;if(f>0&&f<4+Math.abs(c.speed)*.7&&Math.abs(l)<1.9){p.state='flee';p.timer=1.3;p.threat=new V3(P.x-fz*(l>=0?2:-2)-fx,0,P.z+fx*(l>=0?2:-2)-fz);return;}}
  if(!c&&!player.inside&&p.spd<2.6&&d2(P,ppos)<4.2){lookAt(p,ppos,.75);p.lk=now;}else if(p.lk&&now-p.lk<.7){const k=1-(now-p.lk)/.7;ANM.look&&ANM.look(p.g.userData,(p.ly||0)*k,(p.lx||0)*k,.75*k);}}
return{kit:{mg,ell,tube,vm,vm2},COATS,barkS,mkDog,updDog,seen,upd,role,free,ped,SPOTS,DOGS,birds,flocks,BEN,CARTS,MUS};})();
// ===== разные люди: бегуны, слепые с тростью, люди на колясках и электроскутерах, скейтеры; чудаки; просьбы о помощи; автосалон =====
const FOLK=(()=>{const V=(x,y,z)=>new V3(x,y,z),{mg,ell,tube,vm,vm2}=CITY.kit,bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),GE={};
const once=(k,f)=>GE[k]||(GE[k]=f()),mesh=(g,m)=>{const o=new THREE.Mesh(g,m||vm);o.castShadow=true;return o;};
const tor=(r,t,x,y,z)=>{const g=new THREE.TorusGeometry(r,t,8,30);g.rotateY(Math.PI/2);return g.translate(x,y,z);};
// --- кресло-коляска: большие колёса крутятся
function wheelG(r,c){return once('w'+r+c,()=>{const L=[[tor(r,.02,0,0,0),'#1b1c1f'],[tor(r-.025,.009,0,0,0),'#c9ced4'],[tube([-.03,0,0],[.03,0,0],.022,.022,10),'#8a9096']];for(let i=0;i<8;i++){const a=i*Math.PI/4;L.push([tube([0,0,0],[0,Math.cos(a)*(r-.03),Math.sin(a)*(r-.03)],.0035,.0035,4),'#c9ced4']);}return mg(L);});}
function mkChair(col){const g=new THREE.Group(),b=mesh(once('ch'+col,()=>{const L=[[bx(.44,.05,.42,0,.47,.02),'#23262b'],[bx(.44,.44,.035,0,.74,-.2),'#23262b'],[bx(.36,.03,.02,0,.8,-.222),col]];for(const s of [-1,1]){const x=s*.235;L.push([tube([x,.95,-.3],[x,.92,-.21],.014,.014),'#111'],[tube([x,.92,-.21],[x,.3,-.18],.013,.013),col],[tube([x,.46,-.2],[x,.46,.24],.013,.013),col],[tube([x,.46,.24],[x*.75,.13,.44],.013,.013),col],[tube([x,.68,-.19],[x,.68,.12],.013,.013),col],[tube([x,.68,.12],[x,.46,.16],.013,.013),col],[bx(.05,.025,.28,x,.7,-.04),'#1b1c1f'],[bx(.15,.018,.2,s*.1,.12,.5),'#33373d'],[tube([x,.3,-.18],[x,.2,.24],.012,.012),col],[tor(.075,.018,x,.095,.24),'#2a2c30']);}return mg(L);}),vm2);g.add(b);g.userData.w=[-1,1].map(s=>{const w=mesh(wheelG(.3,1),vm2);w.position.set(s*.285,.32,-.06);w.rotation.z=s*-.05;g.add(w);return w;});scene.add(g);return g;}
// --- электроскутер для тех, кому трудно ходить
function mkScoot(col){const g=new THREE.Group(),b=mesh(once('sc'+col,()=>{const L=[[bx(.5,.09,.72,0,.22,.1),'#2a2d32'],[ell(.27,.17,.33,0,.33,-.34,18,12),col],[tube([0,.38,-.3],[0,.56,-.3],.045,.045),'#3a3e44'],[ell(.25,.06,.25,0,.6,-.27,18,10),'#1f2125'],[ell(.23,.27,.055,0,.86,-.49,18,12),'#1f2125'],[ell(.18,.13,.14,0,.3,.55,16,10),col],[tube([0,.32,.55],[0,.95,.3],.032,.026),'#3a3e44'],[bx(.2,.12,.07,0,.97,.29),'#2a2d32'],[ell(.05,.05,.03,0,.82,.42,10,8),'#fff6cf'],[bx(.34,.2,.22,0,.62,.55),'#8b9197'],[bx(.31,.02,.19,0,.725,.55),'#3a3e44']];for(const s of [-1,1]){L.push([tube([0,.99,.29],[s*.27,.97,.2],.014,.014),'#111'],[tube([s*.27,.97,.2],[s*.29,.95,.12],.018,.018),'#111'],[tube([s*.27,.98,.23],[s*.33,1.12,.27],.006,.006),'#c9ced4'],[ell(.055,.04,.012,s*.34,1.14,.27,10,8),'#b9d3df'],[tube([s*.25,.62,-.3],[s*.29,.76,-.3],.014,.014),'#3a3e44'],[bx(.05,.03,.26,s*.29,.77,-.2),'#1f2125']);}return mg(L);}),vm2);g.add(b);g.userData.w=[];for(const [x,z] of [[-.27,-.36],[.27,-.36],[-.21,.47],[.21,.47]]){const w=mesh(once('sw',()=>mg([[tor(.095,.045,0,0,0),'#1b1c1f'],[tube([-.05,0,0],[.05,0,0],.055,.055,12),'#c9ced4'],[bx(.105,.02,.09,0,0,0),'#6d747b']])),vm2);w.position.set(x,.14,z);g.add(w);g.userData.w.push(w);}scene.add(g);return g;}
// --- скейтборд: вогнутая доска с загнутыми концами, шкурка, рисунок снизу, подвески, болты и крутящиеся колёса
const DZ=.41,dkW=z=>{const a=Math.abs(z);return a<.29?.103:.103*Math.sqrt(Math.max(.02,1-((a-.29)/.121)**2));},dkY=(x,z)=>{const a=Math.max(0,Math.abs(z)-.265);return .116+a*a*3.1+a*.12+.9*x*x;};
function deckG(z0,z1,ci){const NX=8,NZ=Math.max(8,Math.round((z1-z0)*48)),T=.011,C=[['#e4572e','#ffd166','#1d1e22'],['#2a9d8f','#f1faee','#e63946'],['#3a0ca3','#4cc9f0','#ffd60a']][ci%3],grid=(f,fl)=>{const P=[],I=[];for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)P.push(...f(i/NX*2-1,z0+(z1-z0)*j/NZ));for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;fl?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;};
 const at=(u,z,t)=>{const x=u*dkW(z);return [x,dkY(x,z)-t,z];},L=[[grid((u,z)=>at(u,z,0)),(x,y,z)=>Math.abs(z)<.012&&Math.abs(x)<.09?C[0]:'#1b1c1f'],[grid((u,z)=>at(u,z,T),1),(x,y,z)=>{const q=Math.sin(z*17+Math.sign(Math.sin(z*40))*x*14);return Math.abs(z)>.3?C[2]:q>.35?C[1]:q<-.72?C[2]:C[0];}]];
 for(const s of [-1,1])L.push([grid((u,z)=>{const p=at(s,z,T*(u*.5+.5));return p;},s>0),(x,y)=>'#c9985a']);
 for(const z of [z0,z1])L.push([(()=>{const P=[],I=[];for(let i=0;i<=NX;i++){const u=i/NX*2-1;P.push(...at(u,z,0),...at(u,z,T));if(i<NX){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2,a,a+2,a+1,a+1,a+2,a+3);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;})(),'#d9b077']);
 for(const e of [-1,1]){const z=e*.215;if(z<z0||z>z1)continue;const M='#b9bfc6',D='#6f767e';L.push([bx(.056,.01,.09,0,.1,z),'#24262a'],[bx(.05,.012,.075,0,.09,z),M],[tube([0,.09,z-e*.012],[0,.052,z+e*.008],.015,.012,10),D],[tube([0,.076,z-e*.006],[0,.064,z],.02,.02,12),'#d62828'],[ell(.034,.02,.026,0,.052,z,12,8),M],[tube([-.066,.046,z],[.066,.046,z],.0135,.0135,10),M],[tube([-.112,.035,z],[.112,.035,z],.0042,.0042,8),'#e8ecef'],[tube([-.066,.046,z],[0,.054,z],.012,.018,8),M],[tube([.066,.046,z],[0,.054,z],.012,.018,8),M]);
  for(const s of [-1,1]){L.push([tube([s*.104,.035,z],[s*.112,.035,z],.0085,.0085,6),D]);for(const q of [-.028,.028])L.push([ell(.0045,.002,.0045,s*.019,dkY(.019,z+q)+.0008,z+q,7,5),'#c9ced4']);}}
 return mg(L);}
const whG=ci=>once('bw'+ci%3,()=>{const c=['#f4efe2','#ffe08a','#9be3ff'][ci%3],L=[[new THREE.TorusGeometry(.0215,.0125,9,20).rotateY(Math.PI/2),c],[tube([-.0125,0,0],[.0125,0,0],.0225,.0225,16),c],[tube([-.0145,0,0],[.0145,0,0],.011,.011,12),'#50565d']];for(let k=0;k<5;k++){const a=k*1.2566;L.push([bx(.0265,.004,.007,0,Math.cos(a)*.0165,Math.sin(a)*.0165),'#2b2e33']);}return mg(L);});
let bdN=0;
function mkBoard(ci,part){if(ci==null)ci=bdN++;const g=new THREE.Group(),z=part==null?[-DZ,DZ]:part?[.02,DZ]:[-DZ,.02],m=mesh(once('bd'+ci%3+part,()=>deckG(z[0],z[1],ci)),vm);g.add(m);g.userData.w=[];for(const e of [-1,1])if(part==null||(part?1:-1)===e)for(const s of [-1,1]){const w=mesh(whG(ci),vm);w.position.set(s*.0865,.035,e*.215);g.add(w);g.userData.w.push(w);}scene.add(g);return g;}
const stickG=(k)=>once('st'+k,()=>k?mg([[tube([0,0,0],[0,.12,0],.009,.009,8),'#d62828'],[tube([0,.12,0],[0,1,0],.009,.012,8),'#f7f7f4']]):mg([[tube([0,0,0],[0,.02,0],.02,.018,8),'#1a1a1a'],[tube([0,.02,0],[0,1,0],.013,.015,8),'#6b4226'],[tube([-.055,1,0],[.055,1,0],.016,.016,8),'#4a2c17']]));
const _a=V(0,0,0),_b=V(0,0,0),_c=V(0,0,0),UP=V(0,1,0);
// палка в руке: от кисти до земли
function stick(p,tx,tz,k){const u=p.g.userData,o=p.folk.st||(p.folk.st=mesh(stickG(k),vm2));if(!o.parent)scene.add(o);const P=p.g.position,r=p.g.rotation.y,s=Math.sin(r),c=Math.cos(r);p.g.updateMatrixWorld(true);u.B.finL.getWorldPosition(_a);_b.set(P.x+s*tz+c*tx,0,P.z+c*tz-s*tx);_b.y=footY(_b.x,_b.z)+.012;if(Math.abs(_b.y-P.y)>.5)_b.y=P.y+.01;o.position.copy(_b);const L=_a.distanceTo(_b)+(k?.05:.02);o.scale.set(1,L,1);o.quaternion.setFromUnitVectors(UP,_a.sub(_b).normalize());}
// очки сидят на настоящих глазах модели
const EYE={};function eyes(u){if(EYE[u.model])return EYE[u.model];const g=u.b0.geometry,i=u.b0.material.findIndex(m=>m.roughness===.12),G=g.groups[i],P=g.attributes.position,b=new THREE.Box3();for(let k=G.start;k<G.start+G.count;k++)b.expandByPoint(_a.fromBufferAttribute(P,g.index.getX(k)));const h=u.headG.position,r=u.torso.position;return EYE[u.model]={y:(b.min.y+b.max.y)/2-h.y-r.y,z:b.max.z-h.z-r.z,x:(b.max.x-b.min.x)/2-.012};}
const glM=new THREE.MeshStandardMaterial({color:'#0b0c0e',roughness:.12,metalness:.3,envMapIntensity:1.3});
function glasses(p){const u=p.g.userData,e=eyes(u),g=new THREE.Group();const f=new THREE.Mesh(once('gl'+u.model,()=>{const L=[];for(const s of [-1,1]){const l=ell(.027,.021,.008,s*(e.x-.002),e.y,e.z+.012,14,10);L.push([l,'#0b0c0e'],[tube([s*(e.x+.024),e.y+.006,e.z+.006],[s*(e.x+.035),e.y+.004,e.z-.1],.003,.003,5),'#0b0c0e']);}L.push([tube([-.014,e.y+.006,e.z+.018],[.014,e.y+.006,e.z+.018],.003,.003,5),'#0b0c0e']);return mg(L);}),glM);g.add(f);u.headG.add(g);return g;}
// --- вещи в руках и на спине
const BAGC=['#c1121f','#2a9d8f','#f2b705','#3a86ff','#6b4226'];
function hold(p,k){const u=p.g.userData,c=pick(BAGC);let m;if(k==='bag'){m=mesh(once('hb'+c,()=>mg([[bx(.12,.3,.3,0,-.33,0),c],[bx(.124,.09,.16,0,-.33,0),'#fff'],[tube([0,-.18,-.08],[0,-.05,-.04],.005,.005,5),'#333'],[tube([0,-.18,.08],[0,-.05,.04],.005,.005,5),'#333'],[tube([0,-.05,-.04],[0,-.05,.04],.005,.005,5),'#333']])));m.position.y=-u.hand-.02;u.elbR.add(m);}
  else if(k==='case'){m=mesh(once('cs',()=>mg([[bx(.1,.3,.42,0,-.24,0),'#3d2618'],[bx(.106,.02,.43,0,-.17,0),'#c9a24a'],[tube([0,-.08,-.06],[0,-.045,-.06],.008,.008,6),'#1b1008'],[tube([0,-.08,.06],[0,-.045,.06],.008,.008,6),'#1b1008'],[tube([0,-.045,-.06],[0,-.045,.06],.01,.01,6),'#1b1008']])),vm2);m.position.y=-u.hand-.02;u.elbR.add(m);}
  else if(k==='pack'){const y=u.armL.position.y;m=mesh(once('pk'+c,()=>{const L=[[ell(.15,.22,.09,0,0,0,16,12),c],[ell(.11,.1,.05,0,-.08,-.075,12,9),new THREE.Color(c).multiplyScalar(.75).getStyle()]];return mg(L);}));m.position.set(0,y-.2,-.2);u.torso.add(m);}
  else if(k==='sign'){const y=u.armL.position.y;m=new THREE.Group();const q=new THREE.Mesh(new THREE.PlaneGeometry(.5,.62),new THREE.MeshLambertMaterial({map:METRO.kit.cv(256,320,x=>{x.fillStyle='#b98d5a';x.fillRect(0,0,256,320);for(let i=0;i<160;i++){x.fillStyle=`rgba(80,50,20,${Math.random()*.12})`;x.fillRect(0,i*2,256,1);}x.fillStyle='#1a1009';x.textAlign='center';x.font='bold 40px Rubik,sans-serif';['ГОЛУБИ','ВСЁ','ЗНАЮТ!'].forEach((t,i)=>x.fillText(t,128,110+i*62));}),side:THREE.DoubleSide}));q.castShadow=true;m.add(q);m.position.set(0,y-.3,.31);m.rotation.x=-.04;u.torso.add(m);}
  return m;}
// ---------- кто есть кто
const SPORT=['#ff3b30','#ffd60a','#34c759','#ff2d95','#00c2ff','#ff7b00','#f5f5f7'],CH=['#1f4f94','#a3151d','#1f5c43','#c9ced4'];
const MIX=()=>isTouch?{run:4,chair:2,scoot:1,blind:1,old:2,skate:2,item:6}:{run:6,chair:2,scoot:2,blind:2,old:3,skate:3,item:9};
function look(p,o){p.o=Object.assign({},p.o,o);PPL.dress(p.g,p.o);}
function be(p,k){const f=p.folk={k,ph:rnd(0,6)};p.act=null;p.idleT=0;if(k==='run'){const w=Math.random()<.5;look(p,{m:w?'ftee':'tee',shirt:pick(SPORT),pants:pick(['#14161b','#1d2a44','#3a3d44']),hat:Math.random()<.35?pick(SPORT):null,hair:pick(HAIR)});p.walkSpd=rnd(3,3.9);}
  else if(k==='chair'||k==='scoot'){f.safe=1;if(k==='scoot'&&Math.random()<.7)look(p,{m:pick(['granny','shirt','suit']),hair:pick(['#c9c9c9','#8a8a8a','#e4e4e4']),hat:null});else look(p,{m:pick(['tee','jacket','ftee','shirt'])});f.o=k==='chair'?mkChair(pick(CH)):mkScoot(pick(['#b3202c','#1f4f94','#2b6e4f','#3b3f46']));p.walkSpd=k==='chair'?rnd(1.15,1.6):rnd(1.6,2.3);p.g.scale.setScalar(1);}
  else if(k==='blind'){f.safe=1;look(p,{m:pick(['shirt','jacket','fshirt','suit']),hat:null});f.gl=glasses(p);p.walkSpd=rnd(.85,1.05);}
  else if(k==='old'){look(p,{m:Math.random()<.6?'granny':'shirt',hair:pick(['#d6d6d6','#a9a9a9','#eee']),hat:null});p.walkSpd=rnd(.6,.85);}
  else if(k==='skate'){look(p,{m:pick(['tee','tee','ftee','jacket']),hat:pick([null,...SPORT]),shirt:pick(SHIRT)});f.o=mkBoard();p.walkSpd=rnd(3.2,4.4);}
  else if(k==='item'){f.it=p.o.m==='suit'?'case':pick(['bag','bag','pack','pack']);f.m=hold(p,f.it);}
  return f;}
function un(p){const f=p.folk;if(!f)return;for(const o of [f.o,f.st])if(o)scene.remove(o);for(const o of [f.gl,f.m])if(o&&o.parent)o.parent.remove(o);const u=p.g.userData;if(u.lift)u.lift.rotation.y=0;p.folk=null;p.walkSpd=1.5;}
// походка и поза для каждого. Возвращает true, если поза уже готова
function anim(p){const f=p.folk,u=p.g.userData,P=p.g.position,v=p.spd,vis=P.distanceToSquared(camera.position)<9000;if(f.o)f.o.visible=vis;if(f.st)f.st.visible=vis;if(!vis)return false;f.ph+=v*dt;
  if(f.k==='run'){if(p.act&&p.act!=='str')p.act=p.act?'stretch':null;return false;}
  if(f.k==='chair'||f.k==='scoot'){const c=f.k==='chair',hip=c?.6:.72,q=Math.sin(f.ph*2.6),dy=hip-u.hipY;p.act=null;
    if(c){const mv=Math.min(1,v/.8);seatPose(p.g,{dy,lean:.06+.1*mv*(q*.5+.5),kn:.15,pitch:.1,el:.9,hand:[.315,.1-Math.abs(q)*.03*mv,.16+.14*q*mv],foot:[.1,.2-hip,.47]});}else seatPose(p.g,{dy,lean:.03,kn:.2,pitch:.05,el:.9,hand:[.27,.99-hip,.36],foot:[.13,.33-hip,.36]});
    u.root.position.z+=c?-.02:-.26;u.key='ride';u.inT=.2;p.g.userData.fist=1;f.o.position.copy(P);f.o.rotation.y=p.g.rotation.y;for(const w of f.o.userData.w)w.rotation.x=f.ph/(c?.32:.14);faceAnim(u,p.t,false);return true;}
  if(f.k==='skate'){const push=v>1&&(f.ph%14)<3.2;animHuman(p.g,0,p.t,false,false);p.act=null;if(v>.5){P.y+=.125;const s=push?Math.sin(f.ph*3.9):0;u.lift.rotation.y=.95;u.legL.rotation.x=-.42;u.kneeL.rotation.x=.62;u.B.footL.rotation.x=-.18;u.legR.rotation.x=push?-.2+s*.5:.12;u.kneeR.rotation.x=push?.35:.55;u.B.footR.rotation.x=push?0:-.3;u.torso.rotation.y=-.45;u.torso.rotation.x=.16;u.headG.rotation.y=-.4;u.armL.rotation.set(-.3,0,-.75+s*.1);u.armR.rotation.set(-.1,0,.8);u.key='skate';u.inT=.25;ANM.pivots(u);}else u.lift.rotation.y=0;f.o.position.set(P.x,v>.5?P.y-.125:P.y,P.z);f.o.rotation.set(0,p.g.rotation.y,0,'YXZ');for(const w of f.o.userData.w)w.rotation.x=f.ph/.034;
    // иногда прыжок с переворотом доски
    if(v>2.6&&!push&&(f.ph%34)>17){const k=((f.ph%34)-17)/(v*.62);if(k<1){const h=Math.sin(k*Math.PI)*.5,q=clamp((k-.18)/.6,0,1);P.y+=h;f.o.position.y+=h*(q>0&&q<1?.8:1);f.o.rotation.z=q*6.283;f.o.rotation.x=-Math.sin(k*Math.PI*2)*.35;u.legL.rotation.x-=.5*Math.sin(k*Math.PI);u.kneeL.rotation.x+=.7*Math.sin(k*Math.PI);u.legR.rotation.x-=.6*Math.sin(k*Math.PI);u.kneeR.rotation.x+=.7*Math.sin(k*Math.PI);u.armL.rotation.z-=.5*Math.sin(k*Math.PI);u.armR.rotation.z+=.5*Math.sin(k*Math.PI);ANM.pivots(u);if(k>.93&&!f.ld){f.ld=1;noise(.05,900,.16*vol3d(P,18));}else if(k<.1){if(f.ld!==0)noise(.04,1500,.14*vol3d(P,18));f.ld=0;}}}return true;}
  if(f.k==='blind'){const sw=Math.sin(f.ph*3.4)*(v>.1?.5:.12);animHuman(p.g,v,p.t,false,false);p.act=null;const y=u.armL.position.y;ANM.reach(u,'L',_c.set(-.1+sw*.06,y-.4,.32),_b.set(-1,-.6,-.4),.2);u.headG.rotation.x-=.06;ANM.pivots(u);stick(p,sw,1.15,1);if(v>.1){const s=Math.sign(sw);if(s!==f.s){f.s=s;if(!player.inside){const q=vol3d(P,9);if(q>.05)noise(.025,2400,.09*q);}}}return true;}
  if(f.k==='old'){animHuman(p.g,v,p.t,false,false);const y=u.armL.position.y,c=Math.sin(f.ph*3.2)*(v>.1?.1:0);u.torso.rotation.x+=.2;u.headG.rotation.x-=.14;ANM.reach(u,'L',_c.set(-.24,y-.5,.26+c),_b.set(-1,-.4,-.6),.2);ANM.pivots(u);stick(p,-.24,.36+c*1.4,0);p.act=null;return true;}
  return false;}
// ---------- свои люди с характером (чудаки и те, кому нужна помощь)
function actor(o,x,z){const p=addPerson('folk',Object.assign(randLook(),{hat:null},o),x,z);p.keep=true;p.g.userData.gun.visible=false;p.g.position.y=footY(x,z);return p;}
const say=(p,who,t)=>{bark(who,t);p.tkT=now+Math.min(5,1+t.length*.06);};
const talkA=p=>animHuman(p.g,p.spd,p.t,false,(p.tkT||0)>now);
const free=()=>OW()&&!FUN.on&&!mission&&!player.inside&&!METRO.on&&!cut.active&&!RB&&!W.level&&!busyRespawn&&!panelOpen;
function spotNear(a,b,vis){const L=people.filter(p=>p.kind==='ped'&&!p.ko&&!p.inCar&&p.state==='walk').map(p=>p.g.position).filter(q=>{const d=d2(q,ppos);return d>a&&d<b&&(vis||d>32||!CITY.seen(q.x,q.z));});return L.length?pick(L).clone():null;}
function farPt(a,b){for(let k=0;k<200;k++){let q;{const n=pick(LAX.pn);q=V(n[0],0,n[1]);}const d=d2(q,ppos);if(d>a&&d<b)return q;}return null;}
// идёт к цели и обходит стены
function walk(p,tx,tz,v){const P=p.g.position,dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);if(d<2.2){return moveTo(p,tx,tz,v);}p.nT=(p.nT||0)-dt;if(p.nT<=0||p.na==null){p.nT=.3;const a0=Math.atan2(dx,dz),R=Math.min(d,5);let b=a0,bs=-1e9;for(let k=-7;k<=7;k++){const a=a0+k*.38;let L=0;while(L<R&&!solid(P.x+Math.sin(a)*(L+.9),P.z+Math.cos(a)*(L+.9)))L+=.9;const s=Math.min(L,R)*1.5-Math.abs(k)*.75-(p.na!=null?Math.abs(wrapA(a-p.na))*1.1:0);if(s>bs){bs=s;b=a;}}p.na=b;}moveTo(p,P.x+Math.sin(p.na)*3,P.z+Math.cos(p.na)*3,v);return d;}
// ---------- чудаки
const ODD=[
 {id:'dove',who:'odd',o:{m:'jacket',shirt:'#6b705c',pants:'#3d405b',hair:'#8a8a8a',hs:3},it:'sign',L:['Голуби всё записывают! Я проверял!','Ты видел этих чаек? Они работают на правительство!','Скоро с неба посыплется пицца! Готовь тарелку!'],a:['Послушать про голубей','Он расскажет тайну','Наконец-то хоть один умный человек! Держи, это из моего тайника!',()=>{give(15);toast('Чудак дал тебе $15');}],n:['Послать подальше','','Вали нахрен, чудила!','Голуби тебе это припомнят!']},
 {id:'air',who:'odd',o:{m:'shirt',shirt:'#f2b705',pants:'#3a0ca3',hat:'#ff006e'},it:'bag',L:['Купи воздух с океана! Всего пять долларов!','Свежий! Сегодня утром сам ловил!','Последняя банка! Завтра будет дороже!'],pay:5,a:['Купить банку воздуха за $5','Здоровье станет чуть больше','Открывай только в грустный день!',()=>{give(-5);player.hp=Math.min(100,player.hp+10);toast('Ты вдохнул океан: здоровье +10');}],n:['Отказаться','','Какой, нахрен, воздух? Отвали!','Ну и дыши своим бесплатным!']},
 {id:'rap',who:'rap',o:{m:'tee',shirt:'#111318',pants:'#22223b',hat:'#ffd60a',skin:'#9c6440'},L:['Йоу! Зацени мой трек, брат!','Я читаю про сыр, подпевает весь мир!','Макс везёт пиццу, пицца летит как птица!'],pay:10,a:['Купить его песню за $10','Поддержать музыканта','Брат, ты услышал меня первым! Я тебя не забуду!',()=>{give(-10);beep(196,.2,'square',.05);beep(247,.2,'square',.05,.22);beep(294,.35,'square',.05,.44);toast('Теперь у тебя есть его песня');}],n:['Сказать, что плохо','','Бляха, братан, это полная хрень!','Ты просто не дорос до искусства!']},
 {id:'fan',who:'fan',o:{m:'ftee',shirt:'#ff5d8f',pants:'#1d3557',hs:1},L:['Ой! Ты же тот самый Макс! Курьер!','Мама не поверит! Можно автограф?','Я видела, как ты летел с моста! Это было круто!'],a:['Дать автограф','Ей будет приятно','Спасибо! Повешу над кроватью!',()=>{give(20);toast('Фанатка подарила $20');}],n:['Сказать, что это не ты','','Отвалите нахрен, вы меня с кем-то путаете.','Да точно он! Просто стесняется!']},
 {id:'grump',who:'grump',o:{m:'work',shirt:'#7a1f22',pants:'#22223b',bald:1},L:['Чё вылупился, фраер?','Ты чё, совсем охренел?','Это моя улица, понял?'],a:['Извиниться','Он успокоится','То-то же. Вали нахрен отсюда.',null],n:['Ответить грубо','Он полезет драться','Сам вали нахрен, урод!','Ну всё, сам напросился!']}];
let odd=null,oddT=35,lastOdd='';
function mkOdd(id){const q=spotNear(18,50);if(!q)return;const T=id?ODD.find(t=>t.id===id):pick(ODD.filter(t=>t.id!==lastOdd));lastOdd=T.id;const p=actor(T.o,q.x,q.z);p.folk={k:'odd'};if(T.it)p.folk.m=hold(p,T.it);p.hp=p.max=60;odd={p,T,t:0,n:0,sT:0};p.fn=oddStep;}
function oddEnd(){const p=odd&&odd.p;odd=null;oddT=rnd(70,130);if(p)leave(p);}
function leave(p){p.fn=q=>{q.lv=(q.lv||0)+dt;const a=q.la==null?(q.la=rnd(0,6.28)):q.la,x0=q.g.position.x,z0=q.g.position.z;moveTo(q,x0+Math.sin(a)*4,z0+Math.cos(a)*4,1.5);if(q.spd<.3)q.la+=1.4;talkA(q);if(q.lv>9&&(d2(q.g.position,ppos)>38||!CITY.seen(q.g.position.x,q.g.position.z)&&d2(q.g.position,ppos)>12)){un(q);removePerson(q);}};}
function oddStep(p){const O=odd;if(!O||O.p!==p){leave(p);return;}const d=d2(p.g.position,ppos);O.t+=dt;
  if(O.fight){if(d>1.25)walk(p,ppos.x,ppos.z,4);else{p.spd=0;face(p,ppos.x,ppos.z);if(now>(O.hT||0)){O.hT=now+rnd(1,1.6);O.pu=now;if(!player.car){hurtPlayer(6);sfx.punch();}}}animHuman(p.g,p.spd,p.t,false,false);if(O.pu&&now-O.pu<.28){const u=p.g.userData,k=Math.sin((now-O.pu)/.28*Math.PI);ANM.reach(u,'L',_c.set(-.08,u.armL.position.y+.05,.25+.35*k),_b.set(-1,-.5,-.4),0);ANM.pivots(u);}if(d>45||O.t>70||busyRespawn)oddEnd();return;}
  if(p.state==='flee'||p.hp<p.max){if(O.T.id==='grump'){O.fight=1;return;}bark(O.T.who,'Ай! Псих какой-то!');oddEnd();return;}
  if(!free()&&!panelOpen||player.car||d>55||O.t>50){if(d<9)say(p,O.T.who,O.T.n[3]);oddEnd();return;}
  if(d>1.9)walk(p,ppos.x,ppos.z,d>7?3.3:d>3.2?2.5:1.6);else{p.spd=0;p.g.rotation.y+=wrapA(Math.atan2(ppos.x-p.g.position.x,ppos.z-p.g.position.z)-p.g.rotation.y)*Math.min(1,dt*6);}
  if(d<9&&now>O.sT){O.sT=now+rnd(6,8);say(p,O.T.who,O.T.L[O.n%O.T.L.length]);O.n++;if(O.n>5){oddEnd();return;}}talkA(p);if(d<3)ANM.look&&ANM.look(p.g.userData,0,0,.5);}
function oddPanel(){const O=odd,T=O.T,[al,as,ar,af]=T.a,[nl,ns,nm,nr]=T.n;const yes=()=>{closePanel();if(T.pay&&player.money<T.pay){toast('Не хватает денег');return;}if(af)af();say(O.p,T.who,ar);oddEnd();},no=()=>{closePanel();bark('max',nm);const p=O.p;if(T.id==='grump')O.t=0;setTimeout(()=>{if(odd!==O&&odd)return;say(p,T.who,nr);if(T.id==='grump'&&odd===O)O.fight=1;},2100);if(T.id!=='grump')oddEnd();};
  openPanel(VOX[T.who].n,'Что ответит Макс?',[{label:al,sub:as,btn:'Да',act:yes},{label:nl,sub:ns,btn:'Нет',act:no}]);}
// ---------- люди, которым нужна помощь
const HELP=[
 {id:'bags',who:'granny',t:'Бабушка с тяжёлыми сумками',o:{m:'granny',hair:'#dcdcdc',shirt:'#8d5a97'},it:'bag',call:'Молодой человек, помогите донести сумки!',ask:'Донести сумки до её дома. Иди рядом, она ходит медленно.',thx:'Спасибо, сынок! Вот тебе на мороженое!',no:'Эх, молодёжь пошла… Сама донесу.',rew:[60,120],run:'escort',v:1.7},
 {id:'blind',who:'blind',t:'Слепой мужчина заблудился',o:{m:'jacket',shirt:'#3d5a80',hair:'#5b4a3c'},k:'blind',call:'Простите, вы не проводите меня до остановки?',ask:'Проводить его до места. Он идёт за твоим голосом, не убегай далеко.',thx:'Огромное спасибо! У вас доброе сердце!',no:'Ничего страшного, спрошу кого-нибудь ещё.',rew:[70,130],run:'escort',v:1.5},
 {id:'chair',who:'wheel',t:'У парня на коляске сел телефон',o:{m:'tee',shirt:'#2a9d8f'},k:'chair',call:'Эй, друг! Не покажешь дорогу?',ask:'Показать ему дорогу до места. Он едет за тобой.',thx:'Ты лучший! С меня пицца!',no:'Ладно, сам найду. Бывай!',rew:[60,110],run:'escort',v:2.6},
 {id:'thief',who:'lady',t:'У девушки украли сумку',o:{m:'fshirt',shirt:'#f3c4d4',pants:'#1d3557',hs:2},call:'Держите вора! Он украл мою сумку!',ask:'Догнать вора и отобрать сумку.',thx:'Вы мой герой! Спасибо огромное!',no:'Да что ж такое, никто не поможет!',rew:[120,220],run:'thief'},
 {id:'dog',who:'lady',t:'Потерялась собака',o:{m:'ftee',shirt:'#ffd166',pants:'#4a4e69'},call:'Помогите! Моя собака убежала!',ask:'Найти собаку где-то рядом и привести хозяйке.',thx:'Бублик! Нашёлся! Спасибо вам!',no:'Бублик! Бублик, ты где?',rew:[90,160],run:'dog'},
 {id:'lift',who:'driver',t:'Мужчина опаздывает на поезд',o:{m:'suit',shirt:'#343a40'},it:'case',call:'Друг, выручай! Опаздываю на поезд!',ask:'Подвезти его на машине, пока не вышло время.',thx:'Успели! Ты водишь как бог!',no:'Бляха! Придётся бежать!',rew:[150,260],run:'lift'},
 {id:'coin',who:'bum',t:'Бродяга просит денег',o:{m:'work',shirt:'#6b705c',pants:'#4a4038',hair:'#777'},call:'Братишка, дай двадцатку на еду!',ask:'Дать ему $20.',pay:20,thx:'Дай бог здоровья! Угощу и других ребят.',no:'Ну и ладно. Хорошего дня всё равно.',run:'coin'}];
let H=null,helpT=20,lastH='',helpI=null;const tI=()=>helpI||(helpI=METRO.kit.cv(128,128,x=>{x.fillStyle='#2ec4b6';x.beginPath();x.arc(64,64,58,0,7);x.fill();x.lineWidth=7;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font='bold 92px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('!',64,70);}));
function mkHelp(id){const q=spotNear(30,75,1);if(!q)return;const T=id?HELP.find(t=>t.id===id):pick(HELP.filter(t=>t.id!==lastH));lastH=T.id;const p=actor(T.o,q.x,q.z);if(T.k){be(p,T.k);PPL.dress(p.g,p.o=Object.assign(p.o,T.o));}else p.folk={k:'help'};p.folk.safe=1;if(T.it)p.folk.m=hold(p,T.it);setIcon(p,tI());H={p,T,st:'wait',t:0,cT:0};p.fn=helpStep;}
const pose=p=>{if(!anim(p))talkA(p);};
function helpEnd(ok,quiet){const h=H;H=null;helpT=rnd(60,110);if(h.own)setTarget(null),objective('');if(h.thief){if(!h.thief.ko)leave(h.thief);else setTimeout(()=>removePerson(h.thief),4000);}if(h.dog){h.dog.gone=1;}const p=h.p;setIcon(p,null);if(p.inCar){p.inCar=false;p.g.visible=true;const c=player.car||player.lastCar;if(c)carW(c,-1.9,.3,p.g.position);p.g.position.y=footY(p.g.position.x,p.g.position.z);}
  if(ok){const T=h.T,v=T.rew?Math.round(rnd(T.rew[0],T.rew[1])/5)*5:0;say(p,T.who,T.thx);if(v){give(v);sfx.cash();}save.stats.good=(save.stats.good||0)+1;const g=save.stats.good;toast((v?`+$${v} · `:'')+'Добрых дел: '+g);if(g%5===0){give(500);setTimeout(()=>toast('Город тебя любит! Подарок $500'),1500);}}else if(!quiet)say(p,h.T.who,h.T.no);
  if(p.folk&&(p.folk.k==='chair'||p.folk.k==='blind'))p.fn=q=>{q.lv=(q.lv||0)+dt;q.spd=0;pose(q);if(q.lv>8&&(d2(q.g.position,ppos)>38)){un(q);removePerson(q);}};else leave(p);}
function helpStep(p){const h=H;if(!h||h.p!==p){leave(p);return;}h.t+=dt;const P=p.g.position,d=d2(P,ppos),T=h.T;p.spd=0;
  if(h.st==='wait'){if(!free()&&!panelOpen||d>130||h.t>150&&!panelOpen){helpEnd(false,1);return;}if(d<16&&!player.car)p.g.rotation.y+=wrapA(Math.atan2(ppos.x-P.x,ppos.z-P.z)-p.g.rotation.y)*Math.min(1,dt*4);if(d<20&&now>h.cT){h.cT=now+13;say(p,T.who,T.call);}pose(p);if(d<20&&(h.wv=(h.wv||0)+dt)%7<2&&!p.folk.o&&p.folk.k!=='blind'){animHuman(p.g,0,p.t,false,false,FEMM[p.g.userData.model]?'wavef':'wave');}return;}
  if(mission||busyRespawn||cut.active||player.inside||W.level>2||h.t>420){objective('');helpEnd(false);return;}
  if(T.run==='escort'){const D=h.to;if(d>1.7)walk(p,ppos.x-Math.sin(player.g.rotation.y)*1.1+Math.cos(player.g.rotation.y)*.7,ppos.z-Math.cos(player.g.rotation.y)*1.1-Math.sin(player.g.rotation.y)*.7,Math.min(T.v,d>6?T.v*1.25:T.v));pose(p);if(d>22&&now>h.cT){h.cT=now+9;toast('Подожди: '+VOX[T.who].n.toLowerCase()+' отстаёт');}if(d>70){helpEnd(false);return;}if(d2(P,D)<5)helpEnd(true);return;}
  if(T.run==='thief'){const t=h.thief;pose(p);if(t.ko&&!h.got){h.got=1;sfx.ok();toast('Сумка у тебя! Верни её девушке');setTarget(p.g.position);objective('Верни сумку девушке');}if(!h.got){setTarget(t.g.position);if(d2(t.g.position,ppos)>95){toast('Вор убежал');helpEnd(false);}}else if(d<2.6)helpEnd(true);return;}
  if(T.run==='dog'){pose(p);const D=h.dog;if(!D.on){if(d2(D.o.g.position,ppos)<3.2){D.on=1;D.ph.g=player.g;sfx.ok();toast('Нашёл! Веди собаку к хозяйке');setTarget(P);objective('Отведи Бублика к хозяйке');}}else if(d<4&&d2(D.o.g.position,P)<9)helpEnd(true);return;}
  if(T.run==='lift'){const c=player.car;if(!p.inCar){pose(p);if(c&&!c.T.bike&&Math.abs(c.speed)<1.5&&nearCar(c,P,3)){p.inCar=true;p.g.visible=false;h.to=farPt(220,420)||farPt(120,600);h.end=now+Math.max(45,d2(h.to,ppos)/6.5);setTarget(h.to);clunk();}else if(c&&c.T.bike&&nearCar(c,P,3)&&now>h.cT){h.cT=now+6;toast('Нужна машина, на мотоцикле он не поедет');}else if(!h.o1){h.o1=1;}return;}
    const l=h.end-now;objective('Подвези мужчину: осталось '+Math.max(0,Math.ceil(l))+' сек');if(l<=0){toast('Не успели');helpEnd(false);return;}if(!c&&d2(h.to,ppos)>14){if(!h.ex){h.ex=now+12;toast('Вернись в машину!');}else if(now>h.ex)helpEnd(false);return;}h.ex=0;if(d2(h.to,ppos)<11&&(!c||Math.abs(c.speed)<2))helpEnd(true);return;}}
function begin(){if(!H)return;const h=H,T=h.T,p=h.p;h.st='go';h.t=0;h.own=1;setIcon(p,null);
  if(T.run==='coin'){if(player.money<20){toast('Не хватает денег');h.own=0;h.st='wait';setIcon(p,tI());return;}give(-20);h.own=0;helpEnd(true);return;}
  if(T.run==='escort'){h.to=farPt(45,95)||farPt(20,160);setTarget(h.to);objective(T.id==='bags'?'Проводи бабушку до дома':T.id==='blind'?'Проводи мужчину до остановки':'Покажи парню дорогу');}
  if(T.run==='thief'){const q=ppos.clone(),a=rnd(0,6.28);for(let k=0;k<12;k++){const x=q.x+Math.sin(a+k)*17,z=q.z+Math.cos(a+k)*17;if(!solid(x,z)&&los(q,V(x,0,z))){q.set(x,0,z);break;}}const t=actor(Object.assign({},NPC.thief),q.x,q.z);t.hp=t.max=45;t.folk={k:'thief'};t.folk.m=hold(t,'bag');t.fn=thiefStep;h.thief=t;setTarget(t.g.position);objective('Догони вора и отбери сумку');}
  if(T.run==='dog'){const q=farPt(45,110)||farPt(25,200),o=CITY.mkDog(),f={position:q,rotation:{y:0},visible:true,userData:{}};o.g.position.set(q.x+.6,footY(q.x,q.z),q.z+.85);h.dog={o,ph:{g:f,state:'flee',spd:0,ko:0}};lost.push(h.dog);h.to=q;setTarget(q);objective('Найди собаку Бублика');}
  if(T.run==='lift')objective('Подгони машину к мужчине');}
const lost=[];
function thiefStep(t){const P=t.g.position,d=d2(P,ppos),a0=Math.atan2(P.x-ppos.x,P.z-ppos.z);t.tT=(t.tT||0)-dt;if(t.tT<=0){t.tT=.35;let b=a0,bs=-9;for(let k=-4;k<=4;k++){const a=a0+k*.4;let L=0;while(L<9&&!solid(P.x+Math.sin(a)*(L+1),P.z+Math.cos(a)*(L+1)))L+=1.5;const s=L-Math.abs(k)*.8-(t.ta!=null?Math.abs(wrapA(a-t.ta))*1.2:0);if(s>bs){bs=s;b=a;}}t.ta=b;}moveTo(t,P.x+Math.sin(t.ta)*4,P.z+Math.cos(t.ta)*4,t.hp<t.max?3.1:4.4-Math.min(1,Math.max(0,H?H.t-25:0)*.04));animHuman(t.g,t.spd,t.t,false,false);}
function helpPanel(){H.t=0;const T=H.T;openPanel(T.t,T.ask,[{label:'Помочь',sub:T.pay?'Ты отдашь $'+T.pay:'За добрые дела платят, а каждое пятое приносит подарок',btn:'Помочь',act:()=>{closePanel();begin();}},{label:'Отказать',sub:'Ничего плохого не будет',btn:'Отказать',act:()=>{closePanel();if(!H)return;H.own=0;helpEnd(false);}}]);}
// ---------- кнопка действия
function tgt(){if(player.car)return null;if(odd&&!odd.fight&&!odd.p.ko&&d2(odd.p.g.position,ppos)<2.8)return 'odd';if(H&&H.st==='wait'&&d2(H.p.g.position,ppos)<3)return 'help';if(OW()&&!mission&&DEAL.near())return 'deal';return null;}
function act(){const t=tgt();if(t==='odd')oddPanel();else if(t==='help')helpPanel();else if(t==='deal')DEAL.open();return !!t;}
function prompt(){const t=tgt();return t==='odd'?'F — ответить: '+VOX[odd.T.who].n:t==='help'?'F — поговорить: '+H.T.t:t==='deal'?'F — купить машину':'';}
function marks(){return H?[{L:'!',pos:H.p.g.position}]:[];}
let mixT=1;function upd(){for(let i=lost.length-1;i>=0;i--){const D=lost[i];CITY.updDog(D.o,D.ph);if(D.gone){D.gt=(D.gt||0)+dt;if(D.on)D.ph.g=D.hg||(D.hg={position:D.o.g.position.clone(),rotation:{y:0},visible:true,userData:{}});if(D.gt>12&&d2(D.o.g.position,ppos)>25||D.gt>60){scene.remove(D.o.g);scene.remove(D.o.leash);lost.splice(i,1);}}}
  if(free()){if(!odd&&!(H&&H.st==='go')&&!player.car){oddT-=dt;if(oddT<=0){oddT=8;mkOdd();}}if(!H){helpT-=dt;if(helpT<=0){helpT=8;mkHelp();}}}
  if(odd&&odd.p.ko){odd=null;oddT=rnd(70,130);}
  mixT-=dt;if(mixT>0)return;mixT=.6;const n={},M=MIX();for(const p of people)if(p.folk&&p.kind==='ped'){n[p.folk.k]=(n[p.folk.k]||0)+1;const f=p.folk;if(p.ko&&f.st)f.st.visible=false;}
  for(const k in M)if((n[k]||0)<M[k]){const c=people.find(p=>p.kind==='ped'&&!p.folk&&!p.role&&!p.dog&&!p.ko&&p.state==='walk'&&!p.jack&&!p.downT&&(k!=='item'||p.o.m!=='granny')&&(!ready||d2(p.g.position,WP)>45&&!(d2(p.g.position,WP)<95&&CITY.seen(p.g.position.x,p.g.position.z))));if(c){be(c,k);break;}}
  if(!ready&&(rdT+=.6)>14)ready=1;}
let ready=0,rdT=0;
return {kit:{actor,walk,say,leave,mkChair,mkScoot,mkBoard,glasses,stick,look,bx,mesh,free,stickG},upd,anim,act,prompt,marks,un,be,mkOdd,mkHelp,begin,hold,ODD,HELP,get odd(){return odd;},get H(){return H;}};})();
// ===== уличные сценки: редкие случайные приколы вокруг Макса. Все остаются живы: полежат, встанут и уйдут, хромая =====
// ===== развлечения в городе: колесо обозрения, гонка на великах, хот-доги, баскетбол, скейтпарк, рыбалка, тир =====
const FUN=(()=>{const V=(x,y,z)=>new V3(x,y,z),{mg,ell,tube,vm,vm2}=CITY.kit,bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),PZ=-470;
const BK=[[838.9,-521.6],[837.8,-517.5],[835.5,-511.5],[834.7,-505.5],[836.2,-499.5],[838.6,-493.5],[841.6,-487.5],[844.6,-481.5],[847.2,-475.5],[847.8,-469.5],[846.0,-463.5],[842.8,-457.5],[839.5,-451.5],[836.4,-445.5],[834.1,-439.5],[833.6,-433.5],[834.6,-427.5],[837.0,-421.5],[840.4,-415.5],[844.1,-409.5],[847.0,-403.5],[847.9,-397.5],[846.8,-391.5],[843.4,-385.5],[838.0,-380.5],[832.0,-378.2],[826.0,-377.1],[820.0,-376.1],[814.0,-375.0],[808.0,-374.0],[802.0,-372.9],[796.0,-371.7],[790.0,-370.1],[784.0,-367.2],[778.2,-362.5],[774.1,-356.5],[772.1,-350.5],[771.5,-344.5],[771.5,-338.5],[771.6,-332.5],[771.9,-326.5],[772.0,-320.5],[772.0,-314.5],[772.3,-308.5],[772.5,-302.5],[772.8,-296.5],[774.5,-290.5],[776.8,-284.5],[778.9,-278.5],[780.0,-272.5],[780.5,-266.5],[779.9,-260.5],[779.0,-254.5],[777.8,-248.5],[775.1,-242.5],[770.4,-236.5],[764.5,-230.8],[758.5,-225.4],[752.5,-220.0],[746.5,-214.4],[741.0,-208.5],[737.8,-202.5],[737.2,-196.5],[738.3,-190.5],[740.5,-184.5],[742.9,-178.5],[745.8,-172.5],[747.0,-166.5],[746.5,-160.5],[745.8,-154.5],[745.8,-148.5],[747.3,-142.5],[749.5,-136.5],[751.7,-130.5],[753.9,-124.5],[756.2,-118.5],[758.2,-112.5],[759.3,-106.5],[759.8,-100.5],[760.0,-94.5],[760.0,-88.5],[760.0,-82.5],[760.0,-76.5],[760.0,-70.5],[760.0,-64.5],[760.0,-58.5],[760.4,-52.5],[760.5,-46.5],[760.5,-40.5],[760.5,-34.5],[760.5,-28.5],[760.5,-22.5],[760.5,-16.5],[760.7,-10.5],[761.9,-4.5],[764.6,1.5],[767.4,7.5],[770.4,13.5],[773.7,19.5],[778.5,25.5],[782.9,31.5],[785.0,37.5],[786.2,43.5],[786.0,49.5],[785.1,55.5],[783.8,61.5],[782.4,67.5],[781.4,73.5],[780.7,79.5],[780.5,85.5],[780.5,91.5],[780.5,97.5],[780.5,103.5],[780.5,109.5],[780.5,115.5],[780.5,121.5],[780.5,127.5],[779.9,131.6]];
let on=null,M=null,a0=false,ui=null,UI={},ready=false,camP=V(0,0,0),camL=V(0,0,0),camNew=1;const ST=[];
const best=(k,v)=>{const q='gd-fun-'+k;let b=0;try{b=+GAME_STORE.getItem(q)||0;if(v>b)GAME_STORE.setItem(q,v);}catch(e){}return v>b?{b:v,n:1}:{b,n:0};};
const mesh=(g,m)=>{const o=new THREE.Mesh(g,m||vm);o.castShadow=true;return o;};
const hold=()=>holdF()||mouseDown||!!tbtn.fire;
const st=()=>clamp((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,-1,1),fw=()=>clamp((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,-1,1);
const place=(P,ry,r,f)=>V(P.x+Math.sin(ry)*f+Math.cos(ry)*r,0,P.z+Math.cos(ry)*f-Math.sin(ry)*r);
// ---------- окошко мини-игры
function mkUI(){ui=document.createElement('div');ui.id='fun';ui.className='hide';ui.innerHTML='<div id="fnT"><b></b><span></span><div id="fnX">Выйти</div></div><div id="fnM"><u></u><i></i></div><div id="fnE"><i></i></div><div id="fnB"></div><div id="fnC">+</div><div id="fnO"></div>';document.body.appendChild(ui);
 const s=document.createElement('style');s.textContent=`#fun{position:fixed;inset:0;z-index:5;pointer-events:none;font-family:'Russo One',Rubik,sans-serif;color:#fff}#fun.hide{display:none}
#fnT{position:absolute;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);background:#16161de0;border-radius:14px;padding:8px 14px;display:flex;gap:12px;align-items:center;font-size:15px;white-space:nowrap}#fnT b{color:#ffd166;font-weight:400}#fnX{pointer-events:auto;cursor:pointer;background:#3a3d4a;border-radius:9px;padding:5px 10px;font-size:13px}
#fnM{position:absolute;left:50%;bottom:92px;width:min(300px,38vw);height:20px;transform:translateX(-50%);background:#16161de0;border-radius:10px;overflow:hidden;border:2px solid #fff}#fnM u{position:absolute;top:0;bottom:0;background:#38b000}#fnM i{position:absolute;top:0;bottom:0;left:0;width:5px;margin-left:-2px;background:#fff;box-shadow:0 0 0 2px #16161d}
#fnB{position:absolute;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:8px}#fnB div{pointer-events:auto;cursor:pointer;background:#16161de8;border:2px solid #ffffff55;border-radius:12px;padding:10px 12px;font-size:14px;text-align:center;touch-action:none}#fnB div.on{background:#ff7b00;border-color:#fff}#fnB div.go{background:#38b000}
#fnO{position:absolute;left:50%;bottom:122px;transform:translateX(-50%);background:#fff;color:#16161d;border-radius:14px;padding:8px 16px;font-size:18px;white-space:nowrap}#fnO:empty{display:none}#fnE{display:none;position:absolute;left:50%;bottom:76px;width:min(300px,38vw);height:9px;transform:translateX(-50%);background:#16161de0;border-radius:6px;overflow:hidden;border:1px solid #fff9}#fnE i{display:block;height:100%;background:#4cc9f0}body.touch #fnE{bottom:98px;height:8px}body.touch #fnT{left:44%;font-size:14px;padding:6px 10px;gap:9px}body.touch #fnM{bottom:112px;height:16px}body.touch #fnO{bottom:138px;font-size:16px}#fnC{position:absolute;left:50%;top:50%;transform:translate(-50%,-54%);font-size:34px;text-shadow:0 0 4px #000}
body.fun #cross{display:none!important}body.fun #tWeap,body.fun #tRel,body.fun #tAim,body.fun #tJump,body.fun #tCloth,body.fun #tCar{display:none!important}`;document.head.appendChild(s);
 UI={t:ui.querySelector('#fnT b'),s:ui.querySelector('#fnT span'),m:ui.querySelector('#fnM'),z:ui.querySelector('#fnM u'),k:ui.querySelector('#fnM i'),b:ui.querySelector('#fnB'),c:ui.querySelector('#fnC'),o:ui.querySelector('#fnO'),e:ui.querySelector('#fnE'),ei:ui.querySelector('#fnE i')};
 const x=ui.querySelector('#fnX');for(const ev of ['touchstart','click'])x.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();ask();},{passive:false});}
const ask=()=>{if(M&&M.stop&&!M.stop())return;quit();};
let lt='',ls='';const info=(t,s)=>{if(t!==lt)UI.t.textContent=lt=t;if(s!==ls)UI.s.textContent=ls=s;};
function meter(v,a,b){if(v==null){UI.m.style.display='none';return;}UI.m.style.display='block';UI.k.style.left=clamp(v,0,1)*100+'%';UI.z.style.left=a*100+'%';UI.z.style.width=(b-a)*100+'%';}
function btns(L){UI.b.innerHTML='';L.forEach((q,i)=>{const d=document.createElement('div');d.textContent=q.t;if(q.go)d.className='go';const f=e=>{e.preventDefault();e.stopPropagation();audio();q.f(d);};d.addEventListener('touchstart',f,{passive:false});d.addEventListener('mousedown',f);q.d=d;UI.b.appendChild(d);});}
function begin(k,m){on=k;M=m;a0=true;camNew=1;ui.classList.remove('hide');document.body.classList.add('fun');meter(null);btns([]);UI.o.textContent='';UI.c.style.display='none';player.mv=null;player.aSpd=0;player.aiming=false;const u=player.g.userData;u.gun.visible=false;setTarget&&0;}
function quit(){if(!on)return;const m=M;on=null;M=null;ui.classList.add('hide');document.body.classList.remove('fun');if(m.end)m.end();for(const o of m.tmp||[])scene.remove(o);for(const p of m.act||[])if(people.includes(p))removePerson(p);const g=player.g;g.rotation.set(0,g.rotation.y,0);const u=g.userData;if(u.hof)u.hof.set(0,0,0);if(u.lift)u.lift.rotation.y=0;player.vy=0;mouseDown=false;tbtn.fire=false;ppos.y=footY(ppos.x,ppos.z);u.key='';}
const fadeTo=f=>{fade(1);M&&(M.wait=1);setTimeout(()=>{f();fade(0);},380);};
// ---------- вывески и точки на карте
function sign(t,c){const v=document.createElement('canvas');v.width=512;v.height=160;const x=v.getContext('2d');x.fillStyle=c;x.fillRect(0,0,512,160);x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(10,10,492,140);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';let s=74;do{x.font=`bold ${s}px 'Russo One',Rubik,sans-serif`;s-=4;}while(x.measureText(t).width>450);x.fillText(t,256,84);const q=new THREE.CanvasTexture(v);q.anisotropy=4;return q;}
function stand(o){const g=new THREE.Group(),y=footY(o.x,o.z);g.position.set(o.x,y,o.z);const r=new THREE.Mesh(new THREE.TorusGeometry(.85,.055,8,36).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#2ec4b6'}));r.position.y=.07;g.add(r);
 if(o.t){const s=new THREE.Group();s.position.set(o.sx-o.x,0,o.sz-o.z);s.rotation.y=o.ry||0;const m=mesh(mg([[bx(.09,2.5,.09,-.95,1.25,0),'#3a3d44'],[bx(.09,2.5,.09,.95,1.25,0),'#3a3d44'],[bx(2.2,.74,.08,0,2.35,0),'#24262c']]),vm);s.add(m);const T=sign(o.t,o.c||'#2ec4b6');for(const e of [1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.64),new THREE.MeshBasicMaterial({map:T}));p.position.set(0,2.35,e*.047);p.rotation.y=e>0?0:Math.PI;s.add(p);}g.add(s);}
 scene.add(g);o.g=g;ST.push(o);}
const free=()=>OW()&&!mission&&!player.inside&&!METRO.on&&!cut.active&&!RB&&!W.level&&!busyRespawn&&!panelOpen&&!player.car&&!player.anim;
const near=()=>{if(!ready||player.inside||player.car)return null;for(const s of ST)if(d2(s,ppos)<(s.r||1.7))return s;return null;};
function prompt(){if(on)return M.pr?M.pr():'';const s=near();return s&&OW()&&!mission?(W.level?'Сначала оторвись от полиции':'F — '+s.p):'';}
function act(){if(on)return true;const s=near();if(!s||!OW()||mission)return false;if(!free()){if(W.level)toast('Сначала оторвись от полиции');return true;}if(s.cost){if(player.money<s.cost){toast('Нужно $'+s.cost);return true;}give(-s.cost);}s.go(s);return true;}
function key(c){if(!on)return false;if(c==='KeyE')ask();else if(M.key)M.key(c);return true;}
// ---------- камера: у каждой забавы своя
function cam(){if(!on||!M.cam)return false;const r=M.cam();if(!r)return false;const k=camNew||r.k===0?1:1-Math.exp(-dt*(r.k||9));camNew=0;camP.lerp(r.p,k);camL.lerp(r.l,k);camera.position.copy(camP);camera.fov+=((r.f||60)-camera.fov)*(k===1?1:Math.min(1,dt*5));camera.updateProjectionMatrix();camera.lookAt(camL);return true;}
const orbit=(P,h,d,ph)=>{const y=player.yaw,p=player.pitch+(ph||0);return {p:V(P.x-Math.sin(y)*Math.cos(p)*d,P.y+h+Math.sin(p)*d,P.z-Math.cos(y)*Math.cos(p)*d),l:V(P.x+Math.sin(y)*2,P.y+h,P.z+Math.cos(y)*2)};};
function play(){if(M.hp==null)M.hp=player.hp;if(busyRespawn||cut.active||!M.wl&&(player.hp<M.hp-.5||W.level)){quit();return;}const h=hold();M.t=(M.t||0)+dt;player.t+=dt;M.play(h,h&&!a0,!h&&a0);a0=h;}
const stance=(talk)=>{animHuman(player.g,0,player.t,false,!!talk);player.g.userData.gun.visible=false;};
const armsTo=(a,b)=>{const u=player.g.userData;ANM.reach(u,'L',a,V(-.8,-1,-.3),.5);ANM.reach(u,'R',b,V(.8,-1,-.3),-.5);ANM.pivots(u);};
function result(t,s,m){if(m>0){give(m);sfx.cash();}toast(t+(m>0?` · +$${m}`:''));if(s)toast(s);quit();}

// ---------- 1. колесо обозрения
function wheelGo(){begin('wheel',{pr:()=>'',play(){const w=LAX.wheel;info('Колесо обозрения','Крути камеру и смотри на город');if(M.wait||!M.c)return;const P=M.c.getWorldPosition(M.v);ppos.set(P.x,P.y-2.02,P.z);player.g.rotation.y=Math.PI/2;sitPose(player.g,0,false);player.g.visible=false;
   const a=w.rotation.x-M.a0;if(!M.top&&a>Math.PI){M.top=1;toast('Самый верх! Видно весь город');sfx.ok();}if(a>6.2&&!M.fin){M.fin=1;fadeTo(()=>{if(on==='wheel'){quit();best('wheel',1);toast('Приехали! Хорошего дня');}});}},
  cam(){if(!M.c||!M.v.y)return null;const y=player.yaw,p=player.pitch-.18,e=V(M.v.x,M.v.y-.98,M.v.z);return {p:e,l:V(e.x+Math.sin(y)*Math.cos(p),e.y-Math.sin(p),e.z+Math.cos(y)*Math.cos(p)),f:68,k:0};},v:V(0,0,0),end(){LAX.ws=.1;player.g.visible=true;ppos.set(504.5,3.4,PZ+7);player.g.rotation.y=0;player.yaw=Math.PI*.75;}});
 fadeTo(()=>{if(on!=='wheel')return;let b=null,y=1e9;const v=V(0,0,0);LAX.wheel.updateMatrixWorld(true);for(const c of LAX.cabs){c.getWorldPosition(v);if(v.y<y){y=v.y;b=c;}}M.c=b;M.wait=0;M.a0=LAX.wheel.rotation.x;LAX.ws=.17;player.yaw=Math.PI/2-.55;player.pitch=.12;camNew=1;});}

// ---------- 2. гонка на великах
const bikeG={};function mkBike(col){const g=new THREE.Group();const k='f'+col;if(!bikeG[k]){const t=(a,b,r,c)=>[tube(a,b,r,r,10),c],D='#23262b',S='#c9ced4';
  bikeG[k]=mg([t([0,.3,-.02],[0,.8,-.16],.018,col),t([0,.3,-.02],[0,.76,.42],.021,col),t([0,.74,-.14],[0,.82,.4],.017,col),t([0,.3,-.02],[.05,.34,-.5],.01,col),t([0,.3,-.02],[-.05,.34,-.5],.01,col),t([0,.74,-.15],[.05,.34,-.5],.009,col),t([0,.74,-.15],[-.05,.34,-.5],.009,col),t([0,.68,.44],[0,.92,.38],.022,col),t([.045,.34,.56],[.04,.7,.43],.012,S),t([-.045,.34,.56],[-.04,.7,.43],.012,S),t([-.05,.7,.435],[.05,.7,.435],.014,S),t([0,.9,.38],[0,.98,.42],.014,D),t([-.25,.98,.4],[.25,.98,.4],.012,D),t([-.27,.98,.38],[-.17,.98,.4],.018,'#111'),t([.17,.98,.4],[.27,.98,.38],.018,'#111'),t([0,.8,-.16],[0,.9,-.19],.012,S),[ell(.075,.035,.13,0,.92,-.2,14,8),'#17181b'],[tube([.055,.3,-.02],[.07,.3,-.02],.085,.085,22),D],[tube([.05,.34,-.5],[.065,.34,-.5],.045,.045,16),S],t([.06,.383,-.02],[.06,.383,-.5],.005,'#2b2e33'),t([.06,.217,-.02],[.06,.297,-.5],.005,'#2b2e33')]);}
 g.add(mesh(bikeG[k]));g.userData.w=[];const wh=bikeG.w||(bikeG.w=(()=>{const L=[[new THREE.TorusGeometry(.32,.021,8,34).rotateY(Math.PI/2),'#17181b'],[new THREE.TorusGeometry(.295,.011,6,34).rotateY(Math.PI/2),'#c9ced4'],[tube([-.04,0,0],[.04,0,0],.02,.02,10),'#8b9198']];for(let i=0;i<14;i++){const a=i/14*6.283;L.push([tube([i%2?.02:-.02,0,0],[0,Math.cos(a)*.29,Math.sin(a)*.29],.0025,.0025,4),'#dfe3e7']);}return mg(L);})());
 for(const z of [.56,-.5]){const w=mesh(wh);w.position.set(0,.342,z);g.add(w);g.userData.w.push(w);}const c=new THREE.Group();c.position.set(0,.3,-.02);const q=bikeG.c||(bikeG.c=mg([[tube([-.075,0,0],[-.075,-.165,0],.009,.009,6),'#8b9198'],[tube([.075,0,0],[.075,.165,0],.009,.009,6),'#8b9198'],[bx(.08,.018,.07,-.125,-.165,0),'#17181b'],[bx(.08,.018,.07,.125,.165,0),'#17181b']]));c.add(mesh(q));g.add(c);g.userData.c=c;scene.add(g);return g;}
// ph = угол педалей; таз на седле, ноги идут за педалями
function rideBike(g,b,ph,lean,hard){const u=g.userData,hip=.96,dy=hip-u.hipY,P=[Math.sin(ph)*.165,Math.cos(ph)*.165];seatPose(g,{dy,lean:.5+(hard?.12:0),kn:.12,pitch:.1,el:.5,tw:.6,hand:[.21,1.02-hip,.63],foot:[.12,.4-hip,.2]});const ha=u.hipY-u.l1-u.l2;legTo(u,'L',-.115,.32+ha-dy-P[1]+.02,.2-P[0],-.1,.12);legTo(u,'R',.115,.32+ha-dy+P[1]+.02,.2+P[0],.1,.12);u.root.position.z-=.2;u.headG.rotation.x=-.42;u.key='bike';u.inT=.2;ANM.pivots(u);b.position.copy(g.position);b.rotation.set(0,g.rotation.y,g.rotation.z,'YXZ');b.userData.c.rotation.x=ph;for(const w of b.userData.w)w.rotation.x=ph*2.6;}
const BL=[0];for(let i=1;i<BK.length;i++)BL.push(BL[i-1]+Math.hypot(BK[i][0]-BK[i-1][0],BK[i][1]-BK[i-1][1]));
function bikeAt(s,l,o){let i=1;while(i<BL.length-1&&BL[i]<s)i++;const a=BK[i-1],b=BK[i],d=BL[i]-BL[i-1]||1,t=clamp((s-BL[i-1])/d,0,1),n=BK[Math.min(i+1,BK.length-1)],p=BK[Math.max(i-2,0)],h0=Math.atan2(b[0]-p[0],b[1]-p[1]),h1=Math.atan2(n[0]-a[0],n[1]-a[1]);o.h=h0+wrapA(h1-h0)*t;o.x=a[0]+(b[0]-a[0])*t+Math.cos(o.h)*l;o.z=a[1]+(b[1]-a[1])*t-Math.sin(o.h)*l;return o;}
let BS=0,BE=0;function raceGo(){const L=[],act=[],tmp=[],N=['Рита','Кеша','Болт','Соня'],C=['#e63946','#2a9d8f','#f4a261','#8338ec'],O=[{m:'ftee',shirt:'#e63946',hat:'#fff'},{m:'tee',shirt:'#2a9d8f',hat:'#222'},{m:'tee',shirt:'#f4a261',hat:'#1d3557'},{m:'ftee',shirt:'#8338ec',hat:'#ffd166'}],o={};
 for(let i=0;i<4;i++){const p=actor(O[i],0,0),b=mkBike(C[i]);p.fn=()=>{};p.folk={k:'gag',safe:1};act.push(p);tmp.push(b);L.push({p,b,s:BS+1.6*(i%2)+1.6,l:-1.5+i,v:0,ph:i,k:.93+i*.035,n:N[i],w:i*1.7});}
 const b=mkBike('#ff7b00');tmp.push(b);const Me={s:BS,l:0,v:0,ph:0,e:1,n:'Макс'};
 const drawR=(R,g,bb,hard)=>{bikeAt(R.s,R.l,o);g.position.set(o.x,footY(o.x,o.z)+.01,o.z);R.ry=o.h;g.rotation.y=o.h+(R.y||0);g.rotation.z=-(R.y||0)*.6;rideBike(g,bb,R.ph,0,hard);};
 begin('race',{act,tmp,n:3.6,key:null,pr:()=>M.n>0?'':(isTouch?'Держи кнопку — рывок':'Держи F — рывок, A и D — объезжать'),play(h){const D=BE-BS;if(M.n>0){const q=Math.ceil(M.n-.6);M.n-=dt;const r=Math.ceil(M.n-.6);if(r!==q&&r>=0)beep(r?600:1100,.18,'square',.05);info('Гонка велосипедистов',M.n>.6?'Старт через '+Math.ceil(M.n-.6):'Поехали!');for(const R of L)drawR(R,R.p.g,R.b);drawR(Me,player.g,b);return;}
   const sp=h&&Me.e>.02&&!M.tired;Me.e=clamp(Me.e+(sp?-dt/4.2:dt/7),0,1);if(Me.e<=.02)M.tired=1;if(Me.e>.3)M.tired=0;let want=sp?13.7:9.9;for(const R of L){const ds=R.s-Me.s;if(ds>1&&ds<6&&Math.abs(R.l-Me.l)<.7){want+=.9;M.dr=now;}}
   for(const R of L){const ds=R.s-Me.s;if(ds>0&&ds<1.75&&Math.abs(R.l-Me.l)<.55){want=Math.min(want,R.v-1);if(!(M.ht>now)){M.ht=now+1.5;beep(1900,.25,'triangle',.05);if(!(M.hm>now)){M.hm=now+9;toast('Дзынь! Объезжай сбоку');}}}}
   Me.v+=clamp(want-Me.v,-dt*9,dt*4);const x=-st();Me.y=(Me.y||0)+(x*.38-(Me.y||0))*Math.min(1,dt*7);Me.l=clamp(Me.l+x*dt*3.4,-1.9,1.9);Me.s+=Me.v*dt;Me.ph+=Me.v*dt*1.15;
   const gap=Me.s;for(const R of L){R.w+=dt;const c=clamp((gap-R.s)*.028,-.09,.12),w=11*(R.k+c)+Math.sin(R.w*.5)*.7;R.v+=clamp(w-R.v,-dt*5,dt*3.4);R.s+=R.v*dt;R.ph+=R.v*dt*1.15;let t=Math.sin(R.w*.37+R.k*9)*1.3;for(const Q of [Me,...L])if(Q!==R&&Q.s>R.s&&Q.s-R.s<3&&Math.abs(Q.l-R.l)<.8)t=R.l+(Q.l>R.l?-1:1);const d=clamp(t-R.l,-1,1);R.l=clamp(R.l+d*dt*1.3,-1.9,1.9);R.y=(R.y||0)+(d*.16-(R.y||0))*Math.min(1,dt*5);if(R.s>=BE&&!R.fin)R.fin=++M.pl||(M.pl=1);if(R.s<BE+25)drawR(R,R.p.g,R.b,R.v>11.5);}
   drawR(Me,player.g,b,sp);const place=1+L.filter(R=>R.s>Me.s).length;info(`Ты ${place}-й из 5`,`до финиша ${Math.max(0,BE-Me.s)|0} м`);meter(Me.e,0,Me.e);if(Me.s>=BE){const T=M.t-3.6;const mn=[250,140,70,20,10][place-1],r=best('race',Math.round(10000/T));result(place===1?'Победа в гонке!':`Финиш: ${place}-е место`,`Время ${T.toFixed(1)} с`+(r.n?' · новый рекорд':''),mn);}},
  cam(){const P=ppos,h=Me.ry||0,b2=player.yaw=h;return {p:V(P.x-Math.sin(h)*5,P.y+2.5,P.z-Math.cos(h)*5),l:V(P.x+Math.sin(h)*4,P.y+1.1,P.z+Math.cos(h)*4),f:62+Me.v*.6,k:7};},end(){const q=bikeAt(Math.min(Me.s,BL[BL.length-1]),2.8,{});ppos.set(q.x,0,q.z);}});}

// ---------- 3. продавец хот-догов
const ING=['Сосиска','Кетчуп','Горчица','Лук'];function dogGo(s){const c=s.c;for(const S of CITY.SPOTS)if(S.c===c)for(const p of [...S.m])CITY.free(p);c.on=1;const act=[];let q=null,made=[0,0,0,0],ok=0,sum=0,bad=0,left=70,pat=14;const F=(r,f)=>place(c,c.ry,r,f);
 const dec=()=>M.bt.forEach((x,i)=>i<4&&x.d.classList.toggle('on',!!made[i]));
 const say=()=>ING.filter((_,i)=>q.o[i]).join(' + ');
 function next(){const a=c.ry+rnd(-.9,.9),p=actor(randLook(),c.x+Math.sin(a)*9,c.z+Math.cos(a)*9);p.folk={k:'gag',safe:1};act.push(p);q={p,o:[1,Math.random()<.6?1:0,Math.random()<.5?1:0,Math.random()<.45?1:0],s:0,w:0};p.fn=z=>{const T=z.gone?z.gone:F(.1,1.5),d=moveTo(z,T.x,T.z,z.gone?1.6:2.6);if(d<.15&&!z.gone){z.spd=0;z.g.rotation.y+=wrapA(c.ry+Math.PI-z.g.rotation.y)*Math.min(1,dt*8);}animHuman(z.g,z.spd,z.t,false,!z.gone&&d<.2&&Math.sin(now*2)>0);};}
 function give2(){if(!q||!q.s)return;const good=q.o.every((v,i)=>v===made[i]);if(!made[0]){toast('Сначала положи сосиску');return;}if(good){const tip=Math.round(clamp(1-q.w/pat,0,1)*12);ok++;sum+=15+tip;sfx.ok();toast(pick(['Вкуснятина!','То что надо!','Спасибо, шеф!'])+` $${15+tip}`);pat=Math.max(7,pat-.6);}else{bad++;beep(200,.25,'square',.05);toast(pick(['Я такое не заказывал!','Фу, не то!','Эй, это чужой хот-дог!']));}away();}
 function away(){const z=q.p,a=c.ry+rnd(-1,1);z.gone=V(c.x+Math.sin(a)*14,0,c.z+Math.cos(a)*14);q=null;made=[0,0,0,0];dec();M.nx=.7;}
 begin('dog',{act,nx:.4,pr:()=>'',key(k){const i=['Digit1','Digit2','Digit3','Digit4'].indexOf(k);if(i>=0){made[i]=made[i]?0:1;beep(700+i*90,.06,'square',.04);dec();}else if(k==='KeyF')give2();},
  play(){left-=dt;const p=F(0,-.95);ppos.set(p.x,footY(p.x,p.z),p.z);player.g.rotation.y=c.ry;stance();armsTo(V(-.16,player.g.userData.armL.position.y-.32,.42+Math.sin(now*6)*.03),V(.16,player.g.userData.armL.position.y-.32,.42+Math.cos(now*6)*.03));
   if(!q){M.nx-=dt;if(M.nx<=0&&left>4)next();}else{if(!q.s&&d2(q.p.g.position,F(.1,1.5))<.4){q.s=1;beep(880,.1,'sine',.06);}if(q.s){q.w+=dt;if(q.w>pat){bad++;toast('Покупатель устал ждать и ушёл');away();}}}
   {const w=q&&q.s?say():'';if(M.ow!==w)UI.o.textContent=M.ow=w;}info('Хот-доги',`${Math.max(0,left)|0} с · продано ${ok} · $${sum}`);if(q&&q.s)meter(1-q.w/pat,0,1-q.w/pat);else meter(null);if(left<=0&&!q||left<-12){const r=best('dog',ok);result(`Смена окончена: ${ok} хот-догов`,r.n&&ok?'Новый рекорд!':'Рекорд: '+r.b,sum);}},
  cam(){const p=F(1.9,-3.1),l=F(-.25,1.4);return {p:V(p.x,ppos.y+2.25,p.z),l:V(l.x,ppos.y+1.15,l.z),f:62};},end(){c.on=0;const p=F(1.8,1);ppos.set(p.x,0,p.z);}});
 M.bt=[...ING.map((t,i)=>({t:isTouch?t:`${i+1} ${t}`,f:()=>M.key('Digit'+(i+1))})),{t:isTouch?'Отдать':'F Отдать',go:1,f:give2}];btns(M.bt);}

// ---------- 4. баскетбол
let ballM=null;function ball(){if(!ballM)ballM=new THREE.MeshLambertMaterial({map:METRO.kit.cv(256,128,x=>{x.fillStyle='#d9772b';x.fillRect(0,0,256,128);for(let i=0;i<900;i++){x.fillStyle='rgba(90,35,5,.18)';x.fillRect(Math.random()*256,Math.random()*128,1.5,1.5);}x.strokeStyle='#1c120c';x.lineWidth=3;x.beginPath();x.moveTo(0,64);x.lineTo(256,64);for(const q of [0,64,128,192]){x.moveTo(q,0);x.lineTo(q,128);}x.stroke();for(const q of [32,160]){x.beginPath();x.ellipse(q+0,64,26,46,0,0,7);x.stroke();}})});const m=new THREE.Mesh(new THREE.SphereGeometry(.12,20,14),ballM);m.castShadow=true;scene.add(m);return m;}
function hoopGo(s){const H=s.h,HV=V(H.x,3.14,H.z),b=ball(),dir=Math.atan2(H.cx-H.x,H.cz-H.z);let left=45,sc=0,hit=0,sh=0,row=0,pw=0,sp=0,fl=null,k=0;
 const SPT=[[0,4.2],[.55,5],[-.55,5],[.95,5.8],[-.95,5.8],[0,6.8]];const pos=()=>{const [a,d]=SPT[sp%6],q=dir+a;return V(H.x+Math.sin(q)*d,0,H.z+Math.cos(q)*d);};let P=pos();
 const goal=()=>{const d=Math.hypot(P.x-H.x,P.z-H.z);return .42+d*.05;};
 begin('hoop',{tmp:[b],pr:()=>fl?'':'Держи и отпусти в зелёной зоне',play(h,dn,up){left-=dt;ppos.set(P.x,footY(P.x,P.z),P.z);const ry=Math.atan2(H.x-P.x,H.z-P.z);player.g.rotation.y=ry;const g=goal(),w=.055;stance();const u=player.g.userData,ay=u.armL.position.y;
   if(!fl){if(h){k+=dt*1.05;pw=k%2<1?k%2:2-k%2;const e=Math.min(1,k*2);armsTo(V(-.1,ay+.05+.3*e,.36-.08*e),V(.1,ay+.05+.3*e,.36-.08*e));b.position.set(P.x+Math.sin(ry)*.34,ppos.y+ay+.12+.3*e+.02,P.z+Math.cos(ry)*.34);}
     else if(up&&k>.05){const e=(pw-g)/w,D=Math.hypot(H.x-P.x,H.z-P.z)-.3,y0=ppos.y+ay+.62,y=3.14-y0,A=.95,v=Math.sqrt(9.8*D*D/(2*Math.cos(A)**2*(D*Math.tan(A)-y))),er=Math.abs(e)<1?e*.004:e*.021,vv=v*(1+clamp(er,-.14,.14)),sd=Math.abs(e)<1?0:rnd(-.02,.02);fl={v:V(Math.sin(ry+sd)*Math.cos(A)*vv,Math.sin(A)*vv,Math.cos(ry+sd)*Math.cos(A)*vv),t:0};b.position.set(P.x+Math.sin(ry)*.3,y0,P.z+Math.cos(ry)*.3);sh++;k=0;noise(.05,700,.06);}
     else{k=0;pw=0;const bn=Math.abs(Math.sin(M.t*5.2)),X=.3;armsTo(V(-.24,ay-.2,.2),V(.3,ay-.34-.1*(1-bn),.32));b.position.set(P.x+Math.sin(ry)*.42+Math.cos(ry)*-X,ppos.y+.12+bn*.72,P.z+Math.cos(ry)*.42-Math.sin(ry)*-X);if(bn<.12&&!(M.bt>now)){M.bt=now+.3;noise(.05,170,.13);}}}
   else{fl.t+=dt;if(fl.t<.5){const e=1-fl.t*1.2;armsTo(V(-.12,ay+.5*e,.32),V(.1,ay+.55*e,.36));}for(let i=0;i<4;i++){const q=dt/4,p=b.position,y1=p.y;fl.v.y-=9.8*q;p.addScaledVector(fl.v,q);b.rotation.x-=q*7;const dx=p.x-H.x,dz=p.z-H.z,r=Math.hypot(dx,dz);
      if(!fl.ok&&y1>3.14&&p.y<=3.14&&r<.2){fl.ok=1;hit++;row++;const pt=(Math.hypot(P.x-H.x,P.z-H.z)>6?3:2);sc+=pt;noise(.25,3200,.08);sfx.ok();toast(row>2?`Серия ${row}! +${pt}`:pick(['Чисто!','Есть!','В корзине!'])+` +${pt}`);fl.v.x*=.15;fl.v.z*=.15;fl.v.y=-1.5;}
      if(!fl.ok&&Math.abs(p.y-3.14)<.13&&Math.abs(r-.24)<.13){const nx=dx/r*Math.sign(r-.24),nz=dz/r*Math.sign(r-.24),ny=(p.y-3.14)/.13,l=Math.hypot(nx,ny,nz)||1,vn=(fl.v.x*nx+fl.v.y*ny+fl.v.z*nz)/l;if(vn<0){fl.v.x-=1.55*vn*nx/l;fl.v.y-=1.55*vn*ny/l;fl.v.z-=1.55*vn*nz/l;beep(320,.12,'triangle',.07);}}
      const bk=(p.x-H.x)*-Math.sin(dir)+(p.z-H.z)*-Math.cos(dir);if(bk>.23&&bk<.5&&p.y>3&&p.y<4.15&&r<1&&!fl.bb){const f=fl.v.x*-Math.sin(dir)+fl.v.z*-Math.cos(dir);if(f>0){fl.v.x+=1.6*f*Math.sin(dir);fl.v.z+=1.6*f*Math.cos(dir);fl.bb=1;noise(.06,300,.12);}}
      if(p.y<ppos.y+.12&&fl.v.y<0){p.y=ppos.y+.12;fl.v.y*=-.62;fl.v.x*=.8;fl.v.z*=.8;fl.g=(fl.g||0)+1;noise(.05,170,.1);}}
     if(fl.t>2.3||fl.g>1){if(!fl.ok)row=0;else if(row%2===0||row===1){}if(sh%2===0){sp++;P=pos();}fl=null;}}
   info(`Очки: ${sc}`,`${Math.max(0,left)|0} с · попал ${hit} из ${sh}`);meter(fl?null:pw,g-w,g+w);if(left<=0&&!fl){const r=best('hoop',sc);result(`Баскетбол: ${sc} очков`,r.n&&sc?'Новый рекорд!':'Рекорд: '+r.b,sc*5);}},
  cam(){const ry=Math.atan2(H.x-P.x,H.z-P.z),X=1.15;return {p:V(P.x-Math.sin(ry)*3.6-Math.cos(ry)*X,ppos.y+2.35,P.z-Math.cos(ry)*3.6+Math.sin(ry)*X),l:V(P.x+(H.x-P.x)*.62,2.35,P.z+(H.z-P.z)*.62),f:62,k:6};}});}

// ---------- 5. скейтпарк
function skateGo(){const CX=770,CZ=-190,b=FOLK.kit.mkBoard(0),A={g:player.g,folk:{k:'skate',o:b,ph:0},spd:0,t:0,act:null};let x=ppos.x,z=ppos.z,h=-Math.PI/2,v=3,y=0,vy=0,air=0,at=0,rot=0,flip=0,fv=0,flips=0,score=0,combo=0,ct=0,left=75,fall=0,big=0;x=CX+23;z=CZ;y=footY(x,z);
 const gr=(a,c)=>groundY(a,c);
 begin('skate',{tmp:[b],pr:()=>isTouch?'Кнопка — прыжок, в воздухе — переворот доски':'F — прыжок, в воздухе F — флип, A и D — крутиться',play(hd,dn){left-=dt;const s=-st(),f=fw();
   if(fall>0){fall-=dt;v*=1-2*dt;x+=Math.sin(h)*v*dt;z+=Math.cos(h)*v*dt;}else if(!air){h+=s*dt*(2.6-Math.min(1.2,v*.1));const e=.35,g0=gr(x-Math.sin(h)*e,z-Math.cos(h)*e),g1=gr(x+Math.sin(h)*e,z+Math.cos(h)*e),sl=(g1-g0)/(2*e);v+=-9.8*sl/Math.sqrt(1+sl*sl)*dt;if(f>0&&v<7.5)v+=4.6*f*dt;if(f<0)v=Math.max(0,v-9*dt);v*=1-.09*dt;v=clamp(v,-9,12);if(v<-.3){v=-v;h=wrapA(h+Math.PI);}
     const nx=x+Math.sin(h)*v*dt,nz=z+Math.cos(h)*v*dt;if(Math.abs(nx-CX)>24.4||Math.abs(nz-CZ)>14.4){h=wrapA(h+Math.PI);v*=.75;}else{x=nx;z=nz;}const ny=gr(x,z);vy=clamp((ny-y)/Math.max(dt,.004),-9,9);if(M.pv!=null&&M.pv>1.1&&vy<M.pv-1.6&&v>3){air=1;at=0;rot=0;flips=0;vy=M.pv*1.05;}else y=ny;M.pv=vy;
     if(dn&&!air){air=1;at=0;rot=0;flips=0;vy=Math.max(0,vy)*.7+4.3;noise(.07,1500,.1);}}
   else{at+=dt;vy-=9.8*dt;y+=vy*dt;const r=s*dt*5.4;h=wrapA(h);M.sp=(M.sp||0)+r;rot+=r;const nx=x+Math.sin(h)*v*dt,nz=z+Math.cos(h)*v*dt;if(Math.abs(nx-CX)<24.4&&Math.abs(nz-CZ)<14.4){x=nx;z=nz;}else v*=.4;if(dn&&at>.06&&!fv){fv=1;flip=0;}if(fv){flip+=dt*15;if(flip>=6.283){flip=0;fv=0;flips++;}}
     const g=gr(x,z);if(y<=g&&vy<1.5||y<g-.5){y=g;air=0;M.pv=null;const half=Math.round(rot/Math.PI),offs=Math.abs(rot-half*Math.PI);M.sp=0;if(fv&&flip<4.6||offs>1.05){fall=1.25;combo=0;v*=.5;fv=0;flip=0;noise(.2,500,.18);shake=.12;toast(pick(['Ой! Шлёпнулся','Не докрутил!','Бывает. Ещё разок!']));}
       else{fv=0;flip=0;noise(.06,900,.12);let p=Math.round(at*40),N=[];if(Math.abs(half)>0){p+=Math.abs(half)*80;N.push(Math.abs(half)*180+'°');if(half%2)h=h;}if(flips){p+=flips*110;N.push(flips>1?flips+' флипа':'кикфлип');}if(at>1)N.push('высоко');if(p>30||N.length){combo=now-ct<4?combo+1:1;ct=now;p*=Math.min(5,combo);score+=p;if(N.length)toast(`${N.join(' + ')} +${p}`+(combo>1?` · x${Math.min(5,combo)}`:''));}}}}
   ppos.set(x,y,z);const G=player.g;A.spd=Math.max(.6,Math.abs(v));A.t=player.t;const tw=air?rot:0;G.rotation.y=h+tw;if(fall>0){G.userData.lift.rotation.y=0;const q=fall>.75?(1.25-fall)/.5:fall>.4?1:fall/.4;stance();G.rotation.x=Math.min(1,q)*1.35;G.position.y=y+.12*q;b.position.set(x-Math.sin(h)*.9,y,z-Math.cos(h)*.9);b.rotation.set(0,h+.7,0);}
   else{G.rotation.x=0;if(v<5&&fw()>0&&!air)A.folk.ph%=3.1;else if((A.folk.ph%14)<3.2)A.folk.ph+=3.2;FOLK.anim(A);const e=.3,sl=air?-vy*.03:Math.atan2(gr(x+Math.sin(h)*e,z+Math.cos(h)*e)-gr(x-Math.sin(h)*e,z-Math.cos(h)*e),2*e);b.position.set(x,y+(fv?.12:0),z);b.rotation.set(-clamp(sl,-1,1),h+tw,flip,'YXZ');const u=G.userData;if(air){u.legL.rotation.x-=.35;u.kneeL.rotation.x+=.7;u.legR.rotation.x-=.35;u.kneeR.rotation.x+=.7;u.armL.rotation.z-=.4;u.armR.rotation.z+=.4;ANM.pivots(u);}ppos.y=y+.125+(fv?.22:0);if(!air&&v>1&&now>(M.nt||0)){M.nt=now+.12;noise(.1,420,Math.min(.05,v*.006));}}
   info(`Очки: ${score}`,`${Math.max(0,left)|0} с`+(combo>1&&now-ct<4?` · комбо x${Math.min(5,combo)}`:''));if(left<=0&&!air){const r=best('skate',score);result(`Скейтпарк: ${score} очков`,r.n&&score?'Новый рекорд!':'Рекорд: '+r.b,Math.min(400,Math.round(score/12)));}},
  cam(){const d=4.6;const m=now-(player.mouseT||-9)<1.2;if(!m)player.yaw+=wrapA(h-player.yaw)*Math.min(1,dt*2.6);const Y=player.yaw,cy=Math.max(y+2.1,groundY(x-Math.sin(Y)*d,z-Math.cos(Y)*d)+1);return {p:V(x-Math.sin(Y)*d,cy,z-Math.cos(Y)*d),l:V(x+Math.sin(Y)*1.5,y+.85,z+Math.cos(Y)*1.5),f:64,k:10};},end(){ppos.set(CX+26.5,0,CZ);}});player.yaw=h;}

// ---------- 6. рыбалка
const FISH=[['Бычок',.2,.6,12,'#8a7a55',30],['Скумбрия',.4,1.2,22,'#3f7f8f',26],['Камбала',.8,3,26,'#a58a5c',16],['Морской окунь',1.2,5,32,'#c8553d',14],['Барракуда',3,9,34,'#9fb4bd',7],['Маленькая акула',9,22,30,'#6f7f8a',3],['Старый ботинок',.5,.5,2,'#5a3d2b',7],['Сундучок с монетами',4,4,125,'#a9761f',2]];
function fishM(f){const g=new THREE.Group();if(f[0].includes('ботинок')){g.add(mesh(mg([[bx(.1,.2,.12,0,.1,-.06),f[4]],[bx(.1,.09,.26,0,.03,.03),f[4]],[bx(.11,.02,.28,0,-.02,.03),'#1a1412']])));return g;}if(f[0].includes('Сундучок')){g.add(mesh(mg([[bx(.34,.18,.22,0,0,0),f[4]],[tube([-.17,.09,0],[.17,.09,0],.11,.11,14),f[4]],[bx(.05,.1,.02,0,.05,.12),'#ffd166']])));return g;}
 const L=.16+Math.cbrt(f.kg)*.13,c=f[4];const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-L*.8, 0,L*.42,-L*1.35, 0,-L*.42,-L*1.35],3));t.setIndex([0,1,2,0,2,1]);t.computeVertexNormals();const fn=new THREE.BufferGeometry();fn.setAttribute('position',new THREE.Float32BufferAttribute([0,L*.3,L*.3, 0,L*.62,-L*.1, 0,L*.28,-L*.3],3));fn.setIndex([0,1,2,0,2,1]);fn.computeVertexNormals();
 g.add(mesh(mg([[ell(L*.24,L*.36,L,0,0,0,18,12),(x,y)=>y<-L*.08?'#e9e6da':c],[t,c],[fn,c],[ell(L*.05,L*.05,L*.05,L*.17,L*.08,L*.68,8,6),'#111'],[ell(L*.05,L*.05,L*.05,-L*.17,L*.08,L*.68,8,6),'#111']]),vm2));return g;}
function rodM(){const g=new THREE.Group();g.add(mesh(mg([[tube([0,0,-.25],[0,0,.15],.017,.017,8),'#24262c'],[tube([0,0,.15],[0,0,2.3],.012,.004,8),'#b3202c'],[tube([-.03,-.05,.12],[.03,-.05,.12],.035,.035,12),'#c9ced4']])));scene.add(g);return g;}
function fishGo(s){const X=s.x,Z=s.z-.6,Y=footY(s.x,s.z),WY=-.72,rod=rodM(),bob=mesh(mg([[ell(.075,.05,.075,0,.03,0,12,8),'#e63946'],[ell(.075,.05,.075,0,-.01,0,12,8),'#fff'],[bx(.012,.14,.012,0,.1,0),'#ffd166']]));scene.add(bob);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(33),3));const ln=new THREE.Line(lg,new THREE.LineBasicMaterial({color:'#f1f1f1'}));ln.frustumCulled=false;scene.add(ln);let S='aim',pw=0,k=0,T=0,D=0,ten=.3,f=null,show=null,n=0,sum=0;const tip=V(0,0,0),B=V(0,0,0),F0=V(0,0,0),ry=Math.PI;
 const pickF=()=>{const w=FISH.reduce((a,b)=>a+b[5],0);let r=Math.random()*w,q=FISH[0];for(const e of FISH)if((r-=e[5])<0){q=e;break;}const o=[...q];o.kg=+(rnd(q[1],q[2])).toFixed(1);return o;};
 begin('fish',{tmp:[rod,bob,ln],pr:()=>({aim:'Держи F и отпусти, чтобы забросить',wait:'Жди, пока поплавок нырнёт',bite:'F — ПОДСЕКАЙ!',reel:'Держи F — крутить катушку, отпускай на красном'})[S]||'',play(h,dn,up){ppos.set(X,Y,Z);player.g.rotation.y=ry;stance();T+=dt;const u=player.g.userData,ay=u.armL.position.y;let tilt=.5;
   if(S==='aim'){if(h){k+=dt;pw=k%2<1?k%2:2-k%2;tilt=.5+pw*.7;meter(pw,.7,.95);}else if(up&&k>.08){S='fly';T=0;k=0;F0.copy(tip);D=6+pw*15+(pw>.7&&pw<.95?4:0);noise(.25,2400,.07);}else meter(null);}
   if(S==='fly'){tilt=T<.15?1.1:.1;const q=Math.min(1,T/.9);B.set(X+Math.sin(ry)*(1.6+(D-1.6)*q),F0.y+(WY-F0.y)*q+Math.sin(q*Math.PI)*2.4,Z+Math.cos(ry)*(1.6+(D-1.6)*q));meter(null);if(q>=1){S='wait';T=0;M.w=rnd(2.5,8)*(D>20?.75:1);noise(.18,900,.1);for(let i=0;i<5;i++)puff(B.x+rnd(-.2,.2),WY+.1,B.z+rnd(-.2,.2),'#dff6ff',.18,.6,.9,.6);}}
   if(S==='wait'){B.y=WY+Math.sin(now*2)*.03;if(dn){S='aim';k=0;toast('Рано! Забрось ещё раз');}else if(T>M.w){S='bite';T=0;f=pickF();beep(1200,.12,'square',.06);noise(.15,800,.1);}else if(T>M.w-1.2&&Math.sin(T*18)>.8)B.y-=.05;}
   else if(S==='bite'){B.y=WY-.16+Math.sin(now*22)*.06;if(dn){S='reel';T=0;ten=.35;sfx.ok();}else if(T>1.25){S='wait';T=0;M.w=rnd(3,8);toast('Сорвалась! Жди следующую');}}
   else if(S==='reel'){const pull=clamp(.35+f.kg*.045,.35,1.15)*(1+.75*Math.max(0,Math.sin(T*1.7+f.kg)));ten+=(h?.55*pull+.18:-.62)*dt;D-=(h?2.9/(1+f.kg*.05):-.8*pull)*dt;tilt=.45+ten*.45;B.set(X+Math.sin(T*2.1)*Math.min(1.5,D*.1),WY-.1+Math.sin(now*14)*.05,Z+Math.cos(ry)*D);meter(ten,.15,.78);if(h&&now>(M.ck||0)){M.ck=now+.07;beep(1500,.015,'square',.02);}
     if(ten>=1){S='aim';k=0;f=null;toast('Леска лопнула! Отпускай на красном');beep(180,.3,'sawtooth',.06);}else if(ten<=-.45||D>28){S='aim';k=0;f=null;toast('Ушла! Крути активнее');}else if(D<2.2){S='show';T=0;show=fishM(f);scene.add(show);M.tmp.push(show);const pr=Math.max(1,Math.round(f[0].includes('ботинок')?2:f[0].includes('Сундучок')?500:f[3]*(.6+f.kg*.75)));f.pr=pr;n++;sum+=pr;give(pr);sfx.cash();const kg=f[0].includes('ботинок')||f[0].includes('Сундучок')?'':` ${f.kg} кг`;const r=kg?best('fish',f.kg):{n:0};toast(`${f[0]}${kg} · +$${pr}`+(r.n?' · рекорд!':''));meter(null);}}
   else if(S==='show'){tilt=.95;show.position.set(X,Y+ay+u.hipY*0+.02,Z+Math.cos(ry)*.62);show.rotation.set(-Math.PI/2+.0,Math.sin(T*2)*.5,Math.sin(T*11)*.12*Math.max(0,1-T*.4));B.copy(show.position).y+=.25;if(T>2.4){scene.remove(show);show=null;S='aim';k=0;f=null;}}
   const hy=ay-.3;armsTo(V(-.06,hy+.06,.44),V(.1,hy-.04,.3));rod.position.set(X-.02,Y+hy+.05,Z+Math.cos(ry)*.36);rod.rotation.set(-tilt,ry,0,'YXZ');rod.updateMatrixWorld();tip.set(0,0,2.3).applyMatrix4(rod.matrixWorld);const wet=S!=='aim';bob.visible=wet&&S!=='show';if(!wet){B.copy(tip);B.y-=.5;bob.visible=true;}bob.position.copy(B);const a=lg.attributes.position,sag=S==='wait'||S==='fly'?1.1:.12;for(let i=0;i<=10;i++){const q=i/10;a.setXYZ(i,tip.x+(B.x-tip.x)*q,tip.y+(B.y-tip.y)*q-Math.sin(q*Math.PI)*(wet?sag:.02),tip.z+(B.z-tip.z)*q);}a.needsUpdate=true;
   info(S==='reel'?`${D.toFixed(0)} м до причала`:'Рыбалка',n?`поймал ${n} · $${sum}`:'лови с пирса, рыба сразу продаётся');},
  cam(){return S==='show'?{p:V(X+1.3,Y+1.75,Z-2.5),l:V(X,Y+1.25,Z),f:52,k:5}:{p:V(X+1.5,Y+2.7,Z+3.1),l:V(X-.6,Y-.4,Z-7),f:62,k:5};},end(){ppos.set(s.x,0,s.z+.5);}});}

// ---------- 7. тир
let TG=null;const TX=724,TZ=-461.2;function buildTir(){const y=LAX.pierY(TX),g=new THREE.Group();g.position.set(TX,y,TZ);const W2=3.6,R='#8c1c3f',L=[[bx(W2*2,3.2,.14,0,1.6,1.4),'#1d3557'],[bx(.14,3.2,4.4,-W2,1.6,-.8),R],[bx(.14,3.2,4.4,W2,1.6,-.8),R],[bx(W2*2+.4,.14,4.8,0,3.25,-.8),R],[bx(W2*2,1,.4,0,.5,-3),'#6b3a22'],[bx(W2*2+.1,.07,.6,0,1.03,-3),'#d9a441']];for(const [h,z] of [[.95,.3],[1.65,.7],[2.35,1.1]])L.push([bx(W2*2-.2,.16,.1,0,h,z-.09),'#d9a441']);for(let i=0;i<9;i++)L.push([bx(.8,.42,.05,-3.2+i*.8,3.05,-3.2),i%2?'#fff8e8':'#e63946']);const m=mesh(mg(L));m.receiveShadow=true;g.add(m);
  const tx=METRO.kit.cv(256,256,x=>{const C=['#fff','#e63946','#fff','#e63946','#ffd166'];C.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(128,128,126-i*25,0,7);x.fill();});});TG={g,t:[]};const duck=c=>mg([[ell(.19,.14,.05,0,.02,0,16,10),c],[ell(.095,.095,.05,.15,.18,0,12,8),c],[bx(.1,.035,.05,.27,.17,0),'#f77f00'],[ell(.015,.015,.012,.18,.2,-.05,6,5),'#111'],[ell(.1,.065,.055,-.05,.04,-.008,10,8),'#e0a100']]);
  for(let r=0;r<3;r++)for(let i=0;i<5;i++){const o=r===2?new THREE.Mesh(new THREE.CircleGeometry(.2,28).rotateY(Math.PI),new THREE.MeshBasicMaterial({map:tx})):mesh(bikeG['d'+r]||(bikeG['d'+r]=duck(r?'#ffd60a':'#4cc9f0')));const q={o,r,i,d:0,rad:r===2?.2:.2,p:[10,15,25][r]};o.position.y=[1.18,1.88,2.62][r];o.position.z=[.3,.7,1.1][r]-.12;g.add(o);TG.t.push(q);}
  scene.add(g);solidBox(TX,TZ+1.4,W2*2,.3);solidBox(TX-W2,TZ-.8,.3,4.4);solidBox(TX+W2,TZ-.8,.3,4.4);solidBox(TX,TZ-3,W2*2,.6);}
function tirMove(){if(!TG)return;const vis=d2({x:TX,z:TZ},WP)<90;TG.g.visible=vis;if(!vis)return;const sp=on==='tir'?1:.45;for(const q of TG.t){const s=q.r%2?-1:1,w=6.6;let x=((q.i*w/5+now*(.55+q.r*.28)*sp*s)%w+w)%w-w/2;q.o.position.x=x;if(q.r<2)q.o.scale.x=-s;if(q.d>0){q.d-=dt;q.o.rotation.x=Math.min(1.5,q.o.rotation.x+dt*12);}else q.o.rotation.x=Math.max(0,q.o.rotation.x-dt*6);}}
function tirGo(s){let left=35,sc=0,sh=0,hit=0,cd=0;const E=V(TX,LAX.pierY(TX)+1.62,TZ-3.75),yaw=0,g=GUNI&&null;player.yaw=0;player.pitch=.12;begin('tir',{pr:()=>isTouch?'Веди пальцем и стреляй':'Целься мышкой, стреляй кликом или F',play(h,dn){left-=dt;cd-=dt;ppos.set(TX,LAX.pierY(TX),TZ-4.1);player.g.rotation.y=player.yaw;player.g.visible=false;player.yaw=clamp(wrapA(player.yaw)-st()*dt*1.1,-.75,.75);player.pitch=clamp(player.pitch-fw()*dt*.8,-.25,.6);UI.c.style.display='block';
   if(h&&cd<=0){cd=.28;sh++;M.kick=.03;noise(.09,2600,.13);beep(170,.06,'square',.05);const p=player.pitch-.18,d=V(Math.sin(player.yaw)*Math.cos(p),-Math.sin(p),Math.cos(player.yaw)*Math.cos(p));let b=null,bz=9;for(const q of TG.t){if(q.d>0)continue;const w=q.o.getWorldPosition(V(0,0,0)),t=(w.z-E.z)/d.z,ex=E.x+d.x*t-w.x,ey=E.y+d.y*t-w.y-(q.r<2?.06:0);if(t>0&&Math.hypot(ex,ey)<q.rad+(isTouch?.09:.05)&&t<bz){bz=t;b=q;}}if(b){b.d=2.2;sc+=b.p;hit++;beep(1500,.12,'triangle',.08);toast('+'+b.p);}}M.kick=(M.kick||0)*Math.exp(-dt*12);
   info(`Очки: ${sc}`,`${Math.max(0,left)|0} с · попал ${hit} из ${sh}`);if(left<=0){const r=best('tir',sc);result(`Тир: ${sc} очков`,sc>=300?'Меткий глаз! Приз твой':r.n&&sc?'Новый рекорд!':'Рекорд: '+r.b,Math.round(sc*.4)+(sc>=300?100:0));}},
  cam(){const p=player.pitch-.18-(M.kick||0),l=V(E.x+Math.sin(player.yaw)*Math.cos(p),E.y-Math.sin(p),E.z+Math.cos(player.yaw)*Math.cos(p));return {p:E,l,f:52,k:0};},end(){player.g.visible=true;ppos.set(s.x,0,s.z);}});}

// ---------- расставить по городу
function build(){ready=true;mkUI();buildTir();stand({k:'wheel',x:504.5,z:PZ+7.4,sx:507.4,sz:PZ+7.8,t:'КОЛЕСО $10',c:'#7b2ff7',p:'прокатиться на колесе обозрения ($10)',cost:10,go:wheelGo});
 let bi=0;for(let i=0;i<BK.length;i++)if(BK[i][1]>70){bi=i;break;}const R=BK.slice(0,bi+1).reverse();BK.length=0;BK.push(...R);BL.length=0;BL.push(0);for(let i=1;i<BK.length;i++)BL.push(BL[i-1]+Math.hypot(BK[i][0]-BK[i-1][0],BK[i][1]-BK[i-1][1]));BS=6;for(let i=0;i<BK.length;i++)if(BK[i][1]>-440)BE=BL[i];const q=bikeAt(BS,3.6,{}),q2=bikeAt(BS+2,5,{});stand({k:'race',x:q.x,z:q.z,sx:q2.x,sz:q2.z,ry:q.h,t:'ГОНКА НА ВЕЛИКАХ',c:'#ff7b00',p:'участвовать в гонке на великах',go:raceGo});
 {const f=bikeAt(BE,0,{}),g=new THREE.Group();g.position.set(f.x,footY(f.x,f.z),f.z);g.rotation.y=f.h+Math.PI;const T=sign('ФИНИШ','#16161d');g.add(mesh(mg([[bx(.12,3.4,.12,-2.8,1.7,0),'#e9ecef'],[bx(.12,3.4,.12,2.8,1.7,0),'#e9ecef'],[bx(5.7,.9,.08,0,3.3,0),'#16161d']])));for(const e of [1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(2.7,.84),new THREE.MeshBasicMaterial({map:T}));p.position.set(0,3.3,e*.05);p.rotation.y=e>0?0:Math.PI;g.add(p);}scene.add(g);}
 for(const c of CITY.CARTS){const p=place(c,c.ry,1.9,.2);stand({k:'dog',c,x:p.x,z:p.z,r:1.3,p:'поработать: продавать хот-доги',go:dogGo});}
 const H=LAX.hoops.filter(h=>Math.abs(h.cz+84)<14).sort((a,b)=>a.x-b.x)[0]||LAX.hoops[0];if(H){const d=Math.atan2(H.cx-H.x,H.cz-H.z),p=place(H,d,3.4,6);const s=place(H,d,6.2,7);stand({k:'hoop',h:H,x:p.x,z:p.z,sx:s.x,sz:s.z,ry:d+Math.PI/2,t:'БАСКЕТБОЛ',c:'#2f6690',p:'бросать мяч в корзину',go:hoopGo});}
 stand({k:'skate',x:796.6,z:-190,sx:797.2,sz:-184,ry:Math.PI/2,t:'СКЕЙТПАРК',c:'#8338ec',p:'кататься на скейте',go:skateGo});stand({k:'fish',x:468,z:PZ-10.6,sx:465,sz:PZ-10.9,t:'РЫБАЛКА',c:'#118ab2',p:'ловить рыбу',go:fishGo});stand({k:'tir',x:TX,z:TZ-4.6,sx:TX+5.2,sz:TZ-3.6,ry:Math.PI,t:'ТИР $5',c:'#e63946',p:'пострелять в тире ($5)',cost:5,go:tirGo});}
let ot=0;function upd(){if(!ready&&CITY.CARTS.length)build();if(!ready)return;tirMove();if(on&&(player.car||player.inside&&!M.wait&&!M.in))quit();ot-=dt;if(ot<=0){ot=.4;const v=OW()&&!mission;for(const s of ST)s.g.visible=d2(s,WP)<120&&v&&!on;}}
const marks=()=>OW()&&!mission?ST.filter(s=>!['coast','kart','caro','claw'].includes(s.k)):[];
return{get UI(){return UI},begin,info,meter,btns,get on(){return on},get M(){return M},ST,near,prompt,act,key,cam,play,upd,quit,marks,bikeAt,mkBike,rideBike,FISH};})();
// ===== тело Макса: сила, выносливость, скорость, еда, сон, время суток и качалка =====
const FIT=(()=>{const V=(x,y,z)=>new V3(x,y,z),{mg,ell,tube,vm}=CITY.kit,bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
const mesh=(g,m)=>{const o=new THREE.Mesh(g,m||vm);o.castShadow=true;o.receiveShadow=true;return o;};
// fat жир, mus мышцы, car бег, tr тренировка за день, pr белок, kc калории, bn сожжено, full сытость, no ночей без сна, hr час, day день, aw часов без сна, lz дней без тренировки
const D0={fat:.5,mus:.12,car:.1,tr:0,pr:0,kc:0,bn:0,full:20,no:0,hr:9,day:1,aw:0,lz:0,nt:0,hi:0},F=Object.assign({},D0);let st=1,tired=false,e=1,ready=false;
const NEED=100,HOUR=30;
const slp=()=>Math.max(.5,1-.1*F.no),over=()=>Math.max(0,F.fat-.2);
const str=()=>clamp((.3+.7*F.mus)*slp(),0,1),end=()=>clamp((.5+.5*F.car-.35*over())*slp(),.1,1),spd=()=>clamp((.62-.35*over()+.35*F.car+.08*F.mus)*slp(),.1,1);
const hit=()=>.75+.65*str(),pc=v=>Math.round(v*100)+'%';
function run(){return tired?.76:.75+.45*spd();}
// ---------- фигура: живот, руки, грудь и плечи меняются прямо в сетке модели
const SRC=new WeakMap(),INF=new WeakMap();let shF=-1,shM=-1;const last={};
function info(g,u){let q=INF.get(g);if(q)return q;const BN=window.BLPPL.BONES,P=g.attributes.position,n=P.count,I=g.attributes.skinIndex,W=g.attributes.skinWeight,gr=BN.map(b=>/^(torso|hip|waistH)$/.test(b)?0:/^arm/.test(b)?1:/^elb/.test(b)?2:/^leg/.test(b)?3:/^knee/.test(b)?4:/^neck/.test(b)?5:b==='head'?6:7),w=new Float32Array(n*8);
 for(let i=0;i<n;i++)for(let k=0;k<4;k++)w[i*8+gr[I.array[i*4+k]]]+=W.array[i*4+k]/255;
 const bp=k=>V(0,0,0).setFromMatrixPosition(u.sk.boneInverses[BN.indexOf(k)].clone().invert()),J={};for(const s of 'LR')J[s]={a:bp('arm'+s),e:bp('elb'+s),h:bp('leg'+s),k:bp('knee'+s),f:bp('foot'+s),w:bp('fin'+s)};
 const M=new Map(),id=new Int32Array(n);let c=0;for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*2e3)+'_'+Math.round(P.getY(i)*2e3)+'_'+Math.round(P.getZ(i)*2e3);let v=M.get(k);if(v==null)M.set(k,v=c++);id[i]=v;}
 q={w,J,id,c,base:wn(P.array,g.index.array,id,c)};INF.set(g,q);return q;}
function wn(P,X,id,c){const N=new Float32Array(c*3);for(let i=0;i<X.length;i+=3){const a=X[i]*3,b=X[i+1]*3,d=X[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[a],vy=P[d+1]-P[a+1],vz=P[d+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of [X[i],X[i+1],X[i+2]]){const j=id[k]*3;N[j]+=x;N[j+1]+=y;N[j+2]+=z;}}for(let i=0;i<c*3;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}return N;}
const bell=(x,c,s)=>Math.exp(-(x-c)*(x-c)/(s*s));
function morph(m,u,f,k){let b=SRC.get(m.geometry)||m.geometry,g=last[b.uuid];const q=info(b,u),P=b.attributes.position,n=P.count;
 if(!g){g=new THREE.BufferGeometry();for(const a in b.attributes)g.attributes[a]=b.attributes[a];g.setAttribute('position',P.clone());g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(b.attributes.normal.array),3));g.setIndex(b.index);g.groups=b.groups;g.morphTargetsRelative=true;g.morphAttributes=b.morphAttributes;g.boundingSphere=b.boundingSphere;g.boundingBox=b.boundingBox;SRC.set(g,b);last[b.uuid]=g;}
 const O=g.attributes.position.array,A=P.array,w=q.w,J=q.J,hy=J.L.h.y,sy=J.L.a.y;
 const limb=(x,y,z,a,c,prof)=>{const dx=c.x-a.x,dy=c.y-a.y,dz=c.z-a.z,L=dx*dx+dy*dy+dz*dz,t=((x-a.x)*dx+(y-a.y)*dy+(z-a.z)*dz)/L;let rx=x-a.x-dx*t,ry=y-a.y-dy*t,rz=z-a.z-dz*t;const r=Math.hypot(rx,ry,rz)||1,v=prof(t)*Math.min(1,r/.03);R3[0]+=rx/r*v;R3[1]+=ry/r*v;R3[2]+=rz/r*v;};const R3=[0,0,0];
 for(let i=0;i<n;i++){const j=i*8,x=A[i*3],y=A[i*3+1],z=A[i*3+2];R3[0]=R3[1]=R3[2]=0;const s=J[x*J.L.a.x>0?'L':'R'];
  const T=w[j]+w[j+3]*.55*(y>hy-.12?1:0);if(T>.01){const r=Math.hypot(x*.85,z)||1,dx=x*.85/r,dz=z/r,fr=Math.max(0,dz),bk=Math.max(0,-dz),sd=Math.abs(dx);
   let o=f*(bell(y,hy+.13,.155)*(.138*fr*fr+.055*sd+.02*bk)+bell(y,sy-.13,.1)*.02*fr+bell(y,hy-.04,.12)*(.03*bk+.03*sd));
   o+=k*(bell(y,sy-.13,.085)*(.027*fr*bell(Math.abs(x),.1,.12)+.03*sd+.018*bk)+bell(y,sy-.02,.07)*.012)-k*Math.max(0,1-f*2)*bell(y,hy+.14,.1)*.012;const v=o*T*Math.min(1,r/.05);R3[0]+=dx*v;R3[2]+=dz*v;if(f>0)R3[1]-=f*T*fr*fr*bell(y,hy+.05,.1)*.02;}
  if(w[j+1]>.01)limb(x,y,z,s.a,s.e,t=>w[j+1]*(k*(.03*bell(t,.5,.3)+.028*bell(t,.02,.22))+f*.02*bell(t,.4,.4)));
  if(w[j+2]>.01)limb(x,y,z,s.e,s.w,t=>w[j+2]*(k*.014*bell(t,.22,.28)+f*.009*bell(t,.3,.4)));
  if(w[j+3]>.01)limb(x,y,z,s.h,s.k,t=>w[j+3]*(k*.017*bell(t,.4,.4)+f*.032*bell(t,.2,.5)));
  if(w[j+4]>.01)limb(x,y,z,s.k,s.f,t=>w[j+4]*(k*.01*bell(t,.25,.25)+f*.01*bell(t,.3,.4)));
  if(w[j+5]>.01){const r=Math.hypot(x,z)||1,v=w[j+5]*(k*.012+f*.012);R3[0]+=x/r*v;R3[2]+=z/r*v;}
  if(w[j+6]>.01&&f>0){const v=w[j+6]*f*.013*bell(y,sy+.17,.05);R3[0]+=Math.sign(x)*Math.min(1,Math.abs(x)/.04)*v;R3[2]+=(z>0?.4:0)*v;R3[1]-=v*.3;}
  O[i*3]=x+R3[0];O[i*3+1]=y+R3[1];O[i*3+2]=z+R3[2];}
 const N=wn(O,b.index.array,q.id,q.c),B=q.base,o0=b.attributes.normal.array,o1=g.attributes.normal.array;for(let i=0;i<n;i++){const a=q.id[i]*3;let x=o0[i*3]+N[a]-B[a],y=o0[i*3+1]+N[a+1]-B[a+1],z=o0[i*3+2]+N[a+2]-B[a+2];const l=Math.hypot(x,y,z)||1;o1[i*3]=x/l;o1[i*3+1]=y/l;o1[i*3+2]=z/l;}
 g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;m.geometry=g;}
function shape(force){const u=player.g&&player.g.userData;if(!u||!u.sk||!u.b0)return;const f=clamp((F.fat-.15)/.85,-.08,1),k=F.mus;if(!force&&Math.abs(f-shF)<.012&&Math.abs(k-shM)<.012&&SRC.has(u.b0.geometry))return;shF=f;shM=k;morph(u.b0,u,f,k);morph(u.b1,u,f,k);}
// ---------- еда: [название, цена, калории, белок, сытость, вредная]
const MENU={shop:[['Яблоко',6,90,1,8],['Творог',18,220,32,18],['Курица с рисом',28,500,45,34],['Лосось с овощами',45,520,52,34],['Чипсы',5,520,5,16,1],['Шоколадка',4,340,4,10,1],['Сладкая газировка',4,300,0,14,1]],
 pizza:[['Салат с курицей',30,350,38,28],['Паста с индейкой',36,560,46,38],['Кусок пиццы',12,600,18,28,1],['Газировка',4,300,0,14,1]],bar:[['Стейк с овощами',55,680,62,42],['Куриные крылышки',24,620,34,32,1],['Картошка фри',9,540,6,24,1],['Лимонад',5,220,0,12,1]],
 dog:[['Хот-дог',7,460,14,24,1],['Двойной хот-дог',12,800,25,40,1],['Вода',2,0,0,4]],gym:[['Протеиновый коктейль',22,240,40,16],['Протеиновый батончик',14,210,22,10],['Банан',4,110,1,9],['Вода',2,0,0,4]],home:[['Яичница',8,320,22,22],['Овсянка с молоком',6,330,14,24],['Макароны с сыром',9,620,18,34,1]]};
function eat(k,title){const L=MENU[k];openPanel(title,`Сытость ${Math.round(F.full)}% · белок ${Math.round(F.pr)} из ${NEED} г · ${Math.round(F.kc)} ккал за день`,L.map(m=>({label:m[0],sub:(m[2]?m[2]+' ккал'+(m[3]?` · белок ${m[3]} г`:''):'освежает')+(m[5]?' · жирное или сладкое':''),btn:'$'+m[1],dis:player.money<m[1],reopen:()=>eat(k,title),
 act(){if(F.full+m[4]>104){toast('Макс наелся, больше не влезет');return;}give(-m[1]);F.full+=m[4];F.kc+=m[2]*(m[5]?1.15:1);const was=F.pr;F.pr+=m[3];player.hp=Math.min(100,player.hp+(m[5]?6:14));st=Math.min(1,st+.3);e=Math.min(1,e+(m[2]?.15:.3));sfx.ok();if(was<NEED&&F.pr>=NEED)toast('Белка на сегодня хватит: мышцы скажут спасибо');}})));}
// ---------- конец дня: рост мышц и жир
function settle(sl){const h=F.aw,pq=clamp(F.pr/NEED,0,1),tq=clamp(F.tr/100,0,1.25),m0=F.mus,f0=F.fat;
 F.mus+=.13*tq*(.08+.92*pq)*(sl?1:.35)*Math.max(.05,1.05-F.mus);if(F.tr<5&&h>8)F.lz++;else if(F.tr>=5)F.lz=0;if(F.lz>=3)F.mus-=.012;if(h>12&&F.kc<700)F.mus-=.015;
 F.fat+=clamp((F.kc-F.bn-Math.max(Math.min(16,h),Math.min(8,F.kc/125))*125)/25000,-.1,.14);F.mus=clamp(F.mus,.02,1);F.fat=clamp(F.fat,.05,1);F.hi=0;
 const r={m:F.mus-m0,f:F.fat-f0,p:pq,t:tq};F.tr=F.pr=F.kc=F.bn=0;F.aw=0;shape();return r;}
const near0=v=>Math.abs(v)<.004;
function sleep(){const day=F.hr<8?F.day:F.day+1;fade(1);busySleep=1;setTimeout(()=>{const bz=BIZ.pass(F.aw),r=settle(true);F.day=day;F.hr=8;F.no=0;F.nt=1;F.full=Math.max(10,F.full-45);st=e=1;tired=false;player.hp=100;light(1);fade(0);busySleep=0;
 toast(`День ${F.day}. Макс выспался, здоровье полное`);if(bz>0)toast(`Пиццерия за это время: +$${bz} в кассу`);if(r.m>.004)toast(`Мышцы: +${(r.m*100).toFixed(1)}%`+(r.t>.3&&r.p<.4?' (с белком было бы больше)':''));else if(r.m<-.004)toast('Мышцы немного уменьшились');if(!near0(r.f))toast(`Жир: ${r.f>0?'+':'−'}${Math.abs(r.f*100).toFixed(1)}%`);if(!mission)saveGame(true);},700);}
let busySleep=0;
function body(back){const q=(l,s,v)=>({label:l,sub:s,btn:v,dis:true,act(){}});openPanel('Тело Макса',`День ${F.day}, ${clock()}`+(F.no?` · ночей без сна: ${F.no}`:''),[q('Сила','Удары и вес на штанге. Растёт вместе с мышцами',pc(str())),q('Выносливость','Как долго Макс бежит и качается. Лишний жир её снижает',pc(end())),q('Скорость','Помогают бег и сон',pc(spd())),q('Мышцы','Тренировка + белок + сон',pc(F.mus)),q('Жир','Больше ешь: растёт. Бегаешь и качаешься: уходит',pc(F.fat)),q('Сегодня',`Белок ${Math.round(F.pr)} из ${NEED} г · съедено ${Math.round(F.kc)} ккал, сожжено ${Math.round(F.bn+Math.min(16,F.aw)*125)}`,`Качалка ${Math.min(100,Math.round(F.tr))}%`)]);}
const clock=()=>`${String(F.hr|0).padStart(2,'0')}:${String((F.hr%1*60)|0).padStart(2,'0')}`;
// ---------- время суток
const C=c=>new THREE.Color(c),LT={fd:C('#cfe3f2'),fn:C('#18233a'),fs:C('#e8b48c'),sd:C('#fff0d8'),sn:C('#8fa9e6'),ss:C('#ffb070'),hd:C('#dff1ff'),hn:C('#5f7fc4'),gd:C('#5d6b4c'),gn:C('#20283a'),wd:C('#ffffff'),wn:C('#22304f'),ws:C('#ffc9a0'),tn:C('#3c4a63'),t:C('#fff')};let hemi=null,kN=-1,sunG=null,CL=[];
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function light(force){if(METRO.on)return;if(!hemi){hemi=scene.children.find(o=>o.isHemisphereLight);skyDome.children.forEach((s,i)=>{if(i===0)sunG=s;else CL.push(s);});}
 const h=F.hr,inn=player.inside||cut.active&&!OW(),n=inn?0:clamp(1-sm(5,7.5,h)+sm(19,21.5,h),0,1),d=inn?0:Math.max(0,1-Math.abs(h-19.6)/1.7,1-Math.abs(h-6.3)/1.3)*.8,key=n*7+d;if(!force&&Math.abs(key-kN)<.004)return;kN=key;const mix=(o,a,b,s)=>{o.copy(a).lerp(b,n);if(d>0)o.lerp(s,d*(1-n*.55));return o;};
 mix(scene.fog.color,LT.fd,LT.fn,LT.fs);mix(sun.color,LT.sd,LT.sn,LT.ss);sun.intensity=.92-.62*n;hemi.color.copy(LT.hd).lerp(LT.hn,n);hemi.groundColor.copy(LT.gd).lerp(LT.gn,n);hemi.intensity=.62-.2*n;mix(skyDome.material.color,LT.wd,LT.wn,LT.ws);if(sunG){sunG.material.opacity=1-n;sunG.visible=n<.98;}for(const c of CL)mix(c.material.color,LT.wd,LT.wn,LT.ws);for(const m of FAR)mix(m.color,LT.wd,LT.tn,LT.ws);if(GL){GL.visible=n>.05;GL.material.opacity=.55*n;}}
const FAR=[];let GL=null;function lampGlow(L,lens){lens.computeBoundingBox();const c=lens.boundingBox.getCenter(V(0,0,0)),t=canvasTex(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,140,1)');g.addColorStop(.35,'rgba(255,196,110,.5)');g.addColorStop(1,'rgba(255,180,90,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});GL=new THREE.InstancedMesh(new THREE.PlaneGeometry(13,13).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),L.length);const m=new THREE.Matrix4();L.forEach(([x,z,ry],i)=>{m.makeTranslation(x+Math.sin(ry)*c.z+Math.cos(ry)*c.x,.29,z+Math.cos(ry)*c.z-Math.sin(ry)*c.x);GL.setMatrixAt(i,m);});GL.frustumCulled=false;GL.visible=false;GL.renderOrder=1;scene.add(GL);return GL;}
// ---------- железо
const BM={};function barG(w){return BM[w]||(BM[w]=(()=>{const L=[[tube([-1.05,0,0],[1.05,0,0],.015,.015,10),'#c4c9ce'],[tube([-1.05,0,0],[-.72,0,0],.025,.025,12),'#d6dade'],[tube([.72,0,0],[1.05,0,0],.025,.025,12),'#d6dade']],P=[[25,.225,.045,'#b3261e'],[20,.225,.038,'#1d4e89'],[10,.17,.03,'#3a3d44'],[5,.12,.024,'#d9dde1']];let r=(w-20)/2,x=.74;for(const [k,R,t,c] of P)while(r>=k){r-=k;for(const s of [-1,1]){L.push([tube([s*x,0,0],[s*(x+t),0,0],R,R,30),c]);L.push([tube([s*(x+t),0,0],[s*(x+t+.004),0,0],R*.55,R*.55,24),'#17181b']);}x+=t+.006;}for(const s of [-1,1])L.push([tube([s*x,0,0],[s*(x+.03),0,0],.04,.04,12),'#17181b']);return mg(L);})());}
let dbG=null;const dumb=()=>mesh(dbG||(dbG=mg([[tube([-.07,0,0],[.07,0,0],.015,.015,10),'#c4c9ce'],[tube([-.15,0,0],[-.07,0,0],.06,.06,8),'#24262c'],[tube([.07,0,0],[.15,0,0],.06,.06,8),'#24262c']])));
const benchG=()=>mg([[bx(.32,.09,1.26,0,.425,0),'#23262c'],[bx(.24,.03,1.2,0,.365,0),'#8d939a'],[bx(.06,.36,.06,0,.18,.5),'#3a3d44'],[bx(.5,.05,.06,0,.03,.5),'#3a3d44'],[bx(1.2,.05,.06,0,.03,-.58),'#3a3d44'],...[-1,1].flatMap(s=>[[bx(.06,1.1,.06,s*.58,.55,-.58),'#e85d04'],[bx(.05,.03,.12,s*.58,1.085,-.51),'#8d939a'],[bx(.05,.07,.02,s*.58,1.12,-.455),'#8d939a'],[bx(.05,.05,.5,s*.58,.03,-.4),'#3a3d44']])]);
const treadG=()=>mg([[bx(.72,.16,1.7,0,.08,0),'#24262c'],[bx(.52,.02,1.55,0,.17,0),'#0f1012'],...[-1,1].flatMap(s=>[[bx(.08,.05,1.66,s*.31,.18,0),'#8d939a'],[tube([s*.34,.15,.6],[s*.34,1.2,.74],.025,.025,10),'#8d939a'],[tube([s*.34,1,.72],[s*.34,.98,.25],.022,.022,10),'#24262c']]),[bx(.72,.3,.07,0,1.28,.76),'#24262c'],[bx(.4,.2,.01,0,1.3,.721),'#4cc9f0']]);
// ---------- позы: h = 0 внизу, 1 наверху
const _a=V(0,0,0),_b=V(0,0,0),pl=V(0,0,0);
function arms(u,a,b,px,py,pz,tw){ANM.reach(u,'L',a,pl.set(-px,py,pz),tw);ANM.reach(u,'R',b,pl.set(px,py,pz),-tw);ANM.pivots(u);}
function idle(g,t){animHuman(g,0,t,false,false);const u=g.userData;if(u.gun)u.gun.visible=false;u.root.rotation.set(0,0,0);if(u.phone)u.phone.visible=false;u.key='fit';}
function benchPose(g,s,h,bar,t){idle(g,t);const u=g.userData,sy=u.armL.position.y;g.position.set(s.x,s.y+.6,s.z-.66+sy-.06);g.rotation.set(-Math.PI/2,0,0);u.torso.rotation.set(0,0,0);u.headG.rotation.set(.12,0,0);if(u.hof)u.hof.set(0,0,0);legTo(u,'L',-.27,.5,-.47,-.35,1.5);legTo(u,'R',.27,.5,-.47,.35,1.5);
 const y=sy-.13+.09*h,z=.27+(g===player.g?.05*clamp(shF,0,1)+.03*F.mus:0)+(.6-.27)*h;arms(u,_a.set(-.36,y,z),_b.set(.36,y,z),1,-.45,-.5,.2);u.fist=1;palm(u);bar.position.set(s.x,_w.y,_w.z);}
const _w=V(0,0,0),_t=V(0,0,0);function palm(u){_w.set(0,0,0);for(const b of ['finL','finR','thL','thR']){u.B[b].updateWorldMatrix(true,false);_w.add(_t.setFromMatrixPosition(u.B[b].matrixWorld));}_w.multiplyScalar(.25);}
function pullPose(g,s,h,t){idle(g,t);const u=g.userData,sy=u.armL.position.y,k=Math.sin(t*2.1)*.03;g.position.set(s.x,s.bar-sy-.5+.4*h,s.z-.1*Math.cos(s.ry||0));g.rotation.set(0,s.ry||0,0);u.torso.rotation.set(-.1*h,0,0);u.headG.rotation.set(-.25-.1*h,0,0);legTo(u,'L',-.09,.16,-.2+k,-.1,.5);legTo(u,'R',.09,.18,-.24+k,.1,.5);_a.set(-.3,s.bar-g.position.y,.1);_b.set(.3,s.bar-g.position.y,.1);arms(u,_a,_b,1,-.6,-.1,.2);u.fist=1;}
function dbPose(g,s,h,D,t){idle(g,t);const u=g.userData,sy=u.armL.position.y,c=Math.cos(s.ry),q=Math.sin(s.ry);g.position.set(s.x,s.y,s.z);g.rotation.set(0,s.ry,0);const a=h*2.35,y=sy-.29-Math.cos(a)*.24,z=.06+Math.sin(a)*.25;arms(u,_a.set(-.27,y,z),_b.set(.27,y,z),.35,-1,-.7,1.2);u.fist=1;D.forEach((d,i)=>{const x=(i?1:-1)*.27;d.position.set(g.position.x+c*x+q*z,s.y+y+.01,g.position.z-q*x+c*z);d.rotation.y=s.ry;});}
function runPose(g,s,v,t){g.position.set(s.x,s.y+.18,s.z);g.rotation.set(0,s.ry||0,0);animHuman(g,v,t,false,false);if(g.userData.gun)g.userData.gun.visible=false;}
// ---------- точки
const SP2=[],NP=[];const KG=[40,60,80,100,120];
const NAME={bench:'жать штангу',pull:'подтягиваться',db:'качать руки гантелями',tread:'бегать на дорожке'};
function addSpot(s){SP2.push(s);if(s.k==='bench'){s.kg=s.kg||60;s.bar=mesh(barG(s.kg));scene.add(s.bar);rest(s);}if(s.k==='db'){s.D=[dumb(),dumb()];s.D.forEach(d=>scene.add(d));rest(s);}return s;}
function rest(s){if(s.k==='bench'){s.bar.geometry=barG(s.kg);s.bar.position.set(s.x,s.y+1.125,s.z-.5);}if(s.k==='db')s.D.forEach((d,i)=>{const c=Math.cos(s.ry),q=Math.sin(s.ry),x=i?.2:-.2,z=.42;d.position.set(s.x+c*x+q*z,s.y+.06,s.z-q*x+c*z);d.rotation.y=s.ry;});}
function hall(I,c){const {add,box,ox,oz,prop,clerk}=c,y=.29;const P=(g,x,z,ry)=>{const m=mesh(g);m.position.set(ox+x,y,oz+z);m.rotation.y=ry||0;scene.add(m);return m;};
 const B=benchG();for(const x of [-8.6,-5.6,-2.6]){P(B,x,-4.6);addRect(ox+x-.3,oz-5.2,ox+x+.3,oz-4);addSpot({k:'bench',in:'gym',x:ox+x,y,z:oz-4.6,kg:x===-8.6?80:60,npc:x===-8.6});}
 const T=treadG();for(const x of [2.4,4,5.6]){P(T,x,4.2,0);addRect(ox+x-.38,oz+3.4,ox+x+.38,oz+5);addSpot({k:'tread',in:'gym',x:ox+x,y,z:oz+4.2,ry:0,npc:x===5.6});}
 // турник
 P(mg([[bx(.08,2.5,.08,-1.3,1.25,0),'#e85d04'],[bx(.08,2.5,.08,1.3,1.25,0),'#e85d04'],[tube([-1.35,2.42,0],[1.35,2.42,0],.022,.022,12),'#c4c9ce'],[bx(.1,.05,1.1,-1.3,.03,0),'#3a3d44'],[bx(.1,.05,1.1,1.3,.03,0),'#3a3d44']]),-8,1.2);addRect(ox-9.4,oz+1.1,ox-9.2,oz+1.3);addRect(ox-6.8,oz+1.1,ox-6.6,oz+1.3);addSpot({k:'pull',in:'gym',x:ox-8,y,z:oz+1.2,bar:y+2.42,ry:0});
 // зеркало и гантели
 const mr=add(new THREE.PlaneGeometry(9,2.2),new THREE.MeshBasicMaterial({map:METRO.kit.cv(512,128,x=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#c9ced1');g.addColorStop(.55,'#a9aeb2');g.addColorStop(1,'#6b5f55');x.fillStyle=g;x.fillRect(0,0,512,128);x.fillStyle='#ffffff30';for(const q of [40,190,215,380]){x.beginPath();x.moveTo(q,128);x.lineTo(q+70,0);x.lineTo(q+110,0);x.lineTo(q+40,128);x.fill();}x.strokeStyle='#5c636b';x.lineWidth=2;for(const q of [128,256,384]){x.beginPath();x.moveTo(q,0);x.lineTo(q,128);x.stroke();}x.lineWidth=5;x.strokeRect(1,1,510,126);})}),1.4,1.75,-7.95);mr.castShadow=false;const L=[[bx(4.6,.06,.5,0,.5,0),'#3a3d44'],[bx(4.6,.06,.5,0,.95,-.12),'#3a3d44'],...[-2.2,2.2].map(x=>[bx(.07,1,.5,x,.5,-.05),'#3a3d44'])];for(let k=0;k<9;k++)for(const q of [.6,1.05]){const x=-2+k*.5;L.push([tube([x,q,-.07],[x,q,.07],.014,.014,8),'#c4c9ce']);for(const s of [-1,1])L.push([tube([x,q,s*.07],[x,q,s*.15],.05+k*.002,.05+k*.002,8),'#17181b']);}P(mg(L),1.4,-7.3);addRect(ox-.95,oz-7.6,ox+3.75,oz-7);
 for(const x of [.4,2.4])addSpot({k:'db',in:'gym',x:ox+x,y,z:oz-4.9,ry:Math.PI});
 // груша
 P(mg([[tube([0,2.4,0],[0,5,0],.012,.012,6),'#8d939a'],[new THREE.CylinderGeometry(.19,.19,1.15,24).translate(0,1.65,0),'#8c1c13'],[new THREE.SphereGeometry(.19,24,10,0,6.284,0,1.571).translate(0,2.225,0),'#5c120c'],[new THREE.SphereGeometry(.19,24,10,0,6.284,1.571,1.571).translate(0,1.075,0),'#5c120c']]),-3.6,3.6);addRect(ox-3.8,oz+3.4,ox-3.4,oz+3.8);
 // стойка с коктейлями
 box(8.3,-4.4,3.6,1.1,.9,'#24262c');box(8.3,-4.4,3.8,.07,1.05,'#b08560',1.1,false);prop('fridge',9.8,-7.3,0,1.1,1.1,1);clerk({m:'tee',shirt:'#e85d04',pants:'#1c1f26',skin:'#c68642',hair:'#111',hs2:'short03'},8.3,-5.5);I.eat={x:ox+8.3,z:oz-3,r:1.7,k:'gym',t:'Фитнес-бар',p:'купить коктейль'};prop('plant',10.2,6.8,0,1,.8,.8);
 const mk=(t,a,b,x,z,ry,w)=>{const m=add(new THREE.PlaneGeometry(w,w*.27),new THREE.MeshBasicMaterial({map:textTex(t,a,b)}),x,3.7,z);m.rotation.y=ry;};mk('ЖМИ!','#16161d','#e85d04',-10.95,0,Math.PI/2,5);mk('СОН + БЕЛОК = СИЛА','#16161d','#ffd166',10.95,1,-Math.PI/2,6);
 const cp=new THREE.MeshLambertMaterial({color:'#2a2d33'});for(const [x,z,w,d] of [[-5.6,-4.6,8.6,3.4],[1.4,-5.2,4.6,2.8],[4,4.2,5.4,2.8]]){const m=add(new THREE.PlaneGeometry(w,d),cp,x,.297,z);m.rotation.x=-Math.PI/2;}}
let lifters=0;function setup(){ready=true;for(const b of LAX.gym.B){if(b.bar)b.bar.visible=false;addSpot({k:'bench',x:b.x,y:b.y,z:b.z,kg:b===LAX.gym.B[2]?100:60,npc:b===LAX.gym.B[2]});}
 const X=LAX.gym.x,Z=LAX.gym.z;for(const x of [-6.5,-.5])addSpot({k:'pull',x:X+x,y:.25,z:Z+5.5,bar:2.79,ry:Math.PI});for(const x of [5.6,8.2])addSpot({k:'db',x:X+x,y:.25,z:Z+4.2,ry:Math.PI});
 const h=INT.home;if(h){addSpot({k:'db',in:'home',x:h.o.x+1.2,y:.29,z:h.o.z+3.6,ry:Math.PI*.85});const m=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.6),new THREE.MeshLambertMaterial({color:'#31445f'}));m.rotation.x=-Math.PI/2;m.position.set(h.o.x+1.2,.3,h.o.z+3.5);scene.add(m);h.eat={x:h.o.x+9,z:h.o.z+3.2,r:1.6,k:'home',t:'Холодильник',p:'приготовить поесть'};}
 for(const [id,dx,t] of [['pizza',3.4,'Пицца Пепе'],['bar',2.5,'Бар «Кактус»']]){const I=INT[id];if(I)I.eat={x:I.spot.x+dx,z:I.spot.z,r:1.25,k:id,t,p:'заказать еду'};}
 for(const c of CITY.CARTS)CE.push({c,x:c.x-Math.cos(c.ry)*1.5+Math.sin(c.ry)*.9,z:c.z+Math.sin(c.ry)*1.5+Math.cos(c.ry)*.9,r:1.1,k:'dog',t:'Хот-доги',p:'купить хот-дог'});
 // те, кто качается рядом
 const O=[{m:'tee',shirt:'#22262e',pants:'#3d4350',skin:'#a86f43',hair:'#111'},{m:'ftee',shirt:'#ef476f',pants:'#22262e',skin:'#e0ac69',hair:'#5a3620'},{m:'tee',shirt:'#f4a261',pants:'#1d3557',skin:'#f1c27d',hair:'#caa05a'}];SP2.filter(s=>s.npc).forEach((s,i)=>{const p=addPerson('folk',O[i%3],s.x,s.z+1);p.keep=true;p.folk={k:'gag',safe:1};p.g.userData.gun.visible=false;s.p=p;NP.push(p);let h=0,q=0,r=0,w=rnd(0,3);p.fn=z=>{if(d2(z.g.position,WP)>70&&!(s.in&&player.inside===s.in))return;if(s.k==='tread'){runPose(z.g,s,3.4,z.t);return;}if(w>0){w-=dt;h=Math.max(0,h-dt*1.6);if(w<=0)r=0;}else if(!q){h+=dt*.75;if(h>=1){h=1;q=1;}}else{h-=dt*.9;if(h<=0){h=0;q=0;if(++r>7)w=5;}}benchPose(z.g,s,h*.96,s.bar,z.t);};});}
const CE=[];
// ---------- тренировка
function go(s){const pm=player.money;let h=0,pk=0,n=0,half=0,wait=0,v=2,ck=0,ms=0,hard=0;const o={x:ppos.x,z:ppos.z},heavy=()=>s.k==='bench'?s.kg:s.k==='pull'?48+38*F.fat:44,W0=()=>48+100*str();
 const fin=t=>{UI.o.textContent=t;ms=now+1.4;};const UI=FUN.UI;
 FUN.begin('gym',{in:s.in,pr:()=>'',play(hd){const r=heavy()/W0(),re=1/(.55+.9*end());
  if(s.k==='tread'){const on=hd&&!wait;v+=((on?6.6:2.2)-v)*Math.min(1,dt*2);runPose(player.g,s,v,player.t);if(on){e-=dt*.075*re;F.car=Math.min(1,F.car+dt*.0011*(1.05-F.car));F.bn+=dt*9;ck+=dt;F.tr=Math.min(130,F.tr+dt*.12);if(e<=.01){wait=1;fin('Фух! Иди шагом и отдышись');}}else{e+=dt*.085;if(wait&&e>.4){wait=0;fin('Можно бежать дальше');}}
   FUN.info('Беговая дорожка',`бег ${ck|0} с · сожжено ${Math.round(ck*9)} ккал`);}
  else{const can=r>1.22?.62:1;if(hd&&!wait){const sp=clamp(1.25-r*.72,.22,1.1)*(e<.25?.65:1);h=Math.min(can,h+sp*dt);e-=dt*(.07+.16*r*r)*re;if(can<1&&h>=can&&!(hard>now)){hard=now+4;fin(s.k==='bench'?'Тяжеловато. Возьми вес поменьше':'Пока тяжело. Нужно больше силы');}if(e<=.01){wait=1;fin('Силы кончились, отдышись');}}
   else{h=Math.max(0,h-dt*(wait?.9:1.5));e+=dt*(h<.02?.09:.02);if(wait&&e>.35){wait=0;fin('Можно продолжать');}}
   pk=Math.max(pk,h);if(h<=.03&&pk>.12){const full=pk>.93,g=(full?1:pk>.45?.3:.08)*(F.tr>=100?.15:1)*(s.in==='gym'?1.15:1);F.tr=Math.min(130,F.tr+4.4*clamp(r,.3,1.2)*g);F.bn+=8;if(full){n++;fin(n%5===0?`${n}! Отличный подход`:`Полный повтор: ${n}`);beep(620+Math.min(n,12)*35,.09,'sine',.05);}else{half++;if(half%3===1)fin('До самого верха: так толку больше');}if(F.tr>=100&&!F.hi){F.hi=1;toast('Мышцы на сегодня нагружены. Теперь белок и сон');}pk=0;}
   if(h>.93&&!M_t){M_t=1;beep(900,.05,'sine',.04);}if(h<.5)M_t=0;const sh=(e<.3&&hd?Math.sin(now*40)*.008:0),k=Math.max(0,h+sh);
   if(s.k==='bench')benchPose(player.g,s,k,s.bar,player.t);else if(s.k==='pull')pullPose(player.g,s,k,player.t);else dbPose(player.g,s,k,s.D,player.t);
   FUN.info({bench:`Жим ${s.kg} кг`,pull:'Подтягивания',db:'Гантели'}[s.k],`повторов ${n} · тренировка ${Math.min(100,F.tr|0)}%`);}
  e=clamp(e,0,1);FUN.meter(s.k==='tread'?(v-2)/4.8:h,s.k==='tread'?.7:.93,1);UI.e.style.display='block';UI.ei.style.width=e*100+'%';UI.ei.style.background=wait?'#e63946':'#4cc9f0';if(ms&&ms<now){ms=0;UI.o.textContent=n+half+ck<1?(isTouch?'Держи палец на кнопке, потом отпусти':'Держи F или мышь, потом отпусти'):'';}},
  cam(){const c=Math.cos(player.yaw-s.y0),y=s.y;if(s.k==='bench')return {p:V(s.x+1.75,y+1.55,s.z+1.75),l:V(s.x-.1,y+.8,s.z-.35),f:56};const a=(s.ry||0)+.62,d=s.k==='tread'?3:2.7;return {p:V(s.x+Math.sin(a)*d,y+1.75,s.z+Math.cos(a)*d),l:V(s.x,y+(s.k==='pull'?1.55:1.1),s.z),f:s.k==='pull'?66:56};},
  end(){UI.e.style.display='none';rest(s);player.g.rotation.set(0,s.ry||0,0);const q=s.k==='bench'?[.95,.2]:s.k==='tread'?[0,-1.35]:null;if(q)ppos.set(s.x+q[0],s.y,s.z+q[1]);else ppos.set(o.x,s.y,o.z);shape();}});
 ms=now+.01;let M_t=0;s.y0=player.yaw;if(s.k==='bench'){const B=[];const chg=d=>{const i=clamp(KG.indexOf(s.kg)+d,0,KG.length-1);s.kg=KG[i];s.bar.geometry=barG(s.kg);h=0;pk=0;};FUN.btns([{t:'− вес',f:()=>chg(-1)},{t:'+ вес',f:()=>chg(1)}]);}}
// ---------- подсказки
const okT=()=>OW()&&!mission&&!RB&&!cut.active&&!busyRespawn&&!panelOpen&&!player.car&&!player.anim&&!METRO.on;
function eatAt(){const id=player.inside;if(id){const I=INT[id];if(I.eat&&d2(I.eat,ppos)<I.eat.r)return I.eat;if(id.startsWith('shop')&&I.spot&&d2(I.spot,ppos)<2.4&&player.cur==='fists'&&I.clerk&&!I.clerk.ko)return {k:'shop',t:SP[id].name,p:'купить еду (с оружием можно ограбить)'};return null;}
 for(const c of CE)if(d2(c,ppos)<c.r)return c;return null;}
function spot(){let b=null,m=1.75;for(const s of SP2){if(s.npc||(s.in||null)!==(player.inside||null))continue;const d=d2(s,ppos);if(d<m){m=d;b=s;}}return b;}
function prompt(){if(!ready||!okT()||W.level)return '';const s=spot();if(s)return 'F — '+NAME[s.k];const q=eatAt();return q?'F — '+q.p:'';}
function act(){if(!ready||!okT()||W.level)return false;const s=spot();if(s){go(s);return true;}const q=eatAt();if(q){eat(q.k,q.t);return true;}return false;}
// ---------- каждый кадр
let hud=null,clk=null,tl=0;function mk(){hud=document.createElement('div');hud.className='bar hide';hud.id='stam';hud.innerHTML='<i style="background:#4cc9f0"></i>';$('arm').after(hud);clk=document.createElement('div');clk.id='clk';$('weap').after(clk);const s=document.createElement('style');s.textContent=`#clk{font:calc(13px*var(--u,1)) Rubik,sans-serif;color:#fff;opacity:.85;margin-top:2px}#stam{height:calc(7px*var(--u,1))!important}`;document.head.appendChild(s);}
function upd(){if(!hud)mk();if(!ready&&LAX.gym.B.length&&INT.home&&CITY.CARTS.length)setup();if(!SRC.has((player.g.userData.b0||{}).geometry)||!SRC.has((player.g.userData.b1||{}).geometry))shape(true);
 const foot=!player.car&&!FUN.on&&!cut.active&&!player.anim;if(foot&&player.aSpd>4.7&&!ADM.fly&&!ADM.god){st-=dt/(14+40*end());F.bn+=dt*2.2;F.car=Math.min(1,F.car+dt*.00022*(1.05-F.car));if(st<=0){st=0;if(!tired){tired=true;if(!(player.tdT>now)){player.tdT=now+90;toast('Макс запыхался');}}}}else{st=Math.min(1,st+dt*(player.aSpd>.6?.07:.13));if(tired&&st>.3)tired=false;}
 if(!FUN.on)e=Math.min(1,e+dt*.05);
 if(OW()&&!cut.active&&!busySleep){const d=dt/HOUR,h0=F.hr;F.hr+=d;F.aw+=d;F.full=Math.max(0,F.full-d*12);if(F.hr>=24){F.hr-=24;F.day++;}
  if(h0<22.5&&F.hr>=22.5&&!mission)toast('Поздно. Хорошо бы поспать дома');if(h0<8)F.nt=F.nt;if(h0<6&&F.hr>=6){settle(false);F.no=Math.min(5,F.no+1);toast(`Ночь без сна: силы −${F.no*10}%`);}}
 tl-=dt;if(tl<=0){tl=.25;light();hud.classList.toggle('hide',st>.985);hud.firstChild.style.width=st*100+'%';const t=OW()?`День ${F.day} · ${clock()}`:'';if(clk.textContent!==t)clk.textContent=t;}}
function load(d){for(const k in D0)F[k]=d&&typeof d[k]==='number'&&isFinite(d[k])?d[k]:D0[k];st=e=1;tired=false;shape(true);light(1);}
return{FAR,lampGlow,F,upd,run,hit,str,end,spd,prompt,act,eat,body,sleep,hall,shape,load,light,spots:SP2,go,CE,settle,clock,get st(){return st;}};})();
// ===== тюнинг своих машин =====
const TUN=(()=>{const V=(x,y,z)=>new V3(x,y,z),{mg,tube,vm}=CITY.kit,bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),X=781+12.3,Z=256+14.9,Y=.17;
const PC=[['#f8f9fa','Белый'],['#16181d','Чёрный'],['#8d99ae','Серебро'],['#d00000','Красный'],['#ff6d00','Оранжевый'],['#ffd000','Жёлтый'],['#2b9348','Зелёный'],['#00b4d8','Бирюза'],['#1d3fbb','Синий'],['#6a00f4','Фиолетовый'],['#ff4d9d','Розовый'],['#7a4419','Бронза']],FN=[['gloss','Глянец',400],['matte','Матовая',700],['chrome','Зеркальная',1400]];
const RD=[['five','Пять лучей',700],['mesh','Сетка',1000],['petal','Лепестки',1300],['turbo','Турбина',1600]],RC2=[['#dfe3e7','хром'],['#17181b','чёрные'],['#d9a520','золото'],['#d00000','красные'],['#00b4d8','голубые']];
const NC=[['#00e5ff','Голубой',900],['#ff00c8','Розовый',900],['#7cff00','Зелёный',900],['#ff2a00','Красный',900],['#8a2be2','Фиолетовый',900],['#ffffff','Белый',900],['rainbow','Радуга',2500]];
const EN=[['Обычный мотор',0],['Спортивный мотор',2500],['Гоночный мотор',6000],['Турбомотор',12000]];
const PM2={},RM2={};
function pmat(c,f){if(f==='gloss')return PMat(c);const k=c+f;return PM2[k]||(PM2[k]=f==='matte'?new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:.1,envMapIntensity:.5}):new THREE.MeshPhysicalMaterial({color:c,metalness:1,roughness:.12,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.6}));}
// диски: r = 1, смотрят наружу по +x
const RG={};function rimG(k){if(RG[k])return RG[k];const L=[[new THREE.TorusGeometry(.93,.055,8,44).rotateY(Math.PI/2),'#fff'],[tube([-.02,0,0],[.09,0,0],.17,.15,20),'#fff'],[tube([.09,0,0],[.12,0,0],.075,.06,14),'#8d939a']],sp=(a,w0,w1,x0,x1,tw)=>{const s=new THREE.Shape();s.moveTo(-w0,.1);s.lineTo(-w1+(tw||0),.92);s.lineTo(w1+(tw||0),.92);s.lineTo(w0,.1);const g=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1});g.rotateY(Math.PI/2);g.translate(x0,0,0);g.rotateX(a);if(!g.index){const n=g.attributes.position.count,I=[];for(let i=0;i<n;i++)I.push(i);g.setIndex(I);}L.push([g,'#fff']);};
 if(k==='five')for(let i=0;i<5;i++)sp(i/5*6.283,.13,.1,0);if(k==='petal')for(let i=0;i<8;i++)sp(i/8*6.283,.05,.17,0);if(k==='turbo')for(let i=0;i<14;i++)sp(i/14*6.283,.035,.05,0,0,.2);if(k==='mesh')for(let i=0;i<10;i++){sp(i/10*6.283,.035,.035,0,0,.24);sp(i/10*6.283,.035,.035,.01,0,-.24);}
 return RG[k]=mg(L);}
const rimM=c=>RM2[c]||(RM2[c]=new THREE.MeshStandardMaterial({color:c,vertexColors:true,metalness:.85,roughness:.22,envMapIntensity:1.3})),backM=new THREE.MeshStandardMaterial({color:'#101114',roughness:.8});let backG=null,glT=null;
const glow=()=>glT||(glT=canvasTex(64,128,x=>{const d=x.createImageData(64,128),f=q=>{const t=clamp(q,0,1);return t*t*(3-2*t);};for(let j=0;j<128;j++)for(let i=0;i<64;i++){const a=Math.abs(i-31.5)/32,b=Math.abs(j-63.5)/64,v=f((1-a)/.62)*f((1-b)/.45),k=(j*64+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=255*Math.pow(v,1.25);}x.putImageData(d,0,0);}));
function strip(c){const u=c.g.userData;for(const o of u.tn||[])o.parent&&o.parent.remove(o);u.tn=[];u.neon=null;}
function apply(c,t){if(!c)return;const u=c.g.userData;t=t||{};if(!c.pm)c.pm=PMat(c.col0||(c.col0=c.col));strip(c);const nm=t.p?pmat(t.p[0],t.p[1]):PMat(c.col0);c.g.traverse(o=>{if(o.isMesh&&o.material===c.pm)o.material=nm;});c.pm=nm;if(t.p){c.col=t.p[0];const q=PC.find(p=>p[0]===t.p[0]);c.colName=q?q[1].toLowerCase():c.colName;}
 if(t.r&&u.wheels)for(const w of u.wheels){const r=(w.userData.r||.3)*.74,bk=c.T.bike,out=bk?.045:.0;let xm=0;w.traverse(o=>{if(o.isMesh&&!o.userData.tn){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;xm=Math.max(xm,Math.abs(b.max.x),bk?0:Math.abs(b.min.x)*0);}});for(const s of bk?[-1,1]:[w.position.x<0?-1:1]){const g=new THREE.Group();g.userData.tn=1;g.rotation.y=s<0?Math.PI:0;g.position.x=s*(bk?out:Math.min(xm,.16)+.004);const a=new THREE.Mesh(rimG(t.r[0]),rimM(t.r[1])),b=new THREE.Mesh(backG||(backG=new THREE.CylinderGeometry(.95,.95,.02,30).rotateZ(Math.PI/2)),backM);a.userData.tn=b.userData.tn=1;if(!bk)g.add(b);b.position.x=-.012;a.scale.set(.32,r,r);b.scale.set(1,r,r);g.add(a);w.add(g);u.tn.push(g);}}
 if(t.n){const L=(carFit(c)||{}).L||4.2,S=c.T.bike?[1.5,2.7]:[3.1,6],m=new THREE.MeshBasicMaterial({map:glow(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:t.n==='rainbow'?'#fff':t.n}),q=new THREE.Mesh(new THREE.PlaneGeometry(S[0],S[1]).rotateX(-Math.PI/2),m);q.position.y=.075;q.renderOrder=2;c.g.add(q);u.tn.push(q);const tm=new THREE.MeshBasicMaterial({color:m.color});if(!c.T.bike)for(const s of [-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.9,8).rotateX(Math.PI/2),tm);l.position.set(s*.74,.2,.08);c.g.add(l);u.tn.push(l);}u.neon=t.n==='rainbow'?[m,tm]:null;}
 const b=CT[c.type],e=t.e||0;c.T=e?Object.assign({},b,{max:b.max*(1+.07*e),acc:b.acc*(1+.16*e)}):b;}
const price=(k,v)=>k==='p'?FN.find(f=>f[0]===v[1])[2]:k==='r'?RD.find(r=>r[0]===v[0])[2]:k==='n'?NC.find(n=>n[0]===v)[2]:EN[v][1];
let C=null,O=null,tr=null,tk=null,ang=0,used=null,G=null;const cost=()=>tk?price(tk,tr[tk]):0;
function begin(c){C=c;O=c.own;tr=null;tk=null;ring.visible=false;ang=.7;used=c;c.speed=0;c.g.position.set(X,c.g.position.y,Z);if(c.g.rotation)c.heading=Math.PI/2;c.g.rotation.y=c.heading;document.body.classList.add('tune');main();}
function done(){if(!C)return;apply(C,O.t);C=null;ring.visible=true;document.body.classList.remove('tune');}
const shw=()=>apply(C,Object.assign({},O.t,tr||{}));
function pickIt(k,v,re){tk=k;tr={[k]:v};shw();beep(760,.06,'sine',.05);re();}
function buy(re){const p=cost();if(!tk)return;if(player.money<p){toast('Не хватает денег: нужно $'+p);return;}give(-p);O.t=Object.assign({},O.t,tr);tr=null;tk=null;sfx.cash();noise(.2,1200,.1);for(let i=0;i<14;i++)puff(X+rnd(-2,2),rnd(.3,1.2),Z+rnd(-1.2,1.2),'#ffd166',.12,.6,rnd(.5,2),.9);shw();toast('Готово! Мастер постарался');try{saveGame(true);}catch(e){}(re||main)();}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const list=(ti,sub,L,re)=>{openPanel(ti,sub,[...(tk?[{label:'Поставить выбранное',sub:'Сейчас это только примерка',btn:'$'+cost(),dis:player.money<cost(),act:()=>buy(re)}]:[]),...L,{label:'Назад',sub:'',btn:'‹',act:()=>{tr=tk=null;shw();main();}}]);};
const it=(k,v,l,col,re)=>{const own=same((O.t||{})[k],v),on=tk===k&&same(tr[k],v);return {label:l,col,sub:'$'+price(k,v),btn:own?'Стоит':on?'Примерено':'Примерить',dis:own||on,act:()=>pickIt(k,v,re)};};
let fin='gloss',rcol='#dfe3e7';
function main(){const t=O.t||{},b=C.type==='scooter';const n=(k,l,s,f,d)=>({label:l,sub:s,btn:'Открыть',dis:d,act:f});openPanel('Тюнинг',`У тебя $${player.money}. Примерка бесплатная.`,[n('p','Краска',b?'Скутер красить нельзя':'12 цветов: глянец, матовая, зеркальная',mPaint,b),n('r','Диски',b?'Для скутера дисков нет':'4 формы и 5 цветов',mRim,b),n('n','Неон','Подсветка под машиной',mNeon),n('e','Мотор',EN[t.e||0][0],mEng),{label:'Готово',sub:'',btn:'Поехали',act:()=>{closePanel();}}]);}
function mPaint(){list('Краска','Сначала выбери вид краски, потом цвет',[...FN.map(f=>({label:'Вид: '+f[1],sub:'$'+f[2],btn:fin===f[0]?'Выбрано':'Выбрать',dis:fin===f[0],act:()=>{fin=f[0];if(tk)pickIt('p',[tr.p[0],fin],mPaint);else mPaint();}})),...PC.map(c=>it('p',[c[0],fin],c[1],c[0],mPaint))],mPaint);}
function mRim(){const nx=RC2[(RC2.findIndex(r=>r[0]===rcol)+1)%RC2.length];list('Диски','Крути и выбирай',[{label:'Цвет дисков: '+RC2.find(r=>r[0]===rcol)[1],col:rcol,sub:'',btn:'Сменить',act:()=>{rcol=nx[0];if(tk)pickIt('r',[tr.r[0],rcol],mRim);else mRim();}},...RD.map(r=>it('r',[r[0],rcol],r[1],null,mRim))],mRim);}
function mNeon(){list('Неон','Ночью светится особенно красиво',[...(O.t&&O.t.n?[{label:'Снять неон',sub:'Бесплатно',btn:'Снять',act:()=>{delete O.t.n;tr=tk=null;shw();mNeon();}}]:[]),...NC.map(n=>it('n',n[0],n[1],n[0]==='rainbow'?'#ff9f1c':n[0],mNeon))],mNeon);}
function mEng(){const e=O.t&&O.t.e||0;openPanel('Мотор',`Сейчас: ${EN[e][0]}, ${Math.round(CT[C.type].max*(1+.07*e)*4.6)} км/ч`,[...EN.slice(1).map((m,i)=>{const l=i+1;return {label:m[0],sub:`до ${Math.round(CT[C.type].max*(1+.07*l)*4.6)} км/ч, разгон лучше на ${16*l}%`,btn:l<=e?'Стоит':'$'+m[1],dis:l!==e+1||player.money<m[1],act:()=>{tk='e';tr={e:l};buy(mEng);}};}),{label:'Назад',sub:'',btn:'‹',act:main}]);}
function cam(){if(!C)return false;if(!panelOpen){done();return false;}ang+=dt*.22;const a=.55+Math.sin(ang)*.75,d=isTouch?6.6:6.2,k=isTouch?1.5:1.35;const s=Math.sin(a+Math.PI/2),c=Math.cos(a+Math.PI/2);camera.position.set(X+s*d,1.75,Z+c*d*.62-1.2);camera.fov=50;camera.updateProjectionMatrix();const f=V(X-camera.position.x,0,Z-camera.position.z).normalize();camera.lookAt(X+f.z*k,.75,Z-f.x*k);neon();return true;}
let hu=0;function neon(){hu=(hu+dt*.18)%1;for(const c of cars){const n=c.g.userData.neon;if(n)for(const m of n)m.color.setHSL(hu,1,.55);}}
function build(){G=new THREE.Group();G.position.set(X,0,Z);scene.add(G);const L=[[bx(7.6,.03,5.8,0,Y+.015,0),'#2a2d33'],[bx(.18,3.3,5.8,-3.7,Y+1.65,0),'#e8e6e1'],[bx(7.8,.22,6.2,0,3.55,0),'#23262c'],[bx(.14,.6,6.3,3.92,3.62,0),'#6a00f4']];for(const s of [-1,1]){L.push([bx(.16,3.3,.16,3.7,Y+1.65,s*2.85),'#23262c'],[bx(3.2,2.6,.1,-2.1,Y+1.3,s*2.9),'#c9c6bf']);addRect(X+3.6,Z+s*2.85-.12,X+3.8,Z+s*2.85+.12);addRect(X-3.7,Z+s*2.9-.08,X-.5,Z+s*2.9+.08);}addRect(X-3.8,Z-2.9,X-3.6,Z+2.9);
 for(let i=0;i<7;i++)for(let j=0;j<5;j++)if((i+j)%2)L.push([bx(1.05,.006,1.12,-3.15+i*1.05,Y+.034,-2.24+j*1.12),'#3b3f47']);
 L.push([bx(.5,.95,1.3,-3.3,Y+.48,-1.9),'#d00000'],[bx(.52,.04,1.34,-3.3,Y+.97,-1.9),'#17181b']);for(let i=0;i<5;i++)L.push([bx(.02,.02,1.1,-3.04,Y+.15+i*.17,-1.9),'#c9ced4']);for(let i=0;i<4;i++)L.push([new THREE.TorusGeometry(.24,.1,10,24).rotateX(Math.PI/2).translate(-3.25,Y+.12+i*.2,2.2),'#17181b']);
 const m=new THREE.Mesh(mg(L),vm);m.castShadow=m.receiveShadow=true;G.add(m);const lm=new THREE.MeshBasicMaterial({color:'#fffaf0'}),pk=new THREE.MeshBasicMaterial({color:'#ff00c8'}),cy=new THREE.MeshBasicMaterial({color:'#00e5ff'});for(const z of [-1.6,1.6]){const l=new THREE.Mesh(bx(5.6,.05,.16,0,3.42,z),lm);G.add(l);}for(const [s,q] of [[-1,pk],[1,cy]])G.add(new THREE.Mesh(tube([-3.58,Y+.2,s*2.4],[-3.58,3.2,s*2.4],.03,.03,8),q));
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.9),new THREE.MeshBasicMaterial({map:METRO.kit.cv(1024,200,x=>{x.fillStyle='#16161d';x.fillRect(0,0,1024,200);x.strokeStyle='#00e5ff';x.lineWidth=8;x.strokeRect(12,12,1000,176);x.fillStyle='#ff4dd8';x.font="bold 128px 'Russo One',Rubik,sans-serif";x.textAlign='center';x.textBaseline='middle';x.fillText('ТЮНИНГ',512,108);})}));sg.position.set(4,4.1,0);sg.rotation.y=Math.PI/2;G.add(sg);G.add(new THREE.Mesh(bx(.1,.98,4.7,3.93,4.1,0),new THREE.MeshLambertMaterial({color:'#16161d'})));
 const r=new THREE.Mesh(new THREE.TorusGeometry(1.2,.05,8,40).rotateX(Math.PI/2),cy);r.position.set(0,Y+.06,0);G.add(r);ring=r;
 const s=document.createElement('style');s.textContent='body.tune #panel{background:none!important;justify-content:flex-start!important;align-items:center;padding-left:max(14px,env(safe-area-inset-left))}body.tune #panel .card{width:min(400px,44vw);max-height:92vh;overflow:auto}body.tune #hud,body.tune #right,body.tune #touch,body.tune #drvMode,body.tune #prompt{opacity:0}';document.head.appendChild(s);}
let msgT=0,ring=null;function upd(){if(!G&&LAX&&METRO.kit)build();if(!G)return;const d=d2(WP,V(X,0,Z));G.visible=d<260;neon();if(C&&!panelOpen)done();const c=player.car;if(used&&(!cars.includes(used)||d2(used.g.position,V(X,0,Z))>4.5))used=null;if(c&&c!==used&&OW()&&!mission&&!W.level&&!panelOpen&&!cut.active&&d2(c.g.position,V(X,0,Z))<2.3&&Math.abs(c.speed)<.8){if(!c.own){if(now>msgT){msgT=now+8;toast('Тюнинг только для своей машины. Купи её в салоне рядом');}return;}begin(c);}}
return{apply,upd,cam,begin,PC,EN,X,Z,buy,pickIt,mPaint,mRim,mNeon,mEng,get C(){return C;}};})();

// ===== своя пиццерия =====
const BIZ=(()=>{const V=(x,y,z)=>new V3(x,y,z),P0=8000,F0=()=>({own:0,cr:0,ov:0,mn:0,cash:0,all:0});let B=F0(),I=null,sg=null,sc=[],full=0,ct=0;
const cap=()=>2500*(1+B.ov),rate=()=>B.own?Math.round(B.cr*30*(1+.35*B.ov)*(1+.25*B.mn)):0,open=h=>h>=9&&h<23;
const HC=n=>500*(n+1),OC=[2500,5000,9000],MC=[1500,3000,6000],MN=['Обычное меню','Острая пепперони','Четыре сыра','Фирменная «Макс»'];
function add(n){if(!B.own||!n)return;B.cash=Math.min(cap(),B.cash+n);}
function pass(h){const a=B.cash;add(rate()*Math.min(14,h));return Math.round(B.cash-a);}
function hall(In,c){I=In;const {add:ad,box,ox,oz,prop,clerk}=c;box(0,-3,9,1.1,1.1,'#7a4b2a');box(0,-3,9.2,.09,1.3,'#e8e2d6',1.1,false);prop('oven',-6.4,-6.6,0,1,3.6,2.4);prop('fridge',4,-7.4,0,1.1,1.1,1);prop('fridge',5.2,-7.4,0,1.1,1.1,1);box(8,-7.4,3.6,.95,.9,'#adb5bd');prop('plant',10,6.6,0,1,.8,.8);prop('plant',-10,6.6,2,1,.8,.8);for(const [x,z,r] of [[-7,2.6,0],[6.6,2.6,.3],[-3.8,.6,1.2],[3.6,.6,1.8]])prop('cafe',x,z,r,1,1.5,2);
 const M=METRO.kit.cv(1024,420,(x,w,h)=>{x.fillStyle='#1b1d22';x.fillRect(0,0,w,h);x.fillStyle='#ffd166';x.font="bold 64px 'Russo One',Rubik,sans-serif";x.fillText('МЕНЮ',40,80);x.font="40px Rubik,sans-serif";[['Маргарита','$9'],['Пепперони','$11'],['Четыре сыра','$12'],['Грибная','$10'],['Фирменная','$15']].forEach(([a,b],i)=>{x.fillStyle='#fff';x.fillText(a,40,150+i*56);x.fillStyle='#ff8c42';x.fillText(b,440,150+i*56);});x.translate(780,230);x.fillStyle='#e09f3e';x.beginPath();x.arc(0,0,150,0,7);x.fill();x.fillStyle='#f6d365';x.beginPath();x.arc(0,0,128,0,7);x.fill();x.fillStyle='#c1121f';for(let i=0;i<9;i++){x.beginPath();x.arc(Math.cos(i*2.4)*(30+i*9),Math.sin(i*2.4)*(30+i*9),20,0,7);x.fill();}});const m=ad(new THREE.PlaneGeometry(5.4,2.2),new THREE.MeshBasicMaterial({map:M}),0,3,-7.95);
 clerk({m:'fshirt',shirt:'#fff',pants:'#222',skin:'#e0ac69',hair:'#3b2a1a',hat:'#e63946'},0,-4.5);I.spot=V(ox,0,oz-1.8);I.eat={x:ox+3.3,z:oz-1.8,r:1.25,k:'pizza',t:'Пиццерия',p:'заказать еду'};
 sg=ad(new THREE.PlaneGeometry(13,2.3),new THREE.MeshBasicMaterial({map:textTex('ПИЦЦЕРИЯ МАКСА','#e63946','#fff')}),0,6.75,9.28);sg.visible=!!B.own;}
const act=()=>{if(!B.own){openPanel('Пиццерия «Уголёк»','Хозяин уезжает и продаёт пиццерию. Купишь, и она будет приносить деньги, пока ты занят своими делами.',[{label:'Купить пиццерию',sub:'Сразу с одним курьером',btn:'$'+P0,dis:player.money<P0,act(){give(-P0);B.own=1;B.cr=1;sync();sfx.cash();closePanel();big('Пиццерия теперь твоя!','Нанимай курьеров и забирай выручку',3.5);try{saveGame(true);}catch(e){}}}]);return;}
 const up=(l,s,p,f)=>({label:l,sub:s,btn:p==null?'Максимум':'$'+p,dis:p==null||player.money<p,reopen:act,act(){give(-p);f();sync();sfx.cash();try{saveGame(true);}catch(e){}}});
 openPanel('Пиццерия Макса',`Доход $${rate()} за игровой час (30 секунд), открыто с 9 до 23. Всего заработано $${Math.round(B.all)}.`,[{label:`В кассе $${Math.floor(B.cash)}`,sub:`Помещается $${cap()}`,btn:'Забрать',dis:B.cash<1,reopen:act,act(){const n=Math.floor(B.cash);B.cash=0;B.all+=n;full=0;give(n);sfx.cash();toast('+$'+n+' из пиццерии');}},
  up(`Курьеры: ${B.cr} из 5`,'Каждый развозит заказы на скутере',B.cr<5?HC(B.cr):null,()=>B.cr++),up(`Печь: уровень ${B.ov+1}`,'Готовит быстрее, и касса вместительнее',OC[B.ov],()=>B.ov++),up('Меню: '+MN[B.mn],B.mn<3?'Дальше: '+MN[B.mn+1]:'Лучше не бывает',MC[B.mn],()=>B.mn++),
  {label:'Развезти заказы самому',sub:'5 доставок, чаевые твои',btn:'Поехали',dis:!!mission,act(){closePanel();startMission('Своя доставка',pizzaJob);}}]);};
function sync(){if(sg)sg.visible=!!B.own;if(!I)return;const n=B.own?B.cr:0;while(sc.length>n)scene.remove(sc.pop());while(sc.length<n){const i=sc.length,g=makeCarMesh('scooter','#e63946');g.position.set(I.o.x-9.6+i*1.25,footY(I.o.x-9.6+i*1.25,I.o.z+10.6),I.o.z+10.6);g.rotation.y=.35;scene.add(g);sc.push(g);}}
const look=()=>({m:'tee',shirt:'#e63946',pants:'#22262e',hat:'#e63946',skin:pick(SKIN),hair:'#2b1d14'});
function upd(){if(!B.own||!OW())return;const h=FIT.F.hr;if(open(h))add(rate()*dt/30);if(B.cash>=cap()&&!full&&!mission&&!cut.active){full=1;toast('Касса в пиццерии полная, забери деньги');}
 ct-=dt;if(ct<=0){ct=4;for(const g of sc)g.visible=d2(g.position,WP)<130;if(open(h))for(const c of cars)if(c.type==='scooter'&&c.ai==='traffic'&&!c.rider&&!c.look&&!c.bz&&cars.filter(q=>q.bz).length<B.cr){c.bz=1;c.look=look();}}}
function load(d){B=Object.assign(F0(),d||{});full=0;sync();}
return{get B(){return B;},upd,hall,act,load,pass,rate,cap,sync,get price(){return P0;}};})();

// ===== собака Макса =====
const PET=(()=>{const V=(x,y,z)=>new V3(x,y,z),{mg,tube,vm}=CITY.kit,bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),NM=['Бублик','Уголёк','Какао','Снежок','Дымок'],SZ=[.95,1.08,1,.85,1.05],PR=300;let D=null,o=null,A=null,show=[],pos=null,en=null,bt=0,sc=0,hp=0;
// движение и поза собаки: идёт к точке, сидит, прыгает
function step(q,tx,tz,mx,sitOk,look,ff){const P=q.g.position;let dx=tx-P.x,dz=tz-P.z,d=Math.hypot(dx,dz);const v=d<.2?0:Math.min(mx,d*2.8+(ff||0)),s=Math.min(d,v*dt);if(d>.01){P.x+=dx/d*s;P.z+=dz/d*s;}q.sp+=(v-q.sp)*Math.min(1,dt*7);const w0=q.sp>.35?Math.atan2(dx,dz):look?Math.atan2(look.x-P.x,look.z-P.z):q.g.rotation.y;q.g.rotation.y+=wrapA(w0-q.g.rotation.y)*Math.min(1,dt*(q.sp>.35?9:4));
 const fy=player.inside&&roomAt(P)?.29:footY(P.x,P.z);q.y+=(fy-q.y)*Math.min(1,dt*12);q.t+=dt;q.ph+=q.sp*dt*(q.sp>3.2?5:7.2)/q.s;const w=Math.min(1,q.sp/.5),a=w*(.42+Math.min(.42,q.sp*.06)),c=Math.sin(q.ph),run=q.sp>3.2,si=q.sit+=((q.sp<.15&&sitOk?1:0)-q.sit)*Math.min(1,dt*3),hop=q.hop=Math.max(0,(q.hop||0)-dt*2.6),j=Math.sin(hop*Math.PI);P.y=q.y+j*.45+(run?Math.max(0,Math.sin(q.ph))*.07:0);
 const f=[c,-c,run?c*.8:-c,run?-c*.8:c];q.L.forEach((l,i)=>{l.rotation.x=-f[i]*a+(i>1?-1.15*si+j*.7:.1*si-j*1.1);if(i>1)l.position.set(i===2?-.09:.09,.395-.2*si,-.24+.03*si);});q.b.position.y=.5+Math.abs(Math.cos(q.ph))*.016*w-.075*si;q.b.rotation.x=-.42*si-j*.5+(run?Math.sin(q.ph)*.09:0);
 q.head.rotation.x+=(.05+.42*si+(q.bk>now?-.35*Math.abs(Math.sin(now*14)):0)-q.head.rotation.x)*Math.min(1,dt*9);q.head.rotation.y+=((look?0:Math.sin(q.t*.7)*.45)-q.head.rotation.y)*Math.min(1,dt*3);q.tail.rotation.y=Math.sin(q.t*(q.hap>now?22:11))*(q.hap>now?.85:.5);q.tail.rotation.x=.2;}
function mk(k){const q=CITY.mkDog(k,SZ[k]);q.leash.visible=false;q.y=0;return q;}
function woof(q){q.bk=now+.6;CITY.barkS(q);}
function load(d){D=d&&d.k!=null?{k:d.k}:null;if(o){scene.remove(o.g);scene.remove(o.leash);o=null;}if(D){o=mk(D.k);home();}}
const home=()=>{const r=player.g.rotation.y;o.g.position.set(ppos.x-Math.sin(r)*1.2,ppos.y,ppos.z-Math.cos(r)*1.2);o.y=ppos.y;};
function adopt(k){give(-PR);load({k});sfx.ok();closePanel();big(NM[k]+' теперь твой друг!','Ходит за тобой и помогает в драке',3.5);woof(o);o.hap=now+6;try{saveGame(true);}catch(e){}}
const act=()=>openPanel('Приют «Хвост»',D?`С тобой уже живёт ${NM[D.k]}. Можно поменяться, прежний пёс поедет к бабушке на дачу.`:'Выбери друга. Он ходит за Максом и помогает, если нападут.',NM.map((n,k)=>({label:n,col:CITY.COATS[k][0],sub:['Рыжий и весёлый','Чёрный, самый смелый','Коричневый, любит гладиться','Белый с пятнами, маленький','Серый и быстрый'][k],btn:D&&D.k===k?'С тобой':'$'+PR,dis:D&&D.k===k||player.money<PR,act:()=>adopt(k)})));
const okD=()=>D&&o&&o.g.visible&&!player.car&&!FUN.on&&!panelOpen&&!cut.active;
const nearD=()=>okD()&&!W.level&&!en&&d2(o.g.position,ppos)<1.75&&player.aSpd<.3&&now>hp;
const nearP=()=>pos&&OW()&&!mission&&!player.inside&&!player.car&&d2(pos,ppos)<1.9;
function prompt(){if(nearP())return 'F — взять собаку из приюта';if(nearD()&&!player.inside)return 'F — погладить: '+NM[D.k];return '';}
function doAct(){if(nearP()){act();return true;}if(nearD()&&!player.inside){hp=now+5;o.hap=now+4;o.hop=1;woof(o);toast(pick(['Хвост виляет как вентилятор','Хороший пёс!','Лизнул руку','Очень рад!']));return true;}return false;}
function foe(){let b=null,m=15;for(const p of people){if(p.ko||!p.g.visible||!(p.kind==='enemy'||p.kind==='target')||!p.aggro||p.invuln)continue;const d=d2(p.g.position,ppos);if(d<m){m=d;b=p;}}return b;}
function build(){const sol=(x,z)=>{for(let a=-3.4;a<=3.4;a+=.85)for(let b=-3;b<=3;b+=.75)if(solid(x+a,z+b)||Math.abs(footY(x+a,z+b)-footY(x,z))>.06||LAX.flatD(x+a,z+b)<.6)return true;for(const n of LAX.pn)if(Math.hypot(n.x-x,n.z-z)<9)return true;return false;};let c=null;for(let r=0;r<90&&!c;r+=3)for(let k=0;k<20&&!c;k++){const a=k/20*6.283,x=846+Math.cos(a)*r,z=-58+Math.sin(a)*r;if(!sol(x,z))c=[x,z];}if(!c)c=[862,-24];const [x,z]=c,y=footY(x,z);A=new THREE.Group();A.position.set(x,y,z);scene.add(A);
 const L=[[bx(1.5,.95,1.3,-2,.48,-1.7),'#b5651d'],[bx(.6,.62,.03,-2,.34,-1.04),'#1c120c']];for(const s of [-1,1]){const g=new THREE.BoxGeometry(1.0,.07,1.6);g.rotateZ(-s*.62);g.translate(-2+s*.42,1.2,-1.7);L.push([g,'#7f1d1d']);}
 const pk=(x0,z0,x1,z1)=>{const n=Math.round(Math.hypot(x1-x0,z1-z0)/.28);for(let i=0;i<=n;i++)L.push([bx(.09,.62,.09,x0+(x1-x0)*i/n,.31,z0+(z1-z0)*i/n),'#f1f3f5']);for(const h of [.2,.48])L.push([bx(Math.abs(x1-x0)+.05,.06,Math.abs(z1-z0)+.05,(x0+x1)/2,h,(z0+z1)/2),'#e3e6e9']);addRect(x+Math.min(x0,x1)-.06,z+Math.min(z0,z1)-.06,x+Math.max(x0,x1)+.06,z+Math.max(z0,z1)+.06);};pk(-3,-2.6,3,-2.6);pk(-3,-2.6,-3,1.4);pk(3,-2.6,3,1.4);pk(-3,1.4,3,1.4);
 for(const [q,c] of [[.6,'#3a86ff'],[1.2,'#e63946']])L.push([new THREE.CylinderGeometry(.17,.21,.1,18).translate(q,.05,-1.9),c]);for(const s of [-1,1])L.push([bx(.09,2.3,.09,s*1.45,1.15,1.62),'#7a4b2a']);L.push([bx(3.1,.75,.08,0,2.15,1.62),'#7a4b2a']);const m=new THREE.Mesh(mg(L),vm);m.castShadow=m.receiveShadow=true;A.add(m);
 const s=new THREE.Mesh(new THREE.PlaneGeometry(2.95,.62),new THREE.MeshBasicMaterial({map:textTex('ПРИЮТ ХВОСТ','#2a9d8f','#fff')}));s.position.set(0,2.15,1.67);A.add(s);const r=new THREE.Mesh(new THREE.TorusGeometry(.85,.055,8,36).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#2ec4b6'}));r.position.set(0,.07,2.9);A.add(r);pos=V(x,0,z+2.9);
 for(const [k,a,b] of [[0,-.6,.2],[1,1.2,-.6],[3,2,.5],[4,-1.9,-.2]]){const q=mk(k);q.g.position.set(x+a,y,z+b);q.y=y;q.hm=[x+a,z+b];q.tg=q.hm;q.nx=rnd(1,6);show.push(q);}}
function upd(){if(!A){if(CITY.CARTS.length&&LAX.G)build();return;}const v=d2(WP,pos)<120;A.visible=v;for(const q of show){q.g.visible=v&&!(D&&D.k===q.k);if(!q.g.visible)continue;q.nx-=dt;if(q.nx<0){q.nx=rnd(3,8);q.tg=[pos.x+rnd(-2.4,2.4),pos.z-2.9+rnd(-.8,1)];if(d2(ppos,pos)<9&&Math.random()<.4)woof(q);}const nr=d2(ppos,pos)<5;step(q,q.tg[0],q.tg[1],1.3,true,nr?ppos:null);}
 if(!D||!o)return;const hid=!!player.car||METRO.on||ppos.x>2500||cut.active||FUN.on&&FUN.on!=='gym'||player.g.visible===false||busyRespawn;if(hid){o.g.visible=false;o.was=1;return;}if(o.was||d2(o.g.position,ppos)>26){o.was=0;home();}o.g.visible=true;
 sc-=dt;if(sc<=0){sc=.4;const e=foe();if(e&&e!==en&&!(o.wf>now)){o.wf=now+6;woof(o);}en=e;}if(en&&en.ko)en=null;
 if(en){const E=en.g.position,d=d2(E,o.g.position);step(o,E.x,E.z,8.5,false,E);if(d<1.35&&now>bt){bt=now+1.15;o.hop=1;damage(en,13,false);hitFx(E.x,.9,E.z);noise(.1,500,.12);if(en&&!en.ko){const s=o.g.rotation.y;E.x+=Math.sin(s)*.25;E.z+=Math.cos(s)*.25;}}return;}
 const r=player.g.rotation.y,x=ppos.x-Math.sin(r)*.55+Math.cos(r)*.95,z=ppos.z-Math.cos(r)*.55-Math.sin(r)*.95,dd=d2(o.g.position,ppos),mv=player.aSpd>.4;const go=mv||dd>1.5,tx=go?x:o.g.position.x,tz=go?z:o.g.position.z;step(o,tx,tz,clamp(player.aSpd*1.3+1.5,2.4,10),!mv,ppos,mv?player.aSpd*.85:0);
 const P=o.g.position,b={x:P.x,z:P.z};if(solid(P.x,P.z)){pushOut(P,.2);if(d2(P,b)>2)home();}if(now>(o.bark||0)){o.bark=now+rnd(18,45);if(Math.random()<.5)woof(o);}}
return{upd,load,prompt,act:doAct,build,NM,get D(){return D;},get o(){return o;},get pos(){return pos;},get en(){return en;}};})();
// ===== дома, мебель и гараж =====
const HM=id=>id==='home'||id==='loft'||id==='villa';
const HOUSE=(()=>{const V=(x,y,z)=>new V3(x,y,z),{mg,ell,tube,vm}=CITY.kit,FY=.29,IDS=['home','loft','villa'],NM={home:'Дом Макса',loft:'Лофт',villa:'Вилла «Закат»',garage:'Гараж'},PR={loft:15000,villa:60000,garage:4000};
const ix=g=>{if(!g.index){const n=g.attributes.position.count,I=[];for(let i=0;i<n;i++)I.push(i);g.setIndex(I);}return g;};
const bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
// коробка с мягкими краями: x,y,z = центр
const rb=(w,h,d,x,y,z,r)=>{r=Math.min(r||.06,w/2.05,h/2.05,d/2.05);const a=w/2-r,b=h/2-r,q=Math.min(Math.min(a,b)*.4,r*1.6),s=new THREE.Shape();s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);return ix(new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:4}).translate(x,y,z-d/2+r));};
const cyl=(r0,r1,h,x,y,z,n)=>new THREE.CylinderGeometry(r0,r1,h,n||24).translate(x,y,z);
const mesh=L=>{const m=new THREE.Mesh(mg(L),vm);m.castShadow=m.receiveShadow=true;return m;};
const lit=c=>new THREE.MeshBasicMaterial({color:c});
// ---------- телевизор: один экран на все дома
let tvC=null,tvT=null,tvN=0,tvOn=0,tvF=0;function tvTex(){if(tvT)return tvT;tvC=document.createElement('canvas');tvC.width=384;tvC.height=216;tvT=new THREE.CanvasTexture(tvC);tvDraw(0);return tvT;}
function tvDraw(t){const x=tvC.getContext('2d'),W=384,H=216;if(!tvOn){x.fillStyle='#0b0d12';x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(.5,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);tvT.needsUpdate=true;return;}
 const ch=tvN%3;if(ch===0){x.fillStyle='#7cc6f2';x.fillRect(0,0,W,H);x.fillStyle='#ffe28a';x.beginPath();x.arc(310,44,22,0,7);x.fill();for(let i=0;i<7;i++){const X=((i*80-t*50)%560+560)%560-90,h=50+(i*37)%50;x.fillStyle=['#e88f6a','#6aa5a9','#d9b36c'][i%3];x.fillRect(X,140-h,62,h);x.fillStyle='#fff8';for(let k=0;k<6;k++)x.fillRect(X+8+(k%3)*18,148-h+(k/3|0)*20,10,11);}x.fillStyle='#4b4f58';x.fillRect(0,140,W,76);x.fillStyle='#ffd166';for(let i=0;i<8;i++)x.fillRect(((i*70-t*170)%560+560)%560-80,176,36,5);const b=Math.sin(t*9)*2;for(const [X,c] of [[120+Math.sin(t)*30,'#e63946'],[250+Math.sin(t*.8)*20,'#2b9348']]){x.fillStyle=c;x.beginPath();x.roundRect?x.roundRect(X-38,146+b,76,20,7):x.rect(X-38,146+b,76,20);x.fill();x.fillRect(X-20,132+b,42,18);x.fillStyle='#17181b';for(const q of [-22,22]){x.beginPath();x.arc(X+q,168,9,0,7);x.fill();}}}
 else if(ch===1){for(let i=0;i<8;i++){x.fillStyle=i%2?'#3f9a46':'#4aab52';x.fillRect(i*48,0,48,H);}x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(10,10,W-20,H-20);x.beginPath();x.moveTo(W/2,10);x.lineTo(W/2,H-10);x.arc(W/2,H/2,34,-Math.PI/2,4.72);x.stroke();const bxX=W/2+Math.sin(t*1.1)*140,bY=H/2+Math.sin(t*1.7)*66;for(let i=0;i<10;i++){const a=i*1.9,X=W/2+Math.cos(a)*110*(.5+(i%3)*.3)+(bxX-W/2)*.4+Math.sin(t*2+i)*9,Y=H/2+Math.sin(a)*70+Math.cos(t*1.8+i*2)*8;x.fillStyle=i%2?'#e63946':'#fff';x.beginPath();x.arc(X,Y,8,0,7);x.fill();x.fillStyle='#2b1d14';x.beginPath();x.arc(X,Y,4,0,7);x.fill();}x.fillStyle='#fff';x.beginPath();x.arc(bxX,bY,5,0,7);x.fill();x.fillStyle='#16161dcc';x.fillRect(18,16,130,26);x.fillStyle='#fff';x.font='bold 16px Rubik,sans-serif';x.fillText('Чайки 2 : 1 Крабы',24,34);}
 else{x.fillStyle='#1d3557';x.fillRect(0,0,W,H);x.fillStyle='#274b78';for(let i=0;i<6;i++)x.fillRect(i*70,40+((i*53)%60),50,150);x.fillStyle='#f0c39c';x.beginPath();x.arc(120,86,27,0,7);x.fill();x.fillStyle='#4a2c1a';x.beginPath();x.arc(120,76,28,3.1,6.3);x.fill();x.fillStyle='#c1121f';x.fillRect(82,112,76,70);x.fillStyle=Math.sin(t*14)>0?'#7a2a2a':'#c86b6b';x.fillRect(112,98,16,Math.sin(t*14)>0?6:3);x.fillStyle='#ffd166';x.beginPath();x.arc(275,92,46,0,7);x.fill();x.fillStyle='#c1121f';for(let i=0;i<6;i++){x.beginPath();x.arc(275+Math.cos(i+t*.4)*26,92+Math.sin(i+t*.4)*26,7,0,7);x.fill();}x.fillStyle='#c1121f';x.fillRect(0,176,W,40);x.fillStyle='#fff';x.font='bold 19px Rubik,sans-serif';const s='ВЕНИС ТВ: в городе самая быстрая доставка пиццы · завтра солнечно · ';x.fillText(s+s,-((t*60)%x.measureText(s).width),203);}
 tvT.needsUpdate=true;}
const scr=(g,w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tvTex()}));m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m;};
const rug=(g,x,z,w,d,k)=>{const C=[null,['#1d3557','#a8dadc','#457b9d'],['#2b2d31','#ffd166','#3d4048'],['#7c2f5a','#ffd6e8','#a84a80']][k],map=C?METRO.kit.cv(512,348,(q,W,H)=>{q.fillStyle=C[0];q.fillRect(0,0,W,H);q.strokeStyle=C[1];q.lineWidth=8;q.strokeRect(20,20,W-40,H-40);for(let i=0;i<8;i++)for(let j=0;j<5;j++){q.fillStyle=(i+j)%2?C[2]:C[1];q.beginPath();const X=70+i*53,Y=62+j*56;if(k===1){q.arc(X,Y,15,0,7);}else if(k===2){q.moveTo(X-20,Y+16);q.lineTo(X,Y-16);q.lineTo(X+20,Y+16);}else for(let a=0;a<10;a++){const r=a%2?8:18;q.lineTo(X+Math.sin(a*.628)*r,Y-Math.cos(a*.628)*r);}q.fill();}for(let i=0;i<9000;i++){q.fillStyle=Math.random()<.5?'#0002':'#fff1';q.fillRect(Math.random()*W,Math.random()*H,1,3);}}):rugTex();const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map}));m.position.set(x,.025,z);m.receiveShadow=true;g.add(m);};
const PP=(k,g,x,z,ry,s,y)=>PRP.put(k,x,y||0,z,ry||0,s||1,g);
// ---------- мебель. Каждый вариант: [название, цена, постройка(g), прямоугольники]
const S0={bed:{n:'Кровать',at:[-8.2,-5.6],v:[['Простая',0,g=>PP('bed',g,-8.2,-5.9),[[-8.2,-5.9,3,3.4]]],
 ['С мягкой спинкой',900,g=>{const L=[[rb(2.5,.34,3,-8.2,.24,-6,.08),'#54606e'],[rb(2.34,.26,2.8,-8.2,.5,-5.95,.1),'#f4f1ea'],[rb(2.42,.14,1.9,-8.2,.6,-5.5,.06),'#3d5a80'],[rb(2.42,.06,.5,-8.2,.68,-6.32,.03),'#e8ecf1']];for(let i=0;i<5;i++)L.push([rb(.52,1.15,.2,-9.24+i*.52,.78,-7.55,.08),'#6b7a8c']);for(const s of [-1,1])L.push([rb(.86,.22,.5,-8.2+s*.55,.74,-7,.1),'#fff'],[rb(.5,.5,.5,-8.2+s*1.62,.25,-7.2,.04),'#c9a77c'],[cyl(.05,.09,.3,-8.2+s*1.62,.65,-7.2),'#8a8f98']);g.add(mesh(L));for(const s of [-1,1]){const m=new THREE.Mesh(cyl(.13,.2,.24,-8.2+s*1.62,.88,-7.2),lit('#ffe9bd'));g.add(m);}},[[-8.2,-6,3.9,3.2]]],
 ['Кровать-болид',2200,g=>{const R='#d62828',L=[[rb(2.2,.42,3.5,-8.2,.34,-5.7,.14),R],[rb(1.5,.3,.9,-8.2,.3,-3.75,.13),R],[rb(2.5,.08,.4,-8.2,.18,-3.4,.03),'#17181b'],[rb(1.8,.2,2.5,-8.2,.58,-6,.08),'#f4f1ea'],[rb(1.86,.12,1.6,-8.2,.67,-5.55,.05),'#1d3557'],[rb(1,.2,.45,-8.2,.74,-6.95,.09),'#fff'],[rb(2.5,.09,.5,-8.2,1.42,-7.45,.03),'#17181b'],[bx(.05,1,.34,-9.0,.95,-7.45),'#17181b'],[bx(.05,1,.34,-7.4,.95,-7.45),'#17181b'],[bx(.22,.012,3.5,-8.55,.557,-5.7),'#fff'],[bx(.22,.012,3.5,-7.85,.557,-5.7),'#fff']];for(const s of [-1,1])for(const z of [-4.15,-6.75])L.push([tube([-8.2+s*1.06,.36,z],[-8.2+s*1.38,.36,z],.36,.36,26),'#17181b'],[tube([-8.2+s*1.37,.36,z],[-8.2+s*1.4,.36,z],.2,.2,18),'#ffd166']);g.add(mesh(L));for(const s of [-1,1])g.add(new THREE.Mesh(ell(.13,.08,.04,-8.2+s*.5,.36,-3.31),lit('#fff6d6')));},[[-8.2,-5.5,2.9,4.5]]],
 ['Королевская',3500,g=>{const W='#5a3620',L=[[rb(2.9,.4,3.2,-8.2,.3,-5.9,.06),W],[rb(2.7,.3,3,-8.2,.6,-5.85,.12),'#f7efe0'],[rb(2.78,.14,2,-8.2,.74,-5.35,.06),'#7b1e3a'],[rb(2.78,.02,.16,-8.2,.82,-4.6,.01),'#e0b04c'],[rb(2.9,1.7,.16,-8.2,1,-7.6,.07),W],[rb(2.3,1.1,.1,-8.2,1.15,-7.5,.05),'#7b1e3a'],[bx(3.2,.14,3.5,-8.2,3,-5.9),W],[bx(3.24,.05,3.54,-8.2,3.02,-5.9),'#e0b04c']];for(const a of [-1,1])for(const b of [-7.5,-4.35])L.push([cyl(.06,.08,2.9,-8.2+a*1.45,1.5,b,14),W],[ell(.1,.1,.1,-8.2+a*1.45,3.16,b),'#e0b04c']);for(const s of [-1,1])L.push([rb(.95,.26,.55,-8.2+s*.62,.86,-6.95,.12),'#fff']);for(const a of [-1,1])for(let i=0;i<7;i++)L.push([cyl(.06,.09,2.5,-8.2+a*1.45,1.68,-7.35+i*.1,8),'#8f2747'],[cyl(.06,.09,2.5,-8.2+a*1.45,1.68,-4.95+i*.09,8),'#8f2747']);g.add(mesh(L));},[[-8.2,-5.9,3.2,3.5]]]]},
 sofa:{n:'Диван',at:[6,-6.2],v:[['Старый диван',0,g=>{PP('sofa',g,6,-6.7,0,1.15);g.add(mesh([[rb(1.5,.07,.8,6,.4,-4.6,.03),'#b08560'],...[-1,1].flatMap(s=>[-1,1].map(q=>[bx(.07,.38,.07,6+s*.66,.19,-4.6+q*.32),'#8a6444']))]));},[[6,-6.7,2.9,1.4],[6,-4.6,1.5,.8]]],
 ['Угловой диван',800,g=>{const C='#4f6d7a',D='#5d7f8e',L=[[rb(4.2,.36,1.1,6,.26,-6.75,.1),C],[rb(4.2,.66,.32,6,.62,-7.32,.12),C],[rb(1.05,.36,2,8.1,.26,-5.6,.1),C]];for(let i=0;i<3;i++)L.push([rb(1.24,.2,.98,4.68+i*1.27,.5,-6.66,.08),D],[rb(1.2,.42,.2,4.68+i*1.27,.8,-7.1,.09),D]);L.push([rb(.98,.2,1.9,8.1,.5,-5.55,.08),D],[rb(.26,.56,1.1,3.95,.42,-6.75,.1),C]);for(const [x,c,r] of [[4.4,'#ffd166',.2],[7.7,'#e76f51',-.2]])L.push([rb(.46,.46,.16,0,0,0,.07).rotateZ(r).rotateX(-.25).translate(x,.82,-6.86),c]);L.push([cyl(.55,.55,.05,5.7,.42,-4.7,36),'#e8e2d6'],[cyl(.05,.05,.4,5.7,.2,-4.7),'#2b2d31'],[cyl(.32,.34,.03,5.7,.02,-4.7,28),'#2b2d31']);g.add(mesh(L));},[[6,-6.85,4.5,1.25],[8.1,-5.5,1.05,2],[5.7,-4.7,1,1]]],
 ['Игровые кресла',1500,g=>{const L=[];[[5,'#d62828'],[7,'#00b4d8']].forEach(([x,c])=>{L.push([rb(.62,.14,.6,x,.52,-6.5,.06),'#1b1d22'],[rb(.14,.17,.6,x-.3,.55,-6.5,.06),c],[rb(.14,.17,.6,x+.3,.55,-6.5,.06),c],[rb(.5,.95,.15,x,1.05,-6.82,.06),'#1b1d22'],[rb(.12,.9,.19,x-.27,1.03,-6.8,.05),c],[rb(.12,.9,.19,x+.27,1.03,-6.8,.05),c],[rb(.32,.18,.1,x,1.38,-6.7,.05),c],[cyl(.035,.035,.34,x,.28,-6.5),'#8d939a']);for(const s of [-1,1])L.push([bx(.05,.24,.05,x+s*.39,.66,-6.55),'#2b2d31'],[rb(.1,.05,.32,x+s*.39,.79,-6.48,.02),'#2b2d31']);for(let i=0;i<5;i++){const a=i*1.2566;L.push([tube([x,.1,-6.5],[x+Math.sin(a)*.34,.07,-6.5+Math.cos(a)*.34],.03,.02,8),'#2b2d31'],[ell(.04,.04,.04,x+Math.sin(a)*.34,.04,-6.5+Math.cos(a)*.34),'#111']);}});L.push([rb(.7,.06,.5,6,.5,-6.3,.03),'#23262c'],[bx(.06,.5,.06,6,.25,-6.3),'#23262c'],[cyl(.045,.04,.13,5.9,.6,-6.3),'#e63946'],[rb(.24,.05,.14,6.15,.55,-6.25,.02),'#f1f3f5']);g.add(mesh(L));},[[5,-6.6,.9,.9],[7,-6.6,.9,.9],[6,-6.3,.7,.5]]]]},
 tv:{n:'Телевизор',at:[6,-2.4],back:1,v:[['Старый телевизор',0,g=>{g.add(mesh([[rb(2.6,.75,.6,6,.375,-2.2,.03),'#7a4b2a'],[rb(1.16,.78,.09,6,1.2,-2.2,.03),'#1b1d22'],[bx(.4,.05,.24,6,.775,-2.2),'#1b1d22']]));scr(g,1.04,.6,6,1.21,-2.25,Math.PI);},[[6,-2.2,2.6,.6]]],
 ['Большой экран',1200,g=>{g.add(mesh([[rb(3,.42,.5,6,.24,-2.1,.05),'#23262c'],[rb(2.7,1.56,.07,6,1.5,-2.1,.03),'#111318'],[bx(.7,.3,.08,6,.58,-2.06),'#111318'],[rb(.28,.9,.3,4.2,.45,-2.15,.05),'#1b1d22'],[rb(.28,.9,.3,7.8,.45,-2.15,.05),'#1b1d22'],...[4.2,7.8].flatMap(x=>[.25,.55].map(y=>[tube([x,y,-2.31],[x,y,-2.29],.09,.1,18),'#6b7280']))]));scr(g,2.58,1.45,6,1.5,-2.145,Math.PI);},[[6,-2.1,3.9,.6]]],
 ['Домашний кинотеатр',4000,g=>{g.add(mesh([[bx(5,.16,.16,6,3.95,-2.05),'#23262c'],[bx(4.9,2.78,.03,6,2.48,-2.03),'#111318'],[rb(.4,1.5,.4,3.3,.75,-2.2,.06),'#1b1d22'],[rb(.4,1.5,.4,8.7,.75,-2.2,.06),'#1b1d22'],...[3.3,8.7].flatMap(x=>[.4,.8,1.15].map(y=>[tube([x,y,-2.42],[x,y,-2.39],y>1?.07:.13,y>1?.08:.14,20),'#6b7280'])),[rb(.5,.2,.4,6,4.3,-7.2,.04),'#e9ecef'],[bx(.05,.6,.05,6,4.65,-7.2),'#8d939a']]));scr(g,4.7,2.64,6,2.48,-2.06,Math.PI);},[[3.3,-2.2,.45,.45],[8.7,-2.2,.45,.45],[6,-2.05,5,.12]]]]},
 kit:{n:'Кухня',at:[9.8,4],v:[['Простая кухня',0,g=>{PP('fridge',g,10.2,3.2,-Math.PI/2);g.add(mesh([[bx(1,.95,3.4,10.3,.475,5.6),'#8d6e63'],[bx(1.05,.06,3.5,10.3,.98,5.6),'#3d2b1f'],...[4.5,5.6,6.7].map(z=>[bx(.02,.7,.98,9.79,.48,z),'#a1887f']),[bx(.5,.03,.6,10.2,1.02,4.8),'#1b1d22']]));},[[10.2,3.2,1,1],[10.3,5.6,1,3.4]]],
 ['Белая с подсветкой',2500,g=>{const L=[[bx(.95,.88,4.6,10.35,.44,4.9),'#f1f3f5'],[rb(1.02,.07,4.7,10.33,.92,4.9,.02),'#c9b79c'],[rb(.95,2.2,1,10.35,1.1,2.05,.03),'#aab2bb'],[bx(.02,.02,.98,9.865,1.35,2.05),'#5b6470'],[bx(.5,.75,4.5,10.6,2.3,4.95),'#f1f3f5'],[bx(.52,.02,.62,10.3,.965,4.2),'#17181b'],[bx(.5,.02,.6,10.25,.962,6),'#8d939a'],[tube([10.6,.95,6],[10.6,1.28,6],.02,.02,8),'#c9ced4'],[tube([10.6,1.28,6],[10.35,1.26,6],.02,.018,8),'#c9ced4'],[bx(.03,.4,.6,9.865,.48,4.2),'#23262c']];for(let i=0;i<5;i++)L.push([bx(.012,.8,.012,9.87,.44,2.7+i*.92),'#adb5bd']);for(const z of [1.75,2.35])L.push([bx(.04,.5,.03,9.85,1.6,z),'#5b6470']);for(let i=0;i<4;i++)L.push([ell(.05,.05,.05,10.4+(i%2)*.09,1.0,5.05+(i>1)*.1),['#d62828','#f6a21a','#7cb518','#d62828'][i]]);g.add(mesh(L));g.add(new THREE.Mesh(bx(.1,.02,4.3,10.6,1.91,4.95),lit('#fff3cf')));},[[10.35,4.4,1.05,5.7]]],
 ['Чёрная с островом',4500,g=>{const L=[[bx(.95,.88,4.6,10.35,.44,4.9),'#23262c'],[rb(1.02,.07,4.7,10.33,.92,4.9,.02),'#e8e2d6'],[rb(.95,2.2,1.1,10.35,1.1,2,.03),'#17181b'],[bx(.5,.75,4.5,10.6,2.3,4.95),'#5a3620'],[bx(.52,.02,.62,10.3,.965,4.2),'#111'],[bx(.03,.4,.6,9.865,.48,4.2),'#8d939a'],[bx(1,.88,2.2,7.7,.44,5),'#5a3620'],[rb(1.25,.08,2.6,7.7,.92,5,.03),'#e8e2d6'],[cyl(.2,.14,.12,7.7,1.02,5.2),'#3a86ff']];for(let i=0;i<5;i++)L.push([ell(.07,.07,.07,7.62+(i%3)*.08,1.1,5.12+(i%2)*.12),['#d62828','#f6a21a','#7cb518'][i%3]]);for(const z of [4.4,5.6])L.push([cyl(.19,.17,.07,6.6,.72,z),'#d9b98a'],[cyl(.03,.03,.7,6.6,.35,z),'#8d939a'],[cyl(.2,.21,.03,6.6,.02,z),'#8d939a'],[cyl(.01,.01,1.6,7.7,4.2,z,6),'#111'],[cyl(.06,.22,.24,7.7,3.35,z),'#c98f3d']);g.add(mesh(L));g.add(new THREE.Mesh(bx(.1,.02,4.3,10.6,1.91,4.95),lit('#fff3cf')));for(const z of [4.4,5.6])g.add(new THREE.Mesh(ell(.09,.09,.09,7.7,3.26,z),lit('#fff0c2')));},[[10.35,4.4,1.05,5.8],[7.7,5,1.25,2.6]]]]},
 rug:{n:'Ковёр',at:[6,-4.6],v:[['Бабушкин',0,g=>rug(g,6,-4.6,5,3.4,0),[]],['Морской',300,g=>rug(g,6,-4.6,5.4,3.8,1),[]],['Чёрно-золотой',500,g=>rug(g,6,-4.6,5.4,3.8,2),[]],['Со звёздами',400,g=>rug(g,6,-4.6,5.4,3.8,3),[]]]}};
// ---------- что можно поставить дополнительно
const X0={aqua:{n:'Аквариум',p:1500,at:[-3.6,-7],r:[[-3.6,-7.4,2.6,.85]],f(g,H){g.add(mesh([[rb(2.6,.72,.8,-3.6,.36,-7.4,.03),'#23262c'],[bx(2.5,.06,.74,-3.6,.76,-7.4),'#111318'],[bx(2.5,.08,.74,-3.6,1.96,-7.4),'#111318'],[bx(2.4,.1,.64,-3.6,.84,-7.4),'#e0c48f'],...[-4.5,-3.9,-2.9].flatMap((x,i)=>[0,1,2,3].map(k=>[tube([x+k*.07,.86,-7.5+k*.05],[x+k*.07+.05*Math.sin(k*2+i),1.25+.14*((k+i)%3),-7.5+k*.05],.03,.008,6),['#2b9348','#55a630','#80b918'][i]])),[ell(.2,.14,.15,-3.35,.93,-7.35),'#8d99ae'],[rb(.36,.3,.26,-2.75,1.03,-7.35,.05),'#e76f51']]));
  const w=new THREE.Mesh(bx(2.46,1.12,.7,-3.6,1.36,-7.4),new THREE.MeshPhongMaterial({color:'#4cc9f0',transparent:true,opacity:.3,shininess:140,depthWrite:false,emissive:'#0d5c7a'}));w.renderOrder=2;g.add(w);const bk=new THREE.Mesh(new THREE.PlaneGeometry(2.44,1.1),lit('#0b7fa8'));bk.position.set(-3.6,1.36,-7.74);g.add(bk);
  const fg=mg([[ell(.03,.06,.1,0,0,0),'#fff'],[new THREE.ConeGeometry(.055,.09,8).rotateX(Math.PI/2).scale(.35,1,1).translate(0,0,-.13),'#fff'],[new THREE.ConeGeometry(.03,.06,6).scale(.3,1,1).translate(0,.07,-.01),'#fff'],[ell(.034,.013,.013,0,.018,.062),'#111']]);H.fish=['#ff7b00','#ffd000','#ff006e','#00f5d4','#ff7b00','#f1f3f5','#9b5de5'].map((c,i)=>{const m=new THREE.Mesh(fg,new THREE.MeshLambertMaterial({color:c,vertexColors:true,emissive:c,emissiveIntensity:.35}));g.add(m);return {m,p:i*1.7,s:.35+i*.05,y:1.02+(i*.29)%.75,z:-7.55+(i*.13)%.3};});}},
 arc:{n:'Игровой автомат',p:2000,at:[-.6,-7],r:[[-.6,-7.35,.95,1]],f(g,H){const C='#6a00f4';g.add(mesh([[bx(.06,1.95,.95,-1.02,.975,-7.4),C],[bx(.06,1.95,.95,-.18,.975,-7.4),C],[bx(.8,.85,.8,-.6,.425,-7.42),'#17181b'],[bx(.8,.06,.42,0,0,0).rotateX(.22).translate(-.6,.93,-6.98),'#23262c'],[bx(.8,.9,.1,0,0,0).rotateX(-.2).translate(-.6,1.36,-7.36),'#0b0d12'],[bx(.8,.26,.3,-.6,1.84,-7.1),'#23262c'],[cyl(.012,.012,.13,-.8,1.02,-6.98),'#c9ced4'],[ell(.035,.035,.035,-.8,1.1,-6.98),'#e63946'],...[0,1,2].map(i=>[cyl(.03,.03,.03,-.55+i*.11,.98,-6.96),['#ffd166','#00b4d8','#2b9348'][i]]),[bx(.2,.26,.02,-.6,.45,-7.01),'#3a3d44']]));
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.7,.3*.95),new THREE.MeshBasicMaterial({map:METRO.kit.cv(512,200,q=>{const l=q.createLinearGradient(0,0,512,0);l.addColorStop(0,'#ff006e');l.addColorStop(1,'#ffbe0b');q.fillStyle=l;q.fillRect(0,0,512,200);q.fillStyle='#fff';q.font="bold 74px 'Russo One',Rubik,sans-serif";q.textAlign='center';q.fillText('ПИЦЦА',256,88);q.fillText('БУМ',256,166);})}));m.scale.y=.82;m.position.set(-.6,1.84,-6.945);g.add(m);const s=new THREE.Mesh(new THREE.PlaneGeometry(.7,.74),new THREE.MeshBasicMaterial({map:arcTex()}));s.rotation.x=-.2;s.position.set(-.6,1.37,-7.305);g.add(s);}},
 juke:{n:'Музыка и диско-шар',p:1800,at:[2.2,-7],r:[[2.2,-7.4,1.1,.7]],f(g,H){g.add(mesh([[rb(1.1,1.1,.6,2.2,.55,-7.4,.06),'#7a2e1d'],[tube([2.2,1.1,-7.68],[2.2,1.1,-7.12],.55,.55,32),'#7a2e1d'],[rb(.7,.4,.04,2.2,.45,-7.09,.02),'#e0b04c'],...[0,1,2,3,4].map(i=>[bx(.03,.36,.03,1.95+i*.125,.45,-7.06),'#3d2b1f']),[tube([2.2,1.13,-7.11],[2.2,1.13,-7.08],.3,.3,28),'#17181b'],[tube([2.2,1.13,-7.09],[2.2,1.13,-7.07],.09,.09,18),'#e63946'],[cyl(.01,.01,.6,0,4.7,0,6),'#8d939a']]));H.ar=new THREE.Mesh(new THREE.TorusGeometry(.44,.045,10,40,Math.PI),lit('#ffb703'));H.ar.position.set(2.2,1.12,-7.09);g.add(H.ar);H.ball=new THREE.Mesh(new THREE.IcosahedronGeometry(.34,3),new THREE.MeshStandardMaterial({color:'#dfe6ee',metalness:.7,roughness:.15,flatShading:true,envMapIntensity:1.8,emissive:'#59616e'}));H.ball.position.set(0,4.15,0);g.add(H.ball);
  const t=canvasTex(64,64,q=>{const r=q.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.6,'#ffffff90');r.addColorStop(1,'#ffffff00');q.fillStyle=r;q.fillRect(0,0,64,64);});H.sp=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,color:['#ff006e','#3a86ff','#ffbe0b','#06d6a0','#8338ec'][i%5],transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));m.renderOrder=3;m.visible=false;g.add(m);H.sp.push(m);}}},
 spa:{n:'Джакузи',p:5000,at:[-8.7,.2],r:[[-8.7,.2,3,3]],f(g,H){const L=[[cyl(1.55,1.6,.72,-8.7,.36,.2,44),'#8a5a35'],[new THREE.TorusGeometry(1.46,.14,12,44).rotateX(Math.PI/2).translate(-8.7,.74,.2),'#f1f3f5'],[rb(.8,.2,.5,-7,.1,.2,.03),'#8a5a35']];for(let i=0;i<24;i++){const a=i/24*6.283;L.push([bx(.02,.6,.02,-8.7+Math.cos(a)*1.585,.34,.2+Math.sin(a)*1.585),'#5e3b1f']);}g.add(mesh(L));H.wat=new THREE.Mesh(new THREE.CircleGeometry(1.42,40).rotateX(-Math.PI/2),new THREE.MeshPhongMaterial({color:'#38c6e8',transparent:true,opacity:.82,shininess:160,emissive:'#0a5d78'}));H.wat.position.set(-8.7,.73,.2);g.add(H.wat);const b=canvasTex(64,64,q=>{q.fillStyle='#fff';for(let i=0;i<22;i++){q.globalAlpha=.3+Math.random()*.6;q.beginPath();q.arc(6+Math.random()*52,6+Math.random()*52,1+Math.random()*4,0,7);q.fill();}});H.bub=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:b,transparent:true,depthWrite:false}));m.position.set(-8.7+Math.cos(i*2.4)*(.25+i*.1),.745+i*.001,.2+Math.sin(i*2.4)*(.25+i*.1));m.renderOrder=2;g.add(m);H.bub.push(m);}}},
 book:{n:'Полка с книгами',p:400,at:[-10.2,4.4],r:[[-10.65,4.4,.55,2.3]],f(g){const L=[[bx(.5,.05,2.3,-10.7,2.5,4.4),'#7a4b2a'],[bx(.5,2.5,.05,-10.7,1.25,3.27),'#7a4b2a'],[bx(.5,2.5,.05,-10.7,1.25,5.53),'#7a4b2a'],[bx(.03,2.5,2.3,-10.94,1.25,4.4),'#5e3b1f']],C=['#c1121f','#1d3557','#2a9d8f','#e9c46a','#6a4c93','#f4a261','#588157','#e5e5e5'];for(let r=0;r<5;r++){L.push([bx(.5,.04,2.3,-10.7,.06+r*.49,4.4),'#7a4b2a']);let z=3.33,k=r*3;while(z<5.35){const w=.04+((k*7)%5)*.012,h=.28+((k*11)%6)*.022;if((k+r)%9===8){L.push([ell(.09,.09,.09,-10.65,.17+r*.49,z+.1),'#e0b04c']);z+=.24;}else{L.push([bx(.28,h,w,-10.68,.08+r*.49+h/2,z+w/2),C[(k*5+r)%8]]);z+=w+.004;}k++;}}g.add(mesh(L));}},
 neon:{n:'Неоновая надпись «МАКС»',p:500,at:[-8.2,-6.5],up:1,r:[],f(g,H){H.neon=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:METRO.kit.cv(768,248,q=>{q.clearRect(0,0,768,248);q.textAlign='center';q.textBaseline='middle';q.font="bold 170px 'Russo One',Rubik,sans-serif";q.lineJoin='round';q.shadowColor='#ff2ec4';q.shadowBlur=36;q.strokeStyle='#ff5fd2';q.lineWidth=12;q.strokeText('МАКС',384,130);q.strokeText('МАКС',384,130);q.shadowBlur=0;q.strokeStyle='#fff';q.lineWidth=4;q.strokeText('МАКС',384,130);})}));H.neon.position.set(-8.2,3.85,-7.9);g.add(H.neon);}},
 palm:{n:'Пальмы в горшках',p:250,at:[3.4,6],r:[[3.4,6.8,.7,.7],[-3.4,6.8,.7,.7]],f(g){for(const s of [-1,1]){PP('plant',g,s*3.4,6.8,s,1.5);}}},
 cup:{n:'Полка с кубками',p:600,at:[10,-1.2],r:[[10.6,-1,.6,2.2]],f(g){const L=[[bx(.55,.9,2.2,10.65,.45,-1),'#5a3620'],[bx(.5,.05,2.2,10.68,1.5,-1),'#5a3620'],[bx(.5,.05,2.2,10.68,2.1,-1),'#5a3620'],[bx(.04,1.6,2.2,10.93,1.6,-1),'#3d2b1f']];const cup=(z,y,s,c)=>{L.push([cyl(.09*s,.11*s,.06*s,10.65,y+.03*s,z),'#23262c'],[cyl(.02*s,.05*s,.12*s,10.65,y+.12*s,z),c],[cyl(.12*s,.05*s,.18*s,10.65,y+.26*s,z),c]);for(const q of [-1,1])L.push([new THREE.TorusGeometry(.05*s,.013*s,6,14).rotateY(Math.PI/2).translate(10.65,y+.27*s,z+q*.13*s),c]);};cup(-1.7,.9,1.3,'#e0b04c');cup(-1,.9,1.7,'#ffd000');cup(-.3,.9,1.2,'#c9ced4');cup(-1.5,1.52,1,'#c98f3d');cup(-.9,1.52,1.1,'#e0b04c');cup(-.35,1.52,.9,'#c9ced4');cup(-1,2.12,1.2,'#ffd000');g.add(mesh(L));}}};
// ---------- состояние
const D0=()=>({own:{},f:{home:{},loft:{},villa:{spa:1,aqua:1}},last:'home'});let S=D0(),pv=null,mus=0;const R={},own=id=>id==='home'||!!S.own[id];
function put(h,k){const H=R[h],f=S.f[h],I=H.I;for(const q of [H.g[k]])if(q){scene.remove(q.g);for(const r of q.r){r.x0=r.x1=r.z0=r.z1=1e7;}H.g[k]=null;}for(const e of k==='aqua'?['fish']:k==='juke'?['ar','ball','sp']:k==='spa'?['wat','bub']:k==='neon'?['neon']:[])H[e]=null;
 const s=S0[k],p=pv&&pv.h===h&&pv.k===k?pv.v:null,v=s?(p!=null?p:f[k]||0):(p!=null?p:f[k]);if(!s&&!v)return;const g=new THREE.Group();g.position.set(I.o.x,FY,I.o.z);scene.add(g);const d=s?s.v[v]:null;if(s)d[2](g,H);else X0[k].f(g,H);const r=(s?d[3]:X0[k].r).map(([x,z,w,l])=>addRect(I.o.x+x-w/2,I.o.z+z-l/2,I.o.x+x+w/2,I.o.z+z+l/2));H.g[k]={g,r};
 const P=ppos;if(player.inside===h&&solid(P.x,P.z))pushOut(P,.35);}
const all=h=>{for(const k in S0)put(h,k);for(const k in X0)put(h,k);};
function hall(id,I,c){const {add,box,ox,oz,prop}=c;R[id]={I,g:{}};prop('plant',9.6,-7.1,0,1,.8,.8);prop('plant',-10,6.9,1,.9,.8,.8);prop('cafe',-5.5,4,.4,1,1.6,2.4);I.spot=V(ox-6,0,oz-4);if(id!=='home')I.eat={x:ox+9,z:oz+3.2,r:1.6,k:'home',t:'Холодильник',p:'приготовить поесть'};all(id);
 if(id==='home')return;const st=R[id].sale=new THREE.Group();st.position.set(ox,FY,oz+.4);const m=mesh([[bx(.08,1.5,.08,-.7,.75,0),'#7a4b2a'],[bx(.08,1.5,.08,.7,.75,0),'#7a4b2a'],[rb(1.9,.95,.08,0,1.35,0,.03),'#fff']]);st.add(m);const t=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.85),new THREE.MeshBasicMaterial({map:METRO.kit.cv(512,242,q=>{q.fillStyle='#fff';q.fillRect(0,0,512,242);q.fillStyle='#e63946';q.fillRect(0,0,512,90);q.fillStyle='#fff';q.textAlign='center';q.font="bold 60px 'Russo One',Rubik,sans-serif";q.fillText('ПРОДАЁТСЯ',256,66);q.fillStyle='#16161d';q.font="bold 92px 'Russo One',Rubik,sans-serif";q.fillText('$'+PR[id].toLocaleString('ru-RU'),256,190);})}));t.position.set(0,1.35,.05);st.add(t);scene.add(st);
 outside(id,c);}
const glassy=new THREE.MeshStandardMaterial({color:'#5f8aa6',roughness:.08,metalness:.55,envMapIntensity:1.6});
function outside(id,{add}){const L=[],G=[];if(id==='villa'){const W='#f4f1ea',D='#8a5a35',T='#3a3d44';L.push([bx(13.4,3.5,12,4.4,7.35,-1.6),W],[bx(14.6,.3,13.6,4.4,9.2,-1.2),T],[bx(.5,3.5,.5,-2.6,7.35,4.7),W],[bx(3,3.5,.12,9.6,7.35,4.46),D]);for(let i=0;i<9;i++)L.push([bx(.04,3.5,.03,8.2+i*.34,7.35,4.53),'#6f4527']);
  G.push(bx(9.6,2.7,.08,2.9,7.3,4.45),bx(.08,2.5,9,-2.34,7.2,-1.8),bx(.08,1.8,8,11.13,7.4,-1.8));for(const x of [-1.9,.5,2.9,5.3,7.7])L.push([bx(.08,2.8,.12,x,7.3,4.47),T]);L.push([bx(9.7,.08,.14,2.9,5.95,4.47),T],[bx(9.7,.08,.14,2.9,8.66,4.47),T]);
  L.push([bx(8.8,.1,17,-6.7,5.72,0),'#a9805a']);for(let i=0;i<22;i++)L.push([bx(8.8,.012,.02,-6.7,5.776,-8.2+i*.77),'#7a5a3c']);for(const [x,z,w,d] of [[-6.7,8.6,8.8,.06],[-11.1,0,.06,17],[-6.7,-8.6,8.8,.06]]){G.push(bx(w,.9,d,x,6.3,z));L.push([bx(w+.04,.05,d+.04,x,6.78,z),T]);}
  for(const z of [-4,-1.2]){L.push([rb(.75,.12,1.9,-8.6,6.1,z,.04).rotateY(0),'#fff'],[bx(.7,.26,1.6,-8.6,5.9,z),D],[rb(.75,.12,.8,0,0,0,.04).rotateX(-.8).translate(-8.6,6.35,z-1.1),'#fff']);}
  L.push([cyl(.04,.04,2.6,-7.2,7.05,-2.6),'#e9ecef'],[new THREE.ConeGeometry(1.7,.6,8).translate(-7.2,8.4,-2.6),'#ff7b54'],[cyl(.45,.45,.05,-5.4,6.35,2,24),'#fff'],[cyl(.04,.04,.55,-5.4,6.05,2),T]);for(const [x,z] of [[-10,7.4],[-3.4,7.4],[-10,-7.4]])L.push([cyl(.42,.3,.6,x,6.08,z),'#e9ecef']);for(const s of [-1,1])L.push([cyl(.34,.26,.7,s*3.1,.52,10.2),'#e9ecef']);}
 else{const B='#9b513d',T='#23262c',H=9.2;const bm=RM('brick',{rx:.35,ry:.35,c:'#a85a45',ns:1.1}),up=add(new THREE.BoxGeometry(24,H,17.6),bm,0,5.6+H/2,-.3);up.castShadow=true;L.push([bx(24.5,.4,18.1,0,5.75+H,-.3),'#6b3a2c'],[bx(24.3,.22,17.9,0,10.1,-.3),'#7c4433']);
  for(let f=0;f<2;f++)for(let i=0;i<5;i++){const x=-9.2+i*4.6,y=8.05+f*4.4;if(!f&&Math.abs(x)<7)y;for(const [z,s] of [[8.52,1],[-9.12,-1]]){G.push(bx(3.2,2.9,.05,x,y,z));for(let k=0;k<=4;k++)L.push([bx(.06,2.95,.1,x-1.6+k*.8,y,z+s*.02),T]);for(let k=0;k<=3;k++)L.push([bx(3.26,.06,.1,x,y-1.45+k*.967,z+s*.02),T]);L.push([bx(3.6,.18,.24,x,y-1.6,z+s*.05),'#c9b79c']);}}
  for(const s of [-1,1])for(let f=0;f<2;f++)for(const z of [-5,0,5]){G.push(bx(.05,2.9,2.6,s*12.02,8.05+f*4.4,z-.3));for(let k=0;k<=3;k++)L.push([bx(.1,2.95,.06,s*12.04,8.05+f*4.4,z-1.6+k*.867),T]);for(let k=0;k<=3;k++)L.push([bx(.1,.06,2.66,s*12.04,6.6+f*4.4+k*.967,z-.3),T]);}
  L.push([cyl(1.25,1.25,2.1,-7,17.6,-4,28),'#8a6444'],[new THREE.ConeGeometry(1.45,.9,28).translate(-7,19.1,-4),'#55585f']);for(const [a,b] of [[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]])L.push([cyl(.07,.07,1.6,-7+a,15.9,-4+b,8),T]);}
 const a=add(mg(L),vm,0,0,0);a.castShadow=a.receiveShadow=true;add(mg(G.map(q=>[q,'#fff'])),glassy,0,0,0);
 if(id==='villa'){const o=R.villa.I.o;for(const [x,z,y,s] of [[-10,7.4,6.3,1.6],[-3.4,7.4,6.3,1.5],[-10,-7.4,6.3,1.7],[-3.1,10.2,.8,1.4],[3.1,10.2,.8,1.4]])PRP.put('plant',o.x+x,y,o.z+z,x,s);}}
// ---------- покупка и магазин мебели
function sync(){for(const h of ['loft','villa']){const q=R[h];if(!q)continue;const w=own(h);q.sale.visible=!w;q.I.spot.set(q.I.o.x+(w?-6:0),0,q.I.o.z+(w?-4:1.7));}}
function buyIt(id){if(player.money<PR[id])return;give(-PR[id]);S.own[id]=1;sync();sfx.cash();closePanel();big(id==='garage'?'Гараж теперь твой!':'Новый дом твой!',id==='garage'?'Здесь стоят все твои машины':'Здесь можно спать, есть и ставить мебель',3.5);if(id!=='garage')S.last=id;try{saveGame(true);}catch(e){}}
function act(id){if(id==='garage'){if(!own(id))openPanel('Гараж на продажу','Все твои машины будут стоять здесь целые и чистые. Подойди к любой и выезжай.',[{label:'Купить гараж',sub:'Места хватит на 9 машин',btn:'$'+PR.garage,dis:player.money<PR.garage,act:()=>buyIt(id)}]);return;}
 if(!own(id)){openPanel(NM[id]+' на продажу',id==='loft'?'Большие окна, кирпичные стены и кухня. Можно спать, хранить еду и ставить любую мебель.':'Белая вилла у пляжа с террасой. Джакузи и аквариум уже внутри!',[{label:'Купить',sub:'Дом останется твоим навсегда',btn:'$'+PR[id].toLocaleString('ru-RU'),dis:player.money<PR[id],act:()=>buyIt(id)}]);return;}
 S.last=id;openHome(id);}
const same=()=>{const p=pv;pv=null;if(p)put(p.h,p.k);};
let view=null;const pan=(t,s,L)=>{document.body.classList.add('tune');openPanel(t,s,L);};
function shop(h){same();view=null;const f=S.f[h],go=(l,s,b,a)=>({label:l,sub:s,btn:b,act:a});pan('Мебель: '+NM[h],`У тебя $${player.money}. Примерка бесплатная.`,[...Object.keys(S0).map(k=>go(S0[k].n,S0[k].v[f[k]||0][0],'Выбрать',()=>slot(h,k))),...Object.keys(X0).map(k=>go(X0[k].n,f[k]?'Стоит дома':'$'+X0[k].p,f[k]?'Есть':'Посмотреть',()=>extra(h,k))),{label:'Готово',sub:'',btn:'Закрыть',act:closePanel}]);}
function slot(h,k){view={h,a:S0[k].at,b:S0[k].back};const f=S.f[h],got=(f.got||(f.got={})),T=S0[k];pan(T.n,'Сначала примерь, потом покупай',[...T.v.map((v,i)=>{const cur=(f[k]||0)===i,on=pv&&pv.k===k&&pv.v===i,has=!v[1]||got[k+i];return {label:v[0],sub:cur?'Стоит дома':has?'Уже куплено':'$'+v[1],btn:cur&&!pv?'Стоит':on?(has?'Поставить':'Купить $'+v[1]):'Примерить',dis:cur&&!pv||on&&!has&&player.money<v[1],act(){if(on){if(!has){give(-v[1]);got[k+i]=1;sfx.cash();}f[k]=i;pv=null;put(h,k);toast(v[0]+': готово!');try{saveGame(true);}catch(e){}}else{pv=cur?null:{h,k,v:i};put(h,k);beep(760,.06,'sine',.05);}slot(h,k);}};}),{label:'Назад',sub:'',btn:'‹',act:()=>shop(h)}]);}
function extra(h,k){const f=S.f[h],T=X0[k];view={h,a:T.at,up:T.up};if(!f[k]){pv={h,k,v:1};put(h,k);}pan(T.n,{aqua:'Рыбки плавают сами, кормить не надо',arc:'Можно играть в «Пицца Бум» и ставить рекорды',juke:'Включай музыку и танцуй под огоньки',spa:'Тёплая вода лечит Макса',book:'Умные книги и золотой глобус',neon:'Светится над кроватью',palm:'Стоят у входа',cup:'Для чемпиона по доставке пиццы'}[k],[f[k]?{label:'Убрать',sub:'Можно бесплатно вернуть',btn:'Убрать',act(){f[k]=0;(f.got||(f.got={}))[k]=1;put(h,k);shop(h);}}:{label:(f.got||{})[k]?'Вернуть на место':'Купить и поставить',sub:'Сейчас это только примерка',btn:(f.got||{})[k]?'Поставить':'$'+T.p,dis:!(f.got||{})[k]&&player.money<T.p,act(){if(!(f.got||{})[k]){give(-T.p);(f.got||(f.got={}))[k]=1;sfx.cash();}f[k]=1;pv=null;put(h,k);toast(T.n+': готово!');try{saveGame(true);}catch(e){}shop(h);}},{label:'Назад',sub:'',btn:'‹',act:()=>shop(h)}]);}
let vA=0;const cP=V(0,0,0);function cam(){if(!document.body.classList.contains('tune')||TUN.C)return false;if(!panelOpen||!player.inside||!R[player.inside])return false;const H=R[player.inside],o=H.I.o,a=view?view.a:[0,-3];vA+=dt*.35;anim();
 const tx=o.x+a[0],tz=o.z+a[1],dx=-a[0],dz=(view&&view.b?-7:1.5)-a[1],l=Math.hypot(dx,dz)||1,ds=view?(view.up?5.4:4.7):8;let cx,cz;{const w=Math.atan2(dx,dz)+Math.sin(vA)*.32;cx=clamp(tx+Math.sin(w)*ds,o.x-10,o.x+10);cz=clamp(tz+Math.cos(w)*ds,o.z-7.3,o.z+7.2);}
 cP.set(cx,view?2.35:3.3,cz);camera.position.copy(cP);camera.fov=58;camera.updateProjectionMatrix();const f=V(tx-cx,0,tz-cz).normalize(),k=isTouch?1.15:1;camera.lookAt(tx+f.z*k,view&&view.up?3:1.05,tz-f.x*k);player.g.visible=false;return true;}
// ---------- автомат «Пицца Бум»
let aC=null,aT=null,A=null;function arcTex(){if(aT)return aT;aC=document.createElement('canvas');aC.width=256;aC.height=270;aT=new THREE.CanvasTexture(aC);arcDraw();return aT;}
function arcDraw(){const x=aC.getContext('2d'),W=256,H=270;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#14213d');g.addColorStop(1,'#5a189a');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='#fff';for(let i=0;i<30;i++)x.fillRect((i*67)%W,(i*41)%200,2,2);x.fillStyle='#ffbe0b';x.fillRect(0,H-14,W,14);x.textAlign='center';
 if(!A){x.fillStyle='#ffbe0b';x.font="bold 36px 'Russo One',Rubik,sans-serif";x.fillText('ПИЦЦА',W/2,90);x.fillText('БУМ',W/2,130);x.fillStyle='#fff';x.font='bold 18px Rubik,sans-serif';x.fillText('Подойди и играй!',W/2,190);aT.needsUpdate=true;return;}
 for(const o of A.L){x.save();x.translate(o.x,o.y);x.rotate(o.r);if(o.k){x.fillStyle='#17181b';x.beginPath();x.arc(0,0,11,0,7);x.fill();x.strokeStyle='#c9a24a';x.lineWidth=3;x.beginPath();x.moveTo(6,-9);x.lineTo(12,-16);x.stroke();x.fillStyle='#ff5400';x.beginPath();x.arc(13,-17,4,0,7);x.fill();}else{x.fillStyle='#e09f3e';x.beginPath();x.moveTo(-13,-10);x.quadraticCurveTo(0,-17,13,-10);x.lineTo(0,16);x.fill();x.fillStyle='#ffd97a';x.beginPath();x.moveTo(-10,-7);x.lineTo(10,-7);x.lineTo(0,13);x.fill();x.fillStyle='#d62828';for(const [a,b] of [[-3,-3],[4,-2],[0,4]]){x.beginPath();x.arc(a,b,2.6,0,7);x.fill();}}x.restore();}
 const X=A.x,Y=H-34;x.fillStyle='#e63946';x.fillRect(X-26,Y+8,52,10);x.fillStyle='#fff';x.fillRect(X-26,Y+3,52,5);x.fillStyle='#17181b';for(const s of [-15,15]){x.beginPath();x.arc(X+s,Y+20,6,0,7);x.fill();}
 x.fillStyle='#fff';x.font='bold 20px Rubik,sans-serif';x.textAlign='left';x.fillText('Очки '+A.n,8,22);x.textAlign='right';x.fillStyle='#ff4d6d';x.fillText('♥'.repeat(A.h),W-8,22);aT.needsUpdate=true;}
const st=()=>clamp((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,-1,1);
function arcade(h){const o=R[h].I.o;A={x:128,n:0,h:3,L:[],t:0,w:0};ppos.set(o.x-.6,0,o.z-6.35);player.g.rotation.y=Math.PI;FUN.begin('arc',{in:h,pr:()=>'',play(){player.g.visible=false;A.t+=dt;A.w-=dt;A.x=clamp(A.x+st()*dt*250,26,230);const sp=78+A.t*3.2;if(A.w<=0){A.w=Math.max(.34,1-A.t*.013);A.L.push({x:rnd(20,236),y:-16,r:0,k:Math.random()<Math.min(.42,.14+A.t*.006)?1:0,v:rnd(.85,1.2)});}
  for(const q of [...A.L]){q.y+=sp*q.v*dt;q.r+=dt*(q.k?2:1.2);if(q.y>228&&q.y<250&&Math.abs(q.x-A.x)<34){A.L.splice(A.L.indexOf(q),1);if(q.k){A.h--;noise(.25,300,.2);}else{A.n++;beep(660+A.n%8*60,.07,'square',.04);}}else if(q.y>285){A.L.splice(A.L.indexOf(q),1);if(!q.k&&A.n>0&&Math.random()<.5){A.h--;beep(180,.15,'square',.05);}}}
  FUN.info('Пицца Бум',isTouch?'Джойстик: лови пиццу, бомбы пропускай':'A и D: лови пиццу, бомбы пропускай');arcDraw();if(A.h<=0){const n=A.n;let b=0;try{b=+GAME_STORE.getItem('gd-fun-arc')||0;if(n>b)GAME_STORE.setItem('gd-fun-arc',n);}catch(e){}FUN.quit();toast(n>b?`Новый рекорд: ${n}!`:`Очки: ${n}. Рекорд: ${b}`);}},
  cam:()=>({p:V(o.x-.6,1.8,o.z-6.05),l:V(o.x-.6,1.62,o.z-7.3),f:52,k:6}),end(){A=null;arcDraw();player.g.visible=true;}});}
// ---------- диван и джакузи
function sit(h,k){const o=R[h].I.o,v=S.f[h].sofa||0,sofa=k==='sofa',hip=sofa?(v===2?.66:.6):.42,x=sofa?(v===2?5:v===1?5.95:6):-8.7,z=sofa?(v===2?-6.55:v===1?-6.72:-6.6):-.75,back=[ppos.x,ppos.z];ppos.set(o.x+x,0,o.z+z);player.yaw=0;player.pitch=.1;let hl=0;if(sofa){tvOn=1;}
 FUN.begin(k,{in:h,pr:()=>sofa?(isTouch?'Кнопка: другой канал':'F: другой канал'):'',play(hd,dn){ppos.y=FY+(sofa?0:.05);const g=player.g,u=g.userData;g.rotation.set(0,0,0);seatPose(g,{dy:hip-u.hipY,lean:sofa?-.16:-.24,kn:.14,pitch:-.1,foot:[.13,sofa?.09-hip:-.12,sofa?.5:.72],hand:sofa?[.24,.05,.26]:[.55,.32,-.05],el:.5,tw:.5});u.key='sofa';u.inT=.2;ANM.pivots(u);u.gun.visible=false;
  if(sofa){if(dn&&M0>.4){tvN++;beep(900,.05,'square',.03);}M0+=dt;FUN.info(['Мультик про гонки','Футбол','Венис ТВ'][tvN%3],'Макс отдыхает');}else{FUN.info('Джакузи',player.hp<100?`Здоровье ${player.hp|0}%`:'Хорошо-то как!');player.hp=Math.min(100,player.hp+dt*6);}hl+=dt;FIT.rest&&FIT.rest(dt);anim();},
  cam(){if(sofa){const y=wrapA(player.yaw)*.5,p=player.pitch*.5;return {p:V(o.x+x-1.7,2.25,o.z-7.35),l:V(o.x+x-1.7+Math.sin(y+.32)*5,1.5-p*3,o.z-7.35+Math.cos(y+.32)*5),f:62,k:5};}const a=player.yaw+.6;return {p:V(clamp(o.x-8.7+Math.sin(a)*3.4,o.x-10.4,o.x+3),2.3+player.pitch*1.5,o.z+.2+Math.cos(a)*3.4),l:V(o.x-8.7,1,o.z-.2),f:58,k:5};},
  end(){tvOn=0;if(tvC)tvDraw(0);ppos.set(sofa?o.x+x:o.x-6.6,0,sofa?o.z-5.55:o.z+.2);if(solid(ppos.x,ppos.z))pushOut(ppos,.35);}});let M0=0;}
// ---------- гараж
const GS=[];let gI=null,gd=null,used=null,ring=null;function garage(I,c){gI=I;const {add,box,ox,oz,prop}=c;I.spot=V(ox,0,oz+3.4);const L=[];for(let i=0;i<7;i++)L.push([bx(.1,.012,5.4,-10.2+i*3.4,.3,-4.6),'#ffd166']);L.push([bx(3.6,.9,.8,8.9,.74,6.8),'#d62828'],[bx(3.7,.06,.9,8.9,1.22,6.8),'#8a5a35'],[bx(3.6,1.1,.06,8.9,2.2,7.3),'#d9d4c7']);for(let i=0;i<6;i++)L.push([bx(.05,.3+.06*(i%3),.04,7.5+i*.5,2.2,7.25),i%2?'#8d939a':'#3a3d44']);for(let i=0;i<3;i++)L.push([bx(1.1,.02,.02,7.8+i*1.15,.9,6.39),'#e9ecef']);for(let i=0;i<4;i++)L.push([new THREE.TorusGeometry(.26,.11,10,26).rotateX(Math.PI/2).translate(10.2,.41+i*.22,4.4),'#17181b']);L.push([rb(.5,1.3,.45,10.5,.94,2.9,.05),'#e63946']);const m=add(mg(L),vm,0,0,0);m.receiveShadow=true;addRect(ox+7,oz+6.3,ox+10.8,oz+7.3);addRect(ox+9.7,oz+2.6,ox+10.8,oz+4.9);
 for(let i=0;i<9;i++)GS.push(i<6?{x:ox-8.5+i*3.4,z:oz-4.6,r:0}:{x:ox-9.6+(i-6)*1.9,z:oz+2.6,r:0,b:1});
 const M=[[],[]];for(const s of [-1,1])for(let i=0;i<14;i++)M[0].push([bx(7.3,.2,.05,s*6.4,.42+i*.225,9.18+(i%2)*.012),i%2?'#c9ced4':'#d8dde2']);const d=add(mg(M[0]),vm,0,0,0);d.receiveShadow=true;for(const s of [-1,1])for(let i=0;i<14;i++)M[1].push([bx(7.2,.2,.04,s*6.4,.42+i*.225,7.96),'#c9ced4']);add(mg(M[1]),vm,0,0,0);
 ring=new THREE.Mesh(new THREE.TorusGeometry(1.2,.055,8,40).rotateX(Math.PI/2),lit('#ffd166'));ring.position.set(ox-6.4,footY(ox-6.4,oz+11.4)+.07,oz+11.4);scene.add(ring);
 gd=new THREE.Mesh(new THREE.PlaneGeometry(5,1.1),new THREE.MeshBasicMaterial({map:textTex('ПРОДАЁТСЯ $4000','#e63946','#fff')}));gd.position.set(ox,2.6,oz+1);gd.position.z=oz-7.9;gd.position.y=3.6;scene.add(gd);}
let gk='';const outNow=()=>DEAL.cur&&cars.includes(DEAL.cur)?DEAL.cur.own:null;
function parkSync(){const L=own('garage')?DEAL.own():[],o=outNow(),k=JSON.stringify([L,L.indexOf(o)]);if(k===gk)return;gk=k;for(const s of GS){if(s.g)scene.remove(s.g);if(s.rc)s.rc.x0=s.rc.x1=s.rc.z0=s.rc.z1=1e7;s.g=s.rc=null;s.i=-1;}
 const fr=GS.filter(s=>!s.b),bk=GS.filter(s=>s.b);L.forEach((q,i)=>{if(q===o)return;const C=DEAL.CAT.find(c=>c.id===q.id);if(!C)return;const b=C.t==='moto'||C.t==='scooter',s=(b?bk:fr).shift()||(b?fr:bk).shift();if(!s)return;const col=CARCOL[q.c][0],g=makeCarMesh(C.t,col,C.k);g.position.set(s.x,FY,s.z);g.rotation.y=s.r;scene.add(g);const f={g,col,T:CT[C.t],type:C.t,kind:C.k};if(q.t)TUN.apply(f,q.t);const w=b?.9:2.1,l=b?2:4.6;s.g=g;s.i=i;s.n=C.n;s.rc=addRect(s.x-w/2,s.z-l/2,s.x+w/2,s.z+l/2);s.fr=s.z+l/2+.6;});}
const nearCarG=()=>own('garage')&&player.inside==='garage'&&GS.find(s=>s.g&&Math.abs(ppos.x-s.x)<1.3&&Math.abs(ppos.z-s.fr)<1.1)||null;
function drive(s){if(mission&&!OW())return;const i=s.i;fade(1);clunk();setTimeout(()=>{const K=kerb('garage',-3);for(const c of [...cars])if(c!==player.car&&c.ai==='parked'&&d2(c.g.position,K.p)<6)removeCar(c);player.inside=null;ppos.set(K.p.x,0,K.p.z-1.6);DEAL.bring(i,K);const c=DEAL.cur;setTarget(null);used=c;finishEnter(c);player.yaw=K.h;fade(0);gk='';},420);}
function parkIn(c){fade(1);clunk();used=c;setTimeout(()=>{const o=gI.o;player.car=null;removeCar(c);player.g.visible=true;player.inside='garage';ppos.set(o.x,0,o.z+5.6);player.yaw=Math.PI;player.g.rotation.y=Math.PI;c.driver=false;engineStop();gk='';fade(0);toast('Машина в гараже, вымыта и починена');try{saveGame(true);}catch(e){}},420);}
// ---------- подсказки и действия внутри
const hot=h=>{const o=R[h].I.o,f=S.f[h],L=[];const v=f.sofa||0;L.push({k:'sofa',x:o.x+(v===2?5:v===1?6.1:6),z:o.z-5.5,r:1.15,t:'F — сесть и смотреть телевизор'});if(f.arc)L.push({k:'arc',x:o.x-.6,z:o.z-6.3,r:1.1,t:'F — играть в «Пицца Бум»'});if(f.juke)L.push({k:'juke',x:o.x+2.2,z:o.z-6.5,r:1.1,t:mus?'F — выключить музыку':'F — включить музыку'});if(f.spa)L.push({k:'spa',x:o.x-6.7,z:o.z+.2,r:1.1,t:'F — залезть в джакузи'});return L;};
const cur=()=>{const h=player.inside;if(!h||!R[h]||!own(h)||FUN.on||player.car||mission&&!OW())return null;for(const q of hot(h))if(Math.hypot(ppos.x-q.x,ppos.z-q.z)<q.r)return q;return null;};
function prompt(){if(FUN.on)return '';const s=nearCarG();if(s)return 'F — выехать: '+s.n;const q=cur();return q?q.t:'';}
function doAct(){if(FUN.on)return false;const s=nearCarG();if(s){drive(s);return true;}const q=cur();if(!q)return false;const h=player.inside;if(q.k==='arc')arcade(h);else if(q.k==='juke'){mus=mus?0:h;sfx.ok();toast(mus?'Танцуют все!':'Музыка выключена');}else sit(h,q.k);return true;}
let tt=0;function anim(){const h=player.inside,H=R[h];if(!H)return;if(H.fish)for(const f of H.fish){const a=now*f.s+f.p,x=Math.sin(a);f.m.position.set(-3.6+x*1.02,f.y+Math.sin(now*.9+f.p)*.05,f.z);f.m.rotation.y=Math.PI/2*(Math.cos(a)>0?1:-1)+Math.sin(now*9+f.p)*.22;}
 if(H.bub)H.bub.forEach((m,i)=>{const s=.6+.5*Math.abs(Math.sin(now*1.7+i*1.3));m.scale.set(s,1,s);m.material.opacity=.35+.5*Math.abs(Math.cos(now*1.7+i*1.3));});if(H.neon)H.neon.material.opacity=Math.sin(now*31)>.985?.45:1;
 if(H.ball){const on=mus===h;H.ball.rotation.y+=dt*(on?1.1:.15);H.ar.material.color.setHSL(on?(now*.25)%1:.11,1,.55);H.sp.forEach((m,i)=>{m.visible=on;if(on){const a=now*.5+i*.45,r=2+(i%4)*1.7;m.position.set(clamp(Math.cos(a+i)*r*1.4,-10,10),.04+i*.0015,clamp(Math.sin(a+i)*r,-7.2,7.2));}});}
 if(tvOn){tt+=dt;tvF-=dt;if(tvF<=0){tvF=.09;tvDraw(tt);}}}
let wasT=0;function upd(){if(document.body.classList.contains('tune')&&!TUN.C&&!panelOpen){document.body.classList.remove('tune');same();view=null;player.g.visible=true;}
 if(mus&&player.inside!==mus)mus=0;if(player.inside)anim();const c=player.car;if(gI){const n=d2(WP,gI.o)<150;ring.visible=n&&own('garage')&&!player.inside&&OW();gd.visible=!own('garage');wasT-=dt;if(wasT<=0){wasT=.5;if(n)parkSync();for(const s of GS)if(s.g)s.g.visible=n;}
  if(used&&(!cars.includes(used)||d2(used.g.position,ring.position)>5))used=null;if(c&&c!==used&&ring.visible&&!mission&&!W.level&&!cut.active&&!player.anim&&d2(c.g.position,ring.position)<2.4&&Math.abs(c.speed)<.8){if(c.own)parkIn(c);else if(now>msg){msg=now+8;toast('В гараж можно ставить только свои машины');}}}}
let msg=0;
function load(d){d=d||{};const z=D0();S={own:Object.assign({},d.own),f:{},last:d.last||'home'};for(const h of IDS)S.f[h]=Object.assign(z.f[h],d.f&&d.f[h]);pv=null;view=null;mus=0;gk='';for(const h of IDS)if(R[h])all(h);sync();}
return{hall,garage,upd,cam,prompt,act,doAct,shop,slot,extra,load,own,arcade,sit,R,NM,PR,get S(){return S;},mus:()=>mus&&player.inside===mus,start:()=>own(S.last)&&R[S.last]?S.last:'home',GS,get A(){return A;},drive,parkIn,get ring(){return ring;}};})();

// ===== барбершоп =====
const BARB=(()=>{const V=(x,y,z)=>new V3(x,y,z),{mg,ell,tube,vm}=CITY.kit,bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
const HR=[['short02','Обычная',60],['short04','Короткая',60],['short03','Пышная',90],['short01','С чёлкой',90],['afro01','Афро',150],['bald','Налысо',40]],HC=[['#5a3825','Каштановый'],['#111111','Чёрный'],['#e8c37a','Блонд'],['#e85d04','Рыжий'],['#c9c9c9','Седой'],['#2f7dff','Синий'],['#ff3d9a','Розовый'],['#3ddc53','Зелёный']],BD=[[0,'Чисто выбрит',30],[1,'Усы',70],[2,'Эспаньолка',90],[3,'Борода',120]];
let L={},tr=null,on=0,I=null,pole=null,ang=0;const look=()=>Object.assign({},L,tr||{});
// настройки поверх одежды: кепка снимается, если попросили
const mix=o=>{const l=look(),r=Object.assign({},o);if(l.c)r.hair=l.c;if(l.h){if(l.h==='bald')r.bald=1;else r.hs2=l.h;}if(l.nocap)r.hat=null;r.beard=l.b||0;return r;};
const redo=()=>{const o=mix(OUTFITS[player.outfit||0]);dress(player.g,o);beard(player.g.userData,o);player.g.userData.key='';};
// борода: слои коротких волосков поверх кожи
const BG={};let bT=null;function beard(u,o){const old=u.headG.userData.bd;if(old){u.headG.remove(old);u.headG.userData.bd=null;}if(!o.beard)return;const b=u.b0.geometry,k=u.model+o.beard;let g=BG[k];if(!g){const P=b.attributes.position,N=b.attributes.normal,G=b.groups[0],X=b.index,M=u.sk.boneInverses[2].clone().invert().elements,hy=M[13],hz=M[14],ps=[],ns=[],cs=[],uv=[];
  const e=(v,a,c)=>clamp((v-a)/(c-a),0,1),al=(x,y,z)=>{const a=Math.abs(x),lip=1-e(Math.hypot(x/.034,(y-.003)/.0115),.85,1.2),mus=e(y,.004,.009)*(1-e(y,.017,.023))*(1-e(a,.03,.041))*e(z,.1,.12),goa=(1-e(y,-.012,-.004))*(1-e(a,.021,.032))*e(y,-.062,-.05)*e(z,.08,.1),full=(1-e(y-a*.62,-.012,.004))*e(y,-.068,-.04)*e(z,-.0,.03);return Math.max(0,(o.beard===1?mus:o.beard===2?Math.max(mus,goa):Math.max(mus,full))-lip);};
  for(let s=0;s<5;s++){const off=.0012+s*.0016;for(let i=G.start;i<G.start+G.count;i+=3){const t=[0,1,2].map(j=>{const v=X.getX(i+j);return [P.getX(v),P.getY(v)-hy,P.getZ(v),N.getX(v),N.getY(v),N.getZ(v)];});if(t[0][1]<-.09||t[0][1]>.09)continue;const A=t.map(q=>al(q[0],q[1],q[2]));if(A[0]+A[1]+A[2]<=0)continue;t.forEach((q,j)=>{const l=Math.hypot(q[3],q[4],q[5])||1;ps.push(q[0]+q[3]/l*off,q[1]+q[4]/l*off-s*.0006,q[2]-hz+q[5]/l*off);ns.push(q[3]/l,q[4]/l,q[5]/l);const d=.72+s*.09;cs.push(d,d,d,A[j]*(1-s*.12));uv.push(Math.atan2(q[0],q[2]-.05)*1.5,q[1]*17);});}}
  g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cs,4));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));BG[k]=g;}
 if(!bT){bT=canvasTex(128,128,x=>{x.clearRect(0,0,128,128);for(let i=0;i<2600;i++){const X=Math.random()*128,Y=Math.random()*128;x.strokeStyle=`rgba(255,255,255,${.5+Math.random()*.5})`;x.lineWidth=.9;x.beginPath();x.moveTo(X,Y);x.lineTo(X+rnd(-2,2),Y+rnd(3,7));x.stroke();}});bT.wrapS=bT.wrapT=THREE.RepeatWrapping;}
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:o.hair||'#3b2a1a',map:bT,vertexColors:true,transparent:true,depthWrite:false,roughness:.8,envMapIntensity:.3}));m.renderOrder=1;u.headG.add(m);u.headG.userData.bd=m;}
const same=(k,v)=>(L[k]||0)===(v||0),pick1=(k,v,re)=>{tr=same(k,v)?null:{[k]:v};if(k!=='nocap'&&!L.nocap)tr=Object.assign(tr||{},{nocap:1});redo();beep(760,.06,'sine',.05);re();};
const pan=(t,s,Q)=>{document.body.classList.add('tune');openPanel(t,s,Q);},back=f=>({label:'Назад',sub:'',btn:'‹',act:()=>{tr=null;redo();f();}});
function menu(){pan('Барбершоп «Бритва»',`У тебя $${player.money}. Примерка бесплатная.`,[{label:'Причёска',sub:HR.find(h=>h[0]===(L.h||'short02'))[1],btn:'Выбрать',act:mHair},{label:'Цвет волос',sub:(HC.find(c=>c[0]===L.c)||HC[0])[1],btn:'Выбрать',act:mCol},{label:'Борода и усы',sub:BD[L.b||0][1],btn:'Выбрать',act:mBeard},{label:L.nocap?'Ходить без кепки':'Ходить в кепке',sub:'Если к одежде есть кепка',btn:L.nocap?'Надеть':'Снять',act:()=>{L.nocap=L.nocap?0:1;redo();menu();}},{label:'Готово',sub:'',btn:'Встать',act:closePanel}]);}
const row=(k,v,n,p,col,re)=>{const has=same(k,v),t=tr&&k in tr&&tr[k]===v;return {label:n,col,sub:has?'Сейчас так':'$'+p,btn:has&&!(tr&&k in tr)?'Сейчас':t?'Сделать $'+p:'Примерить',dis:has&&!(tr&&k in tr)||t&&player.money<p,act:()=>{if(t){give(-p);L[k]=v;L.nocap=1;tr=null;redo();sfx.cash();noise(.5,3800,.06);setTimeout(()=>noise(.4,4200,.06),500);toast('Мастер: «Красавец!»');try{saveGame(true);}catch(e){}re();}else pick1(k,v,re);}};};
const mHair=()=>pan('Причёска','Чтобы было видно, Макс снимет кепку',[...HR.map(h=>row('h',h[0]==='short02'?0:h[0],h[1],h[2],null,mHair)),back(menu)]),mCol=()=>pan('Цвет волос','Борода красится вместе с волосами',[...HC.map((c,i)=>row('c',i?c[0]:0,c[1],i>4?120:80,c[0],mCol)),back(menu)]),mBeard=()=>pan('Борода и усы','Макс станет серьёзнее',[...BD.map(b=>row('b',b[0],b[1],b[2],null,mBeard)),back(menu)]);
const CX=-3.4,CZ=-3.2;function sit(){const o=I.o,g=player.g,u=g.userData,hip=.66;ppos.set(o.x+CX,.29,o.z+CZ);g.rotation.set(0,0,0);seatPose(g,{dy:hip-u.hipY,lean:-.12,kn:.12,pitch:-.05,foot:[.11,.2-hip,.5],hand:[.26,.12,.22],el:.5,tw:.5});u.key='sofa';u.inT=0;ANM.pivots(u);u.S=null;u.gun.visible=false;g.visible=true;}
function act(){on=1;ang=0;tr=null;player.g.userData.S=null;sit();menu();}
function end(){on=0;tr=null;redo();document.body.classList.remove('tune');ppos.set(I.o.x+CX,0,I.o.z+CZ+1.5);player.yaw=Math.PI;player.g.rotation.y=0;}
function cam(){if(!on)return false;if(!panelOpen){end();return false;}sit();ang+=dt*.5;const o=I.o,x=o.x+CX,z=o.z+CZ+.05,a=Math.sin(ang)*.75+.15,k=isTouch?.3:.24;camera.position.set(x+Math.sin(a)*1.25,1.62,z+Math.cos(a)*1.25);camera.fov=42;camera.updateProjectionMatrix();const f=V(x-camera.position.x,0,z-camera.position.z).normalize();camera.lookAt(x+f.z*k,1.5,z-f.x*k);return true;}
function hall(In,c){I=In;const {add,box,ox,oz,prop,clerk}=c;I.spot=V(ox+CX,0,oz+CZ+1.4);const Q=[];for(const x of [CX,0,3.4]){const C=x===CX?'#a4161a':'#23262c',z=CZ;Q.push([new THREE.CylinderGeometry(.34,.38,.06,30).translate(x,.32,z),'#c9ced4'],[new THREE.CylinderGeometry(.07,.09,.4,16).translate(x,.52,z),'#c9ced4'],[bx(.62,.14,.62,x,.79,z+.02),C],[bx(.6,.78,.13,0,0,0).rotateX(-.14).translate(x,1.2,z-.34),C],[bx(.26,.17,.1,x,1.69,z-.42),C],[bx(.44,.05,.26,x,.45,z+.56),'#8d939a']);for(const s of [-1,1])Q.push([bx(.08,.07,.5,x+s*.36,1.02,z),C],[bx(.05,.22,.06,x+s*.36,.9,z+.12),'#c9ced4']);
   Q.push([bx(2,.08,.5,x,1.12,-7.6),'#5a3620'],[bx(1.9,.5,.4,x,.82,-7.65),'#3d2b1f'],[bx(1.7,1.9,.06,x,2.4,-7.93),'#e0b04c']);for(let i=0;i<5;i++)Q.push([new THREE.CylinderGeometry(.045,.05,.2,12).translate(x-.7+i*.2,1.26,-7.66),['#2a9d8f','#e9c46a','#e63946','#3a86ff','#f1f3f5'][i]]);addRect(ox+x-.4,oz+z-.45,ox+x+.4,oz+z+.4);addRect(ox+x-1,oz-8,ox+x+1,oz-7.3);
   const mr=new THREE.Mesh(new THREE.PlaneGeometry(1.56,1.76),new THREE.MeshStandardMaterial({color:'#cfe3ec',metalness:1,roughness:.04,envMapIntensity:1.3}));mr.position.set(ox+x,2.4,oz-7.89);scene.add(mr);for(const s of [-1,1]){const l=new THREE.Mesh(bx(.05,1.7,.05,ox+x+s*.95,2.4,oz-7.9),new THREE.MeshBasicMaterial({color:'#fff3cf'}));scene.add(l);}}
  // ковёр, полки с баночками, плакаты, вешалка
  for(let i=0;i<14;i++)for(let j=0;j<7;j++)Q.push([bx(.8,.012,.8,-5.2+i*.8,.297,-5.2+j*.8),(i+j)%2?'#e9e4da':'#1f2328']);
  for(const s of [-1,1])for(const z of [-4.5,-.8]){for(const y of [1.3,1.95,2.6]){Q.push([bx(.34,.06,2.4,s*11.6,y,z),'#5a3620']);for(let i=0;i<9;i++)Q.push([new THREE.CylinderGeometry(.055,.06,.16+(i*7+y*10|0)%3*.05,10).translate(s*11.58,y+.13,z-1.02+i*.255),['#2a9d8f','#e9c46a','#e63946','#f1f3f5','#264653','#fb8500'][(i*5+y*10|0)%6]]);}for(const q of [-1.15,1.15])Q.push([bx(.3,2.6,.06,s*11.62,1.6,z+q),'#3d2b1f']);addRect(ox+s*11.6-.3,oz+z-1.25,ox+s*11.6+.3,oz+z+1.25);}
  Q.push([tube([-9.6,.3,-6.8],[-9.6,2.1,-6.8],.03,.03,8),'#c9a24a'],[new THREE.CylinderGeometry(.25,.28,.05,18).translate(-9.6,.32,-6.8),'#c9a24a']);for(let i=0;i<4;i++)Q.push([tube([-9.6,1.95,-6.8],[-9.6+Math.cos(i*1.57)*.22,2.12,-6.8+Math.sin(i*1.57)*.22],.018,.018,6),'#c9a24a']);
  [['СТРИЖКА','#d62828'],['БОРОДА','#1d3557'],['КОФЕ','#2a9d8f']].forEach(([t,c],i)=>{const m=add(new THREE.PlaneGeometry(1.5,2),new THREE.MeshLambertMaterial({map:canvasTex(300,400,q=>{q.fillStyle='#f2ead8';q.fillRect(0,0,300,400);q.strokeStyle=c;q.lineWidth=14;q.strokeRect(14,14,272,372);q.fillStyle=c;q.textAlign='center';q.font="bold 44px 'Russo One',Rubik,sans-serif";q.fillText(t,150,350);q.lineCap='round';q.lineWidth=16;if(i===0){q.beginPath();q.moveTo(90,80);q.lineTo(195,240);q.moveTo(210,80);q.lineTo(105,240);q.stroke();for(const x of [88,212]){q.beginPath();q.arc(x,262,26,0,7);q.stroke();}}else if(i===1){q.beginPath();q.moveTo(150,150);q.bezierCurveTo(110,100,60,150,40,120);q.bezierCurveTo(60,220,130,210,150,175);q.bezierCurveTo(170,210,240,220,260,120);q.bezierCurveTo(240,150,190,100,150,150);q.fill();}else{q.fillRect(85,150,110,110);q.beginPath();q.arc(200,195,30,-1.5,1.5);q.stroke();for(const x of [110,140,170]){q.beginPath();q.moveTo(x,130);q.quadraticCurveTo(x+14,110,x,90);q.stroke();}}})}),[-9.2,6.8,9.2][i],2.2,-7.94);});
  Q.push([bx(3,.5,.7,8.6,.54,3.4),'#5a3620'],[bx(3,.6,.15,8.6,1,3.75),'#5a3620']);addRect(ox+7.1,oz+3,ox+10.1,oz+3.9);const m=add(mg(Q),vm,0,0,0);m.castShadow=m.receiveShadow=true;prop('plant',10,-6.9,0,1,.8,.8);prop('plant',-10,6.8,1,1,.8,.8);
  clerk({m:'shirt',sk:'mm',shirt:'#1b1d22',pants:'#22262e',skin:'#c68642',hair:'#111'},CX-1.05,CZ-.35);
  const pt=canvasTex(64,128,q=>{q.fillStyle='#fff';q.fillRect(0,0,64,128);for(let i=-2;i<6;i++){q.fillStyle=i%2?'#d62828':'#1d3557';q.beginPath();q.moveTo(0,i*32);q.lineTo(64,i*32-32);q.lineTo(64,i*32-16);q.lineTo(0,i*32+16);q.fill();}});pt.wrapS=pt.wrapT=THREE.RepeatWrapping;pole=[];for(const s of [-1,1]){const p=add(new THREE.CylinderGeometry(.16,.16,1.1,20),new THREE.MeshBasicMaterial({map:pt}),s*2.6,2.3,9.35);add(mg([[new THREE.CylinderGeometry(.2,.2,.12,20).translate(0,.6,0),'#c9ced4'],[new THREE.CylinderGeometry(.2,.2,.12,20).translate(0,-.6,0),'#c9ced4'],[ell(.15,.12,.15,0,.7,0),'#c9ced4']]),vm,s*2.6,2.3,9.35);pole.push(p);}
  pole.t=pt;}
function upd(){if(pole)pole.t.offset.y=(pole.t.offset.y-dt*.35)%1;if(on&&!panelOpen)end();}
function load(d){L=Object.assign({},d);tr=null;on=0;}
return{hall,act,cam,upd,load,mix,beard,menu,mHair,mCol,mBeard,redo,get L(){return L;},get on(){return on;}};})();

// ===== парк «Фан-Парк»: горки, картинг, автоматы с призами, карусель =====
const PARKF=(()=>{const V=(x,y,z)=>new V3(x,y,z),{mg,ell,tube,vm}=CITY.kit,bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),Y=.15,PX=735,PZ=194;let G=null,rd=false;const ST=[];
const best=(k,v,low)=>{const q='gd-fun-'+k;let b=0;try{b=+GAME_STORE.getItem(q)||0;if(!b||(low?v<b:v>b)){GAME_STORE.setItem(q,v);return {b:v,n:b?1:0};}}catch(e){}return {b,n:0};};
const mesh=(L,par)=>{const m=new THREE.Mesh(mg(L),vm);m.castShadow=m.receiveShadow=true;(par||G).add(m);return m;};
// ---------- горки: точки [x,y,z, вверх x,y,z]
const CP=[[728,1.4,163],[719,1.4,163],[711.5,1.5,164],[706.6,2,169],[705,4.2,178],[705,8.6,189],[705,13,200],[705,16.6,210],[706.4,18,218,.3,1,0],[712.5,17.6,225.5,.5,1,-.5],[721,15.2,228.4,.1,1,-.3],[730,7.6,229],[738,3,229],[746,6.6,229],[753,10.6,227.6,-.1,1,-.35],[760,10.4,222.4,-.6,1,-.5],[763.8,6.4,213,-.3,1,0],[764.2,2.4,204]];
for(let i=0;i<=8;i++){const a=i/8*6.2832,r=5.4;CP.push([764-3.4*i/8,2+r-r*Math.cos(a),195-r*Math.sin(a),0,Math.cos(a),-Math.sin(a)*-1]);}
CP.push([760.3,3,186],[759.6,5.6,178],[757.6,7.2,169.5,-.45,1,.35],[751,7.3,164,-.2,1,.4],[743.5,6.9,162.8],[736,3.6,163]);
let N=0,TP=[],TU=[],TT=[],TL=0,ds=.5;function track(){const c=new THREE.CatmullRomCurve3(CP.map(p=>V(p[0],p[1],p[2])),true,'centripetal'),u=new THREE.CatmullRomCurve3(CP.map(p=>V(p[3]||0,p[4]==null?1:p[4],p[5]||0)),true,'centripetal');c.arcLengthDivisions=1200;TL=c.getLength();N=Math.round(TL/ds);const k=CP.length;for(let i=0;i<N;i++){const t=c.getUtoTmapping(i/N),p=c.getPoint(t),a=c.getPoint((t+.0012)%1).sub(c.getPoint((t+.9988)%1)).normalize();
   const q=t*k,j=Math.floor(q)%k,f=q-Math.floor(q),U=j=>V(CP[j%k][3]||0,CP[j%k][4]==null?1:CP[j%k][4],CP[j%k][5]||0),up=U(j).lerp(U(j+1),f*f*(3-2*f));up.addScaledVector(a,-up.dot(a)).normalize();TP.push(p);TT.push(a);TU.push(up);}
 for(let r=0;r<3;r++){const S=TU.map(v=>v.clone());for(let i=0;i<N;i++)TU[i]=S[(i+N-1)%N].clone().add(S[i]).add(S[(i+1)%N]).normalize();}}
const at=(s,o)=>{s=((s%TL)+TL)%TL;const q=s/TL*N,i=Math.floor(q)%N,j=(i+1)%N,f=q-Math.floor(q);o.p.copy(TP[i]).lerp(TP[j],f);o.t.copy(TT[i]).lerp(TT[j],f).normalize();o.u.copy(TU[i]).lerp(TU[j],f);o.u.addScaledVector(o.t,-o.u.dot(o.t)).normalize();o.r.crossVectors(o.u,o.t);return o;};
const fr=()=>({p:V(0,0,0),t:V(0,0,0),u:V(0,0,0),r:V(0,0,0)});let cars=[],cs=0,cv=0,run=0;const M4=new THREE.Matrix4(),F0=fr();
function buildCoaster(){track();const L=[],off=(a,b)=>{const pts=TP.map((p,i)=>p.clone().addScaledVector(V(0,0,0).crossVectors(TU[i],TT[i]),a).addScaledVector(TU[i],b));return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),N,a?.06:.15,a?6:8,true);};L.push([off(-.48,0),'#e63946'],[off(.48,0),'#e63946'],[off(0,-.42),'#1d3557']);
 for(let i=0;i<N;i+=2){const r=V(0,0,0).crossVectors(TU[i],TT[i]),a=TP[i].clone().addScaledVector(r,-.48),b=TP[i].clone().addScaledVector(r,.48),d=TP[i].clone().addScaledVector(TU[i],-.4);const A=[a.x,a.y,a.z],B=[b.x,b.y,b.z],D=[d.x,d.y,d.z];L.push([tube(A,D,.035,.035,5),'#e63946'],[tube(B,D,.035,.035,5),'#e63946']);}
 for(let i=0;i<N;i+=13){const p=TP[i];if(p.y<2.2||TU[i].y<.55||kD(p.x,p.z)<4.2||Math.abs(p.z-163)<2.5&&p.x>738.5&&p.x<750)continue;const y=p.y-.45,s=TT[i];L.push([tube([p.x,0,p.z],[p.x,y,p.z],.16,.13,10),'#f1f3f5'],[new THREE.CylinderGeometry(.4,.45,.2,14).translate(p.x,.2,p.z),'#8d939a']);if(p.y>8)for(const q of [-1,1])L.push([tube([p.x+q*s.z*2.2,0,p.z-q*s.x*2.2],[p.x,y*.72,p.z],.09,.09,8),'#f1f3f5']);addRect(p.x-.3,p.z-.3,p.x+.3,p.z+.3);}
 mesh(L);
 // вокзал
 mesh([[bx(12,.9,2.2,722,.45+Y,165.2),'#b98a5a'],[bx(12,.12,2.3,722,.95+Y,165.2),'#e8d3ad'],[bx(13,.2,6,722,4.6,164),'#e63946'],[bx(13.2,.35,.2,722,4.6,167),'#ffd166'],...[-5.6,5.6].flatMap(x=>[bx(.2,3.6,.2,722+x,2.8,166),bx(.2,4.5,.2,722+x,2.3,161.6)].map(g=>[g,'#f1f3f5'])),[bx(2,.3,.8,716.6,.15+Y,166.9),'#b98a5a'],[bx(2,.6,.5,716.6,.3+Y,166.5),'#b98a5a']]);addRect(716,164.1,728,166.3);
 const cL=[[bx(1.15,.3,1.75,0,.38,0),'#ffb703'],[bx(1.15,.5,.12,0,.7,.82),'#ffb703'],[ell(.55,.26,.45,0,.5,.92,28,16),'#fb8500'],[bx(.12,.55,1.7,-.55,.7,0),'#ffb703'],[bx(.12,.55,1.7,.55,.7,0),'#ffb703'],[bx(1,.7,.14,0,.95,-.72),'#23262c'],[bx(1,.14,.6,0,.6,-.4),'#23262c'],[tube([-.48,1,.1],[.48,1,.1],.035,.035,8),'#c9ced4']];for(const s of [-1,1])for(const z of [-.6,.6])cL.push([tube([s*.42,.1,z],[s*.56,.1,z],.12,.12,14),'#23262c']);const g=mg(cL);for(let i=0;i<4;i++){const m=new THREE.Mesh(g,vm);m.castShadow=true;m.matrixAutoUpdate=false;G.add(m);cars.push(m);}cs=TL-0+2;putTrain();}
function putTrain(){cars.forEach((m,i)=>{at(cs-i*2.05,F0);M4.makeBasis(F0.r,F0.u,F0.t);M4.setPosition(F0.p);m.matrix.copy(M4);m.matrixWorldNeedsUpdate=true;});}
let sS=0;function runTrain(d){const g=at(cs-3,fr());const lift=g.p.x<707.2&&g.p.z>168&&g.p.z<216&&g.t.y>-.05;let a=-9.8*g.t.y-.05*cv*Math.abs(cv)*.12-.12;if(lift&&cv<5.2)a=(5.2-cv)*3;cv+=a*d;const left=TL-(cs-sS);if(left<16)cv=Math.max(1.2,Math.min(cv,.6+left*.75));cv=Math.max(cv,2.2);cs+=cv*d;run+=d;if(lift&&(run*7|0)!==((run-d)*7|0))noise(.03,900,.06);else if(cv>9&&Math.random()<d*9)noise(.18,420,.02+cv*.0022);putTrain();return left;}
const seatM=fr();function coasterGo(){cs=sS=sS%TL+0;cs=sS;cv=0;run=0;const hold=1.4;const act=[];for(let i=1;i<4;i++){const g=makeHuman(randLook());scene.add(g);act.push({g});}
 const sit=(g,i,hu)=>{at(cs-i*2.05,seatM);M4.makeBasis(seatM.r,seatM.u,seatM.t);g.rotation.setFromRotationMatrix(M4,g.rotation.order);const u=g.userData;g.position.copy(seatM.p).addScaledVector(seatM.u,-.32).addScaledVector(seatM.t,-.35);seatPose(g,{dy:1.02-u.hipY,lean:.02,kn:.1,pitch:0,foot:[.12,.72-1.02,.5],hand:hu?[.3,1.05,.15]:[.25,.3,.42],el:.4,tw:.4});u.key='sofa';u.inT=.15;ANM.pivots(u);u.gun.visible=false;};
 let sc=0,mx=0;FUN.begin('coast',{pr:()=>isTouch?'Кнопка: руки вверх':'Держи F: руки вверх',wl:1,play(h){FUN.info('Горки «Чайка»',`${Math.round(cv*3.6)} км/ч · высота ${Math.max(0,TP[Math.floor(((cs%TL)+TL)%TL/TL*N)%N].y|0)} м`);if((M().t||0)<hold)cv=0;else{const l=runTrain(dt);mx=Math.max(mx,cv);if(h&&cv>9)sc+=dt;if(l<=0){sS=((cs%TL)+TL)%TL*0;const n=Math.round(mx*3.6);FUN.quit();toast(`Вот это да! Скорость ${n} км/ч`+(sc>4?', и почти всё без рук!':''));sfx.ok();return;}}
   sit(player.g,0,h);player.g.visible=false;act.forEach((p,i)=>sit(p.g,i+1,cv>10&&i!==1));},
  cam(){at(cs,F0);const e=F0.p.clone().addScaledVector(F0.u,1.32).addScaledVector(F0.t,-.25);at(cs+5,seatM);const y=wrapA(player.yaw-yw0),l=e.clone().addScaledVector(F0.t,Math.cos(y)*6).addScaledVector(F0.r,Math.sin(y)*6).addScaledVector(F0.u,-player.pitch*4).lerp(seatM.p.clone().addScaledVector(seatM.u,1.2),.35);camera.up.lerp(F0.u,Math.min(1,dt*9)).normalize();return {p:e,l,f:74+cv*.35,k:0};},
  end(){camera.up.set(0,1,0);for(const p of act){scene.remove(p.g);PPL.dispose(p.g);}cs=0;cv=0;putTrain();player.g.visible=true;ppos.set(716.6,0,168.2);player.g.rotation.set(0,0,0);player.yaw=0;player.pitch=.15;}});player.yaw=0;yw0=0;player.pitch=0;}
let yw0=0;const M=()=>FUN.M||{};
// ---------- картинг
const KP=[[715,192],[714,206],[720,218],[735,221.5],[750,219],[754,208],[747,200],[736,206.5],[728,203],[727,194],[722,187]],KW=3;let KS=[],KL=0;{const c=new THREE.CatmullRomCurve3(KP.map(p=>V(p[0],0,p[1])),true,'centripetal');KL=c.getLength();const n=Math.round(KL/.5);for(let i=0;i<n;i++){const p=c.getPointAt(i/n),t=c.getTangentAt(i/n);KS.push([p.x,p.z,t.x,t.z]);}}
function kNear(x,z){let b=1e9,j=0;for(let i=0;i<KS.length;i++){const d=(KS[i][0]-x)**2+(KS[i][1]-z)**2;if(d<b){b=d;j=i;}}return j;}const kD=(x,z)=>{const k=KS[kNear(x,z)];return Math.hypot(k[0]-x,k[1]-z);};
let kG=null;function mkKart(c){const g=new THREE.Group(),L=[[bx(.75,.08,1.5,0,.16,0),'#23262c'],[bx(.2,.18,1.1,-.52,.22,0),c],[bx(.2,.18,1.1,.52,.22,0),c],[bx(.95,.16,.34,0,.24,.82),c],[ell(.3,.13,.4,0,.32,.62),c],[bx(.42,.08,.4,0,.24,-.28),'#17181b'],[bx(.44,.44,.09,0,.44,-.5),'#17181b'],[bx(.36,.26,.34,.42,.34,-.55),'#8d939a'],[bx(1.1,.1,.12,0,.24,-.86),'#17181b'],[tube([0,.25,.5],[0,.52,.2],.018,.018,8),'#8d939a'],[new THREE.TorusGeometry(.13,.018,8,20).rotateX(-.95).translate(0,.54,.18),'#17181b']];const m=new THREE.Mesh(mg(L),vm);m.castShadow=true;g.add(m);const wg=kG||(kG=mg([[tube([-.09,0,0],[.09,0,0],.15,.15,20),'#17181b'],[tube([-.095,0,0],[.095,0,0],.075,.075,12),'#ffd166']]));g.userData.w=[];for(const z of [.55,-.58])for(const s of [-1,1]){const w=new THREE.Mesh(wg,vm);w.position.set(s*.55,.15,z);w.rotation.order='YXZ';g.add(w);g.userData.w.push(w);}scene.add(g);return g;}
function sitKart(g,k,st){const u=g.userData,hip=.36;g.position.copy(k.position);g.position.y-=0;g.rotation.set(0,k.rotation.y,0);g.position.x-=Math.sin(k.rotation.y)*.24;g.position.z-=Math.cos(k.rotation.y)*.24;seatPose(g,{dy:hip-u.hipY,lean:-.12,side:-st*.12,kn:.16,pitch:-.5,foot:[.16,.24-hip,.86],hand:[.12,.24,.42],el:.5,tw:.5});u.key='sofa';u.inT=.2;ANM.pivots(u);u.gun.visible=false;}
const st=()=>clamp((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,-1,1),fw=()=>clamp((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,-1,1);
function kartGo(){const act=[],tmp=[],R=[],LAPS=4,C=['#3a86ff','#2b9348','#ff006e'],n0=KS.length;for(let i=0;i<4;i++){const g=mkKart(i?C[i-1]:'#ff7b00');tmp.push(g);const s=((n0-6-i*5)%n0+n0)%n0,l=i%2?1.1:-1.1,q=KS[s];const o={g,x:q[0]-q[3]*-l,z:q[1]-q[2]*l,h:Math.atan2(q[2],q[3]),v:0,s,lap:-1,l,me:!i,st:0,k:.9+i*.05,w:i*2};if(i){const p=actor({m:'work',shirt:C[i-1],pants:'#22262e',hat:C[i-1],skin:pick(SKIN),hair:'#222'},o.x,o.z);p.folk={k:'gag',safe:1};p.fn=()=>{};act.push(p);o.p=p;}R.push(o);}
 const me=R[0];let n=3.4,nit=1,T=0,fin=0;const prog=o=>o.lap*n0+o.s;
 const draw=o=>{o.g.position.set(o.x,Y+.06,o.z);o.g.rotation.y=o.h+(o.sl||0);o.g.rotation.z=0;o.g.userData.w.forEach((w,i)=>{w.rotation.x+=o.v*dt/.15;w.rotation.y=i<2?-o.st*.42:0;});const h=o.me?player.g:o.p.g;sitKart(h,o.g,o.st);};
 const lapF=(o,j)=>{const d=j-o.s;if(d<-n0*.5){o.lap++;if(o.me&&o.lap>0&&o.lap<LAPS)toast('Круг '+(o.lap+1)+' из '+LAPS);}else if(d>n0*.5)o.lap--;o.s=j;};
 FUN.begin('kart',{act,tmp,pr:()=>n>0?'':(isTouch?'Держи кнопку: турбо':'Держи F: турбо, A и D: руль'),play(h){if(n>0){const a=Math.ceil(n);n-=dt;if(Math.ceil(n)!==a)beep(n>0?600:1100,.18,'square',.05);FUN.info('Картинг',n>0?'Старт через '+Math.ceil(n):'Поехали!');R.forEach(draw);return;}T+=dt;
   {const o=me,tb=h&&nit>.02;nit=clamp(nit+(tb?-dt/2.6:dt/8),0,1);const f=fw(),mx=(f<-.3?3:12.4)+(tb?4.2:0),j=kNear(o.x,o.z),q=KS[j];o.v+=clamp(mx-o.v,-dt*(f<-.3?17:7),dt*(tb?11:6.4));o.st+=(st()-o.st)*Math.min(1,dt*9);o.h-=o.st*dt*Math.min(1,o.v/3)*(2.5-o.v*.055);o.sl=(o.sl||0)+(-o.st*o.v*.013-(o.sl||0))*Math.min(1,dt*6);if(Math.abs(o.sl)>.13&&Math.random()<.4)puff(o.x-Math.sin(o.h)*.7,.25,o.z-Math.cos(o.h)*.7,'#c9ccd1',.18,.5,.6,.35);
    o.x+=Math.sin(o.h)*o.v*dt;o.z+=Math.cos(o.h)*o.v*dt;const k=KS[kNear(o.x,o.z)],lx=(o.x-k[0])*k[3]-(o.z-k[1])*k[2],mxl=KW-.62;if(Math.abs(lx)>mxl){const s=Math.sign(lx),ov=Math.abs(lx)-mxl;o.x-=k[3]*s*ov;o.z+=k[2]*s*ov;const th=Math.atan2(k[2],k[3]),da=wrapA(th-o.h);o.h+=clamp(da,-1,1)*Math.min(1,dt*7);if(o.v>6&&!(o.ht>now)){o.ht=now+.5;noise(.14,240,.14);}o.v*=1-dt*1.7;}lapF(o,kNear(o.x,o.z));}
   for(const o of R)if(!o.me){o.w+=dt;const la=KS[(o.s+10)%n0],c2=KS[(o.s+22)%n0],turn=Math.abs(wrapA(Math.atan2(c2[2],c2[3])-Math.atan2(KS[o.s][2],KS[o.s][3]))),gap=clamp((prog(me)-prog(o))*.004,-.08,.14),mx=(13.6-turn*3.2)*(o.k+gap)+Math.sin(o.w*.6)*.5;o.v+=clamp(mx-o.v,-dt*9,dt*5.6);let L=Math.sin(o.w*.4+o.k*20)*1.3;for(const q of R)if(q!==o){const d=prog(q)-prog(o);if(d>0&&d<9&&Math.abs((q.l||0)-L)<1.2)L=L>0?-1.5:1.5;}const tx=la[0]+la[3]*L,tz=la[1]-la[2]*L,dh=wrapA(Math.atan2(tx-o.x,tz-o.z)-o.h);o.st+=(clamp(-dh*2,-1,1)-o.st)*Math.min(1,dt*8);o.h+=clamp(dh,-2.7*dt,2.7*dt);o.x+=Math.sin(o.h)*o.v*dt;o.z+=Math.cos(o.h)*o.v*dt;lapF(o,kNear(o.x,o.z));if(o.lap>=LAPS&&!o.fin)o.fin=++fin;}
   for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=R[i],b=R[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||1;if(d<1.35){const p=(1.35-d)/2/d;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p;if((a.me||b.me)&&!(me.ht>now)){me.ht=now+.6;noise(.1,320,.12);}}}
   R.forEach(draw);const pl=1+R.filter(o=>!o.me&&prog(o)>prog(me)).length;FUN.info(`${pl}-е место из 4`,`круг ${clamp(me.lap+1,1,LAPS)} из ${LAPS} · ${T.toFixed(1)} с`);FUN.meter(nit,0,nit);if(!(M().en>now)){M().en=now+.08;noise(.09,150+me.v*16,.045);}
   if(me.lap>=LAPS){const p=1+fin,r=best('kart',+T.toFixed(1),1),m=[200,90,40,10][p-1];FUN.quit();give(m);sfx.cash();toast((p===1?'Победа в картинге!':`Финиш: ${p}-е место`)+` · +$${m}`);toast(`Время ${T.toFixed(1)} с`+(r.n?' · новый рекорд':` · рекорд ${r.b} с`));}},
  cam(){const h=me.h+(me.sl||0)*.4;player.yaw=h;return {p:V(me.x-Math.sin(h)*3.5,1.95,me.z-Math.cos(h)*3.5),l:V(me.x+Math.sin(h)*3,.75,me.z+Math.cos(h)*3),f:64+me.v*.7,k:8};},end(){ppos.set(738.6,0,190.6);player.g.rotation.set(0,Math.PI,0);player.yaw=Math.PI;}});}
// ---------- автомат с игрушками
const TOY=[['Утёнок','#ffd000'],['Мишка','#a0643a'],['Краб','#e63946'],['Зайка','#f1f3f5'],['Осьминог','#8338ec'],['Ящерка Бинго','#38b000']],TG=[];let toys={},CLX=752,CLZ=173;
function toyG(k){if(TG[k])return TG[k];const c=TOY[k][1],B='#17181b',L=[[ell(.075,.07,.07,0,.07,0),c],[ell(.06,.055,.055,0,.16,.01),c]];const eye=(y,z,s)=>{for(const q of [-1,1])L.push([ell(.01,.012,.008,q*s,y,z),B]);};eye(.17,.062,.022);if(k===0)L.push([ell(.03,.012,.03,0,.15,.07),'#ff7b00'],[ell(.03,.04,.05,-.07,.08,0),c],[ell(.03,.04,.05,.07,.08,0),c]);if(k===1)for(const q of [-1,1])L.push([ell(.022,.022,.014,q*.042,.205,0),c],[ell(.028,.028,.04,q*.05,.03,.05),'#d9a066'],[ell(.024,.018,.018,0,.15,.06),'#d9a066']);if(k===2)for(const q of [-1,1]){L.push([ell(.04,.03,.03,q*.11,.13,.03),c],[tube([q*.06,.08,0],[q*.11,.12,.03],.013,.013,6),c]);for(let i=0;i<3;i++)L.push([tube([q*.05,.05,-.03+i*.03],[q*.11,.0,-.04+i*.04],.01,.008,5),c]);}if(k===3)for(const q of [-1,1])L.push([ell(.018,.07,.012,q*.028,.26,0),c],[ell(.01,.05,.008,q*.028,.26,.008),'#ffb3c6']);if(k===4)for(let i=0;i<8;i++){const a=i*.785;L.push([tube([Math.cos(a)*.04,.05,Math.sin(a)*.04],[Math.cos(a)*.12,.012,Math.sin(a)*.12],.02,.01,6),c]);}if(k===5)L.push([tube([0,.05,-.05],[.03,.02,-.17],.035,.006,8),c],[ell(.03,.02,.045,0,.145,.05),c],[bx(.12,.012,.12,0,.205,.01),'#004b23'],[ell(.05,.03,.05,0,.21,.0),'#004b23']);return TG[k]=mg(L);}
const MC=[];function buildClaw(){const L=[[bx(12,.14,6.4,CLX,Y+.05,CLZ),'#d9d2c4'],[bx(12.4,.24,6.8,CLX,3.7,CLZ),'#6a00f4'],[bx(12.6,.4,.2,CLX,3.72,CLZ+3.4),'#ffd166'],[bx(11.6,3.4,.16,CLX,1.9,CLZ-2.9),'#ff8fab']];for(const x of [-5.7,5.7])L.push([bx(.2,3.5,.2,CLX+x,1.85,CLZ+2.9),'#f1f3f5']);
 for(let i=0;i<4;i++){const x=CLX-4.2+i*2.8,z=CLZ-1.7,c=['#ff006e','#3a86ff','#fb8500','#2b9348'][i];L.push([bx(1.3,.85,1.2,x,.62,z),c],[bx(1.34,.34,1.24,x,2.62,z),c],[bx(.6,.12,.24,x,1.06,z+.68),'#23262c'],[bx(.34,.3,.04,x+.35,.5,z+.61),'#17181b'],[tube([x-.15,1.1,z+.68],[x-.15,1.24,z+.68],.012,.012,6),'#c9ced4'],[ell(.03,.03,.03,x-.15,1.26,z+.68),'#e63946']);for(const a of [-1,1])for(const b of [-1,1])L.push([bx(.06,1.45,.06,x+a*.62,1.75,z+b*.57),c]);addRect(x-.66,z-.62,x+.66,z+.8);
  const g=new THREE.Group();g.position.set(x,1.06,z);G.add(g);const T=[];for(let k=0;k<17;k++){const t=k%6,m=new THREE.Mesh(toyG(t),vm);m.position.set(rnd(-.5,.5),k>11?.13:.0,rnd(-.44,.4));if(m.position.x>.2&&m.position.z>.1)m.position.x-=.5;m.rotation.set(rnd(-.4,.4),rnd(0,6.28),rnd(-.4,.4));g.add(m);T.push({m,k:t});}
  const cl=new THREE.Group();cl.position.set(0,1.25,0);g.add(cl);const wire=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,1,6).translate(0,.5,0),M2('#c9ced4'));cl.add(wire);const hd=new THREE.Mesh(mg([[new THREE.CylinderGeometry(.05,.06,.08,14),'#c9ced4']]),vm);cl.add(hd);const F=[];for(let f=0;f<3;f++){const p=new THREE.Group();p.rotation.y=f*2.094;const q=new THREE.Mesh(mg([[tube([0,0,.04],[0,-.07,.11],.012,.012,6),'#c9ced4'],[tube([0,-.07,.11],[0,-.16,.05],.012,.008,6),'#c9ced4']]),vm);p.add(q);cl.add(p);F.push(q);}
  const gl=new THREE.Mesh(bx(1.24,1.4,1.14,0,.7,0),new THREE.MeshPhysicalMaterial({color:'#dff3ff',transparent:true,opacity:.13,roughness:.05,envMapIntensity:1.5,depthWrite:false}));gl.renderOrder=3;g.add(gl);const lt=new THREE.Mesh(bx(1.1,.03,1,0,1.42,0),new THREE.MeshBasicMaterial({color:'#fffbe8'}));g.add(lt);const hole=new THREE.Mesh(bx(.34,.02,.3,.42,.012,.4),M2('#17181b'));g.add(hole);MC.push({g,T,cl,wire,F,x,z});}
 mesh(L);sign('АВТОМАТЫ С ПРИЗАМИ',6.4,.8,CLX,3.72,CLZ+3.52,0,'#6a00f4');}
const M2=c=>new THREE.MeshLambertMaterial({color:c});
function clawGo(s){const m=MC[s.i];if(!m)return;let ph=0,t=0,got=null,x=0,z=0,y=1.18,op=1;const pose=()=>{m.cl.position.set(x,y,z);m.wire.scale.y=Math.max(.02,1.38-y);for(const f of m.F)f.rotation.x=-op*.6;};
 ppos.set(m.x,0,m.z+1.5);player.g.rotation.y=Math.PI;FUN.begin('claw',{pr:()=>ph?'':(isTouch?'Джойстик: двигай, кнопка: хватай':'WASD: двигай клешню, F: хватай'),play(h,dn){player.g.visible=false;t+=dt;FUN.info('Хватайка',`игрушек собрано ${Object.keys(toys).length} из 6`);
   if(ph===0){x=clamp(x+st()*dt*.55,-.48,.48);z=clamp(z-fw()*dt*.55,-.42,.42);op=1;if(dn&&t>.4){ph=1;t=0;beep(520,.1,'square',.04);}}else if(ph===1){y-=dt*.75;if(y<.24){ph=2;t=0;let b=null,d0=.16;for(const q of m.T){const d=Math.hypot(q.m.position.x-x,q.m.position.z-z)-q.m.position.y*.12;if(q.m.visible&&d<d0){d0=d;b=q;}}got=b;}}
   else if(ph===2){op=Math.max(0,1-t*2.4);if(t>.5){ph=3;t=0;if(got){got.o=got.m.position.clone();got.sl=Math.random()<.28?rnd(.45,.95):9;}}}else if(ph===3){y=Math.min(1.18,y+dt*.6);if(got&&y>got.sl){got.fall=1;ph=6;t=0;beep(240,.25,'sawtooth',.04);}else if(y>=1.17)ph=4;}
   else if(ph===4){const dx=.42-x,dz=.4-z,d=Math.hypot(dx,dz);if(d<.02){ph=5;t=0;}else{const v=Math.min(d,dt*.6);x+=dx/d*v;z+=dz/d*v;}}else if(ph===5){op=Math.min(1,t*4);if(got&&t>.15){got.m.position.y-=dt*2.4;if(got.m.position.y<-.1){const k=got.k,nw=!toys[k];toys[k]=(toys[k]||0)+1;got.m.position.copy(got.o);got.m.position.y=0;const all=Object.keys(toys).length===6&&nw;FUN.quit();sfx.ok();for(let i=0;i<16;i++)puff(m.x+rnd(-.5,.5),rnd(1,2),m.z+1+rnd(-.2,.4),pick(['#ffd166','#ff006e','#3a86ff']),.12,.8,rnd(1,2.5),.9);toast((nw?'Новая игрушка: ':'Ещё одна игрушка: ')+TOY[k][0]+'!');if(all){give(1000);big('Вся коллекция!','Все 6 игрушек собраны: +$1000',3.5);}try{saveGame(true);}catch(e){}return;}}else if(!got&&t>.5){FUN.quit();toast('Мимо! Попробуй ещё');return;}}
   else if(ph===6){got.m.position.y=Math.max(got.o.y,got.m.position.y-dt*2);if(t>.9){got.m.position.copy(got.o);FUN.quit();toast('Выскользнула! Почти получилось');return;}}
   if(got&&(ph===3||ph===4))got.m.position.set(x,y-.24,z);pose();},cam:()=>({p:V(m.x+.12,2.2,m.z+1.72),l:V(m.x,1.5,m.z),f:52,k:7}),end(){x=z=0;y=1.18;op=1;pose();if(got&&got.o)got.m.position.copy(got.o);player.g.visible=true;}});pose();}
// ---------- карусель
let car=null,hs=[],ca=0,cw=.22;const CR=[736.5,176];function buildCar(){car=new THREE.Group();car.position.set(CR[0],Y,CR[1]);G.add(car);const L=[[new THREE.CylinderGeometry(4.6,4.7,.3,44).translate(0,.2,0),'#d9b98a'],[new THREE.CylinderGeometry(.7,.8,3.6,24).translate(0,2.1,0),'#f1f3f5'],[new THREE.TorusGeometry(4.7,.1,8,44).rotateX(Math.PI/2).translate(0,3.9,0),'#ffd166'],[ell(.25,.3,.25,0,5.75,0),'#ffd166']];for(let i=0;i<16;i++){const a=i/16*6.2832,s=new THREE.ConeGeometry(4.75,1.7,3,1,true,a,6.2832/16);L.push([s.translate(0,4.75,0),i%2?'#fff':'#e63946']);}
 const m=mesh(L,car);const hg=c=>mg([[ell(.2,.24,.5,0,0,0),c],[tube([0,.1,.36],[0,.5,.6],.13,.1,10),c],[ell(.09,.11,.2,0,.56,.7),c],[ell(.05,.2,.1,0,.42,.44),'#5a3620'],[tube([0,.05,-.46],[0,-.25,-.66],.06,.02,8),'#5a3620'],[bx(.34,.07,.36,0,.24,-.05),'#d62828'],...[-1,1].flatMap(s=>[[tube([s*.1,-.15,.32],[s*.1,-.5,.5],.05,.035,7),c],[tube([s*.1,-.15,-.3],[s*.1,-.55,-.42],.05,.035,7),c]])]);const gs=['#f1f3f5','#c98f5a','#4a3728'].map(hg),pm=mg([[new THREE.CylinderGeometry(.03,.03,3.5,8).translate(0,2.1,0),'#e0b04c']]);
 for(let i=0;i<8;i++){const a=i*.7854,p=new THREE.Group();p.rotation.y=a;car.add(p);const po=new THREE.Mesh(pm,vm);po.position.set(3.5,0,0);p.add(po);const h=new THREE.Mesh(gs[i%3],vm);h.castShadow=true;h.position.set(3.5,1.2,0);h.rotation.y=Math.PI;p.add(h);hs.push({h,a,i});}
 const bl=[];for(let i=0;i<24;i++){const a=i/24*6.2832;bl.push([ell(.07,.07,.07,Math.cos(a)*4.72,3.78,Math.sin(a)*4.72),'#fff']);}car.add(new THREE.Mesh(mg(bl),new THREE.MeshBasicMaterial({color:'#ffe9a8'})));solidBox(CR[0],CR[1],8.4,8.4);}
function turn(){ca+=cw*dt;car.rotation.y=ca;for(const q of hs)q.h.position.y=1.25+Math.sin(ca*5+q.i*1.9)*.24;}
function carGo(){const q=hs[0],v=V(0,0,0);let t=0,no=0;FUN.begin('caro',{pr:()=>'',play(){t+=dt;cw+=((t<22?.75:.1)-cw)*Math.min(1,dt*.7);FUN.info('Карусель',`ещё ${Math.max(0,25-t)|0} с`);no-=dt;if(no<=0){no=.24;const s=[523,659,784,659,587,698,880,698,523,784,1047,784];beep(s[(t/.24|0)%12],.2,'triangle',.035);}q.h.getWorldPosition(v);const g=player.g,u=g.userData,r=ca+q.a+Math.PI,hip=1.02;ppos.set(v.x,v.y+.3-hip,v.z);g.rotation.set(0,r,0);seatPose(g,{dy:hip-u.hipY,lean:.05,kn:.35,pitch:.1,foot:[.3,-.62,.12],hand:[.07,.35,.36],el:.5,tw:.6});u.key='sofa';u.inT=.2;ANM.pivots(u);u.gun.visible=false;if(t>25){FUN.quit();toast('Приехали! Немного кружится голова');}},
  cam(){const a=Math.atan2(v.x-CR[0],v.z-CR[1])+.45;return {p:V(CR[0]+Math.sin(a)*8.6,3.1,CR[1]+Math.cos(a)*8.6),l:V(v.x,v.y+.3,v.z),f:52,k:6};},end(){cw=.22;ppos.set(CR[0]+5.6,0,CR[1]+1);player.g.rotation.set(0,0,0);}});}
// ---------- вывески, ворота, дорожки
function sign(t,w,h,x,y,z,ry,bg){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:METRO.kit.cv(1024,Math.round(1024*h/w),(q,W,H)=>{q.fillStyle=bg;q.fillRect(0,0,W,H);q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';let f=H*.72;do{q.font=`bold ${f}px 'Russo One',Rubik,sans-serif`;f-=2;}while(q.measureText(t).width>W*.92);q.fillText(t,W/2,H*.54);})}));m.position.set(x,y,z);m.rotation.y=ry||0;G.add(m);return m;}
const stand=(k,x,z,t,sx,sz,ry,c,p,cost,go,i)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.85,.055,8,36).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#2ec4b6'}));r.position.set(x,Y+.12,z);G.add(r);if(t){mesh([[bx(.09,2.4,.09,-.95,1.2,0),'#3a3d44'],[bx(.09,2.4,.09,.95,1.2,0),'#3a3d44'],[bx(2.2,.74,.08,0,2.2,0),'#24262c']].map(([g,q])=>[g.rotateY(ry).translate(sx,Y,sz),q]));sign(t,2.1,.62,sx+Math.sin(ry)*.05,2.2+Y,sz+Math.cos(ry)*.05,ry,c);}const s={k,x,z,p,cost,go,i,g:r};ST.push(s);FUN.ST.push(s);};
function build(){rd=true;G=new THREE.Group();scene.add(G);const cm=RM('plaza',{rx:14,ry:18,c:'#b9ab95',e:.25,r:.9}),gr=new THREE.Mesh(new THREE.PlaneGeometry(64,76).rotateX(-Math.PI/2),cm);gr.position.set(PX,Y+.03,PZ);gr.receiveShadow=true;G.add(gr);const pth=new THREE.Mesh(new THREE.PlaneGeometry(8,13).rotateX(-Math.PI/2),cm);pth.position.set(744,Y+.028,150);G.add(pth);
 // трасса
 {const P=[],U=[],X=[],Q=[],n=KS.length;for(let i=0;i<=n;i++){const k=KS[i%n];for(const s of [-1,1]){P.push(k[0]+k[3]*s*KW,Y+.05,k[1]-k[2]*s*KW);U.push(s*.5+.5,i*.08);}if(i<n){const a=i*2;X.push(a,a+2,a+1,a+1,a+2,a+3);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(X);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:'#4a4d55',side:THREE.DoubleSide}));m.receiveShadow=true;G.add(m);
  for(let i=0;i<n;i+=2)for(const s of [-1,1]){const k=KS[i],h=Math.atan2(k[2],k[3]);Q.push([bx(.3,.14,1.06,0,.07,0).rotateY(h).translate(k[0]+k[3]*s*(KW+.05),Y+.04,k[1]-k[2]*s*(KW+.05)),i%4?'#fff':'#e63946']);}for(let i=0;i<8;i++)for(let j=0;j<2;j++)Q.push([bx(.7,.012,.7,-2.45+i*.7,Y+.062,j*.7-.35).rotateY(Math.atan2(KS[0][2],KS[0][3])).translate(KS[0][0],0,KS[0][1]),(i+j)%2?'#fff':'#17181b']);
  const ty=[];for(let i=0;i<n;i+=3){const a=KS[i],b=KS[(i+8)%n],c=wrapA(Math.atan2(b[2],b[3])-Math.atan2(a[2],a[3]));if(Math.abs(c)<.28)continue;const s=c>0?-1:1,x=a[0]+a[3]*s*(KW+.75),z=a[1]-a[2]*s*(KW+.75);if(kD(x,z)<KW+.4)continue;for(let y=0;y<3;y++)ty.push([new THREE.TorusGeometry(.26,.12,8,18).rotateX(Math.PI/2).translate(x,Y+.16+y*.23,z),y===1?'#f1f3f5':'#23262c']);addRect(x-.35,z-.35,x+.35,z+.35);}mesh(Q);mesh(ty);}
 buildCoaster();buildClaw();buildCar();
 // ворота, забор, лавки, гирлянды
 const L=[];for(const s of [-1,1])L.push([bx(1,6.2,1,744+s*5.6,3.1,158.4),'#6a00f4'],[bx(1.3,.3,1.3,744+s*5.6,6.3,158.4),'#ffd166'],[ell(.45,.45,.45,744+s*5.6,6.8,158.4),'#ff006e']);L.push([bx(10.4,1.5,.4,744,4.7,158.4),'#24262c']);for(const s of [-1,1])addRect(744+s*5.6-.5,157.9,744+s*5.6+.5,158.9);
 const fen=(x0,z0,x1,z1)=>{const n=Math.round(Math.hypot(x1-x0,z1-z0)/1.6);for(let i=0;i<=n;i++)L.push([bx(.08,1.1,.08,x0+(x1-x0)*i/n,.55+Y,z0+(z1-z0)*i/n),'#f1f3f5']);for(const y of [.35,.95])L.push([bx(Math.abs(x1-x0)+.06,.06,Math.abs(z1-z0)+.06,(x0+x1)/2,y+Y,(z0+z1)/2),'#ff8fab']);addRect(Math.min(x0,x1)-.08,Math.min(z0,z1)-.08,Math.max(x0,x1)+.08,Math.max(z0,z1)+.08);};fen(703,158.4,737.8,158.4);fen(750.2,158.4,767,158.4);fen(703,158.4,703,232);fen(703,232,767,232);fen(767,158.4,767,232);
 for(const [x,z] of [[731,184],[742.5,184.5],[757,181]])L.push([bx(1.8,.08,.5,x,.5+Y,z),'#b98a5a'],[bx(1.8,.5,.07,x,.8+Y,z-.25),'#b98a5a'],[bx(.08,.5,.45,x-.75,.25+Y,z),'#3a3d44'],[bx(.08,.5,.45,x+.75,.25+Y,z),'#3a3d44']);mesh(L);sign('ФАН-ПАРК',10,1.3,744,4.7,158.17,Math.PI,'#ff006e');sign('ФАН-ПАРК',10,1.3,744,4.7,158.63,0,'#ff006e');
 const B=[],W=[];const lamp=(a,b,h)=>{const n=16;for(let i=0;i<n;i++){const t=i/n,t2=(i+1)/n,y=q=>h-1.3*4*q*(1-q)*.8,p=[a[0]+(b[0]-a[0])*t,y(t),a[1]+(b[1]-a[1])*t],q=[a[0]+(b[0]-a[0])*t2,y(t2),a[1]+(b[1]-a[1])*t2];W.push([tube(p,q,.012,.012,4),'#23262c']);if(i)B.push([ell(.08,.1,.08,p[0],p[1]-.1,p[2]),['#ffd166','#ff5fa2','#7ae0ff','#9dff8a'][i%4]]);}};const PO=[[731,170],[745.5,181],[731,185],[758,181]];for(const [x,z] of PO){W.push([tube([x,0,z],[x,5,z],.07,.05,8),'#3a3d44']);addRect(x-.12,z-.12,x+.12,z+.12);}lamp(PO[0],PO[2],5);lamp(PO[2],PO[1],5);lamp(PO[1],PO[3],5);lamp(PO[1],PO[0],5);mesh(W);G.add(new THREE.Mesh(mg(B),new THREE.MeshBasicMaterial({vertexColors:true})));
 stand('coast',716.6,168.6,'ГОРКИ $15',713.4,169.4,0,'#e63946','прокатиться на горках ($15)',15,coasterGo);stand('kart',738.6,190.4,'КАРТИНГ $20',735.4,190.8,Math.PI,'#fb8500','гонка на картах ($20)',20,kartGo);stand('caro',CR[0]+5.6,CR[1]+2.6,'КАРУСЕЛЬ $5',CR[0]+6.6,CR[1]-1.4,Math.PI/2,'#3a86ff','прокатиться на карусели ($5)',5,carGo);for(let i=0;i<4;i++)stand('claw',MC[i].x,MC[i].z+1.65,'',0,0,0,'','поймать игрушку ($5)',5,clawGo,i);}
function upd(){if(!rd){if(CITY.CARTS.length&&LAX.G!==undefined&&FUN.ST.length)build();else if(CITY.CARTS.length&&FUN.ST.length)build();return;}const d=Math.hypot(WP.x-PX,WP.z-PZ);G.visible=d<330;if(d<160){turn();}}
return{upd,build,get CS(){return {cs,cv,TL};},get K(){return KS;},ST,TP,get toys(){return toys;},load(d){toys=Object.assign({},d);},pos:{X:744,Z:170},get ready(){return rd;}};})();

// ===== катер и вертолёт =====
const HTB=[],HTH=new Map();function hAdd(F,h){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<F.length;i+=2){a=Math.min(a,F[i]);c=Math.max(c,F[i]);b=Math.min(b,F[i+1]);d=Math.max(d,F[i+1]);}const o={F,h,a,b,c,d};HTB.push(o);for(let i=Math.floor(a/24);i<=Math.floor(c/24);i++)for(let j=Math.floor(b/24);j<=Math.floor(d/24);j++){const k=i*4001+j;HTH.has(k)||HTH.set(k,[]);HTH.get(k).push(o);}}
const CRAFT=(()=>{const V=(x,y,z)=>new V3(x,y,z),{mg,ell,tube,vm}=CITY.kit,bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),PR={boat:9000,heli:45000},RT={boat:100,heli:300},HP=[711,121],DK=[664,132.5];let O={},rd=false,G=null,B=null,H=null,bd=null,hd=null;
const st=()=>clamp((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,-1,1),fw=()=>clamp((keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,-1,1);
// высота того, что под точкой: дом, наш дом с интерьером, дерево или земля
function top(x,z){let h=footY(x,z);for(const o of HTH.get(Math.floor(x/24)*4001+Math.floor(z/24))||[])if(x>o.a-.8&&x<o.c+.8&&z>o.b-.8&&z<o.d+.8&&(LAX.pip(o.F,x,z)||LAX.pip(o.F,x+.8,z)||LAX.pip(o.F,x-.8,z)||LAX.pip(o.F,x,z+.8)||LAX.pip(o.F,x,z-.8)))h=Math.max(h,o.h);for(const id in INT){const o=INT[id].o;if(Math.abs(x-o.x)<13&&z-o.z<10&&z-o.z>(INT[id].sec?-28:-10.5))h=Math.max(h,id==='loft'?15.4:id==='villa'?9.6:7.6);}if(h<5&&solid(x,z))h=Math.max(h,5);if(x>702&&x<768&&z>158&&z<233)h=Math.max(h,PARKF.ready?19:0);return h;}
function mkBoat(){const g=new THREE.Group(),W='#f8f9fa',R='#d62828';const s=new THREE.Shape();s.moveTo(-.95,-2.4);s.lineTo(.95,-2.4);s.lineTo(1.05,.6);s.quadraticCurveTo(.9,2.2,0,3.3);s.quadraticCurveTo(-.9,2.2,-1.05,.6);s.closePath();const ix=q=>{if(!q.index){const n=q.attributes.position.count;q.setIndex([...Array(n).keys()]);}return q;},ex=(h,k,y)=>{const q=ix(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:10}));q.rotateX(Math.PI/2);q.scale(k,1,k);q.translate(0,y,0);return q;};const h1=ex(.55,1,.62),P=h1.attributes.position;for(let i=0;i<P.count;i++)if(P.getY(i)<.2){P.setX(i,P.getX(i)*.62);P.setZ(i,P.getZ(i)*.9-.1);}h1.computeVertexNormals();
 const L=[[h1,W],[ex(.12,1.03,.7),R],[bx(1.5,.06,2.6,0,.72,-.7),'#c9a77c'],[bx(.62,.2,.55,-.4,.92,-.55),'#23262c'],[bx(.62,.2,.55,.4,.92,-.55),'#23262c'],[bx(.62,.55,.12,-.4,1.2,-.86),'#23262c'],[bx(.62,.55,.12,.4,1.2,-.86),'#23262c'],[bx(1.5,.25,.6,0,.9,-1.8),'#23262c'],[bx(1.7,.42,.4,0,.92,.72),W],[bx(.5,.16,.05,-.4,1.12,.5),'#17181b'],[new THREE.TorusGeometry(.17,.022,8,22).rotateX(-.5).translate(-.4,1.2,.38),'#17181b'],[bx(.5,.7,.5,0,.75,-2.6),'#23262c'],[bx(.4,.14,.42,0,1.15,-2.6),R]];for(const q of [-1,1])L.push([tube([q*.92,.72,1.2],[q*.92,1,1.2],.02,.02,6),'#c9ced4'],[tube([q*.92,1,1.2],[q*.2,1.02,2.8],.02,.02,6),'#c9ced4']);const m=new THREE.Mesh(mg(L),vm);m.castShadow=true;g.add(m);const w=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.55),new THREE.MeshStandardMaterial({color:'#9fd3ea',transparent:true,opacity:.4,roughness:.05,side:THREE.DoubleSide,depthWrite:false}));w.position.set(0,1.36,.8);w.rotation.x=-.5;g.add(w);return g;}
function mkHeli(){const g=new THREE.Group(),C='#ff7b00',D='#23262c',W='#f8f9fa';const L=[[ell(1.18,.62,1.95,0,.95,.1,28,14),C],[bx(1.7,.5,1.5,0,1.35,-1),C],[ell(.88,.6,1.1,0,1.75,-1.05),C],[tube([0,1.6,-1.6],[0,1.95,-5.9],.42,.15,16),C],[bx(.09,1.35,.75,0,2.4,-6),W],[bx(1.7,.06,.42,0,1.95,-5.3),W],[bx(.62,.42,.8,0,2.3,-.5),D],[tube([0,2.4,-.35],[0,2.85,-.35],.07,.06,10),D],[bx(1.4,.08,.55,0,.98,.1),D],[bx(.55,.6,.1,-.42,1.3,-.16),D],[bx(.55,.6,.1,.42,1.3,-.16),D],[bx(1.1,.3,.3,0,1.12,1.2),D],[tube([-.42,.98,.62],[-.42,1.35,.52],.02,.02,6),D]];for(const s of [-1,1]){L.push([tube([s*.98,.12,-1.4],[s*.98,.12,1.5],.055,.055,8),D],[tube([s*.98,.12,1.5],[s*.98,.34,1.85],.055,.04,8),D]);for(const z of [-.8,.8])L.push([tube([s*.98,.12,z],[s*.6,.62,z],.045,.045,7),D]);}const m=new THREE.Mesh(mg(L),vm);m.castShadow=true;g.add(m);
 const gl=new THREE.Mesh(new THREE.SphereGeometry(1,26,16,0,6.2832,0,1.75).scale(1.1,1.12,1.5).translate(0,1.12,.45),new THREE.MeshPhysicalMaterial({color:'#9fd3ea',transparent:true,opacity:.26,roughness:.03,metalness:.1,envMapIntensity:1.6,depthWrite:false,side:THREE.DoubleSide}));gl.renderOrder=2;g.add(gl);
 const r=new THREE.Group();r.position.set(0,2.88,-.35);g.add(r);r.add(new THREE.Mesh(mg([[bx(.22,.03,9,0,0,0),D],[bx(9,.03,.22,0,0,0),D],[bx(.23,.032,.7,0,0,4.1),'#ffd166'],[bx(.23,.032,.7,0,0,-4.1),'#ffd166'],[new THREE.CylinderGeometry(.16,.16,.14,14),D]]),vm));const ds=new THREE.Mesh(new THREE.CircleGeometry(4.5,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#20242c',transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));ds.position.set(0,2.9,-.35);g.add(ds);const t=new THREE.Group();t.position.set(.16,2.35,-6);g.add(t);t.add(new THREE.Mesh(bx(.03,1.5,.12,0,0,0),vm2(D)));t.add(new THREE.Mesh(bx(.03,.12,1.5,0,0,0),vm2(D)));g.userData={r,t,ds,sp:0};return g;}
const vm2=c=>new THREE.MeshLambertMaterial({color:c});
const sit=(g,C,x,y,z,hand)=>{const u=g.userData,hip=.98;g.rotation.copy(C.rotation);g.rotation.order=C.rotation.order;g.position.set(x,y-hip,z).applyEuler(C.rotation).add(C.position);seatPose(g,{dy:hip-u.hipY,lean:-.04,kn:.12,pitch:-.05,foot:[.12,-.26,.52],hand:hand||[.16,.3,.44],el:.5,tw:.5});u.key='sofa';u.inT=.15;ANM.pivots(u);u.gun.visible=false;};
function build(){rd=true;G=new THREE.Group();scene.add(G);const L=[];const pw=(x0,x1,z,w)=>{for(let x=x0;x<x1;x+=.42)L.push([bx(.38,.07,w,x,.5,z),(x*10|0)%3?'#a9805a':'#9a7350']);for(let x=x0+.5;x<x1;x+=3)for(const s of [-1,1])L.push([new THREE.CylinderGeometry(.1,.11,2.6,8).translate(x,-.5,z+s*(w/2-.1)),'#7a5a3c']);};pw(DK[0]-9,692,DK[1]-3.4,2.4);L.push([bx(2,.1,2.4,693,.36,DK[1]-3.4),'#a9805a'],[bx(1.2,.1,2.4,694.4,.22,DK[1]-3.4),'#a9805a']);
 // площадка вертолёта
 L.push([new THREE.CylinderGeometry(6.4,6.6,.22,48).translate(HP[0],.2,HP[1]),'#6b7079'],[new THREE.RingGeometry(5.4,5.75,56).rotateX(-Math.PI/2).translate(HP[0],.325,HP[1]),'#ffd166'],[bx(.5,.012,3.2,HP[0]-1.1,.322,HP[1]),'#fff'],[bx(.5,.012,3.2,HP[0]+1.1,.322,HP[1]),'#fff'],[bx(1.8,.012,.5,HP[0],.322,HP[1]),'#fff']);
 for(const [x,z] of [[698.5,130.5],[HP[0]+8.6,HP[1]+5]])for(const s of [-1,1])L.push([bx(.09,2.4,.09,x+s*1.2,1.3,z),'#3a3d44']);const m=new THREE.Mesh(mg(L),vm);m.castShadow=m.receiveShadow=true;G.add(m);
 const sg=(t,x,z,c)=>{for(const r of [0,Math.PI]){const q=new THREE.Mesh(new THREE.PlaneGeometry(2.7,.75),new THREE.MeshBasicMaterial({map:textTex(t,c,'#fff')}));q.position.set(x,2.2,z+(r?-.06:.06));q.rotation.y=r;G.add(q);}};sg('КАТЕР',698.5,130.5,'#0077b6');sg('ВЕРТОЛЁТ',HP[0]+8.6,HP[1]+5,'#fb8500');const ring=(x,y,z)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.85,.055,8,36).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#2ec4b6'}));r.position.set(x,y,z);G.add(r);return V(x,0,z);};bd=ring(695.8,.27,DK[1]-3.4);hd=ring(HP[0]+7.6,.27,HP[1]+2.6);
 // трамплины на воде
 const RM2=[];for(const [x,z] of RP){const g=new THREE.BufferGeometry(),w=2.6,l=5.5,h=1.7;const p=[-w,-.4,-l,w,-.4,-l,w,h,l,-w,h,l,-w,-.6,l,w,-.6,l];g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex([0,2,1,0,3,2,3,5,2,3,4,5,0,4,3,1,2,5]);const q=g.toNonIndexed();q.setIndex([...Array(18).keys()]);q.computeVertexNormals();RM2.push([q.translate(x,0,z),'#ff7b00']);for(let i=0;i<4;i++)RM2.push([bx(5.22,.05,.5,0,0,0).rotateX(-Math.atan2(2.1,11)).translate(x,-.18+i*.52,z-4.1+i*2.7),'#fff']);}const rm=new THREE.Mesh(mg(RM2),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));G.add(rm);
 B=mkBoat();scene.add(B);H=mkHeli();scene.add(H);home();}
const RP=[[620,60],[600,240],[560,-60]];
function home(){if(B){B.position.set(DK[0]+6,-.32,DK[1]);B.rotation.set(0,-Math.PI/2,0,'YXZ');}if(H){H.position.set(HP[0],.31,HP[1]);H.rotation.set(0,Math.PI,0,'YXZ');}}
const free=()=>rd&&OW()&&!mission&&!player.inside&&!METRO.on&&!cut.active&&!RB&&!busyRespawn&&!panelOpen&&!player.car&&!player.anim&&!FUN.on;
const nearBd=()=>free()&&d2(ppos,bd)<1.8,nearHd=()=>free()&&d2(ppos,hd)<1.9,nearB=()=>free()&&O.boat&&d2(ppos,B.position)<5.5,nearH=()=>free()&&O.heli&&d2(ppos,H.position)<3.2;
function shop(k){const n=k==='boat'?'Катер «Дельфин»':'Вертолёт «Стрекоза»',go=()=>{closePanel();home();k==='boat'?sail():fly();};if(O[k]){go();return;}openPanel(n,k==='boat'?'Быстрый катер. В море стоят трамплины для прыжков.':'Летай над всем городом и садись на ровную землю.',[{label:'Прокатиться один раз',sub:'Пока не выйдешь',btn:'$'+RT[k],dis:player.money<RT[k],act(){give(-RT[k]);go();}},{label:'Купить навсегда',sub:'Всегда ждёт тебя здесь',btn:'$'+PR[k].toLocaleString('ru-RU'),dis:player.money<PR[k],act(){give(-PR[k]);O[k]=1;sfx.cash();closePanel();big(n+' твой!',k==='boat'?'Стоит у причала':'Стоит на площадке',3.5);try{saveGame(true);}catch(e){}}}]);}
function prompt(){if(!rd||FUN.on)return '';if(nearBd())return O.boat?'F — сесть в свой катер':'F — катер: прокат или покупка';if(nearHd())return O.heli?'F — сесть в свой вертолёт':'F — вертолёт: прокат или покупка';if(nearB())return 'F — сесть в катер';if(nearH())return 'F — сесть в вертолёт';return '';}
function act(){if(nearBd()){shop('boat');return true;}if(nearHd()){shop('heli');return true;}if(nearB()){sail();return true;}if(nearH()){fly();return true;}return false;}
// ---------- катер
const inPier=(x,z)=>x>478&&Math.abs(z+470)<9||x>DK[0]-10.5&&Math.abs(z-(DK[1]-3.4))<2.3;
function sail(){let v=0,h=B.rotation.y,y=B.position.y,vy=0,air=0,w=0,tb=1,bst=0,ex=0;const P=B.position;FUN.begin('boat',{wl:1,pr:()=>Math.abs(v)<4&&nearS()?(isTouch?'Нажми «Выйти», чтобы сойти на берег':'E — сойти на берег'):(isTouch?'Держи кнопку: турбо':'Держи F: турбо'),stop(){if(nearS())return true;toast('Сначала причаль к берегу или причалу');return false;},play(hd){const f=fw();const T=hd&&tb>.02;tb=clamp(tb+(T?-dt/5:dt/10),0,1);const mx=f>0?20*f+(T?9:0):f*5;if(!air)v+=clamp(mx-v,-dt*(f<0?11:4.5),dt*(T?12:7));h-=st()*dt*clamp(v/6,-1,1)*(1.35-Math.abs(v)*.018)*(air?.25:1);
   let x=P.x+Math.sin(h)*v*dt,z=P.z+Math.cos(h)*v*dt;const co=LAX.coast(clamp(z,-520,520))-2.4;if(x>co){x=co;v*=1-dt*3;}x=Math.max(330,x);z=clamp(z,-515,515);if(inPier(x,z)){if(Math.abs(v)>4)noise(.2,200,.16);v*=-.35;x=P.x;z=P.z;}P.x=x;P.z=z;
   w+=dt*(1.4+Math.abs(v)*.12);let gy=-.32+Math.sin(w)*.05+Math.sin(w*2.3+1)*.025*Math.min(3,1+Math.abs(v)*.1),on=0;for(const [a,b] of RP){const dx=x-a,dz=z-b;if(Math.abs(dx)<2.9&&Math.abs(dz)<5.8){on=1;if(Math.cos(h)<.35&&dz>4&&!air){P.z=b+5.9;v*=-.3;noise(.2,200,.16);}else gy=Math.max(gy,-.35+(dz+5.5)/11*2.1);}}
   if(on&&!air&&gy>y)vy=(gy-y)/Math.max(dt,.004)*.9;if(y>gy+.06||air){vy-=9.8*dt;y+=vy*dt;air+=dt;if(y<=gy){y=gy;if(air>.35){for(let i=0;i<26;i++)puff(x+rnd(-1.6,1.6),rnd(0,.8),z+rnd(-2,2),'#eaf8ff',.4,.8,rnd(2,5),.8);noise(.4,700,.2);if(air>.75){const m=Math.round(air*40);give(m);toast(`Прыжок ${air.toFixed(1)} с: +$${m}`);}}air=0;vy=0;}}else y=gy;y=air?y:gy;
   P.y=y;B.rotation.set(air?clamp(-vy*.06,-.4,.35):-Math.min(.13,Math.max(0,v)*.008)+Math.sin(w*1.3)*.012,h,clamp(st()*v*.013,-.3,.3)+Math.sin(w*.9)*.015);if(!air&&Math.abs(v)>2&&Math.random()<dt*50){for(const s of [-1,1]){const a=h+Math.PI+s*.35;puff(x-Math.sin(h)*2.4+Math.cos(h)*s*.7,-.05,z-Math.cos(h)*2.4-Math.sin(h)*s*.7,'#eaf8ff',.22+Math.abs(v)*.012,.9,rnd(.6,1.8)+v*.05,.65);}}
   if(Math.random()<dt*30){const a=h+rnd(-1.1,1.1),d=rnd(12,60);puff(x+Math.sin(a)*d,-.12,z+Math.cos(a)*d,'#ffffff',rnd(.12,.3),2.2,.03,.55);}if(!(ex>now)){ex=now+.075;noise(.09,120+Math.abs(v)*12,.05);}sit(player.g,B,-.4,1.18,-.52);player.g.visible=true;FUN.info('Катер «Дельфин»',`${Math.round(Math.abs(v)*3.6)} км/ч`);FUN.meter(tb,0,tb);},
  cam(){const a=h+clamp(wrapA(player.yaw-h),-2.6,2.6)*(now-player.mouseT<1.5?1:0);if(now-player.mouseT>1.5)player.yaw=h;return {p:V(P.x-Math.sin(a)*8.4,Math.max(1.2,P.y+3.2+player.pitch*3),P.z-Math.cos(a)*8.4),l:V(P.x+Math.sin(a)*4,P.y+1.2,P.z+Math.cos(a)*4),f:62+Math.abs(v)*.5,k:7};},end(){const n=nearS();if(inDock())ppos.set(clamp(P.x,DK[0]-8,691),0,DK[1]-3.4);else ppos.set(LAX.coast(clamp(P.z,-515,515))+1.6,0,P.z);if(!n||inDock()&&!O.boat)home();player.g.rotation.set(0,Math.PI/2,0,'YXZ');player.yaw=Math.PI/2;if(!O.boat)home();}});const inDock=()=>P.x>DK[0]-12&&Math.abs(P.z-DK[1]+3.4)<8,nearS=()=>inDock()||LAX.coast(clamp(P.z,-520,520))-P.x<9;}
// ---------- вертолёт
let ub=0,db=0;function fly(){const P=H.position,U=H.userData;let vx=0,vz=0,vy=0,h=H.rotation.y,wr=0,bt=0,ro=0,pi=0,tp=0;ub=db=0;const gnd=()=>tp+.0,land=()=>P.y-tp<.06&&Math.hypot(vx,vz)<1.5;
 FUN.begin('heli',{wl:1,pr:()=>land()&&okP()?(isTouch?'▲ взлёт · «Выйти», чтобы вылезти':'Пробел: взлёт · E: выйти'):(isTouch?'▲ и ▼: высота':'Пробел: вверх, C: вниз'),stop(){if(land()&&okP())return true;toast(land()?'Здесь не выйти. Сядь на ровную землю':'Сначала приземлись');return false;},play(hdn){wr=Math.min(1,wr+dt*.55);U.r.rotation.y+=dt*(4+wr*32);U.t.rotation.x+=dt*(5+wr*40);U.ds.material.opacity=wr*.2;const up=(keys.Space||hdn||ub?1:0)-(keys.KeyC||keys.KeyZ||keys.ControlLeft||db?1:0),air=P.y-tp>.08,f=air?fw():0,s=st();
   vy+=((wr>.9?up*(up>0?9:7.5):0)-vy)*Math.min(1,dt*1.9);h-=(air?s:0)*dt*1.25;const ax=Math.sin(h)*f*34,az=Math.cos(h)*f*34;vx+=(ax-vx)*Math.min(1,dt*.75);vz+=(az-vz)*Math.min(1,dt*.75);
   let x=clamp(P.x+vx*dt,340,1785),z=clamp(P.z+vz*dt,-512,512);const t2=Math.max(top(x,z),top(x+Math.sin(h)*1.6,z+Math.cos(h)*1.6),top(x-Math.sin(h)*1.6,z-Math.cos(h)*1.6));if(t2>P.y+.5){if(Math.hypot(vx,vz)>5)noise(.2,220,.15);vx*=-.35;vz*=-.35;x=P.x;z=P.z;}else tp=Math.max(t2,x<LAX.coast(clamp(z,-520,520))?-.1:-9);P.x=x;P.z=z;P.y=clamp(P.y+vy*dt,tp,150);if(P.y<=tp){if(vy<-4)noise(.25,160,.2);vy=Math.max(0,vy);vx*=1-Math.min(1,dt*6);vz*=1-Math.min(1,dt*6);}
   const fv=vx*Math.sin(h)+vz*Math.cos(h);pi+=((air?f*.26+fv*.003:0)-pi)*Math.min(1,dt*2.6);ro+=((air?s*(.1+Math.abs(fv)*.011):0)-ro)*Math.min(1,dt*2.6);H.rotation.set(pi,h,ro+Math.sin(now*1.3)*.008*(air?1:0));if(P.y-tp<9&&wr>.6&&Math.random()<dt*22){const a=Math.random()*6.28;puff(x+Math.cos(a)*3,tp+.15,z+Math.sin(a)*3,tp<0?'#eaf8ff':'#d9c9a3',.3,.7,rnd(.4,1),.35);}
   if(!(bt>now)){bt=now+.115-wr*.02;noise(.07,95+Math.abs(vy)*4+wr*20,.05+wr*.06);}sit(player.g,H,-.42,1.2,.12,[.1,.22,.42]);FUN.info('Вертолёт «Стрекоза»',`${Math.round(Math.hypot(vx,vz)*3.6)} км/ч · высота ${Math.max(0,P.y-Math.max(0,footY(P.x,P.z)))|0} м`);},
  cam(){const a=h+(now-player.mouseT<1.8?clamp(wrapA(player.yaw-h),-3.1,3.1):0);if(now-player.mouseT>1.8)player.yaw=h;return {p:V(P.x-Math.sin(a)*11,Math.max(top(P.x-Math.sin(a)*11,P.z-Math.cos(a)*11)+.8,P.y+4.4+player.pitch*5),P.z-Math.cos(a)*11),l:V(P.x+Math.sin(a)*5,P.y+1.2,P.z+Math.cos(a)*5),f:64,k:5};},end(){ub=db=0;U.ds.material.opacity=0;const ok=land()&&okP();ppos.set(P.x+Math.cos(h)*2.2,0,P.z-Math.sin(h)*2.2);if(!ok)ppos.set(HP[0]+7.6,0,HP[1]);else if(solid(ppos.x,ppos.z))pushOut(ppos,.5);if(!ok||!O.heli)home();else H.rotation.set(0,h,0);player.g.rotation.set(0,h,0,'YXZ');player.yaw=h;}});
 const okP=()=>tp<=footY(P.x,P.z)+.3&&P.x>LAX.coast(clamp(P.z,-520,520))+2;tp=top(P.x,P.z);
 if(isTouch){FUN.btns([{t:'▲',go:1,f:()=>{ub=1;}},{t:'▼',f:()=>{db=1;}}]);const D=document.querySelectorAll('#fnB div');D.forEach((d,i)=>{d.style.cssText='font-size:26px;padding:10px 24px';for(const e of ['touchend','touchcancel','mouseup','mouseleave'])d.addEventListener(e,()=>{if(i)db=0;else ub=0;});});}}
function upd(){if(!rd){if(PARKF.ready)build();return;}G.visible=Math.hypot(WP.x-700,WP.z-125)<330;B.visible=d2(WP,B.position)<300;H.visible=d2(WP,H.position)<300;if(FUN.on!=='boat'&&B.visible){B.position.y=-.32+Math.sin(now*1.3)*.05;B.rotation.z=Math.sin(now*.9)*.02;}}
return{upd,prompt,act,shop,sail,fly,home,top,build,PR,load(d){O=Object.assign({},d);home();},get O(){return O;},get B(){return B;},get H(){return H;},key(u,d){ub=u;db=d;},bp:{X:696,Z:129},hp:{X:HP[0],Z:HP[1]}};})();

const GAGS=(()=>{const V=(x,y,z)=>new V3(x,y,z),{mg,ell,tube,vm,vm2}=CITY.kit,K=FOLK.kit,{bx,mesh,mkChair,mkScoot,mkBoard}=K,GE={},once=(k,f)=>GE[k]||(GE[k]=f()),_v=V(0,0,0),_w=V(0,0,0);
const A=[],TMP=[];let run=null,S=null,wait=45,last=[],forced=null;
const near=(P,r)=>d2(P,WP)<r;
function say(p,who,t,far){if(near(p.g.position,far||42))bark(who,t);p.tkT=now+Math.min(5,1+t.length*.065);}
// ---------- актёры
function mk(o,x,z,ry,k){const p=K.actor(o,x,z);if(k){FOLK.be(p,k);K.look(p,o);}else p.folk={k:'gag'};p.folk.safe=1;p.g.rotation.y=ry||0;p.v=0;p.h=0;p.fn=q=>(q.po||stand)(q);A.push(p);return p;}
const MV={stretch:'str',cheer:'wave',shrug:'nerv'};
function stand(p){p.spd=p.v;if(p.folk.k!=='gag'&&FOLK.anim(p)){p.g.position.y+=p.h;return;}const a=p.mv&&(MV[p.mv]||p.mv);animHuman(p.g,p.v,p.t,false,(p.tkT||0)>now,a==='wave'&&FEMM[p.g.userData.model]?'wavef':a||undefined);p.g.position.y+=p.h;if(p.limp)limp(p);}
function limp(p){const u=p.g.userData,s=Math.sin(p.t*7);u.torso.rotation.x+=.22;u.torso.rotation.z+=.1*s;u.root.position.y-=.03+.03*s;u.legR.rotation.x*=.45;u.kneeR.rotation.x*=.3;ANM.reach(u,'R',_v.set(.2,u.armL.position.y-.5,-.1),_w.set(1,-.5,-.8),.2);ANM.pivots(u);}
// идти по прямой; true, когда дошёл
function go(p,x,z,v){const P=p.g.position,dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d<.12){p.v=0;return true;}const s=Math.min(v*dt,d);P.x+=dx/d*s;P.z+=dz/d*s;p.v=v;p.g.rotation.y+=wrapA(Math.atan2(dx,dz)-p.g.rotation.y)*Math.min(1,dt*9);return false;}
const turn=(p,T,k)=>{p.g.rotation.y+=wrapA(Math.atan2(T.x-p.g.position.x,T.z-p.g.position.z)-p.g.rotation.y)*Math.min(1,dt*(k||6));};
function*goTo(p,x,z,v){while(!go(p,x,z,v))yield;p.v=0;}
function*sec(t,f){for(let q=0;q<t;q+=dt){if(f)f(q,q/t);yield;}}
// ---------- полёт: кувырок в воздухе, удар о землю, лежит, встаёт, хромает
function fly(p,vx,vy,vz,o){o=o||{};const P=p.g.position,g=p.g;p.v=0;p.mv=null;const f=p.fl={x:P.x,y:P.y+.95,z:P.z,vx,vy,vz,rx:0,rv:o.spin==null?-7:o.spin,ry:g.rotation.y,yv:o.yaw||0,t:0,lie:o.lie==null?3:o.lie,st:0,b:0,wet:o.wet};p.po=flyer;p.g.scale.setScalar(p.g.scale.x);return p;}
function flail(p,t){const u=p.g.userData,a=Math.sin(t*19),b=Math.cos(t*17);poseKO(p.g);u.armL.rotation.set(-1.4+a*.9,0,-.9+b*.4);u.armR.rotation.set(-1.3-a*.9,0,.9+a*.4);u.elbL.rotation.x=-.6-b*.4;u.elbR.rotation.x=-.6+b*.4;u.legL.rotation.x=-.5+b*.7;u.legR.rotation.x=-.4-b*.7;u.kneeL.rotation.x=.7+a*.5;u.kneeR.rotation.x=.7-a*.5;u.torso.rotation.x=.2*a;ANM.pivots(u);if(u.eyes)u.eyes[0].scale.y=u.eyes[1].scale.y=1.2;}
function flyer(p){const f=p.fl,g=p.g,P=g.position;p.spd=0;f.t+=dt;
 if(f.st===0){f.vy-=17*dt;let nx=f.x+f.vx*dt,nz=f.z+f.vz*dt;if(solid(nx,nz)&&f.y<4&&!solid(f.x,f.z)){f.vx*=-.35;f.vz*=-.35;nx=f.x;nz=f.z;bang(f.x,f.y,f.z,.5);}f.x=nx;f.z=nz;f.y+=f.vy*dt;f.rx+=f.rv*dt;f.ry+=f.yv*dt;flail(p,f.t);const gy=footY(f.x,f.z);
  if(f.y<gy+.3&&f.vy<0){f.y=gy+.3;const hard=-f.vy;for(let i=0;i<6;i++)puff(f.x+rnd(-.5,.5),gy+.15,f.z+rnd(-.5,.5),f.wet?'#dff3ff':'#d8cdb8',.55,.6,rnd(.3,1),.6);const v=vol3d(P,45);noise(.12,150,.55*v);noise(.05,900,.2*v);if(near(P,14))shake=Math.max(shake,.12);
   if(hard>4&&f.b<2){f.b++;f.vy=hard*.32;f.vx*=.55;f.vz*=.55;f.rv*=.55;}else{f.st=1;f.t=0;f.rx=wrapA(f.rx);f.to=f.rx>0?Math.PI/2:-Math.PI/2;}}}
 else if(f.st===1){f.vx*=Math.exp(-6*dt);f.vz*=Math.exp(-6*dt);if(!solid(f.x+f.vx*dt,f.z+f.vz*dt)){f.x+=f.vx*dt;f.z+=f.vz*dt;}f.rx+=(f.to-f.rx)*Math.min(1,dt*12);f.y+=(footY(f.x,f.z)+.16-f.y)*Math.min(1,dt*12);poseKO(g);const u=g.userData;if(f.t>f.lie-1){u.headG.rotation.y=Math.sin(f.t*9)*.4;u.armR.rotation.x=-.3+Math.sin(f.t*7)*.2;}if(f.t>f.lie){f.st=2;f.t=0;}}
 else{const k=ease(f.t/1.5),u=g.userData;f.rx=f.to*(1-k);f.y=footY(f.x,f.z)+.16+.79*k;animOld(g,0,p.t,false,false);u.gl=2;const c=Math.sin(Math.min(1,k)*Math.PI);u.legL.rotation.x=-1.5*c;u.kneeL.rotation.x=1.9*c;u.legR.rotation.x=-.5*c;u.kneeR.rotation.x=1.6*c;u.torso.rotation.x=.55*c*(f.to>0?1:.6);u.armL.rotation.x=u.armR.rotation.x=-.8*c;ANM.pivots(u);if(f.t>1.5){f.st=3;g.rotation.x=0;P.set(f.x,footY(f.x,f.z),f.z);p.fl=null;p.po=null;p.limp=1;p.h=0;u.key='';return;}}
 g.rotation.set(f.rx,f.ry,0);_v.set(0,.95,0).applyQuaternion(g.quaternion);P.set(f.x-_v.x,f.y-_v.y,f.z-_v.z);}
const down=p=>!!p.fl;
// не встанет: тело остаётся лежать, под ним лужица
function kill(p,R){const g=p.g;p.fl=null;p.po=null;p.mv=null;p.limp=0;p.v=0;p.h=0;p.koF=g.rotation.x>0?1:-1;p.ko=p.dead=p.bled=true;p.koT=1;p.corpse=1;p.keep=false;setIcon(p,null);p.poolR=R||1;if(R!==0)bloodPool(p);}
function*dies(p,R,f){while(p.fl&&p.fl.st<1){if(f)f();yield;}yield*sec(.35,f);kill(p,R);}
function*landed(p){while(p.fl)yield;}
// ---------- эффекты
function bang(x,y,z,k){sparks(x,y,z,Math.round(6*k)+2);puff(x,y,z,'#fff',.9*k+.3,.16,.1,.95);const v=vol3d(V(x,0,z),50);noise(.1,420,.6*k*v);noise(.18,120,.6*k*v);if(near(V(x,0,z),18))shake=Math.max(shake,.22*k);}
function flame(x,y,z,k){puff(x+rnd(-.2,.2)*k,y+rnd(0,.3),z+rnd(-.2,.2)*k,pick(['#ff7b00','#ffd166','#ff4d00']),rnd(.45,.9)*k,.45,rnd(1.4,2.6),.95);if(Math.random()<.4)puff(x,y+.5,z,'#2b2b2b',rnd(.6,1.1)*k,1.6,2.2,.5);}
const fires=[];function burn(x,z,t){fires.push({x,z,t,e:0});}
function chunk(m,x,y,z,vx,vy,vz,r,o){o=o||{};if(!m.parent)scene.add(m);m.position.set(x,y,z);m.castShadow=true;DEB.push(Object.assign({m,v:V(vx+rnd(-1.5,1.5),vy+rnd(0,2),vz+rnd(-1.5,1.5)),w:V(rnd(-9,9),rnd(-6,6),rnd(-9,9)),rad:r||.08,t:o.small?rnd(2.5,5):28,snd:!o.small,rest:false},o));return m;}
const plate=(w,h,d,c)=>mesh(once('pl'+w+h+d+c,()=>mg([[bx(w,h,d,0,0,0),c]])),vm2);
function scare(x,z,r,t){const T=V(x,0,z);for(const p of people)if(p.kind==='ped'&&!p.ko&&!p.role&&p.state==='walk'&&!(p.folk&&p.folk.safe)&&d2(p.g.position,T)<r){p.state='flee';p.timer=t||2.5;p.threat=T;}}
function boom(x,z){const y=footY(x,z);for(let i=0;i<16;i++)puff(x+rnd(-1.2,1.2),y+rnd(.2,1.8),z+rnd(-1.2,1.2),pick(['#ff7b00','#ffd166','#ff4d00','#fff3a0']),rnd(1.4,2.8),.55,rnd(1,4),1);for(let i=0;i<9;i++)puff(x+rnd(-1.4,1.4),y+1,z+rnd(-1.4,1.4),pick(['#222','#3a3a3a','#555']),rnd(1.8,2.8),rnd(1.8,2.8),rnd(1.5,3),.7);muzL.position.set(x,y+2,z);muzL.distance=24;muzL.intensity=2.6;muzT=now+.25;const v=vol3d(V(x,0,z),110);noise(.8,110,.8*v);noise(.3,900,.35*v);if(near(V(x,0,z),45))shake=Math.max(shake,.55*(1-d2(V(x,0,z),WP)/50));scare(x,z,22,4);}
// ---------- площадка на тротуаре рядом с Максом: s вдоль улицы, t поперёк (0 = середина дороги)
function stage(a,b,L,rd){const y0=player.car?player.car.heading:player.yaw,E=LAX.edges,C=LAX.cn;for(let k=0;k<(rd?260:90);k++){const ang=y0+rnd(-1,1)*(k<(rd?130:45)?.8:3.1),r=rnd(a,b),X=WP.x+Math.sin(ang)*r,Z=WP.z+Math.cos(ang)*r;if(X<740||X>1470)continue;const q=LAX.proj(V(X,0,Z));if(!q||!q.pt)continue;const A0=nodeP(q.a),B0=nodeP(q.b),l=d2(A0,B0);if(l<L*2+14)continue;const f=V((B0.x-A0.x)/l,0,(B0.z-A0.z)/l),m=clamp((q.pt.x-A0.x)*f.x+(q.pt.z-A0.z)*f.z,L+7,l-L-7),o=V(A0.x+f.x*m,0,A0.z+f.z*m),d=d2(o,WP);if(d<a-4||d>b+8)continue;
  for(const sd of Math.random()<.5?[1,-1]:[-1,1]){f.multiplyScalar(sd*(f.sd||1));f.sd=sd;const n=V(-f.z,0,f.x);let w=2;while(w<14&&LAX.flatD(o.x+n.x*w,o.z+n.z*w)<.25)w+=.25;if(w>12)continue;const at=(s,t)=>V(o.x+f.x*s+n.x*t,0,o.z+f.z*s+n.z*t);let ok=1;for(let s=-L;s<=L&&ok;s+=.8)for(const t of [w+.6,w+1.5,w+2.4]){const p=at(s,t);if(solid(p.x,p.z)||LAX.flatD(p.x,p.z)<.1){ok=0;break;}}if(ok&&rd)for(let s=rd[0];s<=rd[1]&&ok;s+=2)for(const q of [.2,.8]){const p=at(s,w*q);if(LAX.flatD(p.x,p.z)>-.2||solid(p.x,p.z)){ok=0;break;}}if(!ok)continue;const c=at(0,w);if(!los(V(WP.x,0,WP.z),c))continue;return {o,f,n,w,t:w+1.5,at,ry:Math.atan2(f.x,f.z),c:at(0,w+1.5),L};}}return null;}
const Y=q=>footY(q.x,q.z);function put(m,q,ry,dy){m.position.set(q.x,Y(q)+(dy||0),q.z);m.rotation.y=ry||0;if(!m.parent)scene.add(m);TMP.push(m);return m;}
// ---------- реквизит
const railG=()=>once('rail',()=>{const L=[],c='#c8cdd3';for(const x of [-1.1,1.1])L.push([tube([x,.02,0],[x,1.02,0],.022,.022),c],[tube([x,.03,-.3],[x,.03,.3],.02,.02),c]);L.push([tube([-1.1,1.02,0],[1.1,1.02,0],.024,.024),c],[tube([-1.1,.22,0],[1.1,.22,0],.018,.018),c]);for(let i=1;i<12;i++)L.push([tube([-1.1+i*.183,.22,0],[-1.1+i*.183,1.02,0],.009,.009,6),c]);L.push([bx(.7,.26,.02,0,.72,.03),(x,y)=>Math.sin((x+y)*22)>0?'#e63946':'#f8f9fa']);return mg(L);});
const boxG=k=>once('bxx'+k,()=>{const s=[.5,.42,.36][k];return mg([[bx(s,s*.8,s,0,s*.4,0),pick(['#b98d5a','#c79b68'])],[bx(s*.16,s*.804,s*1.004,0,s*.4,0),'#e3c79a']]);});
const poleG=()=>once('pole',()=>mg([[tube([0,0,0],[0,2.9,0],.045,.045,12),'#9aa1a8'],[ell(.13,.05,.13,0,.02,0),'#6f767e'],[bx(.62,.62,.02,0,2.55,.05),'#f8f9fa'],[bx(.54,.54,.022,0,2.55,.052),'#1d63c1'],[bx(.09,.34,.026,-.08,2.55,.054),'#fff'],[bx(.22,.08,.026,.02,2.68,.054),'#fff'],[bx(.08,.16,.026,.1,2.62,.054),'#fff'],[bx(.22,.07,.026,.02,2.54,.054),'#fff']]));
const holeG=()=>once('hole',()=>mg([[new THREE.CylinderGeometry(.46,.46,.008,28).translate(0,.012,0),'#050506'],[new THREE.TorusGeometry(.48,.03,6,30).rotateX(Math.PI/2).translate(0,.018,0),'#4a4e55']]));
const lidG=()=>once('lid',()=>mg([[new THREE.CylinderGeometry(.46,.46,.05,28).translate(0,.03,0),(x,y,z)=>Math.sin(x*40)*Math.sin(z*40)>.2?'#5a5f66':'#43474d']]));
const coneG=()=>once('cone',()=>mg([[bx(.36,.03,.36,0,.015,0),'#d9480f'],[tube([0,.03,0],[0,.62,0],.14,.025,14),(x,y)=>y>.24&&y<.42?'#fff':'#f76707']]));
const glassM2=new THREE.MeshStandardMaterial({color:'#bfe6f2',transparent:true,opacity:.34,roughness:.05,metalness:.2,envMapIntensity:1.4,side:THREE.DoubleSide,depthWrite:false});
const iceG=()=>once('ice',()=>mg([[tube([0,-.09,0],[0,.04,0],.004,.032,10),'#d9a05b'],[ell(.04,.04,.04,0,.07,0),'#ff8fab'],[ell(.034,.034,.034,0,.12,0),'#fff3c4']]));
const phoneG=()=>once('ph',()=>mg([[bx(.075,.15,.01,0,0,0),'#111'],[bx(.066,.135,.002,0,0,.0062),'#7cc7ff']]));
// чайка
function mkGull(){const g=new THREE.Group(),b=mesh(once('gl',()=>mg([[ell(.075,.07,.19,0,0,0),(x,y)=>y>.02?'#aeb8c2':'#f7f8f8'],[ell(.048,.048,.055,0,.055,.19),'#fbfbfb'],[tube([0,.05,.235],[0,.035,.31],.014,.005,7),'#f4a100'],[ell(.05,.012,.09,0,.01,-.22),'#f2f4f5'],[ell(.008,.009,.008,.04,.07,.215,6,5),'#111'],[ell(.008,.009,.008,-.04,.07,.215,6,5),'#111']])));g.add(b);g.userData.w=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*.05,.035,.02);const m=mesh(once('gw'+s,()=>mg([[ell(.2,.012,.075,s*.19,0,0,12,6),'#aeb8c2'],[ell(.2,.009,.05,s*.5,0,-.03,12,6),(x)=>Math.abs(x)>.6?'#23262a':'#b6c0c9']])));w.add(m);g.add(w);return w;});g.scale.setScalar(1.35);scene.add(g);TMP.push(g);return g;}
// ---------- машины для сценок
function car(type,ci,q,ry,name){const c=addCar(type,ci,q.x,q.z,ry,'parked',name);c.story=true;c.noDmg=true;c.gag=()=>{};c.gy=0;c.T0=c.g.position;TMPC.push(c);return c;}
const TMPC=[];function roll(c,v,h){const P=c.g.position;c.heading=h==null?c.heading:h;P.x+=Math.sin(c.heading)*v*dt;P.z+=Math.cos(c.heading)*v*dt;P.y=(c.fy!=null?c.fy:surfY(P.x,P.z))+(c.dy||0);c.g.rotation.set(c.px||0,c.heading,c.pz||0);c.speed=v;for(const w of c.g.userData.wheels||[])if(w.rotation)w.rotation.x+=v*dt/.34;}
function*jolt(c,k,t){for(let q=0;q<t;q+=dt){c.pz=Math.sin(q*28)*.05*k*(1-q/t);c.dy=Math.abs(Math.sin(q*20))*.05*k*(1-q/t);roll(c,0);yield;}c.pz=0;c.dy=0;roll(c,0);}
// ---------- сценки
const LIST={
fire:{L:15,*go(S){const p=mk({m:'granny',shirt:'#8d5a97',pants:'#5c5470',hair:'#e4e4e4',hat:null},...xz(S.at(-13,S.t)),S.ry,'scoot'),o=p.folk.o,P=p.g.position;let v=1.8,e=0;yield*sec(2.6,()=>{const q=S.at(20,S.t);go(p,q.x,q.z,v);});say(p,'granny','Ой, чем это так вкусно пахнет?');yield*sec(2.2,()=>{const q=S.at(20,S.t);go(p,q.x,q.z,v);if((e-=dt)<0){e=.09;bk(p,-.35,.4,(x,y,z)=>puff(x,y,z,'#8b8b8b',.6,1.1,1.3,.55));}});
 say(p,'granny','Горю! Горю! Да что за хрень!');scare(P.x,P.z,12,3);const s0=(P.x-S.o.x)*S.f.x+(P.z-S.o.z)*S.f.z;let sw=0;yield*sec(2.3,(q)=>{v=Math.min(4.6,v+3*dt);sw=Math.sin(q*6)*.45;const s=(P.x-S.o.x)*S.f.x+(P.z-S.o.z)*S.f.z,a=S.at(s+1.6,S.t+sw);go(p,a.x,a.z,v);if((e-=dt)<0){e=.045;bk(p,-.35,.45,(x,y,z)=>flame(x,y,z,1));noise(.05,700,.08*vol3d(P,25));}});
 // прыжок, скутер едет дальше и взрывается
 p.folk.o=null;p.folk.k='gag';const h=p.g.rotation.y,m=o;TMP.push(m);fly(p,Math.sin(h)*2.5+S.n.x*2.6,4.2,Math.cos(h)*2.5+S.n.z*2.6,{spin:-6.5,lie:3.4});say(p,'granny','А-а-а! Прыгаю!');let g=0;yield*sec(1.15,()=>{const a=h-.5*g;g+=dt;m.position.x+=Math.sin(a)*5*dt;m.position.z+=Math.cos(a)*5*dt;m.position.y=footY(m.position.x,m.position.z);m.rotation.y=a;if((e-=dt)<0){e=.04;flame(m.position.x,m.position.y+.5,m.position.z,1.2);}});
 const M=m.position.clone();boom(M.x,M.z);scene.remove(m);for(const [w,hh,d,c] of [[.5,.09,.7,'#2a2d32'],[.44,.3,.4,'#1f2125'],[.4,.4,.06,'#1f2125'],[.34,.2,.22,'#8b9197'],[.3,.2,.3,'#b3202c'],[.2,.1,.3,'#b3202c']])chunk(plate(w,hh,d,c),M.x,M.y+.6,M.z,rnd(-4,4),rnd(5,9),rnd(-4,4),.12);for(let i=0;i<4;i++)chunk(mesh(once('sww',()=>mg([[new THREE.TorusGeometry(.095,.045,8,16).rotateY(Math.PI/2),'#1b1c1f']]))),M.x,M.y+.4,M.z,rnd(-5,5),rnd(4,8),rnd(-5,5),.12);burn(M.x,M.z,9);K.look(p,{shirt:'#2d2a2c',pants:'#26242a',hair:'#6b6664'});
 yield*landed(p);for(let i=0;i<4;i++)puff(P.x,P.y+1.6,P.z,'#666',.5,1.2,1,.5);turn(p,M,99);say(p,'granny','Ну всё, нахрен! Пересаживаюсь на самокат!');p.mv='wave';yield*sec(3.4,()=>turn(p,M));p.mv=null;}},
rail:{L:9,*go(S){const T=S.t,r=put(mesh(railG(),vm2),S.at(1.5,T),S.ry),bs=[];for(const [s,t,k,dy] of [[3.3,-.35,0,0],[3.4,.3,0,0],[4,-.05,1,0],[3.5,0,1,.42],[2.9,.1,2,0],[4.3,.5,2,0]])bs.push(put(mesh(boxG(k)),S.at(s,T+t),rnd(0,3),dy));const p=mk({m:'jacket',shirt:'#3d5a80',hair:'#5b4a3c',hat:null},...xz(S.at(-7.5,T)),S.ry,'blind'),P=p.g.position,q=S.at(1.12,T);yield*sec(1.5,()=>go(p,q.x,q.z,.95));say(p,'blind','Тут точно свободно, я эту улицу знаю!');while(!go(p,q.x,q.z,1.15))yield;
 bang(P.x,P.y+1,P.z,.45);say(p,'blind','Ой!');const st=p.folk.st;if(st){p.folk.st=null;chunk(st,P.x,P.y+.8,P.z,rnd(-2,2),4,rnd(-2,2),.04,{long:true});st.scale.y=1.1;}p.folk.k='gag';P.x+=S.f.x*.15;P.z+=S.f.z*.15;fly(p,S.f.x*3,3.6,S.f.z*3,{spin:8.2,lie:2.6});yield*sec(.3,(t,k)=>{r.rotation.z=Math.sin(k*18)*.06;});let hit=0;while(p.fl&&!hit){if(p.fl.y<P.y+1.2&&p.fl.vy<0&&p.fl.t>.45)hit=1;yield;}
 const B=S.at(3.6,T);for(const b of bs)chunk(b,b.position.x,b.position.y+.2,b.position.z,(b.position.x-B.x)*4,rnd(2,5),(b.position.z-B.z)*4,.18);noise(.25,600,.5*vol3d(P,40));for(let i=0;i<7;i++)puff(B.x+rnd(-.7,.7),B.y+.5,B.z+rnd(-.7,.7),'#d9c3a0',.7,.8,1,.6);
 const hat=mesh(boxG(2));hat.position.set(0,.02,.0);p.g.userData.headG.add(hat);yield*landed(p);yield*sec(.7);say(p,'blind','Спокойно! Так и было задумано!');p.mv='wave';yield*sec(2.6);p.mv=null;p.g.userData.headG.remove(hat);chunk(hat,P.x,P.y+1.8,P.z,1,2,1,.18);yield*sec(.6);}},
chair:{L:13,road:[-40,34],*go(S){const T=S.t,q=S.at(0,T),p=mk({m:'tee',shirt:'#2a9d8f',hair:'#3b2a20',hat:null},...xz(S.at(1.1,T+.35)),S.ry),c=mkChair('#c9ced4');TMP.push(c);c.position.copy(q);c.position.y=Y(q);c.rotation.y=S.ry+Math.PI;const th=mk(Object.assign({},NPC.thief),...xz(S.at(12.5,T)),S.ry+Math.PI),P=p.g.position,H=th.g.position;turn(p,WP,99);say(p,'wheel','Эх, хорошо! Хоть ноги разомну на солнышке.');p.mv='stretch';const st=S.at(.65,T);while(!go(th,st.x,st.z,5.2))yield;p.mv=null;turn(p,H,99);say(th,'grump','Моё! Хрен догонишь!');
 // угоняет: садится и едет назад, потом прямо на дорогу
 th.folk={k:'chair',safe:1,ph:0,o:c,k0:1};TMP.splice(TMP.indexOf(c),1);H.copy(c.position);th.v=1;const tr=(()=>{return car('truck',null,S.at(-39,S.w*.45),S.ry);})();const ly=S.w*.45*1;roll(tr,0);let v=1.5,tv=0,hit=0,w=0;const run0=now;setTimeout(()=>{if(!p.gone)say(p,'wheel','Стой, падла! Верни коляску!');},1500);
 const path=[S.at(-6,T),S.at(-9.5,S.w*.5+.2),S.at(-11.5,ly-.2)];let i=0;while(i<path.length&&now-run0<9){v=Math.min(4.8,v+3*dt);if(go(th,path[i].x,path[i].z,v))i++;if(!w&&d2(P,H)>3){go(p,...xz(S.at(-4,T)),2.6);}else p.v=0;const s=(tr.g.position.x-S.o.x)*S.f.x+(tr.g.position.z-S.o.z)*S.f.z;const left=(i<2?d2(H,path[1])+4:d2(H,path[2]));if(!tv&&i>=0&&left/4.6<1.45){tv=1;honk(tr.g.position);noise(.5,300,.25*vol3d(H,60));}if(tv)roll(tr,17.5);const f=(H.x-tr.g.position.x)*S.f.x+(H.z-tr.g.position.z)*S.f.z,l=Math.abs((H.x-tr.g.position.x)*S.n.x+(H.z-tr.g.position.z)*S.n.z);if(tv&&f<4.6&&f>-3&&l<1.7){hit=1;break;}yield;}
 // если фура ещё в пути, вор оглядывается посреди дороги
 th.v=0;if(!hit){say(th,'grump','Бляха, а тормоза у неё где?!');const t0=now;while(now-t0<4){roll(tr,17.5);if((H.x-tr.g.position.x)*S.f.x+(H.z-tr.g.position.z)*S.f.z<4.7){hit=1;break;}th.v=0;yield;}}
 honk(tr.g.position);p.v=0;bang(H.x,H.y+.9,H.z,1.4);scare(H.x,H.z,16,3);th.folk={k:'gag',safe:1};scene.remove(c);for(const s of [-1,1])chunk(mesh(c.userData.w[0].geometry,vm2),H.x+s*.3,H.y+.5,H.z,S.f.x*rnd(6,13),rnd(5,8),S.f.z*rnd(6,13),.3,{long:false});for(const [ww,hh,d,cl] of [[.44,.05,.42,'#23262b'],[.44,.44,.04,'#23262b'],[.05,.03,.5,'#c9ced4'],[.05,.03,.6,'#c9ced4'],[.15,.02,.2,'#33373d'],[.15,.02,.2,'#33373d']])chunk(plate(ww,hh,d,cl),H.x,H.y+.7,H.z,S.f.x*rnd(5,11),rnd(4,8),S.f.z*rnd(5,11),.07);H.y=Y(H)+.2;th.g.rotation.y=S.ry;fly(th,S.f.x*12.5+S.n.x*1.2,8.6,S.f.z*12.5+S.n.z*1.2,{spin:-10,yaw:2.5,lie:99});carBlood(tr,H.x,H.z);let tvv=17.5;yield*sec(2.3,(q)=>{tvv=Math.max(0,tvv-(q>.15?9.5:4)*dt);roll(tr,tvv);if(q<1.3&&Math.random()<.35)puff(tr.g.position.x-S.f.x*3,.2,tr.g.position.z-S.f.z*3,'#bbb',.7,.8,.5,.4);turn(p,H);});yield*dies(th,1.25,()=>{tvv=Math.max(0,tvv-9.5*dt);roll(tr,tvv);});say(p,'wheel','Ха! Так тебе и надо, урод!');p.mv='wave';yield*sec(2.6,()=>{roll(tr,tvv);turn(p,H);});p.mv=null;let dv=0;const t9=now;while((th.fl||now-t9<5)&&now-t9<12){dv=Math.min(13,dv+4*dt);roll(tr,dv);yield;}say(p,'wheel','Отъездился. А коляску мне кто вернёт?');yield*sec(1.5,()=>roll(tr,13));const lim=now+12;tr.gag=()=>{roll(tr,13);if(now>lim||d2(tr.g.position,WP)>120){removeCar(tr);}};TMPC.splice(TMPC.indexOf(tr),1);}},
glass:{L:12,*go(S){const T=S.t,a=mk({m:'work',shirt:'#e76f51',pants:'#264653',hat:'#ffd60a'},...xz(S.at(1.5,T-1.4)),0),b=mk({m:'work',shirt:'#e76f51',pants:'#264653',hat:'#ffd60a'},...xz(S.at(1.5,T+1.3)),0),g=new THREE.Mesh(once('gls',()=>new THREE.BoxGeometry(.02,1.5,2.1)),glassM2);TMP.push(g);scene.add(g);const PA=a.g.position,PB=b.g.position;const hz=p=>{stand(p);const u=p.g.userData,y=u.armL.position.y;for(const s of ['L','R'])ANM.reach(u,s,_v.set(s==='L'?-.2:.2,y-.25,.48),_w.set(s==='L'?-1:1,-.8,-.3),0);ANM.pivots(u);};a.po=b.po=hz;const mv=s=>{const m=(PA.x+PB.x)/2,z=(PA.z+PB.z)/2;g.position.set(m,Y(PA)+1.02,z);g.rotation.y=S.ry;};a.g.rotation.y=Math.atan2(S.n.x,S.n.z);b.g.rotation.y=a.g.rotation.y+Math.PI;const sk=mk({m:'tee',shirt:'#4361ee',pants:'#1b1e25',hat:'#ff006e'},...xz(S.at(-11.5,T)),S.ry,'skate'),P=sk.g.position;say(a,'work','Аккуратно неси! Это последнее стекло!');yield*sec(1.6,()=>mv());let said=0,s=-11.5;while(s<1.2){const q=S.at(20,T);go(sk,q.x,q.z,4.6);s=(P.x-S.o.x)*S.f.x+(P.z-S.o.z)*S.f.z;mv();if(!said&&s>-6){said=1;say(sk,'dude','С дороги! Я не умею тормозить!');}yield;}
 scene.remove(g);const v=vol3d(P,50);noise(.35,5200,.6*v);noise(.2,3000,.4*v);for(let i=0;i<34;i++){const m=new THREE.Mesh(once('sh'+i%5,()=>{const r=()=>rnd(-.16,.16),G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute([r(),.14,0,-.13+r()*.4,-.1,0,.13+r()*.4,-.1,0],3));G.computeVertexNormals();return G;}),glassM2),q=S.at(1.5,T+rnd(-1,1));chunk(m,q.x,P.y+rnd(.4,1.7),q.z,S.f.x*rnd(1,6),rnd(1,4),S.f.z*rnd(1,6),.02,{small:true});m.castShadow=false;}if(near(P,16))shake=.2;const o=sk.folk.o;sk.folk={k:'gag',safe:1};sk.v=0;TMP.push(o);const h=S.ry;a.po=b.po=null;for(const w of [a,b])w.mv='shrug';fly(sk,S.f.x*4.6,3.4,S.f.z*4.6,{spin:-7,lie:99});let bv=5;yield*sec(1.5,()=>{bv*=Math.exp(-1.6*dt);const B=o.position;if(!solid(B.x+S.f.x*bv*dt*3,B.z+S.f.z*bv*dt*3)){B.x+=S.f.x*bv*dt;B.z+=S.f.z*bv*dt;}B.y=footY(B.x,B.z);o.rotation.set(0,h,0);for(const w of o.userData.w)w.rotation.x+=bv*dt/.034;turn(a,P);turn(b,P);});yield*dies(sk,1.1);say(b,'work','Третье стекло за день! Ну какого хрена?!');yield*sec(3,()=>{turn(a,P);turn(b,P);});for(const w of [a,b])w.mv=null;yield*goTo(a,P.x-S.f.x*1.2,P.z-S.f.z*1.2,2.4);say(a,'work','Слышь… он не дышит. Валим отсюда!');yield*sec(1.8,()=>turn(b,P));yield*sec(3,()=>{go(a,...xz(S.at(-11,T)),5);go(b,...xz(S.at(-11.8,T+.6)),5);});a.v=b.v=0;}},
pole:{L:8,*go(S){const T=S.t,r=put(mesh(poleG(),vm2),S.at(1.6,T),S.ry+Math.PI),f=Math.random()<.5,p=mk(f?{m:'ftee',shirt:'#ff5d8f',pants:'#1d3557',hs:1,hat:null}:{m:'jacket',shirt:'#457b9d',pants:'#2b2d42',hat:null},...xz(S.at(-7.5,T)),S.ry),P=p.g.position,u=p.g.userData,ph=mesh(phoneG(),vm2);u.elbR.add(ph);ph.position.set(-.02,-u.hand-.04,.05);ph.rotation.x=-1.1;p.po=q=>{stand(q);ANM.reach(u,'R',_v.set(.06,u.armL.position.y-.16,.36),_w.set(1,-1,-.2),.4);u.headG.rotation.x=.42;ANM.pivots(u);};const w=f?'lady':'dude',q=S.at(1.32,T);yield*sec(.8,()=>go(p,q.x,q.z,1.5));say(p,w,'Ага… да… смотри, какой смешной котик!');while(!go(p,q.x,q.z,1.6))yield;p.po=null;bang(P.x,P.y+1.6,P.z,.6);const v=vol3d(P,45);beep(620,.7,'sine',.16*v);beep(1240,.5,'sine',.08*v);u.elbR.remove(ph);chunk(ph,P.x,P.y+1.3,P.z,-S.f.x*2,3,-S.f.z*2,.02);fly(p,-S.f.x*1.6,2,-S.f.z*1.6,{spin:-2.6,lie:3.2});setIcon(p,TEX.star);yield*sec(1.8,(t,k)=>{r.rotation.z=Math.sin(t*34)*.07*(1-k);if(p.icon)p.icon.position.set(P.x,P.y+1.2,P.z);});yield*landed(p);setIcon(p,null);turn(p,r.position,99);say(p,w,'Кто тут столб поставил, бляха?! Его тут не было!');yield*sec(3.2,()=>turn(p,r.position));}},
gull:{L:7,*go(S){const p=mk({m:'shirt',shirt:'#f4a261',pants:'#e9d8a6',hat:'#e9c46a'},...xz(S.at(0,S.t)),S.ry),P=p.g.position,u=p.g.userData,ic=mesh(iceG(),vm);u.elbR.add(ic);ic.position.set(0,-u.hand-.03,.06);ic.rotation.x=1.25;turn(p,WP,99);const eat=q=>{stand(q);const y=u.armL.position.y;ANM.reach(u,'R',_v.set(.05,y+.1+Math.sin(q.t*2)*.05,.3),_w.set(1,-1,-.2),.2);ANM.pivots(u);};p.po=eat;const g=mkGull(),G=g.position,sd=rnd(0,6.28);const at=(k)=>{const r=16*(1-k),y=P.y+1.75+11*(1-k)*(1-k);G.set(P.x+Math.sin(sd+k*1.4)*r,y,P.z+Math.cos(sd+k*1.4)*r);};say(p,'driver','Ммм! Самое вкусное мороженое на пляже!');let px=0,pz=0;yield*sec(3,(t,k)=>{px=G.x;pz=G.z;at(k);g.rotation.y=Math.atan2(G.x-px,G.z-pz);const fl=k<.6?Math.sin(t*13)*.7:.25;g.userData.w[0].rotation.z=-fl;g.userData.w[1].rotation.z=fl;if(k>.55&&k<.6&&!g.cr){g.cr=1;const v=vol3d(P,50);for(let i=0;i<4;i++)beep(1250-i*110,.14,'sawtooth',.045*v,i*.17);}});
 u.elbR.remove(ic);g.add(ic);ic.position.set(0,-.02,.33);ic.rotation.set(0,0,0);p.po=null;puff(P.x,P.y+1.7,P.z,'#fff',.5,.4,.5,.9);say(p,'driver','Эй! Верни мороженое, падла летучая!');p.mv='cheer';const h=g.rotation.y;let y=G.y;yield*sec(3.4,(t)=>{G.x+=Math.sin(h)*5.5*dt;G.z+=Math.cos(h)*5.5*dt;y+=2.4*dt;G.y=y;const fl=Math.sin(t*15)*.8;g.userData.w[0].rotation.z=-fl;g.userData.w[1].rotation.z=fl;if(t<2.2)go(p,G.x,G.z,3.4);else{p.v=0;turn(p,G);}});p.v=0;yield*sec(1.5);p.mv=null;}},
hole:{L:8,*go(S){const T=S.t,q=S.at(1,T);put(mesh(holeG()),q,0);put(mesh(lidG(),vm2),S.at(2.1,T+.5),0,.01);put(mesh(coneG()),S.at(2,T-.5),0);const p=mk({m:'suit',shirt:'#343a40',hair:'#2a1d14',hat:null},...xz(S.at(-7.5,T)),S.ry),P=p.g.position;FOLK.hold(p,'case');yield*sec(1.4,()=>go(p,q.x,q.z,1.7));say(p,'driver','Главное сегодня никуда не вляпаться!');while(!go(p,q.x,q.z,1.8))yield;const o=[];p.po=k=>{flail(k,k.t);k.g.position.y+=k.h;};let vy=0;say(p,'driver','А-а-а!');yield*sec(.65,()=>{vy-=13*dt;p.h+=vy*dt;});p.g.visible=false;yield*sec(.35);const v=vol3d(P,45);noise(.3,380,.6*v);noise(.5,1500,.25*v);for(let i=0;i<9;i++)puff(q.x+rnd(-.3,.3),Y(q)+.3,q.z+rnd(-.3,.3),'#7fb069',.5,1,rnd(1.5,3),.6);yield*sec(1.5);p.g.visible=true;p.h=-1.35;p.po=null;p.mv='wavef';yield*sec(.5,(t,k)=>{p.h=-1.75+.75*k;});say(p,'driver','Всё нормально! Тут даже тепло!');yield*sec(2.8,()=>turn(p,WP));p.mv=null;yield*sec(1.1,(t,k)=>{p.h=-1*(1-k);const a=S.at(1-1.1*k,T);P.x=a.x;P.z=a.z;});p.h=0;p.limp=1;K.look(p,{shirt:'#4a5a3a',pants:'#3f4a34'});say(p,'driver','Твою мать… Новый костюм был.');yield*sec(2.2);}},
fight:{L:9,*go(S){const T=S.t,a=mk({m:'tee',shirt:'#c1121f',pants:'#22223b',bald:1,hat:null},...xz(S.at(-6,T)),S.ry),b=mk({m:'jacket',shirt:'#1d3557',pants:'#6b705c',hair:'#6b3e1f',hat:null},...xz(S.at(6,T)),S.ry+Math.PI),PA=a.g.position,PB=b.g.position,bags=[];for(const [s,t] of [[3.6,.5],[4.1,-.1],[4.4,.6]])bags.push(put(mesh(once('bg',()=>(()=>{const G=ell(.34,.27,.31,0,.25,0,18,14),p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+.07*Math.sin(a*9+y*14)+.05*Math.sin(a*4-y*20),t=y>.4?1-(y-.4)*3.2:1;p.setXYZ(i,x*k*t,Math.max(.01,y<.12?y*.4:y),z*k*t);}G.computeVertexNormals();return mg([[G,'#33363b'],[tube([0,.46,0],[.02,.55,0],.035,.03,8),'#c9342b'],[tube([.02,.54,0],[.05,.68,.02],.03,.1,9),'#3b3e44']]);})())),S.at(s,T+t),rnd(0,3)));const A1=S.at(-.42,T),B1=S.at(.42,T);let f=0;while(f<2){f=0;if(go(a,A1.x,A1.z,1.7))f++;if(go(b,B1.x,B1.z,1.7))f++;yield;}bang(S.at(0,T).x,PA.y+1.2,S.at(0,T).z,.25);say(a,'grump','Куда прёшь, фраер?');turn(a,PB,99);turn(b,PA,99);yield*sec(2.2,()=>{turn(a,PB);turn(b,PA);});say(b,'dude','Сам смотри, куда идёшь! Совсем охренел?');yield*sec(2.4);
 const hit=function*(x,y,k){const u=x.g.userData;x.po=q=>{stand(q);const t=q.hk||0;ANM.reach(u,'L',_v.set(-.35+.5*t,u.armL.position.y+.12,.3+.3*Math.sin(t*3.1)),_w.set(-1,-.5,-.4),0);ANM.pivots(u);};yield*sec(.34,(t,q)=>{x.hk=q;});const Q=y.g.position;puff(Q.x,Q.y+1.55,Q.z,'#fff',.5*k,.2,.2,.95);noise(.05,1500,.5*vol3d(Q,40));noise(.08,300,.5*k*vol3d(Q,40));y.hitT=now;const s=y===b?1:-1;for(let t=0;t<.25;t+=dt){Q.x+=S.f.x*s*.7*dt*k;Q.z+=S.f.z*s*.7*dt*k;yield;}x.po=null;yield*sec(.45);};
 yield*hit(a,b,.7);yield*hit(b,a,.8);yield*goTo(a,PB.x-S.f.x*.85,PB.z-S.f.z*.85,2);turn(a,PB,99);yield*hit(a,b,1);yield*hit(b,a,1);say(a,'grump','Ну всё, тебе хана!');yield*goTo(a,PB.x-S.f.x*3,PB.z-S.f.z*3,2.4);turn(a,PB,99);const gu=a.g.userData;setGun(gu,'pistol');gu.gun.visible=true;a.po=q=>{q.spd=0;animHuman(q.g,0,q.t,true,false);};say(b,'dude','Эй, мужик, убери ствол! Давай поговорим!');b.mv='shrug';yield*sec(2.4,()=>{turn(a,PB);turn(b,PA);});b.mv=null;
 {const m=PA.clone(),q=PB.clone();m.y+=1.45;q.y+=1.25;tracer(m,q);sfx.gun(vol3d(PA,60));noise(.25,200,.3*vol3d(PA,60));hitFx(q.x,q.y,q.z);scare(PB.x,PB.z,20,5);}b.g.rotation.y=S.ry+Math.PI;fly(b,S.f.x*2.2,2.2,S.f.z*2.2,{spin:-3.4,lie:99});yield*dies(b,1.1);yield*sec(.6);say(a,'grump','Поговорили.');yield*sec(1.4,()=>turn(a,PB));gu.gun.visible=false;a.po=null;yield*sec(3.4,()=>go(a,...xz(S.at(-14,T)),5));a.v=0;}},
sea:{fix:1,go:S=>gang(0)},zoo:{fix:1,go:S=>gang(1)}};
const xz=q=>[q.x,q.z];
function bk(p,b,h,f){const P=p.g.position,a=p.g.rotation.y;f(P.x+Math.sin(a)*b,P.y+h,P.z+Math.cos(a)*b);}
// ---------- гангстер и сломанный скейт: стоянка у пляжа, машина летит в море или к горилле
const PK={x:842,z:118},ZOO={x:745,z:96,a:13,b:11};
function*gang(zoo){const x0=PK.x,z0=zoo?96:128,G=mk({m:'suit',shirt:'#15161a',pants:'#15161a',hair:'#0c0c0c',hs:0,hat:null},x0,z0+2.2,0),gl=K.glasses(G);G.folk.gl=gl;const bd=mkBoard(1);TMP.push(bd);bd.position.set(x0+.9,footY(x0,z0),z0+3);bd.rotation.y=1.2;const c=car('sedan',null,{x:x0-3.4,z:z0},-Math.PI/2,'sedan10');c.g.traverse(o=>{if(o.isMesh&&o.userData.body&&o.material.color){o.material=o.material.clone();o.material.color.set('#17181c');}});roll(c,0);
 const p=mk({m:'tee',shirt:'#90be6d',pants:'#355070',hair:'#c98b3c',hat:'#ffffff'},x0+1.4,z0+13,Math.PI),P=p.g.position,Q=G.g.position,C=c.g.position;turn(G,{x:x0+3,z:z0+8},99);let far=0;while(!go(p,x0+1.2,z0+3.7,1.7)){turn(G,P,3);yield;}
 say(p,'dude','О, чей это скейт? Зацени, как я умею!');p.mv='cheer';yield*sec(2.1);p.mv=null;let vy=4;p.v=0;yield*sec(.5,()=>{vy-=17*dt;p.h=Math.max(0,p.h+vy*dt);P.z-=1.3*dt;});p.h=0;scene.remove(bd);TMP.splice(TMP.indexOf(bd),1);for(const k of [0,1]){const h=mkBoard(1,k);chunk(h,bd.position.x,bd.position.y+.1,bd.position.z,k?1.5:-1.5,2.5,k?1.5:-1.5,.09);}noise(.06,2600,.7*vol3d(P,45));noise(.1,700,.6*vol3d(P,45));sparks(bd.position.x,bd.position.y+.1,bd.position.z,4);yield*sec(.5);say(p,'dude','Ой… Оно само сломалось!');p.mv='shrug';yield*sec(2.2,()=>{turn(p,Q);turn(G,P);});say(G,'gang','Ты сломал мой скейт, фраер. Поехали кататься.');p.mv=null;const dx=P.x-Q.x,dz=P.z-Q.z,l=Math.hypot(dx,dz);yield*goTo(G,P.x-dx/l*.75,P.z-dz/l*.75,1.9);turn(G,P,99);yield*sec(.8);
 // хватает и швыряет в багажник
 const gu=G.g.userData;G.po=q=>{stand(q);for(const s of ['L','R'])ANM.reach(gu,s,_v.set(s==='L'?-.16:.16,gu.armL.position.y+(q.li||0),.45),_w.set(s==='L'?-1:1,-.6,-.4),0);ANM.pivots(gu);};p.po=q=>{flail(q,q.t);q.g.position.y+=q.h;};say(p,'dude','Мама! Отпустите!');yield*sec(.7,(t,k)=>{p.h=.55*k;G.li=.25*k;});const tk={x:C.x+1.9,z:C.z},sx=P.x,sz=P.z,sy=p.h;turn(G,tk,99);yield*sec(.75,(t,k)=>{P.x=sx+(tk.x-sx)*k;P.z=sz+(tk.z-sz)*k;p.h=sy+(0.5-sy)*k+2.1*Math.sin(k*Math.PI);p.g.rotation.x=-k*5.6;p.g.rotation.y+=dt*4;G.li=.25-.5*Math.min(1,k*3);});p.g.visible=false;p.g.rotation.x=0;G.po=null;clunk();noise(.12,180,.7*vol3d(C,50));yield*jolt(c,1.6,.7);say(p,'dude','Эй! Тут темно! Выпустите меня!');yield*goTo(G,C.x-.4,C.z+1.5,2.6);turn(G,C,99);clunk();yield*sec(.35);G.g.visible=false;yield*jolt(c,.7,.4);noise(.6,90,.5*vol3d(C,70));
 // разгон
 const hx=zoo?ZOO.x+ZOO.a:cx(z0),jump=zoo?hx+23:hx+30;let v=0,e=0,out=0;const z1=z0;while(C.x>(zoo?hx+2.4:hx-1.5)){v=Math.min(21,v+(out?0:9)*dt);if(out)v=Math.max(11,v-2*dt);c.px=out?0:-.035;roll(c,v,-Math.PI/2-(!zoo&&C.x<703&&C.z>121?.5:0));if((e-=dt)<0){e=.06;puff(C.x+2.2,C.y+.25,C.z+rnd(-.7,.7),C.x>775?'#999':'#e0cfa4',.8,.9,.7,.5);if(v>4)noise(.08,110+v*6,.1*vol3d(C,80));}
  if(!out&&C.x<jump){out=1;G.g.visible=true;Q.set(C.x,Y(C),C.z+1.7);G.g.rotation.y=-Math.PI/2;fly(G,-v*.42,3,3.2,{spin:-8,yaw:3,lie:.9});clunk();}
  if(out===1&&G.fl&&G.fl.t>.5){out=2;say(p,'dude','Почему стало так тихо?!',90);}yield;}
 const fin=function*(){G.limp=0;while(G.fl){yield;}G.limp=0;turn(G,C,99);say(G,'gang','Вот так-то. Никто не ломает мой скейт.',60);G.mv='wave';yield*sec(1);G.mv=null;};
 const F=fin();let fd=0;const both=()=>{if(!fd&&F.next().done)fd=1;};
 if(!zoo){// море
  const x1=C.x;noise(1,500,.8*vol3d(C,120));noise(.6,1800,.5*vol3d(C,120));for(let i=0;i<34;i++)puff(C.x-rnd(0,3),rnd(-.2,1),C.z+rnd(-2.2,2.2),pick(['#ffffff','#d6f0ff','#a9dcf5']),rnd(.9,2),1.1,rnd(3,8),.85);if(near(C,70))shake=Math.max(shake,.25);c.fy=C.y;yield*sec(3.6,(t,k)=>{v*=Math.exp(-1.3*dt);c.fy+=((-.75+Math.sin(t*3)*.12)-c.fy)*Math.min(1,dt*3);c.px=.05+Math.sin(t*2.3)*.05;c.pz=Math.sin(t*1.7)*.07;roll(c,v);if(t<1.4&&Math.random()<.5)puff(C.x+rnd(-2,2),0,C.z+rnd(-1.5,1.5),'#e6f6ff',1,.9,rnd(1,3),.7);both();});
  // машина уходит под воду вместе с багажником
  const SX=C.x,SZ=C.z;let dr=0,kn=0;say(p,'dude','Вода! Тут вода! Помогите, я не могу выбраться!',90);yield*sec(6,(t,k)=>{c.fy-=.42*dt;c.px=.05+.5*k;const z=t<4.4?1-t/5:0;if(z&&(kn-=dt)<0){kn=rnd(.28,.5);noise(.08,170,.9*z*vol3d(C,80));}c.pz=Math.sin(t*26)*.035*z;roll(c,0);if((dr-=dt)<0){dr=.09;puff(SX+rnd(-1.5,1.5),-.1,SZ+rnd(-1,1),'#e6f6ff',rnd(.4,.9),.8,1.4,.75);}both();});removeCar(c);
  yield*sec(3.2,(t,k)=>{if((dr-=dt)<0){dr=.12+.5*k;puff(SX+1+rnd(-.5,.5),-.1,SZ+rnd(-.4,.4),'#e6f6ff',.45*(1-k*.6),.7,1,.7);}both();});yield*sec(1.6,both);
  // тишина, потом тело всплывает лицом вниз
  P.set(SX+1.2,-2,SZ);p.g.visible=true;p.g.rotation.set(Math.PI/2,rnd(0,6.28),0);K.look(p,{hat:null});kill(p,0);p.float=-2;yield*sec(2.4,(t,k)=>{p.float=-2+1.88*ease(k);both();});for(let i=0;i<5;i++)puff(P.x+rnd(-.6,.6),-.1,P.z+rnd(-.6,.6),'#e6f6ff',.5,.7,.6,.6);noise(.3,900,.3*vol3d(P,80));yield*sec(3,both);}
 else{// вольер
  ZO.smash(C.z,v);bang(C.x-2,1,C.z,1.6);scare(C.x,C.z,20,4);yield*sec(1.1,()=>{v*=Math.exp(-2.6*dt);c.pz=Math.sin(now*22)*.04;roll(c,v);both();});v=0;c.pz=0;bang(C.x-2.2,.8,C.z,.7);ZO.go=1;ZO.car=c;yield*sec(1.5,both);say(p,'dude','Кто там стучит? Скажите, что меня нет!',90);
  yield*ZO.angry(c,both);P.set(C.x+2.2,Y(C),C.z);p.g.visible=true;p.h=.6;p.g.rotation.y=Math.PI/2;bang(C.x+2,1,C.z,.6);fly(p,4.2,5.4,.5,{spin:-7,lie:99});const lid=plate(1.3,.05,.9,'#17181c');chunk(lid,C.x+2,1.2,C.z,3,7,-2,.05);yield*sec(.9,both);while(p.fl.st<1){both();yield;}say(p,'dude','Твою мать! Это же горилла!',90);scare(P.x,P.z,25,6);
  yield*ZO.slam(p,C,both);kill(p,1.6);yield*ZO.home(C,both);c.zoo=now;}
 while(!fd){both();yield;}yield*goTo(G,Q.x+5,Q.z+3,1.5);}
const shoreX=z=>{let x=780;while(x>620&&(LAX.h(x,z)||0)>-.5)x-=.5;return x;},cx=z=>shoreX(z);
// ---------- вольер гориллы Гоги
const ZO=(()=>{const {x:X,z:Z,a,b}=ZOO;let g=null,J={},pan=null,pr=null,t=0,st='idle',T=0,said=0,broke=0;/* тело: сглаженная поверхность вокруг мышц (surface nets), потом скелет */
 const FC='#24252a',SV='#80858d',SK='#242328',BL='#2d2d32';
 const MUS={b:[[0,.02,-.2,.33,.38,.31,FC],[0,.24,.1,.43,.38,.32,FC],[0,.02,.12,.34,.34,.3,BL],[0,.3,-.16,.33,.27,.15,SV],[0,.05,-.36,.27,.24,.16,SV],[-.16,.3,.36,.2,.14,.09,SK],[.16,.3,.36,.2,.14,.09,SK],[0,-.26,-.3,.29,.24,.25,FC],[-.2,.48,.1,.22,.13,.2,FC],[.2,.48,.1,.22,.13,.2,FC],[0,.46,.24,.19,.2,.2,FC]],
 h:[[0,.05,-.01,.15,.17,.17,FC],[0,.2,-.07,.075,.12,.14,FC],[0,-.02,-.1,.17,.17,.15,FC],[0,.085,.125,.125,.032,.045,SK],[0,-.05,.13,.095,.085,.095,SK],[0,-.1,.12,.085,.05,.085,SK],[-.085,-.02,.09,.05,.06,.05,SK],[.085,-.02,.09,.05,.06,.05,SK],[0,.012,.185,.045,.028,.03,SK],[-.158,.05,-.01,.018,.036,.024,SK],[.158,.05,-.01,.018,.036,.024,SK]],
 u:[[0,-.02,0,.18,.19,.19,FC],[0,-.22,.03,.12,.2,.125,FC],[0,-.26,-.05,.11,.2,.1,FC],[0,-.46,0,.1,.12,.105,FC]],
 f:[[0,-.14,0,.125,.2,.13,FC],[0,-.3,0,.095,.17,.095,FC],[0,-.44,.02,.085,.075,.09,SK],[-.055,-.485,.085,.026,.03,.06,SK],[-.018,-.49,.095,.026,.03,.062,SK],[.02,-.49,.095,.026,.03,.062,SK],[.057,-.485,.085,.026,.03,.056,SK]],
 l:[[0,-.08,.02,.175,.22,.19,FC],[0,-.28,.03,.13,.17,.14,FC],[0,-.42,-.02,.1,.14,.1,FC],[0,-.545,.05,.085,.045,.16,SK],[.05,-.545,.13,.035,.03,.06,SK],[-.05,-.545,.13,.035,.03,.06,SK]]};
 function furT(){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#b9b9b9';q.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const x=Math.random()*256,y=Math.random()*256,l=8+Math.random()*16,v=Math.random();q.strokeStyle=v<.5?'rgba(40,40,46,.3)':'rgba(255,255,255,.28)';q.lineWidth=.6+Math.random()*.9;for(const a of [0,-256])for(const b of [0,-256]){q.beginPath();q.moveTo(x+a,y+b);q.quadraticCurveTo(x+a+2,y+b+l*.5,x+a+(Math.random()-.5)*6,y+b+l);q.stroke();}}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
 function skin(bones,names){const PR=[],nb=bones.length,iv=bones.map(b=>b.matrixWorld.clone().invert().elements);names.forEach((n,b)=>{for(const m of MUS[n]){const c=new THREE.Color(m[6]);PR.push([b,m[0],m[1],m[2],1/m[3],1/m[4],1/m[5],c.r,c.g,c.b,m[6]===SK?0:1]);}});
  const L=new Float32Array(nb*3),D=new Float32Array(PR.length),K=.05;const ev=(x,y,z)=>{for(let b=0;b<nb;b++){const e=iv[b];L[b*3]=e[0]*x+e[4]*y+e[8]*z+e[12];L[b*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13];L[b*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14];}let r=9;for(let i=0;i<PR.length;i++){const p=PR[i],b=p[0]*3,X=(L[b]-p[1])*p[4],Y=(L[b+1]-p[2])*p[5],Z=(L[b+2]-p[3])*p[6],k0=Math.sqrt(X*X+Y*Y+Z*Z)+1e-6,k1=Math.sqrt(X*X*p[4]*p[4]+Y*Y*p[5]*p[5]+Z*Z*p[6]*p[6])+1e-6,d=k0*(k0-1)/k1;D[i]=d;const h=Math.max(0,K-Math.abs(r-d))/K;r=Math.min(r,d)-h*h*K*.25;}return r;};
  const s=isTouch?.036:.029,x0=-1.1,y0=-.06,z0=-1,nx=Math.ceil(2.2/s),ny=Math.ceil(1.95/s),nz=Math.ceil(2/s),F=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[id(i,j,k)]=ev(x0+i*s,y0+j*s,z0+k*s);
  const vi=new Int32Array(F.length).fill(-1),po=[],ix=[];for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let n=0,X=0,Y=0,Z=0;const c=[];let m=0;for(let q=0;q<8;q++){const v=F[id(i+(q&1),j+(q>>1&1),k+(q>>2))];c.push(v);if(v<0)m|=1<<q;}if(m===0||m===255)continue;for(let a=0;a<8;a++)for(const d of [1,2,4]){const b=a|d;if(b===a||(c[a]<0)===(c[b]<0))continue;const t=c[a]/(c[a]-c[b]);X+=(a&1)+(d===1?t:0);Y+=(a>>1&1)+(d===2?t:0);Z+=(a>>2)+(d===4?t:0);n++;}vi[id(i,j,k)]=po.length/3;po.push(x0+(i+X/n)*s,y0+(j+Y/n)*s,z0+(k+Z/n)*s);}
  const Q=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;if(f)ix.push(a,b,c,a,c,d);else ix.push(a,c,b,a,d,c);};for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const v=F[id(i,j,k)]<0;if(v!==(F[id(i+1,j,k)]<0))Q(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],v);if(v!==(F[id(i,j+1,k)]<0))Q(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],v);if(v!==(F[id(i,j,k+1)]<0))Q(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],v);}
  const N=po.length/3,si=new Uint16Array(N*4),sw=new Float32Array(N*4),co=new Float32Array(N*3),fu=new Float32Array(N);for(let i=0;i<N;i++){ev(po[i*3],po[i*3+1],po[i*3+2]);const W=new Float32Array(nb);let S0=0,fr=0,r=0,g0=0,b0=0;for(let q=0;q<PR.length;q++){const p=PR[q];W[p[0]]=Math.max(W[p[0]],Math.exp(-Math.max(0,D[q])/.035));const w=Math.exp(-Math.max(-.02,D[q])/.012);S0+=w;fr+=p[10]*w;r+=p[7]*w;g0+=p[8]*w;b0+=p[9]*w;}const o=[...W.keys()].sort((a,b)=>W[b]-W[a]).slice(0,4);let T0=0;for(const a of o)T0+=W[a];o.forEach((a,q)=>{si[i*4+q]=a;sw[i*4+q]=W[a]/T0;});co.set([r/S0*1.7,g0/S0*1.7,b0/S0*1.7],i*3);fu[i]=fr/S0;}
  const G=new THREE.BufferGeometry();G.setIndex(ix);G.setAttribute('position',new THREE.Float32BufferAttribute(po,3));G.setAttribute('color',new THREE.BufferAttribute(co,3));G.setAttribute('aF',new THREE.BufferAttribute(fu,1));G.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));G.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));G.computeVertexNormals();const M1=new THREE.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.8,metalness:0,envMapIntensity:.4});M1.onBeforeCompile=h=>{h.uniforms.tF={value:furT()};h.vertexShader='attribute float aF;varying float vF;varying vec3 vR,vQ;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=aF;vR=position;vQ=normal;');h.fragmentShader='uniform sampler2D tF;varying float vF;varying vec3 vR,vQ;\n'+h.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 aw=pow(abs(vQ),vec3(4.));aw/=aw.x+aw.y+aw.z;vec3 fp=vR*1.9;float fq=texture2D(tF,fp.zy).r*aw.x+texture2D(tF,fp.xz).r*aw.y+texture2D(tF,fp.xy).r*aw.z;diffuseColor.rgb*=mix(1.,clamp((fq-.42)*2.6,.25,1.7),vF*.9+.08);');};const m=new THREE.SkinnedMesh(G,M1);m.frustumCulled=false;m.castShadow=true;return m;}
 function mkG(){const grp=(p,x,y,z)=>{const o=new THREE.Bone();o.position.set(x,y,z);p.add(o);return o;};g=new THREE.Group();J.b=grp(g,0,.92,0);J.h=grp(J.b,0,.56,.4);const B=[J.b,J.h],nm=['b','h'];for(const s of [-1,1]){const u=J['u'+s]=grp(J.b,s*.47,.36,.16),f=J['f'+s]=grp(u,0,-.5,0),l=J['l'+s]=grp(g,s*.22,.6,-.42);B.push(u,f,l);nm.push('u','f','l');u.rotation.z=s*.55;l.rotation.z=s*.12;}g.updateMatrixWorld(true);const m=skin(B,nm);g.add(m);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(B),m.matrixWorld);for(const s of [-1,1])J['l'+s].rotation.z=0;
  J.h.add(mesh(mg([[ell(.017,.014,.012,-.05,.045,.158,10,8),'#6b3410'],[ell(.017,.014,.012,.05,.045,.158,10,8),'#6b3410'],[ell(.009,.009,.006,-.05,.045,.169,8,6),'#050505'],[ell(.009,.009,.006,.05,.045,.169,8,6),'#050505'],[ell(.013,.01,.01,-.021,.006,.213,8,6),'#0b0b0c'],[ell(.013,.01,.01,.021,.006,.213,8,6),'#0b0b0c'],[tube([-.055,-.088,.185],[0,-.082,.212],.004,.004,6),'#101011'],[tube([0,-.082,.212],[.055,-.088,.185],.004,.004,6),'#101011']]),vm));g.scale.setScalar(1.25);scene.add(g);}
 // стоит на четырёх (k=0) или на двух ногах (k=1)
 function pose(k,o){o=o||{};J.b.rotation.x=.32-.75*k+(o.lean||0);J.b.position.y=.92+.22*k;J.h.rotation.x=-.32+.7*k+(o.hx||0);J.h.rotation.y=o.hy||0;for(const s of [-1,1]){const a=o['a'+s]||[0,0,0,0];J['u'+s].rotation.set(-.25+.4*k+a[0],a[1],s*(.1+.25*k)+a[2]);J['f'+s].rotation.x=-.12-.35*k+a[3];J['l'+s].rotation.x=(o['l'+s]||0);J['l'+s].position.z=-.42+.14*k;}}
 function pound(q){const s=Math.sin(q*22);const A=u=>[-1.05+u*.25,0,0,-1.45+u*.3];pose(1,{'a-1':(()=>{const v=A(s);v[2]=.55;return v;})(),a1:(()=>{const v=A(-s);v[2]=-.55;return v;})(),hx:-.3});if(Math.sin(q*22)*Math.sin((q-dt)*22)<0){noise(.05,190,.55*vol3d(g.position,60));}}
 function roar(){const v=vol3d(g.position,90);noise(.9,260,.8*v);beep(95,.8,'sawtooth',.14*v);beep(70,.9,'square',.09*v,.05);if(near(g.position,40))shake=Math.max(shake,.18);}
 function fence(){const h=2.7,cM=RM('conc',{rx:.25,ry:.25,c:'#a9a49a',e:.2,far:[.58,1],r:.95}),L=[],base=(x0,z0,x1,z1)=>{const m=new THREE.Mesh(boxUV(new THREE.BoxGeometry(x1-x0,.7,z1-z0)),cM);m.position.set(X+(x0+x1)/2,.4,Z+(z0+z1)/2);m.castShadow=m.receiveShadow=true;scene.add(m);};
  base(-a-.2,-b-.2,a+.2,-b+.2);base(-a-.2,b-.2,a+.2,b+.2);base(-a-.2,-b,-a+.2,b);base(a-.2,-b,a+.2,-4);base(a-.2,4,a+.2,b);
  const c='#5c6770',bars=(x0,z0,x1,z1,y0,LL)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.round(l/.34);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n,pst=i%8===0;LL.push([tube([x,y0,z],[x,h+(pst?.12:0),z],pst?.06:.018,pst?.06:.018,pst?10:6),pst?'#3f474e':c]);}for(const y of [y0+.12,h-.1])LL.push([tube([x0,y,z0],[x1,y,z1],.03,.03,8),'#3f474e']);};
  bars(-a,-b,a,-b,.7,L);bars(-a,b,a,b,.7,L);bars(-a,-b,-a,b,.7,L);bars(a,-b,a,-4,.7,L);bars(a,4,a,b,.7,L);const m=mesh(mg(L),vm2);m.position.set(X,.05,Z);scene.add(m);
  const Lp=[];bars(0,-4,0,4,.05,Lp);pan=mesh(mg(Lp),vm2);pan.position.set(X+a,.05,Z);scene.add(pan);
  addRect(X-a-.2,Z-b-.2,X+a+.2,Z-b+.2);addRect(X-a-.2,Z+b-.2,X+a+.2,Z+b+.2);addRect(X-a-.2,Z-b,X-a+.2,Z+b);addRect(X+a-.2,Z-b,X+a+.2,Z-4);addRect(X+a-.2,Z+4,X+a+.2,Z+b);pr=addRect(X+a-.2,Z-4,X+a+.2,Z+4);
  const gr=new THREE.Mesh(boxUV(new THREE.BoxGeometry(a*2,.1,b*2)),RM('grass',{rx:.18,ry:.18,c:'#a3a596',far:[.32,1.9],r:1,e:.2}));gr.position.set(X,.13,Z);gr.receiveShadow=true;scene.add(gr);
  const rk=RM('rock',{rx:2,ry:1.5,r:.95});for(const [x,z,s] of [[-8,-6,2.2],[-9.6,-4,1.5],[-6.4,-7.6,1.3],[-9,7,1.6],[3,-8.5,1]]){const G=new THREE.IcosahedronGeometry(1,2),p=G.attributes.position;for(let i=0;i<p.count;i++){const q=1+.17*Math.sin(p.getX(i)*5+z)+.13*Math.sin(p.getZ(i)*6-x);p.setXYZ(i,p.getX(i)*q,p.getY(i)*q*.75,p.getZ(i)*q);}G.computeVertexNormals();const m=new THREE.Mesh(G,rk);m.scale.setScalar(s);m.position.set(X+x,.18+s*.35,Z+z);m.castShadow=m.receiveShadow=true;scene.add(m);solidBox(X+x,Z+z,s*1.5,s*1.5);}
  const w=new THREE.Mesh(new THREE.CircleGeometry(2.6,36).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#1f5a68',roughness:.35,metalness:0,envMapIntensity:.5}));w.scale.z=.7;w.position.set(X-5.5,.2,Z+4);scene.add(w);
  const tl=[[tube([0,0,0],[.15,3.3,0],.17,.12,12),'#6b4a2f'],[tube([.1,3.1,0],[2.1,3.9,.1],.1,.06,10),'#6b4a2f'],[tube([.1,2.6,0],[-1.4,3.7,.4],.09,.04,10),'#6b4a2f'],[tube([1.7,3.72,.08],[1.7,1.75,.08],.015,.015,6),'#c9a66b'],[new THREE.TorusGeometry(.36,.13,10,26).translate(1.7,1.35,.08),'#1b1c1f']],tm=mesh(mg(tl),vm);tm.position.set(X+1.5,.15,Z+6);scene.add(tm);solidBox(X+1.5,Z+6,.5,.5);for(const [x,z,s] of [[-3,-7,.8],[7.5,-8,.9],[9,8.5,.8]])folAdd('bush',X+x,.17,Z+z,x,s);
  // вывеска
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.15),new THREE.MeshBasicMaterial({map:METRO.kit.cv(1024,256,q=>{q.fillStyle='#2b4a2f';q.fillRect(0,0,1024,256);q.strokeStyle='#ffd166';q.lineWidth=10;q.strokeRect(12,12,1000,232);q.fillStyle='#ffd166';q.textAlign='center';q.font='bold 108px "Russo One",Rubik,sans-serif';q.fillText('ГОРИЛЛА ГОГА',512,128);q.fillStyle='#fff';q.font='bold 46px Rubik,sans-serif';q.fillText('Не стучать! Не кормить! Не парковаться!',512,204);})}));sg.position.set(X+a+.08,3.4,Z+7.4);sg.rotation.y=Math.PI/2;scene.add(sg);const bkM=new THREE.Mesh(new THREE.BoxGeometry(.06,1.2,4.66),M('#1f3322'));bkM.position.set(X+a+.03,3.4,Z+7.4);scene.add(bkM);}
 function build(){fence();mkG();g.position.set(X-2,.18,Z-1);}
 function smash(z,v){if(broke)return;broke=1;pan.visible=false;pr.dead=true;for(let i=0;i<20;i++)chunk(mesh(once('bar',()=>mg([[tube([0,-1.2,0],[0,1.2,0],.02,.02,6),'#5c6770']])),vm2),X+a-.4,rnd(1,2),Z-3.8+i*.4,-rnd(2,9),rnd(2,6),rnd(-3,3),.03,{long:true});noise(.5,2400,.6*vol3d(V(X+a,0,Z),90));}
 function*move(x,z,v,f){const P=g.position;let q=0,d=9;while(d>.3){const dx=x-P.x,dz=z-P.z;d=Math.hypot(dx,dz);P.x+=dx/d*v*dt;P.z+=dz/d*v*dt;g.rotation.y+=wrapA(Math.atan2(dx,dz)-g.rotation.y)*Math.min(1,dt*8);q+=dt*v*2.2;const s=Math.sin(q);pose(0,{'a-1':[s*.5,0,0,-Math.max(0,s)*.3],a1:[-s*.5,0,0,-Math.max(0,-s)*.3],'l-1':-s*.55,l1:s*.55,lean:Math.abs(s)*.05});g.position.y=.18+Math.abs(Math.cos(q))*.05;if(f)f();yield;}}
 const faceTo=(x,z)=>{g.rotation.y+=wrapA(Math.atan2(x-g.position.x,z-g.position.z)-g.rotation.y)*Math.min(1,dt*8);};
 function*angry(c,f){busy=1;const C=c.g.position;roar();yield*sec(1.7,(t)=>{faceTo(C.x,C.z);pound(t);f();});yield*move(C.x-3.1,C.z+.4,4.2,f);for(let i=0;i<3;i++){yield*sec(.45,(t,k)=>{faceTo(C.x,C.z);const u=-2.6*k;pose(1,{'a-1':[u,0,0,.2],a1:[u,0,0,.2]});f();});bang(C.x-1.8,1.2,C.z,.9);c.noDmg=false;carImpact(c,16,C.x-2,C.z+rnd(-.8,.8));c.noDmg=true;c.dmg=Math.min(c.dmg||0,55);let q=0;yield*sec(.35,(t,k)=>{pose(1-.6*k,{'a-1':[-2.6+2.9*Math.min(1,k*3),0,0,0],a1:[-2.6+2.9*Math.min(1,k*3),0,0,0]});c.px=Math.sin(k*12)*.07*(1-k);c.dy=.18*Math.sin(k*Math.PI);roll(c,0);f();});c.px=0;c.dy=0;roll(c,0);}roar();}
 function*toss(c,P,f){const C=c.g.position;const m=plate(1.1,.95,.07,'#17181c');scene.add(m);yield*sec(.7,(t,k)=>{faceTo(P.x,P.z);pose(1,{'a-1':[-2.7*k,0,0,0],a1:[-2.7*k,0,0,0]});m.position.set(g.position.x,g.position.y+1.6+1.3*k,g.position.z);m.rotation.y=g.rotation.y;f();});noise(.2,500,.5*vol3d(C,60));const dx=P.x+2-g.position.x,dz=P.z+1.8-g.position.z;chunk(m,g.position.x,g.position.y+2.9,g.position.z,dx*1.1,4,dz*1.1,.05);yield*sec(.4,(t,k)=>{pose(1,{'a-1':[-2.7+3*k,0,0,0],a1:[-2.7+3*k,0,0,0]});f();});yield*sec(2.4,t=>{pound(t);f();});busy=0;T=4;}
 // хватает за ноги и бьёт о землю
 function*slam(p,C,f){const P=p.g.position,B=p.g;yield*move(C.x-1.5,C.z+3,5,f);yield*move(C.x+2.4,C.z+2.7,5.5,f);const m=V(P.x,0,P.z),dx=m.x-g.position.x,dz=m.z-g.position.z,l=Math.hypot(dx,dz)||1;if(l>1.6)yield*move(m.x-dx/l*1.5,m.z-dz/l*1.5,5.5,f);
  roar();yield*sec(.9,t=>{faceTo(m.x,m.z);pound(t);f();});const G=g.position,a=g.rotation.y,fx=Math.sin(a),fz=Math.cos(a),LO=-.58,HI=1.95;p.fl=null;p.po=q=>flail(q,q.t);
  const x0=P.x,y0=P.y,z0=P.z,hold=(th,k)=>{const q=-(Math.PI/2+th)+.28;pose(1,{'a-1':[q,0,.35,.4],a1:[q,0,-.35,.4]});const R=1.15,c=Math.cos(th)*R+.15,h=G.y+1.75+Math.sin(th)*R;P.set(x0+(G.x+fx*c-x0)*k,y0+(h-y0)*k,z0+(G.z+fz*c-z0)*k);B.rotation.set(Math.PI/2-th,a,0);};
  yield*sec(.4,(t,k)=>{hold(LO,ease(k));f();});
  for(let i=0;i<3;i++){yield*sec(.55,(t,k)=>{hold(LO+(HI-LO)*ease(k),1);f();});yield*sec(.17,(t,k)=>{hold(HI+(LO-HI)*k*k,1);f();});hold(LO,1);const hx=G.x+fx*2.5,hz=G.z+fz*2.5;bang(hx,G.y+.3,hz,1.3);for(let j=0;j<5;j++)puff(hx+rnd(-.5,.5),G.y+.2,hz+rnd(-.5,.5),'#d8cdb8',.6,.6,.8,.6);if(i)for(let j=0;j<4;j++)puff(hx+rnd(-.25,.25),G.y+.4,hz+rnd(-.25,.25),'#8f1219',.22,.35,rnd(.6,1.6),.85);if(i===1)p.po=q=>poseKO(q.g);yield*sec(.22,()=>{hold(LO,1);f();});}
  const e=P.clone();yield*sec(.3,(t,k)=>{pose(1-k,{});P.set(e.x,e.y+(footY(e.x,e.z)+.2-e.y)*k,e.z);B.rotation.set(Math.PI/2,a,0);f();});B.rotation.x=Math.PI/2;}
 function*home(C,f){roar();yield*sec(2.2,t=>{pound(t);f();});yield*move(C.x+2.4,C.z+2.7,2.6,f);yield*move(C.x-2.5,C.z+2.9,2.6,f);busy=0;T=4;}
 let busy=0,W=null;function upd(){if(!g)return;const d=d2(g.position,WP),vis=d<230;g.visible=vis;if(!vis){if(broke&&!busy&&!S){broke=0;pan.visible=true;pr.dead=false;}return;}if(busy)return;t+=dt;T-=dt;if(W){if(W.next().done)W=null;return;}
  if(d<17&&!player.car&&!player.inside&&T<-1&&Math.random()<dt*.35){T=rnd(6,12);W=sec(2.2,(q)=>{if(q<dt*1.5)roar();faceTo(ppos.x,ppos.z);pound(q);});return;}
  if(T<0&&Math.random()<dt*.4){T=rnd(4,9);W=move(X+rnd(-5,6),Z+rnd(-3.5,2),1.3);return;}
  const br=Math.sin(t*1.6)*.02;if(d<20&&!player.inside)faceTo(ppos.x,ppos.z);pose(0,{lean:br,hy:d<20?0:Math.sin(t*.5)*.6,hx:br*2,a1:[Math.sin(t*.7)>.6?-.5:0,0,0,Math.sin(t*.7)>.6?-.6:0]});g.position.y=.18;}
 return {build,upd,smash,angry,toss,slam,home,get busy(){return busy;},set busy(v){busy=v;},get g(){return g;},set go(v){},set car(v){}};})();
// ---------- режиссёр: редко, рядом с Максом, без повторов
function clean(){S=null;run=null;for(const p of A){p.gone=1;if(p.corpse)continue;p.po=null;p.v=0;p.h=0;p.g.rotation.x=0;p.fl=null;if(!people.includes(p))continue;if(!p.g.visible||d2(p.g.position,WP)>130){removePerson(p);continue;}const L=p.limp;K.leave(p);const f=p.fn;p.fn=q=>{f(q);if(L&&people.includes(q))limp(q);};}A.length=0;for(const m of TMP)LEFT.push({m,t:0});TMP.length=0;for(const c of TMPC)if(cars.includes(c)){c.gag=null;c.speed=0;c.noDmg=false;c.story=false;LEFT.push({c,t:0});}TMPC.length=0;}
const LEFT=[];function stop(){ZO.busy=0;for(const p of A){p.gone=1;if(people.includes(p))removePerson(p);}A.length=0;for(const m of TMP)scene.remove(m);TMP.length=0;for(const c of TMPC)if(cars.includes(c))removeCar(c);TMPC.length=0;S=null;run=null;wait=30;}
function start(id){const T=LIST[id];let s=null;if(T.fix){s={c:V(PK.x,0,id==='zoo'?96:128)};}else{s=stage(20,isTouch?38:44,T.L,T.road);if(!s)return false;}for(const p of people)if(p.kind==='ped'&&d2(p.g.position,s.c)<7&&!p.role)placeLater(p);S=s;S.id=id;S.t0=now;run=T.go(s);last.push(id);if(last.length>5)last.shift();return true;}
function choose(){const d=d2(V(PK.x,0,112),WP);if(d<62&&d>12&&!last.slice(-3).some(x=>x==='sea'||x==='zoo')){return last.includes('sea')||Math.random()<.5&&!last.includes('zoo')?'zoo':'sea';}return pick(Object.keys(LIST).filter(k=>!LIST[k].fix&&!last.includes(k)));}
function upd(){ZO.upd();for(let i=fires.length-1;i>=0;i--){const f=fires[i];f.t-=dt;f.e-=dt;if(f.e<0){f.e=.07;flame(f.x,footY(f.x,f.z)+.1,f.z,Math.min(1.1,f.t*.3));}if(f.t<0)fires.splice(i,1);}
 for(let i=LEFT.length-1;i>=0;i--){const L=LEFT[i],P=(L.m||L.c.g).position;L.t+=dt;if(L.t>4&&(d2(P,WP)>70||!CITY.seen(P.x,P.z)&&d2(P,WP)>25)||L.t>120){if(L.m)scene.remove(L.m);else if(cars.includes(L.c)&&L.c!==player.car)removeCar(L.c);LEFT.splice(i,1);}}
 if(run){if(mission||cut.active||busyRespawn||METRO.on||d2(S.c,WP)>(LIST[S.id].fix?230:140)||now-S.t0>75){stop();return;}let r;try{r=run.next();}catch(e){console.error('gag '+S.id,e);stop();return;}if(r.done){clean();wait=rnd(80,150);}return;}
 if(!K.free()||player.car&&Math.abs(player.car.speed)>9)return;wait-=dt;if(wait>0)return;if(!start(choose()))wait=5;}
return {build:()=>ZO.build(),upd,start,stop,LIST,ZO,ZOO,PK,stage,get S(){return S;},get run(){return run;},A,set wait(v){wait=v;}};})();

// ===== защищённые места: банк и ювелирка. Шлюз, стеклянная касса, двери по карте, комната охраны, решётка, лазеры, круглое хранилище =====
const SEC=(()=>{const V=(x,y,z)=>new V3(x,y,z),F=.29,CFG={bank:{t:'bank',n:'ЗОЛОТОЙ КОТ',emb:1},jewel:{t:'jewel',n:'БЛЕСК',emb:0},
 bank2:{t:'bank',n:'МОРСКОЙ КРЕДИТ',emb:'МК',EX:'#eaf6ff',ex:[1.18,1.32,1.46],WC:'#dfeaf0',BC:'#dbe4e8',w1:'#35586b',fl:'#c9dbe4',sg:['#0b3c49','#c8f0ff'],shirt:'#0b3c49'},
 jewel2:{t:'jewel',n:'ЛУНА',emb:'Л',EX:'#5a2140',WC:'#eadfe6',w1:'#4a1a34',fl:'#a88f98',sg:['#3a1029','#ffd9ec'],shirt:'#5a2140'},
 museum:{t:'museum',n:'ГОРОДСКОЙ МУЗЕЙ',emb:'М',ex:[1.35,1.25,1.12],WC:'#e6e0d2',BC:'#dcd6c8',w1:'#5b6b52',fl:'#d6cbb0',sg:['#2f3d2b','#f4e6c4'],shirt:'#4f6f52',dir:'ДИРЕКТОР МУЗЕЯ'},
 casino:{t:'casino',n:'ФЛАМИНГО',emb:'Ф',EX:'#4a1238',WC:'#d8b7c4',w1:'#3a0d2e',fl:'#8c2438',sg:['#2a0d24','#ff9ecb'],shirt:'#8c1c3f'}},ALL=[];
const is=id=>!!CFG[id];let MT=null,bag=null,bagM=null,dial=null,dcv=null,tellT=0;
function mats(){if(MT)return;const K=METRO.kit;const B=(n,o)=>new THREE.MeshBasicMaterial(Object.assign({vertexColors:true,map:n?RT(n,1,1):null},o||{}));
  const dep=K.cv(512,512,(x,w,h)=>{x.fillStyle='#7d838a';x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const X=i*64,Y=j*64,g=x.createLinearGradient(X,Y,X+64,Y+64);g.addColorStop(0,'#d3d6d9');g.addColorStop(.5,'#b3b8bd');g.addColorStop(1,'#979da3');x.fillStyle=g;x.fillRect(X+2,Y+2,60,60);x.strokeStyle='rgba(255,255,255,.6)';x.strokeRect(X+4.5,Y+4.5,55,55);x.fillStyle='#caa24a';x.beginPath();x.arc(X+46,Y+36,5,0,7);x.arc(X+46,Y+50,4,0,7);x.fill();x.fillStyle='#24282c';x.fillRect(X+45,Y+34,2,5);x.fillRect(X+45,Y+48,2,4);x.fillStyle='#3a3f45';x.fillRect(X+10,Y+10,28,12);x.fillStyle='#fff';x.font='bold 10px sans-serif';x.fillText(100+j*8+i,X+14,Y+20);}});dep.wrapS=dep.wrapT=THREE.RepeatWrapping;
  const gdT=K.cv(128,128,x=>{const g=x.createLinearGradient(0,0,128,128);g.addColorStop(0,'#f7dc8c');g.addColorStop(.5,'#d9a93c');g.addColorStop(1,'#a87a1e');x.fillStyle=g;x.fillRect(0,0,128,128);x.strokeStyle='#6b4a10';x.lineWidth=6;x.strokeRect(3,3,122,122);x.strokeStyle='#ffeeb8';x.lineWidth=2;x.strokeRect(11,11,106,106);x.fillStyle='#3a2a0c';x.fillRect(22,22,52,22);x.fillStyle='#ffe9a8';x.font='bold 18px sans-serif';x.fillText('VIP',32,39);for(const y of [74,102]){x.fillStyle='#8a939b';x.beginPath();x.arc(96,y,12,0,7);x.fill();x.fillStyle='#15181b';x.fillRect(94,y-7,4,14);}});
  MT={gd:new THREE.MeshBasicMaterial({map:gdT}),wl:B('stuc'),mb:B('marb'),con:B('conc'),wd:B('waln'),fl:B('marb'),ft:B('tile'),pl:B(),dep:B(null,{map:dep}),st:new THREE.MeshPhongMaterial({vertexColors:true,envMap,combine:THREE.MixOperation,reflectivity:.2,shininess:80,specular:'#999',emissive:'#26282b'}),lp:new THREE.MeshBasicMaterial({color:'#fffaf0'}),gl:shopGlassM,
    gold:new THREE.MeshStandardMaterial({color:'#e8b53a',metalness:.65,roughness:.3,envMapIntensity:1.3,emissive:'#8a5a08',emissiveIntensity:.75}),las:new THREE.MeshBasicMaterial({color:'#ff2b2b',transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}),cone:new THREE.MeshBasicMaterial({color:'#ff4040',transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending})};}
const ROOM=[// x0,x1,z0,z1,h, свет, лампы
 {x:[-11,11],z:[-4,8.2],h:5.6,a:.5,L:[[-7,5.2,5],[0,5.2,5],[7,5.2,5],[-7,5.2,0],[0,5.2,0],[7,5.2,0]],k:9},{x:[-8.3,11],z:[-8.5,-4],h:5.6,a:.52,L:[[-5,5.2,-6.3],[1.5,5.2,-6.3],[8,5.2,-6.3]],k:8},
 {x:[-11,-8.2],z:[-26.5,-4],h:3.6,a:.34,L:[[-9.6,3.4,-7],[-9.6,3.4,-13],[-9.6,3.4,-19],[-9.6,3.4,-24.5]],k:3},{x:[-8.2,.6],z:[-14.4,-8.5],h:3.6,a:.36,L:[[-5.4,3.4,-11.5],[-2,3.4,-11.5]],k:3},{x:[.6,11],z:[-14.4,-8.5],h:3.6,a:.42,L:[[3.4,3.4,-11.5],[8,3.4,-11.5]],k:3.4},
 {x:[-8.2,11],z:[-18.6,-14.4],h:3.6,a:.26,L:[[-4,3.4,-16.5],[3,3.4,-16.5],[8.5,3.4,-16.5]],k:2.8},{x:[-8.2,11],z:[-26.5,-18.6],h:3.6,a:.4,L:[[-4.5,3.4,-22.5],[1.4,3.4,-22.5],[7,3.4,-22.5]],k:3.8}];
function lit(p,n){const x=p.x+n.x*.2,z=p.z+n.z*.2;let R=ROOM.find(r=>x>=r.x[0]&&x<=r.x[1]&&z>=r.z[0]&&z<=r.z[1]);if(!R)R=ROOM[0];let L=R.a+(n.y<-.5?.22:0);for(const l of R.L){const dx=l[0]-p.x,dy=l[1]-p.y,dz=l[2]-p.z,d=dx*dx+dy*dy+dz*dz+.9;L+=R.k*Math.max(0,(dx*n.x+dy*n.y+dz*n.z)/Math.sqrt(d))/d;}const near=Math.min(1,.72+.28*Math.max(0,p.y-.2));return Math.min(1.14,L*(Math.abs(n.y)<.5?near:1));}
function build(I,ox,oz){const id=I.id,S0=SP[id],c=CFG[id],BK=c.t==='bank'||c.t==='museum',TT=c.t,TB=TT==='bank',K=METRO.kit;mats();const g=new THREE.Group();g.position.set(ox,0,oz);scene.add(g);const b={};for(const k of ['wl','mb','con','wd','fl','ft','pl','dep','st','lp','gl','ext','exd','gd'])b[k]=K.bag();
  const S=I.sec={g,al:0,card:0,grille:0,v:0,vs:0,sus:0,loop:0,loot:[],cams:[],doors:[],las:[],guards:[],ox,oz,left:0,hp:0};I.big=true;I.rob=true;I.wing=true;I.zb=-26.5;ALL.push(I);
  const rc=(x0,z0,x1,z1)=>addRect(ox+Math.min(x0,x1),oz+Math.min(z0,z1),ox+Math.max(x0,x1),oz+Math.max(z0,z1));
  const bx=(k,x0,y0,z0,x1,y1,z1,us,col,sk,nl)=>K.box(b[k],Math.min(x0,x1),y0,Math.min(z0,z1),Math.max(x0,x1),y1,Math.max(z0,z1),us||2,col,nl?null:lit,sk);
  const wall=(x0,z0,x1,z1,h0,h1,col,o)=>{o=o||{};const T=.12,hz=Math.abs(x1-x0)>Math.abs(z1-z0);const a=hz?[x0,z0-T,x1,z0+T]:[x0-T,z0,x0+T,z1];bx(o.k||'wl',a[0],h0,a[1],a[2],h1,a[3],o.us||2.4,col);if(h0<.5){if(!o.nb)bx(BK?'mb':'pl',a[0]-(hz?0:.03),F,a[1]-(hz?.03:0),a[2]+(hz?0:.03),F+(o.bh||.9),a[3]+(hz?.03:0),2,o.bc||(c.w1||(BK?'#8d6f52':'#22242e')));if(o.solid!==0)rc(...a);}};
  const pl=(w,h,m,x,y,z,ry)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry||0;g.add(q);return q;},tx=(t,w,h,bg,fg,x,y,z,ry)=>pl(w,h,new THREE.MeshBasicMaterial({map:textTex(t,bg,fg)}),x,y,z,ry);
  const WC=c.WC||(BK?'#efe6d2':'#d9d4de'),BC=c.BC||(BK?'#e4e1d8':'#cfd0d6'),EX=c.EX||(BK?'#fffaf0':'#2b2f3a'),H=5.6,h=3.6;
  // ---- полы и потолки
  K.quad(b.fl,V(-11,F,8.2),V(11,F,8.2),V(11,F,-8.5),V(-11,F,-8.5),3,c.fl||(BK?'#e9ddc6':'#8f8b99'),lit,14,11);K.quad(b.ft,V(-11,F,-8.5),V(11,F,-8.5),V(11,F,-26.5),V(-11,F,-26.5),2.5,BK?'#b9b6ae':'#9a9aa2',lit,14,12);
  K.quad(b.ft,V(-10.4,F+.012,-26.45),V(-8.8,F+.012,-26.45),V(-8.8,F+.012,-27.2),V(-10.4,F+.012,-27.2),2.5,'#8f8d86',lit);K.quad(b.wl,V(-11,H,-8.5),V(11,H,-8.5),V(11,H,8.2),V(-11,H,8.2),3,'#f4efe4',lit,11,8);K.quad(b.wl,V(-11,h,-26.5),V(-8.2,h,-26.5),V(-8.2,h,-4),V(-11,h,-4),3,'#e6e3da',lit,2,10);K.quad(b.wl,V(-8.2,h,-26.5),V(11,h,-26.5),V(11,h,-8.5),V(-8.2,h,-8.5),3,'#e6e3da',lit,10,9);
  for(const R of ROOM)for(const [x,y,z] of R.L){if(R.h>4){for(const [r,yy] of [[.62,4.75],[.4,4.95]]){const t=new THREE.TorusGeometry(r,.045,6,26);t.rotateX(Math.PI/2);t.translate(x,yy,z);K.add(b.lp,t,{});}K.add(b.st,K.cyl(.02,.75,x,5.25,z,6),{col:'#b08d3e'});for(let q=0;q<6;q++){const a=q*1.047,s=new THREE.BoxGeometry(.4,.02,.02);s.translate(.2,0,0);s.rotateY(a);s.translate(x,4.95,z);K.add(b.st,s,{col:'#b08d3e'});}}else{bx('lp',x-.55,3.55,z-.16,x+.55,3.59,z+.16,1);bx('pl',x-.62,3.57,z-.22,x+.62,3.6,z+.22,1,'#a9a69e');}}
  // ---- наружные стены: внутренняя сторона и облицовка
  const HB=4.7;for(const s of [-1,1]){const x=s*11;bx('wl',x,0,-26.5,x+s*.2,H,8.4,2.4,WC,'yY');bx(BK?'mb':'pl',x-s*.03,F,-8.5,x,F+.9,8.2,2,c.w1||(BK?'#8d6f52':'#22242e'));bx('ext',x+s*.2,0,-8.6,x+s*.75,6.5,9.1,2.4,EX,'y',1);bx('ext',x+s*.2,0,-26.9,x+s*.75,HB,-8.6,2.4,EX,'y',1);bx('ext',x+s*.2,0,-26.9,x+s*.83,.7,9.18,2.4,BK?'#b5a78c':'#15171d','y',1);rc(x,-26.9,x+s*.75,9.1);}
  for(const [x0,x1] of [[-11.75,-10.4],[-8.8,11.75]]){bx('ext',x0,0,-27.1,x1,HB,-26.6,2.4,EX,'y',1);rc(x0,-27.1,x1,-26.5);}bx('ext',-10.4,2.95,-27.1,-8.8,HB,-26.6,2.4,EX,'',1);K.quad(b.wl,V(-11,F,-26.5),V(-10.4,F,-26.5),V(-10.4,h,-26.5),V(-11,h,-26.5),2.4,BC,lit);K.quad(b.wl,V(-10.4,2.95,-26.5),V(-8.8,2.95,-26.5),V(-8.8,h,-26.5),V(-10.4,h,-26.5),2.4,BC,lit);K.quad(b.wl,V(-8.8,F,-26.5),V(11,F,-26.5),V(11,h,-26.5),V(-8.8,h,-26.5),2.4,BC,lit,12,2);
  bx('exd',-11.7,6.2,-8.7,11.7,6.5,9,3,'#55585f','',1);bx('exd',-11.7,HB-.35,-27,11.7,HB,-8.6,3,'#55585f','',1);K.quad(b.ext,V(11.7,HB,-8.62),V(-11.7,HB,-8.62),V(-11.7,6.5,-8.62),V(11.7,6.5,-8.62),2.4,EX,null);
  for(const [a,z0,z1,y] of [[11.75,-8.6,9.1,6.5],[11.75,-27.1,-8.6,HB]])for(const s of [-1,1])bx('ext',s*a-s*.4,y,z0,s*a+s*.06,y+.55,z1,2.4,EX,'y',1);bx('ext',-11.8,HB,-27.16,11.8,HB+.55,-26.7,2.4,EX,'y',1);
  for(const s of [-1,1])for(const z of [-12,-17,-22]){const x=s*11.76;bx('pl',x-s*.02,2.1,z-.6,x+s*.03,3.1,z+.6,1,'#20262d','',1);for(let q=-.5;q<=.5;q+=.2)K.add(b.st,K.cyl(.018,1.05,x+s*.07,2.6,z+q,6),{col:'#3a3f45'});}
  // ---- фасад
  const win=BK?[[-8.4,1.7],[-4.9,1.7],[4.9,1.7],[8.4,1.7]]:[[-6.5,6.6],[6.5,6.6]],y0=BK?1.05:.75,y1=BK?4.5:3.6;{const ed=[-11];for(const [x,w] of win){if(x>0&&ed.length%2&&!ed.dn){ed.dn=1;ed.push(-1.9,1.9);}ed.push(x-w/2,x+w/2);}ed.push(11);
    for(let i=0;i<ed.length;i+=2){bx('wl',ed[i],0,8.2,ed[i+1],H,8.62,2.4,WC,'yYZ');bx('ext',ed[i]-(i?0:.75),0,8.62,ed[i+1]+(i+2>=ed.length?.75:0),6.5,9.1,2.4,EX,'yz',1);}
    for(const [x,w] of win){for(const [a,q] of [[0,y0],[y1,H]])bx('wl',x-w/2,a,8.2,x+w/2,q,8.62,2.4,WC,'xXZ');for(const [a,q] of [[0,y0],[y1,6.5]])bx('ext',x-w/2,a,8.62,x+w/2,q,9.1,2.4,EX,'xXz',1);bx('gl',x-w/2,y0,8.84,x+w/2,y1,8.88,1,'#fff','',1);const fc=BK?'#8a6a2f':'#c9a24a';for(const q of [-1,1])bx('exd',x+q*w/2-.06,y0,8.7,x+q*w/2+.06,y1,9.02,1,fc,'',1);bx('exd',x-w/2-.1,y0-.1,8.6,x+w/2+.1,y0,9.24,1,BK?'#cbbd9c':fc,'',1);bx('exd',x-w/2,y1-.08,8.7,x+w/2,y1,9.02,1,fc,'',1);for(let q=1;q<Math.round(w/1.1);q++)bx('exd',x-w/2+q*w/Math.round(w/1.1)-.03,y0,8.78,x-w/2+q*w/Math.round(w/1.1)+.03,y1,8.94,1,fc,'',1);if(BK)for(const y of [2.2,3.35])bx('exd',x-w/2,y-.03,8.78,x+w/2,y+.03,8.94,1,fc,'',1);rc(x-w/2,8.2,x+w/2,9.1);}
    for(let i=0;i<ed.length;i+=2)rc(ed[i],8.2,ed[i+1],9.1);bx('wl',-1.9,3.4,8.2,1.9,H,8.62,2.4,WC,'xXZ');bx('ext',-1.9,3.4,8.62,1.9,6.5,9.1,2.4,EX,'xXz',1);}
  bx('ext',-11.2,.0,9.1,11.2,F,11.6,2.4,BK?'#d9ccb0':'#3a3e4a','y',1);bx('ext',-11.5,.0,11.6,11.5,F-.12,12,2.4,BK?'#cbbd9c':'#30333d','y',1);
  if(BK){const fl=[];for(let i=0;i<=40;i++)fl.push(1);for(const x of [-10.3,-6.65,-2.75,2.75,6.65,10.3]){const c1=new THREE.CylinderGeometry(.42,.5,4.9,40,1),P=c1.attributes.position;for(let i=0;i<P.count;i++){const r=Math.hypot(P.getX(i),P.getZ(i));if(r>.1){const a=Math.atan2(P.getZ(i),P.getX(i)),q=1-.055*(Math.abs(Math.sin(a*10))<.5?1:0);P.setX(i,P.getX(i)*q);P.setZ(i,P.getZ(i)*q);}}c1.computeVertexNormals();c1.translate(x,F+.3+2.45,10.6);K.add(b.ext,c1,{col:EX,u:1.2,v:2});for(const [r,hh,y] of [[.62,.16,F+.08],[.55,.14,F+.23],[.52,.12,F+5.26]])K.add(b.ext,K.cyl(r,hh,x,y,10.6,24),{col:EX,u:1.5,v:.1});bx('ext',x-.62,F+5.32,9.98,x+.62,F+5.5,11.22,2.4,EX,'',1);rc(x-.42,10.18,x+.42,11.02);}
    bx('ext',-11.3,5.79,9.1,11.3,6.75,11.25,2.4,EX,'',1);bx('ext',-11.55,6.75,8.9,11.55,6.95,11.5,2.4,'#fff6e2','',1);{const a=[[-11.55,6.95],[11.55,6.95],[0,9.35]],z0=8.9,z1=11.2;K.add(b.ext,(()=>{const s=new THREE.Shape();s.moveTo(-11.3,6.95);s.lineTo(11.3,6.95);s.lineTo(0,9.2);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:2,bevelEnabled:false});e.translate(0,0,8.95);return e;})(),{col:EX,u:.4,v:.4});for(const s of [-1,1]){const L=Math.hypot(11.7,2.4),q=new THREE.BoxGeometry(L,.24,2.75);q.rotateZ(-s*Math.atan2(2.4,11.7));q.translate(s*5.8,8.24,10.15);K.add(b.ext,q,{col:'#fff6e2',u:3,v:.1});}}
    pl(1.9,1.9,new THREE.MeshBasicMaterial({map:emblem(c.emb),transparent:true}),0,7.8,10.99);tx(S0.sign,12.5,.8,EX,'#6b4a12',0,6.27,11.27);}
  else{bx('exd',-11.8,4.2,9.1,11.8,4.36,11.2,1,'#c9a24a','',1);bx('ext',-11.8,4.36,9.05,11.8,6.7,9.35,2.4,c.sg?c.sg[0]:'#1b1d25','',1);tx(S0.sign,9.5,1.35,...(c.sg||['#1b1d25','#f2cf7a']),.9,5.5,9.37);pl(1.7,1.7,new THREE.MeshBasicMaterial({map:emblem(c.emb),transparent:true}),-6.4,5.5,9.38);for(const x of [-11.2,11.2])K.add(b.st,K.cyl(.09,3.95,x,F+1.95,11,14),{col:'#c9a24a'});for(let x=-10;x<=10;x+=2.5)bx('lp',x-.15,4.17,10,x+.15,4.2,10.3,1);}
  // столбики от машин
  for(let x=-9.9;x<=10;x+=1.8){K.add(b.st,K.cyl(.13,.95,x,.72,13.6,14),{col:'#aeb4ba'});K.add(b.pl,K.cyl(.135,.12,x,.95,13.6,14),{col:'#f2c230'});rc(x-.13,13.47,x+.13,13.73);}
  // ---- шлюз на входе: две двери по очереди
  for(const s of [-1,1]){bx('gl',s*2.1-.02,F,5.1,s*2.1+.02,3.2,8.2,1,'#fff','',1);bx('st',s*2.1-.05,F,5.05,s*2.1+.05,3.25,5.17,1,'#c9ced4');bx('st',s*2.1-.05,F,6.6,s*2.1+.05,3.2,6.68,1,'#c9ced4');bx('st',s*2.1-.05,3.2,5.05,s*2.1+.05,3.3,8.2,1,'#c9ced4');rc(s*2.1-.06,5.05,s*2.1+.06,8.2);bx('gl',s*1.12,F,5.09,s*2.1,2.95,5.13,1,'#fff','',1);bx('st',s*1.12-.05,F,5.05,s*1.12+.05,2.95,5.17,1,'#c9ced4');rc(s*1.14,5.05,s*2.1,5.17);}
  bx('st',-2.1,2.9,5.05,2.1,3.3,5.17,1,'#c9ced4');bx('gl',-2.1,3.24,5.1,2.1,3.27,8.2,1,'#fff','',1);S.lampA=pl(.5,.16,new THREE.MeshBasicMaterial({color:'#22c55e'}),0,3.1,5.185);S.lampB=pl(.5,.16,new THREE.MeshBasicMaterial({color:'#22c55e'}),0,3.1,5.035,Math.PI);
  // рамка металлодетектора
  for(const s of [-1,1])bx('st',s*.72-.09,F,3.5,s*.72+.09,2.9,4,1,'#dfe3e6');bx('st',-.81,2.9,3.6,.81,3.06,3.9,1,'#dfe3e6');tx('КОНТРОЛЬ',.8,.13,'#1d2126','#7fd8ff',0,2.98,3.905);for(const s of [-1,1])rc(s*.63,3.5,s*.81,4);
  // ---- стены между комнатами
  const dw=(x0,z0,x1,z1,a,bq,hh,col,top)=>{const hz=Math.abs(x1-x0)>Math.abs(z1-z0);if(hz){wall(x0,z0,a,z0,0,top,col);wall(bq,z0,x1,z0,0,top,col);wall(a,z0,bq,z0,hh,top,col);}else{wall(x0,z0,x0,a,0,top,col);wall(x0,bq,x0,z1,0,top,col);wall(x0,a,x0,bq,hh,top,col);}};
  dw(-11,-4,-8.1,-4,-10.4,-8.9,2.65,WC,H);// служебная дверь в зале
  wall(-8.2,-14.4,-8.2,-12.6,0,h,BC);wall(-8.2,-11.2,-8.2,-8.5,0,h,BC);wall(-8.2,-12.6,-8.2,-11.2,2.65,h,BC);// комната охраны
  wall(-8.2,-8.5,-8.2,-7.2,0,H,BC);wall(-8.2,-5.8,-8.2,-4,0,H,BC);wall(-8.2,-7.2,-8.2,-5.8,2.65,H,BC);// проход к кассирам
  dw(-8.2,-8.5,11,-8.5,4.6,6,2.65,WC,H);wall(.6,-14.4,.6,-8.5,0,h,BC);wall(-8.2,-14.4,11,-14.4,0,h,BC);
  wall(-8.2,-15.6,-8.2,-14.4,0,h,BC);wall(-8.2,-26.5,-8.2,-17.4,0,h,BC);wall(-8.2,-17.4,-8.2,-15.6,2.75,h,BC);
  // стена хранилища: сталь с круглым проёмом
  bx('st',-8.2,0,-18.9,1.7,h,-18.45,2,'#8d949b');bx('st',4.3,0,-18.9,11,h,-18.45,2,'#8d949b');rc(-8.2,-18.9,1.7,-18.45);rc(4.3,-18.9,11,-18.45);
  {const s=new THREE.Shape();s.moveTo(1.7,0);s.lineTo(4.3,0);s.lineTo(4.3,h);s.lineTo(1.7,h);s.closePath();const o=new THREE.Path();o.absarc(3,1.52,1.27,0,Math.PI*2,true);s.holes.push(o);const e=new THREE.ExtrudeGeometry(s,{depth:.45,bevelEnabled:false,curveSegments:40});e.translate(0,0,-18.9);K.add(b.st,e,{col:'#8d949b',lit});const r=new THREE.TorusGeometry(1.36,.1,10,48);r.translate(3,1.52,-18.44);K.add(b.st,r,{col:'#c9ced4',lit});for(let i=0;i<20;i++){const a=i/20*6.283;const q=new THREE.CylinderGeometry(.045,.045,.06,8);q.rotateX(Math.PI/2);q.translate(3+Math.cos(a)*1.55,1.52+Math.sin(a)*1.55,-18.43);if(1.52+Math.sin(a)*1.55>.3)K.add(b.st,q,{col:'#6d747b',lit});}for(let i=-7;i<11;i+=1.5)for(const y of [.7,2.2,3.3])if(Math.abs(i-3)>1.9){const q=new THREE.CylinderGeometry(.05,.05,.03,8);q.rotateX(Math.PI/2);q.translate(i,y,-18.44);K.add(b.st,q,{col:'#6d747b',lit});}}
  // сама дверь
  {const d=new THREE.Group();d.position.set(4.45,1.52,-18.42);const D=K.bag(),G2=K.bag(),cx=-1.45,li=(p,n)=>.62+.38*Math.max(0,n.z)+.15*n.y;const disc=(r,z0,z1,col)=>{const q=new THREE.CylinderGeometry(r,r,z1-z0,48);q.rotateX(Math.PI/2);q.translate(cx,0,(z0+z1)/2);K.add(D,q,{col,lit:li});};disc(1.24,-.42,0,'#7d858c');disc(1.34,0,.16,'#b4bbc1');disc(1.12,.16,.22,'#969da4');disc(.62,.22,.3,'#b4bbc1');
    for(let i=0;i<16;i++){const a=i/16*6.283,q=new THREE.CylinderGeometry(.05,.05,.05,10);q.rotateX(Math.PI/2);q.translate(cx+Math.cos(a)*1.22,Math.sin(a)*1.22,.18);K.add(D,q,{col:'#5d646b',lit:li});}for(let i=0;i<8;i++){const a=i/8*6.283+.39,q=new THREE.BoxGeometry(.42,.09,.05);q.translate(.86,0,.235);q.rotateZ(a);q.translate(cx,0,0);K.add(D,q,{col:'#c9ced4',lit:li});}
    for(const y of [-.75,.75]){const q=new THREE.CylinderGeometry(.11,.11,.42,14);q.translate(0,y,.12);K.add(D,q,{col:'#4d545b',lit:li});const w=new THREE.BoxGeometry(.75,.24,.1);w.translate(-.38,y,.21);K.add(D,w,{col:'#6d747b',lit:li});}
    const dm=new THREE.Mesh(K.geo(D),MT.st);d.add(dm);const w=new THREE.Group();w.position.set(cx,0,.36);{const t=new THREE.TorusGeometry(.4,.035,10,34);K.add(G2,t,{col:'#e0c15a',lit:li});for(let i=0;i<5;i++){const a=i/5*6.283,q=new THREE.CylinderGeometry(.024,.024,.56,8);q.translate(0,.28,0);q.rotateZ(a);K.add(G2,q,{col:'#e0c15a',lit:li});const k=new THREE.SphereGeometry(.05,10,8);k.translate(-Math.sin(a)*.57,Math.cos(a)*.57,0);K.add(G2,k,{col:'#e0c15a',lit:li});}const q=new THREE.CylinderGeometry(.1,.12,.14,16);q.rotateX(Math.PI/2);K.add(G2,q,{col:'#e0c15a',lit:li});}w.add(new THREE.Mesh(K.geo(G2),MT.st));d.add(w);
    const bt=K.bag();for(let i=0;i<12;i++){const a=i/12*6.283,q=new THREE.CylinderGeometry(.055,.055,.26,10);q.translate(0,1.2,0);q.rotateZ(a);q.translate(0,0,-.2);K.add(bt,q,{col:'#d5dade',lit:li});}const bo=new THREE.Mesh(K.geo(bt),MT.st);bo.position.set(cx,0,0);d.add(bo);g.add(d);S.vd=d;S.vw=w;S.vb=bo;S.vr=rc(1.7,-18.9,4.3,-18.45);S.vp=V(ox+3,0,oz-17.3);}
  // ---- касса
  if(TB){bx('mb',-8.1,F,-4.45,11,1.32,-3.75,2,c.w1||'#7a5a3e');bx('wd',-8.1,1.32,-4.55,11,1.4,-3.62,1.6,'#c89a62');rc(-8.2,-4.5,11,-3.7);bx('gl',-8.1,1.4,-4.12,11,3.25,-4.07,1,'#fff','',1);bx('st',-8.1,3.25,-4.2,11,3.37,-4,1,'#c9ced4');bx('wl',-8.1,3.37,-4.16,11,H,-4.04,2.4,WC);for(let x=-8.1;x<11.1;x+=3.18){bx('st',x-.05,1.4,-4.16,x+.05,3.3,-4.02,1,'#c9ced4');}for(let k=0;k<6;k++){const x=-6.5+k*3.18;bx('pl',x-.3,1.4,-4.2,x+.3,1.5,-3.98,1,'#15181b');tx('КАССА '+(k+1),1.3,.3,...(c.sg||['#1d3557','#ffd166']),x,3.02,-4.03);bx('pl',x+.55,1.4,-4.75,x+1.05,1.8,-4.7,1,'#15181b');}
    tx(c.n,7,1.15,...(c.sg||['#1d3557','#ffd166']),2,4.5,-4.02);}
  else{bx('wd',0,F,-4.6,11,1.35,-3.7,1.6,'#6b4a34');bx('pl',-.05,1.35,-4.7,11,1.41,-3.6,1,'#e9e4ef');rc(0,-4.7,11,-3.6);bx('gl',-8.1,F,-4.05,-.05,3.3,-4,1,'#fff','',1);bx('st',-8.1,3.3,-4.1,-.05,3.4,-3.95,1,'#c9a24a');for(const x of [-8.05,-5.4,-2.7,-.05])bx('st',x-.04,F,-4.08,x+.04,3.3,-3.97,1,'#c9a24a');rc(-8.2,-4.1,0,-3.95);tx(c.n,TT==='jewel'?5:7,1.2,...(c.sg||['#1b1d25','#f2cf7a']),2.4,4.4,-8.36);}
  tx('СЛУЖЕБНЫЙ ВХОД',1.5,.34,'#7a1018','#fff',-9.65,2.95,-3.86);
  // ---- убранство зала
  const prop=(k,x,z,ry,sc,w,d)=>{PRP.put(k,ox+x,F,oz+z,ry,sc);if(w)rc(x-w/2,z-d/2,x+w/2,z+d/2);};prop('plant',-10.2,7.4,1,1.1,.8,.8);prop('plant',10.2,7.4,2,1.1,.8,.8);
  if(TB){prop('sofa',-10,3.4,Math.PI/2,1,1.4,2.8);prop('plant',-10.3,-3.2,0,1,.8,.8);for(const s of [-1,1]){const x=s*6.4;K.add(b.mb,K.cyl(.42,H-F,x,(H+F)/2,1.2,28),{col:'#d8c6a4',u:1.4,v:2.6,lit:(p,n)=>Math.min(1.1,lit(V(p.x+n.x*.3,p.y,p.z+n.z*.3),n)+.08)});for(const [y,hh] of [[F+.12,.24],[H-.15,.3]])K.add(b.mb,K.cyl(.58,hh,x,y,1.2,28),{col:'#a98a5e',lit});rc(x-.42,.78,x+.42,1.62);}
    for(let k=0;k<3;k++){const z=3.2+k*1.35;bx('st',10.35,F,z-.42,11,1.95,z+.42,1,'#2d4a73');bx('pl',10.33,1.25,z-.26,10.36,1.62,z+.26,1,'#9fe0ff');bx('pl',10.33,.95,z-.2,10.36,1.12,z+.2,1,'#c9ced4');bx('pl',10.32,.7,z-.24,10.36,.78,z+.24,1,'#0d0f11');rc(10.3,z-.45,11,z+.45);}tx('БАНКОМАТЫ',3,.42,'#1d3557','#fff',10.86,2.35,4.55,-Math.PI/2);
    for(const x of [-3.2,-.6,2,4.6])for(const z of [-1.9]){K.add(b.st,K.cyl(.17,.03,x,F+.02,z,16),{col:'#caa24a'});K.add(b.st,K.cyl(.025,.95,x,F+.48,z,10),{col:'#caa24a'});K.add(b.st,new THREE.SphereGeometry(.05,10,8).translate(x,F+.98,z),{col:'#caa24a'});rc(x-.05,z-.05,x+.05,z+.05);}for(const x of [-3.2,2]){const cu=new THREE.QuadraticBezierCurve3(V(x,1.18,-1.9),V(x+1.3,.86,-1.9),V(x+2.6,1.18,-1.9));K.add(b.pl,new THREE.TubeGeometry(cu,12,.03,7),{col:'#8c1c22',lit});}
    const mo=new THREE.Mesh(new THREE.CircleGeometry(1.9,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:emblem(c.emb,1),transparent:true}));mo.position.set(0,F+.006,.6);g.add(mo);}
  else if(TT==='jewel'){const cs=[[-8,1.2],[-8,4.8],[-4.4,2.6],[4.4,2.6],[8,1.2],[8,4.8]];I.cases=[];for(const [x,z] of cs){bx('wd',x-1.1,F,z-.55,x+1.1,1.12,z+.55,1.6,'#4a3326');bx('pl',x-1.02,1.12,z-.48,x+1.02,1.14,z+.48,1,'#3a1030');for(const a of [-1,1])for(const q of [-1,1])bx('st',x+a*1.08-.02,1.12,z+q*.53-.02,x+a*1.08+.02,1.62,z+q*.53+.02,1,'#c9a24a');rc(x-1.1,z-.55,x+1.1,z+.55);const gl=new THREE.Mesh(new THREE.BoxGeometry(2.16,.5,1.06),shopGlassM);gl.position.set(ox+x,1.37,oz+z);gl.renderOrder=2;scene.add(gl);const gems=jewels(5);gems.position.set(ox+x,1.15,oz+z);scene.add(gems);I.cases.push({pos:V(ox+x,0,oz+z),gl,gems,broken:false});}}
  else (TT==='museum'?hallMuseum:hallCasino)(I,{b,bx,rc,pl,tx,ox,oz,S,g});
  // ---- комната охраны
  const scr=K.cv(512,256,(x,w,hh)=>{x.fillStyle='#0a0d10';x.fillRect(0,0,w,hh);for(let i=0;i<8;i++){const X=(i%4)*128+4,Y=(i>>2)*128+4;const gg=x.createLinearGradient(X,Y,X,Y+120);gg.addColorStop(0,'#3d5a55');gg.addColorStop(1,'#1b2a2b');x.fillStyle=gg;x.fillRect(X,Y,120,120);x.strokeStyle='#7fa8a0';x.beginPath();x.moveTo(X,Y+90);x.lineTo(X+40,Y+56);x.lineTo(X+84,Y+56);x.lineTo(X+120,Y+92);x.moveTo(X+40,Y+56);x.lineTo(X+40,Y+8);x.moveTo(X+84,Y+56);x.lineTo(X+84,Y+8);x.stroke();x.fillStyle='#cfe8e0';x.fillRect(X+50+(i*13)%30,Y+58,9,24);x.fillStyle='#ff4040';x.font='bold 11px sans-serif';x.fillText('● CAM '+(i+1),X+6,Y+14);}});
  I.pcM=pl(3.6,1.8,new THREE.MeshBasicMaterial({map:scr}),-3.6,2.35,-8.65,Math.PI);bx('pl',-5.5,1.4,-8.64,-1.7,3.3,-8.62,1,'#101316');bx('wd',-5.8,.95,-9.5,-1.4,1.02,-8.7,1.6,'#a5764a');bx('pl',-5.7,F,-9.4,-1.5,.95,-8.75,1,'#3f464d');rc(-5.8,-9.5,-1.4,-8.6);const pc=new THREE.Mesh(new THREE.BoxGeometry(.7,.45,.06),M('#15181b'));pc.position.set(-3.6,1.32,-9);g.add(pc);I.pcObj=pc;I.pc=V(ox-3.6,0,oz-10.1);I.pcPos=V(ox-3.6,1.5,oz-9);
  bx('st',-.0,1.2,-10.6,.46,2.1,-9.9,1,'#a01820');I.alarmM=new THREE.Mesh(new THREE.SphereGeometry(.11,12,9),new THREE.MeshBasicMaterial({color:'#550000'}));I.alarmM.position.set(.2,2.25,-10.25);g.add(I.alarmM);tx('СИГНАЛИЗАЦИЯ',1.1,.22,'#fff','#a01820',.46,2.5,-10.25,-Math.PI/2);I.alarm=V(ox-.5,0,oz-10.25);I.alarmPos=V(ox+.2,1.7,oz-10.25);
  bx('st',-6.6,1.25,-14.27,-6,1.75,-14.1,1,'#3a4047');S.gbM=pl(.26,.26,new THREE.MeshBasicMaterial({color:'#ffb020'}),-6.3,1.5,-14.09);tx('РЕШЁТКА',.8,.2,'#15181b','#ffb020',-6.3,1.95,-14.1);S.gb=V(ox-6.3,0,oz-13.4);
  for(let k=0;k<4;k++){const x=-3.4+k*.7;bx('st',x-.32,F,-14.27,x+.32,2.2,-13.8,1,'#5f7d8c');bx('pl',x-.18,1.8,-13.8,x+.18,1.84,-13.79,1,'#24323a');bx('pl',x-.18,1.9,-13.8,x+.18,1.94,-13.79,1,'#24323a');}rc(-3.8,-14.3,-1,-13.75);bx('wd',-3.6,.95,-12.3,-1.9,1.02,-11.4,1.6,'#a5764a');bx('pl',-2.8,F,-11.9,-2.7,.95,-11.8,1,'#33383d');rc(-3.6,-12.3,-1.9,-11.4);bx('pl',-3,1.02,-12,-2.86,1.13,-11.86,1,'#fff');bx('pl',-2.6,1.02,-11.95,-2.2,1.05,-11.65,1,'#d8b98a');
  // ---- кабинет управляющего
  bx('wd',6.6,F,-12.4,9.2,1.05,-11.4,1.6,'#6b4326');bx('wd',6.5,1.05,-12.5,9.3,1.12,-11.3,1.6,'#8a5a34');rc(6.5,-12.5,9.3,-11.3);bx('pl',7.4,1.12,-12.2,7.9,1.5,-12.14,1,'#15181b');bx('wd',1,F,-14.25,4.6,2.7,-13.85,1.6,'#6b4326');for(let i=0;i<4;i++)for(let k=0;k<34;k++){const x=1.12+k*.1,y=.45+i*.56;bx('pl',x,y,-13.95,x+.055+((k*5+i)%4)*.011,y+.3+((k*7+i)%3)*.05,-13.82,1,['#7a1f22','#2f4a63','#3f5a3c','#8a6a2f','#4a3050'][(k*3+i)%5]);}rc(1,-14.3,4.6,-13.8);prop('plant',10.3,-13.6,1,1,.8,.8);tx(TB?'УПРАВЛЯЮЩИЙ':'ДИРЕКТОР',1.5,.34,'#6b4326','#ffd166',5.3,2.95,-8.36);
  {const cd=new THREE.Mesh(new THREE.BoxGeometry(.2,.012,.13),new THREE.MeshBasicMaterial({map:K.cv(128,80,(x)=>{x.fillStyle='#2aa7ff';x.fillRect(0,0,128,80);x.fillStyle='#fff';x.font='bold 24px sans-serif';x.fillText('ДОСТУП',12,36);x.fillStyle='#ffd166';x.fillRect(12,50,40,18);})}));cd.position.set(8.5,1.13,-11.7);g.add(cd);S.cardM=cd;S.cardP=V(ox+8.5,0,oz-10.8);}
  // ---- предбанник: лазеры
  for(const x of [-5.6,-3.2,-.8]){const l=new THREE.Group();for(const y of [.55,1.05,1.55,2.05]){const q=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,4,6).rotateX(Math.PI/2),MT.las);q.position.set(x,y,-16.45);l.add(q);}g.add(l);S.las.push({x,g:l,on:1});for(const z of [-14.55,-18.42])bx('pl',x-.07,.4,z-.04,x+.07,2.2,z+.04,1,'#15181b');}
  tx('ХРАНИЛИЩЕ',2.2,.4,'#15181b','#ffd166',3,3.32,-18.42);
  // решётка из коридора
  {const q=K.bag();for(let z=-.8;z<=.81;z+=.16)K.add(q,K.cyl(.024,2.44,0,1.52,z,8),{col:'#9aa1a8',lit:(p,n)=>.75+.25*n.x});for(const y of [.4,1.5,2.68])K.box(q,-.03,y-.04,-.88,.03,y+.04,.88,1,'#7d858c',()=>.85);const m=new THREE.Mesh(K.geo(q),MT.st);m.position.set(-8.2,0,-16.5);g.add(m);S.gm=m;S.gr=rc(-8.35,-17.4,-8.05,-15.6);}
  // ---- хранилище: ячейки, столы, добыча
  K.quad(b.dep,V(-8.05,F,-26.36),V(10.98,F,-26.36),V(10.98,h-.3,-26.36),V(-8.05,h-.3,-26.36),2.4,'#fff',lit,12,3);K.quad(b.dep,V(-8.06,F,-18.95),V(-8.06,F,-26.4),V(-8.06,h-.3,-26.4),V(-8.06,h-.3,-18.95),2.4,'#fff',lit,5,3);K.quad(b.dep,V(10.96,F,-26.4),V(10.96,F,-18.95),V(10.96,h-.3,-18.95),V(10.96,h-.3,-26.4),2.4,'#fff',lit,5,3);
  const table=(x,z,w,d)=>{bx('st',x-w/2,1.02,z-d/2,x+w/2,1.08,z+d/2,1,'#aeb4ba');for(const a of [-1,1])for(const q of [-1,1])bx('st',x+a*(w/2-.06)-.03,F,z+q*(d/2-.06)-.03,x+a*(w/2-.06)+.03,1.02,z+q*(d/2-.06)+.03,1,'#8a9096');bx('st',x-w/2+.05,.5,z-d/2+.05,x+w/2-.05,.54,z+d/2-.05,1,'#8a9096');rc(x-w/2,z-d/2,x+w/2,z+d/2);};
  const spot=(kind,x,z,n,mk)=>{const ms=[];for(let i=0;i<n;i++){const m=mk(i);m.position.x+=x;m.position.z+=z;g.add(m);ms.push(m);}S.loot.push({kind,p:V(ox+x,0,oz+z),ms,n,n0:n,t:0});};
  const cashG=cash(),goldG=goldBar();const cashOn=(x,z)=>{table(x,z,2.4,1.1);spot('cash',x,z,8,i=>{const m=new THREE.Mesh(cashG,cashM);m.position.set(-.88+(i%4)*.58,1.08+(0),i<4?-.25:.25);return m;});};const goldOn=(x,z)=>{table(x,z,2,1.1);spot('gold',x,z,6,i=>{const m=new THREE.Group();for(let q=0;q<3;q++){const e=new THREE.Mesh(goldG,MT.gold);e.position.set(q<2?-.075+q*.15:0,q<2?.04:.12,0);m.add(e);}m.position.set(-.62+(i%3)*.62,1.08,i<3?-.27:.27);return m;});};
  if(TB||TT==='casino'){cashOn(-4.6,-21.4);(TB?goldOn:cashOn)(.2,-23.6);(TB?cashOn:goldOn)(6.6,-21.4);}else{goldOn(6.6,-21.6);if(TT==='museum')for(const x of [-4.6,-.6]){table(x,-23.4,2.4,1.1);spot('paint',x,-23.4,3,i=>{const m=new THREE.Group(),f=new THREE.Mesh(new THREE.BoxGeometry(.66,.5,.05),MT.gold),q=new THREE.Mesh(new THREE.PlaneGeometry(.54,.38),new THREE.MeshBasicMaterial({map:paintTex(i+(x<-2?0:3))}));q.position.z=.027;m.add(f,q);m.position.set(-.78+i*.78,1.33,0);m.rotation.x=-.2;return m;});}
    else for(const x of [-4.6,-.6]){table(x,-23.4,2.4,1.1);spot('gems',x,-23.4,5,i=>{const m=jewels(1,i);m.position.set(-.9+i*.45,1.1,0);return m;});}
    K.add(b.wd,K.cyl(.42,.95,3,F+.475,-23.8,20,.34),{col:'#4a3326',lit});K.add(b.pl,K.cyl(.36,.04,3,F+.97,-23.8,20),{col:'#3a1030',lit});rc(2.55,-24.25,3.45,-23.35);spot('star',3,-23.8,1,()=>{if(TT==='museum'){const m=crown();m.scale.setScalar(1.25);m.position.set(0,1.36,0);S.star=m;return m;}const m=new THREE.Mesh(new THREE.OctahedronGeometry(.2,1).scale(1,.8,1),new THREE.MeshPhongMaterial({color:'#dff4ff',shininess:200,specular:'#fff',envMap,combine:THREE.MixOperation,reflectivity:.55,emissive:'#456a7a'}));m.position.set(0,1.52,0);S.star=m;return m;});}
  // ячейки, которые можно вскрыть
  for(const [x,z,ry] of [[-6.4,-26.2,0],[-3.4,-26.2,0],[-.4,-26.2,0],[2.6,-26.2,0],[5.6,-26.2,0],[8.6,-26.2,0]])spot('box',x,z,1,()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.06),MT.gd);m.position.set(0,1.45,-.12);return m;});
  // ---- двери
  const mk=(x,z,ry,w,kind,dbl,o)=>{const q=new THREE.Group();q.position.set(ox+x,.27,oz+z);q.rotation.y=ry;scene.add(q);const piv=[],L=dbl?w/2-.01:w-.02;for(const s of dbl?[-1,1]:[1]){const pv=new THREE.Group();pv.position.set(s*w/2,0,0);q.add(pv);doorLeaf(pv,-s,L,(o&&o.h)||2.35,kind);piv.push([pv,s]);}const D={x:ox+x,z:oz+z,ry,piv,id:'',len:L,hx:w/2,oz:0,wall:1,...(o||{})};DOORS.push(D);return D;};
  I.fd={x:ox,z:oz+8.7,ry:0,piv:[],id};{const q=[];for(const sx of [-1,1]){const pv=new THREE.Group();pv.position.set(ox+sx*1.8,.27,oz+8.7);scene.add(pv);doorLeaf(pv,-sx,1.78,2.85,'glass');q.push([pv,sx]);}DOORS.push(Object.assign(I.fd,{piv:q,open:0}));}bx('exd',-1.95,3.15,8.55,1.95,3.42,8.9,1,'#3a3e45','',1);for(const s of [-1,1])bx('exd',s*1.8,0,8.55,s*1.95,3.42,8.9,1,'#3a3e45','',1);
  S.in2=mk(0,5.11,0,2.14,'glass',1,{h:2.55});S.in2.lock=()=>!S.al&&!S.in2.held&&(I.fd.open||0)>.12&&d2(ppos,{x:ox,z:oz+6.6})<2.6;S.in2.rc=rc(-1.08,5.03,1.08,5.19);S.in2.soft=1;
  const cd=()=>!(S.card||S.al&&S.forced);S.d1=mk(-9.65,-4,0,1.5,'steel',0);S.d1.lock=()=>cd()&&ppos.z>oz-4;S.d1.rc=rc(-10.4,-4.12,-8.9,-3.88);S.d2=mk(5.3,-8.5,0,1.4,'wood',0);S.d3=mk(-8.2,-11.9,Math.PI/2,1.4,'steel',0);S.db=mk(-9.6,-26.75,Math.PI,1.6,'steel',0);S.db.lock=()=>cd()&&ppos.z<oz-26.8;S.db.rc=rc(-10.4,-26.95,-8.8,-26.6);S.doors=[S.in2,S.d1,S.db];
  for(const [x,z,ry] of [[-8.62,-3.84,0],[-10.62,-27.15,Math.PI]]){const q=pl(.18,.28,new THREE.MeshBasicMaterial({color:'#15181b'}),x,1.35,z,ry);const l=pl(.1,.05,new THREE.MeshBasicMaterial({color:'#ff3030'}),x,1.43,z+(ry?-.01:.01),ry);(S.rd=S.rd||[]).push(l);}
  tx('СЛУЖЕБНЫЙ ВХОД',1.5,.32,'#3a3d44','#fff',-9.6,3.2,-27.13,Math.PI);
  // ---- камеры
  for(const [x,y,z,a,sw,hall] of [[10.6,4.6,7.6,-2.5,.5,1],[-10.6,4.6,7.6,2.5,.5,1],[-9.6,3.35,-25.9,0,.55],[-9.6,3.35,-5,Math.PI,.45],[10.4,3.35,-15,-1.72,.35]]){const m=new THREE.Group();m.position.set(ox+x,y,oz+z);const bd=new THREE.Mesh(new THREE.BoxGeometry(.18,.17,.42),M('#e9ecef'));bd.position.z=.12;const ln=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.05,12).rotateX(Math.PI/2),M('#111'));ln.position.z=.35;const ld=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),new THREE.MeshBasicMaterial({color:'#ff2030'}));ld.position.set(0,.11,.2);m.add(bd,ln,ld);const cn=new THREE.Mesh(new THREE.ConeGeometry(1.25,5.6,20,1,true).translate(0,-2.8,0).rotateX(-Math.PI/2),MT.cone);cn.rotation.x=.36;cn.visible=!hall;m.add(cn);scene.add(m);m.rotation.order='YXZ';S.cams.push({m,ld,cn,a,sw,hall,t:rnd(0,6)});if(!I.cam){I.cam=m;I.camLed=ld;}}
  for(const k in b){if(!b[k].P.length)continue;const mt=k==='ext'?RM(BK?'marb':'plast',{vc:1,ns:c.ex?1+c.ex[0]/100:1,r:BK?.6:.45,e:BK?.9:.5}):k==='exd'?new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.35}):MT[k]||MT.pl,q=new THREE.Mesh(K.geo(b[k]),mt);if(k==='ext'&&BK&&!mt.warm){mt.warm=1;mt.color.setRGB(...(c.ex||[1.42,1.27,1.3]));}if(k==='ext'||k==='exd')q.castShadow=q.receiveShadow=true;if(k==='gl')q.renderOrder=2;if(k==='ext'||k==='exd')q.userData.ex=1;g.add(q);}
  // ---- люди
  const clerk=(look,x,z)=>{const p=addPerson('clerk',look,ox+x,oz+z);p.g.rotation.y=0;p.keep=true;p.home=V(ox+x,0,oz+z);p.canHit=true;return p;};
  I.clerk=clerk(TB?{m:'fshirt',hs:1,shirt:c.shirt||'#1d3557',pants:'#1d3557',skin:'#f1c27d',hair:'#3b2a1a'}:{m:'fshirt',shirt:c.shirt||'#2b2d42',pants:'#111',skin:'#e0ac69',hair:'#111'},TB?3.04:4,-5.4);I.spot=V(ox+(TB?3.04:4),0,oz-2.9);
  I.guardSpots=TT==='museum'?[V(ox-2.9,0,oz+.6),V(ox+6.6,0,oz+6.9)]:TT==='casino'?[V(ox-3.4,0,oz+3),V(ox+9.9,0,oz+7)]:[V(ox-4.4,0,oz+4.6),V(ox+(TB?7.6:6),0,oz+6.6)];I.exit=V(ox,0,oz+7);S.blob=new THREE.Mesh(new THREE.CircleGeometry(.5,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:K.cv(64,64,(x)=>{const q=x.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,64,64);}),transparent:true,depthWrite:false}));S.blob.visible=false;scene.add(S.blob);return I;}
function emblem(cat,fl){return METRO.kit.cv(256,256,(x)=>{if(typeof cat==='string'){x.clearRect(0,0,256,256);x.fillStyle='#c9a24a';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.fillStyle=fl?'#e8dcc0':'#1b1d25';x.beginPath();x.arc(128,128,110,0,7);x.fill();x.strokeStyle='#c9a24a';x.lineWidth=4;x.beginPath();x.arc(128,128,96,0,7);x.stroke();x.fillStyle=fl?'#8a6420':'#f2cf7a';x.font='bold '+(cat.length>1?92:136)+'px serif';x.textAlign='center';x.textBaseline='middle';x.fillText(cat,128,136);return;}x.clearRect(0,0,256,256);x.fillStyle=fl?'#7a5a34':cat?'#8a6420':'#c9a24a';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.fillStyle=fl?'#e8d3a6':cat?'#f0c75a':'#1b1d25';x.beginPath();x.arc(128,128,112,0,7);x.fill();if(cat){x.fillStyle=fl?'#8a6420':'#7a5210';x.beginPath();x.moveTo(58,60);x.lineTo(98,88);x.quadraticCurveTo(128,78,158,88);x.lineTo(198,60);x.lineTo(196,140);x.quadraticCurveTo(190,200,128,204);x.quadraticCurveTo(66,200,60,140);x.fill();x.fillStyle=fl?'#f4e6c4':'#ffe9a8';for(const s of [-1,1]){x.beginPath();x.ellipse(128+s*32,132,15,11,s*.25,0,7);x.fill();}x.fillStyle='#2b1c05';for(const s of [-1,1]){x.beginPath();x.ellipse(128+s*32,132,4,10,0,0,7);x.fill();}x.fillStyle=fl?'#f4e6c4':'#ffe9a8';x.beginPath();x.moveTo(118,158);x.lineTo(138,158);x.lineTo(128,170);x.fill();x.strokeStyle=x.fillStyle;x.lineWidth=3;for(const s of [-1,1])for(const a of [-6,4,14]){x.beginPath();x.moveTo(128+s*20,168+a*.5);x.lineTo(128+s*62,160+a);x.stroke();}}else{x.strokeStyle='#dff4ff';x.lineWidth=6;x.lineJoin='round';x.beginPath();x.moveTo(78,96);x.lineTo(178,96);x.lineTo(206,130);x.lineTo(128,206);x.lineTo(50,130);x.closePath();x.moveTo(50,130);x.lineTo(206,130);x.moveTo(78,96);x.lineTo(104,130);x.lineTo(128,206);x.lineTo(152,130);x.lineTo(178,96);x.moveTo(104,130);x.lineTo(128,96);x.lineTo(152,130);x.stroke();}});}
let cashM=null;function cash(){if(!cashM)cashM=[1,1,2,1,1,1].map(k=>new THREE.MeshLambertMaterial({map:METRO.kit.cv(128,128,(x)=>{if(k===2){for(let i=0;i<2;i++){x.fillStyle='#7fae7c';x.fillRect(0,i*64,128,64);x.strokeStyle='#dfeedd';x.lineWidth=4;x.strokeRect(6,i*64+6,116,52);x.fillStyle='#dfeedd';x.beginPath();x.arc(64,i*64+32,17,0,7);x.fill();x.fillStyle='#4c7a4a';x.font='bold 24px sans-serif';x.fillText('$',57,i*64+41);x.fillStyle='#f4e9c8';x.fillRect(26,i*64,12,64);}}else{for(let i=0;i<32;i++){x.fillStyle=i%2?'#a9c9a5':'#7fa87c';x.fillRect(0,i*4,128,4);}x.fillStyle='#f4e9c8';x.fillRect(26,0,12,128);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,62,128,3);}}),emissive:'#2a2a2a'}));return new THREE.BoxGeometry(.5,.2,.44).translate(0,.1,0);}
function goldBar(){const s=new THREE.BoxGeometry(.13,.08,.3),P=s.attributes.position;for(let i=0;i<P.count;i++)if(P.getY(i)>0){P.setX(i,P.getX(i)*.72);P.setZ(i,P.getZ(i)*.86);}s.computeVertexNormals();return s;}
const GC=['#ff3355','#2fa8ff','#34d17a','#e9f7ff','#b45cff'];function jewels(n,k){const g=new THREE.Group(),K=METRO.kit;mats();for(let i=0;i<n;i++){const x=n>1?-.8+i*.4:0,c=GC[(k==null?i:k)%5];const t=new THREE.Mesh(new THREE.TorusGeometry(.085,.014,8,28).rotateX(-Math.PI/2+.5),MT.gold);t.position.set(x,.05,.12);g.add(t);const m=new THREE.Mesh(new THREE.OctahedronGeometry(.045,1),new THREE.MeshPhongMaterial({color:c,shininess:160,specular:'#fff',envMap,combine:THREE.MixOperation,reflectivity:.4,emissive:new THREE.Color(c).multiplyScalar(.25)}));m.position.set(x,.1,.05);g.add(m);const r=new THREE.Mesh(new THREE.TorusGeometry(.035,.008,6,18),MT.gold);r.position.set(x,.045,-.2);g.add(r);const m2=new THREE.Mesh(new THREE.OctahedronGeometry(.022),m.material);m2.position.set(x,.09,-.2);g.add(m2);}return g;}
// ---------- залы музея и казино
const bone=(p,n)=>.7+.32*n.y+.1*n.x;
function rod(b,p,q,r1,r2,col,lt){const d=q.clone().sub(p),L=d.length(),g=new THREE.CylinderGeometry(r2,r1,L,10);g.translate(0,L/2,0);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));g.translate(p.x,p.y,p.z);METRO.kit.add(b,g,{col,lit:lt||bone});}
function ball(b,p,r,col,sx,sy,sz){const g=new THREE.SphereGeometry(r,12,9);g.scale(sx||1,sy||1,sz||1);g.translate(p.x,p.y,p.z);METRO.kit.add(b,g,{col,lit:bone});}
// скелет тираннозавра: морда смотрит на вход (+z)
function rex(b,cx,cz){const C='#e6d8b8',C2='#cbb98f',P=(x,y,z)=>V(cx+x,F+.35+y,cz+z),sp=new THREE.CatmullRomCurve3([P(0,1.15,-4),P(0,1.5,-2.8),P(0,1.95,-1.5),P(0,2.15,-.4),P(0,2.3,.7),P(0,2.65,1.5),P(0,3.05,1.95)]);
  for(let i=0;i<=62;i++){const t=i/62,p=sp.getPoint(t),r=.035+.075*Math.sin(Math.min(1,t*1.25)*Math.PI*.55);ball(b,p,r,C,1.1,1,1.15);if(t>.12&&t<.93)rod(b,p,p.clone().add(V(0,r+.09+.1*Math.sin(t*3),-.05)),r*.4,r*.22,C2);if(t<.5)rod(b,p,p.clone().add(V(0,-r-.1*t-.05,-.04)),r*.35,.012,C2);}
  for(let i=0;i<9;i++){const t=.57+i*.032,p=sp.getPoint(t),R=.46+.16*Math.sin(i/8*Math.PI);for(const s of [-1,1]){const cu=new THREE.CatmullRomCurve3([p,V(p.x+s*R*.75,p.y-.12,p.z+.03),V(p.x+s*R,p.y-.55,p.z+.1),V(p.x+s*R*.55,p.y-1.02,p.z+.2),V(p.x+s*.08,p.y-1.12,p.z+.26)]);METRO.kit.add(b,new THREE.TubeGeometry(cu,14,.026,6),{col:C,lit:bone});}}
  for(const s of [-1,1]){const st=s*.32,fz=s>0?.55:-.45,h=P(s*.2,1.95,-.5),k=P(st+s*.06,1.22,.12+fz*.4),a=P(st,.62,-.28+fz*.7),f=P(st,.08,.05+fz*.7);ball(b,h,.17,C,.5,1.5,2.1);rod(b,h,k,.1,.07,C);ball(b,k,.105,C);rod(b,k,a,.075,.05,C);ball(b,a,.075,C);rod(b,a,f,.06,.055,C);for(const q of [-.18,0,.18]){const e=P(st+q*1.1,.03,.05+fz*.7+.36);rod(b,f,e,.05,.03,C);rod(b,e,e.clone().add(V(q*.2,-.02,.12)),.03,.004,'#8a7650');}
    const sh=P(s*.25,1.72,1.25),el=P(s*.36,1.42,1.42),hd=P(s*.34,1.45,1.68);rod(b,sh,el,.035,.025,C);rod(b,el,hd,.025,.02,C);for(const q of [-.03,.03])rod(b,hd,hd.clone().add(V(q,-.05,.1)),.014,.003,C2);}
  // череп: верхняя часть и челюсть с зубами
  const sk=(pts,w,y,z,rx)=>{const q=new THREE.Shape();q.moveTo(...pts[0]);for(const e of pts.slice(1))q.lineTo(...e);q.closePath();const g=new THREE.ExtrudeGeometry(q,{depth:w,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});g.translate(0,0,-w/2);g.rotateY(-Math.PI/2);g.rotateX(rx||0);const p=P(0,y,z);g.translate(p.x,p.y,p.z);METRO.kit.add(b,g,{col:C,lit:bone});};
  for(const s of [-1,1]){const g0=(pts)=>{const q=new THREE.Shape(pts.map(e=>new THREE.Vector2(...e))),o1=new THREE.Path(),o2=new THREE.Path();o1.absellipse(.3,.33,.1,.13,0,7,true);o2.absellipse(.62,.26,.13,.09,0,7,true);q.holes.push(o1,o2);const g=new THREE.ExtrudeGeometry(q,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1});g.rotateY(-Math.PI/2);const p=P(s*.2+.025,2.95,1.95);g.translate(p.x,p.y,p.z);METRO.kit.add(b,g,{col:C,lit:bone});};g0([[0,.1],[.05,.5],[.3,.62],[.62,.5],[1.02,.36],[1.16,.2],[1.12,.04],[.5,.02],[.2,0]]);
    for(let i=0;i<9;i++){const z=2.45+i*.075,L=.1+.06*Math.sin(i*1.7+1);rod(b,P(s*.2,2.98,z),P(s*.19,2.98-L,z+.01),.022,.002,'#fff6de');rod(b,P(s*.17,2.62-i*.012,z-.04),P(s*.17,2.7-i*.012+L*.3,z-.03),.018,.002,'#fff6de');}
    rod(b,P(s*.2,2.86,2.02),P(s*.15,2.5,3),.06,.045,C);}
  sk([[.28,.54],[.6,.44],[1.05,.32],[1.13,.18],[1.05,.28],[.6,.38],[.3,.48]],.36,2.95,1.95);rod(b,P(-.15,2.5,3),P(.15,2.5,3),.05,.05,C);
  for(const z of [-2.2,1.05]){const y=z<0?1.62:2.1;rod(b,P(0,0,z),P(0,y,z),.02,.02,'#2b2f33');}}
function crown(){const g=new THREE.Group(),r=.17;const a=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.94,.09,32,1,true),MT.gold.clone());a.material.side=THREE.DoubleSide;g.add(a);for(const y of [-.045,.045]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.013,8,40).rotateX(Math.PI/2),MT.gold);t.position.y=y;g.add(t);}for(let i=0;i<8;i++){const q=i/8*6.283,c=new THREE.Mesh(new THREE.ConeGeometry(.035,.14,8),MT.gold);c.position.set(Math.cos(q)*r,.11,Math.sin(q)*r);g.add(c);const s=new THREE.Mesh(new THREE.SphereGeometry(.02,10,8),new THREE.MeshPhongMaterial({color:GC[i%5],shininess:160,envMap,reflectivity:.4}));s.position.set(Math.cos(q)*r,.19,Math.sin(q)*r);g.add(s);const e=s.clone();e.position.set(Math.cos(q+.39)*r*1.02,0,Math.sin(q+.39)*r*1.02);g.add(e);}return g;}
// экспонаты под стеклом
function exhibit(k){const g=new THREE.Group(),m=c=>new THREE.MeshPhongMaterial({color:c,shininess:40,specular:'#554'});if(k===0){const L=new THREE.Mesh(new THREE.LatheGeometry([[.0,0],[.09,0],[.08,.03],[.17,.16],[.19,.27],[.13,.38],[.07,.43],[.07,.5],[.1,.53]].map(p=>new THREE.Vector2(...p)),26),new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map:METRO.kit.cv(256,128,x=>{x.fillStyle='#b5562b';x.fillRect(0,0,256,128);x.fillStyle='#22130c';for(const y of [8,30,78,110])x.fillRect(0,y,256,5);for(let i=0;i<8;i++){x.fillRect(i*32+4,18,16,6);x.fillRect(i*32+14,18,6,10);x.beginPath();x.arc(i*32+16,56,8,0,7);x.fill();x.fillRect(i*32+13,60,6,16);}})}));g.add(L);for(const s of [-1,1]){const t=new THREE.Mesh(new THREE.TorusGeometry(.075,.013,8,16),m('#b5562b'));t.position.set(s*.13,.42,0);g.add(t);}}
  if(k===1){const h=new THREE.Mesh(new THREE.SphereGeometry(.17,24,16),MT.gold);h.scale.set(.85,1.25,.75);h.position.y=.27;g.add(h);for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),m('#10222e'));e.scale.set(1.4,.7,.5);e.position.set(s*.06,.31,.118);g.add(e);const w=new THREE.Mesh(new THREE.BoxGeometry(.11,.34,.05),new THREE.MeshLambertMaterial({map:METRO.kit.cv(64,64,x=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#e5b53a':'#1d4f8c';x.fillRect(0,i*8,64,8);}})}));w.position.set(s*.17,.22,-.02);w.rotation.z=s*.18;g.add(w);}const n=new THREE.Mesh(new THREE.ConeGeometry(.02,.09,6),MT.gold);n.position.set(0,.26,.14);g.add(n);const b=new THREE.Mesh(new THREE.CylinderGeometry(.018,.012,.12,8),m('#1d4f8c'));b.position.set(0,.03,.1);g.add(b);}
  if(k===2){const h=new THREE.Mesh(new THREE.SphereGeometry(.18,24,14,0,6.3,0,1.75),m('#9a7a3c'));h.scale.set(.85,1.05,1);h.position.y=.2;g.add(h);const c=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,8,24,2.6).rotateY(Math.PI/2),m('#a3151d'));c.position.set(0,.22,0);c.rotation.x=-.3;g.add(c);const v=new THREE.Mesh(new THREE.BoxGeometry(.035,.16,.02),m('#9a7a3c'));v.position.set(0,.13,.18);g.add(v);const s=new THREE.Mesh(new THREE.CylinderGeometry(.03,.09,.14,12),m('#3a2a1c'));s.position.y=.07;g.add(s);}
  if(k===3){const e=new THREE.Mesh(new THREE.SphereGeometry(.15,24,18),new THREE.MeshLambertMaterial({map:METRO.kit.cv(128,128,x=>{x.fillStyle='#c9b78e';x.fillRect(0,0,128,128);for(let i=0;i<260;i++){x.fillStyle=i%3?'rgba(90,70,40,.35)':'rgba(255,245,215,.4)';x.beginPath();x.arc(Math.random()*128,Math.random()*128,Math.random()*4+1,0,7);x.fill();}})}));e.scale.y=1.4;e.position.y=.24;g.add(e);for(let i=0;i<26;i++){const a=i/26*6.283,s=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.3,5).rotateZ(1.4),m('#a08a4c'));s.position.set(Math.cos(a)*.15,.04+(i%3)*.02,Math.sin(a)*.15);s.rotation.y=a*1.7;g.add(s);}}
  return g;}
function hallMuseum(I,q){const {b,bx,rc,pl,tx,ox,oz,S,g}=q,K=METRO.kit;bx('wd',-7.8,F,-2.9,-4.6,F+.35,5.4,1.6,'#4a3326');rc(-7.8,-2.9,-4.6,5.4);rex(b.pl,-6.2,1.2);
  for(const z of [-2.7,-.1,2.5,5.2])for(const x of [-8,-4.4]){K.add(b.st,K.cyl(.025,.9,x,F+.45,z,8),{col:'#caa24a'});}for(const x of [-8,-4.4])for(const z of [-2.7,-.1,2.5]){const cu=new THREE.QuadraticBezierCurve3(V(x,1.1,z),V(x,.8,z+1.3),V(x,1.1,z+2.65));K.add(b.pl,new THREE.TubeGeometry(cu,10,.022,6),{col:'#7a1018',lit});}
  tx('ТИРАННОЗАВР БОНЯ',1.6,.3,'#2b1c10','#ffd166',-4.55,.72,2.6,Math.PI/2);S.info=[[V(ox-3.8,0,oz+2.6),'Тираннозавр Боня. Ей 66 миллионов лет, и она до сих пор скалится']];
  I.cases=[];const T=['Древняя ваза. В ней хранили оливки','Золотая маска фараона. Весит как три пиццы','Шлем гладиатора. Гребень красили в красный','Яйцо динозавра. Просьба не высиживать'];[[4.8,.2],[8.4,.2],[4.8,4.4],[8.4,4.4]].forEach(([x,z],i)=>{bx('wd',x-.4,F,z-.4,x+.4,1.12,z+.4,1.6,'#5a3d2b');bx('pl',x-.36,1.12,z-.36,x+.36,1.14,z+.36,1,'#26323a');rc(x-.4,z-.4,x+.4,z+.4);const gl=new THREE.Mesh(new THREE.BoxGeometry(.76,.78,.76),shopGlassM);gl.position.set(ox+x,1.53,oz+z);gl.renderOrder=2;scene.add(gl);const e=exhibit(i);e.position.set(ox+x,1.15,oz+z);scene.add(e);I.cases.push({pos:V(ox+x,0,oz+z),gl,gems:e,broken:false,v:[1400,2600],n:'Экспонат'});S.info.push([V(ox+x,0,oz+z),T[i]]);});
  const pic=(x,y,z,ry,w,h,n)=>{const f=new THREE.Mesh(new THREE.BoxGeometry(w+.2,h+.2,.07),MT.gold);f.position.set(x,y,z);f.rotation.y=ry;g.add(f);pl(w,h,new THREE.MeshBasicMaterial({map:paintTex(n)}),x+Math.sin(ry)*.045,y,z+Math.cos(ry)*.045,ry);};
  [[-10.95,2.5,1.5,1.9,1.3,0],[-10.95,2.5,4.6,1.4,1.7,1],[10.95,2.5,-.6,1.9,1.3,2],[10.95,2.5,2.3,1.4,1.7,3],[10.95,2.5,5,1.9,1.3,4]].forEach(a=>pic(a[0],a[1],a[2],a[0]<0?Math.PI/2:-Math.PI/2,a[3],a[4],a[5]));}
function slotTex(i){return METRO.kit.cv(256,384,(x,w,h)=>{const c=['#d7263d','#7b2ff7','#0fa3b1','#f46036'][i%4],g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,c);g.addColorStop(1,'#160a18');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#ffd166';x.font='bold 34px sans-serif';x.textAlign='center';x.fillText(['ФЛАМИНГО','ДЖЕКПОТ','МОРЕ','УДАЧА'][i%4],w/2,52);x.fillStyle='#fff';x.fillRect(22,80,212,120);for(let k=0;k<3;k++){x.fillStyle='#fff8e6';x.fillRect(28+k*68,86,62,108);x.strokeStyle='#999';x.strokeRect(28+k*68,86,62,108);const X=59+k*68,s=(i+k)%3;if(s===0){x.fillStyle='#d7263d';x.font='bold 74px sans-serif';x.fillText('7',X,166);}else if(s===1){x.fillStyle='#c1121f';for(const q of [-11,11]){x.beginPath();x.arc(X+q,154,12,0,7);x.fill();}x.strokeStyle='#2d6a4f';x.lineWidth=4;x.beginPath();x.moveTo(X-11,144);x.lineTo(X+4,112);x.lineTo(X+11,144);x.stroke();x.lineWidth=1;}else{x.fillStyle='#f4b942';x.beginPath();x.moveTo(X,108);x.lineTo(X+22,140);x.lineTo(X,172);x.lineTo(X-22,140);x.fill();}}for(let k=0;k<5;k++){x.fillStyle=['#ffd166','#06d6a0','#ef476f','#118ab2','#fff'][k];x.beginPath();x.arc(40+k*44,246,14,0,7);x.fill();}x.fillStyle='#0c070d';x.fillRect(40,300,176,56);x.fillStyle='#e5b53a';for(let k=0;k<14;k++){x.beginPath();x.ellipse(54+k*11.5,344-(k*7)%14,9,6,0,0,7);x.fill();}});}
function hallCasino(I,q){const {b,bx,rc,pl,tx,ox,oz,S,g}=q,K=METRO.kit;I.cases=[];const slot=(x,z,ry,i)=>{const s=Math.sin(ry)||0,c=Math.cos(ry),G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=ry;const bd=K.bag();K.box(bd,-.42,F,-.36,.42,F+.85,.36,1,'#24182a',()=>.9);K.box(bd,-.42,F+.85,-.36,.42,2.35,.18,1,'#33203a',()=>1);K.box(bd,-.36,F+.85,.18,.36,F+.93,.42,1,'#c9a24a',()=>1.05);K.box(bd,.45,1.3,-.05,.5,1.36,.05,1,'#c9ced4',()=>1);K.add(bd,K.cyl(.018,.5,.5,1.6,0,8),{col:'#c9ced4',lit:()=>1});K.add(bd,new THREE.SphereGeometry(.05,12,9).translate(.5,1.87,0),{col:'#e63946',lit:()=>1.1});G.add(new THREE.Mesh(K.geo(bd),MT.pl));g.add(G);
    const scr=new THREE.Mesh(new THREE.PlaneGeometry(.78,1.17),new THREE.MeshBasicMaterial({map:slotTex(i)}));scr.position.set(ox+x+s*.2,1.75,oz+z+c*.2);scr.rotation.y=ry;scene.add(scr);const co=new THREE.Group();for(let k=0;k<9;k++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.014,14),MT.gold);m.position.set(-.2+k*.05,F+.945+(k%2)*.012,.32);co.add(m);}co.position.set(ox+x,0,oz+z);co.rotation.y=ry;scene.add(co);rc(x-.42,z-.42,x+.42,z+.42);
    I.cases.push({pos:V(ox+x+s*.5,0,oz+z+c*.5),gl:scr,gems:co,broken:false,v:[250,600],cash:1,n:'Монеты из автомата'});};
  [-1.2,.4,2,3.6,5.2].forEach((z,i)=>slot(-10.45,z,Math.PI/2,i));[.4,2,3.6].forEach((z,i)=>{slot(-6.3,z,-Math.PI/2,i+1);slot(-5.3,z,Math.PI/2,i+2);});
  // рулетка
  const felt='#17663f';bx('wd',4.2,.95,.2,8.6,1.12,2.2,1.6,'#5a2f1c');bx('pl',4.32,1.12,.32,8.48,1.135,2.08,1,felt);for(const x of [4.7,8.1])K.add(b.wd,K.cyl(.22,.7,x,F+.33,1.2,16,.34),{col:'#5a2f1c',lit});rc(4.2,.2,8.6,2.2);const nt=pl(2.6,1.3,new THREE.MeshBasicMaterial({map:K.cv(512,256,x=>{x.fillStyle=felt;x.fillRect(0,0,512,256);x.strokeStyle='#e9f5e1';x.lineWidth=3;x.font='bold 30px sans-serif';x.textAlign='center';for(let i=0;i<12;i++)for(let j=0;j<3;j++){const n=i*3+3-j;x.fillStyle=(n*7+j)%2?'#b3202c':'#16181a';x.fillRect(20+i*39,20+j*56,37,54);x.strokeRect(20+i*39,20+j*56,37,54);x.fillStyle='#fff';x.fillText(n,38+i*39,58+j*56);}x.strokeRect(20,196,234,44);x.strokeRect(254,196,234,44);x.fillText('ЧЁТ',137,230);x.fillText('НЕЧЕТ',371,230);})}),6.95,1.142,1.2);nt.rotation.set(-Math.PI/2,0,0);
  {const w=new THREE.Group();w.position.set(5.05,1.14,1.2);const r=new THREE.Mesh(new THREE.CylinderGeometry(.58,.62,.12,40),MT.wd2||(MT.wd2=woodM('#6b3a22')));r.position.y=.05;w.add(r);const d=new THREE.Mesh(new THREE.CircleGeometry(.52,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:K.cv(256,256,x=>{for(let i=0;i<37;i++){x.fillStyle=!i?'#1f9d55':i%2?'#b3202c':'#16181a';x.beginPath();x.moveTo(128,128);x.arc(128,128,126,i/37*6.283,(i+1)/37*6.283);x.fill();}x.fillStyle='#6b3a22';x.beginPath();x.arc(128,128,72,0,7);x.fill();x.fillStyle='#e0c15a';x.beginPath();x.arc(128,128,20,0,7);x.fill();})}));d.position.y=.115;w.add(d);g.add(w);S.rl=d;}
  // карточный стол
  {const s=new THREE.CylinderGeometry(1.15,1.15,.12,36,1,false,0,Math.PI);s.rotateY(Math.PI/2);s.translate(7.4,1.05,5.6);K.add(b.pl,s,{col:felt,lit});K.add(b.wd,K.cyl(.2,.7,7.4,F+.35,5.1,14,.32),{col:'#5a2f1c',lit});rc(6.25,4.5,8.55,5.7);for(let i=0;i<7;i++){const c=pl(.16,.23,new THREE.MeshBasicMaterial({map:K.cv(64,92,x=>{x.fillStyle='#fff';x.fillRect(0,0,64,92);x.fillStyle=i%2?'#b3202c':'#111';x.font='bold 34px sans-serif';x.fillText('A7KQ952'[i],10,40);x.font='26px sans-serif';x.fillText(i%2?'♥':'♠',28,78);})}),6.75+i*.21,1.118,5.2);c.rotation.set(-Math.PI/2,0,(i-3)*.12);}for(let i=0;i<4;i++)for(let k=0;k<4+i;k++)K.add(b.pl,K.cyl(.05,.016,6.9+i*.14,1.12+k*.017,4.95,14),{col:['#b3202c','#1d4f8c','#1f9d55','#16181a'][i],lit});}
  // колесо удачи: бесплатно, раз в пять минут
  {const G=new THREE.Group();G.position.set(10.86,2.35,-1.3);G.rotation.y=-Math.PI/2;const d=new THREE.Mesh(new THREE.CircleGeometry(1.15,56),new THREE.MeshBasicMaterial({map:K.cv(512,512,x=>{x.translate(256,256);for(let i=0;i<8;i++){x.fillStyle=['#ef476f','#ffd166','#06d6a0','#118ab2'][i%4];x.beginPath();x.moveTo(0,0);x.arc(0,0,254,i/8*6.283,(i+1)/8*6.283);x.fill();x.save();x.rotate((i+.5)/8*6.283);x.fillStyle='#1b1020';x.font='bold 44px sans-serif';x.textAlign='center';x.fillText(['$50','$200','$75','$100','$1000','$25','$150','$500'][i],160,16);x.restore();}x.fillStyle='#fff';x.beginPath();x.arc(0,0,34,0,7);x.fill();})}));G.add(d);const r=new THREE.Mesh(new THREE.TorusGeometry(1.2,.07,10,60),MT.gold);G.add(r);for(let i=0;i<16;i++){const a=i/16*6.283,l=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),MT.lp);l.position.set(Math.cos(a)*1.2,Math.sin(a)*1.2,.07);G.add(l);}const ar=new THREE.Mesh(new THREE.ConeGeometry(.1,.26,4).rotateX(Math.PI),new THREE.MeshBasicMaterial({color:'#ffffff'}));ar.position.set(0,1.2,.1);G.add(ar);g.add(G);S.wh={m:d,p:V(ox+9.4,0,oz-1.3),a:0,w:0,on:0,cool:0};tx('КОЛЕСО УДАЧИ',2.2,.4,'#2a0d24','#ffd166',10.9,3.85,-1.3,-Math.PI/2);tx('БЕСПЛАТНО',1.3,.26,'#2a0d24','#fff',10.9,.95,-1.3,-Math.PI/2);}}
const PRZ=[50,200,75,100,1000,25,150,500];
function spinUpd(S){const W=S.wh;if(!W)return;if(S.rl)S.rl.rotation.y+=dt*.5;if(!W.on)return;const a0=W.a;W.a+=W.w*dt;W.w-=dt*(1.1+W.w*.16);if((a0/.7854|0)!==(W.a/.7854|0))beep(900,.03,'square',.03);if(W.w<=0){W.on=0;const k=((Math.PI/2-W.a)%6.2832+6.2832)%6.2832/.7854|0;const v=PRZ[k];give(v);sfx.cash();toast(`Колесо удачи: +$${v}!`);}W.m.rotation.z=W.a;}
// ---------- охрана внутри: ходит по маршруту и смотрит вперёд
const PATH=[[-9.6,-6],[-9.6,-11.9],[-6.8,-11.9],[-6.8,-12.9],[-6.8,-11.9],[-9.6,-11.9],[-9.6,-24.6],[-9.6,-16]];
function guardIn(I){const S=I.sec;S.guards=S.guards.filter(p=>people.includes(p));if(S.guards.length)return;const p=addPerson('enemy',BGUARD,S.ox-9.6,S.oz-11.9);p.hp=p.max=70;p.dmg=5;p.aggroR=.01;p.guard=true;p.keep=true;p.pi=1;p.wt=0;S.guards.push(p);p.prankFn=q=>{const P=q.g.position;q.g.userData.gun.visible=false;if(q.aggro){q.prankFn=null;alarm(I,'Охранник поднял тревогу!');return;}
    if(q.look>now){face(q,ppos.x,ppos.z);animHuman(q.g,0,q.t,false,false);return;}if(q.wt>0){q.wt-=dt;animHuman(q.g,0,q.t,false,false);return;}const w=PATH[q.pi],d=moveTo(q,S.ox+w[0],S.oz+w[1],1.35);animHuman(q.g,q.spd,q.t,false,false);if(d<.3){q.pi=(q.pi+1)%PATH.length;if(q.pi===4||q.pi===7||q.pi===1)q.wt=rnd(1.5,3.5);}};}
const cone=(P,a,r,w)=>{const dx=ppos.x-P.x,dz=ppos.z-P.z,d=Math.hypot(dx,dz);return d<r&&Math.abs(wrapA(Math.atan2(dx,dz)-a))<w&&los(P,ppos);};
function alarm(I,t){const S=I.sec;if(S.al)return;S.al=now;S.sus=0;I.alarmM.material.color.set('#ff2030');if(t)toast(t);alarmBell(SP[I.id].door);if(RB&&!RB.done)RB.alarmed=true;for(const p of [...S.guards,...(I.guards||[])])if(!p.ko){p.aggro=true;p.prankFn=null;}report(S.plan==='loud'?3:2,SP[I.id].door.clone(),null,++crimeSeq);if(S.lat!=='loud')setTimeout(()=>bark('guard',pick(['Тревога! Бляха, нас грабят!','Эй! Стой, падла!'])),500);}
function reset(I){const S=I.sec;S.al=S.card=S.grille=S.v=S.vs=S.sus=S.loop=S.drill=S.plan=S.forced=0;S.left=0;S.dr=null;if(S.drM){scene.remove(S.drM);S.drM=null;}for(const L of S.loot){L.n=L.n0;for(const m of L.ms)m.visible=true;}S.cardM.visible=true;I.pcBroken=false;I.alarmOff=false;I.pcM.material.color.set('#fff');I.pcObj.rotation.z=0;I.alarmM.material.color.set('#550000');for(const c of S.cams){c.m.userData.broken=false;c.m.rotation.z=0;}for(const p of S.guards)removePerson(p);S.guards=[];I.hot=0;}
// ---------- сумка с добычей
const CAP=60,LT={cash:{v:[600,900],w:4,t:.5,n:'пачка денег'},gold:{v:[1600,2100],w:10,t:.9,n:'слитки золота'},gems:{v:[1100,1700],w:2,t:.7,n:'украшения'},paint:{v:[2200,3600],w:8,t:1.1,n:'картина'},star:{v:[9000,9000],w:3,t:2.2,n:'алмаз «Звезда Венис-Бич»'},box:{v:[500,3200],w:3,t:2.6,n:'ячейка'}};
function bagOn(){if(bagM)return;const g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:'#2f3438'}),s=new THREE.MeshLambertMaterial({color:'#8a6a3a'});const a=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.5,18).rotateZ(Math.PI/2),m);g.add(a);for(const x of [-.25,.25]){const e=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10).scale(.35,1,1),m);e.position.x=x;g.add(e);}for(const x of [-.13,.13]){const r=new THREE.Mesh(new THREE.TorusGeometry(.174,.014,6,26).rotateY(Math.PI/2),s);r.position.x=x;g.add(r);}g.traverse(o=>{o.castShadow=true;});g.position.set(0,.12,-.27);g.rotation.z=.25;player.g.userData.torso.add(g);bagM=g;}
function bagOff(){bag=null;if(bagM){bagM.parent&&bagM.parent.remove(bagM);bagM=null;}}
const slow=()=>bag?1-.42*Math.min(1,bag.w/CAP):1;
function tell(t,p,d){robTell(t,p);tellT=now+(d||.4);}
function take(I,L){const T=LT[L.kind];if(bag&&bag.w+T.w>CAP){if(now>(I.fullT||0)){I.fullT=now+3;toast('Сумка полная! Больше не унести');}return;}if(!bag){bag={v:0,w:0,id:I.id};bagOn();}const v=Math.round(rnd(T.v[0],T.v[1])/50)*50;bag.v+=v;bag.w+=T.w;bag.id=I.id;L.n--;L.ms[L.n].visible=false;sfx.cash();toast(`${L.kind==='star'&&CFG[I.id].t==='museum'?'Золотая корона':T.n}: +$${v}`);bagM.scale.setScalar(.75+.45*bag.w/CAP);I.sec.hp=1;}
function updBag(){if(!bag)return;if(busyRespawn){bagOff();toast('Полиция забрала сумку');return;}if(bag.hold)return;const I=INT[bag.id];if(player.inside!==bag.id&&!W.level&&d2(ppos,I.o)>110){const v=bag.v;bagOff();give(v);save.stats.rob++;sfx.cash();big('Ушёл с добычей!',`+$${v}`,3);radioNews(RADL[I.id]?I.id:'rob');}}
// ---------- замок хранилища: стрелка бегает по кругу, жми в зелёном секторе
function openDial(I,star){if(dial)return;const n=star?3:4;dial={I,star,k:0,n,a:0,w:2,miss:0,z:rnd(0,6.28),h:.42,f:0};if(!dcv){dcv=document.createElement('canvas');dcv.width=dcv.height=360;dcv.style.cssText='position:fixed;left:50%;top:47%;width:min(210px,46vh);height:min(210px,46vh);transform:translate(-50%,-50%);z-index:7;touch-action:none;cursor:pointer';document.body.append(dcv);dcv.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dialHit();});}dcv.style.display='';}
function closeDial(){dial=null;if(dcv)dcv.style.display='none';}
function dialHit(){const D=dial;if(D&&D.star&&D.k===D.n-1&&D.f<=now&&Math.abs(wrapA(D.a-D.z))<D.h){const I=D.I;closeDial();const L=D.star;take(I,L);if(!L.n)toast('Подменил! Теперь там лежит подделка');return;}if(!D||D.f>now)return;D.f=now+.25;if(Math.abs(wrapA(D.a-D.z))<D.h){D.k++;D.ok=now;beep(1200+D.k*160,.08,'triangle',.08);noise(.05,900,.2);if(D.k>=D.n){const S=D.I.sec;closeDial();S.vs=1;S.vt=now;sfx.ok();toast('Замок открыт!');return;}D.w=-Math.sign(D.w)*(2+D.k*.45);D.h=.42-D.k*.055;D.z=D.a+Math.PI*rnd(.6,1.4);}else{D.miss++;D.bad=now;beep(180,.2,'sawtooth',.06);if(D.miss>=3){const I=D.I;closeDial();if(!I.sec.al&&(!I.alarmOff||D.star))alarm(I,D.star?'Подставка с датчиком! Тревога!':'Замок поднял тревогу!');else{toast('Замок сбился. Попробуй ещё раз');}}}}
function drawDial(){const D=dial,x=dcv.getContext('2d');x.clearRect(0,0,360,360);x.save();x.translate(180,180);if(D.bad&&now-D.bad<.25)x.translate(rnd(-5,5),rnd(-5,5));const g=x.createRadialGradient(-40,-50,20,0,0,176);g.addColorStop(0,'#5a6168');g.addColorStop(1,'#15181b');x.fillStyle=g;x.beginPath();x.arc(0,0,172,0,7);x.fill();x.lineWidth=5;x.strokeStyle='#d8b04a';x.stroke();const P=a=>-Math.PI/2+a;x.lineWidth=30;x.strokeStyle='#2ecc71';x.beginPath();x.arc(0,0,138,P(D.z-D.h),P(D.z+D.h));x.stroke();x.strokeStyle='#e8ebee';for(let i=0;i<60;i++){const a=i/60*6.283;x.lineWidth=i%5?2:4;x.beginPath();x.moveTo(Math.cos(a)*(i%5?146:138),Math.sin(a)*(i%5?146:138));x.lineTo(Math.cos(a)*156,Math.sin(a)*156);x.stroke();}
  x.save();x.rotate(D.a);x.fillStyle='#ff5a3c';x.beginPath();x.moveTo(0,-156);x.lineTo(9,-20);x.lineTo(-9,-20);x.fill();x.restore();x.fillStyle='#d8b04a';x.beginPath();x.arc(0,0,58,0,7);x.fill();x.fillStyle='#15181b';x.beginPath();x.arc(0,0,48,0,7);x.fill();for(let i=0;i<D.n;i++){x.fillStyle=i<D.k?'#2ecc71':'#4a5056';x.beginPath();x.arc(-27+i*18,-10,7,0,7);x.fill();}for(let i=0;i<3;i++){x.fillStyle=i<D.miss?'#ff4040':'#4a5056';x.fillRect(-21+i*16,10,10,10);}x.restore();}
// ---------- каждый кадр внутри
function upd(){for(const I of ALL){const S=I.sec,far=d2(ppos,I.o),vis=far<230;S.g.visible=vis;if(!vis){if(S.al||S.v||S.card&&!S.plan||S.left)if(!S.plan&&(!S.left||now>S.left)){if(!S.left)S.left=now+150;else reset(I);}continue;}
    const inn=player.inside===I.id,lx=ppos.x-S.ox,lz=ppos.z-S.oz;S.g.children.forEach(o=>{if(!o.userData.ex)o.visible=far<48&&(o!==S.cardM||!S.card);});for(const L of S.loot)L.ms.forEach((m,i)=>m.visible=far<48&&S.v>.2&&i<L.n);for(const c of S.cams)c.m.visible=far<48;if(I.cases)for(const c of I.cases){c.gems.visible=far<48;}
    S.blob.visible=inn;if(inn)S.blob.position.set(ppos.x,F+.012,ppos.z);if(far<60&&far>22&&!S.al&&!S.v)guardIn(I);
    for(const d of S.doors){const L=d.lock();if(L!==d.lk){d.lk=L;if(!L&&d2(ppos,d)<3&&d!==S.in2)beep(1500,.08,'square',.05);}d.rc.dead=!L;}for(const l of S.rd)l.material.color.set(S.card?'#30ff60':'#ff3030');const ok=!S.in2.lk;S.lampA.material.color.set(ok?'#22c55e':'#ff3030');S.lampB.material.color.set(ok?'#22c55e':'#ff3030');
    // камеры
    const cam0=I.pcBroken||S.loop>now;let hit=0;for(const c of S.cams){const br=c.m.userData.broken,off=br||cam0;c.t+=dt;if(!off){c.m.rotation.y=c.a+Math.sin(c.t*.7)*c.sw;}c.ld.material.color.set(off?'#333':(now*3|0)%2?'#ff2030':'#600');c.cn.visible=!c.hall&&!off&&far<48;if(inn&&!off&&!c.hall&&!S.al&&cone(c.m.position,c.m.rotation.y,5.8,.24))hit=Math.max(hit,1.3);}
    // лазеры
    S.las.forEach((l,i)=>{const on=!I.alarmOff&&!S.al&&((now+i*1.05)%3.1)<1.75;l.g.visible=on&&far<48;l.on=on;if(on&&inn&&Math.abs(lx-l.x)<.28&&lz<-14.4&&lz>-18.5)alarm(I,'Лазер сработал!');});
    // решётка
    S.gA=(S.gA||0)+((S.grille?1:0)-(S.gA||0))*Math.min(1,dt*2.4);S.gm.position.z=-16.5+S.gA*1.72;S.gr.dead=S.gA>.7;S.gbM.material.color.set(S.grille?'#22c55e':'#ffb020');
    // дверь хранилища
    if(S.vs===1){const t=now-S.vt;S.vw.rotation.z=-Math.min(t,1.8)*4.2;S.vb.scale.setScalar(1-.12*clamp((t-1.2)/.8,0,1));if(t<1.8&&Math.random()<dt*8)noise(.03,1400,.08);if(t>2){const k=clamp((t-2)/2.6,0,1),e=k*k*(3-2*k);S.v=k;S.vd.rotation.y=e*1.95;if(!S.vh){S.vh=1;noise(1.6,130,.3);}if(k>=1){S.vs=2;S.vh=0;}}}else if(!S.v){S.vd.rotation.y=0;S.vw.rotation.z=0;}S.vr.dead=S.v>.55;
    if(S.star)S.star.rotation.y+=dt*.8;if(far<48)spinUpd(S);
    if(!inn||!OW()||cut.active){S.sus=Math.max(0,S.sus-dt);if(dial&&dial.I===I)closeDial();continue;}
    const staff=lz<-4.15||lx<-8.5&&lz<-3.9;for(const p of S.guards)if(!p.ko&&!p.aggro&&!S.al&&staff&&d2(p.g.position,ppos)<8){if(cone(p.g.position,p.g.rotation.y,7,.75)||d2(p.g.position,ppos)<1.1&&(player.aSpd||0)>4.5){hit=Math.max(hit,1.5);p.look=now+.7;}}
    if(!S.al&&staff&&!I.clerk.ko&&!(RB&&RB.id===I.id)&&lz>-8.4&&lx>-8.2)hit=Math.max(hit,.6);
    if(!S.al&&player.shotT&&now-player.shotT<.2&&player.cur!=='fists')alarm(I,'Выстрел услышали! Тревога!');
    S.sus=clamp(S.sus+(hit?hit:-.55)*dt,0,1);if(S.sus>=1)alarm(I,'Тебя заметили! Тревога!');else if(hit)tell('Тебя замечают! Спрячься',S.sus);
    if(S.al&&!I.alarmOff&&!S.fT){S.fT=now+8;}if(S.al&&S.fT&&now>S.fT&&!S.forced&&near(S.d1,2)&&holdF()){S.fk=(S.fk||0)+dt;tell('Ломаешь дверь…',S.fk/3);if(Math.random()<dt*6)noise(.06,500,.2);if(S.fk>3){S.forced=1;S.fk=0;toast('Дверь выломана');}}
    if(tellT&&now>tellT){tellT=0;if(!RB)robHud().classList.add('hide');}}
  updBag();if(dial){const S=dial.I.sec;if(d2(ppos,dial.star?dial.star.p:S.vp)>2.2||S.v&&!dial.star||player.aiming&&player.cur!=='fists')closeDial();else{dial.a+=dial.w*dt;drawDial();}}}
const near=(p,r)=>d2(ppos,p)<r;let f0=false;
// удерживаем/нажимаем F внутри: возвращает true, если что-то делаем
function act(I){const S=I.sec,F1=holdF(),dn=F1&&!f0;f0=F1;if(!OW()||cut.active||mission&&(!mission.sec||mission.scout))return false;
  if(!I.alarmOff&&near(I.alarm,1.8)&&F1){I.alarmT=(I.alarmT||0)+dt;tell('Отключаешь сигнализацию…',I.alarmT/2.2);if(I.alarmT>=2.2){I.alarmOff=true;I.alarmT=0;I.alarmM.material.color.set('#113311');sfx.ok();toast('Сигнализация отключена, лазеры погасли');}return true;}
  if(mission&&S.plan==='loud'&&!S.card&&robAimed(I)){clerkCard(I);tell('Кассир ищет карту доступа…',S.ct/7);}
  if(dial&&dn){dialHit();return true;}
  if(dn&&!RB&&!S.al){const W=S.wh;if(W&&near(W.p,1.7)&&!W.on){if(now<W.cool)toast('Колесо отдыхает. Приходи через '+Math.ceil((W.cool-now)/60)+' мин');else{W.on=1;W.w=rnd(7,12);W.cool=now+300;}return true;}}
  for(const p of S.guards)if(!p.ko&&!p.aggro&&near(p.g.position,1.35)&&Math.abs(wrapA(Math.atan2(ppos.x-p.g.position.x,ppos.z-p.g.position.z)-p.g.rotation.y))>1.7&&dn){p.prankFn=null;damage(p,999,false);sfx.punch();toast('Охранник убран. Его карта у тебя');S.card=1;return true;}
  if(!S.card&&near(S.cardP,1.6)&&F1){S.card=1;S.cardM.visible=false;sfx.ok();toast('Карта доступа у тебя!');return true;}
  if(!S.card&&dn)for(const p of [...S.guards,...(I.guards||[])])if(p.ko&&near(p.g.position,1.8)){S.card=1;sfx.ok();toast('Карта охранника у тебя!');return true;}
  if(!S.card&&dn&&(near(S.d1,1.6)&&!S.forced||near(S.db,1.8))){beep(300,.15,'square',.05);toast('Нужна карта доступа');return true;}
  if(!S.grille&&near(S.gb,1.4)){if(F1){S.grille=1;sfx.ok();noise(.8,300,.15);toast('Решётка открыта');}return F1;}
  if(near(S.vp,1.9)&&!S.v&&!S.vs){if(S.drill){if(!S.dr){if(F1){S.pT=(S.pT||0)+dt;tell('Ставишь дрель…',S.pT/1.5);if(S.pT>1.5){S.pT=0;S.dr={t:0,j:0,nj:rnd(9,15)};drillOn(I);}}else S.pT=0;}else if(S.dr.j&&F1){S.dr.fx=(S.dr.fx||0)+dt;tell('Чинишь дрель…',S.dr.fx/1.4);if(S.dr.fx>1.4){S.dr.j=0;S.dr.fx=0;S.dr.nj=S.dr.t+rnd(10,16);}}return F1;}if(dn&&!dial){openDial(I);return true;}return false;}
  if(S.v>.6)for(const L of S.loot){if(!L.n||!near(L.p,L.kind==='box'?1.5:1.75))continue;if(L.kind==='star'&&!S.al){if(dn&&!dial)openDial(I,L);return F1;}if(F1){L.t+=dt;const T=LT[L.kind];tell(L.kind==='box'?'Вскрываешь ячейку…':'Складываешь в сумку…',L.t/T.t);if(L.kind==='box'&&Math.random()<dt*7)noise(.04,1100,.12);if(L.t>=T.t){L.t=0;take(I,L);}return true;}L.t=0;}
  return false;}
function drillOn(I){const S=I.sec,g=new THREE.Group(),m=M('#e0762a'),d=M('#2b3036');const a=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.5),m),q=new THREE.Mesh(new THREE.CylinderGeometry(.05,.03,.35,10).rotateX(Math.PI/2),d);q.position.z=-.4;const l=new THREE.Mesh(new THREE.BoxGeometry(.06,1.4,.06),d);l.position.set(0,-.7,.1);g.add(a,q,l);g.position.set(S.ox+3.65,1.62,S.oz-17.6);scene.add(g);S.drM=g;S.bit=q;toast('Дрель работает. Защищайся!');}
function updDrill(){for(const I of ALL){const S=I.sec,D=S.dr;if(!D||S.v||S.vs)continue;if(D.j){if(now>(D.mT||0)){D.mT=now+6;toast('Дрель заклинило! Почини её');}continue;}D.t+=dt;S.bit.rotation.z+=dt*30;const v=clamp(1-d2(ppos,S.vp)/40,0,1);if(now>(D.sT||0)){D.sT=now+.16;noise(.17,1700,.05*v);if(v>.5)sparks(S.ox+3.65,1.6,S.oz-18.1,2);}if(D.t>D.nj)D.j=1;if(!(tellT>now))tell('Дрель сверлит дверь',D.t/42,.3);if(D.t>=42){S.vs=1;S.vt=now;scene.remove(S.drM);S.drM=null;toast('Дверь вскрыта!');}}}
function prompt(I){const S=I.sec;if(!RB&&!S.al&&S.wh&&near(S.wh.p,1.7)&&!S.wh.on)return 'F — крутить колесо удачи';if(!OW()||mission&&(!mission.sec||mission.scout))return mission?'':null;if(!I.alarmOff&&near(I.alarm,1.8))return 'Держи F — отключить сигнализацию';for(const p of S.guards)if(!p.ko&&!p.aggro&&near(p.g.position,1.5)&&Math.abs(wrapA(Math.atan2(ppos.x-p.g.position.x,ppos.z-p.g.position.z)-p.g.rotation.y))>1.7)return 'F — тихо убрать охранника';if(!S.card){if(near(S.cardP,1.6))return 'F — взять карту доступа';for(const p of [...S.guards,...(I.guards||[])])if(p.ko&&near(p.g.position,1.8))return 'F — забрать карту охранника';if(near(S.d1,1.7)&&!S.forced)return S.al?'Держи F — выломать дверь':'Закрыто. Нужна карта доступа';}if(!S.grille&&near(S.gb,1.4))return 'F — открыть решётку';if(near(S.vp,1.9)&&!S.v&&!S.vs)return dial?'F — жми, когда стрелка в зелёном':S.drill?(S.dr?(S.dr.j?'Держи F — починить дрель':''):'Держи F — поставить дрель'):'F — крутить замок';if(S.v>.6)for(const L of S.loot)if(L.n&&near(L.p,L.kind==='box'?1.5:1.75))return L.kind==='star'&&!S.al?(dial?'F — жми, когда стрелка в зелёном':'F — подменить на подделку'):'Держи F — '+(L.kind==='box'?'вскрыть ячейку':LT[L.kind].n);if(!bag&&I.cases){const c=I.cases.find(c=>!c.broken&&near(c.pos,1.9)),q=S.info&&S.info.find(q=>near(q[0],1.9));if(q&&(!c||q[0].distanceTo(c.pos)<.1))S.inf=q[1];if(c)return 'Держи F — '+(c.cash?'разбить автомат':'разбить витрину')+(q?' · '+q[1]:'');if(q)return q[1];}if(bag&&S.v>.6&&ppos.z<S.oz-18.6)return `Сумка: ${bag.w} из ${CAP} кг · $${bag.v}`;return null;}
// кассира долго держат на прицеле: отдаёт карту
function clerkCard(I){const S=I.sec;if(S.card)return;S.ct=(S.ct||0)+dt;if(S.ct>7){S.card=1;S.ct=0;bark('cashier','Ладно, ладно! Вот карта от служебной двери!');toast('Карта доступа у тебя!');}}
function camClamp(cp,I){const S=I.sec,lz=ppos.z-S.oz;cp.x=clamp(cp.x,S.ox-10.75,S.ox+10.75);cp.z=clamp(cp.z,S.oz-26.2,S.oz+8);cp.y=Math.min(cp.y,lz<-8.5||ppos.x-S.ox<-8.3&&lz<-4||cp.z-S.oz<-8.5?3.35:5.1);}
// чёрный ход снаружи: приложить карту
const nearB=()=>{if(player.inside||player.car||!OW())return null;for(const I of ALL){const S=I.sec;if(Math.abs(ppos.x-S.ox+9.6)<1.6&&ppos.z<S.oz-26.9&&ppos.z>S.oz-29.4)return I;}return null;};
const outPrompt=()=>{const I=nearB();return I?(I.sec.card||I.sec.al&&I.sec.forced?'':'Чёрный ход закрыт. Нужна карта доступа'):null;};
function out(){const I=nearB(),F1=holdF();if(I&&F1&&!f0&&!I.sec.card&&!FOLK.prompt()){beep(300,.15,'square',.05);toast('Нужна карта доступа');}if(!player.inside)f0=F1;}
return {is,build,upd,act,prompt,out,outPrompt,updDrill,clerkCard,camClamp,slow,alarm,reset,ALL,get bag(){return bag;},set bag(v){bag=v;},bagOff,openDial,dialHit,get dial(){return dial;}};})();

// ===== автосалон «Колесо Фортуны» в Венис-Бич: своя машина навсегда =====
const DEAL=(()=>{const V=(x,y,z)=>new V3(x,y,z),CX=781,CZ=256,Y=.17,CAT=[
 {id:'scooter',n:'Скутер «Пчёлка»',t:'scooter',p:900,d:'Маленький и юркий'},{id:'compact',n:'«Кроха»',t:'sedan',k:'compact',p:3500,d:'Первая машина, недорого'},{id:'jawa',n:'Мотоцикл «Оса»',t:'moto',k:'jawa',p:4800,d:'Быстрый разгон, можно на заднем колесе'},{id:'sedan10',n:'«Волна»',t:'sedan',k:'sedan10',p:6000,d:'Удобный седан'},{id:'pick90',n:'Пикап «Трудяга»',t:'pickup',k:'pick90',p:7000,d:'Крепкий и тяжёлый'},{id:'suv',n:'«Медведь»',t:'sedan',k:'suv',p:11000,d:'Большой внедорожник'},{id:'hatch',n:'«Шустрик»',t:'sport',k:'hatch',p:15000,d:'Городская ракета'},{id:'muscle',n:'«Гром»',t:'sport',k:'muscle',p:24000,d:'Мощный мотор'},{id:'proto',n:'«Комета»',t:'sport',k:'proto',p:48000,d:'Самая быстрая в городе'}];
let G=null,show=[],desk=V(CX-4.5,0,CZ);const own=()=>save.cars||(save.cars=[]);
function build(){if(!LAX||!RC)return;G=new THREE.Group();G.position.set(CX,0,CZ);scene.add(G);const K=METRO.kit,b={c:K.bag(),w:K.bag(),f:K.bag(),m:K.bag(),g:K.bag(),l:K.bag()},bx=(k,x0,y0,z0,x1,y1,z1,c,us)=>K.box(b[k],x0,y0,z0,x1,y1,z1,us||2,c),W='#f2f1ee',D='#23262c',A='#e4572e';
 // площадка и дом: стекло смотрит на улицу (+x)
 bx('f',-17,.02,-19,20.5,Y-.012,19,'#55534f',4);bx('f',-14,Y-.012,-13,4,Y,13,'#8c8983',2);
 bx('w',-14.4,0,-13.4,-14,5.4,13.4,W);bx('w',-14,0,-13.4,4,5.4,-13,W);bx('w',-14,0,13,4,5.4,13.4,W);bx('m',-15,5.4,-14,6.2,5.95,14,D);bx('m',5.9,5.02,-14,6.25,6.9,14,A);bx('c',-14,5.3,-13,4,5.4,13,'#cfcecb');
 for(const [z0,z1] of [[-13,-2.6],[2.6,13]]){bx('g',3.96,Y,z0,4,4.9,z1,'#fff');for(let z=z0;z<=z1+.01;z+=(z1-z0)/4)bx('m',3.9,Y,z-.05,4.08,5,z+.05,D);bx('m',3.9,Y,z0,4.08,Y+.14,z1,D);addRect(CX+3.85,CZ+z0,CX+4.1,CZ+z1);}bx('m',3.9,4.86,-13,4.08,5.05,13,D);bx('m',3.9,3.1,-2.6,4.08,3.24,2.6,D);bx('g',3.96,3.24,-2.6,4,4.9,2.6,'#fff');
 addRect(CX-14.4,CZ-13.4,CX-14,CZ+13.4);addRect(CX-14,CZ-13.4,CX+4,CZ-13);addRect(CX-14,CZ+13,CX+4,CZ+13.4);
 bx('w',-13.98,Y,-13,-13.9,1.1,13,A);for(let x=-11;x<4;x+=4.4)for(let z=-10;z<=10;z+=5)bx('l',x-1.3,5.24,z-.14,x+1.3,5.3,z+.14,'#fffaf0');
 // стойка продавца
 bx('m',-9.2,Y,-2,-8.3,1.16,2,D);bx('w',-9.35,1.16,-2.1,-8.2,1.22,2.1,'#d9b98a');bx('m',-8.95,1.22,-.9,-8.88,1.66,-.3,'#111');addRect(CX-9.35,CZ-2.1,CX-8.2,CZ+2.1);for(const s of [-1,1]){bx('m',-12.9,Y,s*8.5-1,-12.1,.6,s*8.5+1,'#5b6470');bx('m',-13.2,Y,s*8.5-1,-12.8,1.05,s*8.5+1,'#5b6470');addRect(CX-13.2,CZ+s*8.5-1,CX-12.1,CZ+s*8.5+1);}
 // круглые подиумы
 for(const [x,z] of [[-2.5,-8.3],[-2.5,8.3]]){K.add(b.w,new THREE.CylinderGeometry(3.1,3.2,.14,48).translate(x,Y+.07,z),{col:'#9a9893'});K.add(b.l,new THREE.TorusGeometry(3.12,.025,6,60).rotateX(Math.PI/2).translate(x,Y+.12,z),{});}
 const std=o=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.7,metalness:0,envMapIntensity:.6},o)),MM={w:std({roughness:.85,emissive:'#4a4845'}),f:std({roughness:.38,envMapIntensity:.9}),m:std({roughness:.4,metalness:.3}),g:shopGlassM,l:new THREE.MeshBasicMaterial({color:'#fffaf0'}),c:new THREE.MeshBasicMaterial({vertexColors:true})};
 for(const k in b){const m=new THREE.Mesh(K.geo(b[k]),MM[k]);m.castShadow=k==='w'||k==='m';m.receiveShadow=k!=='l';if(k==='g')m.renderOrder=2;G.add(m);}
 const sg=(t,w,h,bg,fg,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:K.cv(1024,Math.round(1024*h/w),(q,cw,ch)=>{if(bg){q.fillStyle=bg;q.fillRect(0,0,cw,ch);}q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle';let f=ch*.72;do{q.font=`bold ${f}px "Russo One",Rubik,sans-serif`;f-=2;}while(q.measureText(t).width>cw*.94);q.fillText(t,cw/2,ch*.54);})}));m.position.set(x,y,z);m.rotation.y=ry;G.add(m);return m;};
 sg('КОЛЕСО ФОРТУНЫ',13,1.35,A.replace('',''),'#fff',6.27,5.98,0,Math.PI/2);sg('АВТОСАЛОН',6,.8,W,D,-13.98,3.5,0,Math.PI/2);
 // машины на показ
 const put=(id,ci,x,z,h,y)=>{const C=CAT.find(c=>c.id===id),g=makeCarMesh(C.t,CARCOL[ci][0],C.k);g.position.set(CX+x,y,CZ+z);g.rotation.y=h;scene.add(g);const w=Math.abs(Math.sin(h))>.7;if(C.T!=='x')solidBox(CX+x,CZ+z,C.t==='scooter'||C.t==='moto'?1.4:w?4.5:3.4,C.t==='scooter'||C.t==='moto'?1.4:w?2.2:3.4);const o={g,ci};show.push(o);const t=METRO.kit.cv(512,200,q=>{q.fillStyle='#fff';q.fillRect(0,0,512,200);q.fillStyle=A;q.fillRect(0,0,512,14);q.fillStyle='#1b1d22';q.textAlign='center';q.font='bold 58px Rubik,sans-serif';q.fillText(C.n.replace(/^.*«|».*$/g,''),256,88);q.fillStyle=A;q.font='bold 72px Rubik,sans-serif';q.fillText('$'+C.p.toLocaleString('ru-RU'),256,168);});const sx=x>5?x+2.9:x+3.5,s=new THREE.Mesh(new THREE.PlaneGeometry(.95,.37),new THREE.MeshBasicMaterial({map:t}));s.position.set(sx,1.05,z+(x>5?1.35:0));s.rotation.set(-.2,Math.PI/2,0,'YXZ');G.add(s);const st=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.9,8),MM.m);st.geometry.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(st.geometry.attributes.position.count*3).fill(.4),3));st.position.set(sx-.02,.55,z+(x>5?1.35:0));G.add(st);return o;};
 put('proto',7,-2.5,-8.3,.7,Y+.14).spin=1;put('muscle',0,-2.5,8.3,-.6,Y+.14).spin=1;put('jawa',5,-6.5,-4.6,.9,Y);put('scooter',1,-6.5,4.6,.6,Y);
 [['compact',2],['sedan10',1],['suv',3],['hatch',0],['pick90',4]].forEach(([id,c],i)=>put(id,c,11.5,-15+i*3.4+(i>1?9.2:0)-(i>1?0:0),Math.PI/2,Y));
 // флажки и фонари двора
 const col=['#e4572e','#ffd166','#2a9d8f','#3a86ff'],P=[],Cc=[],c3=new THREE.Color();for(const s of [-1,1]){const z0=s*3.4,z1=s*18.6;for(const z of [z0,z1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,4.6,10),std({vertexColors:false,color:'#c9ced4',metalness:.5}));p.position.set(18.6,2.3,z);p.castShadow=true;G.add(p);solidBox(CX+18.6,CZ+z,.2,.2);}for(let i=0;i<18;i++){const t=i/18,t2=(i+.7)/18,y=q=>4.5-1.6*q*(1-q)*2,za=z0+(z1-z0)*t,zb=z0+(z1-z0)*t2,zm=(za+zb)/2;P.push(18.6,y(t),za,18.6,y(t2),zb,18.6,y((t+t2)/2)-.42,zm);c3.set(col[i%4]);for(let q=0;q<3;q++)Cc.push(c3.r,c3.g,c3.b);}}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));fg.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));fg.computeVertexNormals();G.add(new THREE.Mesh(fg,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
}
function staff(){const s=addPerson('folk',{m:'suit',shirt:'#1d3557',skin:'#cf9468',hair:'#111',hs:1},CX-10.2,CZ);s.keep=true;s.folk={k:'sell',safe:1};s.fn=p=>{p.g.visible=G.visible;p.g.position.set(CX-10.2,Y,CZ);if(d2(ppos,p.g.position)<14)p.g.rotation.y+=wrapA(Math.atan2(ppos.x-p.g.position.x,ppos.z-p.g.position.z)-p.g.rotation.y)*Math.min(1,dt*3);else p.g.rotation.y=Math.PI/2;p.spd=0;animHuman(p.g,0,p.t,false,(p.tkT||0)>now);};seller=s;}
let seller=null,hiT=0;
function upd(){if(!G)return;const d=Math.hypot(ppos.x-CX,ppos.z-CZ),v=d<260;G.visible=v;if(v&&!people.includes(seller))staff();for(const o of show){o.g.visible=v;if(v){RC.lod(o);if(o.spin&&d<45)o.g.rotation.y+=dt*.25;}}if(d<11&&ppos.x<CX+3.5&&now>hiT&&OW()&&!player.car&&!cut.active){hiT=now+90;bark('sell','Добро пожаловать! Выбирай любую, прокатишься с ветерком!');seller.tkT=now+4;}}
const near=()=>G&&d2(ppos,V(CX-7.3,0,CZ))<2.6;
function open(){openPanel('Автосалон «Колесо Фортуны»',`У тебя $${player.money}. Купленная машина твоя навсегда: её можно вызвать из паузы, кнопка «Мои машины».`,[...CAT.map(c=>{const h=own().some(o=>o.id===c.id);return {label:c.n,sub:`${c.d} · скорость ${Math.round(CT[c.t].max*4.6)} км/ч`,btn:h?'Куплена':'$'+c.p.toLocaleString('ru-RU'),dis:h||player.money<c.p,act:()=>paint(c)};}),{label:'Мои машины',sub:own().length?'Вызвать одну из них сюда':'Пока пусто',btn:'Открыть',dis:!own().length,act:mine}]);}
function paint(c){openPanel(c.n,'Выбери цвет',[...CARCOL.map(([h,n],i)=>({label:n[0].toUpperCase()+n.slice(1),col:h,sub:'',btn:'Купить за $'+c.p.toLocaleString('ru-RU'),act:()=>{if(player.money<c.p)return;give(-c.p);own().push({id:c.id,c:i});sfx.cash();closePanel();bark('sell','Поздравляю! Ключи твои, береги её!');seller.tkT=now+4;bring(own().length-1,1);big('Твоя новая машина!',c.n,3);try{saveGame(true);}catch(e){}}})),{label:'Назад',sub:'',btn:'‹',act:open}]);}
let cur=null;
function bring(i,here){const o=own()[i],C=CAT.find(c=>c.id===o.id);if(!C)return;if(player.car&&player.car===cur){toast('Сначала выйди из машины');return;}let s=here&&here.p?here:here?{p:V(CX+17.2,0,CZ),h:0}:null;if(!s){s=curbSpot(8,45)||curbSpot(8,120);if(!s){toast('Здесь негде поставить машину, отойди к дороге');return;}}
 if(cur&&cars.includes(cur))removeCar(cur);cur=addCar(C.t,o.c,s.p.x,s.p.z,s.h,'parked',C.k);cur.home=1;cur.mine=1;cur.own=o;TUN.apply(cur,o.t);setTarget(cur.g.position);const m=cur;toast(here?'Машина ждёт у входа':'Машину пригнали, смотри стрелку');sfx.ok();const w=setInterval(()=>{if(player.car===m||!cars.includes(m)||mission||target!==m.g.position){clearInterval(w);if(target===m.g.position)setTarget(null);}},400);}
function mine(){const L=own();openPanel('Мои машины',L.length?'Пригонят на ближайшую улицу бесплатно. Даже если разбил, вернут целой.':'Пока нет ни одной. Автосалон «Колесо Фортуны» стоит в Венис-Бич у пляжа.',L.map((o,i)=>{const C=CAT.find(c=>c.id===o.id);return {label:C.n,col:CARCOL[o.c][0],sub:C.d,btn:'Вызвать',dis:!!player.inside||METRO.on||!OW()||!!mission,act:()=>{closePanel();if(paused)pause(false);bring(i);}};}));}
return {build,upd,near,open,mine,bring,CAT,own,CX,CZ,get cur(){return cur;}};})();

let menuA=0;
function menuCam(){menuA+=dt*0.05;camera.position.set(900+Math.sin(menuA)*170,80,-190+Math.cos(menuA)*170);camera.lookAt(900,0,-190);LAX.upd();
  for(const c of cars)if(c.ai==='traffic')updTrafficCar(c);for(const p of people)if(p.kind==='ped')updPerson(p);}
let last=performance.now();
function loop(t){requestAnimationFrame(loop);dt=Math.min((t-last)/1000,0.05)*(ADM.slow?0.35:1);last=t;
  if(window.__camHold){renderer.render(scene,camera);return;}
  try{updKit();updFol();if(state==='menu')menuCam();else if(state==='play'&&!paused&&!panelOpen&&!mapOpen)update();else{engineMute();if(panelOpen&&(TUN.cam()||HOUSE.cam()||BARB.cam()));else if(camSetOn&&state==='play'&&!cut.active)updCamera();}renderer.render(scene,camera);}catch(e){console.error(e);}}

// ---------- MENUS ----------
// ---------- НАСТРОЙКА КАМЕРЫ ----------
const CAM0={foot:1,car:1,h:0,fov:0,sens:1,side:1,inv:0,shake:1};const CAMS=Object.assign({},CAM0);
try{const q=JSON.parse(GAME_STORE.getItem('gd-cam')||'{}');for(const k in CAM0)if(typeof q[k]==='number'&&isFinite(q[k]))CAMS[k]=q[k];}catch(e){}
{const st=document.createElement('style');st.textContent=`#camset{justify-content:flex-start;pointer-events:none;z-index:12}#camset .card{pointer-events:auto;width:min(400px,58vw)}#camset .seg{display:flex;gap:8px;margin:6px 0 12px}#camset .seg button{flex:1;min-height:44px;border:2px solid #444a66;border-radius:12px;background:#2b2d42;color:#fff;font:16px "Russo One",sans-serif;cursor:pointer}#camset .seg button.on{background:var(--cheese);border-color:var(--cheese);color:#16161d}#camset label{display:grid;grid-template-columns:1fr auto;gap:2px 10px;margin:8px 0;font-size:15px;color:#fff}#camset label output{color:var(--cheese)}#camset input[type=range]{grid-column:1/3;width:100%;height:30px;margin:0;accent-color:#ffd166;touch-action:pan-x}#camset .btn{font-size:17px;min-height:44px}#camset .hd{display:flex;justify-content:space-between;align-items:center;position:sticky;top:-14px;margin:-14px -4px 4px;padding:14px 4px 8px;background:#16161d;z-index:1}#camset .hd .btn{width:auto;margin:0;padding:0 18px}`;document.head.append(st);
 const d=document.createElement('div');d.id='camset';d.className='screen hide';
 const SL=[['foot','Расстояние пешком',.6,2.2,.05,v=>(3.2*v).toFixed(1)+' м'],['car','Расстояние в машине',.6,2.2,.05,v=>(6.7*v).toFixed(1)+' м'],['h','Высота',-.5,1.5,.05,v=>(v>0?'+':'')+v.toFixed(2)+' м'],['fov','Угол обзора',-12,20,1,v=>(60+v)+'°'],['sens','Скорость поворота',.3,2.5,.1,v=>Math.round(v*100)+'%']];
 d.innerHTML=`<div class="card"><div class="hd"><h3>Камера</h3><button class="btn" id="csOk">Готово</button></div><div class="seg" id="csP"><button data-p=".75">Ближе</button><button data-p="1">Средне</button><button data-p="1.5">Дальше</button></div>${SL.map(([k,n,a,b,s])=>`<label>${n}<output id="cs_${k}"></output><input type="range" data-k="${k}" aria-label="${n}" min="${a}" max="${b}" step="${s}"></label>`).join('')}<div class="seg"><button data-t="side"></button><button data-t="inv"></button><button data-t="shake"></button></div><button class="btn alt" id="csR">Вернуть как было</button></div>`;document.body.append(d);
 const show=()=>{for(const [k,,,,,f] of SL){d.querySelector('#cs_'+k).textContent=f(CAMS[k]);d.querySelector(`[data-k=${k}]`).value=CAMS[k];}d.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',CAMS.foot===+b.dataset.p&&CAMS.car===+b.dataset.p));
  const tx={side:CAMS.side>0?'Плечо: справа':'Плечо: слева',inv:CAMS.inv?'Вверх-вниз: наоборот':'Вверх-вниз: обычно',shake:CAMS.shake?'Тряска: вкл':'Тряска: выкл'};d.querySelectorAll('[data-t]').forEach(b=>{b.textContent=tx[b.dataset.t];});try{GAME_STORE.setItem('gd-cam',JSON.stringify(CAMS));}catch(e){}};
 d.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){CAMS[k]=+e.target.value;show();}});
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)CAMS.foot=CAMS.car=+b.dataset.p;else if(b.dataset.t==='side')CAMS.side*=-1;else if(b.dataset.t)CAMS[b.dataset.t]=CAMS[b.dataset.t]?0:1;else if(b.id==='csR')Object.assign(CAMS,CAM0);else if(b.id==='csOk'){camSet(false);return;}show();});
 var camShow=show;}
let camSetOn=false,camSetBack=null;
function camSet(on,back){camSetOn=on;$('camset').classList.toggle('hide',!on);if(on){const W=innerWidth,w=$('camset').firstElementChild.offsetWidth+16;camera.setViewOffset(W,innerHeight,-w/2,0,W,innerHeight);}else camera.clearViewOffset();if(on){camSetBack=back||null;camShow();exitLock();paused=true;$('pause').classList.add('hide');}else{paused=false;if(camSetBack){const b=camSetBack;camSetBack=null;b();}}}
function pause(on){paused=on;$('pause').classList.toggle('hide',!on);if(on){{const sb=$('bStory');if(sb){const show=save.free&&save.story<STORY.length;sb.classList.toggle('hide',!show);sb.disabled=!!mission;if(show)sb.textContent=`Сюжет: миссия ${save.story+1} из ${STORY.length}`;}}exitLock();$('pinfo').textContent=(objText&&mission?'Задание: '+objText+' · ':'')+`Сюжет: ${Math.min(save.story,STORY.length)} из ${STORY.length} миссий · Новые миссии: ${Object.keys(save.side||{}).length} из ${SIDE.length} · Доставлено пицц: ${save.stats.deliv} · Ограблений: ${save.stats.rob} · Заказов: ${save.stats.contracts}`;$('bSave').disabled=!!mission;$('bSave').textContent=mission?'Сохранить (не во время задания)':'Сохранить игру';}}
$('bRes').onclick=()=>pause(false);
$('bSave').onclick=()=>{saveGame();};
$('bVoice').onclick=()=>{voiceOn=!voiceOn;$('bVoice').textContent='Голоса: '+(voiceOn?'вкл':'выкл');stopVo();try{speechSynthesis.cancel();}catch(e){}};
$('bHelp').onclick=$('bHelp2').onclick=()=>$('help').classList.remove('hide');
$('bHelpOk').onclick=()=>$('help').classList.add('hide');
$('bMenu').onclick=()=>location.reload();
function resetWorld(){clearBlood();player.inside=null;for(const p of [...people])if(p.kind!=='ped'&&p.kind!=='clerk')removePerson(p);for(const id in INT){if(INT[id].clerk)INT[id].clerk.scared=false;}for(const c of [...cars])if(c.ai!=='traffic'||c.type==='police')removeCar(c);allies=[];clearWanted();}
function startGame(d){setTimeout(admShow,50);audio();loadVoices();ambStart();preloadNpc();engineStop();document.body.classList.add('playing');
  if(isTouch){try{const el=document.documentElement;const r=el.requestFullscreen&&el.requestFullscreen();if(r&&r.then)r.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}).catch(()=>{});}catch(e){}}$('menu').classList.add('hide');$('help').classList.add('hide');['hud','right'].forEach(i=>$(i).classList.remove('hide'));resetWorld();
  FIT.load(d&&d.fit);BIZ.load(d&&d.biz);HOUSE.load(d&&d.house);BARB.load(d&&d.look);PARKF.load(d&&d.toys);CRAFT.load(d&&d.craft);PET.load(d&&d.dog);if(d)save.cars=d.cars||[];if(d&&d!=='free'){save.story=d.story;save.free=!!d.free;save.side=d.side||{};save.stats=d.stats||save.stats;Object.assign(player,{money:d.money,hp:Math.max(30,d.hp||100),armor:d.armor||0,weapons:d.weapons||{fists:1},ammo:Object.assign({pistol:0,smg:0,shotgun:0},d.ammo),cur:d.cur||'fists',owned:d.owned||[0],jewels:d.jewels||0});setOutfit(d.outfit||0);
    const hs=HOUSE.start();player.inside=hs;ppos.set(INT[hs].o.x-4,0,INT[hs].o.z-2);player.yaw=Math.PI;if(save.story>=2&&!OW()&&!save.free)ensureAllies();if(OW())openWorld(false);
    const K=kerb(HOUSE.start(),6),hc=addCar('sedan',1,K.p.x,K.p.z,K.h,'parked');hc.home=true;}
  else{save={story:0,side:{},stats:{deliv:0,rob:0,contracts:0}};Object.assign(player,{money:50,jewels:0,hp:100,armor:0,weapons:{fists:1},ammo:{pistol:0,smg:0,shotgun:0},cur:'fists',owned:[0]});setOutfit(0);player.inside='pizza';ppos.set(INT.pizza.o.x+0.6,0,INT.pizza.o.z-1.6);player.yaw=Math.PI;}
  player.g.visible=true;player.car=null;camera.position.set(ppos.x,8,ppos.z-10);state='play';
  if(d==='free'){save.free=true;player.money=1500;player.weapons.pistol=1;player.ammo.pistol=60;player.inside='home';ppos.set(INT.home.o.x-4,0,INT.home.o.z-2);openWorld(true);saveGame(true);}
  if(save.story<STORY.length&&!save.free)storyLoop();
  if(!d)setTimeout(()=>toast(isTouch?'Левый палец — ходить, правый — крутить камеру':'Кликни по игре, чтобы управлять камерой мышкой'),600);}
$('bNew').onclick=()=>{if(loadData()&&!$('bNew').dataset.sure){$('bNew').dataset.sure=1;$('bNew').textContent='Точно? Старое сохранение сотрётся';return;}startGame(null);};
$('bCont').onclick=()=>{const d=loadData();if(d)startGame(d);};
{const b=document.createElement('button');b.className='btn';b.id='bFree';b.textContent='Открытый мир сразу';b.style.background='#4cc9f0';b.title='Без обучения. Сюжет можно пройти потом из паузы';$('bNew').after(b);b.onclick=()=>{if(loadData()&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Точно? Старое сохранение сотрётся';return;}startGame('free');};
 const s2=document.createElement('button');s2.className='btn alt';s2.id='bStory';$('bRes').after(s2);s2.onclick=()=>{pause(false);storyOne();};
 const c2=document.createElement('button');c2.className='btn alt';c2.id='bCam';c2.textContent='Настройка камеры';$('bVoice').after(c2);c2.onclick=()=>camSet(true,()=>pause(true));const m2=document.createElement('button');m2.className='btn alt';m2.id='bCars';m2.textContent='Мои машины';$('bVoice').after(m2);m2.onclick=()=>{pause(false);DEAL.mine();};{const f2=document.createElement('button');f2.className='btn alt';f2.id='bFit';f2.textContent='Тело Макса';$('bVoice').after(f2);f2.onclick=()=>{pause(false);FIT.body();};}}

// ---------- BOOT ----------
const TIPS=['Совет: держи Пробел в машине, чтобы войти в занос','Совет: переоденься (держи C 5 секунд), чтобы полиция тебя не узнала','Совет: трамплины отмечены на карте оранжевыми треугольниками','Совет: R — перезарядка оружия','Совет: машина сносит фонари, лавочки и гидранты!','Совет: за прыжки с трамплинов дают деньги','Совет: в кровати дома игра сохраняется'];
async function boot(){const t0=performance.now();const LD=7000;let ai=rint(0,ADS.length-1);
  const showAd=()=>{try{$('ldAd').src=adURL(ai%ADS.length,640,320);$('ldAd2').src=adURL((ai+3)%ADS.length,400,100);$('ldAd3').src=adURL((ai+5)%ADS.length,400,100);$('ldTip').textContent=pick(TIPS);ai++;}catch(e){}};
  try{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]);}catch(e){}
  showAd();const adI=setInterval(showAd,2500);const barI=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/LD);$('ldBar').style.width=(k*100).toFixed(0)+'%';$('ldTxt').textContent=k<0.4?'Строим Венис-Бич…':k<0.75?'Заводим машины…':k<1?'Печём пиццу…':'Готово!';},80);
  await new Promise(r=>setTimeout(r,60));
  buildCity();sidePos();
  for(let i=0;i<42;i++)spawnPed({x:1000,z:-200});
  for(let i=0;i<22;i++)spawnTraffic({x:rnd(880,1150),z:rnd(-300,50)});WP.set(1000,0,-150);for(let i=0;i<16;i++)spawnParked(0,400);
  {const left=LD-(performance.now()-t0);if(left>0)await new Promise(r=>setTimeout(r,left));}clearInterval(adI);clearInterval(barI);$('ldBar').style.width='100%';
  window.LDOK=1;setTimeout(()=>{try{GAME_STORE.setItem('gd-crash45',LITE?1:0);}catch(e){}},8000);$('load').classList.add('hide');$('menu').classList.remove('hide');$('bCont').classList.toggle('hide',!loadData());state='menu';admShow();requestAnimationFrame(loop);}
if(window.THREE)boot().catch(e=>{window.ldErr&&ldErr(e);});
window.INTB=INT;window.__metro=METRO;window.__folk=FOLK;window.__fun=FUN;window.__fit=FIT;window.__tun=TUN;window.__biz=BIZ;window.__barb=BARB;window.__park=PARKF;window.__craft=CRAFT;window.__house=HOUSE;window.__LAX=LAX;window.__solid=solid;window.__foot=footY;window.__pet=PET;window.__deal=DEAL;window.__sec=SEC;window.__INT=INT;window.__gags=GAGS;window.__deal=DEAL;window.__OW=OW;window.__game={ADM,groundY,RAMPS,surfY,get RB(){return RB},get rbT(){return rbT},get cutA(){return cut.active},get inside(){return player.inside},get heli(){return heli},roadblocks,zoneR,player,W,people,cars,save,startGame,STORY,get mission(){return mission},cut,setDt:v=>dt=v,update,tickOnce:()=>{update();renderer.render(scene,camera);},get state(){return state},get target(){return target},INT,goInside,goOutside,interact,route,get gpsPts(){return gpsPts},joy,tbtn,tilt,voBuf,damage,clearWanted,enterCar,exitCar,carMenu,DMODES,get skidN(){return skidN},camera,scene,SIDE,startSide,sideAvail,finishEnter,covers:()=>covers};
}
