// Writes a French summary of playwright-report/results.json to GITHUB_STEP_SUMMARY.
import { readFileSync, appendFileSync, existsSync } from "node:fs";
const out = process.env.GITHUB_STEP_SUMMARY;
const lines = [];
if (!existsSync("playwright-report/results.json")) lines.push("## Tests Playwright\n\nAucun résultat : les tests n'ont pas démarré.");
else {
  const r = JSON.parse(readFileSync("playwright-report/results.json", "utf8"));
  const fails = [];
  const walk = (s, path) => {
    for (const c of s.suites ?? []) walk(c, [...path, c.title]);
    for (const sp of s.specs ?? []) for (const t of sp.tests) {
      const last = t.results.at(-1);
      if (t.status === "unexpected") fails.push({ name: [...path, sp.title].filter(Boolean).join(" › "), project: t.projectName, error: (last?.error?.message ?? "").split("\n")[0].replace(/\u001b\[[0-9;]*m/g, ""), shot: last?.attachments?.find((a) => a.name === "screenshot")?.path?.split("/test-results/")[1] });
    }
  };
  walk(r, []);
  const st = r.stats ?? {};
  lines.push(`## Tests Playwright — ${process.env.BASE_URL}`, "", `- Réussis : **${st.expected ?? 0}**`, `- Échoués : **${st.unexpected ?? 0}**`, `- Instables (réussis au 2e essai) : **${st.flaky ?? 0}**`, `- Ignorés : **${st.skipped ?? 0}**`, "");
  if (fails.length) {
    lines.push("### Échecs", "", "| Test | Appareil | Erreur | Capture |", "|---|---|---|---|");
    for (const f of fails) lines.push(`| ${f.name} | ${f.project} | ${f.error.replace(/\|/g, "\\|").slice(0, 200)} | ${f.shot ? "`test-results/" + f.shot + "`" : "—"} |`);
    lines.push("", "Les captures et le rapport complet sont dans l'artefact **playwright-report** en bas de cette page.");
  } else lines.push("Tout est vert ✅");
}
const text = lines.join("\n") + "\n";
if (out) appendFileSync(out, text); else console.log(text);
