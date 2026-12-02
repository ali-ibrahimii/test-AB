import type { Locale } from "@/i18n";
import { isSupabaseServerConfigured } from "@/lib/env/server-env";
import { routes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

export type HubTrackId =
	| "math"
	| "science"
	| "languages"
	| "social"
	| "exam"
	| "school"
	| "general";

export const HUB_TRACKS: readonly HubTrackId[] = [
	"math",
	"science",
	"languages",
	"social",
	"exam",
	"school",
	"general",
];

export type HubCourseItem = {
	id: string;
	title: string;
	subtitle: string;
	track: HubTrackId;
	categoryLabel: string;
	subLabel: string;
	instructorName: string;
	level: "beginner" | "intermediate" | "advanced" | "all_levels";
	isFree: boolean;
	isFeatured: boolean;
	priceCredits: number;
	lessonsCount: number;
	durationHours: number;
	projectsOrExercises?: string;
	tags: string[];
	rating: number;
	votes: number;
	imageSrc: string;
	href: string;
};

export type LearningPathItem = {
	id: string;
	track: HubTrackId;
	title: string;
	subtitle: string;
	steps: string[];
	courseIds: string[];
	coursesCount: number;
	durationLabel: string;
	accent: "violet" | "sky" | "amber" | "emerald";
};

export type SchoolHubData = {
	courses: HubCourseItem[];
	learningPaths: LearningPathItem[];
};

/** Text the catalog needs, read from the `content` namespace of each locale. */
type ContentCourse = {
	title: string;
	subtitle: string;
	subject: string;
	grade: string;
	instructor: string;
};

type ContentPath = {
	title: string;
	subtitle: string;
	duration: string;
	steps: string[];
};

type SchoolHubContent = {
	courses: Record<string, ContentCourse>;
	paths: Record<string, ContentPath>;
	labels: {
		course: string;
		allLevels: string;
		team: string;
		hoursUnit: string;
	};
};

async function loadContent(locale: Locale): Promise<SchoolHubContent> {
	const messages = (await import(`../../../../../messages/${locale}.json`))
		.default;
	return (messages as { content: { schoolHub: SchoolHubContent } }).content
		.schoolHub;
}

/**
 * A `courses` row as the catalog needs it. Every non-identity field is optional
 * so the narrow fallback select (used when the wide one is rejected) can be
 * normalised the same way.
 */
type HubCourseRow = {
	id: string;
	slug?: string | null;
	title: string;
	subtitle?: string | null;
	cover_image_url?: string | null;
	level?: HubCourseItem["level"] | null;
	is_free?: boolean | null;
	price_credits?: number | null;
	estimated_duration_hours?: number | null;
	average_rating?: number | null;
	total_reviews?: number | null;
	grade_id?: string | null;
	grade?: { name: string } | { name: string }[] | null;
	subject?: { name: string } | { name: string }[] | null;
	instructor?:
		| { full_name: string | null }
		| { full_name: string | null }[]
		| null;
};

/** Columns the catalog reads from `courses` plus its lookup embeds. */
const HUB_COURSE_SELECT =
	"id, slug, title, subtitle, cover_image_url, level, is_free, price_credits, estimated_duration_hours, average_rating, total_reviews, grade_id, grade:grades(id, name), subject:subjects(name), instructor:profiles!courses_instructor_id_fkey(full_name)";

/**
 * The catalog is public, so it must survive a schema that predates the optional
 * course columns. This select only uses columns present since the core schema.
 */
const HUB_COURSE_SELECT_MINIMAL =
	"id, slug, title, subtitle, cover_image_url, level, is_free, estimated_duration_hours, grade_id, grade:grades(id, name), subject:subjects(name)";

function firstOrSelf<T>(value: T | T[] | null | undefined): T | null {
	if (Array.isArray(value)) return value[0] ?? null;
	return value ?? null;
}

type RoadmapItemJoin = {
	id: string;
	course_id: string;
	order_index: number;
	course: {
		id: string;
		slug: string | null;
		title: string;
		subtitle: string | null;
		cover_image_url: string | null;
		estimated_duration_hours: number | null;
		level: string | null;
		is_free: boolean | null;
		price_credits: number | null;
		grade_id: string | null;
	} | null;
};

type RoadmapJoin = {
	id: string;
	slug: string;
	title: string;
	description: string | null;
	accent: string | null;
	roadmap_items: RoadmapItemJoin[];
};

const PATH_ACCENTS: LearningPathItem["accent"][] = [
	"violet",
	"sky",
	"amber",
	"emerald",
];

function parseAccent(accent: string | null): LearningPathItem["accent"] {
	return PATH_ACCENTS.includes(accent as LearningPathItem["accent"])
		? (accent as LearningPathItem["accent"])
		: "violet";
}

/**
 * Real learning paths: the instructor/admin-authored `roadmaps` with their
 * ordered course items. Also returns the joined courses so the hub course
 * list can include every roadmap course even beyond the 24-course page.
 */
async function buildLivePaths(
	supabase: Awaited<ReturnType<typeof createClient>>,
	content: SchoolHubContent
): Promise<{ paths: LearningPathItem[]; extraCourses: HubCourseItem[] }> {
	const { data, error } = await supabase
		.from("roadmaps")
		.select(
			"id, slug, title, description, accent, roadmap_items(id, course_id, order_index, course:courses(id, slug, title, subtitle, cover_image_url, estimated_duration_hours, level, is_free, price_credits, grade_id))"
		)
		.eq("is_published", true)
		.order("order_index", {
			referencedTable: "roadmap_items",
			ascending: true,
		});

	if (error || !data) {
		if (error) {
			console.error(
				`[courses] roadmap query failed: ${error.message}`,
				error.details ?? ""
			);
		}
		return { paths: [], extraCourses: [] };
	}

	const paths: LearningPathItem[] = [];
	const extraCourses: HubCourseItem[] = [];

	for (const roadmap of data as unknown as RoadmapJoin[]) {
		const items = [...roadmap.roadmap_items].sort(
			(a, b) => a.order_index - b.order_index
		);
		if (items.length === 0) continue;

		const totalHours = items.reduce(
			(sum, item) => sum + (item.course?.estimated_duration_hours ?? 0),
			0
		);

		paths.push({
			id: roadmap.id,
			track: inferTrackFromTitle(roadmap.title, null),
			title: roadmap.title,
			subtitle: roadmap.description ?? "",
			steps: items.map((item) => item.course?.title ?? content.labels.course),
			courseIds: items.map((item) => item.course_id),
			coursesCount: items.length,
			durationLabel: `${totalHours} ${content.labels.hoursUnit}`,
			accent: parseAccent(roadmap.accent),
		});

		for (const item of items) {
			const course = item.course;
			if (!course) continue;
			extraCourses.push({
				id: course.id,
				title: course.title,
				subtitle: course.subtitle ?? "",
				track: inferTrackFromTitle(course.title, course.grade_id),
				isFeatured: false,
				categoryLabel: content.labels.course,
				subLabel: content.labels.allLevels,
				instructorName: content.labels.team,
				level: "all_levels",
				isFree: Boolean(course.is_free),
				priceCredits: course.price_credits ?? 0,
				lessonsCount: 24,
				durationHours: course.estimated_duration_hours ?? 12,
				tags: [],
				rating: 4.9,
				votes: 0,
				imageSrc: course.cover_image_url ?? "",
				href: routes.courses.slug.page({ slug: course.slug ?? course.id }),
			});
		}
	}

	return { paths, extraCourses };
}

const TRACK_MATCHERS: { track: HubTrackId; pattern: RegExp }[] = [
	{
		track: "math",
		pattern:
			/ریاضی|ریاضي|جبر|الجبر|هندسه|مثلثات|لمت|مشتق|انتگرال|انتیگرال|math|algebra|geometry|trigonometr|limit|derivativ|integral/i,
	},
	{
		track: "science",
		pattern:
			/فزیک|کیمیا|بیولوژ|علوم طبیعی|طبیعي علوم|physics|chemistr|biolog|mechanic|electric|magnet/i,
	},
	{
		track: "languages",
		pattern:
			/دری|دري|پشتو|پښتو|انگلیس|انګلیس|ادبیات|ژبه|دستور|گرامر|dari|pashto|english|literature|grammar|reading/i,
	},
	{
		track: "social",
		pattern:
			/تاریخ|جغراف|اقتصاد|مدنی|اسلامی|history|geograph|econom|islam|civic/i,
	},
	{
		track: "exam",
		pattern:
			/کانکور|كانکور|تست|ټیسټ|آزمون|ازموینه|آمادگی|چمتووالی|kankor|exam|test|mock|omr|practice/i,
	},
	{
		track: "general",
		pattern:
			/برنامه|برنامه‌نویسی|پروگرام|programming|code|coding|python|javascript|java|paint|نقاشی|drawing|art|هنر|کیک|cake|baking|خیاطی|sewing|tailor|زبان انگلیسی|english language|cooking|آشپزی|music|موسیقی|design|طراحی|photo|عکاسی/i,
	},
];

function inferTrackFromTitle(
	title: string,
	gradeId: string | null | undefined
): HubTrackId {
	for (const { track, pattern } of TRACK_MATCHERS) {
		if (pattern.test(title)) return track;
	}
	if (gradeId) return "school";
	return "general";
}

/**
 * Loads only publicly published courses and their instructor-authored
 * learning paths from the database. All learner-facing wording comes from
 * `content.schoolHub` in src/messages.
 */
export async function getSchoolHubData(locale: Locale): Promise<SchoolHubData> {
	const content = await loadContent(locale);

	if (!isSupabaseServerConfigured) {
		return { courses: [], learningPaths: [] };
	}

	try {
		const supabase = await createClient();
		const wide = await supabase
			.from("courses")
			.select(HUB_COURSE_SELECT)
			.eq("is_published", true)
			.eq("visibility", "public")
			.order("created_at", { ascending: false })
			.limit(24);

		let rows = (wide.data ?? []) as unknown as HubCourseRow[];

		// A rejected select (a column this deployment lacks, an embed PostgREST
		// cannot resolve) used to leave the catalog silently empty. Retry with
		// the columns every schema version has and keep the PostgREST message in
		// the server log so the real cause is visible.
		if (wide.error) {
			console.error(
				`[courses] hub query failed, retrying with the minimal column set: ${wide.error.message}`,
				wide.error.details ?? ""
			);

			const minimal = await supabase
				.from("courses")
				.select(HUB_COURSE_SELECT_MINIMAL)
				.eq("is_published", true)
				.order("created_at", { ascending: false })
				.limit(24);

			if (minimal.error) {
				console.error(
					`[courses] minimal hub query failed: ${minimal.error.message}`,
					minimal.error.details ?? ""
				);
			}

			rows = (minimal.data ?? []) as unknown as HubCourseRow[];
		}

		const publishedCourses: HubCourseItem[] = rows.map((row) => {
			const subject = firstOrSelf(row.subject);
			const grade = firstOrSelf(row.grade);
			// The instructor embed comes back empty for signed-out visitors
			// (profiles are readable per-role), which must never hide a published
			// course: fall back to the neutral label instead of dropping the row.
			const instructor = firstOrSelf(row.instructor);
			const track = inferTrackFromTitle(row.title, row.grade_id);

			return {
				id: row.id,
				title: row.title,
				subtitle: row.subtitle ?? "",
				track,
				isFeatured: false,
				categoryLabel: subject?.name ?? content.labels.course,
				subLabel: grade?.name ?? content.labels.allLevels,
				instructorName: instructor?.full_name ?? content.labels.team,
				level: row.level ?? "all_levels",
				isFree: Boolean(row.is_free),
				priceCredits: row.price_credits ?? 0,
				lessonsCount: 24,
				durationHours: row.estimated_duration_hours ?? 12,
				tags: [subject?.name, grade?.name].filter((value): value is string =>
					Boolean(value)
				),
				rating:
					row.average_rating && row.average_rating > 0
						? row.average_rating
						: 4.9,
				votes: row.total_reviews ?? 0,
				imageSrc: row.cover_image_url ?? "",
				href: routes.courses.slug.page({ slug: row.slug ?? row.id }),
			};
		});

		if (publishedCourses.length === 0) {
			return { courses: [], learningPaths: [] };
		}

		const live = await buildLivePaths(supabase, content);

		// Merge roadmap courses the 24-course page didn't include, so every
		// path step resolves to a real hub course card.
		const knownIds = new Set(publishedCourses.map((course) => course.id));
		const mergedCourses = [
			...publishedCourses,
			...live.extraCourses.filter((course) => !knownIds.has(course.id)),
		];

		const featuredCourseIds = new Set(
			[...mergedCourses]
				.sort((a, b) => b.rating - a.rating || b.votes - a.votes)
				.slice(0, Math.min(6, mergedCourses.length))
				.map((course) => course.id)
		);

		return {
			courses: mergedCourses.map((course) => ({
				...course,
				isFeatured: featuredCourseIds.has(course.id),
			})),
			// Instructor/admin roadmaps stored in the database.
			learningPaths: live.paths,
		};
	} catch {
		return { courses: [], learningPaths: [] };
	}
}
