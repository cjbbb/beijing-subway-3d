import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { NANSHAO_GEOMETRY as cfg } from '../data/nanshaoConfig'
import { surface,lit,granite,graphic,board,panelMaterial,route,display } from './materials'

export const rise=cfg.elevations.normal.b1-cfg.elevations.normal.b2
export const half=cfg.platformLength/2
export const hallWidth=cfg.stationWidth/2
export const edge=cfg.platformWidth/2
export const stair={top:8,bottom:20,width:2.55}
const pi=Math.PI
const silver=surface(0xb4b3af,.83,.24), dark=surface(0x292e35,.47), black=surface(0x11171b)
const frame=surface(0x626569,.66,.36),porcelain=surface(0xdad8ce),tile=granite(true),stone=granite()
const pink=surface(0xd45e99), strip=lit(0xfffef6),blue=surface(0x132139),red=surface(0xb7312e)
const glass=surface(0x344345,.73,.055), rubber=surface(0x15171a)
const glow=graphic(128,128,c=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#fffcdf66');grad.addColorStop(1,'#fffdf100')
  c.fillStyle=grad;c.fillRect(0,0,128,128)
})
glow.transparent=true;glow.depthWrite=false;glow.blending=T.AdditiveBlending
const sign=board('南 邵 站','Nanshao Station')
const service=board('乘客服务中心','Customer Service Center')
const exit=board('↑  出口   A   B   C','EXIT','#105640')
const toTrain=board('↓  乘车    昌平线','To trains    Changping Line')
const warning=graphic(240,300,c=>{
  c.fillStyle='white';c.fillRect(0,0,240,300)
  c.strokeStyle='#c52626';c.lineWidth=16;c.beginPath();c.arc(120,110,82,0,7);c.stroke()
  c.fillStyle='#18252a';c.fillRect(51,116,131,15);c.fillRect(171,81,9,29)
  c.beginPath();c.moveTo(61,51);c.lineTo(179,169);c.stroke()
  c.fillStyle='#bc1e23';c.fillRect(0,210,240,90);c.fillStyle='white';c.font='bold 48px sans-serif';c.fillText('禁止吸烟',24,270)
})
const blind=graphic(128,128,c=>{
  c.fillStyle='#878886';c.fillRect(0,0,128,128)
  for(let i=0;i<4;i++){
    const x=i*32;c.fillStyle='#535758';c.fillRect(x+6,2,16,124)
    c.fillStyle='#b7b8b5';c.fillRect(x+8,3,12,122)
  }
})
const steelStep=surface(0x898984,.46)
const arrow=board('↑','','#19674c','#ffffff')
const gateBody=new RoundedBoxGeometry(.34,.92,1.62,3,.068)
const doorMark=graphic(180,146,c=>{
  c.fillStyle='#132c42';c.fillRect(0,0,180,146)
  c.strokeStyle='white';c.lineWidth=6;c.beginPath();c.arc(90,73,62,0,2*pi);c.stroke()
  c.font='bold 70px sans-serif';c.fillStyle='white';c.textAlign='center';c.fillText('↔',90,92)
})
const caution=graphic(300,120,c=>{
  c.fillStyle='#20252a';c.fillRect(0,0,300,120);c.fillStyle='#f2c64f'
  c.font='bold 48px sans-serif';c.fillText('△ 请勿倚靠',10,53)
  c.font='26px sans-serif';c.fillText('Do not lean on door',18,98)
})
const cube=new T.BoxGeometry(), quad=new T.PlaneGeometry()
const tube=new T.CylinderGeometry(.5,.5,1,12)
type Mat=T.Material
// Batch repeated fittings by geometry and finish, keeping the floors independently switchable.
export class Batch{
  entries=new Map<T.BufferGeometry,Map<Mat,T.Matrix4[]>>()
  add(g:T.BufferGeometry,m:Mat,x:number,y:number,z:number,w:number,h:number,d:number,ry=0,rx=0,rz=0){
    if(!this.entries.has(g))this.entries.set(g,new Map())
    const group=this.entries.get(g)!
    if(!group.has(m))group.set(m,[])
    const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
    matrix.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
    group.get(m)!.push(matrix)
  }
  box=(m:Mat,x:number,y:number,z:number,w:number,h:number,d:number,ry=0,rx=0)=>this.add(cube,m,x,y,z,w,h,d,ry,rx)
  face=(m:Mat,x:number,y:number,z:number,w:number,h:number,ry=0,rx=0)=>this.add(quad,panelMaterial(m,w,h),x,y,z,w,h,1,ry,rx)
  post=(x:number,y:number,z:number,h:number,w=.05)=>this.add(tube,silver,x,y,z,w,h,w)
  finish(){
    const group=new T.Group()
    for(const [geometry,buckets] of this.entries)for(const [material,matrices] of buckets){
      const mesh=new T.InstancedMesh(geometry,material,matrices.length)
      matrices.forEach((m,i)=>mesh.setMatrixAt(i,m))
      group.add(mesh)
    }
    return group
  }
}
function hanging(b:Batch,x:number,z:number,m:Mat,back:Mat,w=2.8,y=2.57){
  b.box(blue,x,y,z,w,.49,.12)
  b.face(m,x,y,z+.062,w-.04,.45)
  b.face(back,x,y,z-.062,w-.04,.45,pi)
  for(const s of [-1,1])b.post(x+s*w*.35,(3.28+y)/2,z,3.28-y,.032)
}
function ceiling(b:Batch,hall:boolean){
  const width=hall?hallWidth:edge
  const depth=hall?36:half
  // Hexagon sides meet on a staggered grid. Each lit cell has a three-arm fitting.
  const r=1.52,dz=Math.sqrt(3)*r
  for(let col=hall?-5:-1;col<=(hall?5:1);col++)for(let row=-24;row<=24;row++){
    const x=col*1.5*r,z=(row+Math.abs(col%2)/2)*dz
    if(Math.abs(z)>depth+1||(!hall&&Math.abs(x)<2.6&&Math.abs(z)>6.7&&Math.abs(z)<21.4))continue
    const bright=(row+col*2)%3===0 || (col===0&&row===11)
    for(let k=0;k<3;k++){
      const a=(k+.5)*pi/3
      b.box(frame,x+Math.cos(a)*dz/2,3.24,z+Math.sin(a)*dz/2,.125,.19,r+.04,-a)
      if(bright){
        const t=k*2*pi/3+pi/3
        const X=x+Math.cos(t)*.63,Z=z+Math.sin(t)*.63
        b.box(strip,X,3.22,Z,1.28,.068,.088,-t)
        b.face(glow,X,3.17,Z,2.32,.56,-t,pi/2)
      }
    }
  }
  if(!hall)for(const s of [-1,1]){
    b.box(frame,s*3.25,3.22,0,.21,.32,120)
    b.box(porcelain,s*4.7,3.20,0,2.75,.15,120)
    for(let z=-58;z<60;z+=4){
      b.box(dark,s*4.7,3.12,z,2.65,.015,.019)
      b.box(strip,s*5,3.09,z,.13,.055,3.68)
      b.face(glow,s*5,3.04,z,.92,5,0,pi/2)
      for(let i=0;i<12;i++)b.box(dark,s*4.06,3.11,z+i*.041,.36,.018,.022)
    }
  }
  for(const s of [-1,1]){
    const a=hall?0:stair.width
    b.box(porcelain,s*(width+a)/2,3.42,0,width-a,.16,depth*2)
    if(!hall)b.box(porcelain,0,3.42,s*40,2*a,.16,40)
  }
  if(!hall)b.box(porcelain,0,3.42,0,2*stair.width,.16,16)
}
function column(b:Batch,x:number,z:number){
  // Only fill the joints. A full dark core competes for depth with the cladding.
  for(let i=1;i<5;i++)b.box(dark,x,.087+i*.65,z,1.039,.007,1.039)
  for(let i=0;i<5;i++)b.box(stone,x,.412+i*.65,z,1.04,.643,1.04)
  b.box(silver,x,.048,z,1.06,.096,1.06)
  for(const s of [-1,1]){
    b.face(warning,x,1.71,z+s*.522,.30,.38,s===1?0:pi)
    b.face(arrow,x,.61,z+s*.523,.12,.12,s===1?0:pi)
  }
}
function slab(b:Batch,hall:boolean){
  const width=hall?hallWidth:edge, depth=hall?36:half
  if(!hall)b.box(tile,0,-.115,0,width*2,.23,2*depth)
  else{
    for(const s of [-1,1]){
      b.box(tile,s*(width+stair.width)/2,-.115,0,width-stair.width,.23,72)
      b.box(tile,0,-.115,s*28,2*stair.width,.23,16)
    }
    b.box(tile,0,-.115,0,2*stair.width,.23,16)
  }
  for(const s of [-1,1]){
    const end=s*(depth+.08)
    b.box(stone,0,1.68,end,width*2,3.36,.16)
    b.box(frame,0,1.12,end-s*.11,1.9,2.24,.09)
    for(const q of [-1,1])b.box(silver,q*.45,1.1,end-s*.17,.88,2.2,.04)
    b.face(sign,0,2.65,end-s*.1,2.3,.45,s===1?pi:0)
    for(let z=4-depth;z<depth;z+=8)column(b,s*3.25,z)
    for(let z=-depth+.4;z<depth;z+=.8)b.face(blind,s*(hall?4.65:4.26),.008,z,.32,.797,0,-pi/2)
    for(let z=-depth+2;z<depth;z+=4)b.face(arrow,s*(hall?5.2:3.98),.01,z,.14,.14,s===1?pi:0,-pi/2)
  }
}
const cross=board('×','','#271f24','#ff353e')
const open=board('↑','','#082e24','#3bff90')
const ticket=board('自助售票','Tickets')
const screen=graphic(360,440,c=>{
  c.fillStyle='#dcebef';c.fillRect(0,0,360,440)
  c.fillStyle='#19314d';c.fillRect(0,0,360,76);c.fillStyle='white';c.font='32px sans-serif';c.fillText('北京轨道交通',35,49)
  for(let i=0;i<6;i++){
    c.strokeStyle=['#9c7098','#367d95','#798853','#c45979','#695e96','#926c28'][i];c.lineWidth=5
    c.beginPath();c.moveTo(12,87+i*44);c.lineTo(98+i*15,180+i*34);c.lineTo(290-i*12,180+i*34);c.lineTo(342,385-i*47);c.stroke()
  }
})
function concourse(b:Batch){
  for(const s of [-1,1]){
    for(let i=-18;i<18;i++)for(let j=0;j<5;j++)b.box(stone,s*(hallWidth+.1),.34+j*.68,i*2+1,.2,.672,1.99)
    b.box(frame,s*hallWidth,.09,0,.07,.18,72)
    for(const z of [-23,-4,12,23]){
      b.box(frame,s*(hallWidth-.055),1.65,z,.11,1.45,1.3)
      b.face(screen,s*(hallWidth-.12),1.65,z,1.2,1.36,-s*pi/2)
    }
    for(const z of [-30,30]){
      b.box(blue,s*10.87,2.31,z,.72,.4,4)
      b.face(ticket,s*10.5,2.31,z,3.1,.37,-s*pi/2)
      for(let i=-1;i<=1;i++){
        b.box(silver,s*10.87,1,z+i*1.22,.82,2,1.18)
        b.box(blue,s*10.44,1.36,z+i*1.22,.08,.82,.98)
        b.face(screen,s*10.39,1.36,z+i*1.22,.74,.69,-s*pi/2)
        b.box(black,s*10.43,.73,z+i*1.22,.15,.14,.58)
      }
    }
    const z=s*26
    for(let i=-5;i<=5;i++){
      const x=i*1.12
      b.box(frame,x,.06,z,.32,.12,1.56)
      b.add(gateBody,silver,x,.55,z,1,1,1)
      for(const k of [-1,1]){
        b.box(frame,x,.43,z+k*.812,.19,.38,.012)
        b.box(dark,x,.55,z+k*.822,.135,.034,.012)
        b.box(i*k>0?red:litReader,x,.96,z+k*.814,.21,.028,.015)
      }
      b.box(dark,x,1.016,z,.29,.035,1.55)
      for(const k of [-1,1]){
        b.box(black,x,1.05,z+k*.59,.23,.048,.28)
        b.box(litReader,x,1.077,z+k*.59,.14,.01,.11)
        const m=i*k>0?cross:open
        b.face(m,x,.81,z+k*.815,.24,.22,k===1?0:pi)
        if(i<5)b.face(m,x+.56,2.36,z+k*.103,.38,.38,k===1?0:pi)
      }
    }
    b.box(frame,0,2.36,z,11.6,.42,.2)
    for(const x of [-5.5,0,5.5])b.post(x,2.92,z,.9)
    for(const x of [-8.55,8.55]){
      b.box(silver,x,.56,z,5.46,.055,.055)
      b.box(silver,x,1.08,z,5.46,.07,.07)
      for(let i=-26;i<=26;i++)b.post(x+i*.103,.54,z,1.08,.027)
    }
    hanging(b,0,z+s*2.3,s===1?toTrain:exit,s===1?exit:toTrain,3.5)
    b.box(red,s*8,.53,s*6,2.5,1.06,1.1)
    b.box(porcelain,s*8,.52,s*6,2.53,.81,1.13)
    b.box(silver,s*8,1.1,s*6,2.64,.08,1.2)
    hanging(b,s*8,s*6,service,service,2.6)
    hanging(b,0,s*5.7,s===1?exit:toTrain,s===1?toTrain:exit)
  }
}
const litReader=lit(0x5ebecb)
const directions=[board('←  开往昌平西山口','To CHANGPING XISHANKOU'),board('开往蓟门桥  →','To JIMENQIAO')]
function platform(b:Batch){
  for(const s of [-1,1]){
    const x=s*edge,rot=-s*pi/2
    const dir=directions[(s+1)/2],tv=display(s<0?'昌平西山口':'蓟门桥')
    b.box(black,x+s*.11,1.61,0,.22,3.22,120)
    b.box(silver,x-s*.034,.082,0,.108,.164,120)
    b.box(black,x-s*.045,2.37,0,.14,.22,120)
    b.box(silver,x-s*.042,2.75,0,.16,.58,120)
    b.box(strip,x-s*.15,2.995,0,.1,.055,120)
    b.box(porcelain,s*5.54,.004,0,.76,.008,120)
    b.box(dark,s*5.13,.008,0,.047,.01,120)
    for(let i=0;i<24;i++){
      const z=-57.5+i*5
      b.face(i%2?route:dir,x-s*.13,2.74,z,4.97,.53,rot)
      for(const offset of [-1.72,-.55,.55,1.72]){
        const w=Math.abs(offset)>.6?1.32:1.06
        b.box(glass,x-s*.066,1.2,z+offset,.064,2.06,w)
        b.box(pink,x-s*.102,1.05,z+offset,.025,.083,w)
        b.box(frame,x-s*.09,1.23,z+offset+w/2,.1,2.25,.035)
      }
      b.face(doorMark,x-s*.135,2.09,z-.79,.25,.21,rot)
      b.face(caution,x-s*.135,1.57,z+.52,.335,.134,rot)
      b.box(silver,x-s*.112,.24,z,.05,.06,4.93)
      b.box(silver,x-s*.11,2.23,z,.045,.052,4.94)
      b.box(silver,x-s*.09,1.26,z-2.45,.17,2.5,.14)
      for(const j of [-1,1]){
        b.box(frame,x-s*.47,.017,z+j*1.08,.81,.016,.096)
        b.face(arrow,x-s*.98,.019,z+j*1.28,.21,.23,-s*pi/2,-pi/2)
      }
    }
    for(const z of [-44,-24,4,24,44]){
      b.box(black,s*4.28,2.58,z,1.09,.65,.12)
      b.post(s*4.28,3,z,.39)
      for(const q of [-1,1])b.face(tv,s*4.28,2.58,z+q*.061,1.03,.59,q===1?0:pi)
    }
    for(const z of [36,50]){
      for(let i=-2;i<=2;i++){
        b.box(silver,i*.58,.46,s*z,.55,.088,.54)
        b.box(silver,i*.58,.70,s*(z+.25),.55,.47,.065,0,s*.13)
      }
      for(const x of [-1,1])b.box(frame,x,.22,s*z,.11,.44,.4)
    }
    hanging(b,0,s*22.5,s===1?exit:sign,s===1?sign:exit,3.2)
    hanging(b,0,s*39,sign,sign)
  }
}
function stairways(b:Batch){
  const len=stair.bottom-stair.top, count=40, mid=(stair.top+stair.bottom)/2
  for(const s of [-1,1]){
    const tilt=s*Math.atan(rise/len)
    for(let i=0;i<count;i++){
      const z=s*(stair.top+(i+.5)*len/count), y=rise*(1-(i+1)/count)
      b.box(stone,0,y-.10,z,2.14,.20,len/count)
      b.box(frame,0,y+.003,z+s*.12,2.12,.008,.024)
      for(const k of [-1,1]){
        b.box(steelStep,k*1.82,y-.1,z,1.33,.20,len/count)
        b.box(yellow,k*1.82,y+.004,z+s*.128,1.32,.01,.024)
      }
    }
    for(const k of [-1,1]){
      b.box(silver,k*.98,rise/2+.76,s*mid,.047,.047,Math.hypot(len,rise),0,tilt)
      for(let i=0;i<7;i++)b.post(k*.98,rise*(1-i/6)+.35,s*(8+i*2),.8,.034)
    }
    b.box(frame,0,rise/2-.35,s*mid,5.08,.43,Math.hypot(len,rise),0,tilt)
    for(const k of [-1,1]){
      for(const x of [1.1,2.47]){
        b.box(silver,k*x,rise/2+.36,s*mid,.13,.92,Math.hypot(len,rise),0,tilt)
        b.box(rubber,k*x,rise/2+.91,s*mid,.145,.09,Math.hypot(len,rise),0,tilt)
      }
      for(let i=0;i<=12;i++)b.post(k*2.61,rise+.55,s*(8+i),1.1)
      for(const h of [.2,.65,1.09])b.box(silver,k*2.61,rise+h,s*14,.06,.055,12)
      b.box(frame,k*2.58,4.86,s*14,.13,2.88,12)
    }
    for(let i=-12;i<=12;i++)b.post(i*.216,rise+.54,s*20,1.08,.035)
    b.box(silver,0,rise+1.09,s*20,5.27,.06,.06)
    b.box(frame,0,4.86,s*20.04,5.1,2.88,.08)
    for(const z of [10,14,18]){
      b.box(strip,0,3.30+rise,s*z,2.1,.05,.09)
    }
  }
}
const yellow=surface(0xebb844)
function mirror(hall:boolean){
  const r=new Reflector(new T.PlaneGeometry(hall?hallWidth*2:edge*2,hall?72:120),
    {textureWidth:512,textureHeight:320,multisample:0,clipBias:.0001})
  const mat=r.material as T.ShaderMaterial
  mat.transparent=true;mat.depthWrite=false
  mat.vertexShader='varying vec2 localPos;\n'+mat.vertexShader.replace('vUv =','localPos=position.xy; vUv =')
  mat.fragmentShader='varying vec2 localPos;\n'+mat.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
    ${hall?'if(abs(localPos.x)<2.55 && abs(localPos.y)>8. && abs(localPos.y)<20.)discard;':''}
    vec2 uv=vUv.xy/vUv.w;
    vec4 base=vec4(0.);
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)base+=texture2D(tDiffuse,uv+vec2(i,j)*.003)/9.;
    `).replace('vec4( blendOverlay( base.rgb, color ), 1.0 )','vec4(base.rgb, .18*(1.-smoothstep(14.,34.,vUv.w)))')
  r.rotation.x=-pi/2;r.position.y=.003
  return r
}
export function station(scene:T.Scene){
  const floors=[true,false].map(hall=>{
    const b=new Batch(),c=new Batch()
    slab(b,hall);ceiling(c,hall)
    if(hall)concourse(b);else platform(b)
    const group=b.finish(),roof=c.finish(),reflection=mirror(hall)
    group.position.y=hall?rise:0
    group.add(roof,reflection);scene.add(group)
    return {group,roof,reflection}
  })
  const stairs=new Batch();stairways(stairs)
  const link=stairs.finish();scene.add(link)
  return {floors,link}
}
