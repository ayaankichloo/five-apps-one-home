// Made-up sample data. "Today" matches Part 1 so both parts feel like one studio.
const TODAY = "2026-11-20";

const CLIENTS = [
  { id: "sunrise", name: "Sunrise Foods", contact: "Meera Rao", needsReply: true,
    last: { date: "2026-11-19", text: "Thumbnails look great. Can the Oats film open on the breakfast table shot instead?" } },
  { id: "kestrel", name: "Kestrel Motors", contact: "Dev Malhotra", needsReply: false,
    last: { date: "2026-11-18", text: "Script v2 is fine. We are waiting on legal before signing off the final line." } },
  { id: "bloom", name: "Bloom Skincare", contact: "Anita Shah", needsReply: true,
    last: { date: "2026-11-20", text: "We are not happy with the colour grade on Glow. Please send a new pass today." } },
  { id: "northwind", name: "Northwind Telecom", contact: "Chris D'Souza", needsReply: false,
    last: { date: "2026-11-17", text: "Invoice received. Payment goes out this week." } },
  { id: "halo", name: "Halo Jewellers", contact: "Priya Nair", needsReply: false,
    last: { date: "2026-11-16", text: "Shoot location is confirmed. The props list is still due from your side." } },
];

// waiting: who has to act next ("client" or "us")
const PROJECTS = [
  { id: "P1", client: "sunrise", title: "Oats launch film storyboard v2", status: "client_review", due: "2026-11-19", waiting: "client" },
  { id: "P2", client: "sunrise", title: "Chai captions for reels", status: "in_progress", due: "2026-11-22", waiting: "us" },
  { id: "P3", client: "kestrel", title: "EV 30s final sound mix", status: "blocked", due: "2026-11-21", waiting: "client" },
  { id: "P4", client: "kestrel", title: "EV launch film online cut", status: "in_progress", due: "2026-11-25", waiting: "us" },
  { id: "P5", client: "bloom", title: "Glow hero film colour grade", status: "in_progress", due: "2026-11-18", waiting: "us" },
  { id: "P6", client: "bloom", title: "Men shoot location and props", status: "blocked", due: "2026-11-16", waiting: "us" },
  { id: "P7", client: "northwind", title: "5G thumbnails x3", status: "in_progress", due: "2026-11-21", waiting: "us" },
  { id: "P8", client: "northwind", title: "5G launch film delivery", status: "todo", due: "2026-11-28", waiting: "us" },
  { id: "P9", client: "halo", title: "Bridal shoot props list", status: "todo", due: "2026-11-22", waiting: "us" },
  { id: "P10", client: "halo", title: "Bridal thumbnails x3", status: "client_review", due: "2026-11-23", waiting: "client" },
  { id: "P11", client: "sunrise", title: "Chai 30s sound mix", status: "done", due: "2026-11-12", waiting: null },
];

const INVOICES = [
  { id: "I1", client: "sunrise", title: "Oats launch, milestone 1", amount: 450000, due: "2026-11-10", status: "overdue", waiting: "client" },
  { id: "I2", client: "kestrel", title: "EV film, milestone 2", amount: 620000, due: "2026-11-30", status: "sent", waiting: "client" },
  { id: "I3", client: "bloom", title: "Glow hero film", amount: 380000, due: "2026-11-25", status: "draft", waiting: "us" },
  { id: "I4", client: "northwind", title: "5G launch, milestone 1", amount: 520000, due: "2026-11-22", status: "sent", waiting: "client" },
  { id: "I5", client: "halo", title: "Bridal shoot deposit", amount: 150000, due: "2026-11-15", status: "overdue", waiting: "client" },
  { id: "I6", client: "bloom", title: "Men film, milestone 1", amount: 300000, due: "2026-11-05", status: "paid", waiting: null },
];

const CANDIDATES = [
  { id: "H1", name: "Aarav K", role: "Colourist (freelance)", stage: "Feedback due", client: "bloom", waiting: "us" },
  { id: "H2", name: "Zoya M", role: "Junior editor", stage: "Interview booked", client: null, waiting: "candidate" },
  { id: "H3", name: "Rohan P", role: "Sound designer", stage: "Offer sent", client: "kestrel", waiting: "candidate" },
  { id: "H4", name: "Ishita S", role: "Producer", stage: "Needs a first call", client: null, waiting: "us" },
];

const DEALS = [
  { id: "D1", client: "sunrise", title: "Summer campaign", value: 900000, stage: "Proposal sent", due: "2026-11-24", waiting: "client" },
  { id: "D2", client: "northwind", title: "Year-end films", value: 1200000, stage: "Revise proposal", due: "2026-11-19", waiting: "us" },
  { id: "D3", client: "kestrel", title: "Dealer cut-downs", value: 700000, stage: "Negotiation", due: "2026-11-26", waiting: "client" },
  { id: "D4", client: "halo", title: "Festive jewellery reels", value: 450000, stage: "Call needed", due: "2026-11-20", waiting: "us" },
];
