#!/usr/bin/env python3
"""Command line of a project bible: a folder of linked Markdown notes.

Standard library only. Run it from the vault root, or pass --vault.

  bible.py init <folder> [--name "Product"] [--domains product,market,domain,technical,operations,roadmap]
  bible.py new <domain>/<note-name> [--template note|rule|procedure|decision] [--title "..."]
  bible.py search <words...> [--json]
  bible.py show <note-name>
  bible.py links <note-name>
  bible.py index
  bible.py lint
  bible.py log <ingest|correction|decision> "what changed"
"""

import argparse
import datetime
import json
import re
import sys
import unicodedata
from pathlib import Path

DEFAULT_DOMAINS = ["product", "market", "domain", "technical", "operations", "roadmap"]
SKIP_DIRS = {"_templates", "tools", ".obsidian", ".git"}
REQUIRED = ["title", "type", "domain", "summary", "status", "confidence", "verified", "sources"]
STATUSES = {"draft", "valid", "outdated"}
CONFIDENCES = {"high", "medium", "to-confirm"}
MAX_LINES = 150
SECRET_PATTERNS = [
    re.compile(r"(?i)\b(password|passwd|pwd|secret|token|api[_-]?key)\b\s*[:=]\s*['\"]?(?=[A-Za-z0-9+/_\-]*\d)(?=[A-Za-z0-9+/_\-]*[A-Za-z])[A-Za-z0-9+/_\-]{8,}"),
    re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    re.compile(r"\b(sk|pk|ghp|gho|xox[abp])[-_][A-Za-z0-9_\-]{16,}"),
    re.compile(r"(?i)\b[a-z][a-z0-9+.\-]*://[^\s:/@]+:[^\s:/@]+@"),
]
WIKILINK = re.compile(r"\[\[([^\]|#\\]+)(?:\\?[|#][^\]]*)?\]\]")
CODE = re.compile(r"```.*?```|`[^`\n]*`", re.S)


def links_of(text):
    return {link.strip() for link in WIKILINK.findall(CODE.sub("", text))}

TEMPLATES = {
    "note": "## What it is\n\n## What to know\n\n## Related\n",
    "rule": "## The rule\n\n## Where it lives in the code\n\n## Edge cases\n\n## How it was verified\n",
    "procedure": "## When to use it\n\n## Before you start\n\n## Steps\n\n## How to check it worked\n\n## If it fails\n",
    "decision": "## Context\n\n## Decision\n\n## Options considered\n\n## Consequences\n",
}
TYPES = {"note": "concept", "rule": "rule", "procedure": "procedure", "decision": "decision"}


def today():
    return datetime.date.today().isoformat()


def fold(text):
    stripped = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    return stripped.lower()


def find_vault(start):
    path = Path(start).resolve()
    for candidate in [path, *path.parents]:
        if (candidate / "AGENTS.md").exists() and (candidate / "index.md").exists():
            return candidate
    sys.exit("No bible found here: run this from the vault, or pass --vault.")


def notes(vault):
    for path in sorted(vault.rglob("*.md")):
        relative = path.relative_to(vault)
        if any(part in SKIP_DIRS for part in relative.parts):
            continue
        yield path


def parse(path):
    text = path.read_text(encoding="utf-8")
    meta, body = {}, text
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        if end != -1:
            body = text[end + 4:].lstrip("\n")
            key = None
            for line in text[4:end].splitlines():
                if re.match(r"^\s+-\s+", line) and key:
                    meta.setdefault(key, [])
                    if isinstance(meta[key], list):
                        meta[key].append(line.split("-", 1)[1].strip().strip("\"'"))
                elif ":" in line and not line.startswith(" "):
                    key, value = line.split(":", 1)
                    key, value = key.strip(), value.strip()
                    meta[key] = value.strip("\"'") if value else []
    return meta, body


def is_root_file(vault, path):
    return path.parent == vault and path.name in {"AGENTS.md", "index.md", "log.md", "source-map.md", "README.md"}


def front_matter(title, kind, domain):
    return (
        "---\n"
        f'title: "{title}"\n'
        f"type: {kind}\n"
        f"domain: {domain}\n"
        'summary: ""\n'
        "status: draft\n"
        "confidence: to-confirm\n"
        f"verified: {today()}\n"
        "sources:\n"
        '  - ""\n'
        "---\n"
        f"# {title}\n\n"
    )


def cmd_init(args):
    vault = Path(args.folder).expanduser().resolve()
    if vault.exists() and any(vault.iterdir()):
        sys.exit(f"{vault} is not empty: nothing written.")
    domains = [d.strip() for d in args.domains.split(",") if d.strip()]
    name = args.name or vault.name
    for folder in [*domains, "sources", "_templates", "tools"]:
        (vault / folder).mkdir(parents=True, exist_ok=True)
    for template, body in TEMPLATES.items():
        (vault / "_templates" / f"{template}.md").write_text(
            front_matter("Title", TYPES[template], "domain") + body, encoding="utf-8")
    skill_root = Path(__file__).resolve().parent.parent
    agents = (skill_root / "AGENTS.template.md").read_text(encoding="utf-8")
    rows = "\n".join(f"| `{d}/` | |" for d in domains)
    (vault / "AGENTS.md").write_text(
        agents.replace("{{NAME}}", name).replace("{{DOMAIN_ROWS}}", rows), encoding="utf-8")
    (vault / "tools" / "bible.py").write_text(Path(__file__).read_text(encoding="utf-8"), encoding="utf-8")
    launcher = vault / "bible"
    launcher.write_text('#!/bin/sh\nexec python3 "$(dirname "$0")/tools/bible.py" --vault "$(dirname "$0")" "$@"\n', encoding="utf-8")
    launcher.chmod(0o755)
    (vault / "log.md").write_text(f"---\ntitle: Log\n---\n# Log\n\n- {today()} · init · bible created\n", encoding="utf-8")
    (vault / "source-map.md").write_text(
        "---\ntitle: Source map\n---\n# Source map\n\nWhere the truth lives for each subject. "
        "When two sources disagree, the higher row wins.\n\n| Subject | Source of truth | Then |\n| --- | --- | --- |\n",
        encoding="utf-8")
    (vault / ".gitignore").write_text(".obsidian/workspace*.json\n.DS_Store\n", encoding="utf-8")
    (vault / "index.md").write_text("---\ntitle: Index\n---\n# Index\n", encoding="utf-8")
    write_index(vault)
    print(f"Bible created in {vault}\nNext: fill AGENTS.md (the folder table), then ./bible new {domains[0]}/first-note")


def cmd_new(args, vault):
    if "/" not in args.path:
        sys.exit("Give <domain>/<note-name>.")
    domain, name = args.path.rsplit("/", 1)
    name = name.removesuffix(".md")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name):
        sys.exit("Note names are lowercase words joined by hyphens, without accents.")
    if any(path.stem == name for path in notes(vault)):
        sys.exit(f"A note named {name} already exists: names are unique in the vault.")
    if not (vault / domain).is_dir():
        sys.exit(f"No folder {domain}/ in this bible.")
    title = args.title or name.replace("-", " ").capitalize()
    target = vault / domain / f"{name}.md"
    target.write_text(front_matter(title, TYPES[args.template], domain.split("/")[0]) + TEMPLATES[args.template], encoding="utf-8")
    print(target.relative_to(vault))


def cmd_search(args, vault):
    words = [fold(word) for word in args.words]
    hits = []
    for path in notes(vault):
        meta, body = parse(path)
        head = fold(f"{path.stem} {meta.get('title', '')} {meta.get('summary', '')}")
        text = fold(body)
        if not all(word in head or word in text for word in words):
            continue
        score = sum(5 * head.count(word) + text.count(word) for word in words)
        hits.append({
            "note": path.stem,
            "path": str(path.relative_to(vault)),
            "title": meta.get("title", path.stem),
            "summary": meta.get("summary", ""),
            "confidence": meta.get("confidence", ""),
            "verified": meta.get("verified", ""),
            "score": score,
        })
    hits.sort(key=lambda hit: -hit["score"])
    if args.json:
        print(json.dumps(hits[:20], ensure_ascii=False, indent=2))
        return
    if not hits:
        print("No note matches. Read index.md.")
    for hit in hits[:20]:
        print(f"{hit['note']}  [{hit['confidence']}, {hit['verified']}]  {hit['summary']}")


def resolve(vault, name):
    name = name.removesuffix(".md").split("/")[-1]
    for path in notes(vault):
        if path.stem == name:
            return path
    sys.exit(f"No note named {name}.")


def cmd_show(args, vault):
    print(resolve(vault, args.note).read_text(encoding="utf-8"))


def cmd_links(args, vault):
    target = resolve(vault, args.note)
    _, body = parse(target)
    outgoing = sorted(links_of(body))
    incoming = sorted(path.stem for path in notes(vault)
                      if path != target and target.stem in links_of(path.read_text(encoding="utf-8")))
    print("Links to:   " + (", ".join(outgoing) or "none"))
    print("Linked from: " + (", ".join(incoming) or "none"))


def write_index(vault):
    groups = {}
    for path in notes(vault):
        if is_root_file(vault, path):
            continue
        meta, _ = parse(path)
        groups.setdefault(path.relative_to(vault).parts[0], []).append(
            f"- [[{path.stem}]] — {meta.get('summary', '') or meta.get('title', '')}")
    lines = ["---", "title: Index", "---", "# Index", "",
             "Generated by `./bible index`. One line per note. Do not edit by hand.", ""]
    for folder in sorted(groups):
        lines += [f"## {folder}", "", *groups[folder], ""]
    (vault / "index.md").write_text("\n".join(lines), encoding="utf-8")
    return sum(len(group) for group in groups.values())


def cmd_index(args, vault):
    print(f"index.md: {write_index(vault)} notes")


def cmd_lint(args, vault):
    errors, warnings = [], []
    all_notes = list(notes(vault))
    names = {}
    for path in all_notes:
        names.setdefault(path.stem, []).append(path)
    private = {path.stem for path in all_notes if "private" in path.relative_to(vault).parts}
    inbound = {path.stem: 0 for path in all_notes}
    for path in all_notes:
        relative = path.relative_to(vault)
        if path.parent == vault and path.name == "AGENTS.md":
            continue
        text = path.read_text(encoding="utf-8")
        for pattern in SECRET_PATTERNS:
            if pattern.search(text):
                errors.append(f"{relative}: looks like a secret ({pattern.pattern[:30]}...)")
        meta, body = parse(path)
        for link in links_of(body):
            if link not in names:
                errors.append(f"{relative}: link to missing note [[{link}]]")
            else:
                inbound[link] += 1
                if link in private and "private" not in relative.parts:
                    errors.append(f"{relative}: a published note links to private note [[{link}]]")
        if is_root_file(vault, path):
            continue
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", path.stem):
            errors.append(f"{relative}: name must be lowercase words joined by hyphens")
        for key in REQUIRED:
            if not meta.get(key) or meta.get(key) == [""]:
                errors.append(f"{relative}: missing `{key}`")
        if meta.get("status") and meta["status"] not in STATUSES:
            errors.append(f"{relative}: status must be one of {sorted(STATUSES)}")
        if meta.get("confidence") and meta["confidence"] not in CONFIDENCES:
            errors.append(f"{relative}: confidence must be one of {sorted(CONFIDENCES)}")
        if meta.get("verified") and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(meta["verified"])):
            errors.append(f"{relative}: verified must be YYYY-MM-DD")
        elif meta.get("verified") and meta.get("status") == "valid":
            age = (datetime.date.today() - datetime.date.fromisoformat(meta["verified"])).days
            if age > 180:
                warnings.append(f"{relative}: verified {age} days ago")
        if relative.parts[0] == "sources":
            continue
        if len(body.splitlines()) > MAX_LINES:
            warnings.append(f"{relative}: {len(body.splitlines())} lines, split it")
    for name, paths in names.items():
        if len(paths) > 1:
            errors.append(f"duplicate note name {name}: " + ", ".join(str(p.relative_to(vault)) for p in paths))
    for path in all_notes:
        relative = path.relative_to(vault)
        if is_root_file(vault, path) or relative.parts[0] == "sources":
            continue
        if inbound[path.stem] == 0:
            warnings.append(f"{relative}: no note links to it")
    for line in warnings:
        print(f"warning  {line}")
    for line in errors:
        print(f"error    {line}")
    print(f"{len(errors)} errors, {len(warnings)} warnings, {len(all_notes)} files")
    sys.exit(1 if errors else 0)


def cmd_log(args, vault):
    with (vault / "log.md").open("a", encoding="utf-8") as handle:
        handle.write(f"- {today()} · {args.kind} · {args.message}\n")
    print("logged")


def main():
    parser = argparse.ArgumentParser(description="Project bible")
    parser.add_argument("--vault", default=".")
    commands = parser.add_subparsers(dest="command", required=True)
    init = commands.add_parser("init")
    init.add_argument("folder")
    init.add_argument("--name")
    init.add_argument("--domains", default=",".join(DEFAULT_DOMAINS))
    new = commands.add_parser("new")
    new.add_argument("path")
    new.add_argument("--template", choices=sorted(TEMPLATES), default="note")
    new.add_argument("--title")
    search = commands.add_parser("search")
    search.add_argument("words", nargs="+")
    search.add_argument("--json", action="store_true")
    commands.add_parser("show").add_argument("note")
    commands.add_parser("links").add_argument("note")
    commands.add_parser("index")
    commands.add_parser("lint")
    log = commands.add_parser("log")
    log.add_argument("kind", choices=["ingest", "correction", "decision"])
    log.add_argument("message")
    args = parser.parse_args()
    if args.command == "init":
        return cmd_init(args)
    vault = find_vault(args.vault)
    {"new": cmd_new, "search": cmd_search, "show": cmd_show, "links": cmd_links,
     "index": cmd_index, "lint": cmd_lint, "log": cmd_log}[args.command](args, vault)


if __name__ == "__main__":
    main()
