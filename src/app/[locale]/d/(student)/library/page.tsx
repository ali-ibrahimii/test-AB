import { Library } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { PageHeader, PageShell } from "@/components/blocks/dashboard-ui";
import { LibraryCatalog } from "@/components/blocks/libraries";
import { BaseParams } from "@/types/common.types";
import { LibrarySectionResolver } from "./library-section-resolver";

export default async function StudentLibraryPage({
	params,
}: {
	params: Promise<BaseParams>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);

	const t = await getTranslations("libraries");

	return (
		<PageShell>
			<PageHeader
				icon={Library}
				title={t("title")}
				description={t("description")}
			/>

			<Suspense fallback={<LibraryCatalog fixedCategoryFilter={undefined} />}>
				<LibrarySectionResolver />
			</Suspense>
		</PageShell>
	);
}
