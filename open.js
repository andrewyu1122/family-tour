// No key in the repository or HTTP request. Access travels with the link.
const note=document.getElementById('note')
const progress=document.getElementById('progress')
const retry=document.getElementById('again')
const keyText=new URLSearchParams(location.hash.slice(1)).get('k')
retry.onclick=()=>location.reload()
function stop(message,again=false){
 note.textContent=message
 progress.hidden=true
 retry.hidden=!again
}
function toBytes(s){
 return Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
}
async function getFile(name){
 const response=await fetch('./assets/'+name+'.bin',{credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error('asset unavailable')
 return new Uint8Array(await response.arrayBuffer())
}
async function start(){
 if(!keyText||!/^[a-zA-Z0-9_-]{43}$/.test(keyText)){
  stop('這是家人專屬的導覽。請用收到的完整連結開啟。')
  return
 }
 if(!window.crypto?.subtle||!window.DecompressionStream){
  stop('請用新版 Safari、Chrome 或 Edge 開啟完整連結。')
  return
 }
 const key=await crypto.subtle.importKey('raw',toBytes(keyText),'AES-GCM',false,['decrypt'])
 const read=async name=>{
  if(!/^[a-f0-9]{24}$/.test(name))throw Error('asset name')
  const bytes=await getFile(name)
  return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:new TextEncoder().encode(name)},key,bytes.subarray(12))
 }
 const stamp=await fetch('./edition.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})
 if(!stamp.ok)throw Error('edition unavailable')
 const {start}=await stamp.json()
 progress.value=20
 const zipped=await read(start)
 progress.value=75
 const raw=new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))
 const html=await new Response(raw).text()
 const frame=document.createElement('iframe')
 frame.title='家的漫遊'
 frame.allowFullscreen=true
 frame.referrerPolicy='no-referrer'
 window.readTourAsset=read
 frame.addEventListener('load',()=>{
   document.getElementById('entry').remove()
   frame.style.visibility='visible'
 },{once:true})
 frame.style.visibility='hidden'
 frame.srcdoc=html
 progress.value=100
 document.body.append(frame)
}
start().catch(e=>{
 if(e.name==='OperationError')stop('連結無效或已更換，請索取最新的完整連結。')
 else stop('導覽載入失敗。請確認網路連線後重試。',true)
})
