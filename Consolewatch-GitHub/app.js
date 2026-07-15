// ==========================================
// CONCORD WATCH — DOME COMMAND CONSOLE LOGIC
// ==========================================

// 1. Initial State Data for the 12 Domes of Thalassia Prime
const INITIAL_DOMES = [
  { id: 1, name: "Dome 1 (Aurelia)", zone: 1, depth: 650, o2: 96, hull: 98, lumincore: 92, spores: 3500, reserveO2: "5h 20m", faction: "Luminaries", x: 120, y: 110 },
  { id: 2, name: "Dome 2 (Benthos)", zone: 1, depth: 980, o2: 88, hull: 94, lumincore: 90, spores: 2400, reserveO2: "4h 10m", faction: "Current Keepers", x: 280, y: 130 },
  { id: 3, name: "Dome 3 (Coralis)", zone: 1, depth: 1200, o2: 78, hull: 85, lumincore: 52, spores: 1200, reserveO2: "3h 05m", faction: "Luminaries", x: 490, y: 120 },
  { id: 4, name: "Dome 4 (Diablo)", zone: 2, depth: 1650, o2: 85, hull: 88, lumincore: 75, spores: 1800, reserveO2: "3h 40m", faction: "Deep Wardens", x: 200, y: 250 },
  { id: 5, name: "Dome 5 (Elysia)", zone: 2, depth: 2100, o2: 61, hull: 73, lumincore: 88, spores: 4120, reserveO2: "2h 40m", faction: "Deep Wardens", x: 380, y: 230 },
  { id: 6, name: "Dome 6 (Fathom)", zone: 2, depth: 2400, o2: 90, hull: 92, lumincore: 80, spores: 2800, reserveO2: "4h 45m", faction: "Current Keepers", x: 680, y: 260 },
  { id: 7, name: "Dome 7 (Glaucus)", zone: 2, depth: 2750, o2: 82, hull: 84, lumincore: 72, spores: 1500, reserveO2: "3h 15m", faction: "Luminaries", x: 520, y: 310 },
  { id: 8, name: "Dome 8 (Hadal)", zone: 3, depth: 3100, o2: 68, hull: 62, lumincore: 70, spores: 950, reserveO2: "2h 10m", faction: "Deep Wardens", x: 320, y: 380 },
  { id: 9, name: "Dome 9 (Irene)", zone: 3, depth: 3300, o2: 84, hull: 80, lumincore: 85, spores: 2000, reserveO2: "4h 00m", faction: "Current Keepers", x: 150, y: 410 },
  { id: 10, name: "Dome 10 (Janus)", zone: 3, depth: 3600, o2: 72, hull: 58, lumincore: 65, spores: 1100, reserveO2: "1h 50m", faction: "Luminaries", x: 440, y: 440 },
  { id: 11, name: "Dome 11 (Krypton)", zone: 3, depth: 3850, o2: 50, hull: 68, lumincore: 58, spores: 800, reserveO2: "1h 20m", faction: "Deep Wardens", x: 620, y: 430 },
  { id: 12, name: "Dome 12 (Leviathan)", zone: 3, depth: 4000, o2: 45, hull: 42, lumincore: 60, spores: 350, reserveO2: "0h 45m", faction: "Current Keepers", x: 500, y: 490 }
];

// Deep clone of domes for active runtime state
let domes = JSON.parse(JSON.stringify(INITIAL_DOMES));
let selectedDomeId = 5; // Start with Dome 5 selected
let activeTab = "tab-dome-map";
let audioEnabled = false;

// Network map links definition
const DOME_CONNECTIONS = [
  { from: 1, to: 2 },
  { from: 2, to: 3 },
  { from: 2, to: 5 },
  { from: 3, to: 6 },
  { from: 4, to: 5 },
  { from: 5, to: 7 },
  { from: 6, to: 7 },
  { from: 5, to: 8 },
  { from: 8, to: 9 },
  { from: 8, to: 10 },
  { from: 10, to: 11 },
  { from: 11, to: 12 },
  { from: 9, to: 12 }
];

// Alert Feed Array
let alerts = [
  { id: 1, domeId: 12, time: "T-04:11:58", severity: "critical", msg: "D12 (Leviathan) - Hull integrity dipping below safety baseline (42%). Wardens mobilized.", faction: "Deep Wardens" },
  { id: 2, domeId: 5, time: "T-04:10:45", severity: "warning", msg: "D5 (Elysia) - Oxygen cycle decay detected. Luminaries monitor bio-scrubbers.", faction: "Luminaries" },
  { id: 3, domeId: 3, time: "T-04:09:12", severity: "warning", msg: "D3 (Coralis) - Lumincore output dipping due to algal light stress (52%).", faction: "Luminaries" },
  { id: 4, domeId: 1, time: "T-04:07:30", severity: "resolved", msg: "D1 (Aurelia) - Algae core stimulation complete. Systems normalized.", faction: "Luminaries" }
];

// Realtime Pressure Trend Chart Coordinates
let pressureData = [65, 70, 68, 72, 75, 82, 85, 90, 88, 92, 95, 102];
let pressureTimeTicks = 12;

// Countdown Timer Variables
let countdownSeconds = 4 * 3600 + 12 * 60 + 7;
let surgeActive = false;
let pressureTrendRise = true;
let simulationInterval = null;

// Audio context helper
function playSound(type) {
  if (!audioEnabled) return;
  try {
    if (type === 'click') synth.playClick();
    if (type === 'sonar') synth.playSonar();
    if (type === 'transfer') synth.playTransfer();
    if (type === 'alarm') synth.playAlarm();
  } catch (e) {
    console.warn("Synth audio error", e);
  }
}

// 2. Initialize Dashboard
document.addEventListener("DOMContentLoaded", () => {
  // Setup interface elements
  initNavTabs();
  initDomesList();
  renderDomeMap();
  updateDomeDetails();
  renderPressureChart();
  renderAlertFeed();
  setupSimulationControls();
  setupResourceTerminal();
  startCountdownTimer();
  
  // Dynamic tick simulation
  simulationInterval = setInterval(simulateRealTimeData, 3000);
  
  // Audio toggle trigger
  const btnAudio = document.getElementById("btn-audio-toggle");
  btnAudio.addEventListener("click", () => {
    audioEnabled = !audioEnabled;
    if (audioEnabled) {
      btnAudio.innerHTML = '<span class="icon">🔊</span> AUDIO ON';
      btnAudio.classList.add("active-audio");
      // Start deep ocean ambient hum
      synth.startAmbientDrone();
      playSound('sonar');
    } else {
      btnAudio.innerHTML = '<span class="icon">🔇</span> AUDIO OFF';
      btnAudio.classList.remove("active-audio");
      synth.stopAmbientDrone();
    }
  });

  // Short timer warning trigger
  setInterval(() => {
    if (surgeActive) {
      playSound('alarm');
    } else if (Math.random() < 0.25) {
      playSound('sonar');
    }
  }, 10000);
});

// 3. Tab Navigation Logic
function initNavTabs() {
  const navItems = document.querySelectorAll(".nav-item");
  const tabPanes = document.querySelectorAll(".tab-pane");

  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const targetTab = item.getAttribute("data-tab");
      playSound('click');
      
      navItems.forEach(n => n.classList.remove("active"));
      tabPanes.forEach(p => p.classList.remove("active"));
      
      item.classList.add("active");
      document.getElementById(targetTab).classList.add("active");
      
      activeTab = targetTab;
      
      // Refresh sub-views when visible
      if (activeTab === "tab-resource-hub") {
        setupResourceTerminal();
      }
    });
  });
}

// 4. Render Dome Map SVG
function renderDomeMap() {
  const mapNodesGroup = document.getElementById("map-nodes");
  const mapConnectionsGroup = document.getElementById("map-connections");
  
  // Clear existing
  mapNodesGroup.innerHTML = "";
  mapConnectionsGroup.innerHTML = "";

  // Render connection paths first (drawn below nodes)
  DOME_CONNECTIONS.forEach(conn => {
    const fromDome = domes.find(d => d.id === conn.from);
    const toDome = domes.find(d => d.id === conn.to);
    if (!fromDome || !toDome) return;

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", fromDome.x);
    line.setAttribute("y1", fromDome.y);
    line.setAttribute("x2", toDome.x);
    line.setAttribute("y2", toDome.y);
    line.setAttribute("id", `link-${fromDome.id}-${toDome.id}`);
    
    // Determine path status from health of connected nodes
    const h1 = (fromDome.o2 + fromDome.hull + fromDome.lumincore) / 3;
    const h2 = (toDome.o2 + toDome.hull + toDome.lumincore) / 3;
    const minHealth = Math.min(h1, h2);
    
    if (minHealth < 55) {
      line.setAttribute("class", "connection-line critical-path");
    } else if (minHealth < 80) {
      line.setAttribute("class", "connection-line warning-path");
    } else {
      line.setAttribute("class", "connection-line stable");
    }

    mapConnectionsGroup.appendChild(line);
  });

  // Render nodes
  domes.forEach(dome => {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    const health = (dome.o2 + dome.hull + dome.lumincore) / 3;
    let statusClass = "pulse-cyan";
    let glowFilter = "url(#glow-cyan)";
    let fillColor = "var(--color-cyan)";

    if (health < 55) {
      statusClass = "pulse-pink";
      glowFilter = "url(#glow-pink)";
      fillColor = "var(--color-pink)";
    } else if (health < 80) {
      statusClass = "pulse-gold";
      glowFilter = "url(#glow-gold)";
      fillColor = "var(--color-gold)";
    }

    g.setAttribute("class", `map-node ${statusClass} ${dome.id === selectedDomeId ? 'selected' : ''}`);
    g.setAttribute("id", `map-node-${dome.id}`);
    
    // Node hover & click actions
    g.addEventListener("click", () => {
      selectDome(dome.id);
    });

    // Ring representing outer pulse
    const pulseRing = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    pulseRing.setAttribute("cx", dome.x);
    pulseRing.setAttribute("cy", dome.y);
    pulseRing.setAttribute("r", 15);
    pulseRing.setAttribute("class", "node-pulse-ring");
    g.appendChild(pulseRing);

    // Glowing diffuse circle
    const outerGlow = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    outerGlow.setAttribute("cx", dome.x);
    outerGlow.setAttribute("cy", dome.y);
    outerGlow.setAttribute("r", 14);
    outerGlow.setAttribute("fill", fillColor);
    outerGlow.setAttribute("filter", glowFilter);
    outerGlow.setAttribute("class", "node-outer-glow");
    g.appendChild(outerGlow);

    // Solid core circle
    const core = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    core.setAttribute("cx", dome.x);
    core.setAttribute("cy", dome.y);
    core.setAttribute("r", 8);
    core.setAttribute("fill", fillColor);
    core.setAttribute("stroke", "#031014");
    core.setAttribute("stroke-width", "1.5");
    core.setAttribute("class", "node-core");
    g.appendChild(core);

    // Label
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", dome.x);
    text.setAttribute("y", dome.y - 18);
    text.setAttribute("fill", "#f0fdfe");
    text.setAttribute("font-size", "10");
    text.setAttribute("font-family", "Orbitron");
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("font-weight", "600");
    text.textContent = `D${dome.id}`;
    g.appendChild(text);

    mapNodesGroup.appendChild(g);
  });
}

// 5. Select Dome & Update Metrics View
function selectDome(id) {
  selectedDomeId = id;
  playSound('click');
  
  // Update map visual
  document.querySelectorAll(".map-node").forEach(node => {
    node.classList.remove("selected");
  });
  const activeNode = document.getElementById(`map-node-${id}`);
  if (activeNode) activeNode.classList.add("selected");

  updateDomeDetails();
}

function updateDomeDetails() {
  const dome = domes.find(d => d.id === selectedDomeId);
  if (!dome) return;

  // Title
  document.getElementById("metrics-dome-name").textContent = dome.name.toUpperCase();

  // Gauges
  updateRadialGauge("gauge-o2", dome.o2);
  document.getElementById("val-o2").textContent = dome.o2;
  
  updateRadialGauge("gauge-hull", dome.hull);
  document.getElementById("val-hull").textContent = dome.hull;

  updateRadialGauge("gauge-lumincore", dome.lumincore);
  document.getElementById("val-lumincore").textContent = dome.lumincore;

  // Text values
  document.getElementById("val-spores").textContent = dome.spores.toLocaleString();
  document.getElementById("val-reserve-o2").textContent = dome.reserveO2;
  document.getElementById("val-faction").textContent = dome.faction;
  document.getElementById("val-depth").textContent = `${dome.depth}m`;
  
  // Set faction color
  const factVal = document.getElementById("val-faction");
  factVal.className = "meta-value";
  if (dome.faction === "Luminaries") factVal.classList.add("text-glow-cyan");
  if (dome.faction === "Deep Wardens") factVal.classList.add("text-glow-gold");
  if (dome.faction === "Current Keepers") factVal.classList.add("text-glow-pink");
}

function updateRadialGauge(elementId, value) {
  const gaugeFill = document.getElementById(elementId);
  if (!gaugeFill) return;

  const r = gaugeFill.r.baseVal.value;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (value / 100) * circumference;
  
  gaugeFill.style.strokeDashoffset = offset;
  
  // Set stroke color dynamically based on metric level
  if (value < 55) {
    gaugeFill.setAttribute("stroke", "var(--color-pink)");
  } else if (value < 80) {
    gaugeFill.setAttribute("stroke", "var(--color-gold)");
  } else {
    gaugeFill.setAttribute("stroke", "var(--color-cyan)");
  }
}

// 6. Draw Realtime Forecast SVG Chart
function renderPressureChart() {
  const svg = document.getElementById("pressure-chart-svg");
  const areaPath = document.getElementById("chart-area-path");
  const linePath = document.getElementById("chart-line-path");
  
  if (!svg || !linePath) return;

  const width = 600;
  const height = 200;
  const maxPressure = 200; // max value representing top of chart
  
  let points = [];
  
  for (let i = 0; i < pressureData.length; i++) {
    const x = (i / (pressureData.length - 1)) * width;
    // In SVG, Y coordinates start from top, so we subtract from height
    const y = height - (pressureData[i] / maxPressure) * height;
    points.push({x, y});
  }

  // Draw smooth path
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    pathD += ` L ${points[i].x} ${points[i].y}`;
  }
  
  linePath.setAttribute("d", pathD);
  
  // Draw closed area path for gradient fill
  let areaD = pathD + ` L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;
  areaPath.setAttribute("d", areaD);

  // Position indicator line on the latest time point
  const currentTickIndex = 9; // Index 9 marks "Current" time
  const indicatorLine = document.getElementById("chart-indicator-line");
  if (indicatorLine) {
    const indicatorX = points[currentTickIndex].x;
    indicatorLine.setAttribute("x1", indicatorX);
    indicatorLine.setAttribute("x2", indicatorX);
  }

  // Update printed text pressure
  document.getElementById("current-pressure-val").textContent = pressureData[currentTickIndex];
}

// 7. Alert Feed Management
function renderAlertFeed() {
  const container = document.getElementById("alert-feed-list");
  if (!container) return;

  container.innerHTML = "";
  
  // Sort alerts chronological (newest first)
  const sortedAlerts = [...alerts].sort((a,b) => b.id - a.id);

  sortedAlerts.forEach(alert => {
    const alertDiv = document.createElement("div");
    
    let severityClass = "alert-resolved";
    let icon = "✓";
    if (alert.severity === "critical") {
      severityClass = "alert-critical";
      icon = "⚠";
    } else if (alert.severity === "warning") {
      severityClass = "alert-warning";
      icon = "◐";
    }

    alertDiv.className = `alert-item ${severityClass}`;
    alertDiv.innerHTML = `
      <span class="alert-icon">${icon}</span>
      <div class="alert-body">
        <p class="alert-msg">${alert.msg}</p>
        <span class="alert-meta">${alert.time} &nbsp;|&nbsp; FACTION: ${alert.faction.toUpperCase()}</span>
      </div>
    `;

    container.appendChild(alertDiv);
  });

  // Highlight active warnings count
  const warningCount = alerts.filter(a => a.severity === 'critical' || a.severity === 'warning').length;
  const countSpan = document.getElementById("active-alerts-count");
  if (countSpan) {
    countSpan.textContent = `${warningCount} ALERT${warningCount !== 1 ? 'S' : ''}`;
    if (warningCount > 0) {
      countSpan.className = "value critical-glow";
    } else {
      countSpan.className = "value text-glow-cyan";
    }
  }
}

// Filter alerts feed click handling
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    playSound('click');
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    
    const filter = btn.getAttribute("data-filter");
    filterAlerts(filter);
  });
});

function filterAlerts(filter) {
  let filtered = [];
  if (filter === "all") {
    filtered = alerts;
  } else {
    filtered = alerts.filter(a => a.severity === filter);
  }
  
  const container = document.getElementById("alert-feed-list");
  container.innerHTML = "";

  const sorted = [...filtered].sort((a,b) => b.id - a.id);
  if (sorted.length === 0) {
    container.innerHTML = `<div class="summary-placeholder">No alerts in this category.</div>`;
    return;
  }

  sorted.forEach(alert => {
    const alertDiv = document.createElement("div");
    let severityClass = "alert-resolved";
    let icon = "✓";
    if (alert.severity === "critical") {
      severityClass = "alert-critical";
      icon = "⚠";
    } else if (alert.severity === "warning") {
      severityClass = "alert-warning";
      icon = "◐";
    }
    
    alertDiv.className = `alert-item ${severityClass}`;
    alertDiv.innerHTML = `
      <span class="alert-icon">${icon}</span>
      <div class="alert-body">
        <p class="alert-msg">${alert.msg}</p>
        <span class="alert-meta">${alert.time} &nbsp;|&nbsp; FACTION: ${alert.faction.toUpperCase()}</span>
      </div>
    `;
    container.appendChild(alertDiv);
  });
}

// 8. Resource Hub Redistribution Logic
let transferSourceId = null;
let transferTargetId = null;
let transferType = "spores";

function setupResourceTerminal() {
  const sourceList = document.getElementById("source-dome-list");
  const targetList = document.getElementById("target-dome-list");
  
  if (!sourceList || !targetList) return;

  sourceList.innerHTML = "";
  targetList.innerHTML = "";

  domes.forEach(dome => {
    const health = (dome.o2 + dome.hull + dome.lumincore) / 3;
    let badgeClass = "badge-stable";
    let badgeText = "Stable";
    
    if (health < 55) {
      badgeClass = "badge-critical";
      badgeText = "Critical";
    } else if (health < 80) {
      badgeClass = "badge-warning";
      badgeText = "At Risk";
    }

    // A. Source Dome Item (Stable only)
    const sourceItem = document.createElement("div");
    sourceItem.className = `select-pill-item ${health < 80 ? 'disabled' : ''} ${dome.id === transferSourceId ? 'selected' : ''}`;
    sourceItem.innerHTML = `
      <span>${dome.name}</span>
      <span class="pill-health-badge ${badgeClass}">${badgeText}</span>
    `;
    
    sourceItem.addEventListener("click", () => {
      transferSourceId = dome.id;
      playSound('click');
      setupResourceTerminal(); // refresh selection states
      updateTransferSummary();
    });
    sourceList.appendChild(sourceItem);

    // B. Target Dome Item (Any dome, but highlights at-risk/critical)
    const targetItem = document.createElement("div");
    targetItem.className = `select-pill-item ${dome.id === transferSourceId ? 'disabled' : ''} ${dome.id === transferTargetId ? 'target-selected' : ''}`;
    targetItem.innerHTML = `
      <span>${dome.name}</span>
      <span class="pill-health-badge ${badgeClass}">${badgeText}</span>
    `;
    
    targetItem.addEventListener("click", () => {
      transferTargetId = dome.id;
      playSound('click');
      setupResourceTerminal();
      updateTransferSummary();
    });
    targetList.appendChild(targetItem);
  });

  // Slider change handling
  const slider = document.getElementById("transfer-amount-slider");
  const sliderVal = document.getElementById("slider-val");
  const sliderUnit = document.getElementById("slider-unit");
  
  if (slider) {
    // Set min/max based on resource type
    if (transferType === "spores") {
      slider.min = 100;
      slider.max = 2000;
      slider.step = 50;
      sliderUnit.textContent = "Spores";
    } else {
      slider.min = 10;
      slider.max = 100;
      slider.step = 5;
      sliderUnit.textContent = "% O2";
    }

    sliderVal.textContent = slider.value;
    
    slider.oninput = function() {
      sliderVal.textContent = this.value;
    };
  }

  updateTransferSummary();
}

// Preset Quick Buttons for Slider
document.querySelectorAll(".preset-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    playSound('click');
    const slider = document.getElementById("transfer-amount-slider");
    const val = btn.getAttribute("data-val");
    
    if (val === "max") {
      slider.value = slider.max;
    } else {
      slider.value = val;
    }
    
    document.getElementById("slider-val").textContent = slider.value;
  });
});

// Resource Type Switch
document.querySelectorAll(".res-toggle-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    playSound('click');
    document.querySelectorAll(".res-toggle-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    
    transferType = btn.getAttribute("data-resource");
    
    // Adjust slider range dynamically
    const slider = document.getElementById("transfer-amount-slider");
    if (transferType === "spores") {
      slider.min = 100;
      slider.max = 2000;
      slider.value = 500;
    } else {
      slider.min = 10;
      slider.max = 100;
      slider.value = 40;
    }
    setupResourceTerminal();
  });
});

function updateTransferSummary() {
  const sourceSummary = document.getElementById("source-dome-summary");
  const targetSummary = document.getElementById("target-dome-summary");
  const executeBtn = document.getElementById("btn-execute-transfer");

  // Update Source Text
  if (transferSourceId) {
    const src = domes.find(d => d.id === transferSourceId);
    sourceSummary.innerHTML = `
      <h4>${src.name} (Source)</h4>
      <p>Spores Balance: <strong>${src.spores}</strong></p>
      <p>Oxygen Level: <strong>${src.o2}%</strong></p>
    `;
  } else {
    sourceSummary.innerHTML = `<div class="summary-placeholder">No source selected</div>`;
  }

  // Update Target Text
  if (transferTargetId) {
    const tgt = domes.find(d => d.id === transferTargetId);
    targetSummary.innerHTML = `
      <h4>${tgt.name} (Target)</h4>
      <p>Current Spores: <strong>${tgt.spores}</strong></p>
      <p>Current Oxygen: <strong>${tgt.o2}%</strong></p>
      <p>Hull Integrity: <strong>${tgt.hull}%</strong></p>
    `;
  } else {
    targetSummary.innerHTML = `<div class="summary-placeholder">No target selected</div>`;
  }

  // Enable/Disable Execute Button
  if (transferSourceId && transferTargetId) {
    executeBtn.removeAttribute("disabled");
  } else {
    executeBtn.setAttribute("disabled", "true");
  }
}

// Trigger Execution of Resource Transfer
document.getElementById("btn-execute-transfer").addEventListener("click", () => {
  const src = domes.find(d => d.id === transferSourceId);
  const tgt = domes.find(d => d.id === transferTargetId);
  const amount = parseInt(document.getElementById("transfer-amount-slider").value);
  
  if (!src || !tgt) return;

  // Process Transaction
  if (transferType === "spores") {
    if (src.spores < amount) {
      alert("Source dome has insufficient Photon Spores.");
      return;
    }
    src.spores -= amount;
    tgt.spores += amount;
    
    // Support effect: Spores stimulate Lumincore algae
    tgt.lumincore = Math.min(100, tgt.lumincore + Math.round(amount / 50));
  } else {
    // Oxygen Transfer
    if (src.o2 <= 60) {
      alert("Source dome oxygen too low to route reserves safely.");
      return;
    }
    src.o2 -= Math.round(amount * 0.5); // Source supplies oxygen
    tgt.o2 = Math.min(100, tgt.o2 + amount);
  }

  playSound('transfer');
  
  // SVG Map Animation: Create flowing packet
  triggerMapTransferAnimation(src, tgt);

  // Update views
  updateDomeDetails();
  renderDomeMap();
  setupResourceTerminal();

  // Log transfer
  const logTableBody = document.getElementById("transfer-log-body");
  const timeStr = getClockString();
  
  // Clear empty row if exists
  const emptyRow = logTableBody.querySelector(".empty-row");
  if (emptyRow) emptyRow.remove();

  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td>${timeStr}</td>
    <td>D${src.id} (${src.name.split(" ")[2].replace(/[()]/g, "")})</td>
    <td>D${tgt.id} (${tgt.name.split(" ")[2].replace(/[()]/g, "")})</td>
    <td>+${amount} ${transferType === 'spores' ? 'Spores' : '% Oxygen'}</td>
    <td><span class="status-routed">✓ GRID ROUTED</span></td>
  `;
  logTableBody.insertBefore(tr, logTableBody.firstChild);

  // Add system Alert
  const newAlert = {
    id: alerts.length + 1,
    domeId: tgt.id,
    time: timeStr,
    severity: "resolved",
    msg: `Current Keepers routed emergency ${transferType} to ${tgt.name}. Life support stats stabilized.`,
    faction: "Current Keepers"
  };
  alerts.push(newAlert);
  renderAlertFeed();

  // Resolve warnings if target was stabilized
  const targetHealth = (tgt.o2 + tgt.hull + tgt.lumincore) / 3;
  if (targetHealth > 65) {
    alerts = alerts.map(al => {
      if (al.domeId === tgt.id && al.severity !== "resolved") {
        return { ...al, severity: "resolved", msg: al.msg + " (STABILIZED BY REROUTE)" };
      }
      return al;
    });
    renderAlertFeed();
  }

  // Show Modal Confirmation popup
  const modal = document.getElementById("transfer-modal");
  document.getElementById("modal-title").innerHTML = `<span class="bullet cyan">◈</span> ROUTING PATH SECURED`;
  document.getElementById("modal-message").innerHTML = `
    Successfully completed routing transaction of <strong>${amount} ${transferType === 'spores' ? 'Photon Spores' : 'O₂ Units'}</strong> 
    from ${src.name} to ${tgt.name}.<br><br>
    Grid lines stabilized. Faction: <strong>Current Keepers</strong>.
  `;
  modal.classList.add("active");
});

// Modal close button
document.getElementById("btn-close-modal").addEventListener("click", () => {
  document.getElementById("transfer-modal").classList.remove("active");
  playSound('click');
});

// Quick Reroute Shortcut Button in Metrics Panel
document.getElementById("btn-quick-reroute").addEventListener("click", () => {
  // Shortcut to resource hub
  const activeNav = document.querySelector(".nav-item[data-tab='tab-resource-hub']");
  if (activeNav) {
    transferTargetId = selectedDomeId;
    activeNav.click();
  }
});

// 9. SVG Map Particle Transfer Animation
function triggerMapTransferAnimation(src, tgt) {
  const svg = document.getElementById("dome-map-svg");
  if (!svg) return;

  const particle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  particle.setAttribute("cx", src.x);
  particle.setAttribute("cy", src.y);
  particle.setAttribute("r", 5);
  particle.setAttribute("class", `transfer-particle ${transferType === 'oxygen' ? 'oxygen-res' : ''}`);

  svg.appendChild(particle);

  // JavaScript Keyframes movement simulation
  const startX = src.x;
  const startY = src.y;
  const endX = tgt.x;
  const endY = tgt.y;
  
  let progress = 0;
  const steps = 40;
  const stepTime = 15; // ms per step

  function step() {
    progress++;
    const t = progress / steps;
    // Linear Interpolation
    const x = startX + (endX - startX) * t;
    const y = startY + (endY - startY) * t;
    
    particle.setAttribute("cx", x);
    particle.setAttribute("cy", y);

    if (progress < steps) {
      setTimeout(step, stepTime);
    } else {
      particle.remove();
    }
  }

  step();
}

// 10. Simulation Overrides (Triggering Surges / Healing)
function setupSimulationControls() {
  // A. Trigger Abyssal Surge Override (Hackathon Pitch WOW factor!)
  document.getElementById("btn-sim-surge").addEventListener("click", () => {
    triggerAbyssalSurge();
  });

  // B. Faction reinforcements (Repairs everything)
  document.getElementById("btn-sim-heal").addEventListener("click", () => {
    executeFactionReinforcements();
  });

  // C. Reset simulation to default
  document.getElementById("btn-sim-reset").addEventListener("click", () => {
    resetDomesToInitialState();
  });

  // Top header quick button: Trigger minor surge or forecast update
  document.getElementById("btn-simulation-speed").addEventListener("click", () => {
    triggerMinorPressureTick();
  });

  // Protocol tab action buttons
  document.getElementById("btn-proto-luminaries").addEventListener("click", () => {
    executeProtocolOverride("luminaries");
  });
  document.getElementById("btn-proto-wardens").addEventListener("click", () => {
    executeProtocolOverride("wardens");
  });
  document.getElementById("btn-proto-keepers").addEventListener("click", () => {
    executeProtocolOverride("keepers");
  });
}

function triggerAbyssalSurge() {
  surgeActive = true;
  playSound('alarm');
  
  document.body.classList.add("surge-crisis");
  
  // Elevate pressure data points
  pressureData = pressureData.map(val => Math.round(val * 1.5));
  renderPressureChart();

  // Decay dome health stats rapidly
  domes = domes.map(d => {
    // Hadal zone suffers maximum damage
    const damageFactor = d.zone === 3 ? 2.5 : d.zone === 2 ? 1.5 : 0.8;
    return {
      ...d,
      o2: Math.max(20, d.o2 - Math.round(15 * damageFactor)),
      hull: Math.max(15, d.hull - Math.round(20 * damageFactor)),
      lumincore: Math.max(30, d.lumincore - Math.round(10 * damageFactor))
    };
  });

  // Add severe warning alerts
  const timeStr = getClockString();
  alerts.push(
    { id: alerts.length + 1, domeId: 12, time: timeStr, severity: "critical", msg: "🚨 HIGH PRESSURE WAVE IMPACTED ZONE III. D12 HULL FAILURE CRITICAL!", faction: "Deep Wardens" },
    { id: alerts.length + 1, domeId: 11, time: timeStr, severity: "critical", msg: "🚨 D11 reactor algae oxygen production stalling under thermal distress.", faction: "Luminaries" },
    { id: alerts.length + 1, domeId: 8, time: timeStr, severity: "warning", msg: "⚠️ D8 hull structural load rising. Wardens require support spores.", faction: "Deep Wardens" }
  );

  // Visual warning system triggers on SVG Map
  const svg = document.getElementById("dome-map-svg");
  const waveVisual = document.getElementById("surge-front-visual");
  if (waveVisual) {
    waveVisual.setAttribute("opacity", "0.4");
  }

  // Update views
  updateDomeDetails();
  renderDomeMap();
  renderAlertFeed();

  // Show crisis modal
  const modal = document.getElementById("transfer-modal");
  document.getElementById("modal-title").innerHTML = `<span class="bullet pink">🚨</span> CRITICAL SURGE DELTA-4 IMPACT`;
  document.getElementById("modal-message").innerHTML = `
    An unexpected deep-pressure Abyssal Surge has hit the trench!<br><br>
    Trench pressure rose to <strong>162 MPa</strong>. Zone III (Domes 10-12) has suffered immediate hull fractures.<br>
    Please reroute <strong>Photon Spores</strong> to support algae growth and hull recovery.
  `;
  modal.classList.add("active");
}

function executeFactionReinforcements() {
  playSound('transfer');
  
  domes = domes.map(d => {
    return {
      ...d,
      o2: Math.min(100, d.o2 + 25),
      hull: Math.min(100, d.hull + 30),
      lumincore: Math.min(100, d.lumincore + 15)
    };
  });

  // Clear critical alerts or add stabilization events
  const timeStr = getClockString();
  alerts.push({
    id: alerts.length + 1,
    domeId: 0,
    time: timeStr,
    severity: "resolved",
    msg: "✓ Faction Override: Deep Wardens seal all fractures; Luminaries optimize reactor growth.",
    faction: "Deep Wardens"
  });

  // Turn off crisis state
  surgeActive = false;
  document.body.classList.remove("surge-crisis");
  
  const waveVisual = document.getElementById("surge-front-visual");
  if (waveVisual) waveVisual.setAttribute("opacity", "0");

  updateDomeDetails();
  renderDomeMap();
  renderAlertFeed();

  alert("Faction reinforcement protocols executed. All dome grids restored to normal parameters.");
}

function resetDomesToInitialState() {
  playSound('click');
  
  domes = JSON.parse(JSON.stringify(INITIAL_DOMES));
  alerts = [
    { id: 1, domeId: 12, time: "T-04:11:58", severity: "critical", msg: "D12 (Leviathan) - Hull integrity dipping below safety baseline (42%). Wardens mobilized.", faction: "Deep Wardens" },
    { id: 2, domeId: 5, time: "T-04:10:45", severity: "warning", msg: "D5 (Elysia) - Oxygen cycle decay detected. Luminaries monitor bio-scrubbers.", faction: "Luminaries" },
    { id: 3, domeId: 3, time: "T-04:09:12", severity: "warning", msg: "D3 (Coralis) - Lumincore output dipping due to algal light stress (52%).", faction: "Luminaries" }
  ];
  
  surgeActive = false;
  document.body.classList.remove("surge-crisis");
  
  const waveVisual = document.getElementById("surge-front-visual");
  if (waveVisual) waveVisual.setAttribute("opacity", "0");

  pressureData = [65, 70, 68, 72, 75, 82, 85, 90, 88, 92, 95, 102];

  updateDomeDetails();
  renderDomeMap();
  renderAlertFeed();
  renderPressureChart();
}

function triggerMinorPressureTick() {
  playSound('click');
  
  // Shift pressure values and add new end point
  pressureData.shift();
  const base = pressureData[pressureData.length - 1];
  const delta = Math.round((Math.random() - 0.4) * 15);
  const newVal = Math.max(50, Math.min(180, base + delta));
  pressureData.push(newVal);

  renderPressureChart();

  // Log minor alert event
  if (newVal > 115) {
    const timeStr = getClockString();
    alerts.push({
      id: alerts.length + 1,
      domeId: 0,
      time: timeStr,
      severity: "warning",
      msg: `⚠️ Fluctuating trench thermal vent detected. Local pressure rose to ${newVal} MPa.`,
      faction: "Current Keepers"
    });
    renderAlertFeed();
  }
}

// Emergency overrides from Faction Registry
function executeProtocolOverride(faction) {
  const timeStr = getClockString();
  const activeDome = domes.find(d => d.id === selectedDomeId);

  if (faction === "luminaries") {
    // Spore stimulation (+15% output)
    if (activeDome.spores < 300) {
      alert("Insufficient Photon Spores in this dome to stimulate reactor cores.");
      return;
    }
    activeDome.spores -= 300;
    activeDome.lumincore = Math.min(100, activeDome.lumincore + 15);
    alerts.push({
      id: alerts.length + 1,
      domeId: activeDome.id,
      time: timeStr,
      severity: "resolved",
      msg: `✓ Luminaries override: core stimulation applied on D${activeDome.id}. Algae output +15%.`,
      faction: "Luminaries"
    });
  } else if (faction === "wardens") {
    // Repair (+20% hull)
    if (activeDome.spores < 500) {
      alert("Insufficient Photon Spores to purchase bio-mineral sealants.");
      return;
    }
    activeDome.spores -= 500;
    activeDome.hull = Math.min(100, activeDome.hull + 20);
    alerts.push({
      id: alerts.length + 1,
      domeId: activeDome.id,
      time: timeStr,
      severity: "resolved",
      msg: `✓ Deep Wardens override: bio-mineral sealant injected on D${activeDome.id}. Hull integrity +20%.`,
      faction: "Deep Wardens"
    });
  } else if (faction === "keepers") {
    // Grid Overload bypass (+10% oxygen for all domes, but decays bottom domes -5%)
    domes.forEach(d => {
      d.o2 = Math.min(100, d.o2 + 10);
      if (d.zone === 3) {
        d.hull = Math.max(10, d.hull - 5);
      }
    });
    alerts.push({
      id: alerts.length + 1,
      domeId: 0,
      time: timeStr,
      severity: "warning",
      msg: "⚡ Current Keepers bypass: auxiliary oxygen routed globally. Hadal Zone hulls stressed.",
      faction: "Current Keepers"
    });
  }

  playSound('transfer');
  updateDomeDetails();
  renderDomeMap();
  renderAlertFeed();
}

// 11. Simulated Background Data Drift (Real-time Feel)
function simulateRealTimeData() {
  if (surgeActive) {
    // During active surge, things slowly decay unless handled
    domes = domes.map(d => {
      const decayO2 = Math.random() < 0.4 ? 1 : 0;
      const decayHull = Math.random() < 0.5 ? 1 : 0;
      return {
        ...d,
        o2: Math.max(10, d.o2 - decayO2),
        hull: Math.max(10, d.hull - decayHull)
      };
    });
  } else {
    // Normal drift: some values fluctuate slowly
    domes = domes.map(d => {
      // Oxygen and Lumincore slightly hover
      const o2Change = Math.random() < 0.3 ? (Math.random() > 0.5 ? 1 : -1) : 0;
      const lChange = Math.random() < 0.2 ? (Math.random() > 0.5 ? 1 : -1) : 0;
      
      // Self healing: reef-alloy hulls heal slowly if above 60%
      let hullChange = 0;
      if (d.hull >= 60 && d.hull < 100 && Math.random() < 0.15) {
        hullChange = 1; // minor bio-organic self healing
      } else if (d.hull < 60 && Math.random() < 0.1) {
        hullChange = -1; // continues cracking
      }

      return {
        ...d,
        o2: Math.max(10, Math.min(100, d.o2 + o2Change)),
        lumincore: Math.max(20, Math.min(100, d.lumincore + lChange)),
        hull: Math.max(10, Math.min(100, d.hull + hullChange))
      };
    });
  }

  // Periodic random logs to show dynamic nature
  if (Math.random() < 0.15) {
    const randomDome = domes[Math.floor(Math.random() * domes.length)];
    const timeStr = getClockString();
    
    // Add low-priority status update
    alerts.push({
      id: alerts.length + 1,
      domeId: randomDome.id,
      time: timeStr,
      severity: "resolved",
      msg: `✓ Algae lifecycle routine check complete at ${randomDome.name.split(" ")[0]} ${randomDome.name.split(" ")[1]}.`,
      faction: "Luminaries"
    });
    
    // Limit alerts array to avoid overflow
    if (alerts.length > 30) {
      alerts.shift();
    }
    renderAlertFeed();
  }

  // Regenerate minor pressure change
  triggerMinorPressureTick();
  updateDomeDetails();
}

// 12. Clock & Timestamp Formatting
function startCountdownTimer() {
  setInterval(() => {
    countdownSeconds--;
    if (countdownSeconds <= 0) {
      countdownSeconds = 4 * 3600 + 12 * 60 + 7; // reset loop
    }
    
    const formatted = getClockString();
    document.getElementById("season-clock").textContent = formatted;
    
    // Synchronize historical row countdown
    const subTimer = document.getElementById("surge-log-timer");
    if (subTimer) subTimer.textContent = formatted;
  }, 1000);
}

function getClockString() {
  const hrs = Math.floor(countdownSeconds / 3600);
  const mins = Math.floor((countdownSeconds % 3600) / 60);
  const secs = countdownSeconds % 60;
  
  const hStr = hrs < 10 ? "0" + hrs : hrs;
  const mStr = mins < 10 ? "0" + mins : mins;
  const sStr = secs < 10 ? "0" + secs : secs;
  
  return `T-${hStr}:${mStr}:${sStr}`;
}
