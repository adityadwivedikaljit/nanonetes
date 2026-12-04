/**
 * The mail webmail's Firebase config is duplicated in two places — the public
 * file the rest of the site loads, and the constant this Worker must serve on
 * its own host because it has no assets binding. Duplication is fine only while
 * it cannot drift: this test fails the moment the two disagree.
 *
 *   deno task test-worker
 */
Deno.test("mail webmail config matches the public brand config, field by field", async () => {
  const brand = await Deno.readTextFile(
    new URL("../../public/assets/brand/firebase-config.js", import.meta.url),
  );
  const worker = await Deno.readTextFile(new URL("./worker.ts", import.meta.url));

  // Both files may declare the key bare (`apiKey:`) or quoted (`"apiKey":`).
  const field = (source: string, key: string): string | null => {
    const value = new RegExp(`(?:^|[{,;\\s])${key}[^A-Za-z0-9_]*:\\s*"([^"]+)"`).exec(source);
    return value ? value[1] ?? null : null;
  };
  const stringConstant = (source: string, name: string): string | null => {
    const value = new RegExp(`${name}\\s*=\\s*"([^"]+)"`).exec(source);
    return value ? value[1] ?? null : null;
  };

  const keys = ["apiKey", "authDomain", "projectId", "appId", "storageBucket", "messagingSenderId"];
  for (const key of keys) {
    const a = field(brand, key);
    const b = field(worker, key);
    if (a === null) throw new Error(`the public config no longer declares ${key}`);
    if (b === null) throw new Error(`the mail worker no longer declares ${key}`);
    if (a !== b) throw new Error(`${key} drifted: public "${a}" vs mail worker "${b}"`);
  }

  for (const name of ["NN_API_BASE", "NN_AUTH_HOST"]) {
    const a = stringConstant(brand, name);
    const b = stringConstant(worker, name);
    if (a === null || b === null || a !== b) throw new Error(`${name} drifted: "${a}" vs "${b}"`);
  }
});
