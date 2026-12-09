import { TASKS } from "../tasks.js";

const rand = (min, max, random) => min + Math.floor(random() * (max - min + 1));
const rule = (title, content) => ({ title, content, source: "editorial" });
function gcd(a, b) { while (b) [a, b] = [b, a % b]; return Math.abs(a); }
function fraction(a, b) { const d = gcd(a, b); return b / d === 1 ? String(a / d) : `${a / d}/${b / d}`; }

const templates = {
  6: [
    (r) => {
      const d = rand(5, 12, r), a = rand(1, d - 2, r), b = rand(1, d - a - 1, r);
      return { prompt: `Найдите значение выражения: ${a}/${d} + ${b}/${d}.`, answer: fraction(a + b, d), rules: [rule("Сложение дробей", "Дроби с одинаковым знаменателем складывают, складывая их числители.")], solutionSteps: [`Знаменатели равны ${d}, складываем числители: ${a} + ${b} = ${a + b}.`, `Получаем ${a + b}/${d} = ${fraction(a + b, d)}.`] };
    },
    (r) => {
      const d = rand(5, 12, r), a = rand(3, d - 1, r), b = rand(1, a - 1, r);
      return { prompt: `Найдите значение выражения: ${a}/${d} − ${b}/${d}.`, answer: fraction(a - b, d), rules: [rule("Вычитание дробей", "У дробей с одинаковым знаменателем вычитают числители.")], solutionSteps: [`Вычитаем числители: ${a} − ${b} = ${a - b}.`, `Получаем ${a - b}/${d} = ${fraction(a - b, d)}.`] };
    },
    (r) => {
      const d = rand(5, 12, r), w = rand(1, 4, r), a = rand(2, d - 1, r), b = rand(1, a - 1, r), n = w * d + a - b;
      return { prompt: `Найдите значение выражения: ${w} ${a}/${d} − ${b}/${d}.`, answer: fraction(n, d), rules: [rule("Смешанное число", "Смешанное число переводят в неправильную дробь, умножая целую часть на знаменатель и прибавляя числитель.")], solutionSteps: [`Переведём смешанное число: ${w} ${a}/${d} = ${w * d + a}/${d}.`, `Вычитаем: ${w * d + a}/${d} − ${b}/${d} = ${n}/${d} = ${fraction(n, d)}.`] };
    },
    (r) => {
      const b = rand(2, 8, r), k = rand(2, 5, r), a = rand(1, b - 1, r);
      return { prompt: `Запишите число, равное дроби ${a * k}/${b * k}.`, answer: fraction(a, b), rules: [rule("Сокращение дроби", "Числитель и знаменатель можно разделить на один и тот же ненулевой делитель.")], solutionSteps: [`Делим числитель и знаменатель на ${k}: ${a * k}/${b * k} = ${a}/${b}.`, `После сокращения получаем ${fraction(a, b)}.`] };
    },
  ],
  9: [
    (r) => {
      const x = rand(2, 12, r), a = rand(2, 8, r), b = rand(1, 12, r), c = a * x + b;
      return { prompt: `Решите уравнение: ${a}x + ${b} = ${c}.`, answer: String(x), rules: [rule("Линейное уравнение", "Одинаковые преобразования обеих частей сохраняют равенство.")], solutionSteps: [`Вычтем ${b}: ${a}x = ${c - b}.`, `Разделим на ${a}: x = ${x}.`] };
    },
    (r) => {
      const x = rand(2, 12, r), a = rand(2, 7, r), b = rand(1, 10, r), c = a * x;
      return { prompt: `Решите уравнение: ${a}(x − ${b}) = ${c}.`, answer: String(x + b), rules: [rule("Линейное уравнение", "Разделите обе части на ненулевой коэффициент, затем найдите неизвестное слагаемое.")], solutionSteps: [`Делим обе части на ${a}: x − ${b} = ${x}.`, `Прибавляем ${b}: x = ${x + b}.`] };
    },
    (r) => {
      const x = rand(2, 12, r), a = rand(2, 7, r), b = rand(1, 8, r), c = x + b;
      return { prompt: `Решите уравнение: x/${a} − ${b} = ${x}.`, answer: String(c * a), rules: [rule("Линейное уравнение", "Чтобы найти неизвестное делимое, умножьте частное на делитель.")], solutionSteps: [`Прибавляем ${b}: x/${a} = ${c}.`, `Умножаем на ${a}: x = ${c * a}.`] };
    },
  ],
  10: [
    (r) => {
      const total = rand(8, 20, r), favorable = rand(2, total - 2, r);
      return { prompt: `В коробке ${total} шаров, из них ${favorable} синих. Наугад выбирают один шар. Найдите вероятность того, что он синий.`, answer: fraction(favorable, total), rules: [rule("Вероятность", "Вероятность равна отношению числа благоприятных исходов к числу всех равновозможных исходов.")], solutionSteps: [`Всего исходов ${total}, благоприятных — ${favorable}.`, `Вероятность равна ${favorable}/${total} = ${fraction(favorable, total)}.`] };
    },
    (r) => {
      const total = rand(10, 25, r), defective = rand(1, 4, r);
      return { prompt: `В партии ${total} деталей, среди них ${defective} бракованных. Наугад выбирают одну деталь. Найдите вероятность того, что она исправна.`, answer: fraction(total - defective, total), rules: [rule("Вероятность противоположного события", "Количество исправных деталей равно общему количеству за вычетом бракованных.")], solutionSteps: [`Исправных деталей: ${total} − ${defective} = ${total - defective}.`, `Искомая вероятность: ${total - defective}/${total} = ${fraction(total - defective, total)}.`] };
    },
    (r) => {
      const sides = rand(4, 10, r), n = rand(1, sides - 1, r);
      return { prompt: `Из карточек с числами от 1 до ${sides} случайно выбирают одну. Найдите вероятность получить число не больше ${n}.`, answer: fraction(n, sides), rules: [rule("Равновозможные исходы", "Вероятность события равна отношению числа подходящих карточек к общему числу карточек.")], solutionSteps: [`Подходят карточки от 1 до ${n}, всего ${n}.`, `Всего карточек ${sides}; вероятность ${n}/${sides} = ${fraction(n, sides)}.`] };
    },
  ],
  12: [
    (r) => {
      const resistance = rand(2, 12, r), current = rand(2, 8, r), voltage = resistance * current;
      return { prompt: `Силу тока находят по формуле I = U/R. Напряжение ${voltage} В, сопротивление ${resistance} Ом. Найдите силу тока в амперах.`, answer: String(current), rules: [rule("Закон Ома", "Сила тока равна напряжению, делённому на сопротивление: I = U/R.")], solutionSteps: [`Подставляем значения: I = ${voltage}/${resistance}.`, `Сила тока равна ${current} А.`] };
    },
    (r) => {
      const speed = rand(3, 12, r), time = rand(2, 8, r), distance = speed * time;
      return { prompt: `Путешественник двигался со скоростью ${speed} км/ч в течение ${time} ч. Найдите пройденный путь в километрах.`, answer: String(distance), rules: [rule("Путь и скорость", "При равномерном движении путь равен произведению скорости на время: s = vt.")], solutionSteps: [`Умножаем скорость на время: ${speed} · ${time} = ${distance}.`, `Путь равен ${distance} км.`] };
    },
    (r) => {
      const a = rand(2, 9, r), b = a + rand(2, 6, r) * 2, h = rand(2, 8, r), area = (a + b) * h / 2;
      return { prompt: `Основания трапеции равны ${a} и ${b}, высота равна ${h}. Найдите площадь трапеции.`, answer: String(area), rules: [rule("Площадь трапеции", "Площадь трапеции равна произведению полусуммы оснований на высоту: S = (a + b)h/2.")], solutionSteps: [`Полусумма оснований: (${a} + ${b})/2 = ${(a + b) / 2}.`, `Умножаем на высоту: ${(a + b) / 2} · ${h} = ${area}.`] };
    },
  ],
  14: [
    (r) => {
      const a = rand(1, 8, r), d = rand(2, 6, r), n = rand(4, 10, r), answer = a + (n - 1) * d;
      return { prompt: `Первый член арифметической прогрессии равен ${a}, разность равна ${d}. Найдите её ${n}-й член.`, answer: String(answer), rules: [rule("Арифметическая прогрессия", "n-й член вычисляется по формуле aₙ = a₁ + (n − 1)d.")], solutionSteps: [`Подставляем: aₙ = ${a} + (${n} − 1) · ${d}.`, `Получаем ${answer}.`] };
    },
    (r) => {
      const a = rand(1, 5, r), q = rand(2, 3, r), n = rand(3, 5, r), answer = a * q ** (n - 1);
      return { prompt: `Первый член геометрической прогрессии равен ${a}, знаменатель равен ${q}. Найдите её ${n}-й член.`, answer: String(answer), rules: [rule("Геометрическая прогрессия", "n-й член вычисляется по формуле bₙ = b₁qⁿ⁻¹.")], solutionSteps: [`Подставляем: bₙ = ${a} · ${q} в степени ${n - 1}.`, `Получаем ${answer}.`] };
    },
    (r) => {
      const a = rand(1, 8, r), d = rand(1, 5, r), n = rand(3, 7, r) * 2, last = a + (n - 1) * d, answer = n * (a + last) / 2;
      return { prompt: `Найдите сумму первых ${n} членов арифметической прогрессии, если первый член равен ${a}, а разность равна ${d}.`, answer: String(answer), rules: [rule("Сумма прогрессии", "Сумма первых n членов арифметической прогрессии равна n(a₁ + aₙ)/2.")], solutionSteps: [`Последний член: ${a} + (${n} − 1) · ${d} = ${last}.`, `Сумма: ${n} · (${a} + ${last})/2 = ${answer}.`] };
    },
  ],
};

function readMemory(storage, key) { try { return JSON.parse(storage?.getItem(key) || "null"); } catch { return null; } }
function saveMemory(storage, key, value) { try { storage?.setItem(key, JSON.stringify(value)); } catch { /* Тренировка доступна без хранилища. */ } }

export function generateTask(subjectId, number, { storage = globalThis.localStorage, random = Math.random } = {}) {
  const bank = TASKS.filter((task) => task.subjectId === subjectId && String(task.kim.number) === String(number));
  if (!bank.length) return null;
  const key = `oge:v1:variant:${subjectId}:${number}`;
  const previous = readMemory(storage, key);
  const choices = subjectId === "math" ? templates[number] : null;
  const size = choices?.length || bank.length;
  const index = size > 1 && Number.isInteger(previous?.index) && previous.index >= 0 && previous.index < size
    ? (previous.index + 1 + Math.floor(random() * (size - 1))) % size
    : Math.floor(random() * size);
  let result;
  if (choices) {
    let variant;
    for (let attempt = 0; attempt < 20; attempt++) {
      variant = choices[index](random);
      if (variant.prompt !== previous?.prompt) break;
    }
    const titles = { 6: "Числа и вычисления", 9: "Линейные уравнения", 10: "Теория вероятностей", 12: "Вычисления по формулам", 14: "Прогрессии" };
    result = { ...bank[0], ...variant, inputType: "math", responseType: "short", typeTitle: titles[number], source: "authored" };
  } else {
    result = bank[index];
  }
  saveMemory(storage, key, { index, prompt: result.prompt });
  return result;
}
