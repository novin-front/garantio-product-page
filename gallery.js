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
  document.querySelectorAll('.visual').forEach(el => observer.observe(el));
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
