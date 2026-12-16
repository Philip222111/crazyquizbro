import { dailyPuzzle } from "../../../apps/server/src/game/daily-puzzle.js";

// Stateless practice stays available during a cold start of the game service.
// No session, inventory or match state is read or updated here.
const headers = { "Cache-Control": "private, no-store" };
function fail(status: number, code: string) {
  return Response.json({ success: false, error: { code } }, { status, headers });
}

export default {
  async fetch(request: Request) {
    const { question, reveal } = dailyPuzzle();
    if (request.method === "GET")
      return Response.json({ success: true, data: question }, { headers });
    if (request.method !== "POST") return fail(405, "METHOD_NOT_ALLOWED");
    if (!/^application\/json(?:;|$)/i.test(request.headers.get("content-type") ?? ""))
      return fail(415, "UNSUPPORTED_MEDIA_TYPE");
    if (Number(request.headers.get("content-length")) > 1024)
      return fail(413, "PAYLOAD_TOO_LARGE");
    const body: unknown = await request.json().catch(() => undefined);
    if (!body || typeof body !== "object" || Object.keys(body).length !== 2 ||
        !("day" in body) || !("choice" in body) ||
        typeof body.choice !== "number" || !Number.isInteger(body.choice) ||
        body.choice < 0 || body.choice >= question.options.length)
      return fail(400, "VALIDATION_ERROR");
    if (body.day !== question.day) return fail(404, "NOT_FOUND");
    return Response.json({
      success: true, data: { ...reveal, right: reveal.correct === body.choice },
    }, { headers });
  },
};
