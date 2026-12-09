import assert from "node:assert/strict";
export async function Public(server, categoryId) {
  const response = await fetch(
    server.base + "/api/v1/categories/" + categoryId,
  );
  assert.equal(response.status, 200);
  assert.doesNotMatch(
    await response.text(),
    /Erste Option|isCorrect|publishedVersion|"editorial"|Testreferenz/i,
  );
  assert.equal((await fetch(server.base + "/api/v1/questions")).status, 404);
}
