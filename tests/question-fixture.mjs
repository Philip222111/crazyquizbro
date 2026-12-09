import { randomUUID } from "node:crypto";
import { credentials, registerVerified } from "./auth-fixture.mjs";
import { enroll } from "./factor-fixture.mjs";
import { loginCookie } from "./profile-fixture.mjs";
import { ORIGIN } from "./realtime-fixture.mjs";

export const editorialReason = "Isolierte Inhaltsabnahme";
export function draftFor(
  categoryId = randomUUID(),
  text = "Welche Testantwort ist korrekt?",
) {
  return {
    schemaVersion: 1,
    text,
    categoryId,
    language: "de",
    difficulty: "EASY",
    explanation:
      "Die markierte Option wurde für die isolierte Prüfung definiert.",
    timeLimit: 25,
    hints: [],
    tags: ["Test"],
    notes: "Testdaten",
    currency: null,
    translationOf: null,
    sources: [
      {
        title: "Testreferenz",
        url: "https://example.org/reference",
        author: "Test",
        accessed: "2026-12-05",
        description: "Isolierter Testverweis",
        status: "CHECKED",
        note: "",
      },
    ],
    solution: {
      format: "MULTIPLE_CHOICE",
      options: [
        { text: "Erste Option", correct: true },
        { text: "Zweite Option", correct: false },
      ],
    },
  };
}
export async function editorialFixture({ server, database }, origin = ORIGIN, language) {
  const users = {};
  for (const [name, role] of [
    ["editor", "EDITOR"],
    ["admin", "ADMIN"],
    ["player", "PLAYER"],
  ]) {
    const user = credentials();
    await registerVerified(server, { ...user, language: language ?? user.language }, origin);
    const row = await database.db.user.update({
      where: { username: user.username },
      data: { role },
      select: { id: true },
    });
    const initialCookie = await loginCookie(server, user, origin);
    users[name] = {
      ...user,
      id: row.id,
      ...(role==="PLAYER" ? {cookie:initialCookie} : await enroll(server,user,initialCookie ,origin)),
    };
  }
  const category = await database.db.category.create({
    data: {
      slug: "editorial-test",
      name: "Redaktionstest",
      description: "Isolierte Kategorien",
      iconRef: "book",
      themeColor: "#aabbee",
    },
  });
  return { ...users, category };
}
export async function editorialRequest(
  server,
  path,
  {
    cookie,
    body,
    method = body ? "POST" : "GET",
    csrf = true,
    origin = ORIGIN,
  } = {},
) {
  const url = path.startsWith("/")
    ? path
    : "/api/v1/admin/questions" + (path ? "/" + path : "");
  const response = await fetch(server.base + url, {
    method,
    headers: {
      Origin: origin,
      ...(cookie ? { Cookie: cookie } : {}),
      ...(csrf ? { "X-Mindclash-Auth": "1" } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  return {
    status: response.status,
    data: result.data,
    code: result.error?.code,
    headers: response.headers,
  };
}
