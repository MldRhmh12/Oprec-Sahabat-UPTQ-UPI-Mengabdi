// ============================================================
//  script.js  –  Sahabat UPTQ UPI Mengabdi
// ============================================================

let allMembers = [];
let pendingResult = null;
let envelopeOpened = false;

// ──────────────────────────────────────────────
// 1. Load data
// ──────────────────────────────────────────────
async function loadData() {
  try {
    const res = await fetch('data.json');
    const data = await res.json();
    allMembers = data.panitia;
    updateStats(data.event, allMembers);
  } catch (err) {
    console.error('Gagal memuat data.json:', err);
  }
}

// ──────────────────────────────────────────────
// 2. Stats counter
// ──────────────────────────────────────────────
function updateStats(event, members) {
  const divisi = [...new Set(members.map(m => m.divisi))];
  const koord = members.filter(m => m.jabatan.toLowerCase().startsWith('koordinator'));
  animateCounter('#count-total', members.length);
  animateCounter('#count-divisi', divisi.length);
  animateCounter('#count-koord', koord.length);
  animateCounter('#count-anggota', members.length - koord.length);
}

function animateCounter(sel, target) {
  const el = document.querySelector(sel);
  if (!el) return;
  let val = 0;
  const step = Math.ceil(target / (1400 / 16));
  const timer = setInterval(() => {
    val = Math.min(val + step, target);
    el.textContent = val;
    if (val >= target) clearInterval(timer);
  }, 16);
}

// ──────────────────────────────────────────────
// 3. Check NIM → Loading → Envelope
// ──────────────────────────────────────────────
function checkNIM() {
  const input = document.getElementById('nim-input');
  const nim = input.value.trim();

  if (!nim) {
    input.classList.add('shake-error');
    input.style.borderColor = 'rgba(220,53,69,0.45)';
    setTimeout(() => {
      input.style.borderColor = '';
      input.classList.remove('shake-error');
    }, 900);
    input.focus();
    return;
  }

  const found = allMembers.find(m => m.nim === nim);

  // Show loading with dynamic name
  showLoading(found ? found.nama : null);

  // Artificial delay for UX
  setTimeout(() => {
    pendingResult = found
      ? { type: 'success', data: found }
      : { type: 'error', nim };

    hideLoading();

    if (found) {
      showEnvelopeStage();
    } else {
      showResultModal(pendingResult);
    }
  }, 1800);
}

// ──────────────────────────────────────────────
// 4. Loading helpers
// ──────────────────────────────────────────────
function showLoading(nama) {
  const overlay = document.getElementById('loading-overlay');
  const titleEl = document.getElementById('loading-title');
  const subEl = document.getElementById('loading-sub');

  if (titleEl) {
    if (nama) {
      titleEl.innerHTML = `Ada pesan untuk <strong style="color: var(--green-deep); font-weight: 800;"><br>${escHtml(nama)}</strong>`;
    } else {
      titleEl.textContent = "Memeriksa data...";
    }
  }

  if (subEl) {
    subEl.textContent = "Harap tunggu sebentar";
  }

  overlay.style.display = 'flex';
  document.getElementById('check-btn').disabled = true;
}

function hideLoading() {
  const overlay = document.getElementById('loading-overlay');
  overlay.style.transition = 'opacity 0.38s';
  overlay.style.opacity = '0';
  setTimeout(() => {
    overlay.style.display = 'none';
    overlay.style.opacity = '';
    overlay.style.transition = '';
  }, 400);
  document.getElementById('check-btn').disabled = false;
}

// ──────────────────────────────────────────────
// 5. Show Envelope Stage
// ──────────────────────────────────────────────
function showEnvelopeStage() {
  envelopeOpened = false;

  const env = document.getElementById('big-envelope');
  const hint = document.getElementById('envelope-hint');
  env.classList.remove('opening', 'opened');
  hint.classList.remove('hidden');

  document.getElementById('step-input').style.display = 'none';
  const stage = document.getElementById('step-envelope');
  stage.style.display = 'block';

  setTimeout(() => {
    stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 120);
}

// ──────────────────────────────────────────────
// 6. Open Envelope → Certificate Modal
// ──────────────────────────────────────────────
function openEnvelope() {
  if (envelopeOpened) return;
  envelopeOpened = true;

  const env = document.getElementById('big-envelope');
  const hint = document.getElementById('envelope-hint');

  hint.classList.add('hidden');

  // Phase 1: flap starts opening
  env.classList.add('opening');

  // Phase 2: letter rises
  setTimeout(() => env.classList.add('opened'), 320);

  // Phase 3: modal + confetti burst
  setTimeout(() => {
    showResultModal(pendingResult);
    if (pendingResult?.type === 'success') {
      launchSideBurst();   // burst from left, right, bottom
    } else {
      launchSideBurst(true); // softer burst for error
    }
  }, 920);
}

// ──────────────────────────────────────────────
// 7. Result Modal (Certificate-style)
// ──────────────────────────────────────────────
function showResultModal(result) {
  const overlay = document.getElementById('result-modal-overlay');
  const modalInner = document.getElementById('modal-inner');

  overlay.style.display = 'flex';

  // Re-trigger animation
  const modal = document.getElementById('result-modal');
  modal.style.animation = 'none';
  void modal.offsetWidth;
  modal.style.animation = '';

  if (result?.type === 'success') {
    const f = result.data;
    modalInner.innerHTML = `
      <div class="cert-header">
        <img src="logo-uptq.png" alt="UPTQ" onerror="this.style.display='none'" />
        <div>
          <div class="cert-header-text">UPTQ UPI ★ Kabinet Al-Itqan</div>
        </div>
      </div>
      <div class="cert-org-line">Pengumuman Kelulusan</div>
      <div class="cert-sub-line">SAHABAT UPTQ UPI Mengabdi</div>
      <div class="cert-congrats">CONGRATS.</div>
      <p class="cert-intro">Dengan bangga kami menyampaikan bahwa:</p>
      <div class="cert-name-card">
        <span class="cert-name">✦ ${escHtml(f.nama)} ✦</span>
        <span class="cert-nim">${escHtml(f.nim)}</span>
      </div>
      <p class="cert-body-text">
        dinyatakan <span class="lolos-badge">LOLOS</span> dan diterima sebagai
        <strong>${escHtml(f.jabatan)}</strong> pada kegiatan
        SAHABAT UPTQ UPI Mengabdi 2026!
      </p>
      <div class="cert-footer">
        <span class="cert-star">⭐</span>
        <span class="cert-signed">— Panitia Oprec SAHABAT UPTQ UPI Mengabdi 2026</span>
      </div>`;
  } else {
    const nim = escHtml(result?.nim || '');
    modalInner.innerHTML = `
      <div class="cert-header">
        <img src="logo-uptq.png" alt="UPTQ" onerror="this.style.display='none'" />
        <div><div class="cert-header-text">UPTQ UPI ★ Portal Kelulusan</div></div>
      </div>
      <div class="cert-error-title">Maaf...</div>
      <p class="cert-error-text">
        NIM <strong>${nim}</strong> belum terdaftar.
      </p>
      <p class="cert-error-hint">
        Pastikan NIM yang Anda masukkan sudah benar, atau hubungi panitia Oprec SAHABAT UPTQ UPI Mengabdi 2026.
      </p>
      <div class="cert-footer" style="justify-content:center;">
        <span class="cert-signed">— Panitia Oprec SAHABAT UPTQ UPI Mengabdi 2026</span>
      </div>`;
  }
}

function closeModal() {
  const overlay = document.getElementById('result-modal-overlay');
  overlay.style.transition = 'opacity 0.3s';
  overlay.style.opacity = '0';
  setTimeout(() => {
    overlay.style.display = 'none';
    overlay.style.opacity = '';
    overlay.style.transition = '';

    // Jika pencarian NIM gagal, kosongkan dan fokuskan input agar pengguna bisa langsung mengetik ulang
    if (pendingResult && pendingResult.type === 'error') {
      const inp = document.getElementById('nim-input');
      if (inp) {
        inp.value = '';
        inp.focus();
      }
      pendingResult = null;
    }
  }, 320);
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ──────────────────────────────────────────────
// 8. Reset to input
// ──────────────────────────────────────────────
function resetToInput() {
  document.getElementById('step-envelope').style.display = 'none';
  document.getElementById('step-input').style.display = 'block';
  document.getElementById('nim-input').value = '';
  pendingResult = null;
  envelopeOpened = false;
  closeModal();
  setTimeout(() => {
    document.getElementById('step-input').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 100);
}

// ──────────────────────────────────────────────
// 9. CONFETTI – burst from LEFT, RIGHT & BOTTOM
// ──────────────────────────────────────────────
function launchSideBurst(soft = false) {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.display = 'block';

  const W = canvas.width;
  const H = canvas.height;
  const count = soft ? 90 : 160;
  const colors = ['#4caf7d', '#00c96b', '#d4920a', '#f4c431', '#2d7a4f', '#a8ddb5', '#ffffff', '#86efac', '#fde68a'];

  // ── Generate particles from THREE origins: left, right, bottom ──
  const particles = [];

  // Helper: spawn a burst from a given point with angle range
  function spawnBurst(ox, oy, angleMin, angleMax, n) {
    for (let i = 0; i < n; i++) {
      const angle = angleMin + Math.random() * (angleMax - angleMin);
      const speed = Math.random() * (soft ? 7 : 12) + (soft ? 3 : 5);
      particles.push({
        x: ox, y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * 5 + 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        rot: Math.random() * Math.PI * 2,
        rotV: (Math.random() - 0.5) * 0.25,
        shape: ['rect', 'circle', 'line'][Math.floor(Math.random() * 3)],
        w: Math.random() * 10 + 5,
        h: Math.random() * 6 + 3,
        gravity: Math.random() * 0.25 + 0.15,
        decay: Math.random() * 0.012 + 0.006,
      });
    }
  }

  const third = Math.floor(count / 3);
  const toRad = d => d * Math.PI / 180;

  // Left burst  → shoots right + up/down  (angles -60° to +60° = -π/3 to π/3)
  spawnBurst(0, H * 0.6, toRad(-70), toRad(70), third);

  // Right burst → shoots left + up/down  (angles 110° to 250°)
  spawnBurst(W, H * 0.6, toRad(110), toRad(250), third);

  // Bottom burst → shoots up (angles -140° to -40°)
  spawnBurst(W * 0.5, H, toRad(-145), toRad(-35), count - third * 2);

  let frame = 0;
  const maxFrames = soft ? 200 : 280;

  function draw() {
    ctx.clearRect(0, 0, W, H);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;    // gravity pulls down
      p.rot += p.rotV;
      p.alpha = Math.max(0, p.alpha - p.decay);

      if (p.alpha <= 0) continue;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'rect') {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-p.w / 2, 0);
        ctx.lineTo(p.w / 2, 0);
        ctx.stroke();
      }
      ctx.restore();
    }

    frame++;
    if (frame < maxFrames) {
      requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, W, H);
      canvas.style.display = 'none';
    }
  }

  draw();
}

// ──────────────────────────────────────────────
// 10. Particle background
// ──────────────────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const DOTS = 44;
  const dots = Array.from({ length: DOTS }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.3 + 0.4,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    alpha: Math.random() * 0.13 + 0.04,
  }));

  function drawDots() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dots.forEach(d => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
      if (d.y < 0 || d.y > canvas.height) d.vy *= -1;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(45,122,79,${d.alpha})`;
      ctx.fill();
    });
    for (let i = 0; i < DOTS; i++) {
      for (let j = i + 1; j < DOTS; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.strokeStyle = `rgba(45,122,79,${0.055 * (1 - dist / 110)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawDots);
  }
  drawDots();
}

// ──────────────────────────────────────────────
// 11. Scroll reveal
// ──────────────────────────────────────────────
function observeReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

// ──────────────────────────────────────────────
// 12. Navbar scroll
// ──────────────────────────────────────────────
function initNav() {
  const nav = document.querySelector('.nav');
  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

// ──────────────────────────────────────────────
// 13. Enter key on NIM input
// ──────────────────────────────────────────────
function initNIMInput() {
  const inp = document.getElementById('nim-input');
  if (!inp) return;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') checkNIM(); });
}

// ──────────────────────────────────────────────
// 14. Close modal on backdrop click
// ──────────────────────────────────────────────
function initModalBackdrop() {
  document.getElementById('result-modal-overlay')?.addEventListener('click', function (e) {
    if (e.target === this) closeModal();
  });
}

// ──────────────────────────────────────────────
// 15. Init
// ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNav();
  loadData();
  initNIMInput();
  initModalBackdrop();
  observeReveal();

  // Scroll Portal Kelulusan ke tengah viewport
  const ctaBtn = document.getElementById('cta-cek-nim');
  if (ctaBtn) {
    ctaBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById('step-input');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  window.checkNIM = checkNIM;
  window.openEnvelope = openEnvelope;
  window.resetToInput = resetToInput;
  window.closeModal = closeModal;
});
