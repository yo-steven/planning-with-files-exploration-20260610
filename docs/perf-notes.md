# Performance Notes

## SHA-256 Attestation Cache

The attestation hook (`.pi/skills/planning-with-files/extensions/planning-with-files/attestation.ts`) caches SHA-256 hash results to avoid recomputing the same file hash on every call.

### Cache Location

The cache is stored in `${TMPDIR:-/tmp}/pwf-sha/` as JSON files keyed by the plan file path. Each entry contains the file's modification time (mtime) and the computed hash.

### Behavior

- On first access, the hook computes the SHA-256 hash of the plan file (e.g., `task_plan.md`) and writes it to the cache along with the file's mtime.
- On subsequent accesses, if the cached mtime matches the current mtime, the cached hash is returned; otherwise, the hash is recomputed and the cache updated.
- Cache misses fall back to a fresh `sha256sum` computation.

### Container and CI Considerations

- The cache is per-system and transient by design. Containers and CI environments with non-persistent `/tmp` will lose the cache between restarts. This is harmless (cache miss falls back to fresh computation), but the speedup benefit is lost.
- To persist the cache across container restarts, mount a persistent volume at `${TMPDIR}/pwf-sha/` or set `TMPDIR` to a persistent location.
- The cache directory is created automatically with `mkdirSync`; no manual setup required.
- If the cache directory cannot be written, the hook falls back to direct computation without error.

### Cache Invalidation

The cache is invalidated when the plan file's mtime changes. Touch a plan file to force hash recomputation.
