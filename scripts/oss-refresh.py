"""Build the OSS ledger from the GitHub API (read-only). Run: pnpm oss:refresh

Items come from the Phase 0 record (checked 2026-11-24). Current state, title and dates are read live.
Excluded on purpose: fencer-so/CommBank-Server #413 (Forage job simulation). Unpublished advisories are never listed.
"""
import json
import subprocess
import sys

ITEMS = {
    "twentyhq/twenty": {"pr": [26892, 27310, 27345, 28821, 26396, 26501],
                        "issue": [27230, 27344, 27804, 28047, 28329, 28820, 28829]},
    "corsairdev/corsair": {"pr": [2240, 2224, 1993], "issue": [2222, 2239, 1998, 1944, 1992, 2227]},
    "traceroot-ai/traceroot": {"pr": [2717, 2687], "issue": [2716]},
}
PROJECT = {"twentyhq/twenty": "Twenty", "corsairdev/corsair": "Corsair", "traceroot-ai/traceroot": "TraceRoot"}
OWNER = "UditSinghChauhan"
ADVISORIES = [("twentyhq/twenty", "GHSA-9pfj-h2fx-29hg")]
# Issues the owner filed as proposals (not defects) and then built. Decided by the owner, not inferred from titles.
PROPOSALS = {("corsairdev/corsair", 2239), ("corsairdev/corsair", 2222)}
# The credit is running prose: counts under ten are spelled out. One reporter is not "one of one": the schema
# refuses it, so a sole credit gets its own wording by hand.
SMALL = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]


def count_word(n):
    return SMALL[n] if n < 10 else str(n)


def gh(path):
    return json.loads(subprocess.run(["gh", "api", path], check=True, capture_output=True, text=True).stdout)


def closing_refs(repo, n):
    """Issues a PR closes, with who filed them and the issue title (GraphQL)."""
    owner, name = repo.split("/")
    q = ('query { repository(owner:"%s", name:"%s") { pullRequest(number:%d) { '
         'closingIssuesReferences(first:10) { nodes { number title author { login } } } } } }') % (owner, name, n)
    out = subprocess.run(["gh", "api", "graphql", "-f", f"query={q}"], check=True, capture_output=True, text=True).stdout
    nodes = json.loads(out)["data"]["repository"]["pullRequest"]["closingIssuesReferences"]["nodes"]
    return [{"number": x["number"], "title": x["title"],
             "filedByOwner": (x.get("author") or {}).get("login") == OWNER,
             "kind": "proposal" if (repo, x["number"]) in PROPOSALS else "bug"} for x in nodes]


def nao_repo():
    parent = gh("repos/UditSinghChauhan/nao").get("parent") or {}
    return parent.get("full_name")


entries = []
for repo, kinds in ITEMS.items():
    closed_by_own_pr = set()
    for n in kinds["pr"]:
        d = gh(f"repos/{repo}/pulls/{n}")
        status = "merged" if d.get("merged_at") else ("open" if d["state"] == "open" else "closed")
        e = {"id": f"{PROJECT[repo].lower()}-pr-{n}", "project": PROJECT[repo], "kind": "pr", "number": n,
             "title": d["title"], "url": d["html_url"], "status": status,
             "date": (d.get("merged_at") or d.get("closed_at") or d["created_at"])[:10]}
        refs = closing_refs(repo, n) if status == "merged" else []
        if refs:
            e["closes"] = refs
            closed_by_own_pr.update(r["number"] for r in refs)
        entries.append(e)
    # The ITEMS list may name issues that an own PR closed; those live on the PR entry, not as separate rows.
    kinds["issue"] = [n for n in kinds["issue"] if n not in closed_by_own_pr]
    for n in kinds["issue"]:
        d = gh(f"repos/{repo}/issues/{n}")
        if d["state"] == "open":
            status = "open"
        else:
            status = "reported" if d.get("state_reason") == "completed" else "closed"
        entries.append({"id": f"{PROJECT[repo].lower()}-issue-{n}", "project": PROJECT[repo], "kind": "issue", "number": n,
                        "title": d["title"], "url": d["html_url"], "status": status,
                        "date": (d.get("closed_at") or d["created_at"])[:10]})

nao = nao_repo()
if nao:
    d = gh(f"repos/{nao}/issues/1903")
    entries.append({"id": "nao-issue-1903", "project": "nao", "kind": "issue", "number": 1903, "title": d["title"],
                    "url": d["html_url"], "date": (d.get("closed_at") or d["created_at"])[:10],
                    "status": "open" if d["state"] == "open" else ("reported" if d.get("state_reason") == "completed" else "closed")})
else:
    print("warn: could not resolve the nao upstream repo", file=sys.stderr)

for repo, ghsa in ADVISORIES:
    d = gh(f"repos/{repo}/security-advisories/{ghsa}")
    if d.get("state") != "published":
        print(f"skip {ghsa}: state {d.get('state')}", file=sys.stderr)
        continue
    reporters = [c["login"] for c in d.get("credits", []) if c.get("type") == "reporter"]
    if "UditSinghChauhan" not in reporters:
        print(f"skip {ghsa}: owner not credited", file=sys.stderr)
        continue
    pv = "; ".join(f'{v["package"]["name"]} {v.get("patched_versions") or ""}'.strip() for v in d.get("vulnerabilities", []))
    entries.append({"id": f"{PROJECT[repo].lower()}-{ghsa.lower()}", "project": PROJECT[repo], "kind": "advisory", "ghsa": ghsa,
                    "title": d["summary"], "url": d["html_url"], "status": "published", "date": d["published_at"][:10],
                    "severity": d["severity"], "cvss": (d.get("cvss") or {}).get("score"),
                    "credit": f"one of {count_word(len(reporters))} credited reporters", "fixedIn": pv})

entries.sort(key=lambda e: (e["date"], e["id"]), reverse=True)
# Star counts as of the check, for context in the Open source section (never in the hero).
projects = {PROJECT[repo]: {"repo": repo, "stars": gh(f"repos/{repo}")["stargazers_count"]} for repo in ITEMS}
json.dump({"checkedAt": __import__("datetime").date.today().isoformat(), "projects": projects, "entries": entries},
          sys.stdout, indent=2)
print()
