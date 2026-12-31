"use client";

import { useMemo, useSyncExternalStore } from "react";
import { parseState, readStored, subscribeState, type State } from "./theme-utils";

export function useTheme(): State {
	const stored = useSyncExternalStore(subscribeState, readStored, () => null);
	return useMemo(() => parseState(stored), [stored]);
}
