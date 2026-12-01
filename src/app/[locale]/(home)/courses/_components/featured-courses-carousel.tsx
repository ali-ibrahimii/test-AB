"use client";

import {
	ChevronLeft,
	ChevronRight,
	GraduationCap,
	Sparkles,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { CoverFillImage } from "@/components/blocks/course/cover-image";
import { resolveEntityCardImage } from "@/components/blocks/shared/card-images";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import type { HubCourseItem } from "./course-hub-data";

export function FeaturedCoursesCarousel({
	courses,
}: {
	courses: HubCourseItem[];
}) {
	const t = useTranslations("schoolHub");
	const locale = useLocale();
	const rtl = isRtl(locale);
	const [activeIndex, setActiveIndex] = useState(0);
	const course = courses[activeIndex];

	if (!course) return null;

	const PreviousIcon = rtl ? ChevronRight : ChevronLeft;
	const NextIcon = rtl ? ChevronLeft : ChevronRight;
	const previous = () =>
		setActiveIndex((index) => (index - 1 + courses.length) % courses.length);
	const next = () => setActiveIndex((index) => (index + 1) % courses.length);

	return (
		<div className="relative mx-auto w-full max-w-[420px] pb-1">
			<span
				aria-hidden="true"
				className="studio-tape -top-3.5 start-1/2 z-10 -translate-x-1/2 -rotate-[2deg] rounded-[2px]"
			/>

			<article className="studio-card rotate-[0.8deg] overflow-hidden p-1.5 pb-0">
				<Link
					href={course.href}
					aria-label={t("openFeaturedCourse", { title: course.title })}
					className="studio-mat group relative block aspect-[16/10]"
				>
					<CoverFillImage
						src={resolveEntityCardImage({
							customSrc: course.imageSrc,
							text: `${course.categoryLabel} ${course.title}`,
							kind: "course",
							seed: course.id,
						})}
						alt={course.title}
						priority
						sizes="(max-width: 1024px) 100vw, 500px"
						className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
					/>
					<div
						aria-hidden="true"
						className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-slate-950/25"
					/>
					<span className="absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/55 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm backdrop-blur-md">
						<Sparkles className="size-3.5 text-amber-300" aria-hidden="true" />
						{t("featuredBadge")}
					</span>
					<span className="absolute end-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-sm">
						{course.isFree
							? t("freeTag")
							: t("creditsTag", { credits: course.priceCredits })}
					</span>
					<div className="absolute inset-x-4 bottom-4 text-start text-white sm:inset-x-5 sm:bottom-5">
						<p className="text-xs font-semibold text-white/75">
							{course.categoryLabel}
						</p>
						<h2 className="mt-1 line-clamp-2 text-lg font-extrabold leading-snug sm:text-xl">
							{course.title}
						</h2>
					</div>
				</Link>

				<div className="space-y-3 px-2.5 pt-3 pb-2">
					<p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
						{course.subtitle}
					</p>

					<div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
						<span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-foreground">
							<GraduationCap
								className="size-4 shrink-0 text-primary"
								aria-hidden="true"
							/>
							<span className="truncate">{course.instructorName}</span>
						</span>
						<span className="shrink-0 text-muted-foreground">
							{t("lessonsUnit", { count: course.lessonsCount })} ·{" "}
							{t("hoursUnit", { count: course.durationHours })}
						</span>
					</div>

					<Link
						href={course.href}
						className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#e7a93c] px-4 py-2 text-xs font-black text-[#2b1d05] transition hover:bg-[#f0bd6a]"
					>
						{t("startCourseBtn")}
						<NextIcon className="size-4" aria-hidden="true" />
					</Link>
				</div>
			</article>

			{courses.length > 1 && (
				<div className="mt-3 flex items-center justify-center gap-2">
					<button
						type="button"
						onClick={previous}
						aria-label={t("previousFeaturedCourse")}
						className="inline-flex size-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground"
					>
						<PreviousIcon className="size-3.5" aria-hidden="true" />
					</button>

					<div
						role="group"
						aria-label={t("featuredCoursePagination")}
						className="flex items-center gap-1.5 px-1"
					>
						{courses.map((item, index) => (
							<button
								key={item.id}
								type="button"
								onClick={() => setActiveIndex(index)}
								aria-label={t("selectFeaturedCourse", { title: item.title })}
								aria-pressed={index === activeIndex}
								className={cn(
									"h-1.5 rounded-full transition-all",
									index === activeIndex
										? "w-5 bg-[#e7a93c]"
										: "w-1.5 bg-border hover:bg-muted-foreground/40"
								)}
							/>
						))}
					</div>

					<button
						type="button"
						onClick={next}
						aria-label={t("nextFeaturedCourse")}
						className="inline-flex size-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:bg-muted hover:text-foreground"
					>
						<NextIcon className="size-3.5" aria-hidden="true" />
					</button>
				</div>
			)}
		</div>
	);
}
