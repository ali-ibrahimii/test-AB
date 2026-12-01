import type { CourseMeta } from "@/components/blocks/course/course-card";
import type { PublicDeck } from "@/components/blocks/decks/public-deck-card";
import type { LibraryBook } from "@/components/blocks/libraries/types";
import { BOOK_SELECT } from "@/components/blocks/libraries/types";
import type { PublicQuiz } from "@/components/blocks/quizzes/types";
import { serializeQuery } from "@/hooks/filter/filter.utils";
import type { Locale } from "@/i18n";
import { isSupabaseServerConfigured } from "@/lib/env/server-env";
import { routes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import type { PartnerInstitution } from "./partner-institutions-section";

export const GENERAL_BOOKS_CATEGORY_ID = "9e062cba-47c7-4491-a51b-a894348103e8";
const STUDIES_CATEGORY_ID = "48838524-7374-4331-8903-2cd954055d4b";
const FIELDS_CATEGORY_ID = "3fa6e782-7102-4823-8ae9-d31d1599f02d";

export type CardEntry<T> = {
	item: T;
	href: string;
};

export type HomeCatalogData = {
	courses: CardEntry<CourseMeta>[];
	schoolBooks: CardEntry<
		LibraryBook & {
			cover_image_url?: string | null;
			rating?: number;
			rating_count?: number;
		}
	>[];
	generalBooks: CardEntry<
		LibraryBook & {
			cover_image_url?: string | null;
			rating?: number;
			rating_count?: number;
		}
	>[];
	decks: CardEntry<PublicDeck>[];
	kankorForms: CardEntry<
		PublicQuiz & {
			cover_image_url?: string | null;
			exam_zone?: string;
			rating?: number;
			rating_count?: number;
		}
	>[];
	partners: PartnerInstitution[];
	generalBooksMoreHref: string;
};

const NOW_ISO = "2026-01-15T08:00:00.000Z";

function localizedText(
	locale: Locale,
	values: { fa: string; ps: string; en: string }
): string {
	return values[locale] ?? values.fa;
}

export function buildGeneralBooksHref(): string {
	return routes.libraries.page({
		filters: new URLSearchParams(
			serializeQuery<"libraries">({
				filters: [
					{
						field: "category_id",
						operator: "eq",
						value: GENERAL_BOOKS_CATEGORY_ID,
					},
				],
			})
		).toString(),
	});
}

/**
 * Loads the categorized Home page shelves from Supabase in parallel.
 *
 * Every shelf is database-driven: when Supabase is not configured, or a
 * request fails, the shelves render empty instead of sample content.
 */
export async function getHomeCatalogData(
	locale: Locale
): Promise<HomeCatalogData> {
	const generalBooksMoreHref = buildGeneralBooksHref();

	if (!isSupabaseServerConfigured) {
		return {
			courses: [],
			schoolBooks: [],
			generalBooks: [],
			decks: [],
			kankorForms: [],
			partners: [],
			generalBooksMoreHref,
		};
	}

	try {
		const supabase = await createClient();

		const [
			coursesRes,
			schoolBooksRes,
			generalBooksRes,
			decksRes,
			quizzesRes,
			schoolsRes,
			universitiesRes,
		] = await Promise.all([
			supabase
				.from("courses")
				.select(
					"*, subject:subjects(name), grade:grades(id, name), instructor:profiles!courses_instructor_id_fkey(full_name, avatar_url)"
				)
				.eq("is_published", true)
				.eq("visibility", "public")
				.order("created_at", { ascending: false })
				.limit(8),
			supabase
				.from("libraries")
				.select(BOOK_SELECT)
				.not("grade_id", "is", null)
				.order("created_at", { ascending: false })
				.limit(8),
			supabase
				.from("libraries")
				.select(BOOK_SELECT)
				.in("category_id", [
					GENERAL_BOOKS_CATEGORY_ID,
					STUDIES_CATEGORY_ID,
					FIELDS_CATEGORY_ID,
				])
				.order("created_at", { ascending: false })
				.limit(8),
			supabase
				.from("decks")
				.select("id, slug, name, description, is_free, cover_image_url")
				.eq("visibility", "public")
				.order("created_at", { ascending: false })
				.limit(8),
			supabase
				.from("quizzes")
				.select(
					"id, slug, title, description, instructions, time_limit_minutes, passing_score_percentage, max_attempts, created_at, cover_image_url"
				)
				.eq("visibility", "public")
				.order("created_at", { ascending: false })
				.limit(8),
			supabase
				.from("schools")
				.select("id, name, address, cover_image_url, logo_url, provinces(name)")
				.eq("status", "active")
				.order("created_at", { ascending: false })
				.limit(8),
			supabase
				.from("universities")
				.select("id, name, cover_image_url, provinces(name)")
				.order("name", { ascending: true })
				.limit(8),
		]);

		const courses = (coursesRes.data ?? []).map((row) => ({
			item: {
				...row,
				average_rating: row.average_rating ?? 0,
				subject: Array.isArray(row.subject)
					? (row.subject[0] ?? null)
					: row.subject,
				grade: Array.isArray(row.grade) ? (row.grade[0] ?? null) : row.grade,
				instructor: Array.isArray(row.instructor)
					? (row.instructor[0] ?? null)
					: row.instructor,
			},
			href: routes.courses.slug.page({ slug: row.slug ?? row.id }),
		}));

		const schoolBooks = (
			(schoolBooksRes.data as unknown as LibraryBook[] | null) ?? []
		).map((book) => ({
			item: book,
			href: routes.libraries.slug.page({ slug: book.slug ?? book.id }),
		}));

		const generalBooks = (
			(generalBooksRes.data as unknown as LibraryBook[] | null) ?? []
		).map((book) => ({
			item: book,
			href: routes.libraries.slug.page({ slug: book.slug ?? book.id }),
		}));

		const decks = (decksRes.data ?? []).map((deck) => ({
			item: deck,
			href: routes.decks.slug.page({ slug: deck.slug ?? deck.id }),
		}));

		const kankorForms = (quizzesRes.data ?? []).map((quiz) => ({
			item: quiz,
			href: routes.quizzes.slug.page({ slug: quiz.slug ?? quiz.id }),
		}));

		const liveSchools: PartnerInstitution[] = (schoolsRes.data ?? []).map(
			(school) => {
				const provinceRel = Array.isArray(school.provinces)
					? school.provinces[0]
					: school.provinces;
				return {
					id: school.id,
					name:
						school.name ??
						localizedText(locale, {
							fa: "مکتب همکار",
							ps: "همکار ښوونځی",
							en: "Partner School",
						}),
					kind: "school",
					province:
						provinceRel?.name ??
						localizedText(locale, {
							fa: "افغانستان",
							ps: "افغانستان",
							en: "Afghanistan",
						}),
					summary:
						school.address ??
						localizedText(locale, {
							fa: "مکتب همکار فعال در پلتفرم آموزشی ابزار کانکور.",
							ps: "د ابزار کانکور همکاره ښوونځی.",
							en: "Active partner school on the Abzar Kankor learning platform.",
						}),
					collaborationTag: localizedText(locale, {
						fa: "مکتب همکار",
						ps: "همکار ښوونځی",
						en: "Partner School",
					}),
					studentsLabel: localizedText(locale, {
						fa: "عضو رسمی",
						ps: "رسمي غړی",
						en: "Verified School",
					}),
					// Covers live in Cloudflare R2 (`schools/{id}/…`); without one
					// the card shows its neutral placeholder.
					imageSrc: school.cover_image_url ?? "",
					href: `/schools/${school.id}`,
				};
			}
		);

		const liveUniversities: PartnerInstitution[] = (
			universitiesRes.data ?? []
		).map((university) => {
			const provinceRel = Array.isArray(university.provinces)
				? university.provinces[0]
				: university.provinces;
			return {
				id: university.id,
				name: university.name,
				kind: "university" as const,
				province:
					provinceRel?.name ??
					localizedText(locale, {
						fa: "افغانستان",
						ps: "افغانستان",
						en: "Afghanistan",
					}),
				summary: localizedText(locale, {
					fa: "پوهنتون همکار در پلتفرم آموزشی ابزار کانکور.",
					ps: "د ابزار کانکور همکار پوهنتون.",
					en: "Partner university on the Abzar Kankor learning platform.",
				}),
				collaborationTag: localizedText(locale, {
					fa: "پوهنتون همکار",
					ps: "همکار پوهنتون",
					en: "Partner University",
				}),
				studentsLabel: localizedText(locale, {
					fa: "عضو رسمی",
					ps: "رسمي غړی",
					en: "Verified University",
				}),
				imageSrc: university.cover_image_url ?? "",
				href: routes.search.page({ q: university.name }),
			};
		});

		return {
			courses,
			schoolBooks,
			generalBooks,
			decks,
			kankorForms,
			// Universities first, then schools — all read from the database.
			partners: [...liveUniversities, ...liveSchools],
			generalBooksMoreHref,
		};
	} catch {
		return {
			courses: [],
			schoolBooks: [],
			generalBooks: [],
			decks: [],
			kankorForms: [],
			partners: [],
			generalBooksMoreHref,
		};
	}
}
