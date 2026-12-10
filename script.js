let lang='en';
const $=id=>document.getElementById(id);
const langBtn=$('lang');
langBtn.addEventListener('click',()=>{
  lang=lang==='en'?'si':'en';document.documentElement.lang=lang;
  document.querySelectorAll('[data-en]').forEach(el=>el.innerHTML=el.dataset[lang]);
  langBtn.textContent=lang==='en'?'සිංහල':'English';
});
const tabs=document.querySelectorAll('.tab');
tabs.forEach(t=>t.addEventListener('click',()=>{
  tabs.forEach(x=>x.classList.toggle('active',x===t));
  $('linkPanel').hidden=t.dataset.tab!=='link';$('filePanel').hidden=t.dataset.tab!=='file';
}));
const msg={
 en:{invalid:'Please enter a valid web link.',unknown:'This link is not recognised as TikTok, Instagram or Facebook.',detected:'Platform detected:',open:'Open original post ↗',file:'Selected file:',choose:'Please choose a video file first.',loading:'Loading audio converter…',converting:'Converting audio to MP3…',done:'Your file is ready.',failed:'Conversion failed. Try a smaller MP4 video in a modern browser.',unsupported:'This browser could not load the converter. Check your internet connection and try again.',large:'This file is quite large. Conversion may be slow or run out of memory.'},
 si:{invalid:'නිවැරදි Web link එකක් ඇතුළත් කරන්න.',unknown:'මෙය TikTok, Instagram හෝ Facebook link එකක් ලෙස හඳුනාගත නොහැක.',detected:'හඳුනාගත් Platform එක:',open:'මුල් post එක විවෘත කරන්න ↗',file:'තෝරාගත් ගොනුව:',choose:'පළමුව වීඩියෝ ගොනුවක් තෝරන්න.',loading:'Audio Converter එක Load වෙමින්…',converting:'Audio එක MP3 බවට Convert වෙමින්…',done:'ඔබේ ගොනුව සූදානම්.',failed:'Conversion අසාර්ථකයි. කුඩා MP4 වීඩියෝවක් සහ නව Browser එකක් භාවිතා කරන්න.',unsupported:'Converter එක Load කළ නොහැක. Internet සම්බන්ධතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න.',large:'මෙම ගොනුව විශාලයි. Conversion එකට කාලය හෝ Memory වැඩිපුර අවශ්‍ය විය හැක.'}
};
$('check').addEventListener('click',()=>{
 
$('check').addEventListener('click',()=>{
 const raw=$('url').value.trim();
 const out=$('linkResult');
 const preview=$('tiktokPreview');

 out.hidden=false;
 preview.hidden=true;
 preview.replaceChildren();

 let u;

 try {
   u=new URL(raw);
 } catch {
   out.textContent=msg[lang].invalid;
   return;
 }

 const h=u.hostname.toLowerCase().replace(/^www\./,'');

 const p=
   h==='tiktok.com'||h.endsWith('.tiktok.com')?'TikTok':
   h==='instagram.com'||h.endsWith('.instagram.com')?'Instagram':
   h==='facebook.com'||h.endsWith('.facebook.com')||h==='fb.watch'?'Facebook':'';

 if(!p||!['http:','https:'].includes(u.protocol)){
   out.textContent=msg[lang].unknown;
   return;
 }

 const a=document.createElement('a');
 a.href=u.href;
 a.target='_blank';
 a.rel='noopener noreferrer';
 a.textContent=msg[lang].open;

 out.replaceChildren();

 const strong=document.createElement('strong');
 strong.textContent=msg[lang].detected+' '+p;

 out.append(strong,document.createElement('br'),a);

 if(p==='TikTok'){
   const match=u.pathname.match(
     /\/(?:video|share\/video|player\/v1)\/(\d+)/
   );

   if(match){
     const frame=document.createElement('iframe');

     frame.src='https://www.tiktok.com/player/v1/'+
       match[1]+'?controls=1&music_info=1&description=1';

     frame.title='TikTok Video Preview';
     frame.allow='fullscreen; encrypted-media; picture-in-picture';
     frame.allowFullscreen=true;
     frame.loading='lazy';

     preview.append(frame);
     preview.hidden=false;
   }else{
     const note=document.createElement('p');
     note.textContent=lang==='si'
       ?'මෙම Link එකෙන් Preview ID එක හඳුනාගත නොහැක. මුල් Post එක විවෘත කරන්න.'
       :'Preview is unavailable for this link. Open the original post.';
     out.append(note);
   }
 }
});
const media=$('mediaFile'),prepare=$('prepare'),info=$('fileInfo'),result=$('fileResult');
let activeUrls=[];
function clearUrls(){activeUrls.forEach(URL.revokeObjectURL);activeUrls=[];}
media.addEventListener('change',()=>{
 const f=media.files[0];prepare.disabled=!f;info.hidden=!f;result.hidden=true;clearUrls();
 if(f){info.textContent=msg[lang].file+' '+f.name+' ('+(f.size/1024/1024).toFixed(2)+' MB)';}
});
function setProgress(value,status){
 $('progressWrap').hidden=false;$('progress').value=Math.max(0,Math.min(100,value));
 $('progressText').textContent=Math.round(value)+'%';$('statusText').textContent=status;
}
function addDownload(container,blob,name,label){
 const url=URL.createObjectURL(blob);activeUrls.push(url);
 const a=document.createElement('a');a.href=url;a.download=name;a.textContent=label+' ↗';a.className='download-link';
 container.append(a,document.createElement('br'));
}
function safeBaseName(name){return name.replace(/\.[^.]+$/,'').replace(/[^\w.-]+/g,'_').slice(0,90)||'vidsave-video';}
let ffmpegInstance=null;
async function getFFmpeg(){
 if(ffmpegInstance)return ffmpegInstance;
 const {FFmpeg}=await import('https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js');
 const {toBlobURL}=await import('https://unpkg.com/@ffmpeg/util@0.12.1/dist/esm/index.js');
 const base='https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
 const ffmpeg=new FFmpeg();
 const coreURL=await toBlobURL(base+'/ffmpeg-core.js','text/javascript');
 const wasmURL=await toBlobURL(base+'/ffmpeg-core.wasm','application/wasm');
 const workerURL=await toBlobURL('https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/esm/worker.js','text/javascript');
 await ffmpeg.load({coreURL,wasmURL,classWorkerURL:workerURL});
 ffmpegInstance=ffmpeg;return ffmpeg;
}
prepare.addEventListener('click',async()=>{
 const f=media.files[0];if(!f){result.hidden=false;result.textContent=msg[lang].choose;return}
 const format=document.querySelector('input[name="format"]:checked').value;
 result.hidden=false;result.replaceChildren();clearUrls();prepare.disabled=true;
 try{
  if(format==='mp4'||format==='both'){
   addDownload(result,f,safeBaseName(f.name)+'.mp4','Download original MP4');
  }
  if(format==='mp3'||format==='both'){
   if(f.size>120*1024*1024) setProgress(0,msg[lang].large);
   else setProgress(2,msg[lang].loading);
   const ffmpeg=await getFFmpeg();
   ffmpeg.on('progress',({progress})=>setProgress(5+Math.max(0,Math.min(1,progress))*90,msg[lang].converting));
   const inputName='input'+(f.name.match(/\.[a-z0-9]{1,8}$/i)?.[0]||'.mp4');
   const outputName='audio.mp3';
   const {fetchFile}=await import('https://unpkg.com/@ffmpeg/util@0.12.1/dist/esm/index.js');
   await ffmpeg.writeFile(inputName,await fetchFile(f));
   const code=await ffmpeg.exec(['-i',inputName,'-vn','-codec:a','libmp3lame','-q:a','2',outputName]);
   if(code!==0)throw new Error('FFmpeg returned '+code);
   const data=await ffmpeg.readFile(outputName);
   addDownload(result,new Blob([data.buffer],{type:'audio/mpeg'}),safeBaseName(f.name)+'.mp3','Download MP3 audio');
   await ffmpeg.deleteFile(inputName);await ffmpeg.deleteFile(outputName);
  }
  if(format==='mp4')setProgress(100,msg[lang].done);
  else setProgress(100,msg[lang].done);
  const p=document.createElement('p');p.textContent=msg[lang].done;result.append(p);
 }catch(err){
  console.error(err);const p=document.createElement('p');p.textContent=(err&&String(err).includes('fetch')?msg[lang].unsupported:msg[lang].failed);result.append(p);
  setProgress(0,p.textContent);
 }finally{prepare.disabled=false;}
});
