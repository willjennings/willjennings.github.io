/**
 * Bauhaus World Clock — Apple Watch HIG Edition
 * Original by Will Jennings and Alex Dodge (ITP, 2010)
 * Redesigned: Activity Ring aesthetic, true black, SF Pro, glanceable layout
 */

(function () {
  'use strict';

  // ─── Constants ────────────────────────────────────────────────────
  const SIZE = 500;
  const CENTER = SIZE / 2;
  const FRAME_INTERVAL = 1000 / 30;
  const TAU = Math.PI * 2;
  const HALF_PI = Math.PI / 2;

  // Ring configuration — Apple Watch Activity Ring style
  // Radii (center of stroke), stroke widths
  const RINGS = {
    day:    { radius: 215, stroke: 36, label: 'DAY' },
    hour:   { radius: 168, stroke: 32, label: 'HOUR' },
    minute: { radius: 126, stroke: 28, label: 'MIN' },
    second: { radius:  88, stroke: 24, label: 'SEC' }
  };

  // Apple Watch system font stack
  const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif';

  // ─── Apple System Colors (vibrant on black) ────────────────────
  const APPLE_COLORS = {
    red:    { h: 0,   s: 100, l: 50 },   // #FF3B30 — Move ring
    orange: { h: 28,  s: 100, l: 50 },   // #FF9500
    yellow: { h: 48,  s: 100, l: 50 },   // #FFCC00
    green:  { h: 145, s: 78,  l: 46 },   // #34C759 — Exercise ring
    mint:   { h: 170, s: 72,  l: 52 },   // #00C7BE
    teal:   { h: 189, s: 72,  l: 43 },   // #30B0C7
    cyan:   { h: 195, s: 100, l: 50 },   // #32ADE6 — Stand ring
    blue:   { h: 211, s: 100, l: 50 },   // #007AFF
    indigo: { h: 240, s: 60,  l: 55 },   // #5856D6
    purple: { h: 280, s: 68,  l: 55 },   // #AF52DE
    pink:   { h: 340, s: 100, l: 60 }    // #FF2D55
  };

  // ─── Seasonal Palettes (Apple-style vibrant on black) ──────────
  const SEASONS = {
    spring: {
      name: 'Spring',
      icon: '❀',
      day:    APPLE_COLORS.green,
      hour:   APPLE_COLORS.pink,
      minute: APPLE_COLORS.purple,
      second: APPLE_COLORS.yellow
    },
    summer: {
      name: 'Summer',
      icon: '☀',
      day:    APPLE_COLORS.orange,
      hour:   APPLE_COLORS.yellow,
      minute: APPLE_COLORS.cyan,
      second: APPLE_COLORS.red
    },
    fall: {
      name: 'Fall',
      icon: '❧',
      day:    APPLE_COLORS.orange,
      hour:   { h: 36, s: 100, l: 48 },  // Amber
      minute: APPLE_COLORS.indigo,
      second: APPLE_COLORS.red
    },
    winter: {
      name: 'Winter',
      icon: '❅',
      day:    APPLE_COLORS.cyan,
      hour:   APPLE_COLORS.blue,
      minute: APPLE_COLORS.indigo,
      second: APPLE_COLORS.teal
    }
  };

  // ─── City Data ─────────────────────────────────────────────────
  const CITIES = [
    { name: 'Anchorage',       x: 42,  y: 48,  tz: -9  },
    { name: 'Los Angeles',     x: 83,  y: 127, tz: -8  },
    { name: 'Salt Lake City',  x: 90,  y: 108, tz: -7  },
    { name: 'Mexico City',     x: 112, y: 179, tz: -6  },
    { name: 'Dallas',          x: 114, y: 142, tz: -6  },
    { name: 'Chicago',         x: 130, y: 102, tz: -6  },
    { name: 'Santiago',        x: 151, y: 360, tz: -4  },
    { name: 'Buenos Aires',    x: 171, y: 358, tz: -3  },
    { name: 'Bogota',          x: 149, y: 235, tz: -5  },
    { name: 'Caracas',         x: 154, y: 213, tz: -4  },
    { name: 'Ottawa',          x: 143, y: 96,  tz: -5  },
    { name: 'New York',        x: 147, y: 119, tz: -5  },
    { name: 'Brasilia',        x: 180, y: 298, tz: -3  },
    { name: 'Halifax',         x: 172, y: 88,  tz: -4  },
    { name: 'Nuuk',            x: 180, y: 33,  tz: -3  },
    { name: 'Reykjavik',       x: 225, y: 38,  tz:  0  },
    { name: 'London',          x: 247, y: 75,  tz:  0  },
    { name: 'Barcelona',       x: 246, y: 110, tz:  1  },
    { name: 'Dakar',           x: 225, y: 196, tz:  0  },
    { name: 'Paris',           x: 257, y: 90,  tz:  1  },
    { name: 'Rome',            x: 273, y: 113, tz:  1  },
    { name: 'Berlin',          x: 268, y: 73,  tz:  1  },
    { name: 'Belarus',         x: 287, y: 71,  tz:  3  },
    { name: 'Warsaw',          x: 280, y: 75,  tz:  1  },
    { name: 'Moscow',          x: 299, y: 67,  tz:  3  },
    { name: 'Athens',          x: 285, y: 117, tz:  2  },
    { name: 'Tehran',          x: 324, y: 127, tz:  3  },
    { name: 'Dubai',           x: 322, y: 163, tz:  4  },
    { name: 'Astana',          x: 344, y: 79,  tz:  6  },
    { name: 'Mumbai',          x: 351, y: 173, tz:  5  },
    { name: 'Dhaka',           x: 374, y: 169, tz:  6  },
    { name: 'Bangkok',         x: 391, y: 206, tz:  7  },
    { name: 'Jakarta',         x: 398, y: 265, tz:  7  },
    { name: 'Beijing',         x: 412, y: 121, tz:  8  },
    { name: 'Tokyo',           x: 444, y: 127, tz:  9  },
    { name: 'Port Moresby',    x: 450, y: 269, tz: 10  },
    { name: 'Brisbane',        x: 462, y: 340, tz: 10  },
    { name: 'Wellington',      x: 490, y: 383, tz: 12  },
    { name: 'Magadan',         x: 495, y: 40,  tz: 11  },
    { name: 'Port Elizabeth',  x: 288, y: 356, tz:  2  },
    { name: 'Walvis Bay',      x: 271, y: 319, tz:  2  },
    { name: 'Luanda',          x: 271, y: 273, tz:  1  },
    { name: 'Abuja',           x: 262, y: 219, tz:  1  },
    { name: 'Djibouti',        x: 308, y: 217, tz:  3  },
    { name: 'Cairo',           x: 295, y: 144, tz:  2  },
    { name: 'Amman',           x: 301, y: 135, tz:  2  },
    { name: 'Benghazi',        x: 281, y: 142, tz:  2  },
    { name: 'Khartoum',        x: 296, y: 192, tz:  2  },
    { name: 'Dar es Salaam',   x: 303, y: 260, tz:  3  },
    { name: 'Antananarivo',    x: 314, y: 308, tz:  3  }
  ];

  // ─── State ─────────────────────────────────────────────────────
  let canvas, ctx;
  let mapImage;
  let lastFrameTime = 0;
  let selectedCity = null;
  let hoveredCity = null;
  let tzone = 0;
  let isDragging = false;
  let dpr = 1;

  // ─── Timezone helpers ──────────────────────────────────────────
  function gmtToInternal(gmtOffset) {
    return (gmtOffset + 5 + 24) % 24;
  }

  function internalToGmt(internal) {
    let gmt = internal - 5;
    if (gmt > 12) gmt -= 24;
    return gmt;
  }

  // ─── Season detection (Northern Hemisphere) ────────────────────
  function getCurrentSeason() {
    const now = new Date();
    const m = now.getMonth();
    const d = now.getDate();
    if ((m === 2 && d >= 20) || m === 3 || m === 4 || (m === 5 && d <= 20)) return SEASONS.spring;
    if ((m === 5 && d >= 21) || m === 6 || m === 7 || (m === 8 && d <= 22)) return SEASONS.summer;
    if ((m === 8 && d >= 23) || m === 9 || m === 10 || (m === 11 && d <= 20)) return SEASONS.fall;
    return SEASONS.winter;
  }

  // ─── Auto-detect timezone → closest city ───────────────────────
  function detectUserTimezone() {
    const gmtOffset = -new Date().getTimezoneOffset() / 60;
    let closest = CITIES[0];
    let closestDiff = Infinity;
    for (const city of CITIES) {
      const diff = Math.abs(city.tz - gmtOffset);
      if (diff < closestDiff) {
        closestDiff = diff;
        closest = city;
      }
    }
    return { internal: gmtToInternal(gmtOffset), city: closest };
  }

  // ─── Brightness (30–100, peaks at solar noon) ──────────────────
  function calculateBrightness(utcHours, minutes) {
    const localHour = ((utcHours + internalToGmt(tzone)) % 24 + 24) % 24;
    const t = localHour + minutes / 60;
    const bright = t >= 12 ? 100 - ((t - 12) / 12) * 70 : 30 + (t / 12) * 70;
    return Math.max(30, Math.min(100, bright));
  }

  // ─── HSL → CSS string ─────────────────────────────────────────
  function hsl(color, alpha, lightnessOverride) {
    const l = lightnessOverride !== undefined ? lightnessOverride : color.l;
    return alpha !== undefined
      ? `hsla(${color.h}, ${color.s}%, ${l}%, ${alpha})`
      : `hsl(${color.h}, ${color.s}%, ${l}%)`;
  }

  // ─── Draw Activity Ring ────────────────────────────────────────
  // Draws an Apple Watch-style ring: dimmed track + bright active arc
  // with rounded endcaps and optional glow
  function drawRing(radius, strokeWidth, progress, color, brightness) {
    const startAngle = -HALF_PI;
    const endAngle = startAngle + progress * TAU;
    const adjustedL = color.l * (brightness / 100);

    // Dimmed track ring (full circle, 15% opacity)
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, radius, 0, TAU);
    ctx.strokeStyle = hsl(color, 0.15, adjustedL * 0.5);
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Active arc with glow
    if (progress > 0.001) {
      // Outer glow
      ctx.save();
      ctx.shadowColor = hsl(color, 0.5, adjustedL);
      ctx.shadowBlur = strokeWidth * 0.6;
      ctx.beginPath();
      ctx.arc(CENTER, CENTER, radius, startAngle, endAngle);
      ctx.strokeStyle = hsl(color, 0.9, adjustedL);
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // Bright endcap dot at the leading edge
      const capX = CENTER + Math.cos(endAngle) * radius;
      const capY = CENTER + Math.sin(endAngle) * radius;
      ctx.beginPath();
      ctx.arc(capX, capY, strokeWidth / 2, 0, TAU);
      ctx.fillStyle = hsl(color, 1, Math.min(adjustedL + 15, 95));
      ctx.fill();
    }
  }

  // ─── City marker (Apple Watch complication dot style) ──────────
  function drawCityMarker(city, isSelected, isHovered) {
    if (isSelected) {
      // Bright halo glow
      ctx.save();
      ctx.shadowColor = 'rgba(255, 59, 48, 0.6)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(city.x, city.y, 8, 0, TAU);
      ctx.fillStyle = 'rgba(255, 59, 48, 0.9)';
      ctx.fill();
      ctx.restore();

      // White inner dot
      ctx.beginPath();
      ctx.arc(city.x, city.y, 4, 0, TAU);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    } else if (isHovered) {
      // Soft highlight
      ctx.beginPath();
      ctx.arc(city.x, city.y, 6, 0, TAU);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(city.x, city.y, 3, 0, TAU);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fill();
    } else {
      // Dim dot
      ctx.beginPath();
      ctx.arc(city.x, city.y, 3.5, 0, TAU);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(city.x, city.y, 1.5, 0, TAU);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fill();
    }
  }

  // ─── Rounded rectangle (Apple Watch complication panel) ────────
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  // ─── City label (floating pill badge) ──────────────────────────
  function drawCityLabel(city) {
    const fontSize = 13;
    ctx.font = `500 ${fontSize}px ${SF_FONT}`;
    const gmtStr = city.tz >= 0 ? `+${city.tz}` : `${city.tz}`;
    const text = `${city.name}  GMT${gmtStr}`;
    const metrics = ctx.measureText(text);
    const textW = metrics.width;
    const padX = 10;
    const padY = 6;
    const pillW = textW + padX * 2;
    const pillH = fontSize + padY * 2;
    const cornerR = pillH / 2;

    // Position pill above or below marker
    let pillX = city.x - pillW / 2;
    let pillY = city.y - pillH - 14;

    // Keep within canvas bounds
    if (pillX < 8) pillX = 8;
    if (pillX + pillW > SIZE - 8) pillX = SIZE - 8 - pillW;
    if (pillY < 8) pillY = city.y + 14;

    // Frosted glass pill
    ctx.save();
    roundRect(pillX, pillY, pillW, pillH, cornerR);
    ctx.fillStyle = 'rgba(30, 30, 30, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Text
    ctx.font = `500 ${fontSize}px ${SF_FONT}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, pillX + pillW / 2, pillY + pillH / 2);
  }

  // ─── Season complication (top-right corner) ────────────────────
  function drawSeasonComplication(season) {
    const fontSize = 11;
    ctx.font = `600 ${fontSize}px ${SF_FONT}`;
    const text = season.name.toUpperCase();
    const metrics = ctx.measureText(text);
    const textW = metrics.width;
    const padX = 10;
    const padY = 5;
    const w = textW + padX * 2 + 18;
    const h = fontSize + padY * 2;
    const x = SIZE - w - 12;
    const y = 12;

    roundRect(x, y, w, h, h / 2);
    ctx.fillStyle = 'rgba(30, 30, 30, 0.7)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    ctx.font = `600 ${fontSize}px ${SF_FONT}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(season.icon, x + padX, y + h / 2);
    ctx.fillText(text, x + padX + 16, y + h / 2);
  }

  // ─── Digital time display (center) ─────────────────────────────
  function drawDigitalTime(hours, minutes, seconds) {
    const h = String(hours).padStart(2, '0');
    const m = String(minutes).padStart(2, '0');
    const s = String(seconds).padStart(2, '0');

    // Large time
    ctx.font = `200 38px ${SF_FONT}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${h}:${m}`, CENTER, CENTER - 6);

    // Small seconds
    ctx.font = `300 16px ${SF_FONT}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillText(s, CENTER, CENTER + 22);
  }

  // ─── Ring labels (small, along the edge) ───────────────────────
  function drawRingLabels(season, brightness) {
    const keys = ['day', 'hour', 'minute', 'second'];
    ctx.font = `700 8px ${SF_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const key of keys) {
      const ring = RINGS[key];
      const color = season[key];
      const adjustedL = color.l * (brightness / 100);
      // Place label at top of ring
      const lx = CENTER;
      const ly = CENTER - ring.radius - ring.stroke / 2 - 6;
      ctx.fillStyle = hsl(color, 0.5, adjustedL);
      ctx.fillText(ring.label, lx, ly);
    }
  }

  // ─── Hit test for cities ───────────────────────────────────────
  function findCityAt(x, y) {
    const TOUCH_RADIUS = 22; // 44px touch target
    for (const city of CITIES) {
      const dx = x - city.x;
      const dy = y - city.y;
      if (dx * dx + dy * dy <= TOUCH_RADIUS * TOUCH_RADIUS) return city;
    }
    return null;
  }

  function selectCity(city) {
    selectedCity = city;
    tzone = gmtToInternal(city.tz);
  }

  // ─── Main render loop ─────────────────────────────────────────
  function render(timestamp) {
    if (timestamp - lastFrameTime < FRAME_INTERVAL) {
      requestAnimationFrame(render);
      return;
    }
    lastFrameTime = timestamp;

    const now = new Date();
    const season = getCurrentSeason();
    const gmtOff = internalToGmt(tzone);

    const utcH = now.getUTCHours();
    const utcM = now.getUTCMinutes();
    const utcS = now.getUTCSeconds();
    const ms = now.getUTCMilliseconds();

    const localH = ((utcH + gmtOff) % 24 + 24) % 24;
    const localM = utcM;
    const localS = utcS;

    const brightness = calculateBrightness(utcH, utcM);

    // ── Background: true black ──
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SIZE, SIZE);

    // ── World map: very subtle on black ──
    if (mapImage && mapImage.complete) {
      ctx.globalAlpha = 0.12;
      ctx.drawImage(mapImage, 0, 0, SIZE, SIZE);
      ctx.globalAlpha = 1.0;
    }

    // ── Ring progress values ──
    // Second: 0–1 over 60s (smooth with ms)
    const secProgress = (localS + ms / 1000) / 60;
    // Minute: 0–1 over 60m
    const minProgress = (localM + localS / 60) / 60;
    // Hour: 0–1 over 12h
    const hourProgress = ((localH % 12) + localM / 60) / 12;
    // Day: 0–1 over 24h
    const dayProgress = (localH + localM / 60) / 24;

    // ── Draw rings (outer to inner) ──
    drawRing(RINGS.day.radius, RINGS.day.stroke, dayProgress, season.day, brightness);
    drawRing(RINGS.hour.radius, RINGS.hour.stroke, hourProgress, season.hour, brightness);
    drawRing(RINGS.minute.radius, RINGS.minute.stroke, minProgress, season.minute, brightness);
    drawRing(RINGS.second.radius, RINGS.second.stroke, secProgress, season.second, brightness);

    // ── Ring labels ──
    drawRingLabels(season, brightness);

    // ── Digital time in center ──
    drawDigitalTime(localH, localM, localS);

    // ── City markers ──
    for (const city of CITIES) {
      drawCityMarker(city, city === selectedCity, city === hoveredCity);
    }

    // ── Selected city label ──
    if (selectedCity) {
      drawCityLabel(selectedCity);
    }

    // ── Season complication ──
    drawSeasonComplication(season);

    requestAnimationFrame(render);
  }

  // ─── Interaction ──────────────────────────────────────────────
  function getCoords(e) {
    const rect = canvas.getBoundingClientRect();
    let cx, cy;
    if (e.touches && e.touches.length > 0) {
      cx = e.touches[0].clientX - rect.left;
      cy = e.touches[0].clientY - rect.top;
    } else {
      cx = e.clientX - rect.left;
      cy = e.clientY - rect.top;
    }
    return {
      x: cx * (canvas.width / dpr / rect.width),
      y: cy * (canvas.height / dpr / rect.height)
    };
  }

  function handleTap(x, y) {
    const city = findCityAt(x, y);
    if (city) selectCity(city);
  }

  // ─── Initialization ───────────────────────────────────────────
  function init() {
    canvas = document.getElementById('worldcloc');
    if (!canvas) return;

    // HiDPI support
    dpr = window.devicePixelRatio || 1;
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    canvas.style.width = SIZE + 'px';
    canvas.style.height = SIZE + 'px';

    ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // Load map
    mapImage = new Image();
    mapImage.src = 'world_1.png';

    // Auto-detect timezone
    const detected = detectUserTimezone();
    tzone = detected.internal;
    selectedCity = detected.city;

    // Mouse events
    canvas.addEventListener('click', (e) => {
      const c = getCoords(e);
      handleTap(c.x, c.y);
    });

    canvas.addEventListener('mousemove', (e) => {
      const c = getCoords(e);
      const city = findCityAt(c.x, c.y);
      hoveredCity = city;
      canvas.style.cursor = city ? 'pointer' : 'default';
    });

    canvas.addEventListener('mouseleave', () => {
      hoveredCity = null;
    });

    // Touch events
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const c = getCoords(e);
      handleTap(c.x, c.y);
      isDragging = true;
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const c = getCoords(e);
      handleTap(c.x, c.y);
    }, { passive: false });

    canvas.addEventListener('touchend', () => { isDragging = false; });

    // Start
    requestAnimationFrame(render);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
