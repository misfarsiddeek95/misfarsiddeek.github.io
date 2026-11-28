(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Heading stars catch the light once as they come into view ---------- */
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const stars = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-lit');
        stars.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -15% 0px' });
    document.querySelectorAll('.head-star').forEach((star) => stars.observe(star));
  }

  /* ---------- Projects: filters, counts, show more ---------- */
  const FIRST_VIEW = 9;
  const filters = document.querySelectorAll('[data-filter]');
  const projects = [...document.querySelectorAll('[data-category]')];
  const filterStatus = document.getElementById('filter-status');
  const showMore = document.getElementById('show-more');
  let wanted = 'all';
  let expanded = false;

  const matches = (project, filter) =>
    filter === 'all' || project.dataset.category.split(' ').includes(filter);

  const renderProjects = () => {
    let found = 0;
    projects.forEach((project) => {
      const match = matches(project, wanted);
      if (match) found += 1;
      // only the unfiltered view is shortened
      project.hidden = !match || (wanted === 'all' && !expanded && found > FIRST_VIEW);
    });
    showMore.hidden = wanted !== 'all' || projects.length <= FIRST_VIEW;
    showMore.textContent = expanded ? 'Show fewer projects' : `Show all ${projects.length} projects`;
    showMore.setAttribute('aria-expanded', String(expanded));
    return projects.filter((project) => !project.hidden).length;
  };

  // counts come from the cards, so adding a card is the only edit needed
  filters.forEach((chip) => {
    chip.querySelector('span').textContent = projects.filter((p) => matches(p, chip.dataset.filter)).length;
    chip.addEventListener('click', () => {
      wanted = chip.dataset.filter;
      filters.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
      filterStatus.textContent = `${renderProjects()} projects shown`;
    });
  });
  document.querySelectorAll('[data-project-count]').forEach((el) => { el.textContent = projects.length; });

  showMore.addEventListener('click', () => {
    expanded = !expanded;
    filterStatus.textContent = `${renderProjects()} projects shown`;
    if (!expanded) document.getElementById('projects').scrollIntoView();
  });
  renderProjects();

  /* ---------- Cards and timeline entries rise in as they arrive ---------- */
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const riseIn = (elements, options) => {
      const rise = new IntersectionObserver((entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
          entry.target.style.setProperty('--i', index);
          entry.target.classList.replace('rise-wait', 'rise-in');
          rise.unobserve(entry.target);
        });
      }, options);
      elements.forEach((element) => {
        element.classList.add('rise-wait'); // added here, so content stays visible without script
        rise.observe(element);
      });
    };
    riseIn(projects);
    // the timeline waits until an entry is well on screen, so they load one at a time
    riseIn(document.querySelectorAll('.trail > *'), { rootMargin: '0px 0px -12% 0px' });
  }

  /* ---------- Figures count up the first time they are seen ---------- */
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const COUNT_MS = 1600;
    const counting = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
        counting.unobserve(target);
        const shown = target.firstElementChild;
        const end = Number(target.dataset.end);
        let start;
        const step = (now) => {
          start ??= now;
          const progress = Math.min((now - start) / COUNT_MS, 1);
          // fast at first, settling on the last number
          shown.textContent = Math.round(end * (1 - (1 - progress) ** 3)) + target.dataset.suffix;
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });

    document.querySelectorAll('.stat').forEach((stat) => {
      const [, end, suffix] = stat.textContent.trim().match(/^(\d+)(.*)$/) ?? [];
      if (!end) return;
      // screen readers get the real figure; only the visible copy counts
      const shown = document.createElement('span');
      shown.setAttribute('aria-hidden', 'true');
      shown.textContent = `0${suffix}`;
      const real = document.createElement('span');
      real.className = 'visually-hidden';
      real.textContent = end + suffix;
      stat.replaceChildren(shown, real);
      Object.assign(stat.dataset, { end, suffix });
      counting.observe(stat);
    });
  }

  /* ---------- The closing signature writes itself when it comes into view ---------- */
  const signature = document.querySelector('.signature');
  if (signature && 'IntersectionObserver' in window && !reducedMotion.matches) {
    signature.classList.add('sign-wait'); // added here, so it stays visible without script
    // watch the footer, not the clipped signature itself
    const signing = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      signature.classList.replace('sign-wait', 'sign-now');
      signing.disconnect();
    }, { threshold: 0.4 });
    signing.observe(signature.parentElement);
  }

  /* ---------- Phone menu ---------- */
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('site-menu');

  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  };

  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- Smooth in-page navigation ---------- */
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const hash = link.getAttribute('href');
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    setMenu(false); // close first so the position below is measured correctly

    const top = hash === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: reducedMotion.matches ? 'auto' : 'smooth' });

    // keep keyboard and screen reader users where they jumped to
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    history.pushState(null, '', hash);
  });

  /* ---------- Contact form ---------- */
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const button = form.querySelector('button[type="submit"]');
  const fields = ['name', 'email', 'subject', 'message'].map((id) => document.getElementById(id));
  const FALLBACK = 'Your message was not sent. Please email asmmisfar@gmail.com instead.';

  // same limits as send-email.php, which remains the authority
  const check = (field) => {
    const value = field.value.trim();
    const label = field.labels[0].textContent;
    if (!value) return `${label} is required.`;
    if (field.minLength > 0 && value.length < field.minLength) {
      return `${label} needs at least ${field.minLength} characters.`;
    }
    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return 'Enter an address like name@example.com.';
    }
    return '';
  };

  const showError = (field, message) => {
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    document.getElementById(`${field.id}-error`).textContent = message;
  };

  const showStatus = (message, state = '') => {
    status.textContent = message;
    status.dataset.state = state;
  };

  form.noValidate = true;

  fields.forEach((field) => {
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') showError(field, check(field));
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;

    let firstInvalid = null;
    fields.forEach((field) => {
      const message = check(field);
      showError(field, message);
      if (message && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      showStatus('Check the highlighted fields.', 'error');
      firstInvalid.focus();
      return;
    }

    const body = new FormData(form);
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.textContent = 'Sending…';
    showStatus('');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(form.getAttribute('action'), {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      const result = await response.json(); // throws if PHP is not running

      if (response.ok && result.success === true) {
        form.reset();
        showStatus(result.message, 'success');
      } else {
        Object.entries(result.errors || {}).forEach(([name, message]) => {
          const field = fields.find((item) => item.id === name);
          if (field) showError(field, message);
        });
        showStatus(result.message || FALLBACK, 'error');
      }
    } catch {
      showStatus(FALLBACK, 'error');
    } finally {
      clearTimeout(timer);
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.textContent = 'Send message';
    }
  });
})();
