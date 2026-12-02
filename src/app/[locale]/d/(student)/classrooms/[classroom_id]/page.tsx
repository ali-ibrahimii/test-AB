import { setRequestLocale } from "next-intl/server";
import { ClassroomDetailView } from "@/components/blocks/classrooms";
import { PageShell } from "@/components/blocks/dashboard-ui";
import { BaseParams } from "@/types/common.types";

export default async function ClassroomDetailPage({
	params,
}: {
	params: Promise<BaseParams & { classroom_id: string }>;
}) {
	const { locale, classroom_id } = await params;
	setRequestLocale(locale);

	return (
		<PageShell>
			<ClassroomDetailView classroomId={classroom_id} />
		</PageShell>
	);
}
