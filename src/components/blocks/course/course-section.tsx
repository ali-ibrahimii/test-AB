import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type CourseSectionProps = {
	id?: string;
	title: string;
	description?: string;
	icon: LucideIcon;
	/** Optional content pinned to the far end of the rule (chips, counters). */
	action?: ReactNode;
	className?: string;
	children: ReactNode;
};

/**
 * Editorial section frame for a course page: a hairline rule, a framed icon
 * and the title, with everything the section holds underneath. Shared by the
 * public course page (server) and the course detail view (client).
 */
export function CourseSection({
	id,
	title,
	description,
	icon: Icon,
	action,
	className,
	children,
}: CourseSectionProps) {
	return (
		<section id={id} className={cn("scroll-mt-28", className)}>
			<header className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-border/70 pb-4">
				<div className="flex min-w-0 items-center gap-3">
					<span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-[0_1px_0_rgba(255,255,255,.7)_inset]">
						<Icon
							className="size-[18px]"
							strokeWidth={1.8}
							aria-hidden="true"
						/>
					</span>

					<div className="min-w-0">
						<h2 className="text-lg font-extrabold leading-tight text-foreground sm:text-xl">
							{title}
						</h2>

						{description ? (
							<p className="mt-0.5 truncate text-xs text-muted-foreground">
								{description}
							</p>
						) : null}
					</div>
				</div>

				{action}
			</header>

			{children}
		</section>
	);
}
