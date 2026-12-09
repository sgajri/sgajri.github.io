// Interactive neural network: a gentle magnetic field and clickable signal pulses.
const svg = document.querySelector('.network-svg');
const edgesGroup = document.getElementById('network-edges');
const nodesGroup = document.getElementById('network-nodes');
const NS = 'http://www.w3.org/2000/svg';
const points = [
  [42,170],[88,99],[148,51],[213,62],[297,34],[391,80],[485,139],
  [516,232],[489,327],[455,427],[376,489],[291,469],[198,500],
  [113,452],[59,356],[25,260],[145,189],[108,280],[149,360],
  [215,428],[326,410],[421,360],[463,257],[431,167],[360,130],[284,107],
  [222,156],[191,285],[239,362],[336,335],[385,272]
];
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pairs = [];
points.forEach((p,i)=>points.forEach((q,j)=>{
  if(j<=i) return;
  const d=Math.hypot(p[0]-q[0],p[1]-q[1]);
  if(d<142 && pairs.filter(e=>e[0]===i||e[1]===i).length<4) pairs.push([i,j]);
}));
const edgeElements = pairs.map(([i,j])=>{
  const e=document.createElementNS(NS,'line');
  e.setAttribute('class','network-edge');
  e.setAttribute('stroke','#b8b9dc');
  e.setAttribute('stroke-width','1.4');
  e.setAttribute('opacity','.65');
  edgesGroup.appendChild(e);
  return e;
});
const nodeElements = points.map(([x,y],i)=>{
  const c=document.createElementNS(NS,'circle');
  c.setAttribute('r',i%5===0?'6':'4');
  c.setAttribute('fill',i%4===0?'#b6a5d8':'#acbddc');
  c.setAttribute('class','network-node');
  nodesGroup.appendChild(c);
  return c;
});
// This halo indicates the reach of the cursor without interrupting the brain artwork.
const halo=document.createElementNS(NS,'circle');
halo.setAttribute('class','network-cursor-halo');
halo.setAttribute('r','75');
halo.setAttribute('fill','url(#cursor-halo-gradient)');
halo.setAttribute('pointer-events','none');
svg.insertBefore(halo,edgesGroup);
const positions=points.map(p=>[...p]);
let cursor=null, frames=0, active=false, running=false;
let pulseStart=0, pulseSource=-1;
function toSvgPosition(event){
  const pt=svg.createSVGPoint(); pt.x=event.clientX; pt.y=event.clientY;
  const matrix=svg.getScreenCTM();
  if(!matrix)return null;
  const result=pt.matrixTransform(matrix.inverse());
  return [result.x,result.y];
}
function render(time){
  running=true;
  let changing=false;
  positions.forEach((pos,i)=>{
    const [bx,by]=points[i];
    let tx=bx,ty=by;
    if(cursor && !prefersReducedMotion){
      const dx=bx-cursor[0],dy=by-cursor[1];
      const dist=Math.hypot(dx,dy);
      if(dist<155 && dist>0.01){
        const influence=Math.pow(1-dist/155,1.6);
        const push=47*influence;
        tx=bx+dx/dist*push;
        ty=by+dy/dist*push;
      }
    }
    const smoothing=prefersReducedMotion?1:.19;
    pos[0]+=(tx-pos[0])*smoothing;
    pos[1]+=(ty-pos[1])*smoothing;
    if(Math.abs(tx-pos[0])+Math.abs(ty-pos[1])>.12)changing=true;
    const near=cursor?Math.hypot(pos[0]-cursor[0],pos[1]-cursor[1]):999;
    const intensity=Math.max(0,1-near/165);
    const pulseDistance=pulseSource>=0?Math.hypot(bx-points[pulseSource][0],by-points[pulseSource][1]):999;
    const pulseAge=(time-pulseStart)/1000;
    const wave=pulseSource>=0&&pulseAge<1.5?Math.max(0,1-Math.abs(pulseDistance-pulseAge*390)/58):0;
    const glow=Math.max(intensity,wave);
    const el=nodeElements[i];
    el.setAttribute('cx',pos[0].toFixed(2));
    el.setAttribute('cy',pos[1].toFixed(2));
    el.setAttribute('r',(i%5===0?6:4)+(glow*3.6));
    el.setAttribute('fill',glow>.13?'#9281c8':i%4===0?'#b6a5d8':'#acbddc');
    el.style.filter=glow>.26?`drop-shadow(0 0 ${Math.round(glow*11)}px #a48ce0)`:'';
    el.style.opacity=String(.82+.18*glow);
  });
  edgeElements.forEach((el,k)=>{
    const [i,j]=pairs[k];
    const a=positions[i],b=positions[j];
    el.setAttribute('x1',a[0].toFixed(2));el.setAttribute('y1',a[1].toFixed(2));
    el.setAttribute('x2',b[0].toFixed(2));el.setAttribute('y2',b[1].toFixed(2));
    const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
    const d=cursor?Math.hypot(mx-cursor[0],my-cursor[1]):999;
    const near=Math.max(0,1-d/145);
    const pulseAge=(time-pulseStart)/1000;
    const dWave=pulseSource>=0?Math.hypot(mx-points[pulseSource][0],my-points[pulseSource][1]):999;
    const wave=pulseSource>=0&&pulseAge<1.5?Math.max(0,1-Math.abs(dWave-pulseAge*390)/75):0;
    const intensity=Math.max(near,wave);
    el.setAttribute('stroke',intensity>.12?'#8f79c4':'#b8b9dc');
    el.setAttribute('stroke-width',(1.4+intensity*2.6).toFixed(2));
    el.setAttribute('opacity',(.55+intensity*.45).toFixed(2));
  });
  if(cursor){halo.setAttribute('cx',cursor[0]);halo.setAttribute('cy',cursor[1]);}
  halo.style.opacity=cursor?'.9':'0';
  const animatingPulse=pulseSource>=0 && (time-pulseStart)<1500;
  if(changing||cursor||animatingPulse){requestAnimationFrame(render);}else{running=false;}
}
function ensureAnimation(){if(!running)requestAnimationFrame(render);}
function sendPulse(point){
  let nearest=0,best=Infinity;
  points.forEach((p,i)=>{const d=Math.hypot(p[0]-point[0],p[1]-point[1]);if(d<best){best=d;nearest=i;}});
  pulseSource=nearest;
  pulseStart=performance.now();
  const ring=document.createElementNS(NS,'circle');
  ring.setAttribute('class','network-click-ring');
  ring.setAttribute('cx',points[nearest][0]);ring.setAttribute('cy',points[nearest][1]);ring.setAttribute('r','5');
  ring.setAttribute('fill','none');ring.setAttribute('stroke','#9f86d3');ring.setAttribute('stroke-width','3');
  nodesGroup.appendChild(ring);
  if(!prefersReducedMotion){
    ring.animate([{r:5,opacity:1,'stroke-width':3},{r:85,opacity:0,'stroke-width':1}],{duration:950,easing:'ease-out'}).onfinish=()=>ring.remove();
  }else{ring.remove();}
  ensureAnimation();
}
svg?.addEventListener('pointermove',event=>{
  if(event.pointerType==='touch')return;
  cursor=toSvgPosition(event);
  ensureAnimation();
});
svg?.addEventListener('pointerleave',()=>{cursor=null;ensureAnimation();});
svg?.addEventListener('click',event=>{const pt=toSvgPosition(event);if(pt)sendPulse(pt);});
ensureAnimation();
const menu=document.getElementById('mobile-toggle');const navLinks=document.getElementById('nav-links');
menu?.addEventListener('click',()=>{const open=navLinks.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');menu.textContent=open?'✕':'☰';});
navLinks?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{navLinks.classList.remove('open');menu?.setAttribute('aria-expanded','false');if(menu)menu.textContent='☰';}));
document.getElementById('year').textContent=new Date().getFullYear();


// Interactive Gaussian random walks: physical 1D/2D/3D coordinates.
// The 3D view uses a rotatable perspective camera, depth sorting and zoom.
(()=>{
  const canvas=document.getElementById('walk-canvas');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const play=document.getElementById('walk-play');
  const reset=document.getElementById('walk-reset');
  const stepLabel=document.getElementById('walk-step');
  const status=document.getElementById('walk-status');
  const dimLabel=document.getElementById('walk-dim-label');
  const hint=document.getElementById('walk-hint');
  const dimButtons=[...document.querySelectorAll('.walk-dim')];
  const n=180,maxStep=100;
  let dimension=1,step=0,particles=[],playing=false,frameId=0,lastTick=0;
  let yaw=-.57,pitch=.35,zoom=1,dragging=false,dragX=0,dragY=0;
  const normal=()=>{const u=Math.max(Math.random(),1e-10),v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
  function update(){
    stepLabel.textContent=`Step ${step} / ${maxStep}`;
    status.textContent=step===0?'Ready to run':step===maxStep?'Simulation complete':playing?'Particles are spreading...':'Paused';
    play.textContent=playing?'Ⅱ Pause':step===maxStep?'▶ Run again':'▶ Run simulation';
    dimLabel.textContent=dimension===1?'1D · x-axis':dimension===2?'2D · x / y axes':'3D · x / y / z';
    hint.hidden=dimension!==3;
    canvas.classList.toggle('is-3d',dimension===3);
  }
  function init(){particles=Array.from({length:n},()=>[0,0,0]);step=0;lastTick=0;draw();update()}
  // Camera coordinates: yaw around the vertical axis, pitch upward/downward.
  function camera([x,y,z]){
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const X=cy*x+sy*z;
    const Z=-sy*x+cy*z;
    return [X,cp*y-sp*Z,sp*y+cp*Z];
  }
  // Focal-length perspective: farther points are smaller, not just a 2D skew.
  function project(p){
    const [x,y,z]=camera(p),distance=53, focal=690*zoom;
    const factor=focal/(distance+z);
    return [canvas.width/2+x*factor,canvas.height/2-y*factor,z,factor];
  }
  function line3(a,b,color='#d2d5e7',width=1){
    const A=project(a),B=project(b);
    ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();
  }
  function draw3D(){
    const side=17;
    // Reference cube and axis lines rotate with the camera.
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++){
      const p=[j?side:-side,k?side:-side,0];
      if(i===0){line3([-side,j?side:-side,k?side:-side],[side,j?side:-side,k?side:-side]);}
      if(i===1){line3([j?side:-side,-side,k?side:-side],[j?side:-side,side,k?side:-side]);}
      if(i===2){line3([j?side:-side,k?side:-side,-side],[j?side:-side,k?side:-side,side]);}
    }
    line3([-side,0,0],[side,0,0],'#ae8dc5',2.2);
    line3([0,-side,0],[0,side,0],'#729cbf',2.2);
    line3([0,0,-side],[0,0,side],'#85a69e',2.2);
    ctx.font='bold 15px system-ui, sans-serif';
    for(const [axis,color,p] of [['x','#9a72b6',[side+2,0,0]],['y','#638fb6',[0,side+2,0]],['z','#6f9c92',[0,0,side+2]]]){
      const a=project(p);ctx.fillStyle=color;ctx.fillText(axis,a[0],a[1]);
    }
    // Painter's algorithm: draw farthest particles first. Particle sizes change
    // with depth; the underlying random walk itself is 3-dimensional.
    const cloud=particles.map((p,i)=>({q:project(p),i})).sort((a,b)=>b.q[2]-a.q[2]);
    for(const {q,i} of cloud){
      const [x,y,z,f]=q;
      if(x<-8||x>canvas.width+8||y<-8||y>canvas.height+8)continue;
      const r=Math.max(1.4,Math.min(5.6,3.35*f/(690/53)));
      ctx.fillStyle=i%3===0?'rgba(154,123,207,.78)':'rgba(105,168,207,.76)';
      ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
    }
    if(step===0){ctx.fillStyle='#6d7894';ctx.font='14px system-ui, sans-serif';ctx.textAlign='center';ctx.fillText('All particles begin at the origin',canvas.width/2,canvas.height/2+62);ctx.textAlign='start'}
  }
  function draw2D(){
    const w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,scale=dimension===1?18:11.5;
    ctx.strokeStyle='#eff0f7';ctx.lineWidth=1;
    for(let x=cx%40;x<w;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
    for(let y=cy%40;y<h;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
    ctx.strokeStyle='#c3cbe0';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(w,cy);ctx.moveTo(cx,0);ctx.lineTo(cx,h);ctx.stroke();
    ctx.fillStyle='#79819a';ctx.font='12px system-ui, sans-serif';ctx.fillText('0',cx+7,cy-8);
    particles.forEach(([x,y],i)=>{
      const px=cx+x*scale, py=dimension===1?cy+((i*37)%19-9)*.55:cy-y*scale;
      if(px<3||px>w-3||py<3||py>h-3)return;
      ctx.beginPath();ctx.arc(px,py,dimension===1?3.4:3.1,0,2*Math.PI);
      ctx.fillStyle=i%3===0?'rgba(146,122,201,.77)':'rgba(111,171,210,.74)';ctx.fill();
    });
    if(step===0){ctx.fillStyle='#6d7894';ctx.font='14px system-ui, sans-serif';ctx.textAlign='center';ctx.fillText('All particles begin at the origin',cx,cy+44);ctx.textAlign='start'}
  }
  function draw(){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);dimension===3?draw3D():draw2D()}
  function pause(){playing=false;cancelAnimationFrame(frameId);frameId=0;update()}
  function advance(){if(step>=maxStep){pause();return}particles.forEach(p=>{for(let j=0;j<dimension;j++)p[j]+=normal()});step++;draw();update()}
  function tick(t){if(!playing)return;if(!lastTick||t-lastTick>=70){advance();lastTick=t}if(playing)frameId=requestAnimationFrame(tick)}
  play.addEventListener('click',()=>{if(playing){pause();return}if(step>=maxStep)init();playing=true;update();frameId=requestAnimationFrame(tick)});
  reset.addEventListener('click',()=>{pause();init()});
  dimButtons.forEach(b=>b.addEventListener('click',()=>{pause();dimension=Number(b.dataset.dim);dimButtons.forEach(el=>{const selected=el===b;el.classList.toggle('active',selected);el.setAttribute('aria-pressed',String(selected))});init()}));
  // Pointer drag rotates the actual 3D coordinate frame. Touch also works.
  canvas.addEventListener('pointerdown',e=>{if(dimension!==3)return;dragging=true;dragX=e.clientX;dragY=e.clientY;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!dragging||dimension!==3)return;yaw+=(e.clientX-dragX)*.009;pitch=Math.max(-1.45,Math.min(1.45,pitch+(e.clientY-dragY)*.009));dragX=e.clientX;dragY=e.clientY;draw()});
  function stopDrag(){dragging=false}
  canvas.addEventListener('pointerup',stopDrag);canvas.addEventListener('pointercancel',stopDrag);canvas.addEventListener('lostpointercapture',stopDrag);
  canvas.addEventListener('wheel',e=>{if(dimension!==3)return;e.preventDefault();zoom=Math.max(.5,Math.min(2.1,zoom*Math.exp(-e.deltaY*.001)));draw()},{passive:false});
  canvas.addEventListener('keydown',e=>{if(dimension!==3)return;const deltas={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};if(deltas[e.key]){e.preventDefault();yaw+=deltas[e.key][0];pitch=Math.max(-1.45,Math.min(1.45,pitch+deltas[e.key][1]));draw()}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
  init();
})();
