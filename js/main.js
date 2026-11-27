// === CURSOR ===
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.transform = `translate(${mx - 5}px, ${my - 5}px)`;
});
function animateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * .12;
    ring.style.transform = `translate(${rx - 18}px, ${ry - 18}px)`;
    requestAnimationFrame(animateRing);
}
animateRing();
document.querySelectorAll('a, button, .pillar-card, .location-tag').forEach(el => {
    el.addEventListener('mouseenter', () => {
        ring.style.width = '56px'; ring.style.height = '56px';
        ring.style.borderColor = 'rgba(106,76,147,0.6)';
    });
    el.addEventListener('mouseleave', () => {
        ring.style.width = '36px'; ring.style.height = '36px';
        ring.style.borderColor = 'rgba(127,191,159,0.5)';
    });
});

// === STARS ===
const canvas = document.getElementById('stars-canvas');
const ctx = canvas.getContext('2d');
let stars = [];
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
function createStars() {
    stars = [];
    for (let i = 0; i < 220; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 1.5 + 0.2,
            o: Math.random() * 0.7 + 0.1,
            s: Math.random() * 0.08 + 0.02,
            dir: Math.random() < 0.5 ? 1 : -1,
            t: Math.random() * Math.PI * 2,
        });
    }
}
function drawStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(s => {
        s.t += s.s * 0.015;
        const flicker = s.o + Math.sin(s.t) * 0.2;
        ctx.beginPath();
        ctx.arc(s.x, s.y + Math.sin(s.t * 0.3) * 0.4, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 230, ${Math.max(0.05, Math.min(0.9, flicker))})`;
        ctx.fill();
    });
    requestAnimationFrame(drawStars);
}
window.addEventListener('resize', () => { resizeCanvas(); createStars(); });
resizeCanvas(); createStars(); drawStars();

// === NAVBAR SCROLL ===
window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 50);
});

// === MODAL ===
const modal = document.getElementById('modal');
let autoTimer;
function openModal() {
    modal.classList.add('active');
    clearTimeout(autoTimer);
}
function closeModal() {
    modal.classList.remove('active');
}
document.getElementById('modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
autoTimer = setTimeout(openModal, 5000);

// === SCROLL REVEAL ===
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
    });
}, { threshold: 0.15 });
reveals.forEach(r => observer.observe(r));

// === THEME TOGGLE ===
const toggleBtn = document.getElementById('themeToggle');
let isDark = true;
toggleBtn.addEventListener('click', () => {
    isDark = !isDark;
    document.body.classList.toggle('light-theme', !isDark);
    toggleBtn.textContent = isDark ? '🌙' : '☀️';
});

// === LEAFLET MAP ===
const map = L.map('leaflet-map', { zoomControl: false }).setView([50.1109, 8.6821], 15);
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap contributors © CARTO',
    subdomains: 'abcd',
    maxZoom: 19
}).addTo(map);
L.control.zoom({ position: 'topright' }).addTo(map);
const customIcon = L.divIcon({
    html: `<div style="
    width:36px;height:36px;
    background:linear-gradient(135deg,#6a4c93,#7fbf9f);
    border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    box-shadow:0 4px 20px rgba(106,76,147,0.6);
    display:flex;align-items:center;justify-content:center;
  "><span style="transform:rotate(45deg);font-size:14px;">🧘</span></div>`,
    className: '',
    iconSize: [36, 36],
    iconAnchor: [18, 36],
});
L.marker([50.1109, 8.6821], { icon: customIcon })
    .addTo(map)
    .bindPopup('<strong style="font-family:Jost,sans-serif;color:#1f3d2b;">Yoga Raum Viveka</strong><br>Friedensstraße 12, Frankfurt');
