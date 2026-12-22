function paintSilk(canvas, sections) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(devicePixelRatio || 1, 2, 2600 / canvas.clientWidth);
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
  ctx.scale(canvas.width / 1440, canvas.height / 900);
  const colors = {
    lilac: 'fafaff c6c4fe 9895ef c5c1fa ece2ff f5e9ff ffe5e1',
    pearl: 'ffffff f2f6ff dee9ff c7d1ff c0bdfc b1adf2 e2daff',
    ice:   'e6ebff b6bfff 95adf9 aacfff d3efff e0edff fdfbff',
    coral: 'fff3f2 ffdace ffac93 ff8969 ff9e73 ffc3a1 ffe3bd',
    pink:  'ffffff ffe4ed ffc2ce fda8bb ffa599 ffc3ac fff4df',
    gold:  'ffffff fff8e9 ffe6cb ffd8cd ffb1a9 ffafaa ffded2',
    mauve: 'ffe2ed f9bad9 d797e1 c898ec b8a6fc aea9ff e0d9ff',
    glow:  'fff8ee fff3f3 fdfaff f6f2ff f6f4ff ffeaf6 ffcbd7',
    shade: 'c4b6fd 9987ed 7464d2 7360c4 856ace 9c7ad1 b68fde',
    deep:  'aa97ec 795bc3 4d3895 4c3688 594392 8463b4 c287c6',
    dusk:  'ffc2b9 f4999e e07792 b3669b 8857a2 8455ac ca7eaf',
    rosy:  'ffdbce ffb3b5 f096ba ca92d7 b398f5 a497fa dad6ff'
  };
  for (const key in colors) {
    colors[key] = colors[key].split(' ').map(hex => hex.match(/../g).map(byte => parseInt(byte,16)));
  }
  const mix = (a,b,t) => a + (b-a)*t;
  function curve([x0,y0,x1,y1,x2,y2,x3,y3],t) {
    const u = 1-t, a = u*u*u, b = 3*u*u*t, c = 3*u*t*t, d = t*t*t;
    return [a*x0+b*x1+c*x2+d*x3, a*y0+b*y1+c*y2+d*y3];
  }
  function gradient(a,b,stops,t) {
    let j = 1;
    while (stops[j][0] < t && j < stops.length-1) j++;
    const [start,from] = stops[j-1], [end,to] = stops[j];
    const f = (t-start)/(end-start);
    const g = ctx.createLinearGradient(...a,...b);
    colors[from].forEach((rgb,i) => {
      const value = rgb.map((v,k) => Math.round(mix(v,colors[to][i][k],f)));
      g.addColorStop(i / 6, 'rgb(' + value.join(',') + ')');
    });
    return g;
  }
  function trace(a,b,f) {
    const p = a.map((v,j) => mix(v,b[j],f));
    ctx.beginPath();
    ctx.moveTo(p[0],p[1]);
    ctx.bezierCurveTo(...p.slice(2));
  }
  for (const [a,b,stops] of sections) {
    const count = Math.ceil(Math.max(Math.hypot(a[6]-a[0],a[7]-a[1]),Math.hypot(b[6]-b[0],b[7]-b[1])) / 2) + 80;
    for (let i=0; i<count; i++) {
      const t = i/count, next = Math.min(1,(i+1.9)/count);
      const p = curve(a,t), q = curve(b,t);
      ctx.fillStyle = gradient(p,q,stops,t);
      ctx.beginPath();
      ctx.moveTo(...p);
      ctx.lineTo(...curve(a,next));
      ctx.lineTo(...curve(b,next));
      ctx.lineTo(...q);
      ctx.closePath();
      ctx.fill();
    }
    // Longitudinal fibres and polished edges follow the same surface.
    for (let i=0; i<=142; i++) {
      trace(a,b,i/142);
      const edge = i===0 || i===142;
      ctx.lineWidth = edge ? 1.8 : .72;
      ctx.strokeStyle = edge ? '#ffffffc9' : i%4===0 ? '#ffffff3b' : i%2 ? '#58125f09' : '#ffffff11';
      ctx.stroke();
    }
  }
}

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const rtl = document.documentElement.dir === "rtl";
const tr = (ar,en) => rtl ? ar : en;
const dir = rtl ? -1 : 1;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width:740px),(max-aspect-ratio:4/5)');
try {localStorage.setItem('nanodev-language',document.documentElement.lang)} catch {}
function openDialog(id) {
  const dialog = document.getElementById(id);
  if(dialog.open) return;
  $('dialog[open]')?.close();
  dialog.showModal();
  dialog.scrollTop=0;
}
all('[data-dialog]').forEach(button=>button.onclick=()=>openDialog(button.dataset.dialog));
all('dialog').forEach(dialog=>{
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientY<r.top || e.clientX>r.right || e.clientY>r.bottom) dialog.close();
  });
});
// Add verified social profiles here when available.
const profiles=[];
for(const {name,url} of profiles){
  const a=document.createElement('a');
  a.href=url;a.textContent=name;$('#social').append(a);
}
$('#copy').onclick=async()=>{
  const mail=$('.email');
  try{
    await navigator.clipboard.writeText(mail.textContent.trim());
    $('#copy').textContent=tr('تم النسخ','Copied');
  }catch{
    const range=document.createRange();
    range.selectNodeContents(mail);
    getSelection().removeAllRanges();getSelection().addRange(range);
    $('#copy').textContent=tr('حدّدنا البريد للنسخ','Email selected for copying');
  }
};
function tour(){
  const slides=all('.slide'),bars=all('.bars a'),deck=$('#deck'),canvas=$('canvas');
  const silk=[
    [[-70,384,203,370,611,5,799,135],[-110,700,300,663,710,190,937,268],
      [[0,'shade'],[.22,'ice'],[.43,'pearl'],[.64,'lilac'],[.85,'mauve'],[1,'pink']]],
    [[799,135,1040,304,96,496,210,683],[937,268,1121,470,440,580,493,723],
      [[0,'deep'],[.21,'shade'],[.48,'lilac'],[.75,'shade'],[1,'dusk']]],
    [[210,683,290,811,702,949,1054,788],[493,723,598,827,877,714,1054,605],
      [[0,'dusk'],[.18,'pink'],[.42,'coral'],[.65,'gold'],[.86,'glow'],[1,'pearl']]],
    [[1054,788,1282,683,1376,465,1560,458],[1054,605,1198,516,1411,288,1560,295],
      [[0,'pearl'],[.35,'lilac'],[.7,'ice'],[1,'pink']]]
  ];
  const paint=()=>{
    const parent=mobile.matches?slides[index].querySelector('.visual'):$('.art');
    if(canvas.parentElement!==parent)parent.prepend(canvas);
    if(canvas.clientWidth)paintSilk(canvas,silk);
  };
  let index=-1,busy=0,timer;
  function change(n,direction=0){
    n=(n+slides.length)%slides.length;
    const old=index;
    index=n;
    const section=slides[n];
    slides.forEach((s,i)=>{
      s.hidden=i!==n;
      if(i===n)bars[i].setAttribute('aria-current','step');
      else bars[i].removeAttribute('aria-current');
    });
    $('#now').textContent=section.dataset.label;
    $('.count').textContent=String(n+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
    $('.lang').hash=section.id;
    deck.scrollTop=0;
    if(old<0||mobile.matches)paint();
    if(old>=0 && !reduced.matches){
      const motion=dir*(direction||Math.sign(n-old));
      section.querySelector('.copy').animate([{opacity:0,transform:'translateX('+(-motion*30)+'px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
      const from=['translateY(35px) scale(.92)','rotate('+(-6*motion)+'deg) translateX('+(-42*motion)+'px)','scale(1.08) translateY(-14px)'][n%3];
      section.querySelector('.visual').animate([{opacity:0,transform:from},{opacity:1,transform:'none'}],{duration:510,easing:'cubic-bezier(.2,.72,.23,1)'});
      if(!mobile.matches) $('.art').animate([{transform:'translateY('+(motion*36)+'px) scale(1.04)'},{transform:'none'}],{duration:600,easing:'ease-out'});
    }
  }
  function go(n,step=0){
    $('dialog[open]')?.close();
    change(n,step);
    history.replaceState(null,'','#'+slides[index].id);
  }
  function init(){
    const key=location.hash.slice(1);
    change(Math.max(0,slides.findIndex(s=>s.id===key)));
    if(['tour','screens','features','preview'].includes(key))openDialog('contents');
    if(key==='testing')openDialog('testing');
  }
  document.body.classList.add('ready');
  init();
  window.addEventListener('hashchange',init);
  window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(paint,110)});
  all('a[href^="#"]').forEach(link=>link.onclick=e=>{
    const n=slides.findIndex(s=>s.id===link.hash.slice(1));
    if(n<0)return;
    e.preventDefault();go(n);
  });
  const advance=step=>go(index+step,step);
  $('#prev').onclick=()=>advance(-1);
  $('#forward').onclick=()=>advance(1);
  const atEdge=step=>step>0?deck.scrollTop+deck.clientHeight>=deck.scrollHeight-2:deck.scrollTop<=1;
  let accumulated=0,lastWheel=0;
  window.addEventListener('wheel',e=>{
    if(e.ctrlKey||$('dialog[open]')||e.target.closest('input')||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    const step=Math.sign(e.deltaY),now=performance.now();
    if(!step||!atEdge(step)){busy=now+220;return}
    e.preventDefault();
    if(now<busy){busy=Math.max(busy,now+130);return}
    if(now-lastWheel>210)accumulated=0;
    lastWheel=now;
    accumulated+=e.deltaY*(e.deltaMode?32:1);
    if(Math.abs(accumulated)>38){advance(step);busy=now+650;accumulated=0}
  },{passive:false});
  let touch;
  deck.addEventListener('touchstart',e=>{
    touch=null;
    if(e.touches.length!==1||e.target.closest('input'))return;
    const p=e.touches[0];
    touch={x:p.clientX,y:p.clientY,top:atEdge(-1),end:atEdge(1)};
  },{passive:true});
  deck.addEventListener('touchend',e=>{
    if(!touch||e.touches.length)return;
    const p=e.changedTouches[0],x=p.clientX-touch.x,y=touch.y-p.clientY;
    if(Math.abs(x)>65&&Math.abs(x)>Math.abs(y)*1.5)advance(dir*Math.sign(x));
    else if(Math.abs(y)>85&&Math.abs(y)>Math.abs(x)*1.5&&(y>0?touch.end:touch.top))advance(Math.sign(y));
    touch=null;
  });
  let pics=[],photo;
  const viewer=$('#zoom'),pane=$('.zoomPane'),image=$('.zoomPane img');
  function zoom(large){
    pane.classList.toggle('large',large);
    $('#magnify').lastChild.textContent=large?tr('تصغير','Fit'):tr('تكبير','Zoom in');
    pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2;
    pane.scrollTop=0;
  }
  $('#magnify').append(document.createTextNode(' '));
  function showPic(i){
    photo=(i+pics.length)%pics.length;
    image.src=pics[photo].href;image.alt=pics[photo].querySelector('img').alt;
    all('[data-image]').forEach(b=>b.hidden=pics.length<2);
    zoom(false);
  }
  all('.shot').forEach(a=>a.onclick=e=>{
    e.preventDefault();pics=[...slides[index].querySelectorAll('.shot')];
    openDialog('zoom');showPic(pics.indexOf(a));
  });
  all('[data-image]').forEach(b=>b.onclick=()=>showPic(photo+Number(b.dataset.image)));
  $('#magnify').onclick=image.onclick=()=>zoom(!pane.classList.contains('large'));
  pane.onclick=e=>{if(e.target===pane)viewer.close()};
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input'))return;
    const x=e.key==='ArrowRight'?dir:e.key==='ArrowLeft'?-dir:0;
    if(viewer.open&&x){e.preventDefault();showPic(photo+x);return}
    if($('dialog[open]'))return;
    const y=['ArrowDown','PageDown'].includes(e.key)?1:['ArrowUp','PageUp'].includes(e.key)?-1:0;
    if(x||y&&atEdge(y)){e.preventDefault();if(!e.repeat)advance(x||y)}
  });
}
if($('#deck'))tour();
all('.switch button').forEach((button,i)=>button.onclick=()=>{
  all('.switch button').forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
  const rows=$('.switch').nextElementSibling;
  rows.hidden=i===1;rows.nextElementSibling.hidden=i===0;
});
if($('#total')){
  let count=3;
  function calculate(){
    const field=$('#total');
    $('#people').textContent=count;
    $('#minus').disabled=count<=2;$('#plus').disabled=count>=100;
    $('#each').textContent=field.value&&field.validity.valid?
      (Number(field.value)/count).toFixed(2)+' EGP':tr('راجع المبلغ','Check total');
  }
  $('#total').oninput=calculate;
  $('#minus').onclick=()=>{count--;calculate()};
  $('#plus').onclick=()=>{count++;calculate()};
  calculate();
}
