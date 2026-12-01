/* Abertura X, "Reverso" (ab-reverso): piloto do professor feito no ChatGPT (protótipos/X/Reverso), com o visual do Inversa
   (decisão 60). Mecânica preservada: oito círculos em duas fileiras de quatro, números distintos de 0 a 9, demonstração
   da ida e da volta, depois a vez do aluno digitar a sequência na ordem inversa. Zeros à esquerda valem.
   O contador "geracao" cancela animações antigas quando a rodada recomeça. Sem aposta (ver decisão 60). */
(()=>{'use strict';if(window.INVERSA_ABERTURA!=='reverso')return;const $=id=>document.getElementById(id),sleep=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('section[data-ab="reverso"]').hidden=false;
const reduz=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const refresh=()=>window.InverseLayout?.refresh();
let geracao=0,numeros=[],seq=[],orbes=[],ativo=false,ultimoPonto=null,particulas=[],ritmo=560,rodadas=0;
const tela=$('xFx'),ctx=tela.getContext('2d');let W,H;
function ajusta(){W=innerWidth;H=innerHeight;tela.width=W*devicePixelRatio;tela.height=H*devicePixelRatio;tela.style.width=W+'px';tela.style.height=H+'px';ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);}addEventListener('resize',ajusta);ajusta();
const embaralha=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const centro=el=>{const r=el.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};};
let viajante=null;
function rastro(para){const de=ultimoPonto||para;viajante={de,para,t0:performance.now(),dur:ritmo*.62};ultimoPonto=para;}
function desenha(agora){ctx.clearRect(0,0,W,H);
 if(viajante&&!reduz()){const t=Math.min(1,(agora-viajante.t0)/viajante.dur),e=t*t*(3-2*t),x=viajante.de.x+(viajante.para.x-viajante.de.x)*e,y=viajante.de.y+(viajante.para.y-viajante.de.y)*e;
  for(let i=0;i<3;i++)particulas.push({x:x+(Math.random()-.5)*5,y:y+(Math.random()-.5)*5,vx:(Math.random()-.5)*.5,vy:(Math.random()-.5)*.5,vida:1,r:2.4,cor:'255,145,77'});
  ctx.shadowBlur=13;ctx.shadowColor='#ff914d';ctx.fillStyle='#ff6633';ctx.beginPath();ctx.arc(x,y,4.5,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;if(t===1)viajante=null;}else viajante=null;
 particulas=particulas.filter(p=>p.vida>0);for(const p of particulas){p.x+=p.vx;p.y+=p.vy;p.vida-=.022;ctx.fillStyle=`rgba(${p.cor},${Math.max(0,p.vida)})`;ctx.fillRect(p.x,p.y,p.r,p.r);}
 requestAnimationFrame(desenha);}
requestAnimationFrame(desenha);
function dissolve(el){if(!reduz()){const r=el.getBoundingClientRect(),off=document.createElement('canvas');off.width=60;off.height=84;const c=off.getContext('2d');c.font='800 60px "Open Sans",Arial';c.fillText(el.textContent,0,65);const d=c.getImageData(0,0,60,84).data;
 for(let x=0;x<60;x+=3)for(let y=0;y<84;y+=3)if(d[(y*60+x)*4+3]>100)particulas.push({x:r.x+x/2,y:r.y+y/2-7,vx:-1-Math.random()*2.2,vy:(Math.random()-.6)*1.2,vida:.8+Math.random()*.7,r:.7+Math.random(),cor:'104,23,135'});}
 el.animate([{opacity:1,clipPath:'inset(0 0 0 0)'},{opacity:0,clipPath:'inset(0 100% 0 0)'}],{duration:reduz()?1:420,fill:'forwards'});}
async function espera(ms,g){await sleep(ms);if(g!==geracao)throw 'cancelado';}
function textos(t,s){$('xTitulo').textContent=t;$('xSub').textContent=s;}
function limpa(demo){geracao++;ativo=false;ultimoPonto=null;viajante=null;particulas=[];$('xVez').classList.remove('vis');$('xConta').classList.remove('some');
 $('xIda').replaceChildren();$('xVolta').replaceChildren();$('xResp').replaceChildren();$('xResp').hidden=true;$('xVolta').hidden=false;$('xBarra').className='x-barra';
 $('xFb').textContent='';$('xConferir').hidden=true;$('xOutra').hidden=true;$('xPular').hidden=!demo;$('xPular').textContent='Pular demonstração';
 $('xSeguir').hidden=rodadas===0;
 if(demo)textos('Observe o caminho.','Quatro luzes. Uma sequência. O caminho de volta.');else textos('Guarde a sequência.','Observe as luzes. Depois, volte do fim ao início.');
 [...$('xPontos').children].forEach(x=>x.className='');ritmo=+$('xRitmo').value;refresh();return geracao;}
async function monta(g){numeros=embaralha([...Array(10).keys()]).slice(0,8);seq=embaralha([...Array(8).keys()]).slice(0,4);
 $('xGrade').replaceChildren(...numeros.map((n,i)=>{const o=document.createElement('div');o.className='x-orbe entra';o.style.setProperty('--atraso',i*55+'ms');o.setAttribute('aria-label','Número '+n);o.textContent=n;return o;}));
 orbes=[...$('xGrade').children];for(let i=0;i<4;i++){$('xIda').append(Object.assign(document.createElement('span'),{className:'x-d'}));$('xVolta').append(Object.assign(document.createElement('span'),{className:'x-d'}));}
 await espera(reduz()?300:1185,g);await espera(800,g);}
async function pulsa(i,g){orbes[i].classList.add('aceso');rastro(centro(orbes[i]));await espera(ritmo*.7,g);orbes[i].classList.remove('aceso');await espera(ritmo*.3,g);}
async function roda(demo=true){const g=limpa(demo);try{await monta(g);
 for(let i=0;i<4;i++){const el=$('xIda').children[i];el.textContent=demo?numeros[seq[i]]:'●';el.className=demo?'x-d escrito':'x-d oculto';$('xPontos').children[i].className='on';await pulsa(seq[i],g);}
 await espera(220,g);$('xBarra').classList.add('vis');await espera(550,g);if(!demo){campos();return;}
 textos('Agora, de trás para a frente.','O último vira o primeiro. Siga o rastro.');
 for(let i=0;i<4;i++){dissolve($('xIda').children[3-i]);await espera(130,g);const el=$('xVolta').children[i];el.textContent=numeros[seq[3-i]];el.className='x-d escrito';await pulsa(seq[3-i],g);}
 await espera(350,g);const scan=document.createElement('div');scan.className='x-scan';$('xVolta').append(scan);scan.style.opacity=1;
 for(let i=0;i<4;i++){scan.style.transform=`translateX(${i*30}px)`;await espera(280,g);const el=$('xIda').children[3-i];el.getAnimations().forEach(a=>a.cancel());el.className='x-d gravado';await espera(320,g);}
 scan.style.opacity=0;await espera(2500,g);$('xConta').classList.add('some');orbes.forEach((o,i)=>{o.style.setProperty('--atraso',i*35+'ms');o.className='x-orbe sai';});
 await espera(1000,g);$('xVez').classList.add('vis');await espera(2000,g);roda(false);}catch(e){if(e!=='cancelado')console.error(e);}}
function campos(){textos('Faça o caminho de volta.','Digite os quatro números na ordem inversa.');$('xVolta').hidden=true;$('xResp').hidden=false;
 for(let i=0;i<4;i++){const inp=document.createElement('input');inp.type='text';inp.inputMode='numeric';inp.maxLength=1;inp.autocomplete='off';inp.setAttribute('aria-label',`Dígito ${i+1} da sequência inversa`);
  inp.addEventListener('input',()=>{inp.value=inp.value.replace(/\D/g,'').slice(-1);if(inp.value&&i<3)$('xResp').children[i+1].focus();});
  inp.addEventListener('keydown',e=>{if(e.key==='Backspace'&&!inp.value&&i>0)$('xResp').children[i-1].focus();if(e.key==='Enter')confere();});$('xResp').append(inp);}
 ativo=true;$('xConferir').hidden=false;refresh();}
function confere(){if(!ativo)return;const inps=[...$('xResp').children];if(inps.some(x=>!x.value)){$('xFb').textContent='Preencha os quatro campos para conferir.';inps.find(x=>!x.value).focus();return;}
 ativo=false;rodadas++;const certo=seq.map(i=>numeros[i]).reverse(),ok=inps.every((x,i)=>+x.value===certo[i]);
 inps.forEach((x,i)=>{x.classList.add(+x.value===certo[i]?'bom':'mau');x.disabled=true;});
 textos(ok?'Você fez o caminho de volta.':'Vamos tentar de novo?',ok?'Atenção, memória e um pequeno retorno.':'Cada rodada é uma nova chance.');
 $('xFb').textContent=ok?'Sequência perfeita.':`A ordem inversa era ${certo.join(' ')}.`;if(ok)window.playSuccessSound?.();
 [...$('xIda').children].forEach((el,i)=>{el.textContent=numeros[seq[i]];el.className='x-d gravado';});
 $('xConferir').hidden=true;$('xOutra').hidden=false;$('xSeguir').hidden=false;$('xPular').textContent='Rever demonstração';$('xPular').hidden=false;refresh();}
$('xConferir').onclick=confere;$('xOutra').onclick=()=>roda(false);$('xSeguir').onclick=()=>{geracao++;window.inversaSeguir();};
$('xPular').onclick=()=>{$('xPular').textContent==='Rever demonstração'?roda(true):roda(false);};
window.InverseActivity={
 help:'Observe as luzes: quatro círculos acendem em sequência. Na demonstração, o app mostra a sequência e depois o caminho de volta, do último ao primeiro. Na sua vez, guarde a sequência e digite os quatro números na ordem inversa.',
 progress:()=>[[1,1]],
 state:()=>({atStart:true,busy:false,primary:null,next:false,retry:false}),
 primary:()=>{},next:()=>{},back:()=>{},retry:()=>{},reset:()=>{rodadas=0;roda(true);}
};
roda(true);
})();
