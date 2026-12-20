// background.js

import { fetchLeetCodeSubmission } from "./leetcode.js";

const API_URL = "http://localhost:3000";

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action !== "SYNC") {
    return;
  }

  runSync(message.repo)
    .then(result => {
      sendResponse({
        success: true,
        result
      });
    })
    .catch(error => {
      console.error("LeetSync error:", error);

      sendResponse({
        success: false,
        error: error.message || "Synchronization failed."
      });
    });

  return true;
});

function broadcastProgress(progress) {
  chrome.runtime.sendMessage({
    action: "SYNC_PROGRESS",
    progress
  }).catch(() => {
    // Popup may have been closed. Sync can continue in the background.
  });
}

async function runSync(repo) {
  if (!repo) {
    throw new Error("Please select a GitHub repository.");
  }

  broadcastProgress({
    phase: "starting",
    percent: 0,
    message: "Preparing synchronization..."
  });

  // Step 1: Get the submission IDs already synced to this repository.
  const statusResponse = await fetch(
    `${API_URL}/sync/status?repo=${encodeURIComponent(repo)}`,
    {
      method: "GET",
      credentials: "include"
    }
  );

  const statusData = await statusResponse.json();

  if (!statusResponse.ok) {
    throw new Error(
      statusData.error || "Could not retrieve GitHub sync status."
    );
  }

  const syncedSubmissionIds = statusData.submissionIds || [];

  broadcastProgress({
    phase: "fetching",
    percent: 5,
    message: `Checking LeetCode. ${syncedSubmissionIds.length} submissions already synced.`
  });

  // Step 2: Fetch new accepted submissions only.
  const submissions = await fetchLeetCodeSubmission({
    syncedSubmissionIds,
    onProgress(progress) {
      let percent = 5;

      if (progress.total > 0) {
        percent =
          5 + Math.round((progress.current / progress.total) * 65);
      }

      broadcastProgress({
        ...progress,
        percent: Math.min(percent, 70)
      });
    }
  });

  // Step 3: Send new submissions to the backend.
  broadcastProgress({
    phase: "uploading",
    percent: 80,
    message: submissions.length
      ? `Uploading ${submissions.length} new submissions to GitHub...`
      : "No new submissions found. Checking GitHub..."
  });

  const syncResponse = await fetch(`${API_URL}/sync`, {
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

  const syncResult = await syncResponse.json();

  if (!syncResponse.ok) {
    throw new Error(syncResult.error || "GitHub synchronization failed.");
  }

  broadcastProgress({
    phase: "complete",
    percent: 100,
    message: syncResult.message || "Synchronization completed."
  });

  return syncResult;
}