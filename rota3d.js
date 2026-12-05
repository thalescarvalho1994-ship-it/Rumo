/* Rota do ano em 3D. Dados vêm do plano (ponte.js). Desenha só com a aba aberta e para sozinha. */
export async function iniciaRota(box,D){
const $=s=>box.querySelector(s),cv=$('#sea');
const CIC=D.ciclos.map(c=>c.datas),N=CIC.length;
function fallback(){box.classList.add('flatmode');$('#fb').innerHTML=D.ciclos.map((c,i)=>`<div class="sli" style="--c:${i<D.atual?'#39FF88':i===D.atual?'#00C2FF':'#33547f'}"><div><p>Ciclo ${i+1}${i===D.atual?' · você está aqui':''}</p><small>${c.datas} · ${c.farol}</small></div></div>`).join('');return{show(){},hide(){},update(){},resize(){},morta:true}}
let T,R;try{T=await import('./vendor/three.module.min.js');R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'low-power'})}catch(e){console.warn(e);return fallback()}

R.setPixelRatio(Math.min(1.75,devicePixelRatio||1));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const S=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.5,600);
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
S.background=tex(4,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#01040c');g.addColorStop(.55,'#062042');g.addColorStop(1,'#020a18');x.fillStyle=g;x.fillRect(0,0,w,h)});
S.fog=new T.Fog(0x041830,45,135);
S.add(new T.HemisphereLight(0x9cc8ff,0x06101f,1.15));const moon=new T.DirectionalLight(0xdcecff,2);moon.position.set(-20,30,14);S.add(moon);const rim=new T.DirectionalLight(0x00c2ff,.9);rim.position.set(20,8,-25);S.add(rim);
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.65,metalness:.15,flatShading:true,...o});
const E=c=>new T.MeshBasicMaterial({color:c});
const mesh=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const B=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const glowT=tex(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const glow=(c,s,x,y,z,p=S,o=.9)=>{const q=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,blending:T.AdditiveBlending,depthWrite:false,opacity:o}));q.position.set(x,y,z);q.scale.setScalar(s);p.add(q);return q};
/* estrelas */
{const a=[];let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<500;i++)a.push(rnd()*360-100,12+rnd()*90,-60-rnd()*120);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));S.add(new T.Points(g,new T.PointsMaterial({color:0xbfdcff,size:.35,fog:false})))}
/* água */
const U={t:{value:0}};
const water=new T.Mesh(new T.PlaneGeometry(420,220,210,110),new T.ShaderMaterial({uniforms:U,vertexShader:`uniform float t;varying vec3 w;void main(){vec3 p=position;p.z+=sin(p.x*.55+t)*.07+sin(p.y*.8-t*1.3)*.06+sin((p.x+p.y)*1.3+t*2.)*.04;w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
fragmentShader:`uniform float t;varying vec3 w;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));vec3 v=normalize(cameraPosition-w);float f=pow(1.-abs(dot(n,v)),3.);float s=pow(max(dot(reflect(-normalize(vec3(-.5,.6,-.6)),n),v),0.),38.);vec3 c=mix(vec3(.006,.035,.085),vec3(.012,.12,.25),f)+vec3(.35,.75,1.)*s*.35;vec2 g=abs(fract(w.xz/8.)-.5);c+=vec3(0.,.12,.2)*step(.495,max(g.x,g.y));float d=length(w-cameraPosition);c=mix(c,vec3(.012,.09,.19),smoothstep(45.,135.,d));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));water.rotation.x=-Math.PI/2;water.position.x=75;S.add(water);
/* rio neon */
const pts=[];for(let i=-2;i<=24;i++)pts.push(new T.Vector3(i*7,0,Math.sin(i*.72)*5.5));
const curve=new T.CatmullRomCurve3(pts),at=u=>curve.getPointAt(u),tan=u=>curve.getTangentAt(u),side=u=>{const t=tan(u);return new T.Vector3(-t.z,0,t.x).normalize()};
function ribbon(u0,u1,w,map,color,op,y){const n=Math.max(2,Math.ceil((u1-u0)*420)),p=[],uv=[],ix=[];for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n,c=at(u),s=side(u);for(const k of[-1,1]){p.push(c.x+s.x*w*k,y,c.z+s.z*w*k);uv.push(u*60,(k+1)/2)}if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return new T.Mesh(g,new T.MeshBasicMaterial({map,color,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))}
const flow=tex(128,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,0],[.08,.95],[.16,.18],[.5,.3],[.84,.18],[.92,.95],[1,0]].forEach(s=>g.addColorStop(s[0],`rgba(255,255,255,${s[1]})`));x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=5;x.beginPath();x.moveTo(40,20);x.lineTo(62,32);x.lineTo(40,44);x.stroke()});flow.wrapS=T.RepeatWrapping;
S.add(ribbon(0,1,1.7,flow,0x00c2ff,.8,.28));
let trail=null;
/* ilhas das margens: relevo natural (areia, mata e pedra) com árvores */
{let r=11;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;const areia=new T.Color(0x7d6f55),mata=new T.Color(0x245a3e),mata2=new T.Color(0x1b4834),pedra=new T.Color(0x55595a);
 const formas=[0,1,2,3].map(k=>{const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position,cor=[];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=1+.22*Math.sin(x*3.1+k*1.7)*Math.sin(z*2.7+k*2.3)+.11*Math.sin((x+y*2+z)*5.3+k);const alto=Math.max(-.12,y);p.setXYZ(i,x*n,alto*(.34+.22*Math.max(0,Math.sin(x*2.2+z*1.6+k*2)))*n*(1+alto),z*n)}
  for(let i=0;i<p.count;i+=3){const h=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,v=Math.abs(Math.sin(p.getX(i)*17+p.getZ(i)*11+k));const c=h<.065?areia:h>.4||v<.07?pedra:v>.55?mata:mata2;for(let j=0;j<3;j++)cor.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(cor,3));g.computeVertexNormals();return g});
 const terra=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,flatShading:true,emissive:0x03100c});
 const espuma=new T.MeshBasicMaterial({color:0x2a9fd0,transparent:true,opacity:.16,depthWrite:false,blending:T.AdditiveBlending});const anel=new T.RingGeometry(.92,1.16,28);anel.rotateX(-Math.PI/2);
 const arv=[],o3=new T.Object3D(),v=new T.Vector3();
 for(let i=0;i<70;i++){const u=i/70,s=side(u),k=(i%2?1:-1)*(8.4+rnd()*13),c=at(u).clone().addScaledVector(s,k),rad=1.1+rnd()*2.2,f=i%4;const o=mesh(formas[f],terra,c.x,.12,c.z);o.scale.set(rad,rad*(.62+rnd()*.4),rad*(.75+rnd()*.35));o.rotation.y=rnd()*6.3;o.updateMatrix();
  mesh(anel,espuma,c.x,.19,c.z).scale.copy(o.scale).setY(1);
  const p=formas[f].attributes.position;for(let t=0;t<14;t++){v.fromBufferAttribute(p,(rnd()*p.count)|0);if(v.y<.1||v.y>.42)continue;v.applyMatrix4(o.matrix);arv.push([v.x,v.y,v.z,.7+rnd()*.7])}}
 const cone=new T.ConeGeometry(.17,.52,6);cone.translate(0,.22,0);const im=new T.InstancedMesh(cone,M(0x2c6e48,{emissive:0x05170e}),arv.length);arv.forEach((a,i)=>{o3.position.set(a[0],a[1],a[2]);o3.scale.setScalar(a[3]);o3.updateMatrix();im.setMatrixAt(i,o3.matrix)});S.add(im)}
const placas=[],pv=new T.Vector3();
function ajustaPlacas(){S.updateMatrixWorld();for(const[o,w,h]of placas){const k=Math.max(.45,Math.min(1.12,cam.position.distanceTo(o.getWorldPosition(pv))/26));o.scale.set(w*k,h*k,1)}}
const label=(a,b,col)=>{const t=tex(320,128,x=>{x.fillStyle='rgba(3,12,28,.9)';x.strokeStyle=col;x.lineWidth=4;x.beginPath();x.roundRect(4,4,312,120,16);x.fill();x.stroke();x.textAlign='center';x.fillStyle='#fff';x.font="700 48px 'Chakra Petch',sans-serif";x.fillText(a,160,58);x.fillStyle=col;x.font="600 32px 'Chakra Petch',sans-serif";x.fillText(b,160,102)});const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,fog:false}));s.scale.set(3.6,1.44,1);s.renderOrder=5;placas.push([s,3.6,1.44]);return s};
const hits=[],spots=[],CC=[0xff8a3d,0xff4d5e,0x3d8bff,0x2ee87a,0xffd23f,0xa26bff,0x19d3e6];
const beams=[],farois=[];
const conc=M(0x3a516e),dark=M(0x16273f),white=M(0xe8f1ff),red=M(0xe0404f),yellow=M(0xffb63d,{emissive:0x5a3200});
const gruas=[];
const poste=M(0x8fa3b8),lampada=E(0xfff0cf),chao=new T.PlaneGeometry(1.9,1.9);chao.rotateX(-Math.PI/2);const luzChao=new T.MeshBasicMaterial({map:glowT,color:0xffb35c,transparent:true,opacity:.34,blending:T.AdditiveBlending,depthWrite:false});
const cais=new T.PointLight(0xffc98a,9,12,1.5);S.add(cais);
function port(i){const u=.085+i*.075,c=at(u),s=side(u),g=new T.Group();g.position.copy(c).addScaledVector(s,-4.6);g.rotation.y=Math.atan2(-tan(u).z,tan(u).x);S.add(g);
 B(7,.6,3.6,conc,0,.45,0,g);B(7.1,.08,.12,E(0x00c2ff),0,.78,1.8,g);
 for(let k=0;k<5;k++)B(.16,1,.16,dark,-3+k*1.5,.1,1.75,g);
 const n0=g.children.length;
 for(const cx of[-1.9,1.2]){for(const a of[-.5,.5])for(const b of[-.5,.5])B(.14,2.6,.14,yellow,cx+a,2.05,.7+b,g);B(1.2,.22,1.2,yellow,cx,3.4,.7,g);B(.2,.2,3.8,yellow,cx,3.62,1.5,g);B(.1,1.1,.1,yellow,cx,4.1,.7,g);B(.34,.28,.34,white,cx,3.4,2.4,g);B(.03,1,.03,dark,cx,2.85,2.8,g);glow(0xffc24d,.9,cx,4.75,.7,g)}
 g.children.slice(n0).forEach(o=>{o.position.y=.75+(o.position.y-.75)*.7;if(!o.isSprite)o.scale.y*=.7});
 for(let k=0;k<14;k++){const m=M(CC[(k*3+i)%7]),x=-2.9+(k%7)*.62+ (k%7>3?.5:0),y=.98+(k>6?.36:0);if(k>6&&(k+i)%3==0)continue;B(.56,.33,1.05,m,x,y,-.75,g)}
 B(1.5,.9,1,white,2.9,1.2,-.9,g);B(1.55,.12,1.05,red,2.9,1.72,-.9,g);for(let k=0;k<3;k++)B(.24,.2,.02,E(0xffd98a),2.45+k*.45,1.22,-.39,g);
 gruas.push({g,simples:g.children.slice(n0)});
 for(const[px,pz]of[[-3.3,.45],[-1.0,-.45],[.12,1.55],[3.35,.35]]){B(.06,1.5,.06,poste,px,1.5,pz,g);B(.22,.07,.14,lampada,px,2.27,pz,g);glow(0xffc77a,.85,px,2.25,pz,g,.8);const c=mesh(chao,luzChao,px,.757,pz,g)}
 const l=label('Ciclo '+(i+1),CIC[i].replace(' a ',' – '),i===D.atual?'#39FF88':'#00C2FF');l.position.set(0,5.2,0);g.add(l);
 const h=B(7,5,4,new T.MeshBasicMaterial({visible:false}),0,2.5,0,g);h.userData={i,t:'Ciclo '+(i+1),d:CIC[i]+' · porto do ciclo'};hits.push(h);spots[i]=g.position.clone()}
function farol(i){const u=.122+i*.075,c=at(u),s=side(u),g=new T.Group();g.position.copy(c).addScaledVector(s,-5);S.add(g);
 const rock=mesh(new T.DodecahedronGeometry(1.35,0),M(0x1b3550),0,.15,0,g);rock.scale.y=.55;
 for(let k=0;k<5;k++)mesh(new T.CylinderGeometry(.5-k*.045-.045,.5-k*.045,.62,14),k%2?red:white,0,1.1+k*.62,0,g);
 mesh(new T.CylinderGeometry(.46,.46,.1,14),dark,0,4,0,g);mesh(new T.CylinderGeometry(.24,.24,.42,10),E(0xffe2a0),0,4.26,0,g);mesh(new T.ConeGeometry(.36,.42,12),red,0,4.7,0,g);farois.push({g,simples:g.children.slice()});glow(0xffc24d,3.4,0,4.26,0,g,.85);
 const bm=new T.Group();bm.position.y=4.26;g.add(bm);const cg=new T.ConeGeometry(1.1,8,20,1,true);cg.translate(0,-4,0);cg.rotateZ(Math.PI/2);const mm=new T.ShaderMaterial({uniforms:{op:{value:i===D.atual?.34:.12}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,vertexShader:'varying float d;varying vec3 vn,vv;void main(){d=position.x/8.;vec4 m=modelViewMatrix*vec4(position,1.);vn=normalMatrix*normal;vv=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float op;varying float d;varying vec3 vn,vv;void main(){float f=pow(abs(dot(normalize(vn),normalize(vv))),2.2);float a=op*f*pow(clamp(1.-d,0.,1.),1.7);gl_FragColor=vec4(1.,.84,.52,a);}'});mesh(cg,mm,0,0,0,bm);bm.rotation.y=i*1.7;beams.push(bm);
 const h=B(2,5,2,new T.MeshBasicMaterial({visible:false}),0,2.5,0,g);h.userData={i,t:D.ciclos[i].farol,d:'Farol: simulado do ciclo '+(i+1)+', feito fora do app'};hits.push(h)}
for(let i=0;i<N;i++){port(i);farol(i)}
/* navio, no estilo da imagem enviada */
const ship=new T.Group();S.add(ship);
{const sh=new T.Shape();sh.moveTo(-3.3,-.55);sh.lineTo(2.2,-.6);sh.quadraticCurveTo(3.2,-.45,3.75,0);sh.quadraticCurveTo(3.2,.45,2.2,.6);sh.lineTo(-3.3,.55);sh.quadraticCurveTo(-3.55,0,-3.3,-.55);
 const ex=(d,y,m,k=1)=>{const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:10});g.rotateX(-Math.PI/2);const o=mesh(g,m,0,y,0,ship);o.scale.set(k,1,k);return o};
 ex(.16,.2,M(0x7a1f2b),.97);ex(.07,.36,E(0x39ff88),1.005);ex(.46,.43,M(0x0d6b38,{emissive:0x063c1f,metalness:.45,roughness:.4}));ex(.05,.89,E(0x8cffc0),1.01);ex(.05,.9,M(0x0b3d26),.98);
 const rib=tex(128,64,x=>{x.fillStyle='#fff';x.fillRect(0,0,128,64);x.fillStyle='rgba(0,0,0,.3)';for(let i=6;i<128;i+=11)x.fillRect(i,5,4,54);x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=5;x.strokeRect(0,0,128,64)});
 const gs=[0x39ff88,0x17a352,0x0e7a3e,0x7ee02a,0x22c968,0x0b5c30].map(c=>M(c,{map:rib,emissive:c,emissiveIntensity:.16}));
 for(let x=0;x<8;x++){const h=2+((x*5)%3);for(let y=0;y<h;y++)for(let z=-1;z<=1;z++){if(x==7&&(y>1))continue;B(.53,.24,.3,gs[(x*7+y*3+z*2+13)%6],-1.78+x*.57,1.07+y*.25,z*.315,ship)}}
 const win=tex(64,128,x=>{x.fillStyle='#dfe9e4';x.fillRect(0,0,64,128);x.fillStyle='#39ff88';for(let y=12;y<120;y+=22)for(let i=8;i<60;i+=17)x.fillRect(i,y,8,7)});
 B(.58,1.3,.92,M(0xffffff,{map:win,emissive:0xffffff,emissiveMap:win,emissiveIntensity:.25}),-2.55,1.6,0,ship);B(.72,.22,1.22,white,-2.52,2.33,0,ship);B(.74,.07,1.18,E(0x39ff88),-2.5,2.36,0,ship);B(.34,.6,.4,dark,-3,2.25,0,ship);B(.05,.8,.05,white,-2.5,2.85,0,ship);B(.5,.04,.04,white,-2.5,3.05,0,ship);
 for(const z of[-.5,.5]){const o=mesh(new T.CapsuleGeometry(.1,.3,3,8),M(0xff9420,{emissive:0x5a2a00}),-3.05,1.2,z,ship);o.rotation.z=Math.PI/2}
 B(.05,.7,.05,E(0x39ff88),3.05,1.3,0,ship);glow(0x39ff88,.7,3.05,1.68,0,ship);glow(0x39ff88,7,0,.4,0,ship,.14);}
const PROA=Math.PI/2,velho=ship.children.slice();
/* navio 3D (arquivo .glb gerado no Tripo); se não carregar, fica o desenho simples */
async function lerGLB(url){const buf=await (await fetch(url)).arrayBuffer(),dv=new DataView(buf),n=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n))),ini=28+n;
 const vista=i=>{const v=j.bufferViews[i];return[ini+(v.byteOffset||0),v.byteLength]};
 const atr=(i,k)=>{const a=j.accessors[i],[o]=vista(a.bufferView),Tipo={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType];return new T.BufferAttribute(new Tipo(buf,o+(a.byteOffset||0),a.count*k),k)};
 const p=j.meshes[0].primitives[0],g=new T.BufferGeometry();g.setAttribute('position',atr(p.attributes.POSITION,3));g.setAttribute('normal',atr(p.attributes.NORMAL,3));if(p.attributes.TEXCOORD_0!=null)g.setAttribute('uv',atr(p.attributes.TEXCOORD_0,2));g.setIndex(atr(p.indices,1));
 return{buf,j,vista,p,g}}
async function navioReal(){const{buf,j,vista,p,g}=await lerGLB('img/navio.glb');
 const mat=j.materials[p.material||0],foto=async(ref,cor)=>{const im=j.images[j.textures[ref.index].source],[o,l]=vista(im.bufferView),t=new T.Texture(await createImageBitmap(new Blob([new Uint8Array(buf,o,l)],{type:im.mimeType})));t.flipY=false;t.anisotropy=8;if(cor)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
 const[base,rel]=await Promise.all([foto(mat.pbrMetallicRoughness.baseColorTexture,true),foto(mat.normalTexture)]);
 const casco=new T.Mesh(g,new T.MeshStandardMaterial({map:base,normalMap:rel,roughness:.6,metalness:.12,emissive:0xffffff,emissiveMap:base,emissiveIntensity:.36}));
 nomeNoCasco(casco.material);
 casco.scale.setScalar(7.4);casco.rotation.y=PROA;casco.position.y=-.18;velho.forEach(o=>ship.remove(o));ship.add(casco);glow(0x39ff88,7,0,.4,0,ship,.14);if(on)wake();else R.render(S,cam)}
/* nome, linha de carga e marcas de calado pintados no próprio casco (proa em +z, no modelo) */
function nomeNoCasco(m){const nome=tex(512,140,x=>{x.clearRect(0,0,512,140);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='700 128px Arial,sans-serif';x.fillText('RUMO',256,76,500)});
 const calado=tex(64,256,x=>{x.clearRect(0,0,64,256);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='700 44px Arial,sans-serif';['8','·','6','·','4'].forEach((d,i)=>x.fillText(d,32,28+i*50))});
 nome.anisotropy=calado.anisotropy=8;
 const fn=`varying vec3 vC;uniform sampler2D uNome,uCalado;
 float marcas(vec3 p){float a=0.,u;
  if(abs(p.x)>.045&&p.z>.205&&p.z<.385&&p.y>.096&&p.y<.146){u=(p.z-.205)/.18;if(p.x>0.)u=1.-u;a=texture2D(uNome,vec2(u,(p.y-.096)/.05)).a;}
  if(p.z<-.430&&abs(p.x)<.078&&p.y>.118&&p.y<.160)a=texture2D(uNome,vec2((.078-p.x)/.156,(p.y-.118)/.042)).a;
  if(abs(p.x)>.05&&p.y>.030&&p.y<.094){float z0=p.z>0.?.318:-.300;if(p.z>z0&&p.z<z0+.018){u=(p.z-z0)/.018;if(p.x>0.)u=1.-u;a=max(a,texture2D(uCalado,vec2(u,(p.y-.030)/.064)).a);}}
  if(abs(p.x)>.08){float r=length(vec2(p.z,p.y-.080));if((r<.0095&&r>.007)||(abs(p.y-.080)<.0012&&abs(p.z)<.015))a=1.;}
  return a;}
`;
 m.onBeforeCompile=s=>{s.uniforms.uNome={value:nome};s.uniforms.uCalado={value:calado};
  s.vertexShader='varying vec3 vC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvC=position;');
  s.fragmentShader=fn+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat mk=marcas(vC);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86),mk);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(.2),mk);')};
 m.customProgramCacheKey=()=>'casco-rumo'}
/* o farol veio do Tripo sem cor: pintado aqui por altura e posição */
function pintaFarol(m){const v=h=>{const c=new T.Color(h);return`vec3(${c.r.toFixed(5)},${c.g.toFixed(5)},${c.b.toFixed(5)})`};
 /* lado, centro x, metade da largura, base, topo */
 const janelas=[[1,.055,.021,.610,.662],[1,.057,.022,.425,.480],[1,.115,.019,.200,.254],[-1,0,.022,.425,.478],[-1,0,.022,.200,.254]]
  .map(([l,cx,w,a,b])=>`janela(p,c,${l.toFixed(1)},${(l>0?cx:-cx).toFixed(3)},${w},${a},${b});`).join('');
 const fn=`varying vec3 vFarol;
 float ruido(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
 void janela(vec3 p,inout vec3 c,float l,float cx,float w,float a,float b){float dx=abs(p.x-cx);if(p.z*l>0.&&dx<w+.008&&p.y>a-.016&&p.y<b+.008)c=(dx<w*.72&&p.y>a&&p.y<b-.005)?${v('#16212c')}:${v('#bdb4a2')};}
 vec3 corFarol(vec3 p){float r=length(p.xz),y=p.y;vec3 c;
  if(y<.095||(y<.108&&r>.185))return mix(${v('#6d655b')},${v('#4e4a45')},ruido(floor(p*17.)))*(.85+.3*ruido(floor(p*90.)));
  if(y<.690){c=mod(floor((y-.095)/.119),2.)>.5?${v('#e9e4d8')}:${v('#a82a24')};
   if(p.z>0.&&abs(p.x+.075)<.043&&y<.238)c=(abs(p.x+.075)<.031&&y<.222)?${v('#4a2c18')}:${v('#bdb4a2')};
   ${janelas}
   return c*(.93+.07*ruido(floor(p*45.))-.4*max(0.,.2-y)*ruido(floor(vec3(p.x,0.,p.z)*60.)));}
  if(y<.787)return ${v('#24272b')};
  if(y<.876)return (r>.0815||y<.797||y>.868)?${v('#24272b')}:${v('#f3d58a')};
  if(y<.945)return ${v('#7c241f')};
  return ${v('#24272b')};}
`;
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vFarol;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFarol=position;');
  s.fragmentShader=fn+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=corFarol(vFarol);')}}
const reais=[];
async function farolReal(){const{g}=await lerGLB('img/farol.glb');const m=new T.MeshStandardMaterial({roughness:.78,metalness:.05,emissive:0x0a0c10});pintaFarol(m);
 for(let k=0;k<2;k++){const o=new T.Mesh(g,m);o.scale.setScalar(5.1);o.position.y=-.06;reais.push(o)}if(on)wake();else{trocaFarois();R.render(S,cam)}}
/* o modelo detalhado é pesado: aparece só nos dois faróis mais próximos da vista */
function trocaFarois(){if(!reais.length)return;const perto=farois.map(f=>[f.g.position.distanceToSquared(cur.tg),f]).sort((a,b)=>a[0]-b[0]);perto.forEach(([,f],i)=>{const real=i<2;f.simples.forEach(o=>o.visible=!real);if(real&&reais[i].parent!==f.g)f.g.add(reais[i])})}
/* o guindaste também veio sem cor: pintado no shader por posição (lança no eixo x) */
function pintaGrua(m){const v=h=>{const c=new T.Color(h);return`vec3(${c.r.toFixed(5)},${c.g.toFixed(5)},${c.b.toFixed(5)})`};
 const fn=`varying vec3 vGrua;
 vec3 corGrua(vec3 p){float x=p.x,y=p.y;vec3 verm=${v('#c8322a')},branco=${v('#e6e3da')},escuro=${v('#2a2e33')},cinza=${v('#aeb4b8')},amar=${v('#e8b21c')},vidro=${v('#15324a')};
  if(y<.048)return escuro;
  if(x>.004&&x<.135&&y<.300&&y>.236)return amar;
  if(x>.004&&x<.135&&y<.378)return y>.340?branco:escuro;
  if(x>-.125&&x<-.050&&y>.322&&y<.377)return (y>.334&&y<.360)?vidro:branco;
  if(x<-.250&&y>.447&&y<.537&&abs(p.z)<.150)return y>.524?cinza:branco;
  if(x>.395&&y>.370&&y<.440)return mod(floor((x-.395)/.026),2.)>.5?verm:branco;
  if(y>.427&&y<.449)return cinza;
  if(y>.199&&y<.218&&x>-.30&&x<-.03)return cinza;
  if(y>.590)return verm;
  if(y>.449&&!(x>-.118&&x<-.066)&&!(x<-.262&&y<.470))return branco;
  return verm;}
`;
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vGrua;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGrua=position;');
  s.fragmentShader=fn+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=corGrua(vGrua);')};
 brilha(m,'grua')}
/* luz própria suave para as cores não sumirem à noite; "luz" acende janelas e lâmpadas */
function brilha(m,chave){const antes=m.onBeforeCompile;m.onBeforeCompile=s=>{antes(s);s.fragmentShader='vec3 luz=vec3(0.);\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.12+luz;')};m.customProgramCacheKey=()=>chave}
/* armazém, contêineres, rebocador e lancha: também sem cor, pintados no shader */
const hx=h=>{const c=new T.Color(h);return`vec3(${c.r.toFixed(5)},${c.g.toFixed(5)},${c.b.toFixed(5)})`};
function pintado(chave,corpo,uni={}){const m=new T.MeshStandardMaterial({roughness:.66,metalness:.12,flatShading:true,emissive:0x0a0c10});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  s.fragmentShader='varying vec3 vP;\n'+Object.keys(uni).map(k=>`uniform sampler2D ${k};\n`).join('')+'vec3 cor(vec3 p,vec3 n){\n'+corpo+'\n}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=cor(vP,normalize(cross(dFdx(vP),dFdy(vP))));')};
 brilha(m,chave);return m}
/* armazém: cores da imagem de referência (telhado vinho, chapa cinza, base de concreto, anexo claro) */
const corArmazem=`float x=p.x,y=p.y,z=p.z,x2=x;bool fr=z>.10,tras=z<-.15;
 if(y>.2895)return ${hx('#b9bec2')}*(.85+.3*step(.5,fract(x*300.)));
 if(y>.222&&abs(n.y)>.6)return ${hx('#8e2b27')}*(.82+.3*step(.5,fract(x*95.)));
 if(y>.2215&&y<.2345&&(z>.14||z<-.2))return ${hx('#c9cdd0')};
 if(y<.0165)return ${hx('#7d7a74')};
 if(x<.2535&&z>.165&&y<.060){if(y>.046)return ${hx('#d4a72c')};return ${hx('#8d8981')}*(.9+.1*step(.04,fract(x*17.)));}
 if(x>.224&&x<.280&&z>.17&&y<.078&&y>.040)return ${hx('#e0b126')};
 if(z>.12&&y<.230&&(abs(x+.467)<.007||abs(x+.177)<.006||abs(x+.138)<.006||abs(x-.044)<.006||abs(x-.252)<.006||abs(x-.484)<.006))return ${hx('#d5d8da')};
 vec3 vidro=${hx('#233240')},caixilho=${hx('#5d646a')};
 if(fr&&y>.180&&y<.215){float c1=-.317,c2=-.060,c3=.183;if(abs(x-c1)<.013||abs(x-c2)<.013||abs(x-c3)<.013){if(y<.190){luz=${hx('#ffd27a')}*1.6;return ${hx('#ffe3a1')};}return ${hx('#3a3f44')};}}
 if(x>.2535){
  bool jan=false;float jx=0.,jy=0.;
  if(fr){if(y>.179&&y<.212&&x>.282&&x<.368){jan=true;jx=(x-.282)/.086;jy=(y-.179)/.033;}
   if(x>.377&&x<.459&&((y>.179&&y<.212)||(y>.078&&y<.116))){jan=true;jx=(x-.377)/.082;jy=y>.15?(y-.179)/.033:(y-.078)/.038;}}
  if(tras&&x>.383&&x<.452&&((y>.178&&y<.213)||(y>.078&&y<.117))){jan=true;jx=(x-.383)/.069;jy=y>.15?(y-.178)/.035:(y-.078)/.039;}
  if(jan){if(fract(jx*4.)<.1||fract(jy*2.)<.1||jx<.04||jx>.96||jy<.06||jy>.94)return caixilho;luz=${hx('#ffc766')}*.95;return ${hx('#ffe0a0')};}
  if(fr&&x>.268&&x<.352&&y>.132&&y<.152&&z>.19)return ${hx('#8e2b27')};
  if(fr&&x>.305&&x<.342&&y<.105)return(y>.072&&y<.097&&abs(x-.3235)<.012)?vidro:${hx('#767d83')};
  if(tras&&x>.313&&x<.345&&y>.068&&y<.170)return ${hx('#767d83')};
  if(y<.050)return ${hx('#98948b')};
  return ${hx('#ddd8cc')};}
 if(fr&&y>.054&&y<.174&&((x>-.380&&x<-.225)||(x>-.113&&x<.020)||(x>.093&&x<.227)))return ${hx('#8b9094')}*(.72+.38*step(.35,fract(y*190.)));
 if(y<.082)return ${hx('#9b968d')};
 float t=abs(n.x)>.7?z:x2;return ${hx('#c3c7ca')}*(.84+.2*step(.5,fract(t*105.)));`;
/* seis contêineres: 3 embaixo, 2 no meio, 1 em cima */
const corConteiner=`float x=p.x,y=p.y,z=p.z,x0,x1,y0,y1;vec3 c;
 if(y<.345){y0=0.;y1=.342;if(x<-.156){x0=-.466;x1=-.156;c=${hx('#b3342c')};}else if(x<.160){x0=-.156;x1=.160;c=${hx('#2463a8')};}else{x0=.160;x1=.468;c=${hx('#2f7d4a')};}}
 else if(y<.677){y0=.345;y1=.675;if(x<.026){x0=-.272;x1=.026;c=${hx('#d9761f')};}else{x0=.026;x1=.332;c=${hx('#a52f2a')};}}
 else{y0=.677;y1=1.;x0=-.112;x1=.184;c=${hx('#2463a8')};}
 bool borda=y<y0+.028||y>y1-.022;
 if(abs(n.z)>.7){if(borda||x<x0+.018||x>x1-.018||abs(x-(x0+x1)*.5)<.006)return c*.55;float u=(x-x0)/(x1-x0);if(abs(fract(u*4.)-.5)<.05)return ${hx('#c8ccce')};return c*.92;}
 if(borda||abs(z)>.285)return c*.6;
 return c*(.8+.28*step(.5,fract(z*18.)));`;
/* rebocador: casco preto e fundo vermelho, superestrutura branca (proa em -x) */
const corRebocador=`float x=p.x,y=p.y,z=p.z,az=abs(z);
 float anel=length(vec2(x-.020,y-.122));if(az>.046&&anel<.023&&anel>.008&&y<.146)return ${hx('#e4571e')};
 float bw=x<-.10?.109:(x<0.?.101:.095+.09*x);
 if(az<.064&&x>-.056&&x<.089&&y>.088){
  if(y>.262&&x<.04)return ${hx('#e8e8e4')};
  if(y>.205){if(x>.05)return ${hx('#aab0b4')};if(x<-.012&&y<.232)return ${hx('#c1272d')};if(x<-.004&&y<.246)return ${hx('#dfe0dc')};return ${hx('#1d2024')};}
  if(y>.197)return x>.05?${hx('#aab0b4')}:${hx('#e8e8e4')};
  if(x>.052&&y>.154)return ${hx('#b8bec3')};
  if(x>.054&&y>.128)return ${hx('#1d2024')};
  if(y>.182&&x<.045)return ${hx('#c1272d')};
  if(y>.155&&y<.179&&x<.040&&abs(n.y)<.7)return fract((abs(n.x)>.7?z:x)*55.)<.14?${hx('#e8e8e4')}:${hx('#1f3440')};
  return ${hx('#e6e6e1')};}
 if(x>-.078&&x<=-.056&&az<.07&&y>.092&&y<.152)return fract(y*95.)<.45?${hx('#1d2024')}:${hx('#e8b21c')};
 if(y<.036+.05*max(0.,-x-.12))return ${hx('#8c2d28')};
 if(y>.080&&y<.098&&az<.064&&n.y>.8&&x>-.17&&x<.17)return ${hx('#4d5a55')};
 if(y<bw)return ${hx('#17191d')};
 if(x<-.07&&y<.145)return ${hx('#202328')};
 return ${hx('#2a2e33')};`;
/* lancha do prático: casco laranja, cabine branca e PILOT nas laterais (proa em -x) */
const corLancha=`float x=p.x,y=p.y,z=p.z,az=abs(z);
 float anel=length(vec2(x-.117,y-.085));if(az>.040&&anel<.018&&anel>.006)return ${hx('#e4571e')};
 if(y<.015)return ${hx('#7a2a1e')};
 if(y<.056)return ${hx('#e9601c')};
 if(y<.0715&&(az>.040||abs(n.y)<.6))return ${hx('#17191d')};
 bool cab=x>-.098&&x<.112&&az<.056&&y<.137;
 if(y<.0765&&!(cab&&y>.0735))return n.y>.7?${hx('#a7adb0')}:${hx('#e9601c')};
 if(cab){
  if(y>.126)return(n.y>.7&&x>.045&&y>.1325)?${hx('#e9601c')}:${hx('#eceae4')};
  if(y>.101&&y<.122&&x>-.047&&x<.070){if(x<-.022)return ${hx('#213743')};if(az>.030&&((x>-.018&&x<.006)||(x>.012&&x<.036)||(x>.042&&x<.066)))return ${hx('#213743')};}
  if(az>.030&&x>-.034&&x<.076&&y>.0795&&y<.0985){float u=(x+.034)/.11;if(z<0.)u=1.-u;if(texture2D(letra,vec2(u,(y-.0795)/.019)).a>.5)return ${hx('#101215')};}
  if(y<.080)return ${hx('#e9601c')};
  return ${hx('#eceae4')};}
 if(y>.163&&y<.183&&x>.052&&x<.088)return ${hx('#eceae4')};
 if(y>.136&&y<.156&&x>-.004&&x<.030)return ${hx('#e4e4de')};
 return ${hx('#c3c9cd')};`;
const letreiro=(txt,w,h,fonte,cor='#fff')=>{const t=tex(w,h,x=>{x.clearRect(0,0,w,h);x.fillStyle=cor;x.textAlign='center';x.textBaseline='middle';x.font=fonte;x.fillText(txt,w/2,h/2+h*.04,w*.96)});t.anisotropy=8;return t};
const pares=[],flutua=[];let reboque,pratico,rastroR,rastroP;
/* barcos balançando; a lancha do prático se afasta e volta a encostar no navio */
function anima(t){if(!pratico)return;const fase=(1-Math.cos(t*.55))/2,vz=Math.sin(t*.55);
 pratico.position.set(-1.7-1.5*fase,-.07+Math.sin(t*2.3)*.035,1.62+1.9*fase);pratico.rotation.set(Math.sin(t*1.9)*.035,Math.PI+vz*.28,Math.sin(t*2.1)*.02);
 rastroP.position.set(pratico.position.x-1.75,.2,pratico.position.z+vz*.4);rastroP.rotation.z=-vz*.28;
 reboque.position.y=-.13+Math.sin(t*1.7+1)*.045;reboque.rotation.set(Math.sin(t*1.4)*.04,Math.PI,Math.sin(t*1.9)*.022);rastroR.material.opacity=.65+Math.sin(t*3.1)*.15;
 flutua.forEach((o,i)=>{o.position.y=-.13+Math.sin(t*1.5+i*2)*.045;o.rotation.x=Math.sin(t*1.2+i)*.04})}
async function cenarioReal(){const ler=n=>lerGLB(`img/${n}.glb`).then(r=>r.g);
 const[gg,ga,gc,gr,gl]=await Promise.all(['guindaste','armazem','containers','rebocador','lancha'].map(ler));
 const mg=new T.MeshStandardMaterial({roughness:.62,metalness:.2,flatShading:true,emissive:0x0a0c10});pintaGrua(mg);
 const ma=pintado('armazem',corArmazem),mc=pintado('conteiner',corConteiner),mr=pintado('rebocador',corRebocador),ml=pintado('lancha',corLancha,{letra:{value:letreiro('PILOT',512,96,'700 92px Arial,sans-serif')}});
 const peca=(g,m,esc,x,y,z,giro=0)=>{const o=new T.Mesh(g,m);o.scale.setScalar(esc);o.position.set(x,y,z);o.rotation.y=giro;return o};
 for(let k=0;k<3;k++)pares.push([...[-1.9,1.5].map(cx=>peca(gg,mg,3.5,cx,.75,1.65,-Math.PI/2)),peca(ga,ma,3.2,1.83,.74,-.98),
  ...[[-2.8,-1.2,1.15],[-1.55,-1.2,1.15],[-.35,-1.2,1.15],[-2.9,-.05,.9],[-.1,0,.95]].map(([cx,cz,e],n)=>peca(gc,mc,e,cx,.75,cz,n%2?Math.PI:0)),peca(gr,mr,3.8,k%2?2.3:-2.4,-.13,2.85,k%2?0:Math.PI)]);
 /* um rebocador à proa e a lancha do prático a contrabordo do navio */
 reboque=peca(gr,mr,3.8,5.6,-.13,1.25,Math.PI);pratico=peca(gl,ml,4.3,-1.7,-.07,1.72,Math.PI);
 const esteira=(w,h,op)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:wk,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false}));o.rotation.x=-Math.PI/2;ship.add(o);return o};
 rastroR=esteira(2.8,1.15,.8);rastroR.position.set(3.55,.2,1.25);rastroP=esteira(2.4,.8,.75);ship.add(reboque,pratico);anima(0);
 pares.forEach(p=>flutua.push(p[p.length-1]));
 if(on)wake();else{trocaGruas();R.render(S,cam)}}
/* cenário realista nos três portos mais próximos da vista; os demais seguem no desenho simples */
function trocaGruas(){if(!pares.length)return;const perto=gruas.map(f=>[f.g.position.distanceToSquared(cur.tg),f]).sort((a,b)=>a[0]-b[0]);perto.forEach(([,f],i)=>{const real=i<pares.length;f.simples.forEach(o=>o.visible=!real);if(real)pares[i].forEach(o=>{if(o.parent!==f.g)f.g.add(o)})})}
const wk=tex(256,64,x=>{const g=x.createLinearGradient(256,0,0,0);g.addColorStop(0,'rgba(220,250,255,.75)');g.addColorStop(1,'rgba(220,250,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(256,26);x.lineTo(0,0);x.lineTo(0,14);x.lineTo(220,32);x.lineTo(0,50);x.lineTo(0,64);x.lineTo(256,38);x.fill()});
{const w=mesh(new T.PlaneGeometry(7,2.6),new T.MeshBasicMaterial({map:wk,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),-6.6,.34,0,ship);w.rotation.x=-Math.PI/2}
const alvo=()=>.085+D.atual*.075+D.frac*.037;let prog=alvo(),goal=prog;
/* placa do navio: nome, rumo da proa na carta e avanço do ciclo */
const placaCv=document.createElement('canvas');placaCv.width=520;placaCv.height=140;const placaTx=new T.CanvasTexture(placaCv);placaTx.colorSpace=T.SRGBColorSpace;
const placa=new T.Sprite(new T.SpriteMaterial({map:placaTx,depthTest:false,fog:false}));placa.scale.set(3.1,.835,1);placas.push([placa,3.1,.835]);placa.position.set(0,3.9,0);placa.renderOrder=6;ship.add(placa);let placaTxt='';
function dadosNavio(t){const grau=Math.round((Math.atan2(t.x,-t.z)*180/Math.PI+360)%360)%360,txt=`Rumo ${String(grau).padStart(3,'0')}° · Ciclo ${D.atual+1} · ${Math.round(D.frac*100)}%`;if(txt===placaTxt)return;placaTxt=txt;
 const x=placaCv.getContext('2d');x.clearRect(0,0,520,140);x.fillStyle='rgba(3,12,28,.88)';x.strokeStyle='#39FF88';x.lineWidth=4;x.beginPath();x.roundRect(4,4,512,132,18);x.fill();x.stroke();x.textAlign='center';x.fillStyle='#fff';x.font="700 56px 'Chakra Petch',sans-serif";x.fillText('N/M RUMO',260,65);x.fillStyle='#9fe8ff';x.font="600 34px 'Chakra Petch',sans-serif";x.fillText(txt,260,115,490);placaTx.needsUpdate=true}
function place(){const c=at(prog),t=tan(prog);dadosNavio(t);ship.position.set(c.x,0,c.z);ship.rotation.y=Math.atan2(-t.z,t.x);if(trail){S.remove(trail);trail.geometry.dispose();trail.material.dispose()}trail=ribbon(0,Math.max(.01,prog-.012),.28,null,0x39ff88,.9,.32);S.add(trail)}
/* câmera */
const cur={yaw:.55,pit:.5,dist:23,tg:new T.Vector3()},to={yaw:.55,pit:.5,dist:23,tg:new T.Vector3()};let follow=true,on=false,raf=0,last=0,idle=0,flat=false;
const infoAtual=()=>`<b>Ciclo ${D.atual+1} · ${Math.round(D.frac*100)}%</b><p>${CIC[D.atual]} · farol: ${D.ciclos[D.atual].farol}</p>`;$('#tip').innerHTML=infoAtual();
const calm=()=>document.body.classList.contains('calm')||matchMedia('(prefers-reduced-motion:reduce)').matches;
function draw(dt){const k=calm()?1:Math.min(1,dt*.006);if(Math.abs(goal-prog)>.0004){prog+=(goal-prog)*k*.5;place()}if(follow)to.tg.copy(ship.position);cur.yaw+=(to.yaw-cur.yaw)*k;cur.pit+=(to.pit-cur.pit)*k;cur.dist+=(to.dist-cur.dist)*k;cur.tg.lerp(to.tg,k);
 const p=cur.pit,d=cur.dist*(cam.aspect<.8?1.18:1);cam.position.set(cur.tg.x+Math.sin(cur.yaw)*Math.cos(p)*d,Math.sin(p)*d,cur.tg.z+Math.cos(cur.yaw)*Math.cos(p)*d);cam.lookAt(cur.tg.x,cur.tg.y+1.2,cur.tg.z);trocaFarois();trocaGruas();ajustaPlacas();{let m=gruas[0].g,md=1e9;for(const f of gruas){const d=f.g.position.distanceToSquared(cur.tg);if(d<md){md=d;m=f.g}}cais.position.set(m.position.x,3.1,m.position.z)}
 if(!calm()){U.t.value+=dt*.0012;flow.offset.x-=dt*.00018;beams.forEach(b=>b.rotation.y+=dt*.0009);anima(U.t.value);ship.position.y=Math.sin(U.t.value*1.6)*.06;ship.rotation.z=Math.sin(U.t.value*1.1)*.012}R.render(S,cam)}
function loop(n){raf=0;if(!on||document.hidden)return;if(n-last>31){draw(Math.min(60,n-last));last=n}if(!calm()&&n<idle)raf=requestAnimationFrame(loop)}
function wake(){idle=performance.now()+25000;if(calm()){for(let i=0;i<3;i++)draw(1000);return}if(!raf&&on){last=performance.now()-33;raf=requestAnimationFrame(loop)}}
function resize(){const w=box.clientWidth,h=box.clientHeight;if(!w)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();wake()}
const ficha=document.createElement('div');ficha.id='ficha';ficha.hidden=true;ficha.setAttribute('role','dialog');ficha.setAttribute('aria-label','Ficha do navio RUMO');box.appendChild(ficha);
const alvoNavio=new T.Mesh(new T.BoxGeometry(7.6,2.6,2.2),new T.MeshBasicMaterial({visible:false}));alvoNavio.position.y=1;ship.add(alvoNavio);
function fichaHTML(){const a=D.atual,pct=Math.round(D.frac*100),h=v=>String(Math.round(v*10)/10).replace('.',','),prox=a+1<N?`Ciclo ${a+2} · ${CIC[a+1].replace(' a ',' – ')}`:'Este é o último porto';
 return `<button type="button" aria-label="Fechar ficha">×</button><b>N/M RUMO</b><dl><dt>Ciclo atual</dt><dd>${a+1} de ${N} · ${CIC[a].replace(' a ',' – ')}</dd><dt>Avanço no ciclo</dt><dd>${pct}%${D.total?` · ${h(D.feito)} de ${h(D.total)}h`:''}</dd></dl><i><u style="width:${pct}%"></u></i><dl><dt>Farol à frente</dt><dd>${D.ciclos[a].farol}</dd><dt>Próximo porto</dt><dd>${prox}</dd></dl>`}
function abreFicha(){ficha.innerHTML=fichaHTML();ficha.hidden=false;ficha.firstChild.onclick=fechaFicha;placa.visible=false;follow=true;to.dist=Math.min(to.dist,17);document.querySelectorAll('#chips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c=='-1'));$('#tip').innerHTML=infoAtual();wake()}
function fechaFicha(){if(ficha.hidden)return;ficha.hidden=true;placa.visible=true;wake()}
function pick(i,t,d){fechaFicha();follow=false;to.tg.copy(spots[i]);to.dist=19;$('#tip').innerHTML=`<b>${t||'Ciclo '+(i+1)}</b><p>${d||CIC[i]+' · farol '+D.ciclos[i].farol}</p>`;document.querySelectorAll('#chips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==i));wake()}
$('#chips').innerHTML='<button data-c="-1" aria-pressed="true">Meu navio</button>'+CIC.map((d,i)=>`<button data-c="${i}" aria-pressed="false">C${i+1}</button>`).join('');
$('#chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.c;if(i<0){fechaFicha();follow=true;to.dist=23;document.querySelectorAll('#chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#tip').innerHTML=infoAtual();wake()}else pick(i)};
const ps=new Map();let moved=0,pd=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ps.set(e.pointerId,[e.clientX,e.clientY]);if(ps.size==1)moved=0;pd=0;wake()};
cv.onpointermove=e=>{const o=ps.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];ps.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
 if(ps.size==2){const[a,b]=[...ps.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)to.dist=Math.max(9,Math.min(75,to.dist*pd/d));pd=d}else{to.yaw-=dx*.008;if(!flat)to.pit=Math.max(.12,Math.min(1.35,to.pit+dy*.005))}wake()};
cv.onpointerup=cv.onpointercancel=e=>{ps.delete(e.pointerId);pd=0;if(e.type=='pointerup'&&moved<9){const r=cv.getBoundingClientRect(),rc=new T.Raycaster();rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),cam);S.updateMatrixWorld();if(rc.intersectObjects([alvoNavio,placa.visible?placa:alvoNavio])[0]){abreFicha();return}fechaFicha();const h=rc.intersectObjects(hits)[0];if(h)pick(h.object.userData.i,h.object.userData.t,h.object.userData.d)}};
$('#zi').onclick=()=>{to.dist=Math.max(9,to.dist*.75);wake()};$('#zo').onclick=()=>{to.dist=Math.min(75,to.dist*1.33);wake()};
$('#flat').onclick=e=>{flat=!flat;to.pit=flat?1.45:.5;to.yaw=flat?0:.55;to.dist=flat?42:23;e.target.textContent=flat?'3D':'Mapa';wake()};
cv.addEventListener('webglcontextlost',()=>{on=false;fallback()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on)wake()});
place();cur.tg.copy(ship.position);
navioReal().catch(e=>console.warn('navio 3D',e));
farolReal().catch(e=>console.warn('farol 3D',e));
cenarioReal().catch(e=>console.warn('cenário 3D',e));
return{show(){on=true;resize();wake()},hide(){on=false},resize,update(n){const mudou=n.frac!==D.frac||n.atual!==D.atual;Object.assign(D,n);if(!ficha.hidden)ficha.innerHTML=fichaHTML(),ficha.firstChild.onclick=fechaFicha;if(!mudou)return;goal=alvo();$('#tip').innerHTML=infoAtual();if(on)wake();else{prog=goal;place()}}};
}
