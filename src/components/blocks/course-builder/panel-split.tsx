"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

// ─── RTL-aware resizable split ──────────────────────────────────────────────
//
// `react-resizable-panels` assumes LTR geometry (its separator hit-region and
// drag math are computed from panel `right`/`left` edges), which inverts
// dragging in this RTL-first app. This small split implements the same idea
// with direction-aware math: the `start` panel sits at the inline-start edge
// (right in RTL, left in LTR) and the handle drags it wider/narrower.

const DEFAULT_WIDTH = 288; // matches the previous fixed `w-72`
const DEFAULT_MIN_WIDTH = 200;
const DEFAULT_MAX_WIDTH = 560;
const DEFAULT_MIN_END_WIDTH = 320;

function clamp(value: number, min: number, max: number): number {
	return Math.min(Math.max(value, min), max);
}

function isRtlDocument(): boolean {
	return (
		typeof document !== "undefined" && document.documentElement.dir === "rtl"
	);
}

export interface PanelSplitProps {
	/** Panel pinned to the inline-start edge (right in RTL). */
	start: React.ReactNode;
	/** Panel that takes the remaining space. */
	end: React.ReactNode;
	/** Accessible name for the resize handle. */
	label: string;
	defaultWidth?: number;
	minWidth?: number;
	maxWidth?: number;
	/** Minimum width kept for the `end` panel while dragging. */
	minEndWidth?: number;
	/** localStorage key used to remember the chosen width. */
	storageKey?: string;
}

export function PanelSplit({
	start,
	end,
	label,
	defaultWidth = DEFAULT_WIDTH,
	minWidth = DEFAULT_MIN_WIDTH,
	maxWidth = DEFAULT_MAX_WIDTH,
	minEndWidth = DEFAULT_MIN_END_WIDTH,
	storageKey,
}: PanelSplitProps) {
	const containerRef = React.useRef<HTMLDivElement>(null);
	const [width, setWidth] = React.useState(defaultWidth);
	const [isDragging, setIsDragging] = React.useState(false);

	// Restore the saved width after mount (kept out of the initial render so
	// server and client HTML match).
	React.useEffect(() => {
		if (!storageKey) return;
		try {
			const saved = Number(window.localStorage.getItem(storageKey));
			if (Number.isFinite(saved) && saved > 0) {
				setWidth(clamp(saved, minWidth, maxWidth));
			}
		} catch {
			// Storage unavailable (private mode, etc.) — keep the default.
		}
	}, [storageKey, minWidth, maxWidth]);

	React.useEffect(() => {
		if (!storageKey) return;
		try {
			window.localStorage.setItem(storageKey, String(width));
		} catch {
			// Ignore — resizing still works for this session.
		}
	}, [width, storageKey]);

	function widthFromPointer(clientX: number): number {
		const container = containerRef.current;
		if (!container) return width;
		const rect = container.getBoundingClientRect();
		const raw = isRtlDocument() ? rect.right - clientX : clientX - rect.left;
		const max = Math.min(
			maxWidth,
			Math.max(minWidth, rect.width - minEndWidth)
		);
		return clamp(raw, minWidth, max);
	}

	function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
		if (e.pointerType === "mouse" && e.button !== 0) return;
		e.preventDefault();
		const handle = e.currentTarget;
		handle.setPointerCapture(e.pointerId);
		setIsDragging(true);
		document.body.style.cursor = "col-resize";
		document.body.style.userSelect = "none";

		const onMove = (event: PointerEvent) => {
			setWidth(widthFromPointer(event.clientX));
		};
		const onUp = () => {
			handle.removeEventListener("pointermove", onMove);
			handle.removeEventListener("pointerup", onUp);
			handle.removeEventListener("pointercancel", onUp);
			setIsDragging(false);
			document.body.style.cursor = "";
			document.body.style.userSelect = "";
		};
		handle.addEventListener("pointermove", onMove);
		handle.addEventListener("pointerup", onUp);
		handle.addEventListener("pointercancel", onUp);
	}

	function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
		const rtl = isRtlDocument();
		const step = e.shiftKey ? 32 : 16;
		let next: number | null = null;
		switch (e.key) {
			case "ArrowRight":
				next = width + (rtl ? -step : step);
				break;
			case "ArrowLeft":
				next = width + (rtl ? step : -step);
				break;
			case "Home":
				next = minWidth;
				break;
			case "End":
				next = maxWidth;
				break;
			default:
				return;
		}
		e.preventDefault();
		setWidth(clamp(next, minWidth, maxWidth));
	}

	return (
		<div
			ref={containerRef}
			className="relative flex min-h-0 flex-1 overflow-hidden"
		>
			<div style={{ width }} className="h-full shrink-0 overflow-hidden">
				{start}
			</div>

			<div
				role="separator"
				aria-orientation="vertical"
				aria-label={label}
				aria-valuenow={Math.round(width)}
				aria-valuemin={minWidth}
				aria-valuemax={maxWidth}
				tabIndex={0}
				onPointerDown={handlePointerDown}
				onKeyDown={handleKeyDown}
				onDoubleClick={() => setWidth(defaultWidth)}
				title={label}
				className={cn(
					"group relative z-10 flex w-1.5 shrink-0 cursor-col-resize touch-none items-center justify-center outline-none",
					"hover:bg-primary/10 focus-visible:bg-primary/15",
					isDragging && "bg-primary/15"
				)}
			>
				<div
					className={cn(
						"h-full w-px bg-border transition-colors group-hover:bg-primary/40 group-focus-visible:bg-primary/50",
						isDragging && "bg-primary/50"
					)}
				/>
				<div
					className={cn(
						"absolute h-10 w-1 rounded-full bg-border transition-colors group-hover:bg-primary/60 group-focus-visible:bg-primary/70",
						isDragging && "bg-primary/70"
					)}
				/>
			</div>

			<div className="h-full min-w-0 flex-1 overflow-hidden">{end}</div>
		</div>
	);
}
