import { Bookmark } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BookmarksCatalog } from "@/components/blocks/bookmarks";
import { PageHeader, PageShell } from "@/components/blocks/dashboard-ui";
import { BaseParams } from "@/types/common.types";

export default async function BookmarksPage({
	params,
}: {
	params: Promise<BaseParams>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);

	const t = await getTranslations("bookmarks");

	return (
		<PageShell>
			<PageHeader
				icon={Bookmark}
				title={t("title")}
				description={t("description")}
			/>

			<BookmarksCatalog />
		</PageShell>
	);
}
