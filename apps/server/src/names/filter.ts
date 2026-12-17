import type { NameRule } from "./lists.js";
export { builtins, type NameRule, type RuleKind } from "./lists.js";

export type NameVerdict = {
  verdict: "allow" | "review" | "deny";
  rule: string;
};

// Used for comparison only. Preserve other scripts so a letter from an
// unrelated alphabet cannot silently disappear from an exact-name rule.
const lookalikes = new Map(
  Object.entries({
    a: "аɑα",
    b: "вβᏏ",
    c: "сϲ",
    d: "ԁ",
    e: "еεє",
    f: "ϝ",
    g: "ɡ",
    h: "һнηɦ",
    i: "іιıɩ",
    j: "ј",
    k: "κк",
    l: "ӏլℓł",
    m: "мμ",
    n: "ոп",
    o: "οоօø",
    p: "ρр",
    q: "ԛ",
    r: "гᴦɾʀ",
    s: "ѕ",
    t: "τт",
    u: "υս",
    v: "νѵ",
    w: "ԝω",
    x: "хχ",
    y: "уγү",
    z: "ᴢζ",
  }).flatMap(([letter, glyphs]) =>
    [...glyphs].map((glyph) => [glyph, letter] as const),
  ),
);
const leet: Record<string, string> = {
  "0": "o",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "8": "b",
  "@": "a",
  $: "s",
  "!": "i",
  "+": "t",
};

function fold(raw: string) {
  return raw
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\p{M}\p{Default_Ignorable_Code_Point}]/gu, "")
    .replaceAll("ß", "ss")
    .replace(/\P{ASCII}/gu, (glyph) => lookalikes.get(glyph) ?? glyph);
}

const words = (text: string) => text.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const compact = (text: string) => words(text).join("");
const letters = (text: string) => text.replace(/^\d+|\d+$/g, "");

// Four fixed interpretations of 1, including H1t1er. No product of all choices.
function variants(raw: string) {
  const values = new Set([raw]);
  if (/[0134578@$!+]/.test(raw)) {
    for (const base of new Set([
      raw,
      raw.replace(/^\d+/, ""),
      raw.replace(/\d+$/, ""),
      letters(raw),
    ])) {
      for (const digits of base.includes("1")
        ? ["ii", "ll", "il", "li"]
        : ["ii"]) {
        let first = true;
        values.add(
          base.replace(/[0134578@$!+]/g, (char) => {
            if (char !== "1") return leet[char]!;
            const result = digits[first ? 0 : 1]!;
            first = false;
            return result;
          }),
        );
      }
    }
  }
  return values;
}

function repeated(text: string) {
  return new Set([
    text,
    text.replace(/(\p{L})\1{2,}/gu, "$1$1"),
    text.replace(/(\p{L})\1+/gu, "$1"),
  ]);
}

type Node = { next: Map<string, Node>; match?: string };
const node = (): Node => ({ next: new Map() });

function add(root: Node, text: string, rule: string) {
  let current = root;
  for (const ch of text) {
    const child = current.next.get(ch) ?? node();
    current.next.set(ch, child);
    current = child;
  }
  current.match = rule;
}

function part(root: Node, text: string) {
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    let current: Node | undefined = root;
    for (let j = i; current && j < chars.length; j++) {
      current = current.next.get(chars[j]!);
      if (current?.match) return current.match;
    }
  }
}

type Index = Map<string, string>;
function omit(text: string, index: number) {
  return text.slice(0, index) + text.slice(index + 1);
}

// Index single edits of longer labels only. No Levenshtein scan over the list.
// A near match is deliberately never sufficient for an automatic decision.
function nearMatches() {
  const whole: Index = new Map();
  const shorter: Index = new Map();
  const replaced: Index = new Map();
  return {
    add(term: string, rule: string) {
      if (term.length < 6 || term.length > 64) return;
      whole.set(term, rule);
      for (let i = 0; i < term.length; i++) {
        const shorterTerm = omit(term, i);
        shorter.set(shorterTerm, rule);
        replaced.set(i + "." + shorterTerm, rule);
      }
    },
    lookup(name: string) {
      if (name.length < 5 || name.length > 65) return;
      const deletion = shorter.get(name);
      if (deletion) return deletion;
      for (let i = 0; i < name.length; i++) {
        const key = omit(name, i);
        const match = whole.get(key) ?? replaced.get(i + "." + key);
        if (match) return match;
      }
    },
  };
}

export function compileRules(rules: NameRule[]) {
  const pieces = node();
  const phrases = node();
  const exact: Index = new Map();
  const boundary: Index = new Map();
  const reserved: Index = new Map();
  const contextual: Index = new Map();
  const allowed = new Set<string>();
  const near = nearMatches();
  for (const { kind, term } of rules) {
    const key = compact(fold(term));
    if (!key) continue;
    const id = kind + ":" + term;
    switch (kind) {
      case "PART":
      case "COMBINATION":
        // Short abbreviations and numeric codes cannot match inside names.
        if (key.length <= 3 || /^\d+$/.test(key)) boundary.set(key, id);
        else add(kind === "PART" ? pieces : phrases, key, id);
        near.add(key, id);
        break;
      case "EXACT":
        exact.set(key, id);
        near.add(key, id);
        break;
      case "CONTEXT":
        contextual.set(key, id);
        break;
      case "RESERVED":
        reserved.set(key, id);
        break;
      case "ALLOW":
        allowed.add(key);
        break;
    }
  }

  // Common staff titles can be joined directly to a name. Only apply this to
  // active reserved entries. Other localized and custom roles need boundaries.
  const titles = [
    "admin",
    "administrator",
    "moderator",
    "gamemaster",
    "support",
    "system",
    "mindclash",
  ].filter((title) => reserved.has(title));
  return (name: string, team: boolean, deep = false): NameVerdict => {
    // Public names are at most 80 code units. Bound work on legacy input too.
    if (name.length > 256) return { verdict: "review", rule: "length" };
    const folded = fold(name);
    const tokens = words(folded);
    const clean = tokens.join("");
    const exempt = allowed.has(clean) || allowed.has(letters(clean));
    if (!exempt) {
      for (const word of [clean, ...tokens]) {
        const standalone = boundary.get(word);
        if (standalone) return { verdict: "deny", rule: standalone };
      }
    }
    let review = "";
    const candidates = new Set<string>();
    for (const value of variants(folded)) {
      const tokens = words(value);
      const joined = tokens.join("");
      for (const token of new Set([joined, ...tokens])) {
        for (const key of repeated(token)) {
          if (!team) {
            const stem = letters(key);
            const role =
              reserved.get(key) ??
              reserved.get(stem) ??
              reserved.get(letters(stem.replace(/^x+|x+$/g, "")));
            if (role) return { verdict: "deny", rule: role };
            if (!exempt) {
              const title = titles.find(
                (value) => stem.startsWith(value) || stem.endsWith(value),
              );
              if (title) return { verdict: "deny", rule: reserved.get(title)! };
            }
          }
          if (exempt) continue;
          if (key.length > 2 || token === joined)
            review ||= contextual.get(key) ?? "";
          if (token === joined) candidates.add(key);
        }
      }
    }
    for (const key of candidates) {
      const stem = letters(key);
      const unwrapped = letters(stem.replace(/^x+|x+$/g, ""));
      const rule =
        exact.get(key) ??
        (stem.length >= 4 ? exact.get(stem) : undefined) ??
        (unwrapped.length >= 4 ? exact.get(unwrapped) : undefined) ??
        part(pieces, key) ??
        part(phrases, key) ??
        // Phrases resist numbers inserted to separate the individual words.
        (/\d/.test(key) ? part(phrases, key.replace(/\d+/g, "")) : undefined);
      if (rule) return { verdict: "deny", rule };
    }
    if (deep && !review && !exempt) {
      const similar = near.lookup(letters(clean));
      if (similar) review = "similar:" + similar;
    }
    return review
      ? { verdict: "review", rule: review }
      : { verdict: "allow", rule: "" };
  };
}
