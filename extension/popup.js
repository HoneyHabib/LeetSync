import { fetchRepos } from "./github.js";

document.addEventListener("DOMContentLoaded", () => {
  const repoSelect = document.getElementById("repoSelect");
  const syncBtn = document.getElementById("sync");
  const loginBtn = document.getElementById("login");
  const statusDiv = document.getElementById("status");

  if (!repoSelect || !syncBtn || !loginBtn || !statusDiv) {
    console.error("Missing required elements in HTML");
    return;
  }

  // Login button
  loginBtn.onclick = () => {
    chrome.tabs.create({
      url: "http://localhost:3000/auth/github"
    });
  };

  // Sync button
  syncBtn.onclick = async () => {
    status(""); // clear status
    const token = await getTokenFromStorage(); // you can implement this
    const repo = repoSelect.value;

    if (!token) return setStatus("GitHub token missing", "error");
    if (!repo) return setStatus("Select a repository", "error");

    try {
      const repos = await fetchRepos(token); // or fetch submissions
      setStatus("Synced successfully", "success");
    } catch (err) {
      setStatus("Sync failed", "error");
    }
  };

  function setStatus(msg, type = "") {
    statusDiv.textContent = msg;
    statusDiv.className = type === "error" ? "status error" : type === "success" ? "status success" : "status";
  }
});
