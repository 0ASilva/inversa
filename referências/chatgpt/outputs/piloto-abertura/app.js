/* Abertura A, "A mágica do número" (ab-magica). Ficha em docs/06-abertura.md; decisões 51 a 53 em docs/08.
   Visual do Canva (decisão 53): carta lilás, números com olhos soprados acima da faixa, botões no conteúdo,
   "‹ Voltar" no alto, sem o rodapé do app. Aposta: primeiro a frase livre, depois as opções (decisão 52).
   A aposta fica guardada no navegador deste aparelho (nada é enviado). */
(()=>{'use strict';if((window.INVERSA_ABERTURA||'magica')!=='magica')return;/* B e C têm scripts próprios (decisões 58 e 59) */const $=id=>document.getElementById(id);
const NUMS=window.INVERSA_NUMEROS||{};
const OPCOES=[
 {id:'desfez-ultima',texto:'Desfez as contas, começando pela última'},
 {id:'desfez-primeira',texto:'Desfez as contas, começando pela primeira'},
 {id:'testou',texto:'Testou vários números até um dar certo'},
 {id:'nao-sei',texto:'Não sei'}];
const CHAVE='inversa:caderno:ab-magica';
const POS={think:1,ops:2,type:3,reveal:3,why:4,bet:5,saved:6};/* a revelação conta como a tela de digitar */
const ANT={ops:'think',type:'ops',reveal:'type',why:'reveal',bet:'why',saved:'bet'};
const reduz=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const refresh=()=>window.InverseLayout?.refresh();
let s,t0=performance.now(),vez=0,timers=[];/* vez: invalida viradas e pulos pendentes (revisão do Gemini) */
const depois=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t;};
function limpaRevelacao(){vez++;timers.forEach(clearTimeout);timers=[];$('cartaRev').getAnimations().forEach(a=>a.cancel());}
function lerGuardada(){try{const v=JSON.parse(localStorage.getItem(CHAVE)||'null');return v&&OPCOES.some(o=>o.id===v.aposta)?v:null;}catch(e){return null;}}
function apaga(){try{localStorage.removeItem(CHAVE);}catch(e){}window.inversaAposta=null;}
function gravar(r){try{localStorage.setItem(CHAVE,JSON.stringify(r));return true;}catch(e){return false;}}

/* ---------- Números soprados ---------- */
const fila=$('fila'),imgs=[];
for(let i=1;i<=10;i++){const im=new Image();if(NUMS[i])im.src=NUMS[i];im.alt='';im.decoding='async';fila.append(im);imgs.push(im);}
const SOPRO={entrada:1.2,balanco:1,saida:.9};/* segundos e intensidade, aprovados no protótipo */
let anims=[],espera=0;
function pare(){anims.forEach(a=>a.cancel());anims=[];clearTimeout(espera);}
function parados(){pare();imgs.forEach(im=>im.style.transform='none');}
function entrar(){
 pare();if(reduz()){parados();return;}
 const W=innerWidth,b=SOPRO.balanco,dur=SOPRO.entrada*1000*(1+b*.35);
 imgs.forEach((im,i)=>{/* rajada da direita: o 1 chega primeiro; freada com balanço para a esquerda */
  anims.push(im.animate([
   {transform:`translateX(${W+120+i*24}px) rotate(8deg)`,offset:0,easing:'cubic-bezier(.2,.7,.3,1)'},
   {transform:`translateX(${-16*b}px) skewX(${14*b}deg) rotate(${-6*b}deg)`,offset:.62},
   {transform:`translateX(${9*b}px) skewX(${-9*b}deg) rotate(${4*b}deg)`,offset:.76},
   {transform:`translateX(${-4*b}px) skewX(${5*b}deg) rotate(${-2*b}deg)`,offset:.88},
   {transform:'none',offset:1}],{duration:dur,delay:i*70,fill:'both'}));});
 espera=setTimeout(pensar,dur+9*70+150);
}
function pensar(){/* enquanto o aluno pensa: um balanço suave de vez em quando */
 parados();if(reduz())return;
 imgs.forEach((im,i)=>anims.push(im.animate([
  {transform:'rotate(0)',offset:0},{transform:`rotate(${i%2?-5:5}deg)`,offset:.05},{transform:`rotate(${i%2?3:-3}deg)`,offset:.1},{transform:'rotate(0)',offset:.15},{transform:'rotate(0)',offset:1}],
  {duration:5200+((i*13)%5)*700,delay:600+((i*7919)%10)*520,iterations:Infinity,easing:'ease-in-out'})));
}
function sair(depois){
 pare();if(reduz()){imgs.forEach(im=>im.style.transform='translateX(-130vw)');depois();return;}
 const W=innerWidth;let n=0;s.busy=true;
 imgs.forEach((im,i)=>{const a=im.animate([/* sopro da direita: o 10 sai primeiro */
  {transform:'none'},{transform:'translateX(10px) skewX(-10deg) rotate(4deg)',offset:.15},
  {transform:`translateX(${-(W+160)}px) skewX(18deg) rotate(${-25-(i%3)*12}deg) translateY(${-10-(i%4)*8}px)`}],
  {duration:SOPRO.saida*1000,delay:(9-i)*45,easing:'cubic-bezier(.5,0,.75,.3)',fill:'both'});
  anims.push(a);a.onfinish=()=>{if(++n===10){s.busy=false;depois();}};});
}

/* ---------- Telas ---------- */
function mostra(t){s.tela=t;document.querySelectorAll('section[data-s]').forEach(m=>m.hidden=m.dataset.s!==t);
 fila.style.visibility=(t==='think'||t==='reveal')?'visible':'hidden';refresh();}
function contas(){
 $('c1').dataset.st=s.op>0?'done':'now';$('c2').dataset.st=s.op>1?'done':s.op===1?'now':'todo';
 $('opTit').textContent=s.op===0?'Multiplique seu número por 3.':'Agora, some 7 ao resultado.';
 $('opBtn').textContent=s.op===0?'Já multipliquei':'Já somei';
 const c=s.op===0?$('c1'):$('c2'),base=getComputedStyle(c).transform;
 if(!reduz()&&base!=='none')c.animate([{transform:base},{transform:base+' scale(1.08)'},{transform:base}],{duration:420,easing:'ease-out'});
}
function fb(t){$('fb').textContent=t;}
function confete(){const box=$('confete');box.replaceChildren();if(reduz())return;const cores=['#ffde59','#ff914d','#ff6633','#681787','#b48cff','#ffffff'];
 for(let i=0;i<36;i++){const c=document.createElement('i'),a=Math.random()*Math.PI*2,r=80+Math.random()*120;c.style.setProperty('--dx',Math.cos(a)*r+'px');c.style.setProperty('--dy',Math.sin(a)*r*.8-30+'px');c.style.setProperty('--rot',(Math.random()*720-360)+'deg');c.style.background=cores[i%cores.length];c.style.animationDelay=Math.random()*.1+'s';box.append(c);}
 setTimeout(()=>box.replaceChildren(),1500);}
const sinal=n=>String(n).replace('-','−');
function preencheRevelacao(x){const carta=$('cartaRev');carta.replaceChildren();
 if(x>=1&&x<=10&&NUMS[x]){const im=new Image();im.src=NUMS[x];im.alt=String(x);carta.append(im);}else carta.textContent=sinal(x);
 $('revTit').textContent=`Você pensou no ${sinal(x)}!`;
 $('revNota').textContent=x<1||x>10?'Você saiu do intervalo de 1 a 10, mas a mágica funcionou mesmo assim.':'';
 $('revProx').disabled=false;}
function revelar(){
 const txt=$('res').value.trim().replace(/\s/g,'').replace('−','-');
 if(!/^-?\d+$/.test(txt)){fb(txt?'Digite só o resultado, um número inteiro (por exemplo, 22).':'Digite o resultado das contas.');return;}
 const r=+txt,x=(r-7)/3;
 if(!Number.isInteger(x)){fb(`Hum… nenhum número inteiro dá ${sinal(txt)} com essas contas. Refaça as contas com calma.`);$('refazer').hidden=false;return;}
 s.result=r;s.number=x;fb('');$('refazer').hidden=true;
 limpaRevelacao();const minha=vez;const carta=$('cartaRev');carta.replaceChildren('?');$('revTit').textContent='…';$('revNota').textContent='';$('revProx').disabled=true;
 mostra('reveal');entrar();
 const vira=()=>{if(minha!==vez||s.tela!=='reveal')return;preencheRevelacao(x);window.playSuccessSound?.();confete();
  if(x>=1&&x<=10&&!reduz())depois(()=>{if(minha===vez)imgs[x-1].animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-26px) scale(1.25)'},{transform:'translateY(0) scale(1)'},{transform:'translateY(-12px) scale(1.1)'},{transform:'translateY(0) scale(1)'}],{duration:900,easing:'ease-out'});},300);};
 if(reduz()){vira();return;}
 depois(()=>{if(minha!==vez||s.tela!=='reveal')return;const a=carta.animate([{transform:'rotate(-10deg) rotateY(0)'},{transform:'rotate(-4deg) rotateY(90deg)'}],{duration:260,easing:'ease-in',fill:'forwards'});
  a.onfinish=()=>{if(minha!==vez)return;vira();a.cancel();carta.animate([{transform:'rotate(-4deg) rotateY(90deg)'},{transform:'rotate(-10deg) rotateY(0)'}],{duration:300,easing:'ease-out'});};},1100);
}
function montaOpcoes(){const box=$('opcoes');box.replaceChildren();const tres=OPCOES.slice(0,3);
 for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[tres[i],tres[j]]=[tres[j],tres[i]];}
 for(const o of [...tres,OPCOES[3]]){const l=document.createElement('label'),inp=document.createElement('input');inp.type='radio';inp.name='aposta';inp.value=o.id;inp.checked=s.bet===o.id;
  inp.onchange=()=>{s.bet=o.id;$('betBtn').disabled=false;};l.append(inp,document.createTextNode(o.texto));box.append(l);}
 $('betBtn').disabled=!s.bet;}
function resumo(){const r=$('resumo');r.replaceChildren();if(s.why)r.append('Você escreveu: “'+s.why+'”',document.createElement('br'));
 const b=document.createElement('strong');b.textContent=OPCOES.find(o=>o.id===s.bet).texto+'.';r.append('Você escolheu: ',b);
 if(s.guardadoAqui===false)r.append(document.createElement('br'),'(Este navegador não deixou guardar; ao recarregar, a aposta some.)');}
function guardar(){if(!s.bet)return;
 const registro={abertura:'ab-magica',numero:s.number,resultado:s.result,aposta:s.bet,apostaTexto:OPCOES.find(o=>o.id===s.bet).texto,frase:s.why,segundos:Math.round((performance.now()-t0)/1000),quando:new Date().toISOString()};
 s.guardadoAqui=gravar(registro);window.inversaAposta=registro;if(parent!==window)parent.postMessage({type:'inverse:caderno',registro},'*');
 resumo();mostra('saved');}
function novo(inicio){pare();limpaRevelacao();s={tela:'think',op:0,result:null,number:null,bet:null,why:'',busy:false,guardadoAqui:null};
 $('res').value='';$('why').value='';$('opcoes').replaceChildren();fb('');$('refazer').hidden=true;$('whyBtn').disabled=true;mostra('think');if(!inicio)entrar();}

$('pensei').onclick=()=>{if(s.busy)return;sair(()=>{s.op=0;mostra('ops');contas();});};
$('opBtn').onclick=()=>{if(s.op===0){s.op=1;contas();}else{s.op=2;$('res').value='';fb('');$('refazer').hidden=true;mostra('type');setTimeout(()=>$('res').focus(),60);}};
$('revelar').onclick=revelar;
$('res').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();revelar();}});
$('res').addEventListener('input',()=>{fb('');$('refazer').hidden=true;});
$('refazer').onclick=()=>{s.op=0;$('res').value='';mostra('ops');contas();$('opTit').textContent='Pense no mesmo número e refaça: × 3.';};
$('revProx').onclick=()=>{if(s.busy)return;sair(()=>{mostra('why');setTimeout(()=>$('why').focus(),60);});};
const fraseOk=()=>$('why').value.trim().length>=3;/* frase obrigatória (decisão 55) */
$('why').addEventListener('input',()=>{$('whyBtn').disabled=!fraseOk();});
$('whyBtn').onclick=()=>{if(!fraseOk())return;s.why=$('why').value.trim().replace(/\s+/g,' ');montaOpcoes();mostra('bet');};
$('betBtn').onclick=guardar;
$('recomecar').onclick=()=>{apaga();t0=performance.now();novo();};/* Recomeçar apaga a aposta guardada (decisão 55) */
$('rio').onclick=()=>window.InverseLayout?.navigate(2);
document.querySelectorAll('.voltar').forEach(v=>v.onclick=()=>{if(s.busy)return;const t=s.tela;if(t==='reveal')limpaRevelacao();
 if(t==='ops'&&s.op>0){s.op--;contas();return;}
 const ant=ANT[t];mostra(ant);if(ant==='ops'){s.op=1;contas();}
 if(ant==='think')entrar();else if(ant==='reveal'){parados();if(s.number!==null)preencheRevelacao(s.number);}});

window.InverseActivity={
 help:'Siga a tela: pense em um número, faça as duas contas (pode usar a calculadora) e digite o resultado. O app vai descobrir o seu número. Depois, registre a sua aposta: primeiro escreva, com as suas palavras, como acha que ele descobriu; depois escolha a resposta mais perto da sua. Não há resposta certa nesta hora; a aposta volta para você no fim do percurso.',
 progress:()=>[[6,POS[s.tela]]],
 /* Sem rodapé (decisão 53): os botões ficam no conteúdo. */
 state:()=>({atStart:s.tela==='think',busy:s.busy,primary:null,next:false,retry:false}),
 primary:()=>{},next:()=>{},back:()=>{},retry:()=>{},
 reset:()=>{apaga();t0=performance.now();novo();}
};
novo(true);let mexeu=false;/* entrada inicial única: só se o aluno ainda não agiu */
document.addEventListener('pointerdown',()=>{mexeu=true;},{capture:true,once:true});
{const g=lerGuardada();if(g){pare();parados();Object.assign(s,{number:g.numero,result:g.resultado,bet:g.aposta,why:g.frase||'',guardadoAqui:true});$('why').value=s.why;$('whyBtn').disabled=!fraseOk();montaOpcoes();resumo();mostra('saved');}}
const comecar=()=>{if(s.tela==='think'&&!s.busy&&!mexeu)entrar();else if(s.tela==='think'&&!s.busy)parados();};
Promise.all(imgs.map(im=>im.decode?im.decode().catch(()=>{}):0)).then(()=>(document.fonts?document.fonts.ready:Promise.resolve())).then(()=>setTimeout(comecar,300));
})();
