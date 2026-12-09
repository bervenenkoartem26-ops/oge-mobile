import { useId, useState } from "react";
import { BookOpen, Eye } from "lucide-react";
import MathText from "./MathText";

function Disclosure({ open, id, children }) {
  return (
    <div
      id={id}
      inert={!open}
      className={`grid overflow-hidden transition-[grid-template-rows,opacity]
        duration-300 motion-reduce:transition-none ${
          open
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="pt-3">{children}</div>
      </div>
    </div>
  );
}

export function ReviewCard({ task }) {
  return (
    <article className="card anim-in space-y-5 border border-yellow-500/20 p-5" aria-label="Разбор задания">
      <h3 className="text-lg font-bold">Разбор задания</h3>
      <section>
        <h4 className="text-sm font-semibold text-muted">Правильный ответ</h4>
        <p className="mt-1 text-xl font-semibold">
          <MathText>{task.inputType === "math" ? String(task.answer).replace(/\./g, ",") : Array.isArray(task.answer) ? task.answer.join(" / ") : String(task.answer)}</MathText>
        </p>
      </section>
      <section>
        <h4 className="font-bold">Пошаговый ход решения</h4>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          {task.solutionSteps.map((step, index) => <li key={index}><MathText>{step}</MathText></li>)}
        </ol>
      </section>
      <section className="border-t border-line pt-4">
        <h4 className="font-bold">Применённые правила и формулы</h4>
        <div className="mt-3 space-y-3">
          {task.rules.map((rule, index) => (
            <div key={index}>
              <p className="text-sm font-semibold">{rule.title}</p>
              <p className="mt-1 text-sm leading-relaxed"><MathText>{rule.content}</MathText></p>
              {rule.sourceUrl && <a href={rule.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex text-sm text-accent underline">Открыть источник</a>}
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}

export default function TaskHelp({ task, onUseHelp }) {
  const [answerOpen, setAnswerOpen] = useState(false);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const id = useId();

  const answerId = `${id}-answer`;
  const solutionId = `${id}-solution`;

  function toggleAnswer() {
    if (!answerOpen) onUseHelp();
    setAnswerOpen((value) => !value);
  }

  function toggleSolution() {
    if (!solutionOpen) onUseHelp();
    setSolutionOpen((value) => !value);
  }

  return (
    <section>
      {task.responseType === "short" && (
        <>
          <button
            type="button"
            onClick={toggleAnswer}
            aria-expanded={answerOpen}
            aria-controls={answerId}
            className="secondary-button press"
          >
            <Eye size={19} aria-hidden="true" />
            Показать ответ
          </button>

          <Disclosure open={answerOpen} id={answerId}>
            <div className="rounded-2xl border border-line bg-card p-4">
              <p className="text-xs text-muted">Правильный ответ</p>
              <p className="mt-1 text-xl font-semibold">
                <MathText>{task.inputType === "math"
                  ? String(task.answer).replace(/\./g, ",")
                  : Array.isArray(task.answer) ? task.answer.join(" / ") : String(task.answer)}</MathText>
              </p>
            </div>
          </Disclosure>
        </>
      )}

      <button
        type="button"
        onClick={toggleSolution}
        aria-expanded={solutionOpen}
        aria-controls={solutionId}
        className="secondary-button press mt-3"
      >
        <BookOpen size={19} aria-hidden="true" />
        Ход решения и правила
      </button>

      <Disclosure open={solutionOpen} id={solutionId}>
        <article
          className="overflow-hidden rounded-3xl border
            border-yellow-500/20 bg-[#FFF9E6] dark:bg-[#252116]"
        >
          <div className="h-2 bg-yellow-400/70" />

          <div className="space-y-5 p-5">
            <section>
              <h3 className="font-bold">
                Применённые правила и формулы
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-muted">
                {task.source === "fipi"
                  ? "Официальные привязки указаны в источниках задания."
                  : "Методические пояснения к тренировочному заданию. Не являются дословными цитатами документов ФИПИ."}
              </p>

              <div className="mt-4 space-y-4">
                {task.rules.map((item, index) => (
                  <section key={index}>
                    <h4 className="text-sm font-semibold">
                      <MathText>{item.title}</MathText>
                    </h4>

                    <p className="mt-1 text-sm leading-relaxed">
                      <MathText>{item.content}</MathText>
                    </p>

                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex min-h-11 items-center
                          text-sm font-medium text-accent underline"
                      >
                        Открыть источник
                      </a>
                    )}
                  </section>
                ))}
              </div>
            </section>

            <section className="border-t border-yellow-500/20 pt-4">
              <h3 className="font-bold">Пошаговый ход решения</h3>

              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
                {task.solutionSteps.map((step, index) => (
                    <li key={index}><MathText>{step}</MathText></li>
                ))}
              </ol>
            </section>
          </div>
        </article>
      </Disclosure>
    </section>
  );
}
