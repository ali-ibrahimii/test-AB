"use client";

import { motion } from "framer-motion";
import {
	ArrowLeft,
	ArrowRight,
	Award,
	BadgeCheck,
	BookOpen,
	Flame,
	GraduationCap,
	Sparkles,
	WifiOff,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { useAboutMotion } from "./about-motion";

/** About hero — a printed paper sheet with a taped study record on the right. */
export function AboutHeroSection({ isRtl }: { isRtl: boolean }) {
	const t = useTranslations("aboutUs");
	const tApp = useTranslations("app");
	const aboutMotion = useAboutMotion();
	const Arrow = isRtl ? ArrowLeft : ArrowRight;

	const highlights = [
		{ key: "offline", icon: WifiOff },
		{ key: "sync", icon: Sparkles },
		{ key: "certified", icon: Award },
	] as const;

	return (
		<section className="mx-auto max-w-[1320px] px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8">
			<div className="studio-hero">
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-5 bottom-5 top-5 z-0 rounded-[1.4rem] border border-foreground/6"
				/>

				<div className="relative z-10 grid items-center gap-12 px-5 py-11 sm:px-9 sm:py-14 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.94fr)] lg:gap-14 lg:px-12 lg:py-16">
					<motion.div
						variants={aboutMotion.stagger}
						initial="hidden"
						animate="show"
						className="max-w-[560px]"
					>
						<motion.span
							variants={aboutMotion.item}
							className="studio-index block"
						>
							{t("hero.panel.eyebrow")}
						</motion.span>

						<motion.div variants={aboutMotion.item} className="mt-4">
							<span className="studio-stamp">
								<GraduationCap className="size-3.5" />
								{t("hero.badge")}
							</span>
						</motion.div>

						<motion.h1
							variants={aboutMotion.item}
							className="studio-hero-title mt-4"
						>
							{t.rich("hero.title", {
								accent: (chunks) => (
									<span className="home-highlight">{chunks}</span>
								),
							})}
						</motion.h1>

						<motion.div
							variants={aboutMotion.item}
							className="studio-rule mt-5 max-w-[420px]"
						/>

						<motion.p
							variants={aboutMotion.item}
							className="mt-4 max-w-[520px] text-sm leading-8 text-muted-foreground sm:text-[15px]"
						>
							{t("hero.subtitle")}
						</motion.p>

						<motion.div
							variants={aboutMotion.item}
							className="mt-7 flex flex-col gap-2.5 sm:flex-row"
						>
							<Link
								href={routes.courses.page()}
								className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#e7a93c] px-6 text-sm font-black text-[#2b1d05] shadow-[0_18px_30px_-22px_rgba(90,60,10,.75)] transition hover:-translate-y-0.5 hover:bg-[#f0bd6a]"
							>
								<Sparkles className="size-4" />
								{t("hero.cta.primary")}
								<Arrow className="size-4" />
							</Link>

							<Link
								href="#demo"
								className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-bold text-foreground transition hover:border-primary/35 hover:bg-muted/60"
							>
								{t("hero.cta.secondary")}
							</Link>
						</motion.div>

						<motion.div
							variants={aboutMotion.item}
							className="mt-7 flex flex-wrap gap-x-5 gap-y-3 border-t border-border/70 pt-5 text-[11px] font-semibold text-muted-foreground"
						>
							{highlights.map(({ key, icon: Icon }) => (
								<span key={key} className="inline-flex items-center gap-2">
									<span className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-primary">
										<Icon className="size-3" />
									</span>
									{t(`features.${key}.title`)}
								</span>
							))}
						</motion.div>
					</motion.div>

					{/* Study record — a taped sheet that mirrors the real product */}
					<motion.div
						variants={aboutMotion.card}
						initial="hidden"
						animate="show"
						className="relative mx-auto w-full max-w-[430px] pb-4 pt-3"
					>
						<div
							aria-hidden="true"
							className="absolute inset-x-4 bottom-0 top-7 rotate-[2deg] rounded-[1.4rem] border border-[#e7a93c]/45 bg-[#e7a93c]/12"
						/>

						<div className="studio-card relative rotate-[-1.2deg] p-5 pt-7">
							<span
								aria-hidden="true"
								className="studio-tape -top-3 start-1/2 -translate-x-1/2 -rotate-[3deg] rounded-[2px]"
							/>

							<div className="flex items-center justify-between border-b border-border/70 pb-3">
								<span className="flex items-center gap-2 text-[11px] font-extrabold text-foreground">
									<span className="flex size-6 items-center justify-center rounded-lg bg-primary/10 text-primary">
										<BookOpen className="size-3.5" />
									</span>
									{t("hero.panel.eyebrow")}
								</span>

								<span className="flex items-center gap-1.5 rounded-full bg-[#e7a93c]/15 px-2.5 py-1 text-[10px] font-extrabold text-[#a9761c] dark:text-[#f0bd6a]">
									<Flame className="size-3" />
									{t("hero.panel.streakValue")}
								</span>
							</div>

							<div className="pt-4">
								<div className="flex items-end justify-between gap-3">
									<p className="text-sm font-extrabold text-foreground">
										{t("hero.panel.title")}
									</p>

									<span className="text-lg font-black text-primary">
										{t("hero.panel.progressValue")}
									</span>
								</div>

								<div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
									<motion.div
										className="h-full rounded-full bg-primary"
										initial={{ width: 0 }}
										animate={{ width: "76%" }}
										transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
									/>
								</div>

								<div className="mt-4 grid grid-cols-2 gap-2.5">
									<div className="rounded-xl border border-dashed border-border bg-muted/40 p-3">
										<p className="text-[10px] text-muted-foreground">
											{t("hero.panel.lesson")}
										</p>

										<p className="mt-1 text-sm font-extrabold text-foreground">
											{t("hero.panel.lessonValue")}
										</p>
									</div>

									<div className="rounded-xl border border-dashed border-border bg-muted/40 p-3">
										<p className="text-[10px] text-muted-foreground">
											{t("hero.panel.quiz")}
										</p>

										<p className="mt-1 text-sm font-extrabold text-foreground">
											{t("hero.panel.quizValue")}
										</p>
									</div>
								</div>
							</div>

							<div className="mt-4 flex items-start gap-3 rounded-xl border border-[#e7a93c]/30 bg-[#e7a93c]/[.08] p-3.5">
								<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#e7a93c]/20 text-[#a9761c] dark:text-[#f0bd6a]">
									<Award className="size-4" />
								</span>

								<div className="min-w-0">
									<p className="text-[11px] font-extrabold text-foreground">
										{t("hero.panel.certificate")}
									</p>

									<p className="mt-1 text-[10px] leading-5 text-muted-foreground">
										{t("hero.panel.certificateDesc")}
									</p>
								</div>

								<span className="flex shrink-0 items-center gap-1 rounded-full bg-card px-2 py-1 text-[9px] font-bold text-primary ring-1 ring-border">
									<BadgeCheck className="size-3" />
									{t("hero.panel.verified")}
								</span>
							</div>
						</div>

						<div className="absolute -top-1 start-0 hidden rotate-[-3deg] items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[10px] font-extrabold shadow-[0_14px_26px_-20px_rgba(40,32,20,.8)] sm:flex">
							<span className="rounded bg-[#e7a93c]/18 p-1 text-[#a9761c] dark:text-[#f0bd6a]">
								<Sparkles className="size-3" />
							</span>
							{tApp("name")}
						</div>
					</motion.div>
				</div>
			</div>
		</section>
	);
}
