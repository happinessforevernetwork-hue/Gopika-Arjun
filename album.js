const album = document.querySelector('#album');
const message = document.querySelector('#message');
const viewer = document.querySelector('#photo-viewer');
const dedication = '<p class="family-blessing">Six Years of Marriage<br>A Lifetime of Love<br>And Our Greatest Blessing – Kanmani ♡</p>';
message.querySelector('.reader-copy').innerHTML = dedication;
message.querySelector('.reader-copy').append(document.querySelector('#journey-copy').content.cloneNode(true));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const prints = 'assets/prints/';
const photos = [
  ['1.jpeg', 'Gopika and Arjun seated together', '50% 39%'],
  ['2.jpeg', 'Arjun fastening the wedding necklace', '50% 34%'],
  ['3.jpeg', 'Gopika placing the wedding garland', '50% 32%'],
  ['4.webp', 'Laughing together outdoors', '50% 25%'],
  ['4.1.jpeg', 'Wedding portrait with red and white garlands', '50% 28%']
];
const scrapbookPhotos = [2, 4, 0, 3].map(index => photos[index]);
const chapters = [
  ['cover', 'Gopika & Arjun', 'Open the invitation'],
  ['invitation', 'Wedding Celebration of Gopika & Arjun', 'View our milestones'],
  ['wedding', 'Our Milestones', 'Continue our story'],
  ['story', 'Our growing family', 'Turn the page to our little one'],
  ['daughter', 'Our little one', 'Open our family portrait'],
  ['family', 'A Chance Written by Fate (2012)', 'Replay our story']
];
let page = 0;
let selected = 0;
let autoplay = !reducedMotion.matches;
let rotationTimer;
const photoInterval = 5700;
let moving = false;
let current;
let swipe;
let suppressClickUntil = 0;
const cached = new Map();
function warm(src) {
  if (!cached.has(src)) {
    const image = new Image();
    image.src = src;
    cached.set(src, image.decode().catch(() => {}));
  }
  return cached.get(src);
}
function warmChapter(index) {
  const files = [
    [], ['floral-stock.webp','gopika-arjun-signature.svg','jasmine-rings.webp'], ['milestones-cover.webp', ...photos.map(p=>p[0])],
    [matchMedia('(max-aspect-ratio:1/1)').matches?'scrapbook-burgundy-portrait.webp':'scrapbook-burgundy.webp','waterfront-portrait.jpeg',...scrapbookPhotos.map(photo => photo[0])], ['cameo-burgundy.webp','heart-portrait.webp'], ['family-portrait.jpeg','family.webp']
  ][index] || [];
  return Promise.all(files.map(name=>warm(prints+name)));
}
function prefetchNext(index) {
  const connection = navigator.connection;
  if (connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType)) return;
  warmChapter(index);
}
function nav(index) {
  const glyph = index === 5 ? '<span class="replay-icon" aria-hidden="true">↻</span>' : '<span class="chevron" aria-hidden="true"></span>';
  return '<nav class="chapter-nav" aria-label="Page navigation"><button class="nav-key back" data-back aria-label="Previous page" title="Previous page"><span class="chevron" aria-hidden="true"></span></button><button class="nav-key" data-forward aria-label="'+chapters[index][2]+'" title="'+chapters[index][2]+'">'+glyph+'</button></nav>';
}
const signature = '<img class="signature" src="'+prints+'gopika-arjun-signature.svg" width="807" height="171" alt="Gopika &amp; Arjun">';
const flourish = '<img class="heart-flourish" src="'+prints+'heart-flourish.svg" alt="" width="396" height="51">';

function stationery() {
  return `
    <div class="cover-set" aria-hidden="true"></div>
    <div class="invitation-heading">
      <p class="invitation-title">A Special Invitation</p><p class="invitation-from">From</p>
      <h1 id="title-cover" tabindex="-1">${signature}</h1>${flourish}
    </div>
    <div class="keepsake">
      <div class="rig-motion">
        <div class="envelope-tilt">
          <span class="contact-shadow"></span><span class="envelope-lining"></span>
          <div class="envelope-flap" aria-hidden="true"><span class="flap-front"></span><span class="flap-back"></span></div>
          <div class="paper-carrier">
            <div class="fold-leaf">
              <div class="leaf-inside paper-face"><span class="leaf-shade" aria-hidden="true"></span><div class="upper-ink">
                <p>You are cordially invited<br>to the</p><p class="ceremony">Wedding Celebration</p><p class="the-of">of</p>
                <h2 id="title-invitation" tabindex="-1"><span class="ink-signature" aria-hidden="true"></span><span class="sr-only">Gopika &amp; Arjun</span></h2>
              </div></div>
              <div class="leaf-outside paper-face" aria-hidden="true"><span class="back-monogram">G<span>&amp;</span>A</span><span class="small-flower">❦</span></div>
            </div>
            <div class="card-lower paper-face"><div class="lower-ink">${flourish}
              <time datetime="2020-12-09">09 December 2020</time>
              <p>With your family and loved ones</p><img class="ring-engraving" src="${prints}jasmine-rings.webp" alt=""><span class="printed-heart" aria-hidden="true">♡</span>
            </div></div>
          </div>
          <span class="inside-pocket" aria-hidden="true"></span><span class="envelope-pocket" aria-hidden="true"></span>
          <span class="closed-envelope" aria-hidden="true"></span>
          <button class="seal-target" data-unseal aria-label="Open the wax-sealed envelope"></button>
          <button class="card-target" data-forward aria-label="View our milestones"></button>
        </div>
      </div>
    </div>
    <div class="invitation-foot"><p>Will you open<br>a piece of our story?</p><button class="unseal-button" data-unseal>Open the Invitation <span aria-hidden="true">♡</span></button></div>
    ${nav(1)}`;
}
function filmstrip() {
  return photos.map(([file, desc, pos],i)=>'<button class="mini-print" aria-label="Photograph '+file.split(/\.(?:jpeg|webp)/)[0]+', '+desc+'" data-photo="'+i+'"><img src="'+prints+file+'" alt="" style="object-position:'+pos+'"></button>').join('');
}
function wedding() {
  return `<div class="album-book panel">
    <h1 class="album-heading" id="title-wedding" tabindex="-1">Our Milestones</h1>
    <div class="photo-well"><button class="print-sheet main-portrait" data-enlarge aria-label="Enlarge the selected photograph"><img alt=""></button></div>
    <div class="album-strip"><button class="film-arrow" data-step="-1" aria-label="Previous photograph">‹</button>
      <div class="filmstrip" role="group" aria-label="Choose a photograph">${filmstrip()}</div>
      <button class="film-arrow" data-step="1" aria-label="Next photograph">›</button></div>
    <button class="play-control" data-play><span class="play-symbol" aria-hidden="true"></span><span class="play-label"></span></button>
    <span class="sr-only photo-status"></span></div>`;
}
function story() {
  const montage = scrapbookPhotos.map(([file, , position]) =>
    `<div class="memory-print"><img src="${prints}${file}" alt="" style="object-position:${position}"></div>`
  ).join('');
  return `<div class="story-art panel"><div class="memory-wall" aria-hidden="true">${montage}</div>
    <div class="featured-memory"><img src="${prints}waterfront-portrait.jpeg" width="921" height="1599" alt="Gopika and Arjun by the water, with their hands resting on her baby bump"></div>
    <h1 class="sr-only" id="title-story" tabindex="-1">Our growing family</h1>
    <button class="hit panel-hit" data-forward aria-label="Turn the page to our little one"></button></div>`;
}
function daughter() {
  return `<div class="daughter-art panel">
    <div class="cameo-edge"><div class="portrait-board">
      <div class="cameo-mask"><img class="child-cutout" src="${prints}heart-portrait.webp" alt="Our little one making a heart with her hands"></div>
      <div class="hello-note"><span>Hii</span><i aria-hidden="true">♡</i></div>
      <div class="floating-petals" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="gilt-stars" aria-hidden="true"><i></i><i></i><i></i></div>
    </div></div>
    <h1 id="title-daughter" class="cameo-caption" tabindex="-1">Our little one</h1>
    <button class="hit panel-hit" data-forward aria-label="Open our family portrait"></button></div>`;
}
function family() {
  return `<div class="family-art panel">
    <div class="family-visual">
      <img class="family-portrait" src="${prints}family-portrait.jpeg" width="960" height="1280" alt="Gopika, Arjun and their daughter taking a family mirror selfie">
      <div class="family-landscape" aria-hidden="true"></div>
    </div>
    <div class="family-words">
      <h1 id="title-family" tabindex="-1">A Chance Written<br>by Fate <span>(2012)</span></h1>
      <p class="family-ribbon">Two Hearts<br>Became a Family ♡</p>
      ${dedication}
    </div>
    ${document.querySelector('#journey-copy').innerHTML}
    <button class="reader-key" data-read aria-label="Enlarge the anniversary message">Read in larger type</button>
  </div>`;
}
function setStationery(scene,open) {
  scene.classList.toggle('is-open',open);
  scene.setAttribute('aria-labelledby',open ? 'title-invitation':'title-cover');
  for (const name of ['.invitation-heading','.invitation-foot','.seal-target']) scene.querySelector(name).inert = open;
  for (const name of ['.paper-carrier','.chapter-nav','.card-target']) scene.querySelector(name).inert = !open;
}
function makeScene(index) {
  const scene=document.createElement('article');
  if(index<2) {
    scene.className='scene cover stationery';
    scene.innerHTML=stationery();
    setStationery(scene, index===1);
  } else {
    scene.className='scene illustration '+chapters[index][0];
    scene.setAttribute('aria-labelledby','title-'+chapters[index][0]);
    scene.innerHTML=[wedding,story,daughter,family][index-2]() + nav(index);
    if(index===2) showPhoto(scene,selected,false);
  }
  return scene;
}
function updatePlay(scene) {
  const control=scene.querySelector('[data-play]');
  const label=autoplay?'Pause slideshow':'Play slideshow';
  control.setAttribute('aria-label',label);
  control.classList.toggle('is-playing',autoplay);
  control.querySelector('.play-label').textContent=label;
  scene.querySelector('.photo-status').setAttribute('aria-live',autoplay?'off':'polite');
}
function scheduleRotation() {
  clearTimeout(rotationTimer);
  if(page!==2 || !autoplay || moving || document.hidden || viewer.open) return;
  rotationTimer=setTimeout(()=>showPhoto(current,selected+1),photoInterval);
}
function showPhoto(scene,index,animate=true) {
  const previous=selected;
  selected=(index+photos.length)%photos.length;
  const [file,desc]=photos[selected];
  const well=scene.querySelector('.photo-well');
  const main=well.querySelector('.main-portrait');
  const photo=main.querySelector('img');
  well.querySelector('.turning-print')?.remove();
  main.getAnimations?.().forEach(a=>a.cancel());
  if(animate && previous!==selected && !motionPreference() && !viewer.open) {
    const old=document.createElement('span');
    old.className='print-sheet turning-print';
    old.setAttribute('aria-hidden','true');
    old.append(photo.cloneNode());
    well.append(old);
    const direction=(index===previous-1 || (previous===0 && index===photos.length-1))?-1:1;
    const turn=(x,y,r)=>'perspective(1100px) translateX('+direction*x+'%) translateY('+y+'%) rotateY('+direction*r+'deg)';
    const leaving=old.animate([
      {transform:turn(0,0,0),opacity:1},
      {offset:.35,transform:turn(-7,-2,-18),opacity:1},
      {transform:turn(-57,6,-78),opacity:0}
    ],{duration:1000,easing:'cubic-bezier(.42,.04,.28,1)',fill:'both'});
    leaving.finished.then(()=>old.remove(),()=>old.remove());
    main.animate([
      {transform:turn(29,5,49),opacity:0},
      {offset:.28,opacity:.72},
      {offset:.83,transform:turn(-.6,-.4,-1),opacity:1},
      {transform:turn(0,0,0),opacity:1}
    ],{duration:1250,easing:'cubic-bezier(.2,.65,.25,1)'});
  }
  photo.src=prints+file;
  photo.alt=desc;
  scene.querySelector('.photo-status').textContent='Photograph '+file.slice(0,file.lastIndexOf('.'))+'. '+desc;
  scene.querySelectorAll('[data-photo]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
  updatePlay(scene);
  if(viewer.open) showFullPhoto();
  scheduleRotation();
}
function showFullPhoto() {
  const img=viewer.querySelector('img');
  img.src=prints+photos[selected][0]; img.alt=photos[selected][1];
}
function measureEnvelope(scene) {
  const box=scene.querySelector('.keepsake').getBoundingClientRect();
  const stage=scene.getBoundingClientRect();
  const room=stage.height;
  const center=stage.top+room*.5;
  // Center the entire opened keepsake, including its tilted upper corners.
  const restingTop=center + box.width*.072;
  scene.style.setProperty('--rig-drop', (restingTop-box.top)+'px');
  scene.style.setProperty('--rig-ease-down',(restingTop-box.top+box.width*.18)+'px');
}
const motionPreference = () => reducedMotion.matches || typeof Element.prototype.animate!=='function';
const ease = 'cubic-bezier(.42,0,.25,1)';
function run(el,frames,duration,extra={}) {
  return el.animate(frames,{duration,fill:'both',easing:ease,...extra});
}
async function moveLetter(open) {
  const scene=current;
  measureEnvelope(scene);
  scene.classList.add('handling');
  scene.inert=true;
  const tracks=[];
  if(!motionPreference()) {
    const duration=open?5900:1900;
    const direction=open?'normal':'reverse';
    const move=(sel,frames)=>tracks.push(run(scene.querySelector(sel),frames,duration,{direction,easing:'linear'}));
    const pose=(offset,transform)=>({offset,transform,easing:ease});
    move('.rig-motion',[pose(0,'translateY(0)'),pose(.14,'translateY(0)'),pose(.59,'translateY(var(--rig-ease-down))'),pose(.86,'translateY(var(--rig-ease-down))'),pose(.99,'translateY(var(--rig-drop))'),pose(1,'translateY(var(--rig-drop))')]);
    move('.envelope-flap',[pose(0,'rotateX(0deg)'),pose(.03,'rotateX(0deg)'),pose(.24,'rotateX(165deg)'),pose(1,'rotateX(165deg)')]);
    move('.envelope-flap',[{offset:0,zIndex:6},{offset:.128,zIndex:6},{offset:.129,zIndex:1},{offset:1,zIndex:1}]);
    // Extract the folded rectangle completely above the mouth before unfolding it.
    move('.paper-carrier',[pose(0,'translateY(0) rotate(0deg)'),pose(.22,'translateY(0) rotate(0deg)'),
      pose(.56,'translateY(-116%) rotate(-2deg)'),pose(.62,'translateY(-116%) rotate(-2deg)'),
      pose(.86,'translateY(-99%) rotate(-3deg)'),pose(.98,'translateY(-63%) rotate(-4deg)'),pose(1,'translateY(-63%) rotate(-4deg)')]);
    move('.fold-leaf',[pose(0,'rotateX(-179.8deg)'),pose(.62,'rotateX(-179.8deg)'),pose(.89,'rotateX(0deg)'),pose(1,'rotateX(0deg)')]);
    move('.leaf-shade',[{offset:0,opacity:.02},{offset:.62,opacity:.02},{offset:.72,opacity:.29},{offset:.89,opacity:0},{offset:1,opacity:0}]);
    move('.closed-envelope',[{offset:0,opacity:1},{offset:.022,opacity:1},{offset:.034,opacity:0},{offset:1,opacity:0}]);
    for(const sel of ['.invitation-foot','.invitation-heading']) move(sel,[{offset:0,opacity:1},{offset:.12,opacity:0},{offset:1,opacity:0}]);
  }
  try {await Promise.allSettled(tracks.map(t=>t.finished));}
  finally {
    setStationery(scene,open);
    scene.classList.remove('handling'); tracks.forEach(t=>t.cancel());
    scene.inert=false; page=open?1:0;
    measureEnvelope(scene);
  }
}
function focusPage() {
  current.querySelector('#title-'+chapters[page][0]).focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
}
function openBook(outgoing,incoming) {
  const book=incoming.querySelector('.album-book');
  const lid=document.createElement('div');
  lid.className='album-lid';
  lid.setAttribute('aria-hidden','true');
  lid.innerHTML = `<div class="lid-face">
    <div class="lid-inscription">
      <span class="lid-signature"></span>
      <span class="lid-title">Our Milestones</span>
      <span class="lid-flourish"></span>
    </div>
  </div><div class="lid-inside"></div>`;
  book.append(lid);
  const first=outgoing.querySelector('.paper-carrier').getBoundingClientRect();
  const last=book.getBoundingClientRect();
  const dx=first.left+first.width/2-last.left-last.width/2;
  const dy=first.top-last.top-last.height/2;
  const scale=Math.min(1.1,first.width/last.width);
  const start='translate('+dx+'px,'+dy+'px) rotate(-4deg) scale('+scale+')';
  return [
    run(outgoing.querySelector('.paper-carrier'),[
      {transform:'translateY(-63%) rotate(-4deg)'},{transform:'translateY(-85%) rotate(-2deg)'}
    ],680),
    run(incoming,[{opacity:0},{opacity:1}],680,{delay:260}),
    run(book,[{transform:start},{transform:'none'}],1240,{delay:230}),
    run(lid,[
      {transform:'perspective(1450px) rotateY(0deg)',opacity:1},
      {offset:.62,transform:'perspective(1450px) rotateY(-100deg)',opacity:1},
      {offset:.86,opacity:.82},
      {transform:'perspective(1450px) rotateY(-153deg)',opacity:0}
    ],1720,{delay:1700}),
    run(book.querySelector('.main-portrait'),[
      {transform:'translateY(5%) rotate(2deg) scale(.94)'},{transform:'none'}
    ],1150,{delay:2100})
  ];
}

function sceneMotion(outgoing,incoming,to,forward) {
  if(to===2 && page===1) return openBook(outgoing,incoming);
  const duration=forward?1050:670;
  const tracks=[
    run(outgoing,[{opacity:1},{opacity:0}],duration,{easing:'ease-in-out'}),
    run(incoming,[{opacity:0},{opacity:1}],duration,{easing:'ease-in-out'})
  ];
  const panel=incoming.querySelector('.panel');
  if(!panel) return tracks;
  const start=forward?['','','perspective(1200px) rotateY(-14deg) translateX(4%) scale(.94)','scale(1.04)','translateY(3%) rotate(2deg) scale(.95)','scale(1.035)'][to]:'translateX(-2%) scale(.98)';
  tracks.push(run(panel,[{transform:start},{transform:'none'}],duration));
  if(to===3) tracks.push(run(panel.querySelector('.featured-memory'),[{transform:'translateY(3%) rotate(-3deg)',opacity:.25},{transform:'rotate(-1.5deg)',opacity:1}],950));
  if(to===5) tracks.push(run(panel.querySelector('.family-words'),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],800,{delay:190}));
  return tracks;
}
async function turn(to) {
  if(moving || to<0 || to>=chapters.length || page===to || message.open || viewer.open) return;
  moving=true;
  clearTimeout(rotationTimer);
  try {
    await warmChapter(to);
    if(page<2 && to<2) await moveLetter(to===1);
    else {
      const outgoing=current;
      if(to===0) selected=0;
      const incoming=makeScene(to);
      incoming.inert=true; outgoing.inert=true; incoming.style.zIndex='2';
      album.append(incoming);
      if(to<2) measureEnvelope(incoming);
      const tracks=motionPreference()?[]:sceneMotion(outgoing,incoming,to,to>page);
      await Promise.allSettled(tracks.map(t=>t.finished));
      outgoing.remove(); current=incoming; page=to;
      tracks.forEach(t=>t.cancel()); current.querySelector('.album-lid')?.remove(); current.style.removeProperty('z-index'); current.inert=false;
    }
    focusPage(); prefetchNext(to+1);
  } finally { moving=false; scheduleRotation(); }
}
window.addEventListener('resize',()=>{if(page<2 && current?.isConnected) measureEnvelope(current);});
album.addEventListener('click',event=>{
  if(moving||performance.now()<suppressClickUntil) return;
  const b=event.target.closest('button');
  if(!b) return;
  if(b.matches('[data-back]')) return turn(page-1);
  if(b.matches('[data-forward],[data-unseal]')) return turn((page+1)%chapters.length);
  if(b.matches('[data-play]')) { autoplay=!autoplay; updatePlay(current); scheduleRotation(); return; }
  if(b.matches('[data-photo]')) return showPhoto(current,Number(b.dataset.photo));
  if(b.matches('[data-step]')) return showPhoto(current,selected+Number(b.dataset.step));
  if(b.matches('[data-read]')) return message.showModal();
  if(b.matches('[data-enlarge]')) {clearTimeout(rotationTimer);showFullPhoto();viewer.showModal();}
});
viewer.addEventListener('close',scheduleRotation);
document.addEventListener('visibilitychange',scheduleRotation);
reducedMotion.addEventListener('change',()=>{
  autoplay=!reducedMotion.matches;
  if(page===2) updatePlay(current);
  scheduleRotation();
});
viewer.addEventListener('click',e=>{
  const b=e.target.closest('[data-step]');if(b)showPhoto(current,selected+Number(b.dataset.step),false);
});
album.addEventListener('pointermove',e=>{
  const surface=e.target.closest('.keepsake');
  if(!surface||page!==0||moving||reducedMotion.matches||!finePointer.matches) return;
  const r=surface.getBoundingClientRect();
  surface.style.setProperty('--tilt-y',((e.clientX-r.left-r.width/2)*4/r.width).toFixed(2)+'deg');
  surface.style.setProperty('--tilt-x',((r.top+r.height/2-e.clientY)*3/r.height).toFixed(2)+'deg');
});
album.addEventListener('pointerout',e=>{
  const surface=e.target.closest('.keepsake');
  if(surface&&!surface.contains(e.relatedTarget)){surface.style.removeProperty('--tilt-x');surface.style.removeProperty('--tilt-y');}
});
album.addEventListener('touchstart',e=>{swipe=!moving&&page>0&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
album.addEventListener('touchcancel',()=>{swipe=null;},{passive:true});
album.addEventListener('touchend',e=>{
  if(!swipe)return;
  const dx=e.changedTouches[0].clientX-swipe[0],dy=e.changedTouches[0].clientY-swipe[1];swipe=null;
  if(Math.abs(dx)>64&&Math.abs(dx)>Math.abs(dy)*1.6){suppressClickUntil=performance.now()+550;turn(page+(dx<0?1:-1));}
},{passive:true});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||message.open)return;
  const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  if(delta){e.preventDefault();if(viewer.open)showPhoto(current,selected+delta);else turn(page+delta);}
});
current=makeScene(0);album.append(current);prefetchNext(1);
