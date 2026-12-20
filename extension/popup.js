// popup.js

const API_URL = "http://localhost:3000";

document.addEventListener("DOMContentLoaded", () => {
  const authDiv = document.getElementById("auth");
  const appDiv = document.getElementById("app");

  const loginBtn = document.getElementById("login");
  const syncBtn = document.getElementById("sync");
  const repoSelect = document.getElementById("repoSelect");

  const statusDiv = document.getElementById("status");
  const progressContainer = document.getElementById("progressContainer");
  const progressBar = document.getElementById("progressBar");
  const progressLabel = document.getElementById("progressLabel");
  const historyList = document.getElementById("historyList");

  function setStatus(message, type = "") {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
  }

  function setProgress(percent, message) {
    progressContainer.style.display = "block";

    const safePercent = Math.max(0, Math.min(100, percent));

    progressBar.style.width = `${safePercent}%`;
    progressLabel.textContent = message;
  }

  function hideProgress() {
    progressContainer.style.display = "none";
    progressBar.style.width = "0%";
  }

  async function checkAuth() {
    try {
      const response = await fetch(`${API_URL}/me`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok || !data.authenticated) {
        authDiv.style.display = "block";
        appDiv.style.display = "none";
        return;
      }

      authDiv.style.display = "none";
      appDiv.style.display = "block";

      setStatus("Connected to GitHub.", "success");

      await loadRepos();
    } catch (error) {
      console.error("Authentication check failed:", error);

      authDiv.style.display = "block";
      appDiv.style.display = "none";

      setStatus("Could not connect to the backend.", "error");
    }
  }

  loginBtn.addEventListener("click", () => {
    chrome.tabs.create({
      url: `${API_URL}/auth/github`
    });
  });

  async function loadRepos() {
    try {
      const response = await fetch(`${API_URL}/repos`, {
        credentials: "include"
      });

      const repos = await response.json();

      if (!response.ok) {
        throw new Error(repos.error || "Could not load repositories.");
      }

      repoSelect.replaceChildren();

      if (!repos.length) {
        setStatus("No GitHub repositories found.", "error");
        return;
      }

      for (const repo of repos) {
        const option = document.createElement("option");
        option.value = repo.name;
        option.textContent = repo.name;
        repoSelect.appendChild(option);
      }

      setStatus("Repositories loaded.", "success");

      await loadHistory();
    } catch (error) {
      console.error("Repository loading failed:", error);
      setStatus(error.message, "error");
    }
  }

  async function loadHistory() {
    const repo = repoSelect.value;

    if (!repo) {
      historyList.textContent = "Select a repository to see its history.";
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/sync/history?repo=${encodeURIComponent(repo)}`,
        {
          credentials: "include"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load sync history.");
      }

      renderHistory(data.history || []);
    } catch (error) {
      console.error("History loading failed:", error);
      historyList.textContent = "Could not load sync history.";
    }
  }

  function renderHistory(history) {
    historyList.replaceChildren();

    if (!history.length) {
      const empty = document.createElement("div");
      empty.className = "empty-history";
      empty.textContent = "No sync history for this repository yet.";
      historyList.appendChild(empty);
      return;
    }

    for (const item of history.slice(0, 5)) {
      const wrapper = document.createElement("div");
      wrapper.className = "history-item";

      const repoName = document.createElement("div");
      repoName.className = "history-repo";
      repoName.textContent = item.repository || "Unknown repository";

      const meta = document.createElement("div");
      meta.className = "history-meta";

      const date = item.startedAt
        ? new Date(item.startedAt).toLocaleString()
        : "Unknown date";

      const status = item.status || "unknown";

      meta.textContent =
        `${date} · ${status} · ` +
        `${item.synced || 0} uploaded · ${item.skipped || 0} skipped`;

      wrapper.append(repoName, meta);

      if (item.error) {
        const errorText = document.createElement("div");
        errorText.className = "history-meta";
        errorText.textContent = `Error: ${item.error}`;
        wrapper.appendChild(errorText);
      }

      historyList.appendChild(wrapper);
    }
  }

  repoSelect.addEventListener("change", loadHistory);

  // Receive progress messages from background.js.
  chrome.runtime.onMessage.addListener(message => {
    if (message.action !== "SYNC_PROGRESS") return;

    const progress = message.progress || {};

    setProgress(
      progress.percent ?? 0,
      progress.message || "Working..."
    );
  });

  syncBtn.addEventListener("click", async () => {
    const repo = repoSelect.value;

    if (!repo) {
      setStatus("Please select a repository.", "error");
      return;
    }

    syncBtn.disabled = true;
    syncBtn.textContent = "Syncing...";

    setStatus("Starting synchronization...");
    setProgress(0, "Preparing synchronization...");

    try {
      const response = await chrome.runtime.sendMessage({
        action: "SYNC",
        repo
      });

      if (!response?.success) {
        throw new Error(response?.error || "Synchronization failed.");
      }

      const result = response.result;

      setProgress(100, "Synchronization completed.");

      setStatus(
        `${result.message} Uploaded: ${result.synced}. Skipped: ${result.skipped}.`,
        "success"
      );

      await loadHistory();
    } catch (error) {
      console.error("Sync failed:", error);

      setStatus(error.message || "Synchronization failed.", "error");
      progressLabel.textContent = "Synchronization failed.";
    } finally {
      syncBtn.disabled = false;
      syncBtn.textContent = "Sync LeetCode Submissions";
    }
  });

  checkAuth();
});