// ===== TOAST =====
function showToast(msg, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  toast.innerHTML = `<i class="fa-solid ${icons[type]}"></i> ${msg}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ===== MODALS =====
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function switchModal(from, to) { closeModal(from); openModal(to); }
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

// ===== NAV =====
function toggleMenu() {
  const links = document.querySelector('.nav-links');
  links.classList.toggle('open');
}

// ===== AUTH =====
function generateCustomerId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'LL-';
  for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const existing = JSON.parse(localStorage.getItem('ll_user') || 'null');
  const user = existing || { name: email.split('@')[0], email, customerId: generateCustomerId() };
  localStorage.setItem('ll_user', JSON.stringify(user));
  closeModal('loginModal');
  showToast('Welcome back, ' + user.name + '!', 'success');
  setTimeout(() => window.location.href = 'dashboard.html', 800);
}

function handleSignup(e) {
  e.preventDefault();
  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim();
  const customerId = generateCustomerId();
  const user     = { name, email, customerId };
  localStorage.setItem('ll_user', JSON.stringify(user));
  closeModal('signupModal');

  // Show Customer ID modal
  const cidEl = document.getElementById('displayCustomerId');
  if (cidEl) {
    cidEl.textContent = customerId;
    openModal('customerIdModal');
  } else {
    showToast('Account created! Your ID: ' + customerId, 'success');
    setTimeout(() => window.location.href = 'dashboard.html', 1000);
  }
}

function copyCustomerId() {
  const id = document.getElementById('displayCustomerId')?.textContent || '';
  navigator.clipboard.writeText(id).then(() => showToast('Customer ID copied!', 'success'));
}

function proceedToDashboard() {
  closeModal('customerIdModal');
  showToast('Welcome to LIFE LINE! 🎉', 'success');
  setTimeout(() => window.location.href = 'dashboard.html', 600);
}

function logout() {
  localStorage.removeItem('ll_user');
  showToast('Logged out.', 'info');
  setTimeout(() => window.location.href = 'index.html', 600);
}

function getUser() {
  return JSON.parse(localStorage.getItem('ll_user') || '{"name":"Patient","email":""}');
}

// ===== STORAGE HELPERS =====
function getReports() { return JSON.parse(localStorage.getItem('ll_reports') || '[]'); }
function saveReports(r) { localStorage.setItem('ll_reports', JSON.stringify(r)); }
function getReminders() { return JSON.parse(localStorage.getItem('ll_reminders') || '[]'); }
function saveReminders(r) { localStorage.setItem('ll_reminders', JSON.stringify(r)); }
function getConsultations() { return JSON.parse(localStorage.getItem('ll_consults') || '[]'); }
function saveConsultations(c) { localStorage.setItem('ll_consults', JSON.stringify(c)); }

// ===== DASHBOARD =====
function loadDashboard() {
  const user = getUser();
  const nameEl = document.getElementById('userName');
  if (nameEl) nameEl.textContent = user.name;

  // Show customer ID badge if element exists
  const cidBadge = document.getElementById('dashCustomerId');
  if (cidBadge && user.customerId) cidBadge.textContent = user.customerId;

  const reports = getReports();
  const reminders = getReminders();
  const appointments = reminders.filter(r => r.kind === 'appointment');
  const consults = getConsultations();

  const rc = document.getElementById('reportCount');
  const rmc = document.getElementById('reminderCount');
  const ac = document.getElementById('appointmentCount');
  const cc = document.getElementById('consultCount');
  if (rc) rc.textContent = reports.length;
  if (rmc) rmc.textContent = reminders.filter(r => r.kind === 'medicine').length;
  if (ac) ac.textContent = appointments.length;
  if (cc) cc.textContent = consults.length;

  // Upcoming reminders
  const dashRem = document.getElementById('dashReminders');
  if (dashRem) {
    if (reminders.length === 0) {
      dashRem.innerHTML = '<p class="empty-msg">No reminders set. <a href="reminders.html">Add one</a></p>';
    } else {
      dashRem.innerHTML = reminders.slice(0, 4).map(r => `
        <div class="dash-item">
          <i class="fa-solid ${r.kind === 'medicine' ? 'fa-pills' : 'fa-calendar-check'}"></i>
          <div>
            <strong>${r.name}</strong>
            <div style="font-size:0.8rem;color:var(--muted)">${r.time || r.date || ''} ${r.freq || ''}</div>
          </div>
        </div>`).join('');
    }
  }

  // Recent reports
  const dashRep = document.getElementById('dashReports');
  if (dashRep) {
    if (reports.length === 0) {
      dashRep.innerHTML = '<p class="empty-msg">No reports uploaded. <a href="reports.html">Upload one</a></p>';
    } else {
      dashRep.innerHTML = reports.slice(-4).reverse().map(r => `
        <div class="dash-item">
          <i class="fa-solid fa-file-medical"></i>
          <div>
            <strong>${r.name}</strong>
            <div style="font-size:0.8rem;color:var(--muted)">${r.type} · ${r.date || 'No date'}</div>
          </div>
        </div>`).join('');
    }
  }

  // Health tips
  const tips = [
    'Drink at least 8 glasses of water daily.',
    'Take a 10-minute walk after meals.',
    'Get 7–8 hours of sleep each night.',
    'Avoid skipping breakfast.',
    'Practice deep breathing for stress relief.'
  ];
  const tipsEl = document.getElementById('healthTips');
  if (tipsEl) {
    tipsEl.innerHTML = tips.map(t => `
      <div class="tip-item"><i class="fa-solid fa-leaf"></i><span>${t}</span></div>`).join('');
  }
}

// ===== REPORTS =====
function saveReport() {
  const name = document.getElementById('reportName').value.trim();
  const type = document.getElementById('reportType').value;
  const date = document.getElementById('reportDate').value;
  const doctor = document.getElementById('reportDoctor').value.trim();
  const notes = document.getElementById('reportNotes').value.trim();
  const fileInput = document.getElementById('fileInput');

  if (!name || !type) { showToast('Please fill in report name and type.', 'error'); return; }

  const reports = getReports();
  const fileName = fileInput.files[0] ? fileInput.files[0].name : null;
  reports.push({ id: Date.now(), name, type, date, doctor, notes, fileName });
  saveReports(reports);

  // Reset form
  ['reportName','reportDate','reportDoctor','reportNotes'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('reportType').value = '';
  fileInput.value = '';

  showToast('Report saved successfully!', 'success');
  renderReports();
}

function renderReports() {
  const list = document.getElementById('reportsList');
  if (!list) return;
  let reports = getReports();

  const search = (document.getElementById('searchReports')?.value || '').toLowerCase();
  const filterType = document.getElementById('filterType')?.value || '';
  if (search) reports = reports.filter(r => r.name.toLowerCase().includes(search) || r.type.toLowerCase().includes(search));
  if (filterType) reports = reports.filter(r => r.type === filterType);

  if (reports.length === 0) {
    list.innerHTML = '<p class="empty-msg center">No reports found.</p>';
    return;
  }

  list.innerHTML = reports.reverse().map(r => `
    <div class="report-card">
      <div class="report-card-header">
        <div class="report-icon"><i class="fa-solid fa-file-medical"></i></div>
        <div>
          <h4>${r.name}</h4>
          <div class="report-type">${r.type}</div>
        </div>
      </div>
      <div class="report-meta">
        ${r.date ? `<span><i class="fa-solid fa-calendar"></i> ${r.date}</span>` : ''}
        ${r.doctor ? `<span><i class="fa-solid fa-user-doctor"></i> ${r.doctor}</span>` : ''}
        ${r.fileName ? `<span><i class="fa-solid fa-paperclip"></i> ${r.fileName}</span>` : ''}
      </div>
      <div class="report-actions">
        <button class="btn-view" onclick="viewReport(${r.id})"><i class="fa-solid fa-eye"></i> View</button>
        <button class="btn-download" onclick="downloadReport(${r.id})"><i class="fa-solid fa-download"></i> Download</button>
        <button class="btn-delete" onclick="deleteReport(${r.id})"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>`).join('');
}

function filterReports() { renderReports(); }

function viewReport(id) {
  const report = getReports().find(r => r.id === id);
  if (!report) return;
  document.getElementById('viewReportTitle').textContent = report.name;
  document.getElementById('viewReportContent').innerHTML = `
    <p><strong>Type:</strong> ${report.type}</p>
    <p><strong>Date:</strong> ${report.date || 'Not specified'}</p>
    <p><strong>Doctor / Hospital:</strong> ${report.doctor || 'Not specified'}</p>
    <p><strong>File:</strong> ${report.fileName || 'No file attached'}</p>
    <p><strong>Notes:</strong> ${report.notes || 'None'}</p>`;
  openModal('viewReportModal');
}

function downloadReport(id) {
  const report = getReports().find(r => r.id === id);
  if (!report) return;
  const content = `LIFE LINE - Medical Report\n\nName: ${report.name}\nType: ${report.type}\nDate: ${report.date}\nDoctor: ${report.doctor}\nNotes: ${report.notes}`;
  const blob = new Blob([content], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${report.name.replace(/\s+/g, '_')}.txt`;
  a.click();
  showToast('Report downloaded.', 'success');
}

function deleteReport(id) {
  if (!confirm('Delete this report?')) return;
  saveReports(getReports().filter(r => r.id !== id));
  showToast('Report deleted.', 'info');
  renderReports();
}

function handleFileUpload(e) {
  const file = e.target.files[0];
  if (file) {
    document.getElementById('reportName').value = document.getElementById('reportName').value || file.name.replace(/\.[^.]+$/, '');
    showToast(`File "${file.name}" selected.`, 'info');
  }
}

function dragOver(e) { e.preventDefault(); document.getElementById('uploadBox').classList.add('drag-over'); }
function dropFile(e) {
  e.preventDefault();
  document.getElementById('uploadBox').classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) {
    document.getElementById('fileInput').files = e.dataTransfer.files;
    document.getElementById('reportName').value = document.getElementById('reportName').value || file.name.replace(/\.[^.]+$/, '');
    showToast(`File "${file.name}" ready to save.`, 'info');
  }
}

// ===== REMINDERS =====
function switchTab(name, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-' + name).classList.add('active');
}

function addReminder(kind) {
  let reminder = { id: Date.now(), kind };
  if (kind === 'medicine') {
    const name = document.getElementById('medName').value.trim();
    if (!name) { showToast('Enter medicine name.', 'error'); return; }
    reminder.name = name;
    reminder.dosage = document.getElementById('medDosage').value;
    reminder.time = document.getElementById('medTime').value;
    reminder.freq = document.getElementById('medFreq').value;
    reminder.start = document.getElementById('medStart').value;
    reminder.end = document.getElementById('medEnd').value;
    reminder.notes = document.getElementById('medNotes').value;
    ['medName','medDosage','medTime','medStart','medEnd','medNotes'].forEach(id => document.getElementById(id).value = '');
  } else {
    const doctor = document.getElementById('apptDoctor').value.trim();
    if (!doctor) { showToast('Enter doctor name.', 'error'); return; }
    reminder.name = doctor;
    reminder.specialty = document.getElementById('apptSpecialty').value;
    reminder.hospital = document.getElementById('apptHospital').value;
    reminder.date = document.getElementById('apptDate').value;
    reminder.time = document.getElementById('apptTime').value;
    reminder.notes = document.getElementById('apptNotes').value;
    ['apptDoctor','apptSpecialty','apptHospital','apptDate','apptTime','apptNotes'].forEach(id => document.getElementById(id).value = '');
  }
  const reminders = getReminders();
  reminders.push(reminder);
  saveReminders(reminders);
  showToast('Reminder added!', 'success');
  renderReminders();
  checkBrowserNotification(reminder);
}

function renderReminders() {
  const reminders = getReminders();
  const medList = document.getElementById('medicineList');
  const apptList = document.getElementById('appointmentList');

  const meds = reminders.filter(r => r.kind === 'medicine');
  const appts = reminders.filter(r => r.kind === 'appointment');

  if (medList) {
    medList.innerHTML = meds.length === 0
      ? '<p class="empty-msg">No medication reminders yet.</p>'
      : meds.map(r => `
        <div class="reminder-item">
          <div class="reminder-item-info">
            <h4><i class="fa-solid fa-pills" style="color:var(--primary)"></i> ${r.name}</h4>
            <p>${r.dosage || ''} · ${r.freq || ''}</p>
            ${r.notes ? `<p style="font-style:italic">${r.notes}</p>` : ''}
          </div>
          <div class="reminder-item-badge">
            <span class="reminder-time">${r.time || 'No time set'}</span>
            <button class="btn-del-reminder" onclick="deleteReminder(${r.id})">Remove</button>
          </div>
        </div>`).join('');
  }

  if (apptList) {
    apptList.innerHTML = appts.length === 0
      ? '<p class="empty-msg">No appointments scheduled yet.</p>'
      : appts.map(r => `
        <div class="reminder-item">
          <div class="reminder-item-info">
            <h4><i class="fa-solid fa-user-doctor" style="color:var(--purple)"></i> ${r.name}</h4>
            <p>${r.specialty || ''} · ${r.hospital || ''}</p>
            ${r.notes ? `<p style="font-style:italic">${r.notes}</p>` : ''}
          </div>
          <div class="reminder-item-badge">
            <span class="reminder-time">${r.date || ''} ${r.time || ''}</span>
            <button class="btn-del-reminder" onclick="deleteReminder(${r.id})">Remove</button>
          </div>
        </div>`).join('');
  }
}

function deleteReminder(id) {
  saveReminders(getReminders().filter(r => r.id !== id));
  showToast('Reminder removed.', 'info');
  renderReminders();
}

function checkBrowserNotification(reminder) {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    new Notification('LIFE LINE Reminder', {
      body: `${reminder.name} - ${reminder.time || reminder.date || ''}`,
      icon: ''
    });
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(p => {
      if (p === 'granted') new Notification('LIFE LINE Reminder', { body: reminder.name });
    });
  }
}

// ===== DOCTORS DATA =====
const DOCTORS = [
  { id: 1, name: 'Dr. Riswana N', specialty: 'Cardiologist', rating: 4.9, reviews: 120, exp: '12 years', fee: '$50', available: true, color: '#e0f2fe', iconColor: '#0284c7' },
  { id: 2, name: 'Dr. Sanafer Rakshana N', specialty: 'Neurologist', rating: 4.8, reviews: 98, exp: '10 years', fee: '$60', available: true, color: '#f0fdf4', iconColor: '#16a34a' },
  { id: 3, name: 'Dr. Priya S', specialty: 'General Physician', rating: 4.9, reviews: 210, exp: '8 years', fee: '$35', available: true, color: '#fdf4ff', iconColor: '#9333ea' },
  { id: 4, name: 'Dr. Anisha A', specialty: 'Orthopedic', rating: 4.7, reviews: 85, exp: '15 years', fee: '$70', available: false, color: '#fff7ed', iconColor: '#ea580c' },
  { id: 5, name: 'Dr. Shiva S', specialty: 'Dermatologist', rating: 4.8, reviews: 143, exp: '9 years', fee: '$45', available: true, color: '#fef9c3', iconColor: '#ca8a04' },
  { id: 6, name: 'Dr. Ramakrishnan K', specialty: 'Pediatrician', rating: 4.9, reviews: 176, exp: '11 years', fee: '$40', available: true, color: '#ecfdf5', iconColor: '#059669' },
  { id: 7, name: 'Dr. Sanjay V', specialty: 'Psychiatrist', rating: 4.7, reviews: 92, exp: '7 years', fee: '$55', available: false, color: '#fdf2f8', iconColor: '#db2777' },
  { id: 8, name: 'Dr. Kishore Kumar S', specialty: 'Cardiologist', rating: 4.6, reviews: 67, exp: '14 years', fee: '$65', available: true, color: '#eff6ff', iconColor: '#2563eb' },
];

let selectedDoctor = null;

function renderDoctors() {
  const list = document.getElementById('doctorsList');
  if (!list) return;
  let docs = [...DOCTORS];
  const search = (document.getElementById('searchDoctors')?.value || '').toLowerCase();
  const spec = document.getElementById('filterSpecialty')?.value || '';
  if (search) docs = docs.filter(d => d.name.toLowerCase().includes(search) || d.specialty.toLowerCase().includes(search));
  if (spec) docs = docs.filter(d => d.specialty === spec);

  list.innerHTML = docs.map(d => `
    <div class="doctor-card">
      <div class="doctor-avatar" style="background:${d.color}">
        <i class="fa-solid fa-user-doctor" style="color:${d.iconColor}"></i>
      </div>
      <h3>${d.name}</h3>
      <span class="specialty">${d.specialty}</span>
      <div class="rating"><i class="fa-solid fa-star"></i> ${d.rating} (${d.reviews} reviews)</div>
      <p style="font-size:0.82rem;color:var(--muted);margin-bottom:4px"><i class="fa-solid fa-briefcase-medical"></i> ${d.exp} experience</p>
      <p style="font-size:0.82rem;color:var(--muted);margin-bottom:8px"><i class="fa-solid fa-indian-rupee-sign"></i> Consultation: ${d.fee}</p>
      <p class="${d.available ? 'available' : 'unavailable'}">
        <i class="fa-solid fa-circle" style="font-size:0.6rem"></i> ${d.available ? 'Available Now' : 'Unavailable'}
      </p>
      <button class="btn-primary" ${!d.available ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''} onclick="openBooking(${d.id})">
        <i class="fa-solid fa-calendar-check"></i> Book Consultation
      </button>
    </div>`).join('');
}

function filterDoctors() { renderDoctors(); }

function openBooking(doctorId) {
  selectedDoctor = DOCTORS.find(d => d.id === doctorId);
  if (!selectedDoctor) return;
  document.getElementById('bookingDoctorInfo').innerHTML = `
    <div class="doctor-avatar" style="background:${selectedDoctor.color}">
      <i class="fa-solid fa-user-doctor" style="color:${selectedDoctor.iconColor}"></i>
    </div>
    <div>
      <h4>${selectedDoctor.name}</h4>
      <p>${selectedDoctor.specialty} · ${selectedDoctor.fee}</p>
    </div>`;
  openModal('bookingModal');
}

function confirmBooking(e) {
  e.preventDefault();
  const name = document.getElementById('bookingName').value;
  const date = document.getElementById('bookingDate').value;
  const time = document.getElementById('bookingTime').value;
  const reason = document.getElementById('bookingReason').value;
  const type = document.querySelector('input[name="consultType"]:checked').value;

  const consults = getConsultations();
  consults.push({ id: Date.now(), doctor: selectedDoctor.name, specialty: selectedDoctor.specialty, patient: name, date, time, reason, type });
  saveConsultations(consults);

  // Also add to reminders
  const reminders = getReminders();
  reminders.push({ id: Date.now() + 1, kind: 'appointment', name: selectedDoctor.name, specialty: selectedDoctor.specialty, date, time, notes: reason });
  saveReminders(reminders);

  closeModal('bookingModal');
  document.getElementById('confirmDetails').textContent =
    `Your ${type} consultation with ${selectedDoctor.name} is booked for ${date} at ${time}.`;
  openModal('confirmModal');

  if (type === 'video') {
    setTimeout(() => {
      closeModal('confirmModal');
      startVideoCall(selectedDoctor.name);
    }, 2000);
  }
}

// ===== VIDEO CALL =====
function startVideoCall(doctorName) {
  document.getElementById('callDoctorName').textContent = doctorName;
  document.getElementById('callStatus').textContent = 'Connecting...';
  openModal('videoModal');
  setTimeout(() => {
    const status = document.getElementById('callStatus');
    if (status) status.textContent = 'Connected';
  }, 2000);
}

function endCall() {
  closeModal('videoModal');
  showToast('Call ended.', 'info');
}

let micOn = true, camOn = true;
function toggleMic() {
  micOn = !micOn;
  const btn = document.getElementById('micBtn');
  btn.innerHTML = `<i class="fa-solid ${micOn ? 'fa-microphone' : 'fa-microphone-slash'}"></i>`;
  btn.classList.toggle('muted', !micOn);
}
function toggleCam() {
  camOn = !camOn;
  const btn = document.getElementById('camBtn');
  btn.innerHTML = `<i class="fa-solid ${camOn ? 'fa-video' : 'fa-video-slash'}"></i>`;
  btn.classList.toggle('muted', !camOn);
}
function toggleChat() {
  const chat = document.getElementById('callChat');
  chat.style.display = chat.style.display === 'none' ? 'block' : 'none';
}
function sendChatMsg() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;
  const msgs = document.getElementById('chatMessages');
  msgs.innerHTML += `<div class="chat-msg sent">${msg}</div>`;
  input.value = '';
  msgs.scrollTop = msgs.scrollHeight;
  setTimeout(() => {
    msgs.innerHTML += `<div class="chat-msg received">Thank you, I'll note that down.</div>`;
    msgs.scrollTop = msgs.scrollHeight;
  }, 1200);
}
