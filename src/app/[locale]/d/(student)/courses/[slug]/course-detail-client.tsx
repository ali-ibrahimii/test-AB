"use client";

import {
	ArrowLeft,
	ArrowUpRight,
	BookOpen,
	GraduationCap,
	Layers3,
	ListChecks,
	MessageSquareText,
	UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as React from "react";
import { toast } from "sonner";

import { BookmarkButton } from "@/components/blocks/bookmarks";
import {
	CourseCtaCard,
	CourseInfo,
	CourseModuleList,
	CourseSection,
} from "@/components/blocks/course";
import {
	type AppliedDiscount,
	DiscountCodeField,
} from "@/components/blocks/discounts";
import { ResourceDiscussionView } from "@/components/blocks/discussions/ResourceDiscussionView";
import { Button } from "@/components/ui/button";
import { MDXView } from "@/components/widgets/markdown-view";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth.provider";
import type { CourseDetail } from "@/types/queries.types";

interface CourseDetailClientProps {
	courseId: string;
	userId: string | undefined;
	course: CourseDetail;
	/** Extra sections rendered after the curriculum (reviews, discussions…). */
	children?: React.ReactNode;
}

/* -------------------------------------------------------------------------- */
/*                               Course Links                                 */
/* -------------------------------------------------------------------------- */

interface CourseLinksProps {
	instructorSlug?: string | null;
	schoolId?: string | null;
	instructorLabel: string;
	schoolLabel: string;
}

function CourseLinks({
	instructorSlug,
	schoolId,
	instructorLabel,
	schoolLabel,
}: CourseLinksProps) {
	if (!instructorSlug && !schoolId) return null;

	const linkClass =
		"group inline-flex items-center gap-2.5 rounded-full border border-border bg-card/70 px-4 py-2 text-xs font-bold text-foreground/80 transition-colors hover:border-primary/35 hover:text-primary";

	return (
		<div className="flex flex-wrap gap-2.5">
			{instructorSlug && (
				<Link href={`/instructors/${instructorSlug}`} className={linkClass}>
					<UserRound className="size-4 text-primary/70" />

					<span>{instructorLabel}</span>

					<ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
				</Link>
			)}

			{schoolId && (
				<Link href={`/schools/${schoolId}`} className={linkClass}>
					<GraduationCap className="size-4 text-primary/70" />

					<span>{schoolLabel}</span>

					<ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
				</Link>
			)}
		</div>
	);
}

/* -------------------------------------------------------------------------- */
/*                              Navigation Tabs                               */
/* -------------------------------------------------------------------------- */

interface NavigationTab {
	id: string;
	label: string;
	icon: React.ElementType;
}

function CourseNavigation({ tabs }: { tabs: NavigationTab[] }) {
	const [activeTab, setActiveTab] = React.useState(tabs[0]?.id ?? "");

	const tabKey = tabs.map((tab) => tab.id).join(" ");

	// Keep the pill in sync with the section the reader is actually looking at.
	React.useEffect(() => {
		const ids = tabKey.split(" ").filter(Boolean);

		if (ids.length === 0) return;

		let frame = 0;

		const update = () => {
			frame = 0;

			let current = ids[0];

			for (const id of ids) {
				const element = document.getElementById(id);

				if (element && element.getBoundingClientRect().top <= 150) {
					current = id;
				}
			}

			setActiveTab(current);
		};

		const onScroll = () => {
			if (!frame) frame = window.requestAnimationFrame(update);
		};

		update();

		window.addEventListener("scroll", onScroll, { passive: true });

		return () => {
			window.removeEventListener("scroll", onScroll);

			if (frame) window.cancelAnimationFrame(frame);
		};
	}, [tabKey]);

	function navigateTo(id: string) {
		setActiveTab(id);

		document.getElementById(id)?.scrollIntoView({
			behavior: "smooth",
			block: "start",
		});
	}

	return (
		<nav
			aria-label={tabs.map((tab) => tab.label).join(", ")}
			className="sticky top-[86px] z-30 -mx-2 overflow-x-auto bg-background/85 px-2 py-2 backdrop-blur-md"
		>
			<div className="inline-flex items-center gap-1 rounded-full border border-border bg-card/90 p-1.5 shadow-[0_12px_34px_-30px_rgba(40,33,22,.9)] backdrop-blur-xl">
				{tabs.map((tab) => {
					const isActive = activeTab === tab.id;

					return (
						<button
							key={tab.id}
							type="button"
							onClick={() => navigateTo(tab.id)}
							aria-current={isActive ? "true" : undefined}
							className={cn(
								"inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-bold transition-colors",
								isActive
									? "bg-primary text-primary-foreground shadow-sm"
									: "text-muted-foreground hover:bg-muted hover:text-foreground"
							)}
						>
							<tab.icon className="size-3.5" aria-hidden="true" />

							{tab.label}
						</button>
					);
				})}
			</div>
		</nav>
	);
}

/* -------------------------------------------------------------------------- */
/*                            Course Detail Client                            */
/* -------------------------------------------------------------------------- */

export default function CourseDetailClient({
	courseId,
	userId,
	course,
	children,
}: CourseDetailClientProps) {
	const t = useTranslations("courses");
	const tDetail = useTranslations("courses.detail");

	const router = useRouter();
	const { refetchProfile } = useAuth();

	const [isEnrolling, setIsEnrolling] = React.useState(false);
	const [discount, setDiscount] = React.useState<AppliedDiscount | null>(null);

	/* ------------------------------------------------------------------------ */
	/*                                Enrollment                                */
	/* ------------------------------------------------------------------------ */

	async function handleEnroll() {
		if (!userId || isEnrolling) return;

		setIsEnrolling(true);

		try {
			const client = createClient();

			const { error } = course.is_free
				? await client.rpc("enroll_user_in_course", {
						p_course_id: courseId,
					})
				: await client.rpc("purchase_item", {
						p_item_type: "course",
						p_item_id: courseId,
						p_discount_code: discount?.code,
					});

			if (error) throw error;

			toast.success(t("enrollSuccess"));

			if (!course.is_free) {
				await refetchProfile();
			}

			router.refresh();
		} catch (error) {
			const message = (error as { message?: string })?.message;

			toast.error(
				message?.includes("insufficient_credits")
					? t("insufficientCredits")
					: t("enrollFailed")
			);
		} finally {
			setIsEnrolling(false);
		}
	}

	/* ------------------------------------------------------------------------ */
	/*                                  Routes                                  */
	/* ------------------------------------------------------------------------ */

	const courseSlug = course.slug ?? course.id;

	const resumeHref = routes.d.myCourses.slug.page({
		slug: courseSlug,
	});

	const hasDescription = Boolean(course.description?.trim());
	const hasModules = (course.modules?.length ?? 0) > 0;
	const hasDiscussions = Boolean(course.enrollment);

	const tabs: NavigationTab[] = [
		...(hasDescription
			? [{ id: "course-about", label: tDetail("about"), icon: BookOpen }]
			: []),

		...(hasModules
			? [
					{
						id: "course-curriculum",
						label: tDetail("curriculum"),
						icon: ListChecks,
					},
				]
			: []),

		...(hasDiscussions
			? [
					{
						id: "course-discussions",
						label: t("discussions"),
						icon: MessageSquareText,
					},
				]
			: []),
	];

	/* ------------------------------------------------------------------------ */
	/*                             Curriculum meta                              */
	/* ------------------------------------------------------------------------ */

	const curriculumLessons = (course.modules ?? []).reduce(
		(sum, module) => sum + module.lessons.length,
		0
	);

	const curriculumMinutes = (course.modules ?? []).reduce(
		(sum, module) =>
			sum +
			module.lessons.reduce(
				(lessonSum, lesson) =>
					lessonSum + (lesson.estimated_duration_minutes ?? 0),
				0
			),
		0
	);

	const curriculumDuration =
		curriculumMinutes > 0
			? tDetail(
					curriculumMinutes % 60 === 0 ? "totalDuration" : "hoursMinutes",
					{
						hours: Math.floor(curriculumMinutes / 60),
						minutes: curriculumMinutes % 60,
					}
				)
			: null;

	const curriculumSummary = [
		tDetail("sectionCount", { count: course.modules?.length ?? 0 }),
		tDetail("totalLessons", { count: curriculumLessons }),
		...(curriculumDuration ? [curriculumDuration] : []),
	].join(" · ");

	/* ------------------------------------------------------------------------ */
	/*                                  Render                                  */
	/* ------------------------------------------------------------------------ */

	return (
		<div className="w-full">
			{/* ================================================================ */}
			{/*                          TOP NAVIGATION                          */}
			{/* ================================================================ */}

			<div className="mb-6 flex items-center justify-between gap-4">
				<Button
					variant="ghost"
					size="sm"
					onClick={() => router.back()}
					className="-ms-2 h-9 gap-2 rounded-full px-3 text-xs font-bold text-muted-foreground hover:bg-muted hover:text-foreground"
				>
					<ArrowLeft className="size-4 rtl:rotate-180" />
					{t("allCourses")}
				</Button>

				<BookmarkButton itemType="course" itemId={courseId} />
			</div>

			{/* ================================================================ */}
			{/*                            MAIN GRID                             */}
			{/* ================================================================ */}

			<div className="grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-12">
				{/* ============================================================ */}
				{/*                           MAIN CONTENT                       */}
				{/* ============================================================ */}

				<main className="min-w-0 space-y-10">
					{/* ---------------------------------------------------------- */}
					{/*                         COURSE HERO                        */}
					{/* ---------------------------------------------------------- */}

					<div className="space-y-5">
						<CourseInfo course={course} />

						<CourseLinks
							instructorSlug={course.instructor?.slug}
							schoolId={course.school_id}
							instructorLabel={tDetail("visitInstructor")}
							schoolLabel={tDetail("visitSchool")}
						/>
					</div>

					{/* ---------------------------------------------------------- */}
					{/*                        SECTION NAVIGATION                  */}
					{/* ---------------------------------------------------------- */}

					{tabs.length > 0 && <CourseNavigation tabs={tabs} />}

					{/* ---------------------------------------------------------- */}
					{/*                            ABOUT                           */}
					{/* ---------------------------------------------------------- */}

					{hasDescription && (
						<CourseSection
							id="course-about"
							icon={BookOpen}
							title={tDetail("about")}
							description={course.title}
						>
							<div className="soft-card p-6 sm:p-8">
								<MDXView
									markdown={course.description}
									className="max-w-3xl text-[15px] prose-slate"
								/>
							</div>
						</CourseSection>
					)}

					{/* ---------------------------------------------------------- */}
					{/*                          CURRICULUM                        */}
					{/* ---------------------------------------------------------- */}

					{hasModules && (
						<CourseSection
							id="course-curriculum"
							icon={Layers3}
							title={tDetail("curriculum")}
							description={curriculumSummary}
						>
							<div className="soft-card p-3 sm:p-4">
								<CourseModuleList
									modules={course.modules}
									showHeader={false}
									onLessonClick={
										course.enrollment
											? (lessonId) =>
													router.push(
														routes.d.myCourses.slug.page(
															{ slug: courseSlug },
															{ lesson: lessonId }
														)
													)
											: undefined
									}
									defaultExpandedIds={
										course.modules[0] ? [course.modules[0].id] : []
									}
								/>
							</div>
						</CourseSection>
					)}

					{/* ---------------------------------------------------------- */}
					{/*                          DISCUSSIONS                       */}
					{/* ---------------------------------------------------------- */}

					{hasDiscussions && (
						<CourseSection
							id="course-discussions"
							icon={MessageSquareText}
							title={t("discussions")}
							description={course.title}
						>
							<div className="soft-card p-4 sm:p-6">
								<ResourceDiscussionView
									resource_type="course"
									resource_id={courseId}
									publicView={false}
									canCreate={true}
								/>
							</div>
						</CourseSection>
					)}

					{/* ---------------------------------------------------------- */}
					{/*                     EXTRA SECTIONS (PAGE)                  */}
					{/* ---------------------------------------------------------- */}

					{children}
				</main>

				{/* ============================================================ */}
				{/*                              SIDEBAR                         */}
				{/* ============================================================ */}

				<aside className="min-w-0 lg:sticky lg:top-24">
					<CourseCtaCard
						course={course}
						resumeHref={resumeHref}
						onEnroll={handleEnroll}
						isEnrolling={isEnrolling}
						discountSlot={
							!course.is_free && !course.enrollment ? (
								<DiscountCodeField
									itemType="course"
									itemId={courseId}
									onApplied={setDiscount}
								/>
							) : undefined
						}
					/>
				</aside>
			</div>
		</div>
	);
}
