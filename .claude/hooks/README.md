# Agent hooks

Version 0.1.3. The MilUX agent hook set, as used in the Tally and Foothold site repositories, with one addition for this repository (below). `.claude/settings.json` wires them in. They apply to any Claude Code session started in this repository.

What runs, and when:

| Hook | Event | Does |
|---|---|---|
| `session_start.py` | SessionStart | Prints the branch, warns on `main`, says whether an UNLOCK is in force, names the files to read first. Never blocks. |
| `guard.py pre-bash` | PreToolUse, Bash | Refuses pushes to `main`, force and bulk pushes, tags, `gh pr merge` and `gh pr review`, GitHub API writes, deploys (`wrangler deploy` in every form it knows), release builds and registry publishing, scripts fetched from the network, unverified dependency installs, and shell writes into protected paths. Follows `cd`, `bash -c`, `eval`, subshells and wrappers such as `sudo`, `timeout` and `corepack`. |
| `guard.py pre-edit` | PreToolUse, Edit, Write, MultiEdit, NotebookEdit | Refuses edits to protected paths. |
| `post_edit.py` | PostToolUse, Edit, Write, MultiEdit | Syntax or lint check on the edited file; a failure comes back to the agent. Silent on success. |

A refusal always names the permitted route. Two overrides exist and both are logged: `MILUX_ALLOW_INSTALL=<card number>` written immediately in front of an install command, after the package has been verified on the real registry and recorded on the card; and a file `UNLOCK` in this directory holding a card number, written by the maintainer for one session, which permits edits to protected paths for the change that card names. Remove `UNLOCK` when the change is on the pull request. Neither override is the agent's to create: `UNLOCK` sits inside a protected path and the guard refuses the shell writes that would create it.

Protected paths are the defaults in `guard.py` plus the lines in `protected-paths.txt`. Matching is case-insensitive because macOS file systems are.

Run the guard's own tests with:

```bash
python3 .claude/hooks/test_guard.py
```

They run every rule against a throwaway repository and print `all rules hold` when every one passes.

`ruff.toml` beside the scripts is their own lint and format configuration.

## What this copy adds (0.1.3)

This repository runs its package manager as `corepack pnpm@10.34.5`. Version 0.1.2 of the hook set did not look past `corepack`, so `corepack pnpm@10.34.5 exec wrangler deploy` and `corepack pnpm@10.34.5 add <package>` were allowed. 0.1.3 treats `corepack` followed by a package manager as that package manager, and `test_guard.py` checks the corepack forms of a deploy and an install. Nothing else changed.

## The log

Every refusal, override and fault is appended to `.claude/hooks/guard.log` (git-ignored) and mirrored to `~/.milux/guard/<repository>.log`. Values of `KEY=value` words and common token shapes are redacted before writing.

## Failure modes, stated

- Unreadable hook input allows and logs a note: the guard refuses on evidence, never on doubt.
- An internal fault allows, logs a fault and prints a line asking for the maintainer to be told (exit 1).
- If `python3` is missing, the hooks never run and nothing says so beyond the SessionStart line being absent. If `guard.py` is missing, every Bash and Edit call is refused.
- A hook that runs past its timeout (20 seconds; 90 for post-edit) is treated by Claude Code as allowing.

## Known limits, by design

The guard reads commands, not intent. The layers behind it are branch protection, the required checks and CODEOWNERS review. It does not see code run through an interpreter (`python3 -c`, `node -e`), a shell fed from a string or a file, shell variables and command substitution that resolve at run time, `xargs`, `find -exec`, archives and patches that write files, raw HTTP calls to the GitHub API, or a deploy tool it does not know by name.
