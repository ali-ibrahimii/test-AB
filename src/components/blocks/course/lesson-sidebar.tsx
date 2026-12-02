"use client";

import {
	BookOpen,
	CheckCircle2,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	ClipboardCheck,
	Clock,
	Code2,
	ExternalLink,
	FileText,
	Headphones,
	Lock,
	Play,
	PresentationIcon,
	X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { LessonItem, ModuleItem } from "@/types/queries.types";
import { computeChapterLocks } from "./learning.utils";

// ─── Content type icon map ────────────────────────────────────────────────────

const TYPE_ICONS: Record<string, React.ElementType> = {
	video: Play,
	text: FileText,
	audio: Headphones,
	pdf_document: BookOpen,
	slide_presentation: PresentationIcon,
	quiz: ClipboardCheck,
	assignment: FileText,
	external_resource: ExternalLink,
	code_playground: Code2,
};

// ─── Types ────────────────────────────────────────────────────────────────────

export type LessonSidebarProps = {
	courseTitle: string;
	modules: ModuleItem[];
	activeLessonId: string;
	totalProgress?: number;
	onLessonSelect: (lessonId: string) => void;
	isOpen: boolean;
	onClose: () => void;
	className?: string;
};

/** Modules created by the course builder may still carry a raw `__DEFAULT__`. */
function readableModuleTitle(title?: string | null) {
	const trimmed = (title ?? "").trim();
	if (!trimmed || /^__.*__$/.test(trimmed)) return null;
	return trimmed;
}

// ─── Progress ring ────────────────────────────────────────────────────────────

function ProgressRing({
	value,
	tone = "default",
}: {
	value: number;
	tone?: "default" | "dark";
}) {
	const clamped = Math.max(0, Math.min(100, Math.round(value)));
	const radius = 20;
	const circumference = 2 * Math.PI * radius;
	const offset = circumference - (clamped / 100) * circumference;

	return (
		<div className="relative size-12 shrink-0">
			<svg
				viewBox="0 0 48 48"
				className="size-12 -rotate-90"
				role="img"
				aria-label={`${clamped}%`}
			>
				<circle
					cx="24"
					cy="24"
					r={radius}
					fill="none"
					strokeWidth="4"
					className={tone === "dark" ? "stroke-white/18" : "stroke-muted"}
				/>
				<circle
					cx="24"
					cy="24"
					r={radius}
					fill="none"
					strokeWidth="4"
					strokeLinecap="round"
					strokeDasharray={circumference}
					strokeDashoffset={offset}
					className={cn(
						"transition-[stroke-dashoffset] duration-500",
						tone === "dark" ? "stroke-[#f0bd6a]" : "stroke-primary"
					)}
				/>
			</svg>
			<span
				className={cn(
					"absolute inset-0 flex items-center justify-center text-[10px] font-black tabular-nums",
					tone === "dark" && "text-white"
				)}
			>
				{clamped}%
			</span>
		</div>
	);
}

// ─── SidebarLessonRow ─────────────────────────────────────────────────────────

const SidebarLessonRow = React.forwardRef<
	HTMLButtonElement,
	{
		lesson: LessonItem;
		index: number;
		isActive: boolean;
		isLocked: boolean;
		onSelect: () => void;
	}
>(function SidebarLessonRow(
	{ lesson, index, isActive, isLocked, onSelect },
	ref
) {
	const t = useTranslations("courses.learn");
	const hasQuiz = Boolean(lesson.has_quiz) || lesson.content_type === "quiz";
	const Icon = hasQuiz
		? ClipboardCheck
		: (TYPE_ICONS[lesson.content_type] ?? FileText);
	const isCompleted =
		Boolean(lesson.lesson_progress?.is_completed) &&
		(!lesson.has_quiz || lesson.quiz_passed === true);

	return (
		<button
			ref={ref}
			type="button"
			disabled={isLocked}
			onClick={() => {
				if (!isLocked) onSelect();
			}}
			aria-current={isActive ? "step" : undefined}
			title={isLocked ? t("chapterLockedHint") : undefined}
			className={cn(
				"group relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start transition-colors",
				isLocked
					? "cursor-not-allowed opacity-55"
					: isActive
						? "bg-card text-foreground shadow-sm ring-1 ring-primary/25"
						: "hover:bg-muted/60"
			)}
		>
			{isActive && (
				<span
					aria-hidden="true"
					className="absolute inset-y-2.5 start-0.5 w-[3px] rounded-full bg-primary"
				/>
			)}
			{/* Step indicator */}
			<span
				className={cn(
					"flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tabular-nums transition-colors",
					isLocked
						? "bg-muted text-muted-foreground"
						: isCompleted
							? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
							: isActive
								? "bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/15"
								: "bg-muted text-muted-foreground"
				)}
			>
				{isLocked ? (
					<Lock className="size-3" />
				) : isCompleted ? (
					<CheckCircle2 className="size-3.5" />
				) : (
					<>
						<span className="group-hover:hidden">{index}</span>
						<Icon className="hidden size-3 group-hover:block" />
					</>
				)}
			</span>

			{/* Title */}
			<span
				className={cn(
					"min-w-0 flex-1 truncate text-[13px] leading-snug",
					isActive ? "font-bold" : "font-medium"
				)}
			>
				{lesson.title}
			</span>

			{/* Exam badge when lesson requires passing a quiz */}
			{Boolean(lesson.has_quiz) && !isCompleted && !isLocked && (
				<span className="shrink-0 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-700 dark:text-amber-400">
					{t("quizBadge")}
				</span>
			)}

			{/* Duration */}
			{lesson.estimated_duration_minutes != null && (
				<span className="flex shrink-0 items-center gap-0.5 text-[10px] text-muted-foreground">
					<Clock className="size-2.5" />
					{lesson.estimated_duration_minutes}
				</span>
			)}

			{isActive && <span className="sr-only">{t("currentLesson")}</span>}
		</button>
	);
});

// ─── SidebarModuleSection ─────────────────────────────────────────────────────

function SidebarModuleSection({
	module,
	moduleIndex,
	activeLessonId,
	isModuleLocked,
	lockedLessonIds,
	onLessonSelect,
}: {
	module: ModuleItem;
	moduleIndex: number;
	activeLessonId: string;
	isModuleLocked: boolean;
	lockedLessonIds: Set<string>;
	onLessonSelect: (id: string) => void;
}) {
	const t = useTranslations("courses.learn");
	const hasActive = module.lessons.some((l) => l.id === activeLessonId);
	const [isOpen, setIsOpen] = React.useState(true);
	const activeRef = React.useRef<HTMLButtonElement>(null);

	const orderedLessons = React.useMemo(
		() => module.lessons.slice().sort((a, b) => a.order_index - b.order_index),
		[module.lessons]
	);

	const completedCount = orderedLessons.filter(
		(l) =>
			Boolean(l.lesson_progress?.is_completed) &&
			(!l.has_quiz || l.quiz_passed === true)
	).length;
	const percent =
		orderedLessons.length > 0
			? (completedCount / orderedLessons.length) * 100
			: 0;

	// Keep the lesson the learner is watching in view.
	React.useEffect(() => {
		if (!hasActive) return;
		activeRef.current?.scrollIntoView?.({ block: "nearest" });
	}, [hasActive, activeLessonId]);

	const title = readableModuleTitle(module.title) ?? t("unnamedModule");

	return (
		<section className="pb-1">
			<button
				type="button"
				onClick={() => setIsOpen((v) => !v)}
				aria-expanded={isOpen}
				className="flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2.5 text-start transition-colors hover:bg-muted/50"
			>
				<span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-[11px] font-black tabular-nums text-primary">
					{moduleIndex + 1}
				</span>
				<span className="flex min-w-0 flex-1 flex-col gap-1.5">
					<span className="flex items-center gap-1.5">
						<span className="truncate text-[12px] font-extrabold leading-snug">
							{title}
						</span>
						{isModuleLocked && (
							<Lock
								className="size-3 shrink-0 text-amber-600 dark:text-amber-400"
								aria-label={t("chapterLockedHint")}
							/>
						)}
					</span>
					<span className="flex items-center gap-2">
						<span className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
							<span
								className="block h-full rounded-full bg-emerald-500 transition-[width] duration-500"
								style={{ width: `${percent}%` }}
							/>
						</span>
						<span className="shrink-0 text-[10px] font-bold tabular-nums text-muted-foreground">
							{completedCount}/{orderedLessons.length}
						</span>
					</span>
				</span>
				<ChevronDown
					className={cn(
						"mt-1 size-4 shrink-0 text-muted-foreground/70 transition-transform duration-200",
						!isOpen && "-rotate-90 rtl:rotate-90"
					)}
				/>
				<span className="sr-only">
					{t("moduleNumber", { number: moduleIndex + 1 })}
				</span>
			</button>

			{isOpen && isModuleLocked && (
				<p className="mx-2.5 mb-1 rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-300">
					{t("chapterLockedHint")}
				</p>
			)}

			{isOpen && (
				<div className="mt-1 space-y-0.5">
					{orderedLessons.map((lesson, index) => (
						<SidebarLessonRow
							key={lesson.id}
							ref={lesson.id === activeLessonId ? activeRef : undefined}
							lesson={lesson}
							index={index + 1}
							isActive={lesson.id === activeLessonId}
							isLocked={lockedLessonIds.has(lesson.id)}
							onSelect={() => onLessonSelect(lesson.id)}
						/>
					))}
				</div>
			)}
		</section>
	);
}

// ─── LessonSidebar ────────────────────────────────────────────────────────────

export function LessonSidebar({
	courseTitle,
	modules,
	activeLessonId,
	totalProgress,
	onLessonSelect,
	isOpen,
	onClose,
	className,
}: LessonSidebarProps) {
	const t = useTranslations("courses.learn");

	const totalLessons = modules.reduce((s, m) => s + m.lessons.length, 0);
	const completedLessons = modules.reduce(
		(s, m) =>
			s + m.lessons.filter((l) => l.lesson_progress?.is_completed).length,
		0
	);
	const percent =
		totalProgress ??
		(totalLessons ? (completedLessons / totalLessons) * 100 : 0);

	const orderedModules = React.useMemo(
		() =>
			modules
				.slice()
				.sort(
					(a, b) => a.order_index - b.order_index || a.id.localeCompare(b.id)
				),
		[modules]
	);

	const { lockedLessonIds, lockedModuleIds } = React.useMemo(
		() => computeChapterLocks(modules),
		[modules]
	);

	return (
		<>
			{/* Mobile overlay */}
			{isOpen && (
				<div
					className="fixed inset-0 z-30 bg-black/40 backdrop-blur-[2px] lg:hidden"
					onClick={onClose}
					aria-hidden="true"
				/>
			)}

			{/* Sidebar panel */}
			<aside
				className={cn(
					// Mobile: slide in from the end side
					"fixed inset-y-0 end-0 z-40 flex w-[min(21rem,88vw)] flex-col border-s border-border/70 bg-background shadow-xl transition-transform duration-300 lg:static lg:z-auto lg:w-[330px] lg:shadow-none xl:w-[358px]",
					isOpen
						? "translate-x-0"
						: "max-lg:translate-x-full max-lg:rtl:-translate-x-full",
					className
				)}
			>
				{/* Summary header — dark editorial panel */}
				<div className="shrink-0 border-b border-border/70 p-2.5">
					<div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#0b2f29_0%,#143b34_58%,#173c39_100%)] px-3.5 py-3.5 text-[#f6f2e9] shadow-[0_18px_40px_-30px_rgba(9,40,35,0.9)]">
						<div className="pointer-events-none absolute -top-14 end-0 size-32 rounded-full bg-[#e7a93c]/25 blur-2xl" />
						<div className="relative flex items-start gap-3">
							<ProgressRing value={percent} tone="dark" />
							<div className="min-w-0 flex-1">
								<p className="text-[10px] font-extrabold text-[#f0bd6a]">
									{t("courseContent")}
								</p>
								<p className="mt-0.5 truncate text-sm font-extrabold leading-snug">
									{courseTitle}
								</p>
								<div className="mt-2 flex items-center gap-2">
									<span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
										<span
											className="block h-full rounded-full bg-[#f0bd6a] transition-[width] duration-500"
											style={{ width: `${Math.round(percent)}%` }}
										/>
									</span>
									<span className="shrink-0 text-[10px] font-bold tabular-nums text-white/75">
										{t("lessonsProgress", {
											done: completedLessons,
											total: totalLessons,
										})}
									</span>
								</div>
							</div>
							<button
								type="button"
								onClick={onClose}
								className="shrink-0 rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
								aria-label={t("closeCourseContent")}
							>
								<X className="size-4" />
							</button>
						</div>
					</div>
				</div>

				{/* Lesson list */}
				<ScrollArea className="min-h-0 flex-1">
					<div className="space-y-1.5 px-2.5 pb-3 pt-1.5">
						{orderedModules.map((module, moduleIndex) => (
							<SidebarModuleSection
								key={module.id}
								module={module}
								moduleIndex={moduleIndex}
								activeLessonId={activeLessonId}
								isModuleLocked={lockedModuleIds.has(module.id)}
								lockedLessonIds={lockedLessonIds}
								onLessonSelect={(id) => {
									if (lockedLessonIds.has(id)) return;
									onLessonSelect(id);
									onClose();
								}}
							/>
						))}
					</div>
				</ScrollArea>

				{/* Footer hint */}
				<div className="shrink-0 border-t border-border/70 bg-card/60 px-4 py-3 text-[11px] text-muted-foreground">
					<span className="inline-flex items-center gap-1.5 font-semibold">
						<CheckCircle2 className="size-3.5 text-emerald-500" />
						{t("completedLessonsHint", {
							done: completedLessons,
							total: totalLessons,
						})}
					</span>
				</div>
			</aside>
		</>
	);
}

// ─── LessonSidebarToggle ──────────────────────────────────────────────────────

export function LessonSidebarToggle({
	isOpen,
	onToggle,
}: {
	isOpen: boolean;
	onToggle: () => void;
}) {
	const t = useTranslations("courses.learn");

	return (
		<Button
			variant="outline"
			size="sm"
			onClick={onToggle}
			className="h-9 gap-1.5 rounded-xl border-border/70 text-xs font-bold"
			aria-label={isOpen ? t("closeCourseContent") : t("openCourseContent")}
		>
			{isOpen ? (
				<ChevronRight className="size-4 rtl:rotate-180" />
			) : (
				<ChevronLeft className="size-4 rtl:rotate-180" />
			)}
			<span className="hidden sm:inline">{t("courseContent")}</span>
		</Button>
	);
}
