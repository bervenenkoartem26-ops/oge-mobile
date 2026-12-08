export const SUBJECTS = [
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

/*
 * Только демонстрационные утверждения.
 * Нумерация 1–10 НЕ является структурой КИМ или кодификатором ФИПИ.
 */
const DEMO_FACTS = {
  russian: [
    ["«Бежать» — глагол.", true],
    ["«Красивый» — имя существительное.", false],
    ["В слове «молоко» три слога.", true],
    ["Предлог является самостоятельной частью речи.", false],
    ["«Я» — личное местоимение.", true],
    ["«Быстро» может быть наречием.", true],
    ["«И» всегда является существительным.", false],
    ["В слове «дом» четыре буквы.", false],
    ["«Стол» — имя существительное.", true],
    ["В конце вопросительного предложения ставится только точка.", false],
  ],
  math: [
    ["7 × 8 = 56.", true],
    ["Квадрат числа 5 равен 10.", false],
    ["15% от 200 равны 30.", true],
    ["Сумма углов треугольника на плоскости равна 180°.", true],
    ["Число 1 — простое.", false],
    ["√81 = 9.", true],
    ["2³ = 6.", false],
    ["У квадрата все стороны равны.", true],
    ["0,5 больше 0,75.", false],
    ["Уравнение x + 4 = 9 имеет корень 5.", true],
  ],
  informatics: [
    ["Один байт содержит восемь бит.", true],
    ["Двоичная система использует цифры 0 и 1.", true],
    ["Процессор предназначен только для хранения файлов.", false],
    ["Алгоритм — описание последовательности действий.", true],
    ["Логическое И истинно, если истинны оба операнда.", true],
    ["Число 10₂ равно десяти в десятичной системе.", false],
    ["Расширение .txt обычно обозначает текстовый файл.", true],
    ["В электронной таблице нет ячеек.", false],
    ["Пароль безопасно сообщать любому незнакомцу.", false],
    ["Цикл позволяет повторять действия.", true],
  ],
  society: [
    ["Конституция имеет высшую юридическую силу в России.", true],
    ["Спрос и предложение связаны с рынком.", true],
    ["Семья — социальный институт.", true],
    ["Инфляция означает устойчивое снижение общего уровня цен.", false],
    ["Налоги всегда являются добровольными пожертвованиями.", false],
    ["Образование относится к духовной сфере общества.", true],
    ["Референдум — форма непосредственной демократии.", true],
    ["Права человека зависят только от его профессии.", false],
    ["Правонарушение может повлечь юридическую ответственность.", true],
    ["Любое желание человека автоматически становится законом.", false],
  ],
};

export const TASKS = SUBJECTS.flatMap((subject) =>
  DEMO_FACTS[subject.id].map(([statement, correct], index) => ({
    id: `demo:${subject.id}:${index + 1}`,
    subjectId: subject.id,
    number: index + 1,
    prompt: `Верно ли утверждение?\n${statement}`,
    options: ["Верно", "Неверно"],
    answer: correct ? "Верно" : "Неверно",
    maxScore: 1,
    source: "demo",
  })),
);

export const TASK_BY_ID = Object.fromEntries(
  TASKS.map((task) => [task.id, task]),
);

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
