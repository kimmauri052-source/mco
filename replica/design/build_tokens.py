#!/usr/bin/env python3
"""Gera tokens.css e tailwind.css a partir de tokens.json. Rode de novo depois do /replica-brand.
    python3 build_tokens.py tokens.json
"""
import json, sys, pathlib
src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "tokens.json")
t = json.loads(src.read_text())
out = src.parent
L = [":root {", "  color-scheme: dark;"]
for k, v in t["color"].items(): L.append(f"  --color-{k}: {v};")
for k, v in t["font"].items(): L.append(f"  --font-{k}: {v};")
for k, v in t["type"].items():
    L.append(f"  --text-{k}: {v['size']/16:g}rem;")
    L.append(f"  --text-{k}--line-height: {v['line']/16:g}rem;")
    L.append(f"  --text-{k}--font-weight: {v['weight']};")
    if "tracking" in v: L.append(f"  --text-{k}--letter-spacing: {v['tracking']};")
for i, v in enumerate(t["space"]): L.append(f"  --space-{i}: {v/16:g}rem;")
for k, v in t["radius"].items(): L.append(f"  --radius-{k}: {v}px;")
for k, v in t["shadow"].items(): L.append(f"  --shadow-{k}: {v};")
L += [f"  --duration-fast: {t['motion']['fast']};", f"  --duration-base: {t['motion']['base']};", f"  --ease-out: {t['motion']['ease']};"]
lay = t["layout"]
L += [f"  --sidebar-w: {lay['sidebar']}px;", f"  --header-h: {lay['header']}px;",
      f"  --content-max: {lay['content-max']}px;", f"  --reading-max: {lay['reading-max']}px;"]
for k, v in lay["control-height"].items(): L.append(f"  --control-{k}: {v}px;")
L.append(f"  --option-row: {lay['option-row']}px;")
L.append("}")
(out / "tokens.css").write_text("/* Gerado por build_tokens.py. Não edite à mão: edite tokens.json. */\n" + "\n".join(L) + "\n")

# Tailwind v4: @theme static com os VALORES (não var() de mesmo nome, que criaria referência circular).
# Gera utilitários: bg-surface, text-muted, text-subtle, border-border, font-display, text-label, rounded-md...
T = ['@import "tailwindcss";', '@import "./tokens.css";', "", "@theme static {", "  --color-*: initial;"]
for k, v in t["color"].items():
    name = {"text-muted": "muted", "text-subtle": "subtle"}.get(k, k)
    T.append(f"  --color-{name}: {v};")
for k, v in t["font"].items(): T.append(f"  --font-{k}: {v};")
for k, v in t["type"].items():
    T.append(f"  --text-{k}: {v['size']/16:g}rem;")
    T.append(f"  --text-{k}--line-height: {v['line']/16:g}rem;")
    T.append(f"  --text-{k}--font-weight: {v['weight']};")
    if "tracking" in v: T.append(f"  --text-{k}--letter-spacing: {v['tracking']};")
for k, v in t["radius"].items(): T.append(f"  --radius-{k}: {v}px;")
for k, v in t["shadow"].items(): T.append(f"  --shadow-{k}: {v};")
T += [f"  --ease-out: {t['motion']['ease']};", "}", "",
      "@layer base {",
      "  html { background: var(--color-bg); color: var(--color-text); font-family: var(--font-sans); }",
      "  :focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }",
      "  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0ms !important; animation-duration: 0ms !important; } }",
      "}"]
(out / "tailwind.css").write_text("/* Gerado por build_tokens.py. Use como app/globals.css (Tailwind v4). */\n" + "\n".join(T) + "\n")
print("ok:", out / "tokens.css", out / "tailwind.css")
