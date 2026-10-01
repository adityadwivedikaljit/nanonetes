// shared/mod.ts — barrel for the platform's typed vocabulary.
// Backend (workers), scripts, and the web/ frontend all import from here, so a
// contract has exactly one definition (the anti-drift law that would have caught
// the B5 client/server mismatch at compile time).
export * from "./enums.ts";
