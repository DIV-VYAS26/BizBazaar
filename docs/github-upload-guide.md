# Project organization and daily GitHub uploads

The original 176-file upload rollout finished on 30 December 2026. The completed
[checklist](daily-upload-checklist.md) was published on 31 December in commit `fe1e522`.
As checked on 1 January 2027, its [GitHub Actions run](https://github.com/DIV-VYAS26/BizBazaar/actions/runs/52987772736)
completed successfully. CI verifies the configured checks; deployment and real merchant
validation remain pending.

Continue with reviewed improvements or new source files. Keep each file at its current relative
path on GitHub and use one-file commits when the change is self-contained. The checklist records
initial uploads, not when the code was developed. If there is no useful change ready, report that
there is nothing new to push rather than create an empty commit.

On 17 November 2026, the first requested batch was the entire `docs/` folder. The target repository
is `https://github.com/DIV-VYAS26/BizBazaar.git`; the local commit email is
`divvyas26@gmail.com`. Its pre-existing README was preserved in that documentation batch.

## Folder map

| Path | Contents |
| --- | --- |
| `apps/api/app/` | FastAPI routes, business services, database models and validation |
| `apps/api/alembic/` | Ordered database migrations; preserve filenames and revision relationships |
| `apps/api/tests/` | Backend verification |
| `apps/web/src/app/` | Next.js pages, layouts and styles |
| `apps/web/src/components/` | Shared interface components |
| `apps/web/src/lib/` | API adapters, generated contracts and utilities |
| `apps/web/src/tests/` | Frontend unit and adapter tests |
| `packages/analytics/` | Integrated analytics package and its tests |
| `contracts/` | API schemas and example requests/responses |
| `tests/` | Cross-package contract and browser tests |
| `scripts/` | Environment, contract export, database-role and backup tools |
| `infra/` | Container builds and future production configuration |
| `docs/` | Setup, architecture, verification, handoff and upload guidance |
| `.github/workflows/` | Remote verification workflow |
| Root configuration | Dependency manifests/locks, Makefile, Compose and environment templates |

These paths are already referenced by imports, npm workspaces, Python packaging, Docker builds
and tests. No application files were relocated for the upload schedule.

## Initial repository setup (historical reference)

This project has a dedicated Git repository connected to the target repository. The enclosing
home-directory repository must not be used to stage this project. For a new, uninitialized copy
only, initialize a separate repository from this project folder:

```bash
cd /Users/divvyas/BizBazaar
git init -b main
git rev-parse --show-toplevel
```

The last command must print `/Users/divvyas/BizBazaar`. Stop if it prints your home directory.
Run initialization only once; if a dedicated repository already exists, inspect it instead.

For a new remote, create an empty GitHub repository without an automatically added README,
license or gitignore, then connect its actual URL with
`git remote add origin YOUR_REPOSITORY_URL`. For this existing remote, preserve its history;
do not initialize a replacement history or force-push. Setup commands are for future reference
and should not be repeated against an already configured checkout.

## First upload (historical reference)

The first checklist entry is `.gitignore`, which excludes local environment files, installed
dependencies, build outputs, test artifacts, secrets and backups. Only the two named environment
templates are allowed through the environment-file ignore rule.

The requested documentation batch preceded that checklist entry. `.gitignore` has already been
published; the following shows the original single-file upload procedure.

```bash
git add -- .gitignore
git diff --cached --name-only
git diff --cached
git commit -m "chore: add project ignore rules"
git push -u origin main
```

Confirm that only the intended file is staged before committing. If other files are already
staged, unstage those files first. Do not use `git add .`, `git add -A` or `git commit -a` for this
one-file upload workflow.

## Each later upload day

1. Review `git status --short` and choose a useful, self-contained change. All original checklist
   entries are complete. Check that the Git root is still this project and that `git remote -v`
   points to the intended repository.
2. Review untracked files individually; their presence does not automatically select them for upload.
   Preserve any unfinished edits before pulling. After the initial commit exists,
   `git stash push --include-untracked -m "local work before daily pull"` can save edits and untracked
   source files; restore them immediately after pulling with `git stash pop`. Ignored local files
   remain on disk. A stash is local, not an off-machine backup.
3. Run `git pull --ff-only origin main`. If it fails or restoring the stash produces conflicts,
   stop and resolve them before staging. Do not force-push or discard changes to bypass the error.
4. Review the selected file in the full local project and run checks appropriate to any edits.
5. Stage only its exact relative path, inspect the staged filename and diff, commit, then push.
6. Verify that GitHub main matches the pushed commit and inspect its CI result. Report queued
   or running checks accurately; an earlier passing run does not verify a later commit.

For example, on the README upload day:

```bash
git add -- README.md
git diff --cached --name-only
git diff --cached
git commit -m "docs: add project overview"
git push origin main
```

The checklist's suggested messages describe initial uploads. For improvements, write a message
describing the actual staged change. Keep unrelated progress notes outside the selected commit;
publish them separately when they are the intended documentation change. Preserve the completed
checkboxes as a record of the finished rollout.

## Continuing development

Keep building and testing against the complete source. New files should contain their current
reviewed versions when first published. Use a single-file commit for a self-contained improvement
and run checks appropriate to the change.

Some fixes require several files to change together, especially API contracts, migrations and
dependency updates. Finish and verify those changes locally; publish the related changes together
if you need GitHub to remain consistent. That requires relaxing the one-file rule for that fix.
Do not split a necessary coordinated fix while presenting the remote project as runnable.

## Publication status and safeguards

- GitHub contains all files from the original checklist. Earlier intermediate commits were partial
  source archives; use the completed rollout or later commits for setup and verification.
- The workflow was published after the required source and tests. Its first run and the subsequent
  checklist-update run passed. Check CI for each later commit separately.
- Preserve dependency lockfiles, empty Python package initializers, environment templates and
  migration files. They are project files, even when small or generated.
- Never upload `.env`, real credentials, `node_modules`, `.venv`, `.next`, backups or local test
  output. Do not force-add ignored files.
- Use normal current commit dates and accurate messages for existing integrated work. Future
  improvements can describe the new work actually done that day.
- This schedule does not publish the website. Public deployment remains paused.

The checklist is a snapshot of upload candidates. Add newly created source files to the plan
as development continues. Its ordering groups files for review; it does not make each intermediate
commit a complete application.
