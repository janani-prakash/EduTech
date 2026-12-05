"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Course } from "../data/course-data";
import AiAssistant from "./ai-assistant";

type Props = {
  course: Course;
  subtitle: string;
  // Leave unset on the semester trends page ("All assignments").
  assignmentId?: string;
};

export default function CourseHeader({ course, subtitle, assignmentId = "" }: Props) {
  const router = useRouter();
  const assignment = course.assignments.find((item) => item.id === assignmentId);

  // ask ai starts on this assignment, or every assignment on semester trends
  const assistantIds = assignment ? [assignment.id] : course.assignments.map((item) => item.id);
  const assistantScope = assignment ? assignment.name : "all assignments";

  return (
    <header className="dashboard-header">
      <div className="dashboard-heading">
        <Link className="back-to-courses" href="/courses">
          <span aria-hidden="true">←</span> Back to courses
        </Link>
        <div className="dashboard-title">
          <span className="dashboard-course-code">COURSE</span>
          <h1>{course.code}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <label className="assignment-select-field" htmlFor="assignment-select">
          <span className="assignment-select-label">Assignment</span>
          <span className="assignment-select-wrap">
            <select
              id="assignment-select"
              value={assignmentId}
              onChange={(event) =>
                router.push(
                  event.target.value
                    ? `/courses/${course.id}/${event.target.value}`
                    : `/courses/${course.id}`,
                )
              }
            >
              <option value="">Semester trends (all assignments)</option>
              {course.assignments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </span>
        </label>

        <AiAssistant course={course} assignmentIds={assistantIds} scopeLabel={assistantScope} />
      </div>
    </header>
  );
}
