const chapters=[
  {
    id:'s',season:'春天',date:'四月七日 · 海风',icon:'Flower2',place:'春潮湾',title:'偷走太阳',
    lines:['爷爷给了我一架旧相机。','他说，拍到就是真的。'],
    object:'太阳',home:[896,329],cue:'我想把太阳留在手里，多玩五分钟。',
    targets:[
      {rx:86,ry:83,title:'落日甜筒',line:'今天的日落，是橘子味的。',hints:['甜筒上的冰淇淋去哪儿了？','把太阳放在蛋筒上。']},
      {rx:83,ry:84,title:'一束白昼',line:'灯塔留了一截白天，等爷爷回家。',hints:['海边有盏灯，天黑前得点亮它。','让太阳住进灯塔的窗子。']},
      {rx:57,ry:89,title:'钓回的夕阳',line:'爷爷又帮我钓回了一个下午。',hints:['爷爷的鱼钩，在等水里的太阳。','移动天上的太阳，让倒影碰到浮漂。']}
    ]
  },
  {
    id:'a', season:'夏天', date:'八月十六日 · 晴', icon:'Sun', place:'青禾站', title:'借一朵云',
    lines:['火车晚点了。爷爷打起了盹。','我还剩一根吃完糖的竹签。'],
    object:'云朵', home:[760,172], cue:'风把云吹得好低，伸手就够得着。',
    targets:[
      {x:540,y:301,rx:95,ry:94,title:'棉花糖胡子',line:'我和爷爷，终于有了一样的胡子。',hints:['竹签上是不是还少点什么？','把云朵卷在竹签尖上。']},
      {x:1313,y:327,rx:105,ry:111,title:'开往夏天的火车',line:'火车一开，把整个夏天都带走了。',hints:['火车憋了好大一口气。','把云朵放在火车烟囱上。']},
      {x:978,y:221,rx:93,ry:72,title:'午睡的屋顶',line:'嘘，别让太阳叫醒爷爷。',hints:['云朵走到哪儿，地上的影子就跟到哪儿。','试着让云的影子盖住爷爷。']}
    ]
  },{
    id:'b', season:'秋天',date:'十月四日 · 晚风',icon:'Leaf',place:'枫桥湖',title:'摇一弯月',
    lines:['爷爷说，湖里也有一个天。','我趴下看，里面少了个月亮。'],
    object:'月亮',home:[897,201],cue:'要是能把月亮摘下来就好了。',
    targets:[
      {x:342,y:462,rx:125,ry:115,title:'月亮秋千',line:'爷爷，再推高一点，就够到星星啦。',hints:['树枝上还留着两根旧绳子。','把月亮的两头挂在绳子上。']},
      {x:973,y:782,rx:159,ry:103,title:'一桨划进银河',line:'爷爷说慢点，别把星星划散了。',hints:['桨有了，还差一条小船。','把月亮放到桨边的水面上。']},
      {x:1359,y:616,rx:174,ry:83,title:'桥的另一半',line:'桥在水上画半圈，我在水里补半圈。',hints:['桥下的水，怎么忘记了倒映？','让月亮在水里，接住拱桥的两端。']}
    ]
  },{
    id:'c',season:'冬天',date:'十二月二日 · 初雪',icon:'Snowflake',place:'白桦村',title:'点一颗星',
    lines:['下第一场雪的晚上，','爷爷带我去找，哪一盏灯是家。'],
    object:'星星',home:[1037,203],cue:'那颗星星，落在我的手心了。',
    targets:[
      {x:298,y:175,rx:94,ry:95,title:'长高的一夜',line:'站在爷爷肩上，我比冬天高一颗星。',hints:['最高的树枝还空着。','把星星放在松树梢上。']},
      {x:969,y:644,rx:98,ry:117,title:'借一盏暖',line:'两只小麻雀，也来烤了烤脚。',hints:['我提了一路的灯，还是空的。','把星星装进玻璃提灯。']},
      {x:665,y:129,rx:95,ry:74,title:'天上的家',line:'这样，爷爷走到哪儿都认得回家的路。',hints:['天上那四颗星，像一间漏雪的小屋。','给四颗星星添一个尖屋顶。']}
    ]
  }
];
const stage=$('stage'),canvas=$('world'),ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const W=1672,H=941,TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>clamp(n)**2*(3-2*clamp(n));
const wait=ms=>new Promise(resolve=>setTimeout(resolve,reduced?0:ms));
const storeName='wind.diary.v1.', cache=new Map();
const asset=name=>''+name+(/^[sabc][123]$/.test(name)?'.jpg':'.webp');
const original=name=>asset(name);
const previewAsset=name=>null;
const albumTab=chapters.length;
const pics={},collected=new Set();
for(const c of chapters)c.targets.forEach((p,i)=>{
  p.id=c.id+(i+1);
  if(get(storeName+p.id)||(c.id==='s'&&get('snap.summer.hill.v2.'+i)))collected.add(p.id);
});
let chapter=chapters.find(c=>c.id===get(storeName+'chapterId'))||chapters[0];
let tab=chapters.indexOf(chapter),mode='book',busy=false,ending=null,fromAlbum=false;
let lock=null,guide=null,hintLevel=0,moves=0,drag=null,motion=null,origin=0;
let point={x:0,y:0},frame={},timer,clueTimer;
const isDone=c=>c.targets.filter(p=>collected.has(p.id)).length;
const position=()=>chapters.indexOf(chapter);
// The web build can paint every frame from the opening response. Larger images
// may replace a preview, but never hold up the shutter or a page turn.
const upgrading=new Map();
function enhance(name,priority){
  if(upgrading.has(name))return;
  const img=new Image();
  upgrading.set(name,img);
  img.fetchPriority=priority;
  img.decoding='async';
  img.onerror=()=>upgrading.delete(name);
  img.onload=()=>{
    pics[name]=img;
    if(mode==='result'&&ending.id===name)paint(performance.now());
    else if(reduced&&mode==='play')wake();
  };
  img.src=asset(name);
}
function load(name,priority='auto'){
  const preview=previewAsset(name);
  if(!cache.has(name))cache.set(name,new Promise((resolve,reject)=>{
    const img=new Image();
    img.fetchPriority=priority;
    img.onload=()=>{pics[name]=img;resolve(img)};
    img.onerror=()=>{cache.delete(name);reject(new Error(name))};
    img.src=preview||asset(name);
  }));
  if(preview&&!upgrading.has(name))cache.get(name).then(()=>enhance(name,priority),()=>{});
  return cache.get(name);
}
function warm(names){
  for(const name of names)load(name,'low').catch(()=>{});
}
async function prepare(names){
  const spinner=setTimeout(()=>$('loading').hidden=false,400);
  try{await Promise.all(names.map(name=>load(name,'high')));return true}
  catch{toast('画还没晾干，请再试一次。');return false}
  finally{clearTimeout(spinner);$('loading').hidden=true}
}
function state(next){
  mode=stage.dataset.mode=next;
  stage.classList.remove('clean');
  clearTimeout(clueTimer);$('clue').classList.remove('on');
}
function toast(text){
  clearTimeout(timer);$('toast').textContent=text;$('toast').classList.add('on');
  timer=setTimeout(()=>$('toast').classList.remove('on'),2300);
}
function hint(text,ms=4300){
  clearTimeout(clueTimer);$('clue').textContent=text;
  $('clue').classList.toggle('on',!!text);
  if(text)clueTimer=setTimeout(()=>hint(''),ms);
}
function updatePrints(parent,c){
  parent.replaceChildren();
  c.targets.forEach((p,i)=>{
    const button=document.createElement('button'),done=collected.has(p.id);
    button.className='print';
    const label=done?p.title:c.title+' · 未拍到的第'+(i+1)+'张';
    button.title=label;button.setAttribute('aria-label',label);
    if(done){
      const img=new Image();img.src=pics[p.id]?.src||asset(p.id+'-sm');img.alt=p.title;button.append(img);
    }else{
      const empty=document.createElement('i');icon(empty,'Aperture');button.append(empty);
    }
    button.onclick=()=>done?viewPrint(c,p):enter(c,p);
    parent.append(button);
  });
}
function fillBook(n){
  tab=n;
  $('album').hidden=n!==albumTab;$('spread').hidden=n===albumTab;
  [...$('tabs').children].forEach((button,i)=>button.setAttribute('aria-current',i===n?'page':'false'));
  if(n===albumTab){
    $('total').textContent=collected.size+' / 12';
    chapters.forEach((c,i)=>{
      const row=$('row'+i),strip=document.createElement('div');
      const title=document.createElement('h3');title.textContent=c.date.split(' · ')[0]+'  /  '+c.title;
      strip.className='strip';updatePrints(strip,c);row.replaceChildren(title,strip);
    });
    $('returnPage').textContent=collected.size===12?'爷爷的留言':'回到日记';
    $('afterword').hidden=true;
    return;
  }
  chapter=chapters[n];set(storeName+'chapterId',chapter.id);
  $('binding').style.setProperty('--season',['#a24851','#245b4e','#9f4126','#2d506e'][n]);
  $('title').textContent=chapter.title;
  $('memory').innerHTML=chapter.lines.join('<br>');
  $('place').textContent=chapter.place;
  $('open').textContent='走进'+chapter.season;
  $('date').innerHTML='<i id="weather"></i>'+chapter.date;
  icon('weather',chapter.icon);
  $('count').textContent=isDone(chapter)+' / 3';
  $('preview').src=asset(chapter.id+'-sm');$('preview').alt=chapter.title;
  updatePrints($('prints'),chapter);
  mini();
  warm(sceneAssets(chapter));
}
function mini(){
  const tiny=$('tiny'),g=tiny.getContext('2d');
  g.setTransform(tiny.width/W,0,0,tiny.height/H,0,0);g.clearRect(0,0,W,H);
  const [x,y]=chapter.home;
  if(chapter.id==='a'&&pics.cloud)cloud(g,x,y,251);
  if(chapter.id==='b')moon(g,x,y,170,86);
  if(chapter.id==='c'){constellation(g,0);star(g,x,y,57)}
}
function paperSound(){
  if(!enabled||!audio)return;
  const src=audio.createBufferSource(),band=audio.createBiquadFilter(),gain=audio.createGain(),t=audio.currentTime;
  src.buffer=noise;band.type='bandpass';band.frequency.setValueAtTime(1100,t);band.frequency.linearRampToValueAtTime(350,t+.6);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.115,t+.21);gain.gain.exponentialRampToValueAtTime(.001,t+.65);
  src.connect(band).connect(gain).connect(master);src.start(t);src.stop(t+.68);
}
async function turn(n){
  if(n===tab||n<0||n>albumTab||busy||mode!=='book')return;
  busy=true;makeAudio();paperSound();
  if(n<albumTab)load(chapters[n].id+'-sm').catch(()=>{});
  const sign=n>tab?1:-1;
  if(!reduced){
    const flipping=$('leaf').animate([
      {transform:'scaleX('+sign+')',opacity:0},
      {transform:'scaleX('+.94*sign+') skewY(-2deg)',opacity:1,offset:.17},
      {transform:'scaleX(0) skewY(-5deg)',opacity:1,offset:.5},
      {transform:'scaleX('+(-.94*sign)+') skewY(1deg)',opacity:1,offset:.83},
      {transform:'scaleX('+(-sign)+')',opacity:0}
    ],{duration:950,easing:'ease-in-out'});
    const section=tab===albumTab?$('album'):$('spread');
    section.animate([{opacity:1},{opacity:0}],{duration:476,easing:'ease-in',fill:'none'});
    await wait(475);
    fillBook(n);
    (n===albumTab?$('album'):$('spread')).animate([{opacity:0},{opacity:1}],{duration:460,easing:'ease-out'});
    await flipping.finished;
  }else fillBook(n);
  busy=false;
}
function toBook(n=position()){
  if(busy)return;
  drag=null;frame.print=null;
  const was=mode,first=position();
  state('book');fillBook(first);
  if(was!=='book'&&!reduced)$('desk').animate([{opacity:0,transform:'scale(1.09)'},{opacity:1,transform:'none'}],{duration:700,easing:'ease-out'});
  if(n!==first)turn(n);
  else paperSound();
}
