import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  ChevronRight,
  Clock3,
  Code2,
  House,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Target,
  Users,
} from "lucide-react";

import { useHashRoute, useStoredState } from "./hooks";
import {
  SUBJECTS,
  MODES,
  TASKS,
  TASK_BY_ID,
  OFFICIAL_EXAMS,
  shuffle,
  formatTime,
} from "./data";

const ICONS = {
  russian: BookOpen,
  math: Calculator,
  informatics: Code2,
  society: Users,
};

function initialTheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function Progress({ value, label, color = "var(--accent)" }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="h-1.5 overflow-hidden rounded-full bg-element"
    >
      <div
        className="h-full rounded-full transition-[width] duration-300"
        style={{ width: `${value}%`, backgroundColor: color }}
      />
    </div>
  );
}

function EmptyState({ title, children }) {
  return (
    <section className="card p-6 text-center">
      <Check className="mx-auto mb-4 size-9 text-accent" aria-hidden="true" />
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">{children}</p>
    </section>
  );
}

export default function App() {
  const [theme, setTheme] = useStoredState("oge:v1:theme", initialTheme());
  const [progress, setProgress] = useStoredState("oge:v1:progress", {
    solved: {},
    mistakes: {},
  });
  const [session, setSession] = useStoredState("oge:v1:session", null);
  const [route, navigate] = useHashRoute();

  const url = new URL(route, window.location.origin);
  const subjectId = url.pathname.split("/")[2];
  const subject = SUBJECTS.find((item) => item.id === subjectId);

  const requestedMode = url.searchParams.get("mode");
  const mode = MODES.some((item) => item.id === requestedMode)
    ? requestedMode
    : "sprint";

  const isSubject = url.pathname.startsWith("/subject/") && subject;
  const isSession = url.pathname === "/session";
  const isMistakes = url.pathname === "/mistakes";
  const mistakeIds = Object.keys(progress.mistakes).filter(
    (id) => TASK_BY_ID[id],
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#000000" : "#F5F5F7");
  }, [theme]);

  const title = isSession
    ? "Тренировка"
    : isSubject
      ? subject.title
      : isMistakes
        ? "Работа над ошибками"
        : "Подготовка к ОГЭ";

  useEffect(() => {
    document.title = `${title} — ОГЭ`;
    window.scrollTo({ top: 0 });
  }, [route, title]);

  function startSession(tasks, kind, selectedSubjectId = null) {
    if (!tasks.length) return;

    if (
      session &&
      !session.finished &&
      !window.confirm("Заменить незавершённую тренировку новой?")
    ) {
      return;
    }

    setSession({
      id: crypto.randomUUID(),
      subjectId: selectedSubjectId,
      kind,
      taskIds: tasks.map((task) => task.id),
      index: 0,
      answers: {},
      finished: false,
      // Демо-экзамен: 30 минут, не официальный регламент.
      deadline: kind === "exam" ? Date.now() + 30 * 60 * 1000 : null,
    });

    navigate("/session");
  }

  function saveAnswer(task, answer) {
    setProgress((previous) => {
      const solved = { ...previous.solved };
      const mistakes = { ...previous.mistakes };

      if (answer === task.answer) {
        solved[task.id] = true;
        delete mistakes[task.id];
      } else {
        mistakes[task.id] = true;
      }

      return { solved, mistakes };
    });

    setSession((previous) => {
      if (!previous || previous.finished) return previous;

      const nextIndex = previous.index + 1;

      return {
        ...previous,
        answers: { ...previous.answers, [task.id]: answer },
        index: nextIndex,
        finished: nextIndex >= previous.taskIds.length,
      };
    });
  }

  const bank = subject
    ? TASKS.filter((task) => task.subjectId === subject.id)
    : [];

  function goBack() {
    if (isSession && session?.subjectId) {
      navigate(`/subject/${session.subjectId}`);
    } else {
      navigate("/");
    }
  }

  return (
    <div className="min-h-dvh bg-page text-ink">
      <header
        className="sticky top-0 z-30 border-b border-line/60 bg-glass
          pt-[env(safe-area-inset-top)] backdrop-blur-md"
      >
        <div className="mx-auto flex min-h-16 max-w-xl items-center gap-3 px-4">
          {url.pathname !== "/" && (
            <button
              type="button"
              onClick={goBack}
              className="icon-button press"
              aria-label="Назад"
            >
              <ArrowLeft size={21} aria-hidden="true" />
            </button>
          )}

          <h1 className="min-w-0 flex-1 truncate text-base font-semibold">
            {title}
          </h1>

          <button
            type="button"
            className="icon-button press"
            onClick={() =>
              setTheme(theme === "dark" ? "light" : "dark")
            }
            aria-label={
              theme === "dark"
                ? "Включить светлую тему"
                : "Включить тёмную тему"
            }
          >
            {theme === "dark" ? (
              <Sun size={20} aria-hidden="true" />
            ) : (
              <Moon size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto max-w-xl space-y-5 px-4 pt-6
          pb-[calc(7rem+env(safe-area-inset-bottom))]"
      >
        {!isSession && session && !session.finished && (
          <button
            type="button"
            className="card press flex w-full items-center gap-3 p-4 text-left"
            onClick={() => navigate("/session")}
          >
            <Play className="text-accent" aria-hidden="true" />
            <span className="flex-1">
              <span className="block font-semibold">Продолжить тренировку</span>
              <span className="text-sm text-muted">
                Выполнено {session.index} из {session.taskIds.length}
              </span>
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        )}

        {isSession ? (
          session ? (
            <SessionScreen
              key={session.id}
              session={session}
              onAnswer={saveAnswer}
              onFinish={() =>
                setSession((previous) => ({
                  ...previous,
                  finished: true,
                }))
              }
              onHome={() => navigate("/")}
            />
          ) : (
            <EmptyState title="Тренировка не найдена">
              Выберите предмет на главной странице.
            </EmptyState>
          )
        ) : isSubject ? (
          <>
            <SegmentedControl
              value={mode}
              onChange={(next) =>
                navigate(`/subject/${subject.id}?mode=${next}`)
              }
            />

            <p className="px-1 text-xs leading-relaxed text-muted">
              Демо-банк · задания и номера не являются материалами ФИПИ.
            </p>

            {mode === "sprint" && (
              <section className="card space-y-5 p-5">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-accent/10">
                  <Sparkles className="text-accent" aria-hidden="true" />
                </div>

                <div>
                  <h2 className="text-2xl font-bold">Маленький шаг каждый день</h2>
                  <p className="mt-2 leading-relaxed text-muted">
                    10 случайных заданий. Короткая тренировка без таймера.
                  </p>
                </div>

                <StoryProgress total={10} current={0} />

                <button
                  type="button"
                  className="primary-button press"
                  onClick={() =>
                    startSession(shuffle(bank).slice(0, 10), "sprint", subject.id)
                  }
                >
                  Начать спринт
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </section>
            )}

            {mode === "numbers" && (
              <section className="card p-5">
                <h2 className="text-xl font-bold">Выберите номер</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Сейчас показана демонстрационная сетка. Официальная структура
                  подключается отдельно для выбранного года экзамена.
                </p>

                <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {bank.map((task) => {
                    const solved = Boolean(progress.solved[task.id]);

                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() =>
                          startSession([task], "number", subject.id)
                        }
                        aria-label={`Демонстрационное задание ${task.number}${
                          solved ? ", решено" : ""
                        }`}
                        className={`press relative flex min-h-14 items-center
                          justify-center rounded-2xl text-lg font-semibold ${
                            solved
                              ? "bg-accent text-white"
                              : "bg-element"
                          }`}
                      >
                        {task.number}
                        {solved && (
                          <Check
                            size={12}
                            className="absolute right-1.5 top-1.5"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {mode === "exam" && (
              <section className="card space-y-5 p-5">
                <div className="flex items-center gap-3">
                  <Clock3 className="text-accent" aria-hidden="true" />
                  <h2 className="text-xl font-bold">Полный ОГЭ</h2>
                </div>

                <p className="leading-relaxed text-muted">
                  Экзаменационный режим: таймер, сохранение ответов и итоговый
                  результат. Официальный вариант пока не подключён.
                </p>

                <div className="rounded-2xl bg-element p-4 text-sm leading-relaxed">
                  <p className="font-semibold">Предпросмотр сценария</p>
                  <p className="mt-1 text-muted">
                    10 демонстрационных заданий · 30 минут.
                    Это не продолжительность и не структура реального ОГЭ.
                  </p>
                </div>

                <button
                  type="button"
                  className="primary-button press"
                  onClick={() => startSession(bank, "exam", subject.id)}
                >
                  Попробовать демо-экзамен
                </button>

                <p className="text-xs leading-relaxed text-muted">
                  Оценка 2–5 появится после подключения проверенной шкалы
                  выбранного предмета и года.
                </p>
              </section>
            )}
          </>
        ) : isMistakes ? (
          <>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Закрепим сложное</h2>
              <p className="mt-2 text-muted">
                Верный ответ убирает задание из списка ошибок.
              </p>
            </div>

            {mistakeIds.length ? (
              <section className="card space-y-4 p-5">
                <p className="text-lg font-semibold">
                  Заданий для повторения: {mistakeIds.length}
                </p>
                <button
                  type="button"
                  className="primary-button press"
                  onClick={() =>
                    startSession(
                      shuffle(mistakeIds.map((id) => TASK_BY_ID[id])).slice(0, 10),
                      "mistakes",
                    )
                  }
                >
                  <RotateCcw size={18} aria-hidden="true" />
                  Повторить ошибки
                </button>
              </section>
            ) : (
              <EmptyState title="Пока без ошибок">
                После тренировок здесь появятся задания, которые стоит повторить.
              </EmptyState>
            )}
          </>
        ) : (
          <>
            <section>
              <p className="mb-2 text-sm font-medium text-muted">
                Твой темп. Твой результат.
              </p>
              <h2 className="text-3xl font-bold tracking-tight">
                Что учим сегодня?
              </h2>
              <p className="mt-2 text-muted">
                Начни с короткого спринта.
              </p>
            </section>

            <div className="grid grid-cols-2 gap-3">
              {SUBJECTS.map((item) => {
                const Icon = ICONS[item.icon];
                const tasks = TASKS.filter(
                  (task) => task.subjectId === item.id,
                );
                const solved = tasks.filter(
                  (task) => progress.solved[task.id],
                ).length;
                const percent = Math.round((solved / tasks.length) * 100);

                return (
                  <button
                    key={item.id}
                    type="button"
                    className="card press flex min-h-52 flex-col p-4 text-left"
                    onClick={() => navigate(`/subject/${item.id}`)}
                  >
                    <span
                      className="mb-4 flex size-11 items-center justify-center rounded-2xl"
                      style={{
                        color: item.color,
                        backgroundColor: `${item.color}18`,
                      }}
                    >
                      <Icon size={23} aria-hidden="true" />
                    </span>

                    <span className="break-words text-base font-bold leading-snug">
                      {item.title}
                    </span>

                    <span className="mt-1 text-xs text-muted">
                      {item.caption}
                    </span>

                    <div className="mt-auto w-full pt-5">
                      <div className="mb-2 flex justify-between text-xs text-muted">
                        <span>Демо-прогресс</span>
                        <span>{percent}%</span>
                      </div>
                      <Progress
                        value={percent}
                        label={`Прогресс по предмету ${item.title}`}
                        color={item.color}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => navigate("/mistakes")}
              className="card press flex w-full items-center gap-3 p-4 text-left"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-danger-soft text-danger">
                <RotateCcw size={22} aria-hidden="true" />
              </span>

              <span className="flex-1">
                <span className="block font-bold">Работа над ошибками</span>
                <span className="mt-1 block text-xs text-muted">
                  Повтори то, что пока не получилось
                </span>
              </span>

              <span
                className="flex min-h-7 min-w-7 items-center justify-center rounded-full
                  bg-danger px-2 text-xs font-bold text-white"
                aria-label={`Ошибок: ${mistakeIds.length}`}
              >
                {mistakeIds.length}
              </span>
            </button>

            <p className="px-1 text-xs leading-relaxed text-muted">
              Сейчас используется демонстрационный банк.
              Прогресс хранится только на этом устройстве.
            </p>
          </>
        )}
      </main>

      {!isSession && (
        <nav
          aria-label="Основная навигация"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line/60
            bg-glass pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
        >
          <div className="mx-auto grid max-w-xl grid-cols-2 px-4 py-2">
            {[
              { path: "/", label: "Главная", icon: House },
              { path: "/mistakes", label: "Ошибки", icon: Target },
            ].map(({ path, label, icon: Icon }) => {
              const active =
                path === "/" ? !isMistakes : isMistakes;

              return (
                <a
                  key={path}
                  href={`#${path}`}
                  aria-current={active ? "page" : undefined}
                  className={`press flex min-h-12 flex-col items-center justify-center
                    gap-1 rounded-2xl text-xs font-medium ${
                      active ? "text-accent" : "text-muted"
                    }`}
                >
                  <Icon size={22} aria-hidden="true" />
                  {label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

function SegmentedControl({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Режим подготовки"
      className="grid grid-cols-[1.2fr_1fr_1fr] gap-1 rounded-2xl bg-element p-1"
    >
      {MODES.map((mode) => (
        <button
          key={mode.id}
          type="button"
          aria-pressed={value === mode.id}
          onClick={() => onChange(mode.id)}
          className={`press min-h-11 rounded-xl px-1 py-2 text-xs font-semibold
            sm:text-sm ${
              value === mode.id
                ? "bg-card text-ink shadow-sm"
                : "text-muted"
            }`}
        >
          {mode.label}
        </button>
      ))}
    </div>
  );
}

function StoryProgress({ total, current }) {
  return (
    <div
      role="progressbar"
      aria-label="Прогресс тренировки"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={current}
      className="flex gap-1"
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-1 flex-1 rounded-full ${
            index < current ? "bg-accent" : "bg-element"
          }`}
        />
      ))}
    </div>
  );
}

function SessionScreen({ session, onAnswer, onFinish, onHome }) {
  const [answer, setAnswer] = useState(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!session.deadline || session.finished) return;

    function tick() {
      const time = Date.now();
      setNow(time);

      if (time >= session.deadline) onFinish();
    }

    tick();
    const interval = window.setInterval(tick, 1000);

    return () => window.clearInterval(interval);
  }, [session.deadline, session.finished, onFinish]);

  useEffect(() => {
    setAnswer(null);
  }, [session.index]);

  const tasks = session.taskIds.map((id) => TASK_BY_ID[id]).filter(Boolean);
  const task = tasks[session.index];
  const remaining = session.deadline
    ? Math.max(0, Math.ceil((session.deadline - now) / 1000))
    : null;

  if (session.finished || !task) {
    const primaryScore = tasks.reduce(
      (sum, item) =>
        sum +
        (session.answers[item.id] === item.answer ? item.maxScore : 0),
      0,
    );

    const maxScore = tasks.reduce((sum, item) => sum + item.maxScore, 0);
    const config = OFFICIAL_EXAMS[session.subjectId];

    // Демо-банк нельзя оценивать по официальной шкале.
    const isOfficial = tasks.every((item) => item.source === "fipi");
    const grade =
      session.kind === "exam" && isOfficial && config
        ? config.gradeFor({ primaryScore, sectionScores: {} })
        : null;

    return (
      <section className="card space-y-5 p-6 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent/10">
          <Check size={32} className="text-accent" aria-hidden="true" />
        </span>

        <h2 className="text-2xl font-bold">Тренировка завершена</h2>

        <p className="text-4xl font-bold">
          {primaryScore}
          <span className="text-xl font-medium text-muted"> / {maxScore}</span>
        </p>

        <p className="text-sm leading-relaxed text-muted">
          {grade
            ? `Оценка: ${grade}`
            : "Это результат демонстрационных заданий, а не оценка за ОГЭ."}
        </p>

        <button type="button" onClick={onHome} className="primary-button press">
          На главную
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted">
          Задание {session.index + 1} из {tasks.length}
        </span>

        {remaining !== null && (
          <span
            role="timer"
            aria-label="Оставшееся время"
            className={`flex items-center gap-2 font-mono font-semibold ${
              remaining < 300 ? "text-danger" : ""
            }`}
          >
            <Clock3 size={17} aria-hidden="true" />
            {formatTime(remaining)}
          </span>
        )}
      </div>

      <StoryProgress total={tasks.length} current={session.index} />

      <section className="card p-5">
        <p className="mb-4 text-xs font-medium text-muted">
          Демонстрационное задание
        </p>
        <h2 className="whitespace-pre-line text-xl font-semibold leading-relaxed">
          {task.prompt}
        </h2>
      </section>

      <fieldset className="space-y-3">
        <legend className="sr-only">Выберите ответ</legend>

        {task.options.map((option) => (
          <label
            key={option}
            className={`press flex min-h-14 cursor-pointer items-center gap-3
              rounded-2xl border p-4 ${
                answer === option
                  ? "border-accent bg-accent/10"
                  : "border-line bg-card"
              }`}
          >
            <input
              type="radio"
              name={`answer-${task.id}`}
              value={option}
              checked={answer === option}
              onChange={() => setAnswer(option)}
              className="size-5 accent-accent"
            />
            <span className="font-medium">{option}</span>
          </label>
        ))}
      </fieldset>

      <div
        className="fixed inset-x-0 bottom-0 border-t border-line/60 bg-glass
          px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]
          backdrop-blur-md"
      >
        <div className="mx-auto max-w-xl">
          <button
            type="button"
            disabled={answer === null}
            className="primary-button press"
            onClick={() => {
              if (session.deadline && Date.now() >= session.deadline) {
                onFinish();
                return;
              }

              onAnswer(task, answer);
              setAnswer(null);
            }}
          >
            {session.index === tasks.length - 1 ? "Завершить" : "Ответить"}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
