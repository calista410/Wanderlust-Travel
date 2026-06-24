/* ============================================
   Wanderlust Travel — main.js
   Libraries: Glide.js · AOS · Leaflet · Chart.js
   ============================================ */

'use strict';

/* ---- 1. Navigation: sticky + mobile menu ---- */
function initNav() {
  const nav = document.getElementById('nav');
  const hamburger = document.querySelector('.nav__hamburger');
  const mobileMenu = document.getElementById('mobile-menu');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('nav--scrolled', window.scrollY > 60);
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  mobileMenu.querySelectorAll('.nav__mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---- 2. Glide.js hero carousel ---- */
function initHeroSlider() {
  new Glide('.glide', {
    type: 'carousel',
    autoplay: 5500,
    animationDuration: 900,
    animationTimingFunc: 'cubic-bezier(0.165, 0.840, 0.440, 1.000)',
    hoverpause: true,
    keyboard: true,
    swipeThreshold: 60,
  }).mount();
}

/* ---- 3. AOS — Animate On Scroll ---- */
function initAOS() {
  AOS.init({
    duration: 680,
    easing: 'ease-out-quad',
    once: true,
    offset: 72,
  });
}

/* ---- 4. Leaflet interactive map ---- */
const MAP_DESTINATIONS = [
  {
    name: 'Santorini',
    country: 'Greece',
    lat: 36.3932,
    lng: 25.4615,
    desc: 'Iconic white-washed cliffs & Aegean sunsets',
  },
  {
    name: 'Bali',
    country: 'Indonesia',
    lat: -8.4095,
    lng: 115.1889,
    desc: 'Tropical temples & terraced rice fields',
  },
  {
    name: 'Tokyo',
    country: 'Japan',
    lat: 35.6762,
    lng: 139.6503,
    desc: 'Ancient shrines meet neon-lit streets',
  },
  {
    name: 'Patagonia',
    country: 'Chile / Argentina',
    lat: -50.9423,
    lng: -73.4068,
    desc: 'Dramatic peaks & glacial fjords',
  },
  {
    name: 'Marrakech',
    country: 'Morocco',
    lat: 31.6295,
    lng: -7.9811,
    desc: 'Vibrant souks & Sahara adventures',
  },
  {
    name: 'Reykjavik',
    country: 'Iceland',
    lat: 64.1466,
    lng: -21.9426,
    desc: 'Northern lights & volcanic landscapes',
  },
];

function makeMarkerIcon(active = false) {
  const bg = active ? '#2C5F8A' : '#E07B39';
  return L.divIcon({
    html: `<div style="
      width: 16px; height: 16px;
      background: ${bg};
      border: 3px solid #fff;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
      transition: background 0.2s;
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -12],
    className: '',
  });
}

function initLeafletMap() {
  const map = L.map('travel-map', {
    center: [25, 15],
    zoom: 2,
    scrollWheelZoom: false,
    zoomControl: true,
    attributionControl: true,
  });

  L.tileLayer(
    'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
      maxZoom: 18,
      subdomains: 'abcd',
    }
  ).addTo(map);

  const markers = MAP_DESTINATIONS.map(dest => {
    const marker = L.marker([dest.lat, dest.lng], { icon: makeMarkerIcon() })
      .addTo(map)
      .bindPopup(`
        <div class="map-popup">
          <div class="map-popup__name">${dest.name}</div>
          <div class="map-popup__country">${dest.country}</div>
          <div class="map-popup__desc">${dest.desc}</div>
        </div>
      `, { maxWidth: 220 });
    return marker;
  });

  const listItems = document.querySelectorAll('.map-location-item');

  function activateDestination(index) {
    listItems.forEach(el => el.classList.remove('is-active'));
    listItems[index]?.classList.add('is-active');

    const dest = MAP_DESTINATIONS[index];
    map.flyTo([dest.lat, dest.lng], 5, { animate: true, duration: 1.2 });
    markers[index].openPopup();
  }

  listItems.forEach((item, index) => {
    item.addEventListener('click', () => activateDestination(index));
  });

  /* Open first destination on load */
  activateDestination(0);
}

/* ---- 5. Chart.js monthly temperature chart ---- */
const CLIMATE_DATA = {
  santorini: {
    label: 'Santorini, Greece',
    temps: [13, 14, 16, 20, 25, 30, 32, 32, 28, 23, 19, 15],
    color: '#E07B39',
  },
  bali: {
    label: 'Bali, Indonesia',
    temps: [27, 27, 28, 28, 27, 26, 26, 26, 27, 27, 27, 27],
    color: '#4DBFB8',
  },
  tokyo: {
    label: 'Tokyo, Japan',
    temps: [5, 6, 10, 15, 20, 23, 27, 28, 24, 18, 12, 7],
    color: '#6EB5FF',
  },
  reykjavik: {
    label: 'Reykjavik, Iceland',
    temps: [0, 1, 2, 5, 9, 12, 13, 13, 10, 6, 3, 1],
    color: '#B39DDB',
  },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

let activeChart = null;

function renderClimateChart(destKey) {
  const ctx = document.getElementById('climate-chart');
  if (!ctx) return;

  const data = CLIMATE_DATA[destKey];
  if (!data) return;

  if (activeChart) {
    activeChart.destroy();
    activeChart = null;
  }

  activeChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: MONTHS,
      datasets: [
        {
          label: `Avg °C — ${data.label}`,
          data: data.temps,
          backgroundColor: `${data.color}88`,
          borderColor: data.color,
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          labels: {
            color: 'rgba(255,255,255,0.82)',
            font: { family: 'Inter', size: 12 },
            boxWidth: 14,
            padding: 16,
          },
        },
        tooltip: {
          backgroundColor: 'rgba(26,42,58,0.92)',
          titleColor: '#fff',
          bodyColor: 'rgba(255,255,255,0.8)',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: ctx => ` ${ctx.parsed.y}°C`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.06)' },
          ticks: {
            color: 'rgba(255,255,255,0.58)',
            font: { family: 'Inter', size: 11 },
          },
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.06)' },
          ticks: {
            color: 'rgba(255,255,255,0.58)',
            font: { family: 'Inter', size: 11 },
            callback: val => `${val}°C`,
          },
          min: -5,
          max: 40,
        },
      },
    },
  });
}

function initClimateTabs() {
  renderClimateChart('santorini');

  document.querySelectorAll('.climate__tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.climate__tab').forEach(t => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      renderClimateChart(tab.dataset.dest);
    });
  });
}

/* ---- 6. Animated stat counters ---- */
function animateCounter(el, target, duration = 1800) {
  const startTime = performance.now();

  function step(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    /* Ease-out cubic */
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function initCounters() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        animateCounter(el, parseInt(el.dataset.target, 10));
        observer.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );

  document.querySelectorAll('.stat__number').forEach(el => observer.observe(el));
}

/* ---- Bootstrap ---- */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initHeroSlider();
  initAOS();
  initLeafletMap();
  initClimateTabs();
  initCounters();
});
