async function updateRootReadme(cfg, subs) {
  const stats = { Easy: 0, Medium: 0, Hard: 0 };
  subs.forEach(s => stats[s.difficulty]++);

  let md = `
# LeetCode Submissions

![Easy](https://img.shields.io/badge/Easy-${stats.Easy}-green)
![Medium](https://img.shields.io/badge/Medium-${stats.Medium}-orange)
![Hard](https://img.shields.io/badge/Hard-${stats.Hard}-red)

| # | Title | Difficulty | Skills |
|---|-------|------------|--------|
`;

  subs.forEach(s => {
    md += `| ${s.id} | [${s.title}](https://leetcode.com/problems/${s.slug}) | ${s.difficulty} | ${s.skills.join(", ")} |\n`;
  });

  await putFile(cfg, "README.md", md, Date.now() / 1000);
}
chrome.storage.sync.get(
  ["githubToken", "githubRepo"],
  ({ githubToken, githubRepo }) => {
    if (!githubToken || !githubRepo) {
      console.log("Not configured yet");
      return;
    }

    console.log("Ready to sync to:", githubRepo);
    // Next step: push LeetCode submission here
  }
);
