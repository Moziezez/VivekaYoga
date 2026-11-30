// === CURSOR ===
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
// Ring-Bewegung:
//  - Waehrend die Maus sich bewegt: wie gehabt (Nachziehen + CSS-Transition)
//  - Maus steht still: CSS-Transition aus, Ring beschleunigt stetig ("Chirp")
//    von seiner sichtbaren Position aus bis er am Ziel ist - kein Abbremsen/Springen
const RING_K_FOLLOW = 0.18;  // Folgefaktor waehrend der Bewegung
const RING_ACCEL = 1.02;     // Geschwindigkeitszuwachs pro Frame ab der Wegmitte
const RING_CHIRP_FROM = 0.5; // ab welchem Restweg-Anteil beschleunigt wird (0.5 = Haelfte)
const RING_APPROACH_MIN = 0.01, RING_APPROACH_MAX = 0.12; // Annaeherungsrate erste Haelfte
let stopDist = 0, approachK = RING_APPROACH_MIN;
const MOVE_IDLE_MS = 120;    // ab dann gilt die Maus als stillstehend
const RING_TRANSITION_NO_MOVE = 'width 0.3s, height 0.3s, border-color 0.3s';
let lastMove = 0, chirping = false, ringSpeed = 0, lastFrame = performance.now();
let vx = 0, vy = 0; // zuletzt sichtbare Position (Mitte des Rings)
document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.transform = `translate(${mx - 5}px, ${my - 5}px)`;
    lastMove = performance.now();
});
function visibleRingCenter(half) {
    const m = new DOMMatrixReadOnly(getComputedStyle(ring).transform);
    return [m.m41 + half, m.m42 + half];
}
function animateRing(now) {
    const frames = Math.min((now - lastFrame) / 16.667, 4); // bildratenunabhaengig
    lastFrame = now;
    const half = ring.offsetWidth / 2;
    if (now - lastMove < MOVE_IDLE_MS) {
        // Maus bewegt sich: Verhalten wie vorher
        if (chirping) { chirping = false; rx = vx; ry = vy; ring.style.transition = ''; }
        rx += (mx - rx) * RING_K_FOLLOW;
        ry += (my - ry) * RING_K_FOLLOW;
        const [cx, cy] = visibleRingCenter(half);
        // sichtbare Geschwindigkeit, geglaettet gegen Frame-Schwankungen
        ringSpeed += (Math.hypot(cx - vx, cy - vy) / frames - ringSpeed) * 0.5;
        vx = cx; vy = cy;
        ring.style.transform = `translate(${rx - half}px, ${ry - half}px)`;
    } else {
        if (!chirping) {
            // von der aktuell sichtbaren Position aus uebernehmen
            [vx, vy] = visibleRingCenter(half);
            ring.style.transition = RING_TRANSITION_NO_MOVE;
            chirping = true;
            stopDist = Math.hypot(mx - vx, my - vy);
            // Annaeherungsrate so waehlen, dass die Geschwindigkeit nahtlos weiterlaeuft
            approachK = stopDist > 0.5
                ? Math.min(RING_APPROACH_MAX, Math.max(RING_APPROACH_MIN, ringSpeed / stopDist))
                : RING_APPROACH_MIN;
        }
        const dx = mx - vx, dy = my - vy;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.5) {
            if (dist > stopDist * RING_CHIRP_FROM) {
                // erste Haelfte: wie vorher langsam annaehern
                ringSpeed = dist * approachK;
            } else {
                // zweite Haelfte: gleichmaessig leicht schneller werden
                // nie langsamer als die bisherige Annaeherung -> kein Ruck am Uebergang
                ringSpeed = Math.max(ringSpeed * Math.pow(RING_ACCEL, frames), dist * approachK, 0.3);
            }
            const step = Math.min(dist, ringSpeed * frames);
            vx += dx / dist * step; vy += dy / dist * step;
        } else {
            vx = mx; vy = my; ringSpeed = 0;
        }
        rx = vx; ry = vy;
        ring.style.transform = `translate(${vx - half}px, ${vy - half}px)`;
    }
    requestAnimationFrame(animateRing);
}
requestAnimationFrame(animateRing);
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
// Automatisches Session-Popup vorerst deaktiviert – zum Aktivieren die nächste Zeile wieder einkommentieren:
// autoTimer = setTimeout(openModal, 5000);

// === PILLAR MODAL ===
// Inhalte der vier Säulen – hier können die Texte einfach angepasst werden.
const pillarInfo = {
    atmung: {
        emoji: '🌬️',
        tag: 'Pranayama',
        title: 'Atmung',
        text: 'Der Atem ist die Brücke zwischen Körper und Geist. Im Pranayama lernst du, deinen Atem bewusst zu lenken – er wird ruhiger, tiefer und gleichmäßiger. So sammelst du Energie (Prana) und beruhigst das Nervensystem.',
        points: [
            'Vollständige Yoga-Atmung in Bauch, Flanken und Brust',
            'Feueratmung (Kapalabhati) zur Reinigung und Aktivierung',
            'Wechselatmung (Anuloma Viloma) für Ausgleich und Klarheit',
            'Einfache Atemübungen für deinen Alltag'
        ],
        quote: '„Wenn der Atem ruhig wird, wird auch der Geist ruhig.“'
    },
    bewegung: {
        emoji: '🌿',
        tag: 'Asana Praxis',
        title: 'Bewegung',
        text: 'Die Asanas kräftigen und dehnen den Körper, lösen Verspannungen und halten die Wirbelsäule beweglich. Wir üben achtsam, im eigenen Tempo und ohne Leistungsdruck – jede Haltung wird an deinen Körper angepasst.',
        points: [
            'Sonnengruß (Sūrya Namaskāra) zum Aufwärmen',
            'Die 12 Grundhaltungen der Śivānanda-Reihe',
            'Varianten für Anfänger und Fortgeschrittene',
            'Achtsames Halten statt schneller Abfolgen'
        ],
        quote: '„Asana bedeutet: fest und angenehm sitzen – Stabilität und Leichtigkeit zugleich.“'
    },
    entspannung: {
        emoji: '🌊',
        tag: 'Tiefes Loslassen',
        title: 'Entspannung',
        text: 'Zwischen den Haltungen und am Ende jeder Stunde gibt es bewusste Ruhephasen. In der Tiefenentspannung lässt du Körperteil für Körperteil los – Muskeln, Gedanken und Anspannung dürfen sich lösen.',
        points: [
            'Shavasana – Ruhe in der Rückenlage',
            'Geführte Tiefenentspannung durch den ganzen Körper',
            'Kurze Entspannungspausen zwischen den Asanas',
            'Hilfreich bei Stress, Unruhe und Schlafproblemen'
        ],
        quote: '„Loslassen ist keine Schwäche, sondern der Beginn von Kraft.“'
    },
    meditation: {
        emoji: '✨',
        tag: 'Innere Stille',
        title: 'Meditation',
        text: 'Meditation führt nach innen. Mit Konzentrationsübungen, Mantras und stillem Sitzen lernst du, Gedanken zu beobachten, ohne dich in ihnen zu verlieren – und findest einen Ort der Ruhe in dir.',
        points: [
            'Aufrechtes, bequemes Sitzen',
            'Konzentration auf Atem, Mantra oder einen Punkt',
            'Kurze Meditationen am Anfang und Ende der Stunde',
            'Impulse für eine eigene Praxis zu Hause'
        ],
        quote: '„In der Stille findest du, wonach du draußen suchst.“'
    }
};

const pillarModal = document.getElementById('pillar-modal');
let lastPillarCard = null;
function openPillarModal(key, card) {
    const info = pillarInfo[key];
    if (!info) return;
    document.getElementById('pillar-modal-emoji').textContent = info.emoji;
    document.getElementById('pillar-modal-tag').textContent = info.tag;
    document.getElementById('pillar-modal-title').textContent = info.title;
    document.getElementById('pillar-modal-text').textContent = info.text;
    document.getElementById('pillar-modal-quote').textContent = info.quote;
    document.getElementById('pillar-modal-list').replaceChildren(...info.points.map(p => {
        const li = document.createElement('li');
        li.textContent = p;
        return li;
    }));
    clearTimeout(autoTimer); // Session-Popup nicht darüber öffnen
    lastPillarCard = card;
    pillarModal.classList.add('active');
    document.getElementById('pillar-modal-close').focus();
}
function closePillarModal() {
    pillarModal.classList.remove('active');
    if (lastPillarCard) lastPillarCard.focus();
}
document.querySelectorAll('.pillar-card[data-pillar]').forEach(card => {
    card.addEventListener('click', () => openPillarModal(card.dataset.pillar, card));
    card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPillarModal(card.dataset.pillar, card);
        }
    });
});
document.getElementById('pillar-modal-close').addEventListener('click', closePillarModal);
pillarModal.addEventListener('click', e => { if (e.target === pillarModal) closePillarModal(); });
document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (pillarModal.classList.contains('active')) closePillarModal();
    else if (modal.classList.contains('active')) closeModal();
});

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
    .bindPopup('<strong style="font-family:Jost,sans-serif;color:#1f3d2b;">Yoga Raum Viveka</strong><br>Friedensstraße 101, Hannover');
