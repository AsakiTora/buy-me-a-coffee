import * as T from 'three'
// All objects use the illustration's 1672 x 941 coordinate system.
window.makeWind = function(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)return drawBreeze(canvas)
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,900,0,740,.1,600)
 camera.position.z=340
 const vessel=new T.Group()
 const pivot=new T.Group()
 vessel.position.set(-150,-687,0)
 pivot.add(vessel);scene.add(pivot)
 const paint=shipPaint()
 const map=new T.CanvasTexture(paint.sheet)
 map.colorSpace=T.SRGBColorSpace
 const hull=new T.PlaneGeometry(330,310,66,62)
 const pos=hull.attributes.position,uv=hull.attributes.uv
 for(let i=0;i<pos.count;i++){
  const x=uv.getX(i)*330,y=400+(1-uv.getY(i))*310
  const f=Math.max(0,1-((x-156)/147)**2)
  const depth=y<580?-16:Math.sqrt(f)*26*Math.sin((y-580)*.025)-16
  pos.setXYZ(i,x,y,depth)
 }
 const hullMesh=new T.Mesh(hull,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.36}))
 vessel.add(hullMesh)
 if(!paint.image.complete)paint.image.addEventListener('load',()=>{paint.draw();map.needsUpdate=true;renderer.render(scene,camera)},{once:true})
 const time={value:0}, gust={value:0}
 let seed=668
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 // Cloth panels attached to the two yards. Pressure bows the loose edges;
 // varying depth and the normals of the pleats produce shifting highlights.
 function sail(front){
  const geo=new T.PlaneGeometry(1,1,56,40)
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time,gust,front:{value:front?1:0}},
   vertexShader:`
    uniform float time, gust, front;
    varying vec3 world;
    varying vec2 st;
    void main(){
     float u=uv.x,v=uv.y; st=uv;
     float arch=sin(v*3.141593);
     float l=mix(106.-13.*v+21.*arch,173.-5.*v+22.*arch,front);
     float r=mix(182.-6.*v+15.*arch,249.+7.*v+16.*arch,front);
     float high=mix(453.8+23.87*u,493.5+27.33*u,front);
     float low=mix(579.-8.*u,599.+2.*u,front)-sin(3.141593*u)*mix(9.,17.,front);
     float lift=sin(time*2.5-2.*v+.4*front+2.*u);
     float fold=sin(u*25.+sin(v*3.14)*1.3-v*4.+time*2.3);
     float sway=gust*arch*5.8+v*(.65*lift+.45*fold);
     float depth=arch*(15.-gust*7.+4.*lift+sin(3.14*u)*7.+fold*1.2);
     world=vec3(mix(l,r,u)+sway,mix(high,low,v)+v*v*(lift*3.2+fold*.7),front*44.+depth);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
    }`,
   fragmentShader:`
    varying vec3 world; varying vec2 st;
    uniform float time,front;
    void main(){
     vec3 n=normalize(cross(dFdx(world),dFdy(world)));
     float light=.51+.30*st.x-.49*st.y+.18*front+.24*n.x-.29*n.y;
     light+=.076*sin(st.x*42.-st.y*4.+time*1.5)+.024*sin(st.x*113.-st.y*5.);
     vec3 c=mix(vec3(.22,.019,.095),vec3(.99,.075,.19),smoothstep(.1,1.,light));
     c+=vec3(.12,.079,.045)*pow(max(0.,n.x),4.);
     c*=.62+.38*smoothstep(0.,.05,st.x);
     float edge=min(st.y,1.-st.y);
     c=mix(c,vec3(.97,.44,.14),.73*(1.-smoothstep(.002,.013,edge)));
     c=mix(c,vec3(.35,.025,.073),.6*(1.-smoothstep(0.,.013,abs(st.x-.67))));
     gl_FragColor=vec4(c,1.);
    }`
  })
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;vessel.add(mesh)
 }
 sail(false);sail(true)
 // Paired, folded leaves grow along flexible branch tips.
 const positions=[],colors=[],params=[],index=[]
 const clusters=[
 [52,194,36,16,0],[99,170,42,24,0],[166,171,57,22,1],[233,94,57,23,0],
 [276,89,52,21,0],[335,146,65,23,1],[405,166,52,17,2],[458,79,66,24,1],
 [521,92,41,21,2],[582,124,47,21,2],[556,148,47,14,1],[500,231,32,11,1],
 [560,219,65,24,2],[643,204,57,23,1],[690,191,34,17,2],[769,233,42,21,2],
 [814,259,28,12,2],[110,281,42,17,1],[198,273,33,14,0],[212,330,23,11,1],
 [614,418,21,9,2],[573,413,18,9,1]]
 const palettes=[[0x07516a,0x00747e,0x0b9b98,0x278981],[0x0b695d,0x119379,0x4daf65,0x8ac94c],[0x26976b,0x58b875,0x9ad65b,0xd7f777]]
 for(const [x,y,w,h,p] of clusters){
  for(let j=0;j<w*.49;j++){
   const a=rnd()*6.283,r=Math.sqrt(rnd()),bx=x+w*r*Math.cos(a),by=y+h*r*Math.sin(a)
   const dir=(bx>x?1:-1),sway=rnd()*2.1+1.9
   for(let k=0;k<6;k++){
    const rot=(dir>0?0:Math.PI)+(rnd()-.42)*1.7,dx=Math.cos(rot),dy=Math.sin(rot)
    const len=5+rnd()*10, width=1.5+rnd()*2.5
    const ox=bx+dir*k*1.4,oy=by+k*.62,oz=k+rnd()*12
    const tint=new T.Color(palettes[p][Math.max(0,Math.min(3,Math.floor(1.8+(y-by)/h*1.42+(rnd()-.5)*1.75)))])
    const start=positions.length/3
    for(const [s,b,z,shade] of [[0,0,0,.65],[.5,-1,0,1],[.45,0,1.8,.95],[.58,1,0,.63],[1,0,-.6,1.1]]){
     positions.push(ox+s*dx*len-b*width*dy,oy+s*dy*len+b*width*dx,oz+z)
     colors.push(tint.r*shade,tint.g*shade,tint.b*shade);params.push(bx,by,sway,s)
    }
    for(let n of [0,1,2,2,1,4,0,2,3,3,2,4])index.push(start+n)
   }
  }
 }
 const crown=new T.BufferGeometry()
 for(const [key,arr,dim] of [['position',positions,3],['tint',colors,3],['motion',params,4]])crown.setAttribute(key,new T.Float32BufferAttribute(arr,dim))
 crown.setIndex(index)
 const foliage=new T.Mesh(crown,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time,gust},
 vertexShader:`uniform float time,gust;attribute vec3 tint;attribute vec4 motion;varying vec3 leaf;
 void main(){
 vec3 pos=position;
 float wave=time*2.24+motion.x*.019+motion.y*.008;
 float bend=motion.z*(gust*1.45+.065*sin(wave));
 float turn=sin(wave*2.14+motion.y*.14);
 pos.x+=bend+motion.w*turn*.72;
 pos.y+=bend*.45+sin(wave)*1.4+motion.w*2.1*turn;
 pos.z+=motion.w*turn*2.;
 leaf=tint*(1.+.21*turn);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 }`,fragmentShader:`varying vec3 leaf;
 void main(){gl_FragColor=vec4(leaf,1.);
 #include <colorspace_fragment>
 }`}))
 scene.add(foliage)
 return (t,g,boat)=>{
  time.value=t;gust.value=g
  pivot.position.set(150+boat.x,687+boat.y,0)
  pivot.rotation.set(boat.roll,0,boat.pitch,'ZXY')
  renderer.render(scene,camera)
 }
}
// Canvas fallback for devices where WebGL2 is disabled.
function drawBreeze(canvas){
 const context=canvas.getContext('2d')
 if(!context)return ()=>{}
 context.scale(1.5,1.5);const paint=shipPaint();if(!paint.image.complete)paint.image.addEventListener("load",()=>{paint.draw();canvas.dispatchEvent(new Event("shipready"))},{once:true})
 return (t,g,boat)=>{
  const ctx=context
  ctx.clearRect(0,0,900,740)
  for(const [x,y,w] of [[47,196,46],[170,167,48],[340,156,87],[551,136,63],[538,83,42],[687,184,57],[799,245,42],[222,322,30],[142,276,57]]){
   for(let i=0;i<56;i++){
    const a=t*2+x*.024+i*.1
    ctx.save();ctx.translate(x+Math.sin(i*73)*w+3.5*g,y+Math.sin(i*91)*11+Math.cos(a)*2)
    ctx.rotate(.35*Math.sin(a)+Math.sin(i*63)+g*.24)
    ctx.fillStyle=['#0c8a79','#58b778','#94d566','#32a78c'][i%4]
    ctx.beginPath();ctx.moveTo(-6,0);ctx.quadraticCurveTo(2,-5,7,0);ctx.quadraticCurveTo(1,5,-6,0);ctx.fill();ctx.restore()
   }
  }
  ctx.save();boat.apply(ctx);ctx.drawImage(paint.sheet,0,400,330,310)
  for(const [x,y,w,h] of [[106,456,75,122],[171,495,79,105]]){
   const push=5*g+Math.sin(t*2.6+x)*.6
   const fill=ctx.createLinearGradient(x+push,y,x+w+push,y-23)
   ;['#42091e','#ac0a21','#74051d','#be0d2d','#810021','#ef1232','#ab0826'].forEach((col,i)=>fill.addColorStop(i/6,col))
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y+27)
   ctx.quadraticCurveTo(x+w+32+push,y+h*.56,x+w+2,y+h-3)
   ctx.quadraticCurveTo(x+w*.55,y+h-25+push*.4,x-3,y+h)
   ctx.quadraticCurveTo(x+36+push,y+h*.55,x,y);ctx.fillStyle=fill;ctx.fill()
  }
  ctx.restore()
 }
}


// Projected hull paint and deck fittings. The pier is a separate static layer.
function shipPaint(){
 const image=document.getElementById('shipArt')
 const sheet=document.createElement('canvas');sheet.width=660;sheet.height=620
 const c=sheet.getContext('2d')
 c.scale(2,2);c.translate(0,-400)
 const lines=[[39,540,91,552],[38,540,92,547],[50,545,92,473],[80,579,92,469],[93,457,138,596],[92,477,104,455],[145,443,100,580],[145,443,174,622],[208,458,162,620],[212,459,239,619],[206,457,297,583],[144,440,206,458],[91,469,144,439],[130,534,161,618],[213,466,261,614],[216,505,194,619],[56,576,92,502]]
 function draw(){
  if(!image.naturalWidth)return
  c.clearRect(0,400,330,310)
  c.lineCap='round'
  for(const [x,y,u,v] of lines){
   c.strokeStyle='#331926bc';c.lineWidth=1.1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)*.5,(y+v)*.5+6,u,v);c.stroke()
  }
  function painted(path){
   c.save();c.clip(new Path2D(path));c.drawImage(image,0,0,1672,941);c.restore()
  }
  painted('M90 454 L94 454 L96 590 L88 591 Z M141 405 L145 405 L150 618 L141 618 Z M208 435 L212 435 L217 632 L207 632 Z')
  painted('M89 492 Q78 531 56 551 L75 549 L112 518 L103 499 Z M130 433 L165 446 L171 459 L129 455 L136 445 Z M182 459 Q201 482 189 498 Q220 497 237 513 Q237 493 229 482 Z')
  painted('M33 572 L29 555 L38 546 L48 555 L44 571 L41 571 L42 585 L36 585 L37 571 Z M37 536 L94 556 L92 559 L38 541 Z')
  painted('M29 592 L40 592 L32 581 L50 581 L55 572 L82 574 L91 580 L115 585 L116 591 L135 593 L140 604 L163 609 L161 623 L176 623 L178 618 L205 618 L209 622 L224 620 L225 615 L245 613 Q265 605 283 591 L295 586 L292 580 Q307 577 304 591 L294 599 L291 594 Q282 608 276 617 L272 633 L245 682 L240 690 Q150 694 65 689 Q47 671 47 647 L34 639 L34 625 L38 625 L37 605 L28 599 Z')
  for(const [x,y,u,v] of [[99,452,185,479],[168,492,257,524],[180,458,234,482],[39,539,91,555],[49,663,32,684]]){
   for(const [col,w,dy] of [['#281622',3.5,0],['#c27d37',1,-1]]){
    c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y+dy);c.lineTo(u,v+dy);c.stroke()
   }
  }
 }
 if(image.complete)draw()
 return {sheet,image,draw}
}

