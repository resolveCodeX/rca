import { analyzeBug } from "./agent.js";

const sample = {
  title: "[WEB-142] Cart page crashes for a new account",
  details: `When I create a new account and open the cart, the page goes blank.

Steps to reproduce:
1. Sign in with a new account that has never added anything to the cart.
2. Open /cart.

Console error: TypeError: Cannot read properties of undefined (reading 'map')
at CartSummary.jsx:24

Expected: An empty cart message should be shown.
Actual: The page crashes before it renders.`,
};

const elements = {
  ticketTitle: document.querySelector("#ticket-title"),
  ticketDetails: document.querySelector("#ticket-details"),
  recordingNotes: document.querySelector("#recording-notes"),
  recordingFile: document.querySelector("#recording-file"),
  recordingPreview: document.querySelector("#recording-preview"),
  videoPlayer: document.querySelector("#video-player"),
  audioPlayer: document.querySelector("#audio-player"),
  uploadFilename: document.querySelector("#upload-filename"),
  loadSample: document.querySelector("#load-sample"),
  analyzeButton: document.querySelector("#analyze-button"),
  emptyState: document.querySelector("#empty-state"),
  result: document.querySelector("#analysis-result"),
  resultTitle: document.querySelector("#result-title"),
  confidence: document.querySelector("#confidence-value"),
  rootCause: document.querySelector("#root-cause"),
  evidence: document.querySelector("#evidence-list"),
  suggestedFix: document.querySelector("#suggested-fix"),
  codeFix: document.querySelector("#code-fix"),
  code: document.querySelector("#code-fix code"),
};

let recordingUrl = null;

function setActiveTab(name) {
  for (const tabName of ["ticket", "recording"]) {
    const active = tabName === name;
    const tab = document.querySelector(`#${tabName}-tab`);
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.querySelector(`#${tabName}-panel`).hidden = !active;
  }
}

function renderAnalysis(result) {
  elements.emptyState.hidden = true;
  elements.result.hidden = false;
  elements.resultTitle.textContent = result.id === "no-evidence" ? "Add a little more detail" : "Analysis complete";
  elements.confidence.textContent = result.confidence;
  elements.rootCause.textContent = result.cause;
  elements.suggestedFix.textContent = result.fix;
  elements.evidence.replaceChildren();

  for (const item of result.evidence) {
    const listItem = document.createElement("li");
    listItem.textContent = item;
    elements.evidence.append(listItem);
  }

  elements.codeFix.hidden = !result.code;
  elements.code.textContent = result.code ?? "";
}

function loadSample() {
  setActiveTab("ticket");
  elements.ticketTitle.value = sample.title;
  elements.ticketDetails.value = sample.details;
  elements.recordingNotes.value = "";
  elements.ticketTitle.focus();
}

function handleRecordingChange() {
  const file = elements.recordingFile.files?.[0];
  if (!file) return;

  if (recordingUrl) URL.revokeObjectURL(recordingUrl);
  recordingUrl = URL.createObjectURL(file);
  elements.uploadFilename.textContent = file.name;
  elements.recordingPreview.hidden = false;
  const isVideo = file.type.startsWith("video/");
  elements.videoPlayer.hidden = !isVideo;
  elements.audioPlayer.hidden = isVideo;
  const player = isVideo ? elements.videoPlayer : elements.audioPlayer;
  player.src = recordingUrl;
  if (isVideo) elements.audioPlayer.removeAttribute("src");
  else elements.videoPlayer.removeAttribute("src");
}

document.querySelector("#ticket-tab").addEventListener("click", () => setActiveTab("ticket"));
document.querySelector("#recording-tab").addEventListener("click", () => setActiveTab("recording"));
elements.loadSample.addEventListener("click", loadSample);
elements.recordingFile.addEventListener("change", handleRecordingChange);
elements.analyzeButton.addEventListener("click", () => {
  renderAnalysis(analyzeBug({
    title: elements.ticketTitle.value,
    details: elements.ticketDetails.value,
    notes: elements.recordingNotes.value,
  }));
});
window.addEventListener("beforeunload", () => {
  if (recordingUrl) URL.revokeObjectURL(recordingUrl);
});

loadSample();
