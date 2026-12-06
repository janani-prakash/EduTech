"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { courses } from "../data/course-data";
import {
  getHiddenCourseIds,
  getTheme,
  saveHiddenCourseIds,
  saveTheme,
  subscribeToPreferences,
  type Theme,
} from "../lib/user-preferences";

type OpenPanel = "help" | "settings" | null;

export default function AppHeader() {
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [theme, setTheme] = useState<Theme>("light");
  const [hiddenCourseIds, setHiddenCourseIds] = useState<string[]>([]);
  const dialogRef = useRef<HTMLElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const updatePreferences = () => {
      setTheme(getTheme());
      setHiddenCourseIds(getHiddenCourseIds());
    };

    updatePreferences();
    return subscribeToPreferences(updatePreferences);
  }, []);

  useEffect(() => {
    if (!openPanel) {
      openerRef.current?.focus();
      openerRef.current = null;
      return;
    }

    const dialog = dialogRef.current;
    const focusable = dialog?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled])',
    );
    focusable?.[0]?.focus();

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenPanel(null);
      } else if (event.key === "Tab" && focusable?.length) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [openPanel]);

  function toggleCourse(courseId: string) {
    const nextHiddenCourseIds = hiddenCourseIds.includes(courseId)
      ? hiddenCourseIds.filter((id) => id !== courseId)
      : [...hiddenCourseIds, courseId];
    saveHiddenCourseIds(nextHiddenCourseIds);
    setHiddenCourseIds(nextHiddenCourseIds);
  }

  return (
    <header className="courses-brand">
      <Link className="brand-link" href="/courses" aria-label="EduTech courses">
        <span className="logo" aria-hidden="true">E</span>
        <span>EduTech</span>
      </Link>
      <nav className="header-actions" aria-label="Help and account">
        <button
          type="button"
          className="header-action"
          aria-haspopup="dialog"
          aria-expanded={openPanel === "help"}
          onClick={(event) => {
            openerRef.current = event.currentTarget;
            setOpenPanel(openPanel === "help" ? null : "help");
          }}
        >
          Help
        </button>
        <Link className="logout-button" href="/">
          Log out
        </Link>
        <button
          type="button"
          className="header-action"
          aria-haspopup="dialog"
          aria-expanded={openPanel === "settings"}
          onClick={(event) => {
            openerRef.current = event.currentTarget;
            setOpenPanel(openPanel === "settings" ? null : "settings");
          }}
        >
          Settings
        </button>
      </nav>

      {openPanel && (
        <div
          className="utility-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpenPanel(null);
          }}
        >
          <section
            className="utility-dialog"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="utility-dialog-title"
          >
            <div className="utility-dialog-header">
              <h2 id="utility-dialog-title">
                {openPanel === "help" ? "Help and FAQ" : "Settings"}
              </h2>
              <button
                type="button"
                className="utility-dialog-close"
                onClick={() => setOpenPanel(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {openPanel === "help" ? (
              <div className="help-content">
                <h3>What does EduTech show?</h3>
                <p>Assignment reports summarize student reported AI use, with semester trends across assignments.</p>
                <h3>Are the reports linked to grades?</h3>
                <p>Feedback is shown anonymously and separately from grades.</p>
                <h3>Need more help?</h3>
                <p>Contact your EduTech administrator.</p>
              </div>
            ) : (
              <div className="settings-content">
                <fieldset className="settings-fieldset">
                  <legend>Color theme</legend>
                  {(["light", "dark"] as const).map((option) => (
                    <label className="settings-option" key={option}>
                      <input
                        type="radio"
                        name="theme"
                        value={option}
                        checked={theme === option}
                        onChange={() => saveTheme(option)}
                      />
                      <span>{option === "light" ? "Light" : "Dark"}</span>
                    </label>
                  ))}
                </fieldset>
                <fieldset className="settings-fieldset">
                  <legend>Courses shown on Your courses</legend>
                  <p className="settings-hint">Choose which built-in sample courses to show.</p>
                  {courses.map((course) => (
                    <label className="settings-option" key={course.id}>
                      <input
                        type="checkbox"
                        checked={!hiddenCourseIds.includes(course.id)}
                        onChange={() => toggleCourse(course.id)}
                      />
                      <span>{course.code}: {course.name}</span>
                    </label>
                  ))}
                </fieldset>
              </div>
            )}
          </section>
        </div>
      )}
    </header>
  );
}
