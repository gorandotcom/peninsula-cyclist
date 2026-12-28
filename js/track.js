/* Peninsula Cyclist click tracking (GoatCounter events).
   Counts clicks that leave the site (shop, café, club, sponsor and race links) and "Add to calendar" choices,
   so each partner's monthly report can show real clicks. Events appear in GoatCounter under paths like:
     click/palo-alto-bicycles/website     click/alices-restaurant/directions     cal/morning
   No personal data is sent: only the event name and the page it happened on. */
(() => {
  const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['\u2019]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'link';
  const text = el => (el && el.textContent || '').replace(/\s+/g, ' ').trim();

  function send(path, title) {
    const gc = window.goatcounter;
    if (!gc || typeof gc.count !== 'function') return;
    try { gc.count({ path: path, title: title, event: true }); } catch (e) { /* never break a click */ }
  }

  function calendarEvent(href) {
    let m;
    if ((m = /cal\/rides\/([\w-]+)\.ics/.exec(href))) return ['cal/' + m[1], 'Calendar: ' + m[1] + ' (Apple/Outlook)'];
    if ((m = /cal\/races\/([\w-]+)\.ics/.exec(href))) return ['cal/race/' + m[1], 'Calendar: race ' + m[1]];
    if (/cal\/races\.ics|webcal%3A|^webcal:/.test(href)) return ['cal/race-feed', 'Calendar: race feed subscription'];
    if (/calendar\.google\.com\/calendar\/render/.test(href)) {
      const t = new URL(href).searchParams.get('text') || 'ride';
      return ['cal/google/' + slug(t), 'Calendar: ' + t + ' (Google)'];
    }
    return null;
  }

  function nameFor(a) {
    const tagged = a.closest('[data-track]');
    if (tagged) return tagged.dataset.track;
    const place = a.closest('.place');
    if (place && place.querySelector('h4')) return text(place.querySelector('h4'));
    if (a.matches('.race')) return text(a.querySelector('strong')) || 'race';
    const t = text(a).replace(/[→›»]+$/, '').trim();
    const generic = /^(website|directions|directions to the start|shop options|ride info|view route|view announcement|details|register|more)$/i;
    if (t && t.length <= 60 && !generic.test(t)) return t;
    const h1 = document.querySelector('h1');
    if (/to the start/i.test(t) && h1 && text(h1)) return text(h1);
    // Generic button text: name it after the nearest heading of the card or section it sits in.
    for (let el = a.parentElement, i = 0; el && el !== document.body && i < 5; el = el.parentElement, i++) {
      const h = el.querySelector('h2, h3, h4');
      if (h && text(h)) return text(h);
    }
    if (h1 && text(h1)) return text(h1);
    try { return new URL(a.href).hostname.replace(/^www\./, ''); } catch (e) { return 'link'; }
  }

  document.addEventListener('click', ev => {
    const a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    const cal = calendarEvent(a.href || href);
    if (cal) return send(cal[0], cal[1]);
    if (/^mailto:/i.test(href)) {
      const subj = (/subject=([^&]*)/i.exec(href) || [])[1];
      return send('click/email/' + slug(subj ? decodeURIComponent(subj) : 'contact'), 'Email link');
    }
    let u;
    try { u = new URL(a.href); } catch (e) { return; }
    if (!/^https?:$/.test(u.protocol) || u.host === location.host) return;
    const kind = /google\.[a-z.]+\/maps|maps\.apple\.com/.test(u.href) ? 'directions' : 'website';
    const name = nameFor(a);
    send('click/' + slug(name) + '/' + kind, name + ' · ' + kind + ' · from ' + location.pathname);
  }, true);
})();
