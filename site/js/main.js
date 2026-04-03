/**
 * Patankar Lab Website — Main JS
 * Theme switching, navigation, content rendering from data.js
 */

// ─── Theme Switching ──────────────────────────────────────
const DEFAULT_VARIANT = 'B';
const VALID_VARIANTS = ['A', 'B', 'C', 'D'];

function getVariant() {
  const params = new URLSearchParams(window.location.search);
  const v = (params.get('theme') || '').toUpperCase();
  return VALID_VARIANTS.includes(v) ? v : DEFAULT_VARIANT;
}

function loadVariantCSS(variant) {
  const existing = document.getElementById('variant-css');
  if (existing) existing.remove();

  const link = document.createElement('link');
  link.id = 'variant-css';
  link.rel = 'stylesheet';
  link.href = `css/variant-${variant}.css`;
  document.head.appendChild(link);
}

// ─── Navigation ───────────────────────────────────────────
function initNav() {
  const hamburger = document.querySelector('.nav__hamburger');
  const links = document.querySelector('.nav__links');
  if (hamburger && links) {
    hamburger.addEventListener('click', () => {
      links.classList.toggle('open');
      hamburger.classList.toggle('active');
    });
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        links.classList.remove('open');
        hamburger.classList.remove('active');
      });
    });
  }

  const nav = document.querySelector('.nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 50);
    });
  }

  // Active link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__links a').forEach(a => {
    const href = a.getAttribute('href').split('?')[0];
    if (href === currentPage || (currentPage === '' && href === 'index.html') || (currentPage === 'index.html' && href === '/')) {
      a.classList.add('active');
    }
  });

  // Preserve theme in nav links
  const variant = getVariant();
  document.querySelectorAll('.nav__links a, .hero__cta, .footer a[href$=".html"]').forEach(a => {
    const href = a.getAttribute('href');
    if (href && href.endsWith('.html') && !href.includes('theme=')) {
      a.setAttribute('href', href + '?theme=' + variant);
    }
  });
}

// ─── Scroll Reveal ────────────────────────────────────────
function initScrollReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ─── Utility ──────────────────────────────────────────────
function el(tag, attrs, children) {
  attrs = attrs || {};
  children = children || [];
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(function(pair) {
    var k = pair[0], v = pair[1];
    if (k === 'className') e.className = v;
    else if (k === 'textContent') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v);
    else e.setAttribute(k, v);
  });
  children.forEach(function(c) {
    if (typeof c === 'string') e.appendChild(document.createTextNode(c));
    else if (c) e.appendChild(c);
  });
  return e;
}

function safeText(str) {
  var d = document.createElement('div');
  d.textContent = str || '';
  return d.textContent;
}

function makeInitialsPlaceholder(name) {
  var initials = (name || '').split(' ').map(function(n) { return n[0]; }).join('');
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">' +
    '<rect width="160" height="160" fill="#e5e7eb"/>' +
    '<text x="80" y="90" text-anchor="middle" fill="#9ca3af" font-size="32" font-family="sans-serif">' +
    initials + '</text></svg>'
  );
}

// ─── Home Page Renderers ──────────────────────────────────
function renderHeroInfo() {
  var data = window.LAB_DATA;
  if (!data) return;

  var heroH1 = document.getElementById('hero-lab-name');
  var heroTag = document.getElementById('hero-tagline');
  if (heroH1) heroH1.textContent = data.labInfo.name;
  if (heroTag) heroTag.textContent = data.labInfo.tagline;
}

function renderThemes(containerId) {
  var container = document.getElementById(containerId);
  if (!container || !window.LAB_DATA) return;

  var themes = window.LAB_DATA.researchThemes || [];
  container.textContent = '';

  themes.forEach(function(theme, i) {
    var card = el('div', { className: 'theme-card reveal' }, [
      el('div', { className: 'theme-card__image' }, [
        el('img', { src: theme.image || ('images/themes/theme-' + (i+1) + '.png'), alt: safeText(theme.name), loading: 'lazy' })
      ]),
      el('div', { className: 'theme-card__body' }, [
        el('h3', { textContent: theme.name }),
        el('p', { textContent: theme.summary }),
        el('span', { className: 'theme-card__tag', textContent: theme.tag || 'Research Theme' })
      ])
    ]);
    container.appendChild(card);
  });
}

function renderTeamPreview(containerId) {
  var container = document.getElementById(containerId);
  if (!container || !window.LAB_DATA) return;

  var team = window.LAB_DATA.team || {};
  container.textContent = '';

  // Show PI + senior members + a few others (max 8)
  var preview = [];
  if (team.pi) preview.push(team.pi);
  if (team.senior) preview = preview.concat(team.senior.slice(0, 4));
  if (team.graduate) preview = preview.concat(team.graduate.slice(0, 2));
  if (team.staff) preview = preview.concat(team.staff.slice(0, 1));

  preview.slice(0, 8).forEach(function(member) {
    var imgEl = el('img', {
      className: 'team-card__avatar',
      src: member.photo || makeInitialsPlaceholder(member.name),
      alt: safeText(member.name),
      loading: 'lazy'
    });
    imgEl.onerror = function() { this.src = makeInitialsPlaceholder(member.name); };

    var card = el('div', { className: 'team-card reveal' }, [
      imgEl,
      el('div', { className: 'team-card__name', textContent: member.name + (member.credentials ? ', ' + member.credentials : '') }),
      el('div', { className: 'team-card__role', textContent: member.role || member.title || '' }),
      el('div', { className: 'team-card__focus', textContent: member.focus || '' })
    ]);
    container.appendChild(card);
  });
}

function renderMission(containerId) {
  var container = document.getElementById(containerId);
  if (!container || !window.LAB_DATA) return;
  var info = window.LAB_DATA.labInfo;
  if (info && info.mission) {
    var p = document.createElement('p');
    p.textContent = info.mission;
    container.textContent = '';
    container.appendChild(p);
  }
}

function renderNewsPreview(containerId) {
  var container = document.getElementById(containerId);
  if (!container || !window.LAB_DATA) return;

  var news = (window.LAB_DATA.news || []).slice(0, 3);
  container.textContent = '';

  news.forEach(function(item) {
    var newsEl = el('div', { className: 'news-item reveal' }, [
      el('div', { className: 'news-item__date', textContent: item.date || '' }),
      el('div', { className: 'news-item__body' }, [
        el('h3', { textContent: item.title }),
        el('p', { textContent: item.excerpt || item.description || '' })
      ])
    ]);
    container.appendChild(newsEl);
  });
}

// ─── People Page Renderers ────────────────────────────────
function renderPeopleSection(containerId) {
  var container = document.getElementById(containerId);
  if (!container || !window.LAB_DATA) return;

  var team = window.LAB_DATA.team || {};
  container.textContent = '';

  var tiers = [
    { key: 'pi', label: 'Principal Investigator', single: true },
    { key: 'senior', label: 'Postdoctoral Researchers' },
    { key: 'graduate', label: 'Graduate Students' },
    { key: 'staff', label: 'Research Staff' },
    { key: 'undergraduate', label: 'Undergraduate Researchers' },
    { key: 'alumni', label: 'Alumni' }
  ];

  tiers.forEach(function(tier) {
    var members = tier.single ? (team[tier.key] ? [team[tier.key]] : []) : (team[tier.key] || []);
    if (members.length === 0) return;

    container.appendChild(el('h2', { className: 'mb-3 reveal', textContent: tier.label }));
    var list = el('div', { className: 'people-list mb-4' });

    members.forEach(function(member) {
      var linkEls = [];
      if (member.email) linkEls.push(el('a', { href: 'mailto:' + safeText(member.email), textContent: 'Email' }));
      if (member.orcid) linkEls.push(el('a', { href: safeText(member.orcid), target: '_blank', textContent: 'ORCID' }));
      if (member.scholar) linkEls.push(el('a', { href: safeText(member.scholar), target: '_blank', textContent: 'Google Scholar' }));
      if (member.website) linkEls.push(el('a', { href: safeText(member.website), target: '_blank', textContent: 'Website' }));

      var imgEl = el('img', {
        className: 'person-card__avatar',
        src: member.photo || makeInitialsPlaceholder(member.name),
        alt: safeText(member.name),
        loading: 'lazy'
      });
      imgEl.onerror = function() { this.src = makeInitialsPlaceholder(member.name); };

      var infoChildren = [
        el('h3', { className: 'person-card__name', textContent: member.name + (member.credentials ? ', ' + member.credentials : '') }),
        el('div', { className: 'person-card__title', textContent: member.role || member.title || '' }),
        el('p', { className: 'person-card__bio', textContent: member.bio || member.focus || '' })
      ];

      if (member.currentPosition) {
        var posP = el('p', { className: 'person-card__bio mb-1' });
        var strong = el('strong', { textContent: 'Now: ' });
        posP.appendChild(strong);
        posP.appendChild(document.createTextNode(member.currentPosition));
        infoChildren.push(posP);
      }

      if (linkEls.length) {
        infoChildren.push(el('div', { className: 'person-card__links' }, linkEls));
      }

      var card = el('div', { className: 'person-card reveal' }, [
        imgEl,
        el('div', { className: 'person-card__info' }, infoChildren)
      ]);
      list.appendChild(card);
    });

    container.appendChild(list);
  });

  // Collaborators
  var collabs = window.LAB_DATA.collaborators || [];
  if (collabs.length > 0) {
    container.appendChild(el('h2', { className: 'mb-3 reveal', textContent: 'Collaborators' }));
    var collabGrid = el('div', { className: 'team-grid mb-4' });
    collabs.forEach(function(c) {
      collabGrid.appendChild(el('div', { className: 'team-card reveal' }, [
        el('div', { className: 'team-card__name', textContent: c.name }),
        el('div', { className: 'team-card__role', textContent: c.affiliation || '' }),
        el('div', { className: 'team-card__focus', textContent: c.area || '' })
      ]));
    });
    container.appendChild(collabGrid);
  }
}

// ─── Publications Page Renderer ───────────────────────────
function renderPublications(containerId) {
  var container = document.getElementById(containerId);
  if (!container || !window.LAB_DATA) return;

  var pubs = window.LAB_DATA.publications || [];
  container.textContent = '';

  // Get unique themes for filters
  var themeSet = {};
  pubs.forEach(function(p) { if (p.theme) themeSet[p.theme] = true; });
  var themes = Object.keys(themeSet);

  if (themes.length > 0) {
    var filters = el('div', { className: 'pub-filters' });
    filters.appendChild(el('button', { className: 'pub-filter-btn active', 'data-filter': 'all', textContent: 'All' }));
    themes.forEach(function(t) {
      filters.appendChild(el('button', { className: 'pub-filter-btn', 'data-filter': t, textContent: t }));
    });
    container.appendChild(filters);

    filters.addEventListener('click', function(e) {
      if (!e.target.classList.contains('pub-filter-btn')) return;
      filters.querySelectorAll('.pub-filter-btn').forEach(function(b) { b.classList.remove('active'); });
      e.target.classList.add('active');
      var filter = e.target.dataset.filter;
      container.querySelectorAll('.pub-item').forEach(function(item) {
        item.style.display = (filter === 'all' || item.dataset.theme === filter) ? '' : 'none';
      });
      container.querySelectorAll('.pub-year-header').forEach(function(header) {
        var sibling = header.nextElementSibling;
        var anyVisible = false;
        while (sibling && !sibling.classList.contains('pub-year-header')) {
          if (sibling.style.display !== 'none') anyVisible = true;
          sibling = sibling.nextElementSibling;
        }
        header.style.display = anyVisible ? '' : 'none';
      });
    });
  }

  // Group by year
  var byYear = {};
  pubs.forEach(function(p) {
    var y = p.year || 'Unknown';
    if (!byYear[y]) byYear[y] = [];
    byYear[y].push(p);
  });

  var years = Object.keys(byYear).sort(function(a, b) { return b - a; });
  years.forEach(function(year) {
    container.appendChild(el('div', { className: 'pub-year-header', textContent: year }));
    byYear[year].forEach(function(pub) {
      var linkEls = [];
      if (pub.pmid) linkEls.push(el('a', { href: 'https://pubmed.ncbi.nlm.nih.gov/' + pub.pmid + '/', target: '_blank', textContent: 'PubMed' }));
      if (pub.doi) linkEls.push(el('a', { href: 'https://doi.org/' + pub.doi, target: '_blank', textContent: 'DOI' }));

      var itemChildren = [
        el('div', { className: 'pub-item__title', textContent: pub.title }),
        el('div', { className: 'pub-item__authors', textContent: pub.authors || '' }),
        el('div', { className: 'pub-item__journal', textContent: pub.journal || '' })
      ];
      if (linkEls.length) itemChildren.push(el('div', { className: 'pub-item__links' }, linkEls));

      var item = el('div', { className: 'pub-item reveal', 'data-theme': pub.theme || '' }, itemChildren);
      container.appendChild(item);
    });
  });
}

// ─── Opportunities Page Renderer ──────────────────────────
function renderOpportunities(containerId) {
  var container = document.getElementById(containerId);
  if (!container || !window.LAB_DATA) return;

  var opps = window.LAB_DATA.opportunities || [];
  container.textContent = '';

  opps.forEach(function(opp) {
    var items = (opp.items || []).map(function(item) { return el('li', { textContent: item }); });
    var cardChildren = [
      el('h3', { textContent: opp.title }),
      el('p', { textContent: opp.description || '' })
    ];
    if (items.length) cardChildren.push(el('ul', {}, items));

    container.appendChild(el('div', { className: 'opp-card reveal' }, cardChildren));
  });
}

// ─── News Page Renderer ───────────────────────────────────
function renderNews(containerId) {
  var container = document.getElementById(containerId);
  if (!container || !window.LAB_DATA) return;

  var news = window.LAB_DATA.news || [];
  container.textContent = '';

  news.forEach(function(item) {
    var titleEl;
    if (item.url) {
      titleEl = el('h3', {}, [el('a', { href: safeText(item.url), target: '_blank', textContent: item.title })]);
    } else {
      titleEl = el('h3', { textContent: item.title });
    }

    var newsEl = el('div', { className: 'news-item reveal' }, [
      el('div', { className: 'news-item__date', textContent: item.date || '' }),
      el('div', { className: 'news-item__body' }, [
        titleEl,
        el('p', { textContent: item.excerpt || item.description || '' })
      ])
    ]);
    container.appendChild(newsEl);
  });
}

// ─── Initialize ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  var variant = getVariant();
  loadVariantCSS(variant);
  initNav();

  // Detect page and render content
  var page = (window.location.pathname.split('/').pop() || 'index.html').replace('.html', '');

  switch (page) {
    case 'index':
    case '':
      renderHeroInfo();
      renderThemes('themes-container');
      renderTeamPreview('team-preview');
      renderMission('mission-text');
      renderNewsPreview('news-preview');
      break;
    case 'people':
      renderPeopleSection('people-container');
      break;
    case 'publications':
      renderPublications('publications-container');
      break;
    case 'opportunities':
      renderOpportunities('opportunities-container');
      break;
    case 'news':
      renderNews('news-container');
      break;
  }

  // Init scroll reveal after content is rendered
  requestAnimationFrame(function() { initScrollReveal(); });
});
