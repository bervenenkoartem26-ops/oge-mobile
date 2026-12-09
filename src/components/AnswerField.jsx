import { useId } from "react";
import FractionEditor from "./FractionEditor";

export default function AnswerField({
  value,
  inputType,
  error,
  onChange,
  disabled = false,
  answerLabels = ["А", "Б", "В"],
  fractionActive,
  onFractionSelect,
  unit,
}) {
  const id = useId();
  const isText = inputType === "text";
  const isMatching = inputType === "matching";

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-muted"
      >
        {isMatching
          ? `Ответ в порядке ${answerLabels.join(", ")}`
          : unit ? `Твой ответ, ${unit}` : "Твой ответ"}
      </label>

      {isText ? (
        <input
          id={id}
          type="text"
          inputMode="text"
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          maxLength={200}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          placeholder="Введи слово или словосочетание"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`min-h-14 w-full rounded-2xl bg-card px-4 py-3
            text-base transition-shadow duration-300 disabled:opacity-70
            ${error ? "ring-2 ring-danger" : ""}`}
          style={{ boxShadow: error ? undefined : "var(--card-shadow)" }}
        />
      ) : inputType === "math" ? (
        <div role="group" aria-label={unit ? `Твой ответ, ${unit}` : "Твой ответ"} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={`flex min-h-24 items-center justify-center gap-3 rounded-2xl bg-card px-4 py-3 ${error ? "ring-2 ring-danger" : ""}`} style={{ boxShadow: error ? undefined : "var(--card-shadow)" }}>
          <FractionEditor value={value} active={fractionActive} onSelect={onFractionSelect} disabled={disabled} />
          {unit && <span className="shrink-0 text-sm font-semibold text-muted">{unit}</span>}
        </div>
      ) : (
        <div
          className={`relative flex min-h-20 items-center
            justify-center overflow-hidden rounded-2xl
            bg-card px-4 py-3 transition-shadow duration-300 ${
              error ? "ring-2 ring-danger" : ""
            }`}
          style={{ boxShadow: error ? undefined : "var(--card-shadow)" }}
        >
          <input
            id={id}
            type="text"
            value={value}
            readOnly
            inputMode="none"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="absolute inset-0 size-full cursor-default opacity-0"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none max-w-full
              overflow-x-auto text-center text-3xl
              font-medium tabular-nums"
          >
            {isMatching ? (
              <div className="flex flex-wrap justify-center gap-2">
                {answerLabels.map((label, index) => (
                  <div key={label} className="min-w-12">
                    <span className="block text-xs font-medium text-muted">
                      {label}
                    </span>

                    <span
                      className={`mt-1 flex size-12 items-center
                        justify-center rounded-xl bg-element ${
                          value.length === index
                            ? "ring-2 ring-accent"
                            : ""
                        }`}
                    >
                      {value[index] || "—"}
                    </span>
                  </div>
                ))}
              </div>
            ) : value ? (
              value
            ) : (
              <span className="text-base font-normal text-muted">
                Введи ответ на панели ниже
              </span>
            )}
          </div>
        </div>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 text-sm text-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
}
