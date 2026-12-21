// The QR fragment is a capability shared by the two demo devices.
// No customer identifiers, uploaded files or plaintext go to the public relay.
(() => {
  const enc=new TextEncoder(), dec=new TextDecoder();
  const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  const sender=hex(crypto.getRandomValues(new Uint8Array(8)));
  let current;
  const snapshot=d=>JSON.stringify([d.active,d.stage,d.problem||'',d.kind||'',d.log.slice(1).slice(-16),d.stock,d.months]);
  function status(message,online=false){
    for(const node of document.querySelectorAll('.syncStatus')){
      node.hidden=!message;
      node.textContent=message;
      node.classList.toggle('online',online);
    }
  }
  async function connect(session){
    const raw=Uint8Array.from(atob(session.secret),c=>c.charCodeAt(0));
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
    const topic='garantino/demo/'+hex(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)));
    const mqtt=await import('./engine/mqtt.js');
    if(current!==session)return;
    const client=session.client=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{
      protocolVersion:4,clean:true,keepalive:25,reconnectPeriod:5000,connectTimeout:12000
    });
    let subscribed=false;
    const send=session.send=async hello=>{
      if(!subscribed||current!==session)return;
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const body=enc.encode(JSON.stringify({sender,hello,revision:session.revision,state:session.state}));
      const payload=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,body);
      if(current!==session||!subscribed)return;
      const packet=new Uint8Array(12+payload.byteLength);
      packet.set(iv);packet.set(new Uint8Array(payload),12);
      client.publish(topic,packet,{qos:1,retain:false});
    };
    client.on('connect',()=>{
      client.subscribe(topic,{qos:1},(error,granted)=>{
        if(current!==session)return;
        if(error||granted?.[0]?.qos===128){status('اتصال به صف پیام‌ها برقرار نشد');return;}
        subscribed=true;
        status('متصل به سرویس · در انتظار دستگاه دیگر',true);
        send(true);
      });
    });
    client.on('message',async(channel,packet)=>{
      if(current!==session||channel!==topic||packet.length>32000||packet.length<29)return;
      try{
        const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:packet.slice(0,12)},key,packet.slice(12));
        const msg=JSON.parse(dec.decode(plain));
        if(current!==session||msg.sender===sender||!Number.isSafeInteger(msg.revision))return;
        if(msg.revision>session.revision){
          const [active,stage,problem,kind,log,stock,months]=JSON.parse(msg.state);
          if(typeof active!=='boolean'||![0,1,2,3,4].includes(stage)||typeof problem!=='string'||typeof kind!=='string'||!Array.isArray(log)||log.length>16||!log.every(x=>typeof x==='string')||!Number.isInteger(stock)||!Number.isInteger(months))return;
          session.revision=msg.revision;
          session.state=msg.state;
          window.desk.receive({active,stage,problem,kind,log,stock,months,revision:msg.revision});
        }
        status('ارتباط زنده · آخرین دریافت '+new Date().toLocaleTimeString('fa'),true);
        if(msg.hello)send(false);
      }catch{ /* Ignore unauthenticated or malformed broker traffic. */ }
    });
    function offline(){
      subscribed=false;
      if(current===session)status('ارتباط قطع است · تلاش دوباره برای اتصال');
    }
    client.on('close',offline);
    client.on('error',offline);
    session.timer=setInterval(()=>send(true),30000);
  }
  function update(){
    const d=window.desk.record;
    if(current&&current.secret!==d.secret){
      clearInterval(current.timer);
      current.client?.end(true);
      current=null;
    }
    if(!d.secret||location.protocol==='file:'){status('');return;}
    const state=snapshot(d);
    if(!current){
      status('در حال اتصال به پشتیبانی زنده…');
      current={secret:d.secret,state,revision:d.revision||0};
      connect(current).catch(()=>status('ارتباط زنده در این مرورگر در دسترس نیست.'));
    }else if(current.state!==state){
      current.state=state;
      current.revision=d.revision;
      current.send?.(false);
    }
  }
  window.addEventListener('deskchange',update);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)current?.send?.(true);});
  update();
})();
