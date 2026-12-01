/* Abertura Y, "Roda de cifra" (ab-cifra): protótipo do professor feito no ChatGPT (protótipos/roda-cifra), com o visual do
   Inversa (decisão 60). Mecânica preservada: duas coroas sincronizadas (letras fora, números dentro), janela fixa no alto,
   girar por arrasto, botões ou setas; o centro registra a letra (decodificar) ou o número (codificar). Chave padrão 3. */
(()=>{'use strict';if(window.INVERSA_ABERTURA!=='cifra')return;const $=id=>document.getElementById(id);document.querySelector('section[data-ab="cifra"]').hidden=false;
const N=26,PASSO=360/N,CX=200,CY=200,LET='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const PALAVRAS=['FUNCAO','INVERSA','VOLTA','SEGREDO','ESPELHO','CHAVE','CODIGO','RETORNO','DESFAZER','ORDEM','RODA','CIFRA'];
const svg=$('yRoda'),rot=$('yRot');
let chave=3,theta=0,modo='decodificar',alvo=null,saida=[];
const numEm=i=>((i+chave)%N)+1,idxDoNum=n=>(((n-1-chave)%N)+N)%N,idxTopo=()=>((Math.round(-theta/PASSO)%N)+N)%N;
const pt=(r,a)=>{const t=a*Math.PI/180;return[CX+r*Math.sin(t),CY-r*Math.cos(t)];};
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z]/g,'');
const NS='http://www.w3.org/2000/svg',el=(t,a,txt)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e;};
function monta(){rot.replaceChildren(el('circle',{class:'y-foco',cx:200,cy:200,r:195}),el('circle',{class:'y-coroaF',cx:200,cy:200,r:171,'stroke-width':42}),el('circle',{class:'y-coroaD',cx:200,cy:200,r:121,'stroke-width':58}));
 for(let i=0;i<N;i++){const a=i*PASSO,[lx,ly]=pt(171,a),[nx,ny]=pt(122,a),[s1,s2]=pt(150,a+PASSO/2),[s3,s4]=pt(192,a+PASSO/2),[s5,s6]=pt(92,a+PASSO/2);
  rot.append(el('line',{class:'y-sep',x1:s1,y1:s2,x2:s3,y2:s4}),el('line',{class:'y-sepD',x1:s5,y1:s6,x2:s1,y2:s2}),
   el('text',{class:'y-lt',x:lx,y:ly,transform:`rotate(${a} ${lx} ${ly})`},LET[i]),el('text',{class:'y-nm',id:'yN'+i,x:nx,y:ny,transform:`rotate(${a} ${nx} ${ny})`},''));}
 const m=PASSO/2,[a1,a2]=pt(193,-m),[b1,b2]=pt(193,m),[c1,c2]=pt(93,m),[d1,d2]=pt(93,-m);
 $('yJanela').setAttribute('d',`M${a1} ${a2} A193 193 0 0 1 ${b1} ${b2} L${c1} ${c2} A93 93 0 0 0 ${d1} ${d2} Z`);pinta();}
function pinta(){for(let i=0;i<N;i++)$('yN'+i).textContent=numEm(i);}
function aplica(){rot.style.transform=`rotate(${theta}deg)`;const i=idxTopo();$('yAgora').textContent=`Na janela: ${LET[i]} ↔ ${numEm(i)}`;rot.setAttribute('aria-valuenow',i);rot.setAttribute('aria-valuetext',`letra ${LET[i]}, número ${numEm(i)}`);}
function gira(d){rot.classList.add('y-encaixa');theta=Math.round(theta/PASSO)*PASSO+d*PASSO;aplica();}
let arrasta=false,ultimo=0;
const ang=e=>{const r=svg.getBoundingClientRect(),sx=r.width/400,sy=r.height/420,x=e.clientX-(r.left+CX*sx),y=e.clientY-(r.top+(CY+20)*sy);return Math.atan2(x,-y)*180/Math.PI;};
rot.addEventListener('pointerdown',e=>{arrasta=true;ultimo=ang(e);rot.classList.remove('y-encaixa');rot.setPointerCapture(e.pointerId);});
rot.addEventListener('pointermove',e=>{if(!arrasta)return;const a=ang(e);let d=a-ultimo;if(d>180)d-=360;if(d<-180)d+=360;theta+=d;ultimo=a;aplica();});
const fim=()=>{if(!arrasta)return;arrasta=false;rot.classList.add('y-encaixa');theta=Math.round(theta/PASSO)*PASSO;aplica();};
rot.addEventListener('pointerup',fim);rot.addEventListener('pointercancel',fim);
rot.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();gira(1);}else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();gira(-1);}else if(e.key==='Enter'||e.key===' '){e.preventDefault();registra();}});
$('yHor').onclick=()=>gira(1);$('yAnti').onclick=()=>gira(-1);
const faz=p=>{const w=norm(p);return{palavra:w,seq:[...w].map(c=>numEm(LET.indexOf(c)))};};
function nova(){let w;do{w=PALAVRAS[Math.floor(Math.random()*PALAVRAS.length)];}while(alvo&&w===alvo.palavra);alvo=faz(w);saida=[];mostra();}
const tam=()=>alvo.palavra.length;
function fb(t,c){$('yFb').textContent=t;$('yFb').className='y-fb'+(c?' '+c:'');}
function registra(){if(saida.length>=tam()){fb('A mensagem já está completa. Apague ou limpe para refazer.');return;}const i=idxTopo();saida.push(modo==='decodificar'?LET[i]:numEm(i));$('ySr').textContent='Registrado '+saida[saida.length-1];mostra();}
function fichas(box,itens,cl,sep){box.replaceChildren();itens.forEach((s,k)=>{if(sep&&k)box.append(Object.assign(document.createElement('span'),{className:'y-pv',textContent:';'}));box.append(Object.assign(document.createElement('span'),{className:'y-tk '+(cl?cl(k):''),textContent:s}));});}
function mostra(){const dec=modo==='decodificar',fonte=dec?alvo.seq:[...alvo.palavra];
 $('yTarefaT').textContent=dec?'Mensagem recebida':'Mensagem para codificar';$('ySaidaT').textContent=dec?'Você decifrou':'Você codificou';
 $('yHubT2').textContent=dec?'letra':'número';$('yHub').setAttribute('aria-label',dec?'Registrar letra':'Registrar número');
 fichas($('yTarefa'),fonte,k=>k<saida.length?'feito':k===saida.length?'prox':'',dec);
 if(saida.length)fichas($('ySaida'),saida,null,!dec);else $('ySaida').replaceChildren(Object.assign(document.createElement('span'),{className:'y-vazio',textContent:dec?'As letras aparecem aqui.':'Os números aparecem aqui.'}));
 if(saida.length<tam()){fb('');return;}
 const ok=dec?saida.join('')===alvo.palavra:saida.every((n,k)=>n===alvo.seq[k]);
 if(ok){fb(dec?`Mensagem decifrada: ${alvo.palavra}.`:`Mensagem codificada: ${alvo.seq.join(';')}.`,'ok');window.playSuccessSound?.();}
 else fb('Algo não bate. Compare cada posição com a mensagem e apague o que precisar.','mau');}
function poeModo(m){modo=m;$('yDec').setAttribute('aria-checked',String(m==='decodificar'));$('yEnc').setAttribute('aria-checked',String(m==='codificar'));
 $('yPropriaL').textContent=m==='decodificar'?'Cole uma sequência recebida, com números de 1 a 26 separados por ponto e vírgula':'Digite uma palavra para codificar (acentos e espaços são ignorados)';
 $('yPropria').placeholder=m==='decodificar'?'7;19;8;1':'MATEMATICA';$('yPropria').value='';$('yErro').textContent='';nova();}
$('yDec').onclick=()=>poeModo('decodificar');$('yEnc').onclick=()=>poeModo('codificar');
$('yHub').addEventListener('click',registra);$('yHub').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();registra();}});
$('yApagar').onclick=()=>{saida.pop();mostra();};$('yLimpar').onclick=()=>{saida=[];mostra();};$('yNova').onclick=nova;
$('yUsar').onclick=()=>{const v=$('yPropria').value.trim();$('yErro').textContent='';
 if(modo==='decodificar'){const ns=v.split(/[;,\s]+/).filter(Boolean).map(Number);if(!ns.length||ns.some(n=>!Number.isInteger(n)||n<1||n>26)){$('yErro').textContent='Use apenas números inteiros de 1 a 26, separados por ponto e vírgula.';return;}alvo={palavra:ns.map(n=>LET[idxDoNum(n)]).join(''),seq:ns};}
 else{const w=norm(v);if(!w){$('yErro').textContent='Digite ao menos uma letra.';return;}alvo=faz(w);}saida=[];mostra();};
$('yPropria').addEventListener('keydown',e=>{if(e.key==='Enter')$('yUsar').click();});
$('yChave').value=chave;$('yAplicar').onclick=()=>{const k=+$('yChave').value;if(!Number.isInteger(k)||k<1||k>25){$('yChave').value=chave;return;}chave=k;pinta();aplica();alvo=faz(alvo.palavra);saida=[];mostra();};
$('ySeguir').onclick=()=>window.inversaSeguir();
window.InverseActivity={
 help:'Gire a roda (arrastando, pelos botões ↺ ↻ ou pelas setas do teclado) até o símbolo procurado ficar na janela amarela e toque no centro para registrá-lo. Em Decodificar, você transforma números em letras; em Codificar, letras em números.',
 progress:()=>[[1,1]],
 state:()=>({atStart:true,busy:false,primary:null,next:false,retry:false}),
 primary:()=>{},next:()=>{},back:()=>{},retry:()=>{},reset:()=>{saida=[];theta=0;aplica();nova();}
};
monta();aplica();nova();
})();
