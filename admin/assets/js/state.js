/* ============================================================
   Msanii — Shared State Manager & Seed Data
   Artist-Owned Event Ticketing & QR Verification System
   Pure localStorage / sessionStorage state layer (no backend)
   Multi-event support: each event owns its ticket tiers.
   ============================================================ */

const MSANII_STORAGE = {
  SEED: 'msanii_seed_done',
  ARTIST: 'msanii_artist',
  EVENTS: 'msanii_events',
  TICKETS: 'msanii_tickets',
  PAYOUT: 'msanii_payout',
  LEDGER: 'msanii_ledger'
};

const DEFAULT_ARTIST = {
  id: 'artist-001',
  name: 'Maya Sol',
  tagline: 'Neo-Soul • Live Experience',
  bio: 'Maya Sol is a genre-blurring neo-soul vocalist and producer whose live shows have become the must-see event of the season. Expect sultry vocals, live instrumentation, and an unforgettable night.',
  instagram: '@mayasolmusic',
  twitter: '@mayasolmusic',
  email: 'artist@demo.com'
};

const DEFAULT_EVENT = {
  id: 'evt-001',
  title: 'Midnight Garden — Live in Concert',
  date: '2025-03-15',
  startTime: '20:00',
  endTime: '23:00',
  doors: 'Doors open at 7:00 PM',
  venue: 'The Echo Hall • Downtown',
  venueAddress: '458 Harmony Boulevard, Downtown',
  description: 'An intimate, candlelit evening of neo-soul and live instrumentation. Maya Sol headlines with special guests. Limited capacity — once they are gone, they are gone.',
  image: 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'1200\' height=\'800\' viewBox=\'0 0 1200 800\'%3E%3Cdefs%3E%3ClinearGradient id=\'g\' x1=\'0\' y1=\'0\' x2=\'1\' y2=\'1\'%3E%3Cstop offset=\'0\' stop-color=\'%23eff6ff\'/%3E%3Cstop offset=\'0.5\' stop-color=\'%23e0e7ff\'/%3E%3Cstop offset=\'1\' stop-color=\'%23fce7f3\'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=\'1200\' height=\'800\' fill=\'url(%23g)\'/%3E%3Ccircle cx=\'220\' cy=\'180\' r=\'160\' fill=\'%2360a5fa\' opacity=\'0.35\'/%3E%3Ccircle cx=\'900\' cy=\'140\' r=\'200\' fill=\'%23a78bfa\' opacity=\'0.30\'/%3E%3Ccircle cx=\'1000\' cy=\'650\' r=\'220\' fill=\'%23f472b6\' opacity=\'0.25\'/%3E%3Ccircle cx=\'120\' cy=\'650\' r=\'120\' fill=\'%2334d399\' opacity=\'0.30\'/%3E%3C/svg%3E',
  totalCapacity: 165,
  tiers: [
    { id: 'tier-1', name: 'Early Bird', price: 45, quantity: 100, sold: 34, perks: 'General admission · Early entry', active: true },
    { id: 'tier-2', name: 'VIP Backstage', price: 120, quantity: 50, sold: 12, perks: 'Backstage access · Artist meet & greet · Priority entry', active: true },
    { id: 'tier-3', name: 'VVIP Table', price: 350, quantity: 15, sold: 4, perks: 'Reserved table · Bottle service · VIP lounge access', active: true }
  ]
};

const DEFAULT_EVENT_2 = {
  id: 'evt-002',
  title: 'Acoustic Sunrise — Intimate Set',
  date: '2025-03-15',
  startTime: '18:00',
  endTime: '19:30',
  doors: 'Doors open at 5:30 PM',
  venue: 'The Sunset Lounge • Westside',
  venueAddress: '120 Dusk Avenue, Westside',
  description: 'A warm, acoustic pre-show set with close-up vocals and minimal staging. An intimate morning/evening gathering before the main event.',
  image: 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'1200\' height=\'800\' viewBox=\'0 0 1200 800\'%3E%3Cdefs%3E%3ClinearGradient id=\'h\' x1=\'0\' y1=\'0\' x2=\'1\' y2=\'1\'%3E%3Cstop offset=\'0\' stop-color=\'%23fce7f3\'/%3E%3Cstop offset=\'0.5\' stop-color=\'%23e0e7ff\'/%3E%3Cstop offset=\'1\' stop-color=\'%23d1fae5\'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=\'1200\' height=\'800\' fill=\'url(%23h)\'/%3E%3Ccircle cx=\'200\' cy=\'200\' r=\'180\' fill=\'%23f472b6\' opacity=\'0.30\'/%3E%3Ccircle cx=\'850\' cy=\'180\' r=\'220\' fill=\'%2360a5fa\' opacity=\'0.28\'/%3E%3Ccircle cx=\'1000\' cy=\'700\' r=\'200\' fill=\'%23a78bfa\' opacity=\'0.30\'/%3E%3Ccircle cx=\'180\' cy=\'720\' r=\'140\' fill=\'%2334d399\' opacity=\'0.30\'/%3E%3C/svg%3E',
  totalCapacity: 60,
  tiers: [
    { id: 'tier-4', name: 'General Admission', price: 35, quantity: 45, sold: 8, perks: 'General admission · Early entry', active: true },
    { id: 'tier-5', name: 'VIP Front Row', price: 90, quantity: 15, sold: 2, perks: 'Front row · Priority entry · Meet & greet', active: true }
  ]
};

const DEFAULT_EVENTS = [DEFAULT_EVENT, DEFAULT_EVENT_2];

const DEFAULT_PAYOUT = {
  accountHolder: 'Maya Sol',
  bank: 'First Metro Bank',
  accountNumber: '**** 8294',
  currency: 'USD'
};

/* ---------- low level helpers ---------- */
function msaniiGet(key, def) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? def : JSON.parse(raw);
  } catch (e) {
    return def;
  }
}

function msaniiSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ---------- events ---------- */
function msaniiGetArtist() {
  const a = msaniiGet(MSANII_STORAGE.ARTIST, null);
  return a || DEFAULT_ARTIST;
}

function msaniiSaveArtist(artist) {
  msaniiSet(MSANII_STORAGE.ARTIST, artist);
  window.dispatchEvent(new CustomEvent('msanii:artist-update', { detail: artist }));
  return artist;
}

function msaniiGetEvents() {
  const events = msaniiGet(MSANII_STORAGE.EVENTS, null);
  if (events && events.length) return events;
  return DEFAULT_EVENTS;
}

function msaniiSaveEvents(events) {
  msaniiSet(MSANII_STORAGE.EVENTS, events);
}

function msaniiGetEvent(eventId) {
  const events = msaniiGetEvents();
  if (!events.length) return DEFAULT_EVENT;
  if (eventId) {
    const found = events.find(e => e.id === eventId);
    if (found) return found;
  }
  return events[0];
}

function msaniiGetTiers(eventId) {
  const event = msaniiGetEvent(eventId);
  return event.tiers || [];
}

function msaniiSaveTiers(tiers, eventId) {
  const events = msaniiGetEvents();
  const event = msaniiGetEvent(eventId);
  const idx = events.findIndex(e => e.id === event.id);
  if (idx >= 0) {
    event.tiers = tiers;
    events[idx] = event;
    msaniiSaveEvents(events);
  }
}

/* ---------- formatting ---------- */
function msaniiEventWhen(ev) {
  const start = ev.startTime || '20:00';
  const end = ev.endTime || '23:00';
  const d = new Date(ev.date + 'T' + start);
  const dateStr = d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const fmt = (hm) => {
    const [h, m] = hm.split(':').map(Number);
    const ap = h >= 12 ? 'PM' : 'AM';
    const hh = h % 12 === 0 ? 12 : h % 12;
    return hh + ':' + String(m).padStart(2, '0') + ' ' + ap;
  };
  const timeStr = fmt(start) + (end !== start ? ' – ' + fmt(end) : '');
  return { dateStr, start: fmt(start), end: fmt(end), timeStr, when: dateStr + ' · ' + timeStr };
}

/* ---------- schedule conflict check ---------- */
function msaniiEventOverlaps(event, excludeId) {
  const events = msaniiGetEvents().filter(e => e.id !== excludeId);
  const start = new Date(event.date + 'T' + (event.startTime || '20:00')).getTime();
  const end = new Date(event.date + 'T' + (event.endTime || '23:00')).getTime();
  for (const other of events) {
    const oStart = new Date(other.date + 'T' + (other.startTime || '20:00')).getTime();
    const oEnd = new Date(other.date + 'T' + (other.endTime || '23:00')).getTime();
    if (start < oEnd && end > oStart) return other;
  }
  return null;
}

/* ---------- tickets ---------- */
function msaniiGetTickets() { return msaniiGet(MSANII_STORAGE.TICKETS, []); }
function msaniiGetPayout()  { return msaniiGet(MSANII_STORAGE.PAYOUT, DEFAULT_PAYOUT); }
function msaniiSavePayout(p) { msaniiSet(MSANII_STORAGE.PAYOUT, p); }
function msaniiGetLedger()  { return msaniiGet(MSANII_STORAGE.LEDGER, []); }

function msaniiGenerateTicketId() {
  return 'TKT-' + Math.floor(100000 + Math.random() * 900000);
}

function msaniiCreateTicketOrder(orderData) {
  const events = msaniiGetEvents();
  const event = events.find(e => e.id === orderData.eventId) || events[0];
  if (!event) return null;
  const tier = (event.tiers || []).find(t => t.id === orderData.tierId);
  if (!tier) return null;

  const qty = parseInt(orderData.quantity) || 1;
  if ((tier.sold || 0) + qty > tier.quantity) return null; // not enough inventory

  const ticketId = msaniiGenerateTicketId();
  const now = new Date().toISOString();

  const ticket = {
    id: ticketId,
    eventId: event.id,
    eventTitle: event.title,
    tierId: tier.id,
    tierName: tier.name,
    tierPrice: tier.price,
    attendeeName: orderData.attendeeName,
    email: orderData.email,
    phone: orderData.phone,
    quantity: qty,
    amount: tier.price * qty,
    status: 'valid',
    checkedInAt: null,
    createdAt: now,
    qrData: ticketId
  };

  const tickets = msaniiGetTickets();
  tickets.push(ticket);
  msaniiSet(MSANII_STORAGE.TICKETS, tickets);

  tier.sold = (tier.sold || 0) + qty;
  event.tiers = event.tiers;
  const eIdx = events.findIndex(e => e.id === event.id);
  events[eIdx] = event;
  msaniiSaveEvents(events);

  const ledger = msaniiGetLedger();
  ledger.unshift({
    id: 'txn-' + Date.now(),
    ticketId: ticket.id,
    attendeeName: ticket.attendeeName,
    email: ticket.email,
    tier: ticket.tierName,
    eventId: event.id,
    eventTitle: event.title,
    amount: ticket.amount,
    status: 'Wired to Artist Account',
    date: now,
    method: orderData.paymentMethod || 'Card'
  });
  msaniiSet(MSANII_STORAGE.LEDGER, ledger);

  return ticket;
}

function msaniiGetTicket(ticketId) {
  return msaniiGetTickets().find(t => t.id === ticketId);
}

function msaniiCheckIn(ticketId) {
  const tickets = msaniiGetTickets();
  const ticket = tickets.find(t => t.id === ticketId);
  if (!ticket) return { invalid: true };
  if (ticket.status === 'checked_in') {
    return { duplicate: true, ticket };
  }
  ticket.status = 'checked_in';
  ticket.checkedInAt = new Date().toISOString();
  msaniiSet(MSANII_STORAGE.TICKETS, tickets);
  return { success: true, ticket };
}

function msaniiSetTicketStatus(ticketId, status) {
  const tickets = msaniiGetTickets();
  const ticket = tickets.find(t => t.id === ticketId);
  if (!ticket) return { invalid: true };
  const previous = ticket.status;
  ticket.status = status;
  if (status === 'checked_in' && previous !== 'checked_in') {
    ticket.checkedInAt = new Date().toISOString();
  }
  if (status !== 'checked_in') {
    ticket.checkedInAt = null;
  }
  msaniiSet(MSANII_STORAGE.TICKETS, tickets);
  return { success: true, ticket, previous };
}

/* ---------- demo reset / seed ---------- */
function msaniiSeedDemoRecords() {
  const tickets = msaniiGetTickets();
  if (tickets.length > 0) return;
  const events = msaniiGetEvents();
  const ledger = [];
  const now = new Date();
  const names = [
    'Alex Rivera', 'Jordan Kim', 'Samira Hassan', 'Darius Boone', 'Camila Mendes',
    'Elijah Price', 'Zara Malik', 'Miles Carter', 'Nia Thompson', 'Omar Khalid',
    'Sofia Ruiz', 'Liam O\'Connor', 'Amina Diallo', 'Kai Watanabe', 'Leila Farouk',
    'Noah Bennett', 'Yasmin Ali', 'Felix Gardner', 'Rhea Kapoor', 'Theo Marsh',
    'Imani Brooks', 'Declan Pierce', 'Aisha Ndiaye', 'Hugo Leclerc', 'Maya Chen'
  ];
  const methods = ['Card', 'Mobile Money', 'Bank Transfer'];
  let ticketCounter = 1;
  events.forEach((ev) => {
    (ev.tiers || []).forEach((tier) => {
      let remaining = tier.sold || 0;
      while (remaining > 0) {
        const qty = remaining >= 2 && Math.random() < 0.3 ? 2 : 1;
        const actualQty = Math.min(qty, remaining);
        remaining -= actualQty;
        const name = names[ticketCounter % names.length];
        const ticketId = 'TKT-' + String(100000 + ticketCounter).padStart(6, '0');
        const createdAt = new Date(now);
        createdAt.setDate(createdAt.getDate() - Math.floor(Math.random() * 30));
        createdAt.setHours(10 + Math.floor(Math.random() * 14), Math.floor(Math.random() * 60), Math.floor(Math.random() * 60));
        const checkedIn = Math.random() < 0.25;
        let checkedInAt = null;
        if (checkedIn) {
          const ci = new Date(createdAt);
          ci.setDate(ci.getDate() + 1 + Math.floor(Math.random() * 5));
          ci.setHours(18 + Math.floor(Math.random() * 6), 0, 0);
          checkedInAt = ci.toISOString();
        }
        const ticket = {
          id: ticketId,
          eventId: ev.id,
          eventTitle: ev.title,
          tierId: tier.id,
          tierName: tier.name,
          tierPrice: tier.price,
          attendeeName: name,
          email: name.toLowerCase().replace(' ', '.') + '@example.com',
          phone: '+1 (555) ' + String(100 + Math.floor(Math.random() * 900)) + '-' + String(1000 + Math.floor(Math.random() * 9000)),
          quantity: actualQty,
          amount: tier.price * actualQty,
          status: checkedIn ? 'checked_in' : 'valid',
          checkedInAt,
          createdAt: createdAt.toISOString(),
          qrData: ticketId
        };
        tickets.push(ticket);
        ledger.unshift({
          id: 'txn-' + Date.now() + ticketCounter,
          ticketId: ticket.id,
          attendeeName: ticket.attendeeName,
          email: ticket.email,
          tier: ticket.tierName,
          eventId: ev.id,
          eventTitle: ev.title,
          amount: ticket.amount,
          status: 'Wired to Artist Account',
          date: ticket.createdAt,
          method: methods[Math.floor(Math.random() * methods.length)]
        });
        ticketCounter++;
      }
    });
  });
  msaniiSet(MSANII_STORAGE.TICKETS, tickets);
  msaniiSet(MSANII_STORAGE.LEDGER, ledger);
}

function msaniiResetDemo() {
  localStorage.removeItem(MSANII_STORAGE.SEED);
  msaniiSeed();
  if (typeof window !== 'undefined' && window.dispatchEvent) {
    window.dispatchEvent(new CustomEvent('msanii:reset'));
  }
}

function msaniiSeed() {
  if (localStorage.getItem(MSANII_STORAGE.SEED)) return;
  // Migration: older single-event/tiers data
  const legacyEvent = localStorage.getItem('msanii_event');
  const legacyTiers = localStorage.getItem('msanii_tiers');
  let events = DEFAULT_EVENTS;
  if (!localStorage.getItem(MSANII_STORAGE.EVENTS) && legacyEvent && legacyTiers) {
    try {
      const ev = JSON.parse(legacyEvent);
      ev.tiers = JSON.parse(legacyTiers);
      ev.startTime = ev.startTime || '20:00';
      ev.endTime = ev.endTime || '23:00';
      if (!ev.date) ev.date = '2025-03-15';
      events = [ev];
    } catch (e) { events = DEFAULT_EVENTS; }
  }
  localStorage.setItem(MSANII_STORAGE.ARTIST, JSON.stringify(DEFAULT_ARTIST));
  localStorage.setItem(MSANII_STORAGE.EVENTS, JSON.stringify(events));
  localStorage.setItem(MSANII_STORAGE.TICKETS, JSON.stringify([]));
  msaniiSeedDemoRecords();
  localStorage.setItem(MSANII_STORAGE.PAYOUT, JSON.stringify(DEFAULT_PAYOUT));
  localStorage.setItem(MSANII_STORAGE.LEDGER, JSON.stringify([]));
  localStorage.setItem(MSANII_STORAGE.SEED, '1');
}

/* auto-seed on first load */
if (typeof window !== 'undefined') {
  msaniiSeed();
  msaniiSeedDemoRecords();
}
