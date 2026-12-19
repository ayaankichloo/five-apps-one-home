// Wyrd Home: Stage 1, the page shell. Nothing is drawn yet.

getEl("main").innerHTML = "<h1>Wyrd Home</h1><p class=\"muted\">Stage 1: the shell and the sample data are in place.</p>";
console.log("Clients:", CLIENTS.length, "Projects:", PROJECTS.length, "Invoices:", INVOICES.length);

function getEl(id) {
  return document.getElementById(id);
}
