import { resolveCoverSrc } from "@/components/blocks/course/cover.utils";

export type EntityCardKind =
	| "course"
	| "deck"
	| "schoolBook"
	| "generalBook"
	| "quiz"
	| "university"
	| "school"
	| "liveClass";

/**
 * Resolves a cover photograph for a catalog card.
 *
 * Covers come from the database only. When the row has no usable image the
 * card renders the neutral placeholder of `CoverFillImage` instead of a
 * bundled stock photograph.
 */
export function resolveEntityCardImage({
	customSrc,
}: {
	customSrc?: string | null;
	text?: string | null;
	kind?: EntityCardKind;
	seed?: string;
}): string {
	return resolveCoverSrc(customSrc) ?? "";
}
