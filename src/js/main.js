let currentSlide = 0;
let slides = [];
let indicators = [];

function debounce(fn, wait) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const navbar = document.getElementById('navbar');
  const navbarHeight = navbar ? navbar.offsetHeight : 0;

  let currentSection = '';
  const scrollTop = window.pageYOffset;

  sections.forEach(section => {
    const sectionTop = section.offsetTop - navbarHeight - 100;
    const sectionHeight = section.offsetHeight;
    if (scrollTop >= sectionTop && scrollTop < sectionTop + sectionHeight) {
      currentSection = section.getAttribute('id');
    }
  });

  // Highlights the last menu item
  if ((window.innerHeight + window.pageYOffset) >= document.body.offsetHeight - 10) {
    currentSection = 'contact';
  }

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + currentSection);
  });
}

const debouncedUpdateActive = debounce(updateActiveNavLink, 10);

function initializeNavigation() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (mobileMenuToggle && navMenu) {
    mobileMenuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const isOpen = navMenu.classList.contains('active');
      mobileMenuToggle.innerHTML = isOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });
  }

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      const target = document.querySelector(targetId);
      if (target) {
        const offsetTop = target.offsetTop - 80;
        window.scrollTo({ top: offsetTop, behavior: 'smooth' });
        
        if (navMenu && navMenu.classList.contains('active')) {
          navMenu.classList.remove('active');
          mobileMenuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
      }
    });
  });

  function handleScroll() {
    const scrolled = window.pageYOffset > 50;
    navbar && navbar.classList.toggle('scrolled', scrolled);
    debouncedUpdateActive();
  }
  window.addEventListener('scroll', handleScroll);
  handleScroll();
}

// Carousel
function initializeCarousel() {
  const prev = document.querySelector('[data-carousel-prev]');
  const next = document.querySelector('[data-carousel-next]');
  prev && prev.addEventListener('click', () => changeSlide(-1));
  next && next.addEventListener('click', () => changeSlide(1));

  document.querySelectorAll('.indicator').forEach((dot, i) => {
    dot.addEventListener('click', () => goToSlide(i + 1));
  });
}

function updateSlides() {
  const total = slides.length;
  if (!total) return;
  currentSlide = ((currentSlide % total) + total) % total;
  slides.forEach((s, i) => s.classList.toggle('active', i === currentSlide));
  if (indicators && indicators.length) {
    indicators.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
  }
}

function changeSlide(delta) {
  const total = slides.length;
  if (!total) return;
  var el1 = document.getElementById('project-carousel');
if (el1) el1.setAttribute('data-dir', delta > 0 ? 'next' : 'prev');
  currentSlide = ((currentSlide + delta) % total + total) % total;
  updateSlides();
}

function goToSlide(n) {
  const total = slides.length;
  if (!total) return;
  const target = Math.max(0, Math.min(total - 1, n - 1));
  var el2 = document.getElementById('project-carousel');
if (el2) el2.setAttribute('data-dir', target > currentSlide ? 'next' : 'prev');
  currentSlide = target;
  updateSlides();
}

window.changeSlide = changeSlide;
window.goToSlide   = goToSlide;

// Skill cards reveal
function initSkillCardReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.skills-card').forEach(el => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.skills-card').forEach(el => io.observe(el));
}

// Dialog
function normalizeZoomDialog(dlg) {
  if (!dlg) return;
  let stage = dlg.querySelector('.img-stage');
  const firstImg = dlg.querySelector('img');
  if (!stage) {
    stage = document.createElement('div');
    stage.className = 'img-stage';
    if (firstImg) {
      dlg.insertBefore(stage, firstImg);
      stage.appendChild(firstImg);
    } else {
      dlg.appendChild(stage);
    }
  }
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-modal]');
  if (!t) return;
  e.preventDefault();

  const dlg = document.getElementById(t.dataset.modal);
  if (!dlg || typeof dlg.showModal !== 'function') return;

  if (dlg.parentElement !== document.body) document.body.appendChild(dlg);

  normalizeZoomDialog(dlg);

  const img = dlg.querySelector('.img-stage img') || dlg.querySelector('img');
  if (img && t.dataset.src) img.src = t.dataset.src;

  const cap = dlg.querySelector('.img-caption');
  if (cap) {
    const h3 = cap.querySelector('h3');
    const p  = cap.querySelector('p');
    if (h3 && t.dataset.title) h3.textContent = t.dataset.title;
    if (p  && t.dataset.desc)  p.textContent  = t.dataset.desc;
  }

  if (!dlg.open) dlg.showModal();
});

document.addEventListener('click', (e) => {
  if (e.target.matches('[data-close-modal]')) {
    var dlg = e.target.closest('dialog');
if (dlg) dlg.close();
  }
});

// Contact
function initContactForm() {
  const form = document.querySelector('.contact-form form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const getTrimmed = (sel) => {
        const el = form.querySelector(sel);
        return el ? el.value.trim() : '';
      };
      
      const name    = getTrimmed('input[type="text"]');
      const email   = getTrimmed('input[type="email"]');
      const message = getTrimmed('textarea');
    if (name && email && message) {
      alert("Thank you for your message! We'll get back to you soon.");
      form.reset();
    } else {
      alert('Please fill in all fields.');
    }
  });
}

function preventDummySocialLinksScroll() {
    document
      .querySelectorAll('.social-links a[href="#"], .social-links a[href=""], .social-links a:not([href])')
      .forEach(a => a.addEventListener('click', (e) => e.preventDefault()));
  }


document.addEventListener('DOMContentLoaded', () => {

  slides = Array.from(document.querySelectorAll('.carousel-slide'));
  indicators = Array.from(document.querySelectorAll('.indicator'));
  const activeIdx = slides.findIndex(s => s.classList.contains('active'));
  currentSlide = activeIdx >= 0 ? activeIdx : 0;

  initializeNavigation();
  initializeCarousel();
  initSkillCardReveal();
  preventDummySocialLinksScroll();
  initContactForm();

  // Click blank area to close dialog
  document.querySelectorAll('dialog').forEach(dlg => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  });

  normalizeZoomDialog(document.getElementById('project-zoom'));

  updateSlides();
});

window.addEventListener('resize', debounce(updateActiveNavLink, 250));
