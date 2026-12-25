/* BioMed TradeAI authentication + cloud state sync.
   Only the Supabase publishable key is used in the browser; never place service-role keys here. */
(() => {
  const SUPABASE_URL = 'https://uwwojwvgaivtndyowfhe.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_oM4WjyGmDiXWyMMJPxJA4Q_CZY5OeBH';
  const STORE = 'biomedTradeAI.paper.v1';
  const shell = document.querySelector('.shell');
  if (!shell || !window.supabase?.createClient) return;
  shell.style.display = 'none';
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const gate = document.createElement('main');
  gate.id = 'auth-gate';
  gate.innerHTML = `
    <section class="auth-card">
      <div class="brand"><span class="logo">▰</span><div><b>BioMed <em>TradeAI</em></b><small>SECURE RESEARCH WORKSPACE</small></div></div>
      <p class="eyebrow">ACCOUNT ACCESS</p><h1 id="auth-title">Sign in to TradeAI</h1>
      <p class="auth-copy">Your watchlists, paper trades and alerts sync to your private account.</p>
      <form id="auth-form">
        <label>Email address<input id="auth-email" type="email" autocomplete="email" required placeholder="you@example.com"></label>
        <label>Password<input id="auth-password" type="password" autocomplete="current-password" minlength="8" required placeholder="At least 8 characters"></label>
        <button class="action primary" id="auth-submit" type="submit">Sign in</button>
      </form>
      <button class="auth-switch" id="auth-toggle" type="button">Create a new account</button>
      <p id="auth-message" role="status" aria-live="polite"></p>
      <small class="auth-foot">Live market feed is disabled. This app only records simulated trades.</small>
    </section>`;
  document.body.appendChild(gate);
  let creating = false, saveTimer;
  const message = (s, bad=false) => { const el=document.querySelector('#auth-message'); el.textContent=s; el.style.color=bad?'#ff9baf':'#69e9b4'; };
  document.querySelector('#auth-toggle').onclick = () => {
    creating=!creating;
    document.querySelector('#auth-title').textContent=creating?'Create your account':'Sign in to TradeAI';
    document.querySelector('#auth-submit').textContent=creating?'Create account':'Sign in';
    document.querySelector('#auth-password').autocomplete=creating?'new-password':'current-password';
    document.querySelector('#auth-toggle').textContent=creating?'I already have an account':'Create a new account';
    message('');
  };
  const originalSet = Storage.prototype.setItem;
  let syncing = false;
  Storage.prototype.setItem = function(key,value) {
    originalSet.call(this,key,value);
    if (key===STORE && !syncing) scheduleSave();
  };
  async function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer=setTimeout(async()=>{
      const {data:{user}}=await client.auth.getUser();
      if (!user) return;
      let payload; try { payload=JSON.parse(localStorage.getItem(STORE)||'{}'); } catch { return; }
      const {error}=await client.from('tradeai_user_state').upsert({user_id:user.id,payload,updated_at:new Date().toISOString()},{onConflict:'user_id'});
      if(error) message('Cloud save failed: '+error.message,true);
      else message('Signed in · Cloud sync active');
    },650);
  }
  async function enter(user) {
    gate.style.display='none'; shell.style.display='';
    const tools=document.querySelector('.tools');
    if(tools && !document.querySelector('#tradeai-signout')) {
      const b=document.createElement('button'); b.id='tradeai-signout'; b.className='action'; b.textContent='Sign out';
      b.onclick=async()=>{await client.auth.signOut();shell.style.display='none';gate.style.display='grid';message('You have signed out.');};
      tools.appendChild(b);
    }
    const {data,error}=await client.from('tradeai_user_state').select('payload').eq('user_id',user.id).maybeSingle();
    if(error) { message('Cloud data could not be loaded: '+error.message,true); return; }
    if(data?.payload) { syncing=true; originalSet.call(localStorage,STORE,JSON.stringify(data.payload)); syncing=false; }
    else { syncing=true; originalSet.call(localStorage,STORE,JSON.stringify({trades:[],alerts:[],watchlist:['RELIANCE','HDFCBANK','TCS']})); syncing=false; await scheduleSave(); }
    if (typeof window.render === 'function') window.render('Overview');
    const email=document.querySelector('.profile small'); if(email) email.textContent=user.email||'Secure account';
    message('Signed in · Cloud sync active');
  }
  document.querySelector('#auth-form').addEventListener('submit',async e=>{
    e.preventDefault();
    const email=document.querySelector('#auth-email').value.trim();
    const password=document.querySelector('#auth-password').value;
    const btn=document.querySelector('#auth-submit'); btn.disabled=true; message('Connecting securely…');
    let result;
    if(creating) result=await client.auth.signUp({email,password});
    else result=await client.auth.signInWithPassword({email,password});
    btn.disabled=false;
    if(result.error){message(result.error.message,true);return;}
    if(creating && !result.data.session){message('Account created. Check your email to confirm it, then sign in.');return;}
    if(result.data.user) await enter(result.data.user);
  });
  client.auth.getSession().then(async({data,error})=>{
    if(error){message(error.message,true);return;}
    if(data.session?.user) await enter(data.session.user);
    else {gate.style.display='grid';}
  });
})();