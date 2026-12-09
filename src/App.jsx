import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  BarChart3,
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
  shuffle,
} from "./data";
import SessionScreen from "./screens/SessionScreen";
import CountUp from "./components/CountUp";
import StatisticsScreen from "./screens/StatisticsScreen";
import { localDateKey, recordActivity } from "./lib/activity";
import { generateTask } from "./lib/taskGenerator";
import { generateConstitutionTest } from "./lib/constitution";

const ICONS = {
  physics: Atom,
  russian: BookOpen,
  math: Calculator,
  informatics: Code2,
  society: Users,
};

function initialTheme() {
  return "dark";
}

function Progress({ value, label, color = "var(--accent)" }) {
  // Стартуем с 0, чтобы полоса плавно заполнялась при появлении.
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(frame);
  }, [value]);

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
        className="h-full rounded-full transition-[width] duration-[800ms]
          ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ width: `${shown}%`, backgroundColor: color }}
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
  const [progress, setProgress] = useStoredState("oge:v3:progress", {
    solved: {},
    mistakes: {},
  });
  const [session, setSession] = useStoredState("oge:v3:session", null);
  const [activity, setActivity] = useStoredState("oge:v1:activity", { days: {}, recorded: {} });
  const [route, navigate] = useHashRoute();
  const reloadHandled = useRef(false);

  useEffect(() => {
    if (reloadHandled.current) return;
    reloadHandled.current = true;
    const navigation = performance.getEntriesByType("navigation")[0];
    if (navigation?.type !== "reload" || session?.kind !== "number" || session.finished || window.location.hash !== "#/session") return;
    const current = session.tasksById?.[session.taskIds[session.index]] || TASK_BY_ID[session.taskIds[session.index]];
    if (!current) return;
    const next = generateTask(current.subjectId, current.kim.number);
    if (!next) return;
    setSession({ ...session, id: crypto.randomUUID(), taskIds: [next.id], tasksById: { [next.id]: next }, index: 0, answers: {}, assessments: {}, drafts: {}, helpUsed: {}, mistakeAttempts: {}, finished: false });
  }, []);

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
  const isStatistics = url.pathname === "/statistics";
  const mistakeIds = Object.keys(progress.mistakes).filter(
    (id) => TASK_BY_ID[id],
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#08090d" : "#f3f1f7");
  }, [theme]);

  const title = isSession
    ? "Тренировка"
    : isSubject
      ? subject.title
      : isMistakes
        ? "Работа над ошибками"
        : isStatistics
          ? "Статистика"
        : "Подготовка к ОГЭ";

  useEffect(() => {
    document.title = `${title} — ОГЭ`;
    window.scrollTo({ top: 0 });
  }, [route, title]);

  function startSession(tasks, kind, selectedSubjectId = null, skipConfirmation = false) {
    if (!tasks.length) return;

    if (
      !skipConfirmation && session &&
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
      tasksById: Object.fromEntries(tasks.map((task) => [task.id, task])),
      index: 0,

      answers: {},
      assessments: {},
      drafts: {},
      helpUsed: {},

      finished: false,
      // Демо-экзамен: 30 минут, не официальный регламент.
      deadline: kind === "exam" ? Date.now() + 30 * 60 * 1000 : null,
    });

    navigate("/session");
  }

  function repeatTask(task, answer, assessment) {
    const next = generateTask(task.subjectId, task.kim.number);
    if (!next) return;
    saveAnswer(task, answer, assessment);
    startSession([next], "number", task.subjectId, true);
  }

  function saveDraft(taskId, value, usedHelp = false) {
    setSession((previous) => {
      if (!previous || previous.finished) return previous;

      return {
        ...previous,

        drafts: {
          ...previous.drafts,
          [taskId]: value,
        },

        helpUsed: {
          ...previous.helpUsed,
          [taskId]: Boolean(
            previous.helpUsed?.[taskId] || usedHelp,
          ),
        },
      };
    });
  }

  function recordSolved(task) {
    if (!session || session.finished || session.taskIds[session.index] !== task.id) return;
    const date = localDateKey();
    const eventId = `${session.id}:${task.id}`;
    setActivity((previous) => recordActivity(previous, eventId, task.subjectId, date));
  }

  function saveMistakeAttempt(taskId, attempts, assessment = null) {
    setSession((previous) => {
      if (!previous || previous.finished || previous.taskIds[previous.index] !== taskId) return previous;
      return {
        ...previous,
        mistakeAttempts: {
          ...previous.mistakeAttempts,
          [taskId]: { attempts, assessment },
        },
      };
    });

    if (assessment?.status === "correct") {
      const task = TASK_BY_ID[taskId];
      if (task && session) {
        const date = localDateKey();
        setActivity((previous) => recordActivity(previous, `${session.id}:${taskId}`, task.subjectId, date));
      }
      setProgress((previous) => {
        const mistakes = { ...previous.mistakes };
        delete mistakes[taskId];
        return { ...previous, solved: { ...previous.solved, [taskId]: true }, mistakes };
      });
    }
  }

  function saveAnswer(task, answer, assessment) {
    const currentTaskId = session?.taskIds[session.index];

    if (
      !session ||
      session.finished ||
      currentTaskId !== task.id
    ) {
      return;
    }

    if (assessment.status === "correct" && !assessment.assisted) {
      const date = localDateKey();
      setActivity((previous) => recordActivity(previous, `${session.id}:${task.id}`, task.subjectId, date));
      setProgress((previous) => {
        const mistakes = { ...previous.mistakes };
        delete mistakes[task.id];

        return {
          solved: {
            ...previous.solved,
            [task.id]: true,
          },
          mistakes,
        };
      });
    } else if (assessment.status === "incorrect") {
      setProgress((previous) => ({
        ...previous,
        mistakes: {
          ...previous.mistakes,
          [task.id]: true,
        },
      }));
    }

    // needs-review не попадает ни в решённые, ни в ошибки.
    setSession((previous) => {
      if (
        !previous ||
        previous.finished ||
        previous.taskIds[previous.index] !== task.id
      ) {
        return previous;
      }

      const nextIndex = previous.index + 1;

      return {
        ...previous,

        answers: {
          ...previous.answers,
          [task.id]: answer,
        },

        assessments: {
          ...previous.assessments,
          [task.id]: assessment,
        },

        index: nextIndex,
        finished: nextIndex >= previous.taskIds.length,
      };
    });
  }

  const bank = subject
    ? TASKS.filter((task) => task.subjectId === subject.id)
    : [];

  const sprintBank = bank.filter(
    (item) => item.responseType === "short" && item.topic !== "constitution",
  );

  const sprintNumbers = [...new Set(sprintBank.map((task) => task.kim.number))];
  const sprintSize = Math.min(10, sprintNumbers.length);

  // На одном номере теперь несколько прототипов: показываем одну кнопку
  // на номер и выбираем случайный прототип при запуске.
  const numberGroups = Object.entries(
    bank.filter((item) => item.topic !== "constitution").reduce((groups, item) => {
      (groups[item.kim.number] ||= []).push(item);
      return groups;
    }, {}),
  )
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([number, tasks]) => ({ number, tasks }));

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
        className="app-header sticky top-0 z-30 bg-glass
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

          <h1 className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight">
            {url.pathname === "/" ? <span className="brand"><span className="brand-mark" aria-hidden="true">✳</span> ОГЭ <span className="brand-light">/ ПРАКТИКА</span></span> : title}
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
              onDraft={saveDraft}
              onSolved={recordSolved}
              onRepeat={repeatTask}
              onMistakeAttempt={saveMistakeAttempt}
              onFinish={() =>
                setSession((previous) =>
                  !previous || previous.finished
                    ? previous
                    : { ...previous, finished: true },
                )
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

            {subject.id === "society" && (
              <button type="button" className="card press flex w-full items-center gap-3 p-5 text-left" onClick={() => startSession(generateConstitutionTest(), "constitution", "society")}>
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent"><BookOpen size={23} aria-hidden="true" /></span>
                <span className="min-w-0 flex-1"><span className="block font-bold">Тест по Конституции РФ</span><span className="mt-1 block text-sm text-muted">10 вопросов о правах, федерализме и власти</span></span>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            )}

            {subject.id === "physics" && mode === "sprint" && (
              <section className="card p-5 space-y-3">
                <h2 className="text-xl font-bold">Разделы физики</h2>
                <p className="text-sm text-muted">Выбери тему, чтобы решать новые варианты.</p>
                {bank.map((item) => (
                  <button key={item.id} type="button" className="secondary-button press justify-between px-4 text-left" onClick={() => startSession([generateTask("physics", item.kim.number)], "number", "physics")}>
                    <span>{item.typeTitle}</span><ChevronRight size={18} aria-hidden="true" />
                  </button>
                ))}
              </section>
            )}

            {mode === "sprint" && (
              <section className="card space-y-5 p-5">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-accent/10">
                  <Sparkles className="text-accent" aria-hidden="true" />
                </div>

                <div>
                  <h2 className="text-2xl font-bold">Маленький шаг каждый день</h2>
                  <p className="mt-2 leading-relaxed text-muted">
                    До 10 случайных заданий. Сейчас в тренировке: {sprintSize}.
                  </p>
                </div>

                <StoryProgress total={sprintSize} current={0} />

                <button
                  type="button"
                  className="primary-button press"
                  disabled={sprintSize === 0}
                  onClick={() =>
                    startSession(
                      shuffle(sprintNumbers).slice(0, sprintSize).map((number) => generateTask(subject.id, number)),
                      "sprint",
                      subject.id,
                    )
                  }
                >
                  Начать спринт
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </section>
            )}

            {mode === "numbers" && (
              <section className="card p-5">
                <h2 className="text-xl font-bold">{subject.id === "physics" ? "Выберите раздел" : "Выберите номер"}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Сейчас показана демонстрационная сетка. Официальная структура
                  подключается отдельно для выбранного года экзамена.
                </p>

                <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {numberGroups.map(({ number, tasks: groupTasks }) => {
                    const task = groupTasks[0];
                    const solved = groupTasks.some((item) => progress.solved[item.id]);

                    return (
                      <button
                        key={number}
                        type="button"
                        onClick={() =>
                          startSession([generateTask(subject.id, number)], "number", subject.id)
                        }
                        aria-label={`Демонстрационное задание ${task.kim.number}${
                          solved ? ", решено" : ""
                        }`}
                        className={`press relative flex min-h-14 items-center
                          justify-center rounded-2xl text-lg font-semibold ${
                            solved
                              ? "bg-accent text-white"
                              : "bg-element"
                          }`}
                      >
                        <span>{task.kim.number}</span>
                        {task.responseType === "extended" && (
                          <span className="absolute bottom-1 text-[9px] font-medium">
                            Решение
                          </span>
                        )}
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
                    Тренировочных заданий: {bank.length} · 30 минут.
                    Это не официальный полный вариант ОГЭ.
                  </p>
                </div>

                <button
                  type="button"
                  className="primary-button press"
                  onClick={() => startSession(subject.id === "physics" ? bank.map((item) => generateTask("physics", item.kim.number)) : bank.filter((item) => item.topic !== "constitution"), "exam", subject.id)}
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
        ) : isStatistics ? (
          <StatisticsScreen activity={activity} />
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
            <section className="home-hero anim-in">
              <div className="hero-orbit" aria-hidden="true"><span /><span /><span /></div>
              <p className="hero-kicker"><span className="status-dot" /> ТВОЙ ТЕМП · ТВОЙ РЕЗУЛЬТАТ</p>
              <h2 className="hero-title">Что учим<br />сегодня<span>?</span></h2>
              <p className="hero-caption">Маленькие шаги к большому результату.</p>
              <div className="hero-bottom"><span>ВЫБЕРИ ПРЕДМЕТ</span><ArrowRight size={16} aria-hidden="true" /></div>
            </section>

            <div className="section-label"><span>ТВОИ ПРЕДМЕТЫ</span><span>01 — {String(SUBJECTS.length).padStart(2, "0")}</span></div>
            <div className="grid grid-cols-2 gap-3">
              {SUBJECTS.map((item, index) => {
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
                    className={`subject-card subject-${item.id} press anim-in flex min-h-52 flex-col p-4 text-left`}
                    style={{ animationDelay: `${index * 60}ms` }}
                    onClick={() => navigate(`/subject/${item.id}`)}
                  >
                    <span className="subject-icon mb-4 flex size-11 items-center justify-center rounded-2xl">
                      <Icon size={23} aria-hidden="true" />
                    </span>
                    <span className="subject-number" aria-hidden="true">0{index + 1} / {String(SUBJECTS.length).padStart(2, "0")}</span>

                    <span className="break-words text-base font-bold leading-snug">
                      {item.title}
                    </span>

                    <span className="mt-1 text-xs text-muted">
                      {item.caption}
                    </span>

                    <div className="mt-auto w-full pt-5">
                      <div className="subject-progress-label mb-2 flex justify-between text-xs">
                        <span>ПРОГРЕСС</span>
                        <span>
                          <CountUp value={percent} />%
                        </span>
                      </div>
                      <Progress
                        value={percent}
                        label={`Прогресс по предмету ${item.title}`}
                        color="rgba(255,255,255,.88)"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => navigate("/mistakes")}
              className="card mistakes-card press flex w-full items-center gap-3 p-4 text-left"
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
                <CountUp value={mistakeIds.length} duration={600} />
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
          className="bottom-nav fixed inset-x-0 bottom-0 z-30
            bg-glass pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
        >
          <div className="mx-auto grid max-w-xl grid-cols-3 px-4 py-2">
            {[
              { path: "/", label: "Главная", icon: House },
              { path: "/mistakes", label: "Ошибки", icon: Target },
              { path: "/statistics", label: "Статистика", icon: BarChart3 },
            ].map(({ path, label, icon: Icon }) => {
              const active =
                path === "/" ? !isMistakes && !isStatistics : path === "/mistakes" ? isMistakes : isStatistics;

              return (
                <a
                  key={path}
                  href={`#${path}`}
                  aria-current={active ? "page" : undefined}
                  className={`nav-item press flex min-h-12 flex-col items-center justify-center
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
