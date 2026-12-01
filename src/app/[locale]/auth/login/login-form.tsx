"use client";

import { useStore } from "@tanstack/react-form";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import z from "zod";
import { AuthPromoPanel } from "@/app/[locale]/auth/_components/auth-promo-panel";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldGroup,
	FieldLabel,
	FieldSeparator,
} from "@/components/ui/field";
import { useAppForm } from "@/hooks/use-form";
import { Link } from "@/i18n/navigation";
import { getDashboardPath } from "@/lib/auth/auth.util";
import { clientEnv } from "@/lib/env/client-env";
import { routes } from "@/lib/routes";
import { safeNextPath } from "@/lib/security/redirect";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { loginAction } from "./action";

export function LoginForm({
	className,
	...props
}: React.ComponentProps<"div">) {
	const t = useTranslations("auth");
	const locale = useLocale();
	const router = useRouter();
	const [serverError, setServerError] = useState<string | null>(null);
	const [googleLoading, setGoogleLoading] = useState(false);
	const searchParams = useSearchParams();
	// `?next=` is user-controlled: never hand it to window.location raw.
	const nextPath = safeNextPath(searchParams.get("next"), "");

	useEffect(() => {
		const parseError = () => {
			const code = searchParams.get("errorCode");
			const msg = searchParams.get("errorMsg");
			if (code) {
				const key = `common.${code}` as const;
				toast.error(t.has(key) ? t(key) : msg || code);
			} else if (msg) {
				toast.error(msg);
			}
		};
		const timer = setTimeout(parseError, 500);
		return () => clearTimeout(timer);
	}, [searchParams, t]);

	const form = useAppForm({
		defaultValues: { email: "", password: "" },
		onSubmit: async ({ value }) => {
			setServerError(null);
			const result = await loginAction(value);
			if (result.error) {
				if (result.code === "email_not_confirmed") {
					router.push(
						routes.auth.confirmEmail.page({ email: value.email }, { locale })
					);
					return;
				}
				// Actions may return either a translation key (e.g. the
				// rate-limit guard) or a raw provider message.
				setServerError(t.has(result.error) ? t(result.error) : result.error);
			} else {
				// If profile is null (e.g. brand-new user where trigger hasn't fired yet),
				// fall back to the default dashboard so we don't loop back to login.
				const dashPath = result.user
					? getDashboardPath(result.user, locale)
					: routes.d.page(undefined, { locale });
				const nextParam = nextPath || dashPath;
				window.location.href = nextParam;
			}
		},
	});

	const email = useStore(form.baseStore, (s) => s.values.email);

	async function handleGoogleSignIn() {
		setGoogleLoading(true);
		const supabase = createClient();

		const redirectUrl = new URL("/api/auth/callback", clientEnv.app.address);
		if (nextPath) {
			redirectUrl.searchParams.set("next", nextPath);
		}

		const { data } = await supabase.auth.signInWithOAuth({
			provider: "google",
			options: {
				redirectTo: redirectUrl.toString(),
			},
		});
		setGoogleLoading(false);
	}

	return (
		<div className={cn("mx-auto w-full max-w-5xl", className)} {...props}>
			<section className="auth-spread grid md:grid-cols-[1.04fr_0.96fr]">
				<div className="auth-sheet p-5 sm:p-8 lg:p-10">
					<div className="mx-auto flex w-full max-w-sm flex-col">
						<div className="studio-rule mb-6" />
						<header className="mb-6">
							<span className="studio-stamp">{t("login")}</span>
							<h1 className="auth-title mt-4 text-foreground">
								{t("loginPage.title")}
							</h1>
							<p className="mt-2 text-sm leading-relaxed text-muted-foreground">
								{t("loginPage.subtitle")}
							</p>
						</header>

						<form.AppForm>
							<form
								onSubmit={(e) => {
									e.preventDefault();
									e.stopPropagation();
									form.handleSubmit();
								}}
							>
								<FieldGroup>
									<Field>
										<Button
											variant="outline"
											type="button"
											className="min-h-11 w-full rounded-xl"
											onClick={handleGoogleSignIn}
											disabled={googleLoading}
										>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												viewBox="0 0 24 24"
												className="size-4"
											>
												<path
													d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
													fill="currentColor"
												/>
											</svg>
											{t("loginPage.googleButton")}
										</Button>
									</Field>

									<FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
										{t("common.orDivider")}
									</FieldSeparator>

									<form.AppField
										name="email"
										validators={{
											onBlur: z.email(t("validation.invalidEmail")),
										}}
									>
										{(field) => (
											<field.TextField
												label={t("common.emailLabel")}
												placeholder={t("common.emailPlaceholder")}
												type="email"
												autoComplete="email"
											/>
										)}
									</form.AppField>

									<form.AppField
										name="password"
										validators={{
											onBlur: z.string().min(1, t("validation.required")),
										}}
									>
										{(field) => (
											<field.PasswordField
												label={t("common.passwordLabel")}
												autoComplete="current-password"
												renderLable={({ label }) => (
													<div className="flex w-full items-center justify-between gap-2">
														<FieldLabel htmlFor={field.name}>
															{label}
														</FieldLabel>
														<Link
															href={routes.auth.forgotPassword.page(
																email ? { email } : undefined
															)}
															className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
														>
															{t("loginPage.forgotPassword")}
														</Link>
													</div>
												)}
											/>
										)}
									</form.AppField>

									{serverError && (
										<Alert variant="destructive">
											<AlertDescription>{serverError}</AlertDescription>
										</Alert>
									)}

									<Field>
										<form.SubmitButton className="button-primary min-h-12 w-full rounded-xl text-sm font-bold">
											{t("loginPage.submit")}
										</form.SubmitButton>
										<FieldDescription className="text-center">
											{t("header.login.prompt")}{" "}
											<Link
												href={routes.auth.signup.page()}
												className="font-semibold text-primary underline-offset-4 hover:underline"
											>
												{t("header.login.linkText")}
											</Link>
										</FieldDescription>
									</Field>
								</FieldGroup>
							</form>
						</form.AppForm>
					</div>
				</div>

				<AuthPromoPanel className="hidden md:flex" />
			</section>

			<FieldDescription className="mt-4 px-4 text-center text-xs leading-relaxed">
				{t.rich("footer.agreeToTerms", {
					termsLink: (chunks) => (
						<Link
							href={routes.termsOfUse.page()}
							className="underline underline-offset-4"
						>
							{chunks}
						</Link>
					),
					privacyLink: (chunks) => (
						<Link
							href={routes.privacyPolicy.page()}
							className="underline underline-offset-4"
						>
							{chunks}
						</Link>
					),
				})}
			</FieldDescription>
		</div>
	);
}
