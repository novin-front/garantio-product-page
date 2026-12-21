(() => {
  const root=document.querySelector('#formLab');
  const menu=root.querySelector('nav'), form=root.querySelector('form');
  const fields=form.querySelector('fieldset'), result=form.querySelector('output');
  const query=new URLSearchParams(location.search).get('garantio_code');
  const code=['کد گارانتی','DEMO-2486'], mobile=['شماره موبایل نمونه','09000000000'];
  const serial=['سریال کالا','AB-1402'], buyer=['نام خریدار','سارا'], otp=['کد تأیید نمایشی','2468'];
  const examples=[
    ['استعلام گارانتی','lookup','کد روی گواهی و موبایل خریدار را وارد کن تا اعتبار همان دستگاه را ببینی.',[code,mobile],'بررسی اعتبار','لپ‌تاپ آبان ۱۴ · فعال · ۹ ماه باقی مانده. خرابی مدار شارژ تحت پوشش است.'],
    ['اصالت کالا','authenticity','قبل از خرید، سریال روی جعبه را بررسی کن. این فرم اطلاعات خریدار را نمایش نمی‌دهد.',[serial],'بررسی سریال','سریال شناخته شد · لپ‌تاپ آبان ۱۴. مشخصات را با کالای داخل جعبه مقایسه کن.'],
    ['ثبت تکی','register','برای خرید حضوری، سریال و مشخصات خرید را با تأیید موبایل ثبت کن.',[mobile,buyer,serial,['نام محصول','لپ‌تاپ آبان ۱۴'],['محل خرید','شعبهٔ مرکزی'],otp],'تأیید و ثبت','درخواست ثبت دستگاه دریافت شد. نتیجهٔ بررسی در حساب مشتری نمایش داده می‌شود.'],
    ['ثبت گروهی','bulk','چند سریال را برای یک خریدار وارد کن. نتیجهٔ هر ردیف جداست.',[mobile,buyer,serial,['سریال دوم','AB-1403'],['سریال سوم','AB-1404'],otp],'بررسی سه دستگاه','AB-1402 · ثبت شد\nAB-1403 · منتظر بررسی\nAB-1404 · قبلاً ثبت شده است'],
    ['فعال‌سازی','activate','اگر شروع گارانتی با مشتری است، کد کارت و شمارهٔ ثبت‌شده را تأیید کن.',[['کد کارت فعال‌نشده','ACT-2486'],mobile,otp],'شروع گارانتی','گارانتی نمونه فعال شد. پوشش ۱۲ ماهه از امروز شروع می‌شود.'],
    ['درخواست تعمیر','services','در حساب مشتری، دستگاه و نوع درخواست را انتخاب و خرابی را شرح بده. در سایت واقعی می‌توانی عکس هم ضمیمه کنی.',[code,['نوع درخواست','تعمیر'],['شرح مشکل','لپ‌تاپ شارژ نمی‌شود.'],['نام پیوست نمونه','charge.jpg']],'ثبت درخواست','پروندهٔ ۳۱۹ برای لپ‌تاپ ثبت شد. از قسمت پیگیری خدمات پاسخ کارشناس را ببین.'],
    ['پیگیری خدمات','services','مشتری پس از ورود به حسابش، وضعیت و پیام کارشناس را می‌بیند. اینجا یک پروندهٔ تمرینی را باز کن.',[['شمارهٔ پرونده','319'],code],'دیدن پرونده','در انتظار پذیرش · شعبهٔ مرکزی، شنبه ساعت ۱۰\nپاسخ نیلوفر: لطفاً شارژر دستگاه را همراه بیاورید.'],
    ['پاسخ به پشتیبان','services','گفت‌وگو در پروندهٔ همان دستگاه ادامه پیدا می‌کند تا سوابق در یک جا بماند.',[['شمارهٔ پرونده','319'],['متن پاسخ','شارژر را همراه می‌آورم.']],'افزودن پاسخ','پیام سارا به پروندهٔ ۳۱۹ اضافه شد. منتظر پاسخ کارشناس بمان.'],
    ['راهنمای پیامک','sms','با تنظیم خط دریافت و درگاه پیامکی در فروشگاه، مشتری می‌تواند از شمارهٔ ثبت‌شده کد را بفرستد. اینجا فقط متن پیام را تمرین کن.',[mobile,['متن پیامک',code[1]]],'دیدن پاسخ نمونه','گارانتی لپ‌تاپ آبان فعال است. این یک پاسخ نمایشی است و پیامکی ارسال نشده است.']
  ];
  const connected=()=>window.desk.record.code!=='GT-2486';
  const actions=document.createElement('div');
  actions.className='caseActions';
  result.after(actions);
  function action(label,callback){
    const button=document.createElement('button');
    button.type='button';button.textContent=label;button.onclick=callback;
    actions.append(button);
  }
  function ticket(i){
    const desk=window.desk,d=desk.record;
    const message=fields.querySelector('textarea')?.value.trim();
    if(i===4)desk.activate();
    if(i===5)desk.repair(message);
    if(i===7&&d.stage>0&&d.stage<4)desk.reply(message);
    const status=['درخواست ثبت نشده','در انتظار پاسخ پشتیبان','ارجاع به مرکز','آمادهٔ تحویل','بسته شد'][d.stage];
    const summary=d.product+' · '+d.code+' · '+d.term+' '+d.unit+' · '+(d.active?'فعال':'در انتظار فعال‌سازی');
    result.hidden=false;result.textContent=summary;
    actions.replaceChildren();
    if(!d.active){action('فعال‌سازی گارانتی',()=>show(4));return;}
    if(!d.stage){action('درخواست تعمیر',()=>show(5));return;}
    result.textContent+='\nپروندهٔ ۳۱۹ · '+status+'\n'+d.log.join('\n');
    if(d.stage<4)action('پاسخ مشتری',()=>show(7));
    action('ورود به پنل پشتیبان',()=>desk.open(5));
  }
  let active;
  function show(i){
    active=i;
    actions.replaceChildren();
    const d=window.desk.record;
    const ongoing=connected();
    document.getElementById('quickStart').textContent=ongoing?'ادامهٔ پروندهٔ من ←':'شروع با اطلاعات آماده ←';
    document.getElementById('quickHint').textContent=ongoing?d.product+' · '+d.code:'با یک کلیک گارانتی نمونهٔ اسپرسوساز را صادر کن و مراحل خدمات را امتحان کن.';
    const progress=document.getElementById('caseProgress');
    progress.hidden=!ongoing;
    progress.textContent=d.stage>1?'۴ از ۴ · پیگیری نتیجه':d.stage?'۳ از ۴ · منتظر پاسخ':d.active?'۲ از ۴ · ثبت خرابی':'۱ از ۴ · فعال‌سازی';
    const [title,slug,hint,rows,submit]=examples[i];
    for(const [j,item] of [...menu.children].entries())item.setAttribute('aria-pressed',String(j===i));
    root.querySelector('h3').textContent=title;
    root.querySelector('code').textContent='[garantio_'+slug+']';
    root.querySelector('.guide').textContent=hint;
    fields.replaceChildren();
    for(const [key,preset] of rows){
      let value=preset;
      if(connected()){
        if(['کد گارانتی','کد کارت فعال‌نشده','متن پیامک'].includes(key))value=d.code;
        if(key===mobile[0])value=d.customer.includes('سارا')?'09000000000':'09000000001';
        if(key===serial[0])value=d.serial;
        if(key==='شرح مشکل')value=d.problem||document.querySelector('#claim textarea').value||'دستگاه روشن نمی‌شود.';
        if(key==='نام محصول')value=d.product;
        if(key==='نام خریدار')value=d.customer.split(' · ')[0];
      }
      const label=document.createElement('label');
      const input=document.createElement(key==='شرح مشکل'||key==='متن پاسخ'?'textarea':'input');
      input.maxLength=160;input.value=value;
      input.defaultValue=value;
      input.dir='auto';input.autocomplete='off';input.spellcheck=false;
      const error=document.createElement('span');
      label.append(key,input,error);
      fields.append(label);
      input.oninput=()=>{actions.replaceChildren();result.hidden=true;validate(input);};
    }
    form.querySelector('[type=submit]').textContent=submit;
    result.hidden=true;
  }
  function validate(input){
    const free=connected()&&input.tagName==='TEXTAREA';
    const ok=free?Boolean(input.value.trim()):input.value===input.defaultValue;
    input.setAttribute('aria-invalid',String(!ok));
    input.nextElementSibling.textContent=ok?'':free?'متن را کامل کن.':'با نمونه مطابقت ندارد. مقدار درست: '+input.defaultValue;
    return ok;
  }
  examples.forEach(([title],i)=>{
    const button=document.createElement('button');
    button.textContent=title;
    button.onclick=()=>show(i);
    menu.append(button);
  });
  form.onsubmit=e=>{
    e.preventDefault();
    const wrong=[...fields.elements].filter(input=>!validate(input));
    if(wrong.length){result.hidden=true;wrong[0].focus();return;}
    result.hidden=false;
    if(connected()&&[0,4,5,6,7,8].includes(active))ticket(active);
    else if(connected()&&active===1)result.textContent='سریال نمونه تأیید شد · '+window.desk.record.product;
    else result.textContent=examples[active][5];
  };
  form.querySelector('[type=button]').onclick=()=>show(active);
  show(0);
  root.hidden=false;
  window.openCustomerForms=()=>{
    show(0);
    if(connected())ticket(0);
    root.scrollIntoView();
  };
  window.addEventListener('deskchange',()=>show(window.desk.record.stage?6:0));
  window.addEventListener('deskremote',()=>{
    if(window.desk.record.stage)ticket(6);
    else ticket(0);
  });
  if(query){
    const input=fields.querySelector('input');
    input.value=query;
    if(validate(input)&&connected())ticket(0);
    form.scrollIntoView({block:'center'});
  }
})();
