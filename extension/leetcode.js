
const LEETCODE_BASE_URL = "https://leetcode.com";

export async function fetchLeetCodeSubmission() {
  try {
    console.log("[LeetSync] Starting LeetCode submission fetch...");

    const session = await getCookie("LEETCODE_SESSION");
    const csrfToken = await getCookie("csrftoken");

    if (!session || !csrfToken) {
      throw new Error(
        "LeetCode authentication cookies are missing. Log in to LeetCode and try again."
      );
    }

    const headers = {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
      "Referer": `${LEETCODE_BASE_URL}/`,
      "Origin": LEETCODE_BASE_URL
    };

    const problemsResponse = await fetch(
      `${LEETCODE_BASE_URL}/api/problems/all/`,
      {
        method: "GET",
        headers,
        credentials: "include"
      }
    );

    if (!problemsResponse.ok) {
      throw new Error(
        `Failed to fetch solved problems. HTTP ${problemsResponse.status}`
      );
    }

    const problemsData = await problemsResponse.json();

    if (!Array.isArray(problemsData.stat_status_pairs)) {
      throw new Error("Unexpected response from LeetCode problems API.");
    }

    const solvedProblems = problemsData.stat_status_pairs.filter(
      problem => problem.status === "ac"
    );

    console.log(
      `[LeetSync] Found ${solvedProblems.length} solved problems.`
    );

    const submissions = [];

    for (const problem of solvedProblems) {
      const titleSlug = problem.stat.question__title_slug;
      const title = problem.stat.question__title;
      const problemId = String(problem.stat.frontend_question_id);

      try {
        console.log(`[LeetSync] Processing ${title}...`);

        // Fetch problem description and topic tags.
        const questionData = await graphql(headers, {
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
            titleSlug
          }
        });

        const question = questionData?.data?.question;

        if (!question) {
          console.warn(
            `[LeetSync] Could not retrieve problem details for ${title}`
          );
          continue;
        }

        const difficulty =
          question.difficulty || getDifficulty(problem);

        const skills = (question.topicTags || []).map(
          tag => tag.name
        );

        const content = question.content || "";

        // Fetch recent submissions for this problem.
        const submissionData = await graphql(headers, {
          query: `
            query questionSubmissionList(
              $offset: Int!
              $limit: Int!
              $questionSlug: String!
            ) {
              questionSubmissionList(
                offset: $offset
                limit: $limit
                questionSlug: $questionSlug
              ) {
                lastKey
                hasNext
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
            offset: 0,
            limit: 20,
            questionSlug: titleSlug
          }
        });

        const submissionList =
          submissionData?.data?.questionSubmissionList;

        if (!submissionList?.submissions) {
          console.warn(
            `[LeetSync] No submissions returned for ${title}`
          );
          continue;
        }

        const acceptedSubmissions =
          submissionList.submissions.filter(
            submission =>
              submission.statusDisplay === "Accepted"
          );

        // Fetch source code for every accepted submission.
        for (const submission of acceptedSubmissions) {
          try {
            const codeData = await graphql(headers, {
              query: `
                query submissionDetails($submissionId: Int!) {
                  submissionDetails(submissionId: $submissionId) {
                    code
                  }
                }
              `,
              variables: {
                submissionId: Number(submission.id)
              }
            });

            const code =
              codeData?.data?.submissionDetails?.code;

            if (typeof code !== "string" || !code.trim()) {
              console.warn(
                `[LeetSync] Code missing for submission ${submission.id}`
              );
              continue;
            }

            submissions.push({
              // LeetCode problem ID, used for the directory name.
              id: problemId,
              problemId: problemId,

              // Unique submission ID, used for duplicate detection.
              submissionId: String(submission.id),

              title,
              slug: titleSlug,
              titleSlug,

              difficulty,
              skills,
              content,

              language: submission.lang,
              code,

              timestamp: Number(submission.timestamp),
              status: submission.statusDisplay
            });

            console.log(
              `[LeetSync] Retrieved ${title} - submission ${submission.id}`
            );

          } catch (error) {
            console.error(
              `[LeetSync] Failed to fetch code for ${submission.id}:`,
              error
            );
          }
        }

      } catch (error) {
        console.error(
          `[LeetSync] Failed to process ${title}:`,
          error
        );
      }
    }

    submissions.sort(
      (a, b) => a.timestamp - b.timestamp
    );

    console.log(
      `[LeetSync] Fetch complete. Total accepted submissions: ${submissions.length}`
    );

    return submissions;

  } catch (error) {
    console.error("[LeetSync] LeetCode fetch failed:", error);
    throw error;
  }
}

async function graphql(headers, body) {
  const response = await fetch(
    `${LEETCODE_BASE_URL}/graphql`,
    {
      method: "POST",
      headers,
      credentials: "include",
      body: JSON.stringify(body)
    }
  );

  if (!response.ok) {
    throw new Error(
      `LeetCode GraphQL request failed. HTTP ${response.status}`
    );
  }

  const data = await response.json();

  if (data.errors?.length) {
    throw new Error(
      data.errors.map(error => error.message).join("; ")
    );
  }

  return data;
}

function getCookie(name) {
  return new Promise((resolve, reject) => {
    chrome.cookies.get(
      {
        url: LEETCODE_BASE_URL,
        name
      },
      cookie => {
        if (chrome.runtime.lastError) {
          reject(
            new Error(chrome.runtime.lastError.message)
          );
          return;
        }

        resolve(cookie?.value || null);
      }
    );
  });
}

function getDifficulty(problem) {
  switch (problem?.difficulty?.level) {
    case 1:
      return "Easy";
    case 2:
      return "Medium";
    case 3:
      return "Hard";
    default:
      return "Unknown";
  }
}
