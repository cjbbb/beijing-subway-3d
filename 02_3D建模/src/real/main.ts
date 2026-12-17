import { inWechat } from './wechat'
import { exterior } from './exterior'
import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { station, rise,half,edge,hallWidth,stair } from './station'
import './style.css'

const el=(id:string)=>document.getElementById(id)!
const canvas=el('view') as HTMLCanvasElement
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
const scene=new T.Scene()
scene.background=new T.Color(0x233448)
scene.fog=new T.FogExp2(0xabaeae,.012)
const camera=new T.PerspectiveCamera(69,1,.15,500)
camera.rotation.order='YXZ'
const env=new RoomEnvironment()
const pmrem=new T.PMREMGenerator(renderer)
scene.environment=pmrem.fromScene(env,.03).texture
scene.environmentIntensity=.62
pmrem.dispose();env.dispose()
scene.add(new T.HemisphereLight(0xfffaff,0xece1d6,1.34))
const sun=new T.DirectionalLight(0xfff7e9,.72)
sun.position.set(-6,9,5);scene.add(sun)
const {floors,link}=station(scene)
const outside=el('outside') as HTMLSelectElement
let street:T.Scene|undefined
const models=new Map<string,T.Scene>()
const stage=el('stage')
let landscape=inWechat&&innerHeight>innerWidth,turned=false
// Map viewport coordinates to the rotated stage before OrbitControls or walking sees them.
function mapPointer(e:PointerEvent){
  if(!turned)return
  const x=e.clientY,y=innerWidth-e.clientX
  Object.defineProperties(e,{clientX:{value:x},clientY:{value:y},pageX:{value:x},pageY:{value:y}})
}
for(const type of ['pointerdown','pointermove'] as const)canvas.addEventListener(type,mapPointer,true)
const orbit=new OrbitControls(camera,canvas)
orbit.maxPolarAngle=1.48;orbit.minDistance=5;orbit.maxDistance=400
let dirty=true
let movingRatio=1,stillRatio=1,idleSince=0
const viewport=new T.Vector2()
orbit.addEventListener('change',()=>dirty=true)
const mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
  || (/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)
function resize(){
  turned=landscape&&innerHeight>innerWidth
  const w=turned?innerHeight:innerWidth,h=turned?innerWidth:innerHeight
  stage.classList.toggle('turned',turned)
  stage.style.width=w+'px';stage.style.height=h+'px'
  viewport.set(w,h)
  movingRatio=Math.min(devicePixelRatio,1.6)
  if(mobile){
    stillRatio=Math.max(movingRatio,Math.min(devicePixelRatio,2,Math.sqrt(5_000_000/(w*h))))
  }else{
    // Supersample standard desktop displays and limit extra pixels on large screens.
    const pixels=w*h
    movingRatio=Math.max(movingRatio,Math.min(Math.max(devicePixelRatio,1.25),2,Math.sqrt(6_000_000/pixels)))
    stillRatio=Math.max(movingRatio,Math.min(Math.max(devicePixelRatio,1.75),2.5,Math.sqrt(10_000_000/pixels)))
  }
  camera.aspect=w/h
  camera.updateProjectionMatrix();dirty=true
}
resize()
const views:[string,number,number,number][]=[
  ['南厅 · 闸机',-.56,31,0],['站厅 · 付费区',4.53,19,.04],['站厅 · 楼梯口',0,3,Math.PI],
  ['北厅 · 售票区',-6.34,-33,-2.49],
  ['站台 · 楼扶梯',0,31,0],['站台 · 屏蔽门',4.28,12,-.14],['站台 · 候车区',-2.1,-35,Math.PI],['站台 · 中部',-4.22,7,-.28]
]
let index=0,cut=false,yaw=0,pitch=0,height=rise,section=0
const keys=new Set<string>(),stick=new T.Vector2()
const buttons=document.querySelectorAll<HTMLButtonElement>('nav button')
const coarse=matchMedia('(pointer: coarse)')
const pad=el('pad'),thumb=pad.firstElementChild as HTMLElement
const full=el('full') as HTMLButtonElement
let notice='',timer=0
function updateHint(){
  const rotate=coarse.matches?'拖动旋转 · 双指缩放':'拖动旋转 · 滚轮缩放'
  const walkHint=coarse.matches?'摇杆移动 · 拖动画面转向':'WASD / 方向键移动 · 拖动转向 · Shift 加速'
  const action=street?'切换地面模型':cut?'切换楼层':'切换视点'
  const extra=coarse.matches||innerWidth<580?'':' · [ ] '+action+' · R 复位'
  const active=landscape||!!document.fullscreenElement
  el('browser').hidden=!inWechat||active
  full.querySelector('span')!.textContent=active?(document.fullscreenElement?'退出全屏':'退出横屏'):'全屏横屏'
  const tip=active?'':'横屏全屏体验更佳'
  const hint=(street||cut?rotate:walkHint)+extra
  el('hint').textContent=coarse.matches&&tip?hint+'\n'+tip:hint
  if(notice)el('hint').textContent=notice
}
const orientationApi=screen.orientation as (ScreenOrientation & {lock?:(mode:string)=>Promise<void>})|undefined
function layout(){
  releasePad();dragging=-1
  const before=camera.aspect
  resize()
  if(Math.abs(before-camera.aspect)>.01){
    if(street)showExterior()
    else if(cut)overview(section)
  }
  updateHint()
}
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement){
    landscape=false
    try{orientationApi?.unlock?.()}catch{/* Orientation control is optional. */}
  }
  layout()
})
async function toggleFull(){
  if(document.fullscreenElement||landscape){
    landscape=false
    layout()
    if(document.fullscreenElement){
      try{await document.exitFullscreen()}catch{
        notice='请使用系统手势退出全屏'
        timer=window.setTimeout(()=>{notice='';updateHint()},3500)
        updateHint()
      }
    }
    return
  }
  clearTimeout(timer);notice=''
  landscape=coarse.matches
  try{
    const request=document.documentElement.requestFullscreen()
    layout()
    await request
    if(landscape&&document.fullscreenElement)await orientationApi?.lock?.('landscape')
  }catch{/* Keep the stage rotated when the host declines native fullscreen or locking. */}
  layout()
}
full.onclick=toggleFull
coarse.addEventListener('change',updateHint)
window.addEventListener('resize',layout)
function sync(){
  updateHint()
  outside.classList.toggle('active',!!street)
  if(!street)outside.selectedIndex=0
  pad.hidden=!!street||cut
  if(pad.hidden)releasePad()
  orbit.enablePan=false
  orbit.minDistance=street?3:5
  orbit.maxDistance=street?32:400
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.enabled=!!street
  renderer.shadowMap.needsUpdate=true
  const level=height>=rise/2?0:1
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(!street&&i===(cut?2:level))))
  if(scene.fog instanceof T.FogExp2)scene.fog.density=cut?0:.012
  floors.forEach(({group,roof,reflection},i)=>{
    group.visible=!cut||i===section
    roof.visible=!cut
    reflection.visible=!cut&&i===level
  })
  link.visible=!cut||section===1
  dirty=true
}
function walk(i:number){
  street=undefined;cut=false;orbit.enabled=false;index=i
  const [,x,z,angle]=views[i]
  height=i<4?rise:0;yaw=angle;pitch=-.045
  camera.position.set(x,height+1.59,z);camera.rotation.set(pitch,yaw,0)
  sync()
}
function overview(i:number){
  street=undefined;cut=true;section=i;orbit.enabled=true
  const y=i?0:rise
  orbit.target.set(0,y,0)
  camera.position.set(i?45:33,y+(i?49:35),i?18:13)
  camera.position.sub(orbit.target).multiplyScalar(Math.max(1,1.84/camera.aspect)).add(orbit.target);orbit.update()
  sync()
}
buttons.forEach((b,i)=>b.onclick=()=>i===2?overview(height>=rise/2?0:1):walk(i*4))
function step(d:number){
  if(cut)overview(1-section)
  else walk((index+d+views.length)%views.length)
}
function showExterior(){
  const id=outside.value
  if(!models.has(id))models.set(id,exterior(id,scene.environment!))
  street=models.get(id)
  cut=false;orbit.enabled=true
  const lift=id.includes('直梯'), side=id==='C1 口'
  sync()
  orbit.target.set(0,2.15,lift?1:side?0:-1.25)
  camera.position.set(lift?3:side?2:id==='C2 口'?-6:6,2.28,lift?8:side?9.6:6.45)
  camera.position.sub(orbit.target).multiplyScalar(Math.max(1,(lift?1:1.28)/camera.aspect)).add(orbit.target)
  orbit.update()
}
outside.onchange=()=>{outside.blur();showExterior()}
let touch=-1,dragging=-1,lastX=0,lastY=0
function releasePad(){
  touch=-1;stick.set(0,0);thumb.style.transform=''
}
function steer(e:PointerEvent){
  if(touch!==e.pointerId)return
  const r=pad.getBoundingClientRect(),radius=r.width*.3
  const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
  stick.set(turned?dy:dx,turned?-dx:dy).divideScalar(radius).clampLength(0,1)
  if(stick.length()<.1)stick.set(0,0)
  thumb.style.transform='translate('+stick.x*radius+'px,'+stick.y*radius+'px)'
}
pad.onpointerdown=e=>{
  if(touch!==-1)return
  touch=e.pointerId;pad.setPointerCapture(touch);steer(e)
}
pad.onpointermove=steer
pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{
  if(e.pointerId===touch)releasePad()
}
canvas.onpointerdown=e=>{
  if(cut||street||dragging!==-1)return
  canvas.setPointerCapture(e.pointerId)
  dragging=e.pointerId;lastX=e.clientX;lastY=e.clientY
}
canvas.onlostpointercapture=e=>{if(e.pointerId===dragging)dragging=-1}
canvas.onpointermove=e=>{
  if(cut||street)return
  if(dragging!==e.pointerId)return
  yaw-=(e.clientX-lastX)*.004;pitch=T.MathUtils.clamp(pitch-(e.clientY-lastY)*.004,-1.44,1.44)
  camera.rotation.set(pitch,yaw,0);lastX=e.clientX;lastY=e.clientY;dirty=true
}
window.onkeydown=e=>{
  if(document.querySelector('#wechat[open]')||e.target===outside||e.altKey||e.metaKey||e.ctrlKey)return
  keys.add(e.code)
  if(e.code.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  if(e.code==='KeyR')street?showExterior():cut?overview(section):walk(index)
  if(e.code==='KeyF')void toggleFull()
  if(e.code==='BracketRight'||e.code==='BracketLeft'){
    const d=e.code==='BracketRight'?1:-1,n=outside.options.length-1
    if(street){outside.selectedIndex=1+(outside.selectedIndex-1+d+n)%n;showExterior()}
    else step(d)
  }
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();releasePad();dragging=-1}
const held=(...codes:string[])=>Number(codes.some(k=>keys.has(k)))
function move(x:number,z:number){
  const X=Math.abs(x),Z=Math.abs(z)
  const inRun=X<stair.width&&Z>stair.top&&Z<stair.bottom
  const y=inRun?rise*(stair.bottom-Z)/(stair.bottom-stair.top):height>rise/2?rise:0
  if(Math.abs(y-height)>.16)return
  const hall=y===rise
  if(X>(hall?hallWidth:edge)-.33||Z>(hall?35.4:half-.55))return
  if(Math.abs(X-3.25)<.73&&Math.abs(z-Math.round(z/8)*8)<.73)return
  if(inRun&&(Math.abs(X-1.1)<.20||X>2.25))return
  if(hall){
    if(Math.abs(Z-26)<1.04&&(X>5.3||Math.abs(x-Math.round(x/1.12)*1.12)<.34))return
    if(X>10.08&&Math.abs(Z-30)<2.1)return
    if(Math.abs(X-8)<1.55&&Math.abs(Z-6)<.87&&x*z>0)return
    if(X<2.81&&Z>=20&&Z<20.3)return
    if(X<2.81&&X>=stair.width&&Z>8&&Z<20)return
  }else if(X<1.68&&(Math.abs(Z-36)<.63||Math.abs(Z-50)<.63))return
  const before=height>=rise/2
  height=y
  camera.position.set(x,y+1.59,z)
  if(before!==(height>=rise/2)){
    index=height>=rise/2?2:4
    sync()
  }
  dirty=true
}
let last=performance.now()
function tick(now:number){
  const dt=Math.min(.075,(now-last)/1000);last=now
  const a=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+stick.x
  const b=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')+stick.y
  if(!street&&!cut&&(a||b)){
    const speed=dt*(held('ShiftLeft','ShiftRight')?5:3.6)/Math.max(1,Math.hypot(a,b))
    const dx=speed*(a*Math.cos(yaw)+b*Math.sin(yaw)),dz=speed*(b*Math.cos(yaw)-a*Math.sin(yaw))
    const n=Math.ceil(speed/.07)
    for(let i=0;i<n;i++){
      move(camera.position.x+dx/n,camera.position.z)
      move(camera.position.x,camera.position.z+dz/n)
    }
  }
  // Wait for a quiet interval after the first frame or the last camera change.
  if(dirty)idleSince=0
  else if(!idleSince)idleSince=now
  const refine=!dirty&&now-idleSince>=200&&renderer.getPixelRatio()<stillRatio
  if(dirty||refine){
    const ratio=refine?stillRatio:movingRatio
    const {x:w,y:h}=viewport
    if(renderer.getPixelRatio()!==ratio||canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
      renderer.setDrawingBufferSize(w,h,ratio)
    }
    renderer.render(street??scene,camera)
    dirty=false
  }
  requestAnimationFrame(tick)
}
walk(0);tick(last);el('loading').remove()
