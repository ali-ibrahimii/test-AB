import { Layers3, MessageCircle, Star } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import CourseDetailClient from "@/app/[locale]/d/(student)/courses/[slug]/course-detail-client";

import { CourseSection, resolveCoverSrc } from "@/components/blocks/course";
import { PublicDeckCard } from "@/components/blocks/decks/public-deck-card";
import { ResourceDiscussionView } from "@/components/blocks/discussions/ResourceDiscussionView";
import { LibraryCard } from "@/components/blocks/libraries/library-card";
import { PublicQuizCard } from "@/components/blocks/quizzes/public-quiz-card";
import { ReviewsSection } from "@/components/blocks/reviews";

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import { buildEntityMetadata } from "@/features/seo";
import { Link } from "@/i18n/navigation";
import { isSupabaseServerConfigured, serverEnv } from "@/lib/env/server-env";
import { routes } from "@/lib/routes";
import { safeJsonLd } from "@/lib/seo/json-ld";
import { createClient } from "@/lib/supabase/server";
import { decodeSlugParam } from "@/lib/utils";
import type { BaseParams } from "@/types/common.types";
import type { CourseDetail } from "@/types/queries.types";

export const revalidate = 86400;

// ============================================================
// METADATA
// ============================================================

export async function generateMetadata({
	params,
}: {
	params: Promise<BaseParams & { slug: string }>;
}) {
	const { slug, locale } = await params;

	// Without a reachable Supabase project there is no course to describe,
	// and the query would otherwise block until the request timeout.
	if (!isSupabaseServerConfigured) return {};

	const supabase = await createClient();

	const { data: course, error } = await supabase
		.from("courses")
		.select(
			"id, slug, title, subtitle, description, seo_title, seo_description, cover_image_url, learning_objectives, prerequisites"
		)
		.eq("slug", decodeSlugParam(slug))
		.eq("is_published", true)
		.single();

	if (!course || error) return {};

	const t = await getTranslations({
		locale,
		namespace: "courses",
	});

	return buildEntityMetadata({
		seoTitle: course.seo_title,
		seoDescription: course.seo_description,
		fallbackTitle: `${course.title} | ${t("title")}`,
		fallbackDescription:
			course.description || course.subtitle || t("description"),
		path: routes.courses.slug.page({
			slug: course.slug ?? course.id,
		}),
		locale,
		coverImage: resolveCoverSrc(course.cover_image_url),
		keywords: course.learning_objectives,
	});
}

// ============================================================
// PAGE
// ============================================================

export default async function CourseDetailPage({
	params,
}: {
	params: Promise<BaseParams & { slug: string }>;
}) {
	const { slug, locale } = await params;

	setRequestLocale(locale);

	// Without a reachable Supabase project there is no course to show, and
	// the query would otherwise block until the request timeout.
	if (!isSupabaseServerConfigured) notFound();

	const supabase = await createClient();

	const { data } = await supabase.auth.getClaims();

	const userId = data?.claims.sub;

	const { data: course, error } = await supabase
		.rpc("get_course_details", {
			p_course_slug: decodeSlugParam(slug),
		})
		.single();

	if (!course || error || !course.is_published) {
		notFound();
	}

	const s = await getTranslations({
		locale,
		namespace: "seo",
	});

	const tCourses = await getTranslations({
		locale,
		namespace: "courses",
	});

	const tDetail = await getTranslations({
		locale,
		namespace: "courses.detail",
	});

	const baseUrl = serverEnv.app.address.replace(/\/$/, "");

	// ========================================================
	// RELATED RESOURCES
	// ========================================================

	const bookId = course.book?.id;
	const subjectId = course.subject?.id;
	const gradeId = course.grade?.id;

	const schoolId = course.school_id;

	const selectedDeckIds = course.related_decks_ids || [];

	const selectedQuizIds = course.related_quizzes_ids || [];

	const selectedBookIds = course.related_libraries_ids || [];

	const [relatedDecksRes, relatedQuizzesRes, relatedBooksRes] =
		await Promise.all([
			supabase.rpc("get_related_decks", {
				p_related_ids: selectedDeckIds,
				p_book_id: bookId || undefined,
				p_subject_id: subjectId || undefined,
				p_grade_id: gradeId || undefined,
				p_school_id: schoolId || undefined,
				p_limit: 3,
			}),

			supabase.rpc("get_related_quizzes", {
				p_related_ids: selectedQuizIds,
				p_book_id: bookId || undefined,
				p_subject_id: subjectId || undefined,
				p_grade_id: gradeId || undefined,
				p_school_id: schoolId || undefined,
				p_limit: 3,
			}),

			supabase.rpc("get_related_libraries", {
				p_related_ids: selectedBookIds,
				p_book_id: bookId || undefined,
				p_subject_id: subjectId || undefined,
				p_grade_id: gradeId || undefined,
				p_school_id: schoolId || undefined,
				p_limit: 3,
			}),
		]);

	const relatedDecks = relatedDecksRes.data || [];
	const relatedQuizzes = relatedQuizzesRes.data || [];
	const relatedBooks = relatedBooksRes.data || [];

	const hasRelatedResources =
		relatedDecks.length > 0 ||
		relatedQuizzes.length > 0 ||
		relatedBooks.length > 0;

	// ========================================================
	// JSON-LD COURSE
	// ========================================================

	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "Course",
		name: course.title,
		description: course.description || course.subtitle || undefined,
		inLanguage: course.language,
		image: resolveCoverSrc(course.cover_image_url) || undefined,
		provider: {
			"@type": "Organization",
			name: "Abzar Kankor",
			url: baseUrl,
		},
		offers: course.is_free
			? {
					"@type": "Offer",
					price: "0",
					priceCurrency: "USD",
				}
			: course.price != null
				? {
						"@type": "Offer",
						price: course.price,
						priceCurrency: course.currency ?? "USD",
					}
				: undefined,
	};

	// ========================================================
	// JSON-LD BREADCRUMB
	// ========================================================

	const breadcrumbJsonLd = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: s("home"),
				item: `${baseUrl}/${locale}`,
			},
			{
				"@type": "ListItem",
				position: 2,
				name: s("courses"),
				item: `${baseUrl}/${locale}/courses`,
			},
			{
				"@type": "ListItem",
				position: 3,
				name: course.title,
				item: `${baseUrl}/${locale}/courses/${course.slug ?? course.id}`,
			},
		],
	};

	// ========================================================
	// FAQ JSON-LD
	// ========================================================

	const faqQuestions = [];

	if (course.prerequisites && course.prerequisites.length > 0) {
		faqQuestions.push({
			"@type": "Question",
			name: s("faqPrerequisites"),
			acceptedAnswer: {
				"@type": "Answer",
				text: course.prerequisites.join(", "),
			},
		});
	}

	if (course.learning_objectives && course.learning_objectives.length > 0) {
		faqQuestions.push({
			"@type": "Question",
			name: s("faqObjectives"),
			acceptedAnswer: {
				"@type": "Answer",
				text: course.learning_objectives.join(", "),
			},
		});
	}

	const faqJsonLd =
		faqQuestions.length > 0
			? {
					"@context": "https://schema.org",
					"@type": "FAQPage",
					mainEntity: faqQuestions,
				}
			: null;

	// ========================================================
	// PAGE CONTENT
	// ========================================================

	return (
		<div className="min-h-screen bg-background text-foreground">
			{/* SEO */}

			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: safeJsonLd(jsonLd),
				}}
			/>

			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: safeJsonLd(breadcrumbJsonLd),
				}}
			/>

			{faqJsonLd && (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: safeJsonLd(faqJsonLd),
					}}
				/>
			)}

			{/* ================================================= */}
			{/* BREADCRUMB */}
			{/* ================================================= */}

			<div className="border-b border-border/60 bg-card/50">
				<div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
					<Breadcrumb>
						<BreadcrumbList className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
							<BreadcrumbItem>
								<BreadcrumbLink asChild>
									<Link
										href={routes.home.page()}
										className="text-muted-foreground transition-colors hover:text-primary"
									>
										{s("home")}
									</Link>
								</BreadcrumbLink>
							</BreadcrumbItem>

							<BreadcrumbSeparator />

							<BreadcrumbItem>
								<BreadcrumbLink asChild>
									<Link
										href={routes.courses.page()}
										className="text-muted-foreground transition-colors hover:text-primary"
									>
										{s("courses")}
									</Link>
								</BreadcrumbLink>
							</BreadcrumbItem>

							<BreadcrumbSeparator />

							<BreadcrumbItem>
								<BreadcrumbPage className="max-w-[220px] truncate font-bold text-primary sm:max-w-md">
									{course.title}
								</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>

					{course.subject && (
						<span className="studio-stamp hidden shrink-0 sm:inline-flex">
							{course.subject.name}
						</span>
					)}
				</div>
			</div>

			{/* ================================================= */}
			{/* MAIN CONTENT */}
			{/* ================================================= */}

			<main className="mx-auto max-w-[1240px] px-4 pb-24 pt-7 sm:px-6 lg:px-8">
				<CourseDetailClient
					courseId={course.id}
					userId={userId}
					course={course as CourseDetail}
				>
					{/* ================================================= */}
					{/* REVIEWS */}
					{/* ================================================= */}

					<CourseSection
						icon={Star}
						title={tDetail("reviews")}
						description={course.title}
						action={
							course.average_rating > 0 ? (
								<span className="studio-chip">
									<Star className="size-3 fill-current" aria-hidden="true" />
									{course.average_rating.toFixed(1)}
								</span>
							) : undefined
						}
					>
						<div className="soft-card p-5 sm:p-7">
							<ReviewsSection
								target={{
									type: "course",
									id: course.id,
								}}
								averageRating={course.average_rating}
								totalReviews={course.total_reviews}
								userId={userId}
								canReview={!!course.enrollment}
							/>
						</div>
					</CourseSection>

					{/* ================================================= */}
					{/* DISCUSSIONS (visitors only — students get them in the tabs) */}
					{/* ================================================= */}

					{!course.enrollment && (
						<CourseSection
							icon={MessageCircle}
							title={tCourses("discussions")}
							description={course.title}
						>
							<div className="soft-card p-4 sm:p-6">
								<ResourceDiscussionView
									resource_type="course"
									resource_id={course.id}
									publicView={true}
								/>
							</div>
						</CourseSection>
					)}

					{/* ================================================= */}
					{/* RELATED RESOURCES */}
					{/* ================================================= */}

					{hasRelatedResources && (
						<CourseSection
							icon={Layers3}
							title={s("relatedResources")}
							description={course.title}
							action={
								<span className="studio-chip">
									{relatedDecks.length +
										relatedQuizzes.length +
										relatedBooks.length}
								</span>
							}
						>
							<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
								{relatedDecks.map((deck) => (
									<PublicDeckCard key={deck.id} deck={deck} />
								))}

								{relatedQuizzes.map((quiz) => (
									<PublicQuizCard key={quiz.id} quiz={quiz} />
								))}

								{relatedBooks.map((book) => (
									<LibraryCard key={book.id} book={book as any} />
								))}
							</div>
						</CourseSection>
					)}
				</CourseDetailClient>
			</main>
		</div>
	);
}
