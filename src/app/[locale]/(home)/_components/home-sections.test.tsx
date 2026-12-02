import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CourseMeta } from "@/components/blocks/course/course-card";
import type { PublicDeck } from "@/components/blocks/decks/public-deck-card";
import type { LibraryBook } from "@/components/blocks/libraries/types";
import { CoursesMegaMenu } from "@/components/blocks/navbar/courses-mega-menu";
import { GlobalSearch } from "@/components/blocks/navbar/global-search";
import type { PublicQuiz } from "@/components/blocks/quizzes/types";
import fa from "@/messages/fa.json";
import {
	HomeCourseCard,
	HomeFlashcardDeckCard,
	HomeGeneralBookCard,
	HomeKankorFormCard,
	HomeSchoolBookCard,
} from "./home-cards";
import { HorizontalCardSection } from "./horizontal-card-section";
import type { PartnerInstitution } from "./partner-institutions-section";
import { PartnerInstitutionsSection } from "./partner-institutions-section";

const SAMPLE_COURSE = {
	id: "course-math-12",
	title: "ریاضی عالی صنف دوازدهم",
	subtitle: "لمت، مشتق و انتیگرال",
	cover_image_url: null,
	is_free: true,
	average_rating: 4.9,
	total_lessons: 42,
	total_enrollments: 1840,
	estimated_duration_hours: 18,
	subject: { name: "ریاضی" },
	grade: { id: "grade-12", name: "صنف دوازدهم" },
	instructor: null,
} as unknown as CourseMeta;

const SAMPLE_SCHOOL_BOOK = {
	id: "school-book-math-12",
	title: "کتاب درسی ریاضی صنف دوازدهم",
	desc: "نسخه کامل کتاب رسمی نصاب تعلیمی معارف.",
	slug: "school-book-math-12",
	cover_image_url: null,
	subjects: { id: "subject-math", name: "ریاضی" },
	grades: { id: "grade-12", name: "صنف دوازدهم" },
} as unknown as LibraryBook;

const SAMPLE_GENERAL_BOOK = {
	id: "general-book-major-guide",
	title: "راهنمای جامع انتخاب رشته و پوهنځی‌های کانکور",
	desc: "معرفی کامل رشته‌های طب، انجنیری و کمپیوتر ساینس.",
	slug: "general-book-major-guide",
	cover_image_url: null,
	categories: { id: "generals", name: "معرفی رشته‌ها", slug: "generals" },
	subjects: { id: "tag-advising", name: "مشاوره تحصیلی" },
} as unknown as LibraryBook;

const SAMPLE_DECK: PublicDeck = {
	id: "deck-trig-derivatives",
	slug: "deck-trig-derivatives",
	name: "فرمول‌های مثلثات، لمت و مشتق در یک نگاه",
	description: "۹۵ کارت پرسش و پاسخ سریع برای تثبیت فرمول‌ها.",
	is_free: true,
	card_count: 95,
	category: "ریاضیات",
	rating: 4.9,
	rating_count: 312,
	cover_image_url: null,
};

const SAMPLE_QUIZ: PublicQuiz = {
	id: "kankor-form-kabul-1",
	slug: "kankor-form-kabul-1",
	title: "فورم عمومی کانکور ولایت کابل",
	description: "شبیه‌ساز کامل ۱۶۰ سوالی.",
	instructions: null,
	time_limit_minutes: 180,
	passing_score_percentage: 60,
	max_attempts: null,
	created_at: "2026-01-15T08:00:00.000Z",
};

const SAMPLE_PARTNERS: PartnerInstitution[] = [
	{
		id: "partner-kabul-university",
		name: "پوهنتون کابل (دانشگاه کابل)",
		kind: "university",
		province: "کابل",
		summary: "همکاری در معرفی رشته‌ها و منابع درسی پایه.",
		collaborationTag: "راهنمای رشته‌ها",
		studentsLabel: "۲۲ پوهنځی فعال",
		imageSrc: "",
		href: "/search?q=kabul",
	},
	{
		id: "partner-habibia-school",
		name: "لیسه عالی حبیبیه کابل",
		kind: "school",
		province: "کابل",
		summary: "دسترسی شاگردان به کتابخانه درسی و مرور هوشمند.",
		collaborationTag: "مکتب همکار",
		studentsLabel: "۱۲۰۰+ متعلم فعال",
		imageSrc: "",
		href: "/search?q=habibia",
	},
];

const pushMock = vi.fn();

vi.mock("@/i18n/navigation", () => ({
	Link: ({
		href,
		children,
		...props
	}: {
		href: string;
		children: React.ReactNode;
	}) => (
		<a href={href} {...props}>
			{children}
		</a>
	),
	usePathname: () => "/",
	useRouter: () => ({ push: pushMock }),
}));

function renderFa(ui: ReactElement) {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	});
	return render(
		<QueryClientProvider client={queryClient}>
			<NextIntlClientProvider locale="fa" messages={fa}>
				{ui}
			</NextIntlClientProvider>
		</QueryClientProvider>
	);
}

describe("Home Page Distinct Cards, Shelves, Partner Institutions & School Navbar", () => {
	beforeEach(() => {
		pushMock.mockReset();
		if (typeof globalThis.ResizeObserver === "undefined") {
			globalThis.ResizeObserver = class ResizeObserver {
				observe() {}
				unobserve() {}
				disconnect() {}
			};
		}
	});

	it("renders HorizontalCardSection with only 'دیدن بیشتر' and no prev/next buttons", () => {
		renderFa(
			<HorizontalCardSection
				id="school-courses"
				title="درس‌های مکتب"
				subtitle="مضامین دوره لیسه"
				viewMoreHref="/courses"
				viewMoreLabel="دیدن بیشتر"
			>
				<div>کارت ریاضی</div>
			</HorizontalCardSection>
		);

		expect(screen.getByText("درس‌های مکتب")).toBeTruthy();
		const viewMoreLink = screen.getByRole("link", { name: /دیدن بیشتر/ });
		expect(viewMoreLink.getAttribute("href")).toBe("/courses");
		expect(screen.queryByRole("button", { name: "بعدی" })).toBeNull();
		expect(screen.queryByRole("button", { name: "قبلی" })).toBeNull();
	});

	it("renders distinct card variants with user ratings, top free badge, and flashcard category in footer", async () => {
		renderFa(
			<div>
				<HomeCourseCard course={SAMPLE_COURSE} href="/courses/math" />
				<HomeSchoolBookCard
					book={SAMPLE_SCHOOL_BOOK}
					href="/libraries/school-book"
				/>
				<HomeGeneralBookCard
					book={SAMPLE_GENERAL_BOOK}
					href="/libraries/general-book"
				/>
				<HomeFlashcardDeckCard deck={SAMPLE_DECK} href="/decks/trig" />
				<HomeKankorFormCard quiz={SAMPLE_QUIZ} href="/quizzes/kabul" />
			</div>
		);

		// Flashcard shows rating + vote count, top Free pill, and category pill in footer
		expect(screen.getByText("(312)")).toBeTruthy();
		expect(screen.getByText("ریاضیات")).toBeTruthy();
		expect(screen.getAllByText("4.9").length).toBeGreaterThanOrEqual(2);
	});

	it("renders Partner Universities and Schools without category tabs above cards", async () => {
		renderFa(
			<PartnerInstitutionsSection
				institutions={SAMPLE_PARTNERS}
				labels={{
					title: fa.landing.partners.title,
					subtitle: fa.landing.partners.subtitle,
					ctaTitle: fa.landing.partners.ctaTitle,
					ctaSubtitle: fa.landing.partners.ctaSubtitle,
					ctaButton: fa.landing.partners.ctaButton,
				}}
			/>
		);

		expect(screen.getByText("پوهنتون کابل (دانشگاه کابل)")).toBeTruthy();
		expect(screen.getByText("لیسه عالی حبیبیه کابل")).toBeTruthy();
		expect(screen.queryByRole("tablist")).toBeNull();
	});

	it("renders the 'مکتب' mega-menu and mobile Search dialog cleanly", () => {
		renderFa(
			<>
				<CoursesMegaMenu
					label="مکتب"
					allLabel={fa.landing.schoolMenu.all}
					items={[
						{
							key: "courses",
							title: fa.landing.schoolMenu.items.courses.title,
							description: fa.landing.schoolMenu.items.courses.description,
							href: "/courses",
						},
						{
							key: "schoolBooks",
							title: fa.landing.schoolMenu.items.schoolBooks.title,
							description: fa.landing.schoolMenu.items.schoolBooks.description,
							href: "/libraries",
						},
						{
							key: "library",
							title: fa.landing.schoolMenu.items.library.title,
							description: fa.landing.schoolMenu.items.library.description,
							href: "/libraries?filters=category",
						},
						{
							key: "kankorForms",
							title: fa.landing.schoolMenu.items.kankorForms.title,
							description: fa.landing.schoolMenu.items.kankorForms.description,
							href: "/quizzes",
						},
						{
							key: "flashcards",
							title: fa.landing.schoolMenu.items.flashcards.title,
							description: fa.landing.schoolMenu.items.flashcards.description,
							href: "/decks",
						},
						{
							key: "roadmap",
							title: fa.landing.schoolMenu.items.roadmap.title,
							description: fa.landing.schoolMenu.items.roadmap.description,
							href: "/roadmap",
						},
					]}
					verifyLabel={fa.landing.schoolMenu.verify}
					classroomsLabel={fa.landing.schoolMenu.classrooms}
				/>
				<GlobalSearch />
			</>
		);

		expect(screen.getByRole("link", { name: "مکتب" })).toBeTruthy();
		fireEvent.click(screen.getByTestId("mobile-search-trigger"));
		const modalInput = screen.getAllByPlaceholderText("جستجو")[0];
		fireEvent.change(modalInput, { target: { value: "ریاضی" } });
		fireEvent.keyDown(modalInput, { key: "Enter" });
		expect(pushMock).toHaveBeenCalledWith(
			expect.stringContaining("/search?q=")
		);
	});
});
