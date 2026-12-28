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
  name: 'Prince Indah',
  tagline: 'Ohangla • Afro-Rhumba',
  bio: 'Prince Indah is a Kenyan musician, songwriter, and composer in the Ohangla and Afro-Rhumba scenes. His single "Herawa Ni" won him the Pulse Music Video Award for Best Male Video in 2023, and he was named the Order of the Grand Warrior (OGW) in 2024. Known for vibrant, culturally rich live shows, he headlines festivals and tour dates across Kenya.',
  instagram: '@princeindah',
  twitter: '@princeindah',
  email: 'bookings@prince-indah.live'
};

const DEFAULT_EVENT = {
  id: 'evt-001',
  title: 'Malaika Musicals @ 10 Years',
  date: '2026-12-25',
  startTime: '19:00',
  endTime: '23:00',
  doors: 'Doors open at 6:00 PM',
  venue: 'The Loch Hotel • Bondo',
  venueAddress: 'The Loch Hotel, Bondo, Kenya',
  description: 'Prince Indah headlines Malaika Musicals @ 10 Years — a milestone celebration in Bondo. Expect Ohangla and Afro-Rhumba classics, live instrumentation, and a night to remember. Limited capacity — buy direct from the artist.',
  image: 'https://prince-indah.live/images/0/29860433/VividSingerattheMicrophone-SrDOA__4cGp3o7CY44Irzg.webp',
  totalCapacity: 165,
  tiers: [
    { id: 'tier-1', name: 'Early Bird', price: 6975, quantity: 100, sold: 34, perks: 'General admission · Early entry', active: true },
    { id: 'tier-2', name: 'VIP Backstage', price: 18600, quantity: 50, sold: 12, perks: 'Backstage access · Artist meet & greet · Priority entry', active: true },
    { id: 'tier-3', name: 'VVIP Table', price: 54250, quantity: 15, sold: 4, perks: 'Reserved table · Bottle service · VIP lounge access', active: true }
  ]
};

const DEFAULT_EVENT_2 = {
  id: 'evt-002',
  title: 'Tour Stop — Eldoret (Baniyas Square)',
  date: '2026-12-21',
  startTime: '19:30',
  endTime: '23:00',
  doors: 'Doors open at 6:30 PM',
  venue: 'Baniyas Square • Eldoret',
  venueAddress: 'Baniyas Square, Eldoret, Kenya',
  description: 'Prince Indah stops the tour at Baniyas Square in Eldoret — a high-energy Ohangla and Afro-Rhumba night with live instrumentation. Tickets are sold direct with the artist.',
  image: 'https://prince-indah.live/images/0/29874398/SmilingPerformerUnderWarmStageLights1-uB1fHzvkeP1IikXpqovqMA.webp',
  totalCapacity: 60,
  tiers: [
    { id: 'tier-4', name: 'General Admission', price: 5425, quantity: 45, sold: 8, perks: 'General admission · Early entry', active: true },
    { id: 'tier-5', name: 'VIP Front Row', price: 13950, quantity: 15, sold: 2, perks: 'Front row · Priority entry · Meet & greet', active: true }
  ]
};

const DEFAULT_EVENT_3 = {
  id: 'evt-003',
  title: 'Tour Stop — Migori (Kokoriko Lounge)',
  date: '2026-12-22',
  startTime: '19:00',
  endTime: '23:00',
  doors: 'Doors open at 6:00 PM',
  venue: 'Kokoriko Lounge • Migori',
  venueAddress: 'Kokoriko Lounge, Migori, Kenya',
  description: 'Prince Indah brings the Ohangla and Afro-Rhumba energy to Kokoriko Lounge in Migori. Direct artist checkout — buy your ticket straight from the artist.',
  image: 'https://prince-indah.live/images/0/29875181/PassionateSingerUnderVibrantStageLights1-obwKF8RFxrkCGSMJvKrLgg.webp',
  totalCapacity: 80,
  tiers: [
    { id: 'tier-6', name: 'General Admission', price: 4650, quantity: 60, sold: 5, perks: 'General admission', active: true },
    { id: 'tier-7', name: 'VIP', price: 12400, quantity: 20, sold: 2, perks: 'VIP seating · Priority entry', active: true }
  ]
};

const DEFAULT_EVENT_4 = {
  id: 'evt-004',
  title: 'Tour Stop — Busia (Quills Hotel)',
  date: '2026-12-23',
  startTime: '19:00',
  endTime: '23:00',
  doors: 'Doors open at 6:00 PM',
  venue: 'Quills Hotel • Busia',
  venueAddress: 'Quills Hotel, Busia, Kenya',
  description: 'Prince Indah stops the tour at Quills Hotel in Busia — a night of Ohangla and Afro-Rhumba with live instrumentation.',
  image: 'https://prince-indah.live/images/0/29875201/JoyfulSingerinGreenandWhiteCap-O4Er6n02TsiXQNCdtc2oRA.webp',
  totalCapacity: 100,
  tiers: [
    { id: 'tier-8', name: 'General Admission', price: 4650, quantity: 80, sold: 6, perks: 'General admission', active: true },
    { id: 'tier-9', name: 'VIP', price: 13175, quantity: 20, sold: 3, perks: 'VIP seating · Priority entry', active: true }
  ]
};

const DEFAULT_EVENT_5 = {
  id: 'evt-005',
  title: 'Tour Stop — Bungoma (Tourist Hotel)',
  date: '2026-12-24',
  startTime: '19:00',
  endTime: '23:00',
  doors: 'Doors open at 6:00 PM',
  venue: 'Tourist Hotel • Bungoma',
  venueAddress: 'Tourist Hotel, Bungoma, Kenya',
  description: 'Prince Indah performs live at Tourist Hotel in Bungoma — Ohangla and Afro-Rhumba classics with live instrumentation.',
  image: 'https://prince-indah.live/images/0/29875183/LaughingOrangeTracksuitHostatEvent1-AiAuTJAKHEk6mn48rs9KPA.webp',
  totalCapacity: 90,
  tiers: [
    { id: 'tier-10', name: 'General Admission', price: 4650, quantity: 70, sold: 4, perks: 'General admission', active: true },
    { id: 'tier-11', name: 'VIP', price: 12400, quantity: 20, sold: 1, perks: 'VIP seating · Priority entry', active: true }
  ]
};

const DEFAULT_EVENT_6 = {
  id: 'evt-006',
  title: 'Tour Stop — Homa-Bay (Raila Odinga Stadium)',
  date: '2026-12-26',
  startTime: '19:00',
  endTime: '23:00',
  doors: 'Doors open at 6:00 PM',
  venue: 'Raila Odinga Stadium • Homa-Bay',
  venueAddress: 'Raila Odinga Stadium, Homa-Bay, Kenya',
  description: 'Prince Indah headlines at Raila Odinga Stadium in Homa-Bay — a major Ohangla and Afro-Rhumba concert. Limited capacity — buy direct.',
  image: 'https://prince-indah.live/images/0/29875210/ElegantCouplePortraitinVibrantAttire-j6bMtMuuWuVE3AivC92LNw.webp',
  totalCapacity: 500,
  tiers: [
    { id: 'tier-12', name: 'General Admission', price: 6200, quantity: 400, sold: 20, perks: 'General admission', active: true },
    { id: 'tier-13', name: 'VIP', price: 15500, quantity: 80, sold: 5, perks: 'VIP seating · Priority entry', active: true },
    { id: 'tier-14', name: 'VVIP', price: 38750, quantity: 20, sold: 2, perks: 'VVIP lounge · Meet & greet', active: true }
  ]
};

const DEFAULT_EVENT_7 = {
  id: 'evt-007',
  title: 'Tour Stop — Kisian Junction (Capital Hill)',
  date: '2026-12-27',
  startTime: '19:00',
  endTime: '23:00',
  doors: 'Doors open at 6:00 PM',
  venue: 'Capital Hill • Kisian Junction',
  venueAddress: 'Capital Hill, Kisian Junction, Kenya',
  description: 'Prince Indah closes the tour at Capital Hill in Kisian Junction — Ohangla and Afro-Rhumba classics with live instrumentation.',
  image: 'https://prince-indah.live/images/0/29875208/FocusedSingerwithGlitteringMicrophone-SlUCdXQ76wEoUQmf61DJLg.webp',
  totalCapacity: 120,
  tiers: [
    { id: 'tier-15', name: 'General Admission', price: 4650, quantity: 90, sold: 3, perks: 'General admission', active: true },
    { id: 'tier-16', name: 'VIP', price: 12400, quantity: 30, sold: 1, perks: 'VIP seating · Priority entry', active: true }
  ]
};

const DEFAULT_EVENT_8 = {
  id: 'evt-008',
  title: 'The End Year Party — Club Da Place',
  date: '2026-12-31',
  startTime: '20:00',
  endTime: '03:00',
  doors: 'Doors open at 7:00 PM',
  venue: 'Club Da Place • Mambolea, Kisumu',
  venueAddress: 'Club Da Place, Mambolea, Kisumu, Kenya',
  description: 'Ring in the New Year with Prince Indah and Malaika Musicals at Club Da Place in Kisumu. The End Year Party — music, celebration, and a countdown to 2027.',
  image: 'https://prince-indah.live/images/0/29875375/Red-HattedPerformerUnderStageLights2-VqQtk52SrKZ2tnJHdm5QBw.webp',
  totalCapacity: 300,
  tiers: [
    { id: 'tier-17', name: 'Regular', price: 7750, quantity: 200, sold: 10, perks: 'General admission', active: true },
    { id: 'tier-18', name: 'VIP', price: 18600, quantity: 80, sold: 4, perks: 'VIP seating · Priority entry', active: true },
    { id: 'tier-19', name: 'VVIP', price: 46500, quantity: 20, sold: 1, perks: 'VVIP lounge · Meet & greet · Bottle service', active: true }
  ]
};

const DEFAULT_EVENTS = [DEFAULT_EVENT, DEFAULT_EVENT_2, DEFAULT_EVENT_3, DEFAULT_EVENT_4, DEFAULT_EVENT_5, DEFAULT_EVENT_6, DEFAULT_EVENT_7, DEFAULT_EVENT_8];


const DEFAULT_PAYOUT = {
  accountHolder: 'Prince Indah',
  bank: 'M-Pesa / Equity Bank',
  accountNumber: '**** 7790',
  currency: 'KES'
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

function msaniiGetEvents() {
  const events = msaniiGet(MSANII_STORAGE.EVENTS, null);
  if (events && events.length) {
    const fixed = events.map(function (ev) {
      if (ev.image && (ev.image.indexOf('data:') === 0 || ev.image.indexOf('placeholder') >= 0)) {
        if (ev.id === 'evt-001') {
          ev.image = 'https://prince-indah.live/images/0/29860433/VividSingerattheMicrophone-SrDOA__4cGp3o7CY44Irzg.webp';
        } else if (ev.id === 'evt-002') {
          ev.image = 'https://prince-indah.live/images/0/29874398/SmilingPerformerUnderWarmStageLights1-uB1fHzvkeP1IikXpqovqMA.webp';
        } else {
          ev.image = DEFAULT_EVENT.image;
        }
      }
      return ev;
    });
    msaniiSet(MSANII_STORAGE.EVENTS, fixed);
    // Merge in any new default events not yet present (preserves tickets)
    const existingIds = new Set(fixed.map(function (e) { return e.id; }));
    let changed = false;
    DEFAULT_EVENTS.forEach(function (def) {
      if (!existingIds.has(def.id)) {
        fixed.push(def);
        changed = true;
      }
    });
    if (changed) msaniiSet(MSANII_STORAGE.EVENTS, fixed);
    return fixed;
  }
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
  // Prefer the next upcoming event for the featured slot
  const now = Date.now();
  const upcoming = events
    .filter(e => e && e.date && new Date(e.date + 'T' + (e.startTime || '23:59') + ':00').getTime() > now)
    .sort((a, b) => new Date(a.date + 'T' + (a.startTime || '00:00')).getTime() - new Date(b.date + 'T' + (b.startTime || '00:00')).getTime());
  if (upcoming.length) return upcoming[0];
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
  var tickets = msaniiGetTickets();
  var ledger = msaniiGetLedger();
  if (ledger.length > 0) return;
  var events = msaniiGetEvents();
  var names = [
    'Alex Rivera', 'Jordan Kim', 'Samira Hassan', 'Darius Boone', 'Camila Mendes',
    'Elijah Price', 'Zara Malik', 'Miles Carter', 'Nia Thompson', 'Omar Khalid',
    'Sofia Ruiz', 'Liam O\'Connor', 'Amina Diallo', 'Kai Watanabe', 'Leila Farouk',
    'Noah Bennett', 'Yasmin Ali', 'Felix Gardner', 'Rhea Kapoor', 'Theo Marsh',
    'Imani Brooks', 'Declan Pierce', 'Aisha Ndiaye', 'Hugo Leclerc', 'Maya Chen'
  ];
  var methods = ['Card', 'Mobile Money', 'Bank Transfer'];
  var ticketCounter = 1;
  var now = new Date();
  if (tickets.length === 0) {
    events.forEach(function (ev) {
      (ev.tiers || []).forEach(function (tier) {
        var remaining = tier.sold || 0;
        while (remaining > 0) {
          var qty = remaining >= 2 && Math.random() < 0.3 ? 2 : 1;
          var actualQty = Math.min(qty, remaining);
          remaining -= actualQty;
          var name = names[ticketCounter % names.length];
          var ticketId = 'TKT-' + String(100000 + ticketCounter).padStart(6, '0');
          var createdAt = new Date(now);
          createdAt.setDate(createdAt.getDate() - Math.floor(Math.random() * 30));
          createdAt.setHours(10 + Math.floor(Math.random() * 14), Math.floor(Math.random() * 60), Math.floor(Math.random() * 60));
          var ticket = {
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
            status: 'valid',
            createdAt: createdAt.toISOString(),
            qrData: ticketId
          };
          tickets.push(ticket);
          ticketCounter++;
        }
      });
    });
    msaniiSet(MSANII_STORAGE.TICKETS, tickets);
  }
  tickets.forEach(function (t, i) {
    ledger.unshift({
      id: 'txn-' + Date.now() + (i + 1),
      ticketId: t.id,
      attendeeName: t.attendeeName,
      email: t.email,
      tier: t.tierName,
      eventId: t.eventId,
      eventTitle: t.eventTitle,
      amount: t.amount,
      status: 'Wired to Artist Account',
      date: t.createdAt,
      method: methods[i % methods.length]
    });
  });
  console.log('[Msanii SeedDemoRecords] Ledger entries generated:', ledger.length, 'entries');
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
  console.log('[Msanii Seed] Events saved:', events.length, 'events');
  console.log('[Msanii Seed] Tickets saved: []');
  msaniiSeedDemoRecords();
  localStorage.setItem(MSANII_STORAGE.PAYOUT, JSON.stringify(DEFAULT_PAYOUT));
  console.log('[Msanii Seed] Payout saved:', DEFAULT_PAYOUT);
  console.log('[Msanii Seed] Ledger saved:', msaniiGetLedger().length, 'entries');
  localStorage.setItem(MSANII_STORAGE.SEED, '1');
}

/* auto-seed on first load */
if (typeof window !== 'undefined') {
  msaniiSeed();
  msaniiSeedDemoRecords();
}






