/* Qual abertura este aparelho vê (decisões 58 a 60).
   Sem nada no link, as aberturas vêm em sequência, uma depois da outra, e a última leva ao Rio:
   A (magica) → B (desconto) → C (cartas) → X (reverso) → Y (cifra) → Rio. O passo fica guardado só nesta sessão do navegador.
   Com ?abertura=magica | desconto | cartas | reverso | cifra (ou #abertura=…), só aquela abertura, que leva ao Rio.
   No app integrado a página roda num quadro, então o link lido é o da janela de cima. */
(()=>{'use strict';
const ORDEM=['magica','desconto','cartas','reverso','cifra'];
const NOMES={magica:'a mágica do número',desconto:'o desconto de 20%',cartas:'dá para voltar?',reverso:'reverso',cifra:'roda de cifra'};
const PASSO='inversa:abertura-passo';
const ler=txt=>{const p=new URLSearchParams(String(txt||'').replace(/^[?#]/,''));return (p.get('abertura')||'').toLowerCase().replace(/^ab-/,'');};
let ab='';
try{if(parent!==window)ab=ler(parent.location.search)||ler(parent.location.hash);}catch(e){}
if(!ab)ab=ler(location.search)||ler(location.hash);
const sozinha=!!NOMES[ab];
if(!sozinha){let i=0;try{i=+sessionStorage.getItem(PASSO)||0;}catch(e){}if(!(i>=0&&i<ORDEM.length))i=0;ab=ORDEM[i];}
const i=ORDEM.indexOf(ab),ultima=sozinha||i===ORDEM.length-1;
window.INVERSA_ABERTURA=ab;
document.querySelectorAll('[data-ab]').forEach(e=>{if(e.dataset.ab!==ab)e.remove();});
document.body.dataset.abertura=ab;
document.title='Inversão · Abertura: '+NOMES[ab];
/* Botão e frase de saída de cada abertura: "Ir para o Rio" na última, "Próxima abertura" nas outras. */
document.querySelectorAll('[data-seguir]').forEach(b=>b.textContent=ultima?'Ir para o Rio':'Próxima abertura');
document.querySelectorAll('[data-seguir-texto]').forEach(t=>t.textContent=ultima?'Agora, siga para o Rio.':'Agora, siga para a próxima abertura.');
document.querySelectorAll('[data-passo]').forEach(t=>{t.textContent=sozinha?'':`Abertura ${i+1} de ${ORDEM.length}`;});
window.inversaSeguir=()=>{
 if(ultima){try{sessionStorage.removeItem(PASSO);}catch(e){}window.InverseLayout?.navigate(2);return;}
 try{sessionStorage.setItem(PASSO,String(i+1));location.reload();}catch(e){window.InverseLayout?.navigate(2);}
};
window.inversaPrimeiraAbertura=()=>{try{sessionStorage.removeItem(PASSO);}catch(e){}location.reload();};
})();
