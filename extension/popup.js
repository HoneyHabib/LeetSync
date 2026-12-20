
const API_URL = "http://localhost:3000";

document.addEventListener("DOMContentLoaded", () => {
  const repoSelect = document.getElementById("repoSelect");
  const syncBtn = document.getElementById("sync");
  const loginBtn = document.getElementById("login");
  const statusDiv = document.getElementById("status");
  const authDiv = document.getElementById("auth");
  const appDiv = document.getElementById("app");

  function setStatus(message, type = "") {
    statusDiv.textContent = message;
    statusDiv.className =
      type === "error"
        ? "status error"
        : type === "success"
          ? "status success"
          : "status";
  }

  // Check whether the user has authenticated with GitHub.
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

      await loadRepos();
    } catch (error) {
      console.error("Authentication check failed:", error);

      authDiv.style.display = "block";
      appDiv.style.display = "none";

      setStatus("Could not connect to the backend.", "error");
    }
  }

  // Start GitHub OAuth.
  loginBtn.addEventListener("click", () => {
    chrome.tabs.create({
      url: `${API_URL}/auth/github`
    });
  });

  // Load repositories from the backend.
  async function loadRepos() {
    try {
      const response = await fetch(`${API_URL}/repos`, {
        credentials: "include"
      });

      const repos = await response.json();

      if (!response.ok) {
        throw new Error(
          repos.error || "Could not load repositories."
        );
      }

      repoSelect.innerHTML = "";

      if (!repos.length) {
        setStatus("No GitHub repositories found.", "error");
        return;
      }

      repos.forEach((repo) => {
        const option = document.createElement("option");

        // Backend returns the full name: owner/repository.
        option.value = repo.name;
        option.textContent = repo.name;

        repoSelect.appendChild(option);
      });

      setStatus("Connected to GitHub!", "success");
    } catch (error) {
      console.error("Repository loading failed:", error);
      setStatus(error.message, "error");
    }
  }

  // Ask the background script to fetch and sync submissions.
  syncBtn.addEventListener("click", async () => {
    const repo = repoSelect.value;

    if (!repo) {
      setStatus("Please select a repository.", "error");
      return;
    }

    try {
      syncBtn.disabled = true;
      syncBtn.textContent = "Syncing...";

      setStatus("Fetching LeetCode submissions...");

      const response = await chrome.runtime.sendMessage({
        action: "SYNC",
        repo
      });

      if (!response?.success) {
        throw new Error(
          response?.error || "Synchronization failed."
        );
      }

      const result = response.result;

      setStatus(
        `Sync completed! ${result.synced} uploaded, ${result.skipped} skipped.`,
        "success"
      );
    } catch (error) {
      console.error("Sync failed:", error);
      setStatus(error.message, "error");
    } finally {
      syncBtn.disabled = false;
      syncBtn.textContent = "Sync Latest Submission";
    }
  });

  // Check authentication whenever the popup opens.
  checkAuth();
});
