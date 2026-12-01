/* Abertura C, "Dá para voltar?" (ab-cartas). Ficha em docs/06-abertura.md; decisão 59 em docs/08.
   Cinco cartas, uma por vez, escolhidas pelo critério da ficha: dá para recuperar o começo a partir do resultado?
   O app não corrige a classificação: a questão volta no Laboratório gráfico (fn-quad-r) e no fim do percurso.
   Aposta: primeiro a frase livre, depois as opções (como na abertura A, decisão 52). Nada é enviado. */
(()=>{'use strict';if(window.INVERSA_ABERTURA!=='cartas')return;const $=id=>document.getElementById(id);
const CHAVE='inversa:caderno:ab-cartas';
const CARTAS=[/* ordem fixa: das mais claras ao quadrado, que fica por último */
 {id:'dobrar',op:'Dobrar o número',ex:'5 → 10'},
 {id:'vezes-zero',op:'Multiplicar por 0',ex:'5 → 0'},
 {id:'letras',op:'Trocar cada letra pela seguinte',ex:'GATO → HBUP'},
 {id:'arredondar',op:'Arredondar para o inteiro mais próximo',ex:'2,7 → 3'},
 {id:'quadrado',op:'Elevar ao quadrado',ex:'3 → 9'}];
const OPCOES=[
 {id:'informacao',texto:'Quando o resultado não deixa saber qual foi o começo'},
 {id:'sem-contraria',texto:'Quando não existe uma conta contrária para desfazer'},
 {id:'dificil',texto:'Quando é difícil demais desfazer de cabeça'},
 {id:'nao-sei',texto:'Não sei'}];
const N=CARTAS.length,CL={da:'Dá para voltar',nao:'Não dá'};
const reduz=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const refresh=()=>window.InverseLayout?.refresh();
let s,t0=performance.now();
function valida(v){return v&&typeof v==='object'&&OPCOES.some(o=>o.id===v.aposta)&&v.classificacao&&CARTAS.every(c=>CL[v.classificacao[c.id]]);}
function lerGuardada(){try{const v=JSON.parse(localStorage.getItem(CHAVE)||'null');return valida(v)?v:null;}catch(e){return null;}}
function apaga(){try{localStorage.removeItem(CHAVE);}catch(e){}window.inversaAposta=null;}
function gravar(r){try{localStorage.setItem(CHAVE,JSON.stringify(r));return true;}catch(e){return false;}}
function pos(){return {regra:1,carta:2+s.i,porque:N+2,opcoes:N+3,guardada:N+4}[s.tela];}
function mostra(t){s.tela=t;document.querySelectorAll('section[data-s]').forEach(m=>m.hidden=m.dataset.s!==t);refresh();}
function carta(dir){const c=CARTAS[s.i];$('cOlho').textContent=`CARTA ${s.i+1} DE ${N}`;$('cOp').textContent=c.op;$('cEx').textContent=c.ex;
 $('cCarta').setAttribute('aria-label',`${c.op}. Exemplo: ${c.ex.replace('→','vira')}`);
 document.querySelectorAll('[data-cl]').forEach(b=>b.setAttribute('aria-pressed',String(s.cl[c.id]===b.dataset.cl)));
 const p=$('cPontos');p.replaceChildren();CARTAS.forEach((k,j)=>{const li=document.createElement('li');li.dataset.st=j===s.i?'agora':s.cl[k.id]||'';p.append(li);});
 if(dir&&!reduz())$('cCarta').animate([{transform:`translateX(${dir*60}px) rotate(${dir*6}deg)`,opacity:0},{transform:'rotate(-3deg)',opacity:1}],{duration:260,easing:'ease-out'});}
function classifica(v){s.cl[CARTAS[s.i].id]=v;if(s.i<N-1){s.i++;carta(1);refresh();}else{mostra('porque');setTimeout(()=>$('cWhy').focus(),60);}}
const fraseOk=()=>$('cWhy').value.trim().length>=3;
function montaOpcoes(){const box=$('cOpcoes');box.replaceChildren();const tres=OPCOES.slice(0,3);
 for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[tres[i],tres[j]]=[tres[j],tres[i]];}
 for(const o of [...tres,OPCOES[3]]){const l=document.createElement('label'),inp=document.createElement('input');inp.type='radio';inp.name='cAposta';inp.value=o.id;inp.checked=s.bet===o.id;
  inp.onchange=()=>{s.bet=o.id;$('cBetBtn').disabled=false;};l.append(inp,document.createTextNode(o.texto));box.append(l);}
 $('cBetBtn').disabled=!s.bet;}
function resumo(){const r=$('cResumo');r.replaceChildren();
 const tab=document.createElement('div');tab.className='classes';
 for(const k of ['da','nao']){const col=document.createElement('div'),h=document.createElement('strong');h.textContent=CL[k];col.append(h);
  const ul=document.createElement('ul');CARTAS.filter(c=>s.cl[c.id]===k).forEach(c=>{const li=document.createElement('li');li.textContent=c.op;ul.append(li);});
  if(!ul.children.length){const li=document.createElement('li');li.textContent='nenhuma';li.className='vazio';ul.append(li);}col.append(ul);tab.append(col);}
 r.append(tab,'Você escreveu: “'+s.why+'”',document.createElement('br'));
 const b=document.createElement('strong');b.textContent=OPCOES.find(o=>o.id===s.bet).texto+'.';r.append('Você escolheu: ',b);
 if(s.guardadoAqui===false)r.append(document.createElement('br'),'(Este navegador não deixou guardar; ao recarregar, a aposta some.)');}
function guardar(){if(!s.bet)return;
 const registro={abertura:'ab-cartas',classificacao:{...s.cl},aposta:s.bet,apostaTexto:OPCOES.find(o=>o.id===s.bet).texto,frase:s.why,segundos:Math.round((performance.now()-t0)/1000),quando:new Date().toISOString()};
 s.guardadoAqui=gravar(registro);window.inversaAposta=registro;if(parent!==window)parent.postMessage({type:'inverse:caderno',registro},'*');
 resumo();mostra('guardada');}
function novo(){s={tela:'regra',i:0,cl:{},bet:null,why:'',guardadoAqui:null};$('cWhy').value='';$('cWhyBtn').disabled=true;$('cOpcoes').replaceChildren();mostra('regra');}
$('cComecar').onclick=()=>{s.i=0;mostra('carta');carta(0);};
document.querySelectorAll('[data-cl]').forEach(b=>b.onclick=()=>classifica(b.dataset.cl));
$('cWhy').addEventListener('input',()=>{$('cWhyBtn').disabled=!fraseOk();});
$('cWhyBtn').onclick=()=>{if(!fraseOk())return;s.why=$('cWhy').value.trim().replace(/\s+/g,' ');montaOpcoes();mostra('opcoes');};
$('cBetBtn').onclick=guardar;
$('cRecomecar').onclick=()=>{apaga();t0=performance.now();novo();};
$('cRio').onclick=()=>window.InverseLayout?.navigate(2);
document.querySelectorAll('.voltar').forEach(v=>v.onclick=()=>{const t=s.tela;
 if(t==='carta'){if(s.i>0){s.i--;carta(-1);refresh();}else mostra('regra');return;}
 if(t==='porque'){s.i=N-1;mostra('carta');carta(-1);return;}
 if(t==='opcoes'){mostra('porque');return;}
 if(t==='guardada'){montaOpcoes();mostra('opcoes');}});
window.InverseActivity={
 help:'Para cada carta, decida se, vendo só o resultado, dá para descobrir de onde ele veio. Responda rápido: vale o primeiro palpite, e o app não corrige agora. Depois, escreva em uma frase quando você acha que não dá para voltar e escolha a resposta mais perto da sua. A sua aposta volta para você no fim do percurso.',
 progress:()=>[[N+4,pos()]],
 state:()=>({atStart:s.tela==='regra',busy:false,primary:null,next:false,retry:false}),
 primary:()=>{},next:()=>{},back:()=>{},retry:()=>{},
 reset:()=>{apaga();t0=performance.now();novo();}
};
novo();
{const g=lerGuardada();if(g){Object.assign(s,{cl:{...g.classificacao},bet:g.aposta,why:g.frase||'',guardadoAqui:true,i:N-1});$('cWhy').value=s.why;$('cWhyBtn').disabled=!fraseOk();resumo();mostra('guardada');}}
})();
