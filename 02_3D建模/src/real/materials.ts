import * as T from 'three'

export function texture(w:number,h:number,paint:(c:CanvasRenderingContext2D)=>void){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  paint(el.getContext('2d')!)
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
export function surface(color:number,metalness=0,roughness=.62){
  const material=new T.MeshStandardMaterial({color,metalness,roughness})
  // Repeating local light pools and contact darkening instead of hundreds of point lights.
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 fixturePos;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      #ifdef USE_INSTANCING
        fixturePos=(instanceMatrix*vec4(position,1.)).xyz;
      #else
        fixturePos=position;
      #endif`)
    shader.fragmentShader='varying vec3 fixturePos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 q=fixturePos;
      float light=.88+.13*cos(q.z*1.59)+.08*cos(q.x*2.65);
      float contact=smoothstep(0.,.32,q.y)*.31+.69;
      float shade=1.-.28*smoothstep(2.8,3.35,q.y);
      outgoingLight*=light*contact*shade;
      #include <opaque_fragment>`)
  }
  return material
}
export function lit(color:number){return new T.MeshBasicMaterial({color})}
export function granite(floor=false){
  let seed=33
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const map=texture(768,768,c=>{
    c.fillStyle=floor?'#c1b8ad':'#c5bcaf';c.fillRect(0,0,768,768)
    for(let i=0;i<190000;i++){
      const a=rand()
      c.fillStyle=a<.24?'#37291f60':a<.6?'#fffcf884':'#60585544'
      c.fillRect(rand()*768,rand()*768,rand()*3,rand()*3)
    }
    if(floor){
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        c.fillStyle='rgba(68,55,41,'+rand()*.06+')'
        c.fillRect(i*256,j*256,256,256)
        c.strokeStyle='#625a5585';c.lineWidth=1.4;c.strokeRect(i*256,j*256,256,256)
      }
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  const m=surface(0xffffff,.06,floor?.33:.27)
  m.map=map
  // Anchor the tile grid across the slabs on either side of the stair openings.
  if(floor)m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
      vec4 pt=vec4(position,1.);
      #ifdef USE_INSTANCING
      pt=instanceMatrix*pt;
      #endif
      vMapUv=pt.xz/2.4;`)
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 p=vMapUv*2.4;
      float pool=cos(p.y*1.511)*.065+cos(p.x*1.7)*.04;
      vec2 d=vec2(abs(abs(p.x)-3.25),abs(mod(p.y+4.,8.)-4.));
      float ao=exp(-2.6*length(max(d-.52,0.)));
      float dGate=length(max(vec2(abs(mod(p.x+.56,1.12)-.56)-.17,abs(abs(p.y)-26.)-.8),0.));
      float gate=(cameraPosition.y>5. && abs(p.x)<6.) ? exp(-4.*dGate):0.;
      float lateral=smoothstep(4.65,6.,abs(p.x));
      diffuseColor.rgb*=1.+pool-.56*ao-.56*gate-.15*lateral;`)
  }
  return m
}
export function graphic(w:number,h:number,paint:(c:CanvasRenderingContext2D)=>void){
  return new T.MeshBasicMaterial({map:texture(w,h,paint)})
}
// Each sign may be mounted on several differently sized panels.
const signs=new WeakMap<T.Material,(width:number)=>T.Material>()
export function board(big:string,small:string,bg='#112244',ink='#fff'){
  const key=new T.MeshBasicMaterial()
  const variants=new Map<number,T.Material>()
  signs.set(key,width=>{
    const cached=variants.get(width)
    if(cached)return cached
    const panel=graphic(width,200,c=>{
      c.fillStyle=bg;c.fillRect(0,0,width,200)
      c.fillStyle=ink;c.textAlign='center'
      function line(text:string,size:number,y:number,weight:string){
        const font=(px:number)=>weight+' '+px+'px "PingFang SC","Microsoft YaHei",sans-serif'
        c.font=font(size)
        const fit=Math.min(1,(width-20)/c.measureText(text).width)
        c.font=font(size*fit)
        const metrics=c.measureText(text)
        c.fillText(text,width/2,y+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2)
      }
      line(big,small?104:128,small?70:100,'bold')
      if(small)line(small,45,160,'normal')
    })
    variants.set(width,panel)
    return panel
  })
  return key
}
export function panelMaterial(m:T.Material,w:number,h:number){
  return signs.get(m)?.(Math.round(200*w/h))??m
}
export const route=graphic(1400,164,c=>{
  c.fillStyle='#fffefa';c.fillRect(0,0,1400,164)
  c.fillStyle='#ce558f';c.fillRect(0,150,1400,14);c.fillRect(470,69,875,6)
  c.fillStyle='#132540';c.font='bold 71px sans-serif';c.fillText('南 邵',113,85)
  c.font='32px sans-serif';c.fillText('Nanshao',125,124)
  const names=['昌平西山口','昌平','昌平东关','北邵洼','南邵','沙河高教园','沙河','巩华城','朱辛庄','西二旗','蓟门桥']
  names.forEach((v,i)=>{
    const x=482+i*85;c.fillStyle=i===5?'#102338':'#ca558c'
    c.beginPath();c.arc(x,72,i===5?13:8,0,7);c.fill()
    c.textAlign='center';c.font='22px sans-serif';c.fillText(v,x,i%2?117:44,110)
  })
})
export function display(dest:string){
  return graphic(640,360,c=>{
    c.fillStyle='#132342';c.fillRect(0,0,640,360)
    c.fillStyle='#ec7fad';c.fillRect(0,0,640,12)
    c.fillStyle='white';c.font='bold 43px sans-serif';c.fillText(dest+' 方向',24,75)
    c.font='32px sans-serif';c.fillText('本次列车',28,164);c.fillText('下次列车',28,240)
    c.fillStyle='#f9de92';c.font='bold 49px sans-serif';c.fillText('2 分钟',438,164);c.fillText('6 分钟',438,240)
    c.fillStyle='#f6faf5';c.font='28px sans-serif';c.fillText('请先下后上，注意站台间隙',28,320)
  })
}
