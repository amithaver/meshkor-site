/* MESHKOR landing — motion + form. No dependencies except optional Lenis. */
(function(){
'use strict';

/* === Адреса веб-застосунку Google Apps Script, що пересилає заявки в Telegram.
   Порожньо — форма пропонує надіслати заявку в WhatsApp / Telegram вручну. === */
var TG_ENDPOINT = '';

var d=document, w=window, html=d.documentElement, body=d.body;
var EN=html.lang==='en';
var T=EN?{
  pops:['+1 lead','+1 lead','goal ✓','+1 lead','CPL −18%','+1 call'],
  digits:function(n,c){return n+' digits after '+c}, name:'How should we call you?', nick:'Username: @ and 5+ characters (latin, digits, _)',
  call:'We’ll call the number above.', write:function(m){return 'We’ll message you on '+m+' at the number above.'}, callM:'Call',
  sending:'Sending…', step:'One last step', stepP:'Send the request to a messenger — the text is ready, just press “Send”.',
  tgB:'Copy & open Telegram', waB:'Send via WhatsApp', copied:'Text copied — paste it into the chat',
  head:'Request from meshkor.io/en', fName:'Name', fPhone:'Phone', fVia:'Contact', fNeed:'Needs', fSite:'Website',
  numCopied:'Number copied', loc:'en-US', cur:function(v){return '$'+v}
}:{
  pops:['+1 заявка','+1 заявка','ціль ✓','+1 заявка','CPL −18%','+1 дзвінок'],
  digits:function(n,c){return 'Потрібно '+n+' цифр після '+c}, name:'Як до вас звертатися?', nick:'Нікнейм: @ і від 5 символів (латиниця, цифри, _)',
  call:'Зателефонуємо на номер, указаний вище.', write:function(m){return 'Напишемо у '+m+' на номер, указаний вище.'}, callM:'Дзвінок',
  sending:'Надсилаємо…', step:'Залишився один крок', stepP:'Надішліть заявку в месенджер — текст уже готовий, лишилося натиснути «Надіслати».',
  tgB:'Скопіювати й відкрити Telegram', waB:'Надіслати у WhatsApp', copied:'Текст скопійовано — вставте в чат',
  head:'Заявка з meshkor.io', fName:'Ім’я', fPhone:'Телефон', fVia:'Зв’язок', fNeed:'Потрібно', fSite:'Сайт',
  numCopied:'Номер скопійовано', loc:'uk-UA', cur:function(v){return v+'\u00a0$'}
};
function fmtN(n){ return Math.round(n).toLocaleString(T.loc).replace(/[\u202f ]/g,'\u00a0'); }
var hover=w.matchMedia('(hover:hover) and (pointer:fine)').matches;
var mobile=w.matchMedia('(max-width:640px)').matches;
var IO='IntersectionObserver' in w;
function $(s,c){return (c||d).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function lerp(a,b,t){return a+(b-a)*t}
if('scrollRestoration' in history) history.scrollRestoration='manual';
if(!location.hash) w.scrollTo(0,0);

/* ---------- split words ---------- */
function splitWords(el){
  var i=0;
  (function walk(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(ch){
      if(ch.nodeType===3){
        var parts=ch.textContent.split(/(\s+)/), frag=d.createDocumentFragment();
        parts.forEach(function(p){
          if(!p) return;
          if(/^\s+$/.test(p)){frag.appendChild(d.createTextNode(' '));return;}
          var o=d.createElement('span'); o.className='w';
          var inn=d.createElement('span'); inn.textContent=p; inn.style.setProperty('--i',i++);
          o.appendChild(inn); frag.appendChild(o);
        });
        node.replaceChild(frag,ch);
      } else if(ch.nodeType===1){ walk(ch); }
    });
  })(el);
}
$$('.split').forEach(splitWords);

function onView(el,cb,opt){
  if(!IO){cb(el);return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){cb(e.target);io.unobserve(e.target)}})},opt||{threshold:.2});
  io.observe(el);
}
var heroEls=$$('.hero .split, .hero .fade-up');
$$('.split, .fade-up').forEach(function(el){
  if(heroEls.indexOf(el)>-1) return;
  onView(el,function(t){t.classList.add('in')},{threshold:.15,rootMargin:'0px 0px -8% 0px'});
});

/* ---------- preloader ---------- */
var pre=$('#pre'), preN=$('#preN'), preBar=$('#preBar'), started=performance.now(), loaded=false, shown=0;
body.classList.add('lock');
w.addEventListener('load',function(){loaded=true});
setTimeout(function(){loaded=true},2600);
function preTick(t){
  var el=t-started, target=loaded? 100 : Math.min(90, el/12);
  shown=lerp(shown,target,loaded?.12:.08); if(target-shown<.6) shown=target;
  var v=Math.round(shown); preN.textContent=v; preBar.style.width=v+'%';
  if(v>=100 && el>900){ finishPre(); return; }
  requestAnimationFrame(preTick);
}
function finishPre(){
  pre.classList.add('out'); body.classList.remove('lock');
  setTimeout(function(){ heroEls.forEach(function(e,k){ setTimeout(function(){e.classList.add('in')},k*120) }); },250);
  setTimeout(function(){ pre.remove(); },1300);
  if(location.hash){ var tg=$(location.hash); if(tg) setTimeout(function(){scrollToEl(tg)},400); }
}
requestAnimationFrame(preTick);

/* ---------- smooth scroll ---------- */
var lenis=null;
function initLenis(){
  if(w.Lenis && !lenis){
    lenis=new w.Lenis({duration:1.15,smoothWheel:true,wheelMultiplier:1,touchMultiplier:1.4});
    (function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now());
  }
}
w.addEventListener('load',initLenis); setTimeout(initLenis,1500);
function scrollToEl(el){ if(lenis) lenis.scrollTo(el,{offset:-70}); else w.scrollTo({top:el.getBoundingClientRect().top+w.scrollY-70,behavior:'smooth'}); }
$$('a[href^="#"]').forEach(function(a){
  a.addEventListener('click',function(e){
    var id=a.getAttribute('href'); if(id.length<2) return; var t=$(id); if(!t) return;
    e.preventDefault(); scrollToEl(t); history.replaceState(null,'',id);
  });
});

/* ---------- header ---------- */
var top=$('#top'), lastY=0;

/* ---------- cursor ---------- */
var cur=$('#cur'), mx=w.innerWidth/2, my=w.innerHeight/2, cx=mx, cy=my, ci=cur?cur.querySelector('i'):null, cb=cur?cur.querySelector('b'):null;
w.addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY},{passive:true});
if(hover && cur){
  d.addEventListener('pointerover',function(e){
    var t=e.target;
    cur.classList.toggle('big',!!t.closest('a,button,.svc-r,.pc'));
    cur.classList.toggle('txt',!!t.closest('input'));
  });
}

/* ---------- magnetic ---------- */
if(hover){
  $$('.mag').forEach(function(b){
    b.addEventListener('pointermove',function(e){
      var r=b.getBoundingClientRect(), x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2;
      b.style.transform='translate('+x*.22+'px,'+y*.32+'px)';
    });
    b.addEventListener('pointerleave',function(){
      b.style.transition='transform .6s cubic-bezier(.2,.8,.2,1)'; b.style.transform='';
      setTimeout(function(){b.style.transition=''},600);
    });
  });
}

/* ---------- globe (hero) ---------- */
var G=(function(){
  var cv=$('#globe'); if(!cv) return null;
  var ctx=cv.getContext('2d'), DPR=Math.min(w.devicePixelRatio||1,2), W=0,H=0,R=0,CX=0,CY=0;
  var N=mobile?420:820, K=3, P=[], E=[], adj=[];
  var ga=Math.PI*(3-Math.sqrt(5));
  for(var i=0;i<N;i++){
    var y=1-(i/(N-1))*2, r=Math.sqrt(1-y*y), th=ga*i;
    P.push([Math.cos(th)*r,y,Math.sin(th)*r]); adj.push([]);
  }
  /* k nearest neighbours */
  var seen={};
  for(i=0;i<N;i++){
    var best=[];
    for(var j=0;j<N;j++){ if(i===j) continue;
      var dx=P[i][0]-P[j][0],dy=P[i][1]-P[j][1],dz=P[i][2]-P[j][2],dd=dx*dx+dy*dy+dz*dz;
      if(best.length<K){best.push([dd,j]);best.sort(function(a,b){return a[0]-b[0]})}
      else if(dd<best[K-1][0]){best[K-1]=[dd,j];best.sort(function(a,b){return a[0]-b[0]})}
    }
    best.forEach(function(b){ var a=Math.min(i,b[1]), c=Math.max(i,b[1]), key=a+'_'+c; if(!seen[key]){seen[key]=1;E.push([a,c]);adj[a].push(c);adj[c].push(a);} });
  }
  /* hubs */
  var hubs=[]; for(i=0;i<(mobile?10:18);i++) hubs.push(Math.floor(Math.random()*N));
  var rotY=0, rotX=-.35, tY=0, tX=-.35, vel=.0022, drag=null, Q=new Array(N);
  function resize(){
    var r=cv.getBoundingClientRect(); W=r.width; H=r.height;
    cv.width=W*DPR; cv.height=H*DPR; ctx.setTransform(DPR,0,0,DPR,0,0);
    R=Math.min(W,H)*(mobile?.42:.40); CX=W*(mobile?.5:.52); CY=H*(mobile?.5:.47);
  }
  resize(); w.addEventListener('resize',resize);
  cv.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,ry:tY,rx:tX}; if(e.pointerType==='mouse') cv.setPointerCapture(e.pointerId)});
  w.addEventListener('pointermove',function(e){ if(!drag) return; var dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(e.pointerType!=='mouse'&&Math.abs(dy)>Math.abs(dx)) return; tY=drag.ry+dx*.006; tX=clamp(drag.rx+dy*.004,-1.1,.6); });
  w.addEventListener('pointerup',function(){drag=null});
  w.addEventListener('pointercancel',function(){drag=null});

  /* pulses travelling along edges */
  var pulses=[]; function newPulse(){ var a=hubs[Math.floor(Math.random()*hubs.length)]; var b=adj[a][Math.floor(Math.random()*adj[a].length)]; return {a:a,b:b,t:0,s:.018+Math.random()*.02,life:6+Math.floor(Math.random()*8),trail:[]}; }
  for(i=0;i<(mobile?14:26);i++){ var pp=newPulse(); pp.t=Math.random(); pulses.push(pp); }
  /* lead pops */
  var pops=[], lastPop=0, LBL=T.pops;

  var visible=true;
  if(IO) new IntersectionObserver(function(es){visible=es[0].isIntersecting},{threshold:0}).observe(cv);
  var hx=0,hy=0;
  function frame(t){
    requestAnimationFrame(frame);
    if(!visible) return;
    if(!drag){ tY+=vel; }
    /* mouse parallax */
    if(hover){ hx=lerp(hx,(mx/w.innerWidth-.5),.05); hy=lerp(hy,(my/w.innerHeight-.5),.05); }
    rotY=lerp(rotY,tY+hx*.6,.08); rotX=lerp(rotX,tX+hy*.3,.08);
    var cyR=Math.cos(rotY),syR=Math.sin(rotY),cxR=Math.cos(rotX),sxR=Math.sin(rotX);
    var breathe=1+Math.sin(t*.0009)*.012, RR=R*breathe, f=2.6;
    for(var i=0;i<N;i++){
      var p=P[i], x=p[0]*cyR+p[2]*syR, z=-p[0]*syR+p[2]*cyR, y=p[1]*cxR-z*sxR; z=p[1]*sxR+z*cxR;
      var s=f/(f-z); Q[i]=[CX+x*RR*s, CY+y*RR*s, z, s];
    }
    ctx.clearRect(0,0,W,H);
    /* atmosphere */
    var g=ctx.createRadialGradient(CX,CY,RR*.2,CX,CY,RR*1.35);
    g.addColorStop(0,'rgba(255,59,47,0.07)'); g.addColorStop(.7,'rgba(255,59,47,0.03)'); g.addColorStop(1,'rgba(255,59,47,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(CX,CY,RR*1.35,0,7); ctx.fill();
    /* edges */
    ctx.lineWidth=1;
    for(var e=0;e<E.length;e++){
      var A=Q[E[e][0]],B=Q[E[e][1]], zz=(A[2]+B[2])/2; if(zz<-.55) continue;
      var al=zz>0? .08+zz*.22 : .03+(zz+.55)*.09;
      ctx.strokeStyle='rgba(238,240,243,'+al.toFixed(3)+')';
      ctx.beginPath(); ctx.moveTo(A[0],A[1]); ctx.lineTo(B[0],B[1]); ctx.stroke();
    }
    /* nodes */
    for(i=0;i<N;i++){ var q=Q[i]; if(q[2]<-.6) continue;
      var a2=q[2]>0? .35+q[2]*.6 : .12+(q[2]+.6)*.35;
      ctx.fillStyle='rgba(238,240,243,'+a2.toFixed(3)+')';
      var sz=(q[2]>0?1.5:1)*q[3]; ctx.fillRect(q[0]-sz/2,q[1]-sz/2,sz,sz);
    }
    /* hubs */
    hubs.forEach(function(h,k){ var q=Q[h]; if(q[2]<-.1) return;
      var pr=(Math.sin(t*.003+k)+1)/2, rr=3+pr*7;
      ctx.fillStyle='rgba(255,59,47,'+(.12*(1-pr)+.05)+')'; ctx.beginPath(); ctx.arc(q[0],q[1],rr*q[3],0,7); ctx.fill();
      ctx.fillStyle='#FF3B2F'; ctx.beginPath(); ctx.arc(q[0],q[1],2.6*q[3],0,7); ctx.fill();
    });
    /* pulses */
    for(var k=0;k<pulses.length;k++){
      var pu=pulses[k]; pu.t+=pu.s;
      if(pu.t>=1){ pu.life--; var nb=adj[pu.b], nx=nb[Math.floor(Math.random()*nb.length)]; if(nx===pu.a&&nb.length>1) nx=nb[(nb.indexOf(nx)+1)%nb.length]; pu.a=pu.b; pu.b=nx; pu.t=0; if(pu.life<=0) pulses[k]=newPulse(); continue; }
      var A2=Q[pu.a],B2=Q[pu.b]; var zq=lerp(A2[2],B2[2],pu.t); if(zq<-.2) continue;
      var px=lerp(A2[0],B2[0],pu.t), py=lerp(A2[1],B2[1],pu.t), al2=clamp(.35+zq,0,1);
      ctx.strokeStyle='rgba(255,59,47,'+(al2*.9).toFixed(3)+')'; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.moveTo(lerp(A2[0],B2[0],Math.max(0,pu.t-.45)),lerp(A2[1],B2[1],Math.max(0,pu.t-.45))); ctx.lineTo(px,py); ctx.stroke();
      ctx.fillStyle='rgba(255,120,100,'+al2.toFixed(3)+')'; ctx.beginPath(); ctx.arc(px,py,2*A2[3],0,7); ctx.fill();
    }
    ctx.lineWidth=1;
    /* pops */
    if(t-lastPop>(mobile?1700:1200)){
      lastPop=t; var cand=hubs.filter(function(h){return Q[h][2]>.25}); if(cand.length){ pops.push({h:cand[Math.floor(Math.random()*cand.length)],t0:t,l:LBL[Math.floor(Math.random()*LBL.length)]}); }
    }
    ctx.font='500 '+(mobile?11:13)+'px Geologica, sans-serif'; ctx.textBaseline='middle';
    pops=pops.filter(function(o){
      var age=(t-o.t0)/1900; if(age>1) return false; var q=Q[o.h]; if(q[2]<0) return true;
      ctx.strokeStyle='rgba(255,59,47,'+(1-age).toFixed(3)+')'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(q[0],q[1],4+age*26,0,7); ctx.stroke();
      var al3=age<.15? age/.15 : (age>.75? (1-age)/.25 : 1), yy=q[1]-14-age*22, tw=ctx.measureText(o.l).width+18, lx0=q[0]+10; if(lx0+tw>W-8) lx0=q[0]-10-tw;
      ctx.globalAlpha=al3;
      ctx.fillStyle='rgba(20,24,31,.92)'; roundRect(lx0,yy-12,tw,24,12); ctx.fill();
      ctx.strokeStyle='rgba(255,59,47,.6)'; ctx.lineWidth=1; ctx.stroke();
      ctx.fillStyle='#EEF0F3'; ctx.fillText(o.l,lx0+9,yy+1);
      ctx.globalAlpha=1; return true;
    });
  }
  function roundRect(x,y,ww,hh,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+ww,y,x+ww,y+hh,r);ctx.arcTo(x+ww,y+hh,x,y+hh,r);ctx.arcTo(x,y+hh,x,y,r);ctx.arcTo(x,y,x+ww,y,r);ctx.closePath();}
  requestAnimationFrame(frame);
  return {cv:cv,spin:function(v){tY+=v}};
})();

/* ---------- CTA mesh ---------- */
(function(){
  var cv=$('#cta-mesh'); if(!cv) return; var ctx=cv.getContext('2d'), DPR=Math.min(w.devicePixelRatio||1,2), W,H, pts=[], n=mobile?46:120, vis=false;
  function rs(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);}
  rs(); w.addEventListener('resize',rs);
  for(var i=0;i<n;i++) pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:Math.random()<.12});
  if(IO) new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(cv); else vis=true;
  (function fr(){
    requestAnimationFrame(fr); if(!vis) return;
    var r=cv.getBoundingClientRect(), lx=mx-r.left, ly=my-r.top;
    ctx.clearRect(0,0,W,H);
    pts.forEach(function(p){
      p.x+=p.vx; p.y+=p.vy; if(p.x<0||p.x>W) p.vx*=-1; if(p.y<0||p.y>H) p.vy*=-1;
      var dx=lx-p.x, dy=ly-p.y, dd=Math.sqrt(dx*dx+dy*dy); if(hover&&dd<220){p.x+=dx*.004;p.y+=dy*.004;}
    });
    var L=mobile?110:170;
    for(var i=0;i<n;i++) for(var j=i+1;j<n;j++){
      var a=pts[i],b=pts[j],dx=a.x-b.x,dy=a.y-b.y,dd=Math.sqrt(dx*dx+dy*dy);
      if(dd<L){ ctx.strokeStyle=(a.r||b.r)?'rgba(255,59,47,'+(.4*(1-dd/L))+')':'rgba(238,240,243,'+(.14*(1-dd/L))+')'; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); }
    }
    pts.forEach(function(p){ ctx.fillStyle=p.r?'#FF3B2F':'rgba(238,240,243,.5)'; ctx.beginPath(); ctx.arc(p.x,p.y,p.r?2.6:1.4,0,7); ctx.fill(); });
  })();
})();

/* ---------- marquee with scroll velocity ---------- */
var mq=$('#mq'), mqX=0, mqDir=1, scrollV=0, prevY=w.scrollY;

/* ---------- services preview ---------- */
var pv=$('#pv'), pvItems=pv?$$('.pv-i',pv):[], rows=$$('.svc-r'), pvX=0,pvY=0,pvOn=false,curV=null,pvRot=0;
function setPv(v){
  if(curV===v) return;
  var order=rows.map(function(r){return r.dataset.v}), ni=order.indexOf(v), oi=order.indexOf(curV);
  pvItems.forEach(function(it){
    var k=order.indexOf(it.dataset.v);
    it.classList.remove('on','up');
    if(it.dataset.v===v) it.classList.add('on');
    else if(k<ni || (curV&&it.dataset.v===curV&&oi<ni)) it.classList.add('up');
  });
  curV=v;
}
if(hover && pv){
  rows.forEach(function(r){
    r.addEventListener('pointerenter',function(){ if(!pvOn){pvX=mx;pvY=my;} pvOn=true; pv.classList.add('on'); setPv(r.dataset.v); });
  });
  $('#svc').addEventListener('pointerleave',function(){ pvOn=false; pv.classList.remove('on'); });
} else {
  /* mobile: inline mock in each row, activated when row is centered */
  rows.forEach(function(r){
    var src=pvItems.filter(function(i){return i.dataset.v===r.dataset.v})[0]; if(!src) return;
    var m=d.createElement('span'); m.className='mob'; var c=src.cloneNode(true); c.classList.add('on'); m.appendChild(c); r.appendChild(m);
  });
  if(IO){ var io2=new IntersectionObserver(function(es){es.forEach(function(e){ e.target.classList.toggle('on',e.isIntersecting); if(e.isIntersecting) e.target.classList.add('in'); })},{rootMargin:'-38% 0px -38% 0px'}); rows.forEach(function(r){io2.observe(r)}); }
}

/* ---------- statement words ---------- */
var stmt=$('#stmt'), sws=[];
if(stmt){
  var parts=[]; Array.prototype.slice.call(stmt.childNodes).forEach(function(n){ var hl=n.nodeType===1&&n.classList.contains('hl'); n.textContent.split(/\s+/).forEach(function(wd){ if(wd) parts.push([wd,hl]); }); });
  stmt.textContent='';
  parts.forEach(function(pr,i){ var s=d.createElement('span'); s.className='sw'+(pr[1]?' hl':''); s.textContent=pr[0]; stmt.appendChild(s); if(i<parts.length-1) stmt.appendChild(d.createTextNode(' ')); sws.push(s); });
}

/* ---------- steps ---------- */
var steps=$('#steps'), stepsFill=$('#stepsFill'), stepLis=steps?$$('li',steps):[];

/* ---------- count-up ---------- */
$$('.num b').forEach(function(b){
  var to=+b.dataset.to, pre=b.dataset.pre||'', suf=b.dataset.suf||'', from=to===0?25:0;
  b.textContent=pre+fmtN(from)+suf;
  onView(b,function(){
    var t0=performance.now(), dur=1600;
    (function st(t){ var p=clamp((t-t0)/dur,0,1), e=1-Math.pow(1-p,4); b.textContent=pre+fmtN(lerp(from,to,e))+suf; if(p<1) requestAnimationFrame(st); })(t0);
  },{threshold:.6});
});

/* ---------- price tilt ---------- */
if(hover) $$('.tilt').forEach(function(c){
  c.addEventListener('pointermove',function(e){ var r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    c.style.transform='rotateY('+((x-.5)*8)+'deg) rotateX('+((.5-y)*8)+'deg) translateZ(0)'; c.style.setProperty('--mx',x*100+'%'); c.style.setProperty('--my',y*100+'%'); });
  c.addEventListener('pointerleave',function(){ c.style.transform=''; });
});

/* ---------- main loop ---------- */
var heroIn=$('.hero-in');
function loop(){
  requestAnimationFrame(loop);
  var y=w.scrollY, vh=w.innerHeight, dy=y-prevY; prevY=y;
  scrollV=lerp(scrollV,dy,.12);
  /* header */
  if(top){ top.classList.toggle('sc',y>30); if(Math.abs(y-lastY)>6){ top.classList.toggle('hide',y>lastY&&y>vh*.9); lastY=y; } }
  /* cursor */
  if(hover&&cur){ cx=lerp(cx,mx,.18); cy=lerp(cy,my,.18); ci.style.transform='translate('+mx+'px,'+my+'px)'; cb.style.transform='translate('+cx+'px,'+cy+'px)'; }
  /* hero parallax */
  if(y<vh*1.2){ var hp=y/vh; if(G) G.cv.style.transform='translateY('+(y*.35)+'px) scale('+(1+hp*.15)+')'; if(heroIn){ heroIn.style.transform='translateY('+(y*.18)+'px)'; heroIn.style.opacity=clamp(1-hp*1.1,0,1);} }
  if(G && Math.abs(dy)>0) G.spin(dy*.0012);
  /* marquee */
  if(mq){ if(Math.abs(scrollV)>.5) mqDir=scrollV>0?1:-1; var sp=(mobile?.7:1.1)+Math.abs(scrollV)*.35; mqX-=sp*mqDir; var half=mq.scrollWidth/2; if(mqX<=-half) mqX+=half; if(mqX>0) mqX-=half; mq.style.transform='translate3d('+mqX+'px,0,0) skewX('+clamp(-scrollV*.25,-10,10)+'deg)'; }
  /* preview follow */
  if(pv&&hover){ var nx=lerp(pvX,mx,.13), ny=lerp(pvY,my,.13); pvRot=lerp(pvRot,clamp((mx-pvX)*.12,-12,12),.15); pvX=nx; pvY=ny; pv.style.transform='translate('+(pvX-170)+'px,'+(pvY-115)+'px) rotate('+pvRot+'deg) scale('+(pvOn?1:.3)+')'; }
  /* statement */
  if(sws.length){ var r=stmt.getBoundingClientRect(); var p=clamp((vh*.85-r.top)/(r.height+vh*.35),0,1), lit=Math.round(p*sws.length*1.05); for(var i=0;i<sws.length;i++) sws[i].classList.toggle('lit',i<lit); }
  /* steps */
  if(steps){ var sr=steps.getBoundingClientRect(), mark=vh*.62; stepsFill.style.height=clamp((mark-sr.top)/sr.height,0,1)*100+'%'; stepLis.forEach(function(li){ li.classList.toggle('on',li.getBoundingClientRect().top<mark); }); }
}
requestAnimationFrame(loop);

/* ---------- form ---------- */
var f=$('#lead');
if(f){
  var cc=$('#fCc'), ph=$('#fPhone'), nm=$('#fName'), site=$('#fSite'), mv=$('#fMsg'), mWrap=$('#msgWrap'), msBtns=$$('.ms button',f), chips=$$('.chips button',f), done=$('#done'), t0=Date.now();
  var C={UA:['+380',9,'XX XXX XX XX'],PL:['+48',9,'XXX XXX XXX'],DE:['+49',[10,11],'XXX XXXXXXXX'],NL:['+31',9,'X XXXXXXXX'],CZ:['+420',9,'XXX XXX XXX'],GB:['+44',10,'XXXX XXXXXX'],US:['+1',10,'XXX XXX XXXX'],OT:['+',[7,15],'']};
  var tz=''; try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  cc.value={'Europe/Kiev':'UA','Europe/Kyiv':'UA','Europe/Uzhgorod':'UA','Europe/Zaporozhye':'UA','Europe/Warsaw':'PL','Europe/Berlin':'DE','Europe/Amsterdam':'NL','Europe/Prague':'CZ','Europe/London':'GB','America/New_York':'US','America/Chicago':'US','America/Los_Angeles':'US'}[tz]||'UA';
  function rule(){return C[cc.value]}
  function digits(){return ph.value.replace(/\D/g,'')}
  function fmt(){ var r=rule(), dg=digits();
    if(cc.value==='UA'){ if(dg.length>9&&dg.indexOf('380')===0) dg=dg.slice(3); if(dg[0]==='0') dg=dg.slice(1); }
    var mxl=Array.isArray(r[1])?r[1][1]:r[1]; dg=dg.slice(0,mxl); var t=r[2], out='', k=0;
    if(t){ for(var i=0;i<t.length&&k<dg.length;i++) out+= t[i]==='X'?dg[k++]:t[i]; out+=dg.slice(k); } else out=dg; ph.value=out; }
  function phOk(){ var r=rule(), n=digits().length; return Array.isArray(r[1])?(n>=r[1][0]&&n<=r[1][1]):n===r[1]; }
  function phMsg(){ var r=rule(); return T.digits(Array.isArray(r[1])?r[1][0]+'–'+r[1][1]:r[1], r[0]); }
  function mark(el,good,msg){ var b=el.closest('.f'); b.classList.toggle('bad',!good); b.classList.toggle('good',good); var e=b.querySelector('.err'); if(e) e.textContent=good?'':msg; }
  function ph0(){ ph.placeholder=rule()[2].replace(/X/g,'0')||'номер'; }
  ph0();
  ph.addEventListener('keydown',function(e){ if(e.key.length===1&&!/[0-9]/.test(e.key)&&!e.ctrlKey&&!e.metaKey) e.preventDefault(); });
  ph.addEventListener('input',function(){ fmt(); if(ph.closest('.f').classList.contains('bad')||phOk()) mark(ph,phOk(),phMsg()); });
  ph.addEventListener('blur',function(){ if(digits().length) mark(ph,phOk(),phMsg()); });
  cc.addEventListener('change',function(){ ph0(); fmt(); if(digits().length) mark(ph,phOk(),phMsg()); });
  nm.addEventListener('input',function(){ if(nm.closest('.f').classList.contains('bad')) mark(nm,!!nm.value.trim(),T.name); });

  chips.forEach(function(b){ b.addEventListener('click',function(){ b.setAttribute('aria-pressed', b.getAttribute('aria-pressed')!=='true'); }); });

  var M={tg:'Telegram',wa:'WhatsApp',vb:'Viber',call:T.callM}, curM='tg';
  var hint=d.createElement('p'); hint.className='hint'; mWrap.appendChild(hint);
  function setM(k){ curM=k; msBtns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===k)});
    mv.hidden=k!=='tg'; hint.hidden=k==='tg';
    hint.textContent= k==='call' ? T.call : T.write(M[k]);
    if(k==='tg'&&!mv.value) mv.value='@';
    var b=mv.closest('.f'); b.classList.remove('good','bad'); b.querySelector('.err').textContent=''; }
  msBtns.forEach(function(b){ b.addEventListener('click',function(){ setM(b.dataset.m); if(curM==='tg') mv.focus(); }); });
  mv.addEventListener('input',function(){ var v=mv.value.replace(/[^A-Za-z0-9_@]/g,''); if(v[0]!=='@') v='@'+v.replace(/@/g,''); mv.value=v; });
  setM('tg');
  function msgOk(){ return curM!=='tg' || /^@[A-Za-z0-9_]{5,32}$/.test(mv.value.trim()); }

  function utm(){ var q=new URLSearchParams(location.search), o=[]; ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid'].forEach(function(k){ if(q.get(k)) o.push(k+'='+q.get(k)); }); return o.join(' · '); }
  function payload(){
    return {
      name:nm.value.trim(), phone:rule()[0]+' '+ph.value, messenger:M[curM], tg:curM==='tg'?mv.value.trim():'',
      goals:chips.filter(function(b){return b.getAttribute('aria-pressed')==='true'}).map(function(b){return b.textContent}).join(', '),
      site:site.value.trim(), page:location.href.split('#')[0], utm:utm(), tz:tz, lang:EN?'en':'uk', hp:(f.querySelector('[name=company]')||{}).value||''
    };
  }
  function asText(p){
    return T.head+'\n'+T.fName+': '+p.name+'\n'+T.fPhone+': '+p.phone+'\n'+T.fVia+': '+p.messenger+(p.tg?' '+p.tg:'')+(p.goals?'\n'+T.fNeed+': '+p.goals:'')+(p.site?'\n'+T.fSite+': '+p.site:'');
  }
  f.addEventListener('submit',function(e){
    e.preventDefault(); var good=true;
    if(!nm.value.trim()){ mark(nm,false,T.name); good=false; } else mark(nm,true,'');
    if(!phOk()){ mark(ph,false,phMsg()); good=false; } else mark(ph,true,'');
    if(!msgOk()){ mark(mv,false,T.nick); good=false; }
    if(!good){ var bad=f.querySelector('.f.bad input'); if(bad) bad.focus(); return; }
    var p=payload();
    if(p.hp || Date.now()-t0<2500){ showDone(true); return; } /* bot */
    if(TG_ENDPOINT){
      f.classList.add('sending'); f.querySelector('.bt').textContent=T.sending;
      fetch(TG_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p)})
        .then(function(){ showDone(true); })
        .catch(function(){ showDone(false,p); });
    } else showDone(false,p);
  });
  function showDone(sent,p){
    f.hidden=true; done.hidden=false;
    if(!sent){
      var txt=asText(p);
      done.querySelector('b').textContent=T.step;
      done.querySelector('p').textContent=T.stepP;
      var bs=$$('.btn',done);
      bs[0].textContent=T.tgB; bs[1].textContent=T.waB;
      bs[1].href='https://wa.me/380931847449?text='+encodeURIComponent(txt);
      bs[0].addEventListener('click',function(){ try{ navigator.clipboard.writeText(txt); bs[0].textContent=T.copied; }catch(e){} });
    }
    scrollToEl(done);
  }
}
})();

/* ================= v3: calc, cases, compare, flow, tiles ================= */
(function(){
var d=document, w=window, EN=d.documentElement.lang==='en';
var hover=w.matchMedia('(hover:hover) and (pointer:fine)').matches, mobile=w.matchMedia('(max-width:640px)').matches;
function $(s){return d.querySelector(s)} function $$(s){return Array.prototype.slice.call(d.querySelectorAll(s))}
function fmt(n){ n=Math.round(n); return EN ? '$'+n.toLocaleString('en-US') : n.toLocaleString('uk-UA').replace(/[  ]/g,' ')+' $'; }
function io(el,cb,opt){ if(!('IntersectionObserver' in w)){cb(el);return} var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){cb(e.target);o.unobserve(e.target)}})},opt||{threshold:.3}); o.observe(el); }

/* toast */
var toast=$('#toast'), tt; function say(m){ if(!toast) return; toast.textContent=m; toast.classList.add('on'); clearTimeout(tt); tt=setTimeout(function(){toast.classList.remove('on')},2200); }

/* calculator */
var cb=$('#cBud'), cw=$('#cWaste');
if(cb){
  var bv=$('#cBudV'), wv=$('#cWasteV'), out=$('#cOut'), yr=$('#cYear'), bar=$('#cBar'), shown=0, target=0, raf=0;
  function fill(r){ r.style.setProperty('--p',((r.value-r.min)/(r.max-r.min)*100)+'%'); }
  function tick(){ shown+= (target-shown)*.18; if(Math.abs(target-shown)<1) shown=target; out.textContent=fmt(shown); yr.textContent=fmt(shown*12); if(shown!==target) raf=requestAnimationFrame(tick); else raf=0; }
  function upd(){ var b=+cb.value, pc=+cw.value; bv.textContent=fmt(b); wv.textContent=pc+'%'; target=b*pc/100; bar.style.width=pc/60*100+'%'; fill(cb); fill(cw); if(!raf) raf=requestAnimationFrame(tick); }
  cb.addEventListener('input',upd); cw.addEventListener('input',upd);
  shown=0; io($('.calc-r'),function(){ upd(); });
  bv.textContent=fmt(+cb.value); wv.textContent=cw.value+'%'; fill(cb); fill(cw);
}

/* cases slider */
var tr=$('#csT');
if(tr){
  var cards=$$('.cs-card'), prev=$('#csPrev'), next=$('#csNext'), bar2=$('#csBar');
  cards.forEach(function(c){ io(c,function(x){x.classList.add('in')},{threshold:.4}); });
  function step(){ return cards[0].getBoundingClientRect().width+18; }
  function sync(){ var max=tr.scrollWidth-tr.clientWidth, p=max>0?tr.scrollLeft/max:0, vis=tr.clientWidth/tr.scrollWidth;
    bar2.style.width=(vis*100)+'%'; bar2.style.transform='translateX('+(p*(1/vis-1)*100)+'%)';
    if(prev){ prev.disabled=tr.scrollLeft<4; next.disabled=tr.scrollLeft>max-4; } }
  tr.addEventListener('scroll',sync,{passive:true}); w.addEventListener('resize',sync); sync();
  if(prev){ prev.addEventListener('click',function(){tr.scrollBy({left:-step(),behavior:'smooth'})}); next.addEventListener('click',function(){tr.scrollBy({left:step(),behavior:'smooth'})}); }
  /* mouse drag with inertia */
  var dn=null, vx=0, lx=0, lt=0;
  tr.addEventListener('pointerdown',function(e){ if(e.pointerType!=='mouse') return; dn={x:e.clientX,s:tr.scrollLeft,moved:false}; lx=e.clientX; lt=performance.now(); vx=0; });
  w.addEventListener('pointermove',function(e){ if(!dn) return; var dx=e.clientX-dn.x; if(Math.abs(dx)>4){dn.moved=true; tr.classList.add('drag');} tr.scrollLeft=dn.s-dx; var now=performance.now(); vx=(e.clientX-lx)/Math.max(1,now-lt); lx=e.clientX; lt=now; });
  w.addEventListener('pointerup',function(){ if(!dn) return; var moved=dn.moved; dn=null;
    if(moved){ var v=-vx*16; (function glide(){ tr.scrollLeft+=v; v*=.92; if(Math.abs(v)>.5) requestAnimationFrame(glide); else { tr.classList.remove('drag'); var i=Math.round(tr.scrollLeft/step()); tr.scrollTo({left:i*step(),behavior:'smooth'}); } })(); }
  });
  tr.addEventListener('click',function(e){ if(tr.classList.contains('drag')) e.preventDefault(); },true);
  /* wheel: vertical wheel over slider scrolls page, shift/trackpad horizontal works natively */
}

/* comparison rows */
$$('.cmp-r:not(.cmp-h)').forEach(function(r,i){ io(r,function(x){ setTimeout(function(){x.classList.add('in')},120); },{threshold:.6}); });

/* faq: only one open */
$$('.fq').forEach(function(f){ f.addEventListener('toggle',function(){ if(f.open) $$('.fq').forEach(function(o){ if(o!==f) o.open=false; }); }); });

/* contact tiles: on desktop the call tile copies the number */
$$('.tile[data-k=call]').forEach(function(t){
  t.addEventListener('click',function(e){ if(!hover) return; e.preventDefault();
    var n='+380931847449';
    function legacy(){ var ta=d.createElement('textarea'); ta.value=n; ta.style.position='fixed'; ta.style.opacity='0'; d.body.appendChild(ta); ta.select(); try{d.execCommand('copy')}catch(_){} ta.remove(); }
    try{ navigator.clipboard.writeText(n).catch(legacy); }catch(_){ legacy(); }
    say(EN?'Number copied — paste it into your phone or messenger':'Номер скопійовано — вставте в телефон чи месенджер'); });
});

/* scroll progress */
var prog=$('#prog');
/* background flow: slow contour lines + travelling signals */
var cv=$('#flow'), ctx=cv?cv.getContext('2d'):null, DPR=Math.min(w.devicePixelRatio||1,1.5), W=0, H=0, L=mobile?5:8, sig=[];
function rs(){ if(!cv) return; W=w.innerWidth; H=w.innerHeight; cv.width=W*DPR; cv.height=H*DPR; ctx.setTransform(DPR,0,0,DPR,0,0); }
rs(); w.addEventListener('resize',rs);
for(var i=0;i<(mobile?3:5);i++) sig.push({l:Math.floor(Math.random()*L),x:Math.random(),s:.0006+Math.random()*.0009});
function yAt(li,x,t,sy){ var base=(li+0.5)/L*H, ph=li*1.7; return base + Math.sin(x*0.0021+t*0.00011+ph)*38 + Math.sin(x*0.0047-t*0.00007+ph*2)*18 - ((sy*0.08*(1+li*.12))%(H/L)); }
var last=0;
function frame(t){
  requestAnimationFrame(frame);
  var sy=w.scrollY, max=d.documentElement.scrollHeight-w.innerHeight;
  if(prog) prog.style.transform='scaleX('+(max>0?sy/max:0)+')';
  if(!ctx || d.hidden || t-last<33) return; last=t;
  ctx.clearRect(0,0,W,H); ctx.lineWidth=1;
  for(var li=0;li<L+1;li++){
    ctx.beginPath();
    for(var x=-20;x<=W+20;x+=24){ var y=yAt(li,x,t,sy)+H/L; if(x<0) ctx.moveTo(x,y); else ctx.lineTo(x,y); }
    ctx.strokeStyle= li%4===2 ? 'rgba(255,59,47,.055)' : 'rgba(238,240,243,.03)'; ctx.stroke();
  }
  sig.forEach(function(s){
    s.x+=s.s; if(s.x>1.1){ s.x=-.1; s.l=Math.floor(Math.random()*(L+1)); }
    var x=s.x*W, y=yAt(s.l,x,t,sy)+H/L;
    var g=ctx.createRadialGradient(x,y,0,x,y,60); g.addColorStop(0,'rgba(255,59,47,.09)'); g.addColorStop(1,'rgba(255,59,47,0)');
    ctx.fillStyle=g; ctx.fillRect(x-60,y-60,120,120);
    ctx.beginPath(); for(var k=0;k<14;k++){ var xx=x-k*9, yy=yAt(s.l,xx,t,sy)+H/L; if(k===0) ctx.moveTo(xx,yy); else ctx.lineTo(xx,yy); }
    ctx.strokeStyle='rgba(255,90,70,.22)'; ctx.lineWidth=1.2; ctx.stroke(); ctx.lineWidth=1;
    ctx.fillStyle='rgba(255,120,100,.55)'; ctx.beginPath(); ctx.arc(x,y,1.5,0,7); ctx.fill();
  });
}
requestAnimationFrame(frame);
})();
