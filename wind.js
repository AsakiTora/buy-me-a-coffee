import * as T from 'three'
// All objects use the illustration's 1672 x 941 coordinate system.
window.makeWind = function(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)return drawBreeze(canvas)
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,900,0,650,.1,600)
 camera.position.z=340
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
     float high=mix(456.+26.*u,496.+30.*u,front);
     float low=mix(579.-8.*u,599.+2.*u,front)-sin(3.141593*u)*mix(9.,17.,front);
     float lift=sin(time*2.5-3.*v+front+.8*u);
     float fold=sin(u*25.+sin(v*3.14)*1.3-v*4.+time*2.3);
     float sway=gust*arch*(4.5+2.4*lift)+v*(2.2*lift+1.3*fold);
     float depth=arch*(15.+gust*7.+4.*lift)+sin(3.14*u)*7.+fold*1.2;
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
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;scene.add(mesh)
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
 float bend=motion.z*(gust+.5*sin(wave));
 float turn=sin(wave*2.14+motion.y*.14);
 pos.x+=bend+motion.w*turn*1.85;
 pos.y+=bend*.45+sin(wave)*1.4+motion.w*2.1*turn;
 pos.z+=motion.w*turn*2.;
 leaf=tint*(1.+.21*turn);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
 }`,fragmentShader:`varying vec3 leaf;
 void main(){gl_FragColor=vec4(leaf,1.);
 #include <colorspace_fragment>
 }`}))
 scene.add(foliage)
 return (t,g)=>{time.value=t;gust.value=g;renderer.render(scene,camera)}
}
// Canvas fallback for devices where WebGL2 is disabled.
function drawBreeze(canvas){
 const context=canvas.getContext('2d')
 if(!context)return ()=>{}
 context.scale(1.5,1.5)
 return (t,g)=>{
  const ctx=context
  ctx.clearRect(0,0,900,650)
  for(const [x,y,w] of [[47,196,46],[170,167,48],[340,156,87],[551,136,63],[538,83,42],[687,184,57],[799,245,42],[222,322,30],[142,276,57]]){
   for(let i=0;i<56;i++){
    const a=t*2+x*.024+i*.1
    ctx.save();ctx.translate(x+Math.sin(i*73)*w+3.5*g,y+Math.sin(i*91)*11+Math.cos(a)*2)
    ctx.rotate(.35*Math.sin(a)+Math.sin(i*63)+g*.24)
    ctx.fillStyle=['#0c8a79','#58b778','#94d566','#32a78c'][i%4]
    ctx.beginPath();ctx.moveTo(-6,0);ctx.quadraticCurveTo(2,-5,7,0);ctx.quadraticCurveTo(1,5,-6,0);ctx.fill();ctx.restore()
   }
  }
  for(const [x,y,w,h] of [[106,456,75,122],[171,495,79,105]]){
   const push=5*g+Math.sin(t*2.6+x)*3
   const fill=ctx.createLinearGradient(x+push,y,x+w+push,y-23)
   ;['#42091e','#ac0a21','#74051d','#be0d2d','#810021','#ef1232','#ab0826'].forEach((col,i)=>fill.addColorStop(i/6,col))
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y+27)
   ctx.quadraticCurveTo(x+w+32+push,y+h*.56,x+w+2,y+h-3)
   ctx.quadraticCurveTo(x+w*.55,y+h-25+push*.4,x-3,y+h)
   ctx.quadraticCurveTo(x+36+push,y+h*.55,x,y);ctx.fillStyle=fill;ctx.fill()
  }
 }
}

