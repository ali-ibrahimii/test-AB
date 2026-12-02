"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "@/providers/theme.provider";

export function ThemeSwitcher({
	label,
	className,
}: {
	label: string;
	className?: string;
}) {
	const { resolvedTheme, setTheme } = useTheme();
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	const dark = mounted && resolvedTheme === "dark";
	return (
		<Button
			variant="ghost"
			size="icon"
			type="button"
			aria-label={label}
			title={label}
			onClick={() => setTheme(dark ? "light" : "dark")}
			className={cn(
				"size-9 shrink-0 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary",
				className
			)}
		>
			<span className="sr-only">{label}</span>
			{dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
		</Button>
	);
}
