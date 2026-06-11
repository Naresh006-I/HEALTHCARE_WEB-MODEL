// ═══════════════════════════════════════════════════════════
//  LIFE LINE — Nearby Pharmacy / Hospital  (Google Maps)
//  Uses Google Maps Embed API — no API key needed for embed
// ═══════════════════════════════════════════════════════════

// Simulated nearby places (shown as cards below the map)
// In production these come from Google Places API
const SAMPLE_PLACES = {
  pharmacy: [
    { name: 'MedPlus Pharmacy',        dist: '0.3 km', open: true,  phone: '+91 98765 43210', address: '12, Anna Salai, Chennai' },
    { name: 'Apollo Pharmacy',          dist: '0.7 km', open: true,  phone: '+91 98765 11111', address: '45, Mount Road, Chennai' },
    { name: 'Himalaya Wellness Store',  dist: '1.1 km', open: true,  phone: '+91 98765 22222', address: '78, T Nagar, Chennai' },
    { name: 'Netmeds Pharmacy',         dist: '1.4 km', open: false, phone: '+91 98765 33333', address: '90, Velachery Main Rd' },
  ],
  hospital: [
    { name: 'Apollo Hospitals',         dist: '0.8 km', open: true,  phone: '+91 44 2829 3333', address: '21, Greams Lane, Chennai' },
    { name: 'Fortis Malar Hospital',    dist: '1.2 km', open: true,  phone: '+91 44 4289 2222', address: 'No.52, 1st Main Rd, Adyar' },
    { name: 'MIOT International',       dist: '2.1 km', open: true,  phone: '+91 44 4200 2288', address: '4/112, Mount Poonamallee Rd' },
    { name: 'Kauvery Hospital',         dist: '2.6 km', open: true,  phone: '+91 44 4000 6000', address: 'No.199, Luz Church Rd' },
  ],
  clinic: [
    { name: 'Himalaya Wellness Clinic', dist: '0.5 km', open: true,  phone: '+91 98765 55555', address: '5, Nungambakkam High Rd' },
    { name: 'Dr. Priya\'s Clinic',      dist: '0.9 km', open: true,  phone: '+91 98765 66666', address: '22, Kodambakkam, Chennai' },
    { name: 'LifeCare Medical Centre',  dist: '1.3 km', open: false, phone: '+91 98765 77777', address: '67, Anna Nagar West' },
    { name: 'City Health Clinic',       dist: '1.8 km', open: true,  phone: '+91 98765 88888', address: '34, Mylapore, Chennai' },
  ]
};

const ICONS = {
  pharmacy: 'fa-pills',
  hospital: 'fa-hospital',
  clinic:   'fa-stethoscope'
};

const COLORS = {
  pharmacy: 'green',
  hospital: 'blue',
  clinic:   'purple'
};

function findNearby(type) {
  const status   = document.getElementById('statusText');
  const locDiv   = document.getElementById('locationStatus');
  locDiv.className = 'location-status loading';
  status.textContent = 'Getting your location…';

  // Highlight active button
  document.querySelectorAll('.nearby-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('btn' + type.charAt(0).toUpperCase() + type.slice(1)).classList.add('active');

  if (!navigator.geolocation) {
    locDiv.className = 'location-status error';
    status.textContent = 'Geolocation is not supported by your browser.';
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => showMap(pos.coords.latitude, pos.coords.longitude, type),
    ()    => {
      // Fallback: use Chennai coordinates for demo
      locDiv.className = 'location-status warning';
      status.textContent = 'Location access denied — showing demo results for Chennai.';
      showMap(13.0827, 80.2707, type);
    },
    { timeout: 8000 }
  );
}

function showMap(lat, lng, type) {
  const status = document.getElementById('statusText');
  const locDiv = document.getElementById('locationStatus');

  // Build Google Maps embed search URL (no API key needed for basic embed)
  const query    = encodeURIComponent(`${type} near me`);
  const embedUrl = `https://maps.google.com/maps?q=${query}&ll=${lat},${lng}&z=14&output=embed`;

  // Show map
  const frame = document.getElementById('mapFrame');
  frame.src   = embedUrl;
  frame.classList.remove('hidden');
  document.getElementById('mapPlaceholder').classList.add('hidden');

  locDiv.className = 'location-status success';
  status.textContent = `Showing nearby ${type}s · Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`;

  // Show result cards
  renderNearbyCards(type);
}

function renderNearbyCards(type) {
  const section  = document.getElementById('nearbyResults');
  const title    = document.getElementById('resultsTitle');
  const list     = document.getElementById('nearbyList');
  const places   = SAMPLE_PLACES[type] || [];
  const icon     = ICONS[type];
  const color    = COLORS[type];

  title.innerHTML = `<i class="fa-solid ${icon}"></i> Nearby ${type.charAt(0).toUpperCase()+type.slice(1)}s`;
  section.classList.remove('hidden');

  list.innerHTML = places.map((p, i) => `
    <div class="nearby-card fade-in" style="animation-delay:${i * 0.08}s">
      <div class="nearby-card-icon ${color}">
        <i class="fa-solid ${icon}"></i>
      </div>
      <div class="nearby-card-info">
        <h4>${p.name}</h4>
        <p><i class="fa-solid fa-location-dot"></i> ${p.address}</p>
        <p><i class="fa-solid fa-phone"></i> ${p.phone}</p>
      </div>
      <div class="nearby-card-meta">
        <span class="nearby-dist"><i class="fa-solid fa-route"></i> ${p.dist}</span>
        <span class="nearby-status ${p.open ? 'open' : 'closed'}">
          <i class="fa-solid fa-circle" style="font-size:.5rem"></i>
          ${p.open ? 'Open Now' : 'Closed'}
        </span>
        <a href="https://www.google.com/maps/search/${encodeURIComponent(p.name)}" target="_blank" class="btn-directions">
          <i class="fa-solid fa-diamond-turn-right"></i> Directions
        </a>
      </div>
    </div>`).join('');

  // Trigger fade-in
  setTimeout(() => {
    list.querySelectorAll('.nearby-card').forEach(c => c.classList.add('visible'));
  }, 50);
}
