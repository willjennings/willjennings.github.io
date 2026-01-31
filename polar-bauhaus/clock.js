/**
 * Bauhaus World Clock - Optimized Vanilla JavaScript Implementation
 * Original by Will Jennings and Alex Dodge (ITP, 2010)
 * Optimized version: Vanilla Canvas API, 30fps, seasonal themes, accessibility
 */

(function() {
  'use strict';

  // Canvas and rendering
  let canvas, ctx;
  let mapImage;
  let lastFrameTime = 0;
  const FRAME_INTERVAL = 1000 / 30; // 30fps throttle

  // Clock state
  let selectedCity = null;
  let tzone = 0; // Internal timezone offset (0-23 system)
  let startTime;
  let startSecond, startMinute, startHour;

  // Touch/interaction state
  let isDragging = false;

  // Ring sizes (diameters)
  const RING_DAY = 480;
  const RING_HOUR = 360;
  const RING_MINUTE = 240;
  const RING_SECOND = 120;

  // City data with recalculated coordinates for 500x500 layout
  // Original y-coords converted: new_y = (old_y - 510) * (500/240)
  // Original x-coords converted: new_x = old_x + 15
  const cities = [
    { name: "Anchorage", x: 42, y: 48, tz: -9 },
    { name: "Los Angeles", x: 83, y: 127, tz: -8 },
    { name: "Salt Lake City", x: 90, y: 108, tz: -7 },
    { name: "Mexico City", x: 112, y: 179, tz: -6 },
    { name: "Dallas", x: 114, y: 142, tz: -6 },
    { name: "Chicago", x: 130, y: 102, tz: -6 },
    { name: "Santiago", x: 151, y: 360, tz: -4 },
    { name: "Buenos Aires", x: 171, y: 358, tz: -3 },
    { name: "Bogota", x: 149, y: 235, tz: -5 },
    { name: "Caracas", x: 154, y: 213, tz: -4 },
    { name: "Ottawa", x: 143, y: 96, tz: -5 },
    { name: "New York", x: 147, y: 119, tz: -5 },
    { name: "Brasilia", x: 180, y: 298, tz: -3 },
    { name: "Halifax", x: 172, y: 88, tz: -4 },
    { name: "Nuuk", x: 180, y: 33, tz: -3 },
    { name: "Reykjavik", x: 225, y: 38, tz: 0 },
    { name: "London", x: 247, y: 75, tz: 0 },
    { name: "Barcelona", x: 246, y: 110, tz: 1 },
    { name: "Dakar", x: 225, y: 196, tz: 0 },
    { name: "Paris", x: 257, y: 90, tz: 1 },
    { name: "Rome", x: 273, y: 113, tz: 1 },
    { name: "Berlin", x: 268, y: 73, tz: 1 },
    { name: "Belarus", x: 287, y: 71, tz: 3 },
    { name: "Warsaw", x: 280, y: 75, tz: 1 },
    { name: "Moscow", x: 299, y: 67, tz: 3 },
    { name: "Athens", x: 285, y: 117, tz: 2 },
    { name: "Tehran", x: 324, y: 127, tz: 3 },
    { name: "Dubai", x: 322, y: 163, tz: 4 },
    { name: "Astana", x: 344, y: 79, tz: 6 },
    { name: "Mumbai", x: 351, y: 173, tz: 5 },
    { name: "Dhaka", x: 374, y: 169, tz: 6 },
    { name: "Bangkok", x: 391, y: 206, tz: 7 },
    { name: "Jakarta", x: 398, y: 265, tz: 7 },
    { name: "Beijing", x: 412, y: 121, tz: 8 },
    { name: "Tokyo", x: 444, y: 127, tz: 9 },
    { name: "Port Moresby", x: 450, y: 269, tz: 10 },
    { name: "Brisbane", x: 462, y: 340, tz: 10 },
    { name: "Wellington", x: 490, y: 383, tz: 12 },
    { name: "Magadan", x: 495, y: 40, tz: 11 },
    { name: "Port Elizabeth", x: 288, y: 356, tz: 2 },
    { name: "Walvis Bay", x: 271, y: 319, tz: 2 },
    { name: "Luanda", x: 271, y: 273, tz: 1 },
    { name: "Abuja", x: 262, y: 219, tz: 1 },
    { name: "Djibouti", x: 308, y: 217, tz: 3 },
    { name: "Cairo", x: 295, y: 144, tz: 2 },
    { name: "Amman", x: 301, y: 135, tz: 2 },
    { name: "Benghazi", x: 281, y: 142, tz: 2 },
    { name: "Khartoum", x: 296, y: 192, tz: 2 },
    { name: "Dar es Salaam", x: 303, y: 260, tz: 3 },
    { name: "Antananarivo", x: 314, y: 308, tz: 3 }
  ];

  // Seasonal color palettes
  const seasons = {
    spring: {
      name: "Spring",
      day: 150,      // Fresh green
      hour: 330,     // Cherry blossom pink
      minute: 270,   // Lavender
      second: 45,    // Warm yellow
      saturation: 70,
      bgTint: { r: 220, g: 240, b: 220 } // Light green tint
    },
    summer: {
      name: "Summer",
      day: 45,       // Golden orange
      hour: 60,      // Bright yellow
      minute: 190,   // Ocean cyan
      second: 0,     // Vibrant red
      saturation: 90,
      bgTint: { r: 255, g: 245, b: 220 } // Warm golden tint
    },
    fall: {
      name: "Fall",
      day: 25,       // Burnt orange
      hour: 40,      // Amber gold
      minute: 280,   // Deep purple
      second: 350,   // Crimson
      saturation: 85,
      bgTint: { r: 240, g: 225, b: 200 } // Warm brown tint
    },
    winter: {
      name: "Winter",
      day: 200,      // Ice blue
      hour: 220,     // Steel blue
      minute: 260,   // Violet
      second: 180,   // Teal
      saturation: 50,
      bgTint: { r: 220, g: 230, b: 245 } // Cool blue tint
    }
  };

  /**
   * Get the current season based on date (Northern Hemisphere)
   */
  function getCurrentSeason() {
    const now = new Date();
    const month = now.getMonth(); // 0-11
    const day = now.getDate();

    // Spring: Mar 20 - Jun 20
    if ((month === 2 && day >= 20) || month === 3 || month === 4 || (month === 5 && day <= 20)) {
      return seasons.spring;
    }
    // Summer: Jun 21 - Sep 22
    if ((month === 5 && day >= 21) || month === 6 || month === 7 || (month === 8 && day <= 22)) {
      return seasons.summer;
    }
    // Fall: Sep 23 - Dec 20
    if ((month === 8 && day >= 23) || month === 9 || month === 10 || (month === 11 && day <= 20)) {
      return seasons.fall;
    }
    // Winter: Dec 21 - Mar 19
    return seasons.winter;
  }

  /**
   * Convert GMT offset to internal 0-23 system
   * Internal 0 = GMT-5, Internal 5 = GMT+0, etc.
   */
  function gmtToInternal(gmtOffset) {
    return (gmtOffset + 5 + 24) % 24;
  }

  /**
   * Convert internal 0-23 system to GMT offset
   */
  function internalToGmt(internal) {
    let gmt = internal - 5;
    if (gmt > 12) gmt -= 24;
    return gmt;
  }

  /**
   * Auto-detect user's timezone and find closest city
   */
  function detectUserTimezone() {
    const offsetMinutes = new Date().getTimezoneOffset();
    const gmtOffset = -offsetMinutes / 60; // Convert to hours, invert sign
    const internal = gmtToInternal(gmtOffset);

    // Find closest city by timezone
    let closestCity = cities[0];
    let closestDiff = Math.abs(cities[0].tz - gmtOffset);

    for (const city of cities) {
      const diff = Math.abs(city.tz - gmtOffset);
      if (diff < closestDiff) {
        closestDiff = diff;
        closestCity = city;
      }
    }

    return { internal, closestCity };
  }

  /**
   * Convert HSB to RGB
   * h: 0-360, s: 0-100, b: 0-100
   */
  function hsbToRgb(h, s, b) {
    h = h % 360;
    s = s / 100;
    b = b / 100;

    const c = b * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = b - c;

    let r, g, bl;
    if (h < 60) { r = c; g = x; bl = 0; }
    else if (h < 120) { r = x; g = c; bl = 0; }
    else if (h < 180) { r = 0; g = c; bl = x; }
    else if (h < 240) { r = 0; g = x; bl = c; }
    else if (h < 300) { r = x; g = 0; bl = c; }
    else { r = c; g = 0; bl = x; }

    return {
      r: Math.round((r + m) * 255),
      g: Math.round((g + m) * 255),
      b: Math.round((bl + m) * 255)
    };
  }

  /**
   * Calculate brightness based on time of day (0-100)
   * Brightest at noon (12:00), darkest at midnight
   */
  function calculateBrightness(hour) {
    const cTime = (hour + internalToGmt(tzone) + 24) % 24;
    let bright;
    if (cTime >= 12) {
      bright = 100 - ((cTime - 12) / 12) * 100;
    } else {
      bright = (cTime / 12) * 100;
    }
    // Minimum brightness of 30% for visibility
    return Math.max(30, bright);
  }

  /**
   * Draw a semicircle arc
   */
  function drawArc(cx, cy, diameter, startAngle, endAngle, hue, saturation, brightness, alpha) {
    const radius = diameter / 2;
    const rgb = hsbToRgb(hue, saturation, brightness);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.closePath();

    ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
    ctx.fill();
  }

  /**
   * Draw city marker with accessibility-compliant touch target
   */
  function drawCityMarker(city, isSelected) {
    const markerRadius = isSelected ? 12 : 6;
    const touchRadius = 22; // 44px touch target

    // Draw touch target area (invisible but functional)
    ctx.beginPath();
    ctx.arc(city.x, city.y, touchRadius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0)';
    ctx.fill();

    // Draw marker outer ring
    ctx.beginPath();
    ctx.arc(city.x, city.y, markerRadius, 0, Math.PI * 2);
    if (isSelected) {
      ctx.fillStyle = 'rgba(255, 50, 50, 0.8)';
    } else {
      ctx.fillStyle = 'rgba(100, 100, 100, 0.6)';
    }
    ctx.fill();

    // Draw white center
    ctx.beginPath();
    ctx.arc(city.x, city.y, markerRadius * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();

    // Draw outline
    ctx.beginPath();
    ctx.arc(city.x, city.y, markerRadius, 0, Math.PI * 2);
    ctx.strokeStyle = isSelected ? 'rgba(200, 0, 0, 1)' : 'rgba(80, 80, 80, 0.8)';
    ctx.lineWidth = isSelected ? 2 : 1;
    ctx.stroke();
  }

  /**
   * Draw city name label with background for readability
   */
  function drawCityLabel(city) {
    const padding = 4;
    const fontSize = 12;
    ctx.font = `${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;

    const text = city.name;
    const metrics = ctx.measureText(text);
    const textWidth = metrics.width;

    // Position label to the right of marker, or left if near edge
    let labelX = city.x + 15;
    let labelY = city.y;

    if (labelX + textWidth + padding * 2 > 500) {
      labelX = city.x - textWidth - padding * 2 - 10;
    }

    // Draw background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillRect(labelX - padding, labelY - fontSize / 2 - padding, textWidth + padding * 2, fontSize + padding * 2);

    // Draw border
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(labelX - padding, labelY - fontSize / 2 - padding, textWidth + padding * 2, fontSize + padding * 2);

    // Draw text
    ctx.fillStyle = '#333';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, labelX, labelY);
  }

  /**
   * Draw season indicator in top-right corner
   */
  function drawSeasonIndicator(season) {
    const padding = 8;
    const fontSize = 14;
    ctx.font = `${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;

    const text = season.name;
    const metrics = ctx.measureText(text);
    const textWidth = metrics.width;

    const x = 500 - textWidth - padding * 3;
    const y = padding * 2;

    // Draw background with seasonal tint
    const tint = season.bgTint;
    ctx.fillStyle = `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0.9)`;
    ctx.fillRect(x - padding, y - padding, textWidth + padding * 2, fontSize + padding * 2);

    // Draw border
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - padding, y - padding, textWidth + padding * 2, fontSize + padding * 2);

    // Draw text
    ctx.fillStyle = '#333';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(text, x, y);
  }

  /**
   * Find city at given coordinates
   */
  function findCityAt(x, y) {
    const touchRadius = 22; // 44px touch target = 22px radius
    for (const city of cities) {
      const dx = x - city.x;
      const dy = y - city.y;
      if (dx * dx + dy * dy <= touchRadius * touchRadius) {
        return city;
      }
    }
    return null;
  }

  /**
   * Select a city and update timezone
   */
  function selectCity(city) {
    selectedCity = city;
    tzone = gmtToInternal(city.tz);
  }

  /**
   * Main render function
   */
  function render(timestamp) {
    // Throttle to 30fps
    if (timestamp - lastFrameTime < FRAME_INTERVAL) {
      requestAnimationFrame(render);
      return;
    }
    lastFrameTime = timestamp;

    const now = new Date();
    const elapsed = now - startTime;
    const season = getCurrentSeason();
    const brightness = calculateBrightness(now.getHours());

    // Clear canvas with seasonal background tint
    const tint = season.bgTint;
    ctx.fillStyle = `rgb(${tint.r}, ${tint.g}, ${tint.b})`;
    ctx.fillRect(0, 0, 500, 500);

    // Draw map at 40% opacity
    if (mapImage && mapImage.complete) {
      ctx.globalAlpha = 0.4;
      ctx.drawImage(mapImage, 0, 0, 500, 500);
      ctx.globalAlpha = 1.0;
    }

    // Calculate arc angles based on time
    const centerX = 250;
    const centerY = 250;

    // Time calculations with timezone offset
    const gmtOffset = internalToGmt(tzone);

    // Seconds: completes rotation in 60 seconds
    const secondAngle = (now.getSeconds() + now.getMilliseconds() / 1000) / 60 * 360;

    // Minutes: completes rotation in 60 minutes
    const minuteAngle = ((now.getMinutes() + now.getSeconds() / 60) / 60) * 360;

    // Hours: completes rotation in 12 hours (with timezone)
    const totalHours = (now.getUTCHours() + gmtOffset + 24) % 24;
    const hourAngle = ((totalHours % 12 + now.getMinutes() / 60) / 12) * 360;

    // Day: completes rotation in 24 hours (with timezone)
    const dayAngle = ((totalHours + now.getMinutes() / 60) / 24) * 360;

    // Convert to radians and offset by -90 degrees (12 o'clock position)
    const toRad = (deg) => (deg - 90) * Math.PI / 180;

    // Draw clock rings (largest to smallest for proper layering)
    // Day ring - 480px diameter
    drawArc(centerX, centerY, RING_DAY,
      toRad(dayAngle), toRad(dayAngle + 180),
      season.day, season.saturation, brightness / 2, 0.196);

    // Hour ring - 360px diameter
    drawArc(centerX, centerY, RING_HOUR,
      toRad(hourAngle), toRad(hourAngle + 180),
      season.hour, season.saturation, brightness, 0.196);

    // Minute ring - 240px diameter
    drawArc(centerX, centerY, RING_MINUTE,
      toRad(minuteAngle), toRad(minuteAngle + 180),
      season.minute, season.saturation, brightness, 0.196);

    // Second ring - 120px diameter
    drawArc(centerX, centerY, RING_SECOND,
      toRad(secondAngle), toRad(secondAngle + 180),
      season.second, season.saturation, brightness, 0.196);

    // Semi-opaque overlay for fade effect
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(0, 0, 500, 500);

    // Draw city markers
    for (const city of cities) {
      drawCityMarker(city, city === selectedCity);
    }

    // Draw selected city label
    if (selectedCity) {
      drawCityLabel(selectedCity);
    }

    // Draw season indicator
    drawSeasonIndicator(season);

    requestAnimationFrame(render);
  }

  /**
   * Handle pointer/touch interaction
   */
  function handleInteraction(x, y) {
    const city = findCityAt(x, y);
    if (city) {
      selectCity(city);
    }
  }

  /**
   * Get coordinates from event
   */
  function getEventCoords(e) {
    const rect = canvas.getBoundingClientRect();
    let x, y;

    if (e.touches && e.touches.length > 0) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    // Scale coordinates if canvas is displayed at different size
    x = x * (canvas.width / rect.width);
    y = y * (canvas.height / rect.height);

    return { x, y };
  }

  /**
   * Initialize the clock
   */
  function init() {
    canvas = document.getElementById('worldcloc');
    if (!canvas) {
      console.error('Canvas element not found');
      return;
    }

    ctx = canvas.getContext('2d');

    // Load map image
    mapImage = new Image();
    mapImage.src = 'world_1.png';

    // Initialize time tracking
    startTime = new Date();
    const now = new Date();
    startSecond = now.getSeconds();
    startMinute = now.getMinutes();
    startHour = now.getHours();

    // Auto-detect timezone and select closest city
    const { internal, closestCity } = detectUserTimezone();
    tzone = internal;
    selectedCity = closestCity;

    // Mouse events
    canvas.addEventListener('click', (e) => {
      const coords = getEventCoords(e);
      handleInteraction(coords.x, coords.y);
    });

    canvas.addEventListener('mousemove', (e) => {
      const coords = getEventCoords(e);
      const city = findCityAt(coords.x, coords.y);
      canvas.style.cursor = city ? 'pointer' : 'default';
    });

    // Touch events for mobile accessibility
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const coords = getEventCoords(e);
      handleInteraction(coords.x, coords.y);
      isDragging = true;
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
      if (isDragging) {
        e.preventDefault();
        const coords = getEventCoords(e);
        handleInteraction(coords.x, coords.y);
      }
    }, { passive: false });

    canvas.addEventListener('touchend', () => {
      isDragging = false;
    });

    // Start rendering
    requestAnimationFrame(render);
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
