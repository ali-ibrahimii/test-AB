"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale } from "next-intl";
import type * as React from "react";
import { Link } from "@/i18n/navigation";
import { isRtl } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export type HorizontalCardSectionProps = {
	id: string;
	title: string;
	subtitle?: string;
	viewMoreHref: string;
	viewMoreLabel: string;
	children: React.ReactNode;
	surface?: "default" | "tinted";
};

/**
 * Horizontal shelf used on the public Home page. The header is set like a
 * magazine department head: a rotated saffron diamond, the title, a hairline
 * and an underscored "view more" link — no arrow buttons or tab clutter.
 */
export function HorizontalCardSection({
	id,
	title,
	subtitle,
	viewMoreHref,
	viewMoreLabel,
	children,
	surface = "default",
}: HorizontalCardSectionProps) {
	const locale = useLocale();
	const rtl = isRtl(locale);
	const Arrow = rtl ? ArrowLeft : ArrowRight;

	return (
		<section
			id={id}
			data-testid={`home-section-${id}`}
			className={cn(
				"scroll-mt-24 py-8 sm:py-11",
				surface === "tinted" &&
					"border-y border-border/80 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--card)_55%,transparent),transparent)]"
			)}
		>
			<div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
				<div className="mb-5 flex items-end justify-between gap-4">
					<div className="min-w-0 max-w-2xl">
						<h2 className="flex items-start gap-2.5 text-lg font-black leading-[1.6] tracking-tight text-foreground sm:text-[1.45rem]">
							<span
								aria-hidden="true"
								className="mt-2.5 size-2 shrink-0 rotate-45 bg-[#e7a93c]"
							/>
							<span className="min-w-0">{title}</span>
						</h2>

						{subtitle && (
							<p className="mt-1 ps-[1.15rem] text-xs leading-6 text-muted-foreground sm:text-[12.5px]">
								{subtitle}
							</p>
						)}
					</div>

					<Link
						href={viewMoreHref}
						className="group/link inline-flex shrink-0 items-center gap-1.5 border-b border-primary/35 pb-1 text-xs font-extrabold text-primary transition hover:border-primary"
					>
						<span>{viewMoreLabel}</span>
						<Arrow className="size-3.5 transition-transform group-hover/link:translate-x-0.5 rtl:group-hover/link:-translate-x-0.5" />
					</Link>
				</div>

				<div
					data-testid={`home-row-${id}`}
					className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pt-1 pb-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:-mx-2 lg:px-2 [&::-webkit-scrollbar]:hidden"
				>
					{children}
				</div>
			</div>
		</section>
	);
}
