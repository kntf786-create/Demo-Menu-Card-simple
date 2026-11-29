/* ===== MENU DATA: images aur sections yahan se change karein ===== */
const D={
  "home": "images/home.jpg",
  "pills": [
    [
      42.32,
      "starters"
    ],
    [
      54.23,
      "main"
    ],
    [
      66.19,
      "desserts"
    ],
    [
      78.1,
      "refreshments"
    ]
  ],
  "sections": {
    "starters": {
      "name": "Starters",
      "pages": [
        "images/starters-1.jpg",
        "images/starters-2.jpg",
        "images/starters-3.jpg"
      ]
    },
    "main": {
      "name": "Main Course",
      "pages": [
        "images/main-1.jpg",
        "images/main-2.jpg",
        "images/main-3.jpg"
      ]
    },
    "desserts": {
      "name": "Desserts",
      "pages": [
        "images/desserts-1.jpg",
        "images/desserts-2.jpg",
        "images/desserts-3.jpg"
      ]
    },
    "refreshments": {
      "name": "Refreshments",
      "pages": [
        "images/refreshments-1.jpg",
        "images/refreshments-2.jpg",
        "images/refreshments-3.jpg"
      ]
    }
  }
};
const $=id=>document.getElementById(id);
const home=$('home'),book=$('book'),hs=$('hs'),bs=$('bs');
const R=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
const DUR=R?300:1500;
function size(){
  const W=innerWidth,H=innerHeight;
  const hh=H;
  let w=Math.min(W,hh*9/16);
  document.documentElement.style.setProperty('--w',w+'px');
  document.documentElement.style.setProperty('--h',(w*16/9)+'px');
}
addEventListener('resize',size);
hs.style.backgroundImage='url('+D.home+')';
const pos=D.pills;
pos.forEach(([top,k])=>{
  const b=document.createElement('button');b.className='pill';b.style.top=top+'%';
  b.setAttribute('aria-label',D.sections[k].name);b.onclick=()=>openSec(k);hs.appendChild(b);
});
let leaves=[],n=0,idx=0,locked=false,sec=null;
function openSec(k){
  sec=D.sections[k];n=sec.pages.length;idx=0;locked=false;
  bs.querySelectorAll('.leaf').forEach(x=>x.remove());leaves=sec.pages.map((src,i)=>{
    const l=document.createElement('div');l.className='leaf';l.style.zIndex=n-i;
    l.innerHTML='<div class="face front"><img alt="'+sec.name+' page '+(i+1)+'"><div class="shade"></div></div><div class="face back"><img alt=""><div class="shade"></div></div>';
    l.querySelectorAll('img').forEach(im=>im.src=src);
    bs.appendChild(l);return l;
  });
    home.classList.remove('on');book.classList.add('on');size();ui();
}
function ui(){}
function dur(l,ms){l.style.transitionDuration=ms+'ms'}
function next(){
  if(locked||idx>=n-1)return;locked=true;
  const l=leaves[idx];l.style.zIndex=n+idx;dur(l,DUR);l.style.setProperty('--p',1);
  idx++;ui();setTimeout(()=>locked=false,DUR);
}
function prev(){
  if(locked||idx<=0)return;locked=true;
  const i=idx-1,l=leaves[i];l.style.zIndex=n+i;dur(l,DUR);l.style.setProperty('--p',0);
  idx--;ui();setTimeout(()=>{l.style.zIndex=n-i;locked=false},DUR);
}
$('bExit').onclick=()=>{book.classList.remove('on');home.classList.add('on');size()};
addEventListener('keydown',e=>{if(!book.classList.contains('on'))return;
  if(e.key==='ArrowRight')next();else if(e.key==='ArrowLeft')prev();else if(e.key==='Escape')$('bExit').click()});
// swipe / drag
let g=null;
bs.addEventListener('pointerdown',e=>{if(locked||e.target.closest('#bExit'))return;g={x:e.clientX,t:performance.now(),d:null,p:0};bs.setPointerCapture(e.pointerId)});
bs.addEventListener('pointermove',e=>{
  if(!g)return;const dx=e.clientX-g.x,W=bs.clientWidth*.9;
  if(!g.d){
    if(Math.abs(dx)<8)return;
    if(dx<0&&idx<n-1)g.d={i:idx,dir:1};else if(dx>0&&idx>0)g.d={i:idx-1,dir:-1};else{g=null;return}
    g.l=leaves[g.d.i];g.l.classList.add('drag');g.l.style.zIndex=n+g.d.i;
  }
  g.p=g.d.dir===1?Math.min(1,Math.max(0,-dx/W)):1-Math.min(1,Math.max(0,dx/W));
  g.l.style.setProperty('--p',g.p);g.dx=dx;
});
function end(e){
  if(!g)return;const s=g;g=null;if(!s.d)return;
  const v=(e.clientX-s.x)/Math.max(1,performance.now()-s.t),{i,dir}=s.d,l=s.l;
  const fwd=dir===1;
  const commit=fwd?(s.p>.25||v<-.5):(s.p<.75||v>.5);
  const target=fwd?(commit?1:0):(commit?0:1);
  l.classList.remove('drag');locked=true;
  const ms=Math.max(350,Math.abs(target-s.p)*DUR);
  dur(l,ms);void l.offsetWidth;l.style.setProperty('--p',target);
  if(commit){idx+=fwd?1:-1;ui()}
  setTimeout(()=>{
    l.style.zIndex=target===1?n+i:n-i;locked=false;
  },ms);
}
bs.addEventListener('pointerup',end);bs.addEventListener('pointercancel',end);
size();
