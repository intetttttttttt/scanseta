/* ─────────────────────────────────────
   SCANSETA · app.js
   All interactivity & screen management
   ───────────────────────────────────── */

/* ── STATE ── */
let currentDrug = "aspirin";

/* ── DOM HELPERS ── */
const $  = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function showScreen(id) {
  $$(".screen").forEach((s) => s.classList.remove("active"));
  const screen = document.getElementById(id);
  if (screen) screen.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ── NAVIGATION: Back buttons ── */
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".back-btn");
  if (btn) showScreen(btn.dataset.target);
});

/* ── SCREEN 1: UPLOAD ── */
const dropzone  = document.getElementById("dropzone");
const fileInput = document.getElementById("fileInput");
const extractBtn = document.getElementById("extract-btn");

dropzone.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", () => {
  if (fileInput.files[0]) handleFile(fileInput.files[0]);
});

dropzone.addEventListener("dragover",  (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
dropzone.addEventListener("dragleave", ()  => dropzone.classList.remove("dragover"));
dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith("image/")) handleFile(file);
});

function handleFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById("upload-default").classList.add("hidden");
    document.getElementById("upload-preview").classList.remove("hidden");
    document.getElementById("preview-img").src = e.target.result;
    document.getElementById("file-name").textContent = file.name;
    extractBtn.disabled = false;
  };
  reader.readAsDataURL(file);
}

extractBtn.addEventListener("click", startExtract);

/* ── SCREEN 2: LOADING ── */
function startExtract() {
  showScreen("screen-loading");
  animateLoadingSteps();
  setTimeout(() => showScreen("screen-results"), 3000);
}

function animateLoadingSteps() {
  const steps = $$(".load-step");
  steps.forEach((s) => s.classList.remove("visible", "done"));
  const delays = [400, 1200, 2100];
  steps.forEach((step, i) => {
    setTimeout(() => {
      step.classList.add("visible");
      if (i < steps.length - 1) setTimeout(() => step.classList.add("done"), 600);
    }, delays[i]);
  });
}

/* ── SCREEN 3: RESULTS ── */
document.getElementById("btn-view-details").addEventListener("click", () => {
  renderDrugAccordion();
  showScreen("screen-details");
});

document.getElementById("btn-extract-another").addEventListener("click", resetApp);

function resetApp() {
  document.getElementById("upload-default").classList.remove("hidden");
  document.getElementById("upload-preview").classList.add("hidden");
  document.getElementById("preview-img").src = "";
  document.getElementById("file-name").textContent = "";
  fileInput.value = "";
  extractBtn.disabled = true;
  showScreen("screen-upload");
}

/* ── SCREEN 4: DRUG DETAILS ── */
function renderDrugAccordion() {
  const container = document.getElementById("drug-accordion");
  container.innerHTML = "";

  DRUGS.forEach((drug, index) => {
    const isFirst = index === 0;
    const card = document.createElement("div");
    card.className = `drug-card${isFirst ? " open" : ""}`;
    card.id = `card-${drug.id}`;

    card.innerHTML = `
      <div class="drug-header" data-id="${drug.id}">
        <div class="drug-avatar${isFirst ? "" : " closed"}">${drug.name[0]}</div>
        <div class="drug-label">
          <div class="drug-name">${drug.name}</div>
          <div class="drug-type">${drug.classification.split("/")[0].trim()}</div>
        </div>
        <svg class="drug-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="18 15 12 9 6 15"/>
        </svg>
      </div>

      <div class="drug-body">

        <!-- Classification -->
        <div class="info-section">
          <div class="info-section-title">
            <span class="info-icon">🏷️</span> Classification
          </div>
          <p class="info-text">${drug.classification}</p>
        </div>

        <!-- Mechanism of Action -->
        <div class="info-section">
          <div class="info-section-title">
            <span class="info-icon">⚙️</span> Mechanism of Action
          </div>
          <p class="info-text">${drug.mechanism}</p>
        </div>

        <!-- Dosage -->
        <div class="info-section">
          <div class="info-section-title">
            <span class="info-icon">💊</span> Dosage
          </div>
          <p class="info-text">${drug.dosage}</p>
        </div>

        <!-- Contraindications -->
        <div class="info-section">
          <div class="info-section-title">
            <span class="info-icon">🚫</span> Contraindications
          </div>
          <ul class="info-list red">
            ${drug.contraindications.map((c) => `<li>${c}</li>`).join("")}
          </ul>
        </div>

        <!-- Precautions -->
        <div class="info-section">
          <div class="info-section-title">
            <span class="info-icon">⚠️</span> Precautions
          </div>
          <ul class="info-list yellow">
            ${drug.precautions.map((p) => `<li>${p}</li>`).join("")}
          </ul>
        </div>

        <!-- Side Effects -->
        <div class="info-section">
          <div class="info-section-title">
            <span class="info-icon">🩺</span> Side Effects
          </div>
          <ul class="info-list orange">
            ${drug.sideEffects.map((s) => `<li>${s}</li>`).join("")}
          </ul>
        </div>

        <!-- Drug Interactions -->
        <div class="info-section">
          <div class="info-section-title">
            <span class="info-icon">🔗</span> Drug Interactions
          </div>
          <ul class="info-list purple">
            ${drug.interactions.map((i) => `<li>${i}</li>`).join("")}
          </ul>
        </div>

        <div class="tag-row" style="margin-top:8px">
          <span class="tag green">Extracted ✓</span>
        </div>

        <button class="btn-primary find-pharmacy-btn" data-drug="${drug.id}" style="margin-top:12px">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          Find Where to Buy
        </button>
      </div>
    `;

    container.appendChild(card);
  });

  // Event delegation
  container.addEventListener("click", (e) => {
    const header  = e.target.closest(".drug-header");
    if (header) toggleCard(header.dataset.id);

    const pharmBtn = e.target.closest(".find-pharmacy-btn");
    if (pharmBtn) showPharmacy(pharmBtn.dataset.drug);
  });
}

function toggleCard(drugId) {
  $$(".drug-card").forEach((card) => {
    const isTarget = card.id === `card-${drugId}`;
    const wasOpen  = card.classList.contains("open");
    const avatar   = card.querySelector(".drug-avatar");

    if (isTarget && !wasOpen) {
      card.classList.add("open");
      avatar.classList.remove("closed");
    } else {
      card.classList.remove("open");
      avatar.classList.add("closed");
    }
  });
}

/* ── SCREEN 5: PHARMACY ── */
function showPharmacy(drugId) {
  currentDrug = drugId;
  const drugName   = DRUGS.find((d) => d.id === drugId)?.name || drugId;
  const pharmacies = PHARMACIES[drugId] || [];

  document.getElementById("pharmacy-title").textContent = `Where to Buy ${drugName}`;

  const list = document.getElementById("pharmacy-list");
  list.innerHTML = "";

  pharmacies.forEach((p) => {
    const card = document.createElement("div");
    card.className = "pharmacy-card";
    card.innerHTML = `
      <div class="pharm-header">
        <div>
          <div class="pharm-name">${p.name}</div>
          <div class="pharm-dist">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            ${p.distance}
          </div>
        </div>
        <div class="stock-badge ${p.stock ? "" : "out"}">
          <div class="stock-dot"></div>
          ${p.stock ? "In Stock" : "Out of Stock"}
        </div>
      </div>
      <div class="pharm-grid">
        <div class="pharm-field">
          <label>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.16 6.16l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/>
            </svg>
            Phone
          </label>
          <span>${p.phone}</span>
        </div>
        <div class="pharm-field">
          <label>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
            Price
          </label>
          <span class="price">${p.price}</span>
        </div>
        <div class="pharm-field">
          <label>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Hours
          </label>
          <span>${p.hours}</span>
        </div>
      </div>
      <div class="pharm-addr">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
        </svg>
        ${p.address}
      </div>
      <button
        class="btn-primary"
        style="margin-top:0; ${!p.stock ? "background:#9ca3af;cursor:not-allowed;" : ""}"
        ${!p.stock ? "disabled" : ""}
      >
        📞 ${p.stock ? "Call & Confirm" : "Out of Stock"}
      </button>
    `;
    list.appendChild(card);
  });

  showScreen("screen-pharmacy");
}
