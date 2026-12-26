const patterns = [
  {
    id: "undefined-map",
    test: (text) => /cannot read propert(?:y|ies) of (?:undefined|null).{0,50}\bmap\b|(?:undefined|null).{0,50}\.map\b|\.map is not a function/i.test(text),
    confidence: "High · 91%",
    cause: "A value expected to be an array is missing or has the wrong shape when the UI calls `.map()`.",
    evidence: [
      "The report mentions a `.map()` failure on an undefined, null, or non-array value.",
      "The crash occurs before the affected view can render its list."
    ],
    fix: "Validate the value at the API boundary and give the view a safe empty-array fallback.",
    code: "const items = Array.isArray(data?.items) ? data.items : [];",
  },
  {
    id: "auth",
    test: (text) => /\b(401|403|unauthori[sz]ed|forbidden|invalid token|expired token|permission denied)\b/i.test(text),
    confidence: "High · 86%",
    cause: "The request is being rejected because the session, token, or user permissions are not valid for this operation.",
    evidence: [
      "The report contains an authentication or authorization failure.",
      "The failure is likely at the request boundary rather than in the page rendering code."
    ],
    fix: "Check token expiry and refresh behavior, then verify the signed-in user has access to the requested resource.",
    code: null,
  },
  {
    id: "not-found",
    test: (text) => /\b(404|not found|no route|unknown endpoint|resource does not exist)\b/i.test(text),
    confidence: "Likely · 78%",
    cause: "The client is requesting a route or resource that the server cannot resolve.",
    evidence: [
      "The report indicates a 404 or a missing route/resource.",
      "A stale identifier or a mismatch between the client route and API route is a likely trigger."
    ],
    fix: "Compare the requested URL and resource identifier with the current route definition and API response.",
    code: null,
  },
  {
    id: "timeout",
    test: (text) => /\b(timeout|timed out|connection refused|network error|failed to fetch|econnreset|503|504)\b/i.test(text),
    confidence: "Likely · 76%",
    cause: "The client could not get a timely response from a required service.",
    evidence: [
      "The report describes a network failure, timeout, or unavailable upstream service.",
      "The symptom can be intermittent when a dependency is slow or unreachable."
    ],
    fix: "Check service health and request latency, then add bounded retries and a user-visible recovery state where appropriate.",
    code: null,
  },
  {
    id: "null-data",
    test: (text) => /\b(undefined|null|missing value|not initialized)\b/i.test(text),
    confidence: "Possible · 65%",
    cause: "The bug may be caused by data being absent at a point where the application assumes it is available.",
    evidence: [
      "The report mentions undefined, null, or missing data.",
      "The failing path should validate inputs and handle the loading or empty state."
    ],
    fix: "Trace the value back to its source and add explicit validation or an empty-state fallback before it is used.",
    code: null,
  },
];

const normalize = (value) => typeof value === "string" ? value.trim() : "";

export function analyzeBug({ title = "", details = "", notes = "" } = {}) {
  const normalizedTitle = normalize(title);
  const normalizedDetails = normalize(details);
  const normalizedNotes = normalize(notes);
  const combined = [normalizedTitle, normalizedDetails, normalizedNotes].filter(Boolean).join("\n");

  if (!combined) {
    return {
      id: "no-evidence",
      confidence: "Not enough evidence",
      cause: "Add a Jira title and description, or include observations from the recording, before running the analysis.",
      evidence: [],
      fix: "Include the steps that trigger the issue and any error message or relevant log output.",
      code: null,
    };
  }

  const pattern = patterns.find(({ test }) => test(combined));
  if (!pattern) {
    return {
      id: "unknown",
      confidence: "Low · 35%",
      cause: "The available evidence does not match a known failure pattern in this demo.",
      evidence: [
        normalizedTitle ? `Issue: ${normalizedTitle}` : "No issue title was provided.",
        normalizedDetails || normalizedNotes
          ? "A description or observation was provided, but it does not identify a specific failure pattern."
          : "No description, logs, or recording observations were provided."
      ],
      fix: "Add the exact error message, relevant logs, and the smallest set of steps that reproduces the bug.",
      code: null,
    };
  }

  return {
    id: pattern.id,
    confidence: pattern.confidence,
    cause: pattern.cause,
    evidence: pattern.evidence,
    fix: pattern.fix,
    code: pattern.code,
  };
}
