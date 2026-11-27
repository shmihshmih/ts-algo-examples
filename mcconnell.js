"use strict";

const prefixTableCode = `function prefixTable(pattern: string): number[] {
  const table = new Array<number>(pattern.length).fill(0);
  let matched = 0;

  for (let i = 1; i < pattern.length; i++) {
    while (matched > 0 && pattern[i] !== pattern[matched]) {
      matched = table[matched - 1];
    }
    if (pattern[i] === pattern[matched]) matched++;
    table[i] = matched;
  }
  return table;
}`;

const unionFindCode = `class DisjointSets {
  private parent: number[];
  private sizes: number[];

  constructor(count: number) {
    this.parent = Array.from({ length: count }, (_, i) => i);
    this.sizes = new Array<number>(count).fill(1);
  }

  find(node: number): number {
    while (this.parent[node] !== node) {
      this.parent[node] = this.parent[this.parent[node]];
      node = this.parent[node];
    }
    return node;
  }

  union(a: number, b: number): boolean {
    let rootA = this.find(a);
    let rootB = this.find(b);
    if (rootA === rootB) return false;

    if (this.sizes[rootA] < this.sizes[rootB]) {
      [rootA, rootB] = [rootB, rootA];
    }
    this.parent[rootB] = rootA;
    this.sizes[rootA] += this.sizes[rootB];
    return true;
  }
}`;

const bookPractice = {
  complexity: {
    web: "Если фильтр ищет товар в длинной ленте на каждое нажатие клавиши, посчитай, сколько записей проходит один запрос. Затем отдельно измерь вычисление и отрисовку. Сравни замеры на 100, 1 000 и 10 000 записей.",
    tasks: [
      {
        id: "linear-comparisons",
        title: "Посчитать сравнения при поиске",
        prompt: "Найди первое вхождение цели, просматривая числа слева направо. Верни [индекс, число сравнений с целью]. Если цели нет, верни индекс −1.",
        example: ["linearComparisons([2,7,9], 7)", [1, 2]],
        check: ["Что вернёт linearComparisons([4,2,2,9], 2)?", [1, 2]],
        hint: "Остановись при первом совпадении. Сравнение, на котором нашлось значение, тоже считается.",
        explanation: "Сравниваем цель 2 с первым числом 4 и идём дальше. На второй проверке встречаем 2 с индексом 1 и останавливаемся, хотя ниже есть ещё одна двойка. Индекс показывает позицию, а счётчик включает и последнее успешное сравнение.",
        cost: "Время Θ(1) в лучшем случае и Θ(n) в худшем при n ≥ 1 · Память O(1)",
        code: `function linearComparisons(nums: number[], target: number): [number, number] {
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === target) return [i, i + 1];
  }
  return [-1, nums.length];
}`,
      },
      {
        id: "pair-comparisons",
        title: "Оценить перебор всех пар",
        prompt: "Есть n карточек. Сравнивают каждую пару разных карточек ровно один раз. Верни число сравнений для целого n от 0 до 1 000 000.",
        example: ["pairComparisons(4)", 6],
        check: ["Что вернёт pairComparisons(7)?", 21],
        hint: "Для первой карточки есть n − 1 партнёров, для второй остаётся n − 2.",
        explanation: "У первой карточки шесть партнёров. У второй осталось пять, потому что её уже сравнили с первой. Следующие карточки добавляют четыре, три, две и одну пару. Другой способ посчитать то же самое — дать каждой из семи карточек шесть партнёров и поделить на два, так как каждую пару тогда посчитали бы дважды.",
        cost: "Формула вычисляется за O(1). Сам перебор пар требует Θ(n²) операций.",
        code: `function pairComparisons(n: number): number {
  return n * (n - 1) / 2;
}`,
      },
      {
        id: "halving-depth",
        title: "Найти глубину деления пополам",
        prompt: "Каждый шаг оставляет большую половину от текущего числа элементов. Верни число шагов до одного элемента. n — положительное безопасное целое.",
        example: ["halvingDepth(8)", 3],
        check: ["Что вернёт halvingDepth(9)?", 4],
        hint: "После шага размер равен ⌈n/2⌉. Остановись при n = 1.",
        explanation: "Девять пополам дают 4 и 5, оставляем 5. Дальше оставляем 3, затем 2, затем 1. Число 1 в конце уже делить не нужно. Считаем только переходы между размерами, их четыре.",
        cost: "Время Θ(log n) при n ≥ 2 · Память O(1)",
        code: `function halvingDepth(n: number): number {
  let steps = 0;
  while (n > 1) {
    n = Math.ceil(n / 2);
    steps++;
  }
  return steps;
}`,
      },
      {
        id: "merge-recurrence",
        title: "Свернуть рекуррентное соотношение",
        prompt: "Для степеней двойки определено T(1) = 0, T(n) = 2T(n/2) + n. Вычисли T(n), складывая работу уровней. Считай n ≤ 2³⁰.",
        example: ["mergeWork(4)", 8],
        check: ["Что вернёт mergeWork(16)?", 64],
        hint: "Число вызовов на каждом новом уровне удваивается, а размер каждого вызова уменьшается вдвое.",
        explanation: "На верхнем уровне одна задача размера 16. На следующем две по 8, затем четыре по 4 и восемь по 2. Каждый из этих уровней даёт 16 операций. Части размера 1 — это уже готовые элементы, их сложность здесь задана нулём. Складываем 16 четыре раза.",
        cost: "Вычисление ответа O(log n) · Память O(1). Моделируемая работа равна Θ(n log n) при n ≥ 2.",
        code: `function mergeWork(n: number): number {
  let work = 0;
  for (let size = n; size > 1; size /= 2) {
    work += n;
  }
  return work;
}`,
      },
      {
        id: "pairwise-extrema",
        title: "Найти минимум и максимум попарно",
        prompt: "В непустом массиве конечных чисел найди минимум и максимум. Сравнивай числа парами, чтобы уменьшить число сравнений. Верни [минимум, максимум, число сравнений чисел].",
        example: ["pairwiseExtrema([3,8,2])", [2, 8, 3]],
        check: ["Что вернёт pairwiseExtrema([4,9,2,6,1,8])?", [1, 9, 7]],
        hint: "После сравнения пары её меньшее число конкурирует только за минимум, а большее — только за максимум.",
        explanation: "После первой пары 4 и 9 знаем оба крайних значения за одно сравнение. В паре 2 и 6 только 2 может уменьшить минимум, а только 6 может увеличить максимум. На это нужны три сравнения. Одно сравнивает числа между собой, ещё два проверяют минимум и максимум. Последнюю пару 1 и 8 обрабатываем так же.",
        cost: "Время Θ(n), ровно ⌈3n/2⌉ − 2 сравнения · Память O(1)",
        code: `function pairwiseExtrema(nums: number[]): [number, number, number] {
  let min = nums[0];
  let max = nums[0];
  let comparisons = 0;
  let i = 1;

  if (nums.length % 2 === 0) {
    if (nums[1] < nums[0]) min = nums[1];
    else max = nums[1];
    comparisons = 1;
    i = 2;
  }

  for (; i < nums.length; i += 2) {
    let small = nums[i];
    let large = nums[i + 1];
    if (large < small) [small, large] = [large, small];
    if (small < min) min = small;
    if (large > max) max = large;
    comparisons += 3;
  }
  return [min, max, comparisons];
}`,
      },
    ],
  },
  "sorting-selection": {
    web: "В таблице сначала установи порядок по имени, затем отсортируй по приоритету стабильным способом. Равные приоритеты сохранят порядок имён. Если нужна одна медиана для диаграммы, вычисли её через выбор элемента вместо сортировки всех значений.",
    tasks: [
      {
        id: "stable-insertion",
        title: "Сортировка карточек вставками (insertion sort)",
        prompt: "Карточка записана парой [имя, приоритет]. Верни имена по возрастанию приоритета, сохраняя порядок карточек с одинаковыми приоритетами. Исходный массив не меняй.",
        example: ['insertionOrder([["A",3],["B",1],["C",3]])', ["B", "A", "C"]],
        check: ['Что вернёт insertionOrder([["м",2],["н",1],["р",2],["с",1]])?', ["н", "с", "м", "р"]],
        hint: "Сдвигай только карточки со строго большим приоритетом.",
        explanation: "Сначала стоит м с приоритетом 2. Карточка н с приоритетом 1 сдвигает её вправо. Карточка р имеет тот же приоритет, что и м, поэтому остаётся после неё. Карточка с сдвигает обе карточки приоритета 2, но останавливается после н с равным приоритетом. Так внутри каждой группы сохраняется исходный порядок.",
        cost: "Время Θ(n) для упорядоченного входа, Θ(n²) в худшем случае · Память O(n) для копии и результата",
        code: `function insertionOrder(cards: [string, number][]): string[] {
  const ordered = cards.slice();
  for (let i = 1; i < ordered.length; i++) {
    const card = ordered[i];
    let j = i;
    while (j > 0 && ordered[j - 1][1] > card[1]) {
      ordered[j] = ordered[j - 1];
      j--;
    }
    ordered[j] = card;
  }
  return ordered.map(([name]) => name);
}`,
      },
      {
        id: "partition-sort",
        title: "Быстрая сортировка (quicksort)",
        prompt: "Отсортируй массив конечных чисел по неубыванию на месте. Используй опорный элемент и разбиение двумя указателями. Верни тот же массив.",
        example: ["quickSorted([3,1,2])", [1, 2, 3]],
        check: ["Что вернёт quickSorted([5,1,5,-2,0])?", [-2, 0, 1, 5, 5]],
        hint: "После обмена передвинь оба указателя, даже если элементы равны опоре.",
        explanation: "В [5,1,5,−2,0] средний элемент 5 становится опорой. Левый указатель останавливается на первой 5, правый на 0. Меняем их местами и двигаем оба указателя. Следующий обмен переносит −2 левее второй 5. После разбиения нужно отдельно упорядочить часть [0,1,−2]. Обе пятёрки уже справа.",
        cost: "Время O(n log n) при сбалансированных разбиениях, O(n²) в худшем случае · Стек O(n) в худшем случае",
        code: `function quickSorted(nums: number[]): number[] {
  function sort(left: number, right: number): void {
    if (left >= right) return;
    const pivot = nums[left + Math.floor((right - left) / 2)];
    let i = left;
    let j = right;

    while (i <= j) {
      while (nums[i] < pivot) i++;
      while (nums[j] > pivot) j--;
      if (i <= j) {
        [nums[i], nums[j]] = [nums[j], nums[i]];
        i++;
        j--;
      }
    }
    sort(left, j);
    sort(i, right);
  }
  sort(0, nums.length - 1);
  return nums;
}`,
      },
      {
        id: "select-rank",
        title: "Быстрый выбор элемента по рангу (quickselect)",
        prompt: "Верни значение, которое стояло бы на позиции k после сортировки массива по неубыванию. Индексация с 0, k в пределах массива. Повторы занимают отдельные позиции. Исходный массив не меняй.",
        example: ["selectRank([7,2,5,1], 2)", 5],
        check: ["Что вернёт selectRank([6,4,1,4,8,2], 2)?", 4],
        hint: "Разбей текущую часть на значения меньше опоры, равные ей и больше неё.",
        explanation: "Опорой сначала становится 1. Значение 1 заняло бы первую позицию, а индекс 2 находится правее. Продолжаем только с большими числами. Когда опорой становится 4, видно, что меньше неё только 1 и 2. Две четвёрки занимают позиции 2 и 3, поэтому мы уже нашли ответ.",
        cost: "Время O(n²) в худшем случае с фиксированным правилом выбора опоры · Память O(n) для копии",
        code: `function selectRank(nums: number[], k: number): number {
  const copy = nums.slice();
  let left = 0;
  let right = copy.length - 1;

  while (left < right) {
    const pivot = copy[left + Math.floor((right - left) / 2)];
    let lower = left;
    let i = left;
    let upper = right;
    while (i <= upper) {
      if (copy[i] < pivot) {
        [copy[lower], copy[i]] = [copy[i], copy[lower]];
        lower++;
        i++;
      } else if (copy[i] > pivot) {
        [copy[i], copy[upper]] = [copy[upper], copy[i]];
        upper--;
      } else {
        i++;
      }
    }
    if (k < lower) right = lower - 1;
    else if (k > upper) left = upper + 1;
    else return pivot;
  }
  return copy[left];
}`,
      },
      {
        id: "heap-sort",
        title: "Пирамидальная сортировка (heapsort)",
        prompt: "Отсортируй конечные числа по неубыванию на месте с помощью максимальной двоичной кучи. В куче каждый родитель не меньше своих детей. Верни тот же массив.",
        example: ["heapSorted([3,7,2,4])", [2, 3, 4, 7]],
        check: ["Что вернёт heapSorted([9,-1,3,9,0])?", [-1, 0, 3, 9, 9]],
        hint: "После обмена корня с последним элементом уменьши размер кучи и просей новый корень вниз.",
        explanation: "Сначала переставляем числа так, чтобы у каждого родителя в дереве дети были не больше него. Одна из девяток оказывается наверху. Меняем её с последним элементом и больше не трогаем этот конец массива. В оставшейся части спускаем новый корень вниз до подходящего места, чтобы вторая девятка поднялась наверх. Повторяем до конца.",
        cost: "Время O(n log n) в худшем случае · Память O(1)",
        code: `function heapSorted(nums: number[]): number[] {
  function sink(root: number, length: number): void {
    while (2 * root + 1 < length) {
      let child = 2 * root + 1;
      if (child + 1 < length && nums[child + 1] > nums[child]) child++;
      if (nums[root] >= nums[child]) return;
      [nums[root], nums[child]] = [nums[child], nums[root]];
      root = child;
    }
  }

  for (let root = Math.floor(nums.length / 2) - 1; root >= 0; root--) {
    sink(root, nums.length);
  }
  for (let last = nums.length - 1; last > 0; last--) {
    [nums[0], nums[last]] = [nums[last], nums[0]];
    sink(0, last);
  }
  return nums;
}`,
      },
      {
        id: "radix-ids",
        title: "Поразрядная сортировка идентификаторов (radix sort)",
        prompt: "Верни новую последовательность целых идентификаторов от 0 до 10⁹ в порядке возрастания. Используй десять корзин и проходи от младшей десятичной цифры к старшей.",
        example: ["radixIds([42,1,11,5])", [1, 5, 11, 42]],
        check: ["Что вернёт radixIds([101,12,2,100,20,0])?", [0, 2, 12, 20, 100, 101]],
        hint: "Сохраняй порядок вставки в каждую корзину. Недостающие старшие цифры равны нулю.",
        explanation: "По единицам первыми идут 100, 20 и 0, затем 101, потом 12 и 2. Внутри каждой корзины порядок сохраняется. Проход по десяткам даёт [100,0,101,2,12,20]. Последний проход переносит 100 и 101 в конец, оставляя их между собой по порядку.",
        cost: "Время O(n + d(n + 10)) для d проходов · Память O(n + 10)",
        code: `function radixIds(ids: number[]): number[] {
  let ordered = ids.slice();
  let max = 0;
  for (const id of ordered) max = Math.max(max, id);

  for (let place = 1; place <= max; place *= 10) {
    const buckets = Array.from({ length: 10 }, (): number[] => []);
    for (const id of ordered) {
      const digit = Math.floor(id / place) % 10;
      buckets[digit].push(id);
    }
    ordered = buckets.flat();
  }
  return ordered;
}`,
      },
    ],
  },
  "string-matching": {
    web: "Поиск по статье может подсветить все совпадения и перелистать их клавишами. Храни найденные позиции отдельно от разметки. При потоковой обработке оставляй состояние поиска между порциями текста, чтобы найти совпадение на стыке.",
    tasks: [
      {
        id: "direct-matches",
        title: "Найти все совпадения прямым перебором",
        prompt: "Верни индексы начала всех вхождений непустого шаблона в ASCII-текст. Совпадения могут перекрываться. Индексы идут по возрастанию.",
        example: ['directMatches("banana", "ana")', [1, 3]],
        check: ['Что вернёт directMatches("xxxxx", "xx")?', [0, 1, 2, 3]],
        hint: "Проверь каждую позицию, в которую целиком помещается шаблон.",
        explanation: "В пяти одинаковых буквах шаблон xx подходит в начале окна с индексом 0. Затем передвигаем окно на одну позицию, чтобы проверить начало с индекса 1, потом с 2 и 3. С индекса 4 не хватает второй буквы. Сдвиг на длину шаблона пропустил бы перекрывающиеся совпадения.",
        cost: "Не больше O(nm) сравнений · Вспомогательная память O(1)",
        code: `function directMatches(text: string, pattern: string): number[] {
  const positions: number[] = [];
  for (let start = 0; start <= text.length - pattern.length; start++) {
    let i = 0;
    while (i < pattern.length && text[start + i] === pattern[i]) i++;
    if (i === pattern.length) positions.push(start);
  }
  return positions;
}`,
      },
      {
        id: "prefix-table",
        title: "Построить префикс-функцию",
        prompt: "Для каждого префикса ASCII-шаблона найди длину его самого длинного собственного префикса, который также является суффиксом. Собственный префикс короче всей рассматриваемой строки. Верни массив длин.",
        example: ['prefixTable("abab")', [0, 0, 1, 2]],
        check: ['Что вернёт prefixTable("ababa")?', [0, 0, 1, 2, 3]],
        hint: "Если очередной символ не совпал, попробуй более короткий префикс с помощью уже заполненной ячейки.",
        explanation: "Для a и ab нет подходящего непустого куска. У aba начало и конец совпадают по одной букве a. У abab совпадает ab длины 2. У ababa совпадает aba длины 3. Каждый раз берём самый длинный кусок, который меньше всей проверяемой строки.",
        cost: "Время O(m) · Память O(m) для таблицы",
        code: prefixTableCode,
      },
      {
        id: "kmp-matches",
        title: "Найти перекрывающиеся совпадения КМП",
        prompt: "Найди все начала непустого ASCII-шаблона в ASCII-тексте за O(n + m). Верни индексы по возрастанию, учитывая перекрытия.",
        example: ['kmpMatches("abababa", "aba")', [0, 2, 4]],
        check: ['Что вернёт kmpMatches("aaaabaaab", "aaab")?', [1, 5]],
        hint: "После полного совпадения сохрани длину наибольшего префикса, который уже находится на конце совпадения.",
        explanation: "Первые три a совпали с началом aaab. Четвёртая a пришла вместо b. Из уже прочитанных букв последние две a можно оставить и добавить новую, снова получив три a подряд. Следующая b завершает совпадение с позиции 1. После неё новое совпадение начинается с позиции 5. Таблица нужна, чтобы не перечитывать те же буквы текста.",
        cost: "Время O(n + m) · Вспомогательная память O(m)",
        code: prefixTableCode + "\n\n" + `function kmpMatches(text: string, pattern: string): number[] {
  const table = prefixTable(pattern);
  const positions: number[] = [];
  let matched = 0;

  for (let i = 0; i < text.length; i++) {
    while (matched > 0 && text[i] !== pattern[matched]) {
      matched = table[matched - 1];
    }
    if (text[i] === pattern[matched]) matched++;
    if (matched === pattern.length) {
      positions.push(i - pattern.length + 1);
      matched = table[matched - 1];
    }
  }
  return positions;
}`,
      },
      {
        id: "horspool-search",
        title: "Пропустить лишние окна по Хорспулу",
        prompt: "Верни индекс первого вхождения непустого ASCII-шаблона или −1. Сравнивай символы справа налево и выбирай сдвиг по последнему символу окна.",
        example: ['firstHorspool("CABABC", "ABC")', 3],
        check: ['Что вернёт firstHorspool("abacaba", "caba")?', 3],
        hint: "В таблицу сдвигов внеси все символы шаблона, кроме самого последнего. Для отсутствующего символа сдвиг равен длине шаблона.",
        explanation: "Первое окно текста — abac. С конца сравниваем его c с последней a шаблона caba и сразу видим несовпадение. В шаблоне c находится на три позиции левее конца, поэтому сдвигаем окно на 3. Теперь под окном лежит caba целиком, и все буквы совпадают.",
        cost: "Худшее время O(nm + m) · Память O(1) для таблицы из 128 ASCII-символов",
        code: `function firstHorspool(text: string, pattern: string): number {
  const m = pattern.length;
  const shift = new Array<number>(128).fill(m);
  for (let i = 0; i < m - 1; i++) {
    shift[pattern.charCodeAt(i)] = m - 1 - i;
  }

  let start = 0;
  while (start <= text.length - m) {
    let i = m - 1;
    while (i >= 0 && text[start + i] === pattern[i]) i--;
    if (i < 0) return start;
    start += shift[text.charCodeAt(start + m - 1)];
  }
  return -1;
}`,
      },
      {
        id: "aba-automaton",
        title: "Найти шаблон с помощью конечного автомата",
        prompt: "Найди все начала шаблона aba в строке. Используй четыре состояния (от 0 до 3), соответствующие длине совпавшего префикса. Учитывай перекрытия.",
        example: ['abaMatches("ababa")', [0, 2]],
        check: ['Что вернёт abaMatches("aabababa")?', [1, 3, 5]],
        hint: "После полного совпадения на символе b новое состояние равно 2, потому что конец строки теперь ab.",
        explanation: "В первых двух a по очереди узнаём начало шаблона. Затем b даёт совпавший кусок ab, а следующая a завершает aba с позиции 1. После совпадения следующий b оставляет совпавший конец ab, поэтому следующая a завершает новый шаблон. Так получаем также совпадения с позиций 3 и 5 без возврата по тексту.",
        cost: "Время O(n) · Вспомогательная память O(1)",
        code: `function abaMatches(text: string): number[] {
  const onA = [1, 1, 3, 1];
  const onB = [0, 2, 0, 2];
  const positions: number[] = [];
  let state = 0;

  for (let i = 0; i < text.length; i++) {
    const symbol = text[i];
    if (symbol === "a") state = onA[state];
    else if (symbol === "b") state = onB[state];
    else state = 0;
    if (state === 3) positions.push(i - 2);
  }
  return positions;
}`,
      },
    ],
  },
  "weighted-graphs": {
    web: "У карты помещения вес ребра может означать секунды. Чтобы построить маршрут для кресла-коляски, сначала убери недоступные переходы, затем ищи кратчайший путь. Для прокладки кабеля между всеми точками полезнее модель минимального остова.",
    tasks: [
      {
        id: "weighted-degrees",
        title: "Посчитать нагрузку на вершины",
        prompt: "Ребро [a,b,w] обозначает связь между разными узлами мощностью w. Граф неориентированный, вершины пронумерованы от 0 до n − 1. Для каждой вершины верни сумму весов всех инцидентных рёбер.",
        example: ["weightedDegrees(3, [[0,1,2],[0,2,5]])", [7, 2, 5]],
        check: ["Что вернёт weightedDegrees(4, [[0,2,4],[1,2,2],[1,3,1]])?", [4, 3, 6, 1]],
        hint: "Каждое ребро влияет на два конца.",
        explanation: "Ребро [0,2,4] добавляет 4 сразу в ячейки 0 и 2. Ребро [1,2,2] добавляет 2 в ячейки 1 и 2. Последнее ребро [1,3,1] даёт ещё 1 вершинам с индексами 1 и 3. Складываем отдельно в каждой ячейке.",
        cost: "Время O(V + E) · Память O(V) для результата",
        code: `function weightedDegrees(n: number, edges: [number, number, number][]): number[] {
  const weights = new Array<number>(n).fill(0);
  for (const [a, b, weight] of edges) {
    weights[a] += weight;
    weights[b] += weight;
  }
  return weights;
}`,
      },
      {
        id: "component-unions",
        title: "Посчитать группы после объединений",
        prompt: "Сначала все n элементов от 0 до n − 1 изолированы. Каждая пара объединяет группы двух элементов. После каждого объединения верни число групп. Повторное объединение уже связанных элементов ничего не меняет.",
        example: ["componentCounts(4, [[0,1],[1,2],[0,2]])", [3, 2, 2]],
        check: ["Что вернёт componentCounts(5, [[0,4],[1,3],[4,3],[0,1]])?", [4, 3, 2, 2]],
        hint: "Группу представляет её корень. Объединение уменьшает число групп, только когда корни различаются.",
        explanation: "Пять узлов сначала образуют пять отдельных групп. Пары [0,4] и [1,3] превращают четыре узла в две группы. Пара [4,3] соединяет эти две группы, а вершина 2 остаётся отдельно. В последней паре 0 и 1 уже принадлежат одной группе, поэтому счётчик остаётся на 2.",
        cost: "Время O(n + q · α(n)) для q операций, где α — обратная функция Аккермана · Вспомогательная память O(n)",
        code: unionFindCode + "\n\n" + `function componentCounts(n: number, edges: [number, number][]): number[] {
  const groups = new DisjointSets(n);
  let count = n;
  return edges.map(([a, b]) => {
    if (groups.union(a, b)) count--;
    return count;
  });
}`,
      },
      {
        id: "dijkstra-costs",
        title: "Найти стоимость маршрутов по Дейкстре",
        prompt: "Пара вершин связана направленным ребром [a,b,w]. Вес w неотрицательный. Для заданного старта верни кратчайшие расстояния до всех вершин от 0 до n − 1. Для недостижимых верни null.",
        example: ["shortestCosts(3, [[0,1,5],[0,2,1],[2,1,2]], 0)", [0, 3, 1]],
        check: ["Что вернёт shortestCosts(5, [[0,1,6],[0,2,1],[2,1,2],[1,3,1],[2,3,7]], 0)?", [0, 3, 1, 4, null]],
        hint: "Сначала выбери необработанную вершину с наименьшим расстоянием, затем рассмотри её исходящие рёбра.",
        explanation: "Из 0 сначала видим путь до 1 за 6 и до 2 за 1. Дешевле посетить 2. Через неё путь до 1 улучшается до 1 + 2 = 3, а до 3 появляется цена 8. Затем посещаем 1 и улучшаем цену до 3 до 3 + 1 = 4. До вершины 4 путь так и не появился.",
        cost: "Время O(V² + E) при поиске следующей вершины сканированием · Память O(V + E) для списков смежности и расстояний",
        code: `function shortestCosts(
  n: number, edges: [number, number, number][], start: number,
): (number | null)[] {
  const next = Array.from({ length: n }, (): [number, number][] => []);
  for (const [from, to, weight] of edges) next[from].push([to, weight]);

  const dist = new Array<number>(n).fill(Infinity);
  const fixed = new Array<boolean>(n).fill(false);
  dist[start] = 0;

  for (let step = 0; step < n; step++) {
    let node = -1;
    for (let i = 0; i < n; i++) {
      if (!fixed[i] && (node === -1 || dist[i] < dist[node])) node = i;
    }
    if (node === -1 || dist[node] === Infinity) break;

    fixed[node] = true;
    for (const [to, weight] of next[node]) {
      dist[to] = Math.min(dist[to], dist[node] + weight);
    }
  }
  return dist.map(value => value === Infinity ? null : value);
}`,
      },
      {
        id: "prim-tree",
        title: "Вырастить минимальный остов по Приму",
        prompt: "Дан неориентированный граф из n вершин от 0 до n − 1 и рёбер [a,b,w]. Верни вес минимального остова, используя алгоритм Прима. Для несвязного графа верни null, для пустого — 0.",
        example: ["primCost(4, [[0,1,2],[0,2,5],[1,2,1],[1,3,4],[2,3,3]])", 6],
        check: ["Что вернёт primCost(5, [[0,1,3],[0,2,4],[1,2,2],[2,3,3]])?", null],
        hint: "Храни для каждой внешней вершины вес её самого лёгкого ребра к растущему дереву.",
        explanation: "Начинаем с 0. Самый дешёвый выход из неё ведёт к 1 за 3. От уже подключённых вершин берём ребро 1–2 за 2, затем 2–3 за 3. К узлу 4 кабеля нет ни от одной подключённой вершины. Алгоритм сообщает, что общего остова не получилось.",
        cost: "Время O(V² + E) со сканированием · Память O(V + E) для списков смежности и состояния",
        code: `function primCost(n: number, edges: [number, number, number][]): number | null {
  if (n === 0) return 0;

  const adjacent = Array.from({ length: n }, (): [number, number][] => []);
  for (const [a, b, weight] of edges) {
    adjacent[a].push([b, weight]);
    adjacent[b].push([a, weight]);
  }

  const used = new Array<boolean>(n).fill(false);
  const cheapest = new Array<number>(n).fill(Infinity);
  cheapest[0] = 0;
  let weight = 0;

  for (let step = 0; step < n; step++) {
    let node = -1;
    for (let i = 0; i < n; i++) {
      if (!used[i] && (node === -1 || cheapest[i] < cheapest[node])) node = i;
    }
    if (node === -1 || cheapest[node] === Infinity) return null;

    used[node] = true;
    weight += cheapest[node];
    for (const [to, price] of adjacent[node]) {
      if (!used[to]) cheapest[to] = Math.min(cheapest[to], price);
    }
  }
  return weight;
}`,
      },
      {
        id: "kruskal-tree",
        title: "Собрать минимальный остов по Краскалу",
        prompt: "Дан неориентированный граф из n вершин от 0 до n − 1 и рёбер [a,b,w]. Вычисли вес минимального остова, перебирая рёбра по весу. Для несвязного графа верни null, для пустого — 0.",
        example: ["kruskalCost(3, [[0,1,2],[1,2,1],[0,2,8]])", 3],
        check: ["Что вернёт kruskalCost(4, [[0,1,7],[0,2,-2],[1,2,1],[2,3,4],[1,3,3]])?", 2],
        hint: "Пропускай ребро, когда его вершины уже соединены выбранными рёбрами.",
        explanation: "Сначала берём самое дешёвое ребро 0–2 за −2, затем 1–2 за 1. Теперь 0, 1 и 2 связаны. Ребро 1–3 за 3 добавляет последний узел. Более дорогие рёбра уже ничего не подключают и только замкнули бы круг, поэтому их пропускаем.",
        cost: "Время O(V + E log(E + 1)) при сравнительной сортировке · Память O(V + E)",
        code: unionFindCode + "\n\n" + `function kruskalCost(n: number, edges: [number, number, number][]): number | null {
  if (n === 0) return 0;

  const groups = new DisjointSets(n);
  const sorted = edges.slice().sort((a, b) => a[2] - b[2]);
  let count = 0;
  let sum = 0;

  for (const [a, b, weight] of sorted) {
    if (!groups.union(a, b)) continue;
    count++;
    sum += weight;
  }
  return count === n - 1 ? sum : null;
}`,
      },
    ],
  },
  "numeric-algorithms": {
    web: "Графический редактор умножает матрицы, чтобы объединить поворот, масштаб и сдвиг. Проверяй порядок на простой точке вроде [0,0], где ошибка со сдвигом видна сразу. Схема Горнера подходит для частого вычисления полинома на графике.",
    tasks: [
      {
        id: "dot-product",
        title: "Посчитать скалярное произведение",
        prompt: "Даны два числовых массива одинаковой длины. Перемножь элементы с одинаковыми индексами и сложи произведения.",
        example: ["dotProduct([2,3], [4,5])", 23],
        check: ["Что вернёт dotProduct([2,-1,5], [3,4,-2])?", -8],
        hint: "Поддерживай одну накопленную сумму.",
        explanation: "Идём по двум массивам одновременно. Первая пара даёт 2 × 3 = 6, вторая −1 × 4 = −4, третья 5 × (−2) = −10. Складываем получившиеся произведения. Элементы с разными индексами друг с другом не умножаются.",
        cost: "Время O(n) · Память O(1)",
        code: `function dotProduct(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}`,
      },
      {
        id: "horner-value",
        title: "Вычислить полином по схеме Горнера",
        prompt: "Коэффициенты идут от старшего к свободному. Верни значение полинома в точке x. Пустой массив обозначает нулевой полином.",
        example: ["horner([2,-3,4], 2)", 6],
        check: ["Что вернёт horner([1,0,-2,3], 3)?", 24],
        hint: "Запиши кубический полином как ((a × x + b) × x + c) × x + d.",
        explanation: "Начинаем с 1. Умножаем на x = 3 и прибавляем 0, получаем 3. Умножаем 3 на x и прибавляем −2, получаем 7. Ещё одно умножение и прибавление 3 дают 24. Каждый следующий шаг автоматически увеличивает степени всех уже учтённых слагаемых.",
        cost: "Время O(n) для n коэффициентов · Память O(1)",
        code: `function horner(coefficients: number[], x: number): number {
  let value = coefficients[0] ?? 0;
  for (let i = 1; i < coefficients.length; i++) {
    value = value * x + coefficients[i];
  }
  return value;
}`,
      },
      {
        id: "horner-derivative",
        title: "Вычислить полином и производную за один проход",
        prompt: "Коэффициенты идут от старшего к свободному. Верни [значение полинома, значение его производной] в точке x. Пустой массив обозначает нулевой полином.",
        example: ["hornerWithDerivative([2,1,4], 3)", [25, 13]],
        check: ["Что вернёт hornerWithDerivative([3,-2,5], 2)?", [13, 10]],
        hint: "Если новое значение равно p(x) × x + c, его производная равна p′(x) × x + p(x).",
        explanation: "Начинаем со значения 3 и производной 0. После коэффициента −2 значение становится 3 × 2 − 2 = 4, производная становится 3. Для последнего коэффициента новое значение равно 4 × 2 + 5 = 13. Производную считаем из прежних 3 и 4, получаем 3 × 2 + 4 = 10. Поэтому её нужно обновлять первой.",
        cost: "Время O(n) · Память O(1)",
        code: `function hornerWithDerivative(coefficients: number[], x: number): [number, number] {
  let value = coefficients[0] ?? 0;
  let derivative = 0;
  for (let i = 1; i < coefficients.length; i++) {
    derivative = derivative * x + value;
    value = value * x + coefficients[i];
  }
  return [value, derivative];
}`,
      },
      {
        id: "matrix-product",
        title: "Перемножить две матрицы",
        prompt: "Матрицы прямоугольные и непустые. У первой столько же столбцов, сколько у второй строк. Верни произведение в виде массива строк.",
        example: ["matrixProduct([[1,2],[3,4]], [[5],[6]])", [[17], [39]]],
        check: ["Что вернёт matrixProduct([[2,0,0],[0,2,0],[0,0,1]], [[1,0,3],[0,1,4],[0,0,1]])?", [[2, 0, 6], [0, 2, 8], [0, 0, 1]]],
        hint: "Элемент результата в строке r и столбце c использует строку r первой матрицы и столбец c второй.",
        explanation: "В первой строке результата последний элемент равен [2,0,0] · [3,4,1]. Это 2 × 3 = 6. Во второй строке последний элемент равен [0,2,0] · [3,4,1] = 8. Правая матрица сначала сдвигает точку на [3,4], левая удваивает этот сдвиг.",
        cost: "Время O(r · k · c) для размеров r × k и k × c · Память O(r · c) для результата",
        code: `function matrixProduct(a: number[][], b: number[][]): number[][] {
  return a.map(row => b[0].map((_, col) => {
    let sum = 0;
    for (let k = 0; k < row.length; k++) {
      sum += row[k] * b[k][col];
    }
    return sum;
  }));
}`,
      },
      {
        id: "gauss-jordan",
        title: "Решить систему методом Гаусса — Жордана",
        prompt: "Матрица A квадратная и непустая, массив b задаёт правые части. Верни вектор решения Ax = b. Если при выборе опоры максимальный модуль меньше 10⁻⁹, верни null. Для самопроверки используй небольшие целые входы.",
        example: ["solveLinear([[2,1],[0,3]], [5,3])", [2, 1]],
        check: ["Что вернёт solveLinear([[0,2],[1,1]], [8,7])?", [3, 4]],
        hint: "Выбери в столбце строку с наибольшим модулем опоры и поставь её на текущую позицию.",
        explanation: "В первой строке нет x, зато во второй есть. Меняем строки местами и получаем наверху x + y = 7. У нижней строки 2y = 8 убираем множитель 2 делением, получаем y = 4. Вычитаем y = 4 из верхней строки, получаем x = 3. Каждый шаг меняет вид системы, сохраняя её решения.",
        cost: "Время O(n³) · Память O(n²) для рабочей копии матрицы",
        code: `function solveLinear(a: number[][], b: number[]): number[] | null {
  const n = a.length;
  const rows = a.map((row, index) => [...row, b[index]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(rows[row][col]) > Math.abs(rows[pivot][col])) pivot = row;
    }
    if (Math.abs(rows[pivot][col]) < 1e-9) return null;
    [rows[col], rows[pivot]] = [rows[pivot], rows[col]];

    const divisor = rows[col][col];
    for (let j = col; j <= n; j++) rows[col][j] /= divisor;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = rows[row][col];
      for (let j = col; j <= n; j++) {
        rows[row][j] -= factor * rows[col][j];
      }
    }
  }
  return rows.map(row => row[n]);
}`,
      },
    ],
  },
  "parallel-algorithms": {
    web: "При экспорте изображения отдай каждому Web Worker свой диапазон строк, затем собери результат в порядке диапазонов. Начни с крупных блоков и измерь время вместе с передачей данных. Когда задача короткая, обмен может занять больше времени, чем вычисление.",
    tasks: [
      {
        id: "broadcast-rounds",
        title: "Разослать данные за несколько раундов",
        prompt: "Сначала данные есть у одного из n участников. За раунд каждый, у кого они уже есть, передаёт их одному из ещё не получивших данные. Верни число получателей до первого раунда и после каждого раунда. Для n = 0 верни [].",
        example: ["broadcastCounts(5)", [1, 2, 4, 5]],
        check: ["Что вернёт broadcastCounts(10)?", [1, 2, 4, 8, 10]],
        hint: "За раунд количество получателей может удвоиться, пока не достигнет n.",
        explanation: "Из одного участника с данными за первый раунд получается два. Во втором оба передают данные дальше, становится четыре, а в третьем — восемь. Из десяти остаются ровно два человека без данных. В четвёртом раунде достаточно ещё двух передач, поэтому последовательность заканчивается на 10.",
        cost: "Моделирование O(log n) для n ≥ 2 · Память O(log n) для последовательности. Реальных передач n − 1.",
        code: `function broadcastCounts(n: number): number[] {
  if (n === 0) return [];
  const counts = [1];
  let informed = 1;
  while (informed < n) {
    informed = Math.min(n, informed * 2);
    counts.push(informed);
  }
  return counts;
}`,
      },
      {
        id: "pair-reduction",
        title: "Сложить значения попарной редукцией",
        prompt: "В каждом раунде одновременно сложи соседние пары. Непарный последний элемент перенеси на следующий уровень. Верни [сумма, число раундов]. Для пустого массива верни [0,0].",
        example: ["pairReduction([1,2,3,4])", [10, 2]],
        check: ["Что вернёт pairReduction([4,1,6,2,7])?", [20, 3]],
        hint: "Первый раунд сокращает пять элементов до трёх.",
        explanation: "В первом раунде одновременно складываем 4 + 1 и 6 + 2, а одиночную 7 переносим. Получаются [5,8,7]. Второй раунд даёт [13,7], третий — [20]. Считаем отдельно четыре сложения и три раунда ожидания результата.",
        cost: "Работа O(n), глубина O(log n) при n ≥ 2 · Симуляция использует O(n) памяти",
        code: `function pairReduction(values: number[]): [number, number] {
  let layer = values;
  let rounds = 0;

  while (layer.length > 1) {
    const next: number[] = [];
    for (let i = 0; i < layer.length; i += 2) {
      next.push(i + 1 < layer.length ? layer[i] + layer[i + 1] : layer[i]);
    }
    layer = next;
    rounds++;
  }
  return [layer[0] ?? 0, rounds];
}`,
      },
      {
        id: "parallel-row-batches",
        title: "Разделить строки изображения между воркерами",
        prompt: "Распредели rows строк между не более чем workers исполнителями. rows — неотрицательное целое, workers — положительное целое. Верни непустые непрерывные диапазоны [start,end) по порядку. Используй как можно больше исполнителей. Размеры отличаются максимум на один, большие диапазоны идут первыми.",
        example: ["rowBatches(5, 2)", [[0, 3], [3, 5]]],
        check: ["Что вернёт rowBatches(11, 4)?", [[0, 3], [3, 6], [6, 9], [9, 11]]],
        hint: "Подели число строк на число исполнителей и распредели остаток по первым диапазонам.",
        explanation: "Если каждому из четырёх исполнителей дать по две строки, распределим восемь из одиннадцати. Три оставшиеся строки раздаём по одной первым трём. Первый исполнитель берёт строки с 0 по 2, второй с 3 по 5, третий с 6 по 8, последний с 9 по 10. Правые границы в ответе уже не входят в диапазоны.",
        cost: "Время и память O(min(rows, workers)) для списка диапазонов",
        code: `function rowBatches(rows: number, workers: number): [number, number][] {
  const count = Math.min(rows, workers);
  if (count === 0) return [];
  const base = Math.floor(rows / count);
  const remainder = rows % count;
  const ranges: [number, number][] = [];
  let start = 0;

  for (let i = 0; i < count; i++) {
    const end = start + base + (i < remainder ? 1 : 0);
    ranges.push([start, end]);
    start = end;
  }
  return ranges;
}`,
      },
      {
        id: "odd-even-sort",
        title: "Чётно-нечётная сортировка (odd–even transposition sort)",
        prompt: "Отсортируй числа по неубыванию. В раунде 0 сравнивай пары (0,1), (2,3) и так далее. В раунде 1 начинай с пары (1,2), затем чередуй. Выполни n раундов для n элементов. Верни новую последовательность.",
        example: ["oddEvenSorted([3,2,1])", [1, 2, 3]],
        check: ["Что вернёт oddEvenSorted([5,3,5,-1,2])?", [-1, 2, 3, 5, 5]],
        hint: "В одном раунде пары не пересекаются, поэтому их можно сравнить одновременно.",
        explanation: "В раунде 0 пары на позициях 0–1 и 2–3 дают [3,5,−1,5,2]. В следующем раунде сравниваем позиции 1–2 и 3–4 и получаем [3,−1,5,2,5]. Повторяя оба набора пар, двигаем −1 до начала, а 2 — на следующую позицию. Пары одного раунда можно обрабатывать независимо, потому что они не делят ни одного элемента.",
        cost: "Работа O(n²), глубина O(n), если пары одного раунда обрабатываются одновременно · Память O(n) для копии",
        code: `function oddEvenSorted(values: number[]): number[] {
  const ordered = values.slice();
  for (let round = 0; round < ordered.length; round++) {
    for (let i = round % 2; i + 1 < ordered.length; i += 2) {
      if (ordered[i] > ordered[i + 1]) {
        [ordered[i], ordered[i + 1]] = [ordered[i + 1], ordered[i]];
      }
    }
  }
  return ordered;
}`,
      },
      {
        id: "parallel-prefix",
        title: "Построить префиксные суммы по раундам",
        prompt: "Верни включающие префиксные суммы. В первом раунде прибавляй значение на один индекс левее, во втором — на два, затем на четыре. Все чтения в раунде делай из прежнего слоя. Если индекса слева нет, оставь значение.",
        example: ["prefixRounds([2,1,3,4])", [2, 3, 6, 10]],
        check: ["Что вернёт prefixRounds([3,-1,4,0,2])?", [3, 2, 6, 6, 8]],
        hint: "Используй два массива на каждом шаге, чтобы обновления не затёрли входные данные раунда.",
        explanation: "В первом раунде берём значения на один шаг левее из исходного массива и получаем [3,2,3,4,2]. На расстоянии 2 получаем [3,2,6,6,5]. На расстоянии 4 только последнему элементу добавляется первое значение 3, получится 8. Если читать уже изменённые значения того же раунда, суммы посчитаются иначе.",
        cost: "Работа O(n log n), глубина O(log n) при n ≥ 2 и достаточном числе исполнителей · Память O(n)",
        code: `function prefixRounds(values: number[]): number[] {
  let layer = values.slice();
  for (let distance = 1; distance < layer.length; distance *= 2) {
    const previous = layer;
    layer = previous.map((value, index) =>
      index < distance ? value : value + previous[index - distance],
    );
  }
  return layer;
}`,
      },
    ],
  },
  automata: {
    web: "Модель состояний помогает упростить формы и оформление заказа. Решение о допустимом переходе храни в одной таблице. Из этой таблицы можно получить состояние кнопок, а недопустимые переходы отдельно проверять тестами.",
    tasks: [
      {
        id: "binary-modulo",
        title: "Распознать двоичное число, кратное трём",
        prompt: "Проверь, описывает ли непустая строка из нулей и единиц двоичное число, делящееся на 3. Ведущие нули допустимы. Для пустой строки и любых других символов верни false.",
        example: ['binaryMultipleOfThree("110")', true],
        check: ['Что вернёт binaryMultipleOfThree("10111")?', false],
        hint: "Состояниями могут быть три остатка. При добавлении бита справа новое число равно удвоенному старому плюс бит.",
        explanation: "Читаем двоичную строку слева направо. Добавление бита удваивает прежнее число и прибавляет 0 или 1. Для проверки делимости достаточно делать это с остатком и снова брать остаток от деления на 3. Для 10111 получаются остатки 1, 2, 2, 2 и 2. В конце остаток не ноль.",
        cost: "Время O(n) · Память O(1), хранится лишь остаток",
        code: `function binaryMultipleOfThree(bits: string): boolean {
  let remainder = 0;
  for (const bit of bits) {
    if (bit !== "0" && bit !== "1") return false;
    remainder = (2 * remainder + (bit === "1" ? 1 : 0)) % 3;
  }
  return bits.length > 0 && remainder === 0;
}`,
      },
      {
        id: "order-transitions",
        title: "Проверить переходы заказа",
        prompt: "Последовательность начинается с cart. Из cart можно в paid или cancelled, из paid — в sent или cancelled, из sent — в received. Из received и cancelled переходов нет. Верни true, если любой префикс последовательности допустим. Завершать заказ необязательно.",
        example: ['validOrder(["cart","paid","sent","received"])', true],
        check: ['Что вернёт validOrder(["cart","paid","cancelled","sent"])?', false],
        hint: "Опиши правила таблицей разрешённых переходов и сверяй каждую пару соседних состояний.",
        explanation: "Из cart в paid перейти можно. После paid можно выбрать cancelled, и заказ окажется отменён. В таблице у cancelled пустой список следующих состояний, поэтому переход в sent отклоняем сразу. Проверяем только соседние состояния, потому что правила используют последнее состояние заказа.",
        cost: "Время O(n) · Память O(1) для фиксированного набора состояний",
        code: `type OrderStage = "cart" | "paid" | "sent" | "received" | "cancelled";

function validOrder(stages: OrderStage[]): boolean {
  const next: Record<OrderStage, readonly OrderStage[]> = {
    cart: ["paid", "cancelled"],
    paid: ["sent", "cancelled"],
    sent: ["received"],
    received: [],
    cancelled: [],
  };

  if (stages[0] !== "cart") return false;
  for (let i = 1; i < stages.length; i++) {
    if (!next[stages[i - 1]].includes(stages[i])) return false;
  }
  return true;
}`,
      },
      {
        id: "nfa-suffix",
        title: "Смоделировать недетерминированный автомат",
        prompt: "Дана строка из a и b. В начале активно состояние 0. Из 0 на каждом символе можно остаться в 0, а на a можно ещё перейти в 1. Из 1 на b можно перейти в 2. Других переходов нет. Верни true, если после последнего символа активно 2.",
        example: ['acceptsAbSuffix("bbaab")', true],
        check: ['Что вернёт acceptsAbSuffix("aabb")?', false],
        hint: "После одного символа сохраняй сразу все возможные следующие состояния.",
        explanation: "Начинаем из {0}. После каждой a возможны сразу состояния {0,1}. На первой b активны {0,2}, так как ab только что совпало. На последней b из 2 продолжения нет, поэтому остаётся только {0}. Состояние 2 нужно в самом конце строки.",
        cost: "Время O(n) · Память O(1), состояний всего три",
        code: `function acceptsAbSuffix(text: string): boolean {
  let active = new Set([0]);
  for (const symbol of text) {
    const next = new Set<number>();
    for (const state of active) {
      if (state === 0) {
        next.add(0);
        if (symbol === "a") next.add(1);
      }
      if (state === 1 && symbol === "b") next.add(2);
    }
    active = next;
  }
  return active.has(2);
}`,
      },
      {
        id: "balanced-blocks",
        title: "Распознать два блока одинаковой длины",
        prompt: "Проверь, состоит ли строка сначала из n букв a, затем из n букв b. Пустая строка допустима при n = 0. После первой b открывать новый блок a нельзя.",
        example: ['balancedBlocks("aaabbb")', true],
        check: ['Что вернёт balancedBlocks("aabbab")?', false],
        hint: "Для одинаковых маркеров весь стек можно заменить высотой. После первой b высота может только уменьшаться.",
        explanation: "Две a поднимают счётчик до 2. Две b снижают его до 0 и переключают нас в режим закрытия. Следующая a потребовала бы начать новый блок, а правила разрешают только один блок a перед блоком b. Поэтому строка aabbab не подходит, хотя букв каждого вида поровну.",
        cost: "Время O(n) · Память O(1) машинных слов для состояния и счётчика",
        code: `function balancedBlocks(text: string): boolean {
  let height = 0;
  let closing = false;
  for (const letter of text) {
    if (letter === "a" && !closing) {
      height++;
    } else if (letter === "b" && height > 0) {
      height--;
      closing = true;
    } else {
      return false;
    }
  }
  return height === 0;
}`,
      },
      {
        id: "color-certificate",
        title: "Проверить сертификат трёхцветной раскраски",
        prompt: "У графа n вершин от 0 до n − 1. Сертификат содержит по одному цвету 0, 1 или 2 на вершину. Проверь формат сертификата и убедись, что концы каждого ребра имеют разные цвета.",
        example: ["verifyColoring(3, [[0,1],[1,2],[2,0]], [0,1,2])", true],
        check: ["Что вернёт verifyColoring(3, [[0,1],[1,2],[2,0]], [2,1,2])?", false],
        hint: "Сначала пройдись по цветам, затем проверь рёбра.",
        explanation: "У каждой вершины есть допустимый цвет. На рёбрах [0,1] и [1,2] цвета различаются. На последнем ребре [2,0] обе вершины имеют цвет 2, значит условие нарушено. Здесь мы проверяем данное распределение, последовательно просматривая рёбра.",
        cost: "Время O(V + E) · Вспомогательная память O(1)",
        code: `function verifyColoring(n: number, edges: [number, number][], colors: number[]): boolean {
  if (colors.length !== n) return false;
  for (const color of colors) {
    if (!Number.isInteger(color) || color < 0 || color > 2) return false;
  }
  return edges.every(([a, b]) => colors[a] !== colors[b]);
}`,
      },
    ],
  },
};
