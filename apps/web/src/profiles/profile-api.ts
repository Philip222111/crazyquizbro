import {
  PROFILE_PATH,
  profileAccents,
  type OwnProfile,
  type ProfileUpdate,
  type PublicPlayer,
} from "@mindclash/shared";
import { api, ApiClientError, object } from "../api-client";

const mine = PROFILE_PATH + "/me";
const authenticated = { authenticated: true, retry: false };
function unwrap(value: unknown) {
  const response = object(value);
  if (response.success !== true) throw new ApiClientError("invalid");
  return response.data;
}

function publicProfile(value: unknown): PublicPlayer | null {
  const item = unwrap(value);
  if (item === null) return null;
  const player = object(item);
  if (
    !["id", "username", "displayName", "avatar", "banner", "accent"].every(
      (field) => typeof player[field] === "string",
    ) ||
    !Object.hasOwn(profileAccents, String(player.accent))
  )
    throw new ApiClientError("invalid");
  for (const field of ["interests", "signature"]) {
    if (player[field] === undefined) continue;
    const topics = player[field];
    if (
      !Array.isArray(topics) ||
      topics.some((value: unknown) => {
        const topic = object(value);
        return !["id", "slug", "name"].every(
          (key) => typeof topic[key] === "string",
        );
      })
    )
      throw new ApiClientError("invalid");
  }
  return item as PublicPlayer;
}

function ownProfile(value: unknown): OwnProfile {
  const summary = publicProfile(value);
  const record = object(summary);
  const knowledge = object(record.knowledge);
  object(record.privacy);
  object(record.settings);
  object(record.edit);
  if (
    typeof record.revision !== "number" ||
    !Number.isInteger(record.revision) ||
    typeof record.email !== "string" ||
    typeof record.emailVerified !== "boolean" ||
    !Array.isArray(record.interestTopics) ||
    !["favorites", "loadout", "interests"].every((key) => {
      const ids = knowledge[key];
      return Array.isArray(ids) && ids.every((id) => typeof id === "string");
    })
  )
    throw new ApiClientError("invalid");
  return summary as OwnProfile;
}

export const profileApi = {
  current: (expectedAccount: string, signal: AbortSignal) =>
    api.get(mine, ownProfile, { ...authenticated, expectedAccount, signal }),
  update: (expectedAccount: string, data: ProfileUpdate) =>
    api.patch(mine, data, ownProfile, { ...authenticated, expectedAccount }),
  public: (username: string, signal: AbortSignal) =>
    api.get(PROFILE_PATH + "/" + encodeURIComponent(username), publicProfile, {
      signal,
    }),
  preview: (expectedAccount: string, signal: AbortSignal) =>
    api.get(mine + "/public-preview", publicProfile, {
      ...authenticated,
      expectedAccount,
      signal,
    }),
  export: (expectedAccount: string) =>
    api.get(mine + "/export", unwrap, { ...authenticated, expectedAccount }),
  remove: (expectedAccount: string, password: string, confirmation: string) =>
    api.post(mine + "/delete-account", { password, confirmation }, unwrap, {
      ...authenticated,
      expectedAccount,
    }),
};
