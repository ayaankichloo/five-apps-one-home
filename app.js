// Wyrd Home: one app for Projects, Clients, Finance, Hiring and Sales.
// Plain, step-by-step version. index.html, styles.css and data.js stay the same.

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

// Who has to act next: the client, or us. Finished items have nobody waiting.
function waitingTag(waiting) {
  if (waiting === "client") return makeTag("Client", "info");
  if (waiting === "us") return makeTag("Us", "warn");
  return "-";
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
  if (area === "projects") return ["Job", "Client", "Status", "Waiting on", "Due"];
  if (area === "clients") return ["Client", "Contact", "Last message", "Reply"];
  if (area === "finance") return ["Invoice", "Client", "Amount", "Status", "Waiting on", "Due"];
  if (area === "hiring") return ["Candidate", "Role", "Stage", "Waiting on"];
  return ["Deal", "Client", "Value", "Stage", "Waiting on", "Next step due"];
}

// The cells of one table row, in the same order as the headers.
function tableCells(area, item) {
  if (area === "projects") {
    return [
      item.title,
      clientName(item.client),
      makeTag(STATUS_NAMES[item.status], projectStatusTone(item.status)),
      waitingTag(item.waiting),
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
      waitingTag(item.waiting),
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
  return [item.title, clientName(item.client), formatMoney(item.value), item.stage, waitingTag(item.waiting), makeDueCell(item.due, false)];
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
      '<div class="card-title">' + AREA_LABELS[area] + "</div>" +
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

// ---------- 5. List pages (Projects, Clients, Finance, Hiring, Sales) ----------
function viewList(area) {
  return (
    "<h1>" + AREA_LABELS[area] + "</h1>" +
    '<p class="muted">' + getItems(area).length + " in total</p>" +
    '<div id="tabs" class="tabs" role="tablist"></div>' +
    '<input id="q" class="input" type="search" placeholder="Search ' + AREA_LABELS[area] + '" aria-label="Search">' +
    '<div id="tbl" style="margin-top:12px"></div>'
  );
}

// Draws the tabs and the table. Called again each time you click a tab or type in search.
function drawList(area) {
  const items = getItems(area);
  const hotCount = attentionItems(area).length;

  // Tabs
  const tabInfo = [
    { key: "all", label: "All (" + items.length + ")" },
    { key: "hot", label: "Needs attention (" + hotCount + ")" },
  ];
  let tabsHtml = "";
  for (let i = 0; i < tabInfo.length; i++) {
    tabsHtml +=
      '<button class="tab" role="tab" data-tab="' + tabInfo[i].key + '" aria-selected="' + (listTab === tabInfo[i].key) + '">' +
      tabInfo[i].label + "</button>";
  }
  getEl("tabs").innerHTML = tabsHtml;

  // Keep only the rows that match the tab and the search box.
  const search = listSearch.trim().toLowerCase();
  const shown = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (listTab === "hot" && !needsAttention(area, item)) continue;
    if (search !== "" && !tableCells(area, item).join(" ").toLowerCase().includes(search)) continue;
    shown.push(item);
  }

  // Table, or an empty message
  if (shown.length === 0) {
    const message = search !== "" ? "No match for your search." : "No items need attention.";
    getEl("tbl").innerHTML = '<div class="empty"><b>Nothing here</b>' + message + "</div>";
    return;
  }
  const headers = tableHeaders(area);
  let html = '<div class="wrap"><table><tr>';
  for (let i = 0; i < headers.length; i++) {
    html += "<th>" + headers[i] + "</th>";
  }
  html += "</tr>";
  for (let i = 0; i < shown.length; i++) {
    const cells = tableCells(area, shown[i]);
    html += '<tr class="' + (needsAttention(area, shown[i]) ? "attn" : "") + '">';
    for (let j = 0; j < cells.length; j++) {
      html += "<td>" + cells[j] + "</td>";
    }
    html += "</tr>";
  }
  getEl("tbl").innerHTML = html + "</table></div>";
}

// ---------- 6. Client page ----------
// Collects everything we are waiting on for one client, from every part of the app.
function waitingFor(clientId) {
  const list = [];
  PROJECTS.forEach(function (p) {
    if (p.client === clientId && p.status !== "done") {
      list.push({ kind: "Project", title: p.title, due: p.due, waiting: p.waiting });
    }
  });
  INVOICES.forEach(function (i) {
    if (i.client === clientId && i.status !== "paid") {
      list.push({ kind: "Invoice", title: i.title + " (" + formatMoney(i.amount) + ")", due: i.due, waiting: i.waiting });
    }
  });
  DEALS.forEach(function (d) {
    if (d.client === clientId) {
      list.push({ kind: "Deal", title: d.title + ", " + d.stage, due: d.due, waiting: d.waiting });
    }
  });
  CANDIDATES.forEach(function (h) {
    if (h.client === clientId && h.waiting === "us") {
      list.push({ kind: "Hiring", title: h.name + ", " + h.role, due: null, waiting: "us" });
    }
  });
  // Earliest due date first; items with no date go last.
  list.sort(function (a, b) {
    const dayA = a.due ? toDays(a.due) : 999999;
    const dayB = b.due ? toDays(b.due) : 999999;
    return dayA - dayB;
  });
  return list;
}

// One column: either "Waiting on the client" or "Waiting on us".
function makeColumn(all, who, title) {
  const items = all.filter(function (item) {
    return item.waiting === who;
  });
  let body = "";
  if (items.length === 0) {
    body = '<div class="empty"><b>Nothing</b>Nothing waiting here.</div>';
  } else {
    body = '<div class="card">';
    for (let i = 0; i < items.length; i++) {
      body +=
        '<div class="item">' + makeTag(items[i].kind, "neutral") + "<span>" + items[i].title + "</span>" +
        (items[i].due ? "<span>" + makeDueCell(items[i].due, false) + "</span>" : "") + "</div>";
    }
    body += "</div>";
  }
  return "<div><h2>" + title + " (" + items.length + ")</h2>" + body + "</div>";
}

function viewClient(clientId) {
  let client = null;
  for (let i = 0; i < CLIENTS.length; i++) {
    if (CLIENTS[i].id === clientId) client = CLIENTS[i];
  }
  if (client === null) return viewHome();

  // Add up the numbers for the three small cards.
  let owed = 0;
  INVOICES.forEach(function (i) {
    if (i.client === clientId && i.status !== "paid") owed += i.amount;
  });
  let openJobs = 0;
  PROJECTS.forEach(function (p) {
    if (p.client === clientId && p.status !== "done") openJobs += 1;
  });
  let pipeline = 0;
  DEALS.forEach(function (d) {
    if (d.client === clientId) pipeline += d.value;
  });

  const all = waitingFor(clientId);
  const alert = client.needsReply ? '<div class="alert danger">They are waiting for our reply</div>' : "";

  return (
    '<a href="#/clients" class="muted">Back to Clients</a>' +
    "<h1>" + client.name + "</h1>" +
    '<p class="muted">Contact: ' + client.contact + "</p>" +
    alert +
    // The last thing the client said, right at the top so there is no scrolling.
    '<div class="card"><div class="muted">Last thing ' + client.contact + " said, " + formatDate(client.last.date) + "</div>" +
    '<p class="quote">“' + client.last.text + "”</p></div>" +
    '<div class="grid" style="margin-top:12px">' +
    '<div class="card"><div class="muted">Open jobs</div><div class="big">' + openJobs + "</div></div>" +
    '<div class="card"><div class="muted">Unpaid invoices</div><div class="big">' + formatMoney(owed) + "</div></div>" +
    '<div class="card"><div class="muted">Deals in progress</div><div class="big">' + formatMoney(pipeline) + "</div></div></div>" +
    '<div class="cols">' + makeColumn(all, "client", "Waiting on the client") + makeColumn(all, "us", "Waiting on us") + "</div>"
  );
}

// ---------- 7. Design system page (a showcase of the parts used everywhere) ----------
function viewDesign() {
  const colours = [
    ["--ink", "Ink"], ["--muted", "Muted"], ["--line", "Line"], ["--danger", "Danger"],
    ["--warn", "Warning"], ["--ok", "Success"], ["--info", "Info"], ["--panel", "Panel"],
  ];
  let swatches = "";
  for (let i = 0; i < colours.length; i++) {
    swatches +=
      '<div class="sw"><i style="background:var(' + colours[i][0] + ')"></i>' + colours[i][1] +
      "<br><code>" + colours[i][0] + "</code></div>";
  }
  const sizes = [4, 8, 12, 16, 24, 32];
  let spaces = "";
  for (let i = 0; i < sizes.length; i++) {
    spaces += '<div class="sw"><div class="sp" style="width:' + sizes[i] + 'px"></div>' + sizes[i] + "px</div>";
  }

  return (
    "<h1>Design system</h1>" +
    '<p class="muted">Every screen in this app uses only the colours, type sizes, spacing and components below.</p>' +
    "<h2>Colours</h2><div class=\"swatches\">" + swatches + "</div>" +
    '<h2>Type scale</h2><div class="card"><div style="font-size:var(--t-xl);font-weight:700">Heading 1.9rem</div>' +
    '<div style="font-size:var(--t-lg)">Heading 1.25rem</div><div>Body 1rem</div><div class="muted">Small 0.85rem</div></div>' +
    "<h2>Spacing</h2><div class=\"spaces\">" + spaces + "</div>" +
    '<h2>Button</h2><div class="row"><button class="btn primary">Primary</button><button class="btn">Secondary</button></div>' +
    '<h2>Input</h2><input class="input" placeholder="Type here">' +
    '<h2>Status tag</h2><div class="row">' + makeTag("Late 3d", "danger") + makeTag("Blocked", "warn") + makeTag("Done", "ok") +
    makeTag("Client review", "info") + makeTag("Project", "neutral") + "</div>" +
    '<h2>Table row</h2><div class="wrap"><table><tr><th>Job</th><th>Status</th></tr>' +
    '<tr class="attn"><td>Needs attention row</td><td>' + makeTag("Late 2d", "danger") + "</td></tr>" +
    "<tr><td>Normal row</td><td>" + makeTag("In progress", "neutral") + "</td></tr></table></div>" +
    '<h2>Card</h2><div class="card"><div class="card-title">Projects</div><div class="big">3</div>late or blocked</div>' +
    '<h2>Tabs</h2><div class="tabs"><button class="tab" aria-selected="true">All (5)</button>' +
    '<button class="tab" aria-selected="false">Needs attention (2)</button></div>' +
    '<h2>Empty state</h2><div class="empty"><b>Nothing here</b>No items need attention.</div>' +
    '<h2>Alert</h2><div class="alert danger">They are waiting for our reply</div>' +
    '<div class="alert info">Information the person should notice</div>'
  );
}

// ---------- 8. Navigation and routing ----------
// The page comes from the address, e.g. #/finance or #/client/bloom.
function currentPage() {
  const parts = location.hash.replace("#/", "").split("/");
  const page = parts[0] === "" ? "home" : parts[0];
  const allowed = ROLE_AREAS[role];

  if (page === "home" || page === "design") return { page: page };
  if (page === "client" && allowed.includes("clients")) return { page: "client", id: parts[1] };
  if (allowed.includes(page)) return { page: page };
  return { page: "home" }; // not allowed for this role, so go Home
}

function render() {
  const current = currentPage();
  const activeLink = current.page === "client" ? "clients" : current.page;

  // Build the sidebar menu for this role.
  const links = [["home", "Home"]];
  ROLE_AREAS[role].forEach(function (area) {
    links.push([area, AREA_LABELS[area]]);
  });
  links.push(["design", "Design system"]);
  let nav = "";
  for (let i = 0; i < links.length; i++) {
    const isActive = links[i][0] === activeLink;
    nav += '<a href="#/' + links[i][0] + '"' + (isActive ? ' aria-current="page"' : "") + ">" + links[i][1] + "</a>";
  }
  getEl("nav").innerHTML = nav;

  // Reset the tab and search, then draw the page.
  listTab = "all";
  listSearch = "";
  const main = getEl("main");
  if (current.page === "home") {
    main.innerHTML = viewHome();
  } else if (current.page === "design") {
    main.innerHTML = viewDesign();
  } else if (current.page === "client") {
    main.innerHTML = viewClient(current.id);
  } else {
    main.innerHTML = viewList(current.page);
    drawList(current.page);
  }
  window.scrollTo(0, 0);
}

// ---------- 9. Reacting to clicks and typing ----------
window.addEventListener("hashchange", render);

getEl("role").addEventListener("change", function (event) {
  role = event.target.value;
  render();
});

document.addEventListener("click", function (event) {
  const tab = event.target.closest("[data-tab]");
  if (tab) {
    listTab = tab.dataset.tab;
    drawList(currentPage().page);
  }
});

document.addEventListener("input", function (event) {
  if (event.target.id === "q") {
    listSearch = event.target.value;
    drawList(currentPage().page);
  }
});

// ---------- 10. Start ----------
render();
