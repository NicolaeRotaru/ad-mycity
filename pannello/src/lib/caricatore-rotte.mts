// IL CARICATORE PER PROVARE LE ROTTE VERE DEL PANNELLO FUORI DA NEXT (11/12/2026).
// Le rotte importano `@/…` e `next/server`: qui si insegnano a Node le due regole che il bundler di Next applica da
// solo. È la stessa strada di ufficio-rotte.test.mts. Va importato per primo, e le rotte poi con `await import(...)`:
// gli import scritti in cima al file si risolvono prima che questo caricatore sia acceso.
import { registerHooks } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { existsSync } from "node:fs";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");

registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith("@/")) {
      const base = join(SRC, spec.slice(2));
      for (const e of [".ts", ".tsx", "/index.ts", ""]) {
        if (!existsSync(base + e)) continue;
        // Il bundler importa i .json senza dirlo; Node vuole l'attributo esplicito (`squadra.json`).
        const json = (base + e).endsWith(".json") ? { importAttributes: { ...ctx.importAttributes, type: "json" } } : {};
        return { url: pathToFileURL(base + e).href, shortCircuit: true, ...json };
      }
    }
    try {
      return next(spec, ctx);
    } catch (errore: any) {
      if (errore?.code !== "ERR_MODULE_NOT_FOUND" && errore?.code !== "ERR_UNSUPPORTED_DIR_IMPORT") throw errore;
      for (const x of spec.startsWith(".") ? [".ts", ".tsx", "/index.ts"] : [".js", ".mjs"]) {
        try {
          return next(spec + x, ctx);
        } catch {
          /* provo il prossimo */
        }
      }
      throw errore;
    }
  },
});
