"use strict";

const segmentTreeCode = `class SegmentTree<T> {
  private readonly size: number;
  private readonly tree: T[];

  constructor(
    values: T[],
    private readonly empty: T,
    private readonly combine: (a: T, b: T) => T,
  ) {
    let size = 1;
    while (size < values.length) size *= 2;
    this.size = size;
    this.tree = new Array<T>(2 * size).fill(empty);
    values.forEach((value, i) => this.tree[size + i] = value);
    for (let i = size - 1; i > 0; i--) {
      this.tree[i] = combine(this.tree[2 * i], this.tree[2 * i + 1]);
    }
  }

  set(index: number, value: T): void {
    let i = this.size + index;
    this.tree[i] = value;
    while (i > 1) {
      i = Math.floor(i / 2);
      this.tree[i] = this.combine(this.tree[2 * i], this.tree[2 * i + 1]);
    }
  }

  range(left: number, right: number): T {
    let l = this.size + left;
    let r = this.size + right;
    let before = this.empty;
    let after = this.empty;
    while (l < r) {
      if (l % 2 === 1) before = this.combine(before, this.tree[l++]);
      if (r % 2 === 1) after = this.combine(this.tree[--r], after);
      l = Math.floor(l / 2);
      r = Math.floor(r / 2);
    }
    return this.combine(before, after);
  }
}`;

const strongGroupsCode = `function strongGroups(n: number, edges: [number, number][]): number[][] {
  const forward = Array.from({ length: n }, (): number[] => []);
  const reverse = Array.from({ length: n }, (): number[] => []);
  for (const [from, to] of edges) {
    forward[from].push(to);
    reverse[to].push(from);
  }

  const seen = new Array<boolean>(n).fill(false);
  const order: number[] = [];
  function finish(v: number): void {
    if (seen[v]) return;
    seen[v] = true;
    for (const next of forward[v]) finish(next);
    order.push(v);
  }
  for (let v = 0; v < n; v++) finish(v);

  seen.fill(false);
  const groups: number[][] = [];
  function collect(v: number, group: number[]): void {
    if (seen[v]) return;
    seen[v] = true;
    group.push(v);
    for (const next of reverse[v]) collect(next, group);
  }
  for (let i = order.length - 1; i >= 0; i--) {
    if (seen[order[i]]) continue;
    const group: number[] = [];
    collect(order[i], group);
    groups.push(group.sort((a, b) => a - b));
  }
  return groups.sort((a, b) => a[0] - b[0]);
}`;

const aStarRouteCode = priorityQueueCode + "\n\n" + gridDirectionsCode + "\n\n" + `type Cell = [row: number, col: number];
type RouteCandidate = { cell: Cell; cost: number; priority: number; order: number };

function findAStarRoute(
  grid: number[][], start: Cell, goal: Cell,
): { cost: number; path: Cell[] } | null {
  const [sr, sc] = start;
  const [gr, gc] = goal;
  if (grid[sr]?.[sc] === 0 || grid[gr]?.[gc] === 0) return null;

  const known = grid.map(row => row.map(() => Infinity));
  const parent = grid.map(row => row.map((): Cell | null => null));
  const queue = new PriorityQueue<RouteCandidate>((a, b) => a.priority - b.priority || a.order - b.order);
  let order = 0;
  function enqueue(r: number, c: number, cost: number): void {
    const estimate = Math.abs(r - gr) + Math.abs(c - gc);
    queue.push({ cell: [r, c], cost, priority: cost + estimate, order: order++ });
  }

  known[sr][sc] = 0;
  enqueue(sr, sc, 0);
  while (queue.size > 0) {
    const { cell: [r, c], cost } = queue.pop()!;
    if (cost !== known[r][c]) continue;
    if (r === gr && c === gc) {
      const path: Cell[] = [];
      let at: Cell | null = [r, c];
      while (at !== null) {
        path.push(at);
        at = parent[at[0]][at[1]];
      }
      return { cost, path: path.reverse() };
    }

    for (const [dr, dc] of directions) {
      const row = r + dr, col = c + dc;
      const tile = grid[row]?.[col];
      if (tile === undefined || tile === 0) continue;
      const next = cost + tile;
      if (next >= known[row][col]) continue;
      known[row][col] = next;
      parent[row][col] = [r, c];
      enqueue(row, col, next);
    }
  }
  return null;
}`;

const firstFeasibleCode = `function firstFeasible(left: number, right: number, feasible: (value: number) => boolean): number {
  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    if (feasible(mid)) right = mid;
    else left = mid + 1;
  }
  return left;
}`;

const applicationsPractice = {
  "monotonic-stack": {
    web: "Для графика измерений можно посчитать, сколько последних дней текущее значение оставалось рекордом. В задачах на гистограмму храни индексы: одинаковые высоты могут находиться на разных границах.",
    tasks: [
      {
        id: "previous-smaller",
        title: "Найти ближайшее меньшее число слева",
        prompt: "Для каждой позиции верни индекс ближайшего слева строго меньшего значения. Если его нет, запиши −1.",
        example: ["previousSmaller([2,4,1])", [-1, 0, -1]],
        check: ["Что вернёт previousSmaller([3,3,1,4,2])?", [-1, -1, -1, 2, 2]],
        hint: "Снимай с вершины числа, которые больше нового или равны ему.",
        explanation: "У второй тройки первая равна ей, поэтому она не подходит. Единица убирает обе тройки. Для 4 ближайшая меньшая — единица с индексом 2. При чтении 2 снимаем 4, но единица остаётся на вершине.",
        cost: "Время O(n) · Память O(n)",
        code: `function previousSmaller(values: number[]): number[] {
  const stack: number[] = [];
  return values.map((value, i) => {
    while (stack.length && values[stack[stack.length - 1]] >= value) stack.pop();
    const answer = stack[stack.length - 1] ?? -1;
    stack.push(i);
    return answer;
  });
}`,
      },
      {
        id: "stock-spans",
        title: "Измерить серию без более высокого значения",
        prompt: "Для каждого дня посчитай, сколько дней подряд до него включительно показатели были не выше текущего. При большем значении серия прерывается.",
        example: ["stockSpans([8,3,6])", [1, 1, 2]],
        check: ["Что вернёт stockSpans([5,4,4,6,2,3])?", [1, 1, 2, 4, 1, 2]],
        hint: "Стек подсказывает последнюю позицию, которая выше текущего числа.",
        explanation: "У второй 4 предыдущая 4 подходит, но 5 останавливает серию. Для 6 выше ничего нет, поэтому считаются все первые четыре дня. Для последней 3 подходят она сама и 2 перед ней. Значение 6 ограничивает эту серию.",
        cost: "Время O(n) · Память O(n)",
        code: `function stockSpans(values: number[]): number[] {
  const stack: number[] = [];
  return values.map((value, i) => {
    while (stack.length && values[stack[stack.length - 1]] <= value) stack.pop();
    const span = i - (stack[stack.length - 1] ?? -1);
    stack.push(i);
    return span;
  });
}`,
      },
      {
        id: "histogram-area",
        title: "Найти самый большой прямоугольник",
        prompt: "Даны неотрицательные высоты столбиков ширины 1. Верни максимальную площадь прямоугольника из соседних столбиков, который нигде не выступает над ними. Для пустого массива верни 0.",
        example: ["histogramArea([2,1,2])", 3],
        check: ["Что вернёт histogramArea([3,1,4,4,1])?", 8],
        hint: "При появлении меньшей высоты посчитай ширину каждого столбика, который снимаешь со стека.",
        explanation: "Две соседние высоты 4 дают прямоугольник ширины 2 и площади 8. Единицы с обеих сторон ограничивают его. Когда читаем правую единицу, обе четвёрки снимаются, а оставшаяся единица слева задаёт границу. В конце рассчитываем и те высоты, которые ещё лежат в стеке.",
        cost: "Время O(n) · Память O(n)",
        code: `function histogramArea(heights: number[]): number {
  const stack: number[] = [];
  let best = 0;

  for (let i = 0; i <= heights.length; i++) {
    while (stack.length && (i === heights.length || heights[stack[stack.length - 1]] > heights[i])) {
      const height = heights[stack.pop()!];
      const boundary = stack[stack.length - 1] ?? -1;
      best = Math.max(best, height * (i - boundary - 1));
    }
    if (i < heights.length) stack.push(i);
  }
  return best;
}`,
      },
      {
        id: "sum-subarray-minimums",
        title: "Сложить минимумы всех отрезков",
        prompt: "Для каждого непустого непрерывного отрезка возьми его минимум. Верни сумму этих минимумов. Не больше 10 000 целых чисел, каждое по модулю до 10 000.",
        example: ["sumOfMins([2,1,1])", 7],
        check: ["Что вернёт sumOfMins([3,1,2,1])?", 13],
        hint: "Для каждого числа посчитай варианты левой и правой границы. При равном минимуме приписывай отрезок правому из равных.",
        explanation: "У одиночек сумма 7. Каждая пара соседей даёт минимум 1, всего 3. Два отрезка длины три дают ещё 2, а весь массив даёт 1. Код считает те же отрезки через вклад каждого числа. При равенстве вклад получает крайняя правая единица выбранного отрезка.",
        cost: "Время O(n) · Память O(n)",
        code: `function sumOfMins(values: number[]): number {
  const stack: number[] = [];
  let sum = 0;

  for (let right = 0; right <= values.length; right++) {
    while (stack.length && (right === values.length || values[stack[stack.length - 1]] >= values[right])) {
      const i = stack.pop()!;
      const left = stack[stack.length - 1] ?? -1;
      sum += values[i] * (i - left) * (right - i);
    }
    if (right < values.length) stack.push(right);
  }
  return sum;
}`,
      },
      {
        id: "smallest-after-digit-removal",
        title: "Убрать цифры и получить наименьшее число",
        prompt: "Из строки десятичных цифр удали ровно k символов, сохранив порядок остальных. Верни наименьшее число строкой без ведущих нулей. При пустом результате верни строку 0. 0 ≤ k ≤ длина строки.",
        example: ['smallestDigits("531", 1)', "31"],
        check: ['Что вернёт smallestDigits("203045", 2)?', "45"],
        hint: "При наличии удаления убирай большую последнюю цифру, если за ней пришла меньшая.",
        explanation: "Первый ноль позволяет убрать 2. Второй ноль позволяет убрать 3. Остальные цифры уже сохраняем, потому что оба удаления потрачены. Остаётся 0045, а после удаления ведущих нулей это число 45.",
        cost: "Время O(n) · Память O(n)",
        code: `function smallestDigits(digits: string, k: number): string {
  const stack: string[] = [];
  for (const digit of digits) {
    while (k > 0 && stack.length && stack[stack.length - 1] > digit) {
      stack.pop();
      k--;
    }
    stack.push(digit);
  }
  stack.length -= k;
  return stack.join("").replace(/^0+/, "") || "0";
}`,
      },
    ],
  },
  "sorted-two-pointers": {
    web: "При объединении упорядоченных списков событий можно сравнивать их первые непрочитанные записи. Для числовых задач заранее определи, какие повторы следует оставить: одинаковые значения и разные позиции — разные понятия.",
    tasks: [
      {
        id: "sorted-unique-pairs",
        title: "Найти разные пары с нужной суммой",
        prompt: "Дан отсортированный по неубыванию массив. Верни разные пары значений с заданной суммой, используя разные позиции. В каждой паре сначала меньшее значение. Порядок пар — по росту первого значения.",
        example: ["sortedPairs([1,1,2,3,4], 5)", [[1, 4], [2, 3]]],
        check: ["Что вернёт sortedPairs([0,1,1,2,2,2,3,4], 4)?", [[0, 4], [1, 3], [2, 2]]],
        hint: "После совпадения пропусти повторы на обоих концах.",
        explanation: "С края находим 0 и 4. Затем 1 и 3 дают вторую пару. Сразу пропускаем повторную единицу. Наконец остаются двойки на разных позициях, поэтому пара 2 и 2 тоже допустима и добавляется один раз.",
        cost: "Время O(n) · Вспомогательная память O(1) без ответа",
        code: `function sortedPairs(values: number[], target: number): [number, number][] {
  const result: [number, number][] = [];
  let left = 0;
  let right = values.length - 1;

  while (left < right) {
    const a = values[left];
    const b = values[right];
    if (a + b < target) left++;
    else if (a + b > target) right--;
    else {
      result.push([a, b]);
      while (left < right && values[left] === a) left++;
      while (left < right && values[right] === b) right--;
    }
  }
  return result;
}`,
      },
      {
        id: "three-sum",
        title: "Найти неповторяющиеся тройки с нулевой суммой",
        prompt: "Верни все разные тройки значений с суммой 0 из трёх разных позиций. В каждой тройке числа идут по возрастанию, список троек отсортирован лексикографически. Вход не меняй.",
        example: ["threeSum([-2,0,0,2,2])", [[-2, 0, 2]]],
        check: ["Что вернёт threeSum([-3,0,1,2,2,3,-2])?", [[-3, 0, 3], [-3, 1, 2], [-2, 0, 2]]],
        hint: "После сортировки фиксируй первый элемент. На суффиксе ищи пару двумя указателями.",
        explanation: "Для −3 ищем пары с суммой 3 и получаем (0,3) и (1,2). Для −2 нужна сумма 2, её даёт (0,2). Повторная 2 не создаёт новую тройку значений. Из оставшихся неотрицательных чисел три нуля набрать нельзя.",
        cost: "Время O(n²) с учётом сортировки за O(n log n) · Память O(n) без ответа",
        code: `function threeSum(values: number[]): number[][] {
  const sorted = values.slice().sort((a, b) => a - b);
  const result: number[][] = [];

  for (let i = 0; i + 2 < sorted.length; i++) {
    if (i > 0 && sorted[i] === sorted[i - 1]) continue;
    let left = i + 1;
    let right = sorted.length - 1;
    while (left < right) {
      const a = sorted[left];
      const b = sorted[right];
      const sum = sorted[i] + a + b;
      if (sum < 0) left++;
      else if (sum > 0) right--;
      else {
        result.push([sorted[i], a, b]);
        while (left < right && sorted[left] === a) left++;
        while (left < right && sorted[right] === b) right--;
      }
    }
  }
  return result;
}`,
      },
      {
        id: "merge-buffer-right",
        title: "Слить две ленты прямо в буфер",
        prompt: "Первые m ячеек буфера отсортированы. После них есть ровно столько свободных ячеек, сколько элементов во второй отсортированной ленте. Запиши объединённую ленту в тот же буфер и верни его. Значения свободных ячеек игнорируй.",
        example: ["mergeInto([1,4,0,0], 2, [2,3])", [1, 2, 3, 4]],
        check: ["Что вернёт mergeInto([0,3,7,0,0,0], 3, [1,3,6])?", [0, 1, 3, 3, 6, 7]],
        hint: "Выбирай больший из двух последних элементов и заполняй свободные ячейки справа налево.",
        explanation: "На правый край идёт 7, потом 6, затем обе тройки. Остаются 0 и 1. Такой порядок не затирает полезную часть буфера, пока её числа ещё сравниваются. Когда вторая лента кончится, оставшиеся числа первой уже стоят на месте.",
        cost: "Время O(m + n) · Память O(1)",
        code: `function mergeInto(buffer: number[], m: number, other: number[]): number[] {
  let a = m - 1;
  let b = other.length - 1;
  let write = buffer.length - 1;

  while (b >= 0) {
    if (a >= 0 && buffer[a] > other[b]) buffer[write--] = buffer[a--];
    else buffer[write--] = other[b--];
  }
  return buffer;
}`,
      },
      {
        id: "limit-sorted-duplicates",
        title: "Оставить не более двух одинаковых чисел",
        prompt: "Массив отсортирован. Удали лишние повторы на месте, сохранив до двух экземпляров каждого значения. Для проверки верни оставшийся префикс массива.",
        example: ["keepAtMostTwo([1,1,1,2])", [1, 1, 2]],
        check: ["Что вернёт keepAtMostTwo([0,0,0,1,1,1,2])?", [0, 0, 1, 1, 2]],
        hint: "Сравни новое число со значением на две позиции левее места записи.",
        explanation: "Первые два нуля оставляем. На третьем нуле два предыдущих уже равны ему, поэтому пропускаем. Единицы обрабатываем так же. Двойка отличается и остаётся. Место записи никогда не опережает чтение.",
        cost: "Время O(n) · Вспомогательная память O(1) при изменении длины того же массива",
        code: `function keepAtMostTwo(values: number[]): number[] {
  let write = 0;
  for (const value of values) {
    if (write < 2 || values[write - 2] !== value) values[write++] = value;
  }
  values.length = write;
  return values;
}`,
      },
      {
        id: "closest-sorted-gap",
        title: "Найти минимальный разрыв между лентами",
        prompt: "Из двух отсортированных массивов выбери по одному числу. Верни минимальную абсолютную разницу между ними. Если один массив пуст, верни null.",
        example: ["closestGap([1,4], [3,9])", 1],
        check: ["Что вернёт closestGap([1,5,12], [8,10,16])?", 2],
        hint: "Двигай указатель у меньшего числа: увеличение большего только отдалит пару.",
        explanation: "После пары 1 и 8 двигаем левый указатель к 5, разница улучшается до 3. Затем 12 сравнивается сперва с 8, а потом с 10. Разница 2 самая маленькая. Все числа, которые уже пропустили, ещё дальше от текущего кандидата.",
        cost: "Время O(n + m) · Память O(1)",
        code: `function closestGap(a: number[], b: number[]): number | null {
  let i = 0;
  let j = 0;
  let best = Infinity;

  while (i < a.length && j < b.length) {
    best = Math.min(best, Math.abs(a[i] - b[j]));
    if (best === 0) return 0;
    if (a[i] < b[j]) i++;
    else j++;
  }
  return best === Infinity ? null : best;
}`,
      },
    ],
  },
  "data-structure-design": {
    web: "Для истории настроек сначала выясни, какие действия нужны интерфейсу: запись, поиск на заданную дату или просмотр всей истории. Задай правило для времени и пустых значений. Для поиска по нескольким текстам попробуй индекс «слово → номера документов», чтобы не перечитывать тексты на каждый запрос.",
    tasks: [
      {
        id: "min-stack-operations",
        title: "Сделать стек с быстрым минимумом",
        prompt: "Команда push добавляет число, pop снимает вершину, если она есть, а min возвращает минимум стека или null. Верни только результаты min. Минимум нужно получать за O(1).",
        example: ['minStackReads([["push",4],["push",1],["min"],["pop"],["min"]])', [1, 4]],
        check: ['Что вернёт minStackReads([["min"],["push",5],["push",2],["push",2],["pop"],["min"],["pop"],["min"]])?', [null, 2, 5]],
        hint: "Рядом с каждым числом сохрани минимум всего стека на момент его добавления.",
        explanation: "Вначале читать нечего. После 5 минимум равен 5, а обе двойки сохраняют минимум 2. Когда одна двойка уходит, на вершине остаётся другая, и минимум остаётся 2. При снятии второй двойки снова видим сохранённый минимум 5.",
        cost: "O(1) на чтение минимума и снятие · O(1) амортизированно на добавление · Память O(n)",
        code: `type MinCommand = ["push", number] | ["pop"] | ["min"];

function minStackReads(commands: MinCommand[]): (number | null)[] {
  const stack: { value: number; min: number }[] = [];
  const reads: (number | null)[] = [];
  for (const command of commands) {
    const top = stack[stack.length - 1];
    if (command[0] === "push") {
      const value = command[1];
      stack.push({ value, min: Math.min(value, top?.min ?? Infinity) });
    } else if (command[0] === "pop") {
      stack.pop();
    } else {
      reads.push(top?.min ?? null);
    }
  }
  return reads;
}`,
      },
      {
        id: "randomized-set",
        title: "Хранить набор с быстрым выбором элемента",
        prompt: "Команды add и delete добавляют и удаляют число в наборе. При удалении из середины ставь на освободившееся место последний элемент. Повторное добавление и удаление отсутствующего числа игнорируй. Команда pick получает число x от 0 включительно до 1 исключительно и выбирает ячейку floor(x × размер) или null для пустого набора. Верни результаты pick.",
        example: ['indexedSetReads([["add",6],["add",4],["pick",0.9],["delete",4],["pick",0]])', [4, 6]],
        check: ['Что вернёт indexedSetReads([["add",10],["add",20],["add",30],["delete",10],["pick",0],["pick",0.75],["add",20],["delete",20],["pick",0.9]])?', [30, 20, 30]],
        hint: "Массив нужен для выбора по индексу, а Map — для быстрого поиска ячейки удаляемого числа.",
        explanation: "После удаления 10 последний элемент 30 переезжает в его ячейку. Массив становится [30,20], и выбор по 0 и по 0,75 даёт разные значения. Повторная вставка 20 ничего не меняет. После удаления 20 остаётся только 30. При каждом переносе важно изменить индекс в Map.",
        cost: "O(1) ожидаемо и амортизированно на операцию · Память O(n) без массива ответов",
        code: `function indexedSetReads(commands: ["add" | "delete" | "pick", number][]): (number | null)[] {
  const values: number[] = [];
  const positions = new Map<number, number>();
  const reads: (number | null)[] = [];

  for (const [kind, value] of commands) {
    if (kind === "pick") {
      reads.push(values.length ? values[Math.floor(value * values.length)] : null);
    } else if (kind === "add") {
      if (positions.has(value)) continue;
      positions.set(value, values.length);
      values.push(value);
    } else {
      const index = positions.get(value);
      if (index === undefined) continue;
      const last = values.pop()!;
      if (index < values.length) {
        values[index] = last;
        positions.set(last, index);
      }
      positions.delete(value);
    }
  }
  return reads;
}`,
      },
      {
        id: "timestamped-settings",
        title: "Найти значение настройки на заданную дату",
        prompt: "Команда [set,ключ,время,значение] сохраняет версию. Для каждого ключа время новых записей строго возрастает. [get,ключ,время] возвращает последнюю версию не позже этого момента или null. Верни только результаты get.",
        example: ['historicalValues([["set","zoom",2,"100%"],["get","zoom",1],["get","zoom",3]])', [null, "100%"]],
        check: ['Что вернёт historicalValues([["set","theme",1,"light"],["set","theme",4,"dark"],["get","theme",3],["get","theme",4],["get","fonts",4],["get","theme",0]])?', ["light", "dark", null, null]],
        hint: "Бинарным поиском найди первую запись строго позже запроса. Нужная версия стоит перед ней.",
        explanation: "Для темы на момент 3 новая версия от 4 ещё не подходит, поэтому берём запись от 1. На момент 4 подходит новая. У fonts истории нет. Запрос темы на момент 0 тоже возвращает null, потому что он раньше всех её версий.",
        cost: "Запись O(1) ожидаемо и амортизированно · Запрос O(log(m + 1)) для m версий ключа при быстром поиске в Map · Память O(n) для n записей",
        code: `type HistoryCommand = ["set", string, number, string] | ["get", string, number];

function historicalValues(commands: HistoryCommand[]): (string | null)[] {
  const histories = new Map<string, [number, string][]>();
  const result: (string | null)[] = [];
  for (const command of commands) {
    const [kind, key, time] = command;
    if (kind === "set") {
      const history = histories.get(key) ?? [];
      history.push([time, command[3]]);
      histories.set(key, history);
    } else {
      const history = histories.get(key) ?? [];
      let left = 0;
      let right = history.length;
      while (left < right) {
        const mid = left + Math.floor((right - left) / 2);
        if (history[mid][0] <= time) left = mid + 1;
        else right = mid;
      }
      result.push(history[left - 1]?.[1] ?? null);
    }
  }
  return result;
}`,
      },
      {
        id: "inverted-documents",
        title: "Найти документы, содержащие все слова запроса",
        prompt: "Каждый документ — массив уже выделенных слов. Верни индексы документов, в которых встречаются все слова запроса, по возрастанию. Пустой запрос подходит всем. Повторы слова внутри документа не меняют ответ.",
        example: ['findDocuments([["ts","css"],["ts"],["css","html"]], ["css","ts"])', [0]],
        check: ['Что вернёт findDocuments([["ui","map"],["map","map"],["ui","tree"],["map","ui","cache"]], ["ui","map"])?', [0, 3]],
        hint: "Сначала построи списки документов по словам. Затем начни проверку с самого короткого списка.",
        explanation: "Слово ui ведёт к документам 0, 2 и 3. Map встречается в 0, 1 и 3. Общими остаются 0 и 3. Если одного слова нет в индексе, можно сразу вернуть пустой список. Вставка по порядку документов сохраняет порядок и в каждом наборе.",
        cost: "Время O(d + w + q(b + 1)) в среднем для d документов, w слов, q слов запроса и b кандидатов в самом коротком списке · Память O(w + q) без результата",
        code: `function findDocuments(documents: string[][], words: string[]): number[] {
  if (words.length === 0) return documents.map((_, i) => i);
  const index = new Map<string, Set<number>>();
  documents.forEach((doc, id) => {
    for (const word of doc) {
      const ids = index.get(word) ?? new Set<number>();
      ids.add(id);
      index.set(word, ids);
    }
  });

  const lists: Set<number>[] = [];
  for (const word of words) {
    const ids = index.get(word);
    if (ids === undefined) return [];
    lists.push(ids);
  }
  const smallest = lists.reduce((best, list) => list.size < best.size ? list : best);
  return [...smallest].filter(id => lists.every(list => list.has(id)));
}`,
      },
      {
        id: "memoized-stair-requests",
        title: "Повторно использовать ответы рекурсии",
        prompt: "Можно подниматься по одной или двум ступенькам. Для запросов n от 0 до 75 верни [массив числа способов, сколько новых значений посчитано]. Для 0 и 1 ответ заранее равен 1, эти значения не считай новыми. Используй один кеш для всех запросов.",
        example: ["memoizedStairs([2,4])", [[2, 5], 3]],
        check: ["Что вернёт memoizedStairs([5,3,5,6])?", [[8, 3, 8, 13], 5]],
        hint: "Число способов добраться до n складывается из ответов для n − 1 и n − 2.",
        explanation: "Первый запрос считает значения со 2 по 5. Ответы для 3 и повторной 5 уже есть в кеше. Для 6 нужен один новый результат, сумма 8 и 5. Получается пять новых вычислений, хотя без сохранения рекурсия не раз вернулась бы к одним и тем же ступеням.",
        cost: "Время O(M + q) в среднем для наибольшего запроса M и q запросов · Память O(M + q) с ответами",
        code: `function memoizedStairs(queries: number[]): [number[], number] {
  const memo = new Map<number, number>([[0, 1], [1, 1]]);
  let computed = 0;
  function ways(n: number): number {
    const ready = memo.get(n);
    if (ready !== undefined) return ready;
    const answer = ways(n - 1) + ways(n - 2);
    memo.set(n, answer);
    computed++;
    return answer;
  }

  return [queries.map(ways), computed];
}`,
      },
    ],
  },
  "segment-tree": {
    web: "В журнале метрик пользователь может выбрать произвольный диапазон и увидеть его минимум. Дерево удобно, если измерения исправляют после загрузки. Начни с одного типа запроса, а затем попробуй хранить в узле сразу несколько связанных величин.",
    tasks: [
      {
        id: "segment-mutable-minimum",
        title: "Найти минимум после обновлений",
        prompt: "В массиве конечных чисел [set,i,value] заменяет элемент, [min,l,r] ищет минимум на [l,r). Для пустого диапазона верни null. Собери только ответы на команды min.",
        example: ['segmentMinimum([4,1], [["min",0,2],["set",1,7],["min",0,2]])', [1, 4]],
        check: ['Что вернёт segmentMinimum([7,2,5,1], [["min",1,3],["set",1,9],["min",1,3],["min",0,4],["min",2,2]])?', [2, 5, 1, null]],
        hint: "В листе хранится число, в родителе минимум обоих детей.",
        explanation: "В первом запросе сравниваем 2 и 5. После исправления нужны уже 9 и 5, поэтому минимум 5. При запросе всего массива побеждает 1. Пустой запрос не выбирает ни одной коробочки, поэтому получаем null.",
        cost: "Построение O(n + 1), запрос и обновление O(log(n + 1) + 1) · Память O(n + 1) без ответов",
        code: segmentTreeCode + "\n\n" + `function segmentMinimum(
  values: number[], commands: ["set" | "min", number, number][],
): (number | null)[] {
  const tree = new SegmentTree(values, Infinity, (a, b) => Math.min(a, b));
  const result: (number | null)[] = [];
  for (const [kind, a, b] of commands) {
    if (kind === "set") tree.set(a, b);
    else result.push(a === b ? null : tree.range(a, b));
  }
  return result;
}`,
      },
      {
        id: "segment-count-minimum",
        title: "Посчитать, сколько раз встречается минимум",
        prompt: "Для каждого запроса [l,r) по массиву конечных чисел верни [минимум, число его появлений]. Пустой отрезок даёт [null,0]. Построй дерево отрезков.",
        example: ["minimumCounts([3,2,2], [[0,3]])", [[2, 2]]],
        check: ["Что вернёт minimumCounts([2,1,1,5,1], [[0,5],[1,4],[3,4],[2,2]])?", [[1, 3], [1, 2], [5, 1], [null, 0]]],
        hint: "Если минимумы половин одинаковы, сложи счётчики. Иначе возьми половину с меньшим минимумом.",
        explanation: "Во всём массиве три единицы. Внутри [1,4) остаются только две. У одиночного числа 5 его собственный минимум встречается один раз. Внутри дерева пара [Infinity,0] служит пустым вкладом, который не мешает объединению с обычной частью.",
        cost: "Построение O(n + 1), запрос O(log(n + 1) + 1) · Память O(n + 1) без ответов",
        code: segmentTreeCode + "\n\n" + `type Minimum = [value: number, count: number];

function minimumCounts(values: number[], queries: [number, number][]): (number | null)[][] {
  const leaves = values.map((value): Minimum => [value, 1]);
  const tree = new SegmentTree<Minimum>(leaves, [Infinity, 0], (a, b) => {
    if (a[0] < b[0]) return a;
    if (b[0] < a[0]) return b;
    return [a[0], a[1] + b[1]];
  });
  return queries.map(([left, right]) => {
    const [value, count] = tree.range(left, right);
    return count === 0 ? [null, 0] : [value, count];
  });
}`,
      },
      {
        id: "segment-first-capacity",
        title: "Выбрать первое место с достаточным запасом",
        prompt: "Дан непустой массив запасов и список положительных запросов. Для каждого запроса возьми первое место с достаточным запасом и уменьши запас на размер запроса. Верни индексы, а при нехватке −1.",
        example: ["assignCapacity([3,1,5], [2,2,3,2])", [0, 2, 2, -1]],
        check: ["Что вернёт assignCapacity([2,6,4], [3,2,3,1,4])?", [1, 0, 1, 2, -1]],
        hint: "Храни в каждой ветви её максимум. Если слева хватает, иди влево, иначе вправо.",
        explanation: "Первый запрос на 3 берёт место 1 и оставляет там 3. Затем 2 берём из места 0, а следующая 3 снова помещается на 1. Запрос на 1 берём из места 2. На нём остаётся 3, поэтому последний запрос на 4 уже нигде не помещается.",
        cost: "Построение O(n), запрос с обновлением O(log(n + 1)) · Память O(n) без ответов",
        code: `function assignCapacity(capacity: number[], requests: number[]): number[] {
  let size = 1;
  while (size < capacity.length) size *= 2;
  const tree = new Array<number>(2 * size).fill(0);
  capacity.forEach((value, i) => tree[size + i] = value);
  for (let i = size - 1; i > 0; i--) tree[i] = Math.max(tree[2*i], tree[2*i + 1]);

  return requests.map(need => {
    if (tree[1] < need) return -1;
    let i = 1;
    while (i < size) i = tree[2*i] >= need ? 2*i : 2*i + 1;
    const index = i - size;
    tree[i] -= need;
    while (i > 1) {
      i = Math.floor(i / 2);
      tree[i] = Math.max(tree[2*i], tree[2*i + 1]);
    }
    return index;
  });
}`,
      },
      {
        id: "segment-best-subarray",
        title: "Отследить максимальную сумму участка после замен",
        prompt: "Дан массив конечных чисел и список замен [индекс, новое значение]. После каждой замены верни максимальную сумму непрерывного отрезка. Пустой отрезок допустим и имеет сумму 0.",
        example: ["bestAfterChanges([-1,2], [[0,3],[1,-10]])", [5, 3]],
        check: ["Что вернёт bestAfterChanges([2,-4,3,-1], [[1,1],[2,-8],[0,-3]])?", [6, 3, 1]],
        hint: "В узле храни сумму, лучший префикс, лучший суффикс и лучший внутренний отрезок.",
        explanation: "Первая замена даёт [2,1,3,−1], первые три числа дают 6. После появления −8 выгоднее взять [2,1]. Последняя замена оставляет только одиночную 1. Если лучший отрезок пересекает границу половин, он состоит из конца левой и начала правой.",
        cost: "Построение O(n + 1), замена с ответом O(log(n + 1) + 1) · Память O(n + 1) без ответов",
        code: segmentTreeCode + "\n\n" + `type Block = [sum: number, first: number, last: number, best: number];

function bestAfterChanges(values: number[], changes: [number, number][]): number[] {
  function leaf(value: number): Block {
    const best = Math.max(0, value);
    return [value, best, best, best];
  }

  const tree = new SegmentTree<Block>(values.map(leaf), [0, 0, 0, 0], (a, b) => [
    a[0] + b[0],
    Math.max(a[1], a[0] + b[1]),
    Math.max(b[2], a[2] + b[0]),
    Math.max(a[3], b[3], a[2] + b[1]),
  ]);
  return changes.map(([i, value]) => {
    tree.set(i, leaf(value));
    return tree.range(0, values.length)[3];
  });
}`,
      },
      {
        id: "segment-lazy-add",
        title: "Прибавлять к диапазону и узнавать его сумму",
        prompt: "Изначально n ≥ 1 нулей. Команда [add,l,r,delta] прибавляет delta на диапазоне [l,r), [sum,l,r] читает сумму диапазона. Верни ответы только на sum. Используй отложенные прибавки.",
        example: ['lazyRangeTotals(3, [["add",0,2,4],["sum",0,3],["sum",1,2]])', [8, 4]],
        check: ['Что вернёт lazyRangeTotals(5, [["add",0,4,2],["sum",0,5],["add",2,5,3],["sum",1,4],["sum",4,5],["sum",2,2]])?', [8, 12, 3, 0]],
        hint: "У полностью покрытого узла увеличь сумму на длину блока, умноженную на delta, и сохрани прибавку для детей.",
        explanation: "Первые четыре числа становятся двойками, всего 8. После второй прибавки массив выглядит как [2,2,5,5,3]. Диапазон [1,4) даёт 2 + 5 + 5, последний элемент даёт 3. Сохранённую прибавку переносим детям только перед запросом или изменением части блока.",
        cost: "Инициализация O(n), по O(log(n + 1)) на команду · Память O(n) без ответов",
        code: `type RangeUpdate = ["add", number, number, number] | ["sum", number, number];

function lazyRangeTotals(n: number, commands: RangeUpdate[]): number[] {
  const sums = new Array<number>(4 * n).fill(0);
  const pending = new Array<number>(4 * n).fill(0);

  function apply(node: number, length: number, delta: number): void {
    sums[node] += length * delta;
    pending[node] += delta;
  }

  function push(node: number, left: number, mid: number, right: number): void {
    const delta = pending[node];
    if (delta === 0) return;
    apply(2 * node, mid - left, delta);
    apply(2 * node + 1, right - mid, delta);
    pending[node] = 0;
  }

  function add(node: number, left: number, right: number, l: number, r: number, delta: number): void {
    if (r <= left || right <= l) return;
    if (l <= left && right <= r) {
      apply(node, right - left, delta);
      return;
    }
    const mid = Math.floor((left + right) / 2);
    push(node, left, mid, right);
    add(2 * node, left, mid, l, r, delta);
    add(2 * node + 1, mid, right, l, r, delta);
    sums[node] = sums[2 * node] + sums[2 * node + 1];
  }

  function sum(node: number, left: number, right: number, l: number, r: number): number {
    if (r <= left || right <= l) return 0;
    if (l <= left && right <= r) return sums[node];
    const mid = Math.floor((left + right) / 2);
    push(node, left, mid, right);
    return sum(2 * node, left, mid, l, r) + sum(2 * node + 1, mid, right, l, r);
  }

  const answers: number[] = [];
  for (const command of commands) {
    const [kind, left, right] = command;
    if (kind === "add") add(1, 0, n, left, right, command[3]);
    else answers.push(sum(1, 0, n, left, right));
  }
  return answers;
}`,
      },
    ],
  },
  "data-compression": {
    web: "Для длинных повторов в данных истории или пиксельной сетке можно сравнить обычную запись и запись сериями. Учитывай заголовки и таблицу кодов. Для реальной передачи страницы браузеру используй стандартное сжатие на сервере, а учебные упражнения оставь для понимания идеи.",
    tasks: [
      {
        id: "run-length-encode",
        title: "Заменить повторы парами «символ и счётчик»",
        prompt: "Верни список серий из одинаковых соседних символов. Серия — [символ, сколько раз он повторился]. Считай один символ Unicode за один шаг.",
        example: ['encodeRuns("aaabb")', [["a", 3], ["b", 2]]],
        check: ['Что вернёт encodeRuns("zz😀😀bzz")?', [["z", 2], ["😀", 2], ["b", 1], ["z", 2]]],
        hint: "Посмотри на последнюю серию. Если её символ совпал с новым, увеличь счётчик.",
        explanation: "Две z в начале дают первую серию. Два одинаковых эмодзи дают вторую. Буква b начинает третью. Последние z отделены от первых, поэтому записываются отдельной серией.",
        cost: "Время O(n) · Память O(r) для r серий",
        code: `function encodeRuns(text: string): [string, number][] {
  const runs: [string, number][] = [];
  for (const letter of text) {
    const last = runs[runs.length - 1];
    if (last?.[0] === letter) last[1]++;
    else runs.push([letter, 1]);
  }
  return runs;
}`,
      },
      {
        id: "run-length-decode",
        title: "Восстановить строку из серий",
        prompt: "Для каждой пары [символ, положительный счётчик] повтори символ столько раз, сколько указано. Соедини все серии. Итог не больше 10 000 символов.",
        example: ['decodeRuns([["x",2],["y",1]])', "xxy"],
        check: ['Что вернёт decodeRuns([["a",1],["b",3],["a",2]])?', "abbbaa"],
        hint: "Разверни каждую серию отдельным фрагментом, затем склей фрагменты.",
        explanation: "Первая пара даёт a, вторая bbb, последняя aa. Соединяем их в данном порядке. Соседние серии ничего не знают о предыдущих и разворачиваются независимо.",
        cost: "Время и память O(r + L) для r серий и выходной строки длины L",
        code: `function decodeRuns(runs: [string, number][]): string {
  return runs.map(([letter, count]) => letter.repeat(count)).join("");
}`,
      },
      {
        id: "huffman-bit-count",
        title: "Посчитать длину данных после кодирования",
        prompt: "Даны положительные частоты разных символов. Верни число битов полезных данных при кодировании Хаффмана, не учитывая таблицу кодов. Для одного символа используй один бит на появление, для пустого набора ответ 0.",
        example: ["huffmanBitCount([1,2,5])", 11],
        check: ["Что вернёт huffmanBitCount([2,3,7,8])?", 37],
        hint: "При слиянии двух групп каждая запись в них получает ещё один бит.",
        explanation: "Сначала складываем 2 и 3, получаем 5. Затем соединяем 5 и 7, получается 12. Последний узел объединяет 8 и 12. Стоимость накапливается на каждом слиянии и равна 5 + 12 + 20.",
        cost: "Время O(k log(k + 1)) · Память O(k)",
        code: priorityQueueCode + "\n\n" + `function huffmanBitCount(weights: number[]): number {
  if (weights.length < 2) return weights[0] ?? 0;
  const queue = new PriorityQueue<number>((a, b) => a - b);
  for (const weight of weights) queue.push(weight);

  let bits = 0;
  while (queue.size > 1) {
    const combined = queue.pop()! + queue.pop()!;
    bits += combined;
    queue.push(combined);
  }
  return bits;
}`,
      },
      {
        id: "huffman-prefix-codes",
        title: "Построить таблицу кодов Хаффмана",
        prompt: "Даны разные символы с положительными частотами. Из очереди сначала берёшь меньший вес, при равенстве — ранее добавленный узел. Первый снятый становится левым ребёнком с битом 0. Верни коды в порядке входа. У единственного символа код 0.",
        example: ['huffmanCodes([["a",1],["b",2],["c",5]])', ["00", "01", "1"]],
        check: ['Что вернёт huffmanCodes([["p",2],["q",2],["r",4]])?', ["10", "11", "0"]],
        hint: "Для разрешения равных весов храни номер добавления узла.",
        explanation: "p и q соединяются в группу веса 4. У r тот же вес, но он был добавлен раньше группы, поэтому r идёт налево от корня и получает 0. Группа идёт направо. В ней p был снят первым и получает 10, q получает 11.",
        cost: "Время O(k log(k + 1) + L), память O(k + L) для k символов и L битов в таблице",
        code: priorityQueueCode + "\n\n" + `type HuffmanNode = {
  weight: number;
  order: number;
  index?: number;
  children?: [HuffmanNode, HuffmanNode];
};

function huffmanCodes(symbols: [string, number][]): string[] {
  const queue = new PriorityQueue<HuffmanNode>((a, b) => a.weight - b.weight || a.order - b.order);
  symbols.forEach(([, weight], index) => queue.push({ weight, index, order: index }));
  let order = symbols.length;

  while (queue.size > 1) {
    const left = queue.pop()!;
    const right = queue.pop()!;
    queue.push({ weight: left.weight + right.weight, order: order++, children: [left, right] });
  }

  const result: string[] = [];
  const path: string[] = [];
  function assign(node: HuffmanNode): void {
    if (node.index !== undefined) {
      result[node.index] = path.join("") || "0";
      return;
    }
    const [left, right] = node.children!;
    path.push("0");
    assign(left);
    path[path.length - 1] = "1";
    assign(right);
    path.pop();
  }

  const root = queue.pop();
  if (root !== undefined) assign(root);
  return result;
}`,
      },
      {
        id: "decode-prefix-bits",
        title: "Прочитать строку по префиксным кодам",
        prompt: "Даны пары [символ, двоичный код] и корректная закодированная строка. Каждый код непустой и не является началом другого кода. Расшифруй строку без разделителей.",
        example: ['decodePrefix([["a","0"],["b","10"],["c","11"]], "01011")', "abc"],
        check: ['Что вернёт decodePrefix([["p","10"],["q","11"],["r","0"]], "011100")?', "rqpr"],
        hint: "Строй дерево по битам. Каждый раз при попадании на лист выдай символ и вернись к корню.",
        explanation: "Первый 0 сразу даёт r. Следующие два бита 11 дают q. Пара 10 даёт p. Последний 0 опять даёт r. Каждый лист завершает отдельную ветку дерева и сразу даёт готовый символ.",
        cost: "Время и память O(T + B + L) сверху для таблицы из T битов, B битов входа и L символов ответа",
        code: `type CodeBranch = { edges: Map<string, CodeBranch>; symbol?: string };

function decodePrefix(codes: [string, string][], bits: string): string {
  const root: CodeBranch = { edges: new Map<string, CodeBranch>() };
  for (const [symbol, code] of codes) {
    let node = root;
    for (const bit of code) {
      let child = node.edges.get(bit);
      if (child === undefined) {
        child = { edges: new Map<string, CodeBranch>() };
        node.edges.set(bit, child);
      }
      node = child;
    }
    node.symbol = symbol;
  }

  let node = root;
  const result: string[] = [];
  for (const bit of bits) {
    node = node.edges.get(bit)!;
    if (node.symbol !== undefined) {
      result.push(node.symbol);
      node = root;
    }
  }
  return result.join("");
}`,
      },
    ],
  },
  "graph-connectivity": {
    web: "В графе импортов цикл может проявиться как частично загруженный модуль. Сначала выведи проблемные группы. Для графа пакетов после группировки можно показать очередность сборки или независимые слои, которые разрешено запускать вместе.",
    tasks: [
      {
        id: "directed-cycle",
        title: "Проверить зависимости на циклы",
        prompt: "Вершины пронумерованы от 0 до n − 1. Ребро [a,b] означает переход из a в b. Верни true, если в ориентированном графе есть цикл.",
        example: ["hasDependencyCycle(3, [[0,1],[1,2]])", false],
        check: ["Что вернёт hasDependencyCycle(5, [[0,1],[1,2],[3,4],[4,3]])?", true],
        hint: "Отличай вершины в текущей цепочке вызовов от тех, чьи ветки уже закончились.",
        explanation: "Сначала путь 0 → 1 → 2 доходит до конца. Его метки перестают означать активную ветку. Затем 3 ведёт к 4, а 4 возвращает к 3, которая ещё активна. Это и выдаёт цикл.",
        cost: "Время и память O(V + E)",
        code: `function hasDependencyCycle(n: number, edges: [number, number][]): boolean {
  const next = Array.from({ length: n }, (): number[] => []);
  for (const [a, b] of edges) next[a].push(b);
  const state = new Array<number>(n).fill(0);
  function visit(node: number): boolean {
    if (state[node] === 1) return true;
    if (state[node] === 2) return false;
    state[node] = 1;
    for (const child of next[node]) {
      if (visit(child)) return true;
    }
    state[node] = 2;
    return false;
  }

  for (let i = 0; i < n; i++) {
    if (visit(i)) return true;
  }
  return false;
}`,
      },
      {
        id: "dependency-layers",
        title: "Разложить сборку на независимые слои",
        prompt: "Ребро [a,b] требует сделать a до b. На каждом шаге бери все доступные вершины. Верни слои в порядке запуска, внутри слоя по возрастанию номера. Если закончить сборку нельзя из-за цикла, верни [].",
        example: ["dependencyLayers(4, [[0,2],[1,2],[2,3]])", [[0, 1], [2], [3]]],
        check: ["Что вернёт dependencyLayers(6, [[0,2],[1,2],[2,4],[3,4],[0,5]])?", [[0, 1, 3], [2, 5], [4]]],
        hint: "У каждой вершины храни число ещё не готовых предпосылок.",
        explanation: "У 0, 1 и 3 нет требований. После первого слоя готовы 2 и 5. Вершина 4 уже дождалась 3, но всё ещё ждёт 2, поэтому её откладываем до последнего слоя.",
        cost: "Время O(V log(V + 1) + E) из-за сортировки слоёв · Память O(V + E)",
        code: `function dependencyLayers(n: number, edges: [number, number][]): number[][] {
  const next = Array.from({ length: n }, (): number[] => []);
  const waiting = new Array<number>(n).fill(0);
  for (const [a, b] of edges) {
    next[a].push(b);
    waiting[b]++;
  }

  let layer = waiting.flatMap((count, i) => count === 0 ? [i] : []);
  let done = 0;
  const layers: number[][] = [];
  while (layer.length > 0) {
    layers.push(layer.sort((a, b) => a - b));
    done += layer.length;
    const after: number[] = [];
    for (const node of layer) {
      for (const child of next[node]) {
        waiting[child]--;
        if (waiting[child] === 0) after.push(child);
      }
    }
    layer = after;
  }
  return done === n ? layers : [];
}`,
      },
      {
        id: "strong-components",
        title: "Собрать сильно связанные группы",
        prompt: "В ориентированном графе сгруппируй вершины так, чтобы внутри группы можно было достичь любую из любой. Используй Косарайю. В каждой группе номера по возрастанию, группы отсортированы по своему минимуму.",
        example: ["strongGroups(3, [[0,1],[1,0],[1,2]])", [[0, 1], [2]]],
        check: ["Что вернёт strongGroups(7, [[0,1],[1,0],[1,2],[2,3],[3,2],[3,4],[4,5],[5,6],[6,4]])?", [[0, 1], [2, 3], [4, 5, 6]]],
        hint: "Первый обход запоминает порядок завершения. Второй идёт с конца этого порядка по перевёрнутым рёбрам.",
        explanation: "В первой группе 0 и 1 возвращаются друг к другу. Вторая группа — 2 и 3. В третьей цикл из 4, 5 и 6. Связи между этими группами направлены только вперёд, поэтому обратный обход в подходящем порядке не склеивает их в одну.",
        cost: "Время O(V log(V + 1) + E) с сортировкой выдачи · Память O(V + E)",
        code: strongGroupsCode,
      },
      {
        id: "component-graph",
        title: "Построить рёбра между группами",
        prompt: "Сверни сильно связанные компоненты в вершины. Номер группы соответствует её месту в порядке возрастания минимальной вершины. Верни разные рёбра между группами в порядке по первому, затем по второму номеру.",
        example: ["groupEdges(4, [[0,1],[1,0],[1,2],[0,2],[2,3]])", [[0, 1], [1, 2]]],
        check: ["Что вернёт groupEdges(6, [[0,1],[1,0],[0,2],[1,2],[2,3],[3,2],[3,4],[1,5],[4,5],[4,5]])?", [[0, 1], [0, 3], [1, 2], [2, 3]]],
        hint: "Сначала запиши номер группы каждой вершины. Потом переведи каждое исходное ребро в пару номеров групп.",
        explanation: "Группы по порядку — [0,1], [2,3], [4] и [5]. Переходы 0 → 2 и 1 → 2 дают одно ребро 0 → 1 между группами. Рёбра внутри группы пропускаются. Повторный переход из 4 в 5 тоже превращается в одну запись.",
        cost: "Время O(V log(V + 1) + E + a log(a + 1)) в среднем для a новых рёбер · Память O(V + E)",
        code: strongGroupsCode + "\n\n" + `function groupEdges(n: number, edges: [number, number][]): [number, number][] {
  const groups = strongGroups(n, edges);
  const byVertex = new Array<number>(n);
  groups.forEach((group, i) => group.forEach(v => byVertex[v] = i));

  const targets = groups.map(() => new Set<number>());
  for (const [a, b] of edges) {
    const from = byVertex[a];
    const to = byVertex[b];
    if (from !== to) targets[from].add(to);
  }
  return targets.flatMap((set, from) =>
    [...set].sort((a, b) => a - b).map((to): [number, number] => [from, to]),
  );
}`,
      },
      {
        id: "undirected-bridges",
        title: "Найти критичные дороги",
        prompt: "Дан неориентированный граф. Найди рёбра, удаление любого одного из которых увеличит число компонент. Между парой вершин могут быть две параллельные дороги. Запиши каждое ребро как [меньший номер, больший номер], отсортируй пары.",
        example: ["graphBridges(4, [[0,1],[1,2],[2,0],[0,3]])", [[0, 3]]],
        check: ["Что вернёт graphBridges(6, [[0,1],[1,2],[2,0],[2,3],[3,4],[3,4],[4,5]])?", [[2, 3], [4, 5]]],
        hint: "Учитывай номер дороги. Второе ребро к родителю может оказаться запасным путём.",
        explanation: "Треугольник 0, 1, 2 выдержит закрытие одной дороги. Между 3 и 4 две дороги, поэтому каждая подстрахована другой. Переход 2–3 связывает две части, а 4–5 ведёт к единственному пути до 5. При обходе низкое время входа показывает, есть ли путь назад к предку.",
        cost: "Время O(V + E + b log(b + 1)) для b мостов · Память O(V + E)",
        code: `function graphBridges(n: number, edges: [number, number][]): [number, number][] {
  const next = Array.from({ length: n }, (): [number, number][] => []);
  edges.forEach(([a, b], id) => {
    next[a].push([b, id]);
    next[b].push([a, id]);
  });
  const entry = new Array<number>(n).fill(-1);
  const earliest = new Array<number>(n).fill(-1);
  const bridges: [number, number][] = [];
  let time = 0;

  function visit(node: number, parentEdge: number): void {
    entry[node] = earliest[node] = time++;
    for (const [to, id] of next[node]) {
      if (id === parentEdge) continue;
      if (entry[to] === -1) {
        visit(to, id);
        earliest[node] = Math.min(earliest[node], earliest[to]);
        if (earliest[to] > entry[node]) bridges.push([Math.min(node, to), Math.max(node, to)]);
      } else {
        earliest[node] = Math.min(earliest[node], entry[to]);
      }
    }
  }
  for (let v = 0; v < n; v++) if (entry[v] === -1) visit(v, -1);
  return bridges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}`,
      },
    ],
  },
  astar: {
    web: "На плане здания или игровой сетке можно подсвечивать путь от текущей клетки до цели. Сравни число просмотренных клеток при одинаковых входных данных. Эвристика помогает выбрать направление, а проверка стоимости пути в очереди сохраняет верный результат.",
    tasks: [
      {
        id: "grid-manhattan",
        title: "Оценить расстояние до цели без стен",
        prompt: "Для каждой клетки [строка, столбец] верни минимальное число ходов до цели на пустой сетке. Можно двигаться только вверх, вниз, влево и вправо.",
        example: ["gridEstimates([[0,0],[2,3]], [2,1])", [3, 2]],
        check: ["Что вернёт gridEstimates([[0,0],[2,2],[3,4]], [3,2])?", [5, 1, 2]],
        hint: "Сложи расстояния по вертикали и горизонтали.",
        explanation: "Из [0,0] нужно три шага по строкам и два по столбцам. Из [2,2] нужен только один шаг вниз. Из [3,4] нужно два шага влево. Стены не включены в эту оценку, поэтому в настоящем маршруте шагов может добавиться.",
        cost: "Время O(n) · Вспомогательная память O(1) без результата",
        code: `function gridEstimates(points: [number, number][], goal: [number, number]): number[] {
  const [row, col] = goal;
  return points.map(([r, c]) => Math.abs(r - row) + Math.abs(c - col));
}`,
      },
      {
        id: "astar-candidate-order",
        title: "Упорядочить кандидатов по оценке пути",
        prompt: "Каждый кандидат записан как [имя, уже пройденная стоимость, нижняя оценка остатка]. Верни имена по возрастанию суммы стоимостей. При равенстве бери добавленного раньше.",
        example: ['estimateOrder([["a",2,5],["b",4,1]])', ["b", "a"]],
        check: ['Что вернёт estimateOrder([["a",3,4],["b",5,1],["c",2,4],["d",7,2]])?', ["b", "c", "a", "d"]],
        hint: "Сравнивай сумму двух чисел, затем исходный индекс.",
        explanation: "Кандидаты b и c оба дают 6. Сначала берём b, он добавлен раньше. Потом идёт a с суммой 7, последний d даёт 9. В A* кандидаты появляются постепенно, поэтому полезна очередь с приоритетом.",
        cost: "Время O(n log(n + 1)) · Память O(n)",
        code: priorityQueueCode + "\n\n" + `function estimateOrder(choices: [string, number, number][]): string[] {
  const queue = new PriorityQueue<{ name: string; score: number; order: number }>(
    (a, b) => a.score - b.score || a.order - b.order,
  );
  choices.forEach(([name, cost, estimate], order) =>
    queue.push({ name, score: cost + estimate, order }),
  );
  const names: string[] = [];
  while (queue.size > 0) names.push(queue.pop()!.name);
  return names;
}`,
      },
      {
        id: "astar-grid-steps",
        title: "Найти кратчайший путь вокруг стены",
        prompt: "В прямоугольной сетке 0 — стена, 1 — свободная клетка. Старт и цель заданы существующими координатами. Найди число ходов по сторонам с помощью A*. Если пути нет, верни −1.",
        example: ["astarSteps([[1,1],[0,1]], [0,0], [1,1])", 2],
        check: ["Что вернёт astarSteps([[1,0,1],[1,0,1],[1,1,1]], [0,0], [0,2])?", 6],
        hint: "Оценка до цели по пустой сетке может оказаться меньше фактического пути вокруг стен.",
        explanation: "По прямой цель в двух шагах, но между клетками стоит стена. Нужно спуститься до нижнего ряда, пройти по нему вправо и подняться. Это шесть шагов. Куча проверяет перспективные клетки, а для каждой хранится лучшая фактическая стоимость.",
        cost: "Время O(RC log(RC + 1)) · Память O(RC) для прямоугольной сетки",
        code: aStarRouteCode + "\n\n" + `function astarSteps(grid: number[][], start: Cell, goal: Cell): number {
  return findAStarRoute(grid, start, goal)?.cost ?? -1;
}`,
      },
      {
        id: "astar-rebuild-route",
        title: "Восстановить клетки маршрута",
        prompt: "Сетка, старт и цель задаются как в задаче на кратчайший путь. Верни координаты всего пути, включая старт и цель, или []. При равном приоритете доставай раньше добавленное, проверяй соседей вниз, вверх, вправо, влево.",
        example: ["astarCoordinates([[1,1,1]], [0,0], [0,2])", [[0, 0], [0, 1], [0, 2]]],
        check: ["Что вернёт astarCoordinates([[1,1,0],[0,1,1],[0,0,1]], [0,0], [2,2])?", [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]]],
        hint: "При улучшении стоимости клетки записывай предыдущую клетку. От цели иди по этим ссылкам назад.",
        explanation: "Из старта сначала идём вправо, затем вниз к центру. Последние два хода — вправо и вниз. Записи предков от цели дают этот путь в обратном порядке, поэтому переворачиваем список перед возвратом.",
        cost: "Время O(RC log(RC + 1)) · Память O(RC)",
        code: aStarRouteCode + "\n\n" + `function astarCoordinates(grid: number[][], start: Cell, goal: Cell): Cell[] {
  return findAStarRoute(grid, start, goal)?.path ?? [];
}`,
      },
      {
        id: "astar-weighted-grid",
        title: "Найти самый дешёвый маршрут по клеткам",
        prompt: "В прямоугольной сетке 0 означает стену, остальные целые числа ≥ 1 задают стоимость входа в клетку. За старт ничего не платим. Координаты существуют. Верни минимальную стоимость пути по сторонам до цели или −1.",
        example: ["astarTravelCost([[1,4],[2,1]], [0,0], [1,1])", 3],
        check: ["Что вернёт astarTravelCost([[1,9,1],[1,1,1]], [0,0], [0,2])?", 4],
        hint: "Число шагов до цели на пустой сетке остаётся нижней оценкой, когда шаг всегда стоит не меньше 1.",
        explanation: "Прямой путь стоил бы 9 + 1. Обход через нижнюю строку занимает четыре входа по цене 1 и оказывается дешевле. Эвристика помогает направлять поиск, но в очереди она складывается с реальными расходами, а не заменяет их.",
        cost: "Время O(RC log(RC + 1)) · Память O(RC)",
        code: aStarRouteCode + "\n\n" + `function astarTravelCost(grid: number[][], start: Cell, goal: Cell): number {
  return findAStarRoute(grid, start, goal)?.cost ?? -1;
}`,
      },
    ],
  },
  "scheduling-decisions": {
    web: "В интерфейсе с очередью выгрузок реши, что важнее пользователю: быстрее получить первые результаты или уложиться в сроки. Затем сравни два порядка на одинаковом списке. Для кеша отдельно сравни попадания на записанной последовательности запросов.",
    tasks: [
      {
        id: "observe-then-select",
        title: "Посмотреть первые варианты и выбрать следующий лучший",
        prompt: "Даны оценки по порядку поступления. Первые observe вариантов только наблюдай. Затем выбери первый вариант, который строго лучше всех просмотренных во время наблюдения. Верни его индекс или null, если такого нет. 0 ≤ observe ≤ длина массива.",
        example: ["firstBetter([3,2,5,7], 1)", 2],
        check: ["Что вернёт firstBetter([4,8,5,7,9,10], 2)?", 4],
        hint: "Сначала найди максимум среди вариантов наблюдения. Потом применяй его как порог.",
        explanation: "Первые два варианта дают порог 8. Оценки 5 и 7 его не проходят. Первая оценка выше порога — 9 на индексе 4. Значение 10 придёт позже, но решение принимается в момент появления 9.",
        cost: "Время O(n) · Память O(1)",
        code: `function firstBetter(scores: number[], observe: number): number | null {
  let threshold = -Infinity;
  for (let i = 0; i < observe; i++) threshold = Math.max(threshold, scores[i]);
  for (let i = observe; i < scores.length; i++) {
    if (scores[i] > threshold) return i;
  }
  return null;
}`,
      },
      {
        id: "explore-or-repeat",
        title: "Выбрать знакомый или новый вариант",
        prompt: "Даны фиксированные оценки непустого набора. Для каждой пары [chance,draw] с числами от 0 до 1 исключительно отработай один выбор. Если chance < epsilon, возьми индекс floor(draw × размер). Иначе возьми индекс наибольшей оценки, при равенстве первый. Верни все индексы.",
        example: ["chooseOffers([4,9], 0.2, [[0.1,0],[0.2,0]])", [0, 1]],
        check: ["Что вернёт chooseOffers([6,8,8,2], 0.25, [[0.1,0.9],[0.25,0.1],[0.8,0.1],[0.24,0.3]])?", [3, 1, 1, 1]],
        hint: "Найди лучшую оценку один раз. Сравнивай с epsilon отдельно для каждого выбора.",
        explanation: "Первая вероятность меньше порога, поэтому 0,9 выбирает индекс 3. Вторая равна порогу и третья больше него, в обоих случаях берём первую 8. Последняя вероятность снова ведёт к исследованию, а 0,3 даёт индекс 1.",
        cost: "Время O(n + q) · Память O(1) без результата",
        code: `function chooseOffers(scores: number[], epsilon: number, trials: [number, number][]): number[] {
  let best = 0;
  for (let i = 1; i < scores.length; i++) {
    if (scores[i] > scores[best]) best = i;
  }
  return trials.map(([chance, draw]) => chance < epsilon ? Math.floor(draw * scores.length) : best);
}`,
      },
      {
        id: "shortest-task-first",
        title: "Уменьшить сумму времени завершения",
        prompt: "Все задачи [имя, длительность] готовы в момент 0. Исполнитель один, прерывать задачи нельзя. Верни [имена в оптимальном порядке, сумму моментов завершения]. При равной длительности сохрани порядок входа.",
        example: ['completionSummary([["a",8],["b",1],["c",2]])', [["b", "c", "a"], 15]],
        check: ['Что вернёт completionSummary([["icons",4],["theme",2],["menu",2],["charts",5]])?', [["theme", "menu", "icons", "charts"], 27]],
        hint: "Сравни два соседних задания, одно короткое и одно длинное. Что изменится, если поменять их местами?",
        explanation: "Первые две задачи занимают по две минуты, поэтому theme сохраняет первое место перед menu. Далее идут icons и charts. Они завершатся на минутах 2, 4, 8 и 13. Если длинная задача идёт перед короткой, обмен ускоряет первое завершение и оставляет время конца обеих прежним.",
        cost: "Время O(n log(n + 1)) при сортировке сравнением · Память O(n)",
        code: `function completionSummary(jobs: [string, number][]): [string[], number] {
  const ordered = jobs.slice().sort((a, b) => a[1] - b[1]);
  let elapsed = 0;
  let total = 0;
  for (const [, duration] of ordered) {
    elapsed += duration;
    total += elapsed;
  }
  return [ordered.map(([name]) => name), total];
}`,
      },
      {
        id: "earliest-deadline-lateness",
        title: "Уменьшить самое большое опоздание",
        prompt: "Даны задачи [длительность, крайний срок], все доступны в момент 0. Исполнитель один, без прерываний. Верни минимально возможное максимальное опоздание. Если все успевают, ответ 0.",
        example: ["latestLateness([[4,5],[1,2]])", 0],
        check: ["Что вернёт latestLateness([[3,5],[2,3],[4,9],[2,8]])?", 2],
        hint: "Поставь сначала задачи с ближайшими крайними сроками.",
        explanation: "Сроки идут 3, 5, 8 и 9. Завершения будут в моменты 2, 5, 7 и 11. Первые три укладываются, последняя опаздывает на две минуты. Обмен соседних задач, где более поздний срок стоит первым, не увеличивает максимальное опоздание.",
        cost: "Время O(n log(n + 1)) · Память O(n) для копии",
        code: `function latestLateness(jobs: [number, number][]): number {
  const ordered = jobs.slice().sort((a, b) => a[1] - b[1]);
  let time = 0;
  let largest = 0;
  for (const [duration, deadline] of ordered) {
    time += duration;
    largest = Math.max(largest, time - deadline);
  }
  return largest;
}`,
      },
      {
        id: "offline-cache-misses",
        title: "Посчитать промахи, когда будущие запросы уже известны",
        prompt: "Дана последовательность запросов и неотрицательная целая вместимость пустого кеша. При промахе надо загрузить ключ. Если нет места, убери тот ключ, чей следующий запрос дальше всего или которого больше не будет. Верни число промахов.",
        example: ['offlineMisses(["a","a","b"], 1)', 2],
        check: ['Что вернёт offlineMisses(["a","b","c","a","b","c","a"], 2)?', 5],
        hint: "Пройди запросы справа налево и запиши следующее появление каждого ключа.",
        explanation: "Первые запросы a, b и c дают три промаха. Для c освобождаем b, потому что a понадобится раньше. Следующее a попадает в кеш. Запрос b промахивается и вытесняет a, чтобы оставить c для ближайшего запроса. C попадает, последнее a снова промахивается. В сумме пять загрузок.",
        cost: "Время O(n(1 + min(n,k))) для вместимости k · Память O(n)",
        code: `function offlineMisses(requests: string[], capacity: number): number {
  if (capacity === 0) return requests.length;
  const next = new Array<number>(requests.length);
  const last = new Map<string, number>();
  for (let i = requests.length - 1; i >= 0; i--) {
    next[i] = last.get(requests[i]) ?? Infinity;
    last.set(requests[i], i);
  }

  const cache = new Map<string, number>();
  let misses = 0;
  requests.forEach((key, i) => {
    if (!cache.has(key)) {
      misses++;
      if (cache.size === capacity) {
        let farthest: string | undefined;
        let farthestUse = -1;
        for (const [stored, use] of cache) {
          if (use > farthestUse) {
            farthest = stored;
            farthestUse = use;
          }
        }
        cache.delete(farthest!);
      }
    }
    cache.set(key, next[i]);
  });
  return misses;
}`,
      },
    ],
  },
  kadane: {
    web: "Пусть график хранит изменения показателя по дням. Кадане находит непрерывный период с наибольшим итоговым приростом. Если нужно подсветить его на графике, сохраняй начало и конец вместе с суммой.",
    tasks: [
      {
        id: "kadane-max-sum",
        title: "Найти максимальную сумму отрезка",
        prompt: "В непустом массиве целых чисел выбери непустой непрерывный отрезок с наибольшей суммой. Верни сумму. Числа и суммы помещаются в безопасные целые JavaScript.",
        example: ["maxSectionSum([4,-7,5,2])", 7],
        check: ["Что вернёт maxSectionSum([-8,-3,-6,-2,-5])?", -2],
        hint: "Начни с первого числа. Сумма пустого отрезка в этой задаче не участвует.",
        explanation: "Все числа отрицательны, поэтому каждое продление уменьшает сумму. После −8 выгоднее начать с −3. Позже на −2 получаем новый рекорд. Прибавление соседей к нему сделало бы результат меньше, поэтому ответ — сумма одиночного −2.",
        cost: "Время O(n) · Вспомогательная память O(1)",
        code: `function maxSectionSum(values: number[]): number {
  let ending = values[0];
  let best = ending;
  for (let i = 1; i < values.length; i++) {
    const value = values[i];
    ending = Math.max(value, ending + value);
    best = Math.max(best, ending);
  }
  return best;
}`,
      },
      {
        id: "kadane-section-borders",
        title: "Вернуть границы лучшего отрезка",
        prompt: "Дан непустой массив целых чисел. Верни [начало, конец] отрезка с наибольшей суммой, где правая граница исключается. При равной сумме выбирай меньшее начало, затем меньший конец. Суммы помещаются в безопасные целые JavaScript.",
        example: ["bestSection([4,-7,5,2])", [2, 4]],
        check: ["Что вернёт bestSection([0,2,-2,2,-1])?", [0, 2]],
        hint: "Нулевую накопленную сумму выгодно сохранить, если при равенстве важнее раннее начало.",
        explanation: "Первые два числа дают 2. Отрезок [0,4) тоже даёт 2 и имеет то же начало, но заканчивается позже. Одиночные двойки тоже дают 2, зато начинаются позже. У текущего отрезка с нулевой суммой сохраняем раннее начало, а рекорд обновляем только при улучшении.",
        cost: "Время O(n) · Вспомогательная память O(1)",
        code: `function bestSection(values: number[]): [number, number] {
  let start = 0;
  let ending = values[0];
  let best = ending;
  let bounds: [number, number] = [0, 1];

  for (let i = 1; i < values.length; i++) {
    if (ending < 0) {
      ending = values[i];
      start = i;
    } else {
      ending += values[i];
    }
    if (ending > best) {
      best = ending;
      bounds = [start, i + 1];
    }
  }
  return bounds;
}`,
      },
      {
        id: "kadane-circular-sum",
        title: "Найти лучший отрезок в кольце",
        prompt: "Непустой массив зациклен: за последней позицией идёт первая. Выбери непустой непрерывный отрезок максимальной суммы, проходя каждую позицию не более одного раза. Числа и суммы помещаются в безопасные целые JavaScript.",
        example: ["maxCircularSum([5,-3,5])", 10],
        check: ["Что вернёт maxCircularSum([6,-5,4,-1,3])?", 12],
        hint: "У отрезка через границу есть дополнение внутри массива. Вычти из общей суммы самое невыгодное дополнение.",
        explanation: "Весь массив даёт 7. Если пропустить −5, остаётся непрерывный путь по кольцу 4, −1, 3, 6 с суммой 12. Алгоритм сравнивает такой обход с обычным максимумом. Если все числа отрицательны, берём наибольшее из них, чтобы не получить пустой отрезок.",
        cost: "Время O(n) · Вспомогательная память O(1)",
        code: `function maxCircularSum(values: number[]): number {
  let endingMax = values[0], endingMin = values[0];
  let bestMax = values[0], bestMin = values[0];
  let total = values[0];

  for (let i = 1; i < values.length; i++) {
    const value = values[i];
    endingMax = Math.max(value, endingMax + value);
    endingMin = Math.min(value, endingMin + value);
    bestMax = Math.max(bestMax, endingMax);
    bestMin = Math.min(bestMin, endingMin);
    total += value;
  }
  return bestMax < 0 ? bestMax : Math.max(bestMax, total - bestMin);
}`,
      },
      {
        id: "best-ordered-gap",
        title: "Найти максимальный прирост между двумя днями",
        prompt: "Выбери два дня, чтобы более позднее значение минус раннее было максимальным. Можно пропустить выбор и получить 0. Верни наибольший прирост.",
        example: ["bestTradeGap([8,2,6,3,7])", 5],
        check: ["Что вернёт bestTradeGap([9,4,6,1,5,8])?", 7],
        hint: "Для текущего дня сравни значение с минимальным из предыдущих дней.",
        explanation: "При значении 6 сравниваем его с ранней четвёркой и получаем 2. Позже появляется 1, которая становится новым минимумом. Из 5 выходит прирост 4, а из последней 8 — прирост 7. Текущий минимум используется только для последующих дней.",
        cost: "Время O(n) · Вспомогательная память O(1)",
        code: `function bestTradeGap(values: number[]): number {
  let smallest = Infinity;
  let best = 0;
  for (const value of values) {
    best = Math.max(best, value - smallest);
    smallest = Math.min(smallest, value);
  }
  return best;
}`,
      },
      {
        id: "kadane-max-product",
        title: "Найти отрезок с наибольшим произведением",
        prompt: "В непустом массиве целых чисел найди максимальное произведение непустого непрерывного отрезка. Все промежуточные произведения помещаются в безопасные целые JavaScript.",
        example: ["maxSectionProduct([-3,2,-2])", 12],
        check: ["Что вернёт maxSectionProduct([-2,3,-4,0,-2,-5])?", 24],
        hint: "Храни два произведения, заканчивающихся здесь. Отрицательное число меняет их роли местами.",
        explanation: "После 3 одно из возможных произведений равно −6. При умножении на −4 оно становится 24. Ноль обрывает эту цепочку. В конце −2 и −5 дают 10, что меньше рекорда. Поэтому на каждом шаге нужны и максимум, и минимум.",
        cost: "Время O(n) · Вспомогательная память O(1)",
        code: `function maxSectionProduct(values: number[]): number {
  let high = values[0];
  let low = values[0];
  let best = values[0];
  for (let i = 1; i < values.length; i++) {
    const value = values[i];
    const a = high * value;
    const b = low * value;
    high = Math.max(value, a, b);
    low = Math.min(value, a, b);
    best = Math.max(best, high);
  }
  return best;
}`,
      },
    ],
  },
  "matrix-traversal": {
    web: "В редакторе игрового поля при повороте сохраняй новые координаты самих клеток, чтобы коллизии и выделение работали после поворота. В таблице транспонирование полезно, если нужно поменять местами строки и колонки вместе с их данными.",
    tasks: [
      {
        id: "matrix-transpose",
        title: "Поменять строки и столбцы местами",
        prompt: "Верни новую прямоугольную матрицу, где элемент на позиции [r,c] переходит на [c,r]. Если строк или столбцов нет, верни [].",
        example: ["transposeGrid([[1,2,3],[4,5,6]])", [[1, 4], [2, 5], [3, 6]]],
        check: ["Что вернёт transposeGrid([[7],[8],[9]])?", [[7, 8, 9]]],
        hint: "Возьми каждый прежний столбец и собери из него новую строку.",
        explanation: "У исходной матрицы один столбец, поэтому в результате будет одна строка. В ней сверху вниз собран прежний столбец из 7, 8 и 9. Количество клеток сохраняется.",
        cost: "Время O(R·C + 1) · Память O(R·C + 1) с результатом для непустой прямоугольной матрицы",
        code: `function transposeGrid(grid: number[][]): number[][] {
  const width = grid[0]?.length ?? 0;
  return Array.from({ length: width }, (_, col) => grid.map(row => row[col]));
}`,
      },
      {
        id: "matrix-clockwise",
        title: "Повернуть квадрат на 90° на месте",
        prompt: "Дан квадрат из чисел. Поверни его по часовой стрелке, изменив исходный массив без второй матрицы. Верни тот же массив.",
        example: ["rotateClockwise([[4,8],[2,6]])", [[2, 4], [6, 8]]],
        check: ["Что вернёт rotateClockwise([[0,1,2],[3,4,5],[6,7,8]])?", [[6, 3, 0], [7, 4, 1], [8, 5, 2]]],
        hint: "Обменивай клетки по обе стороны главной диагонали, затем переверни каждую строку.",
        explanation: "После обмена координат первая строка — [0,3,6], вторая — [1,4,7], третья — [2,5,8]. Разворот каждой строки переносит бывшие нижние элементы налево. Диагональные клетки на первом шаге обменивать не нужно.",
        cost: "Время O(n²) · Вспомогательная память O(1)",
        code: `function rotateClockwise(grid: number[][]): number[][] {
  for (let r = 0; r < grid.length; r++) {
    for (let c = r + 1; c < grid.length; c++) {
      [grid[r][c], grid[c][r]] = [grid[c][r], grid[r][c]];
    }
  }
  for (const row of grid) row.reverse();
  return grid;
}`,
      },
      {
        id: "matrix-spiral-order",
        title: "Прочитать матрицу по спирали",
        prompt: "Верни значения прямоугольной матрицы по спирали. Начни в левом верхнем углу и двигайся сначала вправо. Каждую клетку прочитай ровно один раз.",
        example: ["spiralRead([[1,2],[3,4]])", [1, 2, 4, 3]],
        check: ["Что вернёт spiralRead([[1,2,3,4],[5,6,7,8],[9,10,11,12]])?", [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]],
        hint: "После обработки каждой стороны сдвигай её границу. Перед нижней строкой и левым столбцом проверь, остались ли клетки.",
        explanation: "Сначала читаем верх: 1, 2, 3, 4. Справа идут 8 и 12. Снизу возвращаемся через 11, 10, 9, затем поднимаемся до 5. Внутри остаётся только полоска 6, 7. Проверки границ не дают прочитать её второй раз.",
        cost: "Время O(R·C + 1) · Вспомогательная память O(1) без результата",
        code: `function spiralRead(grid: number[][]): number[] {
  let top = 0, bottom = grid.length - 1;
  let left = 0, right = (grid[0]?.length ?? 0) - 1;
  const result: number[] = [];

  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) result.push(grid[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) result.push(grid[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) result.push(grid[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) result.push(grid[r][left]);
      left++;
    }
  }
  return result;
}`,
      },
      {
        id: "matrix-zero-lines",
        title: "Обнулить строки и столбцы с нулём",
        prompt: "Если в исходной прямоугольной матрице клетка равна 0, обнули всю её строку и весь её столбец. Новые нули не должны распространяться дальше. Измени исходный массив и верни его.",
        example: ["zeroLines([[1,0],[3,4]])", [[0, 0], [3, 0]]],
        check: ["Что вернёт zeroLines([[1,2,0,4],[5,6,7,8],[0,10,11,12]])?", [[0, 0, 0, 0], [0, 6, 0, 8], [0, 0, 0, 0]]],
        hint: "Запоминай нужные строки в первом столбце, а нужные столбцы — в первой строке.",
        explanation: "В исходнике нули стоят на [0,2] и [2,0]. Значит полностью обнуляются строки 0 и 2, а в средней строке меняются только столбцы 0 и 2. Первую строку и первый столбец используем как метки и для них отдельно помним, были ли там настоящие нули.",
        cost: "Время O(R·C + 1) · Вспомогательная память O(1)",
        code: `function zeroLines(grid: number[][]): number[][] {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  if (cols === 0) return grid;
  const firstRow = grid[0].includes(0);
  const firstCol = grid.some(row => row[0] === 0);

  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      if (grid[r][c] === 0) {
        grid[r][0] = 0;
        grid[0][c] = 0;
      }
    }
  }
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      if (grid[r][0] === 0 || grid[0][c] === 0) grid[r][c] = 0;
    }
  }
  if (firstRow) grid[0].fill(0);
  if (firstCol) for (const row of grid) row[0] = 0;
  return grid;
}`,
      },
      {
        id: "sorted-matrix-search",
        title: "Найти значение в упорядоченной матрице",
        prompt: "Каждая строка и каждый столбец прямоугольной матрицы отсортированы по неубыванию. Верни true, если цель встречается в матрице, иначе false.",
        example: ["sortedGridHas([[1,5],[3,8]], 5)", true],
        check: ["Что вернёт sortedGridHas([[1,4,8],[2,6,11],[3,9,13]], 10)?", false],
        hint: "Начни с верхней правой клетки. Маленькое число исключает текущую строку, большое — текущий столбец.",
        explanation: "Начинаем с 8. Она меньше 10, спускаемся на 11. У 11 весь столбец ниже уже слишком большой, двигаемся влево к 6. Затем проверяем 9. Она тоже меньше 10, а ниже строк нет. Все остальные клетки уже исключены.",
        cost: "Время O(R + C + 1) · Вспомогательная память O(1)",
        code: `function sortedGridHas(grid: number[][], target: number): boolean {
  let row = 0;
  let col = (grid[0]?.length ?? 0) - 1;
  while (row < grid.length && col >= 0) {
    const value = grid[row][col];
    if (value === target) return true;
    if (value < target) row++;
    else col--;
  }
  return false;
}`,
      },
    ],
  },
  palindromes: {
    web: "Проверка симметрии полезна в строковых задачах, редакторах головоломок и для тренировки граничных случаев. Если вход может содержать буквы с диакритикой или сложные эмодзи, заранее реши, что считать одним символом. В этих упражнениях используем ASCII.",
    tasks: [
      {
        id: "palindrome-normalized",
        title: "Проверить фразу на симметрию",
        prompt: "Дана ASCII-строка. Считай только буквы и цифры, регистр игнорируй. Верни true, если оставшиеся символы симметричны. Пустая последовательность подходит.",
        example: ['isTextPalindrome("Level!")', true],
        check: ['Что вернёт isTextPalindrome("No lemon, no melon!")?', true],
        hint: "Два указателя идут к середине. Пропускай знаки по краям и сравнивай только нужные символы.",
        explanation: "Пробелы, запятую и восклицательный знак пропускаем. Крайние буквы дают пары n и n, o и o. В середине оставшаяся последовательность тоже совпадает попарно. Можно проверить это, не собирая отдельную очищенную строку.",
        cost: "Время O(n) · Вспомогательная память O(1)",
        code: `function isTextPalindrome(text: string): boolean {
  const letterOrDigit = /[a-z0-9]/i;
  let left = 0;
  let right = text.length - 1;

  while (left < right) {
    if (!letterOrDigit.test(text[left])) {
      left++;
    } else if (!letterOrDigit.test(text[right])) {
      right--;
    } else {
      if (text[left].toLowerCase() !== text[right].toLowerCase()) return false;
      left++;
      right--;
    }
  }
  return true;
}`,
      },
      {
        id: "longest-palindrome-center",
        title: "Найти самый длинный палиндром от центра",
        prompt: "Найди самый длинный симметричный непрерывный фрагмент ASCII-строки. Если таких несколько, верни самый ранний. Для пустой строки верни пустую строку.",
        example: ['longestMirror("zabbay")', "abba"],
        check: ['Что вернёт longestMirror("abacdc")?', "aba"],
        hint: "Попробуй каждый центр на букве и между буквами. Запоминай длину и начало лучшего результата.",
        explanation: "Центр на b раскрывается в aba, центр на d в cdc. Обе длины равны трём, начало aba раньше. Центры между буквами здесь не дают более длинного фрагмента. Для строки с bb такой центр уже был бы важен.",
        cost: "Время O(n² + 1) · Вспомогательная память O(1) без результата",
        code: `function longestMirror(text: string): string {
  let start = 0;
  let best = 0;
  function expand(l: number, r: number): void {
    while (l >= 0 && r < text.length && text[l] === text[r]) {
      l--;
      r++;
    }
    const length = r - l - 1;
    if (length > best || (length === best && l + 1 < start)) {
      start = l + 1;
      best = length;
    }
  }

  for (let center = 0; center < text.length; center++) {
    expand(center, center);
    expand(center, center + 1);
  }
  return text.slice(start, start + best);
}`,
      },
      {
        id: "count-palindrome-substrings",
        title: "Посчитать все симметричные фрагменты",
        prompt: "Посчитай непустые палиндромные подстроки ASCII-строки длиной до 10 000. Одинаковый текст на разных позициях считается отдельно.",
        example: ['palindromeCount("aaa")', 6],
        check: ['Что вернёт palindromeCount("abba")?', 6],
        hint: "При каждом успешном расширении получается ровно один новый отрезок с данным центром.",
        explanation: "Каждая из четырёх букв сама по себе подходит. Центр между двумя b даёт сначала bb, затем abba. У каждого из этих фрагментов один центр, поэтому при обходе он засчитывается ровно один раз.",
        cost: "Время O(n² + 1) · Вспомогательная память O(1)",
        code: `function palindromeCount(text: string): number {
  let total = 0;
  function expand(left: number, right: number): void {
    while (left >= 0 && right < text.length && text[left] === text[right]) {
      total++;
      left--;
      right++;
    }
  }
  for (let i = 0; i < text.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }
  return total;
}`,
      },
      {
        id: "minimum-palindrome-cuts",
        title: "Разрезать строку на палиндромы",
        prompt: "Найди минимальное число разрезов, чтобы каждый получившийся непустой кусок ASCII-строки читался одинаково в обе стороны. Для пустой строки ответ 0.",
        example: ['minPalindromeCuts("aab")', 1],
        check: ['Что вернёт minPalindromeCuts("abacdcx")?', 2],
        hint: "Если отрезок палиндромный, можешь поставить его последним и использовать готовый лучший ответ для начала строки.",
        explanation: "Куски aba, cdc и x дают два разреза. Фрагмент с последней x может быть только одиночным, потому что второй x нет. Перед ним abacdc целиком не палиндром, поэтому одного разреза мало. Таблица проверяет все подходящие последние куски.",
        cost: "Время O(n² + 1) · Память O(n² + 1)",
        code: `function minPalindromeCuts(text: string): number {
  const n = text.length;
  if (n === 0) return 0;
  const palindrome = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const parts = new Array<number>(n + 1).fill(Infinity);
  parts[0] = 0;

  for (let end = 0; end < n; end++) {
    for (let begin = 0; begin <= end; begin++) {
      if (text[begin] === text[end] && (end - begin < 2 || palindrome[begin + 1][end - 1])) {
        palindrome[begin][end] = true;
        parts[end + 1] = Math.min(parts[end + 1], parts[begin] + 1);
      }
    }
  }
  return parts[n] - 1;
}`,
      },
      {
        id: "manacher-length",
        title: "Найти длину палиндрома алгоритмом Манакера",
        prompt: "Верни длину самой длинной палиндромной подстроки ASCII-строки за линейное время. Пустая строка даёт 0.",
        example: ['manacherLength("qaba")', 3],
        check: ['Что вернёт manacherLength("mabcddcbay")?', 8],
        hint: "Вставь условный разделитель между всеми буквами. Внутри уже известного палиндрома используй радиус зеркальной позиции.",
        explanation: "У abcddcba центр между буквами d, и он расширяется до длины 8. Снаружи m и y различаются. Разделители дают центру между буквами собственную позицию. Пока новый центр внутри известной границы, часть пар уже доказана симметрией и повторно сравнивать их не нужно.",
        cost: "Время O(n + 1) · Память O(n + 1)",
        code: `function manacherLength(text: string): number {
  const extended: (string | null)[] = [null];
  for (const letter of text) extended.push(letter, null);
  const radius = new Array<number>(extended.length).fill(0);
  let center = 0;
  let right = 0;
  let best = 0;

  for (let i = 0; i < extended.length; i++) {
    if (i < right) radius[i] = Math.min(radius[2 * center - i], right - i);
    while (
      i - radius[i] - 1 >= 0
      && i + radius[i] + 1 < extended.length
      && extended[i - radius[i] - 1] === extended[i + radius[i] + 1]
    ) {
      radius[i]++;
    }
    if (i + radius[i] > right) {
      center = i;
      right = i + radius[i];
    }
    best = Math.max(best, radius[i]);
  }
  return best;
}`,
      },
    ],
  },
  "binary-search-answer": {
    web: "Для импорта данных можно искать самый маленький размер порции, который укладывается в лимит запусков. Сначала напиши функцию проверки одного размера. Проверь на соседних размерах, что допустимость меняется только один раз.",
    tasks: [
      {
        id: "minimum-batch-size",
        title: "Подобрать минимальный размер пакета",
        prompt: "Даны размеры файлов, положительные целые числа до 10⁹. За запуск можно обработать до size записей одного файла. Найди минимальный size, чтобы уложиться в maxRuns запусков. Верни null, если запусков меньше числа файлов, и 0 для пустого набора. maxRuns — неотрицательное целое.",
        example: ["minBatchSize([3,8,6], 5)", 4],
        check: ["Что вернёт minBatchSize([7,11,8], 6)?", 6],
        hint: "Один файл требует ceil(длина / размер). Сложи число запусков для всех файлов.",
        explanation: "Размер 5 требует 2, 3 и 2 запуска, семь суммарно. Размер 6 требует по два запуска на каждый файл. Любой меньший размер не улучшит результат, значит 6 — первая подходящая граница.",
        cost: "Время O(n log(M + 1)) для максимального размера файла M · Вспомогательная память O(1)",
        code: firstFeasibleCode + "\n\n" + `function minBatchSize(files: number[], maxRuns: number): number | null {
  if (files.length === 0) return 0;
  if (maxRuns < files.length) return null;
  let largest = 1;
  for (const file of files) largest = Math.max(largest, file);

  return firstFeasible(1, largest, size => {
    let runs = 0;
    for (const file of files) {
      runs += Math.ceil(file / size);
      if (runs > maxRuns) return false;
    }
    return true;
  });
}`,
      },
      {
        id: "minimum-ready-day",
        title: "Найти день, когда хватит соседних клеток",
        prompt: "Для каждой клетки указано, в какой целый день от 0 до 10⁹ она станет доступна и останется доступной. Нужно собрать groups непересекающихся цепочек из length соседних доступных клеток. groups и length — положительные целые. Верни первый подходящий день или null, если клеток слишком мало.",
        example: ["smallestDay([1,4,2,5,3], 2, 2)", 5],
        check: ["Что вернёт smallestDay([1,6,2,3,7,2,2], 2, 2)?", 3],
        hint: "Для заданного дня иди слева направо и закрывай цепочку, как только набрал нужную длину.",
        explanation: "На день 2 подходит только пара в конце. На день 3 открывается ещё пара на позициях 2 и 3. Получаем две разные цепочки, и в более поздний день они останутся доступны. Поэтому ищем первую дату, прошедшую проверку.",
        cost: "Время O(n(log(D + 1) + 1)) для разницы между первой и последней датой D · Память O(1)",
        code: firstFeasibleCode + "\n\n" + `function smallestDay(days: number[], groups: number, length: number): number | null {
  if (groups > Math.floor(days.length / length)) return null;
  let first = days[0], last = days[0];
  for (const day of days) {
    first = Math.min(first, day);
    last = Math.max(last, day);
  }

  return firstFeasible(first, last, day => {
    let run = 0, count = 0;
    for (const ready of days) {
      run = ready <= day ? run + 1 : 0;
      if (run === length) {
        count++;
        if (count === groups) return true;
        run = 0;
      }
    }
    return false;
  });
}`,
      },
      {
        id: "max-minimum-sensor-gap",
        title: "Разместить датчики с наибольшим минимальным зазором",
        prompt: "Даны разные целые координаты до 10⁹ по модулю. Выбери k точек, 2 ≤ k ≤ число позиций. Максимизируй минимальное расстояние между соседними выбранными точками. Верни это расстояние.",
        example: ["largestGap([1,2,5,8], 3)", 3],
        check: ["Что вернёт largestGap([0,3,4,7,10], 4)?", 3],
        hint: "Для проверяемого расстояния ставь каждый датчик как можно раньше. Ищи первую невозможную дистанцию и отступи на единицу.",
        explanation: "Расстояние 3 получается, например, в точках 0, 3, 7, 10. Чтобы выдержать 4, после 0 можно взять 4, а потом только 10. Четырёх мест уже нет. Если дистанцию 4 не выдержать, любое большее число тоже не подойдёт.",
        cost: "Время O(n log(n + 1) + n log(S + 1)) для размаха координат S · Память O(n) для копии",
        code: firstFeasibleCode + "\n\n" + `function largestGap(positions: number[], k: number): number {
  const sorted = positions.slice().sort((a, b) => a - b);
  const span = sorted[sorted.length - 1] - sorted[0];
  const firstImpossible = firstFeasible(0, span + 1, gap => {
    let last = sorted[0];
    let count = 1;
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] - last >= gap) {
        last = sorted[i];
        count++;
        if (count === k) return false;
      }
    }
    return true;
  });
  return firstImpossible - 1;
}`,
      },
      {
        id: "kth-pair-distance",
        title: "Найти k-е расстояние между парой чисел",
        prompt: "Даны целые числа по модулю до 10⁹, длина массива от 2 до 100 000. Между любыми двумя разными позициями расстояние равно модулю разности чисел. Отсортируй расстояния мысленно с учётом повторов и верни k-е, считая с 1. k корректно.",
        example: ["kthPairDistance([1,1,4], 2)", 3],
        check: ["Что вернёт kthPairDistance([1,3,3,7], 4)?", 4],
        hint: "Для пробного расстояния посчитай число пар не дальше него. В отсортированном массиве это можно сделать двумя указателями.",
        explanation: "До расстояния 2 включительно есть три пары: между двумя тройками и от единицы до каждой из троек. Когда граница становится 4, добавляются две пары с 7. Четвёртое расстояние впервые попадает в подсчёт именно при 4.",
        cost: "Время O(n log(n + 1) + n log(S + 1)) сверху при S ≥ 1 · Память O(n) для копии",
        code: firstFeasibleCode + "\n\n" + `function kthPairDistance(values: number[], k: number): number {
  const sorted = values.slice().sort((a, b) => a - b);
  return firstFeasible(0, sorted[sorted.length - 1] - sorted[0], distance => {
    let left = 0;
    let pairs = 0;
    for (let right = 1; right < sorted.length; right++) {
      while (sorted[right] - sorted[left] > distance) left++;
      pairs += right - left;
      if (pairs >= k) return true;
    }
    return false;
  });
}`,
      },
      {
        id: "minimize-largest-gap",
        title: "Уменьшить самый большой зазор вставками",
        prompt: "Даны минимум две строго возрастающие целые координаты до 10⁹ по модулю. Можно вставить до k новых точек с целыми координатами между имеющимися. Верни наименьший возможный максимальный зазор между соседями. k — неотрицательное целое.",
        example: ["minimumMaxGap([0,9,14], 2)", 5],
        check: ["Что вернёт minimumMaxGap([0,8,14], 2)?", 4],
        hint: "Чтобы разбить отрезок длины d на части длины не больше limit, требуется ceil(d / limit) − 1 вставок.",
        explanation: "Зазоры равны 8 и 6. Чтобы не превышать 4, в каждый достаточно вставить по точке. Для границы 3 зазор 8 требует две вставки, а 6 ещё одну. Трёх точек нет, поэтому минимальная допустимая граница равна 4.",
        cost: "Время O(n log(G + 1)) для исходного максимального зазора G · Вспомогательная память O(1)",
        code: firstFeasibleCode + "\n\n" + `function minimumMaxGap(positions: number[], k: number): number {
  let largest = 1;
  for (let i = 1; i < positions.length; i++) {
    largest = Math.max(largest, positions[i] - positions[i - 1]);
  }
  return firstFeasible(1, largest, limit => {
    let added = 0;
    for (let i = 1; i < positions.length; i++) {
      added += Math.floor((positions[i] - positions[i - 1] - 1) / limit);
      if (added > k) return false;
    }
    return true;
  });
}`,
      },
    ],
  },
  "random-sampling": {
    web: "Чтобы показать карточки в случайном порядке, перемешай их копию один раз при запуске сценария. Для проверки передавай последовательность чисел генератора отдельно. Тогда можно воспроизвести и случай с первым элементом, и случай с последним.",
    tasks: [
      {
        id: "fisher-yates-deterministic",
        title: "Перемешать массив Фишером — Йетсом",
        prompt: "Верни перемешанную копию массива. Иди с конца от i = n − 1 до 1. Для каждого шага возьми очередное число x из draws и обменяй i с floor(x × (i + 1)). Все x от 0 включительно до 1 исключительно, чисел хватает на все шаги.",
        example: ["shuffleWithDraws([1,2,3], [0,0.75])", [3, 2, 1]],
        check: ["Что вернёт shuffleWithDraws([10,20,30,40], [0.25,0.9,0])?", [40, 10, 30, 20]],
        hint: "Можно обменивать позицию i только с индексом от 0 до i включительно.",
        explanation: "На первом шаге 0,25 даёт индекс 1, поэтому 20 и 40 меняются местами. На втором 0,9 даёт индекс 2, позиция меняется сама с собой. На последнем шаге 0 меняет первые две ячейки. Уже выбранный конец на каждом шаге остаётся нетронутым.",
        cost: "Время O(n + 1) · Вспомогательная память O(1) сверх выходной копии",
        code: `function shuffleWithDraws<T>(values: T[], draws: number[]): T[] {
  const copy = values.slice();
  let draw = 0;
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(draws[draw++] * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}`,
      },
      {
        id: "reservoir-single",
        title: "Выбрать один элемент из потока",
        prompt: "Первый элемент становится выбранным. Для каждого следующего возьми число x из draws. Если с учётом нового элемента прочитано seen значений и x < 1/seen, замени выбор. Все x в [0,1), чисел хватает. Пустой поток даёт null.",
        example: ['pickStream(["a","b","c"], [0.8,0.1])', "c"],
        check: ['Что вернёт pickStream(["a","b","c","d"], [0.4,0.6,0.1])?', "d"],
        hint: "Порог считается из числа прочитанных элементов, включая текущий.",
        explanation: "Сначала хранится a. На втором шаге 0,4 меньше 1/2, поэтому берём b. На третьем 0,6 больше 1/3, оставляем b. У d число 0,1 меньше 1/4, поэтому d становится итогом. Равномерные независимые числа дают каждому прочитанному элементу одинаковый шанс.",
        cost: "Время O(n + 1) · Дополнительная память O(1)",
        code: `function pickStream<T>(stream: Iterable<T>, draws: number[]): T | null {
  let chosen: T | null = null;
  let seen = 0;
  for (const item of stream) {
    seen++;
    if (seen === 1 || draws[seen - 2] < 1 / seen) chosen = item;
  }
  return chosen;
}`,
      },
      {
        id: "reservoir-many",
        title: "Поддерживать выборку из k элементов",
        prompt: "Первые k элементов потока складывай в выборку. Для каждого следующего бери очередной x из draws и считай j = floor(x × seen), где seen включает текущий элемент. Если j < k, замени ячейку j. Верни ячейки в текущем порядке. k — неотрицательное целое. Для k = 0 сразу верни []. Все x в [0,1), чисел хватает.",
        example: ["sampleStream([1,2,3,4], 2, [0.1,0.8])", [3, 2]],
        check: ["Что вернёт sampleStream([10,20,30,40,50], 2, [0.65,0.5,0.22])?", [10, 50]],
        hint: "Числа генератора начинают расходоваться только после заполнения выборки.",
        explanation: "Первые две ячейки содержат 10 и 20. Для 30 получаем floor(0,65 × 3) = 1, заменяем 20 на 30. Для 40 индекс 2 уже вне выборки. Для 50 индекс опять 1, так что вторая ячейка обновляется ещё раз.",
        cost: "Время O(n + 1) · Память O(min(n,k) + 1) с результатом",
        code: `function sampleStream<T>(stream: Iterable<T>, k: number, draws: number[]): T[] {
  if (k === 0) return [];
  const selected: T[] = [];
  let seen = 0;
  let draw = 0;
  for (const item of stream) {
    seen++;
    if (selected.length < k) {
      selected.push(item);
    } else {
      const index = Math.floor(draws[draw++] * seen);
      if (index < k) selected[index] = item;
    }
  }
  return selected;
}`,
      },
      {
        id: "weighted-ticket-selection",
        title: "Выбирать по целочисленным весам",
        prompt: "Каждому варианту принадлежит столько последовательных билетов, сколько задано его неотрицательным целым весом. Билеты начинаются с 0, их общая сумма помещается в безопасное целое. Для каждого корректного номера билета верни индекс варианта.",
        example: ["weightedIndexes([2,0,3], [0,1,2,4])", [0, 0, 2, 2]],
        check: ["Что вернёт weightedIndexes([0,3,1,2], [0,2,3,4,5])?", [1, 1, 2, 3, 3]],
        hint: "Найди первую префиксную сумму, которая строго больше номера билета.",
        explanation: "У позиции 0 билетов нет. Позиция 1 занимает билеты 0, 1 и 2, позиция 2 — билет 3, последняя — 4 и 5. Префиксные границы равны [0,3,4,6]. Строгое сравнение пропускает нулевые веса и корректно обрабатывает границы.",
        cost: "Время O(n + q log(n + 1)) для q билетов · Память O(n + 1) без ответов",
        code: firstFeasibleCode + "\n\n" + `function weightedIndexes(weights: number[], tickets: number[]): number[] {
  let total = 0;
  const borders = weights.map(weight => total += weight);
  return tickets.map(ticket =>
    firstFeasible(0, borders.length - 1, i => borders[i] > ticket),
  );
}`,
      },
      {
        id: "sample-matching-index",
        title: "Выбрать случайное вхождение значения",
        prompt: "Найди индекс одного вхождения target. Первое совпадение выбирается сразу. Для каждого следующего совпадения возьми очередное x из draws и замени выбор его индексом, если x < 1 / число совпадений с учётом текущего. При отсутствии совпадений верни null. Все x в [0,1), чисел хватает.",
        example: ["pickMatchingIndex([9,1,9,9], 9, [0.8,0.1])", 3],
        check: ["Что вернёт pickMatchingIndex([8,2,8,5,8,8], 8, [0.2,0.9,0.26])?", 2],
        hint: "Считай только совпадения. Остальные элементы не расходуют числа генератора.",
        explanation: "Восьмёрки стоят на позициях 0, 2, 4 и 5. После первого совпадения выбор меняется на 2, потому что 0,2 меньше 1/2. Затем 0,9 больше 1/3, а 0,26 больше 1/4. Последние два совпадения выбор не меняют.",
        cost: "Время O(n + 1) · Дополнительная память O(1)",
        code: `function pickMatchingIndex(values: number[], target: number, draws: number[]): number | null {
  let matches = 0;
  let chosen: number | null = null;
  for (let i = 0; i < values.length; i++) {
    if (values[i] !== target) continue;
    matches++;
    if (matches === 1 || draws[matches - 2] < 1 / matches) chosen = i;
  }
  return chosen;
}`,
      },
    ],
  },
};
