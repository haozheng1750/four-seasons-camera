// Original seaside animation, rendered in its own fixed space so the shoreline and reflection move together.
const seaside=(()=>{
const canvas=buffer(1672,941),ctx=canvas.getContext('2d',{alpha:false});
const W=1672,H=941,ratio=1;
const still=reduced,art={};
let frame,targets,lock=-1,hint=-1,ending=-1,started=0,viewing=true,settle=null,sun={};
const plates=['s1','s2','s3'];
const keys=['day','girl','skiff'];
const effects=[['spring-night','spring-orange'],['spring-night'],['spring-run']];
const PI = Math.PI, TAU = PI*2;
const foreshorten=.53;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const cutAt=[3.05,3.48,4.33];
let seed=1905;
const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
const dust=Array.from({length:145},()=>[rand(),rand(),rand(),rand()]);


function refresh(){
  if(art.girl===pics['spring-girl']&&art.day===pics['spring-day']&&art.skiff===pics['spring-skiff'])return;
  for(const key of keys)art[key]=pics['spring-'+key];
  const cool=art.cool=document.createElement('canvas');
  cool.width=art.girl.width;cool.height=art.girl.height;
  const g=cool.getContext('2d');g.drawImage(art.girl,0,0);
  g.globalCompositeOperation='source-atop';
  const shade=g.createLinearGradient(0,0,cool.width,cool.height*.73);
  shade.addColorStop(0,'#281a605e');shade.addColorStop(.58,'#39268633');shade.addColorStop(1,'#0a327754');
  g.fillStyle=shade;g.fillRect(0,0,cool.width,cool.height);
  const boatCel=art.darkBoat=document.createElement('canvas');
  boatCel.width=art.skiff.width;boatCel.height=art.skiff.height;
  const b=boatCel.getContext('2d');b.drawImage(art.skiff,0,0);
  b.globalCompositeOperation='source-atop';b.fillStyle='#121c54b0';b.fillRect(0,0,boatCel.width,boatCel.height);
}
function setup(c){
  refresh();
  const s=Math.min(H*.745,W*.615);
  const left=clamp(.36*W-.89*s,-.155*W,.073*W);
  const top=H-.978*s;
  const bgW=Math.max(W*1.057,H*1.37),bgH=clamp(W/1.78,1.045*H,1.15*H);
  const bx=W*.765-.731*bgW,by=.612*(H-bgH);
  const shore=H*.612;
  const boatWidth=Math.min(W*.126,H*.237);
  const hook={x:W*.578-boatWidth*.93,y:H*.703};
  frame={s,left,top,bgW,bgH,bx,by,shore,hook,boatWidth,r:s*.101};
  // Reflection is foreshortened in the vertical direction on the water plane.
  targets=[{x:left+s*.893,y:top+s*.108},{x:bx+.731*bgW,y:by+.522*bgH},
    {x:hook.x,y:shore-(hook.y-shore)/foreshorten}];
  targets.forEach((p,i)=>Object.assign(c.targets[i],p));
}
function reflection(p){
  return {x:p.x,y:frame.shore+(frame.shore-p.y)*foreshorten};
}

function disk(x,y,r,color) {
  ctx.fillStyle=color; ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
}
function halo(x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'rgba(255,166,56,0)');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function spark(x,y,r,color) {
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r);
  for (let j=1;j<=4;j++) {
    const a=j*PI/2-PI/2;
    ctx.quadraticCurveTo(x,y,x+Math.cos(a)*r*.76,y+Math.sin(a)*r);
  }
  ctx.fill();
}

function sky(t,night,light) {
  const {bx,by,bgW,bgH,s,shore}=frame;
  const x=bx+clamp((light.x-targets[1].x)*.035,-.014*W,-bx),y=by;
  if(night<1)ctx.drawImage(art.day,x,y,bgW,bgH);
  if(night>0){
    ctx.globalAlpha=night;ctx.drawImage(art.night,x,y,bgW,bgH);ctx.globalAlpha=1;
  }
  const late=ease((light.y/H-.32)/.155)*(1-night);
  if(late>0) {
    const dusk=ctx.createLinearGradient(0,0,0,shore);
    dusk.addColorStop(0,'#aa407e31');dusk.addColorStop(.7,'#ff754e52');dusk.addColorStop(1,'#ff9e4328');
    ctx.globalAlpha=late;ctx.fillStyle=dusk;ctx.fillRect(0,0,W,shore);ctx.globalAlpha=1;
  }
  for (const [u,v,a,b] of dust) {
    const pulse=.5+.5*Math.sin(t*(1.2+3*a)+b*85);
    if(night && a<.46) {
      ctx.globalAlpha=night*pulse*.89;
      spark(W*u,v*shore*.88,(1+b*3.6)*Math.min(1,s/390),'#fffddd');
    }
    const fx=light.x+(u-.5)*s*.46,fy=shore+(v**1.5)*bgH*.18;
    if (fx<x+bgW*.627 && fx>x+.16*bgW) {
      ctx.globalAlpha=pulse**2*(1-night*.73)*(.98-v*.5);
      ctx.fillStyle='#fff8c5';
      ctx.fillRect(fx+4*Math.sin(a*23+t*.61),fy,1+(1-v)*a*11,1.1+v);
      if(b>.85) spark(fx,fy,pulse*(1+v*4),'#fffbe5');
    }
  }
  ctx.globalAlpha=1;
  // A loose flock wheels over the water, then gives way to fireflies.
  if(night<1){
    ctx.strokeStyle='#304455';
    ctx.lineCap='round';ctx.globalAlpha=.82*(1-night);
    for(let i=0;i<5;i++){
      const q=dust[i],sz=(.009+.008*q[1])*s;
      const px=((W*.655-t*s*.029+q[0]*s*.24)%(W*1.16)+W*1.16)%(W*1.16)-.08*W;
      const py=H*(.22+.134*q[2])+Math.sin(t*1.5+i)*sz;
      const wing=sz*(.3+.37*Math.sin(t*(3+q[0])+i*3));
      ctx.lineWidth=Math.max(1.15,sz*.19);ctx.beginPath();ctx.moveTo(px-sz,py-wing);
      ctx.quadraticCurveTo(px-sz*.27,py-sz*.48,px,py);
      ctx.quadraticCurveTo(px+sz*.39,py-sz*.54,px+sz*1.14,py-wing*1.15);ctx.stroke();
    }
  }
  ctx.globalAlpha=1;
  if(night){
    halo(x+.731*bgW,y+bgH*.523,bgH*.045,'rgba(255,212,112,'+night*(.54+.34*Math.sin(t*2))+')');
  }
}

function sunshine(x,y,r,t) {
  if(r<.5)return;
  const glow=1+.03*Math.sin(t*2.1);
  halo(x,y,r*3.7*glow,'#ffb44096');
  halo(x,y,r*1.7*glow,'#fff4aca8');
  const fill=ctx.createLinearGradient(x,y-r,x,y+r);
  fill.addColorStop(0,'#fffde0');fill.addColorStop(.45,'#ffeb83');fill.addColorStop(1,'#ff9d30');
  ctx.save();
  ctx.shadowColor='#ffcd51';ctx.shadowBlur=Math.min(r*.45,30)*ratio;
  disk(x,y,r,fill);
  ctx.shadowBlur=0;
  ctx.strokeStyle='#fff9c7';ctx.lineWidth=Math.max(1.2,.037*r);ctx.stroke();
  ctx.clip();
  for (let i=0;i<56;i++){
    const [u,v,a]=dust[i];
    ctx.fillStyle='rgba(255,252,207,'+(.09+v*.17)+')';
    ctx.fillRect(x+(u-.6)*2*r,y+(v-.5)*r*2,a*r*.48,r*.014);
  }
  ctx.restore();
}

function wind(t,night) {
  const {s}=frame;
  for(let i=0;i<20;i++){
    const [u,v,a,b]=dust[i];
    const x=((u*W-t*(.045+a*.09)*s)%(W+80)+W+80)%(W+80)-40;
    const y=H*(.42+.61*v)+s*(.024+.05*a)*Math.sin(t*.96+u*49);
    if(night){
      ctx.globalAlpha=night*(.6+.4*Math.sin(3*t+v*23));
      halo(x,y,7+b*9,'#ffe15a88');disk(x,y,1+a,'#fff6a6');
    }
    if(night<1){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t+v*24)+t*.53);
      ctx.globalAlpha=(1-night)*(.48+a*.5);
      const n=(b*.013+.005)*s;
      ctx.fillStyle=a<.4?'#fffadc':a>.7?'#ffe680':'#ffb7b3';
      ctx.beginPath();ctx.moveTo(-n,0);
      ctx.quadraticCurveTo(n*.5,-n*.75,n,0);ctx.quadraticCurveTo(0,n*.32,-n,0);ctx.fill();
      ctx.restore();
    }
  }
  ctx.globalAlpha=1;
}

function character(t,night) {
  const {s,left,top}=frame;
  const dy=1.6*Math.sin(t*1.6);
  function cel(img) {
    // Flex only the hair and the ribbon, locking the hand and face to the target.
    const cut=.235;
    const dim=img.width;
    const slices=still?1:26;
    for(let i=0;i<slices;i++){
      const u=i/slices, x=cut*u;
      const swing=(1-u)**2*(Math.sin(3.3*t+u*3)+.45*Math.sin(5*t+u*2))*s*.014;
      ctx.drawImage(img,x*dim,0,cut*dim/slices,img.height,left+x*s,top+dy+swing,cut*s/slices+.6,s);
    }
    ctx.drawImage(img,dim*cut,0,dim*(1-cut),img.height,left+cut*s,top+dy,s*(1-cut),s);
  }
  if(ending===0&&night>0) {
    if(night<1)cel(art.girl);
    ctx.globalAlpha=night;cel(art.orange);ctx.globalAlpha=1;
    halo(targets[0].x,targets[0].y,s*.24,'rgba(255,197,65,'+(.38*night)+')');
  } else {
    if(night<1)cel(art.girl);
    if(night>0){ctx.globalAlpha=night;cel(art.cool);ctx.globalAlpha=1}
  }
}

function glitter(t,age,x,y,strength) {
  const {s}=frame;
  ctx.globalAlpha=strength;
  for (const [u,v,a,b] of dust.slice(0,27)) {
    const f=(v+age*.34)%1,d=(.09+.21*f)*s,theta=u*TAU+.15*t;
    spark(x+d*Math.cos(theta),y+Math.sin(theta)*d,s*(.003+a*.014)*Math.sin(f*PI),b>.5?'#fff5ab':'white');
  }
  ctx.globalAlpha=1;
}

function glint(t,light,alpha) {
  const {x,y}=reflection(light);
  const {shore,r}=frame;
  alpha*=(1-ease((y/H-.758)/.05))*(1-ease((x/W-.60)/.055));
  if(y<shore||alpha<=0)return;
  const a=r*.61;
  ctx.save();
  ctx.beginPath();ctx.rect(0,shore,W,H-shore);ctx.clip();
  ctx.globalAlpha=alpha;
  ctx.save();ctx.translate(x,y);ctx.scale(1,.54);ctx.translate(-x,-y);
  halo(x,y,2*a,'#ffd553ac');
  ctx.restore();
  for(let i=-8;i<=8;i++){
    const u=i/8, w=a*Math.sqrt(1-u*u);
    const shift=Math.sin(t*3+i*7)*a*.1;
    ctx.fillStyle=i%3?'#fff292':'#fffede';
    ctx.fillRect(x+shift-w,y+u*a*.53,w*2,Math.max(.8,a*.057));
  }
  ctx.restore();
}

function beacon(t,age,night) {
  const {x,y}=targets[1];
  const sweep=ease((age-.64)/2.8);
  const angle=.21-(.21+Math.atan2(.081*H,.168*W))*sweep;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  const length=Math.hypot(W,H);
  const spread=.16+.14*sweep;
  // Use the same camera for both exposures: only the hour changes inside the light.
  if(sweep>0){
    ctx.save();
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-length,-length*spread);
    ctx.lineTo(-length,length*spread);ctx.closePath();ctx.clip();
    ctx.rotate(-angle);ctx.translate(-x,-y);
    ctx.globalAlpha=.88*night*sweep;
    ctx.drawImage(art.day,frame.bx,frame.by,frame.bgW,frame.bgH);
    ctx.restore();
  }
  const beam=ctx.createLinearGradient(0,0,-W*.74,0);
  beam.addColorStop(0,'#fffbd3e6');beam.addColorStop(.39,'#ffdf9054');beam.addColorStop(1,'#fff79700');
  ctx.globalAlpha=night*ease((age-.63)/1.4);
  ctx.fillStyle=beam;
  for (const width of [spread,spread*.68]){
    ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(-length,-width*length);
    ctx.lineTo(-length,width*length);ctx.lineTo(0,2);ctx.fill();
  }
  ctx.restore();
  sunshine(x,y,frame.r*(.17+.095*(1-night)),t);
  halo(x,y,H*.11,'rgba(255,185,65,'+(.64*night)+')');
}

function boat(t,age,night) {
  const {boatWidth:w,hook}=frame;
  const fishing=ending===2, pull=fishing?ease((age-1.24)/2.05):0;
  const returning=ending===1?ease((age-.74)/3.05):0;
  const opacity=ending===0?1-night:1;
  const shade=night*(1-ease((age-2)/1.24));
  if(!opacity)return;
  const bob=Math.sin(t*2.3)*w*.012;
  const cx=hook.x+w*(.93+returning*.21), cy=hook.y+bob-returning*H*.055;
  const baseX=cx-w*.18,baseY=cy-w*.208;
  const tipX=cx-w*(.93-.34*pull),tipY=cy-w*(.65+.242*pull);
  const dip=(lock===2?.035*Math.sin(9*t):.009*Math.sin(t*4))*(1-pull);
  const floatY=cy+w*(dip-.71*pull);
  ctx.save();
  ctx.globalAlpha=opacity;
  ctx.translate(cx,cy);
  ctx.fillStyle='#15395971';ctx.beginPath();ctx.ellipse(0,0,w*.47,w*.039,0,0,TAU);ctx.fill();
  for(let i=0;i<7;i++){
    ctx.fillStyle=i%2?'#ffe7aeb3':'#f8fdfcaa';
    const dx=Math.sin(t*1.8+i*17)*.025;
    ctx.fillRect(w*(i%2?.21+dx:dx-.54),w*(.015+.014*i),w*dust[i][1]*.36,1.25);
  }
  ctx.rotate(Math.sin(t*1.8)*.012);
  const h=w*art.skiff.height/art.skiff.width;
  ctx.drawImage(art.skiff,-w*.5,-h,w,h);
  if(night && ending!==0){
    ctx.globalAlpha=.72*shade;
    ctx.drawImage(art.darkBoat,-w*.5,-h,w,h);
    ctx.globalAlpha=1;
    halo(w*.3,-w*.2,w*.19,'#ffbe5499');disk(w*.3,-w*.2,w*.022,'#fff8c0');
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha=opacity;
  ctx.lineCap='round';
  ctx.strokeStyle=shade>.6?'#f3d5a3':'#623a26';
  ctx.lineWidth=clamp(w*.014,1.6,3.5);
  ctx.beginPath();ctx.moveTo(baseX,baseY);
  ctx.quadraticCurveTo(tipX+w*.27,tipY-.21*w,tipX,tipY);ctx.stroke();
  ctx.strokeStyle=shade>.6?'#ffefc1ba':'#253e46b5';ctx.lineWidth=Math.max(w*.007,1);
  ctx.beginPath();ctx.moveTo(tipX,tipY);
  ctx.quadraticCurveTo(tipX-.016*w,tipY+(floatY-tipY)*.5,tipX,floatY);ctx.stroke();
  const d=Math.max(3.7,w*.036);
  ctx.strokeStyle='#fffee2';
  if(pull<.2)for(let i=0;i<2;i++){
    const f=(t*.86+i*.5)%1;
    ctx.globalAlpha=(1-f)*.9*opacity;ctx.beginPath();ctx.ellipse(tipX,cy+d*.46,d*(1.3+3.1*f),d*(.33+f),0,0,TAU);ctx.stroke();
  }
  ctx.globalAlpha=opacity;
  disk(tipX,floatY,d*1.2,'#47342a');disk(tipX,floatY,d,'#fff5cd');
  ctx.fillStyle='#ed4c21';ctx.beginPath();ctx.arc(tipX,floatY,d,PI,TAU);ctx.fill();
  if(fishing){
    const lift=ease((age-1.22)/.85);
    sunshine(tipX,floatY+d*1.53,lift*frame.r*.44,t);
    for(const [u,v,a] of dust.slice(5,21)){
      const p=clamp((age-1.45-u*.3)/1.26);
      if(p>0&&p<1)disk(hook.x+(v-.46)*p*w*.89,hook.y-Math.sin(p*PI)*a*w*.48,(1-p)*3,'#fff9be');
    }
    for(const [u,v] of dust.slice(0,10)){
      const fall=clamp((age-2.25-u*1.15)/.75);
      if(fall>0&&fall<1)disk(tipX+(v-.5)*w*.15,floatY+d*3+fall*fall*(cy-floatY-d*3),d*.38*Math.sin(fall*PI),'#fff1a6');
    }
  }
  ctx.restore();
}

function runToSea(age){
  const p=ease((age-1.45)/2.55);
  const size=H*(.495-.235*p);
  const stride=p===1?0:Math.floor((age-1.45)*8)%4;
  const x=W*(.405+.337*p),y=H*(1.50-.677*Math.pow(p,.5))+.008*H*Math.cos(p*40);
  const cw=art.run.width/2,ch=art.run.height/2;
  ctx.fillStyle='#3b301959';ctx.beginPath();ctx.ellipse(x,y-size*.066,size*.21,size*.036,0,0,TAU);ctx.fill();
  ctx.drawImage(art.run,cw*(stride%2),ch*Math.floor(stride/2),cw,ch,x-size*.5,y-size,size,size);
}

function framing(zoom=1){
  const img=art[plates[ending]];
  // Allow a little bleed, but keep the lantern roof and the fishing line in shot.
  const fit=Math.min(W/img.width,H/img.height);
  const scale=viewing?fit:Math.min(Math.max(W/img.width,H/img.height),fit*1.1)*zoom;
  const w=img.width*scale,h=img.height*scale;
  const top=(H-h)*(h>H?[.42,.24,.105][ending]:.5);
  return {img,x:(W-w)/2,y:top,w,h};
}

function paint(now) {
  const age=(now-started)/1000;
  const night=ending===0||ending===1?ease((age-.38)/2.45):0;
  const t=still?0:now*.001;
  const rewind=ending===2?ease((age-.45)/1.05):0;
  const arrival=settle?ease((now-settle.time)/390):1;
  const pos=arrival===1?sun:{x:settle.x+(sun.x-settle.x)*arrival,y:settle.y+(sun.y-settle.y)*arrival};
  const light={x:pos.x,y:pos.y+rewind*(frame.hook.y-pos.y)};
  let zoom=1;
  if(ending===0){
    const pan=ease((age-1.35)/2.18);
    const {x,y,w,h}=framing(1.028);
    light.x+=pan*(x+w*.57-light.x);
    light.y+=pan*(y+h*.27-light.y);
    zoom+=pan*(.57*w/frame.s-1);
  }
  sky(t,night,light);
  glint(t,light,(1-night)*(1-ease(rewind*6)));
  if(ending<0){
    const radius=frame.r*(lock===1?1-.735*arrival:1);
    sunshine(pos.x,pos.y,radius,t);

  } else if(ending===0 && night<1){
    ctx.globalAlpha=1-night;sunshine(light.x,light.y,frame.r*zoom,t);ctx.globalAlpha=1;
  } else if(ending===1){
    if(arrival<1)sunshine(pos.x,pos.y,frame.r*(1-.735*arrival),t);
    else beacon(t,age,night);
  } else if(ending===2){
    sunshine(light.x,light.y,frame.r*(1-rewind),t);
    glitter(t,age,light.x,light.y,1-rewind);
  }
  boat(t,age,night);
  const leave=ending===2?ease((age-1.25)/1.4):ending===1?ease((age-.56)/1.85):0;
  if(leave<1){
    ctx.save();ctx.translate(-leave*frame.s,leave*frame.s*.11);
    if(ending===0&&zoom!==1){
      ctx.translate(light.x,light.y);ctx.scale(zoom,zoom);ctx.translate(-sun.x,-sun.y);
    }
    character(t,night);ctx.restore();
  }
  if(ending===2&&age>=2.28)runToSea(age-.83);
  if(ending===0)glitter(t,age,light.x,light.y,night);
  wind(t,night);
  if(lock>=0 && ending<0){
    const focus=lock===2?reflection(pos):pos;
    const d=frame.r*[1.28,.54,.63][lock];
    for(let i=0;i<4;i++){
      const a=i*PI*.5-.6;
      spark(focus.x+Math.cos(a)*d,focus.y+Math.sin(a)*d,frame.r*(.14+.09*Math.sin(t*5+i)),'#fffbd1');
    }
  }
}


function render(now,p,locked,shot,at){
  refresh();
  lock=locked;sun=p;ending=shot?lock:-1;started=at;
  if(shot){
    art[plates[ending]]=pics[plates[ending]];
    art.night=pics['spring-night'];art.orange=pics['spring-orange'];art.run=pics['spring-run'];
  }
  paint(now);
  return canvas;
}
return {setup,render,assets:keys.map(key=>'spring-'+key),effects,cue:index=>cutAt[index]};
})();
