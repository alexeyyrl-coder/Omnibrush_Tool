// Grayscale PNG16 bypasses canvas quantization. RGB/JPEG 8-bit uses the platform decoder.
async function imageAsset(file,channel){
 if(file.size>24e6)throw Error('24 MB max')
 let bytes=new Uint8Array(await file.arrayBuffer()),d=new DataView(bytes.buffer)
 let pngFile=d.getUint32(0)===0x89504e47&&d.getUint32(4)===0x0d0a1a0a
 let w,h,raw
 function budget(){if(w<1||h<1||w*h>4194304||Math.max(w,h)>4096)throw Error('4 megapixels max · 4096 px / side')}
 if(pngFile){w=d.getUint32(16);h=d.getUint32(20);budget()}
 if(pngFile&&bytes[24]===16){
   if(bytes[25]!==0||bytes[28]||channel==='alpha')throw Error('PNG16 • grayscale, non-interlaced only')
   let parts=[],last=false
   for(let i=8;i+12<=bytes.length;){
     let len=d.getUint32(i),id=d.getUint32(i+4)
     if(i+12+len>bytes.length)throw Error('PNG length')
     let crc=-1
     for(let v of bytes.subarray(i+4,i+8+len)){crc^=v;for(let j=0;j<8;j++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1}
     if((~crc>>>0)!==d.getUint32(i+8+len))throw Error('PNG CRC')
     if(id===0x49444154)parts.push(bytes.subarray(i+8,i+8+len))
     if(id===0x49454e44){last=true;break}
     i+=12+len
   }
   if(!last)throw Error('PNG IEND')
   const reader=new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate')).getReader()
   let stride=w*2,buf=new Uint8Array((stride+1)*h),k=0
   for(;;){let {done,value}=await reader.read();if(done)break
     if(k+value.length>buf.length){reader.cancel();throw Error('PNG dimensions')}
     buf.set(value,k);k+=value.length}
   if(k!==buf.length)throw Error('PNG length')
   raw=new Uint8Array(w*h*2);k=0
   for(let y=0;y<h;y++){
     let f=buf[k++];if(f>4)throw Error('PNG filter')
     for(let x=0;x<stride;x++){
       let i=y*stride+x,a=x>=2?raw[i-2]:0,b=y?raw[i-stride]:0,c=y&&x>=2?raw[i-stride-2]:0
       let p=a+b-c,A=Math.abs(p-a),B=Math.abs(p-b),C=Math.abs(p-c)
       raw[i]=buf[k++]+(f===0?0:f===1?a:f===2?b:f===3?(a+b)>>1:A<=B&&A<=C?a:B<=C?b:c)
     }
   }
 }else{
   if(!pngFile&&d.getUint16(0)!==0xffd8)throw Error('PNG / JPEG only')
   let img=await createImageBitmap(file);w=img.width;h=img.height;budget()
   let c=document.createElement('canvas');c.width=w;c.height=h
   let ctx=c.getContext('2d');ctx.drawImage(img,0,0);img.close()
   let data=ctx.getImageData(0,0,w,h).data
   raw=new Uint8Array(w*h*2)
   for(let i=0;i<data.length;i+=4){
     let v=channel==='alpha'?data[i+3]:Math.round((.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])*data[i+3]/255)
     raw[i/2]=raw[i/2+1]=v
   }
 }
 let str='';for(let i=0;i<raw.length;i+=24000)str+=String.fromCharCode(...raw.subarray(i,i+24000))
 return {w,h,data:btoa(str)}
}

// ZIP store, UTF-8 filenames, little endian. Files stay local.
async function bundle(entries){
 let blocks=[],central=[],offset=0,length=0
 const header=(n,sig)=>{let b=new DataView(new ArrayBuffer(n));b.setUint32(0,sig,true);return b}
 for(let [name,file] of entries){
  let bytes=new Uint8Array(await file.arrayBuffer()),key=new TextEncoder().encode(name),crc=-1
  for(let v of bytes){crc^=v;for(let j=0;j<8;j++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1}
  let local=header(30,0x04034b50),index=header(46,0x02014b50)
  local.setUint16(4,20,true);local.setUint16(6,2048,true);local.setUint16(12,33,true)
  local.setUint32(14,~crc,true);local.setUint32(18,bytes.length,true);local.setUint32(22,bytes.length,true);local.setUint16(26,key.length,true)
  index.setUint16(4,20,true);new Uint8Array(index.buffer).set(new Uint8Array(local.buffer,4),6);index.setUint32(42,offset,true)
  central.push(index,key);blocks.push(local,key,file);offset+=30+key.length+file.size;length+=46+key.length
 }
 let end=header(22,0x06054b50)
 end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true);end.setUint32(12,length,true);end.setUint32(16,offset,true)
 return new Blob([...blocks,...central,end],{type:'application/zip'})
}
