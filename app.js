(() => {
  'use strict';
  let format = 'card';
  const names = {card:'کارت',a4:'برگهٔ A4'};
  const dialog = document.querySelector('#design-dialog');
  let opener;
  document.querySelectorAll('[data-format]').forEach(button=>button.addEventListener('click',()=>{
    format=button.dataset.format;
    document.querySelectorAll('[data-format]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelector('.design-grid').dataset.format=format;
    document.querySelectorAll('[data-design]').forEach(b=>{const img=b.querySelector('img');img.src=`assets/${format}-${b.dataset.design}-preview.webp`;img.alt=`${names[format]} گارانتی ${b.dataset.label}`;});
  }));
  document.querySelectorAll('[data-design]').forEach(button=>button.addEventListener('click',()=>{
    opener=button;document.querySelector('#design-title').textContent=`${names[format]} ${button.dataset.label}`;
    const img=document.querySelector('#design-full');img.src=button.querySelector('img').getAttribute('src');img.alt=button.querySelector('img').alt;
    dialog.showModal();document.querySelector('#close-dialog').focus();
  }));
  document.querySelector('#close-dialog').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>opener?.focus());
  let kind='physical',step=0;
  const copy={
    physical:[['محصول شناسایی شد','آمادهٔ بررسی مالکیت','در مسیر واقعی، موبایل مالک و در صورت نیاز رمز خصوصی کارت بررسی می‌شود. اینجا اطلاعاتی از شما دریافت نمی‌کنیم.'],['پوشش فعال · نمونه','گواهی شما آماده است','در این سناریو پوشش پس از تأیید موبایل آغاز شده است. در افزونه، شروع خودکار یا توسط مشتری را قانون محصول تعیین می‌کند.'],['تعویض انجام شد · نمونه','تحویل دستگاه جایگزین','کارشناس درخواست را تأیید می‌کند، سریال تازه را ثبت می‌کند و تحویل را تأیید می‌کند. سریال قبلی در تاریخچهٔ پرونده می‌ماند.']],
    offline:[
      ['خرید حضوری · نمونه','ثبت دو دستگاه با سریال جدا','فروشنده برای دو دستگاه یک فاکتور صادر کرده است. مشتری هر دو سریال را در فرم گروهی ثبت و موبایلش را تأیید می‌کند.'],
      ['پوشش فعال · نمونه','دستگاه اول ۱۸۰ روز و دستگاه دوم ۹۰ روز اعتبار دارد','کارشناس رسید را بررسی و ثبت هر دو دستگاه را تأیید کرده است. مشتری تاریخ پایان هر پوشش را جداگانه در حسابش می‌بیند.'],
      ['تعمیر انجام شد · نمونه','تحویل دستگاه اول به مشتری','کارشناس نتیجهٔ تعمیر و کد رهگیری برگشت را در پرونده ثبت کرده است. پوشش دستگاه دوم همچنان فعال است.']
    ],
    digital:[['سرویس شناسایی شد','پوشش خرید دیجیتال','برای این نمونه، گارانتی سرویس به سفارش و مالک متصل است. شناسه نمایشی جای کلید محرمانه لایسنس را نمی‌گیرد.'],['پوشش فعال · نمونه','شروع خودکار پس از تکمیل سفارش','پوشش دیجیتال با تکمیل سفارش آغاز می‌شود. گواهی از حساب مالک در دسترس است؛ این مسیر کلید نرم‌افزار صادر نمی‌کند.'],['درخواست پشتیبانی · نمونه','گفت‌وگو برای حل مشکل سرویس','شرح مشکل و پاسخ تیم خدمات در پرونده ثبت می‌شود. مسیر دیجیتال، ارسال فیزیکی کالا یا رهگیری پستی ندارد.']]
  };
  const english = {
    physical: [
      ['Product identified','Verify ownership','The customer verifies their mobile number and, when required, the private code on the warranty card.'],
      ['Coverage active','Certificate ready','Coverage starts after verification in this example. The product policy can also start it automatically.'],
      ['Replacement delivered','Follow the replacement','Support approves the request, records the new serial and confirms delivery. The original serial remains in the case history.']
    ],
    offline: [
      ['In-store purchase','Register two devices','The customer enters both serials from the same receipt and verifies their mobile number.'],
      ['Coverage active','180 days left on one device, 90 on the other','Staff approve the receipt. Each device has its own expiry date in the customer account.'],
      ['Repair complete','First device delivered','The technician records the repair and return tracking number. The second device keeps its coverage.']
    ],
    digital: [
      ['Service identified','Digital purchase coverage','The warranty belongs to the order and its owner. The sample ID is separate from the private licence key.'],
      ['Coverage active','Coverage starts when the order is completed','The owner can access the certificate in their account. This workflow does not issue software keys.'],
      ['Support requested','Resolve the service issue','The customer reports an error and support replies in the case. Digital cases have no physical shipment.']
    ]
  };
  const demo = document.querySelector('#experience');
  let language = 'fa';
  const labels = [
    ['.eyebrow','A preview with sample data'], ['h2','What happens after purchase?'],
    ['.section-head > p','Choose a product to follow its journey. This demo sends no messages or requests.'],
    ['[data-kind=physical]','Physical product'], ['[data-kind=offline]','In-store purchase'], ['[data-kind=digital]','Digital service'],
    ['[data-step="0"] h3','Identify the product'], ['[data-step="0"] p','Each unit has its own serial number and terms.'],
    ['[data-step="1"] h3','Start coverage'], ['[data-step="1"] p','Coverage follows the purchased policy and ownership checks.'],
    ['[data-step="2"] h3','Track service'], ['[data-step="2"] p','Read the issue, staff reply and latest status in one case.'],
    ['.window-top span','Customer account · simulation'], ['.micro','Sample data, independent of the store and SMS provider.']
  ].map(([selector,en]) => { const node=demo.querySelector(selector); return {node,en,fa:node.innerHTML}; });
  const switcher = demo.querySelector('#demo-languages');
  switcher.hidden = false;
  switcher.addEventListener('click', event => {
    const button=event.target.closest('[data-language]');
    if (!button) return;
    language=button.dataset.language;
    demo.lang=language;
    demo.dir=language==='en'?'ltr':'rtl';
    for (const label of labels) {
      if(language==='en') label.node.textContent=label.en;
      else label.node.innerHTML=label.fa;
    }
    demo.querySelector('[aria-label][role=group]').setAttribute('aria-label',language==='en'?'Sample product type':'نوع محصول نمونه');
    demo.querySelectorAll('[data-step] b').forEach((node,i)=>node.textContent=new Intl.NumberFormat(language,{minimumIntegerDigits:2}).format(i+1));
    switcher.querySelectorAll('button').forEach(node=>node.setAttribute('aria-pressed',String(node===button)));
    render();
  });
  const render=()=>{
    const en=language==='en';
    const data=(en?english:copy)[kind][step];
    document.querySelector('#demo-badge').textContent=data[0];document.querySelector('#demo-heading').textContent=data[1];document.querySelector('#demo-description').textContent=data[2];
    document.querySelector('#demo-title').textContent=en?{physical:'Aban 14 laptop',offline:'Two devices · in-store purchase',digital:'Digital service plan'}[kind]:{physical:'لپ‌تاپ آبان ۱۴ · مدل نمونه', offline:'دو دستگاه · خرید حضوری', digital:'سرویس دیجیتال · طرح نمونه'}[kind];
    document.querySelector('#demo-icon').src=`assets/icons/${kind==='digital'?'document':'box'}.svg`;
    document.querySelector('#demo-serial').textContent={physical:'DEMO-PHYSICAL-001', offline:'DEMO-101 / DEMO-102', digital:'DEMO-SERVICE-001'}[kind];
    document.querySelector('#demo-progress-label').textContent=en?`Step ${step+1} of 3`:`مرحلهٔ ${['۱','۲','۳'][step]} از ۳`;
    document.querySelector('#demo-progress-bar').style.width=`${(step+1)/3*100}%`;
    document.querySelector('#demo-next').textContent=en?['Next: start coverage →','Next: track service →','Restart demo ↻'][step]:['مرحلهٔ بعد: شروع پوشش ←','مرحلهٔ بعد: پیگیری خدمات ←','شروع دوبارهٔ نمونه ↻'][step];
    document.querySelectorAll('[data-step]').forEach(li=>{if(Number(li.dataset.step)===step)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');});
  };
  document.querySelectorAll('[data-kind]').forEach(button=>button.addEventListener('click',()=>{kind=button.dataset.kind;step=0;document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();}));
  document.querySelector('#demo-next').addEventListener('click',()=>{step=(step+1)%3;render();});
  document.querySelector('#copy-code').addEventListener('click',async()=>{
    const status=document.querySelector('#copy-status');
    try{await navigator.clipboard.writeText('[garantio_lookup]');status.textContent='شورتکد کپی شد.';}
    catch{status.textContent='کپی خودکار در این مرورگر مجاز نیست؛ کد بالا را انتخاب و کپی کنید.';const range=document.createRange();range.selectNodeContents(document.querySelector('.code-box code'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);}
  });
})();
(() => {
  const preview=document.querySelector('#appearance-preview');
  let colorName='سبز';
  const update=()=>{
    const radius=document.querySelector('#appearance-radius');const spacing=document.querySelector('#appearance-spacing');
    preview.style.setProperty('--demo-radius',radius.value+'px');preview.style.setProperty('--demo-spacing',spacing.value+'px');
    document.querySelector('#appearance-status').textContent=`${colorName} · گوشهٔ ${Number(radius.value).toLocaleString('fa-IR')} پیکسلی · فاصلهٔ ${spacing.value==='14'?'فشرده':'راحت'}`;
  };
  document.querySelectorAll('[data-color]').forEach(button=>button.addEventListener('click',()=>{
    preview.style.setProperty('--demo-color',button.dataset.color);colorName=button.getAttribute('aria-label');
    document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));update();
  }));
  document.querySelectorAll('.appearance-controls select').forEach(select=>select.addEventListener('change',update));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(!motion.matches && 'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('reveal');observer.unobserve(entry.target);}}),{threshold:.12});document.querySelectorAll('.section-head,.audience-grid article,.signature-card,.case,.toolbox,.renew,.setup-grid article').forEach(el=>observer.observe(el));}
  document.querySelectorAll('[data-kind],#demo-next').forEach(button=>button.addEventListener('click',()=>{if(motion.matches)return;const box=document.querySelector('.demo-detail');box.classList.remove('changed');requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.add('changed')));}));
})();

(() => {
  const formatDate = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Tehran'
  });
  const shiftedDate = days => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + days);
    return formatDate.format(date);
  };
  const samples = {
    active: ['✓ فعال', 'لپ‌تاپ آبان ۱۴', -185, 180, 'برای دیدن گواهی یا ثبت درخواست خدمات، از حساب کاربری فروشگاه استفاده کن.'],
    expired: ['◷ منقضی', 'لپ‌تاپ آبان ۱۴', -395, -30, 'برای اطلاع از امکان تمدید یا خدمات خارج از پوشش، با فروشگاه تماس بگیر.'],
    missing: ['! بدون نتیجه', 'اطلاعات واردشده مطابقت ندارد.', null, null, 'سریال ثبت‌شده یا کد گارانتی را از روی کارت بررسی کن. در استعلام واقعی از موبایل ثبت‌شدهٔ مالک استفاده کن.']
  };
  const result = document.querySelector('#lookup-result');
  const dates = result.querySelector('#lookup-dates');
  const end = result.querySelector('[data-sample-expiry]');
  const choices = document.querySelector('#lookup-options');
  const buttons = [...choices.querySelectorAll('button')];

  function showLookup(button) {
    const state = button.dataset.lookup;
    const [label, product, start, expiry, next] = samples[state];
    buttons.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    result.dataset.state = state;
    result.querySelector('#lookup-status').textContent = label;
    result.querySelector('#lookup-product').textContent = product;
    result.querySelector('#lookup-serial').textContent = button.querySelector('bdi').textContent;
    dates.hidden = expiry === null;
    if (!dates.hidden) {
      result.querySelector('#lookup-start').textContent = shiftedDate(start);
      end.textContent = shiftedDate(expiry);
    }
    result.querySelector('#lookup-next').textContent = next;
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    showLookup(button);
    result.classList.remove('lookup-changed');
    void result.offsetWidth;
    result.classList.add('lookup-changed');
  }));
  showLookup(buttons[0]);
  document.querySelector('.scene-answer time').textContent = end.textContent;
  choices.hidden = false;
})();

(() => {
  const scene = document.querySelector('#warranty-scene');
  const replay = document.querySelector('#scene-replay');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function playScene() {
    if (motion.matches) return;
    scene.classList.remove('scene-playing');
    void scene.offsetWidth;
    scene.classList.add('scene-playing');
  }
  replay.addEventListener('click', playScene);
  function updateMotion() {
    replay.hidden = motion.matches;
    if (motion.matches) scene.classList.remove('scene-playing');
  }
  motion.addEventListener('change', updateMotion);
  updateMotion();

  if (!motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      playScene();
    }, {threshold: 0.4});
    observer.observe(scene);
  }
})();

(() => {
  const selector = document.querySelector('#form-kind');
  const preview = document.querySelector('#appearance-preview');
  const fields = preview.querySelector('.sample-fields');
  const submit = fields.querySelector('.sample-submit');
  const mobile = ['موبایل مالک', '09•• ••• ••••'];
  const code = ['کد گارانتی یا سریال ثبت‌شده', 'DEMO-PHYSICAL-001'];
  const registration = [mobile, ['نام خریدار', 'خریدار نمونه'], ['سریال دستگاه', 'DEMO-PHYSICAL-001']];
  const forms = {
    authenticity: [[['کد اصالت یا سریال کالا', code[1]]], 'استعلام اصالت کالا'],
    service: [[['نوع درخواست','تعمیر'], ['شرح مشکل','لپ‌تاپ شارژ نمی‌شود.'], ['پیوست اختیاری','تصویر کالا']], 'ثبت درخواست خدمات'],
    lookup: [[code, mobile], 'استعلام و بررسی گارانتی'],
    register: [[...registration, ['نام محصول', 'لپ‌تاپ آبان ۱۴'], ['محل خرید', 'فروش حضوری']], 'تأیید موبایل و ادامهٔ ثبت'],
    bulk: [[...registration, ['سریال دستگاه دوم', 'DEMO-PHYSICAL-002'], ['سریال دستگاه سوم', 'DEMO-PHYSICAL-003']], 'تأیید موبایل و ادامهٔ ثبت گروهی'],
    activate: [[mobile, code], 'دریافت رمز یک‌بارمصرف']
  };
  const outcome = preview.querySelector('.preview-outcome');
  const outcomes = {
    authenticity: '✓ اصالت کالا تأیید شد. لپ‌تاپ آبان ۱۴. در فروشگاه تصویر و توضیح منتشرشدهٔ کالا هم نمایش داده می‌شود.',
    lookup: '✓ پوشش فعال است. پایان اعتبار ' + document.querySelector('.scene-answer time').textContent,
    register: 'سریال جدید برای بررسی مدیر ثبت شد.',
    bulk: 'ردیف اول ثبت شد. ردیف دوم در انتظار بررسی است. سریال ردیف سوم تکراری است.',
    activate: '✓ گارانتی فعال شد. گواهی را در حساب کاربری ببین.',
    service: 'درخواست تعمیر برای بررسی ثبت شد. پاسخ کارشناس را در حساب مشتری دنبال کن.'
  };
  let stage;
  submit.disabled = false;
  submit.addEventListener('click', () => {
    if (selector.value==='service' && stage!=='done') {
      const timeline=[
        ['درخواست تعمیر نمونه ثبت شد. کارشناس دریافت دستگاه را تأیید کرده است.','مشاهدهٔ رهگیری رفت'],
        ['ارسال مشتری · کد نمونه IN-204 · دریافت در مرکز خدمات','مشاهدهٔ پاسخ کارشناس'],
        ['کارشناس تعویض را تأیید کرد. دستگاه جایگزین با حفظ پایان اعتبار قبلی آماده شد.','مشاهدهٔ رهگیری برگشت'],
        ['ارسال فروشگاه · کد نمونه OUT-305 · تحویل به مشتری و بسته شدن پرونده','شروع دوباره ↻']
      ];
      const pos=stage==='start'?0:Number(stage);
      outcome.textContent=timeline[pos][0];submit.textContent=timeline[pos][1];
      stage=pos===timeline.length-1?'done':pos+1;
      return;
    }
    if (stage === 'done') return renderForm();
    if (stage === 'start' && ['activate','register','bulk'].includes(selector.value)) {
      stage = 'otp';
      outcome.textContent = 'رمز شش‌رقمی نمونه ۱۲۳۴۵۶';
      submit.textContent = 'تأیید رمز نمونه';
    } else {
      stage = 'done';
      outcome.textContent = outcomes[selector.value];
      submit.textContent = 'شروع دوباره ↻';
    }
  });
  function renderForm() {
    stage = 'start';
    outcome.textContent = '';
    const [rows, action] = forms[selector.value];
    preview.querySelector('h3').textContent = selector.selectedOptions[0].textContent;
    fields.replaceChildren();
    for (const [label, value] of rows) {
      const row = document.createElement('div');
      const title = document.createElement('span');
      title.textContent = label;
      const sample = document.createElement('div');
      sample.className = 'sample-input';
      sample.dir = 'auto';
      sample.textContent = value;
      row.append(title, sample);
      fields.append(row);
    }
    submit.textContent = action;
    fields.append(submit);
  }
  selector.parentElement.hidden = false;
  selector.addEventListener('change', renderForm);
  renderForm();
})();

(() => {
  const image = document.querySelector('#print-sheet');
  const button = document.querySelector('#play-print');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function sync() {
    button.hidden = motion.matches;
    if (motion.matches) image.src = 'assets/print-sheet.webp';
  }
  sync();
  motion.addEventListener('change', sync);
  button.addEventListener('click', () => {
    image.src = 'assets/print-sheet.gif';
  });
  if ('IntersectionObserver' in window && !motion.matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!motion.matches) button.click();
    }, {threshold: .6});
    observer.observe(image);
  }
})();

const planFields = document.querySelector('.plan-fields');
planFields.hidden = false;
planFields.addEventListener('change', ({target}) => {
  const view = document.getElementById(target.id + '-view');
  view.textContent = target.value;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    view.animate([{opacity:0, transform:'translateY(5px)'}, {opacity:1, transform:'none'}], 320);
});

(() => {
  document.querySelector('#offline-example').addEventListener('click', () => {
    document.querySelector('[data-kind="offline"]').click();
  });
  const picker = document.querySelector('.journey-picker');
  const scene = document.querySelector('#warranty-scene');
  const description = document.querySelector('.hero-copy .lead');
  const action = document.querySelector('.hero-copy .primary');
  const caption = scene.querySelector('.scene-footer span');
  const status = scene.querySelector('.journey-status');
  const title = document.querySelector('.hero-copy h1 span');
  const emphasis = document.querySelector('.hero-copy h1 em');
  const journeys = {
    home: {
      headline: [title.textContent, emphasis.textContent],
      text: description.textContent,
      label: action.textContent,
      target: action.hash,
      caption: caption.textContent,
    },
    issue: {
      headline: ['برای هر کالا،', 'یک کد گارانتی'],
      text: 'شرایط هر کالا را یک‌بار تعیین کن تا برای هر واحد سفارش واجد شرایط، کد جداگانه صادر شود. طرح کارت و گواهی را هم خودت انتخاب کن.',
      label: 'یک گارانتی بساز ←',
      target: '#builder',
      caption: 'نمونهٔ صدور',
      result: 'لپ‌تاپ و ماوس در یک سفارش، ۲ کد گارانتی',
    },
    service: {
      headline: ['هر درخواست،', 'یک پرونده روشن'],
      text: 'مشتری از حسابش درخواست تعمیر یا تعویض می‌فرستد. تو سابقهٔ همان دستگاه را می‌بینی و پاسخ را در پرونده ثبت می‌کنی.',
      label: 'مشاهدهٔ پرونده نمونه ←',
      target: '#services',
      caption: 'نمونهٔ خدمات',
      result: 'درخواست تعمیر لپ‌تاپ در حال بررسی است',
    },
  };
  picker.hidden = false;
  picker.addEventListener('click', event => {
    const button = event.target.closest('[data-journey]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    const key = button.dataset.journey;
    const journey = journeys[key];
    for (const option of picker.children) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    scene.dataset.journey = key;
    scene.querySelector('.scene-mascot').src = key === 'home' ? 'assets/notebook.svg' : 'assets/journey-' + key + '.webp';
    scene.querySelector('.scene-result').hidden = key !== 'home';
    status.hidden = key === 'home';
    status.textContent = journey.result || '';
    caption.textContent = journey.caption;
    [title.textContent, emphasis.textContent] = journey.headline;
    description.textContent = journey.text;
    action.href = journey.target;
    action.textContent = journey.label;
    scene.classList.remove('scene-playing');
  });
})();

(() => {
  const tour = document.querySelector('#tour-dialog');
  if (!tour.showModal) return;
  const trigger = document.querySelector('.hero a[href="#tour"]');
  const player = document.querySelector('.walkthrough video');
  const heading = document.querySelector('#tour');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    tour.append(player);
    tour.showModal();
    player.play().catch(() => player.focus());
  });
  tour.querySelector('button').addEventListener('click', () => tour.close());
  tour.addEventListener('close', () => {
    player.pause();
    heading.after(player);
    trigger.focus({preventScroll: true});
  });
})();

(() => {
  const picker = document.querySelector('.screen-picker');
  if (!picker) return;
  const shots = [...document.querySelectorAll('#panel .panel-shot')];
  function select(index) {
    shots.forEach((shot, i) => {
      shot.hidden = i !== index;
      picker.children[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  shots.forEach((shot, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = shot.querySelector('.window-top').textContent;
    button.onclick = () => select(i);
    picker.append(button);
  });
  picker.nextElementSibling.classList.add('selectable');
  select(0);
})();

(() => {
  const extra = document.querySelector('#extra');
  function price() {
    document.querySelector('#sum').textContent = extra.checked
      ? '۴۱٬۹۰۰٬۰۰۰ تومان · دو گارانتی' : '۴۱٬۰۰۰٬۰۰۰ تومان · فقط گارانتی ماوس';
  }
  extra.onchange = price;
  price();
  const chapters = document.querySelector('.chapters');
  chapters.hidden = false;
  const film = document.querySelector('.film video');
  chapters.querySelectorAll('button').forEach(button => button.onclick = () => {
    film.currentTime = Number(button.dataset.time);
    film.play().catch(() => film.focus());
  });
  const finder = document.querySelector('.finder');
  finder.hidden = false;
  const cards = [...document.querySelectorAll('.feature-grid .feature')];
  const clean = text => text.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]/g,'').toLowerCase();
  const input = finder.querySelector('input');
  input.oninput = () => {
    const query = clean(input.value);
    let count = 0;
    for (const card of cards) {
      card.hidden = !clean(card.textContent).includes(query);
      if (!card.hidden) count++;
    }
    finder.querySelector('output').textContent = count ? count.toLocaleString('fa')+' قابلیت' : 'چیزی پیدا نشد. عبارت کوتاه‌تری بنویس.';
  };
  input.oninput();
})();
