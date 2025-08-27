async function fetchVehicles() {
  const res = await fetch("/api/vehicles");
  const vehicles = await res.json();
  const table = document.getElementById("vehicleTable");
  table.innerHTML = "";
  vehicles.forEach(v => {
    table.innerHTML += `
      <tr>
        <td>${v.vehicleNumber}</td>
        <td>${v.entryTime ? new Date(v.entryTime).toLocaleString() : "-"}</td>
        <td>${v.exitTime ? new Date(v.exitTime).toLocaleString() : "-"}</td>
        <td>${v.status}</td>
      </tr>`;
  });
}

async function addVehicle() {
  const vehicleNumber = document.getElementById("vehicleNumber").value;
  await fetch("/api/entry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ vehicleNumber })
  });
  fetchVehicles();
}

async function exitVehicle() {
  const vehicleNumber = document.getElementById("vehicleNumber").value;
  await fetch("/api/exit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ vehicleNumber })
  });
  fetchVehicles();
}

fetchVehicles();
setInterval(fetchVehicles, 5000);
