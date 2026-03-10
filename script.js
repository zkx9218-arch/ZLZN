const signalRows = [
  ["SMS-01", 2, "0.021 g"],
  ["SMS-02", 0, "0.008 g"],
  ["SMS-07", 1, "0.015 g"],
  ["SMS-12", 3, "0.028 g"],
  ["SMS-18", 1, "0.013 g"],
  ["SMS-25", 0, "0.006 g"]
];

const warningBars = [
  { label: "\u5317\u5761\u53f0\u7ad9", value: 48 },
  { label: "\u5e93\u5cb8\u53f0\u7ad9", value: 84 },
  { label: "\u5c71\u811a\u53f0\u7ad9", value: 65 },
  { label: "\u5c45\u6c11\u70b9", value: 92 },
  { label: "\u4e3b\u6cb3\u9053", value: 58 },
  { label: "\u4ea4\u901a\u5eca\u9053", value: 76 }
];

const impactBars = [
  { label: "\u8fb9\u5761\u5931\u7a33\u7075\u654f\u6027", value: 88 },
  { label: "\u5e93\u5cb8\u5d29\u584c\u8026\u5408", value: 63 },
  { label: "\u9053\u8def\u963b\u65ad\u6982\u7387", value: 74 },
  { label: "\u6ce5\u77f3\u6d41\u89e6\u53d1\u53ef\u80fd", value: 57 }
];

const risks = [
  { name: "\u5f3a\u9707\u52a8\u89e6\u53d1\u8fb9\u5761\u6ed1\u79fb", value: 93 },
  { name: "\u5e93\u5cb8\u5761\u4f53\u54cd\u5e94\u653e\u5927", value: 85 },
  { name: "\u964d\u96e8-\u9707\u52a8\u53e0\u52a0\u6548\u5e94", value: 78 },
  { name: "\u516c\u8def\u5ca9\u4f53\u6389\u5757\u98ce\u9669", value: 67 },
  { name: "\u5c45\u6c11\u70b9\u6b21\u751f\u707e\u5bb3\u66b4\u9732", value: 59 }
];

function fillSignalTable() {
  const tbody = document.getElementById("signal-table");
  tbody.innerHTML = signalRows
    .map(
      ([point, count, threshold]) => `
        <tr>
          <td>${point}</td>
          <td>${count}</td>
          <td>${threshold}</td>
        </tr>
      `
    )
    .join("");
}

function renderVerticalBars(containerId, items, maxValue = 100) {
  const container = document.getElementById(containerId);
  container.innerHTML = items
    .map(
      (item) => `
        <div>
          <div class="mini-bars__item" style="height:${Math.max(18, item.value / maxValue * 110)}px"></div>
          <div class="mini-bars__label">${item.label}</div>
        </div>
      `
    )
    .join("");
}

function renderImpactBars() {
  const container = document.getElementById("impact-bars");
  container.innerHTML = impactBars
    .map(
      (item) => `
        <div>
          <div class="mini-bars__label" style="text-align:left; margin-bottom:6px;">${item.label}</div>
          <div class="mini-bars__item" style="width:${item.value}%;"></div>
        </div>
      `
    )
    .join("");
}

function renderRiskList() {
  const container = document.getElementById("risk-list");
  container.innerHTML = risks
    .map(
      (item) => `
        <div class="risk-list__item">
          <div class="risk-list__name">${item.name}</div>
          <div class="risk-list__track">
            <div class="risk-list__fill" style="width:${item.value}%;"></div>
          </div>
          <div class="risk-list__value">${item.value}</div>
        </div>
      `
    )
    .join("");
}

function updateClock() {
  const now = new Date();
  const text = now.toLocaleString("zh-CN", {
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  document.getElementById("clock").textContent = text;
}

function createWaveAnimator(canvasId, statTargets) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const mid = height / 2;
  const points = Array.from({ length: width }, () => mid);
  let phase = 0;
  let burst = 0;
  let eventCount = 3;

  function tick() {
    if (Math.random() < 0.018) {
      burst = 18 + Math.random() * 28;
      eventCount += 1;
      if (statTargets.quickEvent) {
        document.getElementById(statTargets.quickEvent).textContent = String(eventCount).padStart(2, "0");
      }
    }

    burst *= 0.972;
    const base = Math.sin(phase) * 2.8 + Math.sin(phase * 0.35) * 1.5;
    const noise = (Math.random() - 0.5) * 4.5;
    const shock = Math.sin(phase * 1.8) * burst + (Math.random() - 0.5) * burst * 0.65;
    const amplitude = base + noise + shock;

    points.shift();
    points.push(mid + amplitude);
    phase += 0.18;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "rgba(3, 14, 43, 0.96)";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(112, 207, 255, 0.14)";
    ctx.lineWidth = 1;
    for (let y = 20; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "#69e2ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach((y, x) => {
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    if (statTargets.pga) {
      const currentPga = (0.008 + Math.abs(amplitude) / 520 + burst / 1300).toFixed(3);
      document.getElementById(statTargets.pga).textContent = `${currentPga} g`;
    }

    if (statTargets.freq) {
      const currentFreq = (3.2 + Math.abs(Math.sin(phase * 0.18)) * 2.1).toFixed(1);
      document.getElementById(statTargets.freq).textContent = `${currentFreq} Hz`;
    }

    if (statTargets.energy) {
      const currentEnergy = Math.round(18 + burst * 1.9 + Math.abs(amplitude) * 0.6);
      document.getElementById(statTargets.energy).textContent = String(currentEnergy);
    }

    if (statTargets.quickAmp) {
      const peakDisplay = (Math.abs(amplitude) / 32 + burst / 55).toFixed(2);
      document.getElementById(statTargets.quickAmp).textContent = peakDisplay;
    }

    requestAnimationFrame(tick);
  }

  tick();
}

function initPageTabs() {
  const tabButtons = document.querySelectorAll(".nav-tabs__item[data-page]");
  const panels = document.querySelectorAll(".page");

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.page;
      tabButtons.forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      panels.forEach((panel) => {
        panel.classList.toggle("is-active", panel.dataset.pagePanel === target);
      });
    });
  });
}

fillSignalTable();
renderVerticalBars("warn-bars", warningBars);
renderImpactBars();
renderRiskList();
updateClock();
createWaveAnimator("wave-canvas", {
  pga: "stat-pga",
  freq: "stat-freq",
  energy: "stat-energy",
  quickAmp: "quick-amp",
  quickEvent: "quick-event"
});
createWaveAnimator("wave-canvas-secondary", {});
initPageTabs();
setInterval(updateClock, 1000);
