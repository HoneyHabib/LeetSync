export async function syncToGithub(submissions) {
  const cfg = await chrome.storage.local.get([
    "token", "owner", "repo", "branch"
  ]);

  const synced = (await chrome.storage.local.get("synced")).synced || [];

  for (const s of submissions) {
    const key = `${s.id}-${s.timestamp}`;
    if (synced.includes(key)) continue;

    await commitSubmission(cfg, s, submissions);

    synced.push(key);
    await chrome.storage.local.set({ synced });
  }
}

async function commitSubmission(cfg, s, all) {
  const ext = {
    "Python": "py",
    "C++": "cpp",
    "Java": "java",
    "JavaScript": "js"
  }[s.language] || "txt";

  const ts = new Date(s.timestamp * 1000).toISOString().replace(/:/g, "-");
  const dir = `problems/${String(s.id).padStart(4, "0")}-${s.slug}`;
  const file = `${dir}/${ts}.${ext}`;

  await putFile(cfg, file, s.code, s.timestamp);

  await putFile(
    cfg,
    `${dir}/README.md`,
    `<h2>${s.id}. ${s.title}</h2>\n${s.content}`,
    s.timestamp
  );

  await updateRootReadme(cfg, all);
}
export async function fetchRepos(token) {
  const res = await fetch("https://api.github.com/user/repos?per_page=100", {
    headers: {
      Authorization: `token ${token}`,
      Accept: "application/vnd.github+json"
    }
  });

  if (!res.ok) {
    throw new Error("GitHub API error");
  }

  return res.json();
}
