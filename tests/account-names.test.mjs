import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeUsername,
  validUsername,
  profileAccents,
  profileCatalog,
  playerLimits,
} from "../packages/shared/dist/index.js";

test("canonical login names and reserved role names share the registration rules", () => {
  assert.equal(normalizeUsername(" Ａlpha_2 "), "alpha_2");
  assert.ok(validUsername(" Ａlpha_2 "));
  for (const raw of [
    "ＡＤＭＩＮ",
    "moderator2",
    "Editor",
    "alice\u200b",
    "\tplayer",
    "sys\u0000tem",
    "ab",
    "a".repeat(25),
  ])
    assert.equal(validUsername(raw), false);
});

test("profile customization catalog and knowledge limits", () => {
  assert.equal(new Set(profileCatalog.map(([id]) => id)).size, 24);
  assert.equal(Object.keys(profileAccents).length, 9);
  assert.equal(playerLimits.interests, 6);
  assert.equal(playerLimits.loadout, 5);
});

test("new credentials support passphrases and reject trivial repeated and common passwords", async () => {
  const { validNewPassword } = await import("../packages/shared/dist/index.js");
  for (const value of [
    "12345678",
    "PASSWORD123!",
    "mindclash2026",
    "aaaaaaaaaaaa",
    "   ",
    "😀😀😀😀",
    "short",
  ])
    assert.equal(validNewPassword(value), false);
  for (const value of [
    "Eine eigene lange Passphrase aus vielen Worten",
    "🧩 Spiel und Spaß!",
    "v6k3b9Al",
  ])
    assert.ok(validNewPassword(value));
});
