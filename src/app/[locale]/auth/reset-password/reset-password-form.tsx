"use client";

import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import z from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { useAppForm } from "@/hooks/use-form";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { resetPasswordAction } from "./action";

export function ResetPasswordForm({
	className,
	...props
}: React.ComponentProps<"div">) {
	const t = useTranslations("auth");
	const [serverError, setServerError] = useState<string | null>(null);
	const [success, setSuccess] = useState(false);

	const form = useAppForm({
		defaultValues: { password: "", confirmPassword: "" },
		onSubmit: async ({ value }) => {
			if (value.password !== value.confirmPassword) {
				setServerError(t("validation.passwordMismatch"));
				return;
			}
			setServerError(null);
			const result = await resetPasswordAction({ password: value.password });
			if (result.error) {
				setServerError(result.error);
			} else {
				setSuccess(true);
			}
		},
	});

	if (success) {
		return (
			<div className={cn("mx-auto w-full max-w-lg", className)} {...props}>
				<section className="auth-spread p-7 text-center sm:p-9">
					<div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
						<CheckCircle2 className="size-7" aria-hidden="true" />
					</div>
					<h1 className="auth-title mt-5 text-foreground">
						{t("updatePasswordPage.successTitle")}
					</h1>
					<p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
						{t("updatePasswordPage.successBody")}
					</p>
					<p className="mt-6 text-sm">
						<Link
							href={routes.auth.login.page()}
							className="font-semibold text-primary underline-offset-4 hover:underline"
						>
							{t("header.resetPassword.linkText")}
						</Link>
					</p>
				</section>
			</div>
		);
	}

	return (
		<div className={cn("mx-auto w-full max-w-lg", className)} {...props}>
			<section className="auth-spread p-6 sm:p-9">
				<div className="studio-rule mb-6" />
				<header className="mb-6">
					<h1 className="auth-title text-foreground">
						{t("updatePasswordPage.title")}
					</h1>
					<p className="mt-2 text-sm leading-relaxed text-muted-foreground">
						{t("updatePasswordPage.subtitle")}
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
							<form.AppField
								name="password"
								validators={{
									onBlur: z
										.string()
										.min(8, t("validation.passwordTooShort"))
										.refine(
											(v) => /[A-Z]/.test(v) && /[0-9]/.test(v),
											t("validation.passwordWeak")
										),
								}}
							>
								{(field) => (
									<field.TextField
										label={t("common.passwordLabel")}
										type="password"
										autoComplete="new-password"
										description={t("updatePasswordPage.passwordHint")}
									/>
								)}
							</form.AppField>

							<form.AppField
								name="confirmPassword"
								validators={{
									onChange: z.string().min(1, t("validation.required")),
									onBlurListenTo: ["password"],
								}}
							>
								{(field) => (
									<field.TextField
										label={t("common.confirmPasswordLabel")}
										type="password"
										autoComplete="new-password"
									/>
								)}
							</form.AppField>

							{serverError && (
								<Alert variant="destructive">
									<AlertDescription>{serverError}</AlertDescription>
								</Alert>
							)}

							<Field>
								<form.Subscribe>
									{(state) => (
										<>
											<form.SubmitButton
												className="button-primary min-h-12 w-full rounded-xl text-sm font-bold"
												disabled={
													!state.values.password ||
													state.values.password !== state.values.confirmPassword
												}
											>
												{t("updatePasswordPage.submit")}
											</form.SubmitButton>
										</>
									)}
								</form.Subscribe>
								<FieldDescription className="text-center">
									<Link
										href={routes.auth.login.page()}
										className="font-semibold text-primary underline-offset-4 hover:underline"
									>
										{t("header.resetPassword.linkText")}
									</Link>
								</FieldDescription>
							</Field>
						</FieldGroup>
					</form>
				</form.AppForm>
			</section>
		</div>
	);
}
