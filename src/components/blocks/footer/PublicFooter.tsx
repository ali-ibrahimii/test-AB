import { getTranslations } from "next-intl/server";
import { LogoBlueRounded } from "@/components/logos/logos";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";

export async function PublicFooter() {
	const t = await getTranslations("landing");
	const app = await getTranslations("app");
	const instructorUrl = routes.auth.signup.page({ type: "instructor" });
	const schoolUrl = routes.auth.signup.page({ type: "school" });

	const linkClass =
		"text-sm text-muted-foreground transition-colors hover:text-primary";

	return (
		<footer className="mt-auto border-t border-border bg-card/50">
			<div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
				<div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
					{/* Brand */}
					<div className="max-w-sm">
						<div className="flex items-center gap-3">
							<LogoBlueRounded className="size-10 shrink-0 rounded-xl" />

							<div className="min-w-0">
								<p className="truncate text-sm font-black text-foreground">
									{app("name")}
								</p>

								<p className="text-[11px] font-medium text-muted-foreground">
									{t("showcase.modulesLabel")}
								</p>
							</div>
						</div>

						<p className="mt-4 text-xs leading-6 text-muted-foreground">
							{t("footer.tagline")}
						</p>
					</div>

					{/* Collaborate */}
					<div>
						<h3 className="text-[11px] font-extrabold tracking-wider text-foreground/70">
							{t("footer.collaborate")}
						</h3>

						<ul className="mt-4 space-y-2.5">
							<li>
								<Link href={instructorUrl} className={linkClass}>
									{t("footer.instructorSignup")}
								</Link>
							</li>
							<li>
								<Link href={schoolUrl} className={linkClass}>
									{t("footer.schoolSignup")}
								</Link>
							</li>
						</ul>
					</div>

					{/* Legal */}
					<div>
						<h3 className="text-[11px] font-extrabold tracking-wider text-foreground/70">
							{t("footer.legal")}
						</h3>

						<ul className="mt-4 space-y-2.5">
							<li>
								<Link href={routes.privacyPolicy.page()} className={linkClass}>
									{t("footer.privacy")}
								</Link>
							</li>
							<li>
								<Link href={routes.termsOfUse.page()} className={linkClass}>
									{t("footer.terms")}
								</Link>
							</li>
						</ul>
					</div>
				</div>

				<div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
					<span>
						{t("footer.copyright", { year: new Date().getFullYear() })}
					</span>

					<span className="inline-flex items-center gap-1.5">
						<span className="size-1.5 rounded-full bg-[#e7a93c]" />
						{t("hero.badge")}
					</span>
				</div>
			</div>
		</footer>
	);
}
