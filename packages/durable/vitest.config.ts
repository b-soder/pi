import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { configDefaults, defineConfig } from "vitest/config";

const coverage = process.env.PI_COVERAGE_DIR
	? {
			enabled: true,
			provider: "v8" as const,
			include: ["src/**/*.ts"],
			reporter: ["json"],
			reportsDirectory: resolve(process.env.PI_COVERAGE_DIR, "vitest-durable"),
		}
	: {};

const durableSrcIndex = fileURLToPath(new URL("./src/index.ts", import.meta.url));
const durableSrcTesting = fileURLToPath(new URL("./src/testing/index.ts", import.meta.url));

export default defineConfig({
	test: {
		environment: "node",
		// The hang guard of a case and of a hook, as the node:test suites' (--test-timeout=120000): no case races the
		// machine's speed with a deadline of its own (ERNDL-1412: vitest's 5 s default failed code-mode restart cases in
		// the gates with nothing wrong).
		testTimeout: 120_000,
		hookTimeout: 120_000,
		// Run in workerd by their own config: `npm run test:workers`.
		exclude: [...configDefaults.exclude, "test-workers/**"],
		// The second prints the waits a failed case was stuck in.
		setupFiles: ["./test/setup-document-retention.ts", "./test/pending-setup.ts"],
		coverage,
	},
	resolve: {
		conditions: ["source"],
		alias: [
			{ find: /^@earendil-works\/pi-durable$/, replacement: durableSrcIndex },
			{ find: /^@earendil-works\/pi-durable\/testing$/, replacement: durableSrcTesting },
		],
	},
	ssr: { resolve: { conditions: ["source"] } },
});
