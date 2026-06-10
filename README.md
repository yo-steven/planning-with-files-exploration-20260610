# planning-with-files-exploration-20260610

This repo is a learning experiment by Steven Li based on [OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files).

It is not affiliated with the original project. It records one day's experiment with the codebase.

## What's different from upstream

- `.pi/skills/planning-with-files/extensions/planning-with-files/attestation.ts` — added `cachedSha256File()`: on first call, computes SHA-256 of the plan file and writes `{ mtime, hash }` to a JSON file under `${TMPDIR:-/tmp}/pwf-sha/`. On subsequent calls, returns cached hash if mtime matches. Falls back to direct compute if cache write fails. (1 file, +42 lines)
- `docs/perf-notes.md` — documents cache location, keying, container/CI behavior, invalidation, and manual clear command. (~40 lines)
- `tests/test_sha_cache.py` — Python test that creates a temporary plan file and a Node.js test script, but does **not** execute it. (stub only)

## Status

This repo is not maintained. Issues filed here will not be addressed. If you want the maintained version of the project, use [the upstream repo](https://github.com/OthmanAdi/planning-with-files).

If something here is useful, port it upstream yourself or open an issue on the upstream repo with a link to this work.

The original project workflow files are stored in `UPSTREAM_WORKFLOWS_DISABLED/` for reference. They are not active in this snapshot.

## License

The original LICENSE file is preserved verbatim in this repository.

## Upstream attribution

Original project: OthmanAdi/planning-with-files
Upstream commit at fork time: 5f37e662b0f84a3f70dfc684f01755596d8715ef
