(()=>{
/* E4 v0.36 (29/11/2026, decisões 43 a 45). Dois momentos: Experimentar (2 telas) e Investigar (7 traços:
   simétrico digitado + reflexão, pergunta com (2, −1), pergunta com (a, b), e as quatro funções).
   Em cada função: exploração e pergunta "O reflexo do gráfico de f por y = x é gráfico de função?", com o Teste da reta vertical. */
const root=document.getElementById('lab-inversa-v2'),$=id=>root.querySelector('#'+id),svg=$('plot');
const F={aff:x=>.75*x+1,pos:x=>x*x/4,all:x=>x*x/4,cube:x=>x*x*x/25};
const ORDER=['aff','pos','cube','all'],REQUIRED={aff:true,all:true};
const names={aff:'f(x) = 0,75x + 1, domínio ℝ',pos:'f(x) = x²/4, domínio [0, +∞)',all:'f(x) = x²/4, domínio ℝ',cube:'f(x) = x³/25, domínio ℝ'};
const fresh=()=>({stage:'A',round:1,p:[2,-1],phase:'ready',theta:0,leg:0,question:'number',recovery:false,k:0,panel:'trace',t:0,trail:[],full:false,proj:true,explored:false,testing:false,v:1,passed:false,wrong:false,pPassed:false,choice:null,highlighted:false});
let reachedB=false,s=fresh(),raf=0,last=0,running=false,motion='',drag=false,timer=0,confettiTimer=0,busy=false;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=x=>{const r=Math.round(x*100)/100;return String(Object.is(r,-0)?0:r).replace('.',',').replace('-','−');};
const clamp=x=>Math.max(-4,Math.min(4,x));
const fn=()=>ORDER[s.k];
function stop(){cancelAnimationFrame(raf);running=false;last=0;}
function clearFeedback(){$('message').textContent='';$('feedback').classList.remove('celebrate','revisit');}
function feedback(message,kind){$('message').textContent=message;$('feedback').classList.remove('celebrate','revisit');void $('feedback').offsetWidth;if(kind)$('feedback').classList.add(kind);}
function confetti(){const box=$('confetti');box.replaceChildren();if(reduced())return;const colors=['#ffde59','#ff914d','#ff6633','#681787','#9b59b6','#ffffff'];for(let i=0;i<34;i++){const c=document.createElement('i'),a=Math.random()*Math.PI*2,r=90+Math.random()*130;c.style.setProperty('--dx',Math.cos(a)*r+'px');c.style.setProperty('--dy',Math.sin(a)*r*.8-40+'px');c.style.setProperty('--rot',(Math.random()*720-360)+'deg');c.style.background=colors[i%colors.length];c.style.animationDelay=Math.random()*.12+'s';if(i%3===0)c.style.borderRadius='50%';box.append(c);}clearTimeout(confettiTimer);confettiTimer=setTimeout(()=>box.replaceChildren(),1500);}
/* Comemoração: som, confete e uma faixa curta sobre o plano (o plano não muda de tamanho). */
function success(message,after,wait){window.playSuccessSound?.();stop();busy=true;confetti();showHighlight(message);sync();clearTimeout(timer);timer=setTimeout(()=>{hideHighlight();busy=false;if(after)after();sync();},wait||(reduced()?900:1700));}
function showHighlight(html){const h=$('highlight');h.innerHTML=html;h.hidden=false;h.classList.remove('pop');void h.offsetWidth;h.classList.add('pop');}
function hideHighlight(){$('highlight').hidden=true;}
function point(){return s.stage==='C'?[s.t,F[fn()](s.t)]:s.p;}
function symbolic(){return s.stage==='B'&&s.question==='symbol'&&s.phase==='ask';}
function isGeometry(){return s.stage==='A'||s.recovery;}
const TASKS={ready:'Toque em P para começar.',anim:'Observe a cópia do segmento se deslocar.',mark:'Toque no plano para marcar o simétrico.',done:'P′ é o simétrico de P.'};
function sync(){const geo=isGeometry(),C=s.stage==='C',exploring=s.stage==='B'&&s.phase==='explore'&&!s.recovery,testing=C&&s.panel==='test';
$('stage-a').classList.toggle('active',s.stage==='A');$('stage-b').classList.toggle('active',s.stage!=='A');if(s.stage!=='A')reachedB=true;$('stage-b').disabled=busy||(!reachedB&&!window.INVERSA_ACESSO_LIVRE);$('stage-a').disabled=busy;
$('title').hidden=!C;$('fn-name').hidden=!C;$('fn-name').textContent=C?names[fn()]:'';
$('task').textContent=geo?(s.recovery&&s.phase==='anim'?'Vamos acompanhar o segmento novamente.':TASKS[s.phase]):exploring?'Mova P e observe seu simétrico P′.':C?(testing?'O reflexo do gráfico de f por y = x é gráfico de função?':'Mova P e observe o reflexo do gráfico.'):(s.question==='number'?'Se P = (2, −1), quais são as coordenadas de P′?':'Se P = (a, b), quais são as coordenadas de P′?');
$('task').classList.toggle('small',C);
$('start').hidden=!geo||s.phase!=='ready';$('pause').hidden=!geo||s.phase!=='anim';$('pause').textContent=running?'Pausar':'Continuar';$('mark').hidden=!geo||s.phase!=='mark';$('next').hidden=!geo||s.phase!=='done';
$('explore').hidden=!exploring;$('answers').hidden=s.stage!=='B'||s.phase!=='ask'||s.recovery;$('trace').hidden=!C||s.panel!=='trace';$('test').hidden=!testing;$('vline-wrap').hidden=!s.testing;$('vtest').setAttribute('aria-pressed',String(s.testing));$('vtest').classList.toggle('on',s.testing);$('vtest').classList.toggle('pulse',testing&&s.wrong&&!s.testing);
$('coords').hidden=s.stage==='B'&&!s.recovery;
$('px').value=s.p[0];$('py').value=s.p[1];$('t').min=fn()==='pos'?0:-4;$('t').value=s.t;$('full').checked=s.full;$('proj').checked=s.proj;$('vx').value=s.v;
const labels=s.question==='number'?['(−2, 1)','(2, 1)','(−1, 2)','(2, −1)']:['(−a, −b)','(b, a)','(a, −b)','(a, b)'];
for(let i=0;i<4;i++){$('answer-'+i).textContent=labels[i];$('answer-'+i).disabled=busy;$('answer-'+i).setAttribute('aria-pressed',String(s.choice===i));}
for(const id of ['yes','no','vtest','qx','qy','px','py','t','vx','proj','full','clear'])$(id).disabled=busy;
draw();window.InverseLayout?.refresh();}
function draw(){const W=Math.max(280,svg.clientWidth||500),Hs=Math.max(110,$('scene').clientHeight),inside=s.stage==='B'&&s.phase==='explore'&&!s.recovery,H=inside?Hs-34:Hs;svg.setAttribute('height',Hs);svg.setAttribute('viewBox',`0 0 ${W} ${Hs}`);const u=(Math.min(W,H)-40)/9.6,cx=W/2,cy=H/2+(inside?4:0),X=x=>cx+x*u,Y=y=>cy-y*u;svg._map={u,cx,cy};let out=[];
const line=(a,b,color='var(--border)',dash='',w=1,op=1)=>`<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${color}" stroke-width="${w}" stroke-dasharray="${dash}" opacity="${op}"/>`;
const text=(p,t,dx=8,dy=-10,style='fill="var(--foreground)" class="text-small"')=>`<text x="${X(p[0])+(p[0]>2&&dx>0?-8:dx)}" y="${Y(p[1])+dy}" text-anchor="${p[0]>2&&dx>0?'end':'start'}" ${style}>${t}</text>`;const strong='fill="#681787" class="point-label"',axis=(a,b)=>`<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="#000" stroke-width="1.8" marker-start="url(#axis-arrow)" marker-end="url(#axis-arrow)"/>`;
out.push(`<defs><marker id="axis-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#000"/></marker><clipPath id="plot-clip"><rect x="${X(-4.5)}" y="${Y(4.5)}" width="${9*u}" height="${9*u}"/></clipPath></defs>`);
const dot=(p,col,r=6)=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${r}" fill="${col}"/>`;
/* No Teste, f e y = x ficam ao fundo com 35% de opacidade (decisão 46; 5% ficou apagado demais). */
const C=s.stage==='C',T=C&&s.testing,fade=T?.35:1;
const sym=symbolic();if(!sym)for(let k=-4;k<=4;k++){out.push(line([k,-4.5],[k,4.5]),line([-4.5,k],[4.5,k]));if(k&&k%2===0)out.push(text([k,0],k,-4,16),text([0,k],k,-22,4));}
out.push(line([-4.6,-4.6],[4.6,4.6],'#ffffff','',1.6,fade),axis([-4.7,0],[4.7,0]),axis([0,-4.7],[0,4.7]),
 /* Rótulo do x acima do eixo, para não cobrir a escala (revisão de 28/11). */
 `<text x="${X(4.7)-2}" y="${Y(0)-8}" text-anchor="end" fill="var(--foreground)" class="axis-label">x</text>`,`<text x="${X(0)+9}" y="${Y(4.7)+6}" fill="var(--foreground)" class="axis-label">y</text>`,`<text x="${X(2.9)}" y="${Y(4.2)}" fill="#ffffff" class="text-small" opacity="${fade}">y = x</text>`);
const p=point(),q=[p[1],p[0]],o=[(p[0]+p[1])/2,(p[0]+p[1])/2],v=[p[0]-o[0],p[1]-o[1]];
const path=(pts,col,dash='',op=1,w=2.5)=>`<path clip-path="url(#plot-clip)" d="${pts.map((z,i)=>(i?'L':'M')+X(z[0])+','+Y(z[1])).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${dash}" opacity="${op}"/>`;
if(C){const f=F[fn()],a=fn()==='pos'?0:-4,xs=Array.from({length:241},(_,i)=>a+(4-a)*i/240);out.push(path(xs.map(x=>[x,f(x)]),'var(--viz-series-1)','',fade,T?2:2.5));
 if(T){out.push(path(xs.map(x=>[f(x),x]),'var(--viz-series-2)','',1,3));out.push(line([s.v,-4.5],[s.v,4.5],'#e0182d','',2.6));for(const y of hits(s.v))out.push(dot([s.v,y],'#e0182d',6.5));}
 else{if(s.full)out.push(path(xs.map(x=>[f(x),x]),'var(--viz-series-2)','5 4'));for(const x of s.trail)out.push(dot([f(x),x],'var(--viz-series-2)',2));}}
if(isGeometry()&&s.phase!=='ready'){
 const end=[p[0]+(o[0]-p[0])*s.leg,p[1]+(o[1]-p[1])*s.leg];out.push(line(p,end,'var(--muted-foreground)','3 4',2));
 if(s.leg===1){const c=Math.cos(s.theta),sn=Math.sin(s.theta),delta=[(v[0]*c-v[1]*sn-v[0])/2,(v[0]*sn+v[1]*c-v[1])/2];out.push(line([o[0]+delta[0],o[1]+delta[1]],[p[0]+delta[0],p[1]+delta[1]],'var(--viz-series-2)','',3));}
}
if(!T){const shown=C||inside||isGeometry()&&s.phase==='done';
 if(shown){if(!isGeometry()&&(!C||s.proj)){out.push(line(p,q,'var(--muted-foreground)','4 4'));if(!sym)for(const z of [p,q])out.push(line([z[0],0],z,'var(--border)','3 3'),line([0,z[1]],z,'var(--border)','3 3'));}out.push(dot(q,'#681787',7),text(q,sym?"P′ (b, a)":"P′",9,18,strong));}
 out.push(dot(p,'#681787',7),text(p,sym?'P (a, b)':'P',9,-10,strong));}
if(inside)out.push(`<text x="${W/2}" y="${Hs-12}" text-anchor="middle" class="p-coords">P = (${fmt(p[0])}; ${fmt(p[1])})</text>`);
svg.innerHTML=out.join('');
const shownQ=C||isGeometry()&&s.phase==='done';
$('coords').textContent=sym?'P = (a, b)':T?'':`P = (${fmt(p[0])}; ${fmt(p[1])})`+(shownQ?` · P′ = (${fmt(q[0])}; ${fmt(q[1])})`:'');}
/* Pontos em que a reta vertical x = v corta a curva refletida {(f(u), u)}: as soluções u de f(u) = v no recorte visível. */
function hits(vx){const id=fn(),ok=u=>u>=(id==='pos'?0:-4)-1e-9&&u<=4+1e-9;let us=[];if(id==='aff')us=[(vx-1)/.75];else if(id==='cube')us=[Math.cbrt(25*vx)];else if(vx>=0){const r=2*Math.sqrt(vx);us=id==='pos'?[r]:r===0?[0]:[r,-r];}return us.filter(ok);}
function animate(){if(!isGeometry()||s.phase!=='ready')return;stop();s.phase='anim';s.theta=0;s.leg=0;motion='geometry';if(reduced()){s.leg=1;s.theta=Math.PI;s.phase='mark';sync();return;}running=true;sync();raf=requestAnimationFrame(tick);}
function tick(now){if(!running)return;const dt=last?Math.min(60,now-last):0;last=now;if(motion==='geometry'){if(s.leg<1)s.leg=Math.min(1,s.leg+dt/600);else s.theta=Math.min(Math.PI,s.theta+dt*Math.PI/1900);draw();if(s.theta>=Math.PI){stop();s.phase='mark';sync();return;}}else{move(s.t+dt/850,true);if(s.t>=4){stop();sync();return;}}raf=requestAnimationFrame(tick);}
/* Experimentar: ao marcar, comemoração e destaque de 2 s; depois o Próximo pulsa. Sem frase de retorno no pé. */
/* v0.37 (decisão 47): o destaque fica fixo, com o Próximo dentro dele; "y = x" não se quebra. */
function mark(){if(!isGeometry()||s.phase!=='mark')return;s.phase='done';if(s.recovery){sync();return;}const p=s.p,q=[p[1],p[0]],nb=t=>`<span class="nb">${t}</span>`;window.playSuccessSound?.();confetti();s.highlighted=true;showHighlight(`<p>${nb(`P = (${fmt(p[0])}, ${fmt(p[1])})`)} e ${nb(`P′ = (${fmt(q[0])}, ${fmt(q[1])})`)}<br>são <b>SIMÉTRICOS</b><br>com relação à reta ${nb('y = x')}</p><button type="button" class="hl-next layout-pulse-own" aria-label="Próximo" title="Próximo"><img alt="" src="${window.InverseIcons?.proximo||''}"></button>`);$('highlight').querySelector('.hl-next').onclick=()=>$('next').click();sync();}
function ask(question){stop();clearTimeout(timer);busy=false;hideHighlight();s.stage='B';s.question=question;s.phase='ask';s.recovery=false;s.p=[2,-1];s.choice=null;s.wrong=false;clearFeedback();sync();}
function recover(){s.recovery=true;s.phase='ready';s.p=[2,-1];feedback('Vamos experimentar de outro jeito.','revisit');animate();}
function answer(i){if(busy||s.phase!=='ask'||s.recovery)return;s.choice=i;const good=i===(s.question==='number'?2:1);if(!good){recover();return;}clearFeedback();if(s.question==='number')success('Você encontrou o par!',()=>ask('symbol'));else success('Uma relação descoberta!',()=>goFn(0));}
function goFn(k){stop();clearTimeout(timer);busy=false;hideHighlight();s.stage='C';s.k=k;s.panel='trace';s.t=fn()==='pos'?0:0;s.trail=[];s.full=false;s.explored=false;s.testing=false;s.passed=false;s.wrong=false;clearFeedback();sync();}
function move(value,auto=false){if(!auto)stop();const old=s.t;s.t=Math.max(fn()==='pos'?0:-4,Math.min(4,value));s.explored=true;const n=Math.max(1,Math.ceil(Math.abs(s.t-old)/.04));for(let i=1;i<=n;i++)s.trail.push(old+(s.t-old)*i/n);if(s.trail.length>1000)s.trail=s.trail.slice(-1000);$('t').value=s.t;draw();}
/* Investigar 1: P′ digitado. Vale a posição de P no momento do Conferir. */
const num=t=>{const c=String(t).trim().replace(/[−–]/g,'-').replace(',','.');return /^[-+]?(\d+(\.\d*)?|\.\d+)$/.test(c)?Number(c):NaN;};
const filled=()=>Number.isFinite(num($('qx').value))&&Number.isFinite(num($('qy').value));
function checkP(){if(busy||!filled())return;const a=num($('qx').value),b=num($('qy').value),good=Math.abs(a-s.p[1])<1e-9&&Math.abs(b-s.p[0])<1e-9;if(good){s.wrong=false;s.pPassed=true;clearFeedback();success('Coordenadas de P′ conferidas!',()=>$('reflection').showModal());}else{s.wrong=true;feedback('Confira no plano: onde está P′? Toque em Refazer e tente de novo.','revisit');sync();}}
$('pform').onsubmit=e=>{e.preventDefault();checkP();};for(const id of ['qx','qy'])$(id).oninput=()=>window.InverseLayout?.refresh();
$('refl-back').onclick=()=>{$('reflection').close();sync();};$('refl-redo').onclick=()=>{$('reflection').close();api.reset();};
/* Investigar 2: Próximo abre a pergunta (1ª e 4ª função sempre; 2ª e 3ª só se houve exploração). */
function toQuestion(){stop();if(REQUIRED[fn()]||s.explored){s.panel='test';s.testing=false;s.wrong=false;clearFeedback();sync();}else if(s.k<3)goFn(s.k+1);}
function judge(yes){if(busy)return;s.testing=false;const good=yes===(fn()!=='all');if(good){s.wrong=false;s.passed=true;clearFeedback();success(fn()==='all'?'Uma entrada, duas saídas: não é função.':'O reflexo é gráfico de função!',()=>{if(s.k<3)goFn(s.k+1);});}else{s.wrong=true;feedback(fn()==='all'?'Faça o Teste: a reta vertical corta o reflexo em quantos pontos?':'Faça o Teste: alguma reta vertical corta o reflexo em mais de um ponto?','revisit');sync();}}
$('yes').onclick=()=>judge(true);$('no').onclick=()=>judge(false);$('vtest').onclick=()=>{if(busy)return;s.testing=!s.testing;sync();};$('vx').oninput=e=>{s.v=+e.target.value;draw();};
$('start').onclick=animate;$('mark').onclick=mark;$('pause').onclick=()=>{if(running)stop();else{running=true;last=0;raf=requestAnimationFrame(tick);}sync();};
$('next').onclick=()=>{if(busy)return;clearFeedback();hideHighlight();if(s.recovery){ask(s.question);return;}if(s.round===1){let p;do{p=[Math.floor(Math.random()*7)-3,Math.floor(Math.random()*7)-3];}while(p[0]===p[1]||p.every((x,i)=>x===s.p[i]));s.p=p;s.round=2;s.phase='ready';s.leg=0;s.theta=0;s.highlighted=false;sync();}else{s.stage='B';s.phase='explore';s.p=[2,-1];s.wrong=false;sync();}};
for(const [id,index] of [['px',0],['py',1]])$(id).oninput=e=>{s.p[index]=+e.target.value;draw();};
for(let i=0;i<4;i++)$('answer-'+i).onclick=()=>answer(i);
$('t').oninput=e=>move(+e.target.value);$('clear').onclick=()=>{s.trail=[];draw();};
/* Rever Conjectura (decisão 48): quadro com (a, b) → (b, a) e o P atual como exemplo; o estudante continua na mesma função. */
function review(){stop();const p=point();$('conj-example').textContent=`Agora: P = (${fmt(p[0])}; ${fmt(p[1])}) e P′ = (${fmt(p[1])}; ${fmt(p[0])})`;$('conjecture').showModal();sync();}$('full').onchange=e=>{s.full=e.target.checked;draw();};$('proj').onchange=e=>{s.proj=e.target.checked;draw();};
$('scan').onclick=()=>{if(running){stop();sync();return;}motion='scan';if(s.t>=4||!s.trail.length)s.t=fn()==='pos'?0:-4;if(reduced()){move(4,true);sync();return;}running=true;last=0;sync();raf=requestAnimationFrame(tick);};
function mouse(e){const b=svg.getBoundingClientRect(),m=svg._map;return[(e.clientX-b.left-m.cx)/m.u,-(e.clientY-b.top-m.cy)/m.u];}
svg.onpointerdown=e=>{if(busy)return;const p=mouse(e);if(isGeometry()){if(s.phase==='ready'&&Math.hypot(p[0]-s.p[0],p[1]-s.p[1])*svg._map.u<25)animate();else if(s.phase==='mark')mark();return;}const exploring=s.stage==='B'&&s.phase==='explore',tracing=s.stage==='C'&&s.panel==='trace';if((exploring||tracing)&&Math.hypot(p[0]-point()[0],p[1]-point()[1])*svg._map.u<25){drag=true;svg.setPointerCapture(e.pointerId);}};
svg.onpointermove=e=>{if(!drag)return;const p=mouse(e);if(s.stage==='B'){s.p=p.map(x=>Math.round(clamp(x)*10)/10);$('px').value=s.p[0];$('py').value=s.p[1];draw();}else move(clamp(p[0]));};svg.onpointerup=()=>{drag=false;};svg.onpointercancel=()=>{drag=false;};
/* Separadores: Experimentar volta ao início do momento; Investigar abre a primeira tela dele (decisão 46). */
$('stage-a').onclick=()=>{if(busy)return;stop();clearTimeout(timer);hideHighlight();clearFeedback();const keep=reachedB;s=fresh();reachedB=keep;sync();};
$('stage-b').onclick=()=>{if(busy||s.stage==='B'&&s.phase==='explore'&&!s.recovery)return;stop();clearTimeout(timer);hideHighlight();clearFeedback();s.stage='B';s.phase='explore';s.recovery=false;s.p=[2,-1];s.wrong=false;sync();};
new ResizeObserver(draw).observe($('scene'));

const api=window.InverseActivity={
 help:'Experimentar: toque em P, acompanhe o segmento e toque no plano para marcar o simétrico. Investigar: mova P, digite as coordenadas de P′ e confira; depois, em cada função, mova P sobre o gráfico e use o Teste da reta vertical para decidir se o reflexo é gráfico de função.',
 sources:['#start','#pause','#mark','#next','#scan'],
  progress:()=>{const a=s.stage==='A'?s.round:2,b=s.stage==='A'?0:s.stage==='B'?(s.recovery||s.phase==='explore'?1:s.question==='number'?2:3):4+s.k;return [[2,a],[7,b]];},
 state:()=>{const geo=isGeometry(),C=s.stage==='C',B=s.stage==='B'&&!s.recovery;
  const primary=geo&&s.phase!=='done'?{label:s.phase==='ready'?'Ir':s.phase==='mark'?'Marcar':running?'Pausar':'Retomar',disabled:busy}:B&&s.phase==='explore'?{label:'Conferir',disabled:busy||!filled()}:C&&s.panel==='trace'?{label:running?'Pausar':'Varrer',disabled:busy}:null;
  const next=geo?s.phase==='done'&&!busy&&(s.stage!=='A'||s.highlighted||s.recovery):B?s.phase==='explore'&&s.pPassed:C?(s.panel==='trace'||s.passed):false;
  const last=C&&s.k===3&&s.passed;
  return {atStart:s.stage==='A'&&s.round===1,busy,primary,swap:C&&s.panel==='trace'?{label:'Rever Conjectura'}:null,retry:!!s.wrong&&!busy&&(B&&s.phase==='explore'||C&&s.panel==='test'),next,nextPulse:geo&&s.stage==='A'&&s.highlighted||last,terminal:last};},
 swap:review,
 primary:()=>{if(isGeometry())$(s.phase==='ready'?'start':s.phase==='mark'?'mark':'pause').click();else if(s.stage==='B')checkP();else $('scan').click();},
 next:()=>{if(busy)return;if(isGeometry())$('next').click();else if(s.stage==='B')ask('number');else if(s.panel==='trace')toQuestion();else if(s.passed&&s.k<3)goFn(s.k+1);},
 retry:()=>{s.wrong=false;clearFeedback();if(s.stage==='B'){$('qx').value='';$('qy').value='';$('qx').focus({preventScroll:true});}sync();},
 reset:()=>{stop();clearTimeout(timer);busy=false;hideHighlight();$('reflection').open&&$('reflection').close();s=fresh();reachedB=false;$('qx').value='';$('qy').value='';clearFeedback();sync();},
 back:()=>{stop();clearTimeout(timer);busy=false;hideHighlight();clearFeedback();s.wrong=false;
  if(s.stage==='C'){if(s.panel==='test'){s.panel='trace';s.testing=false;}else if(s.k>0){goFn(s.k-1);return;}else{ask('symbol');return;}}
  else if(s.stage==='B'){if(s.recovery){s.recovery=false;s.phase='ask';}else if(s.phase==='explore'){s.stage='A';s.round=2;s.phase='done';s.leg=1;s.theta=Math.PI;s.highlighted=true;}else if(s.question==='symbol'){ask('number');return;}else{s.phase='explore';s.p=[2,-1];}}
  else{s.round=1;s.phase='done';s.p=[2,-1];s.leg=1;s.theta=Math.PI;s.highlighted=true;}sync();}
};
sync();
})();
