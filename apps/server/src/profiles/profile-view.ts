import { asLocale } from "@mindclash/shared";
import { savedTrainingPresetsSchema } from "@mindclash/shared/training";
import type { Prisma } from "@prisma/client";
import {
  profileAccents,
  profileCatalog,
  profileDefaults,
  type OwnProfile,
  type PlayerIdentity,
  type ProfileAccent,
  type ProfileKnowledge,
  type ProfilePrivacy,
  type ProfileTopic,
  type PublicPlayer,
} from "@mindclash/shared";

const cosmeticIds = new Set<string>(profileCatalog.map(([id]) => id));
const cosmetic = (ref: string | null | undefined) =>
  ref && cosmeticIds.has(ref) ? ref : null;
const accentFor = (value?: string): ProfileAccent =>
  value && Object.hasOwn(profileAccents, value)
    ? (value as ProfileAccent)
    : profileDefaults.accent;
const topic = {
  id: true,
  slug: true,
  name: true,
  active: true,
  parentId: true,
} as const satisfies Prisma.CategorySelect;

const categoryPreferences = {
  orderBy: { position: "asc" },
  select: { kind: true, category: { select: topic } },
} as const;

export const publicProfileSelect = {
  id: true,
  username: true,
  emailVerified: true,
  createdAt: true,
  status: true,
  profile: {
    select: {
      displayName: true,
      bio: true,
      avatarRef: true,
      bannerRef: true,
      accent: true,
    },
  },
  settings: {
    select: {
      profileVisibility: true,
      showBio: true,
      showInterests: true,
      showSignature: true,
      showJoinedAt: true,
    },
  },
  categoryPreferences: {
    ...categoryPreferences,
    where: {
      kind: "INTEREST",
      category: { active: true, parentId: null },
      user: { settings: { profileVisibility: "PUBLIC", showInterests: true } },
    },
  },
} as const satisfies Prisma.UserSelect;

export const profileSelect = {
  ...publicProfileSelect,
  profile: {
    select: { ...publicProfileSelect.profile.select, updatedAt: true },
  },
  settings: {
    select: {
      ...publicProfileSelect.settings.select,
      revision: true,
      visibilityChosen: true,
      updatedAt: true,
      language: true,
      showInterestsOnDashboard: true,
      trainingPresets: true,
    },
  },
  categoryPreferences,
  pendingEmail: { select: { email: true, expiresAt: true } },
  email: true,
} as const satisfies Prisma.UserSelect;
type ProfileRow = Prisma.UserGetPayload<{ select: typeof profileSelect }>;
type PublicRow = Prisma.UserGetPayload<{ select: typeof publicProfileSelect }>;

function identity(row: PublicRow): PlayerIdentity {
  return {
    id: row.id,
    username: row.username,
    displayName: row.profile?.displayName ?? row.username,
    avatar: cosmetic(row.profile?.avatarRef) ?? profileDefaults.avatar,
    banner: cosmetic(row.profile?.bannerRef) ?? profileDefaults.banner,
    accent: accentFor(row.profile?.accent),
  };
}

function privacyFor(row: PublicRow): ProfilePrivacy {
  return {
    publicProfile: row.settings?.profileVisibility === "PUBLIC",
    bio: row.settings?.showBio ?? false,
    interests: row.settings?.showInterests ?? false,
    signature: row.settings?.showSignature ?? false,
    joinedAt: row.settings?.showJoinedAt ?? false,
  };
}

function interestsFor(row: PublicRow): ProfileTopic[] {
  return row.categoryPreferences.flatMap(({ kind, category }) =>
    kind === "INTEREST" && category.active && !category.parentId
      ? [{ id: category.id, slug: category.slug, name: category.name }]
      : [],
  );
}

export function publicProfile(row: PublicRow): PublicPlayer | null {
  const visible = privacyFor(row);
  if (
    !visible.publicProfile ||
    row.status !== "ACTIVE" ||
    !row.emailVerified ||
    !row.profile
  )
    return null;
  const interests = visible.interests ? interestsFor(row) : [];
  return {
    ...identity(row),
    ...(visible.bio && row.profile.bio ? { bio: row.profile.bio } : {}),
    ...(visible.joinedAt ? { joinedAt: row.createdAt.toISOString() } : {}),
    ...(visible.interests ? { interests } : {}),
    ...(visible.interests && visible.signature ? { signature: interests } : {}),
  };
}

export function ownProfile(row: ProfileRow): OwnProfile {
  const player = identity(row);
  const edit = {
    displayName: player.displayName,
    bio: row.profile?.bio ?? "",
    avatar: cosmetic(row.profile?.avatarRef),
    banner: cosmetic(row.profile?.bannerRef),
    accent: player.accent,
  };
  const knowledge: ProfileKnowledge = {
    favorites: [],
    loadout: [],
    interests: [],
  };
  const keys = {
    FAVORITE: "favorites",
    LOADOUT: "loadout",
    INTEREST: "interests",
  } as const;
  for (const { kind, category } of row.categoryPreferences) {
    if (category.active && (kind !== "INTEREST" || !category.parentId))
      knowledge[keys[kind]].push(category.id);
  }
  const complete = [
    row.emailVerified,
    edit.displayName.toLowerCase() !== row.username.toLowerCase(),
    edit.avatar !== null,
    edit.banner !== null,
    edit.bio !== "",
    knowledge.interests.length > 0,
  ].filter(Boolean).length;
  return {
    ...player,
    trainingPresets: savedTrainingPresetsSchema.parse(
      row.settings?.trainingPresets ?? [],
    ),
    edit,
    knowledge,
    complete,
    interestTopics: interestsFor(row),
    revision: row.settings?.revision ?? 0,
    pendingEmail:
      row.pendingEmail && +row.pendingEmail.expiresAt > Date.now()
        ? row.pendingEmail.email
        : null,
    email: row.email,
    emailVerified: row.emailVerified,
    joinedAt: row.createdAt.toISOString(),
    updatedAt: new Date(
      Math.max(
        +row.createdAt,
        +(row.profile?.updatedAt ?? 0),
        +(row.settings?.updatedAt ?? 0),
      ),
    ).toISOString(),
    privacy: privacyFor(row),
    visibilityChosen: row.settings?.visibilityChosen ?? false,
    settings: {
      language: asLocale(row.settings?.language),
      showInterestsOnDashboard: row.settings?.showInterestsOnDashboard ?? true,
    },
  };
}
