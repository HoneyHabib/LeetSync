// popup.js

const API_URL = "http://localhost:3000";

document.addEventListener("DOMContentLoaded", async () => {
  const app = document.getElementById("app");
  const authView = document.getElementById("authView");

  const repoSelect = document.getElementById("repoSelect");
  const syncButton = document.getElementById("sync");
  const loginButton = document.getElementById("login");
  const themeToggle = document.getElementById("themeToggle");

  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");

  const progressContainer = document.getElementById("progressContainer");
  const progressBar = document.getElementById("progressBar");
  const progressLabel = document.getElementById("progressLabel");

  const lastSyncValue = document.getElementById("lastSyncValue");
  const uploadedValue = document.getElementById("uploadedValue");
  const skippedValue = document.getElementById("skippedValue");

  const historyList = document.getElementById("historyList");
  const refreshHistory = document.getElementById("refreshHistory");

  let syncing = false;

  // ---------------- THEME ----------------

  async function loadTheme() {
    const saved = await chrome.storage.local.get("leetsyncTheme");
    applyTheme(saved.leetsyncTheme || "light");
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
    themeToggle.title =
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  }

  themeToggle.addEventListener("click", async () => {
    const nextTheme =
      document.documentElement.dataset.theme === "dark"
        ? "light"
        : "dark";

    applyTheme(nextTheme);
    await chrome.storage.local.set({ leetsyncTheme: nextTheme });
  });

  // ---------------- STATUS ----------------

  function setStatus(message, type = "ready") {
    statusText.textContent = message;
    statusDot.className = `status-dot ${type}`;
  }

  function setProgress(percent, message) {
    progressContainer.style.display = "block";
    progressBar.style.width = `${Math.max(0, Math.min(100, percent))}%`;
    progressLabel.textContent = message;
  }

  function hideProgress() {
    progressContainer.style.display = "none";
    progressBar.style.width = "0%";
  }

  // ---------------- AUTH ----------------

  async function checkAuth() {
    try {
      const response = await fetch(`${API_URL}/me`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok || !data.authenticated) {
        showAuth();
        return;
      }

      authView.style.display = "none";
      app.style.display = "block";

      setStatus("Connected to GitHub", "ready");

      await loadRepos();
    } catch (error) {
      console.error("Authentication check failed:", error);
      showAuth("Cannot connect to the LeetSync backend.");
    }
  }

  function showAuth(message = "Sign in to continue.") {
    app.style.display = "none";
    authView.style.display = "block";
    document.getElementById("authMessage").textContent = message;
  }

  loginButton.addEventListener("click", () => {
    chrome.tabs.create({
      url: `${API_URL}/auth/github`
    });
  });

  // ---------------- REPOSITORIES ----------------

  async function loadRepos() {
    const response = await fetch(`${API_URL}/repos`, {
      credentials: "include"
    });

    const repos = await response.json();

    if (response.status === 401) {
      showAuth("Your GitHub session has expired. Please sign in again.");
      return;
    }

    if (!response.ok) {
      throw new Error(repos.error || "Unable to load repositories.");
    }

    repoSelect.replaceChildren();

    if (!repos.length) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No repositories found";
      repoSelect.appendChild(option);
      syncButton.disabled = true;
      return;
    }

    for (const repo of repos) {
      const option = document.createElement("option");
      option.value = repo.name;
      option.textContent = repo.name;
      repoSelect.appendChild(option);
    }

    syncButton.disabled = false;
    await loadHistory();
  }

  // ---------------- SYNC HISTORY ----------------

  async function loadHistory() {
    const repo = repoSelect.value;

    if (!repo) {
      renderHistory([]);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/sync/history?repo=${encodeURIComponent(repo)}`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (response.status === 401) {
        showAuth("Your GitHub session has expired. Please sign in again.");
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Unable to load sync history.");
      }

      const history = data.history || [];

      updateSummary(history);
      renderHistory(history);
    } catch (error) {
      console.error("History error:", error);
      historyList.textContent = "Unable to load recent activity.";
    }
  }

  function updateSummary(history) {
    const latest = history[0];

    if (!latest) {
      lastSyncValue.textContent = "—";
      uploadedValue.textContent = "0";
      skippedValue.textContent = "0";
      return;
    }

    const date = latest.completedAt || latest.startedAt;

    lastSyncValue.textContent = date
      ? new Date(date).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric"
        })
      : "—";

    uploadedValue.textContent = String(latest.synced ?? 0);
    skippedValue.textContent = String(latest.skipped ?? 0);
  }

  function renderHistory(history) {
    historyList.replaceChildren();

    if (!history.length) {
      const empty = document.createElement("div");
      empty.className = "empty-history";
      empty.textContent = "No sync activity yet.";
      historyList.appendChild(empty);
      return;
    }

    for (const item of history.slice(0, 5)) {
      const wrapper = document.createElement("div");
      wrapper.className = "history-item";

      const top = document.createElement("div");
      top.className = "history-top";

      const repo = document.createElement("div");
      repo.className = "history-repo";
      repo.textContent = item.repository || "Unknown repository";

      const status = document.createElement("span");
      status.className =
        `history-status ${item.status === "success" ? "success" : "failed"}`;
      status.textContent =
        item.status === "success" ? "COMPLETED" : "FAILED";

      top.append(repo, status);

      const meta = document.createElement("div");
      meta.className = "history-meta";

      const date = item.startedAt
        ? new Date(item.startedAt).toLocaleString()
        : "Unknown date";

      meta.textContent =
        `${date} · ${item.synced || 0} uploaded · ${item.skipped || 0} skipped`;

      wrapper.append(top, meta);

      if (item.error) {
        const error = document.createElement("div");
        error.className = "history-meta";
        error.textContent = item.error;
        wrapper.appendChild(error);
      }

      historyList.appendChild(wrapper);
    }
  }

  repoSelect.addEventListener("change", loadHistory);
  refreshHistory.addEventListener("click", loadHistory);

  // ---------------- BACKGROUND PROGRESS ----------------

  chrome.runtime.onMessage.addListener(message => {
    if (message.action !== "SYNC_PROGRESS") return;

    const progress = message.progress || {};

    setProgress(
      progress.percent || 0,
      progress.message || "Working..."
    );

    if (progress.phase === "starting" ||
        progress.phase === "fetching" ||
        progress.phase === "uploading") {
      setStatus("Synchronizing submissions...", "syncing");
    }

    if (progress.phase === "complete") {
      setStatus("Synchronization completed", "completed");
    }
  });

  // ---------------- START SYNC ----------------

  syncButton.addEventListener("click", async () => {
    const repo = repoSelect.value;

    if (!repo || syncing) return;

    syncing = true;
    syncButton.disabled = true;
    syncButton.textContent = "Syncing...";

    setStatus("Starting synchronization...", "syncing");
    setProgress(0, "Preparing your submissions...");

    try {
      const response = await chrome.runtime.sendMessage({
        action: "SYNC",
        repo
      });

      if (!response?.success) {
        if (response?.code === "AUTH_REQUIRED") {
          showAuth("GitHub authentication is required. Please sign in again.");
          return;
        }

        throw new Error(response?.error || "Synchronization failed.");
      }

      const result = response.result;

      setProgress(100, "All done!");

      setStatus(
        `${result.synced} uploaded · ${result.skipped} skipped`,
        "completed"
      );

      await loadHistory();
    } catch (error) {
      console.error("Sync failed:", error);

      setStatus(error.message || "Synchronization failed.", "failed");
      progressLabel.textContent = "Synchronization failed.";
    } finally {
      syncing = false;

      syncButton.disabled = !repoSelect.value;
      syncButton.textContent = "↻  Sync submissions";
    }
  });

  await loadTheme();
  await checkAuth();
});