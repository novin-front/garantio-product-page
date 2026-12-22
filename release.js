{
  const demo = document.querySelector('#gt5-demo');
  const parts = [...demo.querySelectorAll('[data-quota]')];
  const toggle = demo.querySelector('#gt5-toggle');
  const digits = new Intl.NumberFormat('fa-IR');
  function render(selected, closed) {
    for (const part of parts) {
      const active = selected === part;
      const limit = Number(part.dataset.quota);
      const left = limit - Number(active && closed);
      part.disabled = closed;
      part.setAttribute('aria-pressed', String(active));
      part.querySelector('span').textContent = digits.format(left) + ' از ' + digits.format(limit) + ' نوبت';
      part.style.setProperty('--remaining', (left / limit * 100) + '%');
    }
    const name = selected.querySelector('strong').textContent;
    demo.querySelector('[role=status]').textContent = closed
      ? 'پرونده بسته شد. یک نوبت از سهمیهٔ ' + name + ' کم شد.'
      : 'پرونده باز است. با بستن آن یک نوبت از سهمیهٔ ' + name + ' کم می‌شود.';
    toggle.textContent = closed ? 'بازگشایی و بازگرداندن سهمیه' : 'بستن پروندهٔ نمونه ←';
    toggle.onclick = () => render(selected, !closed);
  }
  parts.forEach(part => part.onclick = () => render(part, false));
  render(parts[0], false);
  demo.hidden = false;
}
