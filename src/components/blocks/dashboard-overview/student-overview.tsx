import type { LucideIcon } from "lucide-react";
import {
	ArrowUpRight,
	Bookmark,
	BookOpen,
	FileText,
	GraduationCap,
	Play,
	StickyNote,
	Timer,
	Trophy,
	Wallet,
	Zap,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { StudentDashboardOverview } from "@/types/queries.types";

// ─── Kankor Countdown ────────────────────────────────────────────────────────

function getDaysUntilKankor(): number {
	// Kankor is typically held in mid-Hamal (early April) in Afghanistan.
	// Approximate next date: April 15 of the current or next year.
	const now = new Date();
	const year = now.getMonth() >= 3 ? now.getFullYear() + 1 : now.getFullYear();
	const kankor = new Date(year, 3, 15);
	return Math.ceil((kankor.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

// ─── Small building blocks ───────────────────────────────────────────────────

/** Section label with a slim rule tick, shared by every panel on the page. */
function SectionHeading({
	title,
	action,
}: {
	title: string;
	action?: ReactNode;
}) {
	return (
		<div className="mb-3 flex items-center justify-between gap-3">
			<div className="flex items-center gap-2.5">
				<span
					aria-hidden="true"
					className="h-3.5 w-1 rounded-full bg-primary"
				/>
				<h2 className="text-sm font-bold tracking-tight text-foreground">
					{title}
				</h2>
			</div>
			{action}
		</div>
	);
}

function EmptyState({
	icon: Icon,
	title,
	subtitle,
	action,
}: {
	icon: LucideIcon;
	title: string;
	subtitle: string;
	action?: ReactNode;
}) {
	return (
		<div className="flex flex-col items-center gap-1.5 px-5 py-10 text-center">
			<span className="mb-1 grid size-10 place-items-center rounded-xl bg-muted text-muted-foreground">
				<Icon className="size-5" />
			</span>
			<p className="text-sm font-semibold">{title}</p>
			<p className="max-w-[22rem] text-xs leading-5 text-muted-foreground">
				{subtitle}
			</p>
			{action}
		</div>
	);
}

/** Compact 14-day bar strip — renders without a measuring chart library. */
function ActivityBars({ data }: { data: { date: string; value: number }[] }) {
	const max = Math.max(1, ...data.map((point) => point.value));
	const peak = Math.max(...data.map((point) => point.value));
	const formatDay = (date: string) =>
		new Date(date).toLocaleDateString(undefined, {
			month: "short",
			day: "numeric",
		});

	return (
		<div className="flex h-32 items-end gap-1 md:gap-1.5">
			{data.map((point) => {
				const height = Math.max(4, Math.round((point.value / max) * 100));
				const isPeak = point.value > 0 && point.value === peak;
				return (
					<div
						key={point.date}
						className="flex h-full flex-1 flex-col justify-end"
						title={`${formatDay(point.date)}: ${point.value}`}
					>
						<div
							className={cn(
								"w-full rounded-t-[5px] transition-colors",
								point.value === 0
									? "bg-muted"
									: isPeak
										? "bg-[#e7a93c]"
										: "bg-primary/70 hover:bg-primary"
							)}
							style={{ height: `${height}%` }}
						/>
					</div>
				);
			})}
		</div>
	);
}

/** Decorative compass/target motif that balances the countdown masthead. */
function CountdownDial() {
	return (
		<div
			aria-hidden="true"
			className="relative hidden size-40 shrink-0 place-items-center md:grid"
		>
			<svg viewBox="0 0 160 160" className="absolute inset-0 size-full">
				<circle
					cx="80"
					cy="80"
					r="74"
					fill="none"
					stroke="rgba(255,255,255,0.14)"
				/>
				<circle
					cx="80"
					cy="80"
					r="58"
					fill="none"
					stroke="rgba(240,189,106,0.5)"
					strokeDasharray="1.5 9"
					strokeLinecap="round"
					strokeWidth="2"
				/>
				<circle
					cx="80"
					cy="80"
					r="40"
					fill="none"
					stroke="rgba(255,255,255,0.1)"
				/>
			</svg>
			<div className="relative grid size-20 place-items-center rounded-full border border-white/15 bg-white/5 backdrop-blur">
				<GraduationCap className="size-7 text-[#f0bd6a]" />
			</div>
		</div>
	);
}

// ─── View ─────────────────────────────────────────────────────────────────────

/**
 * Presentational student overview, shared by the real `/d` dashboard (fed by
 * the `get_student_dashboard_overview` RPC) and the public `/demo` design
 * preview (fed by mock data).
 */
export async function StudentOverview({
	overview,
}: {
	overview: StudentDashboardOverview | null;
}) {
	const t = await getTranslations("overview.student");
	const daysLeft = getDaysUntilKankor();

	const stats = [
		{
			label: t("stats.enrolledCourses"),
			value: overview?.enrolled_courses_count ?? 0,
			icon: GraduationCap,
			tone: "bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300",
		},
		{
			label: t("stats.cardsDueToday"),
			value: overview?.cards_due_today ?? 0,
			icon: Zap,
			tone: "bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-500/10 dark:text-amber-300",
		},
		{
			label: t("stats.testsCompleted"),
			value: overview?.tests_completed_count ?? 0,
			icon: FileText,
			tone: "bg-violet-50 text-violet-700 ring-violet-600/15 dark:bg-violet-500/10 dark:text-violet-300",
		},
		{
			label: t("stats.testsPassed"),
			value: overview?.tests_passed_count ?? 0,
			icon: Trophy,
			tone: "bg-sky-50 text-sky-700 ring-sky-600/15 dark:bg-sky-500/10 dark:text-sky-300",
		},
		{
			label: t("stats.bookmarks"),
			value: overview?.bookmarks_count ?? 0,
			icon: Bookmark,
			tone: "bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-500/10 dark:text-rose-300",
		},
		{
			label: t("stats.creditBalance"),
			value: overview?.credit_balance ?? 0,
			icon: Wallet,
			tone: "bg-teal-50 text-teal-700 ring-teal-600/15 dark:bg-teal-500/10 dark:text-teal-300",
		},
	];

	const continueLearning = overview?.continue_learning ?? null;
	const progress = Math.min(
		100,
		Math.max(0, continueLearning?.progress_percentage ?? 0)
	);
	const recentQuizAttempts = overview?.recent_quiz_attempts ?? [];
	const recentNotes = overview?.recent_notes ?? [];
	const studyActivity = (overview?.study_activity ?? []).map((point) => ({
		date: point.date,
		value: point.count ?? 0,
	}));
	const reviewedTotal = studyActivity.reduce(
		(sum, point) => sum + point.value,
		0
	);

	return (
		<div className="mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6 lg:p-8">
			{/* ── Masthead: Kankor countdown (signature element) ─────────────── */}
			<section className="studio-hero studio-hero--spruce rounded-[1.9rem] p-6 md:p-9">
				<div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
					<div className="max-w-xl">
						<span className="studio-stamp">
							<Timer className="size-3.5" />
							{t("kankorCountdown")}
						</span>
						<div className="mt-5 flex items-end gap-4">
							<span className="text-[clamp(3.5rem,7vw,5.5rem)] leading-[0.85] font-black tracking-tight text-[#f0bd6a] tabular-nums">
								{daysLeft}
							</span>
							<span className="pb-1.5 text-sm font-medium text-white/65 md:text-base">
								{t("daysRemaining")}
							</span>
						</div>
						<div className="studio-rule mt-6 w-44" />
						<div className="mt-6 flex flex-wrap gap-2.5">
							<Button
								asChild
								size="lg"
								className="rounded-full bg-[#e7a93c] px-5 font-bold text-[#2b1d05] shadow-lg shadow-black/20 hover:bg-[#f0bd6a]"
							>
								<Link href={routes.d.decks.practice.page()}>
									<Zap className="size-4" />
									{t("reviewCards")}
								</Link>
							</Button>
							<Button
								asChild
								size="lg"
								variant="outline"
								className="rounded-full border-white/25 bg-white/5 px-5 font-semibold text-white/90 backdrop-blur hover:bg-white/15 hover:text-white"
							>
								<Link href={routes.d.tests.kankor.page()}>
									<FileText className="size-4" />
									{t("takeTest")}
								</Link>
							</Button>
						</div>
					</div>

					<CountdownDial />
				</div>
			</section>

			{/* ── Metric tiles ───────────────────────────────────────────────── */}
			<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
				{stats.map(({ label, value, icon: Icon, tone }) => (
					<div
						key={label}
						className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs"
					>
						<span
							className={cn(
								"inline-flex size-9 items-center justify-center rounded-xl ring-1",
								tone
							)}
						>
							<Icon className="size-4" />
						</span>
						<p className="mt-3.5 text-2xl leading-none font-black tracking-tight tabular-nums">
							{value}
						</p>
						<p className="mt-1.5 text-xs leading-4 font-medium text-muted-foreground">
							{label}
						</p>
					</div>
				))}
			</div>

			{/* ── Continue learning ──────────────────────────────────────────── */}
			<section>
				<SectionHeading
					title={t("continueLearning")}
					action={
						continueLearning ? (
							<Link
								href={routes.d.myCourses.page()}
								className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary/80"
							>
								{t("viewAll")}
								<ArrowUpRight className="size-3.5" />
							</Link>
						) : null
					}
				/>

				{continueLearning ? (
					<div className="grid overflow-hidden rounded-[1.5rem] border border-border/70 bg-card shadow-xs md:grid-cols-[minmax(0,1fr)_16rem]">
						<div className="flex flex-col gap-5 p-5 md:p-6">
							<div className="flex items-start gap-3.5">
								<span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
									<BookOpen className="size-5" />
								</span>
								<div className="min-w-0">
									<h3 className="truncate text-lg font-black tracking-tight text-foreground">
										{continueLearning.course_title}
									</h3>
									<p className="mt-1 text-xs font-medium text-muted-foreground">
										{t("progress")}
									</p>
								</div>
							</div>

							<div>
								<div className="flex items-end justify-between gap-3">
									<span className="text-3xl leading-none font-black tracking-tight text-primary tabular-nums">
										{progress}
										<span className="text-base font-bold">%</span>
									</span>
								</div>
								<div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
									<div
										className="h-full rounded-full"
										style={{
											width: `${progress}%`,
											background:
												"linear-gradient(90deg, #0f5f55, #2f8d7a 62%, #e7a93c)",
										}}
									/>
								</div>
							</div>
						</div>

						<div className="relative flex items-center justify-center overflow-hidden border-t border-border/70 bg-secondary/30 p-5 md:border-s md:border-t-0">
							<span
								aria-hidden="true"
								className="pointer-events-none absolute -end-10 -top-12 size-32 rounded-full border border-primary/10"
							/>
							<span
								aria-hidden="true"
								className="pointer-events-none absolute -bottom-14 -start-8 size-32 rounded-full border border-primary/10"
							/>
							<Button
								asChild
								size="lg"
								className="relative w-full rounded-full"
							>
								<Link
									href={routes.d.myCourses.slug.page({
										slug: continueLearning.course_slug,
									})}
								>
									<Play className="size-4" />
									{t("resume")}
								</Link>
							</Button>
						</div>
					</div>
				) : (
					<div className="overflow-hidden rounded-[1.5rem] border border-border/70 bg-card shadow-xs">
						<EmptyState
							icon={BookOpen}
							title={t("noActiveCourse")}
							subtitle={t("noActiveCourseSubtitle")}
							action={
								<Button asChild size="sm" className="mt-2 rounded-full">
									<Link href={routes.d.courses.page()}>
										{t("browseCourses")}
									</Link>
								</Button>
							}
						/>
					</div>
				)}
			</section>

			{/* ── Study activity ─────────────────────────────────────────────── */}
			<Card className="gap-0 overflow-hidden rounded-[1.5rem] border-border/70 py-0 shadow-xs">
				<div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/60 px-5 py-4">
					<div>
						<div className="flex items-center gap-2.5">
							<span
								aria-hidden="true"
								className="h-3.5 w-1 rounded-full bg-primary"
							/>
							<h3 className="text-sm font-bold tracking-tight text-foreground">
								{t("studyActivity")}
							</h3>
						</div>
						<p className="ps-[14px] text-xs text-muted-foreground">
							{t("studyActivitySubtitle")}
						</p>
					</div>
					<div className="flex items-baseline gap-1.5">
						<span className="text-2xl leading-none font-black tracking-tight tabular-nums">
							{reviewedTotal}
						</span>
						<span className="text-xs font-medium text-muted-foreground">
							{t("cardsReviewed")}
						</span>
					</div>
				</div>

				<div className="px-5 py-5">
					<ActivityBars data={studyActivity} />
					{studyActivity.length > 0 ? (
						<div className="mt-2 flex items-center justify-between text-[10px] font-medium text-muted-foreground">
							<span>
								{new Date(studyActivity[0].date).toLocaleDateString(undefined, {
									month: "short",
									day: "numeric",
								})}
							</span>
							<span>
								{new Date(
									studyActivity[studyActivity.length - 1].date
								).toLocaleDateString(undefined, {
									month: "short",
									day: "numeric",
								})}
							</span>
						</div>
					) : null}
				</div>
			</Card>

			{/* ── Recent tests + notes ───────────────────────────────────────── */}
			<div className="grid gap-5 lg:grid-cols-5">
				<div className="lg:col-span-3">
					<Card className="gap-0 overflow-hidden rounded-[1.5rem] border-border/70 py-0 shadow-xs">
						<div className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
							<h3 className="text-sm font-bold tracking-tight text-foreground">
								{t("recentTests")}
							</h3>
							<Link
								href={routes.d.tests.passed.page()}
								className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary/80"
							>
								{t("viewAll")}
								<ArrowUpRight className="size-3.5" />
							</Link>
						</div>

						{recentQuizAttempts.length === 0 ? (
							<EmptyState
								icon={FileText}
								title={t("noRecentTests")}
								subtitle={t("noRecentTestsSubtitle")}
							/>
						) : (
							<div className="divide-y divide-border/60">
								{recentQuizAttempts.map((quiz) => (
									<div
										key={quiz.id}
										className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
									>
										<div
											className={cn(
												"grid size-11 shrink-0 place-items-center rounded-xl text-sm font-black ring-1 tabular-nums",
												quiz.passed
													? "bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300"
													: "bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-500/10 dark:text-rose-300"
											)}
										>
											{quiz.score ?? 0}
										</div>
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-semibold text-foreground">
												{quiz.quiz_title}
											</p>
											<p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
												{quiz.score ?? 0}/{quiz.max_score_possible ?? 0}
												{" · "}
												{new Date(quiz.completed_at).toLocaleDateString()}
											</p>
										</div>
										<span
											className={cn(
												"inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold",
												quiz.passed
													? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
													: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
											)}
										>
											<span
												aria-hidden="true"
												className={cn(
													"size-1.5 rounded-full",
													quiz.passed ? "bg-emerald-500" : "bg-rose-500"
												)}
											/>
											{quiz.passed ? t("passed") : t("failed")}
										</span>
									</div>
								))}
							</div>
						)}
					</Card>
				</div>

				<div className="lg:col-span-2">
					<Card className="gap-0 overflow-hidden rounded-[1.5rem] border-border/70 py-0 shadow-xs">
						<div className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
							<h3 className="text-sm font-bold tracking-tight text-foreground">
								{t("recentNotes")}
							</h3>
							<StickyNote className="size-4 text-muted-foreground/70" />
						</div>

						{recentNotes.length === 0 ? (
							<EmptyState
								icon={StickyNote}
								title={t("noRecentNotes")}
								subtitle={t("noRecentNotesSubtitle")}
							/>
						) : (
							<div className="divide-y divide-border/60">
								{recentNotes.map((note) => (
									<div
										key={note.id}
										className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
									>
										<span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
											<StickyNote className="size-4" />
										</span>
										<div className="min-w-0">
											<p className="truncate text-sm font-semibold text-foreground">
												{note.title ?? "—"}
											</p>
											<p className="mt-0.5 text-xs text-muted-foreground">
												{new Date(note.created_at).toLocaleDateString()}
											</p>
										</div>
									</div>
								))}
							</div>
						)}
					</Card>
				</div>
			</div>
		</div>
	);
}
