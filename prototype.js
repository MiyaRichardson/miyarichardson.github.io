/* =========================================================
   1. CollectCare: a working phone, used in two places
      - data-mode="test"  the usability test on the homepage
      - data-mode="final" the finished design in the case study
   2. MealMaster: the "choose how you cook" panel
========================================================= */

const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS = {
  bell: icon('M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4'),
  renew: icon('M4 11a8 8 0 0 1 14-5l2 2M20 4v4h-4M20 13a8 8 0 0 1-14 5l-2-2M4 20v-4h4'),
  calendar: icon('M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'),
  clock: icon('M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3 2'),
  tick: icon('M5 13l5 5L20 7'),
  file: icon('M6 3h9l4 4v14H6zM12 10v7M8.5 13.5h7'),
  back: icon('M20 12H4M10 6l-6 6 6 6'),
  next: icon('M9 5l7 7-7 7'),
};
const SLOTS = ['9:00 to 9:30', '9:30 to 10:00', '10:00 to 10:30', '10:30 to 11:00', '11:00 to 11:30', '11:30 to 12:00'];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const medicines = (status = '') => `
  <ul class="p-card p-meds">
    <li><b>Amoxicillin 500mg</b><span>21 capsules</span><small>Take one capsule three times daily</small>${status}</li>
    <li><b>Salbutamol 100mcg</b><span>1 inhaler</span><small>Use two puffs as needed</small>${status}</li>
  </ul>`;

const SCREENS = {
  home: ({ draft }) => `
    <p class="p-title" tabindex="-1">My prescription</p>
    <div class="p-card p-hello">${ICONS.renew}<p><b>Good morning Miya,</b>You have two prescriptions that need renewing.</p></div>
    <p class="p-label"><span data-part="label">${draft ? 'Prescription due' : 'Prescription to be renewed'}</span></p>
    ${medicines()}
    <div class="p-actions">
      <button type="button" class="p-main" data-go="book">${ICONS.calendar}Book a pickup time</button>
      ${draft ? '<button type="button" class="p-second" data-go="checkin" data-part="checkin">Check in at pharmacy</button>' : ''}
    </div>`,

  slots: ({ slot }) => `
    <button type="button" class="p-back" data-go="home" aria-label="Back">${ICONS.back}</button>
    <p class="p-title" tabindex="-1">Book pickup time</p>
    <p class="p-intro">Your prescription will be ready to collect by your selected time slot.</p>
    <div class="p-slots">${SLOTS.map((time, i) => `
      <button type="button" data-slot="${i}" aria-pressed="${i === slot}">${ICONS.clock}<span>${time}</span>${i === slot ? ICONS.tick : ICONS.next}</button>`).join('')}
    </div>
    <div class="p-actions"><button type="button" class="p-main" data-go="confirm" ${slot === null ? 'disabled' : ''}>Confirm pickup time</button></div>`,

  preparing: ({ slot }) => `
    <p class="p-title" tabindex="-1">My prescription</p>
    <div class="p-card p-status is-amber">${ICONS.file}<p><b>Prescription being prepared</b>Ready to collect by<br><strong>${SLOTS[slot]}</strong></p></div>
    <p class="p-label"><span>Your prescription</span></p>
    ${medicines('<em class="amber">Preparing</em>')}`,

  ready: () => `
    <p class="p-title" tabindex="-1">My prescription</p>
    <div class="p-card p-status is-green">${ICONS.tick}<p><b>Ready for collection</b>Good news! It’s waiting for you at the pharmacy.</p></div>
    <p class="p-label"><span>Your prescription</span></p>
    ${medicines('<em class="green">Ready</em>')}
    <div class="p-actions"><button type="button" class="p-main" data-go="collect">Pick up prescription</button></div>`,

  collected: () => `
    <div class="p-done">${ICONS.tick}<p class="p-title" tabindex="-1">Prescription collected</p><p>Thank you! Your prescription has been collected.</p></div>
    <div class="p-actions"><button type="button" class="p-main" data-go="restart">Back to home</button></div>`,
};

function makePhone(root, onEvent) {
  const screen = root.querySelector('.p-screen');
  const state = { name: 'home', draft: root.dataset.version === 'draft', slot: null };

  function show(name, changes = {}, focus = true) {
    Object.assign(state, changes, { name });
    screen.innerHTML = `<div class="p-bell">${ICONS.bell}</div>` + SCREENS[name](state);
    if (focus) screen.querySelector('.p-title')?.focus({ preventScroll: true });
    onEvent('screen', state);
  }

  screen.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.slot) {
      const chosen = Number(button.dataset.slot);
      show('slots', { slot: chosen }, false);
      screen.querySelector(`[data-slot="${chosen}"]`).focus({ preventScroll: true });
      return;
    }
    const go = button.dataset.go;
    if (onEvent('tap', state, go) === false) return;
    if (go === 'book') show('slots');
    if (go === 'home') show('home');
    if (go === 'confirm') show('preparing');
    if (go === 'collect') show('collected');
    if (go === 'restart') show('home', { slot: null });
  });

  return {
    state, show,
    mark: (part) => screen.querySelector(`[data-part="${part}"]`)?.classList.add('is-marked'),
    strike: (part) => screen.querySelector(`[data-part="${part}"]`)?.classList.add('is-struck'),
  };
}


/* ---------- Homepage: the usability test ---------- */

const test = document.querySelector('[data-mode="test"]');

if (test) {
  const card = test.querySelector('.test-card');
  let step = 'intro';

  // On small screens, bring the top of the phone back into view when it changes
  const bringIntoView = () => {
    if (innerWidth <= 600) test.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  };

  const phone = makePhone(test, (type, state, go) => {
    if (type === 'tap') {
      if (step === 'task2') {
        step = 'task2-done';
        phone.mark('checkin');
        say('Task 2 of 3', '', go === 'checkin'
          ? 'There’s no booking to check in for yet. My testers asked about this button too.'
          : 'That works. But people asked me why they could check in before choosing a time.',
        [['changes', 'Show me what you changed']]);
        return false;
      }
      return step === 'task3';           // the phone only responds when it's needed
    }
    if (type === 'screen' && step === 'task3' && state.name === 'slots' && state.slot === null) bringIntoView();
    if (type === 'screen' && step === 'task3' && state.name === 'preparing') {
      bringIntoView();
      step = 'end';
      say('Task complete', 'In my first round, people missed three tasks. After my changes, nobody missed any.', '',
        [['read', 'Read how I did it'], ['intro', 'Start again', 'quiet']], false);
    }
    return true;
  });

  // Fill in the card: a heading, plain text, a handwritten note and some buttons
  function say(title, text, note, buttons, focus = true) {
    card.innerHTML = '';
    const add = (tag, content, className) => {
      const el = document.createElement(tag);
      el.textContent = content;
      if (className) el.className = className;
      card.append(el);
      return el;
    };
    const heading = add('h2', title);
    heading.tabIndex = -1;
    if (text) add('p', text);
    if (note) add('p', note, 'note');
    const row = add('div', '', 'test-buttons');
    buttons.forEach(([action, label, style]) => {
      const el = document.createElement(action === 'read' ? 'a' : 'button');
      el.textContent = label;
      el.className = style === 'quiet' ? 'quiet' : 'button';
      if (action === 'read') el.href = 'case-study-collectcare.html#testing';
      else { el.type = 'button'; el.dataset.do = action; }
      row.append(el);
    });
    if (focus) heading.focus({ preventScroll: true });
  }

  const actions = {
    intro() {
      step = 'intro';
      phone.show('home', { draft: true, slot: null }, false);
      say('Try the usability test', 'Five people tested this screen for me. Try the same tasks and see what I learned. It takes 30 seconds.', '',
        [['start', 'Start the test'], ['changes', 'Skip to the changes', 'quiet']]);
    },
    start() {
      step = 'task1';
      say('Task 1 of 3', 'Look at the screen. Is this prescription ready to collect?', '',
        [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']]);
      card.querySelector('.test-buttons').classList.add('is-row');
    },
    yes: () => answer('It isn’t. It needs renewing first, and my testers found this unclear too.'),
    no: () => answer('You’re right, it needs renewing. But my testers couldn’t tell.'),
    unsure: () => answer('My testers couldn’t tell either. It needs renewing.'),
    task2() {
      step = 'task2';
      phone.show('home', {}, false);
      say('Task 2 of 3', 'You want to collect at 10:00. What would you press first? Tap it on the phone.', '', []);
    },
    changes() {
      step = 'changing';
      phone.show('home', { draft: true }, false);
      bringIntoView();
      phone.strike('label');
      phone.strike('checkin');
      say('What I changed', '', 'I rewrote the label and took away the early check-in button.', []);
      setTimeout(() => {
        step = 'task3';
        phone.show('home', { draft: false }, false);
        phone.mark('label');
        say('Task 3 of 3', 'Now the label says what needs to happen, and there’s one thing to press. Book the 10:00 slot on the phone.', '', [], false);
      }, calm ? 0 : 1700);
    },
  };
  function answer(note) {
    phone.mark('label');
    say('Task 1 of 3', '', note, [['task2', 'Next task']]);
  }

  phone.show('home', {}, false);

  card.addEventListener('click', (event) => {
    const action = event.target.closest('[data-do]')?.dataset.do;
    if (action) actions[action]();
  });
}


/* ---------- CollectCare case study: try the finished design ---------- */

const finished = document.querySelector('[data-mode="final"]');

if (finished) {
  const skip = finished.querySelector('[data-skip]');
  const phone = makePhone(finished, (type, state) => {
    if (type === 'screen') skip.hidden = state.name !== 'preparing';
    return true;
  });
  phone.show('home', {}, false);
  skip.addEventListener('click', () => phone.show('ready'));
}


/* ---------- MealMaster: choose how you cook ---------- */

const cook = document.querySelector('.cook');

if (cook) {
  const listen = cook.querySelector('[data-listen]');
  const count = cook.querySelector('[data-count]');
  const boxes = [...cook.querySelectorAll('.cook-list input')];
  const stop = () => { window.speechSynthesis?.cancel(); listen.textContent = 'Read it to me'; };

  listen.addEventListener('click', () => {
    if (!window.speechSynthesis) { listen.textContent = 'Your browser can’t read aloud'; return; }
    if (speechSynthesis.speaking) { stop(); return; }
    const speech = new SpeechSynthesisUtterance(cook.querySelector('[data-step]').textContent);
    speech.lang = 'en-GB';
    speech.rate = 0.95;
    speech.onend = stop;
    speechSynthesis.speak(speech);
    listen.textContent = 'Stop';
  });

  cook.addEventListener('change', (event) => {
    if (event.target.name === 'cook-mode') stop();
    const added = boxes.filter((box) => box.checked).length;
    count.textContent = added === boxes.length ? `All ${boxes.length} added` : `${added} of ${boxes.length} added`;
  });
}
