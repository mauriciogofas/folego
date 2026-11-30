(function(){var m=document.querySelector('meta[name="folego-api"]');var api=(m&&m.content)?m.content.replace(/\/+$/,''):'';if(api){try{fetch(api+'/ping',{method:'POST',keepalive:true});}catch(e){}}})();
// ====== Fôlego — home ======
var AFFIRM=[
"Um instante basta.","Você pode recomeçar agora.","Respirar é voltar para si.",
"Uma coisa de cada vez.","O agora é suficiente.","Devagar também é avançar.",
"Solte o que não é seu.","Você merece esse minuto.","A calma mora na respiração.",
"Está tudo bem em pausar.","Menos pressa, mais presença.","Permita-se sentir.",
"Hoje, gentileza consigo.","A paz começa num respiro.","Você está fazendo o seu melhor.",
"O descanso também é produtivo.","Inspire calma, expire tensão.","Pequenos passos contam.",
"Volte ao presente.","Seu corpo sabe o caminho."
];
var PROMPTS=[
"Cite três coisas pequenas de hoje pelas quais você é grato.",
"Agora: o que você vê, ouve e sente?",
"Se um amigo estivesse no seu lugar, o que você diria a ele?",
"Qual é a sua intenção para as próximas horas?",
"O que está sob o seu controle agora? O que não está?",
"O que te deu energia hoje? O que te drenou?",
"Qual emoção pede a sua atenção hoje?",
"O que você pode soltar antes de dormir?",
"Onde no corpo você guarda tensão agora?",
"O que você pode simplificar amanhã?",
"O que deu certo hoje, mesmo que mínimo?",
"Qual sensação do corpo você está ignorando?",
"Onde você pode ser mais gentil consigo esta semana?",
"Que pequena atitude melhoraria o seu dia?",
"Se a sua mente fosse um céu, que tempo faz nela?",
"Que hábito você quer alimentar nesta semana?",
"O que seu cansaço está tentando te dizer?",
"Que pensamento você quer deixar para amanhã?",
"Seu corpo está pedindo água, pausa ou movimento?",
"Qual 'não' te daria mais paz?",
"Quem ou o que tornou seu dia melhor?",
"Onde está a sua respiração neste momento?",
"Do que você precisa se perdoar?",
"O que você quer sentir ao fim do dia?",
"Qual peso você pode soltar hoje?",
"O que importa de verdade para você agora?",
"Quando foi a última vez que você se sentiu em paz?",
"Que medo pequeno você pode encarar hoje?",
"Qual limite você precisa respeitar?",
"Para quem você poderia mandar uma mensagem gentil hoje?",
"O que te fez sorrir recentemente?",
"Qual é a única coisa importante agora?",
"Do que você se orgulha e raramente reconhece?",
"Que prazer simples você anda esquecendo?",
"Quando você se sentiu verdadeiramente ouvido?",
"O que merece a sua atenção total hoje?",
"O que você faria hoje só por prazer?",
"Qual parte do seu dia você quer desacelerar?",
"O que você aprendeu sobre si mesmo esta semana?",
"Que gentileza você pode fazer por você agora?",
"O que te traria 1% mais de calma neste instante?",
"Qual lembrança boa você pode revisitar agora?",
"O que você está pronto para deixar ir?",
"Como você quer se sentir amanhã de manhã?",
"Que verdade simples você precisa lembrar hoje?"
];
var CTA=["Respire um minuto","Vem relaxar","Um tempo para você","Pausa para a mente","Vem desacelerar","Respire fundo","Acalme a mente","Cuide de você agora"];

var VKEY='folego_v';
var visit=0;try{visit=parseInt(localStorage.getItem(VKEY)||'0',10)||0;}catch(e){}
try{localStorage.setItem(VKEY,String(visit+1));}catch(e){}
document.getElementById('affirm').textContent=AFFIRM[visit%AFFIRM.length];
var qi=visit%PROMPTS.length;
var qEl=document.getElementById('question');
function showQ(){qEl.style.opacity=0;setTimeout(function(){qEl.textContent=PROMPTS[qi%PROMPTS.length];qEl.style.opacity=1;},300);}
qEl.textContent=PROMPTS[qi];
document.getElementById('another').addEventListener('click',function(){qi=(qi+1)%PROMPTS.length;try{localStorage.setItem(VKEY,String((parseInt(localStorage.getItem(VKEY)||'0',10)||0)+1));}catch(e){}showQ();});
(function(){var e=document.querySelector('.enter'); if(e) e.textContent=CTA[Math.floor(Math.random()*CTA.length)];})();

// barra de progresso (nível do jogo de exercícios)
(function(){
  try{ var g=JSON.parse(localStorage.getItem('folego_game')||'{}'); var tot=g.total||0,l=1,acc=0; function nd(k){return 3+Math.floor((k-1)/2);} var into=tot,req=nd(1); while(tot>=acc+nd(l)){acc+=nd(l);l++;} into=tot-acc; req=nd(l);
    var f=document.getElementById('progfill'); if(f) setTimeout(function(){ f.style.width=Math.max(3,Math.round(into/req*100))+'%'; },200);
    var lv=document.getElementById('prog-level'); if(lv) lv.textContent=l;
  }catch(e){}
})();

// fundo animado: blobs suaves à deriva
var cv=document.getElementById('bg'),ctx=cv.getContext('2d');var W,H,blobs=[];
function rnd(a,b){return a+Math.random()*(b-a);}
function resize(){W=cv.width=innerWidth;H=cv.height=innerHeight;}
function build(){blobs=[];var cols=[[56,189,248],[129,140,248],[52,211,153],[167,139,250],[45,212,191]];for(var i=0;i<6;i++){blobs.push({x:Math.random()*W,y:Math.random()*H,r:rnd(0.25,0.5)*Math.min(W,H),vx:rnd(-.15,.15),vy:rnd(-.15,.15),c:cols[i%cols.length],ph:Math.random()*6.28});}}
addEventListener('resize',function(){resize();build();});
resize();build();
function frame(t){
  ctx.fillStyle='#0a0f1e';ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';
  for(var i=0;i<blobs.length;i++){var b=blobs[i];b.x+=b.vx;b.y+=b.vy;b.ph+=0.004;
    if(b.x<-b.r)b.x=W+b.r; if(b.x>W+b.r)b.x=-b.r; if(b.y<-b.r)b.y=H+b.r; if(b.y>H+b.r)b.y=-b.r;
    var pr=b.r*(0.85+0.15*Math.sin(b.ph));
    var g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,pr);
    g.addColorStop(0,'rgba('+b.c[0]+','+b.c[1]+','+b.c[2]+',0.16)');
    g.addColorStop(1,'rgba('+b.c[0]+','+b.c[1]+','+b.c[2]+',0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,pr,0,6.2832);ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
  // vinheta
  var vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.max(W,H)*0.7);
  vg.addColorStop(0,'rgba(10,15,30,0)');vg.addColorStop(1,'rgba(5,8,18,0.6)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);


// Instalar app (PWA): botao proprio + dica contextual (iOS/Safari)
(function(){
  var btn=document.getElementById('install-btn'), tip=document.getElementById('ios-tip');
  if(!btn) return;
  var tipDefault=tip?tip.innerHTML:'';
  var standalone=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  if(standalone) return;
  var deferred=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;btn.textContent='📲 Instalar o app';if(tip){tip.innerHTML=tipDefault;tip.classList.remove('show');}btn.classList.add('show');});
  window.addEventListener('appinstalled',function(){btn.classList.remove('show');if(tip)tip.classList.remove('show');});
  var ua=navigator.userAgent||'';
  var isIOS=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(isIOS){
    var inApp=/(FBAN|FBAV|FB_IAB|Instagram|Line|MicroMessenger|WhatsApp|GSA|TikTok|musical_ly|Bytedance|Snapchat|Pinterest)/i.test(ua);
    var realSafari=/Safari/.test(ua)&&/Version\//.test(ua)&&!/(CriOS|FxiOS|EdgiOS|OPiOS|mercury)/.test(ua)&&!inApp;
    if(realSafari){
      btn.textContent='📲 Adicionar à tela inicial';
    } else {
      btn.textContent='📲 Instalar no iPhone';
      if(tip){tip.innerHTML='No iPhone, abra este link no <b>Safari</b> para instalar: toque em <b>•••</b> (ou <b>Compartilhar</b>) e escolha <b>Abrir no Safari</b>.';tip.classList.add('show');}
    }
    btn.classList.add('show');
  }
  btn.addEventListener('click',function(){
    if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null;btn.classList.remove('show');});}
    else if(tip){tip.classList.toggle('show');}
  });
})();
