"use strict";

const tokenizeMathCode = String.raw`function tokenizeMath(text: string): string[] | null {
  const tokens: string[] = [];
  let i = 0;
  while (i < text.length) {
    const char = text[i];
    if (/[ \t]/.test(char)) {
      i++;
    } else if (/[0-9]/.test(char)) {
      const start = i++;
      while (i < text.length && /[0-9]/.test(text[i])) i++;
      tokens.push(text.slice(start, i));
    } else if ("+-*/()".includes(char)) {
      tokens.push(char);
      i++;
    } else {
      return null;
    }
  }
  return tokens;
}`;

const placePositiveCode = `function placePositive(values: number[]): void {
  for (let i = 0; i < values.length; i++) {
    while (values[i] >= 1 && values[i] <= values.length) {
      const target = values[i] - 1;
      if (values[target] === values[i]) break;
      [values[target], values[i]] = [values[i], values[target]];
    }
  }
}`;

const rangeAddCode = `function rangeAdds(n: number, changes: [number, number, number][]): number[] {
  const diff = new Array<number>(n + 1).fill(0);
  for (const [left, right, delta] of changes) {
    diff[left] += delta;
    diff[right] -= delta;
  }
  let value = 0;
  for (let i = 0; i < n; i++) {
    value += diff[i];
    diff[i] = value;
  }
  diff.length = n;
  return diff;
}`;

const sliceHashesCode = `class SliceHashes {
  private prefix = [0];
  private powers = [1];
  private readonly modulus = 1_000_003;
  private readonly base = 31;

  constructor(text: string) {
    for (let i = 0; i < text.length; i++) {
      const value = text.charCodeAt(i) - 96;
      this.prefix.push((this.prefix[i] * this.base + value) % this.modulus);
      this.powers.push((this.powers[i] * this.base) % this.modulus);
    }
  }

  get(left: number, right: number): number {
    const value = this.prefix[right] - this.prefix[left] * this.powers[right - left];
    return (value % this.modulus + this.modulus) % this.modulus;
  }
}`;

const limitedCostsCode = `function limitedCosts(
  n: number, edges: [number, number, number][], start: number, limit: number,
): number[] {
  let dist = new Array<number>(n).fill(Infinity);
  dist[start] = 0;
  for (let step = 0; step < limit; step++) {
    const next = dist.slice();
    let changed = false;
    for (const [from, to, weight] of edges) {
      const candidate = dist[from] + weight;
      if (candidate < next[to]) {
        next[to] = candidate;
        changed = true;
      }
    }
    dist = next;
    if (!changed) break;
  }
  return dist;
}`;

const bellmanCode = `function bellmanDistances(
  n: number, edges: [number, number, number][], start: number,
): number[] {
  const dist = new Array<number>(n).fill(Infinity);
  dist[start] = 0;
  for (let step = 1; step < n; step++) {
    let changed = false;
    for (const [from, to, weight] of edges) {
      const candidate = dist[from] + weight;
      if (candidate < dist[to]) {
        dist[to] = candidate;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return dist;
}`;

const patternPractice = {
  "expression-parsing": {
    web: "В редакторе формул сначала выдели числа и скобки, затем проверь структуру выражения. Так проще подсветить ошибку рядом с символом. Свой вычислитель удобно ограничить теми операциями, которые нужны интерфейсу.",
    tasks: [
      {
        id: "math-tokenize",
        title: "Разбить выражение на токены",
        prompt: "Разбей ASCII-строку на целые неотрицательные числа, операции +, −, *, / и круглые скобки. В строке минус записывается символом -. Пробелы и табуляцию пропускай. Неизвестный символ даёт null. Правила сочетания токенов проверять не нужно.",
        example: ['tokenizeMath("12 + (3*5)")', ["12", "+", "(", "3", "*", "5", ")"]],
        check: ['Что вернёт tokenizeMath(" 21 / (7 - 4) ")?', ["21", "/", "(", "7", "-", "4", ")"]],
        hint: "Когда встречается цифра, дочитай все соседние цифры до первого другого символа.",
        explanation: "Цифры 2 и 1 идут подряд и дают один токен 21. Деление и открывающая скобка идут отдельными токенами. Числа 7 и 4 тоже отдельные. Пробелы пропускаем, а закрывающую скобку сохраняем для разбора выражения.",
        cost: "Время O(n + 1) · Память O(n + 1) с токенами",
        code: tokenizeMathCode,
      },
      {
        id: "postfix-calculator",
        title: "Вычислить выражение с операциями после чисел",
        prompt: "Дана корректная обратная польская запись. Целое число добавь в стек. Операция +, -, * или / забирает два последних числа и кладёт результат. Деление округляется к нулю, деления на 0 нет. Верни итог. Промежуточные значения помещаются в безопасные целые.",
        example: ['postfixValue(["8","3","-","2","*"])', 10],
        check: ['Что вернёт postfixValue(["-9","2","/","3","4","*","+"])?', 8],
        hint: "Первое снятое число — правый аргумент. Для вычитания и деления порядок важен.",
        explanation: "Вначале делим −9 на 2 и получаем −4 после округления к нулю. Следующие 3 и 4 дают 12. Последний плюс складывает −4 и 12. Скобки здесь не нужны, потому что операция появляется после обоих аргументов.",
        cost: "Время O(L + 1) для суммарной длины токенов L · Память O(n) для стека",
        code: `function postfixValue(tokens: string[]): number {
  const stack: number[] = [];
  for (const token of tokens) {
    if (token === "+" || token === "-" || token === "*" || token === "/") {
      const right = stack.pop()!;
      const left = stack.pop()!;
      if (token === "+") stack.push(left + right);
      else if (token === "-") stack.push(left - right);
      else if (token === "*") stack.push(left * right);
      else stack.push(Math.trunc(left / right));
    } else {
      stack.push(Number(token));
    }
  }
  return stack.pop()!;
}`,
      },
      {
        id: "infix-to-postfix",
        title: "Учесть порядок операций и вынести их после чисел",
        prompt: "Дано корректное выражение из неотрицательных целых чисел, операций +, -, * и /, пробелов и скобок. Операции только бинарные. Верни токены обратной польской записи. Операции равного приоритета вычисляются слева направо.",
        example: ['infixPostfix("2*(3+4)")', ["2", "3", "4", "+", "*"]],
        check: ['Что вернёт infixPostfix("5-2*(3+4)/2")?', ["5", "2", "3", "4", "+", "*", "2", "/", "-"]],
        hint: "Числа сразу отправляй в результат, а операции накапливай в стеке. На закрывающей скобке переноси операции из стека в результат до открывающей скобки.",
        explanation: "Из скобок получаем 3 4 +. Следующее деление имеет тот же приоритет, что и ожидающее умножение, поэтому сначала выпускаем *. Затем добавляем последнее 2 и знак /, а вычитание от 5 выходит последним.",
        cost: "Время и память O(n + 1) для строки длины n",
        code: tokenizeMathCode + "\n\n" + `function infixPostfix(text: string): string[] {
  const priority: Record<string, number> = { "(": 0, "+": 1, "-": 1, "*": 2, "/": 2 };
  const stack: string[] = [];
  const result: string[] = [];

  for (const token of tokenizeMath(text)!) {
    if (token === "(") {
      stack.push(token);
    } else if (token === ")") {
      while (stack[stack.length - 1] !== "(") result.push(stack.pop()!);
      stack.pop();
    } else if (/^[0-9]/.test(token)) {
      result.push(token);
    } else {
      while (stack.length && priority[stack[stack.length - 1]] >= priority[token]) {
        result.push(stack.pop()!);
      }
      stack.push(token);
    }
  }
  while (stack.length) result.push(stack.pop()!);
  return result;
}`,
      },
      {
        id: "recursive-calculator",
        title: "Посчитать формулу со скобками и знаком перед числом",
        prompt: "Вычисли корректное выражение с целыми числами, скобками и операциями +, -, *, /. Плюс и минус перед числом или скобкой задают знак. Вложенность скобок и знаков вместе не превышает 100. Деление округляй к нулю. Деления на 0 нет, промежуточные целые безопасны. Используй разбор по приоритетам.",
        example: ['computeFormula("2*(3+4)")', 14],
        check: ['Что вернёт computeFormula("-(6+2)/3 + 4*2")?', 6],
        hint: "Один уровень разбирает число, знак и скобки, следующий умножение с делением, а последний сложение с вычитанием.",
        explanation: "В скобках получается 8, знак перед ними делает −8. Деление на 3 даёт −2 после округления к нулю. Правая часть 4 × 2 равна 8. Верхний уровень складывает обе уже вычисленные части и получает 6.",
        cost: "Время O(n + 1) · Память O(n + 1) для токенов и вложенных вызовов",
        code: tokenizeMathCode + "\n\n" + `function computeFormula(text: string): number {
  const tokens = tokenizeMath(text)!;
  let i = 0;

  function atom(): number {
    const token = tokens[i++];
    if (token === "-") return -atom();
    if (token === "+") return atom();
    if (token === "(") {
      const value = addition();
      i++;
      return value;
    }
    return Number(token);
  }

  function product(): number {
    let value = atom();
    while (tokens[i] === "*" || tokens[i] === "/") {
      const op = tokens[i++];
      const next = atom();
      value = op === "*" ? value * next : Math.trunc(value / next);
    }
    return value;
  }

  function addition(): number {
    let value = product();
    while (tokens[i] === "+" || tokens[i] === "-") {
      const op = tokens[i++];
      const next = product();
      value = op === "+" ? value + next : value - next;
    }
    return value;
  }
  return addition();
}`,
      },
      {
        id: "nested-repetition-parser",
        title: "Развернуть вложенные повторы",
        prompt: "Число перед квадратными скобками означает количество повторов их содержимого. Разверни корректную строку из строчных латинских букв и вложенных групп. Счётчики положительны и помещаются в безопасные целые, итог не длиннее 10 000 символов.",
        example: ['decodeRepetitions("2[a3[b]]")', "abbbabbb"],
        check: ['Что вернёт decodeRepetitions("x2[ab2[c]]y")?', "xabccabccy"],
        hint: "При открытии группы запомни префикс и счётчик повтора. Вернись к ним, когда прочитаешь закрывающую скобку.",
        explanation: "Сначала в глубине находится c, его надо повторить дважды. Добавляем cc к ab и получаем abcc. Внешняя группа повторяет abcc два раза. До неё уже был x, после неё добавляется y.",
        cost: "Верхняя оценка времени O((n + 1)(L + 1)) для входа n и результата L · Память O(n + L + 1)",
        code: `function decodeRepetitions(text: string): string {
  const stack: { before: string; count: number }[] = [];
  let current = "";
  let count = 0;

  for (const char of text) {
    if (/[0-9]/.test(char)) {
      count = count * 10 + Number(char);
    } else if (char === "[") {
      stack.push({ before: current, count });
      current = "";
      count = 0;
    } else if (char === "]") {
      const group = stack.pop()!;
      current = group.before + current.repeat(group.count);
    } else {
      current += char;
    }
  }
  return current;
}`,
      },
    ],
  },
  "index-placement": {
    web: "Если записи имеют маленькие целые номера, их можно разложить по соответствующим местам. При поиске пропущенного слота в локальном буфере такой подход экономит отдельный набор. Если рядом есть другие потребители массива, предупреди об изменении его порядка или сначала сделай копию.",
    tasks: [
      {
        id: "missing-zero-to-n",
        title: "Найти пропущенный номер от нуля до n",
        prompt: "В массиве длины n содержатся n разных целых чисел из диапазона 0…n. Верни пропущенное число. Разрешено менять порядок массива. Для пустого входа ответ 0.",
        example: ["missingFromZero([2,0])", 1],
        check: ["Что вернёт missingFromZero([4,3,0,1])?", 2],
        hint: "У числа n нет своей ячейки, поэтому его можно пропустить. Остальные ставь на индекс, равный значению.",
        explanation: "У 4 своей ячейки нет. Тройку с индекса 1 меняем местами с единицей на индексе 3. Обе оказываются на своих местах. Затем ноль занимает ячейку 0. Теперь на индексах 0, 1 и 3 стоят свои значения, а на индексе 2 лежит 4. Значит, пропущено число 2.",
        cost: "Время O(n + 1) · Вспомогательная память O(1)",
        code: `function missingFromZero(values: number[]): number {
  for (let i = 0; i < values.length; i++) {
    while (values[i] < values.length && values[i] !== i) {
      const target = values[i];
      [values[target], values[i]] = [values[i], values[target]];
    }
  }
  const missing = values.findIndex((value, i) => value !== i);
  return missing === -1 ? values.length : missing;
}`,
      },
      {
        id: "first-missing-positive-index",
        title: "Найти первое отсутствующее положительное число",
        prompt: "В произвольном массиве целых чисел найди наименьшее положительное число, которого нет. Можно переставлять элементы. Используй линейное время и постоянную дополнительную память.",
        example: ["firstMissingPositive([2,2,0,1])", 3],
        check: ["Что вернёт firstMissingPositive([3,-1,1,5])?", 2],
        hint: "Число x из диапазона 1…n поставь на индекс x − 1. Числа вне диапазона не влияют на проверку.",
        explanation: "Тройка идёт на позицию 2, пришедшая единица возвращается на 0. Минус один и 5 оставляем, потому что они вне диапазона 1…4. На позиции 1 должно стоять число 2, но его там нет. Это первый пропуск.",
        cost: "Время O(n + 1) · Вспомогательная память O(1)",
        code: placePositiveCode + "\n\n" + `function firstMissingPositive(values: number[]): number {
  placePositive(values);
  const missing = values.findIndex((value, i) => value !== i + 1);
  return missing === -1 ? values.length + 1 : missing + 1;
}`,
      },
      {
        id: "all-missing-positive-indices",
        title: "Найти все пропущенные номера",
        prompt: "В массиве длины n все элементы — целые числа от 1 до n. Некоторые могут повторяться. Верни пропущенные числа в порядке возрастания. Можно менять массив.",
        example: ["absentInRange([2,2,4,4])", [1, 3]],
        check: ["Что вернёт absentInRange([4,2,2,5,5,1])?", [3, 6]],
        hint: "Повтор не надо долго переставлять. Если его ячейка уже занята таким же числом, переходи дальше.",
        explanation: "Можно поставить на свои места 1, 2, 4 и 5. Повторные двойка и пятёрка не образуют новых номеров. При проходе по ячейкам видим, что третья и шестая заняты другими числами.",
        cost: "Время O(n + 1) · Вспомогательная память O(1) без ответа",
        code: placePositiveCode + "\n\n" + `function absentInRange(values: number[]): number[] {
  placePositive(values);
  const answer: number[] = [];
  values.forEach((value, i) => {
    if (value !== i + 1) answer.push(i + 1);
  });
  return answer;
}`,
      },
      {
        id: "duplicate-missing-pair",
        title: "Найти повтор и номер, место которого он занял",
        prompt: "В массиве длины n должны были стоять все числа от 1 до n. Ровно одно число пропущено, другое встречается дважды. Верни [повтор, пропуск]. Массив можно менять.",
        example: ["setMismatch([2,2])", [2, 1]],
        check: ["Что вернёт setMismatch([3,1,4,4,5])?", [4, 2]],
        hint: "После расстановки найди ячейку без своего числа. Она показывает обе части ответа.",
        explanation: "Единица, тройка, четвёрка и пятёрка занимают свои места. У второй копии четвёрки место уже занято, поэтому она остаётся в ячейке для 2. Содержимое ячейки — повтор, номер ячейки с единицы — пропуск.",
        cost: "Время O(n) · Вспомогательная память O(1)",
        code: placePositiveCode + "\n\n" + `function setMismatch(values: number[]): [number, number] {
  placePositive(values);
  const index = values.findIndex((value, i) => value !== i + 1);
  return [values[index], index + 1];
}`,
      },
      {
        id: "minimum-permutation-swaps",
        title: "Отсортировать перестановку за минимум обменов",
        prompt: "Дана перестановка чисел от 0 до n − 1. Разрешено обменять две любые ячейки. Отсортируй массив на месте и верни минимальное число обменов.",
        example: ["permutationSwaps([1,2,0])", 2],
        check: ["Что вернёт permutationSwaps([2,0,1,4,3])?", 3],
        hint: "На каждом обмене ставь текущее число на его индекс. Цикл из k элементов потребует k − 1 обмен.",
        explanation: "В первых трёх позициях числа должны сменить места по кругу. Достаточно двух обменов, и один здесь не исправил бы три позиции. Последние две позиции образуют отдельный цикл из двух элементов и дают ещё один обмен.",
        cost: "Время O(n + 1) · Вспомогательная память O(1)",
        code: `function permutationSwaps(values: number[]): number {
  let swaps = 0;
  for (let i = 0; i < values.length; i++) {
    while (values[i] !== i) {
      const target = values[i];
      [values[i], values[target]] = [values[target], values[i]];
      swaps++;
    }
  }
  return swaps;
}`,
      },
    ],
  },
  "difference-array": {
    web: "Если пользователь добавил много броней за один импорт, отложи построение графика загрузки до конца импорта. Запиши изменения на границах и просуммируй их одним проходом. Для редких минутных меток попробуй хранить только события.",
    tasks: [
      {
        id: "batch-range-differences",
        title: "Применить все прибавки за один проход",
        prompt: "Изначально n нулей. Каждая запись [l,r,delta] прибавляет delta к полуинтервалу [l,r). Границы целые и корректны. Верни массив после всех записей.",
        example: ["rangeAdds(4, [[0,3,2]])", [2, 2, 2, 0]],
        check: ["Что вернёт rangeAdds(5, [[1,4,3],[2,5,-1],[0,2,2]])?", [2, 5, 2, 2, -1]],
        hint: "На левой границе запиши прибавку, на правой её отмену.",
        explanation: "Сначала прибавка 2 действует в позициях 0 и 1. С 1 начинается и прибавка 3, поэтому там выходит 5. В позиции 2 прибавка 2 отменяется, а −1 начинает действовать. На позиции 4 отпадает и прибавка 3, остаётся только −1.",
        cost: "Время O(n + q + 1) · Память O(n + 1) с результатом",
        code: rangeAddCode,
      },
      {
        id: "dense-booking-peak",
        title: "Найти первый час пиковой загрузки",
        prompt: "На шкале из n часов каждая бронь [l,r) занимает одну комнату. Верни [наибольшее число одновременных броней, первый час с такой загрузкой]. Если часов нет, верни [0,null].",
        example: ["peakBookings(5, [[0,2],[1,3],[2,4]])", [2, 1]],
        check: ["Что вернёт peakBookings(6, [[0,2],[1,4],[2,5],[3,6]])?", [3, 3]],
        hint: "Каждый старт добавляет 1, а каждое окончание вычитает 1. На восстановленных значениях найди первый максимум.",
        explanation: "Загрузки по часам равны [1,2,2,3,2,1]. На часе 2 одна бронь заканчивается, другая начинается, и итог не меняется. На часе 3 появляется третья одновременная бронь. Запоминаем новый рекорд только при строгом росте.",
        cost: "Время O(n + q + 1) · Память O(n + q + 1) для нагрузки и записей",
        code: rangeAddCode + "\n\n" + `function peakBookings(n: number, bookings: [number, number][]): [number, number | null] {
  if (n === 0) return [0, null];
  const loads = rangeAdds(n, bookings.map(([l, r]) => [l, r, 1]));
  let best = 0;
  for (let i = 1; i < n; i++) {
    if (loads[i] > loads[best]) best = i;
  }
  return [loads[best], best];
}`,
      },
      {
        id: "sparse-capacity-check",
        title: "Проверить вместимость на редких остановках",
        prompt: "Каждая поездка [места, откуда, куда] занимает места на полуинтервале [откуда, куда). Число мест и вместимость неотрицательны, координата начала не больше координаты конца. Проверяй только координаты остановок. Верни true, если вместимости хватает. На общей остановке места можно использовать сразу после освобождения.",
        example: ["tripCapacity([[2,0,3],[3,1,4]], 4)", false],
        check: ["Что вернёт tripCapacity([[3,0,3],[2,2,5],[3,3,7]], 5)?", true],
        hint: "Собери старт и конец поездки в один словарь событий. В одной координате суммируй оба типа изменений.",
        explanation: "В точке 0 заняты 3 места, в точке 2 их уже 5. В точке 3 три места освобождаются и сразу занимаются снова. Поэтому загрузка остаётся 5. В точке 5 она снижается до 3, а в конце до 0.",
        cost: "Время O(q + s log(s + 1)) в среднем для s разных остановок · Память O(s + 1)",
        code: `function tripCapacity(trips: [number, number, number][], capacity: number): boolean {
  const diff = new Map<number, number>();
  for (const [seats, from, to] of trips) {
    diff.set(from, (diff.get(from) ?? 0) + seats);
    diff.set(to, (diff.get(to) ?? 0) - seats);
  }

  let occupied = 0;
  for (const stop of [...diff.keys()].sort((a, b) => a - b)) {
    occupied += diff.get(stop)!;
    if (occupied > capacity) return false;
  }
  return true;
}`,
      },
      {
        id: "range-letter-shifts",
        title: "Сдвинуть буквы в нескольких отрезках",
        prompt: "Строка состоит из строчных латинских букв. Команда [l,r,delta] двигает каждую букву в [l,r) на delta шагов по кругу алфавита. delta целое и может быть отрицательным. Суммы сдвигов безопасны. Верни конечную строку.",
        example: ['shiftLetters("abz", [[0,3,1]])', "bca"],
        check: ['Что вернёт shiftLetters("azby", [[0,3,1],[1,4,-2],[2,3,4]])?', "byew"],
        hint: "Сначала восстанови суммарный сдвиг каждой позиции. Отрицательный остаток приведи в диапазон 0…25.",
        explanation: "Первая буква сдвигается на 1 и становится b. У z суммарный шаг −1, получается y. У b шаг 1 − 2 + 4 даёт e. Последняя y сдвигается на −2 и даёт w.",
        cost: "Время O(n + q + 1) · Память O(n + 1)",
        code: rangeAddCode + "\n\n" + `function shiftLetters(text: string, changes: [number, number, number][]): string {
  const shifts = rangeAdds(text.length, changes);
  return shifts.map((shift, i) => {
    const position = text.charCodeAt(i) - 97;
    const next = (position + shift % 26 + 26) % 26;
    return String.fromCharCode(97 + next);
  }).join("");
}`,
      },
      {
        id: "rectangle-difference-array",
        title: "Применить прямоугольные изменения к сетке",
        prompt: "Изначально в сетке rows × cols стоят нули. Каждая запись [r1,c1,r2,c2,delta] прибавляет delta к прямоугольнику от верхнего левого угла [r1,c1] включительно до [r2,c2] исключительно. Границы целые и корректны. Верни итоговую сетку.",
        example: ["paintGrid(2, 2, [[0,0,2,1,3]])", [[3, 0], [3, 0]]],
        check: ["Что вернёт paintGrid(3, 4, [[0,1,2,4,2],[1,0,3,2,3]])?", [[0, 2, 2, 2], [3, 5, 2, 2], [3, 3, 0, 0]]],
        hint: "Для каждого прямоугольника сделай четыре изменения в углах, затем сложи разности по двум координатам.",
        explanation: "Первый прямоугольник добавляет 2 в двух верхних строках начиная со столбца 1. Второй добавляет 3 в двух нижних строках до столбца 2. На пересечении, в клетке [1,1], выходит 5. При восстановлении складываем верхнюю и левую суммы и вычитаем общий верхний левый участок.",
        cost: "Время O((r + 1)(c + 1) + q) · Память O((r + 1)(c + 1))",
        code: `function paintGrid(
  rows: number, cols: number, changes: [number, number, number, number, number][],
): number[][] {
  const diff = Array.from({ length: rows + 1 }, () => new Array<number>(cols + 1).fill(0));
  for (const [r1, c1, r2, c2, delta] of changes) {
    diff[r1][c1] += delta;
    diff[r1][c2] -= delta;
    diff[r2][c1] -= delta;
    diff[r2][c2] += delta;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      diff[r][c] += (diff[r - 1]?.[c] ?? 0) + (diff[r][c - 1] ?? 0) - (diff[r - 1]?.[c - 1] ?? 0);
    }
    diff[r].length = cols;
  }
  diff.length = rows;
  return diff;
}`,
      },
    ],
  },
  "rolling-hash": {
    web: "Для сравнения больших текстовых фрагментов хеш может быстро отсеять отличающиеся окна. При совпадении сверяй сами строки. Это удобно, например, когда нужно выделить общий блок в двух версиях документа.",
    tasks: [
      {
        id: "fixed-window-hashes",
        title: "Вычислить хеши всех окон",
        prompt: "У строчных латинских букв значения от 1 до 26. Хеш строки строится слева направо как (старый хеш × 31 + значение буквы) по модулю 1 000 003. Верни хеши всех окон положительной длины width по порядку. Если окно не помещается, верни [].",
        example: ['rollingWindowHashes("abca", 2)', [33, 65, 94]],
        check: ['Что вернёт rollingWindowHashes("cabca", 2)?', [94, 33, 65, 94]],
        hint: "Возьми разность двух префиксов, приведя более ранний префикс к нужной степени основания.",
        explanation: "У ca хеш 3 × 31 + 1 = 94, у ab получается 33, у bc — 65. Последнее окно снова ca и даёт 94. Для каждого окна формула убирает вклад всего более раннего префикса.",
        cost: "Время и память O(n + 1) с подготовленными префиксами и ответом",
        code: sliceHashesCode + "\n\n" + `function rollingWindowHashes(text: string, width: number): number[] {
  const hashes = new SliceHashes(text);
  const result: number[] = [];
  for (let start = 0; start + width <= text.length; start++) {
    result.push(hashes.get(start, start + width));
  }
  return result;
}`,
      },
      {
        id: "rabin-karp-matches",
        title: "Найти совпадения алгоритмом Рабина — Карпа",
        prompt: "Даны текст и непустой шаблон из строчных латинских букв. Верни все индексы совпадений, в том числе перекрывающихся. Если хеш совпал, обязательно сравни буквы.",
        example: ['rabinKarpMatches("tartart", "tar")', [0, 3]],
        check: ['Что вернёт rabinKarpMatches("aaaaa", "aa")?', [0, 1, 2, 3]],
        hint: "Для каждого стартового индекса сначала узнай хеш окна. Полную строку сравнивай только у кандидатов.",
        explanation: "В пяти одинаковых буквах окно длины 2 помещается с индексов 0, 1, 2 и 3. У всех этих окон совпадают и подпись, и сами буквы. Сдвиг на одну позицию сохраняет перекрывающиеся ответы.",
        cost: "Время O(n + m + c·m) для c совпавших хешей окна · Память O(n + m + 1)",
        code: sliceHashesCode + "\n\n" + `function rabinKarpMatches(text: string, pattern: string): number[] {
  if (pattern.length > text.length) return [];
  const hashes = new SliceHashes(text);
  const target = new SliceHashes(pattern).get(0, pattern.length);
  const result: number[] = [];
  for (let i = 0; i + pattern.length <= text.length; i++) {
    if (hashes.get(i, i + pattern.length) === target && text.startsWith(pattern, i)) {
      result.push(i);
    }
  }
  return result;
}`,
      },
      {
        id: "verify-equal-slices",
        title: "Сравнить несколько пар фрагментов",
        prompt: "Дана строка из строчных латинских букв. Запись [a,b,width] сравнивает два фрагмента длины width с началами a и b. Границы корректны, оба фрагмента могут быть пустыми. Верни массив логических ответов. Совпавший хеш проверь по буквам.",
        example: ['equalSlices("abcab", [[0,3,2],[1,2,1]])', [true, false]],
        check: ['Что вернёт equalSlices("mixremix", [[0,5,3],[1,4,2],[2,6,0]])?', [true, false, true]],
        hint: "Если хеши разные, ответ сразу false. Если равны, сравни символы с одинаковым смещением внутри окон.",
        explanation: "Первая пара сравнивает mix с mix. Во второй получаются ix и em, они различны. В третьей два пустых отрезка, их содержимое совпадает. Подготовленные префиксы используются для всех трёх запросов.",
        cost: "Время O(n + q + L) для q запросов и суммарной длины проверенных кандидатов L · Память O(n + q + 1)",
        code: sliceHashesCode + "\n\n" + `function equalSlices(text: string, queries: [number, number, number][]): boolean[] {
  const hashes = new SliceHashes(text);
  return queries.map(([a, b, width]) => {
    if (hashes.get(a, a + width) !== hashes.get(b, b + width)) return false;
    for (let i = 0; i < width; i++) {
      if (text[a + i] !== text[b + i]) return false;
    }
    return true;
  });
}`,
      },
      {
        id: "first-repeated-hash-window",
        title: "Найти первый повторяющийся фрагмент заданной длины",
        prompt: "Иди по окнам положительной длины width слева направо. Верни первое окно, чьё содержимое уже встречалось в более раннем окне. Перекрытия допустимы. Вход из строчных латинских букв. Если повторов нет, верни null.",
        example: ['firstRepeatedWindow("cabca", 2)', "ca"],
        check: ['Что вернёт firstRepeatedWindow("bananab", 3)?', "ana"],
        hint: "В словаре по хешу храни список позиций. Один хеш может принадлежать нескольким разным фрагментам.",
        explanation: "Сначала встречаются ban, ana и nan. Следующее окно снова ana. Его подпись совпадает с подписью окна на позиции 1, а сравнение букв это подтверждает. Обход останавливается при первом повторе, даже если позже повторятся другие окна.",
        cost: "Время O(n + c·width) для c сравнений окон · Память O(n + 1)",
        code: sliceHashesCode + "\n\n" + `function firstRepeatedWindow(text: string, width: number): string | null {
  const hashes = new SliceHashes(text);
  const seen = new Map<number, number[]>();
  for (let i = 0; i + width <= text.length; i++) {
    const hash = hashes.get(i, i + width);
    const positions = seen.get(hash) ?? [];
    if (positions.length) {
      const current = text.slice(i, i + width);
      if (positions.some(old => text.startsWith(current, old))) return current;
    }
    positions.push(i);
    seen.set(hash, positions);
  }
  return null;
}`,
      },
      {
        id: "common-fixed-hash-window",
        title: "Найти общий фрагмент двух строк",
        prompt: "Даны две строки из строчных латинских букв и положительная длина width. Верни первый фрагмент второй строки этой длины, который встречается и в первой. Если такого фрагмента нет, верни null.",
        example: ['commonFixedSubstring("cattag", "tagcat", 3)', "tag"],
        check: ['Что вернёт commonFixedSubstring("downtown", "uptownlet", 4)?', "town"],
        hint: "Собери позиции окон первой строки по хешам, затем проверь окна второй с помощью этого словаря.",
        explanation: "У второй строки сначала идут upto и ptow. Их в первой нет. Следующее окно town находит такой же хеш, затем совпадают и четыре буквы. Если бы у нескольких окон первой строки были одинаковые хеши, проверили бы всех кандидатов.",
        cost: "Время O(n + m + c·width) для c сравнений · Память O(n + m + 1)",
        code: sliceHashesCode + "\n\n" + `function commonFixedSubstring(a: string, b: string, width: number): string | null {
  const left = new SliceHashes(a);
  const right = new SliceHashes(b);
  const index = new Map<number, number[]>();

  for (let i = 0; i + width <= a.length; i++) {
    const hash = left.get(i, i + width);
    const positions = index.get(hash) ?? [];
    positions.push(i);
    index.set(hash, positions);
  }
  for (let j = 0; j + width <= b.length; j++) {
    const positions = index.get(right.get(j, j + width));
    if (positions === undefined) continue;
    const part = b.slice(j, j + width);
    if (positions.some(i => a.startsWith(part, i))) return part;
  }
  return null;
}`,
      },
    ],
  },
  "constrained-paths": {
    web: "Для подбора маршрута можно ограничить число пересадок, даже если путь с большим числом переходов дешевле. Для небольшой схемы переходов можно заранее составить таблицу стоимости между всеми точками и отвечать на повторные запросы из неё.",
    tasks: [
      {
        id: "bounded-path-distances",
        title: "Посчитать расстояния за ограниченное число шагов",
        prompt: "Дан направленный граф из n ≥ 1 вершин от 0 до n − 1, рёбра [откуда,куда,вес] и существующий старт. Веса конечны, могут быть отрицательными. Верни стоимость до каждой вершины при не более limit рёбрах или null при недостижимости. limit — неотрицательное целое.",
        example: ["limitedPaths(4, [[0,1,4],[1,2,1],[2,3,1],[0,3,12]], 0, 2)", [0, 4, 5, 12]],
        check: ["Что вернёт limitedPaths(5, [[0,1,4],[1,2,-2],[2,3,1],[0,3,10],[3,4,2]], 0, 2)?", [0, 4, 2, 10, 12]],
        hint: "Читай стоимость отправления из предыдущего раунда, а обновление клади в новый массив.",
        explanation: "За один шаг можно попасть в 1 за 4 и в 3 за 10. На втором шаге из 1 получаем вершину 2 за 2, а из 3 — вершину 4 за 12. Путь через 2 в 3 дешевле, но он потребовал бы три ребра и появится только в следующем раунде.",
        cost: "Время O(V + limit·(V + E)) · Память O(V)",
        code: limitedCostsCode + "\n\n" + `function limitedPaths(
  n: number, edges: [number, number, number][], start: number, limit: number,
): (number | null)[] {
  return limitedCosts(n, edges, start, limit).map(value => value === Infinity ? null : value);
}`,
      },
      {
        id: "minimum-route-with-stops",
        title: "Найти цену с лимитом пересадок",
        prompt: "В графе из n ≥ 1 городов даны направленные рейсы [откуда,куда,цена] с неотрицательными ценами. Между start и goal разрешено до stops промежуточных городов. Верни минимальную цену или null. Пересадки считаются отдельно от рейсов. Если start = goal, поездка стоит 0.",
        example: ["limitedRoutePrice(3, [[0,1,2],[1,2,3],[0,2,8]], 0, 2, 0)", 8],
        check: ["Что вернёт limitedRoutePrice(4, [[0,1,2],[1,2,2],[2,3,2],[0,2,8],[0,3,20]], 0, 3, 1)?", 10],
        hint: "Одна пересадка означает два рейса. Используй ограничение рёбер stops + 1.",
        explanation: "Дешёвый маршрут 0 → 1 → 2 → 3 дал бы цену 6, но у него две пересадки. С одной пересадкой есть 0 → 2 → 3 за 8 + 2, и он выгоднее прямого рейса за 20. В слоях сравниваются только варианты, которые укладываются в лимит.",
        cost: "Время O(V + (stops + 1)(V + E)) · Память O(V)",
        code: limitedCostsCode + "\n\n" + `function limitedRoutePrice(
  n: number, flights: [number, number, number][], start: number, goal: number, stops: number,
): number | null {
  const cost = limitedCosts(n, flights, start, stops + 1)[goal];
  return cost === Infinity ? null : cost;
}`,
      },
      {
        id: "bellman-ford-shortest",
        title: "Найти кратчайшие пути с отрицательным ребром",
        prompt: "В направленном графе из n ≥ 1 вершин веса рёбер могут быть отрицательными. Из старта нельзя достичь отрицательного цикла. Верни кратчайшую стоимость до каждой вершины или null, если она недостижима. Используй Беллмана — Форда.",
        example: ["shortestWithNegatives(3, [[0,1,5],[0,2,2],[2,1,-4]], 0)", [0, -2, 2]],
        check: ["Что вернёт shortestWithNegatives(5, [[0,1,6],[0,2,3],[2,1,-5],[1,3,2],[2,3,8]], 0)?", [0, -2, 3, 0, null]],
        hint: "Проходи по всем рёбрам. Если через ребро нашёл более дешёвый путь, обнови расстояние цели.",
        explanation: "К вершине 2 доходим за 3. Затем переход 2 → 1 даёт возврат 5, поэтому стоимость до 1 падает до −2. Через 1 в 3 добавляется 2, получается 0. У вершины 4 нет пути из старта. Если очередной проход ничего не изменил, можно закончить раньше.",
        cost: "Время O(V·E + V) в худшем случае · Память O(V)",
        code: bellmanCode + "\n\n" + `function shortestWithNegatives(
  n: number, edges: [number, number, number][], start: number,
): (number | null)[] {
  return bellmanDistances(n, edges, start).map(value => value === Infinity ? null : value);
}`,
      },
      {
        id: "bellman-negative-cycle",
        title: "Проверить доступный отрицательный цикл",
        prompt: "Дан направленный граф из n ≥ 1 вершин с конечными весами. Верни true, если из start достижим цикл, сумма весов которого отрицательна. Отрицательные циклы в других частях графа не учитывай.",
        example: ["reachableNegativeCycle(4, [[0,1,4],[2,3,-2],[3,2,0]], 0)", false],
        check: ["Что вернёт reachableNegativeCycle(4, [[0,1,2],[1,2,-3],[2,1,1],[2,3,5]], 0)?", true],
        hint: "После обычных V − 1 проходов проверь, улучшится ли что-то через ещё одно ребро от достижимой вершины.",
        explanation: "Из 0 доходим до 1. Пара рёбер 1 → 2 → 1 меняет стоимость на −3 + 1 = −2. Каждый следующий круг ещё выгоднее. Поэтому даже после трёх проходов остаётся ребро, способное улучшить результат.",
        cost: "Время O(V·E + V) · Память O(V)",
        code: bellmanCode + "\n\n" + `function reachableNegativeCycle(
  n: number, edges: [number, number, number][], start: number,
): boolean {
  const dist = bellmanDistances(n, edges, start);
  return edges.some(([from, to, weight]) =>
    dist[from] !== Infinity && dist[from] + weight < dist[to],
  );
}`,
      },
      {
        id: "floyd-all-pairs",
        title: "Составить таблицу кратчайших путей для всех пар",
        prompt: "Дан направленный граф с n вершинами и рёбрами [откуда,куда,вес]. Веса конечны, отрицательных циклов нет. Верни квадратную таблицу расстояний, null для недостижимых пар и 0 от каждой вершины к себе. Используй Флойда — Уоршелла.",
        example: ["allPairDistances(3, [[0,1,3],[1,2,2],[0,2,9]])", [[0, 3, 5], [null, 0, 2], [null, null, 0]]],
        check: ["Что вернёт allPairDistances(4, [[0,1,4],[0,2,8],[1,2,-1],[2,3,2],[3,1,6]])?", [[0, 4, 3, 5], [null, 0, -1, 1], [null, 8, 0, 2], [null, 6, 5, 0]]],
        hint: "Сначала запиши прямые рёбра. Затем для каждой промежуточной вершины пробуй улучшить все пары через неё.",
        explanation: "После разрешения вершины 1 путь от 0 до 2 улучшается до 4 − 1 = 3. С вершиной 2 этот путь можно продлить до 3 за 5. От 3 через 1 до 2 выходит 6 − 1 = 5. Ни у одной другой вершины нет пути в 0, поэтому там остаются null.",
        cost: "Время O(V³ + E + 1) · Память O(V² + 1)",
        code: `function allPairDistances(
  n: number, edges: [number, number, number][],
): (number | null)[][] {
  const dist = Array.from({ length: n }, (_, row) =>
    Array.from({ length: n }, (_, col) => row === col ? 0 : Infinity),
  );
  for (const [from, to, weight] of edges) dist[from][to] = Math.min(dist[from][to], weight);

  for (let middle = 0; middle < n; middle++) {
    for (let from = 0; from < n; from++) {
      for (let to = 0; to < n; to++) {
        dist[from][to] = Math.min(dist[from][to], dist[from][middle] + dist[middle][to]);
      }
    }
  }
  return dist.map(row => row.map(value => value === Infinity ? null : value));
}`,
      },
    ],
  },
};
