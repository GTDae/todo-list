// Turning a stored due date into words. Uses the date-fns library from npm.
import { differenceInCalendarDays, format, parseISO } from "date-fns";

// dueDate is "" or text like "2026-12-24". today can be passed in, so the
// tests do not depend on the day they are run.
export function describeDue(dueDate, today = new Date()) {
  if (!dueDate) return { label: "No due date", overdue: false };

  const due = parseISO(dueDate);
  const days = differenceInCalendarDays(due, today);

  if (days === 0) return { label: "Due today", overdue: false };
  if (days === 1) return { label: "Due tomorrow", overdue: false };
  if (days === -1) return { label: "Overdue by 1 day", overdue: true };
  if (days < 0) return { label: `Overdue by ${-days} days`, overdue: true };
  return { label: `Due ${format(due, "EEE d MMM yyyy")}`, overdue: false };
}
