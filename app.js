'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const collections=[
{name:'Essential',price:260,shades:{Jet:['181312','312624'],Sable:['302019','5b3e31'],Espresso:['4a2d21','947155'],Mocha:['79523a','a67a56'],Biscuit:['b6976c','e0c49b'],Frost:['e1d4bc','f8efe2']}},
{name:'Dimension',price:280,shades:{Slavic:['9c7d52','e3cda9'],Nordics:['b8a48c','f4e9d8'],Oats:['a88d6b','dac5a5'],Walnuts:['513529','a47e59'],Cinnamons:['713e27','c58b58']}}
];
const canvas=$('#hair'),ctx=canvas.getContext('2d',{alpha:true});
const {sin,pow}=Math;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(v)=>{v=clamp(v);return v*v*(3-2*v)};
let complete=false,active=0,chosen='Espresso';
const photo=new Image();
let sourcePixels,sourceCanvas,previousCanvas,shadeCanvas,fadeFrame=0;
const thumbCache=new Map();
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function grade(image,name,collection){
 const data=new ImageData(new Uint8ClampedArray(image.data),image.width,image.height);
 const px=data.data;
 if(name==='Espresso')return data;
 const colors=collection.shades[name].map(hex=>hex.match(/../g).map(c=>parseInt(c,16)));
 const lut=new Uint8ClampedArray(768);
 for(let v=0;v<256;v++){
  for(let c=0;c<3;c++){
   const a=colors[0][c],b=colors[1][c];
   let val;
   if(v<32)val=a*pow(v/32,.72);
   else if(v<86)val=a+(b-a)*ease((v-32)/54);
   else val=b+(255-b)*clamp((v-86)/169)*.70;
   lut[v*3+c]=val;
  }
 }
 for(let i=0;i<px.length;i+=4){
  const n=Math.round(px[i]*.2126+px[i+1]*.7152+px[i+2]*.0722)*3;
  px[i]=lut[n];px[i+1]=lut[n+1];px[i+2]=lut[n+2];
 }
 return data;
}
function recolor(immediate=false){
 if(!complete)return;
 cancelAnimationFrame(fadeFrame);
 const w=canvas.width,h=canvas.height;
 const destination=shadeCanvas.getContext('2d');
 destination.putImageData(grade(sourcePixels,chosen,collections[active]),0,0);
 if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches){
  ctx.clearRect(0,0,w,h);ctx.drawImage(shadeCanvas,0,0);return;
 }
 const previous=previousCanvas.getContext('2d');previous.clearRect(0,0,w,h);previous.drawImage(canvas,0,0);
 const start=performance.now();
 function blend(now){
  const f=ease((now-start)/580);
  ctx.clearRect(0,0,w,h);
  ctx.globalAlpha=1-f;ctx.drawImage(previousCanvas,0,0);
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=f;ctx.drawImage(shadeCanvas,0,0);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  if(f<1)fadeFrame=requestAnimationFrame(blend);
 }
 fadeFrame=requestAnimationFrame(blend);
}
function refreshSamples(){
 if(!complete)return;
 const collection=collections[active];
 for(const el of all('.swatch')){
  const name=el.title;
  if(!thumbCache.has(name)){
   const thumb=makeCanvas(100,160),tc=thumb.getContext('2d',{willReadFrequently:true});
   const w=photo.naturalWidth,h=photo.naturalHeight;
   tc.drawImage(photo,w*.46,h*.095,w*.20,h*.23,0,0,100,160);
   tc.putImageData(grade(tc.getImageData(0,0,100,160),name,collection),0,0);
   thumbCache.set(name,thumb.toDataURL('image/png'));
  }
  el.style.setProperty('--hair-sample','url("'+thumbCache.get(name)+'")');
  el.classList.add('has-photo');
 }
}

function renderCollectionPreviews(){
  const targetIds=['#essential-preview','#dimension-preview'];
  collections.forEach((collection,i)=>{
    const target=$(targetIds[i]);target.replaceChildren();
    for(const [name,[a,b]] of Object.entries(collection.shades)){
      const sample=document.createElement('span');
      sample.style.backgroundImage='linear-gradient(90deg,#'+a+',#'+b+',#'+a+')';
      if(complete){
        const thumb=makeCanvas(110,260),tc=thumb.getContext('2d',{willReadFrequently:true});
        tc.drawImage(photo,photo.naturalWidth*.46,photo.naturalHeight*.095,photo.naturalWidth*.20,photo.naturalHeight*.23,0,0,110,260);
        tc.putImageData(grade(tc.getImageData(0,0,110,260),name,collection),0,0);
        sample.style.backgroundImage='url("'+thumb.toDataURL('image/webp',.9)+'")';
      }
      target.append(sample);
    }
  });
}

photo.onload=()=>{
 canvas.width=photo.naturalWidth;canvas.height=photo.naturalHeight;
 sourceCanvas=makeCanvas(canvas.width,canvas.height);
 shadeCanvas=makeCanvas(canvas.width,canvas.height);
 previousCanvas=makeCanvas(canvas.width,canvas.height);
 const sc=sourceCanvas.getContext('2d',{willReadFrequently:true});
 sc.drawImage(photo,0,0);
 sourcePixels=sc.getImageData(0,0,canvas.width,canvas.height);
 complete=true;recolor(true);refreshSamples();canvas.classList.add('ready');$('.fallback-hair').classList.add('hidden');renderCollectionPreviews();
};
photo.src='assets/bloome-espresso.webp';
function pick(name){
 chosen=name;
 all('.swatch').forEach(el=>el.setAttribute('aria-pressed',el.title===chosen));
 $('.selection output').textContent=chosen;$('.price').textContent=collections[active].price+' €';
 recolor()
}
function switchCollection(i){
 active=i;all('.tabs button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
 const shadeList=collections[i].shades;$('.swatches').replaceChildren();
 for(const [name,[a,b]] of Object.entries(shadeList)){
  const el=document.createElement('button');el.className='swatch';el.title=name;el.setAttribute('aria-label',name);el.style.setProperty('--a','#'+a);el.style.setProperty('--b','#'+b);el.addEventListener('click',()=>pick(name));$('.swatches').append(el);
 }
 pick(chosen in shadeList?chosen:Object.keys(shadeList)[i?0:2]);refreshSamples()
}
collections.forEach((collection,i)=>{const el=document.createElement('button');el.textContent=collection.name;el.addEventListener('click',()=>switchCollection(i));$('.tabs').append(el)});
switchCollection(0);renderCollectionPreviews();
const stage=$('.stage'),journey=$('.journey'),shades=$('.shades'),cue=$('#scrollcue'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let target=0,current=0,last=-1,framePending=false;
const introStart=performance.now(), introDuration=1000;
// Individual word masks are made from BLOOMÉ's own copy, not an external motion library.
const displayHeadings=all('.chapter h1,.chapter h2,.shades h2');
for(const heading of displayHeadings){
 const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){
  if(!node.nodeValue.trim())continue;
  const frag=document.createDocumentFragment();
  for(const part of node.nodeValue.split(/(\s+)/)){
   if(!part)continue;
   if(/^\s+$/.test(part)){frag.append(document.createTextNode(part));continue}
   const mask=document.createElement('span'),body=document.createElement('span');
   mask.className='word-mask';body.className='word-body';body.textContent=part;mask.append(body);frag.append(mask)
  }
  node.replaceWith(frag);
 }
}
function revealWords(el,entry,exit=0){
 const words=Array.from(el.querySelectorAll('.word-body'));
 const stagger=words.length>1?.26/(words.length-1):0;
 words.forEach((word,index)=>{
  const progress=reduce.matches?1:ease((entry-index*stagger)/(.74));
  const leave=reduce.matches?0:ease(clamp(exit*1.12-index*.018));
  word.style.setProperty('--lift',((1-progress)*102-leave*48)+'%');
  word.style.setProperty('--word-alpha',String(progress*(1-leave*.65)));
 })
}
const dist=()=>Math.max(1,journey.offsetHeight-stage.offsetHeight);
const setTarget=()=>{target=clamp(scrollY/dist());if(!framePending){framePending=true;requestAnimationFrame(tick)}};
function showChapter(el,a,shift){
 el.style.opacity=String(a);el.style.transform='translate3d(0,calc(-50% + '+(reduce.matches?0:shift)+'px),0)';el.setAttribute('aria-hidden',a<.015?'true':'false')
}
function render(t){
 const introExit=ease((t-.05)/.19);
 const intro=1-introExit;
 const introEntry=reduce.matches?1:clamp((performance.now()-introStart)/introDuration);
 const secondEntry=clamp((t-.15)/.15), secondExit=ease((t-.39)/.14);
 const thirdEntry=clamp((t-.43)/.16), thirdExit=ease((t-.69)/.12);
 const second=ease(secondEntry)*(1-secondExit);
 const third=ease(thirdEntry)*(1-thirdExit);
 const finish=ease((t-.77)/.19);
 showChapter($('#opening'),intro,-42*(1-intro));
 showChapter($('#second'),second,28*(1-second));
 showChapter($('#third'),third,32*(1-third));
 revealWords($('#opening'),introEntry,introExit);
 revealWords($('#second'),secondEntry,secondExit);
 revealWords($('#third'),thirdEntry,thirdExit);
 revealWords(shades,clamp((t-.77)/.19));
 shades.style.opacity=String(finish);shades.style.transform='translate3d(0,calc(-50% + '+(24*(1-finish))+'px),0)';shades.inert=finish<.8;shades.setAttribute('aria-hidden',finish<.8?'true':'false');shades.classList.toggle('ready-for-input',finish>=.8);
 cue.style.opacity=String(1-ease(t/.18));cue.style.pointerEvents=t>.16?'none':'auto';cue.tabIndex=t>.16?-1:0;
 $('.progress i').style.width=(t*100)+'%';
 const mobile=innerWidth<=760;
 // The camera glides from the roots, through the reflective midsection, to the tips.
 const scroll=reduce.matches?Math.round(t*3)/3:t;
 const zoom=1+.22*sin(scroll*Math.PI)+.08*ease((scroll-.56)/.17)-.12*ease((scroll-.77)/.23);
 const travel=scroll*53.5;
 const sweep=mobile?3.5*sin(scroll*5.4)+7*finish:5.5*sin(scroll*5.4)+8*finish;
 const transform='translate3d('+sweep+'%,'+(-travel)+'%,0) scale('+zoom+') rotate('+(-2.2*sin(scroll*Math.PI))+'deg)'; canvas.style.transform=transform;$('.fallback-hair').style.transform=transform;
}
function tick(){
 if(reduce.matches)current=target;else current+=(target-current)*.19;
 if(Math.abs(target-current)<.0003)current=target;
 const introActive=!reduce.matches&&performance.now()-introStart<introDuration+50;
 if(current!==last||introActive){render(current);last=current}
 if(current!==target||introActive)requestAnimationFrame(tick);else{render(current);framePending=false}
}
function jump(t){window.scrollTo({top:dist()*Number(t),behavior:reduce.matches?'instant':'smooth'})}
all('[data-go]').forEach(el=>el.addEventListener('click',()=>jump(el.dataset.go)));
all('[data-collection]').forEach(el=>el.addEventListener('click',()=>{switchCollection(Number(el.dataset.collection));jump(1)}));
addEventListener('scroll',setTarget,{passive:true});addEventListener('resize',()=>{last=-1;setTarget()});reduce.addEventListener('change',()=>{last=-1;setTarget()});
render(0);setTarget();
