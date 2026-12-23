// The negative keeps the last live frame. Pigment travels across the paper from
// a different focal point in each illustration, with no blended double exposures.
const printTime=4.95;
const focusPoints={
  s1:[.57,.26],s2:[.74,.32],s3:[.53,.58],
  a1:[.63,.36],a2:[.18,.32],a3:[.48,.53],
  b1:[.40,.55],b2:[.43,.66],b3:[.50,.50],
  c1:[.33,.13],c2:[.41,.53],c3:[.59,.13]
};
function cueTime(){
  return chapter.id==='s'?seaside.cue(chapter.targets.indexOf(ending)):2.34;
}
const mix=(a,b,t)=>a+(b-a)*t;
function smoothing(x){
  const t=clamp(x);return t*t*t*(10+t*(-15+6*t));
}
function washField(w,h,focus){
  const [cx,cy]=focus;
  const reach=Math.hypot(Math.max(cx,1-cx),.67*Math.max(cy,1-cy));
  const dist=new Float32Array(w*h);
  // Layered, smoothly interpolated noise makes the advancing wet edge irregular.
  let seed=8761;
  for(let pitch=64;pitch>=2;pitch/=2){
    const cols=2+Math.floor(w/pitch),rows=2+Math.floor(h/pitch);
    const grid=Float32Array.from({length:cols*rows},()=>{
      seed=seed*16807%2147483647;return seed/2147483647-.5;
    });
    const amount=.28*Math.pow(pitch/64,.69);
    for(let y=0;y<h;y++){
      const iy=Math.floor(y/pitch),fy=ease(y/pitch-iy);
      for(let x=0;x<w;x++){
        const ix=Math.floor(x/pitch),fx=ease(x/pitch-ix),k=iy*cols+ix;
        const a=mix(grid[k],grid[k+1],fx),b=mix(grid[k+cols],grid[k+cols+1],fx);
        dist[y*w+x]+=mix(a,b,fy)*amount;
      }
    }
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,d=Math.hypot(x/w-cx,.67*(y/h-cy))/reach;
    dist[i]=clamp(d+dist[i]*ease(d*3));
  }
  return dist;
}
function paperTexture(g,x,y,w,h){
  const k=pics.book.width/W;
  g.drawImage(pics.book,249*k,134*k,462*k,536*k,x,y,w,h);
}
function negative(){
  const live=buffer(canvas.width,canvas.height);
  live.getContext('2d').drawImage(canvas,0,0);
  const w=320,h=180,mask=buffer(w,h),m=mask.getContext('2d');
  const layer=buffer(Math.min(canvas.width,1500),Math.round(Math.min(canvas.width,1500)*9/16));
  const dist=washField(w,h,focusPoints[ending.id]);
  const rgba=m.createImageData(w,h);
  const paper=buffer(1200,800),g=paper.getContext('2d');
  g.save();
  g.shadowColor='#3218089c';g.shadowOffsetY=16;g.shadowBlur=24;
  g.fillStyle='#fff4dc';g.fillRect(78,70,1044,662);
  g.restore();
  paperTexture(g,78,70,1044,662);
  g.fillStyle='rgba(255,251,238,.73)';g.fillRect(78,70,1044,662);
  return {live,layer,mask,rgba,m,dist,paper};
}
function wash(p){
  const {m,rgba,dist,mask,layer}=frame.print;
  for(let i=0;i<dist.length;i++){
    // A pale wash reaches the paper first; the denser pigments settle behind it.
    const t=p*1.76-dist[i];
    rgba.data[i*4+3]=255*(.32*ease(t/.42)+.68*ease((t-.14)/.62));
  }
  m.putImageData(rgba,0,0);
  const g=layer.getContext('2d');
  g.globalCompositeOperation='source-over';
  g.drawImage(pics[ending.id],0,0,layer.width,layer.height);
  g.globalCompositeOperation='destination-in';
  g.drawImage(mask,0,0,layer.width,layer.height);
  return layer;
}
function printOnDesk(t){
  if(!frame.print)frame.print=negative();
  const {live,paper}=frame.print,img=pics[ending.id];
  const w=canvas.width,h=canvas.height,fit=Math.min(w/img.width,h/img.height);
  const lift=smoothing(t/1.52),close=smoothing((t-3.40)/1.55);
  const tilt=.046*(chapter.id==='b'||chapter.id==='s'?-1:1);
  const ratio=img.width/img.height,sw=img.width*fit,sh=img.height*fit;
  const paperHeight=Math.min(h*.695,w*.84/ratio);
  const p=mix(mix(w,paperHeight*ratio,lift),sw,close);
  const q=mix(mix(h,paperHeight,lift),sh,close);
  const rim=.022*p,footer=.077*p;
  const turn=tilt*(lift-close)*(1+.25*Math.sin(t*1.1));
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  const k=Math.max(w/pics.desk.width,h/pics.desk.height)*(1+.052*(1-lift));
  const dw=k*pics.desk.width,dh=k*pics.desk.height;
  ctx.drawImage(pics.desk,(w-dw)/2,(h-dh)/2,dw,dh);
  ctx.fillStyle='rgba(12,25,29,'+close+')';ctx.fillRect(0,0,w,h);
  ctx.translate(w*.5,h*.5-(footer-rim)*.5*(lift-close));
  ctx.rotate(turn);ctx.translate(-p*.5,-q*.5);
  ctx.globalAlpha=1-close;
  const paperScale=(q+rim+footer)/662;
  ctx.drawImage(paper,-.1*p,-rim-70*paperScale,p*1.2,800*paperScale);
  ctx.globalAlpha=1;
  const expose=smoothing((t-.18)/1.17);
  if(expose<1){
    ctx.globalAlpha=1-expose;
    ctx.drawImage(live,0,0,p,q);
    ctx.globalAlpha=1;
  }
  const spread=clamp((t-1.1)/2.18);
  if(spread>0){
    ctx.drawImage(spread===1?img:wash(spread),0,0,p,q);
    if(spread<1){
      ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.32*(1-spread);
      paperTexture(ctx,0,0,p,q);
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    }
  }
  ctx.globalAlpha=ease((t-1.62)/.98)*(1-close);
  ctx.fillStyle='#76412e';ctx.textBaseline='middle';
  ctx.font='bold '+(p*.029)+'px "Kaiti SC",STKaiti,serif';
  ctx.fillText(ending.title,.012*p,q+footer*.49);
  ctx.textAlign='right';ctx.font=(p*.023)+'px "Kaiti SC",STKaiti,serif';
  ctx.fillText(chapter.place+'　'+chapter.date.split(' · ')[0],p*.994,q+footer*.49);
  ctx.restore();
}
