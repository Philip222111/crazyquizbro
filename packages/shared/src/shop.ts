import { z } from "./schema-runtime.js";

// Codes form part of the purchase ledger. Keep item keys stable when extending a collection.
const collections = {
  suit: "Classic Ion Lynx",
  paint:
    "Classic Ember Mango Solar Lime Jade Mint Lagoon Arctic Azure Cobalt Iris Orchid Candy Rose Cherry Copper Onyx Frost Sand",
  shell:
    "Classic Obsidian Graphite Glacier Cactus Marine Lavender Champagne Blush Titanium Pearl Ruby",
  helmet:
    "Classic Crown Halo Antenna Kitsune Viking Bunny Cat Mohawk Tiara Saturn Headset",
  back: "Classic Jetpack Batwing Angel Comet Butterfly Fusion Twinblade Dragon Orbit",
  visor:
    "Classic Sunset Aurora Ocean Acid Plasma Lava Graphite Bubblegum Hologram Prism Gold",
  eyes: "Classic Pixel Heart Sleepy Star Focus Wink Joy Laser Cross",
  badge:
    "Classic Star Bolt Moon Rocket Crown Heart Flame Diamond Clover Sun Ghost",
  pet: "Classic Puck Luna Mochi Cosmo Orbitron Pip Stella Rex Nimbus",
  aura: "Classic Supernova Eclipse Solaris Glitch Aurora Photon Stardust Pulse",
} as const;
export type Slot = keyof typeof collections;
export const slots = Object.keys(collections) as Slot[];
export type Outfit = Partial<Record<Slot, string>>;
export type Cosmetic = {
  id: string;
  slot: Slot;
  name: string;
  variant: number;
  price: number;
};
export const cosmetics: Cosmetic[] = slots.flatMap((slot) =>
  collections[slot].split(" ").map((name, variant) => ({
    id: slot + "." + name.toLowerCase(),
    slot,
    name,
    variant,
    price:
      variant === 0
        ? 0
        : ([20, 40, 60, 90, 120][(variant - 1) % 5] ?? 20) +
          (slot === "pet" ? 40 : slot === "back" || slot === "aura" ? 20 : 0),
  })),
);
export const cosmeticById = new Map(cosmetics.map((item) => [item.id, item]));
export function selectedVariant(outfit: Outfit, slot: Slot) {
  const item = cosmeticById.get(outfit[slot] ?? "");
  return item?.slot === slot ? item.variant : 0;
}
export const shopCommand = z.strictObject({
  action: z.enum(["buy", "equip"]),
  // Only a precondition for the displayed quote. Older clients omit it.
  expectedPrice: z.number().int().positive().optional(),
  item: z
    .string()
    .max(64)
    .refine((id) => cosmeticById.has(id)),
});
export type ShopCommand = z.infer<typeof shopCommand>;
export const shopStateSchema = z
  .object({
    balance: z.number().int().nonnegative(),
    prices: z
      .record(z.string().max(64), z.number().int().positive())
      .optional(),
    owned: z.array(z.string().max(64)),
    outfit: z.partialRecord(z.enum(slots), z.string().max(64)),
  })
  .refine(({ owned, outfit }) =>
    Object.entries(outfit).every(
      ([slot, item]) =>
        cosmeticById.get(item)?.slot === slot && owned.includes(item),
    ),
  );
export type ShopState = z.infer<typeof shopStateSchema>;
export const masteryGoal = 8;
export const masteryBonus = 10;
export function gameCoins(correct: number, incorrect: number) {
  return (
    correct * 10 + incorrect * 4 + (correct >= masteryGoal ? masteryBonus : 0)
  );
}
