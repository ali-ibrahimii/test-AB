import { Coins, Wallet } from "lucide-react";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
	getCreditLedger,
	getPurchaseHistory,
	getSellerEarnings,
	WalletView,
} from "@/components/blocks/credits";
import { PageHeader, PageShell } from "@/components/blocks/dashboard-ui";
import { getCurrentUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";
import { BaseParams } from "@/types/common.types";

export default async function WalletPage({
	params,
}: {
	params: Promise<BaseParams>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);

	const user = await getCurrentUser();
	if (!user) redirect(routes.auth.login.page(undefined, { locale }));

	const [ledgerResult, purchasesResult, earningsResult] = await Promise.all([
		getCreditLedger(user.id),
		getPurchaseHistory(user.id),
		getSellerEarnings({ profileId: user.id }),
	]);

	const t = await getTranslations("credits.wallet");

	return (
		<PageShell>
			<PageHeader
				icon={Wallet}
				title={t("title")}
				description={t("subtitle")}
			/>

			<section className="studio-hero studio-hero--spruce rounded-[1.6rem] p-6 md:p-7">
				<div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
					<div>
						<p className="text-[11px] font-bold tracking-[0.18em] text-white/55 uppercase">
							{t("balanceLabel")}
						</p>
						<p className="mt-2 text-4xl leading-none font-black tracking-tight text-[#f0bd6a] tabular-nums">
							{t("balanceCredits", { count: user.credit_balance })}
						</p>
					</div>
					<span className="grid size-14 place-items-center rounded-2xl border border-white/15 bg-white/5 text-[#f0bd6a] backdrop-blur">
						<Coins className="size-6" />
					</span>
				</div>
			</section>

			<WalletView
				userId={user.id}
				ledger={ledgerResult.success ? ledgerResult.data : []}
				purchases={purchasesResult.success ? purchasesResult.data : []}
				sales={earningsResult.success ? earningsResult.data.sales : []}
				totalEarned={
					earningsResult.success ? earningsResult.data.totalCredits : 0
				}
			/>
		</PageShell>
	);
}
