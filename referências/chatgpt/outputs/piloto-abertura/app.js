/* Abertura A, "A mágica do número" (ab-magica). Ficha em docs/06-abertura.md.
   Gancho: pense em um número, × 3, + 7, digite o resultado; o app revela o número.
   Aposta: como o app descobriu? (primeiro uma frase livre, depois a resposta fechada). Registro: vai para o caderno, mantido pelo
   navegador, neste aparelho (nada é enviado). A frase livre vem antes das opções, para não induzir a aposta. */
(()=>{'use strict';const $=id=>document.getElementById(id);
const OPCOES=[
 {id:'desfez-ultima',texto:'Desfez as contas, começando pela última'},
 {id:'desfez-primeira',texto:'Desfez as contas, começando pela primeira'},
 {id:'testou',texto:'Testou vários números até um dar certo'},
 {id:'nao-sei',texto:'Não sei'}];
const TELAS=['think','ops','type','why','bet','saved'];const CHAVE='inversa:caderno:ab-magica';
function lerGuardada(){try{const v=JSON.parse(localStorage.getItem(CHAVE)||'null');return v&&v.aposta&&OPCOES.some(o=>o.id===v.aposta)?v:null;}catch(e){return null;}}
function gravar(r){try{localStorage.setItem(CHAVE,JSON.stringify(r));return true;}catch(e){return false;}}/* "reveal" conta como a tela de digitar */
let s,t0=performance.now(),partyTimer=0,revealTimer=0,ordem=[];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function embaralha(){const a=OPCOES.slice(0,3);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}ordem=[...a,OPCOES[3]];}
function novo(){clearTimeout(partyTimer);clearTimeout(revealTimer);s={screen:'think',op:0,result:null,number:null,wrong:false,busy:false,bet:null,why:'',saved:false};$('result').value='';$('why').value='';embaralha();montaOpcoes();feedback('');render();}
function montaOpcoes(){const box=$('bet-options');box.replaceChildren();for(const o of ordem){const l=document.createElement('label'),i=document.createElement('input');i.type='radio';i.name='bet';i.value=o.id;i.onchange=()=>{s.bet=o.id;feedback('');window.InverseLayout?.refresh();};l.append(i,document.createTextNode(o.texto));box.append(l);}}
function feedback(t){$('feedback').textContent=t;}
const QUESTOES={think:'Pense em um número inteiro de 1 a 10.',ops:'Agora, faça duas contas com ele.',type:'Digite o resultado final.',reveal:'Acertei?',why:'Sua aposta',bet:'Sua aposta',saved:'Sua aposta'};
function render(){for(const id of ['think','ops','type','reveal','why','bet','saved'])$('card-'+id).hidden=s.screen!==id;
 $('question').textContent=QUESTOES[s.screen];
 $('op1').dataset.state=s.op>0?'done':'now';$('op2').dataset.state=s.op>1?'done':s.op===1?'now':'todo';
 $('privacy').hidden=s.screen!=='think';
 if(s.screen==='reveal')$('reveal-number').textContent=String(s.number).replace('-','−');
 if(s.screen==='saved'){const o=OPCOES.find(o=>o.id===s.bet);$('saved-summary').innerHTML='';const a=document.createElement('strong');a.textContent=o.texto+'.';$('saved-summary').append('Você escolheu: ',a);if(s.why){$('saved-summary').prepend('Você escreveu: “'+s.why+'”',document.createElement('br'));}if(s.guardadoAqui===false){$('saved-summary').append(document.createElement('br'),'(Este navegador não deixou guardar; ao recarregar, a aposta some.)');}}
 window.InverseLayout?.refresh();}
function ir(tela){s.screen=tela;s.wrong=false;render();if(tela==='type')setTimeout(()=>$('result').focus(),50);}
function confete(){const box=$('confetti');box.replaceChildren();if(reduced())return;const cores=['#ffde59','#ff914d','#ff6633','#681787','#9b59b6','#ffffff'];for(let i=0;i<34;i++){const c=document.createElement('i'),a=Math.random()*Math.PI*2,r=90+Math.random()*130;c.style.setProperty('--dx',Math.cos(a)*r+'px');c.style.setProperty('--dy',Math.sin(a)*r*.8-40+'px');c.style.setProperty('--rot',(Math.random()*720-360)+'deg');c.style.background=cores[i%cores.length];c.style.animationDelay=Math.random()*.12+'s';box.append(c);}partyTimer=setTimeout(()=>box.replaceChildren(),1600);}
function revelar(){const txt=$('result').value.trim().replace(/\s/g,'').replace('−','-');
 if(!/^-?\d+$/.test(txt)){feedback(txt?'Digite só o resultado, um número inteiro (por exemplo, 22).':'Digite o resultado das contas.');return;}
 const r=+txt,x=(r-7)/3;
 if(!Number.isInteger(x)){s.wrong=true;feedback(`Hum… nenhum número inteiro dá ${txt.replace('-','−')} com essas contas. Refaça as contas com calma.`);window.InverseLayout?.refresh();return;}
 s.result=r;s.number=x;s.wrong=false;feedback('');s.busy=true;ir('reveal');window.playSuccessSound?.();confete();
 revealTimer=setTimeout(()=>{s.busy=false;feedback(x<1||x>10?'Você saiu do intervalo de 1 a 10, mas a mágica funcionou mesmo assim.':'');window.InverseLayout?.refresh();},reduced()?400:1400);}
function guardar(){if(!s.bet){feedback('Escolha uma das respostas.');return;}
 s.saved=true;
 const registro={abertura:'ab-magica',numero:s.number,resultado:s.result,aposta:s.bet,apostaTexto:OPCOES.find(o=>o.id===s.bet).texto,frase:s.why,segundos:Math.round((performance.now()-t0)/1000),quando:new Date().toISOString()};s.guardadoAqui=gravar(registro);
 if(parent!==window)parent.postMessage({type:'inverse:caderno',registro},'*');window.inversaAposta=registro;
 feedback('');ir('saved');}
$('result').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();revelar();}});
$('result').addEventListener('input',()=>{if(s.wrong){s.wrong=false;feedback('');}window.InverseLayout?.refresh();});
const posicao={think:1,ops:2,type:3,reveal:3,why:4,bet:5,saved:6};
window.InverseActivity={
 help:'Siga o cartão: pense em um número, faça as duas contas (pode usar a calculadora) e digite o resultado. O app vai descobrir o seu número. Depois, registre a sua aposta: primeiro escreva como acha que ele descobriu, depois escolha a resposta mais perto da sua. Não há resposta certa nesta hora; a aposta volta para você no fim do percurso.',
 progress:()=>[[TELAS.length,posicao[s.screen]]],
 state:()=>{const sc=s.screen;return{atStart:sc==='think',busy:s.busy,
  primary:sc==='think'?{label:'Pensei'}:sc==='ops'?{label:s.op===0?'Já multipliquei':'Já somei'}:sc==='type'?{label:'Revelar',disabled:!$('result').value.trim()||s.wrong}:sc==='why'?{label:'Continuar'}:sc==='bet'?{label:'Guardar aposta',disabled:!s.bet}:null,
  retry:sc==='type'&&s.wrong,next:sc==='reveal'||sc==='saved',nextPulse:true,terminal:sc==='saved',nextLabel:sc==='saved'?'Ir para o Rio':'Próximo'};},
 primary:()=>{const sc=s.screen;if(sc==='think')ir('ops');else if(sc==='ops'){if(s.op===0){s.op=1;render();}else{s.op=2;ir('type');}}else if(sc==='type')revelar();else if(sc==='why'){s.why=$('why').value.trim().replace(/\s+/g,' ');ir('bet');}else if(sc==='bet')guardar();},
 next:()=>{if(s.screen==='reveal'){ir('why');setTimeout(()=>$('why').focus(),50);}},
 back:()=>{const sc=s.screen;if(sc==='ops'){if(s.op>0){s.op--;render();}else ir('think');}else if(sc==='type'){s.op=1;ir('ops');}else if(sc==='reveal')ir('type');else if(sc==='why')ir('reveal');else if(sc==='bet')ir('why');else if(sc==='saved')ir('bet');},
 retry:()=>{$('result').value='';s.op=0;feedback('Pense no mesmo número e refaça: × 3, depois + 7.');ir('ops');},
 reset:()=>{t0=performance.now();novo();}
};
novo();
{const g=lerGuardada();if(g){s.number=g.numero;s.result=g.resultado;s.bet=g.aposta;s.why=g.frase||'';s.saved=true;$('why').value=s.why;const inp=document.querySelector('#bet-options input[value="'+g.aposta+'"]');if(inp)inp.checked=true;s.screen='saved';render();}}
})();
