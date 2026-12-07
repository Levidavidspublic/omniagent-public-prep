import type { NoirStore } from "@/lib/noir/store";
import { firestoreStore } from "@/lib/noir/storeFirestore";
import { emptyShelf, memoryStore } from "@/lib/noir/storeMemory";

type Shelf = ReturnType<typeof emptyShelf>;

const holder = globalThis as typeof globalThis & { __omniNoirShelf?: Shelf };

/**
 * Firestore everywhere that matters. The in-memory store is for a local run with
 * OMNI_DATA_STORE=memory and is refused on Vercel, so a deployment can never
 * quietly keep sign-ups in memory.
 */
export function noirStore(): NoirStore {
  if (process.env.OMNI_DATA_STORE === "memory" && !process.env.VERCEL) {
    holder.__omniNoirShelf ??= emptyShelf();
    return memoryStore(holder.__omniNoirShelf);
  }
  return firestoreStore();
}

/** A process-local limiter avoids making an InsForge-only deployment depend on Firebase. */
export function waitlistRateLimitStore(): NoirStore {
  if (process.env.OMNI_DATA_STORE === "insforge") {
    holder.__omniNoirShelf ??= emptyShelf();
    return memoryStore(holder.__omniNoirShelf);
  }
  return noirStore();
}
