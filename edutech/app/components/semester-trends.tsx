"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { categoryColorByName, categoryNames, type Course } from "../data/course-data";
import { assignmentDates, LAST_UPDATED, pendingSubmissions, sectionOffsets } from "../data/trend-data";
import DateFilter, { DEFAULT_FILTERS, rangeLabel, type Filters } from "./date-filter";
import styles from "./trends-styles.module.css";

function dueDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function signed(points: number) {
  if (points > 0) return `+${points}`;
  if (points < 0) return `−${Math.abs(points)}`;
  return "0";
}

// Percentage-point change from the previous assignment: an arrow on screen, words for screen readers.
function Change({ points, from }: { points: number; from: string }) {
  const shown = points === 0 ? "No change" : `${points > 0 ? "▲" : "▼"} ${Math.abs(points)} pts`;
  const spoken =
    points === 0
      ? `No change from ${from}`
      : `${points > 0 ? "Up" : "Down"} ${Math.abs(points)} percentage points from ${from}`;

  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="visually-hidden">{spoken}</span>
    </>
  );
}

export default function SemesterTrends({ course }: { course: Course }) {
  const titleId = useId();
  const tableTitleId = useId();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [notice, setNotice] = useState("");

  function applyFilters(f: Filters) {
    setFilters(f);
    setNotice("Filters applied");
    setTimeout(() => setNotice(""), 3000);
  }

  const offset = sectionOffsets[filters.section] ?? 0;

  const inRange = course.assignments
    .filter((a) => {
      const d = assignmentDates[a.id];
      return d && d >= filters.start && d <= filters.end;
    })
    .map((a) => ({ ...a, usage: Math.max(0, Math.min(100, a.usagePercentage + offset)) }))
    .sort((a, b) => assignmentDates[a.id].localeCompare(assignmentDates[b.id]));

  const peak = inRange.length ? inRange.reduce((t, a) => (a.usage > t.usage ? a : t)) : null;
  const low = inRange.length ? inRange.reduce((t, a) => (a.usage < t.usage ? a : t)) : null;
  const average = inRange.length
    ? Math.round(inRange.reduce((t, a) => t + a.usage, 0) / inRange.length)
    : 0;
  const pending = inRange.reduce((t, a) => t + (pendingSubmissions[a.id] ?? 0), 0);
  const first = inRange[0];
  const latest = inRange[inRange.length - 1];

  return (
    <section className={`panel ${styles.panel}`} aria-labelledby={titleId}>
      <div className={styles.top}>
        <h2 id={titleId}>AI usage across the semester</h2>
        <DateFilter value={filters} onApply={applyFilters} />
      </div>
      <p className={styles.range}>
        Showing {rangeLabel(filters.start, filters.end)} · {filters.section} · Last updated {LAST_UPDATED}
      </p>
      <p className={styles.notice} role="status">{notice}</p>

      {!peak || !low ? (
        <p className={styles.empty}>No assignments fall in this date range. Try a wider range.</p>
      ) : (
        <>
          <p className={styles.caption}>
            Percent of each assignment’s submissions that reported AI use, in due-date order.
            Changes are in percentage points (pts) from the previous assignment.
          </p>

          <ol className={styles.chart}>
            {inRange.map((a, i) => {
              const previous = inRange[i - 1];
              const isPeak = a.id === peak.id;

              return (
                <li key={a.id} className={styles.col}>
                  <div className={styles.plot}>
                    <span className={`${styles.value} ${isPeak ? styles.peakValue : ""}`}>{a.usage}%</span>
                    <div
                      className={`${styles.bar} ${isPeak ? styles.peak : ""}`}
                      style={{ height: `${a.usage * 2}px` }}
                    />
                  </div>
                  <div className={styles.meta}>
                    <span className={styles.label}>{a.name}</span>
                    <span className={styles.date}>Due {dueDate(assignmentDates[a.id])}</span>
                    <span className={styles.delta}>
                      {previous ? (
                        <Change points={a.usage - previous.usage} from={previous.name} />
                      ) : (
                        <>
                          <span aria-hidden="true">—</span>
                          <span className="visually-hidden">First assignment in range</span>
                        </>
                      )}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className={styles.stats}>
            <div className={styles.stat}>
              <p className={styles.big}>{average}%</p>
              <p className={styles.statLabel}>
                average across {inRange.length} assignment{inRange.length === 1 ? "" : "s"}
              </p>
            </div>
            {inRange.length > 1 && (
              <div className={styles.stat}>
                <p className={styles.big}>
                  {signed(latest.usage - first.usage)}
                  <span className={styles.unit}> pts</span>
                </p>
                <p className={styles.statLabel}>
                  change from {first.name} to {latest.name}
                </p>
              </div>
            )}
          </div>
          <p className={styles.detail}>
            {inRange.length > 1 && `Peak: ${peak.name} (${peak.usage}%) · Lowest: ${low.name} (${low.usage}%) · `}
            {pending} submission{pending === 1 ? "" : "s"} still pending
          </p>

          <div className={styles.breakdown}>
            <h3 id={tableTitleId}>AI usage by category across assignments</h3>
            <p className={styles.caption}>
              Percent of each assignment’s AI-use reports, so each column adds up to 100%. Bold marks
              the highest assignment in each row.
              {filters.section !== "All sections" && " Category data covers all sections."}
            </p>
            <div className={styles.tableWrap}>
              <table className={styles.table} aria-labelledby={tableTitleId}>
                <thead>
                  <tr>
                    <th scope="col">Category</th>
                    {inRange.map((a) => (
                      <th scope="col" key={a.id}>
                        <Link href={`/courses/${course.id}/${a.id}`}>{a.name}</Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {categoryNames.map((name) => {
                    const values = inRange.map(
                      (a) => a.categories.find((category) => category.name === name)?.percentage ?? 0,
                    );
                    const highest = Math.max(...values);

                    return (
                      <tr key={name}>
                        <th scope="row">
                          <span
                            className={styles.dot}
                            style={{ backgroundColor: categoryColorByName[name] }}
                            aria-hidden="true"
                          />
                          {name}
                        </th>
                        {values.map((value, i) => (
                          <td
                            key={inRange[i].id}
                            className={inRange.length > 1 && value === highest ? styles.highest : undefined}
                          >
                            {value}%
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
