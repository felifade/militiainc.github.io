/* ================================================
   MILITIA INC. — main.js
   ================================================ */

'use strict';

/* --- Navbar: scroll effect + active link --- */
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');
const scrollToTopBtn = document.getElementById('scrollToTop');

function onScroll() {
  /* Scrolled class for background blur */
  navbar.classList.toggle('scrolled', window.scrollY > 60);

  /* Scroll to Top visibility */
  if (scrollToTopBtn) {
    scrollToTopBtn.classList.toggle('visible', window.scrollY > 300);
  }

  /* Active nav link based on current section */
  let current = '';
  document.querySelectorAll('section[id]').forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    link.classList.toggle('active', href === `#${current}`);
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll(); // run once on load

/* --- Scroll to Top Click --- */
if (scrollToTopBtn) {
  scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* --- Mobile menu toggle --- */
navToggle.addEventListener('click', () => {
  const isOpen = navToggle.classList.toggle('open');
  navMenu.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

navMenu.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* --- Parallax hero background --- */
const heroBg = document.querySelector('.hero-bg');
if (heroBg) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY * 0.35;
    heroBg.style.transform = `translateY(${y}px) scale(1.08)`;
  }, { passive: true });
}

/* --- Reveal on scroll (IntersectionObserver) --- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    revealObserver.unobserve(entry.target);
  });
}, {
  threshold: 0.08,
  rootMargin: '0px 0px -48px 0px'
});

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* --- Stagger delays for grid children --- */
document.querySelectorAll('.members-grid, .band-editorial-grid, .repertoire-vinyl-grid, .history-timeline, .photo-grid, .videos-grid, .rep-list, .contact-channels').forEach(grid => {
  grid.querySelectorAll('.reveal, .member-card, .editorial-member-card, .vinyl-card, .timeline-node, .photo-item, .video-item, .rep-band, .channel-link').forEach((item, i) => {
    if (!item.style.transitionDelay) {
      item.style.transitionDelay = `${i * 0.07}s`;
    }
  });
});

/* --- On-demand YouTube Video Facades (sin carga automática de iframes ni audio) --- */
const videosGrid = document.getElementById('videosGrid');
const toggleVideosBtn = document.getElementById('toggleVideosBtn');

document.querySelectorAll('.yt-facade').forEach(btn => {
  btn.addEventListener('click', () => {
    const src = btn.getAttribute('data-embed');
    if (!src) return;
    const iframe = document.createElement('iframe');
    iframe.width = '100%';
    iframe.height = '100%';
    iframe.src = src;
    iframe.title = btn.getAttribute('aria-label') || 'Militia Inc. en vivo';
    iframe.frameBorder = '0';
    iframe.allow = 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.loading = 'lazy';
    btn.replaceWith(iframe);
  });
});

if (videosGrid && toggleVideosBtn) {
  const extraCount = videosGrid.querySelectorAll('.video-extra').length;
  toggleVideosBtn.addEventListener('click', () => {
    const expanded = videosGrid.classList.toggle('show-all');
    toggleVideosBtn.setAttribute('aria-expanded', String(expanded));
    toggleVideosBtn.textContent = expanded ? 'Mostrar menos videos' : `Ver más videos (${extraCount})`;
  });
}

/* --- Smooth anchor offset (compensate for fixed nav) --- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY
      - parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10)
      - 12;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* --- Events View Logic & Google Calendar API --- */
const eventsTabs = document.querySelectorAll('.events-tab');
const viewCards = document.getElementById('view-cards');
const viewCalendar = document.getElementById('view-calendar');

// Toggle between Cards and Calendar view
eventsTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    // Update active class on tabs
    eventsTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    // Show selected view
    const targetView = tab.getAttribute('data-view');
    if (targetView === 'cards') {
      viewCards.style.display = 'block';
      viewCalendar.style.display = 'none';
    } else {
      viewCards.style.display = 'none';
      viewCalendar.style.display = 'block';
    }
  });
});

// Google Calendar API config
const GOOGLE_CALENDAR_API_KEY = 'AIzaSyB87y9zVnuzmNjLucm2THTWJlZN027fG1A'; // TODO: Agrega tu API Key aquí
const CALENDAR_ID = '0lncu26mmc32cf8rtoagmtmg4v3aokqh@import.calendar.google.com';

// Calendar display only: preserve the source event data.
function publicEventTitle(summary) {
  const raw = String(summary || '').trim();
  const cleaned = raw.replace(/^(?:tocada(?: de militia(?: inc\.?)?)?|tocar en|tocamos en)\s+/i, '').trim();
  return cleaned ? cleaned.charAt(0).toLocaleUpperCase('es-MX') + cleaned.slice(1) : 'Presentación de Militia Inc.';
}
function eventDate(start) {
  const allDay = /^\d{4}-\d{2}-\d{2}$/.test(start || '');
  return new Date(allDay ? `${start}T12:00:00-06:00` : start);
}
function eventTime(start) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(start || '')) return 'Horario por confirmar';
  const d = eventDate(start);
  return Number.isNaN(d.getTime()) ? 'Horario por confirmar' :
    d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Mexico_City' }) + ' hrs';
}
function eventLocation(ev) {
  const loc = String(ev.location || '').trim();
  if (!loc || /^rox$/i.test(loc) && /^rocks$/i.test(publicEventTitle(ev.summary))) return 'Sede por confirmar';
  return loc;
}
function escapeEventText(value) {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

// Update compact hero card with the exact next live event from Google Calendar
function updateHeroNextShow(events) {
  const titleEl = document.getElementById('heroNextTitle');
  const metaEl = document.getElementById('heroNextMeta');
  if (!titleEl || !metaEl) return;

  if (!events || events.length === 0) {
    titleEl.textContent = 'Próximas fechas por confirmar';
    metaEl.textContent = 'Consulta la agenda oficial';
    return;
  }

  const ev = events[0];
  const d = eventDate(ev.start);
  const dateFmt = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', timeZone: 'America/Mexico_City' }).format(d);
  const timeFmt = eventTime(ev.start);
  const title = publicEventTitle(ev.summary);
  const loc = ` · ${eventLocation(ev)}`;

  titleEl.textContent = `${dateFmt} · ${title}`;
  metaEl.textContent = `${timeFmt}${loc}`;
}

// Render event cards
function renderEventCards(events) {
  updateHeroNextShow(events);
  const container = document.getElementById('events-container');
  const loading = document.getElementById('events-loading');
  const empty = document.getElementById('events-empty');

  loading.style.display = 'none';

  if (!events || events.length === 0) {
    empty.style.display = 'block';
    return;
  }

  const formatterMes = new Intl.DateTimeFormat('es-MX', { month: 'short', timeZone: 'America/Mexico_City' });

  const cardsHtml = events.map(ev => {
    const d = eventDate(ev.start);
    const day = new Intl.DateTimeFormat('es-MX', { day: 'numeric', timeZone: 'America/Mexico_City' }).format(d);
    const month = formatterMes.format(d);

    const time = eventTime(ev.start);
    const title = publicEventTitle(ev.summary);
    const location = eventLocation(ev);

    return `
      <div class="event-card">
        <div class="event-date">
          <span class="event-date-day">${day}</span>
          <span class="event-date-month">${month}</span>
        </div>
        <div class="event-info">
          <h3 class="event-title">${escapeEventText(title)}</h3>
          <div class="event-meta">
            <div class="event-meta-item">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm4.24 16L11 13V7h1.5v5.25l4.5 2.67-.76 1.08z"/></svg>
              <span>${escapeEventText(time)}</span>
            </div>
            <div class="event-meta-item">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
              <span>${escapeEventText(location)}</span>
            </div>
          </div>
        </div>
        <div class="event-action">
          <a href="#contacto" class="btn btn-outline">Reservar</a>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = cardsHtml;
}

// Fetch from API or load Mocks
async function fetchEvents() {
  // Never advertise fictional concerts if the live calendar is unavailable.
  if (!GOOGLE_CALENDAR_API_KEY) {
    renderEventCards([]);
    return;
  }

  // Real fetch implementation (will be active once API KEY is set)
  try {
    const timeMin = new Date().toISOString();
    const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CALENDAR_ID)}/events?key=${GOOGLE_CALENDAR_API_KEY}&timeMin=${timeMin}&singleEvents=true&orderBy=startTime&maxResults=5`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.items) {
      // Map API items to our object format
      const events = data.items.map(item => ({
        summary: item.summary,
        start: item.start.dateTime || item.start.date,
        location: item.location
      }));
      renderEventCards(events);
    } else {
      renderEventCards([]);
    }
  } catch (err) {
    console.error("Error fetching calendar:", err);
    updateHeroNextShow([]);
    document.getElementById('events-loading').style.display = 'none';
    document.getElementById('events-empty').style.display = 'block';
    document.getElementById('events-empty').innerText = 'Ocurrió un error al cargar los eventos.';
  }
}

// Init fetching on DOM load
document.addEventListener('DOMContentLoaded', fetchEvents);
