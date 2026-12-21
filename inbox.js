(()=>{
 const $=id=>document.getElementById(id),desk=window.desk;
 if(!desk||!crypto.subtle||location.protocol==='file:'){$('cases').hidden=true;return}
 const enc=new TextEncoder(),dec=new TextDecoder();
 const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
 const base=a=>btoa(Array.from(a,x=>String.fromCharCode(x)).join(''));
 const random=n=>crypto.getRandomValues(new Uint8Array(n));
 const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('garantino:'+s))),x=>x.toString(16).padStart(2,'0')).join('');
 async function crypt(secret,value,read=false){
   const key=await crypto.subtle.importKey('raw',bytes(secret),'AES-GCM',false,['encrypt','decrypt']);
   const data=read?bytes(value):enc.encode(JSON.stringify(value));
   const iv=read?data.slice(0,12):random(12);
   const options={name:'AES-GCM',iv};
   if(read)return JSON.parse(dec.decode(await crypto.subtle.decrypt(options,key,data.slice(12))));
   return base([...iv,...new Uint8Array(await crypto.subtle.encrypt(options,key,data))]);
 }
 async function rpc(body){
   const r=await fetch('https://upqnovzmnlotqncxavuf.supabase.co/rest/v1/rpc/g_sync',{
     method:'POST',keepalive:true,headers:{apikey:'sb_publishable_Xa7MPbXsqxFAEEY22xLIgg_UpqeYLV8','Content-Type':'application/json'},
     body:JSON.stringify(body),signal:AbortSignal.timeout(18000)});
   if(!r.ok)throw Error('sync');
   return r.json();
 }
 const storage='garantino-inbox-v1';
 let owner,active,records=[],checking=false,receiving=false;
 try{owner=localStorage.getItem(storage)||base(random(32));localStorage.setItem(storage,owner)}
 catch{$('caseState').textContent='ذخیرهٔ مرورگر را فعال کن.';return}
 function status(s,text,ok=false){
   if(active!==s)return;
   for(const node of document.querySelectorAll('.syncStatus')){
     node.hidden=false;node.textContent=text;node.classList.toggle('online',ok);
   }
 }
 async function merge(record,row){
   const events=await Promise.all(row.events.map(v=>crypt(record.secret,v,true).catch(()=>null)));
   const d={...record,log:[record.log[0]],revision:events.length};
   for(const e of events){
     if(!Array.isArray(e?.lines)||!e.lines.every(x=>typeof x==='string')||![0,1,2,3,4].includes(e.stage)||typeof e.active!=='boolean'||(e.problem!=null&&typeof e.problem!=='string'))continue;
     d.log.push(...e.lines);
     d.active ||= e.active;
     if(e.stage>=d.stage)Object.assign(d,{stage:e.stage,problem:e.problem,kind:e.kind,stock:e.stock,months:e.months});
   }
   return d;
 }
 function draw(){
   const list=$('caseList'),q=$('findCase').value.trim().toLowerCase();
   $('caseCount').textContent=records.length.toLocaleString('fa');
   const nodes=[];
   for(const d of records){
     if(![d.product,d.code,d.problem].join(' ').toLowerCase().includes(q))continue;
     const b=document.createElement('button');
     b.type='button';b.setAttribute('aria-pressed',String(d.secret===desk.record.secret));
     b.textContent=d.product+' · '+d.code+'\n'+['','منتظر پاسخ','ارجاع شده','آمادهٔ تحویل','بسته'][d.stage]+' · '+(d.problem||'').slice(0,80);
     b.onclick=()=>{
       if(active?.queue.length){$('caseState').textContent='تا ذخیرهٔ پیام صبر کن.';return}
       desk.selectCase(d);draw();
     };
     nodes.push(b);
   }
   list.replaceChildren(...nodes);
   if(!nodes.length)list.textContent=q?'موردی پیدا نشد.':'هنوز درخواست تعمیری نداری.';
 }
 async function refresh(){
   if(checking)return;
   checking=true;
   try{
     const rows=await rpc({ownerkey:await digest(owner)});
     records=(await Promise.all(rows.filter(r=>r.events.length).map(async r=>merge(await crypt(owner,r.m,true),r)))).filter(d=>d.stage);
     if(!active?.queue.length)draw();
     $('caseState').textContent='آخرین بررسی · '+new Date().toLocaleTimeString('fa');
   }catch{$('caseState').textContent='دریافت صندوق ممکن نشد. اتصال را بررسی کن.'}
   finally{checking=false}
 }
 async function sync(s){
   if(s.busy)return;
   s.busy=true;
   const pending=s.queue.slice(0,3);
   try{
     const req={card:await digest(s.secret),items:await Promise.all(pending.map(async e=>({id:e.id,body:await crypt(s.secret,e)})))};
     if(s.create){req.ownerkey=await digest(s.owner);req.meta=await crypt(s.owner,s.base)}
     const [row]=await rpc(req);
     const created=s.create;
     s.create=false;
     s.queue.splice(0,pending.length);
     localStorage.setItem(s.key,JSON.stringify(s.queue));
     if(s!==active||s.queue.length)return;
     const d=await merge(s.base,row);
     if(s!==active||s.queue.length)return;
     if(d.revision!==s.seen){
       s.seen=d.revision;
       if(row.events.length){
         s.length=d.log.length;
         receiving=true;
         try{desk.receive({...d,logo:desk.record.logo,log:d.log.slice(1)})}finally{receiving=false}
       }
       if(s.base.issuer)refresh();
     }
     s.saved ||= created||pending.length>0;
     status(s,s.saved?'ذخیره شد · می‌توانی صفحه را ببندی':'متصل به Supabase · سوابق به‌روز است',true);
   }catch{status(s,'ارتباط با دیتابیس برقرار نشد. صفحه را باز نگه دار تا دوباره تلاش کنیم.');return}
   finally{s.busy=false}
   if(s.queue.length)sync(s);
 }
 function update(){
   if(receiving)return;
   const d=desk.record;
   if(d.secret?.length!==44){active=null;return}
   if(active?.secret!==d.secret){
     const key='g-pending-'+d.secret;
     const initial={...d,logo:null,stage:0,log:[d.log[0]],revision:0,active:d.start==='هنگام صدور'};
     active={secret:d.secret,key,base:initial,owner,create:d.issuer&&!d.revision,length:d.log.length,queue:JSON.parse(localStorage.getItem(key)||'[]')};
     status(active,'در حال اتصال به دیتابیس…');sync(active);
   }else if(d.log.length>active.length){
     const {active:enabled,stage,problem,kind,months,stock}=d;
     active.queue.push({id:crypto.randomUUID(),lines:d.log.slice(active.length),active:enabled,stage,problem,kind,months,stock});
     active.length=d.log.length;
     localStorage.setItem(active.key,JSON.stringify(active.queue));
     status(active,'در حال ذخیرهٔ پیام…');sync(active);
   }
 }
 $('findCase').oninput=draw;
 $('copyBox').onclick=async()=>{
   try{await navigator.clipboard.writeText(owner);$('keyState').textContent='کلید کپی شد.'}
   catch{$('keyState').textContent='اجازهٔ کپی در مرورگر را فعال کن.'}
 };
 $('restoreBox').onclick=async()=>{
   const value=$('boxKey').value.trim();
   try{
     if(active?.queue.length)throw Error();
     const rows=await rpc({ownerkey:await digest(value)});
     await crypt(value,rows[0].m,true);
     localStorage.setItem(storage,value);localStorage.removeItem('garantio-desk-2');
     history.replaceState(null,'',location.pathname+'?inbox=1#studio');location.reload();
   }catch{$('keyState').textContent='صندوق پیدا نشد یا پیام ذخیره‌نشده داری.'}
 };
 $('cases').ontoggle=()=>{if($('cases').open)refresh()};
 window.addEventListener('deskchange',update);
 setInterval(()=>{if(!document.hidden){if(active)sync(active);if($('cases').open)refresh()}},4000);
 update();
 if(location.search.includes('inbox=1'))$('cases').open=true;
})();
