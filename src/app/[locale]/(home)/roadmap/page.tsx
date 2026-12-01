import {
	ArrowLeft,
	ArrowRight,
	BookOpen,
	Compass,
	Route,
	Sparkles,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SiteHero } from "@/app/[locale]/(home)/_components/site-hero";
import { CoverFillImage } from "@/components/blocks/course/cover-image";
import { listPublishedRoadmaps } from "@/components/blocks/roadmap/actions";
import { resolveEntityCardImage } from "@/components/blocks/shared/card-images";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";
import { routes } from "@/lib/routes";
import type { BaseParams } from "@/types/common.types";

/**
 * Public roadmaps page — instructor/admin-authored learning paths. Heroes and
 * cards follow the public «Studio» layer: a paper sheet, framed plates and a
 * numbered route inside each card.
 */
export default async function RoadmapPage({
	params,
}: {
	params: Promise<BaseParams>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations({ locale, namespace: "roadmap" });
	const Arrow = isRtl(locale) ? ArrowLeft : ArrowRight;

	const result = await listPublishedRoadmaps();
	const roadmaps = result.success ? result.data : [];

	return (
		<div className="min-h-screen bg-background px-4 pt-5 pb-14 text-foreground sm:px-6 sm:pt-7 lg:px-8">
			<div className="mx-auto max-w-[1100px]">
				<SiteHero
					index={t("heroMeta", { count: roadmaps.length })}
					eyebrow={
						<span className="studio-stamp">
							<Compass className="size-3.5" />
							{t("title")}
						</span>
					}
					title={t("title")}
					description={t("subtitle")}
					aside={
						<div className="relative mx-auto w-full max-w-[330px] pb-3 pt-4">
							<div
								aria-hidden="true"
								className="absolute inset-x-4 bottom-0 top-7 rotate-[2deg] rounded-[1.3rem] border border-[#e7a93c]/45 bg-[#e7a93c]/12"
							/>

							<div className="studio-card relative rotate-[-1.2deg] p-5 pt-7">
								<span
									aria-hidden="true"
									className="studio-tape -top-3 start-1/2 -translate-x-1/2 -rotate-[3deg] rounded-[2px]"
								/>

								<p className="flex items-center gap-2 border-b border-border/70 pb-3 text-[11px] font-extrabold text-foreground">
									<Route className="size-4 text-primary" />
									{t("title")}
								</p>

								<ol className="mt-3 space-y-2.5">
									{Array.from({ length: 4 }).map((_, i) => (
										<li key={i} className="flex items-center gap-2.5">
											<span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[9px] font-black text-primary">
												{i + 1}
											</span>
											<span
												className={`h-1.5 rounded-full bg-muted ${
													["w-full", "w-4/5", "w-2/3", "w-1/2"][i]
												}`}
											/>
										</li>
									))}
								</ol>

								<div className="mt-4 flex items-center justify-between rounded-lg bg-muted/70 px-3 py-2 text-[10px] font-bold text-muted-foreground">
									<span>{t("coursesCount", { count: roadmaps.length })}</span>
									<Sparkles className="size-3 text-[#a9761c] dark:text-[#f0bd6a]" />
								</div>
							</div>
						</div>
					}
				/>

				{roadmaps.length === 0 ? (
					<section className="studio-card mt-8 items-center p-8 text-center sm:p-12">
						<Route className="mx-auto size-6 text-primary" />
						<h2 className="mt-3 text-xl font-extrabold sm:text-2xl">
							{t("emptyTitle")}
						</h2>
						<p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
							{t("emptyBody")}
						</p>
						<Link
							href={routes.courses.page()}
							className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#e7a93c] px-5 py-3 text-sm font-black text-[#2b1d05] transition hover:bg-[#f0bd6a]"
						>
							<BookOpen className="size-4" />
							{t("cta")}
							<Arrow className="size-4" />
						</Link>
					</section>
				) : (
					<section className="mt-8 space-y-5">
						{roadmaps.map((roadmap) => {
							const cover = resolveEntityCardImage({
								customSrc: roadmap.cover_image_url,
								text: roadmap.title,
								kind: "course",
								seed: roadmap.id,
							});
							return (
								<article
									key={roadmap.id}
									className="studio-card group overflow-hidden"
								>
									<div className="flex flex-col sm:flex-row">
										<div className="p-1.5 pb-0 sm:w-[220px] sm:shrink-0 sm:pe-0">
											<span className="studio-mat relative block h-44 w-full sm:h-full sm:min-h-[210px]">
												<CoverFillImage
													src={cover}
													alt={roadmap.title}
													sizes="(max-width: 640px) 100vw, 220px"
													className="object-cover transition-transform duration-700 group-hover:scale-105"
												/>

												<span className="absolute start-2 top-2 inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
													<Route className="size-2.5" />
													{t("coursesCount", {
														count: roadmap.roadmap_items.length,
													})}
												</span>
											</span>
										</div>

										<div className="flex-1 p-5 sm:p-6">
											<div className="flex items-start gap-3">
												<div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
													<Route className="size-4.5" />
												</div>

												<div className="min-w-0 flex-1">
													<h2 className="text-lg font-extrabold leading-7 sm:text-xl">
														{roadmap.title}
													</h2>

													{roadmap.description ? (
														<p className="mt-1.5 text-sm leading-7 text-muted-foreground">
															{roadmap.description}
														</p>
													) : null}
												</div>
											</div>

											{roadmap.roadmap_items.length > 0 ? (
												<ol className="mt-4 grid gap-1.5 sm:grid-cols-2">
													{roadmap.roadmap_items
														.slice(0, 4)
														.map((item, index) => (
															<li
																key={item.id}
																className="flex items-center gap-2 rounded-lg border border-dashed border-border/80 bg-muted/30 px-2.5 py-1.5 text-xs text-foreground/85"
															>
																<span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-card text-[10px] font-black text-primary ring-1 ring-border">
																	{index + 1}
																</span>
																<span className="truncate">
																	{item.course?.title ?? t("courseFallback")}
																</span>
															</li>
														))}
												</ol>
											) : null}

											{roadmap.roadmap_items.length > 4 ? (
												<p className="mt-2 ps-1 text-[11px] text-muted-foreground">
													{t("moreCourses", {
														count: roadmap.roadmap_items.length - 4,
													})}
												</p>
											) : null}

											<div className="mt-5 flex flex-wrap items-center gap-3 border-t border-dashed border-border/80 pt-4">
												<Link
													href={routes.roadmap.slug.page({
														slug: roadmap.slug,
													})}
													className="inline-flex items-center gap-2 rounded-xl bg-[#e7a93c] px-4 py-2.5 text-sm font-black text-[#2b1d05] transition hover:-translate-y-0.5 hover:bg-[#f0bd6a]"
												>
													{t("viewRoadmap")}
													<Arrow className="size-4" />
												</Link>

												<span className="text-[11px] font-semibold text-muted-foreground">
													{t("coursesCount", {
														count: roadmap.roadmap_items.length,
													})}
												</span>
											</div>
										</div>
									</div>
								</article>
							);
						})}
					</section>
				)}

				<footer className="studio-hero studio-hero--spruce mt-8 flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
					<div className="relative z-10">
						<span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.2em] text-[#f0bd6a]">
							<Compass className="size-3.5" />
							{t("title")}
						</span>
						<p className="mt-2 max-w-xl text-sm leading-7 text-white/75">
							{t("note")}
						</p>
					</div>

					<Link
						href={routes.courses.page()}
						className="relative z-10 inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#f0bd6a] px-5 py-3 text-sm font-black text-[#2b1d05] transition hover:bg-[#f6ca83]"
					>
						<BookOpen className="size-4" />
						{t("cta")}
						<Arrow className="size-4" />
					</Link>
				</footer>
			</div>
		</div>
	);
}
