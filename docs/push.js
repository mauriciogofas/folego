(function(){
  var VAPID_PUBLIC = 'BOuf2xaeHZNmoCM9S4sjgb8wBYLDGO4aY80ZIn_n_FbyjGDIOOcmGHSg8K7bHNUmPonZYOcbT_T81nNYkbHtujo';
  var metaApi = document.querySelector('meta[name="folego-api"]');
  var API_BASE = (metaApi && metaApi.content) ? metaApi.content.trim().replace(/\/+$/, '') : '';
  var btn = document.getElementById('push-btn');
  var panel = document.getElementById('reminders');

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(function(reg){
      if (btn && API_BASE && 'PushManager' in window) {
        reg.pushManager.getSubscription().then(function(s){ if (s) onSubscribed(s); }).catch(function(){});
      }
    }).catch(function(){});
  }

  if (!btn) return;
  function u8(s){ var pad='='.repeat((4-s.length%4)%4); var b=(s+pad).replace(/-/g,'+').replace(/_/g,'/'); var raw=atob(b); var a=new Uint8Array(raw.length); for(var i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i); return a; }
  function setLabel(t){ btn.textContent = t; }
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var standalone = (window.navigator.standalone === true) || window.matchMedia('(display-mode: standalone)').matches;
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { setLabel('Lembretes indisponíveis neste aparelho'); btn.disabled = true; return; }

  // ----- painel de horários -----
  var times = [];
  function chips(){ return panel ? panel.querySelectorAll('.remchip') : []; }
  function syncChips(){ chips().forEach(function(c){ c.classList.toggle('on', times.indexOf(c.getAttribute('data-t'))>=0); }); }
  function renderTimes(){
    var list = document.getElementById('rem-list'); if(!list) return;
    times.sort(); list.innerHTML='';
    times.forEach(function(t){
      var tag=document.createElement('span'); tag.className='remtag'; tag.textContent=t+' ';
      var x=document.createElement('button'); x.className='remx'; x.type='button'; x.textContent='×'; x.setAttribute('aria-label','remover '+t);
      x.onclick=function(){ times=times.filter(function(v){return v!==t;}); renderTimes(); syncChips(); };
      tag.appendChild(x); list.appendChild(tag);
    });
    syncChips();
  }
  function addTime(t){ if(t && times.indexOf(t)<0){ times.push(t); renderTimes(); } }
  function openPanel(){ if(panel) panel.classList.remove('hidden'); }

  if (panel) {
    chips().forEach(function(c){
      c.addEventListener('click', function(){
        var t=c.getAttribute('data-t');
        if(times.indexOf(t)>=0) times=times.filter(function(v){return v!==t;}); else times.push(t);
        renderTimes();
      });
    });
    var addBtn=document.getElementById('rem-add');
    if(addBtn) addBtn.addEventListener('click', function(){ var i=document.getElementById('rem-time'); if(i&&i.value){ addTime(i.value); i.value=''; } });
    var saveBtn=document.getElementById('rem-save');
    if(saveBtn) saveBtn.addEventListener('click', function(){
      var st=document.getElementById('rem-status');
      if (!API_BASE) { if(st) st.textContent='Backend de lembretes ainda não configurado.'; return; }
      navigator.serviceWorker.getRegistration().then(function(reg){ return reg ? reg.pushManager.getSubscription() : null; }).then(function(sub){
        if(!sub){ if(st) st.textContent='Ative os lembretes primeiro.'; return; }
        var tz = (window.Intl && Intl.DateTimeFormat) ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'America/Sao_Paulo';
        return fetch(API_BASE + '/reminders', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ endpoint: sub.endpoint, times: times, tz: tz }) })
          .then(function(r){ if(!r.ok) throw new Error(r.status); if(st) st.textContent = times.length ? 'Horários salvos' : 'Horários limpos.'; });
      }).catch(function(){ if(st) st.textContent='Não foi possível salvar agora.'; });
    });
  }

  function onSubscribed(sub){
    setLabel('Lembretes ativados'); btn.classList.add('on'); openPanel();
    if (!API_BASE) return;
    fetch(API_BASE + '/reminders?endpoint='+encodeURIComponent(sub.endpoint))
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(d){ if(d&&d.times&&d.times.length){ times=d.times.slice(); renderTimes(); } })
      .catch(function(){});
  }

  btn.addEventListener('click', function(e){
    e.preventDefault(); e.stopPropagation();
    if (!API_BASE) {
      setLabel('Lembretes temporariamente indisponíveis');
      console.info('Fôlego: configure <meta name="folego-api"> em index.html com a URL do Worker de push (ver MIGRATION.md).');
      return;
    }
    if (isIOS && !standalone) { alert('Para receber os lembretes no iPhone: toque em Compartilhar e depois em "Adicionar à Tela de Início". Abra pelo ícone e ative aqui.'); return; }
    navigator.serviceWorker.register('sw.js').then(function(reg){
      return Notification.requestPermission().then(function(perm){
        if (perm !== 'granted') { setLabel('Permissão não concedida'); return; }
        return reg.pushManager.getSubscription().then(function(sub){
          if (sub) return sub;
          return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(VAPID_PUBLIC) });
        }).then(function(sub){
          return fetch(API_BASE + '/subscribe', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(sub) })
            .then(function(r){ if(!r.ok) throw new Error(r.status); onSubscribed(sub); });
        });
      });
    }).catch(function(){ setLabel('Não foi possível ativar agora'); });
  });
})();
