const MIN_FILL_TIME_MS = 4000;
const MAX_MESSAGE_LINKS = 2;
const LINK_PATTERN = /(?:https?:\/\/)?www\.|https?:\/\//gi;
const LINK_MARKUP_PATTERN = /<a\s|\[url|\[link/i;

/** Returns a message for the visitor when the submission looks like spam, otherwise an empty string. */
function findSpamProblem(data, elapsedTime) {
  const name = String(data.get('name'));
  const message = String(data.get('message'));
  const linkCount = (message.match(LINK_PATTERN) || []).length;

  if (String(data.get('_honey') || '').trim()) {
    return 'Zprávu se nepodařilo odeslat. Napište nám prosím přímo na uvedený e-mail.';
  }
  if (elapsedTime < MIN_FILL_TIME_MS) {
    return 'Formulář byl odeslán příliš rychle. Počkejte pár sekund a zkuste to znovu.';
  }
  if (name.search(LINK_PATTERN) !== -1) {
    return 'Do jména prosím nevkládejte odkazy.';
  }
  if (LINK_MARKUP_PATTERN.test(message) || linkCount > MAX_MESSAGE_LINKS) {
    return `Zpráva může obsahovat nejvýše ${MAX_MESSAGE_LINKS} odkazy a žádné HTML značky. Upravte ji prosím.`;
  }
  return '';
}

/** Builds the email: FormSubmit prints the fields as table rows in this order and hides those starting with "_". */
function buildEmailPayload(data) {
  const readField = (fieldName) => String(data.get(fieldName)).trim();
  const name = readField('name').replace(/\s+/g, ' ');
  const email = readField('email');
  const topic = readField('topic');

  return {
    Jméno: name,
    // Keep this key as "email": FormSubmit relies on it for the reply address.
    email,
    Téma: topic,
    Zpráva: readField('message'),
    Odesláno: new Date().toLocaleString('cs-CZ', {
      timeZone: 'Europe/Prague',
      dateStyle: 'long',
      timeStyle: 'short',
    }),
    _subject: `Poptávka z webu: ${topic} – ${name}`,
    _replyto: email,
    _template: 'table',
  };
}

/** Attaches the form submit handler. */
function initializeContactForm() {
  const form = document.getElementById('contact-form');
  let formStartedAt = Date.now();

  /** Validates the form and sends its contents through the configured FormSubmit service. */
  async function handleContactSubmit(event) {
    event.preventDefault();

    const note = document.getElementById('form-note');
    const data = new FormData(form);

    if (!form.reportValidity()) return;

    const spamProblem = findSpamProblem(data, Date.now() - formStartedAt);
    if (spamProblem) {
      note.textContent = spamProblem;
      return;
    }

    const recipient = window.CONTACT_FORM_CONFIG?.recipient;
    if (!recipient) {
      note.textContent = 'Odeslání zprávy není momentálně nastavené. Zavolejte nám nebo napište e-mail.';
      return;
    }

    const submitButton = form.querySelector('.FormSubmit');
    submitButton.disabled = true;
    note.textContent = 'Odesíláme zprávu…';

    try {
      const response = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(buildEmailPayload(data)),
        },
      );
      const result = await response.json();

      if (!response.ok || result.success === 'false' || result.success === false) {
        throw new Error('FormSubmit submission failed');
      }

      form.reset();
      formStartedAt = Date.now();
      note.textContent = 'Děkujeme, zpráva byla odeslána. Brzy se vám ozveme.';
    } catch {
      note.textContent = 'Odeslání se nezdařilo. Napište nám prosím přímo na uvedený e-mail.';
    } finally {
      submitButton.disabled = false;
    }
  }

  form.addEventListener('submit', handleContactSubmit);
}

/** Sets up the mobile menu and closes it after a link is selected. */
function initializeMobileNavigation() {
  const menuToggle = document.querySelector('.MenuToggle');
  const navigation = document.querySelector('nav');

  /** Updates the toggle state and shows or hides the navigation. */
  function toggleNavigation() {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';

    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    navigation.classList.toggle('NavOpen', !isOpen);
  }

  /** Closes the mobile menu after a navigation link is selected. */
  function closeNavigation() {
    navigation.classList.remove('NavOpen');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  menuToggle.addEventListener('click', toggleNavigation);
  for (const link of navigation.querySelectorAll('a')) {
    link.addEventListener('click', closeNavigation);
  }
}

/** Repeats the hero pictures once, so the moving strip can loop without a gap. */
function initializeHeroStrip() {
  const slides = document.querySelector('.HeroSlides');

  slides.after(slides.cloneNode(true));
}

/** Loads every HTML file from sections/ and inserts them together, so the page does not jump. */
async function loadSections() {
  const containers = [...document.querySelectorAll('[data-section]')];
  const parts = await Promise.all(containers.map(async ({ dataset }) => {
    const response = await fetch(`sections/${dataset.section}.html`);
    if (!response.ok) throw new Error(`Nepodařilo se načíst ${dataset.section}`);
    return response.text();
  }));

  containers.forEach((container, index) => {
    container.innerHTML = parts[index];
  });
}

/** Shows a helpful message if the browser cannot load the page sections. */
function showSectionLoadError() {
  document.querySelector('main').innerHTML =
    '<p class="LoadError">Obsah se nepodařilo načíst. Zkuste stránku obnovit, nebo nám zavolejte na <a href="tel:+420485147274">+420 485 147 274</a>.</p>';
}

document.getElementById('year').textContent = new Date().getFullYear();
initializeMobileNavigation();
loadSections()
  .then(() => {
    initializeHeroStrip();
    initializeContactForm();
    // Links such as index.html#kontakt point into a section that has only just been added.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  })
  .catch(showSectionLoadError);
