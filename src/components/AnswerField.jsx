import { useId } from "react";

function MathPreview({ value }) {
  const parts = value.split("/");

  if (parts.length === 2) {
    return (
      <span className="inline-flex min-w-10 flex-col items-center text-xl">
        <span className="min-h-7 px-2">
          {parts[0] || "□"}
        </span>

        <span className="h-px w-full bg-current" />

        <span className="min-h-7 px-2">
          {parts[1] || "□"}
        </span>
      </span>
    );
  }

  return <span>{value}</span>;
}

export default function AnswerField({
  value,
  inputType,
  error,
}) {
  const id = useId();

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-muted"
      >
        Твой ответ
      </label>

      <div
        className={`relative flex min-h-20 items-center justify-center
          overflow-hidden rounded-2xl border bg-card px-4 py-3 ${
            error ? "border-danger" : "border-line"
          }`}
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
          className="pointer-events-none max-w-full overflow-x-auto
            text-center text-3xl font-medium tabular-nums"
        >
          {value ? (
            inputType === "math" ? (
              <MathPreview value={value} />
            ) : (
              value
            )
          ) : (
            <span className="text-base font-normal text-muted">
              Введи ответ на панели ниже
            </span>
          )}
        </div>
      </div>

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
