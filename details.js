// Secondary motion in island coordinates. All phases use the shared wind clock.
function islandDetails(c){
 const {sin,cos,PI,abs,sqrt}=Math, TAU=2*PI
 let seed=403
 const rand=()=>((seed=seed*48271%2147483647)/2147483647)
 const pink=['#ffc5b5','#ff8197','#fa5e98','#e3458a','#ad417c']
 const gold=['#fff4ac','#ffbb51','#f17612']
 const beds=[[758,468,34,26],[391,518,36,26],[568,603,59,41]]
 const blossoms=[],grass=[]
 for(const [cx,base,width,height] of beds){
  for(let i=0;i<width*.95;i++){
   const u=rand()*2-1,h=height*(.51+rand()*.58)*(1-.54*u*u)
   blossoms.push({x:cx+u*width,y:base+u*4,h,r:2.3+rand()*3.1,phase:rand()*6,tint:Math.min(3,Math.floor(3.8*(1-h/height)+rand()*.8))})
  }
 }
 blossoms.sort((a,b)=>b.h-a.h)
 for(const [x,y,w,slope] of [[692,466,69,.02],[779,468,22,.25],[321,534,70,-.14],[412,521,40,.16],[516,517,67,-.19],[571,487,61,-.15],[562,610,99,.09],[604,611,30,.32]]){
  for(let i=0;i<w*.72;i++){
   const u=rand()*w
   grass.push([x+u,y+slope*u+rand()*4,3+rand()*10,rand()*6,rand()>.5?'#b7d738':'#7fa82a'])
  }
 }
 function ellipse(x,y,w,h,rot,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fill()
 }
 function haze(x,y,r,center,edge,opacity=1){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,center);g.addColorStop(.63,center);g.addColorStop(1,edge)
  c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=1
 }
 function radiance(x,y,r,p){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=p
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#ffe693');g.addColorStop(.25,'#ff9d32aa');g.addColorStop(1,'#ffa24a00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 }
 // Sky behind the movable fittings, feathered into the painted cloud bank.
 function sky(){
  for(let x=29;x<139;x+=3){
   const y=x<61?427+(x-29)*.16:x<110?431:430-(x-110)*.38
   haze(x,y,x<50?7:12,'#28509a','#28509a00')
  }
  haze(157,363,34,'#283e71','#283e7100')
  haze(231,421,27,'#384f82','#384f8200')
  for(let i=0;i<6;i++){
   haze(157,329+i*3,6,'#1d3e70','#1d3e7000')
   haze(231,372+i*5,6,'#243e6b','#243e6b00')
  }
 }
 function silk(x,y,length,width,t,g,phase){
  // The hoist stays pinned. A travelling wave changes both the height
  // and the apparent width of the free end as the cloth rolls.
  const minScale=Math.min(1,length/102)
  let last
  for(let j=0;j<=60;j++){
   const u=j/60,a=12.5*u-5*t+phase,roll=sin(a*.92+.65)
   const z=u*(sin(a)*5+sin(6*u-3*t)*3)
   const X=x-length*u+u*1.6*cos(a)
   const Y=y+length*(.15*u+.035*sin(PI*u))+minScale*(u*(4*g+2.1*sin(t*3+phase))+sin(a)*sqrt(u)*4.6)
   const h=width*(1-(length<50?.31:.84)*u)*(.92+.1*cos(a))+.13*z*minScale
   const v=[X,Y-h,Y+h]
   if(last){
    let k=.51+.32*roll+.14*cos(2*a)
    c.fillStyle='rgb('+Math.round(79+119*k)+',8,'+Math.round(34+25*k)+')'
    c.beginPath();c.moveTo(last[0]+.42,last[1]);c.lineTo(X,Y-h);c.lineTo(X,Y+h);c.lineTo(last[0]+.42,last[2]);c.closePath();c.fill()
    c.strokeStyle='rgba(255,110,69,'+(.19+.39*k)+')';c.lineWidth=.82
    c.beginPath();c.moveTo(last[0]+.3,last[1]);c.lineTo(X,Y-h);c.stroke()
   }
   last=v
  }
 }
 function lantern(x,y,length,r,t,g,k){
  const swing=.096*sin(t*1.91+k)+.043*sin(t*2.61+k*.7)+.058*g
  const a=x+length*sin(swing),b=y+length*cos(swing)
  const flicker=.72+.18*sin(t*4.1+k)+.08*sin(t*9.1)
  c.save();c.translate(x,y);c.rotate(-swing)
  c.strokeStyle='#e2a245';c.lineWidth=1.25
  c.beginPath();c.moveTo(0,0);c.lineTo(0,length-r-5);c.stroke()
  c.translate(0,length)
  c.beginPath();c.ellipse(0,-r-6,2.1,3,0,0,TAU);c.stroke()
  c.scale(r/16,r/16)
  c.fillStyle='#8d410d';c.beginPath();c.moveTo(0,-22);c.lineTo(11,-13);c.lineTo(-11,-13);c.closePath();c.fill();c.stroke()
  const fill=c.createRadialGradient(-2,3,1,0,0,18)
  fill.addColorStop(0,'#fffde5');fill.addColorStop(.42,'#ffd458');fill.addColorStop(.86,'#ff8c13');fill.addColorStop(1,'#aa4009')
  ellipse(0,0,16,14,0,fill);c.strokeStyle='#ffdf87';c.stroke()
  for(const w of [-11,-6,6,11]){
   c.strokeStyle='#ffed9e9c';c.lineWidth=.78;c.beginPath();c.moveTo(w*.52,-13);c.quadraticCurveTo(w*1.8,0,w*.52,13);c.stroke()
  }
  for(let j of [-1,1]){ellipse(0,j*13.5,9,2,0,'#a44a0a');c.strokeStyle='#ffbe3f';c.stroke()}
  ellipse(-1,3,3,5,.12*sin(t*4),'#ffffdb')
  ellipse(0,17,3,2,0,'#ee9d23');ellipse(3*sin(3*t+k),21,1.4,3,-.37*sin(3*t+k),'#ffc144')
  c.restore()
  radiance(a,b,r*2.5,flicker*.43)
 }
 function gardens(t,g){
  for(const [x,y,h,k,col] of grass){
   const tip=h*(.26+.39*g+.26*sin(3*t+x*.064)+.12*cos(t*5+k))
   c.fillStyle=col;c.beginPath();c.moveTo(x-1,y);c.quadraticCurveTo(x,y-h*.79,x+tip,y-h);c.quadraticCurveTo(x+1,y-h*.5,x+1,y);c.fill()
  }
  for(const q of blossoms){
   const bend=q.h*(.144*g+.094*sin(t*2.7+q.x*.069)+.046*sin(t*3.6+q.phase))
   const x=q.x+bend,y=q.y-q.h+bend*bend/(2*q.h)
   const angle=.45*sin(t*1.8+q.phase)+bend*.07
   c.strokeStyle='#4f651b99';c.lineWidth=.74;c.beginPath();c.moveTo(q.x,q.y);c.quadraticCurveTo(q.x,y+q.h*.42,x,y);c.stroke()
   ellipse(x-bend*.45,y+q.h*.44,3.8,1.16,angle-.5,'#9dad35')
   for(let j=0;j<5;j++){
    const a=angle+j*TAU/5
    ellipse(x+q.r*.57*cos(a),y+q.r*.48*sin(a),q.r*.69,q.r*.48,a,pink[Math.min(4,q.tint+(sin(a)>.2?1:0))])
   }
   ellipse(x,y,q.r*.32,q.r*.25,angle,gold[q.tint>1?2:0])
  }
  for(let i=0;i<15;i++){
   const [x,y,w,h]=beds[i%3],p=(t*(.19+.013*(i%4))+i*.618)%1
   const a=TAU*p,spin=i+a*1.6
   c.globalAlpha=.86*sin(PI*p)
   ellipse(x+sin(i*11)*w*.5-75*p+6*sin(a*2)+5*g,y-h+74*p*p-17*sin(a*.5),2.5,.55+abs(cos(spin))*1.1,spin,pink[i%3])
  }
  c.globalAlpha=1
 }
 return (t,g)=>{
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1;sky()
  silk(142,418,114,6.3,t,g,0)
  silk(209,446.5,34,4.1,t,g,1)
  lantern(157,318,45,17,t,g,.8)
  lantern(231,367,54,14,t,g,1.45)
  gardens(t,g)
  for(const [x,y,r] of [[337,615,8],[388,570,11],[495,532,7]]){
   let z=sin(t*4+x)+.45*sin(t*8+y)
   ellipse(x,y,r*.61,r*.84,0,"rgba(199,70,0,"+(.19-.1*z)+")")
   ellipse(x+z*.95,y-z*.68,1.7,r*.51+z,-.12*z,'#fffbd4')
   radiance(x,y,3.2*r,.31+.18*z)
   radiance(x+6,y+r*2,1.9*r,.19+.09*z)
  }
  c.restore()
 }
}


