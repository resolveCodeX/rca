import test from "node:test";
import assert from "node:assert/strict";
import { analyzeBug } from "../src/agent.js";

test("diagnoses an undefined map call and returns a focused safe fallback", () => {
  const result = analyzeBug({
    title: "Cart page crashes on first visit",
    details: "TypeError: Cannot read properties of undefined (reading 'map')",
  });

  assert.equal(result.id, "undefined-map");
  assert.match(result.cause, /array is missing/i);
  assert.match(result.code, /Array\.isArray/);
});

test("uses recording observations as analysis evidence", () => {
  const result = analyzeBug({
    notes: "On replay the API returns 503 and then the request times out.",
  });

  assert.equal(result.id, "timeout");
  assert.match(result.fix, /service health/i);
});

test("reports insufficient evidence instead of inventing a diagnosis", () => {
  const result = analyzeBug({});

  assert.equal(result.id, "no-evidence");
  assert.deepEqual(result.evidence, []);
});

test("returns a low-confidence result for an unrecognized bug report", () => {
  const result = analyzeBug({
    title: "Button color is wrong",
    details: "The save button should be blue but appears green.",
  });

  assert.equal(result.id, "unknown");
  assert.equal(result.confidence, "Low · 35%");
});
