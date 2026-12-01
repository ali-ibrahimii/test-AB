import { Bell } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader, PageShell } from "@/components/blocks/dashboard-ui";
import { NotificationsCatalog } from "@/components/blocks/notifications";
import { getCurrentUser } from "@/lib/auth/session";
import { BaseParams } from "@/types/common.types";

export default async function NotificationsPage({
	params,
}: {
	params: Promise<BaseParams>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);

	const [t, user] = await Promise.all([
		getTranslations("notifications"),
		getCurrentUser(),
	]);

	return (
		<PageShell>
			<PageHeader
				icon={Bell}
				title={t("title")}
				description={t("description")}
			/>

			<NotificationsCatalog telegramLinked={!!user?.telegram_chat_id} />
		</PageShell>
	);
}
