// Lightbox
const figures = [...document.querySelectorAll('#gallery figure')];
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCap = document.getElementById('lb-cap');
let idx = 0, touchX = 0;

function show(i) {
  idx = (i + figures.length) % figures.length;
  const img = figures[idx].querySelector('img');
  const cap = figures[idx].querySelector('figcaption');
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  lbCap.textContent = cap ? cap.textContent : '';
  if (!lb.open) lb.showModal();
}

figures.forEach((fig, i) => fig.addEventListener('click', () => show(i)));
document.getElementById('lb-close').onclick = () => lb.close();
document.getElementById('lb-prev').onclick = () => show(idx - 1);
document.getElementById('lb-next').onclick = () => show(idx + 1);

document.getElementById('lb-stage').addEventListener('click', (e) => {
  if (e.target.id === 'lb-stage') lb.close();
});

window.addEventListener('keydown', (e) => {
  if (!lb.open) return;
  if (e.key === 'ArrowRight') show(idx + 1);
  if (e.key === 'ArrowLeft') show(idx - 1);
});

lb.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].screenX; }, { passive: true });
lb.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].screenX - touchX;
  if (dx > 45) show(idx - 1);
  if (dx < -45) show(idx + 1);
});

// Contact Form (Web3Forms)
const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  status.textContent = 'Sending...';
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const data = await res.json();
    if (data.success) {
      status.textContent = 'Message sent — thank you.';
      form.reset();
    } else {
      status.textContent = 'Something went wrong. Please try again.';
    }
  } catch {
    status.textContent = 'Network error. Please try again.';
  } finally {
    btn.disabled = false;
  }
});
