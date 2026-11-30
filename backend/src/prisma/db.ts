import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./contract.d.js";
import contractJson from "./contract.json" with { type: "json" };

// ── Contract ──────────────────────────────────────────────────────────────────
// The contract is the compiled representation of contract.prisma.
// It drives type generation and query validation at build time.
export const contract = contractFromJson<Contract>(contractJson);

// ── Database Client (singleton) ───────────────────────────────────────────────
// A single shared Prisma client instance used throughout the backend.
// Re-using one instance avoids exhausting the PostgreSQL connection pool.
export const db = postgres({
  contract,
  url: process.env["DATABASE_URL"]!,
});

// ── Note on connection lifecycle ──────────────────────────────────────────────
// Prisma 8 manages the connection pool internally via @prisma/orm-postgres.
// No explicit disconnect call is needed; the pool closes on process exit.
