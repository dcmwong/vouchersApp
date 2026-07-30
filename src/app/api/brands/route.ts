import { auth } from "@clerk/nextjs/server";
import { createBrand, listBrands } from "@/services/brands";

export const runtime = "edge";

/** GET /api/brands — the controlled brand vocabulary. */
export async function GET(): Promise<Response> {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const brands = await listBrands();
    return Response.json({ brands });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list brands.";
    return Response.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/brands  { name, color?, tag?, loyaltyScheme? }
 *
 * Adds a brand to the controlled vocabulary. Duplicate names (ignoring case,
 * spacing and apostrophes) are rejected with a 409.
 */
export async function POST(req: Request): Promise<Response> {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof body.name !== "string" || !body.name.trim()) {
    return Response.json({ error: "`name` is required." }, { status: 400 });
  }
  const str = (v: unknown) => (typeof v === "string" ? v : null);

  try {
    const brand = await createBrand({
      name: body.name,
      color: str(body.color),
      tag: str(body.tag),
      loyaltyScheme: str(body.loyaltyScheme),
    });
    return Response.json({ brand }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to add brand.";
    const conflict = message.includes("already exists");
    return Response.json({ error: message }, { status: conflict ? 409 : 400 });
  }
}
