import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { brands, type Brand } from "@/db/schema";

export const UNCATEGORISED_ID = "uncategorised";

/** All brands in the controlled vocabulary, alphabetical. */
export async function listBrands(): Promise<Brand[]> {
  return db.select().from(brands).orderBy(asc(brands.name));
}

/** Lowercase and strip punctuation/spacing so "Sainsbury's" === "Sainsburys". */
function normalise(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Stable slug used as a brand's `id`: "Vue Cinema" -> "vue-cinema". */
export function slugifyBrand(name: string): string {
  return name
    .toLowerCase()
    .replace(/['’]/g, "") // Sainsbury's -> sainsburys, matching the seeded slugs
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface NewBrandInput {
  name: string;
  color?: string | null;
  tag?: string | null;
  loyaltyScheme?: string | null;
}

/**
 * Adds a brand to the controlled vocabulary. Rejects names that collide with an
 * existing brand under the same normalisation `resolveBrand` uses, so the
 * categoriser can never see two brands it would treat as one.
 */
export async function createBrand(input: NewBrandInput): Promise<Brand> {
  const name = input.name.trim();
  if (!name) throw new Error("Brand name is required.");

  const id = slugifyBrand(name);
  if (!id) throw new Error("Brand name must contain a letter or number.");

  const existing = await listBrands();
  const wanted = normalise(name);
  if (existing.some((b) => b.id === id || normalise(b.name) === wanted)) {
    throw new Error(`"${name}" already exists.`);
  }

  const row = {
    id,
    name,
    color: input.color?.trim() || null,
    tag: input.tag?.trim().toUpperCase() || null,
    loyaltyScheme: input.loyaltyScheme?.trim() || null,
  };
  await db.insert(brands).values(row);
  return (await listBrands()).find((b) => b.id === id)!;
}

/**
 * Resolves a brand name (as chosen by the categoriser) to a brand row, ignoring
 * apostrophes, spacing and case. Falls back to "Uncategorised" when nothing
 * matches the vocabulary.
 */
export function resolveBrand(
  all: Brand[],
  name: string | null | undefined,
): Brand {
  const wanted = normalise(name ?? "");
  const match = wanted
    ? all.find((b) => normalise(b.name) === wanted)
    : undefined;
  if (match) return match;
  return (
    all.find((b) => b.id === UNCATEGORISED_ID) ?? {
      id: UNCATEGORISED_ID,
      name: "Uncategorised",
      color: null,
      tag: null,
      loyaltyScheme: null,
      createdAt: "",
    }
  );
}
