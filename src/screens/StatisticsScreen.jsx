import { useEffect, useMemo, useRef, useState } from "react";
import { SUBJECTS } from "../data";
import { calendarWeeks, localDateKey } from "../lib/activity";

const dayNames = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const dateFormat = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" });
const monthFormat = new Intl.DateTimeFormat("ru-RU", { month: "short" });

export default function StatisticsScreen({ activity }) {
  const weeks = useMemo(() => calendarWeeks(), []);
  const [selected, setSelected] = useState(localDateKey());
  const scrollRef = useRef(null);
  const days = activity?.days || {};
  const selectedCounts = days[selected] || {};
  const selectedDate = weeks.flat().find((day) => day.key === selected)?.date;

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
  }, []);

  function describe(day) {
    const counts = days[day.key] || {};
    const details = SUBJECTS.map((subject) => `${subject.title}: ${counts[subject.id] || 0}`).join(", ");
    return `${dateFormat.format(day.date)}. ${details}`;
  }

  return (
    <div className="space-y-5">
      <div className="stats-heading">
        <p className="section-label mb-3">ТВОЙ ПРОГРЕСС <span> / 53 НЕДЕЛИ</span></p>
        <h2 className="text-3xl font-bold tracking-tight">Твоя активность</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">Верные самостоятельные ответы по дням. Нажми на день, чтобы узнать подробности.</p>
      </div>
      <section className="card min-w-0 p-4 sm:p-5" aria-label="Календарь активности за последние 53 недели">
        <div className="flex min-w-0">
          <div aria-hidden="true" className="shrink-0 pt-7 text-xs text-muted">
            {dayNames.map((day) => <div key={day} className="flex h-7 w-8 items-center">{day}</div>)}
          </div>
          <div ref={scrollRef} className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain pb-2" aria-label="Прокручиваемый календарь активности">
            <div className="flex w-max">
              {weeks.map((week) => {
                const firstOfMonth = week.find((day) => day.date.getDate() === 1 && !day.future);
                return (
                  <div key={week[0].key} className="w-7 shrink-0">
                    <div aria-hidden="true" className="h-7 overflow-visible whitespace-nowrap text-xs text-muted">{firstOfMonth ? monthFormat.format(firstOfMonth.date) : ""}</div>
                    {week.map((day) => {
                      if (day.future) return <div key={day.key} className="size-7" />;
                      const counts = days[day.key] || {};
                      const ranked = SUBJECTS.map((subject) => ({ ...subject, count: counts[subject.id] || 0 })).sort((a, b) => b.count - a.count);
                      const total = ranked.reduce((sum, subject) => sum + subject.count, 0);
                      const opacity = total ? Math.min(1, 0.35 + total * 0.13) : 1;
                      return (
                        <button key={day.key} type="button" title={describe(day)} aria-label={describe(day)} aria-pressed={selected === day.key} onClick={() => setSelected(day.key)} className="flex size-7 items-center justify-center rounded-md focus-visible:outline-offset-0">
                          <span aria-hidden="true" className={`size-4 rounded-[4px] ${total ? "" : "bg-element"} ${selected === day.key ? "ring-2 ring-ink ring-offset-2 ring-offset-card" : ""}`} style={total ? { backgroundColor: ranked[0].color, opacity } : undefined} />
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <p className="mt-2 text-xs text-muted">Прокрути календарь, чтобы посмотреть другие недели.</p>
      </section>
      <section className="card p-5" aria-live="polite">
        <h3 className="font-bold">{selectedDate ? dateFormat.format(selectedDate) : "Сегодня"}</h3>
        <ul className="mt-3 space-y-3">
          {SUBJECTS.map((subject) => (
            <li key={subject.id} className="flex items-center gap-3 text-sm">
              <span className="size-3 rounded-sm" style={{ backgroundColor: subject.color }} aria-hidden="true" />
              <span className="min-w-0 flex-1">{subject.title}</span>
              <span className="font-semibold tabular-nums">{selectedCounts[subject.id] || 0}</span>
            </li>
          ))}
        </ul>
      </section>
      <p className="px-1 text-xs leading-relaxed text-muted">Статистика сохраняется на этом устройстве и начинает накапливаться с момента обновления.</p>
    </div>
  );
}
