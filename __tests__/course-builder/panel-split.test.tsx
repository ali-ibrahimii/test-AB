import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PanelSplit } from "../../src/components/blocks/course-builder/panel-split";

// jsdom has no layout engine — give the split container a fixed 1000px box.
const CONTAINER_RECT = {
	left: 0,
	right: 1000,
	top: 0,
	bottom: 600,
	width: 1000,
	height: 600,
	x: 0,
	y: 0,
	toJSON: () => ({}),
};

function mockContainerRect() {
	vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
		CONTAINER_RECT as DOMRect
	);
}

function renderSplit() {
	const utils = render(
		<PanelSplit
			start={<div data-testid="start-panel">curriculum</div>}
			end={<div data-testid="end-panel">content</div>}
			label="Resize panel"
			storageKey="test-panel-split"
		/>
	);
	return {
		...utils,
		handle: screen.getByRole("separator", { name: "Resize panel" }),
		startPanel: screen.getByTestId("start-panel").parentElement as HTMLElement,
	};
}

function drag(handle: HTMLElement, fromX: number, toX: number) {
	fireEvent.pointerDown(handle, {
		clientX: fromX,
		pointerId: 1,
		pointerType: "mouse",
		button: 0,
	});
	fireEvent.pointerMove(handle, { clientX: toX, pointerId: 1 });
	fireEvent.pointerUp(handle, { clientX: toX, pointerId: 1 });
}

beforeEach(() => {
	mockContainerRect();
	// jsdom does not implement pointer capture.
	Element.prototype.setPointerCapture = vi.fn();
	Element.prototype.releasePointerCapture = vi.fn();
	window.localStorage.clear();
});

afterEach(() => {
	vi.restoreAllMocks();
	document.documentElement.dir = "";
});

describe("PanelSplit", () => {
	it("renders both panels with the default width", () => {
		const { startPanel } = renderSplit();
		expect(startPanel.style.width).toBe("288px");
	});

	it("resizes the start panel when dragging in RTL (start panel on the right)", () => {
		document.documentElement.dir = "rtl";
		const { handle, startPanel } = renderSplit();

		// Dragging the handle left (towards smaller clientX) widens the
		// right-side panel: width = container.right - clientX.
		drag(handle, 712, 600);
		expect(startPanel.style.width).toBe("400px");
	});

	it("resizes the start panel when dragging in LTR (start panel on the left)", () => {
		document.documentElement.dir = "ltr";
		const { handle, startPanel } = renderSplit();

		// Dragging the handle right widens the left-side panel:
		// width = clientX - container.left.
		drag(handle, 288, 400);
		expect(startPanel.style.width).toBe("400px");
	});

	it("clamps the width to min/max while dragging", () => {
		document.documentElement.dir = "rtl";
		const { handle, startPanel } = renderSplit();

		drag(handle, 712, 0); // would be 1000px — clamped to max 560
		expect(startPanel.style.width).toBe("560px");

		drag(handle, 440, 999); // would be 1px — clamped to min 200
		expect(startPanel.style.width).toBe("200px");
	});

	it("resizes with arrow keys, direction-aware", () => {
		document.documentElement.dir = "rtl";
		const { handle, startPanel } = renderSplit();

		// In RTL, ArrowLeft moves the divider left → start panel widens.
		fireEvent.keyDown(handle, { key: "ArrowLeft" });
		expect(startPanel.style.width).toBe("304px");

		// ArrowRight narrows it back.
		fireEvent.keyDown(handle, { key: "ArrowRight" });
		expect(startPanel.style.width).toBe("288px");
	});

	it("persists the width to localStorage", () => {
		document.documentElement.dir = "rtl";
		const { handle } = renderSplit();

		drag(handle, 712, 600);
		expect(window.localStorage.getItem("test-panel-split")).toBe("400");
	});

	it("restores the saved width on mount", () => {
		window.localStorage.setItem("test-panel-split", "360");
		const { startPanel } = renderSplit();
		expect(startPanel.style.width).toBe("360px");
	});

	it("resets to the default width on double-click", () => {
		document.documentElement.dir = "rtl";
		const { handle, startPanel } = renderSplit();

		drag(handle, 712, 600);
		expect(startPanel.style.width).toBe("400px");

		fireEvent.doubleClick(handle);
		expect(startPanel.style.width).toBe("288px");
	});
});
