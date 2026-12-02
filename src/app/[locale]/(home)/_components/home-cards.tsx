"use client";

import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { CourseMeta } from "@/components/blocks/course/course-card";
import { CoverFillImage } from "@/components/blocks/course/cover-image";
import type { PublicDeck } from "@/components/blocks/decks/public-deck-card";
import type { LibraryBook } from "@/components/blocks/libraries/types";
import type { PublicQuiz } from "@/components/blocks/quizzes/types";
import { resolveEntityCardImage } from "@/components/blocks/shared/card-images";
import { ratingFromSeed } from "@/components/blocks/shared/entity-card";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";

/*
 * Home shelves — a single «framed plate» card language:
 * warm frame + saffron tick on the top edge, the cover sits on an inner mat,
 * and each content type keeps one distinct detail so the shelves stay
 * recognisable without five unrelated card styles.
 */

// ─── 1. School course — framed plate with a play marker ────────────────────

export function HomeCourseCard({
	course,
	href,
}: {
	course: CourseMeta;
	href: string;
}) {
	const t = useTranslations("courses");
	const locale = useLocale();
	const Arrow = isRtl(locale) ? ArrowLeft : ArrowRight;

	const coverSrc = resolveEntityCardImage({
		customSrc: course.cover_image_url,
		text: `${course.subject?.name ?? ""} ${course.title}`,
		kind: "course",
		seed: course.id,
	});

	const fallbackStats = ratingFromSeed(course.id);
	const rating =
		course.average_rating > 0
			? course.average_rating.toFixed(1)
			: fallbackStats.score;
	const votes = course.total_enrollments ?? fallbackStats.votes;

	return (
		<Link
			href={href}
			className="studio-card group w-[276px] shrink-0 snap-start overflow-hidden sm:w-[292px]"
		>
			<div className="p-1.5 pb-0">
				<div className="studio-mat relative aspect-[16/10] w-full">
					<CoverFillImage
						src={coverSrc}
						alt={course.title}
						sizes="(max-width: 640px) 85vw, 300px"
						className="object-cover transition-transform duration-700 group-hover:scale-105"
					/>

					<span className="absolute start-2 top-2 rounded-full border border-white/25 bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
						{t("lessons", { count: course.total_lessons ?? 0 })}
					</span>

					<span className="absolute end-2 top-2 inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
						<Star className="size-2.5 fill-[#e7a93c] text-[#e7a93c]" />
						{rating}
						<span className="text-white/65">({votes})</span>
					</span>

					{course.is_free && (
						<span className="absolute bottom-2 start-2 rounded-full bg-[#e7a93c] px-2 py-0.5 text-[10px] font-black text-[#2b1d05]">
							{t("free")}
						</span>
					)}

					<span className="absolute end-2 bottom-2 flex size-7 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md">
						<Arrow className="size-3.5 rtl:rotate-180" />
					</span>
				</div>
			</div>

			<div className="flex flex-1 flex-col px-4 pt-3 pb-3.5">
				<p className="flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-wide text-primary">
					{course.subject?.name ?? course.grade?.name}
					{course.subject?.name && course.grade?.name && (
						<span className="text-muted-foreground/40">/</span>
					)}
					{course.subject?.name && course.grade?.name && (
						<span className="font-semibold text-muted-foreground">
							{course.grade.name}
						</span>
					)}
				</p>

				<h3 className="mt-1.5 line-clamp-2 text-[14px] font-extrabold leading-6 text-foreground transition-colors group-hover:text-primary">
					{course.title}
				</h3>

				{course.instructor?.full_name && (
					<p className="mt-1 truncate text-[11px] font-medium text-muted-foreground">
						{course.instructor.full_name}
					</p>
				)}

				<div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-border/80 pt-2.5 mt-3 text-[10.5px]">
					<span className="text-muted-foreground">
						{course.estimated_duration_hours != null &&
							t("duration", { hours: course.estimated_duration_hours })}
					</span>
					<span className="inline-flex items-center gap-1 font-extrabold text-primary">
						{t("view")}
						<Arrow className="size-3 rtl:rotate-180" />
					</span>
				</div>
			</div>
		</Link>
	);
}

// ─── 2. Official school textbook — spine plate ─────────────────────────────

export function HomeSchoolBookCard({
	book,
	href,
}: {
	book: LibraryBook & {
		cover_image_url?: string | null;
		rating?: number;
		rating_count?: number;
	};
	href: string;
}) {
	const t = useTranslations("libraries");
	const locale = useLocale();
	const Arrow = isRtl(locale) ? ArrowLeft : ArrowRight;

	const coverSrc = resolveEntityCardImage({
		customSrc: book.cover_image_url,
		text: `${book.subjects?.name ?? ""} ${book.title}`,
		kind: "schoolBook",
		seed: book.id,
	});
	const stats = ratingFromSeed(book.id);
	const rating = book.rating != null ? book.rating.toFixed(1) : stats.score;

	return (
		<Link
			href={href}
			className="studio-card group h-[172px] w-[304px] shrink-0 snap-start flex-row overflow-hidden p-1.5 sm:w-[330px]"
		>
			<div className="studio-mat relative h-full w-[104px] shrink-0 sm:w-[110px]">
				<CoverFillImage
					src={coverSrc}
					alt={book.title}
					sizes="110px"
					className="object-cover transition-transform duration-700 group-hover:scale-105"
				/>
				<span
					aria-hidden="true"
					className="absolute inset-y-0 start-0 w-[5px] bg-[#3f6b8c]/70"
				/>
				<span className="absolute bottom-1.5 start-1.5 inline-flex items-center gap-0.5 rounded-full border border-white/25 bg-black/55 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-md">
					<Star className="size-2.5 fill-[#e7a93c] text-[#e7a93c]" />
					{rating}
				</span>
			</div>

			<div className="flex min-w-0 flex-1 flex-col justify-between px-3 py-2">
				<div>
					<p className="flex flex-wrap items-center gap-1 text-[10px] font-extrabold tracking-wide text-[#3f6b8c] dark:text-[#8fb4d4]">
						{book.subjects?.name}
						{book.subjects?.name && book.grades?.name && (
							<span className="text-muted-foreground/40">/</span>
						)}
						<span className="font-semibold text-muted-foreground">
							{book.grades?.name}
						</span>
					</p>

					<h3 className="mt-1 line-clamp-2 text-[13px] font-extrabold leading-5 text-foreground transition-colors group-hover:text-[#3f6b8c] dark:group-hover:text-[#8fb4d4]">
						{book.title}
					</h3>

					{book.desc && (
						<p className="mt-1 line-clamp-2 text-[10.5px] leading-4.5 text-muted-foreground">
							{book.desc}
						</p>
					)}
				</div>

				<div className="flex items-center justify-between border-t border-dashed border-border/80 pt-1.5">
					<span className="text-[9.5px] font-bold tracking-[0.14em] text-muted-foreground/70">
						PDF
					</span>
					<span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-[#3f6b8c] dark:text-[#8fb4d4]">
						{t("open")}
						<Arrow className="size-3 rtl:rotate-180" />
					</span>
				</div>
			</div>
		</Link>
	);
}

// ─── 3. General book — printed plate with a caption below ─────────────────

export function HomeGeneralBookCard({
	book,
	href,
}: {
	book: LibraryBook & {
		cover_image_url?: string | null;
		rating?: number;
		rating_count?: number;
	};
	href: string;
}) {
	const t = useTranslations("libraries");
	const locale = useLocale();
	const Arrow = isRtl(locale) ? ArrowLeft : ArrowRight;

	const coverSrc = resolveEntityCardImage({
		customSrc: book.cover_image_url,
		text: `${book.subjects?.name ?? ""} ${book.title}`,
		kind: "generalBook",
		seed: book.id,
	});
	const stats = ratingFromSeed(book.id);
	const rating = book.rating != null ? book.rating.toFixed(1) : stats.score;
	const votes = book.rating_count ?? stats.votes;

	return (
		<Link
			href={href}
			className="studio-card group w-[236px] shrink-0 snap-start overflow-hidden sm:w-[250px]"
		>
			<div className="p-1.5 pb-0">
				<div className="studio-mat relative aspect-[4/3] w-full bg-[#efe7d9] dark:bg-[#1a2321]">
					<div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(255,255,255,.5),transparent_55%)] dark:bg-[radial-gradient(circle_at_50%_-10%,rgba(255,255,255,.08),transparent_55%)]" />

					<div className="absolute inset-0 flex items-center justify-center p-3">
						<div className="relative h-full w-[62%] overflow-hidden rounded-[4px] shadow-[6px_10px_24px_-12px_rgba(40,30,15,.6)] ring-1 ring-black/10">
							<CoverFillImage
								src={coverSrc}
								alt={book.title}
								sizes="(max-width: 640px) 70vw, 160px"
								className="object-cover transition-transform duration-700 group-hover:scale-105"
							/>
						</div>
					</div>

					{book.categories?.name && (
						<span className="absolute start-2 top-2 rounded-full border border-border/70 bg-card/85 px-2 py-0.5 text-[9.5px] font-extrabold text-foreground backdrop-blur-md">
							{book.categories.name}
						</span>
					)}
				</div>
			</div>

			<div className="flex flex-1 flex-col px-3.5 pt-3 pb-3">
				<h3 className="line-clamp-2 text-[13.5px] font-extrabold leading-5.5 text-foreground transition-colors group-hover:text-primary">
					{book.title}
				</h3>

				{book.desc && (
					<p className="mt-1 line-clamp-2 text-[10.5px] leading-4.5 text-muted-foreground">
						{book.desc}
					</p>
				)}

				<div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-border/80 pt-2 mt-3 text-[10px]">
					<span className="inline-flex items-center gap-1 font-bold text-muted-foreground">
						<Star className="size-2.5 fill-[#e7a93c] text-[#e7a93c]" />
						{rating}
						<span className="font-medium text-muted-foreground/60">
							({votes})
						</span>
					</span>
					<span className="inline-flex items-center gap-1 font-extrabold text-primary">
						{t("open")}
						<Arrow className="size-3 rtl:rotate-180" />
					</span>
				</div>
			</div>
		</Link>
	);
}

// ─── 4. Flashcard deck — stacked deck of cards ────────────────────────────

export function HomeFlashcardDeckCard({
	deck,
	href,
}: {
	deck: PublicDeck;
	href: string;
}) {
	const t = useTranslations("decks");
	const locale = useLocale();
	const Arrow = isRtl(locale) ? ArrowLeft : ArrowRight;

	const coverSrc = resolveEntityCardImage({
		customSrc: deck.cover_image_url,
		text: deck.name,
		kind: "deck",
		seed: deck.id,
	});
	const stats = ratingFromSeed(deck.id);
	const rating = deck.rating != null ? deck.rating.toFixed(1) : stats.score;
	const votes = deck.rating_count ?? stats.votes;

	return (
		<div className="relative w-[272px] shrink-0 snap-start pb-2 sm:w-[288px]">
			{/* two cards peeking out behind the framed deck */}
			<div
				aria-hidden="true"
				className="absolute inset-x-5 bottom-1 h-3 rounded-b-xl border border-border bg-card/70"
			/>
			<div
				aria-hidden="true"
				className="absolute inset-x-2.5 bottom-0 h-3 rounded-b-xl border border-border/80 bg-card/50"
			/>

			<Link
				href={href}
				className="studio-card group relative w-full overflow-hidden"
			>
				<div className="p-1.5 pb-0">
					<div className="studio-mat relative h-32 w-full">
						<CoverFillImage
							src={coverSrc}
							alt={deck.name}
							sizes="(max-width: 640px) 85vw, 290px"
							className="object-cover transition-transform duration-700 group-hover:scale-105"
						/>

						<span className="absolute start-2 top-2 rounded-full border border-white/25 bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
							{t("cardCount", { count: deck.card_count ?? 0 })}
						</span>

						<span className="absolute end-2 top-2 inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
							<Star className="size-2.5 fill-[#e7a93c] text-[#e7a93c]" />
							{rating}
							<span className="text-white/65">({votes})</span>
						</span>

						{deck.is_free && (
							<span className="absolute bottom-2 start-2 rounded-full bg-[#e7a93c] px-2 py-0.5 text-[10px] font-black text-[#2b1d05]">
								{t("free")}
							</span>
						)}
					</div>
				</div>

				<div className="flex flex-1 flex-col px-3.5 pt-3 pb-3">
					<h3 className="line-clamp-2 text-[13.5px] font-extrabold leading-5.5 text-foreground transition-colors group-hover:text-primary">
						{deck.name}
					</h3>

					{deck.description && (
						<p className="mt-1 line-clamp-2 text-[10.5px] leading-4.5 text-muted-foreground">
							{deck.description}
						</p>
					)}

					<div className="mt-auto flex items-center justify-between gap-1.5 border-t border-dashed border-border/80 pt-2 mt-3 text-[10px]">
						{deck.category ? (
							<span className="studio-chip truncate">{deck.category}</span>
						) : (
							<span />
						)}
						<span className="inline-flex shrink-0 items-center gap-1 font-extrabold text-primary">
							{t("practiceNow")}
							<Arrow className="size-3 rtl:rotate-180" />
						</span>
					</div>
				</div>
			</Link>
		</div>
	);
}

// ─── 5. Kankor mock form — exam ticket with a perforated stub ─────────────

export function HomeKankorFormCard({
	quiz,
	href,
}: {
	quiz: PublicQuiz & {
		cover_image_url?: string | null;
		question_count?: number;
		exam_zone?: string;
		rating?: number;
		rating_count?: number;
	};
	href: string;
}) {
	const t = useTranslations("quizzes");
	const locale = useLocale();
	const Arrow = isRtl(locale) ? ArrowLeft : ArrowRight;

	const coverSrc = resolveEntityCardImage({
		customSrc: quiz.cover_image_url,
		text: quiz.title,
		kind: "quiz",
		seed: quiz.id,
	});
	const stats = ratingFromSeed(quiz.id);
	const rating = quiz.rating != null ? quiz.rating.toFixed(1) : stats.score;
	const votes = quiz.rating_count ?? stats.votes;

	return (
		<Link
			href={href}
			className="studio-card group w-[276px] shrink-0 snap-start overflow-hidden sm:w-[292px]"
		>
			<div className="p-1.5 pb-0">
				<div className="studio-mat relative h-28 w-full">
					<CoverFillImage
						src={coverSrc}
						alt={quiz.title}
						sizes="(max-width: 640px) 85vw, 295px"
						className="object-cover transition-transform duration-700 group-hover:scale-105"
					/>
					<span className="absolute start-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#e7a93c] px-2 py-0.5 text-[10px] font-black text-[#2b1d05]">
						{quiz.exam_zone ?? t("title")}
					</span>
					<span className="absolute end-2 top-2 inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
						<Star className="size-2.5 fill-[#e7a93c] text-[#e7a93c]" />
						{rating}
						<span className="text-white/65">({votes})</span>
					</span>
				</div>
			</div>

			<div className="flex flex-1 flex-col px-3.5 pt-3">
				<p className="text-[9.5px] font-extrabold tracking-[0.18em] text-muted-foreground/70">
					{t("instructions")}
				</p>

				<h3 className="mt-1 line-clamp-2 text-[13.5px] font-extrabold leading-5.5 text-foreground transition-colors group-hover:text-[#a9761c] dark:group-hover:text-[#f0bd6a]">
					{quiz.title}
				</h3>

				{quiz.description && (
					<p className="mt-1 line-clamp-2 text-[10.5px] leading-4.5 text-muted-foreground">
						{quiz.description}
					</p>
				)}
			</div>

			{/* perforated stub */}
			<div className="relative mt-3 flex items-center justify-between gap-2 border-t border-dashed border-border px-3.5 py-2.5 text-[10.5px]">
				<span
					aria-hidden="true"
					className="absolute -top-1.5 -start-1.5 size-3 rounded-full border border-border bg-background"
				/>
				<span
					aria-hidden="true"
					className="absolute -top-1.5 -end-1.5 size-3 rounded-full border border-border bg-background"
				/>

				<span className="font-bold text-muted-foreground">
					{quiz.time_limit_minutes != null
						? t("timeLimitMinutes", { count: quiz.time_limit_minutes })
						: t("title")}
				</span>
				<span className="inline-flex items-center gap-1 font-extrabold text-[#a9761c] dark:text-[#f0bd6a]">
					{t("view")}
					<Arrow className="size-3 rtl:rotate-180" />
				</span>
			</div>
		</Link>
	);
}
