"use client";

import { definePluginUi } from "@mailflare/plugin-sdk/ui";
import { ThemeSettings } from "./theme-settings";
import { ThemeStyle } from "./theme-style";

export default definePluginUi({
	id: "theme",
	settings: { title: "Theme colors", description: "The colors of the app.", bare: true },
	slots: { "app.root": ThemeStyle, "settings.plugins": ThemeSettings },
});
