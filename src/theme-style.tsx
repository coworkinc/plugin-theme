"use client";

import { useEffect } from "react";
import { applyCss, themeCss } from "./theme-utils";
import { useTheme } from "./use-theme";

/** On every page: keeps the applied colors in step, also when another tab changes them. */
export function ThemeStyle() {
	const css = themeCss(useTheme());
	useEffect(() => applyCss(css), [css]);
	return null;
}
