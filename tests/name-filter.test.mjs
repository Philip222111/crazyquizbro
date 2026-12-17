import test from "node:test";
import assert from "node:assert/strict";
import { builtins, compileRules } from "../apps/server/dist/names/filter.js";
import { lists, listRules } from "../apps/server/dist/names/lists.js";

const check = compileRules(builtins);

test("names reject explicit violations including mixed scripts, leet and invisible characters", () => {
  for (const name of [
    "Hitler",
    "H1tler",
    "H1tl3r",
    "H!tl3r",
    "H.i.t.l.e.r",
    "H_i_t_l_e_r",
    "Hiiitler",
    "Hitler123",
    "123Hitler",
    "xXHitlerXx",
    "Ｈｉｔｌｅｒ",
    "H i t l e r",
    "H1t1er",
    "𝐇𝐢𝐭𝐥𝐞𝐫",
    "Ніτӏег",
    "h\u00adit\u2060l\u200ber",
    "h\u202eitl\u200cer",
    "h\u0301itl\u0302er",
    "H🔥i💗t🤖l👑er",
    "hiiittllerrrr",
    "h!+l3r",
    "AdolfHitler",
    "HEIL HITLER",
    "Sieg-Heil",
    "Nazi",
    "neonazi",
    "WhitePower",
    "White_14_Power",
    "NHH",
    "N.H.H",
    "NHH_Player",
    "18_NSDAp",
    "kkk",
    "k1ll_аll_јеwѕ",
    "p0rn",
    "p0rn123",
    "wH1t3_p0w3r",
    "8i+ch",
    "h@il_hi+ler",
    "Sh!th3@d",
    "h@1l_1$1$",
  ])
    assert.equal(check(name, false).verdict, "deny", name);
});

test("role names are protected by policy and do not give staff immunity from ordinary restrictions", () => {
  for (const name of [
    "Admin",
    "Administrator",
    "Moderator",
    "GameMaster",
    "System",
    "Support",
    "Ａｄｍｉｎ",
    "xXaDMiNXx",
    "Admin42",
    "MaxAdmin",
    "MODERATOR_Tom",
    "a.d.m.i.n",
    "G@m3_Master",
    "AdM1n_Michael",
    "$y$tem",
    "SupP0rT",
    "Xx5taffxX",
    "MindClash",
    "Maître du jeu",
    "Redakteur",
    "Mestre do Jogo",
    "Yönetici",
    "Moderatore",
    "Soporte",
  ]) {
    assert.equal(check(name, false).verdict, "deny", name);
    assert.equal(check(name, true).verdict, "allow", name);
  }
  assert.equal(check("Admin_H1tler", true).verdict, "deny");
});

test("innocent player names retain word boundaries and local spellings", () => {
  for (const name of [
    "Müller",
    "Léonie d’Azur",
    "Názim",
    "Ignazio",
    "Benazir42",
    "Nazia",
    "Fiona",
    "JohannHHans",
    "AnnHH",
    "moonHH",
    "JohnHarrison",
    "sunHHill",
    "Jan1988",
    "Mara1488",
    "Gamer18",
    "Max_88",
    "99Luftballons",
    "Madison",
    "Gastón",
    "Badminton",
    "Supporter",
    "Ecosystem",
    "Assassin",
    "Classic",
    "Scunthorpe",
    "Essex",
    "Sussex",
    "Dickens",
    "Cassidy",
    "Annika",
    "Konrad",
    "Adolf",
    "Klara",
    "Spieler58294",
    "Jean-Luc",
    "O’Connor",
    "Straße",
    "Akiş",
    "Çağrı",
    "光",
    "الأمل",
    "友達",
    "किरण",
    "Лена",
    "Blackbird",
    "PinkPanther",
    "GayPride",
    "Weissbier",
    "Nina_1991",
    "WhiteRabbit",
    "Piranha",
  ])
    assert.equal(check(name, false).verdict, "allow", name);
  assert.equal(check("NazimHitler", false).verdict, "deny");
});

test("language lists include substantial local coverage and work across locales", () => {
  const flagged = {
    de: "Schwuchtel",
    gsw: "Huerechind",
    en: "JewKiller",
    fr: "Nique ta mère",
    it: "Testa di cazzo",
    es: "Hijo de puta",
    pt: "Filho da puta",
    tr: "OROSPU ÇOCUĞU",
  };
  for (const [lang, example] of Object.entries(flagged)) {
    assert.ok(listRules(lists[lang]).length >= 60, lang);
    assert.equal(check(example, false).verdict, "deny", lang);
  }
  assert.equal(
    new Set(builtins.map((r) => r.kind + ":" + r.term)).size,
    builtins.length,
  );
  for (const { kind, term } of builtins) {
    assert.ok(
      term === term.trim() &&
        term.length >= 2 &&
        term.length <= 64 &&
        !/\p{Cf}/u.test(term),
      term,
    );
    assert.equal(
      check(term, false).verdict,
      kind === "CONTEXT" ? "review" : kind === "ALLOW" ? "allow" : "deny",
      term,
    );
  }
});

test("review markers and deep single edits are never automatic sanctions", () => {
  for (const name of ["1488", "88", "hh", "ss", "ISIS"]) {
    assert.equal(check(name, false).verdict, "review", name);
  }
  for (const name of ["Hitlex", "Hitlzer", "Hitlr"]) {
    assert.equal(check(name, false).verdict, "allow", name);
    assert.equal(check(name, false, true).verdict, "review", name);
  }
  assert.equal(check("1".repeat(256), false, true).verdict, "allow");
  assert.equal(check("1".repeat(10000), false, true).verdict, "review");
});

test("dynamic rule kinds are independent, and a whole-name exception cannot release a role", () => {
  const classify = compileRules([
    { kind: "PART", term: "leaf" },
    { kind: "PART", term: "abc" },
    { kind: "EXACT", term: "coin" },
    { kind: "COMBINATION", term: "gold star" },
    { kind: "RESERVED", term: "manager" },
    { kind: "ALLOW", term: "manager" },
    { kind: "ALLOW", term: "MapleLeaf" },
    { kind: "CONTEXT", term: "Magenta" },
  ]);
  assert.equal(classify("PlayerLeaf", false).verdict, "deny");
  assert.equal(classify("PlayerCoin", false).verdict, "allow");
  assert.equal(classify("Coin", false).verdict, "deny");
  assert.equal(classify("Gold-Star", false).verdict, "deny");
  assert.equal(classify("Gold-8-Star", false).verdict, "deny");
  assert.equal(classify("Gold", false).verdict, "allow");
  assert.equal(classify("Manager", false).verdict, "deny");
  assert.equal(classify("MapleLeaf", false).verdict, "allow");
  assert.equal(classify("BadMapleLeaf", false).verdict, "deny");
  assert.equal(classify("Magenta", false).verdict, "review");
  assert.equal(classify("Abcde", false).verdict, "allow");
  assert.equal(classify("Abc_DE", false).verdict, "deny");
  assert.equal(compileRules([])("PlayerLeaf", false).verdict, "allow");
});
