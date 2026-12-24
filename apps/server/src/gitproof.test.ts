// @ts-nocheck -- throwaway e2e proof, #63697: plain git on this disk
import * as CP from "node:child_process"; import * as P from "node:path"; import { it } from "vite-plus/test";
import { out } from "./e2eSrv.ts"; import * as K from "./e2eKit.ts"; import * as W from "./e2eWs.ts";
it("plain git", () => {
  W.dropGitEnv(); const run = (cwd, args, input) => { const r = CP.spawnSync("git", ["-c", "user.email=t@e", "-c", "user.name=t", ...args], { cwd, input, encoding: "utf8" }); return `exit ${r.status} ${(r.stderr || r.stdout).trim().split("\n").at(-1).slice(0, 160)}`; };
  const heads = (r) => K.git(r, "for-each-ref", "--format=%(refname:short)", "refs/heads").split("\n").join(" ");
  for (const packed of [false, true]) for (const how of ["branch -d", "branch -D", "t3"]) {
    const root = K.tmp("gp"), r = K.repo(P.join(root, "r")), w = P.join(root, "w"), c = K.git(r, "rev-parse", "HEAD"); K.git(r, "branch", "t3/fix"); if (packed) { K.git(r, "pack-refs", "--all"); K.git(r, "branch", "t3/Fix"); }
    const add = run(r, ["worktree", "add", "-q", w, "t3/Fix"]); const probe = run(r, ["fetch", "--dry-run", "--no-tags", ".", "+HEAD:refs/heads/t3/fix"]);
    const del = how === "t3" ? run(r, ["update-ref", "--stdin"], `update refs/t3/deleted-branches/t3/fix ${c}\ndelete refs/heads/t3/fix ${c}\n`) : run(r, [...how.split(" "), "t3/fix"]);
    out(`PROOF ${packed ? "packed, both names" : "loose, one ref"}; delete t3/fix with ${how}: checkout of t3/Fix ${add}; in-use check ${probe}; delete ${del}; heads now ${heads(r)}; the checkout: ${run(w, ["status", "-sb"])} / HEAD ${run(w, ["rev-parse", "--verify", "HEAD"])}; probe again ${run(r, ["fetch", "--dry-run", "--no-tags", ".", "+HEAD:refs/heads/t3/Fix"])}`);
  }
});
