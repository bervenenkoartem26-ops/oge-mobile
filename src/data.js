export const SUBJECTS = [
  {
    id: "physics",
    title: "Физика",
    caption: "Законы природы",
    icon: "physics",
    color: "#26BBD1",
  },
  {
    id: "russian",
    title: "Русский язык",
    caption: "Грамотность и текст",
    icon: "russian",
    color: "#AF52DE",
  },
  {
    id: "math",
    title: "Математика",
    caption: "Числа и логика",
    icon: "math",
    color: "#007AFF",
  },
  {
    id: "informatics",
    title: "Информатика",
    caption: "Алгоритмы и данные",
    icon: "informatics",
    color: "#248A3D",
  },
  {
    id: "society",
    title: "Обществознание",
    caption: "Человек и общество",
    icon: "society",
    color: "#B35C00",
  },
];

export const MODES = [
  { id: "sprint", label: "Быстрый спринт" },
  { id: "numbers", label: "По номерам" },
  { id: "exam", label: "Полный ОГЭ" },
];

export { TASKS, TASK_BY_ID } from "./tasks";

/*
 * Контракт официальной конфигурации:
 *
 * {
 *   year: 2026,
 *   sourceUrl: "...",
 *   durationSeconds: ...,
 *   numbers: [...],
 *   gradeFor: ({ primaryScore, sectionScores }) => 2 | 3 | 4 | 5
 * }
 *
 * gradeFor учитывает не только сумму баллов, но и дополнительные
 * требования предмета, если они предусмотрены шкалой.
 *
 * Пока официальные данные не подключены — конфигурация null.
 */
export const OFFICIAL_EXAMS = Object.fromEntries(
  SUBJECTS.map((subject) => [subject.id, null]),
);

export function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export function formatTime(seconds) {
  const value = Math.max(0, seconds);
  const h = Math.floor(value / 3600);
  const m = Math.floor((value % 3600) / 60);
  const s = value % 60;

  return [h, m, s].map((part) => String(part).padStart(2, "0")).join(":");
}
