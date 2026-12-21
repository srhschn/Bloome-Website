'use strict';
const products=[
 ['Jet','Essential',260,'#171314',0],
 ['Espresso','Essential',260,'#472e23',1],
 ['Oats','Dimension',280,'#b29b7e',2],
 ['Frost','Essential',260,'#e7d8c0',3],
 ['Sable','Essential',260,'#30201b',1],
 ['Mocha','Essential',260,'#75503d',1],
 ['Biscuit','Essential',260,'#bf9a72',2],
 ['Slavic','Dimension',280,'#b49a75',2],
 ['Nordics','Dimension',280,'#e2d4bd',3],
 ['Walnuts','Dimension',280,'#73543e',1],
 ['Cinnamons','Dimension',280,'#ad6845',2],
];
const $=s=>document.querySelector(s);
const track=$('#products'), dialog=$('#product-dialog'),prev=$('#prev'),next=$('#next');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let previousTrigger=null;
const tile=(p)=>{const [name,col,price,color,photo]=p;
 const card=document.createElement('button');card.className='product-card';card.type='button';
 card.setAttribute('aria-label',name+', '+col+', '+price+' Euro – Produktdetails');
 card.innerHTML='<div class="product-image"><div class="packshot pack-'+photo+'"><img src="assets/pack-'+photo+'.webp" alt="" width="512" height="512" loading="lazy"></div><span class="product-label">'+col+'</span></div><div class="product-info"><div><h3><span class="shade-dot" style="background:'+color+'"></span>'+name+'</h3><p>Double Tape Wefts · 100 % Echthaar</p></div><span class="product-price">'+price+' €</span></div>';
 card.addEventListener('click',()=>openProduct(p,card));return card;
};
function updateControls(){prev.disabled=track.scrollLeft<=3;next.disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-3;}
function render(filter='all'){
 track.replaceChildren(...products.filter(p=>filter==='all'||p[1]===filter).map(tile));
 track.scrollTo({left:0,behavior:'instant'});requestAnimationFrame(updateControls);
 document.querySelectorAll('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===filter)));
}
function move(direction){const card=track.firstElementChild;if(!card)return;track.scrollBy({left:direction*(card.getBoundingClientRect().width+12)*Math.max(1,Math.floor(track.clientWidth/card.getBoundingClientRect().width)-1),behavior:reduced.matches?'auto':'smooth'});}
prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
track.addEventListener('scroll',updateControls,{passive:true});addEventListener('resize',updateControls);
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>render(btn.dataset.filter)));
function openProduct([name,col,price,color,photo],trigger){
 previousTrigger=trigger;
 $('#dialog-image').src='assets/pack-'+photo+'.webp';
 $('#dialog-packshot').className='packshot pack-'+photo;
 $('#dialog-collection').textContent=col;
 $('#product-name').textContent=name;
 $('#dialog-price').textContent=price+' €';
 $('#dialog-swatch').style.background=color;
 dialog.showModal();
}
$('#close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();}});
dialog.addEventListener('close',()=>previousTrigger?.focus());
const menu=$('#menu-button'),nav=$('#navigation');
function setMenu(open){menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');nav.classList.toggle('open',open);}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false);});
render();
if('IntersectionObserver' in window&&!reduced.matches){
 document.documentElement.classList.add('js-motion');
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}},{threshold:0.06});
 document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
}
const floats=[...document.querySelectorAll('[data-float]')],section=$('.intro-section');
let scheduled=false;
function parallax(){scheduled=false;const midpoint=section.getBoundingClientRect().top+section.offsetHeight/2-innerHeight/2;for(const image of floats){const travel=reduced.matches?0:Math.max(-80,Math.min(80,midpoint*Number(image.dataset.float)));image.style.setProperty('--travel',travel+'px');}}
function onScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(parallax);}}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);reduced.addEventListener('change',onScroll);parallax();
