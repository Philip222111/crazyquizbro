import { useEffect, useRef, useState } from "react";
import type {
  GameAnswer,
  GameResult,
  GameSnapshot,
} from "@mindclash/shared/game";
import { audio } from "../audio/AudioService";
import {
  errorLabel,
  inaccessible,
  matchApi,
  uncertain,
  type MatchCommand,
} from "./api";
import {
  acceptsSnapshot,
  canAnswer,
  newestEvent,
  matchClock,
  nextMatchRead,
  terminal,
  type ClockSample,
} from "./state";
import { ApiClientError } from "../api-client";
import { connectMatch } from "./stream";

type Frame = { snapshot: GameSnapshot; clock: ClockSample };
type LinkState = "connecting" | "live" | "http" | "offline" | "syncing";
type Intent =
  | { kind: "answer"; round: string; body: GameAnswer }
  | { kind: MatchCommand; requestId: string };
type Action = {
  intent: Intent;
  pending: boolean;
  ambiguous?: boolean;
  message?: string;
  version?: number;
};

export function useMatch(account: string, id: string) {
  const [frame, setFrame] = useState<Frame>();
  const [result, setResult] = useState<GameResult>();
  const [error, setError] = useState<string>();
  const [resultError, setResultError] = useState<string>();
  const [link, setLink] = useState<LinkState>("connecting");
  const [action, setAction] = useState<Action>();
  const current = useRef<Frame>(undefined);
  const intent = useRef<Action>(undefined);
  const lifecycle = useRef<{ signal: AbortSignal; sync: () => void }>(
    undefined,
  );

  function showAction(next: Action | undefined) {
    intent.current = next;
    setAction(next);
  }
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number | undefined;
    let endStream: (() => void) | undefined;
    let realtime = false;
    let loading = false;
    let dirty = false;
    let ended = false;
    let resultReady = false;
    let eventCursor = 0;
    let failures = 0;
    let retryAt = 0;

    function schedule() {
      window.clearTimeout(timer);
      if (signal.aborted || ended || document.hidden) return;
      const waiting = nextMatchRead(
        current.current,
        performance.now(),
        realtime,
        failures,
        retryAt,
      );
      timer = window.setTimeout(sync, waiting);
    }
    function sync() {
      if (signal.aborted || document.hidden) return;
      if (retryAt > performance.now()) {
        schedule();
        return;
      }
      if (loading) {
        dirty = true;
        return;
      }
      void refresh();
    }
    async function refresh() {
      window.clearTimeout(timer);
      if (!navigator.onLine) {
        setLink("offline");
        return;
      }
      loading = true;
      const sent = performance.now();
      try {
        const next = await matchApi.snapshot(account, id, signal);
        if (
          signal.aborted ||
          !acceptsSnapshot(current.current?.snapshot, next, id)
        )
          return;
        const fresh = {
          snapshot: next,
          clock: matchClock(current.current, next, sent, performance.now()),
        };
        current.current = fresh;
        setFrame(fresh);
        setError(undefined);
        failures = 0;
        retryAt = 0;
        setLink(realtime ? "live" : "http");
        ended = terminal(next.phase);
        const active = intent.current;
        if (
          active?.intent.kind === "answer" &&
          (next.round?.id !== active.intent.round ||
            next.round.submitted ||
            next.round.phase !== "QUESTION_ACTIVE")
        )
          showAction(undefined);
        if (
          active &&
          active.intent.kind !== "answer" &&
          active.version !== undefined &&
          next.version >= active.version
        )
          showAction(undefined);
        if (ended) {
          endStream?.();
          endStream = undefined;
          if (next.phase === "COMPLETED" && !resultReady) {
            try {
              const complete = await matchApi.result(account, id, signal);
              if (complete.matchId === id && !signal.aborted) {
                resultReady = true;
                setResult(complete);
                setResultError(undefined);
              }
            } catch (failure) {
              if (!signal.aborted) setResultError(errorLabel(failure));
            }
          }
        } else if (!endStream) {
          eventCursor = next.version;
          endStream = connectMatch(
            id,
            () => current.current?.snapshot.version ?? next.version,
            (events) => {
              const newest = newestEvent(
                events,
                id,
                Math.max(eventCursor, current.current?.snapshot.version ?? 0),
              );
              if (
                newest <= eventCursor ||
                newest <= (current.current?.snapshot.version ?? 0)
              )
                return;
              eventCursor = newest;
              sync();
            },
            (live) => {
              if (signal.aborted || ended) return;
              const wasLive = realtime;
              realtime = live;
              if (!navigator.onLine) setLink("offline");
              else if (live) sync();
              else if (wasLive) {
                setLink((previous) =>
                  previous === "live" ? "http" : previous,
                );
                schedule();
              }
            },
          );
        }
      } catch (failure) {
        if (signal.aborted) return;
        if (inaccessible(failure)) {
          ended = true;
          endStream?.();
          current.current = undefined;
          setFrame(undefined);
          setResult(undefined);
          showAction(undefined);
        }
        setError(errorLabel(failure));
        setLink(navigator.onLine ? "syncing" : "offline");
        failures++;
        if (failure instanceof ApiClientError && failure.status === 429)
          retryAt = performance.now() + (failure.retryAfterMs ?? 5000);
      } finally {
        loading = false;
        if (dirty && !ended && !document.hidden && !failures) {
          dirty = false;
          sync();
        } else {
          dirty = false;
          schedule();
        }
      }
    }
    function appeared() {
      if (document.hidden) window.clearTimeout(timer);
      else {
        if (!ended) setLink("syncing");
        sync();
      }
    }
    function offline() {
      window.clearTimeout(timer);
      setLink("offline");
    }
    function online() {
      setLink("syncing");
      sync();
    }
    lifecycle.current = { signal, sync };
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    document.addEventListener("visibilitychange", appeared);
    sync();
    return () => {
      controller.abort();
      endStream?.();
      window.clearTimeout(timer);
      lifecycle.current = undefined;
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
      document.removeEventListener("visibilitychange", appeared);
    };
  }, [account, id]);

  async function send(command: Intent) {
    const scope = lifecycle.current;
    if (!scope || intent.current?.pending || !navigator.onLine) return;
    const confirmAnswer = audio.cueForCurrentView("answerLocked");
    showAction({ intent: command, pending: true });
    let message: string | undefined;
    try {
      const ack =
        command.kind === "answer"
          ? await matchApi.answer(
              account,
              id,
              command.round,
              command.body,
              scope.signal,
            )
          : await matchApi.command(
              account,
              id,
              command.kind,
              command.requestId,
              scope.signal,
            );
      if (scope.signal.aborted || intent.current?.intent !== command) return;
      showAction({ intent: command, pending: false, version: ack.version });
      if (command.kind === "answer") confirmAnswer();
    } catch (failure) {
      if (scope.signal.aborted || intent.current?.intent !== command) return;
      message = errorLabel(failure);
      showAction({
        intent: command,
        pending: false,
        ambiguous: uncertain(failure),
        message,
      });
    } finally {
      if (!scope.signal.aborted) scope.sync();
    }
  }
  function choose(optionId: string) {
    const active = current.current;
    const prior = intent.current;
    if (
      !active ||
      error ||
      !navigator.onLine ||
      !canAnswer(active.snapshot, active.clock, performance.now())
    )
      return;
    const round = active.snapshot.round;
    if (
      !round ||
      !round.question?.options.some((option) => option.id === optionId)
    )
      return;
    if (
      prior?.pending ||
      (prior?.intent.kind === "answer" &&
        (prior.ambiguous || prior.version !== undefined))
    )
      return;
    void audio.play("answerSelected");
    void send({
      kind: "answer",
      round: round.id,
      body: { optionId, requestId: crypto.randomUUID() },
    });
  }
  function command(kind: MatchCommand) {
    const prior = intent.current;
    if (prior?.pending || prior?.version !== undefined) return;
    if (prior?.ambiguous && prior.intent.kind === kind) void send(prior.intent);
    else if (!prior?.ambiguous)
      void send({ kind, requestId: crypto.randomUUID() });
  }
  function retryAnswer() {
    const prior = intent.current;
    const active = current.current;
    if (
      prior?.ambiguous &&
      prior.intent.kind === "answer" &&
      active?.snapshot.round?.id === prior.intent.round &&
      canAnswer(active.snapshot, active.clock, performance.now())
    )
      void send(prior.intent);
  }
  return {
    frame,
    result,
    resultError,
    error,
    link,
    action,
    choose,
    retryAnswer,
    command,
    refresh: () => lifecycle.current?.sync(),
  };
}
export type MatchSession = ReturnType<typeof useMatch>;
