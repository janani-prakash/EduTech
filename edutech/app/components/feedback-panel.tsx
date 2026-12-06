"use client";

import { useId, useState, type CSSProperties } from "react";
import { categoryColorByName } from "../data/course-data";

export type FeedbackPanelItem = {
  heading: string;
  category: string;
  text: string;
};

type Props = {
  title: string;
  items: FeedbackPanelItem[];
  categories: string[];
  note?: string;
  expandable?: boolean;
};

export default function FeedbackPanel({
  title,
  items,
  categories,
  note,
  expandable = false,
}: Props) {
  const titleId = useId();
  const [categoryFilter, setCategoryFilter] = useState("View all");

  const visibleItems =
    categoryFilter === "View all"
      ? items
      : items.filter((item) => item.category === categoryFilter);

  return (
    <section className="panel feedback-panel" aria-labelledby={titleId}>
      <div className="feedback-header">
        <div className="feedback-heading-group">
          <h2 id={titleId}>{title}</h2>
          <span className="feedback-sample-label">Sample data</span>
        </div>
        <label className="feedback-filter-wrap">
          <span className="visually-hidden">Filter {title.toLowerCase()}</span>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="View all">View all ({items.length})</option>
            {categories.map((category) => {
              const count = items.filter((item) => item.category === category).length;
              // Empty categories can't be picked, so the filter never leads to a blank list.
              return (
                <option key={category} value={category} disabled={count === 0}>
                  {category} ({count})
                </option>
              );
            })}
          </select>
        </label>
      </div>

      {note && <p className="feedback-note">{note}</p>}

      {visibleItems.length > 0 ? (
        <ul className="feedback-list">
          {visibleItems.map((item) => (
            <li key={item.heading}>
              {expandable ? (
                <details className="feedback-card">
                  <summary className="feedback-card-summary">
                    <div className="feedback-card-heading">
                      <h3>{item.heading}</h3>
                      <span
                        className="category-tag"
                        style={{ "--tag-color": categoryColorByName[item.category] } as CSSProperties}
                      >
                        {item.category}
                      </span>
                    </div>
                    <span className="feedback-expand-label">View report</span>
                    <span className="feedback-collapse-label">Hide report</span>
                  </summary>
                  <p className="feedback-report">{item.text}</p>
                </details>
              ) : (
                <div className="feedback-card">
                  <div className="feedback-card-heading">
                    <h3>{item.heading}</h3>
                    <span
                      className="category-tag"
                      style={{ "--tag-color": categoryColorByName[item.category] } as CSSProperties}
                    >
                      {item.category}
                    </span>
                  </div>
                  <p>{item.text}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="feedback-empty">
          No {title.toLowerCase()} in this category yet.
        </p>
      )}
    </section>
  );
}
