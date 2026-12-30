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
const drawAtmosphere=atmosphere(c),drawDetails=islandDetails(c)
function render(t){
 const g=.7*Math.sin(t*1.54)+.35*Math.sin(t*2.68+.63)+.13*Math.sin(t*4.4)
 wind(t,g)
 c.clearRect(0,0,1672,941);c.globalCompositeOperation='lighter'
 drawAtmosphere(t)
 drawDetails(t,g)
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
 for(const [x,y,r] of [[290,254,40],[530,365,46],[387,571,30],[338,615,25],[40,566,21]]){
 const flicker=.21+.07*Math.sin(2.7*t+x)+.035*Math.cos(6*t+y)
 glow(x,y,r,'#ffa633',flicker)
 }
 glow(710,362,89,'#3cefff',.2+.13*Math.sin(t*2))
 for(const [x,y,i] of [[674,360,0],[710,422,1],[746,359,2],[705,313,3]])star(x,y,12,Math.max(0,Math.cos(t*1.7-i*1.57))**9*.95)
 // Local pools of fireflies around the flower beds.
 for(let i=0;i<33;i++){
 const [u,v,w]=seeds[i],y=i%2?461:541,x=i%2?711:407
 let a=(.5+.5*Math.sin(t*(1+v)+u*60))**2
 let X=x+(u-.5)*227+Math.sin(t+w*50)*16+g*5,Y=y-82*v-15*Math.sin(t*.76+u*24)
 glow(X,Y,7,'#ffab28',a*.63);dot(X,Y,.9+w,'#ffdc75',a)
 }
 // Drifting leaflets detach near the outermost twigs.
 c.globalCompositeOperation='source-over'
 for(let i=0;i<10;i++){
 let [u,v,w]=seeds[i],p=(w+t*(.085+.044*u))%1
 let [X,Y]=[[801,257],[561,238],[208,288],[625,125],[129,290]][i%5]
 c.save();c.translate(X-72*p+25*Math.sin(13*p+v*5)+g*7,Y+222*p+9*Math.sin(22*p))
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
 const sources=[[681,66,'#52ecff'],[387,26,'#ffbf60'],[223,69,'#ff7353'],[93,48,'#ffb14c'],[531,38,'#ffb352'],[1209,64,'#f6b8ac']]
 seeds.forEach(([u,v,w],i)=>{
 const [x,r,color]=sources[i%6],phase=t*2.1+u*44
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
render(clock);motionState()
})()


