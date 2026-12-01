"use client";

import {
	Award,
	BookOpen,
	Check,
	Clock,
	Globe,
	GraduationCap,
	Play,
	Star,
	Users,
} from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth.provider";
import type { CourseDetail } from "@/types/queries.types";

import type { EnrollmentMeta } from "./course-card";
import { coverPlaceholderClass, resolveCoverSrc } from "./cover.utils";
import { CoverFillImage } from "./cover-image";

// ============================================================
// TYPES
// ============================================================

export type CourseHeroProps = {
	course: CourseDetail;
	enrollment?: EnrollmentMeta | null;
	resumeHref?: string;
	onEnroll?: () => void;
	isEnrolling?: boolean;
	className?: string;
};

export type CourseInfoProps = {
	course: CourseDetail;
	className?: string;
};

export type CourseCtaCardProps = {
	course: CourseDetail;
	resumeHref?: string;
	onEnroll?: () => void;
	isEnrolling?: boolean;
	className?: string;
	/** Rendered above the buy button — e.g. a discount-code field. */
	discountSlot?: React.ReactNode;
};

// ============================================================
// HELPERS
// ============================================================

const LEVELS = ["beginner", "intermediate", "advanced", "all_levels"] as const;

type CourseLevelKey = (typeof LEVELS)[number];

function toLevelKey(value: unknown): CourseLevelKey | null {
	if (typeof value !== "string") return null;
	return (LEVELS as readonly string[]).includes(value)
		? (value as CourseLevelKey)
		: null;
}

/**
 * Total time of the curriculum, summed from each lesson's own duration.
 * Course-level `estimated_duration_hours` is only the author's rough guess,
 * so the real sum wins whenever any lesson carries a duration.
 */
export function totalLessonMinutes(
	modules:
		| ReadonlyArray<{
				lessons: ReadonlyArray<{ estimated_duration_minutes?: number | null }>;
		  }>
		| null
		| undefined
): number {
	if (!modules) return 0;
	return modules.reduce(
		(sum, module) =>
			sum +
			module.lessons.reduce(
				(lessonSum, lesson) =>
					lessonSum + (lesson.estimated_duration_minutes ?? 0),
				0
			),
		0
	);
}

/** "۳ ساعت و ۲۰ دقیقه" — or "{hours} ساعت کل" when the minutes are exact. */
function formatCurriculumDuration(
	minutes: number,
	tDetail: ReturnType<typeof useTranslations<"courses.detail">>
): string {
	const hours = Math.floor(minutes / 60);
	const rest = Math.round(minutes % 60);
	if (hours === 0) return tDetail("minutesShort", { count: rest });
	if (rest === 0) return tDetail("totalDuration", { hours });
	return tDetail("hoursMinutes", { hours, minutes: rest });
}

// ============================================================
// COURSE INFO
// ============================================================

export function CourseInfo({ course, className }: CourseInfoProps) {
	const t = useTranslations("courses");
	const tDetail = useTranslations("courses.detail");

	const level = toLevelKey(course.level);
	const levelLabel = level ? t(`level_${level}`) : null;

	const languageLabel =
		course.language === "fa"
			? t("language_fa")
			: course.language === "ps"
				? t("language_ps")
				: course.language === "en"
					? t("language_en")
					: course.language;

	const instructorName = course.instructor.name?.trim() || null;

	const rating = course.average_rating ?? 0;

	const lessonMinutes = totalLessonMinutes(course.modules);
	const durationText =
		lessonMinutes > 0
			? formatCurriculumDuration(lessonMinutes, tDetail)
			: course.estimated_duration_hours != null &&
					course.estimated_duration_hours > 0
				? tDetail("totalDuration", { hours: course.estimated_duration_hours })
				: null;

	const formattedDate = course.updated_at
		? new Date(course.updated_at).toLocaleDateString(undefined, {
				year: "numeric",
				month: "short",
			})
		: null;

	const facts: { icon: React.ElementType; label: string }[] = [
		...(course.total_lessons != null && course.total_lessons > 0
			? [
					{
						icon: BookOpen,
						label: tDetail("totalLessons", { count: course.total_lessons }),
					},
				]
			: []),
		...(durationText ? [{ icon: Clock, label: durationText }] : []),
		...(course.total_enrollments != null && course.total_enrollments > 0
			? [
					{
						icon: Users,
						label: tDetail("totalEnrollments", {
							count: course.total_enrollments,
						}),
					},
				]
			: []),
		{ icon: Award, label: tDetail("certificate") },
	];

	return (
		<div className={cn("@container space-y-6", className)}>
			{/* HERO PANEL */}

			<section className="studio-hero studio-hero--spruce overflow-hidden p-5 sm:p-8 lg:p-9">
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-4 bottom-4 top-4 z-0 rounded-[1.4rem] border border-white/8"
				/>

				<div className="relative z-10">
					{/* SUBJECT · GRADE */}

					<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
						{course.subject && (
							<span className="studio-index text-[#f0bd6a]">
								{course.subject.name}
							</span>
						)}

						{course.grade?.name && (
							<span className="studio-stamp">
								<GraduationCap className="size-3.5" aria-hidden="true" />
								{course.grade.name}
							</span>
						)}
					</div>

					{/* TITLE + SUBTITLE */}

					<h1 className="studio-hero-title mt-4 max-w-3xl">{course.title}</h1>

					{course.subtitle && (
						<p className="mt-4 max-w-2xl text-sm leading-8 text-white/70 sm:text-[15px]">
							{course.subtitle}
						</p>
					)}

					<div className="studio-rule my-7 max-w-xl" />

					{/* RATING + INSTRUCTOR + UPDATED */}

					<div className="flex flex-wrap items-center gap-x-6 gap-y-3">
						{rating > 0 && (
							<div className="flex items-center gap-2">
								<span className="text-lg font-black tabular-nums text-white">
									{rating.toFixed(1)}
								</span>

								<div className="flex items-center gap-0.5">
									{[1, 2, 3, 4, 5].map((index) => (
										<Star
											key={index}
											className={cn(
												"size-3.5",
												index <= Math.round(rating)
													? "fill-[#f0bd6a] text-[#f0bd6a]"
													: "fill-white/15 text-white/15"
											)}
										/>
									))}
								</div>

								{course.total_reviews != null && course.total_reviews > 0 && (
									<span className="text-xs text-white/45">
										({course.total_reviews.toLocaleString()})
									</span>
								)}
							</div>
						)}

						{instructorName && (
							<div className="flex items-center gap-2.5">
								<Avatar className="size-8 ring-1 ring-white/25 ring-offset-2 ring-offset-transparent">
									<AvatarImage src={course.instructor?.avatar ?? undefined} />

									<AvatarFallback className="bg-white/15 text-[11px] font-bold text-white">
										{instructorName[0]}
									</AvatarFallback>
								</Avatar>

								<span className="text-xs text-white/60">
									{tDetail("instructor")}:{" "}
									<span className="font-bold text-white">{instructorName}</span>
								</span>
							</div>
						)}

						{levelLabel && (
							<span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[10px] font-bold text-white">
								{levelLabel}
							</span>
						)}

						{languageLabel && (
							<span className="inline-flex items-center gap-1.5 text-xs text-white/60">
								<Globe className="size-3.5" aria-hidden="true" />
								{languageLabel}
							</span>
						)}

						{!course.is_published && (
							<span className="rounded-full bg-red-500/15 px-2.5 py-1 text-[10px] font-bold text-red-300">
								{tDetail("draftStatus")}
							</span>
						)}
					</div>

					{/* FACT STRIP */}

					<ul className="mt-7 grid gap-x-6 gap-y-3 border-t border-white/12 pt-5 sm:grid-cols-2 lg:grid-cols-4">
						{facts.map((fact) => (
							<li key={fact.label} className="flex items-center gap-2.5">
								<span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/8 text-[#f0bd6a]">
									<fact.icon className="size-3.5" aria-hidden="true" />
								</span>

								<span className="min-w-0 truncate text-[12.5px] font-bold text-white/85">
									{fact.label}
								</span>
							</li>
						))}
					</ul>

					{formattedDate && (
						<p className="mt-5 text-[11px] font-medium text-white/40">
							{tDetail("lastUpdated", { date: formattedDate })}
						</p>
					)}
				</div>
			</section>

			{/* OBJECTIVES + PREREQUISITES */}

			{course.learning_objectives?.length > 0 ||
			course.prerequisites?.length > 0 ? (
				<div className="grid gap-4 md:grid-cols-2">
					{course.learning_objectives?.length > 0 && (
						<div className="soft-card p-5 sm:p-6">
							<div className="mb-4 flex items-center gap-2.5">
								<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
									<Check className="size-4" aria-hidden="true" />
								</span>

								<h3 className="text-sm font-extrabold text-foreground">
									{tDetail("objectives")}
								</h3>
							</div>

							<ul className="space-y-2.5">
								{course.learning_objectives.map((objective, index) => (
									<li
										key={index}
										className="flex items-start gap-2.5 text-[13px] leading-7 text-muted-foreground"
									>
										<Check
											aria-hidden="true"
											className="mt-2 size-3.5 shrink-0 text-emerald-500"
										/>

										<span>{objective}</span>
									</li>
								))}
							</ul>
						</div>
					)}

					{course.prerequisites?.length > 0 && (
						<div className="soft-card p-5 sm:p-6">
							<div className="mb-4 flex items-center gap-2.5">
								<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
									<BookOpen className="size-4" aria-hidden="true" />
								</span>

								<h3 className="text-sm font-extrabold text-foreground">
									{tDetail("prerequisites")}
								</h3>
							</div>

							<ul className="space-y-2.5">
								{course.prerequisites.map((prerequisite, index) => (
									<li
										key={index}
										className="flex items-start gap-2.5 text-[13px] leading-7 text-muted-foreground"
									>
										<span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary/40" />

										{prerequisite}
									</li>
								))}
							</ul>
						</div>
					)}
				</div>
			) : null}
		</div>
	);
}

// ============================================================
// COURSE CTA CARD
// ============================================================

export function CourseCtaCard({
	course,
	resumeHref,
	onEnroll,
	isEnrolling,
	className,
	discountSlot,
}: CourseCtaCardProps) {
	const t = useTranslations("courses");
	const tDetail = useTranslations("courses.detail");
	const { isAuthenticated } = useAuth();

	const ctaLessonMinutes = totalLessonMinutes(course.modules);
	const ctaDurationText =
		ctaLessonMinutes > 0
			? formatCurriculumDuration(ctaLessonMinutes, tDetail)
			: course.estimated_duration_hours != null &&
					course.estimated_duration_hours > 0
				? tDetail("totalDuration", { hours: course.estimated_duration_hours })
				: null;

	const enrollment = React.useMemo(
		() => course.enrollment,
		[course.enrollment]
	);

	const isEnrolled = !!enrollment;

	const isCompleted = !!enrollment?.completed_at;

	const progress = enrollment?.progress_percentage ?? 0;

	const hasStarted = progress > 0;

	const coverSrc = resolveCoverSrc(course.cover_image_url);

	return (
		<div
			className={cn(
				"w-full overflow-hidden rounded-[26px] border border-border bg-card shadow-[0_24px_60px_-45px_rgba(50,42,28,.7)]",
				className
			)}
		>
			{/* COVER */}

			<div className="p-3 pb-0">
				<div className="group/cover relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-muted">
					{coverSrc ? (
						<CoverFillImage
							src={coverSrc}
							alt={course.title}
							className="object-cover transition-transform duration-500 group-hover/cover:scale-[1.04]"
							sizes="(max-width: 1024px) 100vw, 420px"
						/>
					) : (
						<div
							className={cn(
								"flex h-full items-center justify-center",
								coverPlaceholderClass(course.title)
							)}
						>
							<BookOpen className="size-12 text-white/50" aria-hidden="true" />
						</div>
					)}

					<span className="absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/92 px-3 py-1.5 text-[11px] font-extrabold text-[#0f5f55] shadow-sm backdrop-blur">
						<Award className="size-3.5" aria-hidden="true" />
						{course.is_free
							? t("free")
							: t("priceCredits", { count: course.price_credits ?? 0 })}
					</span>

					<div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-300 group-hover/cover:opacity-100">
						<span className="flex size-14 items-center justify-center rounded-full bg-white/95 shadow-xl">
							<Play className="ms-0.5 size-5 fill-[#0f5f55] text-[#0f5f55] rtl:-scale-x-100" />
						</span>
					</div>
				</div>
			</div>

			<div className="space-y-5 p-5 sm:p-6">
				{/* PRICE */}

				<div className="flex items-end justify-between gap-3">
					<div className="min-w-0">
						<p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
							{tDetail("price")}
						</p>

						<p
							className={cn(
								"mt-1 text-[26px] font-black leading-none tracking-tight",
								course.is_free
									? "text-emerald-600 dark:text-emerald-400"
									: "text-foreground"
							)}
						>
							{course.is_free
								? t("free")
								: t("priceCredits", { count: course.price_credits ?? 0 })}
						</p>
					</div>

					{isEnrolled && (
						<span className="studio-chip shrink-0">
							<Check className="size-3" aria-hidden="true" />
							{Math.round(progress)}%
						</span>
					)}
				</div>

				{/* ENROLLMENT STATE */}

				{!isAuthenticated ? (
					<Button asChild size="lg" className="button-primary w-full">
						<Link
							href={routes.auth.login.page({
								next: routes.courses.slug.page({
									slug: course.slug ?? course.id,
								}),
							})}
						>
							{t("loginToEnroll")}
						</Link>
					</Button>
				) : isEnrolled ? (
					<div className="space-y-3">
						<div className="rounded-2xl border border-border bg-muted/40 p-3.5">
							<div className="mb-2 flex items-center justify-between gap-2 text-xs">
								<span
									className={cn(
										"font-bold",
										isCompleted
											? "text-emerald-600 dark:text-emerald-400"
											: "text-muted-foreground"
									)}
								>
									{isCompleted
										? t("completed")
										: hasStarted
											? t("percentComplete", {
													percent: Math.round(progress),
												})
											: t("notStarted")}
								</span>

								<span className="font-black tabular-nums text-foreground">
									{Math.round(progress)}%
								</span>
							</div>

							<Progress
								value={progress}
								className={cn(
									"h-1.5 bg-border",
									isCompleted
										? "[&_[data-slot=progress-indicator]]:bg-emerald-500"
										: "[&_[data-slot=progress-indicator]]:bg-primary"
								)}
							/>
						</div>

						<Button asChild size="lg" className="button-primary w-full">
							<Link href={resumeHref ?? "#"}>
								<Play className="size-4 rtl:-scale-x-100" />

								{isCompleted
									? t("reviewCourse")
									: hasStarted
										? t("resume")
										: t("startLearning")}
							</Link>
						</Button>
					</div>
				) : (
					<div className="space-y-3">
						{!course.is_free && discountSlot}

						<Button
							size="lg"
							className="button-primary w-full"
							onClick={onEnroll}
							disabled={isEnrolling}
						>
							{isEnrolling ? (
								<span className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
							) : course.is_free ? (
								t("enroll")
							) : (
								t("buyForCredits", { count: course.price_credits ?? 0 })
							)}
						</Button>
					</div>
				)}

				{/* INCLUDED */}

				<ul className="space-y-2.5 border-t border-border/70 pt-5">
					{course.total_lessons != null && course.total_lessons > 0 && (
						<li className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
							<span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary">
								<BookOpen className="size-3.5" aria-hidden="true" />
							</span>

							{tDetail("totalLessons", { count: course.total_lessons })}
						</li>
					)}

					{ctaDurationText && (
						<li className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
							<span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary">
								<Clock className="size-3.5" aria-hidden="true" />
							</span>

							{ctaDurationText}
						</li>
					)}

					<li className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
						<span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary">
							<Award className="size-3.5" aria-hidden="true" />
						</span>

						{tDetail("certificate")}
					</li>
				</ul>
			</div>
		</div>
	);
}

// ============================================================
// COURSE HERO
// ============================================================

export function CourseHero({
	course,
	enrollment,
	resumeHref,
	onEnroll,
	isEnrolling,
	className,
}: CourseHeroProps) {
	return (
		<div className={cn("@container", className)}>
			<div className="grid items-start gap-8 @3xl:grid-cols-[minmax(0,1fr)_380px]">
				<CourseInfo course={course} />

				<div className="h-fit @3xl:sticky @3xl:top-24">
					<CourseCtaCard
						course={course}
						resumeHref={resumeHref}
						onEnroll={onEnroll}
						isEnrolling={isEnrolling}
					/>
				</div>
			</div>
		</div>
	);
}
