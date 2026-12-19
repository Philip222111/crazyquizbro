import test from "node:test";
import assert from "node:assert/strict";
import { operatorPages } from "../scripts/check-help-pages.mjs";
test("operator preflight names missing links without exposing credentials", () => {
  const env = {
    VITE_TERMS_URL: "https://example.org/terms",
    VITE_CONTACT_URL: "https://example.org/contact",
    VITE_PRIVACY_URL: "https://example.org/privacy",
  };
  assert.deepEqual(operatorPages(env), []);
  assert.equal(operatorPages({}).length, 3);
  for (const value of [
    "https://name:pass@example.org",
    "http://example.org",
    "/empty",
    "",
  ]) {
    assert.deepEqual(operatorPages({ ...env, VITE_TERMS_URL: value }), [
      "VITE_TERMS_URL",
    ]);
  }
});
