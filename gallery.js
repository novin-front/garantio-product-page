const addon = document.querySelector('#addon');
function total() {
  document.querySelector('.receipt output').textContent = addon.checked
    ? '۴۱٬۹۰۰٬۰۰۰ تومان · دو گارانتی' : '۴۱٬۰۰۰٬۰۰۰ تومان · فقط ماوس';
}
addon.onchange = total;
total();

for (const group of document.querySelectorAll('.options,.chapters')) {
  group.hidden = false;
  const visual = group.closest('.visual');
  for (const button of group.querySelectorAll('button')) {
    button.onclick = () => {
      if (button.dataset.time) {
        const video = document.querySelector('video');
        video.currentTime = Number(button.dataset.time);
        video.play().catch(() => video.focus());
        return;
      }
      group.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed',String(item===button)));
      if (button.dataset.status) {
        visual.querySelector('output').textContent = button.dataset.status;
      } else {
        const link = visual.querySelector('.zoom');
        link.href = 'assets/'+button.dataset.src+'.webp';
        const img = link.querySelector('img');
        img.src = link.href;
        img.alt = button.textContent;
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
          img.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],350);
      }
    };
  }
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if(entry.isIntersecting) {
      entry.target.classList.add('arrive');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.visual,.play').forEach(el => observer.observe(el));
}

const search = document.querySelector('#findTool');
const results = document.querySelector('#found');
const normalizeFa = text => text.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]/g,'').toLowerCase();
const tools = Array.from(document.querySelectorAll('.topic dl div'), (row,index) => {
  row.id = 'tool-' + (index + 1);
  return {id:row.id,title:row.querySelector('dt').textContent,body:normalizeFa(row.textContent)};
});
search.parentElement.hidden = false;
search.oninput = () => {
  const term = normalizeFa(search.value);
  results.replaceChildren();
  results.hidden = !term;
  if (!term) return;
  for (const tool of tools.filter(item => item.body.includes(term))) {
    const link = document.createElement('a');
    link.href = '#' + tool.id;
    link.textContent = tool.title;
    results.append(link);
  }
  if (!results.childElementCount) results.textContent = 'نتیجه‌ای پیدا نشد. یک کلمهٔ کوتاه‌تر بنویس.';
};

const fa = n => n.toLocaleString('fa');
const examples = {
  sale: n => 'لپ‌تاپ آبان ۱۴ · '+fa(n)+' ماه از زمان فعال‌سازی، با پوشش خرابی مدار شارژ',
  store: n => fa(n)+' کد مستقل برای رسید ۲۴۸۶ · '+Array.from({length:n},(_,i)=>'AB-'+(101+i)).join(' ، '),
  renew: n => 'پایان فعلی ۱۴۰۵/۰۱/۱۵ ← پایان جدید '+fa(1405+Math.floor(n/12))+'/'+fa(n%12+1)+'/۱۵ · '+fa(n)+' ماه تمدید',
  verify: ['لپ‌تاپ آبان · فعال، ۹ ماه باقی مانده','ماوس بی‌سیم · فعال، ۳ ماه باقی مانده','کد پیدا نشد. حروف و اعداد را دوباره بررسی کن.'],
  account: ['لپ‌تاپ · پروندهٔ ۳۱۹، برد شارژ تعویض شد. هزینهٔ مشتری صفر تومان.','ماوس · پوشش رایگان، بدون درخواست تعمیر'],
  print: n => fa(n)+' کارت · '+fa(Math.ceil(n/8))+' برگهٔ A4 دورو · '+fa((8-n%8)%8)+' جای خالی در برگهٔ آخر',
  assist: ['پیش‌نویس نمونه: لطفاً بگویید با شارژر دیگر هم همین مشکل را دارید؟','پیش‌نویس نمونه: طبق شرایط نمونه، آسیب مایعات پوشش ندارد. دستگاه باید بررسی شود.','پیش‌نویس نمونه: مشکل از چه زمانی شروع شد؟ لطفاً عکس دستگاه را بفرستید.'],
  repair: n => fa(n)+' برد مصرف شد · '+(n===8?'موجودی تمام شد':fa(8-n)+' برد در انبار باقی ماند'),
  returns: ['لپ‌تاپ و ماوس هر دو پوشش دارند.','ماوس مرجوع شد. گارانتی لپ‌تاپ همچنان فعال است.','لپ‌تاپ مرجوع شد. گارانتی رایگان ماوس باقی می‌ماند.'],
  team: ['درخواست تعمیر در صف بدون مسئول است.','پرونده به صف نیلوفر رفت · منتظر بررسی','پرونده به صف امیر رفت · منتظر بررسی'],
  reports: n => fa(n)+' مراجعه از ۵۰۰ دستگاه · '+fa(n*2)+' مورد در هر هزار دستگاه',
  health: ['نمونهٔ سالم · گواهی و پیوست خارج از پوشهٔ عمومی هستند.','نیاز به بررسی · صف زمان‌بندی متوقف است. اجرای کارهای زمان‌بندی‌شده را بررسی کن.','سفارش ۲۴۸۶ · پس از رفع خطا، صدور را از پنل دوباره پیگیری کن.']
};
for (const sim of document.querySelectorAll('.sim')) {
  const section = sim.closest('.topic');
  const example = examples[section.id];
  const control = sim.querySelector('input,select');
  const meter = sim.querySelector('.meter');
  const result = sim.querySelector('output');
  const range = control.type==='range';
  const size = ['print','repair'].includes(section.id)?8:section.id==='store'?5:0;
  if (size) {
    meter.classList.add('units');
    for(let i=0;i<size;i++) meter.append(document.createElement('i'));
  }
  function update() {
    const n = range?Number(control.value):control.selectedIndex;
    result.textContent = range?example(n):example[n];
    const filled = section.id==='repair'?8-n:size && n ? (n-1)%size+1 : 0;
    Array.from(meter.children).forEach((el,i)=>el.classList.toggle('filled',i<filled));
    meter.style.setProperty('--level',range?n/control.max:(n+1)/example.length);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !range)
      result.animate([{transform:'translateY(5px)',opacity:.5},{transform:'none',opacity:1}],250);
  }
  sim.hidden=false;
  control.oninput=update;
  update();
}
const light = document.querySelector('#light');
light.querySelector('button').onclick=()=>light.close();
for (const link of document.querySelectorAll('.enlarge,.zoom')) {
  link.onclick = event => {
    if (!light.showModal || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const image=light.querySelector('img');
    image.src=link.href;
    image.alt=link.querySelector('img').alt;
    light.showModal();
  };
}
results.addEventListener('click', event => {
  const id = event.target.closest('a')?.hash.slice(1);
  const extra = id && document.getElementById(id)?.querySelector('details');
  if (extra) extra.open = true;
});

// The last print sheet follows the sample quantity and selected design.
const printTopic=document.querySelector('#print');
const sheet=document.createElement('div');
sheet.className='sheetDemo';
sheet.innerHTML='<strong>چیدمان برگهٔ آخر</strong><span></span><section></section><p>برای هر دستگاه یک کارت جدا چاپ می‌شود. کارت‌ها را روی هر دو طرف همان برگه چاپ کن.</p>';
printTopic.querySelector('dl').after(sheet);
const countControl=printTopic.querySelector('input');
function updateSheet(){
  const count=Number(countControl.value);
  const number=Math.ceil(count/8);
  sheet.querySelector('span').textContent='برگهٔ '+fa(number)+' از '+fa(number);
  const grid=sheet.querySelector('section');
  grid.replaceChildren();
  for(let i=1;i<=8;i++){
    const slot=document.createElement('b');
    const serial=(number-1)*8+i;
    if(serial<=count){
      slot.textContent='G-'+String(serial).padStart(4,'0');
      slot.style.backgroundImage='url(assets/card-'+(sheet.dataset.style||'emerald')+'-preview.webp)';
    }
    grid.append(slot);
  }
}
countControl.addEventListener('input',updateSheet);
window.addEventListener('cardstyle',event=>{sheet.dataset.style=event.detail;updateSheet();});
updateSheet();
