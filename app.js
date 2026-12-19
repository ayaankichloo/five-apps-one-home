// Wyrd Home: Stage 3, the Home screen.

// ---------- 1. Small helper functions ----------
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function getEl(id) {
  return document.getElementById(id);
}

// Turn "2026-11-20" into a day number, so we can subtract two dates.
function toDays(dateText) {
  const parts = dateText.split("-");
  return Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) / MS_PER_DAY;
}

// Turn "2026-11-20" into "20 Nov".
function formatDate(dateText) {
  const parts = dateText.split("-");
  return Number(parts[2]) + " " + MONTHS[Number(parts[1]) - 1];
}

// Turn 450000 into "₹4,50,000".
function formatMoney(number) {
  return "₹" + number.toLocaleString("en-IN");
}

// Find a client's name from its id, e.g. "bloom" -> "Bloom Skincare".
function clientName(clientId) {
  for (let i = 0; i < CLIENTS.length; i++) {
    if (CLIENTS[i].id === clientId) return CLIENTS[i].name;
  }
  return clientId;
}

// A small coloured label. tone is "danger", "warn", "ok", "info" or "neutral".
function makeTag(text, tone) {
  return '<span class="tag ' + tone + '">' + text + "</span>";
}

// Shows a date. If it has passed and the job is not finished, adds a red "Late" tag.
function makeDueCell(due, finished) {
  const daysLate = toDays(TODAY) - toDays(due);
  let html = "";
  if (!finished && daysLate > 0) {
    html += makeTag("Late " + daysLate + "d", "danger") + " ";
  }
  return html + formatDate(due);
}

const STATUS_NAMES = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

function projectStatusTone(status) {
  if (status === "blocked") return "warn";
  if (status === "done") return "ok";
  if (status === "client_review") return "info";
  return "neutral";
}

function invoiceTone(status) {
  if (status === "overdue") return "danger";
  if (status === "draft") return "warn";
  if (status === "paid") return "ok";
  return "info";
}

// ---------- 2. The five areas ----------
const AREAS = ["projects", "clients", "finance", "hiring", "sales"];
const AREA_LABELS = { projects: "Projects", clients: "Clients", finance: "Finance", hiring: "Hiring", sales: "Sales" };
const AREA_WHAT = {
  projects: "late or blocked",
  clients: "waiting for our reply",
  finance: "overdue or still in draft",
  hiring: "waiting on us",
  sales: "need our next step today",
};

// The list of things in each area (from data.js).
function getItems(area) {
  if (area === "projects") return PROJECTS;
  if (area === "clients") return CLIENTS;
  if (area === "finance") return INVOICES;
  if (area === "hiring") return CANDIDATES;
  return DEALS;
}

// The rule for "needs attention" in each area. This powers Home and the tabs.
function needsAttention(area, item) {
  if (area === "projects") return item.status !== "done" && (item.due < TODAY || item.status === "blocked");
  if (area === "clients") return item.needsReply;
  if (area === "finance") return item.status === "overdue" || item.status === "draft";
  if (area === "hiring") return item.waiting === "us";
  if (area === "sales") return item.waiting === "us" && item.due <= TODAY;
  return false;
}

// Only the items that need attention in one area.
function attentionItems(area) {
  return getItems(area).filter(function (item) {
    return needsAttention(area, item);
  });
}

// A short name to show on the Home cards.
function itemName(area, item) {
  if (area === "clients") return item.name;
  if (area === "hiring") return item.name + ", " + item.role;
  return item.title;
}

// Column titles for each area's table.
function tableHeaders(area) {
  if (area === "projects") return ["Job", "Client", "Status", "Due"];
  if (area === "clients") return ["Client", "Contact", "Last message", "Reply"];
  if (area === "finance") return ["Invoice", "Client", "Amount", "Status", "Due"];
  if (area === "hiring") return ["Candidate", "Role", "Stage", "Waiting on"];
  return ["Deal", "Client", "Value", "Stage", "Next step due"];
}

// The cells of one table row, in the same order as the headers.
function tableCells(area, item) {
  if (area === "projects") {
    return [
      item.title,
      clientName(item.client),
      makeTag(STATUS_NAMES[item.status], projectStatusTone(item.status)),
      makeDueCell(item.due, item.status === "done"),
    ];
  }
  if (area === "clients") {
    return [
      '<a href="#/client/' + item.id + '">' + item.name + "</a>",
      item.contact,
      formatDate(item.last.date),
      item.needsReply ? makeTag("Needs reply", "danger") : makeTag("Up to date", "ok"),
    ];
  }
  if (area === "finance") {
    return [
      item.title,
      clientName(item.client),
      formatMoney(item.amount),
      makeTag(item.status, invoiceTone(item.status)),
      makeDueCell(item.due, item.status === "paid"),
    ];
  }
  if (area === "hiring") {
    return [
      item.name,
      item.role,
      item.stage,
      item.waiting === "us" ? makeTag("Us", "warn") : makeTag("Candidate", "info"),
    ];
  }
  return [item.title, clientName(item.client), formatMoney(item.value), item.stage, makeDueCell(item.due, false)];
}

// ---------- 3. Who can see what ----------
const ROLE_AREAS = {
  lead: ["projects", "clients", "finance", "hiring", "sales"],
  editor: ["projects", "clients"],
};
let role = "lead";
let listTab = "all";   // "all" or "hot" (needs attention)
let listSearch = "";

// ---------- 4. Home screen ----------
function viewHome() {
  const areas = ROLE_AREAS[role];
  let total = 0;
  let cards = "";

  for (let i = 0; i < areas.length; i++) {
    const area = areas[i];
    const hot = attentionItems(area);
    total += hot.length;

    let examples = "";
    for (let j = 0; j < hot.length && j < 3; j++) {
      examples += "<li>" + itemName(area, hot[j]) + "</li>";
    }

    cards +=
      '<div class="card">' +
      '<div class="muted">' + AREA_LABELS[area] + "</div>" +
      '<div class="big">' + hot.length + "</div>" +
      "<div>" + AREA_WHAT[area] + "</div>" +
      "<ul>" + examples + "</ul>" +
      '<a class="btn" href="#/' + area + '">Open ' + AREA_LABELS[area] + "</a>" +
      "</div>";
  }

  let body;
  if (total === 0) {
    body = '<div class="empty"><b>All clear</b>Nothing needs you today.</div>';
  } else {
    body = '<div class="grid">' + cards + "</div>";
  }
  return (
    "<h1>Today, " + formatDate(TODAY) + "</h1>" +
    '<p class="muted">What needs your attention across ' + areas.length + " areas</p>" + body
  );
}

// ---------- Temporary: just show Home ----------
getEl("nav").innerHTML = '<a href="#/home" aria-current="page">Home</a>';
getEl("main").innerHTML = viewHome();
