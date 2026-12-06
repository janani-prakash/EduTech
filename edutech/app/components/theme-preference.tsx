"use client";

import { useEffect } from "react";
import { getTheme, subscribeToPreferences } from "../lib/user-preferences";

export default function ThemePreference() {
  useEffect(() => {
    const applyTheme = () => {
      document.documentElement.dataset.theme = getTheme();
    };

    applyTheme();
    return subscribeToPreferences(applyTheme);
  }, []);

  return null;
}
