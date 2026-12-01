"use client";

import {
	BookOpenCheck,
	GraduationCap,
	ShieldCheck,
	Sparkles,
	UsersRound,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * The dark spruce "page" of the auth spread: editorial pitch, benefits and a
 * quiet trust note. Shared by login and signup so both read as one document.
 */
export function AuthPromoPanel({ className }: { className?: string }) {
	const t = useTranslations("auth");

	const benefits = [
		{ icon: BookOpenCheck, text: t("signupPromo.benefitCourses") },
		{ icon: Sparkles, text: t("signupPromo.benefitRoadmaps") },
		{ icon: UsersRound, text: t("signupPromo.benefitCommunity") },
	];

	return (
		<aside
			className={cn(
				"auth-aside flex-col justify-between gap-8 p-7 sm:p-9 lg:p-10",
				className
			)}
		>
			<div className="relative z-10">
				<span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[11px] font-bold text-white/90 backdrop-blur-sm">
					<GraduationCap
						className="size-3.5 text-[#f0bd6a]"
						aria-hidden="true"
					/>
					{t("signupPromo.eyebrow")}
				</span>
				<h2 className="mt-6 max-w-sm text-2xl font-extrabold leading-[1.55] tracking-tight text-[#fbf7ef] sm:text-[1.7rem]">
					{t("signupPromo.title")}
				</h2>
				<p className="mt-3 max-w-sm text-sm leading-relaxed text-white/70">
					{t("signupPromo.description")}
				</p>
				<ul className="mt-8 space-y-3.5">
					{benefits.map(({ icon: Icon, text }) => (
						<li
							key={text}
							className="flex items-start gap-3 text-sm leading-relaxed text-white/85"
						>
							<span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-[#f0bd6a]">
								<Icon className="size-4" aria-hidden="true" />
							</span>
							<span>{text}</span>
						</li>
					))}
				</ul>
			</div>
			<div className="relative z-10 flex items-start gap-2 border-t border-white/15 pt-5 text-xs leading-relaxed text-white/60">
				<ShieldCheck
					className="mt-0.5 size-4 shrink-0 text-[#f0bd6a]"
					aria-hidden="true"
				/>
				{t("signupPromo.footer")}
			</div>
		</aside>
	);
}
