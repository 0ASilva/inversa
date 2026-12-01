/* Qual abertura este aparelho vê (decisões 58 e 59). Até existir o controle do professor, a escolha vem do link:
   ?abertura=magica | desconto | cartas (também aceita #abertura=…). Sem nada ou com valor desconhecido, fica a mágica.
   No app integrado a página roda num quadro, então o link lido é o da janela de cima. */
(()=>{'use strict';
const NOMES={magica:'a mágica do número',desconto:'o desconto de 20%',cartas:'dá para voltar?'};
const ler=txt=>{const p=new URLSearchParams(String(txt||'').replace(/^[?#]/,''));return (p.get('abertura')||'').toLowerCase().replace(/^ab-/,'');};
let ab='';
try{if(parent!==window)ab=ler(parent.location.search)||ler(parent.location.hash);}catch(e){}
if(!ab)ab=ler(location.search)||ler(location.hash);
if(!NOMES[ab])ab='magica';
window.INVERSA_ABERTURA=ab;
document.querySelectorAll('[data-ab]').forEach(e=>{if(e.dataset.ab!==ab)e.remove();});
document.body.dataset.abertura=ab;
document.title='Inversão · Abertura: '+NOMES[ab];
})();
