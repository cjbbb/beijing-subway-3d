import * as T from 'three'
import {Batch} from './station'
import {graphic,texture,granite,board} from './materials'

// Independent photographic studies. Dimensions are estimates in local metres.
const mat=(color:number,metalness=0,roughness=.6)=>new T.MeshStandardMaterial({color,metalness,roughness})
const steel=mat(0xc1c5c5,.77,.26),ink=mat(0x142636,.35,.22),blue=mat(0x103862,.38)
const stone=mat(0xbab6b1),ivory=mat(0xe7e4da),rubber=mat(0x21262a),gold=mat(0xe2bc73)
stone.map=granite().map
const glass=mat(0x466878,.48,.11)
glass.transparent=true;glass.opacity=.62;glass.depthWrite=false;glass.side=T.DoubleSide
const fascia=graphic(1024,288,c=>{
  c.fillStyle='#07355e';c.fillRect(0,0,1024,288)
  c.strokeStyle='#eaeae4';c.lineWidth=19;c.beginPath();c.arc(137,144,95,.24,6.04);c.stroke()
  c.beginPath();c.moveTo(186,144);c.lineTo(136,144);c.lineTo(136,192);c.lineTo(100,192);c.lineTo(100,96);c.lineTo(165,96);c.stroke()
  c.fillStyle='white';c.font='bold 108px sans-serif';c.fillText('地 铁 南 邵 站',267,137,700)
  c.font='bold 57px sans-serif';c.fillText('NANSHAO Station',270,232,524)
  c.fillStyle='#c65384';c.fillRect(823,175,143,62);c.fillStyle='white';c.font='bold 38px sans-serif';c.fillText('昌平线',837,220)
})
const small=board('南  邵  站     昌平线','NANSHAO  STATION','#102f56')
const notice=graphic(384,430,c=>{
  c.fillStyle='#174679';c.fillRect(0,0,384,430);c.fillStyle='#eef3f0';c.fillRect(12,64,360,350)
  c.font='bold 31px sans-serif';c.fillText('运营服务信息',100,44)
  for(let i=0;i<11;i++){c.fillStyle=i%4?'#748492':'#204269';c.fillRect(34,92+i*26,i%4?303:172,5)}
})
const ground=mat(0xffffff)
ground.map=granite(true).map!.clone();ground.map.repeat.set(65,65);ground.map.needsUpdate=true
const sky=texture(8,512,c=>{
  const g=c.createLinearGradient(0,0,0,512)
  g.addColorStop(0,'#3676b6');g.addColorStop(.34,'#86b9eb');g.addColorStop(.5,'#e5f0fa');g.addColorStop(1,'#ebe7de')
  c.fillStyle=g;c.fillRect(0,0,8,512)
})
sky.mapping=T.EquirectangularReflectionMapping
function rail(b:Batch,x:number,y:number,z:number,len:number){
  for(let i=0;i<=Math.ceil(len);i++)b.post(x,y+.52,z+len*(i/Math.ceil(len)-.5),1.04,.052)
  for(const h of [.22,.48,.74,1.04])b.box(steel,x,y+h,z,.048,.047,len)
}
function liftModel(b:Batch,id:string){
  const dir=id.startsWith('A')?-1:1
  b.box(ink,0,2.5,-1.45,3.28,5,2.85)
  for(let i=-1;i<=1;i++)for(let j=0;j<5;j++)b.box(steel,i*1.09,j+.5,-1.45,1.08,.99,2.9)
  b.box(rubber,0,1.41,.02,1.28,2.3,.09)
  for(const s of [-1,1]){
    b.box(steel,s*.295,1.4,.08,.58,2.23,.07)
    b.box(ivory,s*.637,1.41,.09,.07,2.32,.13)
    b.box(steel,s*.84,3.49,.49,.06,.09,1.2,0,-.18)
    rail(b,s*1.55,.3,2,4)
  }
  b.box(steel,0,2.58,.09,1.34,.09,.12)
  b.box(glass,0,3.6,.58,2.61,.04,1.35)
  b.face(small,0,3,.04,2,.38)
  b.face(board('↕','电梯','#163a65','#fff'),-1.24,2.19,.04,.36,.45)
  b.box(ink,.82,1.39,.04,.13,.46,.06);b.box(ivory,.82,1.31,.08,.06,.06,.02)
  b.box(stone,0,.15,2,3.2,.3,4)
  b.box(stone,dir*3.1,0,2,3,.3,4,0,.075)
  rail(b,dir*4.56,.15,2,4)
  for(let j=-2;j<=2;j++)b.box(steel,.8+j*.045,.306,2,.025,.012,4)
  b.box(stone,0,.075,4.15,3.2,.15,.3)
  b.box(ink,0,1.4,.12,.012,2.23,.01)
}
const rounded=new T.ExtrudeGeometry(new T.Shape().moveTo(-.5,-.5).lineTo(.5,-.5).lineTo(.5,.22)
  .quadraticCurveTo(.5,.5,.4,.5).lineTo(-.4,.5).quadraticCurveTo(-.5,.5,-.5,.22).closePath(),{depth:1,bevelEnabled:false})
function pavilion(b:Batch,id:string){
  const side=id==='C1 口',a=id==='A 口',c=id==='C2 口'
  const width=side?14:6.4, depth=side?5.6:13, left=-width/2,right=width/2
  const door=side?-3.65:0,top=id==='B1 口'?.3:side?.45:.6, roof=top+3.37
  const over=side?.16:c?2.18:1.48
  // Only the visible stair head is represented. No assumed underground route.
  const run=side?3.3:7.2
  const back=-1-run
  b.box(stone,0,top/2,-.5,width,top,1)
  b.box(stone,0,top/2,(back-depth)/2,width,top,depth+back)
  for(const s of [-1,1]){
    const w=right-s*door-1.73
    b.box(stone,door+s*(1.73+w/2),top/2,-1-run/2,w,top,run)
    b.box(ink,door+s*1.75,top-2,-1-run/2,.06,4,run)
  }
  for(let i=0;i<Math.round(run/.3);i++){
    b.box(stone,door,top-.22-i*.15,-1.15-i*.3,3.46,.16,.3)
    b.box(rubber,door,top-.136-i*.15,-1.03-i*.3,3.46,.01,.025)
  }
  b.box(ink,door,top-2,back,3.47,4,.08)
  rail(b,door-1.76,top,-1-run/2,run)
  rail(b,door+1.76,top,-1-run/2,run)
  if(side)b.box(ink,-.32,top+1.59,0,.26,3.18,.14)
  b.box(ivory,0,roof-.09,(-depth+over)/2,width+.2,.18,depth+over)
  for(let i=0;i<width/.8;i++)b.box(ink,left+i*.8,roof-.185,(-depth+over)/2,.012,.012,depth+over)
  for(const s of [-1,1]){
    for(let i=0;i<Math.ceil(width);i++){
      const w=width/Math.ceil(width)
      b.box(stone,left+w*(i+.5),roof+.08,s===1?over:-depth,w-.009,.39,.19)
    }
    const n=Math.ceil(depth+over),d=(depth+over)/n
    for(let i=0;i<n;i++)b.box(stone,s*(right+.05),roof+.08,over-(i+.5)*d,.22,.39,d-.009)
    b.box(stone,s*right,roof/2,-depth,.24,roof,.36)
    if(!side){
      b.box(blue,s*right,roof+.81,-depth/2,.17,1.08,3.8)
      b.face(fascia,s*(right+.09),roof+.81,-depth/2,3.78,1.06,s*Math.PI/2)
    }
  }
  function windowRun(x:number,z:number,length:number,rot:number){
    const count=Math.ceil(length/1.85)
    for(let i=0;i<=count;i++){
      const u=length*(i/count-.5)
      b.box(ink,x+Math.cos(rot)*u,top+1.6,z-Math.sin(rot)*u,.055,3.2,.085,rot)
    }
    for(const h of [.05,.84,1.68,2.55,3.14])b.box(ink,x,top+h,z,length,.044,.075,rot)
    b.face(glass,x,top+1.59,z,length,3.16,rot)
  }
  for(const s of [-1,1])windowRun(s*right,-depth/2,depth,s*Math.PI/2)
  windowRun(0,-depth,width,Math.PI)
  if(side)windowRun(3.4,0,7.2,0)
  b.box(blue,door,roof+.81,over-.25,3.8,1.08,.18)
  b.face(fascia,door,roof+.81,over-.155,3.78,1.06)
  b.box(ink,door,top+2.9,0,6.4,.56,.15)
  b.box(blue,door,top+2.89,.16,3.6,.52,.15)
  b.face(small,door,top+2.89,.24,3.53,.5)
  for(const s of [-1,1]){
    const x=door+s*2.62
    b.box(ink,x,top+1.33,0,1.16,2.66,.16)
    for(let i=0;i<10;i++)b.box(steel,door+s*(1.89+i*.021),top+1.32,.08,.018,2.64,.16)
    b.face(s===(side?1:-1)?board(id.split(' ')[0],'出入口','#eef3f5','#123356'):notice,x,top+1.68,.092,.61,.69)
    b.face(notice,x,top+.99,.093,.63,.58)
    b.box(steel,door+s*1.13,top+3.11,.17,.04,.32,.04)
  }
  const start=c?1.9:side?1.15:.65
  if(!side)b.box(stone,door,top/2,start/2,6.4,top,start)
  if(c||id==='B2 口')for(const s of [-1,1]){
    b.box(stone,s*3.14,top/2+.06,start/2,.26,top+.12,start)
    b.box(stone,s*3.14,top*.5,start+.61,.26,.24,1.43,0,.44)
  }
  for(let i=0;i<Math.round(top/.15);i++){
    const h=top-i*.15,z=start+.16+i*.32
    if(side)b.add(rounded,stone,door,0,(z+.16)/2,6.4+i*.54,z+.16,h,Math.PI,-Math.PI/2)
    else b.box(stone,door,h/2,z,6.4,h,.32)
  }
  if(side){
    b.box(glass,door,roof+.14,.96,6.3,.06,1.93)
    for(let i=-2;i<=2;i++)b.box(steel,door+i*1.32,roof+.04,.96,.06,.09,1.95)
  }
  for(let i=-4;i<=4;i++)b.box(steel,door,top+.012,start-.18+i*.033,5.95,.011,.017)
  if(a)for(const s of [-1,1]){
    for(let i=0;i<18;i++)b.post(s*3.26,.92,i*.17,1.84,.028)
    for(const h of [.14,1.64,1.84])b.box(steel,s*3.26,h,1.44,.043,.04,2.94)
  }
  b.box(steel,door,top+.87-run/4,-1-run/2,.06,.055,run*1.118,0,-Math.atan(.5))
  for(let i=0;i<run;i++)b.post(door,top+.38-i*.5,-1-i,1)
  for(let j=1;j<depth;j+=2)b.box(ivory,0,roof-.21,-j,width-.6,.05,.09)
  b.box(ink,door,top+2.41,-2.9,1.8,.4,.12)
  b.face(board('↓  乘车','To trains'),door,top+2.41,-2.83,1.78,.39)
}
export function exterior(id:string,env:T.Texture){
  const scene=new T.Scene(),b=new Batch()
  scene.background=sky;scene.environment=env;scene.environmentIntensity=.48
  scene.fog=new T.FogExp2(0xdce8ed,.024)
  const sun=new T.DirectionalLight(0xfff1d7,2.65)
  sun.position.set(-9,13,6);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:.1,far:55})
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018
  scene.add(sun,new T.HemisphereLight(0xe4f1ff,0xf0dbc5,1.12))
  if(id.includes('直梯'))liftModel(b,id)
  else pavilion(b,id)
  if(id.includes('直梯'))b.box(ground,0,-.061,0,156,.12,156)
  else {
    // Tile the plaza around a void below the entrance.
    const side=id==='C1 口',x=side?-3.65:0,d=side?4.5:9
    const plaza=(x0:number,x1:number,z0:number,z1:number)=>{
      const m=ground.clone()
      m.map=ground.map!.clone()
      m.map.repeat.set((x1-x0)/2.4,(z1-z0)/2.4)
      m.map.offset.set(x0/2.4,-z1/2.4)
      b.box(m,(x0+x1)/2,-.061,(z0+z1)/2,x1-x0,.12,z1-z0)
    }
    plaza(-78,78,-.8,78);plaza(-78,78,-78,-d)
    plaza(-78,x-1.8,-d,-.8);plaza(x+1.8,78,-d,-.8)
  }
  for(let i=-3;i<=3;i++)b.box(gold,0,.006,4.8+i*.052,46,.014,.032)
  const group=b.finish()
  group.children.forEach(m=>{m.castShadow=(m as T.Mesh).material!==glass;m.receiveShadow=true})
  scene.add(group)
  return scene
}
