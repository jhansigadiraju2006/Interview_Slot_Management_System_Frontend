import { api, session } from './api.js';

const app = document.getElementById('app');

/* ---------- helpers ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hhmm = (t) => String(t || '').slice(0, 5);
const toDate = (d) => { const [y, m, dd] = String(d).split('-').map(Number); return new Date(y, m - 1, dd); };
const longDate = (d) => toDate(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const todayIso = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };
const endedAt = (date, end) => new Date(`${date}T${hhmm(end)}:00`) < new Date();
const stamp = (iso) => (iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');

function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

async function run(btn, fn) {
  if (btn) btn.disabled = true;
  try { return await fn(); }
  catch (e) { toast(e.message, 'err'); }
  finally { if (btn && btn.isConnected) btn.disabled = false; }
}

const chip = (status) => `<span class="chip ${esc(status)}">${esc(status.toLowerCase())}</span>`;

function slotTicket(s, actionHtml) {
  const d = toDate(s.date);
  return `<li class="ticket">
    <div class="stub"><span class="dow">${d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
      <span class="day">${d.getDate()}</span><span class="mon">${d.toLocaleDateString('en-IN', { month: 'short' })}</span></div>
    <div class="info"><strong>${hhmm(s.startTime)} – ${hhmm(s.endTime)}</strong>
      <span class="muted">${esc(longDate(s.date))}${s.recruiterName ? ` · with ${esc(s.recruiterName)}` : ''}</span></div>
    <div class="act">${actionHtml || ''}</div>
  </li>`;
}

/* ---------- auth views ---------- */
function authShell(title, sub, body, footer) {
  app.innerHTML = `<main class="auth">
    <section class="auth-card">
      <h1>Interview Slots</h1>
      <p class="muted">${sub}</p>
      <h2>${title}</h2>
      ${body}
      <p class="alt">${footer}</p>
    </section></main>`;
}

function viewLogin() {
  authShell('Log in', 'Book or manage interview time in one place.', `
    <form data-form="login" class="stack">
      <label>Email<input name="email" type="email" required autocomplete="email"></label>
      <label>Password<input name="password" type="password" required autocomplete="current-password"></label>
      <button class="btn primary" type="submit">Log in</button>
    </form>`, `New here? <a href="#/register">Create an account</a>`);
}

function viewRegister() {
  authShell('Create account', 'Choose the role that matches what you need to do.', `
    <form data-form="register" class="stack">
      <label>Full name<input name="name" required autocomplete="name"></label>
      <label>Email<input name="email" type="email" required autocomplete="email"></label>
      <label>Password <small class="muted">(at least 6 characters)</small>
        <input name="password" type="password" required minlength="6" autocomplete="new-password"></label>
      <fieldset class="roles">
        <legend>I am a</legend>
        <label class="radio"><input type="radio" name="role" value="CANDIDATE" checked> Candidate <small>book an interview slot</small></label>
        <label class="radio"><input type="radio" name="role" value="RECRUITER"> Recruiter <small>publish slots and see bookings</small></label>
      </fieldset>
      <button class="btn primary" type="submit">Create account</button>
    </form>`, `Already registered? <a href="#/login">Log in</a>`);
}

async function submitAuth(form, mode) {
  const f = Object.fromEntries(new FormData(form));
  const btn = form.querySelector('button[type=submit]');
  await run(btn, async () => {
    const res = mode === 'login'
      ? await api.login(f.email.trim(), f.password)
      : await api.register({ name: f.name.trim(), email: f.email.trim(), password: f.password, role: f.role });
    session.set({ token: res.token, id: res.id, name: res.name, email: res.email, role: res.role });
    location.hash = res.role === 'RECRUITER' ? '#/recruiter' : '#/candidate';
    route();
  });
}

/* ---------- shell ---------- */
function shell(user, inner) {
  app.innerHTML = `<header class="top">
      <div class="brand">Interview Slots</div>
      <div class="who"><span>${esc(user.name)}</span>${chip(user.role)}
        <button class="btn ghost" data-action="logout">Log out</button></div>
    </header>
    <main class="page" id="page">${inner}</main>`;
}

/* ---------- CANDIDATE ---------- */
const cand = { slots: [], history: [], active: null };

async function viewCandidate(user) {
  shell(user, '<p class="muted">Loading…</p>');
  await loadCandidate();
}

async function loadCandidate() {
  const page = document.getElementById('page');
  try {
    const [slots, history, active] = await Promise.all([
      api.availableSlots(),
      api.myBookings(),
      api.myActive().catch((e) => { if (e.status === 404) return null; throw e; }),
    ]);
    Object.assign(cand, { slots, history, active });
  } catch (e) { toast(e.message, 'err'); }
  if (!page.isConnected) return;

  const a = cand.active;
  const blocked = a && !endedAt(a.slotDate, a.slotEndTime);

  const activeHtml = a ? `
    <section class="panel highlight">
      <div class="panel-head"><h2>Your interview</h2>${chip(a.status)}</div>
      <ul class="tickets">${slotTicket({ date: a.slotDate, startTime: a.slotStartTime, endTime: a.slotEndTime, recruiterName: a.recruiterName },
        endedAt(a.slotDate, a.slotEndTime) ? '<span class="muted">This time has passed</span>'
          : `<button class="btn danger" data-action="cancel" data-id="${esc(a.id)}">Cancel booking</button>`)}</ul>
      <p class="muted small">Booked ${esc(stamp(a.bookedAt))}. Cancel this booking to pick a different slot.</p>
    </section>` : `
    <section class="panel"><h2>Your interview</h2><p class="muted">You have no active booking. Pick a slot below.</p></section>`;

  const slotsHtml = cand.slots.length
    ? `<ul class="tickets">${cand.slots.map((s) => slotTicket(s,
        `<button class="btn primary" data-action="book" data-id="${esc(s.id)}" ${blocked ? 'disabled title="Cancel your active booking first"' : ''}>Book</button>`)).join('')}</ul>`
    : '<p class="empty">No open slots right now. Check back after a recruiter publishes more.</p>';

  const histHtml = cand.history.length ? `
    <div class="table-wrap"><table>
      <thead><tr><th>Interview</th><th>Recruiter</th><th>Booked</th><th>Status</th></tr></thead>
      <tbody>${cand.history.map((b) => `<tr>
        <td>${esc(longDate(b.slotDate))}, ${hhmm(b.slotStartTime)}–${hhmm(b.slotEndTime)}</td>
        <td>${esc(b.recruiterName)}</td><td>${esc(stamp(b.bookedAt))}</td><td>${chip(b.status)}</td></tr>`).join('')}</tbody>
    </table></div>` : '<p class="empty">No bookings yet.</p>';

  page.innerHTML = `${activeHtml}
    <section class="panel"><div class="panel-head"><h2>Available slots</h2>
      <button class="btn ghost" data-action="refresh">Refresh</button></div>
      ${blocked ? '<p class="notice">You can hold one active interview at a time. Cancel your current booking to book another slot.</p>' : ''}
      ${slotsHtml}</section>
    <section class="panel"><h2>Booking history</h2>${histHtml}</section>`;
}

/* ---------- RECRUITER ---------- */
const rec = { slots: [], bookings: [], tab: 'slots', filter: '' };

async function viewRecruiter(user) {
  shell(user, '<p class="muted">Loading…</p>');
  await loadRecruiter();
}

async function loadRecruiter() {
  const page = document.getElementById('page');
  try {
    const [slots, bookings] = await Promise.all([api.mySlots(), api.allBookings(rec.filter)]);
    Object.assign(rec, { slots, bookings });
  } catch (e) { toast(e.message, 'err'); }
  if (!page.isConnected) return;

  const slotList = rec.slots.length
    ? `<ul class="tickets">${rec.slots.map((s) => slotTicket(s,
        `${chip(s.status)}${s.status === 'AVAILABLE'
          ? ` <button class="btn ghost" data-action="edit" data-id="${esc(s.id)}">Reschedule</button>
              <button class="btn danger-ghost" data-action="delete" data-id="${esc(s.id)}">Delete</button>` : ''}`)).join('')}</ul>`
    : '<p class="empty">You have not created any slots yet. Add your first one above.</p>';

  const bookingTable = rec.bookings.length ? `
    <div class="table-wrap"><table>
      <thead><tr><th>Candidate</th><th>Email</th><th>Interview</th><th>Recruiter</th><th>Status</th></tr></thead>
      <tbody>${rec.bookings.map((b) => `<tr>
        <td>${esc(b.candidateName)}</td><td>${esc(b.candidateEmail)}</td>
        <td>${esc(longDate(b.slotDate))}, ${hhmm(b.slotStartTime)}–${hhmm(b.slotEndTime)}</td>
        <td>${esc(b.recruiterName)}</td><td>${chip(b.status)}</td></tr>`).join('')}</tbody>
    </table></div>` : '<p class="empty">No bookings match this filter.</p>';

  const slotsTab = `
    <section class="panel"><h2>Create a slot</h2>
      <form data-form="create-slot" class="row-form">
        <label>Date<input type="date" name="date" min="${todayIso()}" required></label>
        <label>Start<input type="time" name="startTime" required></label>
        <label>End<input type="time" name="endTime" required></label>
        <button class="btn primary" type="submit">Add slot</button>
      </form></section>
    <section class="panel"><h2>My slots</h2>${slotList}</section>`;

  const bookingsTab = `
    <section class="panel"><div class="panel-head"><h2>Candidate bookings</h2>
      <label class="inline">Show
        <select data-change="filter">
          ${['', 'ACTIVE', 'CANCELLED', 'COMPLETED'].map((v) => `<option value="${v}" ${rec.filter === v ? 'selected' : ''}>${v ? v.toLowerCase() : 'all'}</option>`).join('')}
        </select></label></div>${bookingTable}</section>`;

  page.innerHTML = `
    <nav class="tabs" role="tablist">
      <button role="tab" aria-selected="${rec.tab === 'slots'}" data-action="tab" data-tab="slots">Slots (${rec.slots.length})</button>
      <button role="tab" aria-selected="${rec.tab === 'bookings'}" data-action="tab" data-tab="bookings">Bookings (${rec.bookings.length})</button>
    </nav>${rec.tab === 'slots' ? slotsTab : bookingsTab}
    <dialog id="editDlg"><form data-form="edit-slot" class="stack">
      <h2>Reschedule slot</h2><input type="hidden" name="id">
      <label>Date<input type="date" name="date" min="${todayIso()}" required></label>
      <label>Start<input type="time" name="startTime" required></label>
      <label>End<input type="time" name="endTime" required></label>
      <div class="dlg-actions"><button type="button" class="btn ghost" data-action="close-edit">Cancel</button>
        <button type="submit" class="btn primary">Save changes</button></div>
    </form></dialog>`;
}

/* ---------- router ---------- */
function route() {
  const s = session.get();
  const h = location.hash.replace(/^#\//, '');
  if (!s) {
    if (h === 'register') return viewRegister();
    if (h !== 'login') { location.replace('#/login'); return; }
    return viewLogin();
  }
  const home = s.role === 'RECRUITER' ? 'recruiter' : 'candidate';
  if (h !== home) { location.replace(`#/${home}`); return; }
  return s.role === 'RECRUITER' ? viewRecruiter(s) : viewCandidate(s);
}

/* ---------- events ---------- */
document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.form;
  const btn = form.querySelector('button[type=submit]');

  if (kind === 'login' || kind === 'register') return submitAuth(form, kind);

  const f = Object.fromEntries(new FormData(form));
  const payload = { date: f.date, startTime: f.startTime, endTime: f.endTime };

  if (kind === 'create-slot') {
    run(btn, async () => {
      await api.createSlot(payload);
      toast('Slot created');
      form.reset();
      await loadRecruiter();
    });
  } else if (kind === 'edit-slot') {
    run(btn, async () => {
      await api.updateSlot(f.id, payload);
      toast('Slot rescheduled');
      await loadRecruiter();
    });
  }
});

document.addEventListener('change', (e) => {
  if (e.target.matches('[data-change="filter"]')) { rec.filter = e.target.value; loadRecruiter(); }
});

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const { action, id, tab } = el.dataset;

  switch (action) {
    case 'logout':
      session.clear(); location.hash = '#/login'; route(); break;
    case 'refresh':
      run(el, loadCandidate); break;
    case 'book':
      // Always reload afterwards so a rejected booking (409) still shows the real database state.
      run(el, async () => {
        try { await api.book(id); toast('Slot booked'); }
        finally { await loadCandidate(); }
      });
      break;
    case 'cancel':
      if (!confirm('Cancel this booking? The slot becomes available to others again.')) return;
      run(el, async () => { await api.cancelBooking(id); toast('Booking cancelled'); await loadCandidate(); });
      break;
    case 'tab':
      rec.tab = tab; loadRecruiter(); break;
    case 'edit': {
      const s = rec.slots.find((x) => x.id === id); if (!s) return;
      const dlg = document.getElementById('editDlg');
      const f = dlg.querySelector('form');
      f.id.value = s.id; f.date.value = s.date; f.startTime.value = hhmm(s.startTime); f.endTime.value = hhmm(s.endTime);
      dlg.showModal(); break;
    }
    case 'close-edit':
      document.getElementById('editDlg').close(); break;
    case 'delete':
      if (!confirm('Delete this slot?')) return;
      run(el, async () => { await api.deleteSlot(id); toast('Slot deleted'); await loadRecruiter(); });
      break;
  }
});

window.addEventListener('hashchange', route);
window.addEventListener('auth:expired', () => { toast('Your session expired. Please log in again.', 'err'); location.hash = '#/login'; route(); });
route();
