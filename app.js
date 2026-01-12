const canvas = document.getElementById("radar");
const ctx = canvas.getContext("2d");
const alertsDiv = document.getElementById("alerts");

let running = true;
let zoom = 1;

const ownShip = { x: 0, y: 0, vx: 0, vy: 0 };

let targetCounter = 1;
let targets = [
  { id: "Target 1", x: 200, y: 120, vx: -1, vy: -0.6 },
  { id: "Target 2", x: -180, y: -100, vx: 0.8, vy: 0.5 }
];
targetCounter = 3;

function calculateCPA_TCPA(t) {
  const Rx = t.x - ownShip.x;
  const Ry = t.y - ownShip.y;
  const Vx = t.vx - ownShip.vx;
  const Vy = t.vy - ownShip.vy;

  const v2 = Vx * Vx + Vy * Vy;
  if (v2 === 0) return { cpa: Math.hypot(Rx, Ry), tcpa: Infinity };

  const tcpa = -(Rx * Vx + Ry * Vy) / v2;
  const cpaX = Rx + Vx * tcpa;
  const cpaY = Ry + Vy * tcpa;
  const cpa = Math.hypot(cpaX, cpaY);

  return { cpa, tcpa };
}

function drawShip(x, y, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(
    canvas.width / 2 + x * zoom,
    canvas.height / 2 - y * zoom,
    6,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function update() {
  if (!running) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawShip(0, 0, "white");

  alertsDiv.innerHTML = "";

  targets.forEach(t => {
    t.x += t.vx;
    t.y += t.vy;

    const { cpa, tcpa } = calculateCPA_TCPA(t);

    let risk = "Safe";
    let color = "green";
    let className = "safe";

    if (cpa < 50 && tcpa > 0) {
      risk = "Danger";
      color = "red";
      className = "danger";
    } else if (cpa < 100 && tcpa > 0) {
      risk = "Warning";
      color = "yellow";
      className = "warning";
    }

    drawShip(t.x, t.y, color);

    ctx.fillStyle = color;
    ctx.font = "12px Arial";
    ctx.fillText(
      `CPA:${cpa.toFixed(1)} TCPA:${tcpa.toFixed(1)}`,
      canvas.width / 2 + t.x * zoom + 8,
      canvas.height / 2 - t.y * zoom
    );

    const alert = document.createElement("div");
    alert.className = `alert ${className}`;
    alert.innerHTML = `
      <strong>${t.id}</strong><br>
      Risk: ${risk}<br>
      CPA: ${cpa.toFixed(1)}<br>
      TCPA: ${tcpa.toFixed(1)}
    `;
    alertsDiv.appendChild(alert);
  });
}

setInterval(update, 50);

function zoomIn() { zoom *= 1.2; }
function zoomOut() { zoom /= 1.2; }
function toggleRun() { running = !running; }

function addTarget() {
  targets.push({
    id: `Target ${targetCounter}`,
    x: Math.random() * 300 - 150,
    y: Math.random() * 300 - 150,
    vx: Math.random() * 2 - 1,
    vy: Math.random() * 2 - 1
  });
  targetCounter++;
}

function removeTarget() {
  if (targets.length > 0) targets.pop();
}
