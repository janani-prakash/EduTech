"use client";

import { useState } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AppHeader from "../components/app-header";
import { courses } from "../data/course-data";
import { getHiddenCourseIds, subscribeToPreferences } from "../lib/user-preferences";

export default function CoursesPage() {
  const router = useRouter();
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [pickedId, setPickedId] = useState("");
  const [hiddenCourseIds, setHiddenCourseIds] = useState<string[]>([]);

  useEffect(() => {
    const updateHiddenCourses = () => setHiddenCourseIds(getHiddenCourseIds());

    updateHiddenCourses();
    return subscribeToPreferences(updateHiddenCourses);
  }, []);

  const visibleCourses = courses.filter((course) => !hiddenCourseIds.includes(course.id));

  function toggleCourse(id: string) {
    setSelectedCourseId(selectedCourseId === id ? null : id);
    setQuery("");
    setPickedId("");
  }

  return (
    <main className="courses-page">
      <AppHeader />

      <section className="courses-content" aria-labelledby="courses-title">
        <div className="courses-intro">
          <p className="courses-eyebrow">INSTRUCTOR DASHBOARD</p>
          <h1 id="courses-title">Your courses</h1>
          <p>Choose a course to view its assignments and AI usage reports.</p>
        </div>

        <ul className="course-card-grid">
          {visibleCourses.map((course) => {
            const isSelected = selectedCourseId === course.id;
            const assignmentsId = `assignments-${course.id}`;
            const matches = course.assignments.filter((a) =>
              a.name.toLowerCase().includes(query.trim().toLowerCase()),
            );

            return (
              <li className="course-card-item" key={course.id}>
                <article className={`course-card${isSelected ? " selected" : ""}`}>
                  <button
                    className="course-card-button"
                    type="button"
                    aria-expanded={isSelected}
                    aria-controls={assignmentsId}
                    onClick={() => toggleCourse(course.id)}
                  >
                    <span className="course-code">{course.code}</span>
                    <span className="course-card-title">{course.name}</span>
                    <span className="course-card-description">{course.description}</span>
                    <span className="course-card-footer">
                      {course.assignments.length} assignments
                      <span className="course-card-arrow" aria-hidden="true">
                        {isSelected ? "−" : "+"}
                      </span>
                    </span>
                  </button>

                  {isSelected && (
                    <div className="course-assignment-picker" id={assignmentsId}>
                      <label htmlFor={`search-${course.id}`}>Open one assignment</label>
                      <input
                        id={`search-${course.id}`}
                        type="search"
                        className="assignment-search"
                        placeholder="Search assignments"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                      <ul className="assignment-results">
                        {matches.length === 0 && <li className="assignment-none">No matching assignments</li>}
                        {matches.map((a) => (
                          <li key={a.id}>
                            <button
                              type="button"
                              className={`assignment-option${pickedId === a.id ? " picked" : ""}`}
                              aria-pressed={pickedId === a.id}
                              onClick={() => setPickedId(a.id)}
                            >
                              {a.name}
                            </button>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        className="picker-primary"
                        disabled={!pickedId}
                        onClick={() => router.push(`/courses/${course.id}/${pickedId}`)}
                      >
                        Open assignment
                      </button>

                      <p className="picker-divider">or see every assignment together</p>
                      <button
                        type="button"
                        className="picker-secondary"
                        onClick={() => router.push(`/courses/${course.id}`)}
                      >
                        View semester trends (all assignments)
                      </button>
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
        {visibleCourses.length === 0 && (
          <p className="courses-empty">
            No courses are shown. Open Settings to add sample courses back to this list.
          </p>
        )}
      </section>
    </main>
  );
}