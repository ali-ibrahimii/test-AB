import { ArrowUpRight, CalendarDays, Clock, ListChecks } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
	EmptyPanel,
	PageHeader,
	PageShell,
	Panel,
} from "@/components/blocks/dashboard-ui";
import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

async function fetchRegisteredQuizzes(userId: string) {
	const client = await createClient();
	const { data, error } = await client
		.from("quiz_registrations")
		.select(
			"id, created_at, quizzes(id, title, slug, description, time_limit_minutes)"
		)
		.eq("student_id", userId)
		.order("created_at", { ascending: false });

	if (error) throw error;
	return data ?? [];
}

export default async function RegisteredQuizzesPage() {
	const [t, user] = await Promise.all([
		getTranslations("dashboard.student.registeredQuizzes"),
		getCurrentUser(),
	]);

	const registrations = user ? await fetchRegisteredQuizzes(user.id) : [];

	return (
		<PageShell>
			<PageHeader
				icon={Clock}
				title={t("title")}
				description={t("description")}
			/>

			{registrations.length === 0 ? (
				<EmptyPanel
					icon={ListChecks}
					title={t("empty.title")}
					description={t("empty.subtitle")}
				/>
			) : (
				<Panel>
					<div className="divide-y divide-border/60">
						{registrations.map((registration) => {
							const quiz = registration.quizzes;
							if (!quiz) return null;

							return (
								<article
									key={registration.id}
									className="flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-muted/40"
								>
									<span className="mt-0.5 grid size-11 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-600/15 dark:bg-sky-500/10 dark:text-sky-300">
										<ListChecks className="size-5" />
									</span>
									<div className="min-w-0 flex-1">
										<div className="flex items-start justify-between gap-3">
											{quiz.slug ? (
												<Link
													href={routes.quizzes.slug.page({ slug: quiz.slug })}
													className="text-sm leading-snug font-semibold text-foreground hover:text-primary hover:underline"
												>
													{quiz.title}
												</Link>
											) : (
												<h3 className="text-sm leading-snug font-semibold text-foreground">
													{quiz.title}
												</h3>
											)}
											{quiz.slug ? (
												<ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
											) : null}
										</div>
										{quiz.description ? (
											<p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
												{quiz.description}
											</p>
										) : null}
										<div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
											{quiz.time_limit_minutes != null ? (
												<span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground">
													<Clock className="size-3" />
													{t("timeLimitMinutes", {
														count: quiz.time_limit_minutes,
													})}
												</span>
											) : null}
											<span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
												<CalendarDays className="size-3.5" />
												{t("registeredOn", {
													date: new Date(
														registration.created_at
													).toLocaleDateString(),
												})}
											</span>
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
