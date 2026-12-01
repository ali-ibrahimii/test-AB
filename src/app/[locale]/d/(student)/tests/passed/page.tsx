import {
	CalendarDays,
	CheckCircle2,
	ClipboardList,
	ListChecks,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
	EmptyPanel,
	PageHeader,
	PageShell,
	Panel,
} from "@/components/blocks/dashboard-ui";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

async function fetchPassedQuizzes(userId: string) {
	const client = await createClient();
	const { data, error } = await client
		.from("quiz_attempts")
		.select(
			"id, score, max_score_possible, completed_at, quizzes(id, title, description)"
		)
		.eq("user_id", userId)
		.eq("passed", true)
		.order("completed_at", { ascending: false });

	if (error) throw error;
	return data ?? [];
}

export default async function PassedQuizzesPage() {
	const [t, user] = await Promise.all([
		getTranslations("dashboard.student.passedQuizzes"),
		getCurrentUser(),
	]);

	const attempts = user ? await fetchPassedQuizzes(user.id) : [];

	return (
		<PageShell>
			<PageHeader
				icon={CheckCircle2}
				title={t("title")}
				description={t("description")}
			/>

			{attempts.length === 0 ? (
				<EmptyPanel
					icon={ListChecks}
					title={t("empty.title")}
					description={t("empty.subtitle")}
				/>
			) : (
				<Panel>
					<div className="divide-y divide-border/60">
						{attempts.map((attempt) => {
							const quiz = attempt.quizzes;
							if (!quiz) return null;

							return (
								<article
									key={attempt.id}
									className="flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-muted/40"
								>
									<span className="mt-0.5 grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300">
										<CheckCircle2 className="size-5" />
									</span>
									<div className="min-w-0 flex-1">
										<h3 className="text-sm leading-snug font-semibold text-foreground">
											{quiz.title}
										</h3>
										{quiz.description ? (
											<p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
												{quiz.description}
											</p>
										) : null}
										<div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
											{attempt.score != null &&
											attempt.max_score_possible != null ? (
												<span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground tabular-nums">
													<ClipboardList className="size-3" />
													{t("score", {
														score: attempt.score,
														max: attempt.max_score_possible,
													})}
												</span>
											) : null}
											{attempt.completed_at ? (
												<span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
													<CalendarDays className="size-3.5" />
													{t("completedOn", {
														date: new Date(
															attempt.completed_at
														).toLocaleDateString(),
													})}
												</span>
											) : null}
										</div>
									</div>
								</article>
							);
						})}
					</div>
				</Panel>
			)}
		</PageShell>
	);
}
