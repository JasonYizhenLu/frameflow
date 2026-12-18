const $=s=>document.querySelector(s), video=$('video')
let frames=[],sample=true,busy=false,objectUrl
const say=text=>$('#status').textContent=text
const timestamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const example=['Describe the chart requirements','Review the generated component','Run tests and inspect the failure','Handle missing data','Verify the chart preview']
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
const tiny=document.createElement('canvas'),pixels=tiny.getContext('2d',{willReadFrequently:true})
tiny.width=128;tiny.height=72
function snapshot(){
 canvas.width=Math.min(1024,video.videoWidth);canvas.height=Math.min(1400,Math.round(canvas.width*video.videoHeight/video.videoWidth))
 ctx.drawImage(video,0,0,canvas.width,canvas.height)
 return canvas.toDataURL('image/jpeg',.82)
}
function lock(on){
 busy=on;video.controls=!on
 document.querySelectorAll('button,input').forEach(b=>b.disabled=on)
 if(!on)render()
}
function seek(t){
 return new Promise((resolve,reject)=>{
 const clean=()=>{clearTimeout(timeout);video.onseeked=null}
 const timeout=setTimeout(()=>{clean();reject(Error('Seek timed out'))},8000)
 video.onseeked=()=>{clean();resolve()}
 video.currentTime=t
 })
}
function change(a,b){
 let count=0,left=128,right=0,top=72,bottom=0
 for(let i=0;i<a.length;i+=4){
 if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])<84)continue
 const x=i/4%128,y=Math.floor(i/512)
 left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);count++
 }
 const x=(left+right)/2,y=(top+bottom)/2
 const zone=right-left>88?'workspace':x<44?'left panel':x>85?'right panel':y>48?'lower panel':'center panel'
 return {ratio:count/9216,zone}
}
function step(t,desc,ratio){
 return {title:sample?example[Math.min(4,Math.floor(t*6/16))]:desc,seconds:+t.toFixed(2),image:snapshot(),ratio}
}
async function analyze(){
 if(busy||video.readyState<2||!Number.isFinite(video.duration)||!video.duration)return say('Choose a seekable MP4 or WebM file and wait for it to load.')
 const old=frames
 lock(true);video.pause()
 try{
 frames=[]
 const stride=Math.max(.5,video.duration/480)
 let last
 for(let t=0;t<video.duration-.02;t+=stride){
 await seek(t)
 pixels.drawImage(video,0,0,128,72)
 const curr=pixels.getImageData(0,0,128,72).data
 const {ratio,zone}=last?change(curr,last):{ratio:1,zone:'workspace'}
 if(!last||ratio*100>=+$('#quality').value){
 frames.push(step(t,last?'Inspect '+zone+' change':'Open workspace',ratio))
 last=curr
 }
 say('Scanning · '+Math.round(100*t/video.duration)+'%　/　'+frames.length+' steps')
 if(frames.length>=50)break
 }
 video.currentTime=0
 say(frames.length>=50?'Stopped at 50 keyframes. Increase the threshold for longer clips.':'Scan complete · '+frames.length+' steps. Select any thumbnail to inspect the source.')
 }catch(err){frames=old;say('Could not decode this recording. Try another format.')}
 finally{lock(false)}
}
function focusStep(i){
 video.pause();video.currentTime=frames[i].seconds
}
function render(){
 $('#badge').textContent=frames.length+' STEPS'
 $('#timeline').replaceChildren();$('#rail').replaceChildren()
 if(!frames.length)$('#timeline').textContent='Extract steps to see your first draft.'
 frames.forEach((f,i)=>{
 const a=document.createElement('article')
 a.innerHTML='<button><img alt="Seek to step"></button><div><small></small><input aria-label="Step title"><div class="bar"><button>Remove</button><code></code></div></div>'
 a.querySelector('img').src=f.image
 a.querySelector('small').textContent=String(i+1).padStart(2,'0')+' · '+timestamp(f.seconds)
 a.querySelector('input').value=f.title;a.querySelector('input').oninput=e=>f.title=e.target.value
 a.querySelector('code').textContent=i?Math.round(100*f.ratio)+'% Δ':'START'
 a.querySelector('button').onclick=()=>focusStep(i)
 a.querySelector('div button').onclick=()=>{frames.splice(i,1);render()}
 $('#timeline').append(a)
 const b=document.createElement('button')
 b.textContent=i+1;b.style.left=f.seconds/video.duration*100+'%';b.style.width=((frames[i+1]?.seconds??video.duration)-f.seconds)/video.duration*100+'%'
 b.onclick=()=>focusStep(i);$('#rail').append(b)
 })
 for(const id of ['md','json','guide','vision','ocr'])$('#'+id).disabled=!frames.length
}
video.ontimeupdate=()=>[...$('#rail').children].forEach((b,i)=>b.ariaPressed=String(video.currentTime>=frames[i].seconds&&video.currentTime<(frames[i+1]?.seconds??Infinity)))
video.onloadedmetadata=()=>$('#length').textContent=timestamp(video.duration)
video.onerror=()=>say('Unsupported media. Please choose another video.')
$('#quality').oninput=e=>$('#pct').textContent=e.target.value+'%'
$('#analyze').onclick=analyze
$('#open').onclick=()=>$('#file').click()
function load(file){
 if(busy)return
 if(objectUrl)URL.revokeObjectURL(objectUrl)
 sample=!file;frames=[];render()
 $('#source').textContent=file?.name||'Vibe coding · Synthetic example'
 video.src=file?(objectUrl=URL.createObjectURL(file)):video.getAttribute('data-demo')
 say('Ready. Select Extract steps.')
}
video.dataset.demo=video.getAttribute('src')
if(video.dataset.demo==='demo.webm'&&location.protocol.startsWith('http'))fetch('demo.webm').then(r=>r.blob()).then(blob=>{video.dataset.demo=URL.createObjectURL(blob);if(sample)video.src=video.dataset.demo}).catch(()=>say('Import a recording to begin.'))
$('#demo').onclick=()=>load()
$('#file').onchange=e=>{if(e.target.files[0])load(e.target.files[0])}
$('#stage').ondragover=e=>{e.preventDefault();$('#stage').classList.add('drag')}
$('#stage').ondragleave=()=>$('#stage').classList.remove('drag')
$('#stage').ondrop=e=>{e.preventDefault();$('#stage').classList.remove('drag');if(e.dataTransfer.files[0])load(e.dataTransfer.files[0])}
$('#mark').onclick=()=>{
 if(video.readyState<2||!Number.isFinite(video.duration))return
 if(frames.some(f=>Math.abs(f.seconds-video.currentTime)<.05))return say('Already marked here.')
 frames.push(step(video.currentTime,'Manual checkpoint',0));frames.sort((a,b)=>a.seconds-b.seconds);render()
}
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function save(ext){
 const title=$('#source').textContent
 let text=JSON.stringify({title,steps:frames.map(({seconds,title})=>({seconds,title}))},null,2)
 if(ext==='md')text='# '+title+'\n\n'+frames.map((f,i)=>(i+1)+'. '+f.title+' · '+timestamp(f.seconds)).join('\n')
 if(ext==='html')text='<!doctype html><meta charset="utf-8"><style>body{font:17px Arial;max-width:940px;margin:5% auto;padding:20px}img{width:100%;border-radius:16px}section{break-inside:avoid}</style><h1>'+escapeText(title)+'</h1>'+frames.map((f,i)=>'<section><h2>'+(i+1)+'. '+escapeText(f.title)+' · '+timestamp(f.seconds)+'</h2><img src="'+f.image+'"></section>').join('')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:ext==='html'?'text/html':'text/plain'}));a.download='workflow.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
for(const ext of ['json','md','html'])$('#'+(ext==='html'?'guide':ext)).onclick=()=>save(ext)
async function nameSteps(method){
 if(location.hostname!=='127.0.0.1'||location.protocol!=='http:')return say('Open Frameflow with python serve.py for local analysis. No image sent.')
 lock(true)
 try{
 for(const [i,f] of frames.entries()){
 say('Analyzing locally · '+(i+1)+' / '+frames.length)
 const resp=await fetch('/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:f.image.split(',')[1]})})
 if(!resp.ok)throw Error()
 const result=await resp.json()
 if(result.title)f.title=result.title
 }
 say('Draft labels added. Verify against each frame.')
 }catch{say('Local engine unavailable. Check the model or Tesseract installation.')}finally{lock(false)}
}
$('#ocr').onclick=()=>nameSteps('ocr')
$('#vision').onclick=()=>nameSteps('vision')
render()
