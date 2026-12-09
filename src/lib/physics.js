const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const make = (prompt, answer, unit, formula, steps, diagram = null) => ({ prompt, answer: String(answer), unit, rules: [{ title: "Формула", content: formula, source: "editorial" }], solutionSteps: steps, diagram });

export const PHYSICS_SECTIONS = ["Кинематика и движение", "Динамика, масса и плотность", "Давление, работа и механизмы", "Тепловые явления", "Электричество"];

export const physicsTemplates = {
  1: [
    r => { const v1=int(r,2,8), v2=v1*2, t=int(r,2,6), s1=v1*t, s2=v2*t; return make(`Тело прошло ${s1} м за ${t} с, затем ${s2} м за ${t} с. Найдите среднюю скорость на всём пути.`, (v1+v2)/2,"м/с", "Средняя скорость равна всему пути, делённому на всё время: v = (s₁ + s₂)/(t₁ + t₂).", [`Общий путь ${s1} + ${s2} = ${s1+s2} м, время ${t} + ${t} = ${2*t} с.`, `Средняя скорость: ${s1+s2}/${2*t} = ${(v1+v2)/2} м/с.`]); },
    r => { const v=int(r,2,12), t=int(r,2,9); return make(`Тело движется равномерно со скоростью ${v} м/с в течение ${t} с. Какой путь оно проходит?`,v*t,"м", "При равномерном движении s = vt.", [`Умножаем скорость на время: ${v} · ${t} = ${v*t} м.`]); },
    r => { const v=int(r,2,12), t=int(r,2,9); return make(`Тело равномерно прошло ${v*t} м со скоростью ${v} м/с. Найдите время движения.`,t,"с", "При равномерном движении t = s/v.", [`Делим путь на скорость: ${v*t}/${v} = ${t} с.`]); },
    r => { const a=int(r,1,4), t=int(r,2,6), v=a*t; return make(`На графике показано, как скорость тела равномерно растёт от нуля до ${v} м/с за ${t} с. Найдите ускорение.`,a,"м/с²", "Ускорение равно изменению скорости за единицу времени: a = Δv/Δt.", [`По графику Δv = ${v} м/с, Δt = ${t} с.`, `Ускорение: ${v}/${t} = ${a} м/с².`], { type:"graph", t, v }); },
    r => { const a=int(r,1,4), t=int(r,2,6), v=a*t; return make(`На графике скорость равномерно растёт от нуля. Определите скорость тела в момент ${t} с.`,v,"м/с", "Значение скорости считывают с вертикальной оси графика v(t).", [`На горизонтальной оси находим момент ${t} с и поднимаемся до графика.`, `По вертикальной оси считываем ${v} м/с.`], { type:"graph", t, v, speedQuestion:true }); },
  ],
  2: [
    r => { const m=int(r,2,12); return make(`Масса покоящегося тела ${m} кг. Найдите силу тяжести, принимая g = 10 Н/кг.`,m*10,"Н", "Сила тяжести F = mg.", [`Подставляем m = ${m} кг и g = 10 Н/кг.`, `F = ${m} · 10 = ${m*10} Н.`]); },
    r => { const density=int(r,2,9)*100, volume=int(r,2,8); return make(`Однородное тело объёмом ${volume} м³ имеет плотность ${density} кг/м³. Найдите массу.`,density*volume,"кг", "Масса m = ρV.", [`m = ${density} · ${volume} = ${density*volume} кг.`]); },
    r => { const f=int(r,10,25), friction=int(r,2,9); return make(`Брусок тянут вправо силой ${f} Н. Сила трения направлена влево и равна ${friction} Н. Найдите модуль равнодействующей горизонтальных сил.`,f-friction,"Н", "Силы, направленные противоположно, вычитаются.", [`Сила тяги больше силы трения.`, `Равнодействующая: ${f} − ${friction} = ${f-friction} Н.`],{type:"forces", f, friction}); },
    r => { const mass=int(r,2,9), density=int(r,2,8)*100; return make(`Масса вещества ${mass*density} кг, плотность ${density} кг/м³. Найдите объём.`,mass,"м³", "Объём V = m/ρ.", [`V = ${mass*density}/${density} = ${mass} м³.`]); },
  ],
  3: [
    r => { const area=int(r,2,8), p=int(r,2,9)*100; return make(`Сила давления ${p*area} Н равномерно действует на площадь ${area} м². Найдите давление.`,p,"Па", "Давление p = F/S.", [`p = ${p*area}/${area} = ${p} Па.`]); },
    r => { const depth=int(r,1,8); return make(`Найдите гидростатическое давление воды на глубине ${depth} м. Плотность воды 1000 кг/м³, g = 10 Н/кг. Атмосферное давление не учитывайте.`,depth*10000,"Па", "Давление жидкости p = ρgh.", [`p = 1000 · 10 · ${depth} = ${depth*10000} Па.`]); },
    r => { const f=int(r,2,8)*10, l1=int(r,2,6), l2=l1*2; return make(`На одном плече невесомого рычага длиной ${l1} м действует сила ${f} Н. Найдите силу на другом плече длиной ${l2} м для равновесия.`,f/2,"Н", "Условие равновесия рычага: F₁l₁ = F₂l₂.", [`F₂ = ${f} · ${l1}/${l2} = ${f/2} Н.`],{type:"lever",f,l1,l2}); },
    r => { const volume=int(r,1,8); return make(`Тело полностью погружено в воду и вытесняет ${volume} м³ воды. Найдите силу Архимеда. Плотность воды 1000 кг/м³, g = 10 Н/кг.`,volume*10000,"Н", "Сила Архимеда Fₐ = ρgV вытесненной жидкости.", [`Fₐ = 1000 · 10 · ${volume} = ${volume*10000} Н.`]); },
    r => { const useful=int(r,2,8)*100, total=useful*2; return make(`Полезная работа механизма ${useful} Дж, затраченная работа ${total} Дж. Найдите КПД в процентах.`,50,"%", "КПД η = Aполезная/Aзатраченная · 100%.", [`η = ${useful}/${total} · 100% = 50%.`]); },
  ],
  4: [
    r => { const mass=int(r,1,5), delta=int(r,2,8)*10; return make(`Найдите количество теплоты для нагревания ${mass} кг воды на ${delta} °C. Удельная теплоёмкость воды 4200 Дж/(кг·°C).`,4200*mass*delta,"Дж", "При нагревании Q = cmΔt.", [`Q = 4200 · ${mass} · ${delta} = ${4200*mass*delta} Дж.`]); },
    r => { const mass=int(r,1,5), delta=int(r,2,8)*10; return make(`При охлаждении ${mass} кг воды её температура уменьшилась на ${delta} °C. Найдите количество отданной теплоты. c = 4200 Дж/(кг·°C).`,4200*mass*delta,"Дж", "Количество отданной теплоты по модулю равно cmΔt.", [`Q = 4200 · ${mass} · ${delta} = ${4200*mass*delta} Дж.`]); },
    r => { const mass=int(r,1,5); return make(`Сколько теплоты необходимо для плавления ${mass} кг льда при температуре плавления? Удельная теплота плавления льда 330000 Дж/кг.`,330000*mass,"Дж", "Теплота плавления Q = λm.", [`Q = 330000 · ${mass} = ${330000*mass} Дж.`]); },
    r => { const mass=int(r,1,5), q=int(r,2,5)*1000000; return make(`При полном сгорании топлива массой ${mass} кг выделяется теплота. Найдите её количество, если удельная теплота сгорания ${q} Дж/кг.`,q*mass,"Дж", "Теплота сгорания Q = qm.", [`Q = ${q} · ${mass} = ${q*mass} Дж.`]); },
  ],
  5: [
    r => { const current=int(r,1,8), resistance=int(r,2,10), voltage=current*resistance; return make(`Напряжение на резисторе ${voltage} В, сопротивление ${resistance} Ом. Найдите силу тока.`,current,"А", "Закон Ома: I = U/R.", [`I = ${voltage}/${resistance} = ${current} А.`],{type:"circuit", mode:"single", values:[resistance], voltage}); },
    r => { const a=int(r,2,10), b=int(r,2,10), c=int(r,2,10); return make(`Три резистора сопротивлениями ${a}, ${b} и ${c} Ом соединены последовательно. Найдите общее сопротивление.`,a+b+c,"Ом", "При последовательном соединении R = R₁ + R₂ + R₃.", [`R = ${a} + ${b} + ${c} = ${a+b+c} Ом.`],{type:"circuit",mode:"series",values:[a,b,c]}); },
    r => { const count=int(r,2,3), x=int(r,2,8)*count; return make(`${count === 2 ? "Два резистора соединены" : "Три резистора соединены"} параллельно. Сопротивление каждого равно ${x} Ом. Найдите общее сопротивление.`,x/count,"Ом", "Для n одинаковых параллельных резисторов R = R₁/n.", [`R = ${x}/${count} = ${x/count} Ом.`],{type:"circuit",mode:"parallel",values:Array(count).fill(x)}); },
    r => { const u=int(r,2,12), i=int(r,1,8); return make(`Напряжение ${u} В, сила тока ${i} А. Найдите мощность тока.`,u*i,"Вт", "Мощность тока P = UI.", [`P = ${u} · ${i} = ${u*i} Вт.`],{type:"circuit",mode:"single",values:[],voltage:u}); },
    r => { const u=int(r,2,12), i=int(r,1,6), t=int(r,2,8); return make(`Напряжение ${u} В, сила тока ${i} А. Найдите работу тока за ${t} с.`,u*i*t,"Дж", "Работа тока A = UIt.", [`A = ${u} · ${i} · ${t} = ${u*i*t} Дж.`],{type:"circuit",mode:"single",values:[],voltage:u}); },
  ],
};

export const PHYSICS_TASKS = PHYSICS_SECTIONS.map((title, index) => ({
  id: `authored:physics:section-${index + 1}`, subjectId: "physics", number: index + 1,
  kim: { number: index + 1, year: null, isDemo: true }, typeTitle: title,
  inputType: "math", responseType: "short", source: "authored", maxScore: 1,
  codifierRefs: [], officialSource: null,
  ...physicsTemplates[index + 1][0](() => 0.5),
}));
