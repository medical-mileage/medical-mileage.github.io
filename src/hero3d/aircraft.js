// 双発の大型旅客機（特定の会社の塗装ではない）。ホームページ用：塗装のテクスチャを TEX 倍に縮める（スマホのメモリ対策）。元は instagram-design/reels/_3d/aircraft.js
//機首 z=0 → 尾 z=66、中心線 y=0、車輪の下端 y=-GEAR
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const GEAR=5.3,PIVOT=34.5;export let TEX=.5;export const setTex=k=>{TEX=k}; // PIVOT=主脚の位置（機首上げの軸）
const R=2.98,LEN=66,cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const clean=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g;};
const merge=a=>mergeGeometries(a.map(clean));
function grid(rows,uvf){const n=rows[0].length,p=[],uv=[],ix=[];rows.forEach((r,i)=>r.forEach((q,j)=>{p.push(...q);uv.push(...(uvf?uvf(q,i,j):[j/(n-1),i/(rows.length-1)]));if(i&&j){const a=(i-1)*n+j-1,b=a+1,c=i*n+j-1,d=c+1;ix.push(a,c,b,b,c,d);}}));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
const lerpT=(T,x)=>{let i=0;while(i<T.length-2&&x>T[i+1][0])i++;const u=(x-T[i][0])/(T[i+1][0]-T[i][0]);return T[i].map((v,k)=>v+(T[i+1][k]-v)*u)};
function body(z){let r=R,cy=0,ry=R;if(z<11){const f=z/11;r=R*Math.pow(1-Math.pow(1-f,2.15),.6);ry=R*Math.pow(1-Math.pow(1-f,1.95),.66);cy=-.85*Math.pow(1-f,2.2);}
  else if(z>42){const g=(z-42)/(LEN-42);r=R*(1-.93*Math.pow(g,1.75));ry=R*(1-.88*Math.pow(g,1.6));cy=(R-ry)*.78;}return[r,ry,cy];}
// 翼：断面(翼型)をつないで面にする  secs:[幅方向, 前縁z, 翼弦, 高さ, 厚み率]
function foil(n=18){const o=[];for(let i=0;i<=n*2;i++){const up=i<=n,t=up?1-i/n:(i-n)/n,x=t*t*(3-2*t)*.6+t*.4,y=5*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4);o.push([x,(up?y:-y*.75)+.018*4*x*(1-x)]);}return o;}
function wing(secs,s,map=(a,z,y)=>[a*s,y,z],steps=26){const F=foil(),a0=secs[0][0],a1=secs.at(-1)[0],rows=[];for(let i=0;i<=steps;i++){const q=lerpT(secs,a0+(a1-a0)*i/steps);rows.push(F.map(([x,y])=>map(q[0],q[1]+x*q[2],q[3]+y*q[2]*q[4])));}return grid(rows,q=>[q[2]/66,q[1]/15]);}
const cyl=(r0,r1,h,x,y,z,ax='y',n=20)=>{const g=new THREE.CylinderGeometry(r0,r1,h,n);if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);g.translate(x,y,z);return g;};
const lathe=(pts,x,y,z,n=44)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n);g.rotateX(Math.PI/2);g.translate(x,y,z);return g;};
export function aircraft(){
  const zs=[];for(let i=0;i<=26;i++)zs.push(11*Math.pow(i/26,1.9));for(let z=14;z<42;z+=4)zs.push(z);for(let i=0;i<=26;i++)zs.push(42+24*i/26);
  const N=56,rows=zs.map(z=>{const[r,ry,cy]=body(z);return Array.from({length:N+1},(_,j)=>{const a=j/N*Math.PI*2;return[Math.sin(a)*r,cy+Math.cos(a)*ry,z]})});
  const fus=grid(rows,(q,i,j)=>[j/N,1-zs[i]/LEN]);{const n=fus.attributes.normal;for(let i=0;i<zs.length;i++){const a=i*(N+1),b=a+N,v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);}}
  // 塗装・窓・ドア
  const cvs=(w,h,k)=>{const[c,g]=cv(Math.round(w*k),Math.round(h*k));g.scale(k,k);return[c,g]};
  const[c,g]=cvs(2048,8192,TEX),[e,h]=cvs(2048,8192,TEX),X=a=>a/360*2048,Y=z=>z/LEN*8192;
  g.fillStyle='#f3f5f8';g.fillRect(0,0,2048,8192);{const l=g.createLinearGradient(X(118),0,X(242),0);l.addColorStop(0,'rgba(150,160,176,0)');l.addColorStop(.14,'rgba(150,160,176,1)');l.addColorStop(.86,'rgba(150,160,176,1)');l.addColorStop(1,'rgba(150,160,176,0)');g.fillStyle=l;g.fillRect(0,0,2048,8192);}
  g.strokeStyle='rgba(70,80,100,.16)';g.lineWidth=2;for(let z=4;z<63;z+=3.1){g.beginPath();g.moveTo(0,Y(z));g.lineTo(2048,Y(z));g.stroke();}for(const a of[30,62,112,248,298,330]){g.beginPath();g.moveTo(X(a),Y(5));g.lineTo(X(a),Y(60));g.stroke();}
  h.fillStyle='#000';h.fillRect(0,0,2048,8192);
  const doors=[7.6,19.5,41.5,54];for(const m of[0,1]){const A=a=>X(m?360-a:a);
    for(let z=9;z<54;z+=.635){if(doors.some(d=>Math.abs(d-z)<1))continue;const x=A(81),y=Y(z),w=30,hh=30;g.fillStyle='#aab2bf';g.beginPath();g.roundRect(x-w/2-6,y-hh/2-5,w+12,hh+10,15);g.fill();g.fillStyle='#1a2233';g.beginPath();g.roundRect(x-w/2,y-hh/2,w,hh,12);g.fill();const on=((z*97)%1+.35)>.5;h.fillStyle=on?'#ffd9a0':'#4a3a26';h.beginPath();h.roundRect(x-w/2,y-hh/2,w,hh,12);h.fill();}
    g.strokeStyle='#7e8898';g.lineWidth=5;for(const d of doors){g.beginPath();g.roundRect(A(m?96:72)-(m?0:0)-(m?X(0):0),Y(d-.55),X(24),Y(1.1),16);g.stroke();g.fillStyle='#1a2233';g.fillRect(A(80)-8,Y(d)-10,16,20);}
    // 操縦席の窓（黒いふち＋6枚）
    g.fillStyle='#0c1018';g.beginPath();g.moveTo(A(0),Y(1.62));g.lineTo(A(30),Y(1.7));g.lineTo(A(58),Y(2.05));g.lineTo(A(79),Y(2.9));g.lineTo(A(80),Y(4.2));g.lineTo(A(70),Y(4.75));g.lineTo(A(50),Y(3.9));g.lineTo(A(26),Y(3.2));g.lineTo(A(0),Y(3.05));g.fill();
    for(const q of[[[2,1.8],[31,1.86],[27,2.95],[2,2.82]],[[35,1.92],[57,2.2],[51,3.55],[31,3.02]],[[61,2.3],[76,2.95],[75,4.05],[56,3.68]]]){const P=k=>{k.beginPath();q.forEach((p,i)=>k[i?'lineTo':'moveTo'](A(p[0]),Y(p[1])));k.closePath();k.fill();};g.fillStyle='#33425c';P(g);h.fillStyle='#4a3d2c';P(h);}}
  const tx=(k,srgb=1)=>{const t=new THREE.CanvasTexture(k);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;};
  const Std=o=>new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,...o});
  const paint=Std({map:tx(c),emissiveMap:tx(e),emissive:0xffffff,emissiveIntensity:1.5,roughness:.27,metalness:.05,clearcoat:.8,clearcoatRoughness:.12}),
    white=Std({color:0xe9edf3,roughness:.28,clearcoat:.8,clearcoatRoughness:.12}),grey=Std({color:0x9ba4b2,roughness:.4,metalness:.25}),metal=Std({color:0xd7dbe2,roughness:.16,metalness:1}),dark=Std({color:0x14171d,roughness:.55,metalness:.3}),tire=Std({color:0x0e0f11,roughness:.9}),
    hot=Std({color:0x5b5148,roughness:.35,metalness:1});
  const[f,q]=cv(1024,1024);q.fillStyle='#fff';q.fillRect(0,0,1024,1024); // 尾翼：地色×インスタンス色、金の帯
  const finMap=(()=>{q.fillStyle='#ffffff';q.fillRect(0,0,1024,1024);const l=q.createLinearGradient(0,1024,1024,0);l.addColorStop(0,'#9aa');l.addColorStop(.6,'#fff');q.fillStyle=l;q.fillRect(0,0,1024,1024);return tx(f);})();
  const fin=Std({map:finMap,color:0xffffff,roughness:.25,clearcoat:.9,clearcoatRoughness:.1}),gold=Std({color:0xd2a75a,roughness:.25,metalness:.7});
  const[fc,fg]=cv(512,512);fg.fillStyle='#07080a';fg.fillRect(0,0,512,512);fg.translate(256,256);for(let i=0;i<22;i++){fg.rotate(Math.PI*2/22);const l=fg.createLinearGradient(0,0,70,0);l.addColorStop(0,'#8d97a6');l.addColorStop(1,'#1b2028');fg.fillStyle=l;fg.beginPath();fg.moveTo(18,-60);fg.quadraticCurveTo(48,-160,8,-250);fg.lineTo(62,-244);fg.quadraticCurveTo(84,-150,34,-55);fg.fill();}
  const fan=new THREE.MeshStandardMaterial({map:tx(fc),roughness:.35,metalness:.7});
  const P={paint:[fus],white:[],grey:[],metal:[],dark:[],hot:[],fan:[],fin:[],gold:[]},GE={metal:[],tire:[],white:[]};
  const W=[[1.6,20.2,14.2,-1.75,.13],[4,22.6,11.8,-1.45,.125],[10.2,27.2,7.6,-.72,.11],[20,33.8,5,.62,.10],[27,38.6,3.45,1.75,.095],[30,41,2.45,2.45,.09],[31.8,43.3,1.35,3.2,.09],[32.6,45.3,.35,3.85,.09]];
  const yA=a=>lerpT(W,a);
  for(const s of[-1,1]){P.grey.push(wing(W,s,undefined,48));
    P.metal.push(wing(W.map(w=>[w[0],w[1]-.05,w[2]*.075,w[3]+.004*w[2],w[4]*4.6]).slice(1,6),s,undefined,30)); // 前縁スラット
    P.grey.push(wing([[3.4,33.6,2.5,-1.95,.1],[10,34.2,1.9,-1.15,.1]],s),wing([[10.6,34.4,1.75,-1.05,.1],[20.5,38.4,1.2,.38,.1]],s)); // 離陸フラップ
    for(const a of[6.2,13.4,18.2]){const w=yA(a),x=new THREE.SphereGeometry(1,16,12);x.scale(.27,.34,2.4);x.rotateX(.1);x.translate(a*s,w[3]-.5,w[1]+w[2]-.7);P.white.push(x);}
    P.white.push(wing([[.7,55.2,6.6,1.0,.1],[5,58.3,4.6,1.45,.095],[9.6,61.7,2.5,1.95,.09],[10.1,62.6,1.5,2,.09]],s));
    // エンジン
    const ex=10.2*s,ey=-2.75,ez=21.6;P.white.push(lathe([[1.62,.32],[1.78,.75],[1.93,1.7],[1.95,2.9],[1.82,4.3],[1.56,5.6],[1.5,5.62],[1.44,5.3]],ex,ey,ez));P.metal.push(lathe([[1.42,.5],[1.42,.2],[1.49,.05],[1.57,.05],[1.64,.35]],ex,ey,ez));
    P.dark.push(lathe([[1.42,.5],[1.4,1.4],[1.42,2.2]],ex,ey,ez),lathe([[1.45,5.3],[.9,5.0]],ex,ey,ez));P.hot.push(lathe([[1.02,4.7],[.98,6.2],[.66,7.4],[.6,7.4]],ex,ey,ez),lathe([[.5,6.9],[.4,7.7],[0,8.6]],ex,ey,ez));
    const d=new THREE.CircleGeometry(1.41,48);d.rotateY(Math.PI);d.translate(ex,ey,ez+1.25);P.fan.push(d);P.metal.push(lathe([[0,.75],[.22,.95],[.4,1.24]],ex,ey,ez,24));
    P.white.push(wing([[-2.0,24.6,7.4,0,.055],[-1.0,23.6,8.6,0,.055],[-.55,24.4,8.6,0,.05]],1,(a,z,y)=>[ex+y,a,z],8));
    // 主脚
    const gx=5.35*s;GE.metal.push(cyl(.21,.21,3.1,gx,-3.0,PIVOT),cyl(.1,.1,2.4,gx-s*.75,-2.7,PIVOT-.3),cyl(.13,.13,2.3,gx,-4.62,PIVOT,'z'));for(const z of[-.78,.78]){GE.metal.push(cyl(.09,.09,1.5,gx,-4.62,PIVOT+z,'x'));for(const w of[-.62,.62]){GE.tire.push(tyre(.68,.46,gx+w,-4.62,PIVOT+z));GE.metal.push(cyl(.3,.3,.48,gx+w,-4.62,PIVOT+z,'x'));}}
    GE.white.push(new THREE.BoxGeometry(.06,1.7,2.1).translate(gx+s*.55,-2.9,PIVOT));}
  function tyre(r,w,x,y,z){const g=new THREE.LatheGeometry([[r*.5,-w/2],[r*.86,-w/2],[r*.98,-w*.32],[r,0],[r*.98,w*.32],[r*.86,w/2],[r*.5,w/2]].map(p=>new THREE.Vector2(...p)),28);g.rotateZ(Math.PI/2);g.translate(x,y,z);return g;}
  GE.metal.push(cyl(.15,.15,2.6,0,-3.45,6.4),cyl(.07,.07,.9,0,-4.78,6.4,'x'));for(const w of[-.33,.33]){GE.tire.push(tyre(.52,.34,w,-4.78,6.4));GE.metal.push(cyl(.22,.22,.36,w,-4.78,6.4,'x'));}for(const s of[-1,1])GE.white.push(new THREE.BoxGeometry(.05,.9,1.9).translate(s*.55,-3.15,7.2));
  {const b=new THREE.SphereGeometry(1,32,20);b.scale(2.75,1.35,9.5);b.translate(0,-2.2,29);P.white.push(b);}
  const FS=[[1.9,48.5,13.2,0,.05],[2.9,51.3,10.4,0,.075],[4.5,53.4,8.6,0,.09],[11.6,60.1,3.9,0,.09],[12.3,61.2,2.6,0,.085],[12.5,62.1,1.4,0,.08]];
  P.fin.push(wing(FS,1,(a,z,y)=>[y,a,z],30));
  P.gold.push(wing([[5.6,54.45,7.9,0,.105],[6.3,55.1,7.45,0,.105]],1,(a,z,y)=>[y,a+(z-54)*.33,z],3).scale(1.04,1,1));P.gold.pop(); // 帯は使わない（輪郭が乱れる）
  const mats={paint,white,grey,metal,dark,hot,fan,fin,gold,tire},parts=[],gear=[];
  for(const k in P)if(P[k].length)parts.push([k,merge(P[k]),mats[k]]);for(const k in GE)gear.push([k,merge(GE[k]),mats[k]]);
  // 灯火 [x,y,z,色,大きさ,点滅]
  const lights=[[-32,3.4,44,0xff3a2a,1.7,0],[32,3.4,44,0x35ff80,1.7,0],[0,.9,66,0xffffff,1.5,0],[0,3.2,24,0xff2a1a,2.6,2],[0,-3.7,31,0xff2a1a,2.6,2],[-32,3.4,44.6,0xffffff,3,4],[32,3.4,44.6,0xffffff,3,4],[-3.2,-1.6,21.4,0xfff3dc,4.2,0],[3.2,-1.6,21.4,0xfff3dc,4.2,0],[0,-3.4,6.1,0xfff3dc,3.4,0]];
  return{parts,gear,lights,mats};
}
