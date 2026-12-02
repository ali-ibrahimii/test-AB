import { Layers } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
	EmptyPanel,
	PageHeader,
	PageShell,
} from "@/components/blocks/dashboard-ui";
import { EnrolledDeckCard } from "@/components/blocks/spaced-repitation";
import { getActiveLearningDecks } from "@/components/blocks/spaced-repitation/queries";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { routes } from "@/lib/routes";

export default async function MyDecksPage() {
	const [t, user] = await Promise.all([
		getTranslations("spacedRepetition"),
		getCurrentUser(),
	]);

	const decks = user ? await getActiveLearningDecks(user.id) : [];

	return (
		<PageShell>
			<PageHeader
				icon={Layers}
				title={t("myDecks.title")}
				description={
					decks.length > 0
						? t("myDecks.deckCount", { count: decks.length })
						: undefined
				}
			/>

			{decks.length === 0 ? (
				<EmptyPanel
					icon={Layers}
					title={t("empty.title")}
					description={t("empty.subtitle")}
					action={
						<Button
							asChild
							size="sm"
							variant="outline"
							className="rounded-full"
						>
							<Link href={routes.d.decks.page()}>{t("empty.action")}</Link>
						</Button>
					}
				/>
			) : (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{decks.map((deck) => (
						<EnrolledDeckCard key={deck.deckId} deck={deck} />
					))}
				</div>
			)}
		</PageShell>
	);
}
