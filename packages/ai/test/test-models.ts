// Resolves test models from the generated catalog at runtime, so tests do not name ids that a catalog refresh may drop.

import { type BuiltinProvider, getBuiltinModels } from "../src/providers/all.ts";
import type { Api, Model } from "../src/types.ts";

export interface TestModelRequirements {
	/** Model id tried first. Used when it exists in the catalog, so behaviour is unchanged while the id lives. */
	preferredId?: string;
	/** Used when the preferred id is gone: restricts candidates to ids matching this pattern (same model family). */
	fallbackIdPattern?: RegExp;
	reasoning?: boolean;
	vision?: boolean;
}

// Provider-specific constants: the one place that names catalog ids. Each is only a preference;
// testModel falls back to a capable model of the same provider when the id leaves the catalog.
export const ANTHROPIC_TEST_MODEL_ID = "claude-sonnet-4-5";
export const GOOGLE_VERTEX_TEST_MODEL_ID = "gemini-2.5-flash";
export const ANT_LING_TEST_MODEL_ID = "Ling-3.1-flash";
/** Matches the "flash" tier of the Ant Ling catalog across versions. */
export const ANT_LING_FLASH_ID_PATTERN = /^Ling-.*-flash$/;
export const OPENROUTER_GEMINI_TEST_MODEL_ID = "google/gemini-2.5-flash";

/** Returns a catalog model of `provider`: the preferred id if present, else the most capable match; throws if none. */
export function testModel<TApi extends Api = Api>(
	provider: BuiltinProvider,
	requirements: TestModelRequirements = {},
): Model<TApi> {
	const models = getBuiltinModels(provider) as Model<Api>[];
	const preferred = requirements.preferredId ? models.find((m) => m.id === requirements.preferredId) : undefined;
	// The caller names the api its provider uses; the catalog cannot express that per runtime lookup.
	if (preferred) return preferred as Model<TApi>;
	const matching = models.filter(
		(m) =>
			(!requirements.fallbackIdPattern || requirements.fallbackIdPattern.test(m.id)) &&
			(!requirements.reasoning || m.reasoning) &&
			(!requirements.vision || m.input.includes("image")),
	);
	// Most capable first: larger context, then lexicographically last id (newer versions sort later).
	const ranked = [...matching].sort((a, b) => b.contextWindow - a.contextWindow || b.id.localeCompare(a.id));
	const model = ranked[0];
	if (!model) {
		throw new Error(
			`No catalog model for provider "${provider}" matches ${JSON.stringify(requirements)}. Run \`npm run hydrate:model-data\`.`,
		);
	}
	return model as Model<TApi>;
}

/** Returns an Anthropic model, preferring Claude Sonnet 4.5. */
export function anthropicTestModel(): Model<"anthropic-messages"> {
	return testModel<"anthropic-messages">("anthropic", { preferredId: ANTHROPIC_TEST_MODEL_ID });
}

/** Returns the catalog model with this exact id, or undefined when a refresh dropped it (for tests that assert one model's metadata and skip otherwise). */
export function findCatalogModel(provider: BuiltinProvider, id: string): Model<Api> | undefined {
	return (getBuiltinModels(provider) as Model<Api>[]).find((m) => m.id === id);
}

/** Returns every catalog model of `provider` whose id matches `pattern`. */
export function findCatalogModels(provider: BuiltinProvider, pattern: RegExp): Model<Api>[] {
	return (getBuiltinModels(provider) as Model<Api>[]).filter((m) => pattern.test(m.id));
}
