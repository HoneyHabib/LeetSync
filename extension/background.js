import { fetchLeetCodeSubmission } from "./leetcode.js";
import { syncToGithub } from "./github.js";

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "SYNC") {
    runSync();
  }
});

async function runSync() {
  const submissions = await fetchLeetCodeSubmission();
  await syncToGithub(submissions);
}

//this is my main.py file