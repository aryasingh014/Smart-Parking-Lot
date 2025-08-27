const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 5000; // front-end is served from the same server

app.use(cors());
app.use(express.json());

// ---------- Parking Lot Model ----------
const FLOORS = 3;
const SLOTS = { Car: 6, Bike: 3, Truck: 1 };

let parking = Array.from({ length: FLOORS }, (_, i) => ({
  floor: i + 1,
  Car: Array(SLOTS.Car).fill(null),
  Bike: Array(SLOTS.Bike).fill(null),
  Truck: Array(SLOTS.Truck).fill(null),
}));

let waitlist = { Car: [], Bike: [], Truck: [] };
let records = {}; // vehicle_id -> { floor, slot, type, entry_time }

// ---------- API ----------
app.post("/api/park", (req, res) => {
  const { vehicle_id, vehicle_type, entry_time } = req.body;
  if (!vehicle_id || !vehicle_type || typeof entry_time !== "number") {
    return res.status(400).json({ message: "Invalid payload" });
  }
  // already parked?
  if (records[vehicle_id]) {
    return res.json({ message: `Vehicle ${vehicle_id} is already parked.` });
  }

  for (const f of parking) {
    const slots = f[vehicle_type];
    for (let i = 0; i < slots.length; i++) {
      if (!slots[i]) {
        slots[i] = { vehicle_id, entry_time };
        records[vehicle_id] = { floor: f.floor, slot: i + 1, type: vehicle_type, entry_time };
        return res.json({
          message: `Vehicle ${vehicle_id} (${vehicle_type}) parked on Floor ${f.floor} Slot ${vehicle_type[0]}${i + 1}`,
        });
      }
    }
  }
  // no slot -> waitlist
  waitlist[vehicle_type].push({ vehicle_id, entry_time });
  res.json({ message: `No ${vehicle_type} slot available. Vehicle ${vehicle_id} added to ${vehicle_type} waitlist.` });
});

app.post("/api/exit", (req, res) => {
  const { vehicle_id, exit_time } = req.body;
  const rec = records[vehicle_id];
  if (!rec) return res.json({ message: `Vehicle ${vehicle_id} not found in parking.` });

  const { floor, slot, type, entry_time } = rec;
  const duration = exit_time - entry_time;

  // free slot
  parking[floor - 1][type][slot - 1] = null;
  delete records[vehicle_id];

  let message = `Vehicle ${vehicle_id} exited. Parking duration: ${duration} minutes`;

  // assign from waitlist if any
  if (waitlist[type].length > 0) {
    const next = waitlist[type].shift();
    parking[floor - 1][type][slot - 1] = { vehicle_id: next.vehicle_id, entry_time: next.entry_time };
    records[next.vehicle_id] = { floor, slot, type, entry_time: next.entry_time };
    message += ` | Vehicle ${next.vehicle_id} assigned to Floor ${floor} Slot ${type[0]}${slot} from waitlist`;
  }
  res.json({ message });
});

app.get("/api/status", (_req, res) => res.json(parking));
app.get("/api/waitlist", (_req, res) => res.json(waitlist));

// Optional: reset everything
app.post("/api/reset", (_req, res) => {
  parking = Array.from({ length: FLOORS }, (_, i) => ({
    floor: i + 1,
    Car: Array(SLOTS.Car).fill(null),
    Bike: Array(SLOTS.Bike).fill(null),
    Truck: Array(SLOTS.Truck).fill(null),
  }));
  waitlist = { Car: [], Bike: [], Truck: [] };
  records = {};
  res.json({ message: "System reset." });
});

// ---------- Static Frontend ----------
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ---------- Start ----------
app.listen(PORT, () => console.log(`✅ Smart Parking running at http://localhost:${PORT}`));
