/* Peninsula Cyclist sponsors: the one place to switch partner spots on and off.
   Used by the home page and the ride guide pages. */
// Paying partners. Leave empty until someone signs; nothing shows while these are empty.
var SPONSORS = {
  rides: {
    // noon: { name: "Your Shop", url: "https://example.com", logo: "img/sponsors/yourshop.png" },
  },
  races: [
    // { slug: "oakland-grand-prix-6" },   // the race's NCNCA event address, after /event/
  ],
  featured: [
    // "Palo Alto Bicycles",   // exact name as shown in Shops, cafés and clubs
  ],
  banners: {
    // rides: { title: "Spring tune-up special", text: "20% off service in March.", url: "https://example.com", cta: "Book now" },
    // community: { ... }
  }
};

// Guide pages: fill "Presented by" slots.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.sp-slot[data-ride]').forEach(slot => {
    const sp = (SPONSORS.rides || {})[slot.dataset.ride];
    if (!sp || !sp.name) return;
    const safe = u => /^(https?:\/\/|img\/)/.test(u || '') ? u : '#';
    if (sp.logo) { const im = document.createElement('img'); im.src = (/^img\//.test(sp.logo) ? '../' : '') + safe(sp.logo); im.alt = ''; slot.append(im); }
    slot.append('Presented by ');
    const a = document.createElement('a'); a.textContent = sp.name; a.href = safe(sp.url); a.target = '_blank'; a.rel = 'sponsored noopener';
    slot.append(a); slot.hidden = false;
  });
});
