type KeyKind =
  | "connection"
  | "session"
  | "presence"
  | "room"
  | "match"
  | "queue"
  | "ratelimit"
  | "lock"
  | "cache"
  | "event"
  | "index";
export class RedisKeys {
  constructor(readonly prefix: string) {}
  key(kind: KeyKind, id: string) {
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id))
      throw new Error("Invalid Redis key identifier");
    return this.prefix + ":" + kind + ":" + id;
  }
  topic(id: string) {
    return this.key("event", id);
  }
}
