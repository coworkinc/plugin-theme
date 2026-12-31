import { definePlugin } from "@mailflare/plugin-sdk";

// Everything happens in the browser (src/ui.tsx); there is nothing to run on the server.
export default definePlugin({
	id: "theme",
	version: "0.1.0",
	mailflare: ">=0.7.4",
	name: "Theme colors",
	capabilities: [],
});
