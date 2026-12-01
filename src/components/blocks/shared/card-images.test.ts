import { describe, expect, it } from "vitest";
import { resolveEntityCardImage } from "./card-images";

describe("resolveEntityCardImage", () => {
	it("preserves valid relative and remote cover URLs from the database", () => {
		expect(
			resolveEntityCardImage({
				customSrc: "/images/custom-cover.jpg",
				kind: "course",
			})
		).toBe("/images/custom-cover.jpg");

		expect(
			resolveEntityCardImage({
				customSrc: "https://storage.googleapis.com/bucket/course.png",
				kind: "course",
			})
		).toBe("https://storage.googleapis.com/bucket/course.png");
	});

	it("keeps covers from hosts outside the next/image allowlist", () => {
		expect(
			resolveEntityCardImage({
				customSrc: "https://placehold.co/600x400",
				text: "فزیک صنف دوازدهم",
				kind: "course",
			})
		).toBe("https://placehold.co/600x400");
	});

	it("returns no src when the row has no usable cover", () => {
		expect(
			resolveEntityCardImage({
				customSrc: null,
				text: "ریاضی صنف دوازدهم",
				kind: "course",
			})
		).toBe("");

		expect(resolveEntityCardImage({ customSrc: "   " })).toBe("");
		expect(resolveEntityCardImage({ customSrc: "not-a-valid-path" })).toBe("");
	});
});
