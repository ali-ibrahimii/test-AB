import type { LucideIcon } from "lucide-react";
import { BookOpen } from "lucide-react";
import { SiteHero } from "@/app/[locale]/(home)/_components/site-hero";

/**
 * Catalogue hero — a paper editorial sheet on the left and a hand-taped
 * specimen index card on the right. Shared by the public catalogue pages.
 */
export function CatalogHero({
	badge,
	title,
	description,
	chips,
	icon: Icon = BookOpen,
	index,
}: {
	badge: string;
	title: string;
	description: string;
	chips: string[];
	icon?: LucideIcon;
	index?: string;
}) {
	return (
		<SiteHero
			index={index}
			title={title}
			description={description}
			eyebrow={
				<span className="studio-stamp">
					<Icon className="size-3.5" aria-hidden="true" />
					{badge}
				</span>
			}
			meta={
				<ul className="flex flex-wrap items-center gap-x-2 gap-y-2">
					{chips.map((chip) => (
						<li key={chip} className="studio-chip">
							{chip}
						</li>
					))}
				</ul>
			}
			aside={
				<div className="relative mx-auto w-full max-w-[380px]">
					{/* back sheet peeking out */}
					<div
						aria-hidden="true"
						className="absolute inset-x-3 top-3 h-full rounded-[1.15rem] border border-border/70 bg-card/60"
					/>

					<div
						className="studio-card relative -rotate-[1.4deg] p-5 pt-7"
						style={{ height: "auto" }}
					>
						{/* tape strips */}
						<span
							aria-hidden="true"
							className="studio-tape -top-3 start-1/2 -translate-x-1/2 -rotate-[3deg] rounded-[2px]"
						/>

						<div className="flex items-center justify-between border-b border-border/70 pb-3">
							<span className="flex items-center gap-2 text-xs font-extrabold text-foreground">
								<span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
									<Icon className="size-4" aria-hidden="true" />
								</span>
								{badge}
							</span>

							{index ? (
								<span className="text-[10px] font-bold tracking-[0.18em] text-muted-foreground">
									{index}
								</span>
							) : null}
						</div>

						<p className="mt-4 text-[15px] font-black leading-7 text-foreground">
							{title}
						</p>

						<ul className="mt-4 space-y-2">
							{chips.slice(0, 3).map((chip, i) => (
								<li
									key={chip}
									className="flex items-center gap-2.5 border-b border-dashed border-border/70 pb-2 text-[11px] font-semibold text-muted-foreground last:border-none last:pb-0"
								>
									<span className="flex size-4 items-center justify-center rounded-full bg-primary/10 text-[9px] font-black text-primary">
										{i + 1}
									</span>
									<span className="truncate">{chip}</span>
									<span className="ms-auto size-1.5 rounded-full bg-[#e7a93c]" />
								</li>
							))}
						</ul>

						<div className="mt-4 flex items-center justify-between rounded-lg bg-muted/70 px-3 py-2 text-[10px] font-bold text-muted-foreground">
							<span>{description.slice(0, 42)}…</span>
							<span className="text-primary">↗</span>
						</div>
					</div>
				</div>
			}
		/>
	);
}
