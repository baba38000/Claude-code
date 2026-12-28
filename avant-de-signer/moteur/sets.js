import * as T from '/node_modules/three/build/three.module.js';
import {RoundedBoxGeometry as RB} from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const NAVY=0x14233f,CREAM=0xefe3cb,RED=0xe23a2e,BLUE=0x7f95bd,DARK=0x0c162b;
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o});
const mc=M(CREAM),mc2=M(0xdccfb4),mb=M(BLUE),mr=M(RED),mn=M(0x2b3d63),md=M(0x1a2946),glow=new T.MeshBasicMaterial({color:0xffd37a});
export const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const add=(g,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const box=(g,w,h,d,m,x,y,z)=>add(g,new T.BoxGeometry(w,h,d),m,x,y,z);
const rbox=(g,w,h,d,m,x,y,z,r=.04)=>add(g,new RB(w,h,d,3,Math.min(r,h/2.1,d/2.1)),m,x,y,z);
export function tex(w,h,draw,bg='#efe3cb'){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}x.textAlign='center';x.textBaseline='middle';draw(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function fit(x,s,cx,cy,maxw,size,col='#14233f',f='Archivo Black'){x.font=`${size}px "${f}"`;const w=x.measureText(s).width;if(w>maxw)x.font=`${size*maxw/w}px "${f}"`;x.fillStyle=col;x.fillText(s,cx,cy)}
// plaque avec texte (face avant)
function plate(g,w,h,txt,o={}){const k=new T.Group();g.add(k);rbox(k,w,h,.1,o.mat||mc,0,0,0,.05);
 const t=tex(Math.round(w*400),Math.round(h*400),(x,W,H)=>{fit(x,txt,W/2,H/2+H*.03,W*.86,H*(o.s||.55),o.col||'#14233f');if(o.strike){x.fillStyle='#e23a2e';x.fillRect(W*.05,H*.47,W*.9,H*.09)}},o.bg||'#efe3cb');
 const p=new T.Mesh(new T.PlaneGeometry(w*.96,h*.92),new T.MeshStandardMaterial({map:t,roughness:.85}));p.position.z=.052;p.receiveShadow=true;k.add(p);return k}
function tree(g,x,z,s=1){add(g,new T.CylinderGeometry(.04*s,.05*s,.5*s,8),mc2,x,.25*s,z);add(g,new T.IcosahedronGeometry(.34*s,1),mb,x,.75*s,z)}
function fig(g,x,z,m=mc,ry=0,s=1){const k=new T.Group();k.position.set(x,0,z);k.rotation.y=ry;k.scale.setScalar(s);g.add(k);add(k,new T.CylinderGeometry(.11,.2,.72,20),m,0,.36,0);add(k,new T.SphereGeometry(.15,20,16),m,0,.9,0);box(k,.07,.07,.2,m,.13,.52,.1);return k}
function block(g,o={}){const {fl=5,bay=4,lit=[],x=0,z=0,m=mc,w=.62,roof=true}=o;const k=new T.Group();k.position.set(x,0,z);g.add(k);const W=bay*w+.2,D=1.7,fh=.72,H=fl*fh+.15;
 box(k,W,H,D,m,0,H/2,0);box(k,W+.14,.08,D+.14,mc2,0,H,0);
 for(let f=0;f<fl;f++){if(f)box(k,W+.06,.04,D+.06,mc2,0,f*fh+.1,0);for(let b=0;b<bay;b++){const X=(b-(bay-1)/2)*w,Y=f*fh+.5,on=lit.includes(f*10+b);if(f==0&&b==1){box(k,.32,.56,.05,mn,X,.34,D/2);continue}
  box(k,.36,.48,.06,mc2,X,Y,D/2);box(k,.28,.4,.03,on?glow:md,X,Y,D/2+.03);if(!on){box(k,.02,.4,.02,mc2,X,Y,D/2+.05)}if(f>1)box(k,.4,.12,.1,mc2,X,Y-.24,D/2+.05);
  if(b<2)box(k,.03,.4,.28,md,W/2+.005,Y,(b-.5)*.8)}}
 if(roof){const r=add(k,new T.CylinderGeometry((W-.25)/2*1.414,W/2*1.414,.55,4),mb,0,H+.3,0);r.rotation.y=Math.PI/4;r.scale.z=1;r.geometry.rotateY(0);k.remove(r);const rr=new T.Mesh(new T.CylinderGeometry(.6,.707,.55,4,1),mb);rr.geometry.rotateY(Math.PI/4);rr.scale.set(W,1,D);rr.position.y=H+.3;rr.castShadow=rr.receiveShadow=true;k.add(rr);box(k,.22,.5,.22,mc2,W*.28,H+.72,0);box(k,.22,.5,.22,mc2,-W*.3,H+.72,0)}
 return Object.assign(k,{H,W})}
function base(g,r=4.2){const b=add(g,new T.CylinderGeometry(r,r+.06,.16,72),mn,0,-.08,0);return b}
const bg=(x,W,y,w,h,c='#b9ac90')=>{x.fillStyle=c;x.fillRect(W*.09,y,W*w,h)};
const S={
building(g,o){base(g);const b=block(g,{lit:o.lit||[32]});tree(g,-1.9,1.1);tree(g,1.95,1.3,.85);tree(g,-2.3,-.3,1.15);if(o.city!==0){block(g,{x:-2.55,z:-2,fl:3,bay:3,m:mb,roof:false});block(g,{x:2.6,z:-2,fl:4,bay:3,m:mb,roof:false})}
 if(o.people)for(const [x,z] of [[-.9,2.1],[-.55,2.3],[.9,2.2]])fig(g,x,z,mc,Math.PI,.62);
 let s1,s2;const sign=(t,k)=>{const s=new T.Group();s.position.set(.55,0,2.15);g.add(s);box(s,.07,1.1,.07,mc2,0,.5,0);const p=plate(s,1.9,.62,t,k);p.position.set(0,1.25,.05);return s};
 if(o.tag)s1=sign(o.tag,{strike:o.strike,...(o.tagRed?{bg:'#e23a2e',col:'#fff6e6',mat:mr}:{})});if(o.tag2)s2=sign(o.tag2,o.tag2Red?{bg:'#e23a2e',col:'#fff6e6',mat:mr}:{});
 return{dyn:!!o.tag2,up(p){if(s2){const k=ease((p-.35)/.25);s1.rotation.x=-k*1.6;s1.visible=k<.98;s2.scale.y=Math.max(.001,k);s2.visible=k>.02}}}},
listing(g,o){box(g,12,.1,12,mn,0,-.05,0);const W=900,H=1240;const t=tex(W,H,(x)=>{x.fillStyle='#14233f';x.fillRect(W*.09,70,W*.82,430);
   x.fillStyle='#efe3cb';x.fillRect(300,170,300,330);x.fillStyle='#7f95bd';x.beginPath();x.moveTo(270,175);x.lineTo(450,95);x.lineTo(630,175);x.fill();for(let i=0;i<3;i++)for(let j=0;j<3;j++){x.fillStyle=i==1&&j==2?'#ffd37a':'#2b3d63';x.fillRect(330+j*90,200+i*95,60,64)}
   x.textAlign='left';x.fillStyle='#14233f';x.font='64px "Archivo Black"';x.fillText(o.bien||'Appartement, 4 pièces',W*.09,575);x.font='104px "Archivo Black"';x.fillText(o.price||'330 000 €',W*.09,690);
   for(let i=0;i<4;i++)bg(x,W,775+i*46,[.8,.74,.78,.5][i],20);
   if(o.date!==0){x.fillStyle=o.hot?'#e23a2e':'#dccfb4';x.fillRect(W*.06,985,W*.88,140);if(!o.hide){x.fillStyle=o.hot?'#fff6e6':'#14233f';x.font='60px "Archivo Black"';x.fillText(o.date||'En ligne depuis 11 mois',W*.09,1058,W*.82)}else{x.fillStyle='#e23a2e';x.fillRect(W*.06,985,W*.88,140)}}});
 rbox(g,2.7,.05,3.72,mc,0,.03,0,.02);const p=new T.Mesh(new T.PlaneGeometry(2.68,3.7),M(0xffffff,{map:t}));p.rotation.x=-Math.PI/2;p.position.y=.058;p.receiveShadow=true;g.add(p);
 add(g,new T.TorusGeometry(.2,.045,12,32),mc2,2.0,.06,1.0).rotation.x=Math.PI/2;box(g,.6,.05,.1,mc2,2.45,.05,1.25).rotation.y=-.5;fig(g,-1.95,-1.2,mc,.8,1);if(o.two)fig(g,-1.9,-.4,mc,1,.95);return{}},
calendar(g,o){base(g,3);const k=new T.Group();g.add(k);box(k,2.5,2.7,.35,mb,0,1.4,-.2);const mk=t=>{const h=new T.Group();h.position.set(0,2.55,.05);k.add(h);const q=plate(h,2.3,2.2,'',{});q.position.y=-1.1;const tx=tex(920,880,(x,W,H)=>{x.fillStyle=o.red&&t==o.to?'#e23a2e':'#14233f';x.fillRect(0,0,W,210);fit(x,t[0],W/2,110,W*.9,120,'#fff6e6');fit(x,t[1],W/2,560,W*.86,o.s||480)});const p=new T.Mesh(new T.PlaneGeometry(2.24,2.14),M(0xffffff,{map:tx}));p.position.set(0,-1.1,.056);h.add(p);return h};
 const b=mk(o.to),a=mk(o.from);a.position.z=.17;for(const x of[-.7,.7])add(k,new T.TorusGeometry(.13,.035,10,24),mc2,x,2.7,.1).rotation.y=Math.PI/2;fig(g,-1.75,.9,mc,.6,.9);fig(g,1.75,.8,mc,-.6,.85);
 return{dyn:true,up(p){const q=ease((p-(o.at??.3))/.3);a.rotation.x=-q*2.9;a.visible=q<.97}}},
kitchen(g,o){box(g,5,.16,4.2,mn,0,-.08,0);box(g,5,3,.14,mc,0,1.5,-2.1);box(g,.14,3,4.2,mc,-2.5,1.5,0);box(g,1.3,1.3,.06,glow,1.0,1.75,-2.02);box(g,1.4,.05,.12,mc2,1.0,1.75,-1.98);box(g,.05,1.4,.12,mc2,1.0,1.75,-1.98);
 for(let i=0;i<3;i++){rbox(g,.78,.9,.7,mb,-2.0+i*.82,.45,-1.65);box(g,.3,.04,.05,mc2,-2+i*.82,.72,-1.27)}box(g,2.6,.08,.8,mc2,-1.16,.94,-1.62);rbox(g,.8,.7,.4,mb,-2,2.2,-1.8);rbox(g,.8,.7,.4,mb,-1.18,2.2,-1.8);add(g,new T.CylinderGeometry(.12,.1,.2,16),mr.clone(),-.5,1.08,-1.6).material=mc;
 add(g,new T.CylinderGeometry(.65,.65,.07,32),mc2,.35,.78,.1);add(g,new T.CylinderGeometry(.06,.25,.76,16),mc2,.35,.38,.1);add(g,new T.SphereGeometry(.1,16,12),mc,.3,.9,.1);
 const a=fig(g,-.75,.75,mc,o.turn?0:.9),b=fig(g,-.05,1.15,mc,-.9,1.06),s=fig(g,1.75,-.5,mb,-1.1,1.08);
 let bu;if(o.say){bu=plate(g,o.w||1.7,.6,o.say,{s:.5,...(o.red?{bg:'#e23a2e',col:'#fff6e6',mat:mr}:{})});bu.position.set(o.sx??0,1.75,o.sz??1.05);bu.rotation.y=.25}
 return{dyn:!!(o.turn||o.say||o.lean),up(p){if(o.turn)a.rotation.y=1.2-ease(p/.4)*.1+ease(p/.4)*.6;if(bu){const k=ease((p-.05)/.22);bu.scale.setScalar(Math.max(.001,k))}if(o.lean)s.rotation.y=-1.1-ease(p/.6)*.5}}},
offer(g,o){base(g,3.2);const a=fig(g,-1.15,.2,mc,Math.PI/2,1.5),a2=fig(g,-1.55,-.5,mc,Math.PI/2,1.4),s=fig(g,1.25,0,mb,-Math.PI/2,1.55);add(g,new T.CylinderGeometry(.62,.62,.1,32),mc2,0,.62,.1);add(g,new T.CylinderGeometry(.07,.3,.6,16),mc2,0,.3,.1);
 const p1=plate(g,2.3,.72,o.price,{strike:o.strike,...(o.red?{bg:'#e23a2e',col:'#fff6e6',mat:mr}:{})});p1.position.set(0,2.35,.2);if(o.solo){a.visible=a2.visible=false}
 return{dyn:true,up(p){const k=ease(p/.25);p1.position.y=2.35+(1-k)*.9;p1.rotation.x=(1-k)*-.6;if(o.no)s.rotation.y=-Math.PI/2+ease((p-.3)/.4)*1.9}}},
docs(g,o){box(g,14,.1,14,mn,0,-.05,0);const n=o.n||60;for(let i=0;i<n;i++){const q=box(g,2.6,.022,3.5,i%2?mc:mc2,Math.sin(i*7.1)*.035,.012+i*.024,Math.cos(i*3.7)*.035);q.rotation.y=Math.sin(i*2.3)*.02}const y=n*.024+.02;
 const W=900,H=1210;const t=tex(W,H,x=>{x.textAlign='left';x.fillStyle='#14233f';x.font='50px "Archivo Black"';x.fillText(o.title||"PROCÈS-VERBAL D'ASSEMBLÉE",W*.09,100,W*.82);x.font='34px Archivo';x.fillText(o.pg||'page 11',W*.09,160);const yy=[230,276,322,368,460,506,552];yy.forEach((v,i)=>bg(x,W,v,[.8,.76,.79,.4,.78,.8,.55][i],18));
  if(o.line){x.fillStyle=o.hot?'#e23a2e':'#dccfb4';x.fillRect(W*.05,630,W*.9,190);x.fillStyle=o.hot?'#fff6e6':'#14233f';x.font='56px "Archivo Black"';const [l1,l2]=Array.isArray(o.line)?o.line:['Toiture : devis présenté.','Vote reporté.'];x.fillText(l1,W*.09,l2?690:726,W*.82);if(l2)x.fillText(l2,W*.09,762,W*.82)}else for(let i=0;i<4;i++)bg(x,W,644+i*46,.78,18);
  for(let i=0;i<6;i++)bg(x,W,880+i*46,[.8,.75,.8,.7,.78,.3][i],18)});
 const p=new T.Mesh(new T.PlaneGeometry(2.58,3.48),M(0xffffff,{map:t}));p.rotation.x=-Math.PI/2;p.position.y=y;p.receiveShadow=true;g.add(p);fig(g,-1.9,1.0,mc,.9,1.05);fig(g,-2.0,.2,mc,1.2,1);return{}},
roof(g,o){base(g);const b=block(g,{roof:false,lit:[42]});const H=b.H;for(const s of[1,-1]){const sl=new T.Group();sl.position.set(0,H+.04,s*.98);sl.rotation.x=s*.72;b.add(sl);for(let r=0;r<6;r++)for(let c=0;c<11;c++){const bad=s==1&&[14,15,25,26,27,37,47,48].includes(r*11+c);if(bad&&(r+c)%2)continue;const q=box(sl,.235,.04,.26,bad?mr:mb,(c-5)*.245+(r%2)*.05,.05+(bad?.05:0),-s*(r*.22+.08));q.rotation.x=-s*.12;if(bad)q.rotation.z=.25}}
 box(b,.25,.8,.25,mc2,.8,H+.95,-.2);tree(g,-1.9,1.2);tree(g,1.95,1.2,.9);return{}},
envelope(g,o){base(g,3.2);const e=new T.Group();g.add(e);rbox(e,2.6,1.7,.12,mc,0,0,0,.05);const f=new T.Shape();f.moveTo(-1.28,.83);f.lineTo(1.28,.83);f.lineTo(0,-.2);const fl=new T.Mesh(new T.ExtrudeGeometry(f,{depth:.03,bevelEnabled:false}),mc2);fl.position.z=.062;fl.castShadow=true;e.add(fl);add(e,new T.CylinderGeometry(.17,.17,.06,24),mb,0,-.12,.11).rotation.x=Math.PI/2;
 let c;if(o.amount){c=plate(g,2.35,1.0,o.amount,{bg:'#e23a2e',col:'#fff6e6',mat:mr,s:.42});}fig(g,-1.8,.8,mc,.8,.95);fig(g,1.8,.7,mc,-.8,.9);
 return{dyn:true,up(p){const k=ease(p/.3);e.position.set(0,1.05+(1-k)*2.6,0);e.rotation.z=(1-k)*.5;if(c){const q=ease((p-.12)/.3);c.position.set(0,1.1+q*1.25,-.1)}}}},
scale(g,o){box(g,14,.1,14,mn,0,-.05,-0);const L='ABCDEFG',it=[];[...L].forEach((l,i)=>{const w=1.1+i*.26,on=l==o.from||l==o.to;const k=new T.Group();k.position.set(-1.35,3.5-i*.52,0);g.add(k);const mk=(m,bgc,col)=>{const q=new T.Group();k.add(q);rbox(q,w,.44,.3,m,w/2,0,0,.05);const t=tex(160,160,(x,W,H)=>fit(x,l,W/2,H/2+6,W,130,col),bgc);const p=new T.Mesh(new T.PlaneGeometry(.36,.36),M(0xffffff,{map:t}));p.position.set(w-.28,0,.153);p.receiveShadow=true;q.add(p);return q};
   const off=mk(mb,'#7f95bd','#14233f');const hot=on?mk(l=='F'?mr:mc,l=='F'?'#e23a2e':'#efe3cb',l=='F'?'#fff6e6':'#14233f'):null;it.push({l,k,off,hot})});box(g,.12,4,.3,mc2,-1.45,2,0);fig(g,1.6,.9,mc,-.5,1);fig(g,2.05,.5,mc,-.7,.95);
 return{dyn:true,up(p){const s=o.to?ease((p-.35)/.25):0;for(const i of it){let a=0;if(i.l==o.from)a=1-s;if(i.l==o.to)a=Math.max(a,o.to==o.from?1:s);if(i.hot){i.hot.visible=a>.5;i.off.visible=a<=.5}i.k.position.z=a*.5;i.k.scale.setScalar(1+a*.12)}}}},
heater(g,o){box(g,4.6,.16,3.4,mn,0,-.08,0);box(g,4.6,3.2,.14,mc,0,1.6,-1.6);box(g,.14,3.2,3.4,mc,-2.3,1.6,0);box(g,1.5,1.3,.08,o.day?glow:md,.35,2.2,-1.52);box(g,1.62,.07,.16,mc2,.35,1.52,-1.48);box(g,.05,1.3,.12,mc2,.35,2.2,-1.48);
 for(let i=0;i<9;i++)rbox(g,.13,.85,.2,mc2,-.25+i*.15,.62,-1.36,.05);box(g,1.5,.06,.12,mb,.35,1.08,-1.36);box(g,.05,.5,.05,mb,1.35,.4,-1.4);rbox(g,1.2,.42,.7,mb,-1.5,.25,-.2,.1);rbox(g,.25,.8,.7,mb,-2.0,.42,-.2,.1);fig(g,-.35,.3,mc,2.6,1);fig(g,.35,.5,mc,-2.6,1.05);return{}},
coef(g,o){base(g,3);const mk=(t,r)=>{const p=plate(g,2.7,1.5,t,{s:.62,...(r?{bg:'#efe3cb'}:{})});p.position.set(0,1.7,0);return p};const a=mk(o.a),b=o.b?mk(o.b,1):null;for(const x of[-1.45,1.45])box(g,.14,2.7,.14,mc2,x,1.3,-.05);box(g,3.04,.1,.1,mb,0,1.7,-.09);fig(g,-1.7,1.1,mc,.7,.85);fig(g,1.7,1,mc,-.7,.8);
 return{dyn:!!b,up(p){if(b){const k=ease((p-.35)/.3);a.rotation.x=k*Math.PI;b.rotation.x=(k-1)*Math.PI;a.visible=k<.5;b.visible=k>=.5}}}},
filter(g,o){box(g,16,.1,12,md,0,-.05,0);box(g,2.5,.06,2.6,mn,-.95,.02,0);for(let i=0;i<4;i++){const k=block(g,{fl:2+(i%2),bay:2,x:-1.6+(i%2)*1.2,z:-.75+Math.floor(i/2)*1.35,w:.4,roof:false});k.scale.setScalar(.6)}
 const h=block(g,{fl:4,bay:2,x:1.35,z:.1,w:.5,lit:o.off?[]:[21],m:o.off?mn:mc,roof:false});h.scale.setScalar(.8);box(g,.08,2.6,3.2,mr,.42,1.3,0).material=new T.MeshStandardMaterial({color:BLUE,transparent:true,opacity:.42});
 const p=plate(g,1.5,.5,o.max||'MAX 300 000 €',{s:.5});p.position.set(-.95,.32,1.75);p.rotation.x=-.35;const q=plate(g,1.15,.42,o.prix||'330 000 €',{s:.6});q.position.set(1.4,.28,1.55);q.rotation.x=-.35;fig(g,-2.15,1.9,mc,2.6,.7);fig(g,.15,2.5,mc,Math.PI,.7);return{}},
barres(g,o){base(g,3.4);const v=o.valeurs,n=v.length,mx=Math.max(...v.map(b=>b.v)),mn0=o.zero===false?Math.min(...v.map(b=>b.v))*.8:0,w=Math.min(1.1,3.6/n),it=[];v.forEach((b,i)=>{const h=Math.max(.15,2.6*(b.v-mn0)/(mx-mn0)),X=(i-(n-1)/2)*w*1.12;const k=new T.Group();k.position.set(X,0,0);g.add(k);const r=rbox(k,w*.86,h,.7,b.hot?mr:mb,0,h/2,0,.05);const p=plate(g,w*1.02,.42,b.t,{s:.6,...(b.hot?{bg:'#e23a2e',col:'#fff6e6',mat:mr}:{})});p.position.set(X,h+.32,.1);const q=plate(g,w*.98,.34,b.l,{s:.6});q.position.set(X,.2,.55);q.rotation.x=-.25;it.push([k,p,h])});
 return{dyn:true,up(p){it.forEach(([k,q,h],i)=>{const e=ease((p-.06*i)/.35);k.scale.y=Math.max(.01,e);q.position.y=h*e+.32})}}},
house(g,o){base(g,3.4);box(g,2.4,1.5,1.9,mc,0,.75,0);const s=new T.Shape();s.moveTo(-1.4,0);s.lineTo(1.4,0);s.lineTo(0,1.15);const r=new T.Mesh(new T.ExtrudeGeometry(s,{depth:2.2,bevelEnabled:false}),mb);r.position.set(0,1.5,-1.1);r.castShadow=r.receiveShadow=true;g.add(r);box(g,.4,.8,.06,mn,-.1,.4,.96);for(const x of[-.75,.7]){box(g,.46,.5,.05,mc2,x,.95,.96);box(g,.36,.4,.05,x>0?glow:md,x,.95,.98)}tree(g,-1.9,.6);tree(g,2,-.2,1.1);
 const p=new T.Group();p.position.set(1.25,0,1.75);g.add(p);box(p,.07,.9,.07,mc2,0,.45,0);const q=plate(p,1.5,.55,o.tag||'VENDUE EN 1 JOUR',{s:.45});q.position.set(0,1.05,.05);return{}},
door(g,o){box(g,14,.1,14,md,0,-.05,0);const w=M(0x223458);box(g,3,4.6,.2,w,-2.15,2.3,0);box(g,3,4.6,.2,w,2.15,2.3,0);box(g,1.4,1.9,.2,w,0,3.65,0);box(g,1.3,2.7,.05,glow,0,1.35,-.5);const d=new T.Group();d.position.set(-.65,0,.05);g.add(d);box(d,1.3,2.7,.1,mc,.65,1.35,0);add(d,new T.SphereGeometry(.07,16,12),mc2,1.15,1.3,.1);fig(g,-.25,1.5,mc,Math.PI,1);fig(g,.4,1.6,mc,Math.PI,1.06);const L=new T.PointLight(0xffc56a,0,9,1.4);L.position.set(0,1.5,-.2);g.add(L);
 return{dyn:true,up(p){const k=ease(p/.8);d.rotation.y=-k*1.25-.15;L.intensity=8+k*30}}}
};
export function make(shot){const g=new T.Group();const r=S[shot.set](g,shot.o||{});return{g,dyn:r.dyn,up:r.up||(()=>{})}}
// caméras par décor : [x,y,z, cx,cy,cz] début -> fin
export const CAM={
building:{w:[[7,5.4,15,0,1.6,0],[5,5,14.2,0,1.6,0]],l:[[-6.5,3.4,12.5,.2,1.7,0],[-5,3,11.6,.2,1.7,0]],t:[[2.4,2.7,9.6,.5,.95,1.6],[1.4,2.4,8.6,.5,1,1.6]],n:[[2.2,3.2,8,.25,2.1,.8],[1.4,2.9,6.6,.3,2.2,.8]],h:[[4,13,11,0,1,0],[2.4,12,11.5,0,1,0]]},
listing:{w:[[2.2,8.6,6.2,0,0,.55],[1.2,8.4,5.6,0,0,.5]],d:[[1.2,4.6,4.8,0,0,1.5],[.5,4.2,4.3,0,0,1.5]],p:[[-1.6,5.4,4.6,-.1,0,.6],[-.8,5,4.2,-.1,0,.6]]},
calendar:{w:[[2.6,3,11,0,1.05,0],[1.2,2.7,10,0,1.05,0]],l:[[-3.5,2.4,10,0,1.05,0],[-2.4,2.2,9,0,1.05,0]]},
kitchen:{w:[[5.6,5.4,10.5,-.1,.55,-.2],[4.4,5,10,-.1,.55,-.2]],c:[[2.2,2.4,8.6,-.3,.85,.8],[1.6,2.2,7.8,-.3,.85,.8]],s:[[-1.8,2,5.4,1.5,.7,-.5],[-1.2,1.8,4.5,1.55,.75,-.5]],k:[[4.6,3,8,-.4,.6,-.6],[3.8,2.8,7.4,-.6,.6,-.8]]},
offer:{w:[[2,3.2,12,0,1.1,0],[.9,2.9,11,0,1.1,0]],s:[[-1.6,2.4,10.6,.25,1.2,0],[-.8,2.2,9.8,.25,1.2,0]]},
docs:{u:[[1.4,6.2,4.6,0,1.2,-.5],[.7,5.8,4.2,0,1.2,-.5]],w:[[4.5,6.4,8.4,0,.5,.6],[3.4,6,8,0,.5,.6]],s:[[6.5,2.6,7.4,-.2,.45,.4],[5.6,2.3,6.9,-.2,.5,.4]],d:[[1,5.8,4.6,0,1.2,.75],[.4,5.3,4.1,0,1.2,.75]]},
roof:{w:[[5.5,9,12,0,2.6,0],[4,8.6,11.2,0,2.7,0]],c:[[-3,8.4,8.2,0,3.6,.3],[-1.8,8,7.4,0,3.6,.3]]},
envelope:{w:[[2.4,3.2,11.4,0,1,0],[1.2,2.9,10.4,0,1.05,0]]},
scale:{b:[[3.4,3.4,15.5,.1,1.0,0],[2,3.2,14.8,.1,1.0,0]],w:[[3.4,3.4,13.4,.1,1.4,0],[2,3.2,12.6,.1,1.4,0]],c:[[1.6,2.2,7.6,.35,.75,0],[1,2,6.8,.35,.8,0]]},
heater:{w:[[4.6,3.8,10.6,-.1,.75,-.5],[3.6,3.5,10,-.1,.75,-.5]],c:[[2,2,7,.3,.65,-1.3],[1.4,1.9,6,.35,.7,-1.3]]},
coef:{w:[[2,2.7,11.6,0,1.05,0],[1,2.5,10.6,0,1.05,0]],l:[[-2.4,2.4,10.4,0,1.05,0],[-1.6,2.2,9.4,0,1.05,0]]},
filter:{w:[[2.8,7.4,11.4,-.1,.2,.5],[1.8,7,11,-.1,.2,.5]],r:[[5.4,3.2,9.6,.7,.7,.3],[4.6,3,9,.8,.7,.3]]},
barres:{w:[[2,3,13,0,.7,0],[.9,2.8,12.2,0,.7,0]],l:[[-2.6,2.6,12.4,0,.7,0],[-1.6,2.4,11.6,0,.7,0]]},
house:{w:[[5,4.4,12.5,.2,.7,0],[3.8,4,11.8,.2,.7,0]]},door:{w:[[1.2,2.4,11.5,0,1,0],[.5,2.1,9.4,0,1.05,0]]}};
