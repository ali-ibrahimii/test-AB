import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Shared chrome for the student dashboard pages: one container width, one
 * header lockup (gradient tile + title + description + actions), one panel
 * card and one empty state. Keeps every `/d/*` screen looking like the same
 * product without duplicating the same Tailwind chain everywhere.
 */

export function PageShell({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={cn(
				"mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6 lg:p-8",
				className
			)}
		>
			{children}
		</div>
	);
}

export function PageHeader({
	icon: Icon,
	title,
	description,
	actions,
}: {
	icon: LucideIcon;
	title: string;
	description?: string;
	actions?: ReactNode;
}) {
	return (
		<header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<div className="flex min-w-0 items-start gap-3.5">
				<span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#725bff_0%,#6a5cf0_45%,#36c6ab_100%)] text-white shadow-lg shadow-primary/20">
					<Icon className="size-5" />
				</span>
				<div className="min-w-0">
					<h1 className="text-2xl leading-tight font-black tracking-tight text-foreground">
						{title}
					</h1>
					{description ? (
						<p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
							{description}
						</p>
					) : null}
				</div>
			</div>
			{actions ? (
				<div className="flex shrink-0 flex-wrap items-center gap-2">
					{actions}
				</div>
			) : null}
		</header>
	);
}

/** Section label with a slim rule tick, used above panels/blocks. */
export function SectionHeading({
	title,
	action,
}: {
	title: string;
	action?: ReactNode;
}) {
	return (
		<div className="mb-3 flex items-center justify-between gap-3">
			<div className="flex items-center gap-2.5">
				<span
					aria-hidden="true"
					className="h-3.5 w-1 rounded-full bg-primary"
				/>
				<h2 className="text-sm font-bold tracking-tight text-foreground">
					{title}
				</h2>
			</div>
			{action}
		</div>
	);
}

export function Panel({
	title,
	description,
	icon: Icon,
	action,
	children,
	className,
	bodyClassName,
}: {
	title?: string;
	description?: string;
	icon?: LucideIcon;
	action?: ReactNode;
	children: ReactNode;
	className?: string;
	bodyClassName?: string;
}) {
	return (
		<Card
			className={cn(
				"gap-0 overflow-hidden rounded-[1.5rem] border-border/70 py-0 shadow-xs",
				className
			)}
		>
			{title || action ? (
				<div className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
					<div className="flex min-w-0 items-center gap-2.5">
						{Icon ? (
							<span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
								<Icon className="size-4" />
							</span>
						) : null}
						<div className="min-w-0">
							<h2 className="truncate text-sm font-bold tracking-tight text-foreground">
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
				</div>
			) : null}
			<div className={cn("min-w-0", bodyClassName)}>{children}</div>
		</Card>
	);
}

export function EmptyPanel({
	icon: Icon,
	title,
	description,
	action,
	className,
}: {
	icon: LucideIcon;
	title: string;
	description?: string;
	action?: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={cn(
				"flex flex-col items-center gap-1.5 rounded-[1.5rem] border border-dashed border-border/80 bg-card/60 px-6 py-14 text-center",
				className
			)}
		>
			<span className="mb-1 grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
				<Icon className="size-5" />
			</span>
			<p className="text-sm font-semibold text-foreground">{title}</p>
			{description ? (
				<p className="max-w-md text-xs leading-5 text-muted-foreground">
					{description}
				</p>
			) : null}
			{action ? <div className="mt-2">{action}</div> : null}
		</div>
	);
}

export function MetricTile({
	icon: Icon,
	label,
	value,
	tone,
}: {
	icon: LucideIcon;
	label: string;
	value: string | number;
	tone?: string;
}) {
	return (
		<div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
			<span
				className={cn(
					"inline-flex size-9 items-center justify-center rounded-xl ring-1",
					tone ??
						"bg-primary/10 text-primary ring-primary/15 dark:bg-primary/15"
				)}
			>
				<Icon className="size-4" />
			</span>
			<p className="mt-3.5 text-2xl leading-none font-black tracking-tight tabular-nums">
				{value}
			</p>
			<p className="mt-1.5 text-xs leading-4 font-medium text-muted-foreground">
				{label}
			</p>
		</div>
	);
}
