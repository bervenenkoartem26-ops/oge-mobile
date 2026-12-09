import { useEffect, useRef, useState } from "react";
import { Check, Clock3 } from "lucide-react";

import { TASK_BY_ID, OFFICIAL_EXAMS, formatTime } from "../data";
import { checkAnswer } from "../lib/checkAnswer";

import AnswerField from "../components/AnswerField";
import AnswerKeyboard from "../components/AnswerKeyboard";
import TaskHelp, { ReviewCard } from "../components/TaskHelp";
import CountUp from "../components/CountUp";
import Confetti from "../components/Confetti";
import MathText from "../components/MathText";
import PhysicsDiagram from "../components/PhysicsDiagram";
import { playAnimation, prefersReducedMotion } from "../hooks";
import { TEMPLATE_PATTERN } from "../lib/fractions";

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
          className="h-1 flex-1 overflow-hidden rounded-full bg-element"
        >
          <span
            className={`block h-full origin-left rounded-full bg-accent
              transition-transform duration-[700ms]
              ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none
              ${index < current ? "scale-x-100" : "scale-x-0"}`}
          />
        </span>
      ))}
    </div>
  );
}

function TaskEditor({
  task,
  session,
  expired,
  onAnswer,
  onFinish,
  onDraft,
  onMistakeAttempt,
  onSolved,
  onRepeat,
}) {
  const [value, setValue] = useState(
    session.drafts?.[task.id] || "",
  );
  const [error, setError] = useState("");
  const [fractionActive, setFractionActive] = useState(null);
  const savedAttempt = session.mistakeAttempts?.[task.id];
  const [attempts, setAttempts] = useState(savedAttempt?.attempts || 0);
  const attemptsRef = useRef(savedAttempt?.attempts || 0);
  const [assessment, setAssessment] = useState(savedAttempt?.assessment || null);
  const [assisted, setAssisted] = useState(
    Boolean(session.helpUsed?.[task.id]),
  );

  const [leaving, setLeaving] = useState(false);
  const answerRef = useRef(null);

  // Защита от двойного нажатия до следующего рендера.
  const checkedRef = useRef(Boolean(savedAttempt?.assessment));
  const advancedRef = useRef(false);

  const isExam = session.kind === "exam";
  const isMistakes = session.kind === "mistakes";
  const showHelp = ["sprint", "number", "constitution"].includes(session.kind);
  const isLast = session.index === session.taskIds.length - 1;

  function changeValue(next) {
    setValue(next);
    setError("");
    if (!assessment) checkedRef.current = false;
    onDraft(task.id, next);
  }

  function mathKey(key) {
    if (key === "fraction" || key === "mixed") {
      const mixed = key === "mixed";
      const template = mixed ? "⟦m;;;⟧" : "⟦f;;;⟧";
      if (value.length + template.length > 120) return;
      setFractionActive({ start: value.length, slot: mixed ? "whole" : "numerator" });
      changeValue(value + template);
      return;
    }
    const matches = [...value.matchAll(TEMPLATE_PATTERN)];
    const current = matches.find((match) => match.index === fractionActive?.start);
    if (key === "next" || key === "previous") {
      if (!current) {
        const match = matches.at(-1);
        if (match) setFractionActive({ start: match.index, slot: match[1] === "m" ? "whole" : "numerator" });
        return;
      }
      const slots = current[1] === "m" ? ["whole", "numerator", "denominator"] : ["numerator", "denominator"];
      const offset = key === "next" ? 1 : -1;
      const index = (slots.indexOf(fractionActive.slot) + offset + slots.length) % slots.length;
      setFractionActive({ start: current.index, slot: slots[index] });
      return;
    }
    if (current && (/^\d$/.test(key) || key === "backspace")) {
      const index = { whole: 2, numerator: 3, denominator: 4 }[fractionActive.slot];
      const cells = [current[2], current[3], current[4]];
      const cellIndex = index - 2;
      if (key === "backspace" && !cells[cellIndex]) {
        changeValue(value.slice(0, current.index) + value.slice(current.index + current[0].length));
        setFractionActive(null);
        return;
      }
      if (key !== "backspace" && value.length >= 120) return;
      cells[cellIndex] = key === "backspace" ? cells[cellIndex].slice(0, -1) : cells[cellIndex] + key;
      const updated = `⟦${current[1]};${cells.join(";")}⟧`;
      changeValue(value.slice(0, current.index) + updated + value.slice(current.index + current[0].length));
      return;
    }
    if (key === "backspace") {
      const last = matches.at(-1);
      if (last && last.index + last[0].length === value.length) {
        setFractionActive({ start: last.index, slot: "denominator" });
      } else {
        changeValue(value.slice(0, -1));
      }
      return;
    }
    setFractionActive(null);
    if (value.length < 120) changeValue(value + key);
  }

  function next(result = assessment) {
    if (!result || advancedRef.current) return;

    if (expired()) {
      onFinish();
      return;
    }

    advancedRef.current = true;

    // Карточка уходит влево, затем показывается следующая.
    const payload = { ...result, assisted };
    const delay = prefersReducedMotion() ? 0 : 220;

    if (delay) {
      setLeaving(true);
      window.setTimeout(() => onAnswer(task, value, payload), delay);
    } else {
      onAnswer(task, value, payload);
    }
  }

  function shake() {
    playAnimation(answerRef.current, "anim-shake");
    navigator.vibrate?.(60);
  }

  function submit() {
    if (expired()) {
      onFinish();
      return;
    }

    if (checkedRef.current) return;

    const result = checkAnswer(task, value);

    if (result.status === "invalid") {
      setError(result.message);
      shake();
      return;
    }

    if (result.status === "correct" && !assisted) onSolved(task);

    if (isMistakes && result.status !== "needs-review") {
      checkedRef.current = true;
      const nextAttempts = attemptsRef.current + 1;
      attemptsRef.current = nextAttempts;
      setAttempts(nextAttempts);
      if (result.status === "incorrect" && nextAttempts < 2) {
        onMistakeAttempt(task.id, nextAttempts);
        setError("Пока неверно. Подумай ещё раз и попробуй снова.");
        shake();
        window.setTimeout(() => { checkedRef.current = false; }, 350);
        return;
      }
      onMistakeAttempt(task.id, nextAttempts, result);
    }

    checkedRef.current = true;

    // В экзамене не показываем правильность до завершения.
    if (isExam) {
      next(result);
      return;
    }

    setAssessment(result);

    if (result.status === "incorrect") shake();
  }

  function useHelp() {
    setAssisted(true);
    onDraft(task.id, value, true);
  }

  const isExtended = task.responseType === "extended";
  const usesCustomKeyboard =
    !isExtended &&
    ["math", "digits", "matching"].includes(task.inputType);

  return (
    <div className="space-y-5">
      <div
        className={`space-y-5 ${leaving ? "anim-out" : "anim-in"}`}
      >
      <section className="card task-card p-5">
        {isMistakes && (
          <p className="mb-3 text-sm font-semibold text-accent" aria-live="polite">
            Попытка {Math.min(attempts + (assessment ? 0 : 1), 2)} из 2
          </p>
        )}
        <p className="mb-2 text-xs font-medium text-muted">
          {task.source === "fipi"
            ? "Задание из проверенного источника"
            : "Тренировочное задание"}
          {" · "}
          {task.topic === "constitution" ? "Конституция РФ" : `№ ${task.kim.number}`}
        </p>

        {task.typeTitle && (
          <p className="mb-4 text-sm font-semibold text-accent">
            {task.typeTitle}
          </p>
        )}

        <h2 className="whitespace-pre-line break-words text-2xl font-semibold leading-snug tracking-tight [overflow-wrap:anywhere]">
          <MathText>{task.prompt}</MathText>
        </h2>
        <PhysicsDiagram diagram={task.diagram} />

        {task.codifierRefs.length > 0 && (
          <p className="mt-4 text-xs text-muted">
            Позиции кодификатора:{" "}
            {task.codifierRefs.map((ref) => ref.code).join(", ")}
          </p>
        )}
      </section>

      {isExtended ? (
        <section ref={answerRef} className="card space-y-3 p-5">
          <label htmlFor="extended-answer" className="block font-semibold">
            Развёрнутое решение
          </label>

          <textarea
            id="extended-answer"
            rows={7}
            maxLength={10000}
            value={value}
            disabled={Boolean(assessment)}
            onChange={(event) => changeValue(event.target.value)}
            placeholder="Запиши рассуждения и обоснуй ответ…"
            className="w-full resize-y rounded-2xl bg-element
              p-4 text-base leading-relaxed"
          />

          <p className="text-sm leading-relaxed text-muted">
            Ответ будет сохранён со статусом «Ожидает проверки».
            Автоматически баллы за доказательство не начисляются.
          </p>

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="button"
            className="primary-button press"
            disabled={!value.trim()}
            onClick={assessment ? () => next() : submit}
          >
            {assessment
              ? isLast
                ? "Завершить"
                : "Далее"
              : "Сохранить решение"}
          </button>
        </section>
      ) : (
        <div ref={answerRef} className="space-y-3">
          <AnswerField
            value={value}
            inputType={task.inputType}
            error={error}
            onChange={changeValue}
            disabled={Boolean(assessment)}
            answerLabels={task.answerLabels}
            fractionActive={fractionActive}
            onFractionSelect={setFractionActive}
            unit={task.unit}
          />

          {task.inputType === "text" && (
            <button
              type="button"
              className="primary-button press"
              disabled={!value.trim()}
              onClick={(event) => {
                // Скрываем системную клавиатуру после отправки.
                const activeElement = document.activeElement;

                if (
                  activeElement instanceof HTMLInputElement ||
                  activeElement instanceof HTMLTextAreaElement
                ) {
                  activeElement.blur();
                }

                event.currentTarget.focus();

                if (assessment) {
                  next();
                } else {
                  submit();
                }
              }}
            >
              {assessment
                ? isLast
                  ? "Завершить"
                  : "Далее"
                : isExam
                  ? "Сохранить ответ"
                  : "Проверить"}
            </button>
          )}
        </div>
      )}

      {assessment && (
        <section
          role="status"
          className={`anim-in rounded-2xl p-4 ${
            assessment.status === "correct"
              ? "anim-correct bg-success-soft"
              : assessment.status === "incorrect"
                ? "bg-danger-soft"
                : "bg-element"
          }`}
        >
          <p className="font-semibold">
            {assessment.status === "correct"
              ? "Верно!"
              : assessment.status === "incorrect"
                ? "Пока неверно"
                : "Решение сохранено"}
          </p>

          <p className="mt-1 text-sm text-muted">
            {assessment.status === "needs-review"
              ? "Оно ожидает проверки по критериям."
              : assisted
                ? "Ответ получен с помощью подсказки и не увеличит самостоятельный прогресс."
                : assessment.status === "correct"
                  ? "Отличная работа."
                  : isMistakes
                    ? "Попытки закончились. Задание останется в списке ошибок."
                    : "Задание попадёт в работу над ошибками."}
          </p>
        </section>
      )}

      {assessment && session.kind === "number" && (
        <button type="button" className="secondary-button press" onClick={() => {
          if (advancedRef.current) return;
          advancedRef.current = true;
          onRepeat(task, value, { ...assessment, assisted });
        }}>
          Решить ещё
        </button>
      )}

      {showHelp && (!assessment || session.kind === "constitution") && (
        <TaskHelp task={task} onUseHelp={assessment ? () => {} : useHelp} />
      )}
      {isMistakes && assessment?.status === "incorrect" && (
        <ReviewCard task={task} />
      )}
      </div>

      {usesCustomKeyboard && (
        <AnswerKeyboard
          inputType={task.inputType}
          value={value}
          locked={Boolean(assessment)}
          canSubmit={Boolean(value.trim())}
          maxLength={
            task.inputType === "matching"
              ? task.answerLabels?.length || 3
              : undefined
          }
          onChange={changeValue}
          onSubmit={submit}
          onNext={() => next()}
          isLast={isLast}
          submitLabel={isExam ? "Сохранить ответ" : "Проверить"}
          onMathKey={mathKey}
        />
      )}
    </div>
  );
}

function SessionResult({ session, tasks, onHome }) {
  const assessments = session.assessments || {};

  const automaticScore = tasks.reduce((sum, task) => {
    const result = assessments[task.id];

    return sum + (typeof result?.score === "number" ? result.score : 0);
  }, 0);

  const maxScore = tasks.reduce((sum, task) => sum + task.maxScore, 0);

  const pending = tasks.filter((task) =>
    assessments[task.id]?.status === "needs-review",
  );

  const unsubmitted = tasks.filter(
    (task) => !assessments[task.id],
  );

  const config = OFFICIAL_EXAMS[session.subjectId];

  const canGrade =
    session.kind === "exam" &&
    tasks.length > 0 &&
    tasks.every((task) => task.source === "fipi") &&
    pending.length === 0 &&
    config &&
    typeof config.gradeFor === "function";

  // Для предметов с требованиями по разделам
  // передаем отдельно накопленные баллы разделов.
  const sectionScores = {};

  for (const task of tasks) {
    if (!task.sectionId) continue;

    sectionScores[task.sectionId] =
      (sectionScores[task.sectionId] || 0) +
      (assessments[task.id]?.score || 0);
  }

  const grade = canGrade
    ? config.gradeFor({
        primaryScore: automaticScore,
        sectionScores,
      })
    : null;

  return (
    <section className="card anim-in space-y-5 p-6 text-center">
      {automaticScore > 0 && <Confetti />}

      <span className="anim-correct mx-auto flex size-16 items-center justify-center rounded-full bg-success-soft">
        <Check size={32} className="text-success" aria-hidden="true" />
      </span>

      <h2 className="text-3xl font-bold leading-tight tracking-tight">
        Тренировка завершена
      </h2>

      <div>
        <p className="text-5xl font-bold tracking-tight">
          <CountUp value={automaticScore} />
          <span className="text-xl font-medium text-muted">
            {" "} / {maxScore}
          </span>
        </p>

        <p className="mt-2 text-sm text-muted">
          {pending.length
            ? "Предварительные баллы за автоматически проверенные ответы"
            : "Баллы за задания"}
        </p>
      </div>

      {pending.length > 0 && (
        <p className="rounded-2xl bg-element p-4 text-sm">
          Ожидают проверки: {pending.length}.
          Итоговая оценка пока не выставляется.
        </p>
      )}

      {unsubmitted.length > 0 && (
        <p className="text-sm text-muted">
          Не отправлено ответов: {unsubmitted.length}.
        </p>
      )}

      {grade !== null ? (
        <p className="text-lg font-semibold">Оценка: {grade}</p>
      ) : (
        <p className="text-sm leading-relaxed text-muted">
          {tasks.some((task) => task.source !== "fipi")
            ? "Результат тренировочного набора не является официальной оценкой за ОГЭ."
            : "Для итоговой оценки необходимы проверенные ответы и шкала выбранного года."}
        </p>
      )}

      {pending.map((task) => (
        <details key={task.id} className="rounded-2xl bg-element p-4 text-left">
          <summary className="cursor-pointer font-semibold">
            Сохранённое решение · № {task.kim.number}
          </summary>

          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">
            {session.answers[task.id]}
          </p>

          {task.rubric && (
            <div className="mt-4 border-t border-line pt-3">
              <p className="text-sm font-semibold">
                Критерии для последующей проверки
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
                {task.rubric.map((criterion) => (
                  <li key={criterion}>{criterion}</li>
                ))}
              </ul>
            </div>
          )}
        </details>
      ))}

      <button
        type="button"
        className="primary-button press"
        onClick={onHome}
      >
        На главную
      </button>
    </section>
  );
}

export default function SessionScreen({
  session,
  onAnswer,
  onFinish,
  onDraft,
  onMistakeAttempt,
  onSolved,
  onRepeat,
  onHome,
}) {
  const [now, setNow] = useState(Date.now());

  // Таймер не перезапускается на каждом изменении черновика.
  const finishRef = useRef(onFinish);

  useEffect(() => {
    finishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (!session.deadline || session.finished) return;

    function tick() {
      const time = Date.now();
      setNow(time);

      if (time >= session.deadline) {
        finishRef.current();
      }
    }

    tick();

    const interval = window.setInterval(tick, 1000);

    return () => window.clearInterval(interval);
  }, [session.deadline, session.finished]);

  const tasks = session.taskIds.map((id) => session.tasksById?.[id] || TASK_BY_ID[id]);

  if (tasks.some((task) => !task)) {
    return (
      <section className="card space-y-4 p-5">
        <h2 className="text-lg font-bold">Банк заданий обновился</h2>
        <p className="text-sm text-muted">
          Эта тренировка больше недоступна. Начни новую на главной.
        </p>
        <button
          type="button"
          onClick={onHome}
          className="primary-button press"
        >
          На главную
        </button>
      </section>
    );
  }

  if (session.finished) {
    return (
      <SessionResult
        session={session}
        tasks={tasks}
        onHome={onHome}
      />
    );
  }

  const task = tasks[session.index];

  if (!task) return null;

  const remaining = session.deadline
    ? Math.max(0, Math.ceil((session.deadline - now) / 1000))
    : null;

  function expired() {
    return Boolean(
      session.deadline && Date.now() >= session.deadline,
    );
  }

  const usesCustomKeyboard =
    task.responseType === "short" &&
    ["math", "digits", "matching"].includes(task.inputType);

  return (
    <div
      className={`space-y-5 ${
        usesCustomKeyboard
          ? task.inputType === "math"
            ? "pb-80"
            : "pb-44"
          : ""
      }`}
    >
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

      <TaskEditor
        key={task.id}
        task={task}
        session={session}
        expired={expired}
        onAnswer={onAnswer}
        onFinish={onFinish}
        onDraft={onDraft}
        onMistakeAttempt={onMistakeAttempt}
        onSolved={onSolved}
        onRepeat={onRepeat}
      />
    </div>
  );
}
