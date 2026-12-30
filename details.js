// Secondary motion in island coordinates. All phases use the shared wind clock.
function islandDetails(c,breeze){
 const {sin,cos,PI,abs,sqrt}=Math, TAU=2*PI
 const lights=[]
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
 // Root polylines follow the top of each moss shelf on harbor.png.
 // Leave a margin at both ends for blades to bend without crossing the cliff.
 const shelves=[
  [[692,467],[716,468],[738,469]],
  [[766,472],[783,473],[793,475]],
  [[350,531],[373,526],[389,523]],
  [[405,522],[425,523],[441,529]],
  [[519,508],[544,504],[566,497]],
  [[581,479],[605,475],[627,472]],
  [[490,604],[522,606],[546,607]],
  [[564,607],[587,610],[604,612],[617,616],[627,620]]
 ]
 for(const edge of shelves){
  for(let j=1;j<edge.length;j++){
   const [left,y0]=edge[j-1], [right,y1]=edge[j]
   for(let x=left;x<right;x+=1.3+rand()*1.6){
    const y=y0+(y1-y0)*(x-left)/(right-left)+rand()*2
    const h=Math.min(4+rand()*7,4+Math.min(x-edge[0][0],edge.at(-1)[0]-x))
    grass.push([x,y,h,rand()*TAU,rand()>.5?'#a0bd31':'#749027'])
   }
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
   const u=j/60,a=12.5*u-5*t+phase+.52*g,roll=sin(a*.92+.65)
   const z=u*(sin(a)*5+sin(6*u-3*t)*3)
   const X=x-length*u*(.97-.04*g)+u*1.6*cos(a)
   const Y=y+length*(.15*u+.035*sin(PI*u))+minScale*(u*(7*g+.64*sin(t*3+phase))+sin(a)*sqrt(u)*4.6)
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
  const swing=.188*breeze(t-.055-.01*k)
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
  lights.push([a,b,flicker,"lantern"])
  radiance(a,b,r*2.5,flicker*.43)
 }
 function gardens(t,g){
  for(const [x,y,h,k,col] of grass){
   const tip=h*(.65*g+.062*cos(t*5+k))
   c.fillStyle=col;c.beginPath();c.moveTo(x-1,y);c.quadraticCurveTo(x,y-h*.79,x+tip,y-h);c.quadraticCurveTo(x+1,y-h*.5,x+1,y);c.fill()
  }
  for(const q of blossoms){
   const bend=q.h*(.275*g+.022*sin(t*3.6+q.phase))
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
 // Crystal suspended from the right bough, in the same wind field as the lanterns.
 function jewel(t,g){
  const theta=.166*breeze(t-.125)
  const pulse=(.5+.5*sin(t*2.54))**2
  const turn=sin(.91*t)*5
  // Attach light, sparkles and facets to the same local pivot.
  c.save();c.translate(711,234);c.rotate(-theta);c.translate(0,126)
  const center=c.getTransform().transformPoint({x:turn,y:0})
  function aura(x,y,r,a){
   const grad=c.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,'#c0ffff');grad.addColorStop(.28,'#2cfff2b9');grad.addColorStop(1,'#00cce500')
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
  }
  function spark(x,y,r,a){
   c.save();c.globalAlpha=a;c.fillStyle='#ecffff';c.translate(x,y)
   c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(.09*r,-.1*r,.77*r,0);c.quadraticCurveTo(.09*r,.1*r,0,r);c.quadraticCurveTo(-.09*r,.1*r,-.77*r,0);c.quadraticCurveTo(-.09*r,-.1*r,0,-r);c.fill();c.restore()
  }
  function swarm(front){
   for(let i=0;i<38;i++){
    const p=(i*.618+t*(.095+.018*(i%5)))%1
    const a=TAU*p+3.12*i+.36*sin(i+t)
    if((sin(a)>0)!==front)continue
    const d=46+23*(.5+.5*cos(13*i+t*.8))
    const X=turn+d*cos(a),Y=19*sin(a)+65-130*p+8*sin(4*p+i)
    const k=sin(PI*p)*(.68+.32*cos(4*t+i)),r=(front?1.55:1.12)+.6*cos(10*i)
    aura(X,Y,6*r,k*.55)
    c.globalAlpha=k;ellipse(X,Y,r,r,0,i%4?'#b7fff7':'#ffec95');c.globalAlpha=1
    if(i%4===0)spark(X,Y,6*k+1,k)
   }
  }
  lights.push([center.x,center.y,pulse,"crystal"])
  aura(turn,0,88+pulse*40,.22+.48*pulse)
  swarm(false)
  c.translate(0,-126)
  c.strokeStyle='#94500f';c.lineWidth=2.6
  for(let j=0;j<6;j++){
   c.beginPath();c.ellipse(0,9+j*9,j%2?2.4:4.1,5.6,0,0,TAU)
   c.strokeStyle='#874709';c.lineWidth=3.2;c.stroke()
   c.strokeStyle='#ffda70';c.lineWidth=1.35;c.stroke()
  }
  c.translate(0,126)
  const top=[0,-59],tip=[0,63]
  const rim=[[-37,0],[-17+turn,1],[turn,0],[18+turn,-1],[37,0]]
  function facet(a,b,d,col,highlight){
   const paint=c.createLinearGradient(a[0],a[1],b[0],b[1])
   paint.addColorStop(0,highlight);paint.addColorStop(.68,col);paint.addColorStop(1,highlight)
   c.fillStyle=paint;c.strokeStyle='#c7fff7';c.lineWidth=1.2
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.closePath();c.fill();c.stroke()
  }
  for(let i=0;i<4;i++){
   facet(top,rim[i],rim[i+1],['#00cacc','#1efbe6','#00b3cc','#51faec'][i],i%2?'#aafff8':'#53e7ec')
   facet(tip,rim[i],rim[i+1],['#03b8d1','#11e6db','#00d8e2','#00a9cc'][i],i%2?'#77fff7':'#c4ffff')
  }
  c.strokeStyle='#fff8aa';c.lineWidth=2
  c.beginPath();c.moveTo(-37,0);c.lineTo(...top);c.lineTo(37,0);c.stroke()
  for(let j of [-1,1]){
   c.beginPath();c.moveTo(0,-76);c.quadraticCurveTo(24*j,-60,18*j,-44);c.quadraticCurveTo(10*j,-58,0,-55)
   c.fillStyle='#cb7715';c.fill();c.strokeStyle='#ffde73';c.stroke()
  }
  ellipse(0,-63,5,7,0,'#ffc455');ellipse(0,-63,2.5,4,0,'#ffeec2')
  aura(turn,0,43,.22+.69*pulse)
  spark(turn,0,14+16*pulse,.96)
  spark(-37,0,4+9*pulse,.9);spark(0,63,4+10*pulse,.86)
  swarm(true)
  c.restore()
 }
 // Soft sky fill behind each moving chain. Keep nearby branches untouched.

 const mist=document.createElement("canvas")
 mist.width=172;mist.height=210
 const m=mist.getContext("2d")
 const under=m.createLinearGradient(0,0,0,210)
 under.addColorStop(0,"#0a3157");under.addColorStop(.45,"#124686");under.addColorStop(1,"#245e9c")
 m.fillStyle=under;m.fillRect(0,0,172,210)
 m.globalCompositeOperation="destination-in"
 m.translate(86,110);m.scale(.8,1)
 const blend=m.createRadialGradient(0,0,68,0,0,99)
 blend.addColorStop(0,"#000");blend.addColorStop(1,"#0000")
 m.fillStyle=blend;m.fillRect(-120,-120,240,240)
 function backplates(){
  for(let j=0;j<10;j++){
   haze(711,260+j*6,11+j*.9,'#0b3861','#0b386100')
  }
  c.drawImage(mist,624,249)
  for(let j=0;j<8;j++)haze(530,307+j*5,7,'#173e6c','#173e6c00')
  haze(530,366,32,'#26487a','#26487a00')
  for(let j=0;j<7;j++)haze(292,211+j*4,6,'#244450','#24445000')
  haze(290,254,31,'#34465a','#34465a00')
 }

 return (t,g,boat)=>{
  lights.length=0
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1;sky();backplates()
  c.save();boat.apply(c)
  silk(142,418,114,6.3,t,g,0)
  silk(209,446.5,34,4.1,t,g,1)
  radiance(39,564,25,.39+.09*sin(t*4))
  c.restore()
  for(const [x,y] of [[39,564],[69,620],[146,635],[222,639]]){
   lights.push([x+boat.x-(y-687)*boat.pitch,y+boat.y+(x-150)*boat.pitch,.51+.12*sin(t*4+x),'ship'])
  }
  lantern(157,318,45,17,t,g,.8)
  lantern(231,367,54,14,t,g,1.45)
  lantern(292,200,54,15,t,g,3.14)
  lantern(530,294,72,17,t,g,2.24)
  jewel(t,g)
  gardens(t,g)
  for(const [x,y,r] of [[337,615,8],[388,570,11],[495,532,7]]){
   let z=sin(t*4+x)+.45*sin(t*8+y)
   ellipse(x,y,r*.61,r*.84,0,"rgba(199,70,0,"+(.19-.1*z)+")")
   ellipse(x+z*.95,y-z*.68,1.7,r*.51+z,-.12*z,'#fffbd4')
   lights.push([x,y,.5+.18*z,"step"])
   radiance(x,y,3.2*r,.31+.18*z)
   radiance(x+6,y+r*2,1.9*r,.19+.09*z)
  }
  c.restore()
  return lights
 }
}

