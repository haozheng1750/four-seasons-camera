const buffer=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const ratio=Math.min(devicePixelRatio||1,2.5,2200/Math.max(w,h));
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  // Keep the horizon, treetop and oar in reach, even on a long phone.
  const vw=Math.max(w,Math.min(h*1.59,w*1.18)),vh=Math.max(h,Math.min(w/1.91,h*1.14));
  frame={x:(w-vw)/2,y:(h-vh)*.42,sx:vw/W,sy:vh/H,w,h,ratio:canvas.width/w};
  if(mode!=='book')paint(performance.now());
}
function screenPoint(e){
  return {x:(e.clientX-frame.x)/frame.sx,y:(e.clientY-frame.y)/frame.sy};
}
function sceneTransform(g){
  const {ratio:r,sx,sy,x,y}=frame;
  g.setTransform(r*sx,0,0,r*sy,x*r,y*r);
}
function glow(g,x,y,r,color){
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,color);grad.addColorStop(1,'rgba(255,195,76,0)');
  g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
}
function dot(g,x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
}
function twinkle(g,x,y,r){
  g.save();g.translate(x,y);g.fillStyle='#fffddd';
  g.beginPath();g.moveTo(0,-r*1.4);g.quadraticCurveTo(1,0,r,0);g.quadraticCurveTo(1,1,0,1.4*r);
  g.quadraticCurveTo(-1,0,-r,0);g.quadraticCurveTo(-1,0,0,-r*1.4);g.fill();g.restore();
}
function cloud(g,x,y,w,pink=0){
  const h=w*.489;
  g.drawImage(pics.cloud,x-w/2,y-h/2,w,h);
  if(pink>0){
    g.save();g.globalAlpha*=pink*.65;g.drawImage(pics.pink,x-w/2,y-h/2,w,h);g.restore();
  }
}
function tintCloud(color){
  const c=buffer(pics.cloud.width,pics.cloud.height),g=c.getContext('2d');
  g.drawImage(pics.cloud,0,0);g.globalCompositeOperation='source-in';
  g.fillStyle=color;g.fillRect(0,0,c.width,c.height);
  return c;
}
function moon(g,x,y,w,h,full=0){
  glow(g,x,y+h*.1,w*.86,'#ffbb2380');
  const color=g.createLinearGradient(x,y-h/2,x,y+h/2);
  color.addColorStop(0,'#fffdda');color.addColorStop(.72,'#ffce47');color.addColorStop(1,'#ffed96');
  g.save();g.translate(x,y-h/2);g.beginPath();g.ellipse(0,0,w/2,h,0,0,Math.PI);
  g.bezierCurveTo(-w*.32,h*(.81-full*.85),w*.32,h*(.81-full*.85),w/2,0);
  g.closePath();g.fillStyle=color;g.fill();g.lineWidth=3;g.strokeStyle='#fff4b7';g.stroke();
  g.clip();
  for(let i=0;i<80;i++)dot(g,Math.cos(i*545)*w*.5,(.5+.5*Math.sin(i*27))*h,1+i%5,'#de913520');
  g.restore();
}
function star(g,x,y,r){
  glow(g,x,y,r*2.8,'#ffb226c9');
  const fill=g.createLinearGradient(x,y-r,x,y+r);
  fill.addColorStop(0,'#fffbd4');fill.addColorStop(.6,'#ffdd54');fill.addColorStop(1,'#ffae22');
  g.beginPath();
  for(let i=0;i<10;i++){
    const angle=i*TAU/10-Math.PI/2,d=r*(i%2?.47:1);
    g.lineTo(x+d*Math.cos(angle),y+d*Math.sin(angle));
  }
  g.closePath();g.fillStyle=fill;g.fill();g.lineJoin='round';g.strokeStyle='#fffbd1';g.lineWidth=3;g.stroke();
  twinkle(g,x,y,r*.54);
}
function constellation(g,s,t=0){
  g.save();g.lineWidth=2.2;g.strokeStyle='rgba(255,224,163,'+(.47+s*.53)+')';
  g.beginPath();g.rect(546,222,238,113);g.stroke();
  if(s>0){
    for(const start of [546,784]){
      g.beginPath();g.moveTo(start,222);g.lineTo(start+(665-start)*s,222-93*s);g.stroke();
    }
  }
  for(let i=0;i<4;i++){
    const x=546+238*(i%2),y=222+113*(i>>1);
    glow(g,x,y,29,'#f49f46b0');twinkle(g,x,y,10+Math.sin(t*2+i*1.7)*3);
  }
  g.restore();
}
function weather(t){
  const c=chapter.id;
  if(c==='c')constellation(ctx,lock===chapter.targets[2]?(reduced?1:ease((t-origin)*2.8)):0,t);
  for(let i=1;i<=(c==='c'?108:c==='b'?23:26);i++){
    const x=(i*463.47+t*(17+i%23)+Math.sin(t*.5+i)*18)%W;
    const y=(i*171.13+t*(c==='a'?4:c==='b'?22:20+i%24))%(H+32);
    if(c==='c')dot(ctx,x,y,1+i%4*.52,'#fff9e5a1');
    if(c==='a')dot(ctx,x,438+y*.51,1+i%4*.44,'#fffab491');
    if(c==='b'){
      ctx.save();ctx.translate(x,y-14);ctx.rotate(i+t*.9);ctx.scale(.26+.09*(i%5),.6);
      ctx.fillStyle=i%2?'#ed7222cf':'#c63d19df';ctx.beginPath();
      ctx.moveTo(0,-16);ctx.quadraticCurveTo(14,-2,0,14);ctx.quadraticCurveTo(-12,2,0,-16);ctx.fill();ctx.restore();
    }
  }
  if(c==='b')for(let i=1;i<75;i++){
    const x=867+(i*511%750),y=582+(i*23%314);
    ctx.fillStyle='rgba(255,222,158,'+(.2+.19*Math.sin(t*1.39+i*24))+')';
    ctx.fillRect(x+Math.sin(t+i)*7,y,4+i%20,1.8);
  }
}
function strands(t,u,x,y){
  for(let i=0;i<3;i++){
    const k=(t*.52+i/3)%1;
    ctx.globalAlpha=(1-k)*u;ctx.lineWidth=3;ctx.strokeStyle='#fff1a0';
    ctx.beginPath();ctx.ellipse(x,y,52+k*190,6+k*31,0,0,TAU);ctx.stroke();
  }
  ctx.globalAlpha=1;
}
function summer(x,y,t,u,index){
  const shade=index===2?u:0;
  const shelter=ease((210-Math.hypot(x-978,y-221))/130);
  ctx.save();ctx.globalAlpha=(.19+.23*shelter+shade*.09)*(1-u*(index===2?0:1));
  const w=335+shade*240;
  const shadowY=Math.max(539,y+345),height=w*(.28+shelter*.22);
  ctx.drawImage(pics.shade,x-205-w*.5,shadowY-height*.46,w,height);
  ctx.restore();
  if(index===1&&u){
    for(let i=1;i<=7;i++){
      const v=ease((u-i*.083)*2.25);
      if(v>0)cloud(ctx,x-i*89*v,y-(78+8*i)*v-29*Math.sin(i*.7)*v,190*v);
    }
  }
  ctx.save();ctx.translate(x,y);
  if(index===0)ctx.rotate(-u*.17+Math.sin(t*4)*.045*u);
  cloud(ctx,0,0,224+u*([150,59,131][index]||0),index===0?u:0);
  ctx.restore();
}
function autumn(x,y,t,u,index,settled){
  let w=177,h=89;
  if(index===0){
    const shift=45*Math.sin(u*TAU)*u;
    x+=shift;
    if(shift)for(const dx of [-85,85]){
      ctx.lineWidth=4;ctx.strokeStyle='#d99547';ctx.beginPath();ctx.moveTo(342+dx,411);ctx.lineTo(x+dx,y-35);ctx.stroke();
    }
  }
  if(index===1){
    w+=91*settled+116*u;h+=20*settled+38*u;x+=132*u;y-=76*u;
    strands(t,settled,x,y+h/2-3);
  }
  if(index===2){
    w+=250*settled;h+=42*settled;y-=4*settled;
    if(u){
      ctx.save();ctx.globalAlpha=u;
      ctx.beginPath();ctx.arc(1359,550,97*u,Math.PI,TAU);ctx.fillStyle='#ffdd83';ctx.fill();
      glow(ctx,1359,545,235,'#ffc743d1');ctx.restore();
    }
  }
  moon(ctx,x,y,w,h,index===2?u:0);
  if(index===2)strands(t,u,x,y+27);
}
function winter(x,y,t,u,index,settled){
  if(index===0){
    for(let i=1;i<23;i++){
      const k=i/23,yy=196+k*508,xx=298+Math.sin(22*k)*k*180;
      const l=ease((u-k*.77)*4);
      if(l){glow(ctx,xx,yy,52*l,'#ff9d10eb');twinkle(ctx,xx,yy,14*l)}
    }
  }
  if(index===1){
    glow(ctx,x,y,99+u*285,'rgba(255,168,38,'+(.55+u*.4)+')');
    glow(ctx,x+72,y-114,u*209+1,'#ffc26f7a');
  }
  if(index===2&&u){
    for(let i=0;i<4;i++)glow(ctx,546+238*(i%2),222+113*(i>>1),66*u,'#ffad39c2');
  }
  star(ctx,x,y,51+(index===1?-12:index===2?-28:2)*settled+u*15+Math.sin(t*2)*1.8);
}
function targetMarks(x,y,t,index){
  if(guide&&guide!==lock&&hintLevel>1){
    const reflection=chapter.id==='s'&&guide===chapter.targets[2];
    const tx=guide.x,ty=reflection?H*.703:guide.y;
    ctx.save();ctx.setLineDash([6,10]);ctx.lineDashOffset=-17*t;ctx.strokeStyle='#fff7d3';ctx.lineWidth=3;
    ctx.shadowColor='#38231c';ctx.shadowBlur=4;
    if(!reflection){
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+tx)*.5,Math.min(y,ty)-79,tx,ty);ctx.stroke();
    }
    ctx.beginPath();ctx.arc(tx,ty,53+Math.sin(3*t)*5,0,TAU);ctx.stroke();ctx.restore();
  }
  let dx=chapter.id==='a'?125:chapter.id==='b'?107:72,dy=70;
  if(chapter.id==='s')dx=dy=index===1?46:90;
  if(chapter.id==='b'&&index===2){dx=224;dy=90}
  if(chapter.id==='b'&&index===1)dx=145;
  ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.strokeStyle=lock?'#ffdf67':'#ffffed';ctx.lineWidth=4;
  ctx.shadowBlur=4;ctx.shadowColor='#2f1e1a9c';
  for(const a of [-1,1])for(const b of [-1,1]){
    ctx.beginPath();ctx.moveTo(a*(dx-23),b*dy);ctx.lineTo(a*dx,b*dy);ctx.lineTo(a*dx,b*(dy-23));ctx.stroke();
    if(lock)twinkle(ctx,a*(dx+5),b*(dy+7),10+Math.sin(t*4+a+b)*5);
  }
  ctx.restore();
}
function plate(g,zoom=1){
  const img=pics[ending.id],width=canvas.width,height=canvas.height;
  const k=Math.min(width/img.width,height/img.height)*zoom;
  const w=img.width*k,h=img.height*k;
  g.setTransform(1,0,0,1,0,0);
  g.fillStyle='#0c191d';g.fillRect(0,0,width,height);
  g.drawImage(img,(width-w)*.5,(height-h)*.5,w,h);
}
let started=0;
function current(now){
  if(!motion)return point;
  const v=ease((now-motion.at)/motion.duration);
  const pos={x:motion.x+(point.x-motion.x)*v,y:motion.y+(point.y-motion.y)*v};
  if(v===1)motion=null;
  return pos;
}
function paint(now){
  if(mode==='book')return;
  if(mode==='result'){plate(ctx);return}
  if(chapter.id!=='s'&&!pics[chapter.id])return;
  const t=now/1000,time=reduced?0:t,age=mode==='magic'?(now-started)/1000:0;
  const printAge=mode==='magic'?age-cueTime():-1;
  if(printAge>=0&&frame.print){printOnDesk(printAge);return}
  const u=ease((age-.26)/2.25),index=chapter.targets.indexOf(lock);
  const settled=lock?(reduced?1:ease((t-origin)*2.65)):0;
  const pos=current(now),x=pos.x,y=pos.y+(drag||lock||reduced?0:Math.sin(t*1.65)*6);
  sceneTransform(ctx);
  if(chapter.id==='s'){
    ctx.drawImage(seaside.render(now,pos,index,mode==='magic',started),0,0,W,H);
    if(mode==='play')targetMarks(x,pos.y,time,index);
    if(printAge>=0)printOnDesk(printAge);
    return;
  }
  ctx.save();
  if(age>0){
    const k=1+.065*ease(age/3.45);
    ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-x,-y);
  }
  ctx.drawImage(pics[chapter.id],0,0,W,H);
  weather(time);
  if(chapter.id==='a')summer(x,y,time,u,index);
  if(chapter.id==='b')autumn(x,y,time,u,index,settled);
  if(chapter.id==='c')winter(x,y,time,u,index,settled);
  if(mode==='play')targetMarks(x,y,time,index);
  if(age>0&&age<3.7)for(let i=0;i<28;i++){
    const r=35+u*(91+6*i),a=i*9+u*.5;
    twinkle(ctx,x+r*Math.cos(a),y+r*Math.sin(a)*.65,Math.sin(u*Math.PI)*(4+i%8));
  }
  ctx.restore();
  if(printAge>=0)printOnDesk(printAge);
}
