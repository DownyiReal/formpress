// The same artwork is used on the SVG sheet, at icon size and on a curved label.
const historyStack = [], futureStack = [];
let last = {...state}, view = 'mark', yaw = -0.12, gesture, texture;
const markDraw = draw;
function remember() {
  if (Object.keys(state).every(k => state[k] === last[k])) return;
  historyStack.push(last);
  if (historyStack.length > 60) historyStack.shift();
  last = {...state};
  futureStack.length = 0;
  refresh();
}
function move(from, into) {
  if (!from.length) return;
  into.push({...state});
  Object.assign(state, from.pop());
  last = {...state};
  draw();
}
$('undo').onclick = () => move(historyStack, futureStack);
$('redo').onclick = () => move(futureStack, historyStack);
document.addEventListener('keydown', e => {
  if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z' || $('manual').open) return;
  e.preventDefault();
  $(e.shiftKey ? 'redo' : 'undo').click();
});
for (const el of document.querySelectorAll('#sliders input, #ink, #paper, #transparent, #style'))
  el.addEventListener('change', remember);
for (const el of document.querySelectorAll('#presets button,#reset,#swap,#random'))
  el.addEventListener('click', remember);
const clamp = (n, low, high) => Math.min(high, Math.max(low,n));
function paintCan() {
  const ctx = $('pack').getContext('2d');
  ctx.clearRect(0,0,1440,1000);
  ctx.save();
  ctx.translate(730,501);
  ctx.scale(1,.125);
  const shadow=ctx.createRadialGradient(35,3160,1,35,3160,378);
  shadow.addColorStop(0,'#0007');shadow.addColorStop(1,'#0000');
  ctx.fillStyle=shadow;ctx.fillRect(-350,2730,800,860);
  ctx.restore();
  ctx.save();
  ctx.translate(720,473);
  ctx.rotate(-.16);
  const ellipse = (y, rx, ry, fill) => {
    ctx.beginPath();ctx.ellipse(0,y,rx,ry,0,0,2*Math.PI);
    ctx.fillStyle=fill;ctx.fill();
  };
  const aluminum=ctx.createLinearGradient(-188,0,188,0);
  ['#353432','#dddcd8','#777774','#fff','#cac8c3','#646461','#bdbdb7','#3a3b3c','#e7e5df']
    .forEach((col,i)=>aluminum.addColorStop(i/8,col));
  ctx.fillStyle=aluminum;
  ctx.fillRect(-167,360,334,30);
  ellipse(390,167,18,aluminum);
  const shape = new Path2D('M-170 -382 Q-165 -364 -195 -326 L-195 340 Q-195 357 -166 386 Q0 419 166 386 Q195 357 195 340 L195 -326 Q165 -364 170 -382Z');
  ctx.fillStyle=state.paper;
  ctx.fill(shape);
  ctx.save();ctx.clip(shape);
  if (texture) {
    // Orthographic projection. Each screen column spans a different angular interval.
    for(let x=-195;x<195;x++) {
      const u = Formpress.project(x,195,yaw);
      if (u>=0 && u<1) {
        const v=Formpress.project(x+1,195,yaw);
        ctx.drawImage(texture, u*512, 0, Math.max(.5,(v-u)*512), 512, x, -216+20*Math.sqrt(1-(x/195)**2), 1.15, 390);
      }
    }
  }
  ctx.fillStyle=state.ink;
  ctx.textAlign='center';
  ctx.font='bold 17px monospace';
  ctx.fillText('F O R M P R E S S',0,-246);
  ctx.font='16px monospace';
  ctx.fillText('330 mL',0,317);
  const shade=ctx.createLinearGradient(-195,0,195,0);
  [[0,'#0008'],[.065,'#0002'],[.15,'#fff2'],[.22,'#fff5'],[.32,'#fff1'],[.48,'#fff0'],[.77,'#0003'],[.94,'#0007'],[1,'#ffffff2e']]
    .forEach(([pos,col])=>shade.addColorStop(pos,col));
  ctx.fillStyle=shade;ctx.fillRect(-195,-395,390,800);
  const neck=ctx.createLinearGradient(0,-390,0,-295);
  neck.addColorStop(0,'#0008');neck.addColorStop(.55,'#fff3');neck.addColorStop(1,'#fff0');
  ctx.fillStyle=neck;ctx.fillRect(-195,-390,390,96);
  ctx.restore();
  ellipse(-380,174,21,aluminum);ellipse(-389,174,18,'#eceae6');
  ellipse(-390,167,15,aluminum);ellipse(-389,155,12,'#959593');
  ellipse(-390,65,8,'#565659');ellipse(-389,35,7,'#eee');
  ctx.restore();
}
function raster(svg) {
  const img = new Image();
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  return img.decode().then(()=>img);
}
let current = 0;
function refresh() {
  $('undo').disabled = !historyStack.length;
  $('redo').disabled = !futureStack.length;
  $('art').hidden = view!=='mark';
  $('pack').hidden = view!=='pack';
  $('icons').hidden = view!=='icon';
  $('hint').textContent = {mark:'Drag to sculpt', pack:'Drag to rotate the mark', icon:'Actual CSS pixels'}[view];
  $('png').textContent = view==='pack' ? 'Save mockup PNG ↓' : 'Save PNG ↓';
  $('scale').hidden = view==='pack';
  $('kit').hidden = view !== 'icon';
  const id=++current;
  if (view==='pack') {
    $('sheet').style.background='#e3e1dc';
    $('sheet').style.color='#17171b';
    raster(mark({...state,transparent:true})).then(img=>{
      if(id===current){texture=img;paintCan()}
    });
  } else if (view==='icon') {
    $('icons').replaceChildren();
    for(const size of [16,24,32,64,128]){
      const cell=document.createElement('span');
      cell.innerHTML=mark({...state,transparent:true});
      const icon=cell.firstElementChild;
      icon.setAttribute('width',size);
      icon.setAttribute('height',size);
      cell.append(size+'px'); $('icons').append(cell);
    }
  }
}
draw = function(){markDraw();refresh()};
document.querySelectorAll('[data-view]').forEach(button=>{
  button.onclick = () => {
    view=button.dataset.view;
    document.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed',el===button));
    draw();
  };
});
$('pack').onkeydown = e => {
  if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return;
  e.preventDefault(); yaw=clamp(yaw+(e.key==='ArrowRight' ? .09 : -.09),-1,1); paintCan();
};
for(const el of [$('art'),$('pack')]){
  el.onpointerdown = e=>{
    if(gesture || e.button!==0) return;
    el.setPointerCapture(e.pointerId);
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,hole:state.hole,twist:state.twist};
  };
  el.onpointermove = e=>{
    if(!gesture || gesture.id!==e.pointerId) return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(el===$('pack')){
      yaw=clamp(gesture.yaw+dx*.009,-1,1);paintCan();
    }else{
      state.twist=clamp(Math.round(gesture.twist+dx*.45),-85,85);
      state.hole=clamp(Math.round(gesture.hole-dy*.35),0,100);
      draw();
    }
  };
  el.onlostpointercapture=e=>{
    if(gesture?.id===e.pointerId){gesture=null;remember()}
  };
}
$('png').onclick=async()=>{
  const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
  const pack=view==='pack';
  const size=Number($('scale').value);
  if(pack){
    canvas.width=1440;canvas.height=1000;
    ctx.fillStyle='#e3e1dc';ctx.fillRect(0,0,1440,1000);
    ctx.drawImage($('pack'),0,0);
  }else{
    canvas.width=canvas.height=size;
    const svg=mark(state).replace('width="512" height="512"','width="'+size+'" height="'+size+'"');
    ctx.drawImage(await raster(svg),0,0,size,size);
  }
  canvas.toBlob(file=>{
    if(!file){notify('PNG export unavailable');return}
    const link=document.createElement('a');
    link.href=URL.createObjectURL(file);
    link.download=pack?'formpress-proof.png':'formpress-'+size+'.png';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  });
};
refresh();

$('kit').onclick = async () => {
  const snapshot = {...state};
  $('kit').disabled = true;
  try {
    async function png(size, transparent = snapshot.transparent) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      const source = await raster(mark({...snapshot, transparent}));
      ctx.drawImage(source, 0, 0, size, size);
      const blob = await new Promise(resolve => canvas.toBlob(resolve));
      if (!blob) throw new Error('PNG unavailable');
      return new Uint8Array(await blob.arrayBuffer());
    }
    const frames = await Promise.all([16,32,48,64].map(async size => ({size, png:await png(size)})));
    const files = {
      'favicon.ico': FormpressIcons.ico(frames),
      'favicon.svg': mark(snapshot),
      'apple-touch-icon.png': await png(180, false),
      'icon-192.png': await png(192),
      'icon-512.png': await png(512),
      'links.txt': [
        '<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48 64x64">',
        '<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any">',
        '<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">'
      ].join('\n') + '\n'
    };
    const blob = new Blob([FormpressIcons.zip(files)], {type:'application/zip'});
    const link = document.createElement('a');
    link.download = 'formpress-favicons.zip';
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    notify('Favicon kit ready');
  } catch {
    notify('Could not render the icons. Try Download SVG.');
  } finally {
    $('kit').disabled = false;
  }
};
