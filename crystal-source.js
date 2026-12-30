import * as T from 'three'
const canvas=document.querySelector('#leaves'), code=document.querySelector('#code')
const panel=document.querySelector('#pay'), toggle=document.querySelector('#switch')
const V=T.Vector3, scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
camera.position.z=5
const dummy=new T.Object3D(), geometry=new T.BoxGeometry(), material=new T.MeshStandardMaterial({roughness:.75})
const sun=new T.DirectionalLight(0xfff8e3,2.35)
sun.position.set(-3,6,4)
scene.add(sun,new T.HemisphereLight(0xdfffff,0x8364aa,1.85))
let renderer,ctx,mesh,points=[],frame,angle=.12,progress=0,tree=true,previous=0
const reduced={get matches(){return matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('#motion').title==='Bật hiệu ứng'}}
function init(){
 if(renderer||ctx)return
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(gl){
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 renderer.setSize(640,640,false)
 }else ctx=canvas.getContext('2d')
}
const newColor=new T.Color(),color=new T.Color()
const palettes=[
 ['#87335e','#a23350','#68334d',0xff86b0,0xffbed2,0xe85285],
 ['#09594b','#166044','#184c52',0x31b570,0x87de62,0x007e68],
 ['#81360c','#8c311c','#793934',0xff8230,0xffc22e,0xd6371c],
 ['#08513f','#176745','#104737',0x07835a,0x23b879,0x005341]
]
const gifts=['#204988','#8a243f','#99351f'], accents=['#b12857','#155797','#683399','#075e64','#a43712']
let season=3,modulesNow,plain=false,art=document.createElement('canvas')
const classic=document.querySelector('#classic')
function paint(m,empty=false){
 const image=document.createElement('canvas'),g=image.getContext('2d'),n=m.size,L=n+10
 image.width=image.height=L*20;g.scale(20,20)
 g.fillStyle='#fffbef';g.fillRect(0,0,L,L)
 g.lineWidth=.065;g.strokeStyle='#cc7157';g.strokeRect(.18,.18,L-.36,L-.36);g.strokeRect(1.13,1.13,L-2.26,L-2.26)
 for(let r=0;r<4;r++){
 for(let i=1;i<L;i++){
 g.strokeStyle=i%2?'#528b84':'#d97655'
 g.save();g.translate(i-.33,.65);g.rotate(Math.PI/4);g.lineWidth=.1;g.strokeRect(-.22,-.22,.44,.44);g.restore()
 }
 g.translate(L,0);g.rotate(Math.PI/2)
 }
 g.translate(5,5)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const k=(x*47+y*31+x*y*13)%137
 const finder=(x<8&&y<8)||(x>=n-8&&y<8)||(x<8&&y>=n-8)
 if(!empty&&m.get(y,x)){
 g.fillStyle=palettes[season][k%3];g.fillRect(x,y,1,1)
 g.fillStyle='rgba(255,255,255,.064)';g.beginPath();g.moveTo(x,y);g.lineTo(x+1,y);g.lineTo(x,y+1);g.fill()
 if(!finder&&!m.isReserved(y,x)&&k%11===1){
 g.fillStyle=accents[k%5];g.beginPath();g.arc(x+.5,y+.5,.49,0,Math.PI*2);g.fill()
 g.fillStyle='#ffffff70';g.beginPath();g.arc(x+.32,y+.33,.11,0,7);g.fill()
 }else if(!finder&&!m.isReserved(y,x)&&k%5===0){
 g.shadowBlur=3;g.shadowColor='#ffcc00';g.fillStyle='#ffeb62';g.beginPath();g.arc(x+.19,y+.18,.095,0,7);g.fill();g.shadowBlur=0
 }
 }else if(!finder||empty){
 g.fillStyle='#f7eadd';g.beginPath();g.moveTo(x,y+.5);g.lineTo(x+.5,y);g.lineTo(x+1,y+.5);g.lineTo(x+.5,y+1);g.fill()
 }
 }
 if(!empty)[[2,2],[2,n-5],[n-5,2]].forEach(([x,y],i)=>{
 g.fillStyle=gifts[i];g.fillRect(x,y,3,3)
 g.fillStyle='#ffffff2e';g.fillRect(x+1.29,y,.42,3);g.fillRect(x,y+1.29,3,.42)
 })
 return image
}
let group,board,lights,glows
function decorate(m,rng){
 if(!renderer)return
 if(group){
 scene.remove(group,board)
 group.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 board.geometry.dispose();board.material.map.dispose();board.material.dispose()
 }
 const map=new T.CanvasTexture(paint(m,true));map.colorSpace=T.SRGBColorSpace
 board=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 group=new T.Group();scene.add(group,board)
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,1)
 const add=(geom,col,x,y,z,w,h=w,d=w,lit=false)=>{
 const o=new T.Mesh(geom,lit?new T.MeshBasicMaterial({color:col}):new T.MeshStandardMaterial({color:col,roughness:.48}))
 o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o);return o
 }
 // Wrapped presents and crossing ribbons
 function gift(x,z,s,col,ribbon){
 const y=-.55+.48*s,ang=.785
 const item=(w,h,d,c,dy=0)=>{let b=add(cube,c,x,y+dy,z,w*s,h*s,d*s);b.rotation.y=ang;return b}
 item(1,.94,1,col);item(1.07,.22,1.07,col,.38*s)
 item(.19,1,1.09,ribbon);item(1.09,1,.19,ribbon)
 for(let j of [-1,1]){let b=add(ball,ribbon,x+j*.14*s,y+.58*s,z-j*.14*s,.22*s,.085*s,.09*s);b.rotation.set(0,ang,j*.44)}
 }
 gift(-.65,0,.165,0x4166bc,0xc6dcff);gift(.65,0,.165,0xc53223,0xffd981)
 gift(0,.66,.18,0xc0205c,0xffc657)
 gift(-.25,.49,.095,0xffeeee,0xc51c49);gift(.25,.43,.085,0xdf3843,0xffd776)
 gift(.06,.34,.118,0x20c6b3,0xfffaff);gift(-.14,.56,.062,0xf698ab,0xffebaa)
 // An eight-tier fir with tapered sprays around each bough
 const winter=season===3
 if(winter){
 const needle=new T.ConeGeometry(.5,1,4)
 const needles=new T.InstancedMesh(needle,new T.MeshStandardMaterial({roughness:.95}),12000)
 let count=0
 const axis=new V(0,1,0)
 for(let layer=0;layer<8;layer++){
 const radius=.55-.061*layer,Y=-.22+.139*layer
 const branches=26-2*layer
 for(let j=0;j<branches;j++){
 const angle=j/branches*6.283+layer*2.4
 const cr=Math.cos(angle),sn=Math.sin(angle),r=radius*(.9+.16*rng())
 for(let k=1;k<=11;k++){
 const f=k/11
 for(let side of [-1,0,1]){
 let a=angle+side*(.37+rng()*.55),w=.038+.021*rng()
 dummy.position.set(r*f*cr-side*.034*sn,Y+.136*(1-f)+.012*rng(),r*f*sn+side*.034*cr)
 dummy.scale.set(w,.075+.065*rng(),w)
 dummy.quaternion.setFromUnitVectors(axis,new V(Math.cos(a),rng()*.9-.54,Math.sin(a)).normalize())
 dummy.updateMatrix();needles.setMatrixAt(count,dummy.matrix)
 needles.setColorAt(count++,new T.Color().setHSL(.395+rng()*.062,.67,.13+.19*rng()+.06*f))
 }
 }
 }}
 needles.count=count;group.add(needles)
 const star=new T.Shape()
 for(let i=0;i<10;i++){let a=i*Math.PI/5,r=i%2?.047:.115;star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
 star.closePath()
 const topper=add(new T.ExtrudeGeometry(star,{depth:.025,bevelThickness:.008,bevelSize:.009,bevelSegments:1}),0xffbd19,0,.959,0,1)
 topper.material.emissive.setHex(0xba6400)
 }
 lights=[]
 function bulb(x,y,z,r){let o=add(ball,0xffed83,x,y,z,r,r,r,true);lights.push(o)}
 for(let j=0;j<34;j++){
 let f=(j+.5)/36,a=j*2.4,r=winter?.586*(1-f)+.055:.51+.09*Math.sin(j)
 let y=winter?-.20+f*1.035:.12+.21*Math.sin(j*4.6)
 const o=add(ball,[0xff1a26,0x9a37ff,0xf89807,0x046aff,0x00e1ce,0xff237a][j%6],r*Math.cos(a),y,r*Math.sin(a),.035,.044,.035)
 o.material.metalness=.24;o.material.roughness=.18
 }
 let line=[]
 for(let i=0;i<490;i++){
 let f=i/490,a=f*Math.PI*10,r=winter?.59*(1-f)+.055:.64-.19*f
 let y=(winter?-.23+1.09*f:-.02+.52*f)+.027*Math.sin(a*7)
 let p=new V(r*Math.cos(a),y,r*Math.sin(a))
 line.push(p);if(i%4===0)bulb(p.x,p.y,p.z,.0105)
 }
 group.add(new T.Line(new T.BufferGeometry().setFromPoints(line),new T.LineBasicMaterial({color:0xfbd87f,transparent:true,opacity:.64})))
 const tex=document.createElement('canvas');tex.width=tex.height=64
 const g=tex.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32)
 grad.addColorStop(0,'#fffdeb');grad.addColorStop(.21,'#ffef73aa');grad.addColorStop(1,'#ffab0000')
 g.fillStyle=grad;g.fillRect(0,0,64,64)
 const glowGeo=new T.BufferGeometry().setFromPoints(lights.map(o=>o.position))
 glows=new T.Points(glowGeo,new T.PointsMaterial({map:new T.CanvasTexture(tex),size:36,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 group.add(glows)
}
function updateScene(p,t){
 if(!group)return
 const h=T.MathUtils.smootherstep(p,0,1)
 board.position.set(0,-.50*(1-h),-1.28)
 board.scale.setScalar(.69+.31*Math.pow(h,5))
 board.rotation.set(-1.09*(1-h),0,.785*(1-h))
 group.rotation.set(.48,.07*Math.sin(angle*3),0)
 group.scale.setScalar(1-T.MathUtils.smoothstep(p,.01,.58))
 group.visible=p<.58
 glows.material.size=22+4*Math.sin(t*.004)
}

function plant(modules){
 modulesNow=modules;art=paint(modules)
 code.width=code.height=art.width;code.getContext('2d').drawImage(art,0,0)

 init()
 if(mesh){scene.remove(mesh);mesh.dispose()}
 points=[]
 let seed=719
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 decorate(modules,rng)
 const n=modules.size,s=2/(n+10),leaves=[]
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(modules.get(y,x))leaves.push(new V((x-(n-1)/2)*s,((n-1)/2-y)*s,0))
 for(let i=leaves.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[leaves[i],leaves[j]]=[leaves[j],leaves[i]]}
 const add=(x,y,z,size,tint,target)=>points.push({start:new V(x,y,z),end:target,size,tint:new T.Color(tint),delay:rng()*.24,phase:rng()*6.28})
 // A branching trunk, roots and a small floating island
 function branch(a,b,r){
 const steps=Math.ceil(a.distanceTo(b)/.035)
 for(let i=0;i<=steps;i++){
 let p=a.clone().lerp(b,i/steps)
 add(p.x,p.y,p.z,r*(1-.44*i/steps),i%4?0x995033:0xb96937)
 }}
 branch(new V(0,-.54,0),new V(-.07,-.29,0),.19)
 branch(new V(-.07,-.29,0),new V(.08,.4,0),.137)
 if(season!==3)for(let j=0;j<8;j++){
 let a=j*Math.PI/4,x=Math.cos(a),z=Math.sin(a)
 branch(new V(0,-.55,0),new V(x*.32,-.69,z*.32),.08)
 branch(new V(-.05,-.32+.033*j,0),new V(.44*x,.14,.44*z),.093)
 }
 // Distribute every dark module once across overlapping crowns
 const crowns=[[0,.58,0,.32,.26],[.28,.41,-.1,.34,.26],[-.32,.36,.06,.33,.24],[0,.29,.31,.4,.22],[0,.26,-.34,.38,.24],[-.49,.11,-.08,.32,.2],[.49,.105,.08,.32,.21],[-.22,.08,.34,.29,.16],[.3,.08,-.31,.26,.19]]
 const size=Math.min(.105,2.7/Math.sqrt(leaves.length))
 leaves.forEach((end,i)=>{
 let [x,y,z,w,h]=crowns[i%crowns.length],a=rng()*6.283,b=rng()*2-1,r=Math.sqrt(1-b*b)*(.61+.39*rng())
 let tint=palettes[season][3+(b>.45?1:b<-.35?2:0)]
 if(season===3){
 let f=1-Math.cbrt(rng()),radius=(.53*(1-f)+.018)*Math.sqrt(rng())
 add(radius*Math.cos(a),-.21+1.07*f,radius*Math.sin(a),size*.63,tint,end)
 }else add(x+Math.cos(a)*w*r,y+b*h,z+Math.sin(a)*w*r,size*(.74+.44*rng()),tint,end)
 })
 mesh=new T.InstancedMesh(geometry,material,points.length);mesh.frustumCulled=false;scene.add(mesh)
 mesh.userData.step=s
}
function draw(t){
 const p=progress,spin=angle+p*1.6;updateScene(p,t)
 const rot=new T.Quaternion().setFromEuler(new T.Euler(.34,spin,0,'XYZ'))
 const projected=[]
 for(let i=0;i<points.length;i++){
 const q=points[i],u=T.MathUtils.smoothstep(p,q.delay,q.delay+.76)
 dummy.position.copy(q.start).applyQuaternion(rot)
 dummy.quaternion.copy(rot).slerp(identity,u)
 if(q.end){
 dummy.position.lerp(q.end,u)
 const arc=Math.sin(u*Math.PI)
 dummy.position.y+=arc*(.12+.17*Math.sin(q.phase))
 dummy.position.x+=arc*.22*Math.cos(q.phase)
 dummy.scale.setScalar(T.MathUtils.lerp(q.size,mesh.userData.step*1.001,u));dummy.scale.z*=1-.94*u
 }else dummy.scale.setScalar(q.size*Math.max(0,1-p*2))
 color.copy(q.tint).lerp(newColor.set(palettes[season][i%3]),u)
 if(renderer){
 dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color)
 }else if(dummy.scale.x>0){
 const {x,y,z}=dummy.position
 projected.push([320+x*320,320-y*320,z,dummy.scale.x*320,color.getStyle()])
 }
 }
 canvas.style.backgroundColor=renderer?'transparent':'rgba(255,255,255,'+T.MathUtils.smoothstep(p,.32,.95)+')'
 if(renderer){
 mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;renderer.render(scene,camera)
 }else{
 ctx.clearRect(0,0,640,640)
 projected.sort((a,b)=>a[2]-b[2])
 for(const [x,y,z,d,c] of projected){
 ctx.fillStyle=c;ctx.fillRect(x-d/2,y-d/2,d,d)
 ctx.fillStyle='rgba(255,255,255,'+(.19*(1-p))+')';ctx.fillRect(x-d/2,y-d/2,d,d*.21)
 ctx.fillStyle='rgba(0,0,0,.17)';ctx.fillRect(x+d*.29,y-d/2,d*.21,d)
 }}
}
const identity=new T.Quaternion()
function tick(t){
 let dt=Math.min(.06,(t-previous)/1000);previous=t
 if(!reduced.matches&&progress===0)angle+=dt*.32
 progress=reduced.matches?Number(!tree):T.MathUtils.clamp(progress+(tree?-1:1)*dt/1.25,0,1)
 const flat=progress===1&&!tree
 canvas.hidden=flat;code.hidden=!flat
 if(!flat)draw(t)
 if(!flat&&!reduced.matches&&panel.open)frame=requestAnimationFrame(tick)
}
function switchTo(value,instant=false){
 cancelAnimationFrame(frame);tree=value
 if(instant)progress=Number(!tree)
 panel.querySelector('h2').textContent=tree?'Cây VietQR':'Quét mã ủng hộ'
 toggle.querySelector('span').textContent=tree?'Chạm để hiện mã chuyển khoản':'Xem cây 3D'
 previous=performance.now();tick(previous)
}
toggle.onclick=()=>{standard(false);switchTo(!tree)}
function standard(isPlain){
 plain=isPlain
 classic.textContent=plain?'Xem QR theo mùa':'Mã QR tiêu chuẩn'
 if(!plain){code.width=code.height=art.width;code.getContext('2d').drawImage(art,0,0)}
 else{
 const img=new Image()
 img.onload=()=>{if(!plain)return;code.width=code.height=img.width;code.getContext('2d').drawImage(img,0,0)}
 img.src=document.querySelector('#save').href
 }
}
classic.onclick=()=>{standard(!plain);switchTo(false,true)}
const seasons=[...document.querySelectorAll('#seasons button')]
seasons.forEach((b,i)=>b.onclick=()=>{
 season=i;seasons.forEach((a,j)=>a.setAttribute('aria-pressed',i===j))
 plant(modulesNow);standard(false);switchTo(tree,true)
})
document.addEventListener('keydown',e=>{
 if(panel.open&&e.code==='Space'&&!e.repeat&&(document.activeElement===panel||document.activeElement===document.querySelector('#pay .close'))){
 e.preventDefault();toggle.click()
 }
})
panel.addEventListener('close',()=>cancelAnimationFrame(frame))
window.showPayment=(modules,showTree)=>{
 panel.showModal()
 try{plant(modules);standard(false);switchTo(showTree,true);toggle.focus({preventScroll:true})}
 catch(err){console.warn(err);canvas.hidden=true;code.hidden=false;toggle.querySelector('span').textContent='VietQR';toggle.disabled=true}
 panel.scrollTop=0
}



import './wind.js'

