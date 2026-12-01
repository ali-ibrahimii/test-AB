"use client";

import { CheckCircle2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import z from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { useAppForm } from "@/hooks/use-form";
import { Link } from "@/i18n/navigation";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { forgotPasswordAction } from "./action";

export function ForgotPasswordForm({
	className,
	...props
}: React.ComponentProps<"div">) {
	const t = useTranslations("auth");
	const [serverError, setServerError] = useState<string | null>(null);
	const [success, setSuccess] = useState(false);

	const searchParams = useSearchParams();
	const emailParam = searchParams.get("email") || "";

	const form = useAppForm({
		defaultValues: { email: emailParam },
		onSubmit: async ({ value }) => {
			setServerError(null);
			const result = await forgotPasswordAction(value);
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
						{t("common.successTitle")}
					</h1>
					<p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
						{t("resetPasswordPage.successBody")}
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
						{t("resetPasswordPage.title")}
					</h1>
					<p className="mt-2 text-sm leading-relaxed text-muted-foreground">
						{t("resetPasswordPage.subtitle")}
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
								name="email"
								validators={{ onBlur: z.email(t("validation.invalidEmail")) }}
							>
								{(field) => (
									<field.TextField
										label={t("common.emailLabel")}
										placeholder={t("common.emailPlaceholder")}
										type="email"
										autoComplete="email"
										description={t("resetPasswordPage.emailHint")}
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
									{t("resetPasswordPage.submit")}
								</form.SubmitButton>
								<FieldDescription className="text-center">
									{t("header.resetPassword.prompt")}{" "}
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
