/* Keep the title stable while the existing carousel cycles its photographs. */
document.addEventListener('DOMContentLoaded', () => {
  const hero = document.querySelector('.Slider4rev3');
  if (hero && window.jQuery) {
    const $hero = window.jQuery(hero);
    $hero.carousel('pause');
    // Preserve swipe navigation; automatic slide changes make reading harder.
    $hero.carousel({ interval: false });
  }
  // The existing service tiles use an empty overlay link. Name it from its own text.
  document.querySelectorAll('.entry__grid-item').forEach(item => {
    const link = item.querySelector('.box__content-link a');
    const title = item.querySelector('.title');
    if (link && title) link.setAttribute('aria-label', title.textContent.trim());
  });
});

// Progressive enhancement: the page remains fully visible without animation.
window.addEventListener('load', () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({isIntersecting, target}) => {
      if (!isIntersecting) return;
      target.animate([{opacity:.75,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:550,easing:'cubic-bezier(.2,.65,.3,1)'});
      observer.unobserve(target);
    });
  }, {threshold:.12});
  document.querySelectorAll('main h2, .entry__grid-item .box__visual, .contact-title').forEach(e => observer.observe(e));
}, {once:true});

// Build the mobile drawer from the existing navigation so links stay in sync.
function setupMobileNavigation() {
  const header = document.querySelector('.Menu2rev2');
  const trigger = header?.querySelector('.primary__navbar-action-toggle');
  const source = header?.querySelector('.menu__list--1');
  const logo = header?.querySelector('.primary__logo');
  if (!trigger || !source || !logo || !window.HTMLDialogElement?.prototype.showModal) return;

  const mobile = matchMedia('(max-width: 1199.98px)');
  const dialog = document.createElement('dialog');
  dialog.id = 'mobile-navigation';
  dialog.className = 'mobile-nav';
  dialog.setAttribute('aria-label', 'Hovedmenu');
  dialog.innerHTML = `
    <div class="mobile-nav__panel">
      <div class="mobile-nav__header">
        <button class="mobile-nav__close" type="button" aria-label="Luk menu" autofocus></button>
      </div>
      <div class="mobile-nav__scroll">
        <nav aria-label="Hovednavigation"><ul class="mobile-nav__links"></ul></nav>
        <div class="mobile-nav__contact"></div>
      </div>
    </div>`;
  const close = dialog.querySelector('.mobile-nav__close');
  const mobileLogo = logo.cloneNode(true);
  mobileLogo.className = 'mobile-nav__logo';
  close.before(mobileLogo);

  const list = dialog.querySelector('.mobile-nav__links');
  const contact = dialog.querySelector('.mobile-nav__contact');
  const disclosures = [];
  const normalizePath = path => path.replace(/\/+$/, '');

  function copyLink(original) {
    const link = document.createElement('a');
    link.href = original.href;
    link.textContent = original.textContent.trim();
    if (link.origin === location.origin && normalizePath(link.pathname) === normalizePath(location.pathname)) {
      link.setAttribute('aria-current', 'page');
    }
    return link;
  }

  for (const [index, item] of Array.from(source.children).entries()) {
    const original = item.querySelector(':scope > .menu__link');
    if (!original) continue;
    const children = item.querySelectorAll('.menu__list--2 .menu__link[href]');
    const row = document.createElement('li');
    const label = original.textContent.trim();
    const link = original.matches('a[href]') ? copyLink(original) : null;

    if (!children.length) {
      if (!link) continue;
      if (link.protocol === 'tel:') {
        link.className = 'mobile-nav__phone';
        const icon = original.querySelector('i, svg')?.cloneNode(true);
        if (icon) link.prepend(icon);
        contact.append(link);
      } else if (index === source.children.length - 1) {
        link.className = 'mobile-nav__cta';
        contact.append(link);
      } else {
        row.append(link);
        list.append(row);
      }
      continue;
    }

    const group = document.createElement('div');
    group.className = 'mobile-nav__group';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'mobile-nav__toggle';
    if (link) {
      group.append(link);
      toggle.setAttribute('aria-label', label);
    } else {
      toggle.textContent = label;
    }
    group.append(toggle);

    const submenu = document.createElement('ul');
    submenu.className = 'mobile-nav__submenu';
    submenu.id = `mobile-nav-section-${index}`;
    toggle.setAttribute('aria-controls', submenu.id);
    for (const originalChild of children) {
      const child = document.createElement('li');
      child.append(copyLink(originalChild));
      submenu.append(child);
    }
    const setExpanded = expanded => {
      toggle.setAttribute('aria-expanded', String(expanded));
      submenu.hidden = !expanded;
    };
    setExpanded(!!submenu.querySelector('[aria-current="page"]'));
    toggle.addEventListener('click', () => {
      const shouldOpen = submenu.hidden;
      disclosures.forEach(update => update(false));
      setExpanded(shouldOpen);
    });
    disclosures.push(setExpanded);
    row.append(group, submenu);
    list.append(row);
  }

  document.body.append(dialog);
  header.classList.add('has-mobile-nav');
  trigger.classList.add('mobile-nav-trigger');
  trigger.setAttribute('aria-label', 'Åbn menu');
  trigger.setAttribute('aria-controls', dialog.id);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-haspopup', 'dialog');

  trigger.addEventListener('click', event => {
    if (!mobile.matches || dialog.open) return;
    event.stopImmediatePropagation();
    dialog.showModal();
    trigger.setAttribute('aria-expanded', 'true');
  }, true);
  async function closeDrawer() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');
    const exit = dialog.getAnimations().find(animation => animation.animationName === 'mobile-nav-exit');
    if (exit) await exit.finished.catch(() => {});
    if (dialog.open && dialog.classList.contains('is-closing')) dialog.close();
  }

  close.addEventListener('click', closeDrawer);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeDrawer();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeDrawer();
  });
  dialog.addEventListener('close', () => {
    dialog.classList.remove('is-closing');
    trigger.setAttribute('aria-expanded', 'false');
    if (mobile.matches) trigger.focus();
  });
  mobile.addEventListener('change', () => {
    if (!mobile.matches && dialog.open) dialog.close();
  });
}

document.addEventListener('DOMContentLoaded', setupMobileNavigation);

document.addEventListener('DOMContentLoaded', () => {
  const source = document.querySelector('.nav-phone-item a[href^="tel:"]');
  if (!source) return;

  document.querySelector('#ew-cta-2 .cta-flex a[href^="tel:"]')
    ?.setAttribute('aria-label', `Ring til JYSKREN på ${source.textContent.trim()}`);
});

document.addEventListener('DOMContentLoaded', () => {
  const footer = document.querySelector('.copyright__col');
  if (!footer || !window.Drupal?.eu_cookie_compliance) return;

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'footer-cookie-settings';
  settings.textContent = 'Cookies';
  settings.addEventListener('click', () => {
    document.querySelector('#sliding-popup .eu-cookie-withdraw-tab')?.click();
  });
  footer.append(settings);
});

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.quote-form');
  if (!form) return;

  const phone = form.elements.namedItem('Telefonnummer');
  const postcode = form.elements.namedItem('Postnummer');
  for (const [field, length] of [[phone, 8], [postcode, 4]]) {
    field.maxLength = length;
    field.pattern = `[0-9]{${length}}`;
    field.addEventListener('input', () => {
      const digits = field.value.replace(/\D/g, '').slice(0, field.maxLength);
      if (field.value !== digits) field.value = digits;
    });
    field.addEventListener('paste', event => {
      if (!event.clipboardData) return;
      event.preventDefault();
      let digits = event.clipboardData.getData('text').replace(/\D/g, '');
      if (field === phone) digits = digits.replace(/^(?:0045|45)(?=\d{8}$)/, '');
      const available = field.maxLength - field.value.length + field.selectionEnd - field.selectionStart;
      field.setRangeText(digits.slice(0, available), field.selectionStart, field.selectionEnd, 'end');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  const startDate = form.querySelector('input[type="date"]');
  function updateEarliestDate() {
    startDate.min = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Copenhagen', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(new Date());
  }
  updateEarliestDate();
  const dateField = startDate.closest('.quote-date');
  if (dateField) {
    const updateDatePrompt = () => dateField.classList.toggle('is-empty', !startDate.value);
    updateDatePrompt();
    startDate.addEventListener('input', updateDatePrompt);
    startDate.addEventListener('change', updateDatePrompt);
    window.addEventListener('pageshow', updateDatePrompt);
  }
  enableDanishAddressSuggestions(form);

  const area = form.querySelector('.quote-area-slider');
  const areaValue = form.querySelector('.quote-area-value');
  const exactArea = form.querySelector('.quote-area-exact');

  function updateArea() {
    const atLimit = area.value === area.max;
    const label = `${atLimit ? area.max + '+' : area.value} m²`;
    areaValue.value = label;
    area.setAttribute('aria-valuetext', label);
    exactArea.disabled = !atLimit;
    exactArea.closest('label').hidden = !atLimit;
  }

  updateArea();
  area.addEventListener('input', updateArea);

  const bathrooms = form.elements.namedItem('Antal badeværelser');
  const exactBathrooms = form.querySelector('.quote-bathrooms-exact');
  if (exactBathrooms) {
    const updateBathrooms = () => {
      exactBathrooms.disabled = bathrooms.value !== '3+';
      exactBathrooms.closest('label').hidden = exactBathrooms.disabled;
    };
    for (const choice of bathrooms) choice.addEventListener('change', updateBathrooms);
    updateBathrooms();
  }

  const steps = [...form.querySelectorAll('.quote-step')];
  const back = form.querySelector('.quote-back');
  const next = form.querySelector('.quote-next');
  const progress = form.querySelector('.quote-progress');
  let current = 0;

  function showStep(index, focus = true) {
    current = index;
    steps.forEach((step, i) => { step.hidden = i !== index; });
    back.hidden = index === 0;
    next.textContent = index === steps.length - 1 ? 'Send' : 'Næste';
    progress.hidden = false;
    progress.textContent = `Trin ${index + 1} af ${steps.length}`;
    if (focus) steps[index].querySelector('h3').focus();
  }

  form.noValidate = true;
  showStep(0, false);
  back.addEventListener('click', () => {
    form.querySelector('.quote-mail-fallback').hidden = true;
    showStep(current - 1);
  });
  form.addEventListener('input', () => { form.querySelector('.quote-mail-fallback').hidden = true; });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (next.disabled) return;
    updateEarliestDate();
    const invalid = steps[current].querySelector('input:invalid, textarea:invalid, select:invalid');
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    if (current < steps.length - 1) {
      showStep(current + 1);
      return;
    }

    const fields = new FormData(form);
    if (area.value === area.max) fields.set(area.name, exactArea.value || area.max + '+');
    if (bathrooms.value === '3+' && exactBathrooms?.value) {
      fields.set('Antal badeværelser', exactBathrooms.value);
    }
    fields.set('email', fields.get('E-mail'));
    fields.delete('E-mail');
    const days = fields.getAll('Ønskede ugedage');
    if (days.length) fields.set('Ønskede ugedage', days.join(', '));

    const error = form.querySelector('.quote-error');
    const fallback = form.querySelector('.quote-mail-fallback');
    fallback.hidden = true;
    error.hidden = true;
    back.disabled = next.disabled = true;
    next.textContent = 'Sender…';
    let openDraft = false;
    try {
      const response = await fetch('https://formspree.io/f/xwlbkoeb', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: fields
      });
      if (response.status === 429) {
        openDraft = true;
        throw new Error('Formspree rate limit');
      }
      if (!response.ok) throw new Error('Submission failed');
      const result = await response.json();
      if (result?.ok !== true) throw new Error('Submission was not confirmed');
    } catch {
      const lines = [];
      for (const [label, value] of fields) {
        if (value.trim()) lines.push(`${label}: ${value.trim()}`);
      }
      const draft = fallback.querySelector('a');
      const subject = encodeURIComponent('Forespørgsel om rengøringstilbud');
      draft.href = `mailto:info@jyskren.dk?subject=${subject}&body=${encodeURIComponent(lines.join('\r\n'))}`;
      fallback.hidden = false;
      error.hidden = openDraft;
      if (openDraft) draft.click();
      return;
    } finally {
      back.disabled = next.disabled = false;
      next.textContent = 'Send';
    }
    const confirmation = document.getElementById('contact-form-confirmation');
    const firstName = fields.get('Navn')?.trim().split(/\s+/)[0];
    if (firstName) {
      confirmation.querySelector('h2').textContent = `Tak for din henvendelse til JYSKREN, ${firstName}!`;
    }
    form.hidden = true;
    confirmation.hidden = false;
    confirmation.focus();
  });
});


function enableDanishAddressSuggestions(form) {
  const address = form.elements.namedItem('Adresse');
  const suggestions = document.createElement('datalist');
  suggestions.id = 'quote-danish-addresses';
  address.setAttribute('list', suggestions.id);
  address.after(suggestions);

  let timer;
  let request;
  let matches = new Map();

  address.addEventListener('input', () => {
    clearTimeout(timer);
    request?.abort();
    if (matches.has(address.value)) return;

    matches.clear();
    suggestions.replaceChildren();
    const query = address.value.trim();
    if (query.length < 3) return;

    timer = setTimeout(async () => {
      const controller = new AbortController();
      request = controller;
      const params = new URLSearchParams({ q: query, per_side: '6' });
      try {
        const response = await fetch(
          `https://dawa.companydata.dk/adgangsadresser/autocomplete?${params}`,
          { signal: controller.signal, referrerPolicy: 'no-referrer' }
        );
        if (!response.ok) return;
        const results = await response.json();
        if (controller.signal.aborted || address.value.trim() !== query) return;
        matches = new Map(results.map(result => [result.tekst, result.adgangsadresse]));
        suggestions.replaceChildren(...Array.from(matches.keys(), value => {
          const option = document.createElement('option');
          option.value = value;
          return option;
        }));
      } catch {
        // The address remains editable when the lookup service is unavailable.
      }
    }, 350);
  });

  function applyAddress() {
    const selected = matches.get(address.value);
    if (!selected) return;
    address.value = `${selected.vejnavn} ${selected.husnr}`;
    form.elements.namedItem('Postnummer').value = selected.postnr;
    form.elements.namedItem('By').value = selected.postnrnavn;
  }

  address.addEventListener('change', applyAddress);
  form.addEventListener('submit', applyAddress, { capture: true });
}

document.addEventListener('DOMContentLoaded', () => {
  const buttons = document.querySelector('#ew-cta-2 .cta-flex');
  const footer = document.getElementById('Footer3-606da2902b0f0');
  if (!buttons || !footer) return;

  let frame = 0;
  let lift = 0;
  function keepButtonsAboveFooter() {
    frame = 0;
    const naturalBottom = buttons.getBoundingClientRect().bottom + lift;
    lift = Math.max(0, Math.ceil(naturalBottom + 12 - footer.getBoundingClientRect().top));
    buttons.style.setProperty('--footer-contact-lift', `${lift}px`);
  }

  function schedulePositionUpdate() {
    if (!frame) frame = requestAnimationFrame(keepButtonsAboveFooter);
  }

  const observer = new ResizeObserver(schedulePositionUpdate);
  observer.observe(document.body);
  observer.observe(buttons);
  window.addEventListener('scroll', schedulePositionUpdate, { passive: true });
  window.addEventListener('resize', schedulePositionUpdate);
  keepButtonsAboveFooter();
});
