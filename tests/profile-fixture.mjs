import assert from "node:assert/strict";
import { PROFILE_PATH, AUTH_PATH } from "../packages/shared/dist/index.js";
import {loginWithFactor} from "./factor-fixture.mjs";
import { ORIGIN } from "./realtime-fixture.mjs";

export async function seedProfileTopics(database) {
  const keys = [
    "geografie",
    "geschichte",
    "wissenschaft",
    "mathematik",
    "sport",
    "musik",
    "technologie",
  ];
  const names = [
    "Geografie",
    "Geschichte",
    "Wissenschaft",
    "Mathematik",
    "Sport",
    "Musik",
    "Technologie",
  ];
  const roots = [];
  for (let index = 0; index < keys.length; index++)
    roots.push(
      await database.db.category.create({
        data: {
          slug: keys[index],
          name: names[index],
          description: "Isolierte Testkategorie",
          iconRef: "globe",
          themeColor: "#66aacc",
          sortOrder: index,
        },
      }),
    );
  const child = await database.db.category.create({
    data: {
      slug: "test-kind",
      name: "Test-Unterkategorie",
      description: "Isolierte Testkategorie",
      iconRef: "globe",
      themeColor: "#66aacc",
      parentId: roots[0].id,
    },
  });
  return { roots, child };
}

export async function profileRequest(server, path, options = {}) {
  const {
    origin = ORIGIN,
    method = "GET",
    body,
    cookie,
    csrf = true,
  } = options;
  const response = await fetch(server.base + PROFILE_PATH + "/" + path, {
    method,
    headers: {
      Origin: origin,
      ...(options.expectedAccount
        ? { "X-Mindclash-Account": options.expectedAccount }
        : {}),
      ...(csrf ? { "X-Mindclash-Auth": "1" } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json();
  return {
    status: response.status,
    headers: response.headers,
    data: json.data,
    code: json.error?.code,
  };
}

export async function loginCookie(server, user, origin = ORIGIN) {
  const result = await loginWithFactor(server, {
    origin,
    body: { identity: user.username, password: user.password, remember: true },
  });
  assert.equal(result.status, 200, AUTH_PATH + "/login");
  assert.ok(result.cookie);
  return result.cookie;
}
