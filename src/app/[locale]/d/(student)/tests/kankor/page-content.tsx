"use client";

import { ClipboardList } from "lucide-react";
import { useMessages, useTranslations } from "next-intl";
import * as React from "react";
import { EmptyPanel } from "@/components/blocks/dashboard-ui";
import { KankorExam } from "./_components/kankor-exam";
import { buildKankorExam } from "./_data/kankor-exam";

export function KankorExamPageContent() {
	const t = useTranslations("kankorExam");
	const messages = useMessages() as {
		content?: { kankorExam?: { questions?: unknown } };
	};

	const exam = React.useMemo(
		() => buildKankorExam(messages.content?.kankorExam?.questions),
		[messages]
	);

	if (exam.questions.length === 0) {
		return (
			<div className="mx-auto w-full max-w-3xl p-4 md:p-8">
				<EmptyPanel
					icon={ClipboardList}
					title={t("title")}
					description={t("introDescription")}
				/>
			</div>
		);
	}

	return <KankorExam exam={exam} />;
}
