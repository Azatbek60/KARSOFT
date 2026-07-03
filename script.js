const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const wrap = document.getElementById('solar-wrap');
const tooltip = document.getElementById('tooltip');

let W, H, CX, CY;

function resize() {
    W = wrap.offsetWidth;
    H = wrap.offsetHeight;
    canvas.width = W;
    canvas.height = H;
    CX = W * 0.62;
    CY = H * 0.55;
}
resize();
window.addEventListener('resize', resize);

const TILT = -Math.PI / 5;
const cosT = Math.cos(TILT);
const sinT = Math.sin(TILT);

function project(rx, ry, a) {
    const x = rx * Math.cos(a);
    const y = ry * Math.sin(a);
    return {
        x: CX + x * cosT - y * sinT,
        y: CY + x * sinT + y * cosT
    };
}

const planets = [
    { name: "Merkuriy", rxR: 0.09,  ryR: 0.030, rR: 0.010, color: "#b5b5b5", speed: 4.1,   angle: 0.5  },
    { name: "Venera",   rxR: 0.14,  ryR: 0.048, rR: 0.014, color: "#e8c97a", speed: 1.6,   angle: 1.2  },
    { name: "Yer",      rxR: 0.20,  ryR: 0.065, rR: 0.016, color: "#4a9eff", speed: 1.0,   angle: 2.1  },
    { name: "Mars",     rxR: 0.26,  ryR: 0.085, rR: 0.012, color: "#e8653a", speed: 0.53,  angle: 3.5  },
    { name: "Yupiter",  rxR: 0.36,  ryR: 0.115, rR: 0.030, color: "#c8a87e", speed: 0.084, angle: 0.8  },
    { name: "Saturn",   rxR: 0.46,  ryR: 0.148, rR: 0.025, color: "#e8d49e", speed: 0.034, angle: 1.9, ring: true },
    { name: "Uran",     rxR: 0.555, ryR: 0.178, rR: 0.019, color: "#7de8e8", speed: 0.012, angle: 4.2  },
    { name: "Neptun",   rxR: 0.640, ryR: 0.205, rR: 0.018, color: "#4a5fff", speed: 0.006, angle: 5.1  },
];

let mouseX = -9999, mouseY = -9999;

canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (e.clientX - rect.left) * (W / rect.width);
    mouseY = (e.clientY - rect.top)  * (H / rect.height);
});
canvas.addEventListener('mouseleave', () => {
    mouseX = -9999; mouseY = -9999;
    tooltip.style.display = 'none';
});

const stars = Array.from({ length: 220 }, (_, i) => ({
    x: (Math.sin(i * 7.31 + 1) * 0.5 + 0.5),
    y: (Math.sin(i * 3.71 + 2) * 0.5 + 0.5),
    r: 0.3 + (Math.sin(i * 5.1)  * 0.5 + 0.5) * 1.1,
    a: 0.25 + (Math.sin(i * 2.9) * 0.5 + 0.5) * 0.65
}));

function drawBg() {
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, W, H);
    for (const s of stars) {
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.a})`;
        ctx.fill();
    }
}

function drawOrbit(rx, ry) {
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(TILT);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
}

function drawSun() {
    const R = Math.min(W, H) * 0.048;
    const glow = ctx.createRadialGradient(CX, CY, 0, CX, CY, R * 3.8);
    glow.addColorStop(0,   'rgba(255,210,60,0.4)');
    glow.addColorStop(0.5, 'rgba(255,140,0,0.15)');
    glow.addColorStop(1,   'transparent');
    ctx.beginPath();
    ctx.arc(CX, CY, R * 3.8, 0, Math.PI * 2);
    ctx.fillStyle = glow;
    ctx.fill();

    const grad = ctx.createRadialGradient(CX - R*0.3, CY - R*0.3, 0, CX, CY, R);
    grad.addColorStop(0,   '#fff7c0');
    grad.addColorStop(0.4, '#ffcc00');
    grad.addColorStop(1,   '#ff8800');
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
}

function lighten(hex) {
    const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
    return `rgb(${Math.min(255,r+70)},${Math.min(255,g+70)},${Math.min(255,b+70)})`;
}
function darken(hex) {
    const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
    return `rgb(${Math.max(0,r-55)},${Math.max(0,g-55)},${Math.max(0,b-55)})`;
}

function drawPlanet(p, pos, r) {
    if (p.ring) {
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(TILT + 0.25);
        const rg = ctx.createLinearGradient(-r*2.8, 0, r*2.8, 0);
        rg.addColorStop(0,   'transparent');
        rg.addColorStop(0.2, 'rgba(210,190,130,0.55)');
        rg.addColorStop(0.5, 'rgba(230,210,150,0.2)');
        rg.addColorStop(0.8, 'rgba(210,190,130,0.55)');
        rg.addColorStop(1,   'transparent');
        ctx.beginPath();
        ctx.ellipse(0, 0, r*2.8, r*0.5, 0, 0, Math.PI*2);
        ctx.fillStyle = rg;
        ctx.fill();
        ctx.restore();
    }

    const grad = ctx.createRadialGradient(pos.x - r*0.32, pos.y - r*0.32, 0, pos.x, pos.y, r);
    grad.addColorStop(0,    lighten(p.color));
    grad.addColorStop(0.55, p.color);
    grad.addColorStop(1,    darken(p.color));
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
}

let last = null;

function animate(ts) {
    if (!last) last = ts;
    const dt = Math.min((ts - last) / 1000, 0.05);
    last = ts;

    drawBg();

    const base = Math.min(W, H);

    for (const p of planets) drawOrbit(p.rxR * base, p.ryR * base);
    drawSun();

    const sorted = [...planets].sort((a, b) =>
        project(a.rxR*base, a.ryR*base, a.angle).y -
        project(b.rxR*base, b.ryR*base, b.angle).y
    );

    let hovered = null;

    for (const p of sorted) {
        p.angle += p.speed * dt * 0.5;
        const pos = project(p.rxR * base, p.ryR * base, p.angle);
        const r   = p.rR * base;
        drawPlanet(p, pos, r);

        const dx = mouseX - pos.x, dy = mouseY - pos.y;
        if (Math.sqrt(dx*dx + dy*dy) < r + 7) {
            hovered = { name: p.name, x: pos.x, y: pos.y };
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, r + 5, 0, Math.PI*2);
            ctx.strokeStyle = 'rgba(255,255,255,0.6)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }

    if (hovered) {
        tooltip.style.display = 'block';
        const rect = canvas.getBoundingClientRect();
        tooltip.style.left = (hovered.x * (rect.width / W) + 14) + 'px';
        tooltip.style.top  = (hovered.y * (rect.height / H) - 20) + 'px';
        tooltip.textContent = hovered.name;
    } else {
        tooltip.style.display = 'none';
    }

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);


