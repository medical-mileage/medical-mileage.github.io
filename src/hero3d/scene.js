// ホームページのトップ：羽田空港の3D（地図＝OpenStreetMap、飛行機・灯りはイメージ）
// 元はリール用の instagram-design/reels/_3d/airport.js。ちがい：画面サイズに合わせる／スクロール量 p で動く／札は HTML で出す
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {aircraft,GEAR,PIVOT,setTex} from './aircraft.js';

const ease=t=>t<0?0:t>1?1:t*t*t*(t*(t*6-15)+10);
const seg=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
const mix=(a,b,t)=>a+(b-a)*t;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const yieldUI=()=>new Promise(r=>setTimeout(r,0));
/* キーフレームのカメラ: [t, x,y,z, 注視x,y,z, fov] を滑らかにつなぐ */
function camPath(keys){
  const ts=keys.map(k=>k[0]);
  const at=(t,j)=>{let i=0;while(i<ts.length-2&&t>ts[i+1])i++;
    const v=n=>keys[n][j],m=n=>n<=0||n>=ts.length-1?0:(v(n+1)-v(n-1))/(ts[n+1]-ts[n-1]);
    const d=ts[i+1]-ts[i],u=Math.min(1,Math.max(0,(t-ts[i])/d)),u2=u*u,u3=u2*u;
    const sl=(n)=>n===0?(v(1)-v(0))/(ts[1]-ts[0]):n===ts.length-1?(v(n)-v(n-1))/(ts[n]-ts[n-1])*.4:m(n);
    return(2*u3-3*u2+1)*v(i)+(u3-2*u2+u)*d*sl(i)+(-2*u3+3*u2)*v(i+1)+(u3-u2)*d*sl(i+1)};
  return(cam,t)=>{cam.position.set(at(t,1),at(t,2),at(t,3));cam.up.set(0,1,0);cam.lookAt(at(t,4),at(t,5),at(t,6));cam.fov=at(t,7);}}

// ---- カメラ（リールで確認済みの2ショットをつなぐ） ----
// A: 上空から第1・第2ターミナルへ降りる（haneda_flyover）  B: C滑走路から離陸する1機を追う（haneda_runway）
const C={x:2114,z:764,dx:-.501,dz:-.865};
const FLY={...C,x:C.x+C.dx*300,z:C.z+C.dz*300,v:64,a:3,tr:2.7,tl:4.4};
const CAM_A=[[0,2500,620,1250,500,0,-150,48],[2.6,1450,300,640,420,20,-180,52],[4.6,860,150,90,430,70,-270,58],[7,690,178,-300,300,72,-215,60]];
const CAM_B=[[0,92,2.6,30,18,4.5,0,50,0],[2.2,48,3.2,66,6,5,0,56,0],[4.4,-58,5,84,-4,6,0,54,.1],[6.2,-108,10,58,2,6,0,50,.35],[8,-128,20,26,8,4,0,46,.5],[10,-120,24,14,30,22,0,48,.45]];
export const T_A=7,T_B=10;
const TAGS=[{p:[871,30,-305],s:'第2ターミナル',a:.7,b:3.4},{p:[301,28,24],s:'第1ターミナル',a:1.2,b:4},{p:[377,140,-258],s:'管制塔',a:2.4,b:6.8}];

const FOG=new THREE.Color(0x182440);
const fogGLSL=`uniform vec3 fogC;uniform float fogD;vec3 hz(vec2 v){float w=pow(max(dot(normalize(v),normalize(vec2(-.95,.15))),0.),2.);return vec3(.02,.036,.085)+vec3(.62,.23,.13)*w*.62;}
vec3 fogit(vec3 c,float d,vec3 wp){return mix(hz(wp.xz-cameraPosition.xz),c,exp(-pow(d*fogD,1.35)));}`;
const U={fogC:{value:FOG},fogD:{value:.00016},time:{value:0}};
const strip=(pts,w,y)=>{const p=[],ix=[];let n=0;
  for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2,ex=dx/l*w*.12,ez=dz/l*w*.12;
    p.push(a[0]+nx-ex,y,a[1]+nz-ez,a[0]-nx-ex,y,a[1]-nz-ez,b[0]+nx+ex,y,b[1]+nz+ez,b[0]-nx+ex,y,b[1]-nz+ez);ix.push(n,n+2,n+1,n+1,n+2,n+3);n+=4;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return g;};
const walk=(pts,step,f,off=0)=>{let r=off;for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!l)continue;let d=r;for(;d<l;d+=step)f(a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l,(b[0]-a[0])/l,(b[1]-a[1])/l);r=d-l;}};
// 離陸の動き：tr で機首上げ開始、tl で車輪が離れる
function flight(f,t){const s=f.v*t+.5*f.a*t*t,pitch=(ease(seg(t,f.tr,f.tr+2.6))*10.5+ease(seg(t,f.tl+.6,f.tl+3))*3)*Math.PI/180,u=Math.max(0,t-f.tl),h=2.5*u*u;return{s,pitch,h};}

export async function build(canvas,{dataUrl,dpr=1,bloom=true,mobile=false}={}){
  setTex(mobile?.35:.5);
  const D=await(await fetch(dataUrl)).json(),R=rng(7);
  const r=new THREE.WebGLRenderer({canvas,antialias:!bloom,powerPreference:'high-performance'});
  r.setPixelRatio(dpr);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.15;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,1,30000);
  // 空（ブルーアワー）
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(20000,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:`varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    uniforms:U,fragmentShader:fogGLSL+`varying vec3 p;void main(){float h=max(p.y,0.);vec3 b=hz(p.xz);vec3 up=vec3(.012,.024,.075);vec3 c=mix(up,b,exp(-h*5.5));
    float w=pow(max(dot(normalize(p.xz),normalize(vec2(-.95,.15))),0.),2.);c+=vec3(.9,.34,.08)*w*.35*exp(-h*16.)*smoothstep(0.,.03,h);gl_FragColor=vec4(c,1.);}`})));
  const flat=(col,o=1)=>new THREE.ShaderMaterial({uniforms:{...U,col:{value:new THREE.Color(col)},op:{value:o}},transparent:o<1,side:THREE.DoubleSide,
    vertexShader:`varying float d;varying vec3 wp;void main(){wp=position;vec4 m=modelViewMatrix*vec4(position,1.);d=length(m.xyz);gl_Position=projectionMatrix*m;}`,
    fragmentShader:fogGLSL+`uniform vec3 col;uniform float op;varying float d;varying vec3 wp;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float k=.72+.35*n(wp.xz*.02)+.18*n(wp.xz*.4)*exp(-distance(wp,cameraPosition)*.004);gl_FragColor=vec4(fogit(col*k,distance(wp,cameraPosition),wp),op);}`});
  const add=(gs,m,o=0)=>{if(!gs.length)return;const x=new THREE.Mesh(gs.length>1?mergeGeometries(gs):gs[0],m);x.renderOrder=o;x.frustumCulled=false;scene.add(x);return x;};
  const gp=new THREE.PlaneGeometry(40000,40000).rotateX(-Math.PI/2);gp.translate(0,D.land?.length?-7:-1.2,0);add([gp],flat(D.land?.length?0x143450:0x0b1524));
  {const es=new THREE.Scene();es.add(scene.children[0].clone());es.add(new THREE.Mesh(new THREE.PlaneGeometry(9000,9000).rotateX(-Math.PI/2).translate(0,-60,0),new THREE.MeshBasicMaterial({color:0x10141c})));const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(es,0,1,30000).texture;pm.dispose();scene.environmentIntensity=1.75;}
  const poly=(p,y)=>{const s=new THREE.ShapeGeometry(new THREE.Shape(p.map(q=>new THREE.Vector2(q[0],q[1])))).rotateX(Math.PI/2);s.translate(0,y,0);s.deleteAttribute('uv');s.deleteAttribute('normal');return s;};
  if(D.land?.length)add(D.land.map(p=>poly(p,-1)),flat(0x1a2029));
  add(D.apron.filter(p=>p.length>3).map(p=>poly(p,-.5)),flat(0x2b3242));
  add(D.stand.filter(s=>s.p.length>1).map(s=>strip(s.p.slice(-2),95,-.45)),flat(0x2b3242));add(D.taxi.map(p=>strip(p,24,-.3)),flat(0x232a38));
  add(D.runway.map(q=>strip(q.p,q.w,0)),flat(0x1b202b));
  add(D.road.map(p=>strip(p,13,.2)),flat(0x2a2a30));
  add(D.coast.map(p=>strip(p,5,-.2)),flat(0x4a6286));
  await yieldUI();
  // 滑走路の標示
  const mk=[];for(const q of D.runway){const w=q.w/2-2;walk(q.p,60,(x,z,dx,dz)=>mk.push(strip([[x,z],[x+dx*30,z+dz*30]],1.1,.35)));
    for(const s of[-1,1])for(let i=0;i<q.p.length-1;i++){const[a,b]=[q.p[i],q.p[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*w*s,nz=(b[0]-a[0])/l*w*s;mk.push(strip([[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz]],.9,.35));}}
  {const[x,z,dx,dz]=[C.x,C.z,C.dx,C.dz];for(let i=-8;i<8;i++){const o=(i+.5)*3.4;mk.push(strip([[x-dz*o+dx*6,z+dx*o+dz*6],[x-dz*o+dx*36,z+dx*o+dz*36]],1.8,.36));}
    for(const s of[-1,1])mk.push(strip([[x-dz*s*9+dx*400,z+dx*s*9+dz*400],[x-dz*s*9+dx*460,z+dx*s*9+dz*460]],9,.36));}
  add(mk,flat(0x8d96a6));add(D.taxi.map(p=>strip(p,.5,.1)),flat(0x9a7d2c));
  await yieldUI();
  // 建物（窓あかりつき）
  {const pos=[],uv=[],k=[],ix=[];let n=0;for(const b of D.b){const c=b.p.length,sd=R(),h=b.h,y0=b.m;
    let u=0;for(let i=0;i<c;i++){const a=b.p[i],e=b.p[(i+1)%c],l=Math.hypot(e[0]-a[0],e[1]-a[1]);pos.push(a[0],y0,a[1],e[0],y0,e[1],a[0],h,a[1],e[0],h,e[1]);uv.push(u,y0,u+l,y0,u,h,u+l,h);for(let j=0;j<4;j++)k.push(b.t,sd,h);ix.push(n,n+1,n+2,n+1,n+3,n+2);n+=4;u+=l;}
    const cc=b.p.map(q=>new THREE.Vector2(...q));for(const f of THREE.ShapeUtils.triangulateShape(cc,[]))ix.push(n+f[0],n+f[1],n+f[2]);for(const q of b.p){pos.push(q[0],h,q[1]);uv.push(q[0],q[1]);k.push(b.t+10,sd,h);n++;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('k',new THREE.Float32BufferAttribute(k,3));g.setIndex(ix);
  add([g],new THREE.ShaderMaterial({uniforms:{...U,vault:{value:0}},side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,
   vertexShader:`attribute vec3 k;varying vec3 K;varying vec2 q;varying vec3 wp;varying float d;void main(){K=k;q=uv;wp=position;vec4 m=modelViewMatrix*vec4(position,1.);d=length(m.xyz);gl_Position=projectionMatrix*m;}`,
   fragmentShader:fogGLSL+`uniform float vault;varying vec3 K;varying vec2 q;varying vec3 wp;varying float d;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   float bx(float x,float a,float b,float w){float f=fract(x);return smoothstep(a-w,a+w,f)*(1.-smoothstep(b-w,b+w,f));}
   void main(){vec3 c;if(K.x>9.){c=vec3(.028,.038,.062)*(K.x>10.5?1.6:1.);float e=smoothstep(.5-fwidth(q.x/9.),.5,abs(fract(q.x/9.)-.5));c+=(K.x>10.5?.02:.0)*e;}
    else{vec3 N=normalize(cross(dFdx(wp),dFdy(wp)));float side=.6+.4*abs(N.x);c=vec3(.03,.042,.075)*side;
     if(K.x>.5){vec2 s=vec2(q.x/4.5,q.y/6.);vec2 w=fwidth(s)*.7;float g=bx(s.y,.12,.88,w.y);float m=bx(s.x,.05,.95,w.x);float fl=.55+.45*h(floor(s)+K.y);float bay=.6+.5*h(vec2(floor(q.x/27.),K.y));
       vec3 warm=mix(vec3(1.,.74,.42),vec3(.86,.93,1.),step(.62,h(vec2(floor(q.x/54.),3.))));c+=warm*g*m*fl*bay*.62;}
     else{vec2 s=vec2(q.x/3.4,q.y/3.5);vec2 w=fwidth(s);float a=max(w.x,w.y);vec2 id=floor(s);float on=step(.66,h(id+K.y*91.));float win=bx(s.x,.18,.82,w.x*.7)*bx(s.y,.28,.78,w.y*.7);float f=smoothstep(.35,1.1,a);
       float v=mix(on*win,.13,f);c+=mix(vec3(1.,.72,.4),vec3(.75,.87,1.),step(.6,h(id+7.+K.y)))*v*.75;}}
    gl_FragColor=vec4(fogit(c,distance(wp,cameraPosition),wp),1.);}`}));
  const e=[];for(const b of D.b){const big=b.t||b.h>30;b.p.forEach((a,i)=>{const c=b.p[(i+1)%b.p.length];e.push(a[0],b.h,a[1],c[0],b.h,c[1]);if(big&&b.p.length<60)e.push(a[0],b.m,a[1],a[0],b.h,a[1]);});}
  const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(e,3));const el=new THREE.LineSegments(eg,new THREE.LineBasicMaterial({color:0x6d8fc4,transparent:true,opacity:.42,fog:true}));el.frustumCulled=false;scene.add(el);scene.fog=new THREE.FogExp2(FOG,.00022);}
  await yieldUI();
  // 駐機中の飛行機（特定の会社・機種ではない）
  const AC=aircraft();
  const planes=[];for(const s of D.stand){const p=s.p;if(p.length<2)continue;const b=p[p.length-1],a=p[p.length-2];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz);if(l<3)continue;dx/=l;dz/=l;if(planes.some(q=>Math.hypot(q.x-(b[0]-dx*25),q.z-(b[1]-dz*25))<64)||R()<.14)continue;planes.push({x:b[0]-dx*25,z:b[1]-dz*25,nx:b[0]-dx*3,nz:b[1]-dz*3,dx,dz});}
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);
  const SC=.82,tails=[0x15295c,0x7a1230,0x0f5a5e,0xb98a35,0x2f6fb5,0x3d3f4a].map(c=>new THREE.Color(c));
  for(const[k,g,m]of[...AC.parts,...AC.gear]){const I=new THREE.InstancedMesh(g,m,planes.length);I.frustumCulled=false;planes.forEach((p,i)=>{Q.setFromAxisAngle(Y,Math.atan2(-p.dx,-p.dz));I.setMatrixAt(i,M.compose(new THREE.Vector3(p.nx,GEAR*SC-.4,p.nz),Q,new THREE.Vector3(SC,SC,SC)));if(k==='fin')I.setColorAt(i,tails[Math.floor(R()*tails.length)]);});scene.add(I);}
  // 主役の1機：主脚の接地点を軸に機首を上げる
  const hero=new THREE.Group(),inn=new THREE.Group();inn.position.set(0,GEAR,-PIVOT);hero.add(inn);const heroGear=new THREE.Group();inn.add(heroGear);
  for(const[k,g,m]of AC.parts){const mm=k==='fin'?m.clone():m;if(k==='fin')mm.color.set(0x15295c);inn.add(new THREE.Mesh(g,mm));}for(const[,g,m]of AC.gear)heroGear.add(new THREE.Mesh(g,m));hero.traverse(o=>o.frustumCulled=false);scene.add(hero);
  const blob=(w,h,f)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.scale(.5,.5);f(g);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));m.renderOrder=3;scene.add(m);return m;};
  const shadow=blob(74,74,g=>{g.fillStyle='rgba(0,0,0,.6)';for(let i=0;i<5;i++){const o=(i-2)*3;g.fillRect(117+o,14,22,226);g.beginPath();g.moveTo(128,84+o);g.lineTo(14,166+o);g.lineTo(14,176+o);g.lineTo(128,146+o);g.lineTo(242,176+o);g.lineTo(242,166+o);g.fill();g.fillStyle='rgba(0,0,0,.18)';}});
  const beam=blob(46,110,g=>{const l=g.createRadialGradient(128,190,4,128,150,120);l.addColorStop(0,'rgba(255,240,214,.42)');l.addColorStop(.5,'rgba(255,236,205,.13)');l.addColorStop(1,'rgba(255,236,205,0)');g.fillStyle=l;g.fillRect(0,0,256,256);});beam.material.blending=THREE.AdditiveBlending;
  scene.add(new THREE.HemisphereLight(0x6f8cd0,0x4a4238,1.0));const sun=new THREE.DirectionalLight(0xffa878,2.4);sun.position.set(-1,.25,.2);scene.add(sun);
  // 灯火
  const L=[];const lt=(x,y,z,c,s,ph=0)=>L.push([x,y,z,c,s,ph]);
  for(const q of D.runway){walk(q.p,30,(x,z)=>lt(x,.5,z,0xfff2dc,.55));walk(q.p,60,(x,z,dx,dz)=>{for(const s of[-1,1])lt(x-dz*s*(q.w/2+1),1,z+dx*s*(q.w/2+1),0xffe6b8,1.15);});}
  for(const p of D.taxi)walk(p,28,(x,z,dx,dz)=>{lt(x,.4,z,0x2dff8a,.42);if(R()<.55)for(const s of[-1,1])lt(x-dz*s*13,.6,z+dx*s*13,0x3f74ff,.5);});
  {const[x,z,dx,dz]=[C.x,C.z,C.dx,C.dz];for(let i=-10;i<=10;i++)lt(x-dz*i*3,1,z+dx*i*3,0x35ff80,1.1);for(let d=30;d<900;d+=30)for(let i=-2;i<=2;i++)lt(x-dx*d-dz*i*2.5,2,z-dz*d+dx*i*2.5,0xffffff,.9);}
  for(const p of D.road)walk(p,38,(x,z,dx,dz)=>lt(x-dz*8,9,z+dx*8,0xffa850,1.25));
  for(const p of planes){lt(p.x,10.5,p.z,0xff2a1a,1.6,1+R()*6);for(const s of[-1,1])lt(p.nx-p.dx*36-p.dz*s*25,4.6,p.nz-p.dz*36+p.dx*s*25,s>0?0x35ff80:0xff3a2a,.8);}
  for(const p of planes)if(R()<.6)for(const s of[-1,1])lt(p.x-p.dz*s*34+p.dx*40,19,p.z+p.dx*s*34+p.dz*40,0xfff0cc,3.1);
  for(const b of D.b)if(b.h>60){lt(b.p[0][0],b.h+2,b.p[0][1],0xff2a1a,2.4,1+R()*3);}
  const lg=new THREE.BufferGeometry(),lc=[];L.forEach(l=>{const c=new THREE.Color(l[3]);lc.push(c.r,c.g,c.b)});
  lg.setAttribute('position',new THREE.Float32BufferAttribute(L.flatMap(l=>l.slice(0,3)),3));lg.setAttribute('c',new THREE.Float32BufferAttribute(lc,3));lg.setAttribute('s',new THREE.Float32BufferAttribute(L.flatMap(l=>[l[4],l[5]]),2));
  // 点の大きさは画面の高さ1920pxを基準にしている → 実際の高さに合わせる（ps）
  const PU={...U,ps:{value:1}};
  const ptMat=new THREE.ShaderMaterial({uniforms:PU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
   vertexShader:`attribute vec3 c;attribute vec2 s;uniform float time;uniform float ps;varying vec3 C;varying float A;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_Position.z-=.0004*gl_Position.w;float d=length(m.xyz);float sz=s.x*1500./d;gl_PointSize=clamp(sz,3.4,34.)*ps;A=max(.5,min(1.,sz/3.4))*exp(-d*.00016)*1.25*smoothstep(4.,45.,d);C=c;if(s.y>0.)A*=.12+3.*pow(max(0.,sin(time*4.2+s.y)),14.);}`,
   fragmentShader:`varying vec3 C;varying float A;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*5.)-.0067;if(a<=0.)discard;gl_FragColor=vec4((C*1.5+.35*exp(-r*r*18.))*a*A,1.);}`});
  const lp=new THREE.Points(lg,ptMat);lp.frustumCulled=false;scene.add(lp);
  // 走る車
  const mv=[];const line=(p,v,n,c,s,o)=>{let l=0;const cum=[0];for(let i=1;i<p.length;i++)cum.push(l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));if(l<60)return;for(let i=0;i<n(l);i++)mv.push({p,cum,l,v,o:R()*l,c:new THREE.Color(c),s,off:o});};
  for(const p of D.road){line(p,17,l=>l/55,0xffffff,.95,3);line(p,-17,l=>l/60,0xff3322,.8,-3);}
  const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(mv.length*3),3));mg.setAttribute('c',new THREE.Float32BufferAttribute(mv.flatMap(m=>[m.c.r,m.c.g,m.c.b]),3));mg.setAttribute('s',new THREE.Float32BufferAttribute(mv.flatMap(m=>[m.s,0]),2));
  const mp=new THREE.Points(mg,ptMat);mp.frustumCulled=false;scene.add(mp);
  {const n=AC.lights,nav=new THREE.Points(new THREE.BufferGeometry(),ptMat);nav.geometry.setAttribute('position',new THREE.Float32BufferAttribute(n.flatMap(q=>q.slice(0,3)),3));nav.geometry.setAttribute('c',new THREE.Float32BufferAttribute(n.flatMap(q=>new THREE.Color(q[3]).toArray()),3));nav.geometry.setAttribute('s',new THREE.Float32BufferAttribute(n.flatMap(q=>[q[4],q[5]]),2));nav.frustumCulled=false;inn.add(nav);}
  // 仕上げ（光のにじみ）
  let comp=null,bp=null;
  const useBloom=on=>{if(!on){comp=null;return;}const rt=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4});comp=new EffectComposer(r,rt);comp.addPass(new RenderPass(scene,cam));bp=new UnrealBloomPass(new THREE.Vector2(2,2),.42,.55,.62);comp.addPass(bp);comp.addPass(new OutputPass());};
  useBloom(bloom);
  const pathA=camPath(CAM_A),pathB=camPath(CAM_B),lk=camPath(CAM_B.map(k=>[k[0],k[4],k[5],k[6],0,0,1,k[8]])),lc2=new THREE.PerspectiveCamera();
  let W=2,H=2;
  const place=t=>{const S=flight(FLY,t),h=S.h;hero.position.set(FLY.x+FLY.dx*S.s,h+.03+.8*Math.sin(S.pitch)*Math.max(0,1-h/3),FLY.z+FLY.dz*S.s);hero.rotation.set(S.pitch,Math.atan2(-FLY.dx,-FLY.dz),0,'YXZ');
    const g=ease(seg(t,FLY.tl+1.6,FLY.tl+3.4));heroGear.position.y=g*2.6;heroGear.scale.setScalar(Math.max(.001,1-g*.35));heroGear.position.z=g*8;heroGear.visible=g<.98;
    const yaw=hero.rotation.y;shadow.position.set(hero.position.x+FLY.dx*1.5,.5,hero.position.z+FLY.dz*1.5);shadow.rotation.y=yaw;shadow.material.opacity=Math.exp(-h/14);beam.position.set(hero.position.x+FLY.dx*78,.6,hero.position.z+FLY.dz*78);beam.rotation.y=yaw;beam.material.opacity=Math.exp(-h/9);return S;};
  // 縦長の画面（リール）で決めた画角を、横長の画面にも合うように変える
  const fovFor=f=>{const a=W/H;return f*mix(1,.62,Math.min(1,Math.max(0,(a-.5625)/(1.78-.5625))));};
  const v=new THREE.Vector3();
  return{
    resize(w,h){W=w;H=h;r.setSize(w,h,false);cam.aspect=w/h;if(comp){comp.setPixelRatio(r.getPixelRatio());comp.setSize(w,h);}PU.ps.value=h*r.getPixelRatio()/1920*1.15;},
    setQuality({dpr,bloom}){if(dpr)r.setPixelRatio(dpr);if(bloom===false&&comp)useBloom(false);this.resize(W,H);},
    // p: 0〜1（スクロール）、cut: AとBの切り替え位置、time: 経過秒（灯りの点滅・車）
    frame(p,time,cut=.5,sway=1){
      U.time.value=time;
      const A=mg.attributes.position.array;mv.forEach((m,i)=>{let d=(((m.o+m.v*time)%m.l)+m.l)%m.l,j=1;while(j<m.cum.length-1&&m.cum[j]<d)j++;const a=m.p[j-1],b=m.p[j],L=m.cum[j]-m.cum[j-1]||1,u=(d-m.cum[j-1])/L,dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;A[i*3]=a[0]+(b[0]-a[0])*u-dz*m.off;A[i*3+1]=1.2;A[i*3+2]=a[1]+(b[1]-a[1])*u+dx*m.off;});mg.attributes.position.needsUpdate=true;
      const tags=[];
      if(p<cut){const tA=Math.min(1,p/cut)*T_A;place(0);pathA(cam,tA);
        // じっとしていても少しだけ漂う
        const k=sway*(1-tA/T_A*.7);cam.position.x+=Math.sin(time*.13)*14*k;cam.position.y+=Math.sin(time*.17+1)*6*k;cam.position.z+=Math.cos(time*.11)*10*k;
        cam.fov=fovFor(cam.fov);cam.updateProjectionMatrix();cam.updateMatrixWorld();
        for(const q of TAGS){const al=ease(seg(tA,q.a,q.a+.35))*(1-ease(seg(tA,q.b-.3,q.b)));if(al<=0)continue;v.set(...q.p).project(cam);if(v.z>1)continue;tags.push({s:q.s,x:(v.x+1)/2,y:(1-v.y)/2,a:al});}
      }else{const tB=Math.min(1,(p-cut)/(1-cut))*T_B;const S=place(tB);pathB(cam,tB);lk(lc2,tB);
        const k=cam.position.clone(),L=[lc2.position.x,lc2.position.y,lc2.position.z,lc2.fov],w=(f,l,y)=>[FLY.x+FLY.dx*(S.s+f)-FLY.dz*l,y,FLY.z+FLY.dz*(S.s+f)+FLY.dx*l];
        cam.position.set(...w(k.x,k.z,k.y+S.h*L[3]));cam.lookAt(...w(L[0],L[2],L[1]+S.h));cam.fov=fovFor(cam.fov);cam.updateProjectionMatrix();cam.updateMatrixWorld();}
      if(comp)comp.render();else r.render(scene,cam);
      return tags;},
    dispose(){r.dispose();}
  };
}
