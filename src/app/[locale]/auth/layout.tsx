import { setRequestLocale } from "next-intl/server";
import { LogoBlueRounded } from "@/components/logos/logos";
import { LocaleSwitcher } from "@/components/widgets/locale-switcher";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { BaseParams } from "@/types/common.types";

export default async function Layout({
	children,
	params,
}: {
	children: React.ReactNode;
	params: Promise<BaseParams>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);

	return (
		<div className="site-theme auth-page relative flex min-h-svh flex-col text-foreground">
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -top-40 start-1/2 size-[30rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"
			/>
			<header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-7 sm:py-6">
				<Link
					href={routes.home.page(undefined, { locale })}
					aria-label="Kankor"
					className="group inline-flex min-w-0 items-center gap-2.5 transition-opacity hover:opacity-85"
				>
					<LogoBlueRounded className="size-9 shrink-0 transition-transform duration-300 group-hover:-rotate-3 sm:size-10" />
					<span className="truncate text-sm font-extrabold tracking-tight text-foreground sm:text-base">
						Abzar Kankor
					</span>
				</Link>
				<LocaleSwitcher />
			</header>
			<main className="relative z-10 flex flex-1 items-center px-4 pb-7 sm:px-7 sm:pb-10">
				{children}
			</main>
		</div>
	);
}
