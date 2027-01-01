"use client";
import { useMemo, useState } from "react";
import JSZip from "jszip";
import { Braces, Code2, FileArchive, FileCode2, Info, Menu, Shield, Sparkles, Upload, X } from "lucide-react";

type Mode = "hard" | "invis" | "china";
const modes: { id: Mode; name: string; desc: string }[] = [
  { id: "hard", name: "ENC HARD", desc: "Layered payload + heavy inert padding." },
  { id: "invis", name: "ENC INVIS", desc: "HTML loader; source is not stored as plaintext." },
  { id: "china", name: "ENC CHINA", desc: "Encoded payload + randomized CJK/Latin loader." },
];
const extLang: Record<string,string> = {html:"HTML",htm:"HTML",js:"JavaScript",mjs:"JavaScript",cjs:"JavaScript",css:"CSS",json:"JSON",py:"Python",php:"PHP",java:"Java",c:"C",h:"C/C++",cpp:"C++",cc:"C++",cs:"C#",go:"Go",rs:"Rust",rb:"Ruby",swift:"Swift",kt:"Kotlin",kts:"Kotlin",sql:"SQL",sh:"Shell",bash:"Shell",xml:"XML",vue:"Vue",svelte:"Svelte",ts:"TypeScript",tsx:"TSX",jsx:"JSX"};
function extOf(name:string){return name.toLowerCase().split(".").pop()||"txt"}
function randomId(n=10){const chars="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";let x="";for(let i=0;i<n;i++)x+=chars[Math.floor(Math.random()*chars.length)];return x}
function bytesToB64(u:Uint8Array){let x="";for(let i=0;i<u.length;i+=0x8000)x+=String.fromCharCode(...u.subarray(i,i+0x8000));return btoa(x)}
function toB64(s:string){return bytesToB64(new TextEncoder().encode(s))}
function htmlLoader(payload:string,id:string,visible="enc by xyoorzyy"){
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${visible}</title></head><body><script>(()=>{const ${id}="${payload}";const ${id}d=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));document.open();document.write(${id}d(${id}));document.close()})();<\/script></body></html>`
}
function jsLoader(payload:string,id:string){return `(()=>{const ${id}="${payload}";const ${id}d=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));(0,eval)(${id}d(${id}));})();`}
function zeroWidthEncode(s:string){
  const b=new TextEncoder().encode(toB64(s)); let out="";
  for(const byte of b){
    for(let bit=7;bit>=0;bit--) out+=(byte&(1<<bit))?"\u200c":"\u200b";
  }
  return out;
}
function zeroWidthLoader(src:string){
  const payload=zeroWidthEncode(src);
  const id="encByXyoorzyy";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>enc by xyoorzyy</title></head><body><div>enc by xyoorzyy</div><script>(()=>{const ${id}="${payload}";let ${id}d="";for(const c of ${id}){if(c==="\\u200b")${id}d+="0";else if(c==="\\u200c")${id}d+="1"}let ${id}b="";for(let i=0;i<${id}d.length;i+=8)${id}b+=String.fromCharCode(parseInt(${id}d.slice(i,i+8),2));const ${id}u=atob(${id}b);const ${id}s=decodeURIComponent(Array.from(${id}u,c=>"%"+c.charCodeAt(0).toString(16).padStart(2,"0")).join(""));document.open();document.write(${id}s);document.close()})();<\/script></body></html>`
}
function genericEncoded(src:string, ext:string, layered=false){
  let payload=toB64(src); if(layered) payload=toB64(payload);
  const id=randomId(9);
  return `/* xyoorzyy protected source · ${ext} · ${layered?'layered':''} */\nconst ${id} = "${payload}";\n/* payload is UTF-8 base64${layered?' wrapped twice':''}; execute with the ${ext} runtime/loader */\n`;
}
function chinaLoader(src:string, ext:string){
  const p=toB64(src),a=randomId(5),b=randomId(6);
  const z=["天","影","星","云","夜","零","玄","月","风","森","光","墨","龙","霜","辰","羽"];
  const zh=z[Math.floor(Math.random()*z.length)]+z[Math.floor(Math.random()*z.length)];
  if(ext==="html"||ext==="htm") return `<!doctype html><meta charset="utf-8"><script>const ${zh}${a}="${p}";const ${zh}${b}=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));document.open();document.write(${zh}${b}(${zh}${a}));document.close();<\/script>`;
  if(["js","mjs","cjs"].includes(ext)) return `(()=>{const ${zh}${a}="${p}";const ${zh}${b}=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));(0,eval)(${zh}${b}(${zh}${a}));})();`;
  return genericEncoded(src,ext,true).replaceAll("xyoorzyy",zh);
}
function hardEncode(src:string,ext:string,targetMB:number){
  const payload=toB64(src); const id=randomId(11);
  let out:string;
  if(ext==="html"||ext==="htm") out=htmlLoader(payload,id);
  else if(["js","mjs","cjs"].includes(ext)) out=jsLoader(payload,id);
  else out=genericEncoded(src,ext,true);
  const target=Math.max(1,Math.min(64,targetMB))*1024*1024;
  const token=randomId(18);
  if(out.length<target){
    const remain=target-out.length;
    const chunk=ext==="html"||ext==="htm"?`<!-- ${token} -->\n`:`/* ${token} */\n`;
    let pad="";while(pad.length<remain)pad+=chunk;out+=pad.slice(0,remain);
  }
  return out;
}
export default function Home(){
 const [mode,setMode]=useState<Mode>("hard"),[file,setFile]=useState<File|null>(null),[src,setSrc]=useState(""),[name,setName]=useState(""),[busy,setBusy]=useState(false),[done,setDone]=useState(false),[size,setSize]=useState(8),[menu,setMenu]=useState(false);
 const lang=useMemo(()=>file?extLang[extOf(file.name)]||"Plain text":"Auto detect",[file]);
 async function load(f:File){setFile(f);setName(f.name);setSrc(await f.text());setDone(false)}
 async function encode(){
  if(!src.trim())return; setBusy(true);setDone(false);
  try{
   const zip=new JSZip(),ext=extOf(name||"source.txt"),base=(name||"source.txt").replace(/\.[^.]+$/i,"");
   let out="";
   if(mode==="hard") out=hardEncode(src,ext,size);
   else if(mode==="invis"){if(!["html","htm"].includes(ext)) throw new Error("ENC INVIS khusus HTML."); out=zeroWidthLoader(src)}
   else out=chinaLoader(src,ext);
   const outExt=ext==="htm"||ext==="html"?"html":ext;
   zip.file(`${base}.enc.${outExt}`,out);
   zip.file("README.txt",`Xyroozy ENC\nMode: ${mode.toUpperCase()}\nOriginal: ${name||"pasted-source"}\nGenerated: ${new Date().toISOString()}\n\nENC HARD dan ENC CHINA memakai encoded loader; ENC INVIS menyimpan payload sebagai zero-width characters agar payload tidak terlihat di editor.\nUntuk bahasa lain, browser tidak menyediakan runtime universal; output adalah encoded carrier.\n`);
   const blob=await zip.generateAsync({type:"blob",compression:"DEFLATE",compressionOptions:{level:6}});
   const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`${base}-${mode}.zip`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);setDone(true);
  }catch(e){alert(e instanceof Error?e.message:"Encoding failed")}finally{setBusy(false)}
 }
 return <main><header><div className="top"><button className="logo" onClick={()=>setMenu(!menu)}><span className="sq"><Code2 size={20}/></span><span>Xyroozy ENC</span></button><button className={'sq menu '+(menu?'open':'')} onClick={()=>setMenu(!menu)}>{menu?<X size={20}/>:<Menu size={20}/>}</button></div>{menu&&<div className="mw"><nav><a href="#encoder">Encoder</a><a href="#modes">Modes</a><a href="#about">Tentang</a></nav></div>}</header>
 <section className="wrap" id="encoder"><div className="hero"><div className="pill"><span className="dot live"/> browser encoder</div><h1>Encode source.<br/><span>Keep it running.</span></h1><p>HTML dan JavaScript dibuat menjadi loader runnable dengan source tidak tampil sebagai plaintext. Format lain tetap dapat diproses sebagai encoded carrier.</p></div>
 <div className="card"><div className="cardhead"><div className="ic"><FileCode2 size={22}/></div><div><b>Source code</b><small>{file?`${lang} · ${Math.max(1,Math.round(src.length/1024))} KB`:'Upload file atau paste source'}</small></div></div><label className="drop"><input type="file" onChange={e=>e.target.files?.[0]&&load(e.target.files[0])}/><Upload size={18}/><span>{file?file.name:'Pilih file source'}</span><em>Upload</em></label><textarea value={src} onChange={e=>{setSrc(e.target.value);setDone(false)}} placeholder="Paste source code di sini..." spellCheck={false}/></div>
 <div className="card" id="modes"><div className="sectiontitle"><Shield size={18}/><b>Encoder mode</b></div><div className="modes">{modes.map(m=><button key={m.id} className={'mode '+(mode===m.id?'selected':'')} onClick={()=>setMode(m.id)}><span><b>{m.name}</b><small>{m.desc}</small></span><i>{mode===m.id?'✓':''}</i></button>)}</div>{mode==='hard'&&<div className="fieldrow"><label>Hard size <strong>{size} MB</strong><input type="range" min="1" max="64" value={size} onChange={e=>setSize(+e.target.value)}/></label></div>}{mode==='invis'&&<div className="notice">ENC INVIS khusus HTML. File hasil berisi loader kecil + payload encoded, bukan source HTML plaintext.</div>}<button className="go" onClick={encode} disabled={busy||!src.trim()}>{busy?<><span className="sp"/>Encoding...</>:<><Sparkles size={18}/>Encode & ZIP</>}</button>{done&&<div className="success"><span/>ZIP berhasil dibuat dan siap diunduh.</div>}</div>
 <div className="card info" id="about"><div className="sectiontitle"><Info size={18}/><b>About</b></div><p>Logic loader diadaptasi dari pola CodeShield yang kamu kasih: base64 payload, runtime decode, zero-width/invisible concept, Chinese identifiers, dan inert padding. Repo tersebut sendiri menjelaskan bahwa ini obfuscation, bukan cryptographic encryption.</p></div></section>
 <nav className="bn"><div><span className="ind" style={{transform:`translateX(${mode==='hard'?0:mode==='invis'?100:200}%)`}}/><a className={mode==='hard'?'on':''} onClick={()=>setMode('hard')}><Braces size={18}/><span>Hard</span></a><a className={mode==='invis'?'on':''} onClick={()=>setMode('invis')}><FileArchive size={18}/><span>Invis</span></a><a className={mode==='china'?'on':''} onClick={()=>setMode('china')}><Code2 size={18}/><span>China</span></a></div></nav></main>
}
