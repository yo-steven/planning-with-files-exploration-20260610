import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import type { PlanStatus } from "./plan.ts";

export interface AttestationCheck {
	enabled: boolean;
	tampered: boolean;
	expected?: string;
	actual?: string;
	attestationPath?: string;
}

function normalizeHash(value: string): string | undefined {
	const hash = value.trim().toLowerCase();
	if (!/^[a-f0-9]{64}$/.test(hash)) return undefined;
	return hash;
}

function sha256File(path: string): string | undefined {
	try {
		const content = readFileSync(path);
		return createHash("sha256").update(content).digest("hex");
	} catch {
		return undefined;
	}
}

function getCacheDir(): string {
	const tmpdir = process.env.TMPDIR || process.env.TMP || process.env.TEMP || "/tmp";
	return join(tmpdir, "pwf-sha");
}

function cacheKey(filePath: string): string {
	// Replace non-alphanumeric characters to create a safe filename
	return filePath.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function cachedSha256File(filePath: string): string | undefined {
	const cacheDir = getCacheDir();
	const key = cacheKey(filePath);
	const cacheFile = join(cacheDir, key);

	let mtime: number | undefined;
	try {
		mtime = statSync(filePath).mtimeMs;
	} catch {
		return sha256File(filePath); // cannot stat, fallback to direct
	}

	if (existsSync(cacheFile)) {
		try {
			const cached = JSON.parse(readFileSync(cacheFile, "utf-8"));
			if (cached.mtime === mtime && typeof cached.hash === "string" && /^[a-f0-9]{64}$/.test(cached.hash)) {
				return cached.hash;
			}
		} catch {
			// invalid cache, ignore
		}
	}

	const hash = sha256File(filePath);
	if (hash !== undefined) {
		try {
			mkdirSync(cacheDir, { recursive: true });
			writeFileSync(cacheFile, JSON.stringify({ mtime, hash }), "utf-8");
		} catch {
			// cache write failure is non-fatal
		}
	}
	return hash;
}

export function checkPlanAttestation(status: PlanStatus): AttestationCheck {
	if (!status.exists || !status.planPath) {
		return { enabled: false, tampered: false };
	}

	const attestationPath = status.attestationCandidates.find((candidate) => existsSync(candidate));
	if (!attestationPath) {
		return { enabled: false, tampered: false };
	}

	const expected = normalizeHash(readFileSync(attestationPath, "utf-8"));
	if (!expected) {
		return { enabled: true, tampered: true, attestationPath };
	}

	const actual = cachedSha256File(status.planPath);
	if (!actual) {
		return { enabled: true, tampered: true, expected, attestationPath };
	}

	return {
		enabled: true,
		tampered: actual !== expected,
		expected,
		actual,
		attestationPath,
	};
}
