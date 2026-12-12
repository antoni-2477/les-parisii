import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { loadEnv, type Plugin } from "vite";

/** Copy our private Supabase media into Vercel's static output at build time only. */
export function vercelMedia(): Plugin {
  let siteUrl = "";
  return {
    name: "parisii:vercel-media",
    enforce: "pre",
    apply: "build",
    configResolved(config) {
      const env = { ...loadEnv(config.mode, config.envDir, ""), ...process.env };
      siteUrl = env["VITE_SITE_URL"]?.replace(/\/+$/, "") ?? "";
      if (!/^https:\/\//.test(siteUrl)) throw new Error("Set VITE_SITE_URL to the public HTTPS site URL in Vercel");
    },
    async load(id) {
      if (!id.endsWith(".asset.json")) return;
      const asset = JSON.parse(await readFile(id, "utf8"));
      return JSON.stringify({ ...asset, url: `/media/${asset.original_filename}` });
    },
    async generateBundle() {
      if (this.environment.name !== "client") return;
      const url = process.env["SUPABASE_URL"];
      const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
      if (!url || !key) throw new Error("Supabase server environment is required to export site media");
      const dir = resolve("src/assets");
      for (const file of (await readdir(dir)).filter((name) => name.endsWith(".asset.json"))) {
        const asset = JSON.parse(await readFile(resolve(dir, file), "utf8"));
        const response = await fetch(`${url}/storage/v1/object/authenticated/site-media/${encodeURIComponent(asset.original_filename)}`, {
          headers: { apikey: key, Authorization: `Bearer ${key}` },
        });
        if (!response.ok) throw new Error(`Media export failed: ${file} (${response.status})`);
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (bytes.length !== asset.size) throw new Error(`Media size mismatch: ${file}`);
        this.emitFile({ type: "asset", fileName: `media/${asset.original_filename}`, source: bytes });
      }
      const robots = await readFile(resolve("public/robots.txt"), "utf8");
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots.replace(/^Sitemap:.*$/m, `Sitemap: ${siteUrl}/sitemap.xml`) });
    },
  };
}