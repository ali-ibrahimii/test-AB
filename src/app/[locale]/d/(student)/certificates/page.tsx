import { Award, BookOpen, CalendarDays, ShieldCheck } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CertificateClaim } from "@/components/blocks/course";
import {
	EmptyPanel,
	PageHeader,
	PageShell,
} from "@/components/blocks/dashboard-ui";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import type { BaseParams } from "@/types/common.types";

export default async function MyCertificatesPage({
	params,
}: {
	params: Promise<BaseParams>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations("certificates.list");
	const supabase = await createClient();
	const {
		data: { user },
	} = await supabase.auth.getUser();
	// RLS restricts the query to the signed-in student's own certificates.
	const { data: certificates, error } = user
		? await supabase
				.from("certificates")
				.select(
					"id, course_id, course_title, verification_code, issued_at, created_at"
				)
				.eq("user_id", user.id)
				.order("created_at", { ascending: false })
		: { data: null, error: null };
	const dates = new Intl.DateTimeFormat(
		locale === "en" ? "en-US" : locale === "ps" ? "ps-AF" : "fa-AF",
		{ dateStyle: "medium" }
	);

	return (
		<PageShell className="max-w-6xl">
			<PageHeader
				icon={Award}
				title={t("title")}
				description={t("description")}
			/>

			{error ? (
				<div
					role="alert"
					className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-sm text-destructive"
				>
					{t("loadError")}
				</div>
			) : !certificates?.length ? (
				<EmptyPanel
					icon={Award}
					title={t("emptyTitle")}
					description={t("emptyDescription")}
					action={
						<Button asChild variant="outline" className="rounded-full">
							<Link href={routes.d.myCourses.page()}>
								<BookOpen className="size-4" />
								{t("browseCourses")}
							</Link>
						</Button>
					}
				/>
			) : (
				<div className="grid gap-5 md:grid-cols-2">
					{certificates.map((certificate) => (
						<article
							key={certificate.id}
							className="overflow-hidden rounded-[1.5rem] border border-border/70 bg-card shadow-xs"
						>
							<div className="relative overflow-hidden bg-[linear-gradient(140deg,#0a241f_0%,#10302a_56%,#12332e_100%)] p-5 text-white">
								<div
									aria-hidden="true"
									className="pointer-events-none absolute inset-0 opacity-[0.08]"
									style={{
										backgroundImage:
											"radial-gradient(circle, #ffffff 1px, transparent 1px)",
										backgroundSize: "22px 22px",
									}}
								/>
								<div
									aria-hidden="true"
									className="pointer-events-none absolute -end-14 -top-16 size-40 rounded-full bg-[#e7a93c]/20 blur-2xl"
								/>

								<div className="relative flex items-start gap-3.5">
									<span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/5 text-[#f0bd6a]">
										<Award className="size-5" />
									</span>
									<div className="min-w-0 flex-1">
										<p className="text-[10px] font-bold tracking-[0.18em] text-[#f0bd6a] uppercase">
											{t("badge")}
										</p>
										<h2 className="mt-1 line-clamp-2 text-base leading-snug font-black">
											{certificate.course_title}
										</h2>
									</div>
									<ShieldCheck className="size-4 shrink-0 text-white/25" />
								</div>
							</div>

							<div className="space-y-4 p-5">
								<div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 text-xs text-muted-foreground">
									<span className="inline-flex items-center gap-1.5">
										<CalendarDays className="size-3.5" />
										{t("issuedAt", {
											date: dates.format(
												new Date(
													certificate.issued_at ?? certificate.created_at
												)
											),
										})}
									</span>
									{certificate.verification_code ? (
										<span className="inline-flex flex-wrap items-center gap-1.5">
											<ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
											{t("code")}
											<code
												dir="ltr"
												className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground select-all"
											>
												{certificate.verification_code}
											</code>
										</span>
									) : null}
								</div>

								<div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
									<CertificateClaim courseId={certificate.course_id} />
									{certificate.verification_code ? (
										<Button
											asChild
											variant="outline"
											size="sm"
											className="rounded-full"
										>
											<Link
												href={routes.verify.code.page({
													code: certificate.verification_code,
												})}
											>
												<ShieldCheck className="size-4" />
												{t("verify")}
											</Link>
										</Button>
									) : null}
								</div>
							</div>
						</article>
					))}
				</div>
			)}
		</PageShell>
	);
}
