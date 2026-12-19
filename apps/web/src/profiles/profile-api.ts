import {
  profileResponseSchema,
  publicProfileSchema,
  profileExportSchema,
  deletedProfileSchema,
} from "@mindclash/shared/responses";
import {
  PROFILE_PATH,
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
  return publicProfileSchema.parse(unwrap(value));
}
const ownProfile =
  (owner: string) =>
  (value: unknown): OwnProfile => {
    const result = profileResponseSchema.parse(unwrap(value));
    if (result.id !== owner) throw new ApiClientError("invalid");
    return result;
  };
export const profileApi = {
  current: (expectedAccount: string, signal: AbortSignal) =>
    api.get(mine, ownProfile(expectedAccount), {
      ...authenticated,
      expectedAccount,
      signal,
    }),
  update: (expectedAccount: string, data: ProfileUpdate) =>
    api.patch(mine, data, ownProfile(expectedAccount), {
      ...authenticated,
      expectedAccount,
    }),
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
    api.get(
      mine + "/export",
      (value) => {
        const result = profileExportSchema.parse(unwrap(value));
        if (result.account.id !== expectedAccount)
          throw new ApiClientError("invalid");
        return result;
      },
      { ...authenticated, expectedAccount },
    ),
  remove: (expectedAccount: string, password: string, confirmation: string) =>
    api.post(
      mine + "/delete-account",
      { password, confirmation },
      (value) => deletedProfileSchema.parse(unwrap(value)),
      {
        ...authenticated,
        expectedAccount,
      },
    ),
};
