import { Inject, Injectable } from "@nestjs/common";
import nodemailer from "nodemailer";
import {
  CONFIG,
  LOGGER,
  type RuntimeConfig,
} from "../config/runtime-config.js";
import { ApiException } from "../common/errors.js";
import type { JsonLogger } from "../common/logger.js";

type MailKind =
  | "verification"
  | "reset"
  | "changed"
  | "username"
  | "requested"
  | "confirmChange"
  | "emailChanged";
const subjects: Record<MailKind, string> = {
  username: "MINDCLASH · Benutzername geändert",
  requested: "MINDCLASH · Änderung deiner E-Mail-Adresse angefordert",
  confirmChange: "MINDCLASH · Neue E-Mail-Adresse bestätigen",
  emailChanged: "MINDCLASH · Konto-E-Mail-Adresse geändert",
  verification: "MINDCLASH · E-Mail-Adresse bestätigen",
  reset: "MINDCLASH · Passwort zurücksetzen",
  changed: "MINDCLASH · Passwort geändert",
};

@Injectable()
export class AuthMail {
  private readonly transport?: ReturnType<typeof nodemailer.createTransport>;
  private readonly from: string;
  private readonly origin: string;
  private pending = 0;

  constructor(
    @Inject(CONFIG) config: RuntimeConfig,
    @Inject(LOGGER) private readonly logger: JsonLogger,
  ) {
    const { mail } = config;
    this.from = mail.from;
    this.origin = mail.origin;
    if (!mail.url) return;
    const url = new URL(mail.url);
    const production = config.environment === "production";
    this.transport = nodemailer.createTransport({
      host: url.hostname,
      port: Number(url.port || (url.protocol === "smtps:" ? 465 : 587)),
      secure: url.protocol === "smtps:",
      requireTLS: production && url.protocol === "smtp:",
      auth: url.username
        ? {
            user: decodeURIComponent(url.username),
            pass: decodeURIComponent(url.password),
          }
        : undefined,
      connectionTimeout: 2500,
      greetingTimeout: 2500,
      socketTimeout: 3500,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
  }

  checkConfigured() {
    if (!this.transport) throw new ApiException("SERVICE_UNAVAILABLE", 503);
  }

  send(to: string, kind: MailKind, token?: string) {
    if (!this.transport || this.pending >= 8) {
      this.logger.event("WARN", "auth.mail_unavailable", { kind });
      return;
    }
    const link =
      token &&
      new URL(
        kind === "confirmChange"
          ? "/verify-email?wechsel=1"
          : kind === "verification"
            ? "/verify-email"
            : "/reset-password",
        this.origin,
      );
    if (link) link.hash = new URLSearchParams({ token }).toString();
    const text = link
      ? subjects[kind] +
        "\n\n" +
        link.href +
        "\n\nFalls du die Anfrage nicht gestellt hast, kannst du diese Nachricht ignorieren."
      : kind !== "changed"
        ? subjects[kind] +
          ". Falls du dies nicht angefordert hast, prüfe deine Kontosicherheit."
        : "Das Passwort für dein MINDCLASH-Konto wurde geändert. Falls du das nicht warst, setze das Passwort über die Website zurück.";
    this.pending++;
    void this.transport
      .sendMail({ from: this.from, to, subject: subjects[kind], text })
      .catch(() =>
        this.logger.event("WARN", "auth.mail_delivery_failed", { kind }),
      )
      .finally(() => {
        this.pending--;
      });
  }
}
