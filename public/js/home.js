/* Homepage interactions: Growth Engine tier picker and the Leak Finder. */
(function () {
  'use strict';

  /* ---------- tier picker (ARIA tabs, arrow-key navigation) ---------- */
  const picker = document.querySelector('[data-tier-picker]');
  if (picker) {
    const tabs = [...picker.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const next = tabs[(i + step + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  }

  /* ---------- Leak Finder ---------- */
  const typeBox = document.getElementById('lf-type');
  const painBox = document.getElementById('lf-pain');
  if (!typeBox || !painBox) return;

  // Leaks we see most often, by type of business. Patterns from Apex audits, worded as likelihoods.
  const leaksByType = {
    medical: {
      label: 'Medical or aesthetic practice',
      leaks: [
        ['No online booking after hours', 'Patients decide in the evening. If they cannot book or request a consultation then, many book elsewhere.'],
        ['Treatment pages that do not answer questions', 'People want cost guidance, recovery time and who will treat them before they enquire.'],
        ['A Google profile with few recent reviews', 'Patients compare practices on Google Maps first, and recent reviews carry the most weight.'],
      ],
    },
    trade: {
      label: 'Trade or home service',
      leaks: [
        ['Missed calls while you are on a job', 'If nobody answers, the customer phones the next name on Google within minutes.'],
        ['Not showing on Google Maps in your suburbs', 'Most local searches end on the map, and the top few listings get most of the calls.'],
        ['No photos of real work', 'Customers trust a business they can see. Before-and-after photos do more than any slogan.'],
      ],
    },
    shop: {
      label: 'Shop or e-commerce brand',
      leaks: [
        ['A slow store on mobile data', 'Most South African shoppers browse on their phones. Every extra second loses buyers.'],
        ['A checkout with too many steps', 'Unexpected costs or forced sign-ups are among the most common reasons carts are abandoned.'],
        ['Social posts that do not lead to products', 'Followers who like a post need one tap to buy, or the moment passes.'],
      ],
    },
    professional: {
      label: 'Professional service (legal, finance, property)',
      leaks: [
        ['A website that does not explain who you help', 'People hire specialists. If your site lists everything, it convinces nobody in particular.'],
        ['Slow replies to new enquiries', 'The first firm to respond usually gets the meeting.'],
        ['Little proof of experience', 'Clear credentials, matters handled and published thinking build the trust that wins clients.'],
      ],
    },
    b2b: {
      label: 'B2B, logistics or industrial',
      leaks: [
        ['No quick way to request a quote', 'Buyers want to send a request in a minute, not hunt for an email address.'],
        ['Services described too vaguely', 'Procurement teams shortlist suppliers who state capacity, routes and certifications plainly.'],
        ['Invisible in search for specific services', 'Buyers search for the exact job. Pages for each service are how you show up for it.'],
      ],
    },
    nonprofit: {
      label: 'Non-profit or NPO',
      leaks: [
        ['Donating takes too many steps', 'Every extra form field or redirect costs donations, especially on a phone.'],
        ['Impact that is hard to see', 'Donors give again when they can see where their money went, in photos and stories.'],
        ['Quiet social media between campaigns', 'Regular updates keep supporters close, so appeals land when you need them.'],
      ],
    },
  };

  // What the visitor's main frustration adds: the leak we would check first.
  const pains = {
    enquiries: ['Not enough enquiries', ['Visitors who leave without contacting you', 'We check whether your site makes it obvious what you do and how to reach you within seconds.']],
    cold: ['Enquiries that go cold', ['Replies that come too late', 'Most enquiries go to whoever answers first. An instant reply, even automated, keeps the conversation alive.']],
    reviews: ['Too few Google reviews', ['Nobody asks for reviews', 'Most happy customers will leave a review if asked at the right moment with a direct link.']],
    google: ['Not found on Google', ['Pages that Google cannot match to searches', 'Each service and area you cover needs its own clear page and a complete Google Business Profile.']],
    time: ['No time for marketing', ['Marketing that depends on your spare time', 'When posting and follow-up rely on you, they stop the moment the business gets busy.']],
  };

  const state = { type: null, pain: null };

  const makeOption = (box, group, key, label) => {
    const id = `lf-${group}-${key}`;
    const wrap = document.createElement('label');
    wrap.className = 'lf-option';
    wrap.htmlFor = id;
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = `lf-${group}`;
    input.id = id;
    input.value = key;
    input.addEventListener('change', () => { state[group] = key; render(); });
    const text = document.createElement('span');
    text.textContent = label;
    wrap.append(input, text);
    box.appendChild(wrap);
  };

  Object.entries(leaksByType).forEach(([key, v]) => makeOption(typeBox, 'type', key, v.label));
  Object.entries(pains).forEach(([key, v]) => makeOption(painBox, 'pain', key, v[0]));

  const result = document.getElementById('lf-result');
  const title = document.getElementById('lf-result-title');
  const list = document.getElementById('lf-result-list');

  function render() {
    if (!state.type || !state.pain) return;
    const typeLeaks = leaksByType[state.type].leaks;
    const first = pains[state.pain][1];
    const picks = [first, ...typeLeaks.filter(([name]) => name !== first[0])].slice(0, 3);
    title.textContent = `Three leaks we usually find in a ${leaksByType[state.type].label.toLowerCase()}`;
    list.replaceChildren(...picks.map(([name, why]) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = name;
      const p = document.createElement('span');
      p.textContent = why;
      li.append(strong, p);
      return li;
    }));
    result.hidden = false;
  }
})();
