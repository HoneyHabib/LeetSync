
// background.js

import { fetchLeetCodeSubmission } from "./leetcode.js";

const API_URL = "http://localhost:3000";

const NOTIFICATION_ICON = "icons/icon128.png";

const UPLOAD_BATCH_SIZE = 20;


// --------------------------------------------------
// NOTIFICATIONS
// --------------------------------------------------

function notify(title, message) {
  const id = `leetsync-${Date.now()}`;

  chrome.notifications.create(
    id,
    {
      type: "basic",
      iconUrl: chrome.runtime.getURL(NOTIFICATION_ICON),
      title,
      message,
      priority: 1
    },
    () => {
      if (chrome.runtime.lastError) {
        console.error(
          "Notification error:",
          chrome.runtime.lastError.message
        );
      }
    }
  );
}

function notifyAuthRequired() {
  notify(
    "GitHub authentication required",
    "Your GitHub session has expired. Open LeetSync and sign in again."
  );
}

function notifyFailure(message) {
  notify(
    "LeetSync synchronization failed",
    message || "Something went wrong while syncing your submissions."
  );
}


// --------------------------------------------------
// PROGRESS
// --------------------------------------------------

function broadcastProgress(progress) {
  chrome.runtime.sendMessage({
    action: "SYNC_PROGRESS",
    progress
  }).catch(() => {
    // Popup may be closed. Background sync continues.
  });
}


// --------------------------------------------------
// MESSAGE LISTENER
// --------------------------------------------------

chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {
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

        if (error.code === "AUTH_REQUIRED") {
          notifyAuthRequired();
        } else {
          notifyFailure(error.message);
        }

        sendResponse({
          success: false,
          code: error.code,
          error: error.message
        });
      });

    return true;
  }
);


// --------------------------------------------------
// MAIN SYNC
// --------------------------------------------------

async function runSync(repo) {
  if (!repo) {
    throw new Error("Please select a GitHub repository.");
  }

  broadcastProgress({
    phase: "starting",
    percent: 0,
    message: "Preparing synchronization..."
  });

  // 1. Retrieve repository-specific sync status.
  const statusResponse = await fetch(
    `${API_URL}/sync/status?repo=${encodeURIComponent(repo)}`,
    {
      credentials: "include"
    }
  );

  if (statusResponse.status === 401) {
    const error = new Error(
      "GitHub authentication is required."
    );

    error.code = "AUTH_REQUIRED";
    throw error;
  }

  const statusData = await statusResponse.json();

  if (!statusResponse.ok) {
    throw new Error(
      statusData.error ||
      "Could not retrieve GitHub sync status."
    );
  }

  const syncedSubmissionIds =
    statusData.submissionIds || [];

  const latestTimestamp =
    statusData.latestTimestamp ?? null;

  console.log("[LeetSync] Repository checkpoint:", {
    repo,
    alreadySynced: syncedSubmissionIds.length,
    latestTimestamp
  });

  // 2. Fetch new LeetCode submissions.
  broadcastProgress({
    phase: "fetching",
    percent: 5,
    message: "Checking recent LeetCode submissions..."
  });

  const submissions = await fetchLeetCodeSubmission({
    syncedSubmissionIds,
    latestTimestamp,

    onProgress(progress) {
      broadcastProgress({
        ...progress,
        percent:
          typeof progress.percent === "number"
            ? progress.percent
            : 5
      });
    }
  });

  console.log(
    `[LeetSync] Found ${submissions.length} new accepted submissions.`
  );

  // 3. Create upload batches.
  const batches = [];

  if (submissions.length === 0) {
    // Keep existing backend behavior for empty syncs.
    batches.push([]);
  } else {
    for (
      let index = 0;
      index < submissions.length;
      index += UPLOAD_BATCH_SIZE
    ) {
      batches.push(
        submissions.slice(
          index,
          index + UPLOAD_BATCH_SIZE
        )
      );
    }
  }

  let totalSynced = 0;
  let totalSkipped = 0;
  let totalReceived = 0;

  // 4. Upload batches sequentially.
  for (let index = 0; index < batches.length; index++) {
    const batch = batches[index];

    broadcastProgress({
      phase: "uploading",
      percent: 80 + Math.round(
        (index / batches.length) * 18
      ),
      message: submissions.length
        ? `Uploading batch ${index + 1}/${batches.length}...`
        : "No new submissions found. Finishing up..."
    });

    const syncResponse = await fetch(
      `${API_URL}/sync`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          repo,
          submissions: batch
        })
      }
    );

    if (syncResponse.status === 401) {
      const error = new Error(
        "GitHub authentication is required."
      );

      error.code = "AUTH_REQUIRED";
      throw error;
    }

    const syncResult = await syncResponse.json();

    if (!syncResponse.ok) {
      throw new Error(
        syncResult.error ||
        `GitHub synchronization failed on batch ${index + 1}.`
      );
    }

    totalReceived += syncResult.totalReceived || 0;
    totalSynced += syncResult.synced || 0;
    totalSkipped += syncResult.skipped || 0;
  }

  // 5. Final result.
  const finalResult = {
    status: "success",
    repository: repo,
    totalReceived,
    synced: totalSynced,
    skipped: totalSkipped,
    message: submissions.length
      ? "GitHub synchronization completed."
      : "Everything is already up to date."
  };

  notify(
    "LeetSync synchronization completed",
    `${totalSynced} uploaded · ${totalSkipped} skipped`
  );

  broadcastProgress({
    phase: "complete",
    percent: 100,
    message: finalResult.message
  });

  return finalResult;
}
