import { asLocale, type Locale } from "@mindclash/shared";
import en from "./mail/en.js";
import de from "./mail/de.js";
import fr from "./mail/fr.js";
import it from "./mail/it.js";
import es from "./mail/es.js";
import pt from "./mail/pt.js";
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
  | "factor"
  | "recovery"
  | "verification"
  | "reset"
  | "changed"
  | "username"
  | "requested"
  | "confirmChange"
  | "emailChanged";
const catalog = { en, de, fr, it, es, pt } satisfies Record<Locale, typeof en>;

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

  private probe?: Promise<boolean>;
  private refreshAt = 0;

  // Verify the connection and credentials without sending a message. Share
  // the probe between callers so opening the form cannot flood the relay.
  available(): Promise<boolean> {
    if (!this.transport || this.pending >= 8) return Promise.resolve(false);
    if (this.probe && Date.now() < this.refreshAt) return this.probe;
    this.refreshAt = Infinity;
    this.probe = this.transport.verify().then(
      () => {
        this.refreshAt = Date.now() + 60_000;
        return true;
      },
      (error: unknown) => {
        this.refreshAt = Date.now() + 10_000;
        const code =
          error instanceof Error && "code" in error ? error.code : null;
        const kind =
          code === "EAUTH"
            ? "authentication"
            : code === "ETIMEDOUT"
              ? "timeout"
              : code === "ETLS"
                ? "tls"
                : "connection";
        // Relay messages can include private data. Log only SMTP status numbers.
        const status =
          error instanceof Error && "responseCode" in error
            ? error.responseCode
            : null;
        const smtpStatus =
          typeof status === "number" &&
          Number.isInteger(status) &&
          status >= 400 &&
          status <= 599
            ? status
            : undefined;
        this.logger.event("WARN", "auth.mail_unavailable", {
          kind,
          smtpStatus,
        });
        return false;
      },
    );
    return this.probe;
  }

  async checkConfigured() {
    if (!(await this.available()))
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
  }

  send(
    to: string,
    kind: MailKind,
    language: string | undefined,
    token?: string,
  ) {
    if (!this.transport || this.pending >= 8) {
      this.logger.event("WARN", "auth.mail_unavailable", { kind });
      return;
    }
    const link =
      kind !== "verification" &&
      token &&
      new URL(
        kind === "confirmChange"
          ? "/verify-email?wechsel=1"
          : "/reset-password",
        this.origin,
      );
    if (link) link.hash = new URLSearchParams({ token }).toString();
    const messages = catalog[asLocale(language)];
    const subject = "MINDCLASH · " + messages[kind];
    const text =
      kind === "verification"
        ? [
            subject,
            token,
            messages.expiry,
            new URL("/verify-email", this.origin).href,
            messages.ignore,
          ].join("\n\n")
        : link
          ? [subject, link.href, messages.ignore].join("\n\n")
          : subject +
            ". " +
            (kind === "changed" ? messages.password : messages.security);
    this.pending++;
    void this.transport
      .sendMail({ from: this.from, to, subject, text })
      .catch(() => {
        this.refreshAt = 0;
        this.logger.event("WARN", "auth.mail_delivery_failed", { kind });
      })
      .finally(() => {
        this.pending--;
      });
  }
}
