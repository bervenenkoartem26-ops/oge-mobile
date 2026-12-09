export function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function recordActivity(activity, eventId, subjectId, dateKey) {
  const days = activity?.days || {};
  const recorded = activity?.recorded || {};
  if (recorded[eventId]) return activity;
  const day = days[dateKey] || {};
  return {
    days: { ...days, [dateKey]: { ...day, [subjectId]: (day[subjectId] || 0) + 1 } },
    recorded: { ...recorded, [eventId]: true },
  };
}

export function calendarWeeks(today = new Date(), count = 53) {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  const monday = new Date(end);
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7 - (count - 1) * 7);
  return Array.from({ length: count }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + week * 7 + day);
      return { key: localDateKey(date), date, future: date > end };
    }),
  );
}
