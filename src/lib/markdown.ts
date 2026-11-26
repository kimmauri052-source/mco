/** Markdown mínimo para o conteúdo dos casos: ### título, tabelas, > citação, - lista, **negrito**, parágrafos. Escapa HTML. */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

export function markdownToHtml(md: string): string {
  const blocks = md.trim().split(/\n{2,}/);
  return blocks.map((b) => {
    const lines = b.split("\n");
    if (lines.every((l) => l.startsWith("|"))) {
      const rows = lines.filter((l) => !/^\|\s*-/.test(l)).map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      const [head, ...body] = rows;
      return `<div class="overflow-x-auto" tabindex="0" role="region" aria-label="${esc(head.join(", "))}"><table><thead><tr>${head.map((h) => `<th scope="col">${inline(h)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    }
    return lines.map((l) => l).join("\n")
      .split(/\n(?=### |> |- )/)
      .map((chunk) => {
        if (chunk.startsWith("### ")) {
          const [h, ...rest] = chunk.split("\n");
          return `<h3>${inline(h.slice(4))}</h3>${rest.length ? `<p>${inline(rest.join(" "))}</p>` : ""}`;
        }
        if (chunk.startsWith("> ")) return `<blockquote>${inline(chunk.replace(/^> ?/gm, ""))}</blockquote>`;
        if (chunk.startsWith("- ")) return `<ul>${chunk.split("\n").map((li) => `<li>${inline(li.replace(/^- /, ""))}</li>`).join("")}</ul>`;
        return `<p>${inline(chunk).replace(/\n/g, "<br/>")}</p>`;
      }).join("");
  }).join("");
}
