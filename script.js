// Project Album Lightbox
const figures = [...document.querySelectorAll('#gallery figure')];
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCap = document.getElementById('lb-cap');
const prevBtn = document.getElementById('lb-prev');
const nextBtn = document.getElementById('lb-next');

let album = [];
let idx = 0;
let touchX = 0;
let touchY = 0;
let isMultiTouch = false;

function show(i) {
  if (!album.length) return;
  idx = (i + album.length) % album.length;
  const item = album[idx];
  lbImg.src = item.src;
  lbImg.alt = item.cap || '';
  lbCap.textContent = item.cap || '';

  const single = album.length <= 1;
  prevBtn.hidden = single;
  nextBtn.hidden = single;

  if (!single) {
    const next = new Image();
    next.src = album[(idx + 1) % album.length].src;
  }

  if (!lb.open) lb.showModal();
}

figures.forEach((fig) => {
  fig.addEventListener('click', () => {
    try {
      album = JSON.parse(fig.dataset.album || '[]');
    } catch {
      album = [];
    }
    if (!album.length) {
      const img = fig.querySelector('img');
      const cap = fig.querySelector('figcaption');
      if (img) album = [{ src: img.src, cap: cap ? cap.textContent : img.alt }];
    }
    show(0);
  });
});

document.getElementById('lb-close').onclick = () => lb.close();
prevBtn.onclick = () => show(idx - 1);
nextBtn.onclick = () => show(idx + 1);

document.getElementById('lb-stage').addEventListener('click', (e) => {
  if (e.target.id === 'lb-stage') lb.close();
});

window.addEventListener('keydown', (e) => {
  if (!lb.open) return;
  if (e.key === 'ArrowRight' && album.length > 1) show(idx + 1);
  if (e.key === 'ArrowLeft' && album.length > 1) show(idx - 1);
});

lb.addEventListener('touchstart', (e) => {
  isMultiTouch = e.touches.length > 1;
  touchX = e.changedTouches[0].screenX;
  touchY = e.changedTouches[0].screenY;
}, { passive: true });

lb.addEventListener('touchmove', (e) => {
  if (e.touches.length > 1) isMultiTouch = true;
}, { passive: true });

lb.addEventListener('touchend', (e) => {
  if (isMultiTouch || album.length <= 1) return;
  const dx = e.changedTouches[0].screenX - touchX;
  const dy = e.changedTouches[0].screenY - touchY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    if (dx > 0) show(idx - 1);
    else show(idx + 1);
  }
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
