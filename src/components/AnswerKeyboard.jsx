import { Delete, Check, ArrowRight } from "lucide-react";

const MATH_KEYS = [
  "7", "8", "9", "backspace",
  "4", "5", "6", "/",
  "1", "2", "3", "√",
  "-", "0", ",", "(",
];

function Key({ value, disabled, onPress }) {
  const labels = {
    backspace: "Удалить последний символ",
    "/": "Дробь",
    "√": "Квадратный корень",
    "-": "Минус",
    ",": "Десятичная запятая",
    "(": "Открывающая скобка",
    ")": "Закрывающая скобка",
  };

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={labels[value] || value}
      onClick={() => onPress(value)}
      className="keyboard-key press flex min-h-11 w-full items-center justify-center
        rounded-xl bg-card text-xl font-medium shadow-sm
        disabled:opacity-40"
    >
      {value === "backspace" ? (
        <Delete size={22} aria-hidden="true" />
      ) : value === "/" ? (
        <span aria-hidden="true" className="text-2xl">⁄</span>
      ) : (
        value
      )}
    </button>
  );
}

export default function AnswerKeyboard({
  inputType,
  value,
  locked,
  canSubmit,
  onChange,
  onSubmit,
  onNext,
  isLast,
  maxLength,
  submitLabel = "Проверить",
  onMathKey,
}) {
  function press(key) {
    if (locked) return;

    if (inputType === "math") {
      onMathKey(key);
      return;
    }

    if (key === "backspace") {
      onChange(value.slice(0, -1));
      return;
    }

    const limit =
      maxLength ?? (inputType === "math" ? 120 : 9);

    if (value.length < limit) {
      onChange(value + key);
    }
  }

  const showKeypad =
    inputType === "math" ||
    inputType === "digits" ||
    inputType === "matching";

  return (
    <div
      className="keyboard-shell fixed inset-x-0 bottom-0 z-40
        bg-glass px-3 pt-2
        pb-[calc(0.5rem+env(safe-area-inset-bottom))]
        backdrop-blur-md"
    >
      <div className="mx-auto max-w-xl">
        {inputType === "math" && (
          <div className="mb-1.5 grid grid-cols-4 gap-1.5">
            {[
              ["fraction", "Обыкновенная дробь", null],
              ["mixed", "Смешанная дробь", null],
              ["previous", "Предыдущая ячейка", "←"],
              ["next", "Следующая ячейка", "→"],
            ].map(([key, label, symbol]) => (
              <button key={key} type="button" disabled={locked} aria-label={label} onClick={() => onMathKey(key)} className="keyboard-key press flex min-h-11 items-center justify-center rounded-xl bg-card text-lg font-semibold shadow-sm disabled:opacity-40">
                {symbol || <span aria-hidden="true" className="inline-flex items-center gap-0.5 text-xs leading-none">{key === "mixed" && <span className="text-lg">□</span>}<span className="inline-flex flex-col"><span className="border-b border-current px-0.5 pb-0.5">□</span><span className="pt-0.5">□</span></span></span>}
              </button>
            ))}
          </div>
        )}
        {showKeypad && (
          <div
            role="group"
            aria-label={
              inputType === "math"
                ? "Математическая клавиатура"
                : inputType === "matching"
                  ? "Клавиатура соответствия"
                  : "Клавиатура последовательности цифр"
            }
            className={
              inputType === "math"
                ? "grid grid-cols-4 gap-1.5"
                : "grid grid-cols-3 gap-1.5"
            }
          >
            {(inputType === "math"
              ? MATH_KEYS
              : ["1", "2", "3", "4", "5", "6", "7", "8", "9"]
            ).map((key) => (
              <Key
                key={key}
                value={key}
                disabled={locked}
                onPress={press}
              />
            ))}
          </div>
        )}

        <div className={showKeypad ? "mt-1.5 flex gap-1.5" : "flex gap-1.5"}>
          {showKeypad && (
            <div className="w-14 shrink-0">
              <Key
                value={inputType === "math" ? ")" : "backspace"}
                disabled={locked}
                onPress={press}
              />
            </div>
          )}

          <button
            type="button"
            disabled={!locked && !canSubmit}
            onClick={locked ? onNext : onSubmit}
            className="primary-button press min-h-11 flex-1 py-2"
          >
            {locked ? (
              <>
                {isLast ? "Завершить" : "Далее"}
                <ArrowRight size={18} aria-hidden="true" />
              </>
            ) : (
              <>
                {submitLabel}
                <Check size={18} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
