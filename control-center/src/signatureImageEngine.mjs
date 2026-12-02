// Pure image analysis and layout; browser rendering is deliberately separate.
export const SIGNATURE_DEFAULTS = Object.freeze({ ratio: 0.55, gap: 8, bottomOffset: 0, cap: "black", capColor: null, liquidColor: null, color: null, showName: true });
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const finite = (n, fallback) => Number.isFinite(n) ? n : fallback;

export function analyzeSignaturePixels(data, width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || data.length !== width * height * 4) throw new Error("Invalid image pixels.");
  let left = width, top = height, right = -1, bottom = -1, count = 0;
  const bins = new Map();
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    const a = data[i+3];
    if (a < 32) continue;
    left = Math.min(left,x); right = Math.max(right,x); top = Math.min(top,y); bottom = Math.max(bottom,y); count++;
    if (a < 210) continue;
    const r = data[i], g = data[i+1], b = data[i+2], hi = Math.max(r,g,b), lo = Math.min(r,g,b);
    const chroma = hi-lo;
    if (hi < 35 || lo > 225 || chroma < 22) continue;
    const key = [r,g,b].map(v => Math.floor(v/32)).join(",");
    const bin = bins.get(key) || {r:0,g:0,b:0,n:0,score:0};
    bin.r+=r; bin.g+=g; bin.b+=b; bin.n++; bin.score+=0.5+chroma/255;
    bins.set(key,bin);
  }
  if (!count) throw new Error("Image is empty.");
  if (count / (width*height) > 0.96) throw new Error("Transparent product image required; remove background first.");
  const best = [...bins.values()].sort((a,b)=>b.score-a.score)[0];
  let color = "#232328";
  if (best && best.n >= count*0.015) {
    const rgb = [best.r,best.g,best.b].map(v=>v/best.n);
    const scale = Math.min(1, 135/Math.max(...rgb));
    color = "#" + rgb.map(v=>Math.round(v*scale).toString(16).padStart(2,"0")).join("");
  }
  return {bounds:{x:left,y:top,width:right-left+1,height:bottom-top+1},color};
}

export function signatureLayout(bounds, width, height, aspect, settings = {}) {
  const b = bounds;
  if (![b.x,b.y,b.width,b.height,width,height,aspect].every(Number.isFinite) || b.width<=0 || b.height<=0 || aspect<=0 || b.x<0 || b.y<0 || b.x+b.width>width || b.y+b.height>height) throw new Error("Invalid signature geometry.");
  const ratio = clamp(finite(settings.ratio,SIGNATURE_DEFAULTS.ratio),0.35,0.70);
  const gap = clamp(finite(settings.gap,SIGNATURE_DEFAULTS.gap),2,24)*width/600;
  const offset = clamp(finite(settings.bottomOffset,0),-24,24)*height/600;
  const x = b.x+b.width+gap;
  const baseline = clamp(b.y+b.height+offset,0,height);
  const requestedHeight = b.height*ratio;
  const availableWidth = width-x-2*width/600;
  const sampleHeight = Math.min(requestedHeight,availableWidth/aspect,baseline);
  if (sampleHeight < b.height*0.25) throw new Error("Insufficient space to place decant without moving original; review source padding.");
  return {original:{x:0,y:0,width,height},decant:{x,y:baseline-sampleHeight,width:sampleHeight*aspect,height:sampleHeight},reduced:sampleHeight < requestedHeight-0.01};
}

// Calibrated against the approved master: cap ends at ~33.5%, liquid
// begins at ~38% and ends at ~91%. Preserve glass edges and clear base.
const rgbHex = value => /^#[0-9a-f]{6}$/i.test(value||"") ? [1,3,5].map(i=>parseInt(value.slice(i,i+2),16)) : null;
const smooth = (a,b,v) => {const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
export function recolorDecantPixels(data,width,height,settings={}){
  const cap=rgbHex(settings.capColor),liquid=rgbHex(settings.liquidColor);
  if(!cap&&!liquid)return data;
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=(y*width+x)*4;if(data[i+3]<16)continue;
    const u=(x+.5)/width,v=(y+.5)/height;
    const r=data[i],g=data[i+1],b=data[i+2],lum=.2126*r+.7152*g+.0722*b;
    let target=null,weight=0,delta=0;
    if(cap&&v<.337){
      target=cap;weight=(1-smooth(.326,.337,v))*smooth(.01,.035,u)*(1-smooth(.965,.99,u));
      // Keep deep shadows and bright specular highlights from the photograph.
      delta=lum-22;
    }else if(liquid&&v>.375&&v<.917){
      target=liquid;
      const gold=smooth(8,55,r-b)*smooth(-8,25,g-b)*smooth(-12,18,r-g);
      weight=gold*smooth(.375,.395,v)*(1-smooth(.895,.917,v))*smooth(.035,.105,u)*(1-smooth(.895,.965,u));
      delta=lum-195;
    }
    if(!target||weight<=0)continue;
    for(let k=0;k<3;k++){
      const mapped=clamp(target[k]+delta*(delta>0?(255-target[k])/Math.max(1,255-(target===cap?22:195)):target[k]/(target===cap?22:195)),0,255);
      data[i+k]=Math.round(data[i+k]*(1-weight)+mapped*weight);
    }
  }
  return data;
}

function loadImage(source) {
  return new Promise((resolve,reject)=>{
    const img = new Image();
    img.onload=()=>resolve(img);
    img.onerror=()=>reject(new Error("Could not load signature image asset."));
    img.src=source;
  });
}
function toBlob(canvas,type,quality) {
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Image export failed.")),type,quality));
}
function canvasOf(width,height) {
  const canvas=document.createElement("canvas"); canvas.width=width; canvas.height=height;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  if(!ctx) throw new Error("Canvas unavailable.");
  return {canvas,ctx};
}
function fitText(ctx, text, width, initial) {
  let size=initial;
  while(size>5) {ctx.font="600 "+size+"px Georgia, serif"; if(ctx.measureText(text).width<=width) break; size--;}
  return size;
}

// The supplied template is a transparent, approved photograph with a blank label
// area. Label coordinates are normalized against the actual template dimensions.
export async function renderSignatureImage({source,template,name="",settings={},labelRect,hd=false}) {
  if(!labelRect || ![labelRect.x,labelRect.y,labelRect.width,labelRect.height].every(Number.isFinite) || labelRect.x<0 || labelRect.y<0 || labelRect.width<=0 || labelRect.height<=0 || labelRect.x+labelRect.width>1 || labelRect.y+labelRect.height>1) throw new Error("Valid template label bounds required.");
  const [original,decant]=await Promise.all([loadImage(source),loadImage(template)]);
  const width=original.naturalWidth,height=original.naturalHeight;
  const edge=hd?1200:600;
  if(width!==edge || height!==edge) throw new Error("Use normalized "+edge+" × "+edge+" original.");
  const {canvas,ctx}=canvasOf(width,height);
  ctx.drawImage(original,0,0);
  const analysis=analyzeSignaturePixels(ctx.getImageData(0,0,width,height).data,width,height);
  const layout=signatureLayout(analysis.bounds,width,height,decant.naturalWidth/decant.naturalHeight,settings);
  const {canvas:sample,ctx:sc}=canvasOf(decant.naturalWidth*(hd?2:1),decant.naturalHeight*(hd?2:1));
  sc.drawImage(decant,0,0,sample.width,sample.height);
  if(rgbHex(settings.capColor)||rgbHex(settings.liquidColor)){
    const pixels=sc.getImageData(0,0,sample.width,sample.height);
    recolorDecantPixels(pixels.data,sample.width,sample.height,settings);
    sc.putImageData(pixels,0,0);
  }
  const r={x:labelRect.x*sample.width,y:labelRect.y*sample.height,w:labelRect.width*sample.width,h:labelRect.height*sample.height};
  const color=/^#[0-9a-f]{6}$/i.test(settings.color||"")?settings.color:analysis.color;
  const radius=Math.min(r.w*0.10,r.h*0.06);
  sc.save();
  sc.beginPath();
  sc.roundRect(r.x,r.y,r.w,r.h,radius);
  sc.clip();
  sc.fillStyle=color; sc.fillRect(r.x,r.y,r.w,r.h);
  const reflection=sc.createLinearGradient(r.x,0,r.x+r.w,0);
  reflection.addColorStop(0,"rgba(0,0,0,0.30)");
  reflection.addColorStop(0.18,"rgba(255,255,255,0.11)");
  reflection.addColorStop(0.43,"rgba(255,255,255,0.025)");
  reflection.addColorStop(0.76,"rgba(0,0,0,0.04)");
  reflection.addColorStop(1,"rgba(0,0,0,0.28)");
  sc.fillStyle=reflection;sc.fillRect(r.x,r.y,r.w,r.h);
  sc.restore();
  sc.beginPath();sc.roundRect(r.x+1,r.y+1,r.w-2,r.h-2,radius);
  sc.strokeStyle="#d4b477";sc.lineWidth=Math.max(1,r.w*0.012);sc.stroke();
  const showName=settings.showName!==false && Boolean(name.trim());
  sc.textAlign="center";
  sc.textBaseline="middle";
  sc.fillStyle="#f2d18a";
  const brandSize=fitText(sc,"PLAYNICE",r.w*0.90,Math.floor(r.w*0.24));
  sc.font="600 "+brandSize+"px Georgia, serif";
  sc.fillText("PLAYNICE",r.x+r.w/2,r.y+r.h*(showName?0.32:0.50),r.w*0.90);
  if(showName){
    const words=name.trim().slice(0,90).split(/\s+/);
    let lines=[words.join(" ")];
    sc.font="600 "+Math.floor(r.w*0.17)+"px Georgia, serif";
    if(words.length>1 && sc.measureText(lines[0]).width>r.w*0.88){
      let best=Infinity;
      for(let i=1;i<words.length;i++){
        const a=words.slice(0,i).join(" "),b=words.slice(i).join(" ");
        const score=Math.max(sc.measureText(a).width,sc.measureText(b).width);
        if(score<best){best=score;lines=[a,b];}
      }
    }
    const font=Math.min(...lines.map(line=>fitText(sc,line,r.w*0.88,Math.floor(r.w*0.17))));
    sc.font="600 "+font+"px Georgia, serif";
    sc.fillStyle="#fff3d7";
    lines.forEach((line,i)=>sc.fillText(line,r.x+r.w/2,r.y+r.h*0.72+(i-(lines.length-1)/2)*font*1.2,r.w*0.88));
  }
  const d=layout.decant;
  ctx.drawImage(sample,d.x,d.y,d.width,d.height);
  if(hd){const blob=await encodeSignatureWebp(canvas,200000,[0.94,0.92,0.88,0.84,0.80,0.76,0.72]);return {blob,analysis,layout,color};}
  const blob=await encodeSignatureWebp(canvas,500000,[0.92,0.86,0.8,0.74,0.68,0.6]);
  const {canvas:thumb,ctx:tc}=canvasOf(320,320);
  tc.imageSmoothingEnabled=true;
  tc.imageSmoothingQuality="high";
  tc.drawImage(canvas,0,0,320,320);
  const thumbnail=await encodeSignatureWebp(thumb,30000,[0.86,0.8,0.74,0.68,0.62,0.56,0.5,0.42,0.34,0.25]);
  return {blob,thumbnail,analysis,layout,color};
}

async function encodeSignatureWebp(canvas,maxBytes,qualities) {
  for(const quality of qualities){
    const blob=await toBlob(canvas,"image/webp",quality);
    if(blob.type!=="image/webp") throw new Error("WebP export unavailable.");
    if(blob.size<=maxBytes)return blob;
  }
  throw new Error("Signature "+canvas.width+"px image exceeds "+Math.round(maxBytes/1000)+" KB budget. Review source image.");
}
