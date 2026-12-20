
import { fetchLeetCodeSubmission } from "./leetcode.js";

const API_URL = "http://localhost:3000";

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "SYNC") {
    runSync(msg.repo)
      .then((result) => {
        sendResponse({ success: true, result });
      })
      .catch((error) => {
        console.error("LeetSync background error:", error);

        sendResponse({
          success: false,
          error: error.message
        });
      });

    return true;
  }
});

async function runSync(repo) {
  if (!repo) {
    throw new Error("Please select a GitHub repository.");
  }

  console.log("Starting LeetSync...");
  console.log("Selected repository:", repo);

  // Step 1: Fetch submissions from LeetCode.
  const submissions = await fetchLeetCodeSubmission();

  console.log("Submissions fetched:", submissions.length);

  if (!submissions.length) {
    throw new Error("No LeetCode submissions were found.");
  }

  // Step 2: Send submissions to the backend.
  const response = await fetch(`${API_URL}/sync`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      repo,
      submissions
    })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Backend sync failed.");
  }

  console.log("Sync completed:", result);

  return result;
}
