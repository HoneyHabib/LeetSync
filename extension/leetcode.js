// leetcode.js

const LEETCODE_URL = "https://leetcode.com";

export async function fetchLeetCodeSubmission({
  syncedSubmissionIds = [],
  onProgress = () => {}
} = {}) {
  const session = await getCookie("LEETCODE_SESSION");
  const csrf = await getCookie("csrftoken");

  if (!session || !csrf) {
    throw new Error(
      "LeetCode session cookies not found. Please log in to LeetCode."
    );
  }

  const knownIds = new Set(syncedSubmissionIds.map(String));

  const headers = {
    "Content-Type": "application/json",
    "x-csrftoken": csrf
  };

  onProgress({
    phase: "fetching",
    current: 0,
    total: 0,
    message: "Loading your solved problems..."
  });

  const problemsResponse = await fetch(
    `${LEETCODE_URL}/api/problems/all/`,
    {
      method: "GET",
      credentials: "include",
      headers
    }
  );

  if (!problemsResponse.ok) {
    throw new Error(
      `Could not fetch LeetCode problems (${problemsResponse.status}).`
    );
  }

  const problems = await problemsResponse.json();

  const solved = (problems.stat_status_pairs || []).filter(
    problem => problem.status === "ac"
  );

  const results = [];

  onProgress({
    phase: "fetching",
    current: 0,
    total: solved.length,
    message: `Found ${solved.length} solved problems. Checking recent submissions...`
  });

  for (let index = 0; index < solved.length; index++) {
    const problem = solved[index];
    const slug = problem.stat.question__title_slug;
    const problemId = String(problem.stat.frontend_question_id);
    const title = problem.stat.question__title;

    onProgress({
      phase: "fetching",
      current: index + 1,
      total: solved.length,
      problem: title,
      message: `Checking ${title} (${index + 1}/${solved.length})`
    });

    try {
      // Fetch problem description, difficulty and topic tags.
      const detailsResponse = await graphql(headers, {
        query: `
          query questionContent($titleSlug: String!) {
            question(titleSlug: $titleSlug) {
              content
              difficulty
              topicTags {
                name
              }
            }
          }
        `,
        variables: {
          titleSlug: slug
        }
      });

      const question = detailsResponse?.data?.question;

      if (!question) {
        console.warn(`Could not load question details: ${slug}`);
        continue;
      }

      // Fetch only the 20 most recent submissions.
      // No pagination and no subsequent page requests.
      const submissionsResponse = await graphql(headers, {
        query: `
          query questionSubmissionList(
            $questionSlug: String!
            $offset: Int!
            $limit: Int!
          ) {
            questionSubmissionList(
              questionSlug: $questionSlug
              offset: $offset
              limit: $limit
            ) {
              submissions {
                id
                title
                titleSlug
                statusDisplay
                lang
                runtime
                timestamp
              }
            }
          }
        `,
        variables: {
          questionSlug: slug,
          offset: 0,
          limit: 20
        }
      });

      const recentSubmissions =
        submissionsResponse?.data?.questionSubmissionList?.submissions || [];

      const acceptedSubmissions = recentSubmissions.filter(
        submission => submission.statusDisplay === "Accepted"
      );

      for (const submission of acceptedSubmissions) {
        const submissionId = String(submission.id);

        // Already synced to GitHub? Do not download its code again.
        if (knownIds.has(submissionId)) {
          continue;
        }

        // Fetch source code for this individual accepted submission.
        const codeResponse = await graphql(headers, {
          query: `
            query submissionDetails($submissionId: ID!) {
              submissionDetails(submissionId: $submissionId) {
                code
              }
            }
          `,
          variables: {
            submissionId
          }
        });

        const code = codeResponse?.data?.submissionDetails?.code;

        if (typeof code !== "string") {
          console.warn(
            `Could not retrieve code for submission ${submissionId}`
          );
          continue;
        }

        results.push({
          id: problemId,
          problemId,
          submissionId,
          title: submission.title || title,
          slug,
          titleSlug: slug,
          difficulty: question.difficulty,
          skills: (question.topicTags || []).map(tag => tag.name),
          content: question.content || "",
          language: submission.lang,
          code,
          timestamp: Number(submission.timestamp),
          status: submission.statusDisplay
        });

        // Prevent duplicate work if the same ID appears again.
        knownIds.add(submissionId);
      }
    } catch (error) {
      console.error(`Could not process ${title}:`, error);
      // Continue processing the remaining solved problems.
    }
  }

  results.sort((a, b) => a.timestamp - b.timestamp);

  onProgress({
    phase: "fetching_complete",
    current: solved.length,
    total: solved.length,
    message: `Found ${results.length} new accepted submissions.`
  });

  return results;
}

async function graphql(headers, body) {
  const response = await fetch(`${LEETCODE_URL}/graphql`, {
    method: "POST",
    credentials: "include",
    headers,
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(`LeetCode GraphQL request failed: ${response.status}`);
  }

  const data = await response.json();

  if (data.errors?.length) {
    throw new Error(data.errors[0].message || "LeetCode GraphQL error.");
  }

  return data;
}

async function getCookie(name) {
  return new Promise((resolve, reject) => {
    chrome.cookies.get(
      {
        url: LEETCODE_URL,
        name
      },
      cookie => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        resolve(cookie?.value || null);
      }
    );
  });
}