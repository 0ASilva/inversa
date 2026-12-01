/* Abertura B, "Desconto de 20%" (ab-desconto). Ficha em docs/06-abertura.md; decisão 58 em docs/08.
   Mesmo esqueleto e visual da abertura A: gancho → aposta (fechada + frase obrigatória) → revelação → aposta guardada.
   A aposta é guardada ANTES da revelação e não muda depois dela (a tela da resposta não tem Voltar);
   para apostar de novo, só Recomeçar, que apaga a aposta. Nada é enviado. */
(()=>{'use strict';if(window.INVERSA_ABERTURA!=='desconto')return;const $=id=>document.getElementById(id);
const CHAVE='inversa:caderno:ab-desconto';
const VF={v:'Verdadeiro',f:'Falso'};
const POS={caso:1,porque:2,resposta:3,guardada:4};
const ANT={porque:'caso',guardada:'resposta'};
const reduz=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const refresh=()=>window.InverseLayout?.refresh();
let s,t0=performance.now(),timers=[];
function lerGuardada(){try{const v=JSON.parse(localStorage.getItem(CHAVE)||'null');return v&&typeof v==='object'&&VF[v.aposta]?v:null;}catch(e){return null;}}
function apaga(){try{localStorage.removeItem(CHAVE);}catch(e){}window.inversaAposta=null;}
function gravar(r){try{localStorage.setItem(CHAVE,JSON.stringify(r));return true;}catch(e){return false;}}
function mostra(t){s.tela=t;document.querySelectorAll('section[data-s]').forEach(m=>m.hidden=m.dataset.s!==t);refresh();}
const fraseOk=()=>$('dWhy').value.trim().length>=3;
function escolhe(v){s.bet=v;$('dWhyQ').textContent=`Por que você acha que é ${v==='v'?'verdadeiro':'falso'}?`;mostra('porque');setTimeout(()=>$('dWhy').focus(),60);}
function contas(animar){timers.forEach(clearTimeout);timers=[];const li=[...$('dContas').children];
 $('dRevNota').textContent=s.bet==='v'?'Você respondeu verdadeiro, como muita gente. Somar 20% parece desfazer o desconto, mas não desfaz.':'Você respondeu falso. Somar 20% parece desfazer o desconto, mas não desfaz.';
 if(!animar||reduz()){li.forEach(l=>l.classList.add('vis'));$('dRevNota').classList.add('vis');$('dRevProx').disabled=false;return;}
 li.forEach(l=>l.classList.remove('vis'));$('dRevNota').classList.remove('vis');$('dRevProx').disabled=true;
 li.forEach((l,i)=>timers.push(setTimeout(()=>l.classList.add('vis'),350+i*1100)));
 timers.push(setTimeout(()=>{$('dRevNota').classList.add('vis');$('dRevProx').disabled=false;if(s.bet==='f')window.playSuccessSound?.();},350+li.length*1100));}
function resumo(){const r=$('dResumo');r.replaceChildren();const b=document.createElement('strong');b.textContent=VF[s.bet]+'.';
 r.append('Você respondeu: ',b,document.createElement('br'),'Porque: “'+s.why+'”');
 if(s.guardadoAqui===false)r.append(document.createElement('br'),'(Este navegador não deixou guardar; ao recarregar, a aposta some.)');}
function guardar(){if(!s.bet||!fraseOk())return;s.why=$('dWhy').value.trim().replace(/\s+/g,' ');
 const registro={abertura:'ab-desconto',aposta:s.bet,apostaTexto:VF[s.bet],frase:s.why,segundos:Math.round((performance.now()-t0)/1000),quando:new Date().toISOString()};
 s.guardadoAqui=gravar(registro);window.inversaAposta=registro;if(parent!==window)parent.postMessage({type:'inverse:caderno',registro},'*');
 resumo();mostra('resposta');contas(true);}
function novo(){timers.forEach(clearTimeout);timers=[];s={tela:'caso',bet:null,why:'',guardadoAqui:null};$('dWhy').value='';$('dWhyBtn').disabled=true;mostra('caso');}
document.querySelectorAll('[data-vf]').forEach(b=>b.onclick=()=>escolhe(b.dataset.vf));
$('dWhy').addEventListener('input',()=>{$('dWhyBtn').disabled=!fraseOk();});
$('dWhyBtn').onclick=guardar;
$('dRevProx').onclick=()=>{resumo();mostra('guardada');};
$('dRecomecar').onclick=()=>{apaga();t0=performance.now();novo();};
$('dRio').onclick=()=>window.InverseLayout?.navigate(2);
document.querySelectorAll('.voltar').forEach(v=>v.onclick=()=>{const ant=ANT[s.tela];if(!ant)return;mostra(ant);if(ant==='resposta')contas(false);});
window.InverseActivity={
 help:'Leia a frase sobre o preço do tênis e diga se ela é verdadeira ou falsa, sem fazer contas: vale o primeiro palpite. Depois, escreva em uma frase por que pensa assim. Só então o app mostra a resposta. A sua aposta volta para você no fim do percurso.',
 progress:()=>[[4,POS[s.tela]]],
 state:()=>({atStart:s.tela==='caso',busy:false,primary:null,next:false,retry:false}),
 primary:()=>{},next:()=>{},back:()=>{},retry:()=>{},
 reset:()=>{apaga();t0=performance.now();novo();}
};
novo();
{const g=lerGuardada();if(g){Object.assign(s,{bet:g.aposta,why:g.frase||'',guardadoAqui:true});$('dWhy').value=s.why;$('dWhyBtn').disabled=!fraseOk();resumo();mostra('guardada');}}
})();
