(()=>{
const c=document.querySelector('#fx').getContext('2d'),tau=Math.PI*2,button=document.querySelector('#motion')
const media=matchMedia('(prefers-reduced-motion: reduce)')
let active=!media.matches,frame,last=0,clock=.43,wind=()=>{},seed=1412
try{wind=window.makeWind(document.querySelector('#wind'))}catch(e){console.warn('Wind',e)}
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const seeds=Array.from({length:270},()=>[rand(),rand(),rand()])
function glow(x,y,r,color,power){
 c.globalAlpha=power
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function dot(x,y,r,col,alpha,h=r){
 c.globalAlpha=alpha;c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill()
}
function star(x,y,r,alpha){
 glow(x,y,r*2.1,'#8beaff',alpha*.23)
 c.globalAlpha=alpha;c.fillStyle='#ffeace';c.beginPath()
 for(let i=0;i<8;i++){
 let a=i*tau/8,d=i%2?r*.157:r
 c.lineTo(x+Math.cos(a)*d*.75,y+Math.sin(a)*d)
 }
 c.closePath();c.fill()
}
function meteor(t,start,period,x,y,dx,dy,duration){
 const p=((t+period-start)%period)/duration
 if(p>=1)return
 const a=Math.sin(Math.PI*p)**.68,u=x-dx*p,v=y+dy*p
 const len=.46*Math.min(1,p*4)
 const g=c.createLinearGradient(u,v,u+dx*len,v-dy*len)
 g.addColorStop(0,'#fff8df');g.addColorStop(.14,'#98ecff');g.addColorStop(.53,'#6abaff85');g.addColorStop(1,'#738aff00')
 c.fillStyle=g;c.globalAlpha=a;c.beginPath();c.moveTo(u,v-1.4);c.lineTo(u+dx*len,v-dy*len);c.lineTo(u,v+1.4);c.fill()
 glow(u,v,18,'#60c6fe',a*.55);star(u,v,5,a)
 for(let i=0;i<14;i++){
 let f=(i*.027+p*.12)%.38
 dot(u+dx*f,v-dy*f+Math.sin(i*16)*f*22,.85,'#d7faff',(1-f/.38)*a)
 }
}
// Wind travels towards decreasing x. Objects sample the same pressure curve
// with small delays for inertia; floating objects sample the same surface.
function breeze(t){
 return -.42+.72*Math.sin(t*1.62)+.22*Math.sin(t*2.52+.42)+.065*Math.sin(t*4.86)
}
function swell(t,x){
 return 4.65*Math.sin(t*1.89+x*.0072)+1.32*Math.sin(t*2.83+x*.0103+.4)
}
function mooring(t,g){
 const stern=swell(t,64),bow=swell(t,236)
 const x=1.35*g+.82*Math.cos(t*1.89+1.1),y=(stern+bow)*.5
 const pitch=(bow-stern)/172,roll=.036*Math.sin(t*1.89+.2)+.012*g
 return {x,y,pitch,roll,apply(ctx){
  ctx.translate(150+x,687+y);ctx.rotate(pitch);ctx.scale(1,Math.cos(roll));ctx.translate(-150,-687)
 }}
}
function caustics(c){
 const {sin,cos,PI,pow}=Math
 const shore=new Path2D('M24 704 L118 701 L339 698 L616 698 L709 692 L858 693 L865 941 L482 941 L435 913 L325 875 L207 869 L165 794 L94 773 L24 751 Z')
 // Fixed samples follow successive wave crests without random frame noise.
 const stripes=Array.from({length:76},(_,i)=>[(i+.5)/76,i*2.39996,Math.sin(i*31.32)])
 return (t,boat,lights)=>{
  c.save()
  c.globalCompositeOperation='source-over'
  c.lineCap='round'
  // The mooring line is anchored to the stationary dock.
  c.strokeStyle='#613613';c.lineWidth=2.7
  const mx=268+boat.x+boat.pitch*64,my=623+boat.y+118*boat.pitch
  for(const [col,w] of [['#512a13',2.8],['#dfab56',1.1]]){
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(mx,my);c.quadraticCurveTo(282,650+boat.y*.75,295,631);c.stroke()
  }
  c.save();boat.apply(c)
  const shadow=c.createRadialGradient(150,0,6,150,0,132)
  shadow.addColorStop(0,'#021833ab');shadow.addColorStop(1,'#03172f00')
  c.save();c.translate(0,693);c.scale(1,.105);c.fillStyle=shadow;c.fillRect(10,-85,284,190);c.restore()
  for(let j=0;j<28;j++){
   let u=(j/28+t*.05)%1,xx=245-u*191,yy=690+sin(PI*u)*2.7+sin(xx*.16+t*3)*1.1
   c.strokeStyle='#a0f5ff';c.globalAlpha=.26+.22*sin(t*2+j);c.lineWidth=.9+u*.55
   c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+4+j%8,yy+.6);c.stroke()
  }
  c.restore()
  c.clip(shore)
  const dusk=c.createLinearGradient(0,696,0,920)
  dusk.addColorStop(0,'#0216321a');dusk.addColorStop(.42,'#03183250');dusk.addColorStop(1,'#03183200')
  c.fillStyle=dusk;c.fillRect(0,696,810,224)
  c.globalCompositeOperation='lighter'
  for(const [x,y,intensity,kind] of lights){
   const gem=kind==='crystal',ship=kind==='ship'
   const top=gem?695:701
   const span=gem?228:ship?94:Math.min(191,105+(540-y)*.32)
   const r=gem?31:ship?12:16
   const power=gem ? .24+.75*intensity : .24+.73*intensity
   c.save();c.translate(x,top+span*.38);c.scale(r*1.4,span*.71)
   const tint=c.createRadialGradient(0,0,.05,0,0,1)
   tint.addColorStop(0,gem?'#18ddd6':'#ff9624');tint.addColorStop(1,'#00000000')
   c.globalAlpha=power*.32;c.fillStyle=tint;c.fillRect(-1,-1,2,2);c.restore()
   for(const [f,a,j] of stripes){
    const v=f**1.33
    const phase=t*1.89+x*.0072-v*19+a*.17
    const side=sin(phase)+.44*cos(phase*1.9+j)
    const cx=x+(2+v*11)*side+(j*1.4+sin(a))*r*(.15+v*.62)
    const cy=top+span*v+.39*swell(t,x)+sin(phase*1.3+j)*(1+v*2)
    const luster=(.5+.5*cos(phase+a))**2
    const radius=r*(.09+.48*luster)*(.67+v)
    c.globalAlpha=power*(.14+.85*luster)*(1-v*v)*(.8+.2*j)
    c.lineWidth=.68+1.27*luster+.73*v
    c.strokeStyle=gem?(luster>.91?'#a5fffa':'#20dcd7'):(luster>.91?'#ffe899':'#ff9823')
    c.beginPath();c.moveTo(cx-radius,cy);c.quadraticCurveTo(cx,cy+j*(.6+v),cx+radius,cy+.6*sin(a));c.stroke()
   }
  }
  c.restore()
 }
}

const drawReflections=caustics(c)
const drawAtmosphere=atmosphere(c,swell),drawDetails=islandDetails(c,breeze)
function render(t){
 const g=breeze(t),boat=mooring(t,g)
 wind(t,g,boat)
 c.clearRect(0,0,1672,941);c.globalCompositeOperation='lighter'
 drawAtmosphere(t)
 const lights=drawDetails(t,g,boat)
 drawReflections(t,boat,lights)
 meteor(t,0,7.6,827,16,192,111,1.4)
 meteor(t,3.2,7.6,1100,6,282,212,1.65)
 meteor(t,5.8,12,1450,33,242,118,1.32)
 for(let i=0;i<65;i++){
 const [u,v,w]=seeds[i],x=616+u*1000,y=11+v*175
 if(x<710&&y>85||x>795&&x<897&&y>50)continue
 let a=(.55+.45*Math.sin(w*38+t*(1+u)))**3
 if(i%8===0)star(x,y,2+w*4,a*.86)
 else dot(x,y,.54+w,'#bae4ff',a*.7)
 }
 for(const [x,y,r] of [[387,571,30],[338,615,25]]){
 const flicker=.21+.07*Math.sin(2.7*t+x)+.035*Math.cos(6*t+y)
 glow(x,y,r,'#ffa633',flicker)
 }
 // Local pools of fireflies around the flower beds.
 for(let i=0;i<33;i++){
 const [u,v,w]=seeds[i],y=i%2?465:541,x=i%2?761:407
 let a=(.5+.5*Math.sin(t*(1+v)+u*60))**2
 let X=x+(u-.5)*(i%2?84:227)+Math.sin(t+w*50)*10+g*5,Y=y-(i%2?24:82)*v-8*Math.sin(t*.76+u*24)
 glow(X,Y,7,'#ffab28',a*.63);dot(X,Y,.9+w,'#ffdc75',a)
 }
 // Drifting leaflets detach near the outermost twigs.
 c.globalCompositeOperation='source-over'
 for(let i=0;i<10;i++){
 let [u,v,w]=seeds[i],p=(w+t*(.085+.044*u))%1
 let [X,Y]=[[801,257],[561,238],[208,288],[625,125],[129,290]][i%5]
 c.save();c.translate(X-135*p+5*Math.sin(13*p+v*5)+g*3,Y+222*p+9*Math.sin(22*p))
 c.rotate(p*11+u*7);c.scale(1,.28+Math.abs(Math.sin(14*p+u*4))*.7)
 c.fillStyle=i%3?'#9ee875':'#ffe594';c.globalAlpha=.83*Math.sin(Math.PI*p)
 c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(1,-5,6,0);c.quadraticCurveTo(1,4,-6,0);c.fill();c.restore()
 }
 c.globalCompositeOperation='lighter'
 // Accelerating threads of water, spray and broken reflections
 for(let i=0;i<76;i++){
 const [u,v,w]=seeds[i],p=(u+t*(1.03+.24*w))%1
 const y=502+169*(.27*p+.73*p*p),x=668+24*v+2.7*Math.sin(p*2.6)+.54*Math.sin(t*2+w*28)
 dot(x,y,.5+.75*w,'#70ffff',.13*Math.sin(Math.PI*p),3+p*17)
 const h=(v+t*(1.18+.65*u))%1
 dot(684+(w-.5)*106*h,680-135*u*h*(1-h),1.3,'#a2ffff',.73*(1-h))
 }
 glow(684,676,50,'#50ecff',.12+.06*Math.sin(t*5))
 const sources=[[681,66,'#52ecff'],[1209,64,'#f6b8ac']]
 seeds.slice(0,88).forEach(([u,v,w],i)=>{
 const [x,r,color]=sources[i%2],phase=t*2.1+u*44
 const y=700+v*v*199+2*Math.cos(phase)
 const a=(.5+.5*Math.cos(phase))**3*(1-v*.56)
 dot(x+(w-.5)*r*(1.1+v)+7*Math.sin(phase*.8),y,2+(u*13+v*8)*a,color,.43*a,.48+.82*v)
 })
}
function tick(ms){
 frame=requestAnimationFrame(tick)
 if(ms-last<1000/36)return
 clock+=Math.min(.08,(ms-last)/1000);last=ms
 render(clock)
}
const pay=document.querySelector('#pay')
function sync(){
 cancelAnimationFrame(frame)
 if(active&&!document.hidden&&!pay.open){last=performance.now();frame=requestAnimationFrame(tick)}
}
function motionState(){
 button.title=active?'Dừng hiệu ứng':'Bật hiệu ứng'
 button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',active)
 button.innerHTML=active?'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>':'▶'
 document.body.classList.toggle('still',!active)
 sync()
}
button.onclick=()=>{active=!active;motionState()}
media.addEventListener('change',()=>{active=!media.matches;motionState()})
document.addEventListener('visibilitychange',sync)
new MutationObserver(sync).observe(pay,{attributes:true,attributeFilter:['open']})
document.querySelector('#wind').addEventListener('shipready',()=>render(clock))
render(clock);motionState()
})()




