import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SiteHeroProps = {
	/** Small editorial label rendered above the title, e.g. "۰۱ — کتابخانه". */
	index?: ReactNode;
	eyebrow?: ReactNode;
	title: ReactNode;
	description?: ReactNode;
	/** Primary/secondary buttons. */
	actions?: ReactNode;
	/** Small row of facts or feature list under the actions. */
	meta?: ReactNode;
	/** Right column: photograph, specimen card or carousel. */
	aside?: ReactNode;
	/** Extra full-width body rendered under the copy (e.g. a search field). */
	children?: ReactNode;
	tone?: "paper" | "spruce";
	className?: string;
};

/**
 * Shared editorial hero for the public site. A warm paper sheet with ruled
 * hairlines, a numbered index and an optional floating specimen on the right.
 * `spruce` swaps the sheet for the deep green closing-panel tone.
 */
export function SiteHero({
	index,
	eyebrow,
	title,
	description,
	actions,
	meta,
	aside,
	children,
	tone = "paper",
	className,
}: SiteHeroProps) {
	const spruce = tone === "spruce";

	return (
		<section
			className={cn("studio-hero", spruce && "studio-hero--spruce", className)}
		>
			{/* Offset hairline frame — the "printed sheet" detail */}
			<div
				aria-hidden="true"
				className={cn(
					"pointer-events-none absolute inset-x-5 bottom-5 top-5 z-0 rounded-[1.4rem] border",
					spruce ? "border-white/8" : "border-foreground/6"
				)}
			/>

			<div
				className={cn(
					"relative z-10 grid items-center gap-10 px-5 py-10 sm:px-9 sm:py-12 lg:gap-14 lg:px-12 lg:py-14",
					aside && "lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)]"
				)}
			>
				<div className="max-w-[560px]">
					{index ? <span className="studio-index">{index}</span> : null}

					{eyebrow ? (
						<div className={index ? "mt-4" : undefined}>{eyebrow}</div>
					) : null}

					<h1 className={cn("studio-hero-title", (index || eyebrow) && "mt-4")}>
						{title}
					</h1>

					<div className="studio-rule mt-5 max-w-[420px]" />

					{description ? (
						<p
							className={cn(
								"mt-4 max-w-[520px] text-sm leading-8 sm:text-[15px]",
								spruce ? "text-white/70" : "text-muted-foreground"
							)}
						>
							{description}
						</p>
					) : null}

					{children ? <div className="mt-6">{children}</div> : null}

					{actions ? (
						<div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
							{actions}
						</div>
					) : null}

					{meta ? (
						<div
							className={cn(
								"mt-7 border-t pt-5",
								spruce ? "border-white/12" : "border-border/70"
							)}
						>
							{meta}
						</div>
					) : null}
				</div>

				{aside ? <div className="relative">{aside}</div> : null}
			</div>
		</section>
	);
}
