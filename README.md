# Traceback

A lightweight, browser-only root-cause analysis demo for Jira issues and bug recordings.

## Run it

Serve this directory with any static web server, then open the local URL. For example:

```sh
python3 -m http.server 8000
```

Visit `http://localhost:8000`. There are no runtime dependencies or API keys.

## Use it

- Start with the prefilled sample Jira issue or paste in a title and bug details.
- Switch to **Recording** to play an audio/video file locally and enter a transcript or observations.
- Select **Analyze bug** to see a likely cause, supporting evidence, confidence, and a suggested next step.

The demo never uploads ticket text or recording files. It does not transcribe or interpret recordings; analysis runs against the text and observations you provide. Its deterministic pattern rules are an interactive prototype, not a replacement for checking the diagnosis against the application code and logs.

## Test

```sh
npm test
```
