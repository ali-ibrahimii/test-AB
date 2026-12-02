import {
	ArrowLeft,
	BookOpen,
	Download,
	FileText,
	GraduationCap,
	Tag,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { BookmarkButton } from "@/components/blocks/bookmarks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import type { LibraryDetail } from "@/types/queries.types";

export type LibraryDetailViewProps = {
	book: LibraryDetail;
	backHref: string;
	backLabel: string;
};

/** Shared library book detail view — rendered by both the public
 * /libraries/[slug] page and the student dashboard /d/library/[slug] page. */
export async function LibraryDetailView({
	book,
	backHref,
	backLabel,
}: LibraryDetailViewProps) {
	const t = await getTranslations("libraries");

	return (
		<div className="mx-auto flex w-full max-w-6xl flex-col gap-5 p-4 md:p-6 lg:p-8">
			{/* Back navigation */}
			<div className="flex items-center justify-between gap-2">
				<Button
					asChild
					variant="ghost"
					size="sm"
					className="rounded-full text-muted-foreground hover:text-foreground"
				>
					<Link href={backHref}>
						<ArrowLeft className="size-4 rtl:rotate-180" />
						{backLabel}
					</Link>
				</Button>
				<BookmarkButton itemType="library" itemId={book.id} />
			</div>

			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
				{/* Reader */}
				<div className="lg:col-span-2">
					<Card className="gap-0 overflow-hidden rounded-[1.5rem] border-border/70 py-0 shadow-xs">
						<div className="flex items-center justify-between gap-3 border-b border-border/60 bg-muted/40 px-5 py-3.5">
							<div className="flex items-center gap-2.5">
								<span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
									<FileText className="size-4" />
								</span>
								<span className="text-sm font-bold tracking-tight text-foreground">
									{t("viewPdf")}
								</span>
							</div>
							<Badge
								variant="outline"
								className="rounded-full font-mono text-[10px] tracking-[0.16em] text-muted-foreground"
							>
								PDF
							</Badge>
						</div>
						<div className="relative aspect-3/4 min-h-[500px] w-full bg-muted sm:min-h-[600px] lg:min-h-[750px]">
							<iframe
								src={`${book.uri}#toolbar=1`}
								className="absolute inset-0 size-full border-0"
								title={book.title}
							/>
							{/* Fallback when the browser cannot embed the PDF */}
							<div className="pointer-events-none absolute inset-0 z-[-1] flex flex-col items-center justify-center gap-2 p-6 text-center">
								<FileText className="size-12 text-muted-foreground/40" />
								<p className="text-sm font-semibold text-foreground">
									{t("noPdfViewer")}
								</p>
								<Button asChild size="sm" className="pointer-events-auto mt-2">
									<a href={book.uri} target="_blank" rel="noopener noreferrer">
										{t("open")}
									</a>
								</Button>
							</div>
						</div>
					</Card>
				</div>

				{/* Details */}
				<div className="flex flex-col gap-4 lg:sticky lg:top-20">
					<Card className="gap-0 overflow-hidden rounded-[1.5rem] border-border/70 py-0 shadow-xs">
						<div className="relative overflow-hidden bg-[linear-gradient(140deg,#0a241f_0%,#10302a_56%,#12332e_100%)] p-5 text-white">
							<div
								aria-hidden="true"
								className="pointer-events-none absolute inset-0 opacity-[0.08]"
								style={{
									backgroundImage:
										"radial-gradient(circle, #ffffff 1px, transparent 1px)",
									backgroundSize: "22px 22px",
								}}
							/>
							<div className="relative flex items-start gap-3.5">
								<span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/5 text-[#f0bd6a]">
									<BookOpen className="size-5" />
								</span>
								<h1 className="min-w-0 text-xl leading-snug font-black tracking-tight">
									{book.title}
								</h1>
							</div>
						</div>

						<div className="flex flex-col gap-4 p-5">
							{book.desc ? (
								<p className="text-sm leading-6 text-muted-foreground">
									{book.desc}
								</p>
							) : null}

							<div className="flex flex-wrap gap-1.5 border-t border-border/60 pt-4">
								{book.category?.name ? (
									<Badge
										variant="secondary"
										className="gap-1 rounded-full font-normal"
									>
										<Tag className="size-3" />
										{book.category.name}
									</Badge>
								) : null}
								{book.grade?.name ? (
									<Badge
										variant="outline"
										className="gap-1 rounded-full font-normal"
									>
										<GraduationCap className="size-3" />
										{book.grade.name}
									</Badge>
								) : null}
								{book.subject?.name ? (
									<Badge
										variant="outline"
										className="gap-1 rounded-full font-normal"
									>
										<BookOpen className="size-3" />
										{book.subject.name}
									</Badge>
								) : null}
							</div>

							<div className="border-t border-border/60 pt-2">
								<Button
									asChild
									size="lg"
									className="w-full gap-2 rounded-full font-semibold"
								>
									<a
										href={book.uri}
										download
										aria-label={t("downloadBook", { title: book.title })}
									>
										<Download className="size-5" />
										{t("download")}
									</a>
								</Button>
							</div>
						</div>
					</Card>
				</div>
			</div>
		</div>
	);
}
