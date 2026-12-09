import assert from "node:assert/strict";
import { test } from "node:test";
import {
  authEnvironment,
  credentials,
  request,
  registerVerified,
} from "./auth-fixture.mjs";
import { profileRequest, loginCookie } from "./profile-fixture.mjs";
import { until } from "./realtime-fixture.mjs";
const subjects = {
  en: "Confirm your email address",
  de: "E-Mail-Adresse bestätigen",
  fr: "Confirmez votre adresse e-mail",
  it: "Conferma il tuo indirizzo e-mail",
  es: "Confirma tu dirección de correo electrónico",
  pt: "Confirme o seu endereço de e-mail",
};
async function delivered(email, subject) {
  await until(async () => {
    const r = await fetch(
      "http://127.0.0.1:18025/api/v1/search?query=" +
        encodeURIComponent("to:" + email),
    );
    return (await r.json()).messages.some(
      (m) => m.Subject === "MINDCLASH · " + subject,
    );
  }, 8000);
}
test(
  "account language, six Mailpit locales, independent devices and invalid inputs",
  { timeout: 120000 },
  async (t) => {
    const { server } = await authEnvironment(t);
    let first;
    for (const [language, subject] of Object.entries(subjects)) {
      const user = { ...credentials(), language };
      if (language === "en") delete user.language;
      await registerVerified(server, user);
      await delivered(user.email, subject);
      const cookie = await loginCookie(server, user);
      const get = async (cookie) =>
        (await profileRequest(server, "me", { cookie })).data;
      const profile = await get(cookie);
      assert.equal(profile.settings.language, language);
      if (language === "en") first = cookie;
      if (language === "de") {
        const second = await loginCookie(server, user);
        const set = (locale, revision) =>
          profileRequest(server, "me", {
            cookie,
            method: "PATCH",
            body: {
              revision,
              settings: { ...profile.settings, language: locale },
            },
          });
        assert.equal((await set("xx", profile.revision)).status, 400);
        assert.equal((await set("fr", profile.revision)).status, 200);
        assert.equal((await get(second)).settings.language, "fr");
        assert.equal((await get(first)).settings.language, "en");
        assert.equal(
          (
            await request(server, "forgot-password", {
              body: { email: user.email },
            })
          ).status,
          202,
        );
        await delivered(user.email, "Réinitialisez votre mot de passe");
      }
    }
    assert.equal(
      (
        await request(server, "register", {
          body: { ...credentials(), language: "nl" },
        })
      ).status,
      400,
    );
  },
);
