"use client";

import { ArrowLeft, ArrowRight, School, Star } from "lucide-react";
import { useLocale } from "next-intl";
import { CoverFillImage } from "@/components/blocks/course/cover-image";
import { resolveEntityCardImage } from "@/components/blocks/shared/card-images";
import { ratingFromSeed } from "@/components/blocks/shared/entity-card";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";
import { routes } from "@/lib/routes";

export type PartnerInstitution = {
	id: string;
	name: string;
	kind: "university" | "school";
	province: string;
	summary: string;
	collaborationTag: string;
	studentsLabel: string;
	imageSrc: string;
	href?: string;
};

export type PartnerInstitutionsSectionProps = {
	institutions: PartnerInstitution[];
	labels: {
		title: string;
		subtitle: string;
		ctaTitle: string;
		ctaSubtitle: string;
		ctaButton: string;
	};
};

export function PartnerInstitutionsSection({
	institutions,
	labels,
}: PartnerInstitutionsSectionProps) {
	const locale = useLocale();
	const rtl = isRtl(locale);
	const Arrow = rtl ? ArrowLeft : ArrowRight;

	return (
		<section
			id="partners"
			data-testid="home-section-partners"
			className="scroll-mt-24 border-y border-border bg-card/60 py-10 sm:py-14"
		>
			<div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
				{/* Department head — diamond marker, title and hairline */}
				<div className="mb-5 flex items-end justify-between gap-4 border-b border-border/70 pb-4">
					<div className="max-w-2xl min-w-0">
						<h2 className="flex items-start gap-2.5 text-lg font-black leading-[1.6] tracking-tight text-foreground sm:text-[1.45rem]">
							<span
								aria-hidden="true"
								className="mt-2.5 size-2 shrink-0 rotate-45 bg-primary"
							/>
							<span className="min-w-0">{labels.title}</span>
						</h2>
						<p className="mt-1 ps-[1.15rem] text-xs leading-6 text-muted-foreground sm:text-[12.5px]">
							{labels.subtitle}
						</p>
					</div>

					<span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[10px] font-extrabold tracking-[0.16em] text-muted-foreground sm:inline-flex">
						<School className="size-3 text-primary" />
						{institutions.length}
					</span>
				</div>

				{/* Horizontal Campus Cards — Distinct Institutional Design */}
				<div
					data-testid="home-row-partners"
					className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pt-1 pb-3 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:-mx-2 lg:px-2 [&::-webkit-scrollbar]:hidden"
				>
					{institutions.map((item) => {
						const coverSrc = resolveEntityCardImage({
							customSrc: item.imageSrc,
							kind: item.kind === "university" ? "university" : "school",
							seed: item.id,
						});
						const stats = ratingFromSeed(item.id);

						return (
							<Link
								key={item.id}
								href={item.href ?? routes.search.page({ q: item.name })}
								className="studio-card group w-[256px] shrink-0 snap-start overflow-hidden sm:w-[272px]"
							>
								<div className="p-1.5 pb-0">
									<div className="studio-mat relative h-28 w-full">
										<CoverFillImage
											src={coverSrc}
											alt={item.name}
											sizes="(max-width: 640px) 80vw, 280px"
											className="object-cover transition-transform duration-700 group-hover:scale-105"
										/>
										<div
											aria-hidden="true"
											className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20"
										/>
										<span className="absolute end-2 top-2 inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/45 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
											<Star className="size-2.5 fill-[#e7a93c] text-[#e7a93c]" />
											<span>{stats.score}</span>
										</span>
										<span className="absolute bottom-2 start-2 rounded-full border border-border/70 bg-card/85 px-2 py-0.5 text-[9.5px] font-extrabold text-foreground backdrop-blur-md">
											{item.collaborationTag}
										</span>
									</div>
								</div>

								<div className="flex flex-1 flex-col px-3.5 pt-3 pb-3">
									<h3 className="line-clamp-1 text-[13.5px] font-extrabold text-foreground transition-colors group-hover:text-primary">
										{item.name}
									</h3>

									<p className="mt-1 line-clamp-2 text-[10.5px] leading-4.5 text-muted-foreground">
										{item.summary}
									</p>

									<div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-border/80 pt-2 mt-3 text-[10.5px]">
										<span className="font-bold text-foreground/80">
											{item.province}
										</span>
										<span className="truncate text-muted-foreground">
											{item.studentsLabel}
										</span>
									</div>
								</div>
							</Link>
						);
					})}
				</div>

				{/* Institutional Collaboration Banner */}
				<div className="studio-hero studio-hero--spruce relative mt-7 p-5 text-white sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-7">
					<div
						aria-hidden="true"
						className="pointer-events-none absolute inset-x-4 inset-y-4 z-0 rounded-[1.1rem] border border-white/10"
					/>
					<div className="relative z-10 max-w-2xl">
						<span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.2em] text-[#f0bd6a]">
							<School className="size-3.5" />
							{labels.ctaButton}
						</span>
						<h3 className="mt-2 text-base font-extrabold tracking-tight sm:text-lg">
							{labels.ctaTitle}
						</h3>
						<p className="mt-1 text-xs leading-5.5 text-white/70 sm:text-sm">
							{labels.ctaSubtitle}
						</p>
					</div>
					<div className="relative z-10 mt-4 shrink-0 sm:mt-0">
						<Button
							asChild
							size="lg"
							className="h-10 rounded-xl bg-[#e7a93c] px-5 text-xs font-extrabold text-[#2b1d05] shadow-md hover:bg-[#f0bd6a]"
						>
							<Link href={routes.auth.signup.page()}>
								{labels.ctaButton}
								<Arrow className="size-4" />
							</Link>
						</Button>
					</div>
				</div>
			</div>
		</section>
	);
}
