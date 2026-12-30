// The moon, clouds and water share the native island scene coordinates.
function atmosphere(ctx){
 let seed=1978
 const random=()=>((seed=16807*seed%2147483647)/2147483647)
 const {PI,sin,cos,abs,pow,max,min}=Math
 const clamp=x=>max(0,min(1,x))


 const veil=document.createElement('canvas')
 veil.width=veil.height=212
 const vc=veil.getContext('2d')
 const grad=vc.createLinearGradient(0,0,0,212)
 grad.addColorStop(0,'#051632');grad.addColorStop(.52,'#0b2047');grad.addColorStop(1,'#0f325f')
 vc.fillStyle=grad;vc.fillRect(0,0,212,212)
 const mask=vc.createRadialGradient(106,106,58,106,106,104)
 mask.addColorStop(0,'#000');mask.addColorStop(1,'#0000')
 vc.globalCompositeOperation='destination-in';vc.fillStyle=mask;vc.fillRect(0,0,212,212)
 function moon(t){
  ctx.drawImage(veil,736,12)
  ctx.save()
  ctx.translate(841+sin(t*.21)*12,116+cos(t*.38)*6.5)
  ctx.rotate(-.54+.038*sin(t*.32))
  const halo=ctx.createRadialGradient(25,15,6,21,12,107)
  halo.addColorStop(0,'#ffcf8590');halo.addColorStop(.35,'#ff956437');halo.addColorStop(1,'#ff826000')
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.68+.15*sin(t*1.28)
  ctx.fillStyle=halo;ctx.fillRect(-90,-100,224,225)
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  const phase=17+1.6*sin(t*.47)
  const light=ctx.createLinearGradient(3,-46,13,51)
  light.addColorStop(0,'#ffb054');light.addColorStop(.52,'#fff6af');light.addColorStop(1,'#ff9e56')
  ctx.beginPath();ctx.moveTo(28,-39)
  ctx.bezierCurveTo(74,-4,38,73,-31,37)
  ctx.bezierCurveTo(17,49,65-phase,1,28,-39)
  ctx.shadowColor='#ff9763';ctx.shadowBlur=13+3*cos(t*1.3)
  ctx.fillStyle=light;ctx.fill()
  ctx.lineWidth=.9;ctx.strokeStyle='#ffefc9';ctx.stroke()
  ctx.restore()
 }
 // Precompute banks of overlapping sunlit cloud tufts at several depths.
 function bank(i){
  const sheet=document.createElement('canvas')
  sheet.width=492;sheet.height=154
  const g=sheet.getContext('2d')
  for(let j=0;j<100;j++){
   let u=random(),r=10+random()*36,x=33+u*425
   let y=113-(1-j/100)*(15+40*sin(PI*u))*(.55+.45*cos(11*u+i))+random()*10
   const shade=g.createRadialGradient(x-r*.22,y-r*.36,0,x,y,r*1.12)
   shade.addColorStop(0,j<28?'#faadce':'#8189d3')
   shade.addColorStop(.66,j<28?'#b080c2':'#485eb0')
   shade.addColorStop(1,'#354f9a00')
   g.fillStyle=shade;g.beginPath();g.ellipse(x,y,r*1.23,r*.81,0,0,PI*2);g.fill()
  }
  const fade=g.createLinearGradient(0,0,0,154)
  fade.addColorStop(0,'#0000');fade.addColorStop(.48,'#000');fade.addColorStop(.75,'#0009');fade.addColorStop(1,'#0000')
  g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,492,154)
  return sheet
 }
 const skies=[bank(0),bank(1),bank(2)]
 // Feather the cloud layer behind the silhouette of the crown and lanterns.
 const air=document.createElement('canvas')
 air.width=1672;air.height=490
 const ac=air.getContext('2d')
 const cut=document.createElement('canvas')
 cut.width=1672;cut.height=490
 const mc=cut.getContext('2d')
 mc.filter='blur(18px)'
 mc.fillStyle='#fff'
 mc.beginPath()
 mc.moveTo(-40,251);mc.lineTo(45,248);mc.lineTo(49,326);mc.lineTo(110,336);mc.lineTo(119,397);mc.lineTo(-40,405);mc.closePath()
 mc.moveTo(674,-40);mc.lineTo(1720,-40);mc.lineTo(1720,380);mc.lineTo(1410,381);mc.lineTo(971,459);mc.lineTo(814,449);mc.lineTo(777,374);mc.lineTo(795,319);mc.lineTo(887,304);mc.lineTo(855,223);mc.lineTo(750,168);mc.lineTo(669,143);mc.closePath()
 mc.fill()
 function clouds(t){
  ac.clearRect(0,0,1672,490)
  for(let [i,x,y,w,h,s,a] of [[0,810,193,428,101,6,.39],[1,615,134,344,67,4,.26],[2,793,259,503,159,9,.41],[1,680,356,368,88,12,.4],[0,-187,248,351,138,5,.42],[1,1235,90,620,186,8,.42]]){
   const d=(t*s+120)%(w+420)-120
   ac.globalAlpha=a
   for(let offset of [-w-420,0,w+420,2*(w+420),3*(w+420)]){
    let left=x-d+offset
    if(x<0&&left>400||left>1672||left+w<0)continue
    ac.drawImage(skies[i],left,y+5*sin(t*.29+i),w,h)
   }
  }
  ac.globalAlpha=1;ac.globalCompositeOperation='destination-in';ac.drawImage(cut,0,0)
  ac.globalCompositeOperation='source-over';ctx.drawImage(air,0,0)
 }
 // Perspective wave fronts travelling across the lagoon. Light sources
 // use the actual horizontal positions of the jetty lamps and the cascade.
 const paths=[[53,27,'#f49945'],[155,53,'#ef7a49'],[234,54,'#e64565'],[337,22,'#eda043'],[388,21,'#ffd58a'],[523,46,'#e99851'],[682,64,'#4afffc'],[856,33,'#f8dc91'],[1200,92,'#ff9c92']]
 const wavelets=Array.from({length:660},()=>[random()*1520,random(),random()*6.283,random()])
 const shore=new Path2D('M0 695 L619 695 L697 690 L862 689 L961 677 L961 616 L1660 616 L1660 641 L1526 688 L1498 751 L1348 855 L1210 869 L1180 941 L486 941 L415 889 L304 868 L190 859 L172 795 L71 762 L0 704 Z')
 function ocean(t){
  ctx.save();ctx.clip(shore)
  ctx.lineCap='round'
  for(let [x,v,a,w] of wavelets){
   const phase=a+t*(1.15+w*.87)
   const z=v*v, y=(x>963?617:687)+z*(x>963?306:253)
   const amp=.53+z*3.4
   const cx=x+amp*(3*sin(phase*.6)+1.7*cos(phase*.83))
   const cy=y+amp*(sin(phase+cx*.016)+.36*sin(phase*2))
   const crest=(.5+.5*cos(phase*.84+x*.021))**2
   const length=(2+w*16)*(1+z*1.76)*(.51+crest)
   let strength=.15,col='#6edfff'
   for(const [lamp,r,hue] of paths){
    const q=abs(cx-lamp)/(r*(1.12+z))
    if(q<1){strength=.24+.37*(1-q);col=hue;break}
   }
   ctx.lineWidth=.54+z*1.9+w*.51
   ctx.globalAlpha=.07+.2*(1-crest);ctx.strokeStyle='#031638'
   ctx.beginPath();ctx.moveTo(cx-length*.6,cy+1.35);ctx.quadraticCurveTo(cx,cy+amp,cx+length*.74,cy+1.24);ctx.stroke()
   ctx.globalAlpha=strength*crest;ctx.strokeStyle=col
   ctx.beginPath();ctx.moveTo(cx-length*.5,cy);ctx.quadraticCurveTo(cx,cy-amp*.66,cx+length*.5,cy+amp*.24);ctx.stroke()
  }
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<5;i++){
   const p=(t*.41+i/5)%1
   ctx.strokeStyle='#65eae7';ctx.globalAlpha=.48*(1-p)**2;ctx.lineWidth=1.4
   ctx.beginPath();ctx.ellipse(686,685,24+p*140,4+24*p,0,.3,2.85);ctx.stroke()
  }
  ctx.restore()
 }
 return t=>{
  ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
  moon(t);clouds(t);ocean(t)
  ctx.restore()
 }
}

