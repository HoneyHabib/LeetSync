
// leetcode.js

const LEETCODE_URL = "https://leetcode.com";

const SUBMISSIONS_ENDPOINT =
  `${LEETCODE_URL}/api/submissions/`;

const PAGE_SIZE = 20;

// Recheck the last 24 hours on every incremental sync.
// This protects against timestamp ties and recently appearing records.
const CHECKPOINT_OVERLAP_SECONDS = 24 * 60 * 60;

export async function fetchLeetCodeSubmission({
  syncedSubmissionIds = [],
  latestTimestamp = null,
  onProgress = () => {}
} = {}) {
  const [session, csrf] = await Promise.all([
    getCookie("LEETCODE_SESSION"),
    getCookie("csrftoken")
  ]);

  if (!session || !csrf) {
    throw new Error(
      "LeetCode session cookies not found. Please log in to LeetCode."
    );
  }

  const headers = {
    "Content-Type": "application/json",
    "x-csrftoken": csrf
  };

  const knownIds = new Set(
    syncedSubmissionIds.map(String)
  );

  const metadataCache = new Map();
  const results = [];

  const checkpoint = Number(latestTimestamp);

  const hasCheckpoint =
    Number.isFinite(checkpoint) && checkpoint > 0;

  const stopBeforeTimestamp = hasCheckpoint
    ? checkpoint - CHECKPOINT_OVERLAP_SECONDS
    : null;

  let offset = 0;
  let pageNumber = 0;

  let previousPageOldestTimestamp = null;
  let earlyStoppingAllowed = true;

  let finished = false;

  onProgress({
    phase: "fetching",
    current: 0,
    total: 0,
    percent: 5,
    message: hasCheckpoint
      ? "Checking recent LeetCode submissions..."
      : "Starting your initial LeetCode submission import..."
  });

  while (!finished) {
    pageNumber++;

    const page = await fetchSubmissionPage(
      offset,
      headers
    );

    const submissions = page.submissions_dump;

    if (!Array.isArray(submissions)) {
      throw new Error(
        "Unexpected LeetCode submissions response."
      );
    }

    if (submissions.length === 0) {
      break;
    }

    const timestamps = submissions.map(
      item => Number(item.timestamp)
    );

    const validTimestamps = timestamps.every(
      timestamp =>
        Number.isFinite(timestamp) && timestamp > 0
    );

    const pageIsDescending = validTimestamps &&
      timestamps.every(
        (timestamp, index) =>
          index === 0 || timestamps[index - 1] >= timestamp
      );

    const newestTimestamp = timestamps[0];
    const oldestTimestamp = timestamps[timestamps.length - 1];

    // Verify ordering between consecutive pages too.
    const pageBoundaryIsDescending =
      previousPageOldestTimestamp === null ||
      newestTimestamp <= previousPageOldestTimestamp;

    if (!pageIsDescending || !pageBoundaryIsDescending) {
      earlyStoppingAllowed = false;

      console.warn(
        "[LeetSync] Submission ordering could not be verified. " +
        "Continuing pagination without checkpoint-based early stopping."
      );
    }

    previousPageOldestTimestamp = oldestTimestamp;

    onProgress({
      phase: "fetching",
      current: pageNumber,
      total: 0,
      percent: Math.min(65, 5 + pageNumber * 2),
      message: `Checking LeetCode submissions page ${pageNumber}...`
    });

    // Process accepted submissions on this page.
    for (const submission of submissions) {
      const status =
        submission.status_display || submission.status;

      if (status !== "Accepted") {
        continue;
      }

      const submissionId = String(submission.id || "");

      if (!submissionId) {
        throw new Error(
          "LeetCode returned an accepted submission without an ID."
        );
      }

      // Already exists in the currently selected GitHub repository.
      if (knownIds.has(submissionId)) {
        continue;
      }

      const slug = String(
        submission.title_slug || ""
      );

      const timestamp = Number(submission.timestamp);

      if (!slug || !Number.isFinite(timestamp) || timestamp <= 0) {
        throw new Error(
          `Invalid metadata for LeetCode submission ${submissionId}.`
        );
      }

      // Fetch metadata only once per problem during this sync.
      const question = await getQuestionDetails(
        slug,
        headers,
        metadataCache
      );

      const problemId = String(
        submission.frontend_id ||
        question.questionFrontendId ||
        ""
      );

      if (!problemId) {
        throw new Error(
          `Could not determine the problem ID for ${slug}.`
        );
      }

      // The account-wide API already returns the submission code.
      // Only use GraphQL as a fallback.
      let code = submission.code;

      if (typeof code !== "string" || !code.trim()) {
        code = await fetchSubmissionCode(
          submissionId,
          headers
        );
      }

      if (typeof code !== "string" || !code.trim()) {
        throw new Error(
          `Could not retrieve code for submission ${submissionId}.`
        );
      }

      const result = {
        id: problemId,
        problemId,
        submissionId,

        title: submission.title || question.title || slug,

        slug,
        titleSlug: slug,

        difficulty: question.difficulty,

        skills: (question.topicTags || []).map(
          tag => tag.name
        ),

        content: question.content || "",

        language: submission.lang || submission.lang_name,

        code,

        timestamp,

        status: "Accepted"
      };

      results.push(result);

      // Prevent duplicate processing during this run.
      knownIds.add(submissionId);
    }

    // We process the entire page before checking the checkpoint.
    // This intentionally includes a small amount of older overlap.
    const crossedCheckpoint =
      hasCheckpoint &&
      earlyStoppingAllowed &&
      oldestTimestamp < stopBeforeTimestamp;

    if (crossedCheckpoint) {
      finished = true;
      break;
    }

    if (!page.has_next) {
      finished = true;
      break;
    }

    offset += submissions.length;
  }

  // GitHub commits should be created in chronological order.
  results.sort(
    (a, b) => a.timestamp - b.timestamp
  );

  onProgress({
    phase: "fetching_complete",
    current: pageNumber,
    total: pageNumber,
    percent: 70,
    message:
      `Found ${results.length} new accepted submissions ` +
      `across ${pageNumber} page(s).`
  });

  return results;
}


// --------------------------------------------------
// ACCOUNT-WIDE SUBMISSION PAGINATION
// --------------------------------------------------

async function fetchSubmissionPage(offset, headers) {
  const url = new URL(SUBMISSIONS_ENDPOINT);

  url.searchParams.set("offset", String(offset));
  url.searchParams.set("limit", String(PAGE_SIZE));

  const response = await fetch(url.toString(), {
    method: "GET",
    credentials: "include",
    headers
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `Could not fetch LeetCode submissions ` +
      `(HTTP ${response.status}): ${responseText.slice(0, 300)}`
    );
  }

  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error(
      "LeetCode returned an invalid submissions response."
    );
  }

  if (!Array.isArray(data.submissions_dump)) {
    throw new Error(
      "LeetCode submissions response is missing submissions_dump."
    );
  }

  return data;
}


// --------------------------------------------------
// PROBLEM METADATA
// --------------------------------------------------

async function getQuestionDetails(
  slug,
  headers,
  metadataCache
) {
  if (!metadataCache.has(slug)) {
    const request = graphql(headers, {
      query: `
        query questionContent($titleSlug: String!) {
          question(titleSlug: $titleSlug) {
            title
            questionFrontendId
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
    }).then(response => {
      const question = response?.data?.question;

      if (!question) {
        throw new Error(
          `Could not retrieve problem details for ${slug}.`
        );
      }

      return question;
    });

    metadataCache.set(slug, request);
  }

  return metadataCache.get(slug);
}


// --------------------------------------------------
// SUBMISSION CODE FALLBACK
// --------------------------------------------------

async function fetchSubmissionCode(
  submissionId,
  headers
) {
  const response = await graphql(headers, {
    query: `
      query submissionDetails($id: Int!) {
        submissionDetails(submissionId: $id) {
          code
        }
      }
    `,
    variables: {
      id: Number(submissionId)
    }
  });

  return response?.data?.submissionDetails?.code;
}


// --------------------------------------------------
// GRAPHQL HELPER
// --------------------------------------------------

async function graphql(headers, body) {
  const response = await fetch(
    `${LEETCODE_URL}/graphql/`,
    {
      method: "POST",
      credentials: "include",
      headers,
      body: JSON.stringify(body)
    }
  );

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `LeetCode GraphQL request failed: ` +
      `${response.status}. ${responseText.slice(0, 500)}`
    );
  }

  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error(
      "LeetCode returned an invalid GraphQL response."
    );
  }

  if (data.errors?.length) {
    throw new Error(
      data.errors.map(error => error.message).join("; ")
    );
  }

  return data;
}


// --------------------------------------------------
// CHROME COOKIE HELPER
// --------------------------------------------------

async function getCookie(name) {
  return new Promise((resolve, reject) => {
    chrome.cookies.get(
      {
        url: LEETCODE_URL,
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
