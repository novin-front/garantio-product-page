// A QR is a shared capability. Only encrypted sample events leave this browser.
// Each side retains its own history so a stale peer cannot replace the other side.
(() => {
  const enc=new TextEncoder(), dec=new TextDecoder();
  const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  const sender=hex(crypto.getRandomValues(new Uint8Array(8)));
  let current;
  function status(message,online=false){
    for(const node of document.querySelectorAll('.syncStatus')){
      node.hidden=!message;
      node.textContent=message;
      node.classList.toggle('online',online);
    }
  }
  function cache(session){
    try{localStorage.setItem(session.cacheKey,JSON.stringify({entries:session.entries,dirty:session.dirty}));}
    catch{status('ذخیرهٔ محلی در دسترس نیست.');}
  }
  function ordered(session){
    return Object.values(session.entries).flat().sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id));
  }
  function append(session,d,lines){
    const event={id:crypto.randomUUID(),order:(ordered(session).at(-1)?.order||0)+1,
      active:d.active,stage:d.stage,problem:d.problem||'',kind:d.kind||'',stock:d.stock,months:d.months,lines};
    session.entries[session.role].push(event);
    session.dirty=true;
    session.length=d.log.length;
    session.revision=d.revision;
    cache(session);
    status('در حال ذخیرهٔ پیام…');
    session.flush?.();
  }
  function valid(e){
    return e && typeof e.id==='string' && Number.isSafeInteger(e.order) &&
      typeof e.active==='boolean' && [0,1,2,3,4].includes(e.stage) &&
      typeof e.problem==='string' && typeof e.kind==='string' &&
      Number.isInteger(e.stock) && Number.isInteger(e.months) &&
      Array.isArray(e.lines) && e.lines.every(v=>typeof v==='string');
  }
  function restore(session){
    const entries=ordered(session);
    if(!entries.length)return;
    const d=window.desk.record;
    const latest=entries.reduce((a,b)=>b.stage>=a.stage?b:a);
    const log=entries.flatMap(e=>e.lines);
    session.length=log.length+1;
    session.revision=Math.max(d.revision||0,entries.length);
    session.receiving=true;
    try{
      window.desk.receive({active:entries.some(e=>e.active),stage:latest.stage,
        problem:latest.problem,kind:latest.kind,stock:latest.stock,
        months:Math.max(...entries.map(e=>e.months)),log,revision:session.revision});
    }finally{session.receiving=false;}
  }
  async function connect(session){
    const raw=Uint8Array.from(atob(session.secret),c=>c.charCodeAt(0));
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
    const topic='garantino/history/'+hex(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)))+'/';
    const mqtt=await import('./engine/mqtt.js');
    if(current!==session)return;
    const client=session.client=mqtt.connect('wss://broker.hivemq.com:8884/mqtt',{
      protocolVersion:4,clean:true,keepalive:25,reconnectPeriod:5000,connectTimeout:14000
    });
    let ready=false,busy=false;
    const flush=session.flush=async()=>{
      if(!ready||busy||!session.dirty||current!==session)return;
      busy=true;
      const events=session.entries[session.role];
      const count=events.length;
      const channel=topic+session.role;
      try{
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const body=enc.encode(JSON.stringify({sender,events}));
        if(body.length>240000){status('حجم این پرونده از ظرفیت دمو بیشتر است. فقط نسخهٔ محلی به‌روز شد.');return;}
        const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(channel)},key,body);
        if(current!==session||!ready)return;
        const packet=new Uint8Array(12+ciphertext.byteLength);
        packet.set(iv);packet.set(new Uint8Array(ciphertext),12);
        await client.publishAsync(channel,packet,{qos:1,retain:true});
        if(current!==session)return;
        if(count===events.length){
          session.dirty=false;
          cache(session);
          status('ذخیره شد · می‌توانی صفحه را ببندی',true);
        }
      }catch{if(current===session)status('ذخیرهٔ آنلاین انجام نشد. صفحه را باز نگه دار.');}
      finally{busy=false;if(count!==events.length)flush();}
    };
    client.on('connect',()=>{
      client.subscribe([topic+'customer',topic+'support'],{qos:1},(error,granted)=>{
        if(current!==session)return;
        if(error||granted.some(g=>g.qos===128)){status('دریافت تاریخچه ممکن نشد.');return;}
        clearTimeout(session.timer);
        session.timer=setTimeout(()=>{
          if(current!==session||!client.connected)return;
          ready=true;
          if(session.dirty)flush();
          else status('متصل · '+(ordered(session).length?'سوابق در دسترس است':'آمادهٔ ثبت درخواست'),true);
        },900);
      });
    });
    client.on('message',async(channel,packet)=>{
      const role=channel.slice(topic.length);
      if(!['support','customer'].includes(role)||current!==session||packet.length>240050||packet.length<29)return;
      try{
        const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:packet.slice(0,12),additionalData:enc.encode(channel)},key,packet.slice(12));
        const msg=JSON.parse(dec.decode(plain));
        if(current!==session||msg.sender===sender||!Array.isArray(msg.events)||!msg.events.every(valid))return;
        const local=session.entries[role];
        const ids=new Set(local.map(e=>e.id));
        const added=msg.events.filter(e=>!ids.has(e.id));
        if(!added.length)return;
        local.push(...added);
        cache(session);restore(session);
        if(!session.dirty)status('گفت‌وگو بازیابی شد · '+new Date().toLocaleTimeString('fa'),true);
      }catch{ /* Ignore invalid data on the public test broker. */ }
    });
    function offline(){
      ready=false;
      clearTimeout(session.timer);
      if(current===session)status('آفلاین · تغییرات محلی در انتظار اتصال هستند.');
    }
    client.on('close',offline);
    client.on('error',offline);
    session.retry=setInterval(flush,15000);
  }
  function update(){
    const d=window.desk.record;
    if(current&&current.secret!==d.secret){
      clearInterval(current.retry);clearTimeout(current.timer);
      current.client?.end(true);current=null;
    }
    if(d.secret?.length===44)return;
    if(!d.secret||location.protocol==='file:'){status('');return;}
    if(!current){
      const session=current={secret:d.secret,role:location.hash.startsWith('#card=')?'customer':'support',
        cacheKey:'garantio-history-'+d.secret,entries:{customer:[],support:[]},length:d.log.length,revision:d.revision||0};
      status('در حال دریافت سوابق…');
      try{
        const cached=JSON.parse(localStorage.getItem(session.cacheKey));
        if(cached?.entries?.customer?.every(valid)&&cached.entries.support.every(valid)){
          session.entries=cached.entries;session.dirty=cached.dirty;restore(session);
        }
      }catch{}
      if(!ordered(session).length&&d.log.length>1)append(session,d,d.log.slice(1));
      connect(session).catch(()=>status('اتصال به سرویس تاریخچه ممکن نشد.'));
    }else if(!current.receiving&&d.revision>current.revision){
      append(current,d,d.log.slice(current.length));
    }
  }
  window.addEventListener('deskchange',update);
  update();
})();
