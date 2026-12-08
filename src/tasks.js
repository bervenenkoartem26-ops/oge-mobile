function shortTask({
  subjectId,
  number,
  prompt,
  inputType,
  answer,
  rules,
  solutionSteps,
}) {
  return {
    id: `demo:${subjectId}:${number}`,
    subjectId,

    kim: {
      year: null,
      number,
      isDemo: true,
    },

    // У демо-заданий нет выдуманной привязки к ФИПИ.
    codifierRefs: [],

    source: "demo",
    responseType: "short",
    inputType,
    prompt,
    answer,
    maxScore: 1,
    rules,
    solutionSteps,
  };
}

const fractions = Array.from({ length: 5 }, (_, index) => {
  const numerator = index + 1;
  const denominator = numerator * 2;

  return shortTask({
    subjectId: "math",
    number: index + 1,
    inputType: "math",
    prompt: `Вычисли: ${numerator}/${denominator}.`,
    answer: "0.5",
    rules: [
      "Числитель и знаменатель дроби можно разделить на одно и то же ненулевое число.",
    ],
    solutionSteps: [
      `Сократим дробь ${numerator}/${denominator} на ${numerator}.`,
      "Получим 1/2.",
      "В десятичной записи это 0,5.",
    ],
  });
});

const roots = Array.from({ length: 5 }, (_, index) => {
  const coefficient = index + 2;
  const radicand = coefficient * coefficient * 3;

  return shortTask({
    subjectId: "math",
    number: index + 6,
    inputType: "math",
    prompt: `Упрости выражение √${radicand}.`,
    answer: `${coefficient}√3`,
    rules: [
      "Для неотрицательных a и b: √(ab) = √a · √b.",
    ],
    solutionSteps: [
      `${radicand} = ${coefficient * coefficient} · 3.`,
      `√${radicand} = √${coefficient * coefficient} · √3.`,
      `Ответ: ${coefficient}√3.`,
    ],
  });
});

const informatics = Array.from({ length: 10 }, (_, index) => {
  const bytes = index + 1;

  return shortTask({
    subjectId: "informatics",
    number: index + 1,
    inputType: "math",
    prompt: `Сколько бит содержится в ${bytes} байт?`,
    answer: String(bytes * 8),
    rules: ["Один байт содержит 8 бит."],
    solutionSteps: [
      "Переведём байты в биты.",
      `${bytes} · 8 = ${bytes * 8}.`,
    ],
  });
});

const wordGroups = [
  ["читать", "книга", "писать", "синий", "бежать"],
  ["дом", "петь", "море", "думать", "яркий"],
  ["спать", "идти", "новый", "стол", "река"],
  ["лес", "белый", "играть", "окно", "плыть"],
  ["нести", "снег", "жить", "знать", "тихий"],
  ["письмо", "учить", "тёплый", "гром", "считать"],
  ["лететь", "расти", "поле", "видеть", "утро"],
  ["быстрый", "город", "стоять", "сидеть", "звезда"],
  ["искать", "лампа", "слышать", "сухой", "звать"],
  ["школа", "рисовать", "весёлый", "помнить", "ответ"],
];

const russianAnswers = [
  "135", "24", "12", "35", "134",
  "25", "124", "34", "135", "24",
];

const russian = wordGroups.map((words, index) =>
  shortTask({
    subjectId: "russian",
    number: index + 1,
    inputType: "digits",
    prompt: [
      "Укажи номера глаголов в порядке возрастания.",
      ...words.map((word, i) => `${i + 1}) ${word}`),
    ].join("\n"),
    answer: russianAnswers[index],
    rules: [
      "Глагол обозначает действие или состояние и отвечает на вопросы «что делать?», «что сделать?».",
    ],
    solutionSteps: [
      "Проверим, какие слова отвечают на вопрос «что делать?».",
      `Подходящие номера: ${russianAnswers[index].split("").join(", ")}.`,
      "Запишем номера подряд, без пробелов.",
    ],
  }),
);

const societyStatements = [
  ["Семья является социальным институтом.", true],
  ["Налоги всегда являются добровольными пожертвованиями.", false],
  ["Спрос и предложение связаны с рынком.", true],
  ["Любое желание гражданина автоматически становится законом.", false],
  ["Образование относится к духовной сфере общества.", true],
];

const society = Array.from({ length: 10 }, (_, index) => {
  const offset = index % societyStatements.length;

  const statements = [
    ...societyStatements.slice(offset),
    ...societyStatements.slice(0, offset),
  ];

  const answer = statements
    .map(([, correct], i) => (correct ? String(i + 1) : ""))
    .join("");

  return shortTask({
    subjectId: "society",
    number: index + 1,
    inputType: "digits",
    prompt: [
      "Выбери верные утверждения. Запиши номера по возрастанию.",
      ...statements.map(([text], i) => `${i + 1}) ${text}`),
    ].join("\n"),
    answer,
    rules: [
      "Семья — социальный институт.",
      "Налоги — обязательные платежи.",
      "Спрос и предложение — категории рынка.",
      "Образование относится к духовной сфере.",
    ],
    solutionSteps: [
      "Проверим каждое утверждение.",
      `Верные утверждения: ${answer.split("").join(", ")}.`,
      "Запишем их номера подряд.",
    ],
  });
});

const extendedDemo = {
  id: "demo:math:extended",
  subjectId: "math",

  kim: {
    year: null,
    number: 11,
    isDemo: true,
  },

  codifierRefs: [],
  source: "demo",

  responseType: "extended",
  inputType: null,

  prompt: "Докажи, что сумма двух последовательных целых чисел нечётна.",
  answer: null,
  maxScore: 2,

  rules: [
    "Чётное число представляется в виде 2k.",
    "Нечётное число представляется в виде 2k + 1.",
  ],

  solutionSteps: [
    "Обозначим последовательные целые числа через n и n + 1.",
    "Их сумма равна n + (n + 1) = 2n + 1.",
    "Следовательно, сумма нечётна.",
  ],

  rubric: [
    "Последовательные числа корректно обозначены.",
    "Получено выражение 2n + 1 и сделан вывод.",
  ],
};

export const TASKS = [
  ...fractions,
  ...roots,
  ...informatics,
  ...russian,
  ...society,
  extendedDemo,
];

export const TASK_BY_ID = Object.fromEntries(
  TASKS.map((task) => [task.id, task]),
);
