// BELIGHT NEXUS AI — Core System v6.0
var NEXUS=(function(){
  var SB_URL='https://bslshwwchxgkeyciczli.supabase.co';
  var SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzbHNod3djaHhna2V5Y2ljemxpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkzODY5OTEsImV4cCI6MjA5NDk2Mjk5MX0.tKq_YL3yXprOIgw24CJ4AmSbLbmrGZPrpXdRa9VivVI';
  var FOUNDER='adeyinka846@gmail.com';
  var SK='bl_nx6';
  var TTL=30*24*60*60*1000;

  function sb(path,opts){
    opts=opts||{};opts.headers=opts.headers||{};
    opts.headers['apikey']=SB_KEY;opts.headers['Authorization']='Bearer '+SB_KEY;
    opts.headers['Content-Type']='application/json';
    return fetch(SB_URL+path,opts);
  }
  function saveLocal(u){try{localStorage.setItem(SK,JSON.stringify({email:u.email,name:u.name||'',company:u.company||'',role:u.role||'client',plan:u.plan||'free',id:u.id||'',ts:Date.now()}));}catch(e){}}
  function getLocal(){try{var d=JSON.parse(localStorage.getItem(SK)||'null');if(d&&d.email&&(Date.now()-d.ts<TTL))return d;}catch(e){}return null;}
  function clearLocal(){try{localStorage.removeItem(SK);localStorage.removeItem('bl_tokens');}catch(e){}}

  async function signIn(email,password){
    try{
      var r=await sb('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})});
      var d=await r.json();
      if(d.access_token&&d.user){
        var u={id:d.user.id,email,name:d.user.user_metadata?.full_name||email.split('@')[0],company:d.user.user_metadata?.company_name||'Independent',role:email===FOUNDER?'founder':'client',plan:'free'};
        saveLocal(u);
        try{localStorage.setItem('bl_tokens',JSON.stringify({access:d.access_token,refresh:d.refresh_token,ts:Date.now()}));}catch(e){}
        return{user:u};
      }
      var err=(d.error_description||d.error||'').toLowerCase();
      if(err.includes('invalid')||err.includes('credentials')||err.includes('wrong'))return{error:'Incorrect email or password.'};
      if(err.includes('confirm')||err.includes('not confirmed'))return{error:'Please verify your email first. Check your inbox and spam folder.'};
      return{error:d.error_description||d.error||'Sign in failed. Please try again.'};
    }catch(e){return{error:'Connection failed. Check your internet.'};}
  }

  async function signUp(email,password,fullName,company){
    try{
      var r=await sb('/auth/v1/signup',{method:'POST',body:JSON.stringify({email,password,data:{full_name:fullName,company_name:company||'Independent'}})});
      var d=await r.json();
      // Already registered — try signing in
      if(d.user&&Array.isArray(d.user.identities)&&d.user.identities.length===0){
        var tryLogin=await signIn(email,password);
        if(tryLogin.user)return{user:tryLogin.user};
        return{error:'Account exists. Please sign in or use Forgot Password.'};
      }
      // Error
      if(d.error){
        var em=(d.error_description||d.error||'').toLowerCase();
        if(em.includes('password'))return{error:'Password must be at least 8 characters.'};
        if(em.includes('email'))return{error:'Please enter a valid email address.'};
        return{error:d.error_description||d.error};
      }
      // Success — immediately sign in (works when email confirm is OFF)
      var login=await signIn(email,password);
      if(login.user)return{user:login.user};
      // Email confirm still on
      return{confirm:true};
    }catch(e){return{error:'Connection failed. Check your internet.'};}
  }

  async function resetPassword(email){
    try{await sb('/auth/v1/recover',{method:'POST',body:JSON.stringify({email})});return{success:true};}
    catch(e){return{error:'Could not send reset email.'};}
  }

  function requireAuth(){
    var u=getLocal();
    if(!u){localStorage.setItem('bl_redirect',window.location.href);window.location.href='auth.html';return null;}
    return u;
  }

  function isFounder(u){return u&&u.email===FOUNDER;}

  // ── NAV ────────────────────────────────────────────────────
  function injectNav(active){
    var u=requireAuth();if(!u)return;
    var founder=isFounder(u);
    var links=[
      {href:'dashboard.html',icon:'◈',label:'Dashboard',key:'dashboard'},
      {href:'agents.html',icon:'🤖',label:'AI Agents',key:'agents'},
      {href:'agent.html',icon:'💬',label:'Chat',key:'agent'},
      {href:'audit.html',icon:'✦',label:'AI Audit',key:'audit'},
    ];
    if(founder){
      links.push({href:'social.html',icon:'📣',label:'Growth',key:'social'});
      links.push({href:'marketing.html',icon:'🌐',label:'Public',key:'marketing'});
    }
    var ini=(u.name||'U').split(' ').map(w=>w[0]).join('').substring(0,2).toUpperCase();
    var nav=document.createElement('nav');
    nav.id='nx-nav';nav.className='nx-nav';
    nav.innerHTML=`
      <div class="nx-left">
        <a href="dashboard.html" class="nx-logo"><span class="nx-logo-mark">✦</span><span class="nx-logo-txt">Belight <em>Nexus</em></span></a>
        <div class="nx-links">${links.map(l=>`<a href="${l.href}" class="nx-link${active===l.key?' active':''}">${l.icon} <span>${l.label}</span></a>`).join('')}</div>
      </div>
      <div class="nx-right">
        <button class="nx-notif" onclick="NEXUS.toggleNotifs()" id="nx-nb" aria-label="Notifications">🔔<span class="nx-badge" id="nx-badge" style="display:none">0</span></button>
        <div class="nx-user" onclick="NEXUS.toggleDD()">
          <div class="nx-av">${ini}</div>
          <div class="nx-uinfo"><div class="nx-uname">${esc(u.name)}</div><div class="nx-urole">${esc(u.role)}</div></div>
          <span class="nx-caret">▾</span>
        </div>
        <div class="nx-dd" id="nx-dd">
          <a href="dashboard.html" class="nx-ddi">◈ Dashboard</a>
          ${founder?'<a href="social.html" class="nx-ddi">📣 Growth Engine</a>':''}
          <div class="nx-ddiv"></div>
          <button onclick="NEXUS.logout()" class="nx-ddi nx-logout">← Sign Out</button>
        </div>
        <button class="nx-ham" id="nx-ham" aria-label="Menu"><span></span><span></span><span></span></button>
      </div>`;
    var mob=document.createElement('div');
    mob.id='nx-mob';mob.className='nx-mob';
    mob.innerHTML=`<button class="nx-mob-close" onclick="NEXUS.closeMenu()">✕</button>
      <div class="nx-mob-logo">✦ Belight <em>Nexus</em></div>
      <div class="nx-mob-links">${links.map(l=>`<a href="${l.href}" onclick="NEXUS.closeMenu()" class="nx-mob-link">${l.icon} ${l.label}</a>`).join('')}</div>
      <div class="nx-mob-user"><div class="nx-av">${ini}</div><div><div style="font-size:13px;font-weight:600;color:#E8E4D9">${esc(u.name)}</div><div style="font-size:10px;color:#6A6660;font-family:'Space Mono',monospace">${esc(u.email)}</div></div></div>
      <button onclick="NEXUS.logout()" class="nx-mob-out">Sign Out</button>`;
    var np=document.createElement('div');
    np.id='nx-np';np.className='nx-np';
    np.innerHTML=`<div class="nx-np-hd"><span style="font-family:'Space Mono',monospace;font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:#F5C842">Notifications</span><button onclick="NEXUS.markAllRead()" style="font-family:'Space Mono',monospace;font-size:9px;color:#6A6660;background:none;border:none;cursor:pointer">Mark all read</button></div><div id="nx-nlist"><div style="padding:20px;text-align:center;font-size:12px;color:#6A6660">No notifications yet</div></div>`;
    var fb=document.createElement('div');
    fb.id='nx-fb-btn';
    fb.innerHTML=`<button onclick="NEXUS.openFB()" title="Feedback" aria-label="Send feedback">💬</button>`;
    var fm=document.createElement('div');
    fm.id='nx-fb-modal';
    fm.innerHTML=`<div class="nx-ov" onclick="NEXUS.closeFB()"></div><div class="nx-modal"><div class="nx-modal-hd"><h3>Send Feedback</h3><button onclick="NEXUS.closeFB()" class="nx-modal-x">✕</button></div><div class="nx-modal-body"><div class="nx-fb-types"><button class="nx-fbt active" data-t="suggestion" onclick="pickFT(this)">💡 Suggestion</button><button class="nx-fbt" data-t="bug" onclick="pickFT(this)">🐛 Bug</button><button class="nx-fbt" data-t="praise" onclick="pickFT(this)">⭐ Praise</button><button class="nx-fbt" data-t="issue" onclick="pickFT(this)">⚡ Issue</button></div><textarea id="nx-fb-txt" placeholder="Your feedback..." rows="4" style="width:100%;margin-top:12px;background:#1A1A24;border:1px solid rgba(245,200,66,.15);color:#E8E4D9;font-family:'Syne',sans-serif;font-size:13px;padding:12px;outline:none;resize:vertical"></textarea><div id="nx-fb-ok" style="display:none;padding:10px;background:rgba(74,222,128,.08);border:1px solid rgba(74,222,128,.2);color:#4ADE80;font-size:12px;margin-top:8px"></div><button onclick="NEXUS.submitFB()" style="width:100%;margin-top:12px;background:#F5C842;color:#070707;border:none;padding:13px;font-family:'Space Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;cursor:pointer">Send Feedback →</button></div></div>`;
    document.body.insertBefore(np,document.body.firstChild);
    document.body.insertBefore(mob,document.body.firstChild);
    document.body.insertBefore(nav,document.body.firstChild);
    document.body.appendChild(fb);
    document.body.appendChild(fm);
    var ham=document.getElementById('nx-ham');
    if(ham)ham.addEventListener('click',function(){var o=document.getElementById('nx-mob').classList.toggle('open');ham.classList.toggle('open');document.body.style.overflow=o?'hidden':'';});
    document.addEventListener('click',function(e){if(!e.target.closest('#nx-dd')&&!e.target.closest('.nx-user')){var dd=document.getElementById('nx-dd');if(dd)dd.classList.remove('open');}if(!e.target.closest('#nx-np')&&!e.target.closest('#nx-nb')){var np2=document.getElementById('nx-np');if(np2)np2.classList.remove('open');}});
    injectStyles();
    checkExpiry(u);
    return u;
  }

  function toggleDD(){var dd=document.getElementById('nx-dd');if(dd)dd.classList.toggle('open');}
  function toggleNotifs(){var p=document.getElementById('nx-np');if(p)p.classList.toggle('open');}
  function closeMenu(){var m=document.getElementById('nx-mob'),h=document.getElementById('nx-ham');if(m)m.classList.remove('open');if(h)h.classList.remove('open');document.body.style.overflow='';}
  function logout(){clearLocal();window.location.href='auth.html';}

  // ── NOTIFICATIONS ──────────────────────────────────────────
  var notifs=[];
  try{notifs=JSON.parse(localStorage.getItem('bl_notifs')||'[]');}catch(e){}
  function addNotif(title,msg,type){
    var n={id:Date.now(),title,msg,type:type||'info',read:false,ts:Date.now()};
    notifs.unshift(n);if(notifs.length>20)notifs=notifs.slice(0,20);
    try{localStorage.setItem('bl_notifs',JSON.stringify(notifs));}catch(e){}
    renderNotifs();
  }
  function renderNotifs(){
    var list=document.getElementById('nx-nlist'),badge=document.getElementById('nx-badge');
    if(!list)return;
    var unread=notifs.filter(n=>!n.read).length;
    if(badge){badge.textContent=unread;badge.style.display=unread>0?'flex':'none';}
    if(!notifs.length){list.innerHTML='<div style="padding:20px;text-align:center;font-size:12px;color:#6A6660">No notifications yet</div>';return;}
    var icons={info:'ℹ',success:'✓',warning:'⚠',error:'✕'};
    list.innerHTML=notifs.slice(0,8).map(n=>`<div class="nx-ni${n.read?'':' unread'}" onclick="NEXUS.readNotif(${n.id})"><div class="nx-ni-ico nx-ni-${n.type}">${icons[n.type]||'•'}</div><div><div class="nx-ni-title">${esc(n.title)}</div><div class="nx-ni-msg">${esc(n.msg)}</div><div class="nx-ni-time">${timeAgo(n.ts)}</div></div></div>`).join('');
  }
  function readNotif(id){notifs=notifs.map(n=>{if(n.id===id)n.read=true;return n;});try{localStorage.setItem('bl_notifs',JSON.stringify(notifs));}catch(e){}renderNotifs();}
  function markAllRead(){notifs=notifs.map(n=>({...n,read:true}));try{localStorage.setItem('bl_notifs',JSON.stringify(notifs));}catch(e){}renderNotifs();}

  // ── TOAST ──────────────────────────────────────────────────
  var toastT=null;
  function toast(msg,type,dur){
    var ex=document.getElementById('nx-toast');if(ex)ex.remove();
    var icons={success:'✓',error:'✕',warning:'⚠',info:'ℹ'};
    var t=document.createElement('div');t.id='nx-toast';t.className='nx-toast nx-toast-'+(type||'info');
    t.innerHTML=`<span>${icons[type||'info']}</span><span>${esc(msg)}</span>`;
    document.body.appendChild(t);requestAnimationFrame(()=>t.classList.add('show'));
    if(toastT)clearTimeout(toastT);
    toastT=setTimeout(()=>{t.classList.remove('show');setTimeout(()=>{if(t.parentNode)t.remove();},300);},dur||3000);
  }

  // ── FEEDBACK ──────────────────────────────────────────────
  var _fbType='suggestion';
  function openFB(){var m=document.getElementById('nx-fb-modal');if(m)m.classList.add('open');}
  function closeFB(){var m=document.getElementById('nx-fb-modal');if(m)m.classList.remove('open');}
  async function submitFB(){
    var msg=document.getElementById('nx-fb-txt').value.trim();
    if(!msg){toast('Please write your feedback first.','warning');return;}
    var u=getLocal();
    var ok=document.getElementById('nx-fb-ok');
    try{
      await sb('/rest/v1/feedback',{method:'POST',body:JSON.stringify({user_email:u?u.email:'anon',user_name:u?u.name:'Anonymous',type:_fbType,page:window.location.pathname,message:msg})});
      if(ok){ok.style.display='block';ok.textContent='✓ Feedback sent! Idris reviews every message.';}
      document.getElementById('nx-fb-txt').value='';
      setTimeout(()=>{closeFB();if(ok)ok.style.display='none';},2000);
      toast('Feedback sent!','success');
    }catch(e){
      window.open('mailto:adeyinka846@gmail.com?subject=Belight+Feedback&body='+encodeURIComponent(msg));
      closeFB();
    }
  }

  // ── SESSION EXPIRY ─────────────────────────────────────────
  function checkExpiry(u){
    if(!u||!u.ts)return;
    var rem=TTL-(Date.now()-u.ts);
    if(rem>0&&rem<3*24*60*60*1000)setTimeout(()=>toast('Session expires in '+Math.ceil(rem/86400000)+' day(s). Sign in again to stay logged in.','warning',6000),3000);
  }

  // ── STYLES ─────────────────────────────────────────────────
  function injectStyles(){
    if(document.getElementById('nx-styles'))return;
    var s=document.createElement('style');s.id='nx-styles';
    s.textContent=`
:root{--gold:#F5C842;--gd:#C9A227;--gg:rgba(245,200,66,.1);--gg2:rgba(245,200,66,.05);--black:#070707;--deep:#0C0C10;--sf:#13131A;--sf2:#1A1A24;--br:rgba(245,200,66,.14);--br2:rgba(245,200,66,.35);--text:#E8E4D9;--mu:#6A6660;--mu2:#9A9690;--ok:#4ADE80;--er:#F87171;--wa:#FBBF24;--bl:#60A5FA;}
.nx-nav{position:fixed;top:0;left:0;right:0;z-index:500;height:60px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;background:rgba(7,7,7,.97);border-bottom:1px solid var(--br);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);}
.nx-left{display:flex;align-items:center;gap:16px;flex:1;min-width:0;}
.nx-logo{display:flex;align-items:center;gap:8px;text-decoration:none;flex-shrink:0;}
.nx-logo-mark{font-size:18px;color:var(--gold);}
.nx-logo-txt{font-family:'Cormorant Garamond',Georgia,serif;font-size:20px;font-weight:700;color:var(--text);white-space:nowrap;}
.nx-logo-txt em{font-style:italic;color:var(--gold);}
.nx-links{display:flex;gap:2px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;}
.nx-links::-webkit-scrollbar{display:none;}
.nx-link{display:flex;align-items:center;gap:5px;padding:6px 11px;font-family:'Space Mono',monospace;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--mu);text-decoration:none;transition:all .2s;white-space:nowrap;border-radius:2px;}
.nx-link:hover,.nx-link.active{color:var(--gold);background:var(--gg2);}
.nx-right{display:flex;align-items:center;gap:8px;flex-shrink:0;position:relative;}
.nx-notif{background:transparent;border:1px solid var(--br);color:var(--mu2);width:36px;height:36px;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;transition:all .2s;font-size:14px;}
.nx-notif:hover{border-color:var(--br2);color:var(--gold);}
.nx-badge{position:absolute;top:-5px;right:-5px;width:16px;height:16px;background:var(--er);border-radius:50%;font-family:'Space Mono',monospace;font-size:8px;font-weight:700;display:flex;align-items:center;justify-content:center;color:#fff;border:2px solid var(--black);}
.nx-user{display:flex;align-items:center;gap:7px;cursor:pointer;padding:4px 8px;border:1px solid var(--br);transition:border-color .2s;}
.nx-user:hover{border-color:var(--br2);}
.nx-av{width:30px;height:30px;border-radius:50%;background:var(--gold);color:var(--black);font-family:'Space Mono',monospace;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.nx-uinfo{line-height:1.2;}
.nx-uname{font-size:12px;font-weight:600;color:var(--text);max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.nx-urole{font-family:'Space Mono',monospace;font-size:8px;color:var(--gold);letter-spacing:.08em;text-transform:uppercase;}
.nx-caret{font-size:10px;color:var(--mu);}
.nx-dd{position:absolute;top:calc(100% + 8px);right:0;background:var(--sf);border:1px solid var(--br2);min-width:180px;z-index:600;display:none;flex-direction:column;box-shadow:0 8px 32px rgba(0,0,0,.5);}
.nx-dd.open{display:flex;}
.nx-ddi{padding:11px 16px;font-size:13px;color:var(--text);text-decoration:none;background:none;border:none;text-align:left;cursor:pointer;transition:background .2s;font-family:'Syne',sans-serif;}
.nx-ddi:hover{background:var(--gg);}
.nx-ddiv{height:1px;background:var(--br);margin:4px 0;}
.nx-logout{color:var(--er);}
.nx-logout:hover{background:rgba(248,113,113,.08);}
.nx-ham{display:none;flex-direction:column;gap:5px;background:none;border:none;cursor:pointer;padding:4px;}
.nx-ham span{display:block;width:22px;height:2px;background:var(--gold);transition:all .3s;transform-origin:center;}
.nx-ham.open span:nth-child(1){transform:translateY(7px) rotate(45deg);}
.nx-ham.open span:nth-child(2){opacity:0;}
.nx-ham.open span:nth-child(3){transform:translateY(-7px) rotate(-45deg);}
.nx-mob{display:none;position:fixed;inset:0;z-index:499;background:rgba(7,7,7,.99);flex-direction:column;align-items:center;justify-content:center;gap:18px;}
.nx-mob.open{display:flex;}
.nx-mob-close{position:absolute;top:20px;right:24px;background:none;border:none;color:var(--mu);font-size:28px;cursor:pointer;}
.nx-mob-logo{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:300;color:var(--text);}
.nx-mob-logo em{font-style:italic;color:var(--gold);}
.nx-mob-links{display:flex;flex-direction:column;align-items:center;gap:10px;}
.nx-mob-link{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:300;color:var(--text);text-decoration:none;transition:color .2s;}
.nx-mob-link:hover{color:var(--gold);}
.nx-mob-user{display:flex;align-items:center;gap:10px;margin-top:8px;padding:14px;border-top:1px solid var(--br);}
.nx-mob-out{font-family:'Space Mono',monospace;font-size:10px;letter-spacing:.12em;text-transform:uppercase;background:transparent;border:1px solid rgba(248,113,113,.3);color:var(--er);padding:10px 24px;cursor:pointer;}
.nx-np{position:fixed;top:68px;right:16px;z-index:550;width:320px;background:var(--sf);border:1px solid var(--br2);box-shadow:0 8px 32px rgba(0,0,0,.5);display:none;flex-direction:column;max-height:440px;}
.nx-np.open{display:flex;}
.nx-np-hd{padding:12px 16px;border-bottom:1px solid var(--br);display:flex;justify-content:space-between;align-items:center;}
#nx-nlist{overflow-y:auto;flex:1;}
.nx-ni{display:flex;gap:10px;padding:11px 16px;border-bottom:1px solid var(--br);cursor:pointer;transition:background .2s;}
.nx-ni:hover{background:var(--sf2);}
.nx-ni.unread{background:var(--gg2);}
.nx-ni-ico{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;flex-shrink:0;}
.nx-ni-info{background:rgba(96,165,250,.15);color:var(--bl);}
.nx-ni-success{background:rgba(74,222,128,.15);color:var(--ok);}
.nx-ni-warning{background:rgba(251,191,36,.15);color:var(--wa);}
.nx-ni-error{background:rgba(248,113,113,.15);color:var(--er);}
.nx-ni-title{font-size:12px;font-weight:600;color:var(--text);margin-bottom:2px;}
.nx-ni-msg{font-size:11px;color:var(--mu2);line-height:1.4;}
.nx-ni-time{font-family:'Space Mono',monospace;font-size:8px;color:var(--mu);margin-top:2px;}
#nx-fb-btn{position:fixed;bottom:24px;right:20px;z-index:450;}
#nx-fb-btn button{width:50px;height:50px;border-radius:50%;background:var(--sf);border:1px solid var(--br2);color:var(--text);font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(0,0,0,.4);transition:all .25s;}
#nx-fb-btn button:hover{background:var(--gold);border-color:var(--gold);transform:scale(1.08);}
#nx-fb-modal{display:none;}
#nx-fb-modal.open{display:block;}
.nx-ov{position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:700;}
.nx-modal{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:701;background:var(--sf);border:1px solid var(--br2);width:min(420px,95vw);max-height:90vh;overflow-y:auto;}
.nx-modal-hd{padding:16px 20px;border-bottom:1px solid var(--br);display:flex;justify-content:space-between;align-items:center;}
.nx-modal-hd h3{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:600;color:var(--text);}
.nx-modal-x{background:none;border:none;color:var(--mu);font-size:20px;cursor:pointer;}
.nx-modal-body{padding:20px;}
.nx-fb-types{display:flex;flex-wrap:wrap;gap:6px;}
.nx-fbt{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.1em;text-transform:uppercase;padding:6px 12px;border:1px solid var(--br);background:transparent;color:var(--mu2);cursor:pointer;transition:all .2s;}
.nx-fbt:hover{border-color:var(--br2);color:var(--text);}
.nx-fbt.active{background:var(--gold);color:var(--black);border-color:var(--gold);font-weight:700;}
.nx-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(80px);background:var(--sf);border-left:3px solid var(--gold);padding:12px 20px;font-size:13px;color:var(--text);z-index:9999;display:flex;align-items:center;gap:10px;box-shadow:0 8px 32px rgba(0,0,0,.5);transition:transform .3s;white-space:nowrap;max-width:90vw;}
.nx-toast.show{transform:translateX(-50%) translateY(0);}
.nx-toast-success{border-left-color:var(--ok);}
.nx-toast-error{border-left-color:var(--er);}
.nx-toast-warning{border-left-color:var(--wa);}
@media(max-width:900px){.nx-links{display:none;}.nx-uinfo,.nx-caret{display:none;}.nx-ham{display:flex;}.nx-np{width:calc(100vw - 32px);right:16px;}}
@media(max-width:480px){.nx-nav{padding:0 16px;}.nx-user{padding:4px;}#nx-fb-btn{bottom:80px;}}
    `;
    document.head.appendChild(s);
  }

  function timeAgo(ts){var s=Math.floor((Date.now()-ts)/1000);if(s<60)return'Just now';if(s<3600)return Math.floor(s/60)+'m ago';if(s<86400)return Math.floor(s/3600)+'h ago';return Math.floor(s/86400)+'d ago';}
  function esc(s){if(!s)return'';return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

  return{signIn,signUp,resetPassword,requireAuth,isFounder,getLocal,saveLocal,clearLocal,injectNav,toggleDD,toggleNotifs,closeMenu,logout,addNotif,renderNotifs,readNotif,markAllRead,toast,openFB,closeFB,submitFB,escH:esc};
})();

function pickFT(btn){document.querySelectorAll('.nx-fbt').forEach(b=>b.classList.remove('active'));btn.classList.add('active');NEXUS._fbType=btn.getAttribute('data-t');}
