import type { ShowFrame } from "@mindclash/shared/quizshow";

export type ShowSample = { frame: ShowFrame; at: number; prepared?: boolean };

export function nextSample(
  previous: ShowSample | undefined,
  frame: ShowFrame,
  now: number,
): ShowSample {
  const prepared =
    !!frame.preparation ||
    (previous?.frame.round === frame.round && !!previous.prepared);
  if (previous) {
    const prev = previous.frame;
    if (
      prev.version > frame.version ||
      (prev.version === frame.version && prev.serverTime >= frame.serverTime)
    )
      return previous;
    // A delayed packet may advance the server clock by less than the local
    // elapsed time. Keep the earlier estimate until a real deadline change.
    if (
      !frame.paused &&
      !prev.paused &&
      ((frame.timer && frame.timer.deadline === prev.timer?.deadline) ||
        (frame.preparation &&
          frame.preparation.opensAt === prev.preparation?.opensAt)) &&
      frame.round === prev.round
    )
      return {
        frame,
        prepared,
        at: Math.min(now, previous.at + frame.serverTime - prev.serverTime),
      };
  }
  return { frame, at: now, prepared };
}

export function remainingMs({ frame, at }: ShowSample, now: number) {
  return frame.timer
    ? Math.max(
        0,
        frame.timer.deadline -
          frame.serverTime -
          (frame.paused ? 0 : Math.max(0, now - at)),
      )
    : 0;
}

// The server checks each room every 750 ms. A missed sequence of three
// heartbeats starts HTTP recovery before a four-second reveal can be skipped.
export const staleAfterMs = 2500;
export function fallbackDelay(
  sample: ShowSample | undefined,
  now: number,
  hidden: boolean,
) {
  if (!sample) return 2000;
  const { frame } = sample;
  if (
    hidden ||
    frame.paused ||
    frame.phase === "RESULTS" ||
    frame.phase === "CANCELLED"
  )
    return 5000;
  if (frame.phase === "LOBBY") return 1500;
  if (frame.preparation) {
    const left =
      frame.preparation.opensAt - frame.serverTime - (now - sample.at);
    return left > 0 ? Math.min(1000, Math.max(200, left + 60)) : 500;
  }
  if (frame.phase === "REVEAL" || frame.submitted) return 750;
  const remaining = remainingMs(sample, now);
  if (frame.timer && remaining <= 1000)
    return remaining > 0 ? Math.max(250, remaining + 100) : 500;
  return 1000;
}

type ShowFeed = {
  read: (signal: AbortSignal) => Promise<ShowFrame>;
  current: () => ShowSample | undefined;
  receive: (frame: ShowFrame) => void;
  failed: (failure: unknown) => boolean;
  hidden: () => boolean;
};

export function watchShow(feed: ShowFeed) {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout>;
  let reading: AbortController | undefined;
  let live = false;
  let contact = 0;
  let failures = 0;

  function schedule(delay: number) {
    clearTimeout(timer);
    if (!controller.signal.aborted)
      timer = setTimeout(() => void refresh(), delay);
  }
  function close() {
    clearTimeout(timer);
    controller.abort();
    reading?.abort();
  }
  async function refresh() {
    if (controller.signal.aborted) return;
    if (reading && !live) return;
    // A read left hanging before the last confirmed event must not block
    // recovery when that stream later goes silent.
    reading?.abort();
    const request = new AbortController();
    reading = request;
    live = false;
    clearTimeout(timer);
    const start = contact;
    try {
      const frame = await feed.read(request.signal);
      if (!request.signal.aborted) {
        feed.receive(frame);
        failures = 0;
      }
    } catch (failure) {
      if (!request.signal.aborted && start === contact) {
        failures++;
        if (feed.failed(failure)) close();
      }
    } finally {
      if (reading === request) reading = undefined;
      if (!live && !request.signal.aborted)
        schedule(
          failures
            ? Math.min(10000, 1000 * 2 ** (failures - 1))
            : fallbackDelay(feed.current(), performance.now(), feed.hidden()),
        );
    }
  }
  function heartbeat(version: number) {
    // A lightweight heartbeat cannot repair a failed read. Keep the HTTP
    // retry scheduled until a complete valid frame has arrived.
    if (
      controller.signal.aborted ||
      failures ||
      version !== feed.current()?.frame.version
    )
      return;
    live = true;
    contact++;
    failures = 0;
    schedule(staleAfterMs);
  }
  function message(frame: ShowFrame) {
    if (controller.signal.aborted) return;
    const current = feed.current()?.frame;
    if (
      current &&
      (current.own !== frame.own ||
        current.version > frame.version ||
        (current.version === frame.version &&
          current.serverTime > frame.serverTime))
    )
      return;
    feed.receive(frame);
    failures = 0;
    heartbeat(frame.version);
  }
  function interrupted() {
    if (live) void refresh();
  }
  void refresh();
  return { message, heartbeat, interrupted, refresh, close };
}
