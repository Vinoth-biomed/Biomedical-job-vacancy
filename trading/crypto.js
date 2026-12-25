/* BioMed TradeAI — separate 24/7 Crypto workspace.
   Public Coinbase market data only; no order placement or account credentials. */
(function(){
  const assets=[
    {id:'BTC-USD',name:'Bitcoin',short:'BTC'},
    {id:'ETH-USD',name:'Ethereum',short:'ETH'},
    {id:'SOL-USD',name:'Solana',short:'SOL'},
    {id:'XRP-USD',name:'XRP',short:'XRP'},
    {id:'ADA-USD',name:'Cardano',short:'ADA'}
  ];
  let selected='BTC-USD',socket=null,reconnect=null,history=[],lastTick=null,active=false;
  const api='https://api.exchange.coinbase.com';
  const wsUrl='wss://ws-feed.exchange.coinbase.com';
  const $=id=>document.getElementById(id);
  const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:n<1?5:2});
  const money=n=>'$'+fmt(n);
  const safe=(n)=>Number.isFinite(Number(n))?Number(n):null;
  function markup(){
    return `<section class="crypto-layout">
      <div class="terminal-head"><div><p class="eyebrow">GLOBAL DIGITAL ASSETS · 24 HOURS / 7 DAYS</p><h2>Crypto Market</h2></div><span id="crypto-feed" class="crypto-feed">Connecting to public exchange feed…</span></div>
      <div class="crypto-assets">${assets.map(a=>`<button data-crypto="${a.id}" class="${a.id===selected?'active':''}">${a.short} · ${a.name}</button>`).join('')}</div>
      <div class="crypto-stats">
       <article class="crypto-stat"><small>LAST TRADED PRICE</small><b id="crypto-price">—</b><span id="crypto-price-time">Waiting for ticker</span></article>
       <article class="crypto-stat"><small>24H CHANGE</small><b id="crypto-change">—</b><span id="crypto-change-sub">Based on available 5-minute candles</span></article>
       <article class="crypto-stat"><small>24H HIGH / LOW</small><b id="crypto-highlow">—</b><span>Observed in loaded history</span></article>
       <article class="crypto-stat"><small>24H VOLUME</small><b id="crypto-volume">—</b><span id="crypto-volume-unit">Base asset volume · 24h window</span></article>
      </div>
      <div class="crypto-grid">
       <section class="terminal-card"><div class="terminal-card-head"><div><small id="crypto-chart-label">BTC-USD · LAST 24 HOURS</small><h3 id="crypto-chart-price">—</h3></div><span class="feed-pill">5-minute candles</span></div>
        <div id="crypto-chart" class="crypto-chart"><div class="chart-empty">Loading historical candles…</div></div>
        <div class="chart-legend"><span><i class="up-dot"></i> Up candle</span><span><i class="down-dot"></i> Down candle</span><span>UTC timestamps</span></div>
       </section>
       <section class="terminal-card"><p class="eyebrow">NEXT 1 HOUR · SCENARIO ANALYSIS</p><h3 id="crypto-outlook">WAIT · Loading data</h3>
        <div class="crypto-explain">
         <div><small>LIKELY MARKET STRUCTURE</small><b id="crypto-structure">Awaiting verified candles</b><p id="crypto-reason">The analysis will use recent trend, momentum and volatility.</p></div>
         <div><small>SCENARIO RANGE · NOT A PRICE PROMISE</small><b id="crypto-range">—</b><p id="crypto-range-note">Calculated from recent five-minute volatility.</p></div>
         <div><small>KEY LEVELS</small><b id="crypto-levels">—</b><p id="crypto-level-note">Recent support and resistance from loaded candles.</p></div>
        </div>
       </section>
      </div>
      <section class="terminal-card"><div class="terminal-card-head"><div><p class="eyebrow">WHAT HAPPENED TODAY</p><h3>24-hour market summary</h3></div><span class="feed-pill" id="crypto-updated">Waiting for update</span></div><div id="crypto-summary" class="crypto-note">The summary will be calculated from actual exchange candles, not generated sample prices.</div></section>
      <div class="crypto-disclaimer"><b>Research only:</b> The one-hour view is a rules-based scenario using EMA trend, RSI momentum, recent volatility, support and resistance. It is not a guaranteed prediction or a calibrated win probability. If data is missing, stale or too limited, the result stays WAIT. No automatic orders are placed.</div>
    </section>`;
  }
  function setFeed(t){const e=$('crypto-feed');if(e)e.textContent=t;}
  function draw(){
    const box=$('crypto-chart');if(!box||!history.length)return;
    const w=900,h=300,p=24,lo=Math.min(...history.map(c=>c.low)),hi=Math.max(...history.map(c=>c.high)),span=hi-lo||1,step=(w-2*p)/history.length;
    const y=v=>h-p-(v-lo)/span*(h-2*p);
    const bars=history.map((c,i)=>{const x=p+i*step+step/2,col=c.close>=c.open?'#26d9a0':'#ff657d';return '<line x1="'+x+'" x2="'+x+'" y1="'+y(c.high)+'" y2="'+y(c.low)+'" stroke="'+col+'" stroke-width="1.2"/><rect x="'+(x-Math.max(1,step*.3))+'" y="'+Math.min(y(c.open),y(c.close))+'" width="'+Math.max(2,step*.6)+'" height="'+Math.max(1,Math.abs(y(c.open)-y(c.close)))+'" fill="'+col+'"/>'}).join('');
    box.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="24-hour crypto five-minute candlestick chart"><g stroke="#34234f">'+[.25,.5,.75].map(q=>'<line x1="'+p+'" x2="'+(w-p)+'" y1="'+(h-p-q*(h-2*p))+'" y2="'+(h-p-q*(h-2*p))+'"/>').join('')+'</g>'+bars+'</svg>';
  }
  function ema(values,n){const k=2/(n+1),out=[];let v=values[0];values.forEach((x,i)=>{v=i?x*k+v*(1-k):x;out.push(v)});return out;}
  function rsi(values,n=14){if(values.length<=n)return 50;let up=0,down=0;for(let i=values.length-n;i<values.length;i++){const d=values[i]-values[i-1];if(d>0)up+=d;else down-=d;}if(!down)return 100;return 100-100/(1+up/down);}
  function analyze(){
    const close=history.map(x=>x.close),last=close.at(-1),fast=ema(close,9),slow=ema(close,21),momentum=rsi(close),recent=history.slice(-12),ranges=recent.map(x=>x.high-x.low),atr=ranges.reduce((a,b)=>a+b,0)/ranges.length;
    const high=Math.max(...history.map(x=>x.high)),low=Math.min(...history.map(x=>x.low)),first=close[0],change=(last-first)/first*100;
    const up=fast.at(-1)>slow.at(-1),slope=fast.at(-1)-fast.at(-4),bull=up&&slope>0&&momentum>=52&&momentum<75,bear=!up&&slope<0&&momentum<=48&&momentum>25;
    const fresh=(Date.now()/1000-history.at(-1).time)<900;
    $('crypto-change').textContent=(change>=0?'+':'')+change.toFixed(2)+'%';$('crypto-change').className=change>=0?'crypto-positive':'crypto-negative';
    $('crypto-highlow').textContent=money(high)+' / '+money(low);$('crypto-volume').textContent=fmt(history.reduce((a,x)=>a+x.volume,0));
    $('crypto-chart-price').textContent=money(last);$('crypto-chart-label').textContent=selected+' · LAST 24 HOURS';
    const range=atr*Math.sqrt(12),floor=last-range,ceil=last+range;
    const structure=bull?'Bullish momentum':bear?'Bearish momentum':'Mixed / range-bound';
    $('crypto-structure').textContent=structure;$('crypto-structure').className=bull?'crypto-positive':bear?'crypto-negative':'crypto-neutral';
    $('crypto-outlook').textContent=!fresh||history.length<60?'WAIT · Insufficient / stale feed':bull?'Bullish scenario · conditional':bear?'Bearish scenario · conditional':'WAIT · No clear directional edge';
    $('crypto-outlook').className=bull?'crypto-positive':bear?'crypto-negative':'crypto-neutral';
    $('crypto-reason').textContent='EMA 9 '+(up?'above':'below')+' EMA 21; RSI '+momentum.toFixed(1)+'. Recent 60-minute momentum '+(slope>=0?'positive':'negative')+'.';
    $('crypto-range').textContent=money(floor)+' – '+money(ceil);
    $('crypto-range-note').textContent='Volatility envelope around last price, estimated from recent 5-minute candle ranges. Not a guaranteed target.';
    $('crypto-levels').textContent=money(low)+' support area · '+money(high)+' resistance area';
    $('crypto-level-note').textContent='Lowest low and highest high in the loaded 24-hour candle window.';
    $('crypto-summary').innerHTML='Over the loaded period, '+selected+' moved from <b>'+money(first)+'</b> to <b>'+money(last)+'</b>, a change of <b class="'+(change>=0?'crypto-up':'crypto-down')+'">'+(change>=0?'+':'')+change.toFixed(2)+'%</b>. The observed range was '+money(low)+' to '+money(high)+'. Momentum currently reads '+structure.toLowerCase()+'.';
    $('crypto-updated').textContent=history.length+' candles · '+new Date(history.at(-1).time*1000).toLocaleString();
    if(!fresh){$('crypto-outlook').textContent='WAIT · Latest candle is stale';$('crypto-range-note').textContent='No one-hour directional scenario while the data feed is stale.';}
  }
  async function loadHistory(){
    setFeed('Loading 24-hour history…');
    try{
      const end=new Date(),start=new Date(end.getTime()-24*60*60*1000);
      const url=api+'/products/'+encodeURIComponent(selected)+'/candles?granularity=300&start='+encodeURIComponent(start.toISOString())+'&end='+encodeURIComponent(end.toISOString());
      const res=await fetch(url,{headers:{'Accept':'application/json'},cache:'no-store'});
      if(!res.ok)throw new Error('Exchange history HTTP '+res.status);
      const raw=await res.json();
      history=raw.map(x=>({time:Number(x[0]),low:Number(x[1]),high:Number(x[2]),open:Number(x[3]),close:Number(x[4]),volume:Number(x[5])})).filter(x=>[x.time,x.low,x.high,x.open,x.close,x.volume].every(Number.isFinite)).sort((a,b)=>a.time-b.time);
      if(history.length<30)throw new Error('Not enough 5-minute candles returned for a one-hour analysis.');
      draw();analyze();setFeed('History loaded · connecting live ticker');
    }catch(e){history=[];$('crypto-chart').innerHTML='<div class="chart-empty">'+e.message+'</div>';$('crypto-outlook').textContent='WAIT · History unavailable';$('crypto-reason').textContent='No forecast without a valid 24-hour candle history.';setFeed('Historical data unavailable');}
  }
  function disconnect(){if(socket){try{socket.close()}catch(e){}socket=null;}if(reconnect){clearTimeout(reconnect);reconnect=null;}}
  function connect(){
    disconnect();
    try{
      socket=new WebSocket(wsUrl);
      socket.onopen=()=>{socket.send(JSON.stringify({type:'subscribe',product_ids:[selected],channels:['ticker','heartbeat']}));setFeed('Live ticker connected');};
      socket.onmessage=e=>{try{const d=JSON.parse(e.data);if(d.type==='ticker'&&d.product_id===selected){lastTick=Number(d.price);if(Number.isFinite(lastTick)){ $('crypto-price').textContent=money(lastTick);$('crypto-chart-price').textContent=money(lastTick);$('crypto-price-time').textContent='Live ticker · '+new Date().toLocaleTimeString();const last=history.at(-1);if(last){last.close=lastTick;last.high=Math.max(last.high,lastTick);last.low=Math.min(last.low,lastTick);draw();analyze();}}}}catch(err){}};
      socket.onerror=()=>setFeed('Live ticker error');socket.onclose=()=>{if(active)reconnect=setTimeout(connect,5000);setFeed('Ticker disconnected · retrying');};
    }catch(e){setFeed('WebSocket unavailable');}
  }
  async function openAsset(id){
    selected=id;document.querySelectorAll('[data-crypto]').forEach(b=>b.classList.toggle('active',b.dataset.crypto===id));
    ['crypto-price','crypto-change','crypto-highlow','crypto-volume','crypto-chart-price'].forEach(k=>{if($(k))$(k).textContent='—';});
    history=[];disconnect();await loadHistory();connect();
  }
  function start(){
    active=true;root.innerHTML=markup();
    document.querySelectorAll('[data-crypto]').forEach(b=>b.onclick=()=>openAsset(b.dataset.crypto));
    loadHistory().then(connect);
  }
  const baseRender=render;
  render=function(page){if(page==='Crypto'){start();heading.textContent='Crypto 24/7';document.querySelectorAll('.nav').forEach(n=>n.classList.toggle('active',n.dataset.page==='Crypto'));}else{active=false;disconnect();baseRender(page);}};
  const nav=document.querySelector('#nav');
  if(nav){const b=nav.querySelector('[data-page="Crypto"]');if(b)b.addEventListener('click',()=>render('Crypto'));}
  const prior=render;
  render=function(page){prior(page);if(page==='Overview'){active=false;disconnect();}};
})();