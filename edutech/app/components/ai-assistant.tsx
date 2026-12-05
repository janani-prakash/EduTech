"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Course } from "../data/course-data";

type Props = {
  course: Course;
  // which assignments the assistant should start with
  assignmentIds: string[];
  // short name for the button + chip, e.g. "Exam 1" or "all assignments"
  scopeLabel: string;
};

// remembers if the panel was open so switching assignments keeps it open
const OPEN_KEY = "edutech-ask-ai-open";

function readOpen() {
  try {
    return window.sessionStorage.getItem(OPEN_KEY) === "1";
  } catch {
    return false;
  }
}

function saveOpen(open: boolean) {
  try {
    window.sessionStorage.setItem(OPEN_KEY, open ? "1" : "0");
  } catch {
    // storage blocked, panel just won't remember
  }
}

export default function AiAssistant({ course, assignmentIds, scopeLabel }: Props) {
  const [open, setOpen] = useState(false);
  const defaultContext = `${course.code} · ${scopeLabel}`;
  const src = `/ChatBot.html?embed=1&course=${encodeURIComponent(course.id)}&assignments=${encodeURIComponent(assignmentIds.join(","))}`;
  // what the chatbot says it's using (it can change inside the panel), tied to the frame it came from
  const [reported, setReported] = useState<{ src: string; label: string } | null>(null);
  const context = reported?.src === src ? reported.label : defaultContext;
  // unique id, next can keep the previous page mounted (hidden) during navigation
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // reopen after navigating between assignments (after hydration, so server + client match)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (readOpen()) setOpen(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // push the dashboard over so the panel doesn't cover the feedback card
  useEffect(() => {
    document.body.classList.toggle("assistant-open", open);
    return () => document.body.classList.remove("assistant-open");
  }, [open]);

  // esc closes the panel
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") closePanel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // chatbot iframe tells us when its selection changes
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; label?: string };
      if (data?.type === "edutech-assistant-context") {
        setReported({ src, label: data.label || "No assignment selected" });
      }
      // esc pressed inside the chatbot
      if (data?.type === "edutech-assistant-close") {
        setOpen(false);
        saveOpen(false);
        toggleRef.current?.focus();
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [src]);

  function openPanel() {
    setOpen(true);
    saveOpen(true);
    // move focus into the panel
    requestAnimationFrame(() => closeRef.current?.focus());
  }

  function closePanel() {
    setOpen(false);
    saveOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <>
      <button
        ref={toggleRef}
        className="ask-ai-button"
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? closePanel() : openPanel())}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18">
          <path
            d="M4 4.5h12a1.5 1.5 0 0 1 1.5 1.5v6.5A1.5 1.5 0 0 1 16 14h-6l-3.5 3v-3H4A1.5 1.5 0 0 1 2.5 12.5V6A1.5 1.5 0 0 1 4 4.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M6.5 8.25h7M6.5 10.75h4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span>
          {open ? "Close Ask AI" : <>Ask AI <span className="ask-ai-scope">about {scopeLabel}</span></>}
        </span>
      </button>

      <aside
        id={panelId}
        className="ask-ai-panel"
        aria-label="Ask AI"
        hidden={!open}
      >
        <header className="ask-ai-panel-header">
          <div>
            <h2>Ask AI</h2>
            <p className="ask-ai-context" aria-live="polite">
              <span className="ask-ai-context-label">Using</span>
              <span className="ask-ai-chip">{context}</span>
            </p>
          </div>
          <button
            ref={closeRef}
            className="ask-ai-close"
            type="button"
            onClick={closePanel}
          >
            <span aria-hidden="true">←</span> Back to dashboard
          </button>
        </header>
        {/* only load the chatbot once it's opened */}
        {open && (
          <iframe
            key={src}
            className="ask-ai-frame"
            src={src}
            title={`Ask AI about ${course.code} ${scopeLabel}`}
          />
        )}
      </aside>
    </>
  );
}
