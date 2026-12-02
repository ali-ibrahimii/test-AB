import {
	ArrowLeft,
	ArrowRight,
	Award,
	BookOpen,
	Check,
	CloudDownload,
	FileText,
	GraduationCap,
	Play,
	School,
	Sparkles,
	Users,
	WifiOff,
	Zap,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";
import { serverEnv } from "@/lib/env/server-env";
import { routes } from "@/lib/routes";
import {
	HomeCourseCard,
	HomeFlashcardDeckCard,
	HomeGeneralBookCard,
	HomeKankorFormCard,
	HomeSchoolBookCard,
} from "./_components/home-cards";
import type { HomeCatalogData } from "./_components/home-catalog-data";
import { HorizontalCardSection } from "./_components/horizontal-card-section";
import { PartnerInstitutionsSection } from "./_components/partner-institutions-section";
import { SiteHero } from "./_components/site-hero";

export default async function HomeContent({
	locale,
	catalog,
}: {
	locale: Locale;
	catalog: HomeCatalogData;
}) {
	const t = await getTranslations({ locale, namespace: "landing" });

	const Arrow = isRtl(locale) ? ArrowLeft : ArrowRight;
	const viewMoreLabel = t("shelves.viewMore");
	const learnersCount = `${new Intl.NumberFormat(locale).format(2480)}+`;

	const stats = [
		{
			value: t("stats.flashcards"),
			label: t("stats.flashcardsLabel"),
			icon: Zap,
			tint: "bg-primary/10 text-primary",
		},
		{
			value: t("stats.offline"),
			label: t("stats.offlineLabel"),
			icon: WifiOff,
			tint: "bg-[#e7a93c]/18 text-[#a9761c] dark:text-[#f0bd6a]",
		},
		{
			value: t("stats.modules"),
			label: t("stats.modulesLabel"),
			icon: BookOpen,
			tint: "bg-[#3f6b8c]/12 text-[#3f6b8c] dark:text-[#8fb4d4]",
		},
		{
			value: t("showcase.statsRoles"),
			label: t("showcase.statsRolesLabel"),
			icon: Users,
			tint: "bg-[#c2674a]/12 text-[#a8543a] dark:text-[#e08c6e]",
		},
	] as const;

	const roles = [
		{
			icon: GraduationCap,
			title: t("showcase.studentTitle"),
			description: t("showcase.studentDescription"),
			feature: t("showcase.studentFeature"),
			cta: t("showcase.studentCta"),
			href: routes.auth.signup.page({ type: "student" }),
			tint: "bg-primary/10 text-primary",
		},
		{
			icon: BookOpen,
			title: t("instructor.title"),
			description: t("instructor.description"),
			feature: t("showcase.teacherFeature"),
			cta: t("instructor.cta"),
			href: routes.auth.signup.page({ type: "instructor" }),
			tint: "bg-[#e7a93c]/18 text-[#a9761c] dark:text-[#f0bd6a]",
		},
		{
			icon: School,
			title: t("school.title"),
			description: t("school.description"),
			feature: t("showcase.schoolFeature"),
			cta: t("school.cta"),
			href: routes.auth.signup.page({ type: "school" }),
			tint: "bg-[#c2674a]/12 text-[#a8543a] dark:text-[#e08c6e]",
		},
	] as const;

	const offlineModules = ["school", "flashcards", "tests"] as const;
	const offlinePoints = [1, 2, 3] as const;
	const heroFeatures = ["featureOne", "featureTwo", "featureThree"] as const;

	return (
		<div className="min-h-screen overflow-x-clip bg-background text-foreground">
			{/* Hero — editorial paper sheet with a taped photograph */}
			<section className="mx-auto max-w-[1320px] px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8">
				<SiteHero
					index={`${learnersCount} ${t("showcase.students")}`}
					eyebrow={
						<span className="studio-stamp">
							<Sparkles className="size-3.5" />
							{t("hero.badge")}
						</span>
					}
					title={t.rich("hero.heading", {
						accent: (chunks) => (
							<span className="home-highlight">{chunks}</span>
						),
					})}
					description={t("hero.subtitle")}
					actions={
						<>
							<Link
								href={routes.courses.page()}
								className="button-primary min-h-12 gap-2 px-6 text-sm font-black"
							>
								<Sparkles className="size-4" />
								{t("showcase.previewCta")}
								<Arrow className="size-4" />
							</Link>

							<Link
								href={routes.auth.signup.page()}
								className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-card/70 px-6 text-sm font-bold text-foreground backdrop-blur-sm transition hover:border-primary/35 hover:bg-card"
							>
								{t("hero.ctaPrimary")}
								<Arrow className="size-4" />
							</Link>
						</>
					}
					meta={
						<ul className="flex flex-wrap gap-x-5 gap-y-2.5 text-[11px] font-semibold text-muted-foreground">
							{heroFeatures.map((key) => (
								<li key={key} className="inline-flex items-center gap-1.5">
									<span className="flex size-4 items-center justify-center rounded-full bg-primary/12 text-primary">
										<Check className="size-2.5" strokeWidth={3.5} />
									</span>
									{t(`showcase.${key}`)}
								</li>
							))}
						</ul>
					}
					aside={
						<div className="relative mx-auto w-full max-w-[440px] pb-6 pe-3 pt-3 ps-1">
							{/* saffron backing sheet */}
							<div
								aria-hidden="true"
								className="absolute inset-x-4 bottom-0 top-6 rotate-[2.2deg] rounded-[1.7rem] border border-[#e7a93c]/45 bg-[#e7a93c]/12"
							/>

							<div className="relative rotate-[-1.3deg] overflow-hidden rounded-[1.5rem] border border-border bg-muted shadow-[0_30px_60px_-40px_rgba(40,32,20,0.85)]">
								<div className="relative aspect-[4/5] w-full sm:aspect-[16/13]">
									<div
										aria-hidden="true"
										className="absolute inset-0 bg-muted bg-[radial-gradient(circle_at_28%_22%,rgba(15,95,85,0.32),transparent_58%),radial-gradient(circle_at_76%_82%,rgba(231,169,60,0.34),transparent_58%)]"
									/>
									<div
										aria-hidden="true"
										className="pointer-events-none absolute inset-0 bg-[linear-gradient(200deg,rgba(35,32,27,0.02)_38%,rgba(35,32,27,0.45)_100%)]"
									/>
									<span className="absolute start-3 top-3 rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-bold text-white/90 backdrop-blur-md">
										{t("showcase.startHere")}
									</span>
								</div>
							</div>

							{/* taped progress note */}
							<div className="absolute -bottom-1 start-0 w-[188px] -rotate-[2.5deg] rounded-xl border border-border bg-card p-3 shadow-[0_18px_34px_-24px_rgba(40,32,20,0.7)]">
								<span
									aria-hidden="true"
									className="studio-tape -top-2.5 start-1/2 -translate-x-1/2 rounded-[2px]"
									style={{ height: "0.9rem", width: "3.2rem" }}
								/>
								<div className="flex items-center gap-2">
									<span className="flex size-7 items-center justify-center rounded-lg bg-[#e7a93c]/18 text-[#a9761c] dark:text-[#f0bd6a]">
										<Zap className="size-3.5" />
									</span>
									<span className="text-[11px] font-extrabold text-foreground">
										{t("stats.flashcardsLabel")}
									</span>
								</div>
								<div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
									<div className="h-full w-[72%] rounded-full bg-primary" />
								</div>
							</div>
						</div>
					}
				/>
			</section>

			{/* Stats — a hand-ruled ledger strip */}
			<section className="mx-auto max-w-[1320px] px-4 pt-7 pb-2 sm:px-6 lg:px-8">
				<dl className="grid grid-cols-2 overflow-hidden rounded-[1.25rem] border border-border bg-card/70 shadow-[0_18px_40px_-38px_rgba(50,42,28,0.55)] backdrop-blur-sm lg:grid-cols-4">
					{stats.map(({ value, label, icon: Icon, tint }, i) => (
						<div
							key={label}
							className={`flex items-center gap-3 p-4 sm:px-5 sm:py-5 ${
								i % 2 === 1 ? "border-s border-border/70" : ""
							} ${i > 1 ? "border-t border-border/70 lg:border-t-0" : ""} ${
								i > 0 ? "lg:border-s lg:border-border/70" : ""
							}`}
						>
							<span
								className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tint}`}
							>
								<Icon className="size-4.5" />
							</span>

							<div className="min-w-0">
								<dd className="text-lg font-black leading-none tracking-tight text-foreground sm:text-xl">
									{value}
								</dd>

								<dt className="mt-1.5 truncate text-[10.5px] font-semibold text-muted-foreground">
									{label}
								</dt>
							</div>
						</div>
					))}
				</dl>
			</section>

			{/* 1. School Courses Horizontal Row — Video Lesson Card Design */}
			{catalog.courses.length > 0 && (
				<HorizontalCardSection
					id="school-courses"
					title={t("shelves.courses.title")}
					subtitle={t("shelves.courses.subtitle")}
					viewMoreHref={routes.courses.page()}
					viewMoreLabel={viewMoreLabel}
				>
					{catalog.courses.map(({ item, href }) => (
						<HomeCourseCard key={item.id} course={item} href={href} />
					))}
				</HorizontalCardSection>
			)}

			{/* 2. Official School Textbooks Horizontal Row — Book-Spine Layout */}
			{catalog.schoolBooks.length > 0 && (
				<HorizontalCardSection
					id="school-books"
					title={t("shelves.schoolBooks.title")}
					subtitle={t("shelves.schoolBooks.subtitle")}
					viewMoreHref={routes.libraries.page()}
					viewMoreLabel={viewMoreLabel}
					surface="tinted"
				>
					{catalog.schoolBooks.map(({ item, href }) => (
						<HomeSchoolBookCard key={item.id} book={item} href={href} />
					))}
				</HorizontalCardSection>
			)}

			{/* 3. General Books & Guides Horizontal Row — Editorial Overlay Design */}
			{catalog.generalBooks.length > 0 && (
				<HorizontalCardSection
					id="general-books"
					title={t("shelves.generalBooks.title")}
					subtitle={t("shelves.generalBooks.subtitle")}
					viewMoreHref={catalog.generalBooksMoreHref}
					viewMoreLabel={viewMoreLabel}
				>
					{catalog.generalBooks.map(({ item, href }) => (
						<HomeGeneralBookCard key={item.id} book={item} href={href} />
					))}
				</HorizontalCardSection>
			)}

			{/* 4. Smart Flashcards Horizontal Row — Stacked Deck Card Design */}
			{catalog.decks.length > 0 && (
				<HorizontalCardSection
					id="flashcards"
					title={t("shelves.decks.title")}
					subtitle={t("shelves.decks.subtitle")}
					viewMoreHref={routes.decks.page()}
					viewMoreLabel={viewMoreLabel}
					surface="tinted"
				>
					{catalog.decks.map(({ item, href }) => (
						<HomeFlashcardDeckCard key={item.id} deck={item} href={href} />
					))}
				</HorizontalCardSection>
			)}

			{/* 5. General Kankor Forms Horizontal Row — Structured Exam Sheet Design */}
			{catalog.kankorForms.length > 0 && (
				<HorizontalCardSection
					id="kankor-forms"
					title={t("shelves.kankorForms.title")}
					subtitle={t("shelves.kankorForms.subtitle")}
					viewMoreHref={routes.quizzes.page()}
					viewMoreLabel={viewMoreLabel}
				>
					{catalog.kankorForms.map(({ item, href }) => (
						<HomeKankorFormCard key={item.id} quiz={item} href={href} />
					))}
				</HorizontalCardSection>
			)}

			{/* 6. Collaborating Universities & Schools — Campus Card Design */}
			{catalog.partners.length > 0 && (
				<PartnerInstitutionsSection
					institutions={catalog.partners}
					labels={{
						title: t("partners.title"),
						subtitle: t("partners.subtitle"),
						ctaTitle: t("partners.ctaTitle"),
						ctaSubtitle: t("partners.ctaSubtitle"),
						ctaButton: t("partners.ctaButton"),
					}}
				/>
			)}

			{/* Offline Mobile App Highlight */}
			<section className="py-16 sm:py-22">
				<div className="mx-auto grid max-w-[1320px] items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
					<div className="home-frame relative mx-auto w-full max-w-lg p-5 sm:p-8">
						<div className="absolute -start-3 -top-5 flex size-20 items-center justify-center rounded-[26px] bg-[#e7a93c] text-[#2b1d05] shadow-[0_20px_40px_-24px_rgba(90,60,10,0.7)]">
							<CloudDownload className="size-9" />
						</div>

						<div className="rounded-[25px] border border-border bg-card p-5 shadow-[0_24px_50px_-38px_rgba(50,42,28,0.6)] sm:p-7">
							<div className="flex items-center justify-between border-b border-border pb-4">
								<span className="flex items-center gap-2 text-sm font-extrabold text-foreground">
									<WifiOff className="size-5 text-primary" />

									{t("offline.badgeLabel")}
								</span>

								<span className="size-2 rounded-full bg-primary" />
							</div>

							{offlineModules.map((key, index) => (
								<div
									key={key}
									className="mt-4 flex items-center gap-3 rounded-2xl bg-muted/70 p-3"
								>
									<span
										className={`flex size-10 items-center justify-center rounded-xl ${
											index === 0
												? "bg-primary/10 text-primary"
												: index === 1
													? "bg-[#e7a93c]/18 text-[#a9761c] dark:text-[#f0bd6a]"
													: "bg-[#c2674a]/12 text-[#a8543a] dark:text-[#e08c6e]"
										}`}
									>
										{index === 0 ? (
											<BookOpen className="size-5" />
										) : index === 1 ? (
											<Zap className="size-5" />
										) : (
											<FileText className="size-5" />
										)}
									</span>

									<span className="flex-1 text-xs font-bold text-foreground">
										{t(`app.${key}.title`)}
									</span>

									<Check className="size-4 text-primary" />
								</div>
							))}
						</div>
					</div>

					<div>
						<span className="inline-flex rounded-full border border-primary/18 bg-primary/7 px-3 py-1.5 text-[11px] font-extrabold text-primary">
							{t("showcase.offlineLabel")}
						</span>

						<h2 className="mt-5 text-[1.9rem] font-extrabold leading-[1.5] sm:text-[2.5rem]">
							{t("offline.heading")}
						</h2>

						<p className="mt-4 max-w-lg text-sm leading-8 text-muted-foreground">
							{t("offline.subtitle")}
						</p>

						<div className="mt-7 space-y-5">
							{offlinePoints.map((num) => (
								<div key={num} className="flex items-start gap-3">
									<span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
										<Check className="size-4" />
									</span>

									<div>
										<h3 className="text-sm font-bold">
											{t(`offline.point${num}Title`)}
										</h3>

										<p className="mt-1 text-xs leading-6 text-muted-foreground">
											{t(`offline.point${num}Desc`)}
										</p>
									</div>
								</div>
							))}
						</div>

						<a
							href={serverEnv.app.playStoreUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-foreground px-5 py-3 text-xs font-bold text-background transition hover:opacity-90"
						>
							<Play className="size-4" />
							{t("download.getItOn")} Google Play
						</a>
					</div>
				</div>
			</section>

			{/* Educators — three framed, numbered cards */}
			<section
				id="educators"
				className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8 lg:py-22"
			>
				<div className="mb-9 flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
					<div className="max-w-xl">
						<span className="studio-index">{t("showcase.educatorLabel")}</span>

						<h2 className="mt-3 text-2xl font-black leading-[1.5] tracking-tight sm:text-[2rem]">
							{t("educators.heading")}
						</h2>

						<p className="mt-2 text-sm leading-7 text-muted-foreground">
							{t("educators.subtitle")}
						</p>
					</div>

					<span className="hidden shrink-0 items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-[10px] font-extrabold tracking-[0.16em] text-muted-foreground sm:inline-flex">
						01 — 03
					</span>
				</div>

				<div className="grid gap-5 lg:grid-cols-3">
					{roles.map(
						(
							{ icon: Icon, title, description, feature, cta, href, tint },
							i
						) => (
							<div key={title} className="studio-card p-5 sm:p-6">
								<div className="flex items-start justify-between">
									<span
										className={`flex size-12 items-center justify-center rounded-xl ${tint}`}
									>
										<Icon className="size-6" />
									</span>

									<span className="text-[11px] font-black tracking-[0.2em] text-muted-foreground/70">
										{String(i + 1).padStart(2, "0")}
									</span>
								</div>

								<h3 className="mt-5 text-lg font-extrabold text-foreground">
									{title}
								</h3>

								<p className="mt-2.5 flex-1 border-t border-dashed border-border/80 pt-2.5 text-xs leading-7 text-muted-foreground">
									{description}
								</p>

								<p className="mt-4 flex items-center gap-2 text-[11px] font-bold text-primary">
									<Check className="size-3.5" />
									{feature}
								</p>

								<Link
									href={href}
									className="mt-5 inline-flex items-center justify-between rounded-xl bg-muted/70 px-4 py-2.5 text-xs font-bold text-foreground transition hover:bg-primary hover:text-primary-foreground"
								>
									{cta}
									<Arrow className="size-4" />
								</Link>
							</div>
						)
					)}
				</div>
			</section>

			{/* Final CTA */}
			<section className="mx-auto max-w-[1320px] px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
				<div className="home-cta-panel px-6 py-12 text-center sm:px-10 sm:py-16">
					<div className="relative z-10">
						<span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-white/15 bg-white/[.07]">
							<Award className="size-7 text-[#f0bd6a]" />
						</span>

						<h2 className="mx-auto mt-5 max-w-2xl text-2xl font-extrabold leading-[1.5] sm:text-3xl">
							{t("showcase.ctaHeading")}
						</h2>

						<p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-white/65">
							{t("showcase.ctaDescription")}
						</p>

						<div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
							<Link
								href={routes.courses.page()}
								className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#f0bd6a] px-6 text-sm font-black text-[#2b1d05] shadow-[0_16px_30px_-20px_rgba(0,0,0,0.7)] transition hover:-translate-y-0.5 hover:bg-[#f6ca83]"
							>
								{t("showcase.previewCta")}

								<Arrow className="size-4" />
							</Link>

							<Link
								href={routes.courses.page()}
								className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/20 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
							>
								{t("showcase.ctaSecondary")}
							</Link>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
}
