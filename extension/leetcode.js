export async function fetchLeetCodeSubmission() {
  const session = await getCookie("LEETCODE_SESSION");
  const csrf = await getCookie("csrftoken");

  const headers = {
    "Content-Type": "application/json",
    "Cookie": `LEETCODE_SESSION=${session}; csrftoken=${csrf}`
  };

  const problems = await fetch("https://leetcode.com/api/problems/all/", {
    headers
  }).then(r => r.json());

  const solved = problems.stat_status_pairs.filter(p => p.status === "ac");

  const results = [];

  for (const p of solved) {
    const slug = p.stat.question__title_slug;

    const details = await graphql(headers, {
      query: `
      query($slug: String!) {
        question(titleSlug: $slug) {
          content
          difficulty
          topicTags { name }
        }
      }`,
      variables: { slug }
    });

    const subs = await graphql(headers, {
      query: `
      query($slug: String!) {
        questionSubmissionList(questionSlug: $slug) {
          submissions { id timestamp langName }
        }
      }`,
      variables: { slug }
    });

    const sub = subs.data.questionSubmissionList.submissions[0];

    const code = await graphql(headers, {
      query: `
      query($id: ID!) {
        submissionDetails(submissionId: $id) {
          code
        }
      }`,
      variables: { id: sub.id }
    });

    results.push({
      id: p.stat.frontend_question_id,
      title: p.stat.question__title,
      slug,
      difficulty: details.data.question.difficulty,
      skills: details.data.question.topicTags.map(t => t.name),
      timestamp: Number(sub.timestamp),
      language: sub.langName,
      code: code.data.submissionDetails.code,
      content: details.data.question.content
    });
  }

  return results.sort((a, b) => a.timestamp - b.timestamp);
}

async function graphql(headers, body) {
  return fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers,
    body: JSON.stringify(body)
  }).then(r => r.json());
}

async function getCookie(name) {
  return new Promise(resolve => {
    chrome.cookies.get({ url: "https://leetcode.com", name }, c => resolve(c.value));
  });
}

//this is my action.yml file