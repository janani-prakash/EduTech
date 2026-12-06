export type Theme = "light" | "dark";

const THEME_KEY = "edutech-theme";
const HIDDEN_COURSES_KEY = "edutech-hidden-courses";
const PREFERENCES_EVENT = "edutech:preferences-changed";

export function getTheme(): Theme {
  return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
}

export function saveTheme(theme: Theme) {
  localStorage.setItem(THEME_KEY, theme);
  window.dispatchEvent(new Event(PREFERENCES_EVENT));
}

export function getHiddenCourseIds(): string[] {
  return (localStorage.getItem(HIDDEN_COURSES_KEY) ?? "")
    .split(",")
    .filter(Boolean);
}

export function saveHiddenCourseIds(courseIds: string[]) {
  localStorage.setItem(HIDDEN_COURSES_KEY, courseIds.join(","));
  window.dispatchEvent(new Event(PREFERENCES_EVENT));
}

export function subscribeToPreferences(onChange: () => void) {
  window.addEventListener(PREFERENCES_EVENT, onChange);
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(PREFERENCES_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
