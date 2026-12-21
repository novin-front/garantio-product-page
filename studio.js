(() => {
  const $ = id => document.getElementById(id);
  const forms = [...$('editor').querySelectorAll('form')];
  const titles = ['گارانتی‌ساز','طراحی سند','صدور','فعال‌سازی','درخواست','پشتیبانی','تعمیرگاه','تحویل','تمدید','گزارش'];
  const icons = ['builder','certificate','serial','lookup','account','case','exchange','sms','renewal','data'];
  const themes = {
    emerald:['زمردی','#004e40'], gold:['طلایی','#80551e'], burgundy:['زرشکی','#812543'],
    pearl:['صدفی','#52637d'], copper:['مسی','#92472a'], onyx:['مشکی','#232635']
  };
  const n = value => Number(value).toLocaleString('fa');
  const field = (i,key) => forms[i].elements.namedItem(key);
  const data = i => Object.fromEntries(new FormData(forms[i]));
  const text = (id,value) => $(id).textContent=value;
  let logo="";
  let page=0, seq=2486, selected, issued, verified;
  const storageKey='garantio-desk-2';
  let lastSaved='', restoring=true;
  const samples=[
    ['لپ‌تاپ آبان ۱۴','AB-1402','تعمیر مدار شارژ و تعویض قطعهٔ معیوب','لپ‌تاپ با شارژر دوم هم شارژ نمی‌شود.','برد شارژ',12],
    ['اسپرسوساز روما','CAFE-25','پمپ آب و المنت حرارتی','آب گرم می‌شود ولی قهوه خارج نمی‌شود.','پمپ آب',18],
    ['دوچرخهٔ برقی مسیر','BIKE-72','موتور و کنترلر','موتور هنگام رکاب زدن قطع می‌شود.','کنترلر',24],
    ['دوربین عکاسی نور','CAM-800','شاتر و سیستم فوکوس','فوکوس خودکار کار نمی‌کند.','موتور فوکوس',12]
  ];
  function serviceDefaults(){
    const sample=samples.find(row=>row[0]===issued.product);
    field(4,'problem').value=sample?.[3]||'دستگاه به بررسی نیاز دارد.';
    const option=field(6,'part').options[0];
    option.textContent=sample?.[4]||'قطعهٔ اصلی';
  }
  function save(){
    if(restoring)return;
    const previous=lastSaved && JSON.parse(lastSaved);
    if(issued.secret && previous?.secret===issued.secret && previous.revision===issued.revision &&
        (issued.stage!==previous.stage||issued.active!==previous.active||issued.log.length!==previous.log.length)){
      issued.revision=(issued.revision||0)+1;
    }
    const value=JSON.stringify(issued);
    if(value===lastSaved)return;
    lastSaved=value;
    try{localStorage.setItem(storageKey,value);}
    catch{$('storageHint').textContent='مرورگر اجازهٔ ذخیره نداد. همین صفحه را باز نگه دار.';}
    window.dispatchEvent(new Event('deskchange'));
  }
  function restore(value){
    if(!value)return;
    try{
      const data=JSON.parse(value);
      if(!/^GT-\d+$/.test(data.code)||!Array.isArray(data.log))return;
      issued=data;lastSaved=value;verified=false;serviceDefaults();render();window.dispatchEvent(new Event('deskchange'));
    }catch{}
  }
  function encode(d){
    const fields=[d.product,+d.term,d.unit==='روز'?1:0,d.start==='هنگام صدور'?1:0,d.customer===field(2,'customer').options[1].value?1:0];
    if(d.secret)fields.push(d.secret);
    return btoa(Array.from(new TextEncoder().encode(JSON.stringify(fields)),b=>String.fromCharCode(b)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  }
  function importLink(){
    const match=location.hash.match(/^#(card|ticket)=([\w-]{4,9000})$/);
    const id=new URLSearchParams(location.search).get('garantio_code');
    if(!match||!/^GT-\d{4,10}$/.test(id))return;

    try{
      const raw=atob(match[2].replaceAll('-','+').replaceAll('_','/'));
      const [product,term,days,auto,buyer,isActive,stage,problem,log]=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
      if(typeof product!=='string'||!product.trim()||product.length>45||!Number.isInteger(term)||term<1||term>60)return;
      const ticket=match[1]==='ticket';
      if(ticket&&(!Array.isArray(log)||!log.every(x=>typeof x==='string')||typeof problem!=='string'||![0,1,2,3,4].includes(stage)))return;
      const secret=!ticket&&typeof isActive==='string'&&/^(?:[A-Za-z0-9+/]{22}==|[A-Za-z0-9+/]{43}=)$/.test(isActive)?isActive:null;
      if(issued.code!==id || (secret && issued.secret!==secret)){
        const sample=samples.find(row=>row[0]===product);
        issued={...newRecord(),secret,revision:0,product,term,code:id,unit:days?'روز':'ماه',start:auto?'هنگام صدور':'فعال‌سازی مشتری',active:!!auto,customer:field(2,'customer').options[buyer?1:0].value,cover:sample?.[2]||'خدمات نمونه',serial:sample?.[1]||id,log:['ورود با کارت نمونه']};
      }
      if(ticket&&stage>=issued.stage)Object.assign(issued,{active:!!isActive,problem,kind:'تعمیر',stage,log});
      serviceDefaults();render();
    }catch{}
  }
  window.desk={
    get record(){return issued;},
    open:go,
    selectCase(record){
      forms[5].reset();
      restore(JSON.stringify(record));
      localStorage.setItem(storageKey,JSON.stringify(record));
      go(5);
    },
    activate(){if(!issued.active){issued.active=true;issued.log.push('فعال‌سازی از فرم مشتری');render();}},
    repair(problem){
      if(!issued.active||issued.stage)return;
      Object.assign(issued,{stage:1,kind:'تعمیر',problem,photo:'بدون تصویر'});
      issued.log.push('درخواست تعمیر ۳۱۹ · '+problem);render();
    },
    reply(message){issued.log.push('مشتری · '+message);render();},
    receive(change){
      const incoming=change.stage===1&&issued.stage===0;
      Object.assign(issued,change,{log:[issued.log[0],...change.log]});
      render();
      if(incoming && !location.hash.startsWith('#card='))go(5,false);
      window.dispatchEvent(new Event('deskremote'));
    }
  };

  function draft() {
    return {logo,...data(0),...data(1),...data(2),styles:{...selected}};
  }
  function newRecord() {
    const d=draft();
    return {...d,code:'GT-'+seq,active:d.start==='هنگام صدور',stage:0,months:0,stock:8,log:[d.source+' · '+d.customer]};
  }
  function reset(){
    seq=2486;logo='';$('removeLogo').hidden=true;
    forms.forEach(form=>form.reset());
    selected={card:'emerald',a4:'pearl'};
    sync();
    issued=newRecord();
    serviceDefaults();issued.active=true;
    issued.log.push('گارانتی نمونه فعال شد');
    verified=false;
    go(0,false);
  }
  const tabs=titles.map((title,i)=>{
    const button=document.createElement('button');
    button.innerHTML='<img alt="" width="32" height="30" src="assets/icons/feature-'+icons[i]+'.webp">'+title;
    button.onclick=()=>go(i);
    $('toolsNav').append(button);
    return button;
  });
  function go(i,focus=true){
    page=i;
    forms.forEach((f,j)=>{f.hidden=i!==j;tabs[j].setAttribute('aria-pressed',String(i===j));});
    $('notice').hidden=true;
    if(i===3){
      verified=false;
      field(3,'code').value=issued.code;
      field(3,'buyer').value=issued.customer;
    }
    if(i===1) drawThemes();
    render();
    if(focus){
      $('editor').focus({preventScroll:true});
      $('studio').querySelector('.desk').scrollIntoView({block:'start'});
    }
  }
  function drawThemes(){
    const fmt=data(1).format;
    $('swatches').replaceChildren();
    for(const [key,[label]] of Object.entries(themes)){
      const button=document.createElement('button');
      button.type='button';
      button.innerHTML='<img alt="" src="assets/'+fmt+'-'+key+'-preview.webp">'+label;
      button.setAttribute('aria-pressed',String(selected[fmt]===key));
      button.onclick=()=>{
        selected[fmt]=key;
        for(const b of $('swatches').children)b.setAttribute('aria-pressed',String(b===button));
        render();
      };
      $('swatches').append(button);
    }
  }
  function toggleField(input,hidden){
    input.disabled=hidden;
    input.parentElement.hidden=hidden;
  }
  function sync(){
    toggleField(field(0,'price'),!field(0,'sale').selectedIndex);
    toggleField(field(6,'replacement'),field(6,'decision').selectedIndex!==1);
    toggleField(field(6,'part'),field(6,'decision').selectedIndex!==0);
  }
  function render(){
    $('readyCase').hidden=!(page>=5 && page<=7 && issued.active && issued.stage<page-4);
    if(page===9){
      const option=field(9,'check').selectedIndex;
      text('checkResult',['در این نمونه خطای بازی وجود ندارد.','اجرای صف در سرور را بررسی کن تا ایمیل‌های یادآوری ارسال شوند.','وضعیت سفارش و شرایط کالا را بررسی کن و بعد از رفع خطا، صدور را بازیابی کن.'][option]);
      $('fixSample').hidden=!option;
    }
    $('support').querySelector('button:last-child').textContent=issued.stage>1&&issued.stage<4?'ارسال پیام بعدی':'ارسال پاسخ و ارجاع';
    const editing=page<3;
    $('deskActions').hidden=editing||issued.code==='GT-2486';
    $('liveCase').hidden=!issued.stage;
    $('liveCase').textContent=issued.stage?'پروندهٔ ۳۱۹ · '+issued.product+' · '+issued.problem:'';
    $('agentInbox').hidden=!issued.stage;
    $('agentInbox').textContent=issued.stage?issued.product+' · '+issued.code+'\n'+issued.log.join('\n'):'';
    $('logoThumb').src=logo?'data:image/png;base64,'+logo:'assets/icons/feature-certificate.webp';
    $('logoText').textContent=logo?'تعویض نشان فروشگاه':'انتخاب تصویر یا رها کردن اینجا';
    const d=editing?draft():issued;
    window.dispatchEvent(new CustomEvent('cardstyle',{detail:selected.card}));
    const format = editing ? d.format : issued.view || d.format;
    const label=themes[d.styles[format]][0];
    $('cardCopy').hidden=draft().format!=='card';
    $('sheetCopy').hidden=!$('cardCopy').hidden;
    $('cardDoc').setAttribute('aria-pressed',String(format==='card'));
    $('sheetDoc').setAttribute('aria-pressed',String(format==='a4'));
    text('previewLabel',(editing?'پیش‌نمایش زنده':'سند صادرشده')+' · '+label+' · نمونهٔ آموزشی');
    text('itemName',d.product);
    text('duration',n(d.term)+' '+d.unit+' ضمانت'+(d.months?' + '+n(d.months)+' ماه تمدید':''));
    text('serialNo',d.serial);
    text('certNo',editing?'DEMO-2486':d.code);
    save();
    window.previewDocument({...d, transfer:editing?'':encode(d), format, code:$('certNo').textContent});
    $('facts').replaceChildren();
    function line(key,value){
      const row=document.createElement('div');
      const b=document.createElement('b');
      b.textContent=key+'　';
      row.append(b,value);
      $('facts').append(row);
    }
    line('هزینهٔ گارانتی',d.price?n(d.price)+' تومان':'رایگان');
    line('شروع',d.start);
    if(editing) line('طرح‌ها','کارت '+themes[d.styles.card][0]+' · برگهٔ '+themes[d.styles.a4][0]);
    else {
      line('وضعیت',d.active?'فعال':'در انتظار فعال‌سازی');
      line('خدمات',['بدون درخواست','منتظر پاسخ','ارجاع به مرکز','آمادهٔ تحویل','بسته شد'][d.stage]);
      if(d.stage)line('پروندهٔ ۳۱۹',d.kind+' · '+d.problem);
      if(page===6||page===9)line('موجودی نمونهٔ قطعات',n(d.stock)+' عدد');
      if(page===9)line('عملیات',n(d.log.length)+' رویداد · '+n(d.months)+' ماه تمدید');
    }
    $('events').replaceChildren();
    if(!editing) for(const entry of d.log){
      const li=document.createElement('li');
      li.textContent=entry;
      $('events').append(li);
    }
    $('activate').hidden=!verified||issued.active;
    $('openClaim').hidden=!verified||!issued.active;
    if(!editing && page===4 && data(4).photo==='عکس نمونهٔ دستگاه'){
      const photo=document.createElement('img');
      photo.src='assets/notebook.svg';photo.alt='عکس تمرینی';photo.width=130;
      $('facts').append(photo);
    }
  }
  function notify(message){
    text('notice',message);
    $('notice').hidden=false;
  }
  function validDraft(){
    for(let i=0;i<3;i++){
      if(!forms[i].checkValidity()){go(i);forms[i].reportValidity();return false;}
      for(const field of forms[i].querySelectorAll('input[required]:enabled')){
        if(!field.value.trim()){go(i);field.focus();notify('این فیلد را کامل کن.');return false;}
      }
    }
    return true;
  }
  function need(stage){
    if(!issued.active){go(3);notify('اول کد را بررسی و گارانتی را فعال کن.');return true;}
    if(issued.stage!==stage){
      go([4,5,6,7,9][issued.stage]);
      notify(issued.stage===4?'پرونده بسته شده است. برای تمرین جدید، سند تازه صادر کن.':'از این مرحلهٔ پرونده ادامه بده.');
      return true;
    }
    return false;
  }
  const submit=[
    ()=>go(1),()=>go(2),
    ()=>{
      if(!validDraft())return;
      seq=crypto.getRandomValues(new Uint32Array(1))[0]+10000; issued=newRecord();
      issued.secret=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
      issued.issuer=true;
      issued.revision=0;
      forms.slice(4).forEach(f=>f.reset());serviceDefaults();sync();
      go(3);notify('کد '+issued.code+' صادر شد. موبایل و کد را بررسی کن.');
    },
    ()=>{
      verified=data(3).code.trim().toUpperCase()===issued.code && data(3).buyer===issued.customer;
      render();
      notify(!verified?'کد و موبایل مطابقت ندارند.':issued.active?'گارانتی فعال است.':'کد معتبر است. فعال‌سازی را بزن.');
    },
    ()=>{
      if(need(0))return;
      const d=data(4);
      if(!d.problem.trim())return notify('مشکل را توضیح بده.');
      Object.assign(issued,d,{stage:1});
      issued.log.push('ثبت درخواست ۳۱۹ · '+d.photo);go(5);
    },
    ()=>{
      if(issued.stage>1 && issued.stage<4){
        const d=data(5);
        if(!d.reply.trim())return notify('متن پیام را بنویس.');
        issued.log.push(d.agent+' · '+d.reply);
        render();notify('پیام به پرونده اضافه شد.');return;
      }
      if(need(1))return;
      const d=data(5);
      if(!d.reply.trim())return notify('پاسخ را وارد کن.');
      issued.log.push(d.agent+' · '+d.reply,d.center+' · '+d.slot);
      issued.stage=2;go(6);
    },
    ()=>{
      if(need(2))return;
      const d=data(6);
      if(!d.report.trim())return notify('گزارش را کامل کن.');
      if(d.replacement!==undefined){
        if(!d.replacement.trim()||d.replacement.trim()===issued.serial)return notify('سریال جدید باید با قبلی فرق داشته باشد.');
        issued.log.push('سریال قبلی: '+issued.serial);
        issued.serial=d.replacement.trim();
      }
      if(d.part&&d.part!=='بدون قطعه'){issued.stock--;issued.log.push('مصرف یک '+d.part);}
      issued.log.push(d.decision+' · '+d.report);
      issued.stage=3;go(7);
    },
    ()=>{if(need(3))return;issued.stage=4;issued.log.push('تحویل و بستن پرونده');go(9);},
    ()=>{
      if(!issued.active){go(3);notify('ابتدا گارانتی را فعال کن.');return;}
      issued.months+=Number(data(8).months);
      issued.log.push(n(data(8).months)+' ماه پس از پایان اعتبار اضافه شد.');go(9);
    },
    ()=>go(0)
  ];
  forms.forEach((form,i)=>{
    form.onsubmit=event=>{event.preventDefault();submit[i]();};
    form.oninput=event=>{
      sync();
      if(i===3)verified=false;
      if(event.target===field(1,'format'))drawThemes();
      $('notice').hidden=true;
      render();
    };
  });
  $('activate').onclick=()=>{
    if(!verified||issued.active)return;
    issued.active=true;issued.log.push('فعال‌سازی مشتری');render();notify('گارانتی فعال شد.');
  };
  $('openClaim').onclick=()=>go(4);
  $('suggest').onclick=()=>{
    if(need(1))return;
    field(5,'reply').value='درخواست '+issued.kind+' را دریافت کردیم. برای بررسی «'+issued.cover+'» لطفاً دستگاه را به مرکز پذیرش تحویل بدهید.';
  };
  $('seedCase').onclick=()=>{
    if(issued.stage===0){
      Object.assign(issued,{stage:1,kind:'تعمیر',problem:'دستگاه روشن نمی‌شود.'});
      issued.log.push('درخواست نمونهٔ ۳۱۹ ثبت شد.');
    }
    if(page>=6 && issued.stage===1){
      issued.stage=2;
      issued.log.push('نیلوفر · پذیرش در مرکز نمونه، شنبه ساعت ۱۰');
    }
    if(page===7 && issued.stage===2){
      issued.stage=3;
      issued.log.push('بررسی دستگاه و آماده‌سازی برای تحویل');
    }
    render();
  };
  $('fixSample').onclick=()=>{
    issued.log.push('رفع آزمایشی خطا · '+data(9).check);
    field(9,'check').selectedIndex=0;
    render();
  };
  $('seeLive').onclick=()=>$('live').focus();
  $('seeEditor').onclick=()=>$('editor').focus();
  const logoPick=$('logoPick');
  $('removeLogo').onclick=()=>{
    logoPick.value='';logo='';$('removeLogo').hidden=true;render();
  };
  logoPick.onchange=async()=>{
    const file=logoPick.files[0];
    if(!file)return;
    try{
      if(file.size>=2097152||!['image/png','image/jpeg'].includes(file.type))throw Error();
      const bitmap=await createImageBitmap(file);
      const canvas=document.createElement('canvas');
      const scale=Math.min(1,640/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      if(logoPick.files[0]!==file)return;
      logo=canvas.toDataURL('image/png').split(',')[1];
      $('removeLogo').hidden=false;render();
    }catch{logoPick.value='';notify('یک تصویر PNG یا JPG سالم و زیر ۲ مگابایت انتخاب کن.');}
  };
  $('restart').onclick=()=>{
    reset();
    if(location.search.includes('garantio_code='))history.replaceState(null,'',location.pathname+'#studio');
  };
  for (const fmt of ['card','a4']) {
    $(fmt==='card'?'cardDoc':'sheetDoc').onclick=()=>{
      if(page<3){field(1,'format').value=fmt;drawThemes();}
      else issued.view=fmt;
      render();
    };
  }
  $('studio').hidden=false;
  reset();
  restoring=false;
  try{restore(localStorage.getItem(storageKey));}catch{}
  importLink();
  window.addEventListener('hashchange',()=>{
    if(!/^#(card|ticket)=/.test(location.hash))return;
    importLink();
    window.openCustomerForms();
  });
  const sampleProducts=document.createElement('div');
  sampleProducts.id='sampleProducts';
  const selector=$('productChoice');
  selector.parentElement.before(sampleProducts);
  const pictures=[
    '<rect x="7" y="7" width="34" height="25" rx="3"/><path d="M7 32l-5 7h44l-5-7M19 36h10M15 22l6-6"/>',
    '<rect x="8" y="4" width="32" height="14" rx="4"/><path d="M10 18v24h31M16 42h24M21 19v4h7v-4M28 21h14M18 29h14v4a7 7 0 01-14 0zM33 30q9 0 1 5M14 11h4"/><circle cx="32" cy="11" r="3"/>',
    '<circle cx="11" cy="32" r="9"/><circle cx="37" cy="32" r="9"/><path d="M11 32l9-15h11L22 32H11m11 0-5-20h-5m0 0h9M37 32L29 9h6"/>',
    '<path d="M4 16q0-4 4-4h7l4-6h10l4 6h7q4 0 4 4v20q0 4-4 4H8q-4 0-4-4zM36 17h3"/><circle cx="24" cy="26" r="10"/><path d="M19 26a5 5 0 015-5"/>'
  ];
  function markSample(){
    [...sampleProducts.children].forEach((item,i)=>item.setAttribute('aria-pressed',String(i===selector.selectedIndex)));
  }
  pictures.forEach((art,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true">'+art+'</svg>'+['لپ‌تاپ','اسپرسوساز','دوچرخه','دوربین'][i];
    button.onclick=()=>{selector.selectedIndex=i;selector.dispatchEvent(new Event('change'));};
    sampleProducts.append(button);
  });
  markSample();
  selector.parentElement.style.display='none';
  $('restart').addEventListener('click',markSample);
  $('productChoice').onchange=e=>{
    markSample();
    const row=samples[e.target.selectedIndex];
    field(0,'product').value=row[0];field(2,'serial').value=row[1];field(0,'cover').value=row[2];field(0,'term').value=row[5];
    field(0,'unit').selectedIndex=0;
    render();
  };
  $('logoZone').ondragover=e=>{e.preventDefault();$('logoZone').classList.add('over');};
  $('logoZone').ondragleave=()=>$('logoZone').classList.remove('over');
  $('logoZone').ondrop=e=>{
    e.preventDefault();$('logoZone').classList.remove('over');
    if(e.dataTransfer.files.length){logoPick.files=e.dataTransfer.files;logoPick.onchange();}
  };
  $('liveCase').onclick=()=>go(5);
  $('quickStart').onclick=()=>{
    if(issued.code==='GT-2486'){
      reset();
      sampleProducts.children[1].click();
      forms[2].requestSubmit();
    }
    window.openCustomerForms();
  };
  $('toForms').onclick=()=>window.openCustomerForms();
  document.querySelectorAll('[data-step]').forEach(button=>{
    button.hidden=false;
    button.onclick=()=>{
      if(button.closest('#returns')){
        field(6,'decision').selectedIndex=1;
        sync();
      }
      go(Number(button.dataset.step));
    };
  });
  document.querySelectorAll('#templates button').forEach(button=>button.addEventListener('click',()=>{
    const [fmt,key]=button.dataset.src.split('-');
    selected[fmt]=key;field(1,'format').value=fmt;
    drawThemes();render();
  }));
})();
