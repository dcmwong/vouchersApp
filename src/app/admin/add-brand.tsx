"use client";

import { useState } from "react";

export interface Brand {
  id: string;
  name: string;
  color?: string | null;
  tag?: string | null;
  loyaltyScheme?: string | null;
}

const field: React.CSSProperties = {
  padding: "9px 12px",
  borderRadius: 12,
  border: "1.5px solid var(--va-line)",
  background: "var(--va-chip)",
  color: "var(--va-ink)",
  fontFamily: "var(--va-body)",
  fontSize: 14,
  fontWeight: 600,
  minWidth: 0,
};

/** Adds a brand to the controlled vocabulary used by the wallet and categoriser. */
export function AddBrand({ onAdded }: { onAdded: (brand: Brand) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [color, setColor] = useState("#6B7280");
  const [loyaltyScheme, setLoyaltyScheme] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, tag, color, loyaltyScheme }),
      });
      const data = (await res.json()) as { brand?: Brand; error?: string };
      if (!res.ok || !data.brand) {
        throw new Error(data.error ?? `Failed (HTTP ${res.status})`);
      }
      onAdded(data.brand);
      setName("");
      setTag("");
      setLoyaltyScheme("");
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          alignSelf: "flex-start",
          padding: "10px 16px",
          borderRadius: 999,
          border: "1.5px solid var(--va-line)",
          background: "var(--va-surface)",
          color: "var(--va-ink)",
          fontFamily: "var(--va-head)",
          fontWeight: 800,
          fontSize: 14,
          cursor: "pointer",
        }}
      >
        + Add category
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      style={{
        background: "var(--va-surface)",
        borderRadius: 18,
        padding: 16,
        display: "grid",
        gap: 10,
        boxShadow: "0 1px 3px rgba(40,25,15,0.12), 0 0 0 1px var(--va-line)",
      }}
    >
      <div style={{ fontFamily: "var(--va-head)", fontWeight: 800, fontSize: 15 }}>
        New category
      </div>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Brand name (e.g. Costa Coffee)"
        autoFocus
        style={field}
      />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          placeholder="Tag (e.g. COFFEE)"
          style={{ ...field, flex: "1 1 8rem" }}
        />
        <input
          value={loyaltyScheme}
          onChange={(e) => setLoyaltyScheme(e.target.value)}
          placeholder="Loyalty scheme (optional)"
          style={{ ...field, flex: "1 1 10rem" }}
        />
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          aria-label="Card colour"
          style={{ ...field, width: 52, padding: 4, cursor: "pointer" }}
        />
      </div>
      {error && (
        <p style={{ color: "#b91c1c", fontWeight: 600, fontSize: 13, margin: 0 }}>
          ⚠ {error}
        </p>
      )}
      <div style={{ display: "flex", gap: 10 }}>
        <button
          type="submit"
          disabled={busy || !name.trim()}
          style={{
            padding: "9px 16px",
            borderRadius: 999,
            border: "none",
            background: "var(--va-accent2)",
            color: "#fff",
            fontFamily: "var(--va-head)",
            fontWeight: 800,
            fontSize: 13,
            cursor: busy || !name.trim() ? "default" : "pointer",
            opacity: busy || !name.trim() ? 0.6 : 1,
          }}
        >
          {busy ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          style={{
            padding: "9px 16px",
            borderRadius: 999,
            border: "1.5px solid var(--va-line)",
            background: "var(--va-surface)",
            color: "var(--va-ink)",
            fontFamily: "var(--va-head)",
            fontWeight: 800,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
