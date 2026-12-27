/* Route maps: draws data-lines on OpenStreetMap tiles with Leaflet. */
window.addEventListener('DOMContentLoaded', () => {
  if (!window.L) return;
  document.querySelectorAll('.map[data-lines]').forEach(el => {
    const lines = JSON.parse(el.dataset.lines);
    const map = L.map(el, { scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    const layers = {};
    const all = [];
    lines.forEach(l => {
      const pl = L.polyline(l.line, { color: l.color, weight: 5, opacity: .85 }).addTo(map).bindTooltip(l.name, { sticky: true });
      layers[l.name] = pl; all.push(...l.line);
      if (lines.length === 1) {
        L.circleMarker(l.line[0], { radius: 7, color: '#fff', weight: 2, fillColor: '#2f9e44', fillOpacity: 1 }).addTo(map).bindTooltip('Start');
        L.circleMarker(l.line[l.line.length - 1], { radius: 7, color: '#fff', weight: 2, fillColor: '#c92a2a', fillOpacity: 1 }).addTo(map).bindTooltip('Finish');
      }
    });
    const pins = el.dataset.pins ? JSON.parse(el.dataset.pins) : [];
    const cafeIcon = L.divIcon({ className: 'cafe-pin', html: '☕', iconSize: [28, 28], iconAnchor: [14, 14] });
    pins.forEach(p => {
      L.marker(p.ll, { icon: cafeIcon, title: p.name, alt: p.name }).addTo(map)
        .bindPopup('<b>' + p.name + '</b><br><a href="../guides/cyclist-cafes.html">Café guide</a>');
      all.push(p.ll);
    });
    map.fitBounds(L.latLngBounds(all), { padding: [20, 20] });
    document.querySelectorAll('tr[data-route]').forEach(tr => {
      tr.addEventListener('click', ev => {
        if (ev.target.closest('a')) return;
        const name = tr.dataset.route, on = !tr.classList.contains('sel');
        document.querySelectorAll('tr[data-route]').forEach(x => x.classList.toggle('sel', on && x === tr));
        Object.entries(layers).forEach(([n, pl]) => pl.setStyle({ opacity: !on || n === name ? .85 : .15, weight: on && n === name ? 7 : 5 }));
        if (on && layers[name]) { layers[name].bringToFront(); map.fitBounds(layers[name].getBounds(), { padding: [20, 20] }); }
        else map.fitBounds(L.latLngBounds(all), { padding: [20, 20] });
      });
    });
  });
});
