(() => {
  const CREEM_API_BASE = "https://api.creem.io";
  const STORAGE_KEY = "storeshot_pro_license";

  const BG_THEMES = {
    midnight: ["#0f172a", "#312e81"],
    emerald: ["#064e3b", "#0f172a"],
    ocean: ["#0c4a6e", "#1e3a8a"],
    sunset: ["#7c2d12", "#4c1d95"],
    slate: ["#111827", "#334155"]
  };

  const canvas = document.getElementById("preview-canvas");
  const ctx = canvas.getContext("2d");

  const fileInput = document.getElementById("file-input");
  const dropZone = document.getElementById("drop-zone");
  const presetSelect = document.getElementById("preset-select");
  const headlineInput = document.getElementById("headline-input");
  const subheadlineInput = document.getElementById("subheadline-input");
  const bgSelect = document.getElementById("bg-select");
  const scaleInput = document.getElementById("scale-input");
  const scaleVal = document.getElementById("scale-val");
  const frameCheck = document.getElementById("frame-check");
  const exportBtn = document.getElementById("export-btn");
  const canvasMeta = document.getElementById("canvas-meta");

  const planPill = document.getElementById("plan-pill");
  const openProBtn = document.getElementById("open-pro-btn");
  const proDialog = document.getElementById("pro-dialog");
  const closeDialogBtn = document.getElementById("close-dialog-btn");
  const licenseKeyInput = document.getElementById("license-key-input");
  const activateKeyBtn = document.getElementById("activate-key-btn");
  const licenseStatus = document.getElementById("license-status");

  let uploadedImg = null;
  let isPro = false;

  function loadProState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      isPro = Boolean(saved && saved.status === "active" && saved.key);
    } catch {
      isPro = false;
    }
    planPill.textContent = isPro ? "PRO" : "FREE";
    planPill.className = isPro ? "pill pill-pro" : "pill pill-free";
    openProBtn.classList.toggle("hidden", isPro);
  }

  function roundRectPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.closePath();
  }

  function render() {
    const [w, h] = presetSelect.value.split("x").map(Number);
    canvas.width = w;
    canvas.height = h;
    canvasMeta.textContent = `Canvas: ${w} × ${h} px · 100% local rendering`;

    const [c1, c2] = BG_THEMES[bgSelect.value] || BG_THEMES.midnight;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const isCompact = h <= 320;
    const headlineSize = isCompact ? 22 : Math.round(w * 0.036);
    const subSize = isCompact ? 13 : Math.round(w * 0.018);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${headlineSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    const headY = isCompact ? 48 : Math.round(h * 0.13);
    ctx.fillText(headlineInput.value.trim(), w / 2, headY, w * 0.88);

    ctx.fillStyle = "rgba(226, 232, 240, 0.86)";
    ctx.font = `400 ${subSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText(subheadlineInput.value.trim(), w / 2, headY + headlineSize * 0.95, w * 0.86);

    const topOffset = headY + headlineSize * 1.45;
    const availH = h - topOffset - (isCompact ? 18 : 36);
    const scale = Number(scaleInput.value) / 100;
    const boxW = Math.round(w * scale);
    const boxH = Math.max(80, Math.round(availH));
    const boxX = Math.round((w - boxW) / 2);
    const boxY = Math.round(topOffset);
    const barH = frameCheck.checked ? (isCompact ? 20 : 32) : 0;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = isCompact ? 16 : 36;
    ctx.shadowOffsetY = isCompact ? 6 : 14;
    ctx.fillStyle = "#0f172a";
    roundRectPath(boxX, boxY, boxW, boxH, isCompact ? 8 : 14);
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(boxX, boxY, boxW, boxH, isCompact ? 8 : 14);
    ctx.clip();

    if (frameCheck.checked) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(boxX, boxY, boxW, barH);
      const dotR = isCompact ? 3.5 : 5.5;
      const dotY = boxY + barH / 2;
      ["#ef4444", "#f59e0b", "#10b981"].forEach((color, idx) => {
        ctx.beginPath();
        ctx.arc(boxX + (isCompact ? 12 : 18) + idx * (dotR * 3), dotY, dotR, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });
    }

    const contentY = boxY + barH;
    const contentH = boxH - barH;
    if (uploadedImg) {
      const imgRatio = uploadedImg.width / uploadedImg.height;
      const boxRatio = boxW / contentH;
      let drawW = boxW;
      let drawH = contentH;
      if (imgRatio > boxRatio) {
        drawH = boxW / imgRatio;
      } else {
        drawW = contentH * imgRatio;
      }
      const drawX = boxX + (boxW - drawW) / 2;
      const drawY = contentY + (contentH - drawH) / 2;
      ctx.fillStyle = "#0b1120";
      ctx.fillRect(boxX, contentY, boxW, contentH);
      ctx.drawImage(uploadedImg, drawX, drawY, drawW, drawH);
    } else {
      ctx.fillStyle = "#111827";
      ctx.fillRect(boxX, contentY, boxW, contentH);
      ctx.fillStyle = "#64748b";
      ctx.font = `500 ${isCompact ? 12 : 18}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("Upload a screenshot to preview here", w / 2, contentY + contentH / 2);
    }
    ctx.restore();

    if (!isPro) {
      ctx.save();
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.font = `600 ${isCompact ? 10 : 14}px sans-serif`;
      ctx.fillText("Made with StoreShot", w - 16, h - 12);
      ctx.restore();
    }
  }

  function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        uploadedImg = img;
        render();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));
  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    handleFile(e.dataTransfer.files[0]);
  });

  [presetSelect, headlineInput, subheadlineInput, bgSelect, frameCheck].forEach((el) => {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  scaleInput.addEventListener("input", () => {
    scaleVal.textContent = scaleInput.value;
    render();
  });

  exportBtn.addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = `storeshot-${presetSelect.value}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  });

  openProBtn.addEventListener("click", () => proDialog.showModal());
  closeDialogBtn.addEventListener("click", () => proDialog.close());

  activateKeyBtn.addEventListener("click", async () => {
    const key = licenseKeyInput.value.trim();
    if (!key) {
      licenseStatus.textContent = "Please enter your license key.";
      return;
    }
    licenseStatus.textContent = "Activating...";
    activateKeyBtn.disabled = true;
    try {
      const res = await fetch(`${CREEM_API_BASE}/v1/client/licenses/activate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, instance_name: "storeshot-web" })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.status !== "active") {
        licenseStatus.textContent = data.message || data.error || "Invalid or inactive license key.";
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ status: "active", key: data.key || key }));
        loadProState();
        render();
        licenseStatus.textContent = "Pro activated! Watermark removed.";
        setTimeout(() => proDialog.close(), 800);
      }
    } catch {
      licenseStatus.textContent = "Network error while contacting Creem licensing.";
    } finally {
      activateKeyBtn.disabled = false;
    }
  });

  loadProState();
  render();
})();
