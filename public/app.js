const API = ""; // same origin. We serve frontend and backend together.

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);
const msg = (text) => { $("messages").innerText = text; };

async function getJSON(url) {
  const r = await fetch(url);
  return r.json();
}
async function postJSON(url, body) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return r.json();
}

/* ---------- Renderers ---------- */
function renderStatus(data) {
  const wrap = $("statusWrap");
  wrap.innerHTML = "";
  data.forEach((f) => {
    const div = document.createElement("div");
    div.className = "glass rounded-2xl p-4";
    div.innerHTML = `
      <div class="flex items-center justify-between mb-2">
        <h3 class="font-bold text-xl">Floor ${f.floor}</h3>
        <span class="badge">Car ${f.Car.filter(Boolean).length}/${f.Car.length} • Bike ${f.Bike.filter(Boolean).length}/${f.Bike.length} • Truck ${f.Truck.filter(Boolean).length}/${f.Truck.length}</span>
      </div>
      ${renderType("Cars", f.Car, "C")}
      ${renderType("Bikes", f.Bike, "B")}
      ${renderType("Trucks", f.Truck, "T")}
    `;
    wrap.appendChild(div);
  });
}

function renderType(label, arr, prefix) {
  const list = arr.map(v => v ? v.vehicle_id : null).filter(Boolean);
  return `
    <div class="mt-3">
      <div class="opacity-80 mb-1">${label}:</div>
      <div class="text-sm bg-black/20 rounded-xl px-3 py-2">${list.length ? list.join(", ") : "[empty]"}</div>
    </div>
  `;
}

function renderWaitlist(w) {
  const wrap = $("waitlistWrap");
  wrap.innerHTML = "";

  [["Truck","T"],["Bike","B"],["Car","C"]].forEach(([type]) => {
    const arr = w[type] || [];
    const card = document.createElement("div");
    card.className = "glass rounded-2xl p-4";
    card.innerHTML = `
      <h3 class="font-bold text-xl mb-2">${type} Waitlist</h3>
      <div class="text-sm bg-black/20 rounded-xl px-3 py-2">${arr.length ? arr.map(x=>x.vehicle_id).join(", ") : "[empty]"}</div>
    `;
    wrap.appendChild(card);
  });
}

/* ---------- Actions ---------- */
async function refreshAll() {
  const [status, wl] = await Promise.all([getJSON("/api/status"), getJSON("/api/waitlist")]);
  renderStatus(status);
  renderWaitlist(wl);
}

$("parkForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = {
    vehicle_id: $("p_id").value.trim(),
    vehicle_type: $("p_type").value,
    entry_time: Number($("p_time").value),
  };
  const r = await postJSON("/api/park", body);
  msg(r.message || "Done.");
  await refreshAll();
  e.target.reset();
});

$("exitForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = {
    vehicle_id: $("e_id").value.trim(),
    exit_time: Number($("e_time").value),
  };
  const r = await postJSON("/api/exit", body);
  msg(r.message || "Done.");
  await refreshAll();
  e.target.reset();
});

$("resetBtn").addEventListener("click", async () => {
  const r = await postJSON("/api/reset", {});
  msg(r.message);
  await refreshAll();
});

$("refreshStatus").addEventListener("click", refreshAll);
$("refreshWaitlist").addEventListener("click", refreshAll);

// initial load
refreshAll();
