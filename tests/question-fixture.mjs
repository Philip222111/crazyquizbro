import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { credentials, registerVerified } from "./auth-fixture.mjs";
import { enroll } from "./factor-fixture.mjs";
import { loginCookie } from "./profile-fixture.mjs";
import { ORIGIN } from "./realtime-fixture.mjs";

export const editorialReason = "Isolierte Inhaltsabnahme";
export { draftFor } from "./question-draft-fixture.mjs";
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

// The review decisions exercise the real API in a disposable test schema with two MFA-enrolled accounts.
export async function publishPackageSample(env, { editor, admin }, origin, sample) {
  const { db } = env.database;
  const reason =
    "Automated technical review simulation in the disposable test schema";
  const send = (who, path, body, method) =>
    editorialRequest(env.server, path, {
      cookie: who.cookie,
      body,
      method,
      origin,
    });
  const entries = [];
  for (const { draft, identity } of sample) {
    const category = await db.category.findUniqueOrThrow({
      where: { slug: identity.category },
      select: { id: true },
    });
    entries.push({ ...draft, categoryId: category.id });
  }
  const imported = await send(editor, "import/confirm", {
    schemaVersion: 1,
    questions: entries,
    content: sample.map(({ identity }) => identity),
    batchId: randomUUID(),
    reason,
  });
  assert.equal(imported.status, 201);
  assert.equal(imported.data.items.length, sample.length);
  const versions = [];
  for (const [index, { id, version }] of imported.data.items.entries()) {
    const entry = entries[index];
    const revised = await send(
      editor,
      id,
      {
        version,
        reason,
        draft: {
          ...entry,
          sources: entry.sources.map((s) => ({ ...s, status: "CHECKED" })),
        },
      },
      "PATCH",
    );
    assert.equal(revised.status, 200);
    versions.push({ id, version: revised.data.version });
  }
  const submitted = await send(editor, "bulk/submit", { entries: versions, reason });
  assert.equal(submitted.status, 201);
  for (const { id, version } of versions) {
    for (const action of ["approve", "publish"]) {
      const response = await send(admin, id + "/decision", { action, version, reason });
      assert.equal(response.status, 201);
    }
  }
}
