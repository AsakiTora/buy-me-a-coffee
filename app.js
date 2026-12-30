const originals=[
  "0002010102111531397007040052044600003039869737238550010A000000727012500069704230111303986973720208QRIBFTTA5204513753037045802VN5913PHAM DUC CANH6006Ha Noi8707CLASSIC6304CAF9",
  "00020101021138540010A00000072701240006970407011014099966660208QRIBFTTA5204601153037045802VN5903TCB6005Hanoi63043525",
  "00020101021138560010A0000007270126000697041501121038711988560208QRIBFTTA53037045802VN6304E0FF",
  "00020101021138520010A000000727012201082962882700069704160208QRIBFTTA620053037045802VN63045927"
];
const $=s=>document.querySelector(s), bank=$('#bank'), input=$('input'), gifts=$('.gifts')
const accounts=['30398697372','1409996666','103871198856','29628827']
const money=n=>Number(n).toLocaleString('vi-VN')+'₫'
let amount, timer
function notify(msg){
 let el=$('dialog[open] p:last-of-type')||$('[role=status]')
 if(el.tagName==='P'){el.textContent=msg;return}
 el.hidden=false;el.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3000)
}
function choose(b){
 amount=+b.dataset.value;input.value=amount.toLocaleString('vi-VN')
 for(let a of gifts.children)a.setAttribute('aria-pressed',a===b)
 update()
}
function update(){
 $('.gold span').textContent=amount?'Tạo VietQR  ·  '+money(amount):'Tạo VietQR không ghi số tiền'
 for(const b of gifts.children)b.setAttribute('aria-pressed',Number(b.dataset.value)===amount)
}
for(let b of gifts.children)b.onclick=()=>choose(b)
choose(gifts.children[1])
input.onfocus=()=>input.select()
input.addEventListener('pointerup',()=>{if(input.matches(':focus')&&input.selectionStart===input.selectionEnd&&input.value===amount.toLocaleString('vi-VN')&&[20000,50000,100000].includes(amount))input.select()})
input.oninput=()=>{
 const digits=s=>s.replace(/[^0-9]/g,'')
 const index=digits(input.value.substring(0,input.selectionStart)).length
 amount=Number(digits(input.value).slice(0,10))
 input.value=amount?amount.toLocaleString('vi-VN'):''
 let pos=0
 while(pos<input.value.length&&digits(input.value.slice(0,pos)).length<index)pos++
 input.setSelectionRange(pos,pos);update()
}
function crc(s){
 let v=65535
 for(const c of s){
 v^=c.charCodeAt(0)<<8
 for(let i=0;i<8;i++)v=((v<<1)^((v&32768)?4129:0))&65535
 }
 return v.toString(16).padStart(4,'0').toUpperCase()
}
function viet(i,n){
 if(!n)return originals[i]
 const field=(id,s)=>id+String(s.length).padStart(2,'0')+s
 const bin=['970423','970407','970415','970416'][i]
 const dest=field('00',bin)+field('01',accounts[i])
 const s='000201010212'+field('38','0010A000000727'+field('01',dest)+'0208QRIBFTTA')+'5303704'+field('54',String(n))+'5802VN6304'
 return s+crc(s)
}
$('form').onsubmit=e=>{e.preventDefault();openPayment(false)}
$('#tree').onclick=()=>openPayment(true)
async function openPayment(tree){
 const i=bank.selectedIndex
 try{
 await QR.toCanvas($('#code'),viet(i,amount),{scale:10,margin:4})
 document.getElementById('code').removeAttribute('style')
 $('#total').textContent=amount?money(amount):'Nhập số tiền trong ứng dụng ngân hàng'
 $('#copy span').textContent=bank.value+' · '+accounts[i]
 $('#save').href=$('#code').toDataURL()
 $('#save').download=bank.value+'-'+(amount||'Donate')+'.png'
 $('#pay p:last-of-type').textContent='Kiểm tra người nhận trong ứng dụng ngân hàng trước khi xác nhận.'
 showPayment(QR.create(viet(i,amount)).modules,tree)
 }catch{notify('Không tạo được mã. Hãy thử lại hoặc chọn ngân hàng khác.')}
}
$('#copy').onclick=async()=>{
 const a=accounts[bank.selectedIndex]
 try{await navigator.clipboard.writeText(a);$('#copy span').textContent='Đã chép · '+a}catch{prompt('Sao chép số tài khoản',a)}
}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
let audio, started=false
$('#music').onclick=async function(){
 this.disabled=true
 try{
 audio??=new AudioContext()
 if(started&&audio.state==='running')await audio.suspend()
 else{
 await audio.resume()
 if(!started){
 let buffers=await Promise.all(['bed.ogg','lead.ogg'].map(async url=>audio.decodeAudioData(await (await fetch(url)).arrayBuffer())))
 let when=audio.currentTime+.1
 buffers.forEach((buffer,i)=>{
 let s=audio.createBufferSource(),g=audio.createGain()
 s.buffer=buffer;s.loop=true;g.gain.value=i ? .38 : .55;s.connect(g).connect(audio.destination);s.start(when)
 })
 started=true
 }}
 let on=audio.state==='running'
 this.setAttribute('aria-pressed',on);this.title=on?'Tạm dừng nhạc Shore':'Phát nhạc Shore';this.setAttribute('aria-label',this.title);this.querySelector('span').textContent=on?'Shore · ASA Horizon':'Bật nhạc'
 }catch{notify('Không phát được Shore. Hãy thử Chrome hoặc Edge.')}
 finally{this.disabled=false}
}



