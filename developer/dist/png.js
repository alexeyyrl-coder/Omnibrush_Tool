async function png(a, n, bits, inv) {
  const u = (v) => new Uint8Array([v >>> 24, v >>> 16, v >>> 8, v]);
  function chunk(name, data) {
    let b = new Uint8Array(data.length + 4);
    b.set(new TextEncoder().encode(name));
    b.set(data, 4);
    let c = -1;
    for (let v of b) {
      c ^= v;
      for (let j = 0; j < 8; j++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
    }
    return new Blob([u(data.length), b, u(~c)]);
  }
  let raw = new Uint8Array(n * (1 + (n * bits) / 8)),
    j = 0,
    m = bits === 16 ? 65535 : 255;
  for (let i = 0; i < a.length; i++) {
    if (i % n === 0) j++;
    let v = Math.round(a[i] * m);
    if (inv) v = m - v;
    if (bits === 16) raw[j++] = v >>> 8;
    raw[j++] = v;
  }
  let compressed = await new Response(
    new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate")),
  ).arrayBuffer();
  return new Blob(
    [
      new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk("IHDR", new Uint8Array([...u(n), ...u(n), bits, 0, 0, 0, 0])),
      chunk("IDAT", new Uint8Array(compressed)),
      chunk("IEND", []),
    ],
    { type: "image/png" },
  );
}

function tiff(a,n,invert){
 const offset=134, buf=new ArrayBuffer(offset+2*n*n),d=new DataView(buf)
 const short=(i,x)=>d.setUint16(i,x,true),long=(i,x)=>d.setUint32(i,x,true)
 short(0,0x4949);short(2,42);long(4,8);short(8,10)
 ;[[256,4,n],[257,4,n],[258,3,16],[259,3,1],[262,3,1],[273,4,offset],[277,3,1],[278,4,n],[279,4,n*n*2],[339,3,1]].forEach(([tag,type,v],i)=>{
 let k=10+i*12;short(k,tag);short(k+2,type);long(k+4,1);long(k+8,v)})
 for(let i=0;i<a.length;i++){let x=Math.round(65535*a[i]);short(offset+2*i,invert?65535-x:x)}
 return new Blob([buf],{type:'image/tiff'})
}
