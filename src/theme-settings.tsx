"use client";

import { useState } from "react";
import { alertDialog, Button, cn, confirmDialog, confirmDestructive, Input, Panel, SectionHeading, SettingRow, Tooltip } from "@mailflare/plugin-sdk/ui";
import { COLOR_FIELDS, findTheme, isEdited, PRESETS, readImage, readStored, saveState, type ColorKey, type Mode, type Theme } from "./theme-utils";
import { useTheme } from "./use-theme";

export function ThemeSettings() {
	const state = useTheme();
	const [mode, setMode] = useState<Mode>(() => (typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light"));
	const [name, setName] = useState("");
	const colors = state[mode];
	const own = state.themes.find((theme) => theme.id === state.selected);
	const edited = isEdited(state);
	const hasCustom = Boolean(state.image) || [state.light, state.dark].some((set) => Object.keys(set).length > 0);

	async function pick(theme: Theme) {
		const known = findTheme(state, state.selected);
		if (known && edited && !(await confirmDialog("Your color changes are not saved. Switch anyway?"))) return;
		saveState({ ...state, selected: theme.id, light: theme.light, dark: theme.dark });
	}

	/** Back to Mailflare's own colors; saved themes stay. */
	async function reset() {
		if (edited && !(await confirmDialog("Your color changes are not saved. Remove them?"))) return;
		saveState({ ...state, selected: "default", light: {}, dark: {}, image: undefined });
	}

	async function pickImage(file: File | undefined) {
		if (!file) return;
		const image = await readImage(file).catch(() => null);
		if (image) saveState({ ...state, image });
		// Storage may be full, in which case nothing was kept.
		if (!image || !readStored()?.includes(image)) await alertDialog("This picture could not be used. Try a smaller JPG or PNG.");
	}

	function setColor(key: ColorKey, value: string | undefined) {
		const next = { ...colors };
		if (value) next[key] = value;
		else delete next[key];
		saveState({ ...state, [mode]: next });
	}

	function saveAsNew() {
		const theme = { id: `own-${Date.now().toString(36)}`, name: name.trim(), light: state.light, dark: state.dark };
		saveState({ ...state, selected: theme.id, themes: [...state.themes, theme] });
		setName("");
	}

	function update(id: string) {
		saveState({ ...state, themes: state.themes.map((theme) => (theme.id === id ? { ...theme, light: state.light, dark: state.dark } : theme)) });
	}

	async function remove(theme: Theme) {
		if (!(await confirmDestructive(`Delete the theme "${theme.name}"?`))) return;
		// The colors stay on screen; only the saved copy goes.
		saveState({ ...state, selected: "", themes: state.themes.filter((item) => item.id !== theme.id) });
	}

	const swatch = (theme: Theme) => (
		<Tooltip key={theme.id} label={theme.name}>
			<Button
				type="button"
				variant="ghost"
				aria-label={theme.name}
				aria-pressed={state.selected === theme.id}
				onClick={() => void pick(theme)}
				className={cn("h-10 w-10 rounded-full border-2 p-0", state.selected === theme.id ? "border-fg" : "border-transparent")}
			>
				{/* The swatch shows the theme's own color, which is data and not a design token. */}
				<span aria-hidden="true" className="h-7 w-7 rounded-full" style={{ backgroundColor: theme[mode].accent ?? COLOR_FIELDS[0][mode] }} />
			</Button>
		</Tooltip>
	);

	return (
		<div className="flex flex-col gap-4">
			{/* data-section-body: the settings modal draws no divider above a panel's first row. */}
			<Panel padding="lg" data-section-body="">
				<SettingRow label="Theme" description="Saved in this browser only." wide>
					<div role="group" aria-label="Theme" className="flex flex-col gap-2">
						<div className="flex flex-wrap justify-end gap-2">{PRESETS.map(swatch)}</div>
						{state.themes.length > 0 && <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-2">{state.themes.map(swatch)}</div>}
					</div>
				</SettingRow>
			</Panel>
			<div className="flex items-center justify-between gap-2 pt-2">
				<SectionHeading title="Custom colors" />
				<Button type="button" variant="ghost" size="sm" className="px-0 text-accent underline-offset-2 hover:bg-transparent hover:underline" disabled={!hasCustom} onClick={() => void reset()}>Reset</Button>
			</div>
			<Panel padding="lg" data-section-body="">
				<SettingRow label="Colors for" description="Light and dark mode each have their own.">
					<div role="group" aria-label="Colors for" className="flex justify-end gap-2">
						{(["light", "dark"] as const).map((item) => (
							<Button key={item} type="button" variant="ghost" aria-pressed={mode === item} onClick={() => setMode(item)} className={cn("rounded-full", mode === item && "bg-accent-selected")}>
								{item === "light" ? "Light" : "Dark"}
							</Button>
						))}
					</div>
				</SettingRow>
				{COLOR_FIELDS.map((field) => (
					<SettingRow key={field.key} label={field.label} htmlFor={`theme-${field.key}`}>
						<div className="flex items-center justify-end gap-2">
							{colors[field.key] && <Button type="button" variant="ghost" onClick={() => setColor(field.key, undefined)}>Reset</Button>}
							<Input id={`theme-${field.key}`} type="color" value={colors[field.key] ?? field[mode]} onChange={(event) => setColor(field.key, event.target.value)} className="h-10 w-16 shrink-0 cursor-pointer p-1" />
						</div>
					</SettingRow>
				))}
				<SettingRow label="Background image" htmlFor="theme-image" description="Shown behind the app.">
					<div className="flex items-center justify-end gap-2">
						{state.image && <Button type="button" variant="ghost" onClick={() => saveState({ ...state, image: undefined })}>Remove</Button>}
						<Input
							id="theme-image"
							type="file"
							accept="image/*"
							onChange={(event) => {
								void pickImage(event.target.files?.[0]);
								// Picking the same file again must count as a change.
								event.target.value = "";
							}}
						/>
					</div>
				</SettingRow>
				{/* Stays at the bottom of the scrolling settings pane (-bottom-6 covers the pane's own padding). */}
				<div className="sticky -bottom-6 -mx-6 -mb-6 rounded-b-3xl bg-surface px-6 pb-6">
					<SettingRow label="Save theme" htmlFor="theme-name" description={edited ? "You have changes that are not in a saved theme." : "Give the colors a name to keep them."}>
						<form
							className="flex gap-2"
							onSubmit={(event) => {
								event.preventDefault();
								if (name.trim()) saveAsNew();
							}}
						>
							<Input id="theme-name" value={name} maxLength={40} placeholder="Theme name" onChange={(event) => setName(event.target.value)} />
							<Button type="submit" disabled={!name.trim()}>Save</Button>
						</form>
					</SettingRow>
					{own && (
						<div className="flex justify-end gap-2 pt-4">
							<Button type="button" variant="ghost" onClick={() => void remove(own)}>Delete {own.name}</Button>
							<Button type="button" variant="ghost" disabled={!edited} onClick={() => update(own.id)}>Update {own.name}</Button>
						</div>
					)}
				</div>
			</Panel>
		</div>
	);
}
