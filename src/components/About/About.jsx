"use client";

import { useEffect, useRef } from "react";
import styles from "./About.module.css";

const pageMarkup = String.raw`
<a class="skip" href="#about-story">Skip to content</a>
<header class="nav">
 <a class="mark" href="/" aria-label="Xenia home">X<span>27</span></a>
 <button class="menu-button" id="menuToggle" aria-label="Open menu" aria-expanded="false" aria-controls="siteMenu"><i></i><i></i></button>
</header>
<nav class="menu" id="siteMenu" aria-label="Main navigation" aria-hidden="true">
 <div class="menu-brand"><strong>X<span style="color:var(--pink)">27</span></strong></div>
 <button class="menu-close" id="menuClose" aria-label="Close menu">×</button>
 <div class="menu-links">
  <a href="/">Home</a><a href="/about" aria-current="page">About Us</a><a href="/contact">Contact Us</a>
  <button class="motion" id="motion"></button>
 </div>
</nav>

<main id="about-story">
 <div class="story-scroll" id="storyScroll">
  <div class="story-viewport" id="storyViewport">
   <div class="story-track" id="storyTrack">
    <section class="panel" id="panel-opening" aria-labelledby="opening-title">
     <div class="mobile-route" aria-hidden="true"></div>
     <div class="panel-content">
      <div class="kicker">PICT CSI × Xenia '27 · 01 / 06</div>
      <h1 id="opening-title">Welcome<br>to <span>Xenia.</span></h1>
      <p>A city of ideas, innovation and competition. Follow the route and discover the people and community behind Xenia.</p>
      <div class="scroll-cue" id="cue"><b aria-hidden="true">→</b> Scroll sideways to explore</div>
     </div>
</section>

    <section class="panel" id="panel-xenia" aria-labelledby="xenia-title">
     <div class="mobile-route" aria-hidden="true"></div>
     <div class="panel-content">
      <div class="kicker">The flagship event · 02 / 06</div>
      <h2 id="xenia-title">What is<br><span>Xenia?</span></h2>
      <p>Xenia is PICT CSI’s annual technical fest, open to other colleges, mixing technical and non-technical events. It brings bright minds together to compete, learn and connect.</p>
      <div class="chips" role="group" aria-label="Highlight a side of Xenia"><button data-m="0" aria-pressed="true">Everything</button><button data-m="1" aria-pressed="false">Technical</button><button data-m="2" aria-pressed="false">Non-technical</button></div>
     </div>
     <div class="panel-photo" role="img" aria-label="Abstract Xenia event artwork placeholder; replace with an original wide event photograph"><b class="tint"></b><b class="tint"></b><i class="wipe"></i></div>
    </section>

    <section class="panel" id="panel-pict-csi" aria-labelledby="pict-title">
     <div class="mobile-route" aria-hidden="true"></div>
     <div class="panel-content">
      <div class="kicker">The organisation · 03 / 06</div>
      <h2 id="pict-title">Meet<br><span>PICT CSI</span></h2>
      <p>PICT CSI Student Branch (PCSB) was established in 2016 under the Computer Society of India. We help students research, share knowledge, sharpen their skills and step into the IT community.</p>
      <div class="fact-row">
       <div class="fact"><strong data-n="2016">2016</strong><span>Year established</span></div>
       <div class="fact"><strong data-n="147">147</strong><span>First-year members</span></div>
       <div class="fact"><strong>PCSB</strong><span>Student community</span></div>
      </div>
     </div>
     <div class="panel-photo" role="img" aria-label="Placeholder for an original PICT CSI group photograph"><i class="wipe"></i></div>
    </section>

    <section class="panel" id="panel-editions" aria-labelledby="editions-title">
     <div class="mobile-route" aria-hidden="true"></div>
     <div class="panel-content">
      <div class="kicker">The journey so far · 04 / 06</div>
      <h2 id="editions-title">Past<br><span>editions.</span></h2>
      <p>Every edition adds another chapter to the Xenia story. Tap a photo to open it, then flip through the years.</p>
     </div>
     <div class="edition-grid" aria-label="Past editions photo placeholders">
      <button class="edition-tile"><span>Edition archive</span></button>
      <button class="edition-tile"><span>Event moments</span></button>
      <button class="edition-tile"><span>On stage</span></button>
      <button class="edition-tile"><span>In action</span></button>
      <button class="edition-tile"><span>Community</span></button>
     </div>
    </section>

    <section class="panel" id="panel-team" aria-labelledby="team-title">
     <div class="mobile-route" aria-hidden="true"></div>
     <div class="panel-content">
      <div class="kicker">The people behind it · 05 / 06</div>
      <h2 id="team-title">Meet<br><span>the team.</span></h2>
      <p>Xenia is brought together by the people who plan, build and run the experience. Flip a card to meet them.</p>
     </div>
     <div class="crew"><button class="card" style="--i:0" aria-pressed="false"><span>Core committee</span><span>Name coming soon</span></button><button class="card" style="--i:1" aria-pressed="false"><span>Core committee</span><span>Name coming soon</span></button><button class="card" style="--i:2" aria-pressed="false"><span>Core committee</span><span>Name coming soon</span></button><button class="card" style="--i:3" aria-pressed="false"><span>Faculty coordinator</span><span>Name coming soon</span></button></div>
    </section>

    <section class="panel" id="panel-next" aria-labelledby="next-title">
     <div class="mobile-route" aria-hidden="true"></div>
     <div class="panel-content">
      <div class="kicker">Your next move · 06 / 06</div>
      <h2 id="next-title">Pick your<br><span>event.</span></h2>
      <p>Your story in Xenia starts with a choice. Find your event and reach its coordinator.</p>
      <a class="cta-link" href="/contact">Contact Us</a>
     </div>
     <footer class="footer">
 <span>© PICT CSI Student Branch · Pune Institute of Computer Technology</span>
 <span><a href="/">Home</a> · <a href="/about">About Us</a> · <a href="/contact">Contact Us</a></span>
</footer>
    </section>
   </div>

   <div class="route-ui" aria-label="About Us story navigation">
    <svg class="route-svg" viewBox="0 0 1000 55" preserveAspectRatio="none" aria-hidden="true">
     <path class="route-base" d="M8 26.5 H992"/>
     <path class="route-progress" id="routeProgress" d="M8 26.5 H992"/>
    </svg>
    <div class="route-stops">
     <button class="route-stop" data-panel="0" aria-label="Go to Opening" aria-current="step"><span>01 · Opening</span></button>
     <button class="route-stop" data-panel="1" aria-label="Go to What is Xenia"><span>02 · Xenia</span></button>
     <button class="route-stop" data-panel="2" aria-label="Go to PICT CSI"><span>03 · PICT CSI</span></button>
     <button class="route-stop" data-panel="3" aria-label="Go to Past editions"><span>04 · Editions</span></button>
     <button class="route-stop" data-panel="4" aria-label="Go to The team"><span>05 · Team</span></button>
     <button class="route-stop" data-panel="5" aria-label="Go to Next stop"><span>06 · Next stop</span></button>
    </div>
    <i class="you" id="you" aria-hidden="true"></i><div class="route-meta" id="meta" role="status"></div>
   </div>
  </div>
 </div>
</main>
<div class="glow" id="glow"></div>
<dialog id="box" aria-label="Past editions photo"><div class="shot" id="shot"></div><p>Photo and year coming soon</p><div class="chips" style="justify-content:center"><button data-s="-1">Previous</button><button data-s="1">Next</button><button data-s="0">Close</button></div></dialog>


<!-- Neon heist cursor (delete this block to remove) -->
<style>
.hud-on,.hud-on *{cursor:none!important}
#hud{position:fixed;inset:0;pointer-events:none;z-index:2147483647;display:none}
.hud-on #hud{display:block}
#hud i,#hud div{position:absolute;box-sizing:border-box}
#hud .dot{width:6px;height:6px;margin:-3px;border-radius:50%;background:#fff;box-shadow:0 0 8px 2px #FF5CA8}
#hud .ring{width:0;height:0}
#hud .spin{width:36px;height:36px;left:-18px;top:-18px;border-radius:50%;background:conic-gradient(#FF5CA8 0 70deg,#0000 0 120deg,#A874FF 0 190deg,#0000 0 240deg,#4D6BFF 0 310deg,#0000 0);-webkit-mask:radial-gradient(farthest-side,#0000 calc(100% - 2px),#000 0);mask:radial-gradient(farthest-side,#0000 calc(100% - 2px),#000 0);animation:hudspin 3s linear infinite}
#hud .box{width:44px;height:44px;left:-22px;top:-22px;opacity:0;transform:scale(1.6) rotate(45deg);transition:.2s;--c:linear-gradient(#7CFF4F,#7CFF4F);background:var(--c) 0 0/12px 2px,var(--c) 0 0/2px 12px,var(--c) 100% 0/12px 2px,var(--c) 100% 0/2px 12px,var(--c) 0 100%/12px 2px,var(--c) 0 100%/2px 12px,var(--c) 100% 100%/12px 2px,var(--c) 100% 100%/2px 12px;background-repeat:no-repeat}
#hud .lock .box{opacity:1;transform:none}
#hud .lock .spin{transform:scale(.4);opacity:.4}
#hud .stars{left:-40px;top:28px;width:80px;text-align:center;font:13px/1 sans-serif;letter-spacing:2px;color:#FFF3B0;text-shadow:0 0 6px #FF5CA8;white-space:nowrap}
#hud .wave{width:40px;height:40px;margin:-20px;border:2px solid #FF5CA8;border-radius:50%;animation:hudwave .45s ease-out forwards}
@keyframes hudspin{to{rotate:360deg}}
@keyframes hudwave{from{scale:.3}to{scale:1.8;opacity:0}}
@media (prefers-reduced-motion:reduce){#hud .spin{animation:none}#hud .wave{display:none}}

/* Dark Vice City-inspired continuous background */
:root{--bg:#080611;--surface:#120b1b;--text:#fff;--muted:#d0c4d8;--active:#ffd4dc;--pink:#ff75ad;--violet:#9b72d6;--lime:#f4b7d0;--blue:#6f78d8}
html,body{background:#080611!important}
body{background:radial-gradient(ellipse at 88% 42%,rgba(101,28,77,.25),transparent 38%),radial-gradient(ellipse at 8% 75%,rgba(52,27,76,.22),transparent 42%),linear-gradient(115deg,#080611 0%,#100918 48%,#090611 100%)!important}
.story-track{background:radial-gradient(ellipse at 18% 18%,rgba(92,35,81,.22),transparent 32%),radial-gradient(ellipse at 70% 78%,rgba(65,30,83,.18),transparent 35%),linear-gradient(110deg,#080611 0%,#110a19 50%,#080611 100%)!important}
.panel,.panel:nth-child(n){background-color:transparent!important}
.panel:before{opacity:.07!important;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px)!important}
.nav{background:linear-gradient(rgba(8,6,17,.78),transparent)!important}
</style>
<div id="hud" aria-hidden="true"><div class="ring"><i class="spin"></i><i class="box"></i><div class="stars"></div></div><i class="dot"></i></div>

<style>
/* Mobile and tablet only: nothing here applies at 1024px and wider */
@media (max-width:1023px){
 .story-track{scroll-snap-type:x mandatory}
 .story-track .panel{scroll-snap-align:start;scroll-snap-stop:always}
 .story-track .panel.panel{padding:calc(88px + env(safe-area-inset-top,0px)) max(var(--gutter),env(safe-area-inset-right,0px)) calc(104px + env(safe-area-inset-bottom,0px)) max(var(--gutter),env(safe-area-inset-left,0px))!important}
 .story-track .panel-content{width:100%;flex:none}
 .story-track .panel h1,.story-track .panel h2{font-size:clamp(3.2rem,15vw,6rem);margin:16px 0}
 .nav{height:calc(72px + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px)}
 .route-ui{bottom:calc(24px + env(safe-area-inset-bottom,0px))}
 .route-ui:before{content:"";position:absolute;left:calc(-1 * var(--gutter));right:calc(-1 * var(--gutter));top:-20px;bottom:calc(-24px - env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,#080611 40%);pointer-events:none}
 .route-meta{bottom:-16px;font-size:11px}
 .you{pointer-events:none}
 .chips button{flex:1 0 auto}
 .cta-link{justify-content:center;min-height:48px}
 .footer a{display:inline-block;padding:10px 2px}
 .menu-links{height:auto;padding-bottom:calc(32px + env(safe-area-inset-bottom,0px))}
 .menu-close{top:calc(16px + env(safe-area-inset-top,0px))}
}
@media (max-width:600px){
 .story-track .cta-link{width:100%}
 .story-track .fact{flex:1 1 calc(50% - 8px);min-width:0}
}
/* Phones held sideways */
@media (max-width:1023px) and (max-height:500px){
 .story-track .panel.panel{padding-top:64px!important;padding-bottom:80px!important}
 .story-track .panel h1,.story-track .panel h2{font-size:3rem;margin:10px 0}
 .menu-brand{display:none}
 .menu-links{padding-top:72px}
}
</style>
<style>
/* Bug fixes */
.w{padding:.04em .08em .12em 0;margin:0 -.08em -.12em 0}
.menu.open{transition:opacity .35s,visibility 0s}
.story-viewport.drag .story-track{scroll-snap-type:none}
@media (max-width:380px){.edition-tile{padding:8px}.edition-tile span{font-size:14px}}
</style>


`;

export default function About() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    mount.innerHTML = pageMarkup;
    const script = document.createElement("script");
    script.textContent = String.raw`
(() => {
 const toggle = document.getElementById('menuToggle');
 const menu = document.getElementById('siteMenu');
 const close = document.getElementById('menuClose');
 const firstLink = menu.querySelector('a');
 function setMenu(open){
  menu.classList.toggle('open',open);
  menu.setAttribute('aria-hidden',String(!open));
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
  document.body.style.overflow=open?'hidden':'';
  if(open) firstLink.focus(); else toggle.focus();
 }
 toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
 close.addEventListener('click',()=>setMenu(false));
 menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.classList.contains('open'))setMenu(false);
  if(e.key==='Tab'&&menu.classList.contains('open')){
   const items=[...menu.querySelectorAll('a,button')];
   const first=items[0],last=items[items.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
 });

 const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)];
 const root=document.documentElement, story=$('storyScroll'), view=$('storyViewport'), track=$('storyTrack');
 const panels=all('.panel'), stops=all('.route-stop'), route=$('routeProgress'), you=$('you'), nav=document.querySelector('.nav');
 const wide=matchMedia('(min-width: 1024px)');
 const media=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(pointer: fine)');
 let calm=media.matches; try{const v=localStorage.getItem('motion'); if(v)calm=v==='reduced'}catch(e){}
 let dist=0,vw=0,lefts=[],anchors=[],barW=0,len=0,cur=0,raf=0,index=-1;
 const visited=new Set(), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

 all('.panel h1,.panel h2').forEach(h=>{
  h.setAttribute('aria-label',h.innerText.replace(/\s+/g,' '));
  let n=0; const w=document.createTreeWalker(h,4), nodes=[]; while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(t=>t.replaceWith(...t.data.split(/(\s+)/).map(word=>{
   if(!word.trim())return document.createTextNode(word);
   const o=document.createElement('span'); o.className='w'; o.style.color='inherit'; o.ariaHidden=true;
   for(const ch of word){const c=document.createElement('span'); c.className='c'; c.style.color='inherit'; c.style.transitionDelay=n++*.04+'s'; c.textContent=ch; o.append(c)}
   return o;
  })));
 });
 function see(p){
  if(p.classList.contains('seen'))return; p.classList.add('seen');
  p.querySelectorAll('[data-n]').forEach(el=>{if(calm)return; const end=+el.dataset.n, from=end>1000?1990:0, t0=performance.now();
   (function step(t){const k=clamp((t-t0)/900,0,1); el.textContent=Math.round(from+(end-from)*k); if(k<1)requestAnimationFrame(step)})(t0)});
 }
 function mark(i){
  if(i===index)return; index=i; visited.add(i);
  stops.forEach((s,n)=>{n===i?s.setAttribute('aria-current','step'):s.removeAttribute('aria-current'); s.classList.toggle('visited',visited.has(n))});
  $('meta').textContent=visited.size===6?'Route complete':visited.size+' of 6 stops visited';
  if(i===5)stops[5].classList.add('pulse');
 }
 // pin index <-> track position
 const segment=(a,b,p)=>b-a>0?clamp((p-a)/(b-a),0,1):0;
 const toRoute=p=>{if(anchors.length<2)return 0; let i=0; while(i<4&&p>anchors[i+1])i++; return (i+segment(anchors[i],anchors[i+1],p))/5};
 const toPos=f=>{if(anchors.length<2)return 0; const x=clamp(f,0,1)*5, i=Math.min(4,Math.floor(x)); return anchors[i]+(x-i)*(anchors[i+1]-anchors[i])};
 function draw(){
  const f=toRoute(cur); route.style.strokeDashoffset=len*(1-f); you.style.transform=\`translateX(\${f*(barW-34)}px)\`;
  let i=0; panels.forEach((p,n)=>{const rel=lefts[n]-cur; if(rel<vw*.65){see(p); i=n}
   const d=wide.matches&&!calm?clamp(rel,-vw,vw):0;
   if(n===2)p.querySelector('.panel-photo').style.translate=d*-.15+'px';
   if(n===3)p.querySelectorAll('.edition-tile').forEach((t,k)=>t.style.translate=d*[-.2,0,.2][k%3]*.35+'px');
  });
  mark(cur>dist-2?5:i);
 }
 const update=()=>{raf=0; cur=track.scrollLeft; draw()};
 const wake=()=>{if(!raf)raf=requestAnimationFrame(update)};
 function measure(){
  root.classList.toggle('pin',wide.matches);
  vw=track.clientWidth; dist=Math.max(1,track.scrollWidth-vw);
  if(!panels.length){anchors=[0,dist,dist,dist,dist,dist];lefts=[];update();return}
  lefts=panels.map(p=>p.offsetLeft-panels[0].offsetLeft); anchors=lefts.map(l=>Math.min(l,dist));
  while(anchors.length<6)anchors.push(dist);
  barW=document.querySelector('.route-stops').offsetWidth; len=route.getTotalLength(); route.style.strokeDasharray=len;
  update();
 }
 function goTo(i){i=clamp(i,0,5); track.scrollTo({left:anchors[i],behavior:calm?'auto':'smooth'})}
 stops.forEach((s,i)=>s.onclick=()=>goTo(i));
 addEventListener('keydown',e=>{if(menu.classList.contains('open')||$('box').open)return;
  const d={ArrowRight:1,ArrowLeft:-1}[e.key]; if(d){e.preventDefault(); goTo(index+d)}});

 // drag the story, or drag the GPS arrow
 let drag=null;
 view.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button||e.target.closest('button,a'))return;
  e.preventDefault(); drag={x:e.clientX,left:track.scrollLeft,arrow:e.target===you,box:you.parentNode.getBoundingClientRect()}; view.classList.add('drag')});
 you.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')drag={arrow:true,box:you.parentNode.getBoundingClientRect()}});
 addEventListener('pointermove',e=>{
  if(drag)track.scrollLeft=drag.arrow?toPos((e.clientX-drag.box.left-17)/(barW-34)):drag.left+(drag.x-e.clientX)*1.5;
  if(fine.matches&&!calm){$('glow').style.opacity=1; $('glow').style.transform=\`translate(\${e.clientX}px,\${e.clientY}px)\`}
 });
 ['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,()=>{drag=null; view.classList.remove('drag')}));

 all('[data-m]').forEach(b=>b.onclick=()=>{all('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x===b)); panels[1].dataset.mode=b.dataset.m});
 all('.card').forEach(c=>c.onclick=()=>c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')!=='true'));
 const tiles=all('.edition-tile'); let shot=0;
 const show=i=>{shot=(i+tiles.length)%tiles.length; $('shot').textContent=tiles[shot].textContent};
 tiles.forEach((t,i)=>t.onclick=()=>{show(i); $('box').showModal()});
 all('[data-s]').forEach(b=>b.onclick=()=>+b.dataset.s?show(shot+ +b.dataset.s):$('box').close());

 function setMotion(){root.classList.toggle('calm',calm); $('motion').textContent='Motion: '+(calm?'Reduced':'Full'); $('motion').setAttribute('aria-pressed',calm); if(calm)$('glow').style.opacity=0; measure()}
 $('motion').onclick=()=>{calm=!calm; try{localStorage.setItem('motion',calm?'reduced':'full')}catch(e){} setMotion()};
 track.addEventListener('scroll',()=>{if(track.scrollLeft>5)$('cue').style.visibility='hidden'; wake()},{passive:true});
 // Convert a vertical mouse wheel gesture into horizontal story navigation.
 track.addEventListener('wheel',e=>{
  if(!wide.matches||Math.abs(e.deltaY)<=Math.abs(e.deltaX)||e.ctrlKey)return;
  e.preventDefault(); track.scrollBy({left:e.deltaY,behavior:calm?'auto':'smooth'});
 },{passive:false});
 addEventListener('resize',measure);
 if('ResizeObserver' in window){const ro=new ResizeObserver(()=>measure());ro.observe(track);panels.forEach(p=>ro.observe(p))}
 const onMotionChange=()=>{calm=media.matches;setMotion()};
 if(media.addEventListener)media.addEventListener('change',onMotionChange);else if(media.addListener)media.addListener(onMotionChange);
 root.classList.add('js'); setMotion(); document.fonts.ready.then(measure);
})();
`;
    mount.appendChild(script);
    return () => {
      script.remove();
      mount.innerHTML = "";
    };
  }, []);

  return <div ref={mountRef} className={styles.aboutRoot} />;
}
