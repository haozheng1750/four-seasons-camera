function sceneAssets(c){
  if(c.id==='s')return seaside.assets;
  return c.id==='a'?['a','cloud']:[c.id];
}
function shotAssets(p){
  if(reduced)return [p.id];
  const effects=chapter.id==='s'?seaside.effects[chapter.targets.indexOf(p)]:[];
  return [p.id,'book','desk',...effects];
}
function resetView(){
  ending=null;fromAlbum=false;lock=null;guide=null;motion=null;drag=null;
  moves=hintLevel=0;point={x:chapter.home[0],y:chapter.home[1]};
  $('found').textContent=isDone(chapter)+' / 3';
  $('shutter').classList.remove('ready');
  canvas.setAttribute('aria-label',chapter.title+'。轻点或拖动'+chapter.object+'，对准后按快门。');
}
async function enter(c,requested){
  if(busy||mode!=='book')return;
  busy=true;makeAudio();
  if(!await prepare(sceneAssets(c))){busy=false;return}
  if(tab===albumTab)fillBook(chapters.indexOf(c));
  if(c.id==='s')seaside.setup(c);
  chapter=c;resetView();state('enter');
  if(!reduced)warm(['desk','book']);
  if(c.id==='a')initCloud();
  const rect=$('picture').getBoundingClientRect();
  resize();paint(performance.now());
  note([392,523,440,659][position()],0,1.14,.08);
  if(!reduced){
    canvas.style.zIndex=1;
    const transform='translate('+rect.left+'px,'+rect.top+'px) rotate(2.3deg) scale('+rect.width/frame.w+','+rect.height/frame.h+')';
    const zoom=canvas.animate([{transform,opacity:.1},{opacity:1,offset:.2},{transform:'none',opacity:1}],
      {duration:1350,easing:'cubic-bezier(.37,0,.17,1)',transformOrigin:'top left'});
    canvas.style.transformOrigin='0 0';
    await zoom.finished;
    canvas.style.zIndex='';
  }
  state('play');busy=false;
  if(requested){guide=requested;showHint()}
  else if(!isDone(c))hint(c.cue,3200);
  wake();
}
function initCloud(){
  if(!pics.shade){pics.shade=tintCloud('#25225a');pics.pink=tintCloud('#ff9eaa')}
}
function closest(pos){
  return chapter.targets.find(p=>Math.hypot((pos.x-p.x)/p.rx,(pos.y-p.y)/p.ry)<=1)||null;
}
function limit(p){
  const dx=(chapter.id==='a'?100:65),dy=56;
  const x=Math.max(0,-frame.x/frame.sx),y=Math.max(0,-frame.y/frame.sy);
  return {x:Math.min(W-x-dx,Math.max(x+dx,p.x)),y:Math.min((frame.h-frame.y)/frame.sy-dy,Math.max(y+dy,p.y))};
}
function move(p,glide){
  const now=performance.now(),prev=current(now),near=closest(p);
  lock=near;point=near?{x:near.x,y:near.y}:limit(p);
  motion=glide&&!reduced?{...prev,at:now,duration:Math.min(540,240+Math.hypot(prev.x-point.x,prev.y-point.y)*.23)}:null;
  origin=now/1000;
  $('shutter').classList.toggle('ready',!!lock);
  if(lock){
    note(784,.11,.48,.11);note(1046,.24,.62,.075);
    if(collected.has(lock.id))hint('已经拍过 · '+lock.title,1700);
    else hint('');
    guide=null;hintLevel=0;moves=0;
    warm(shotAssets(lock));
  }else{
    if(++moves%4===0)showHint();
    else if(chapter.id==='a'&&Math.hypot(p.x-770,p.y-576)<138)hint('别让云碰到爷爷，影子就够了。');
  }
  wake();
}
function showHint(){
  if(lock){hint('这一刻，按下快门吧。');return}
  guide=guide||chapter.targets.find(p=>!collected.has(p.id))||chapter.targets[0];
  hintLevel=Math.min(hintLevel+1,2);hint(guide.hints[hintLevel-1],5200);wake();
}
canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||busy||e.button>0)return;
  if(mode==='magic'){if(performance.now()-started>450)finish();return}
  if(mode==='result'){stage.classList.toggle('clean');return}
  if(mode!=='play')return;
  makeAudio();hint('');
  const p=screenPoint(e),q=current(performance.now());
  const on=Math.hypot((p.x-q.x)/151,(p.y-q.y)/100)<1;
  drag={id:e.pointerId,first:p,dx:on?q.x-p.x:0,dy:on?q.y-p.y:0,on,moved:false};
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||busy)return;
  const p=screenPoint(e);
  if(!drag.moved&&Math.hypot(p.x-drag.first.x,p.y-drag.first.y)<8)return;
  drag.moved=true;motion=null;lock=null;
  $('shutter').classList.remove('ready');
  point=limit({x:p.x+drag.dx,y:p.y+drag.dy});wake();
});
canvas.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag,p=screenPoint(e);drag=null;
  if(d.moved||!d.on)move({x:p.x+d.dx,y:p.y+d.dy},true);
  else if(!lock)hint('把'+chapter.object+'放到画里，看看会发生什么。',2500);
});
canvas.addEventListener('pointercancel',()=>{drag=null});
async function shoot(){
  if(mode!=='play'||busy||drag)return;
  if(!lock){showHint();return}
  busy=true;makeAudio();
  if(!await prepare(shotAssets(lock))){busy=false;return}
  if(motion)await wait(Math.max(0,motion.duration+motion.at-performance.now()));
  ending=lock;clickSound();state('magic');started=performance.now();
  busy=false;
  if(reduced){finish();return}
  const notes=[[392,494,587],[523,659,784],[392,523,659],[659,784,988]][position()];
  notes.forEach((n,i)=>note(n,.5+i*.49,1.9,.072));
  wake();
}
function finish(){
  if(mode!=='magic')return;
  const fresh=!collected.has(ending.id);
  collected.add(ending.id);set(storeName+ending.id,'1');
  frame.print=null;showResult(false,fresh);
}
function showProgress(fresh){
  const count=isDone(chapter),total=chapter.targets.length;
  $('seasonCount').textContent=chapter.season+'  '+count+' / '+total;
  $('shelf').setAttribute('aria-label',chapter.season+'已拍到'+count+'张，共'+total+'张，打开相片簿');
  $('miniPrints').replaceChildren();
  for(const p of chapter.targets){
    const done=collected.has(p.id);
    const tile=done?new Image():document.createElement('i');
    if(done){
      tile.src=pics[p.id]?.src||asset(p.id+'-sm');tile.alt='';
      if(fresh&&p===ending)tile.className='fresh';
    }else tile.textContent='?';
    $('miniPrints').append(tile);
  }
}
function keepShooting(){
  back();
  const prompts=['同一个太阳，还能藏在哪儿呢？','这朵云，还能变成什么呢？','这一弯月亮，还能挂在哪儿呢？','这颗星星，还能点亮哪里呢？'];
  hint(prompts[position()],3200);
}
function showResult(album,fresh=false){
  state('result');fromAlbum=album;
  const more=!album&&isDone(chapter)<chapter.targets.length;
  $('shelf').hidden=album;
  if(!album)showProgress(fresh);
  $('backText').textContent=album?'返回相片簿':more?'回忆录':'返回取景';
  icon('backIcon',more?'BookOpen':'ArrowLeft');
  $('back').onclick=more?()=>toBook():back;
  if(album){
    icon('nextIcon','Camera');
    $('nextText').textContent='走进'+chapter.season;
    $('next').onclick=()=>{toBook();return enter(chapter)};
  }else if(more){
    icon('nextIcon','Camera');
    $('nextText').textContent='再拍一张';
    $('next').onclick=keepShooting;
  }else{
    const next=collected.size===12?albumTab:(position()+1)%chapters.length;
    icon('nextIcon',next===albumTab?'Album':'BookOpen');
    $('nextText').textContent=next===albumTab?'翻开相片簿':(next===0?'翻回':'翻到')+chapters[next].season;
    $('next').onclick=()=>toBook(next);
  }
  $('caption').textContent=ending.title;$('line').textContent=ending.line;
  $('save').href=original(ending.id);$('save').download=ending.title+'.jpg';
  $('share').hidden=!(navigator.share&&navigator.canShare);
  canvas.setAttribute('aria-label',ending.title+'。'+ending.line);
  paint(performance.now());
}
async function viewPrint(c,p){
  if(busy)return;
  busy=true;
  if(await prepare([p.id])){
    chapter=c;ending=p;showResult(true);
  }
  busy=false;
}
function back(){
  if(busy)return;
  if(fromAlbum){toBook(albumTab);return}
  state('play');resetView();wake();
}
function postcard(){
  const c=buffer(W+120,H+248),g=c.getContext('2d');
  g.fillStyle='#fff9ec';g.fillRect(0,0,c.width,c.height);
  g.drawImage(pics[ending.id],60,58,W,H);
  g.fillStyle='#432d24';g.font='bold 48px "Kaiti SC",serif';g.fillText(ending.title,60,H+133);
  g.font='34px "Kaiti SC",serif';g.fillText(ending.line,60,H+198);
  g.fillStyle='#925036';g.textAlign='right';g.fillText(chapter.place+' · '+chapter.date,c.width-60,H+190);
  const a=document.createElement('a');a.download=ending.title+' · 明信片.jpg';
  a.href=c.toDataURL('image/jpeg',.95);document.body.append(a);a.click();a.remove();
}
async function share(){
  try{
    const name=ending.title+'.jpg';
    const response=await fetch(original(ending.id));
    if(!response.ok)throw new Error('Image not available');
    const blob=await response.blob();
    const files=[new File([blob],name,{type:'image/jpeg'})];
    if(navigator.canShare({files})){await navigator.share({files});return}
  }catch(e){if(e.name==='AbortError')return}
  toast('请用右上角「下载原画」保存。');
}
let scheduled=false,lastPaint=0;
function wake(){
  if(scheduled||document.hidden)return;
  scheduled=true;requestAnimationFrame(tick);
}
function tick(now){
  scheduled=false;
  if(!['magic','play'].includes(mode))return;
  if(mode==='magic'&&now-started>=(cueTime()+printTime)*1000){finish();return}
  if(reduced||now-lastPaint>=(drag||mode==='magic'?12:28)){paint(now);lastPaint=now}
  if(!reduced)wake();
}
let swipe=null;
$('desk').addEventListener('pointerdown',e=>{if(e.isPrimary)swipe=[e.clientX,e.clientY]});
$('desk').addEventListener('pointerup',e=>{
  if(!swipe||!e.isPrimary)return;
  const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
  if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4)turn(tab+(dx<0?1:-1));
});
$('desk').addEventListener('pointercancel',()=>{swipe=null});
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
[...$('tabs').children].forEach((button,i)=>button.onclick=()=>turn(i));
$('enter').onclick=()=>enter(chapter);
$('returnPage').onclick=()=>{
  if(collected.size<12||!$('afterword').hidden){turn(position());return}
  paperSound();
  $('afterword').innerHTML='小不点：<br>每次你说“再玩五分钟”，<br>我就把表往回拨五分钟。<br><br>其实，我也舍不得回家。<br>　　爷爷';
  $('afterword').hidden=false;
  $('returnPage').textContent='回到日记';
};
$('collection').onclick=()=>turn(albumTab);
$('afterword').onclick=()=>{$('afterword').hidden=true};
$('stack').onclick=() =>toBook(albumTab);
$('home').onclick=()=>toBook();
$('help').onclick=showHint;$('shutter').onclick=shoot;
$('card').onclick=postcard;$('share').onclick=share;
$('shelf').onclick=()=>toBook(albumTab);
document.addEventListener('keydown',e=>{
  if(busy||e.repeat)return;
  const k=e.key;
  if(mode==='book'){
    if(k==='ArrowRight'||k==='ArrowLeft')turn(tab+(k==='ArrowRight'?1:-1));
    return;
  }
  if(mode==='result'&&k==='Escape')back();
  if(mode==='magic'&&(k==='Escape'||k===' '))finish();
  if(mode!=='play')return;
  if(k==='Escape')toBook();
  if(k==='h')showHint();
  if(k.startsWith('Arrow')){
    e.preventDefault();
    const size=e.shiftKey?85:35;
    move({x:point.x+size*((k==='ArrowRight')-(k==='ArrowLeft')),y:point.y+size*((k==='ArrowDown')-(k==='ArrowUp'))},false);
  }
  if((k===' '||k==='Enter')&&!e.target.closest('button,a')){e.preventDefault();shoot()}
});
addEventListener('resize',resize);
document.addEventListener('visibilitychange',wake);
soundState();screenState();resize();fillBook(tab);
load('cloud').then(()=>{initCloud();mini()}).catch(()=>{});
