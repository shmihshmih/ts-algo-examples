"use strict";

const practice = {
  "hash-map": {
    web: "В каталоге собери Map из идентификаторов товаров и карточек. Тогда корзина сможет получать данные по идентификатору при каждом изменении количества. Храни порядок вывода отдельно, если он отличается от порядка каталога.",
    tasks: [
      {
        id: "unique-tags",
        title: "Убрать дубликаты тегов",
        prompt: "Верни уникальные теги в порядке первого появления. Строки с разным регистром считаются разными.",
        example: ['uniqueTags(["css","js","css"])', ["css", "js"]],
        check: ['Что вернёт uniqueTags(["UI","ui","UI","css","ui"])?', ["UI", "ui", "css"]],
        hint: "Set запоминает только одно вхождение каждого значения и хранит порядок добавления.",
        explanation: "Читаем теги по одному. Сначала в набор попадают UI и ui. Это разные строки, поэтому нужны обе. Повторный UI ничего не меняет, css добавляется в конец, а повторный ui остаётся на прежнем месте. Превращаем набор обратно в массив, сохраняя порядок появления.",
        cost: "Время O(n) в среднем · Память O(n)",
        code: `function uniqueTags(tags: string[]): string[] {
  return [...new Set(tags)];
}`,
      },
      {
        id: "top-tag",
        title: "Самый популярный тег",
        prompt: "Найди самый частый тег. При равной частоте верни тот, что раньше встретился во входе. Если тегов нет, верни null.",
        example: ['topTag(["css","html","css"])', "css"],
        check: ['Что вернёт topTag(["a","b","b","a","c"])?', "a"],
        hint: "Сначала подсчитай частоты. Затем просмотри теги в исходном порядке.",
        explanation: "Первый проход даёт частоты a → 2, b → 2, c → 1. Во втором проходе первым встречаем a и запоминаем частоту 2. У b тоже 2, поэтому a остаётся лидером. Меняем ответ, только когда встречаем строго большую частоту.",
        cost: "Время O(n) в среднем · Память O(k), где k — число разных тегов",
        code: `function topTag(tags: string[]): string | null {
  const counts = new Map<string, number>();
  for (const tag of tags) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }

  let best: string | null = null;
  let bestCount = 0;
  for (const tag of tags) {
    const count = counts.get(tag)!;
    if (count > bestCount) {
      best = tag;
      bestCount = count;
    }
  }
  return best;
}`,
      },
      {
        id: "cart-total",
        title: "Подсчитать стоимость корзины",
        prompt: "Каталог задан парами [id, цена в копейках], идентификаторы в нём уникальны. Каждое появление id в корзине означает одну единицу товара. Пропускай неизвестные идентификаторы и верни сумму.",
        example: ['cartTotal([["a",120],["b",200]], ["b","a"])', 320],
        check: ['Что вернёт cartTotal([["a",100],["b",250]], ["b","x","a","a"])?', 450],
        hint: "Один проход по каталогу может заменить многократный поиск цены в нём.",
        explanation: "Сначала строим словарь цен a → 100 и b → 250. Затем идём по корзине: b добавляет 250, неизвестный x добавляет 0, два a добавляют ещё по 100. Повторные ID считаются повторными покупками, поэтому оба a входят в итог.",
        cost: "Время O(n + m) в среднем для каталога и корзины · Память O(n)",
        code: `function cartTotal(catalog: [string, number][], cart: string[]): number {
  const prices = new Map(catalog);
  let total = 0;
  for (const id of cart) {
    total += prices.get(id) ?? 0;
  }
  return total;
}`,
      },
      {
        id: "count-sum-ranges",
        title: "Посчитать отрезки с заданной суммой",
        prompt: "Посчитай все непустые непрерывные отрезки массива целых чисел, сумма которых равна цели. Элементы могут быть отрицательными. Отрезки с разными границами считаются отдельно.",
        example: ["countSumRanges([1,1,1], 2)", 2],
        check: ["Что вернёт countSumRanges([1,-1,1,-1], 0)?", 4],
        hint: "Если текущая префиксная сумма равна s, ищи более ранние префиксы со значением s − target.",
        explanation: "Запиши итоги до первого числа и после каждого числа. Получится [0,1,0,1,0]. Между двумя одинаковыми итогами добавилось в сумме ровно 0. Три места со значением 0 дают три пары границ. Два места со значением 1 дают ещё одну. Словарь помогает сразу узнать, сколько таких границ уже встречалось.",
        cost: "Время O(n) в среднем · Память O(n)",
        code: `function countSumRanges(nums: number[], target: number): number {
  const counts = new Map<number, number>([[0, 1]]);
  let sum = 0;
  let result = 0;

  for (const value of nums) {
    sum += value;
    result += counts.get(sum - target) ?? 0;
    counts.set(sum, (counts.get(sum) ?? 0) + 1);
  }
  return result;
}`,
      },
    ],
  },
  "sliding-window": {
    web: "У ленты метрик скользящее окно помогает обновлять среднее за последние несколько измерений за один шаг. Префиксные суммы удобны для повторных запросов к уже загруженной истории. Считай агрегаты отдельно от отрисовки, чтобы не повторять вычисления при каждом обновлении интерфейса.",
    tasks: [
      {
        id: "move-zeros",
        title: "Переместить нули в конец",
        prompt: "Перемести все нули в конец массива на месте. Сохрани порядок остальных элементов и верни тот же массив.",
        example: ["moveZeros([0,1,0,3])", [1, 3, 0, 0]],
        check: ["Что вернёт moveZeros([0,4,0,-2,0,7])?", [4, -2, 7, 0, 0, 0]],
        hint: "Один указатель читает массив, другой показывает, куда записать очередное ненулевое число.",
        explanation: "Один указатель читает все числа, другой показывает свободное место для записи слева. Нули пропускаем, а 4, −2 и 7 записываем в таком же порядке. Указатель записи никогда не обгоняет указатель чтения, поэтому непрочитанные числа не затираются. После записи 7 заполняем три свободных места нулями.",
        cost: "Время O(n) · Память O(1)",
        code: `function moveZeros(nums: number[]): number[] {
  let write = 0;
  for (const value of nums) {
    if (value !== 0) nums[write++] = value;
  }
  while (write < nums.length) nums[write++] = 0;
  return nums;
}`,
      },
      {
        id: "best-window",
        title: "Самое активное окно",
        prompt: "Верни максимальную сумму k последовательных значений. Числа могут быть отрицательными. Считай, что 1 ≤ k ≤ длина массива.",
        example: ["bestWindow([1,4,2,5], 2)", 7],
        check: ["Что вернёт bestWindow([-5,-2,-7,-3], 2)?", -7],
        hint: "При сдвиге окна прибавляется один правый элемент и вычитается один левый.",
        explanation: "Первые два числа дают −7. Для следующего окна убираем −5 и добавляем −7, получаем −9. Затем убираем −2, добавляем −3 и получаем −10. Из трёх сумм наибольшая −7. Поэтому начальное лучшее значение берём из первого окна, а не из нуля.",
        cost: "Время O(n) · Память O(1)",
        code: `function bestWindow(nums: number[], k: number): number {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];

  let best = sum;
  for (let right = k; right < nums.length; right++) {
    sum += nums[right] - nums[right - k];
    best = Math.max(best, sum);
  }
  return best;
}`,
      },
      {
        id: "shortest-strip",
        title: "Минимальная полоса карточек",
        prompt: "Даны положительные целые ширины карточек. Верни минимальное число последовательных карточек с суммарной шириной хотя бы limit. Считай limit положительным. Если подходящей полосы нет, верни 0.",
        example: ["shortestStrip([2,3,1,2,4,3], 7)", 2],
        check: ["Что вернёт shortestStrip([1,2,3,1,2], 6)?", 3],
        hint: "Пока ширина окна достаточна, пробуй удалить его левую карточку.",
        explanation: "Добавляем ширины 1, 2 и 3, пока сумма не доходит до 6. Это полоса длины 3. Убираем левую 1, и ширина падает до 5. Если сумма опять вырастет до 6, снова попробуем сжать полосу слева. Здесь ни одной соседней пары ширины 6 не набирается, поэтому тройку улучшить нельзя.",
        cost: "Время O(n), каждая граница проходит массив один раз · Память O(1)",
        code: `function shortestStrip(widths: number[], limit: number): number {
  let left = 0;
  let sum = 0;
  let best = Infinity;

  for (let right = 0; right < widths.length; right++) {
    sum += widths[right];
    while (sum >= limit) {
      best = Math.min(best, right - left + 1);
      sum -= widths[left++];
    }
  }
  return best === Infinity ? 0 : best;
}`,
      },
      {
        id: "range-totals",
        title: "Суммы по диапазонам",
        prompt: "Даны числа и запросы [l, r), где l включён, а r исключён. Верни сумму для каждого запроса в исходном порядке. Допускаются пустые диапазоны и отрицательные числа.",
        example: ["rangeTotals([3,1,4], [[0,2],[2,3]])", [4, 4]],
        check: ["Что вернёт rangeTotals([4,-2,5,1], [[0,4],[1,3],[2,2]])?", [8, 3, 0]],
        hint: "После одного прохода сумма любого диапазона находится вычитанием двух префиксов.",
        explanation: "Каждый префикс показывает сумму чисел левее своей позиции. Здесь получаем [0,4,2,7,8]. Для [1,3) берём 7, накопленные до позиции 3, и вычитаем 4, накопленные до позиции 1. В пустом диапазоне [2,2) вычитаем один префикс из самого себя.",
        cost: "Время O(n + q) для n чисел и q запросов · Вспомогательная память O(n)",
        code: `function rangeTotals(nums: number[], ranges: [number, number][]): number[] {
  const prefix = [0];
  for (const value of nums) {
    prefix.push(prefix[prefix.length - 1] + value);
  }
  return ranges.map(([left, right]) => prefix[right] - prefix[left]);
}`,
      },
    ],
  },
  "binary-search": {
    web: "У виртуального списка с карточками разной высоты можно хранить отсортированные накопленные высоты. По позиции прокрутки найди первую видимую карточку, затем отрисуй её и соседей. Если список изменился, пересчитай высоты перед новым поиском.",
    tasks: [
      {
        id: "last-position",
        title: "Последнее вхождение среди повторов",
        prompt: "Верни индекс последнего вхождения цели в отсортированном по неубыванию массиве. Если цели нет, верни −1.",
        example: ["lastPosition([1,2,2,4], 2)", 2],
        check: ["Что вернёт lastPosition([2,2,5,5,5], 5)?", 4],
        hint: "Найди первую позицию со значением строго больше цели. Кандидат находится слева от неё.",
        explanation: "Ищем первую позицию со значением больше 5. Любое число до 5 включительно отправляет поиск правее. В этом массиве все значения не больше 5, поэтому граница оказывается за концом, на индексе 5. Смотрим на один шаг левее и находим последнюю пятёрку на индексе 4.",
        cost: "Время O(log n) · Память O(1)",
        code: `function lastPosition(nums: number[], target: number): number {
  let left = 0;
  let right = nums.length;

  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] <= target) left = mid + 1;
    else right = mid;
  }

  const candidate = left - 1;
  return nums[candidate] === target ? candidate : -1;
}`,
      },
      {
        id: "next-frame",
        title: "Ближайшая метка на таймлайне",
        prompt: "Метки времени отсортированы по неубыванию. Верни ближайшую метку к текущему времени. При равном расстоянии выбери более раннюю метку. Если меток нет, верни null.",
        example: ["nearestMark([0,10,20,50], 17)", 20],
        check: ["Что вернёт nearestMark([0,12,12,18,33], 15)?", 12],
        hint: "Найди первую метку не раньше текущего времени. Сравни расстояние до неё и до метки перед ней.",
        explanation: "Бинарным поиском находим первую метку не раньше 15. Это 18. Справа все метки будут ещё дальше. Слева достаточно сравнить с соседней меткой 12. Обе на расстоянии 3, поэтому по условию выигрывает более ранняя.",
        cost: "Время O(log n) · Память O(1)",
        code: `function nearestMark(marks: number[], time: number): number | null {
  let left = 0;
  let right = marks.length;

  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    if (marks[mid] < time) left = mid + 1;
    else right = mid;
  }

  const before = marks[left - 1];
  const after = marks[left];
  if (before === undefined) return after ?? null;
  if (after === undefined) return before;
  return time - before <= after - time ? before : after;
}`,
      },
      {
        id: "find-rotated",
        title: "Поиск в циклически сдвинутом массиве",
        prompt: "Строго возрастающий массив сдвинули по кругу на неизвестное число позиций. Верни индекс цели или −1. Массив может быть пустым.",
        example: ["findRotated([6,8,1,2,4], 1)", 2],
        check: ["Что вернёт findRotated([9,12,14,2,4,6], 12)?", 1],
        hint: "Хотя бы половина от границы до середины отсортирована. Сравни цель с её крайними значениями.",
        explanation: "В середине [9,12,14,2,4,6] видим 14. От левого края до него идёт обычная отсортированная часть [9,12,14]. Число 12 лежит между её краями, поэтому оставляем только эту часть левее 14. Следующая середина даёт 12 на индексе 1.",
        cost: "Время O(log n) · Память O(1)",
        code: `function findRotated(nums: number[], target: number): number {
  let left = 0;
  let right = nums.length - 1;

  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] === target) return mid;

    if (nums[left] <= nums[mid]) {
      if (nums[left] <= target && target < nums[mid]) right = mid - 1;
      else left = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[right]) left = mid + 1;
      else right = mid - 1;
    }
  }
  return -1;
}`,
      },
      {
        id: "min-row-width",
        title: "Минимальная ширина контейнера",
        prompt: "Карточки с положительными целыми ширинами кладут слева направо без промежутков и переносят на новую строку, если следующая не помещается. Порядок менять нельзя. Верни минимальную целую ширину контейнера для размещения в atMost строках. Массив непустой, atMost ≥ 1.",
        example: ["minRowWidth([3,2,2], 2)", 4],
        check: ["Что вернёт minRowWidth([4,2,3,1,5], 3)?", 6],
        hint: "Если ширина подошла, любая большая тоже подойдёт. Проверяй кандидата одним проходом слева направо.",
        explanation: "При ширине 5 раскладка даёт четыре строки [4], [2,3], [1] и [5]. При ширине 6 хватает трёх строк [4,2], [3,1] и [5]. Любая большая ширина тоже сработает. В бинарном поиске проверяем очередную ширину одним проходом и ищем первую, которая подходит.",
        cost: "Время O(n log(S + 1)), где S — сумма ширин · Память O(1)",
        code: `function minRowWidth(widths: number[], atMost: number): number {
  let left = 0;
  let right = 0;
  for (const width of widths) {
    left = Math.max(left, width);
    right += width;
  }

  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    let rows = 1;
    let used = 0;
    for (const width of widths) {
      if (used + width > mid) {
        rows++;
        used = 0;
      }
      used += width;
    }
    if (rows <= atMost) right = mid;
    else left = mid + 1;
  }
  return left;
}`,
      },
    ],
  },
  intervals: {
    web: "В календаре сортировка событий по началу помогает строить полосы занятости. Для событий используй полуоткрытые интервалы [начало, конец), чтобы встречи в 10:00–11:00 и 11:00–12:00 не считались одновременными.",
    tasks: [
      {
        id: "merge-sorted",
        title: "Слить две отсортированные ленты",
        prompt: "Два массива содержат отметки времени, отсортированные по неубыванию. Верни общий массив в том же порядке сортировки. Сохрани повторы и исходные массивы.",
        example: ["mergeSorted([1,4], [2,3])", [1, 2, 3, 4]],
        check: ["Что вернёт mergeSorted([1,3,3], [0,3,6])?", [0, 1, 3, 3, 3, 6]],
        hint: "На каждом шаге бери меньший из двух текущих элементов.",
        explanation: "Сравниваем первые оставшиеся элементы обеих лент. Сначала берём 0 справа, затем 1 слева. Дальше собираем все три тройки, по одной за раз. После исчерпания левой ленты справа остаётся только 6, и его можно добавить сразу.",
        cost: "Время O(n + m) · Вспомогательная память O(1), результат занимает O(n + m)",
        code: `function mergeSorted(a: number[], b: number[]): number[] {
  const result: number[] = [];
  let i = 0;
  let j = 0;

  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) result.push(a[i++]);
    else result.push(b[j++]);
  }
  while (i < a.length) result.push(a[i++]);
  while (j < b.length) result.push(b[j++]);
  return result;
}`,
      },
      {
        id: "merge-sort",
        title: "Сортировка слиянием (merge sort)",
        prompt: "Верни новый массив, отсортированный по неубыванию. Реализуй сортировку слиянием без встроенного sort.",
        example: ["mergeSort([4,1,3,2])", [1, 2, 3, 4]],
        check: ["Что вернёт mergeSort([5,-1,5,0,2])?", [-1, 0, 2, 5, 5]],
        hint: "Разделяй массив пополам, пока в части не останется не больше одного элемента.",
        explanation: "Делим [5,−1,5,0,2] на [5,−1] и [5,0,2]. Продолжаем делить, пока в каждой части по одному числу. На обратном пути сливаем части и получаем [−1,5] и [0,2,5]. Сравнивая первые оставшиеся числа обеих половин, собираем итог. При равенстве берём число слева первым.",
        cost: "Время O(n log n) · Пиковая вспомогательная память O(n) с учётом текущих копий половин",
        code: `function mergeSort(nums: number[]): number[] {
  if (nums.length < 2) return nums.slice();

  const mid = Math.floor(nums.length / 2);
  const left = mergeSort(nums.slice(0, mid));
  const right = mergeSort(nums.slice(mid));
  const result: number[] = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }
  while (i < left.length) result.push(left[i++]);
  while (j < right.length) result.push(right[j++]);
  return result;
}`,
      },
      {
        id: "min-rooms",
        title: "Сколько нужно переговорных",
        prompt: "Каждая встреча занимает интервал [start, end), где start < end. Посчитай минимальное число комнат, чтобы провести все встречи без конфликтов.",
        example: ["minRooms([[0,10],[5,8]])", 2],
        check: ["Что вернёт minRooms([[1,4],[2,5],[4,6],[4,7]])?", 3],
        hint: "Преобразуй каждую встречу в два события. При одинаковом времени сначала обработай завершения.",
        explanation: "Каждый старт занимает комнату, каждое окончание освобождает. В момент 4 встреча [1,4) освобождает комнату до обработки новых стартов. Продолжается [2,5), а [4,6) и [4,7) начинаются. Одновременно идут три встречи, значит трёх комнат достаточно и меньше взять нельзя.",
        cost: "Время O(n log n) при сортировке событий за O(n log n) · Память O(n)",
        code: `function minRooms(meetings: [number, number][]): number {
  const events: [time: number, delta: number][] = [];
  for (const [start, end] of meetings) {
    events.push([start, 1], [end, -1]);
  }
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  let active = 0;
  let peak = 0;
  for (const [, delta] of events) {
    active += delta;
    peak = Math.max(peak, active);
  }
  return peak;
}`,
      },
      {
        id: "max-sessions",
        title: "Выбрать больше всего встреч",
        prompt: "Из списка встреч [start, end) с start < end выбери максимальное число непересекающихся встреч для одной комнаты. Верни количество. Между встречами перерыв не обязателен.",
        example: ["maxSessions([[0,10],[1,2],[2,3]])", 2],
        check: ["Что вернёт maxSessions([[1,5],[2,3],[3,4],[4,6],[6,7]])?", 4],
        hint: "Встреча, которая заканчивается раньше, оставляет больше времени для следующих.",
        explanation: "Первой заканчивается [2,3), поэтому выбираем её. После неё подходит [3,4). Встреча [1,5) уже пересекается с выбранными, пропускаем её. Дальше помещаются [4,6) и [6,7). Самое раннее окончание на каждом шаге оставляет максимум времени для следующих встреч.",
        cost: "Время O(n log n) при сортировке за O(n log n) · Память O(n) для копии и сортировки",
        code: `function maxSessions(meetings: [number, number][]): number {
  const sorted = [...meetings].sort((a, b) => a[1] - b[1]);
  let end = -Infinity;
  let count = 0;

  for (const [start, finish] of sorted) {
    if (start >= end) {
      end = finish;
      count++;
    }
  }
  return count;
}`,
      },
    ],
  },
  stack: {
    web: "В редакторе стек отмены хранит изменения по одному действию. Когда пользователь отменил шаг и внёс новую правку, очисти отдельный стек повтора. Для очереди уведомлений, наоборот, порядок входа совпадает с порядком показа.",
    tasks: [
      {
        id: "undo-edits",
        title: "Отменить правки в редакторе",
        prompt: "Строка в списке операций добавляет фрагмент текста. null отменяет последний добавленный фрагмент, который ещё не был отменён. Отмена в пустом редакторе ничего не делает. Верни итоговый текст.",
        example: ['undoEdits(["A","B",null,"C"])', "AC"],
        check: ['Что вернёт undoEdits([null,"UI","!","?",null,null," kit"])?', "UI kit"],
        hint: "Храни фрагменты в стеке. Объедини их после обработки всех действий.",
        explanation: "Первая отмена происходит в пустом редакторе, поэтому ничего не меняет. Затем на стек попадают UI, ! и ?. Две отмены снимают сначала ?, потом !. Добавляем фрагмент « kit» и соединяем оставшиеся части, сохраняя пробел.",
        cost: "Время O(n + L) для n операций и L символов ответа · Память O(n) без учёта строки ответа",
        code: `function undoEdits(operations: (string | null)[]): string {
  const fragments: string[] = [];
  for (const operation of operations) {
    if (operation === null) fragments.pop();
    else fragments.push(operation);
  }
  return fragments.join("");
}`,
      },
      {
        id: "queue-notifications",
        title: "Очередь уведомлений на двух стеках",
        prompt: "Строка добавляет уведомление в конец очереди. null забирает самое старое уведомление или null, если очередь пуста. Верни ответы на все операции чтения в исходном порядке. Используй два стека.",
        example: ['readQueue(["A","B",null,null,null])', ["A", "B", null]],
        check: ['Что вернёт readQueue(["x","y",null,"z",null,null,null])?', ["x", "y", "z", null]],
        hint: "Перекладывай входящий стек в стек выдачи только тогда, когда второй стек пуст.",
        explanation: "Пока никто не читает, x и y лежат во входящем стеке. При первом чтении перекладываем их в обратном порядке, и x оказывается сверху на выдачу. Когда приходит z, y уже ждёт выдачи, поэтому читаем сначала y. Потом перекладываем и отдаём z. Последнее чтение застаёт оба стека пустыми.",
        cost: "Время O(n) суммарно, O(1) амортизированно на операцию · Память O(n)",
        code: `function readQueue(operations: (string | null)[]): (string | null)[] {
  const incoming: string[] = [];
  const outgoing: string[] = [];
  const results: (string | null)[] = [];

  for (const operation of operations) {
    if (operation !== null) {
      incoming.push(operation);
      continue;
    }

    if (outgoing.length === 0) {
      while (incoming.length > 0) outgoing.push(incoming.pop()!);
    }
    results.push(outgoing.pop() ?? null);
  }
  return results;
}`,
      },
      {
        id: "moving-average",
        title: "Сгладить график измерений",
        prompt: "Для каждого нового измерения верни среднее последних k значений, включая это измерение. В начале бери все доступные значения. k — положительное целое. Результаты не округляй.",
        example: ["movingAverage([2,4,8], 2)", [2, 3, 6]],
        check: ["Что вернёт movingAverage([0,4,8,12], 2)?", [0, 2, 6, 10]],
        hint: "Храни не больше k значений. При заполнении массива перезаписывай самый старый элемент и вычитай его из суммы.",
        explanation: "После первого измерения среднее от [0] равно 0, после второго среднее от [0,4] равно 2. Для нового значения 8 вычитаем из суммы старый 0 и добавляем 8. Теперь среднее от [4,8] равно 6. На последнем шаге меняем 4 на 12 и получаем среднее 10. Два места для значений используются по кругу.",
        cost: "Время O(n) · Вспомогательная память O(min(k, n))",
        code: `function movingAverage(values: number[], k: number): number[] {
  const buffer: number[] = [];
  const averages: number[] = [];
  let sum = 0;

  for (let i = 0; i < values.length; i++) {
    const slot = i % k;
    sum -= buffer[slot] ?? 0;
    buffer[slot] = values[i];
    sum += values[i];
    averages.push(sum / buffer.length);
  }
  return averages;
}`,
      },
      {
        id: "next-taller-card",
        title: "Найти следующую более высокую карточку",
        prompt: "Для каждой высоты карточки найди расстояние по индексам до ближайшей справа строго большей высоты. Если такой карточки нет, запиши 0.",
        example: ["nextTallerCard([3,1,4])", [2, 1, 0]],
        check: ["Что вернёт nextTallerCard([2,2,5,1,4])?", [2, 1, 0, 1, 0]],
        hint: "Оставляй в стеке индексы карточек, для которых ответ ещё неизвестен.",
        explanation: "Обе карточки высоты 2 ждут в стеке, поскольку они равны друг другу. Высота 5 справа подходит обеим. Расстояния до неё равны 2 и 1. Высота 4 подходит карточке высоты 1 на соседней позиции. Для высот 5 и 4 подходящих карточек справа уже нет, поэтому там остаются нули.",
        cost: "Время O(n), каждый индекс добавляется и извлекается не больше одного раза · Память O(n)",
        code: `function nextTallerCard(heights: number[]): number[] {
  const result = new Array<number>(heights.length).fill(0);
  const pending: number[] = [];

  for (let i = 0; i < heights.length; i++) {
    while (pending.length > 0 && heights[pending[pending.length - 1]] < heights[i]) {
      const index = pending.pop()!;
      result[index] = i - index;
    }
    pending.push(i);
  }
  return result;
}`,
      },
    ],
  },
  "linked-list": {
    web: "Кэш недавно открытых документов можно устроить как Map из идентификаторов в узлы и двусвязный список по давности. При открытии перенеси узел в начало, а при заполнении удали последний. Для обычной отрисовки небольшого списка массив проще обходить и индексировать.",
    tasks: [
      {
        id: "middle-node",
        title: "Найти середину списка",
        prompt: "Верни значение среднего узла односвязного списка без циклов. При чётном числе узлов выбери второй из двух средних. Для пустого списка верни null.",
        example: ["Список 5 → 8 → 9", 8],
        check: ["Какое значение вернёт middleValue для списка 4 → 7 → 2 → 9?", 2],
        hint: "Пусть быстрый указатель проходит два узла за шаг, а медленный — один.",
        explanation: "Оба указателя начинают на 4. Через один шаг медленный стоит на 7, быстрый на 2. Через два шага медленный доходит до 2, быстрый выходит за край после 9. Медленный прошёл ровно половину списка и оказался на второй из двух центральных позиций.",
        cost: "Время O(n) · Память O(1)",
        code: `type MiddleNode = { value: number; next: MiddleNode | null };

function middleValue(head: MiddleNode | null): number | null {
  let slow = head;
  let fast = head;

  while (fast?.next) {
    slow = slow!.next;
    fast = fast.next.next;
  }
  return slow?.value ?? null;
}`,
      },
      {
        id: "has-list-cycle",
        title: "Обнаружить цикл в списке",
        prompt: "Проверь, есть ли цикл в связном списке. Верни true или false. Узлы сравнивай по ссылкам, поскольку значения могут повторяться.",
        example: ["Список 7 → 7 → конец", false],
        check: ["В списке 3 → 5 → 8 хвост указывает на узел 5. Что вернёт hasListCycle?", true],
        hint: "Что произойдёт, если по циклу одновременно двигаются указатели с разной скоростью?",
        explanation: "В цепочке 3 → 5 → 8 → 5 после первого шага медленный указатель стоит на 5, быстрый — на 8. После второго медленный приходит на 8, а быстрый делает круг 8 → 5 → 8 и оказывается там же. Сравниваем именно узлы. Одинаковые значения в разных местах сами по себе цикла не доказывают.",
        cost: "Время O(n) для n разных доступных узлов · Память O(1)",
        code: `type CycleNode = { value: number; next: CycleNode | null };

function hasListCycle(head: CycleNode | null): boolean {
  let slow = head;
  let fast = head;

  while (fast?.next) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
      },
      {
        id: "merge-linked",
        title: "Слить отсортированные списки",
        prompt: "Даны два непересекающихся односвязных списка, отсортированных по неубыванию. Соедини существующие узлы в один отсортированный список и верни голову.",
        example: ["Списки 1 → 4 и 2 → 3", [1, 2, 3, 4]],
        check: ["Запиши значения списка после слияния 2 → 5 и 1 → 2 → 7 в виде массива.", [1, 2, 2, 5, 7]],
        hint: "Служебный узел перед результатом помогает одинаково обработать первый и остальные элементы.",
        explanation: "Смотрим на текущие начала двух списков. Первой берём 1 справа, потом 2 слева и 2 справа. Следом подцепляем 5, а последний 7 можно присоединить целым хвостом. Служебный узел позволяет начать цепочку без особой проверки первого шага.",
        cost: "Время O(n + m) · Память O(1)",
        code: `type MergeNode = { value: number; next: MergeNode | null };

function mergeLinked(a: MergeNode | null, b: MergeNode | null): MergeNode | null {
  const dummy: MergeNode = { value: 0, next: null };
  let tail = dummy;

  while (a !== null && b !== null) {
    if (a.value <= b.value) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a ?? b;
  return dummy.next;
}`,
      },
      {
        id: "remove-from-end",
        title: "Удалить узел с конца",
        prompt: "Дан односвязный список без циклов. Удали n-й узел с конца, считая с 1, и верни новую голову. Число n целое и находится от 1 до длины списка.",
        example: ["Список 1 → 2 → 3 → 4, n = 2", [1, 2, 4]],
        check: ["Что останется в списке 8 → 4 → 1 при n = 3? Введи массив значений.", [4, 1]],
        hint: "Держи два указателя на расстоянии n узлов. Первый стартует со служебного узла.",
        explanation: "Ставим два указателя на служебный узел перед 8. Двигаем быстрый на три узла, и он сразу оказывается на последнем элементе 1. Медленный всё ещё перед 8, значит можно переключить его ссылку с 8 на 4. Так из результата исчезает первый узел, а цепочка 4 → 1 остаётся целой.",
        cost: "Время O(n) для списка из n узлов · Память O(1)",
        code: `type RemovableNode = { value: number; next: RemovableNode | null };

function removeFromEnd(head: RemovableNode | null, n: number): RemovableNode | null {
  const dummy: RemovableNode = { value: 0, next: head };
  let slow = dummy;
  let fast = dummy;

  for (let i = 0; i < n; i++) fast = fast.next!;
  while (fast.next !== null) {
    fast = fast.next;
    slow = slow.next!;
  }
  slow.next = slow.next!.next;
  return dummy.next;
}`,
      },
    ],
  },
  graphs: {
    web: "В редакторе фильтров дерево описывает вложенные группы, а граф — зависимости между виджетами. Считай порядок зависимостей отдельно от отрисовки. Если найдётся цикл, покажи понятное сообщение и попроси исправить настройки.",
    tasks: [
      {
        id: "menu-depth",
        title: "Измерить глубину меню",
        prompt: "Меню задано деревом, у каждого пункта есть массив дочерних пунктов. Верни число пунктов на самом длинном пути от корня до листа. Для меню без корня верни 0.",
        example: ["menuDepth({ children: [{ children: [] }] })", 2],
        check: ["Что вернёт menuDepth({ children: [{ children: [] }, { children: [{ children: [] }] }] })?", 3],
        hint: "Глубина пункта равна единице плюс максимальная глубина его дочерних пунктов.",
        explanation: "У листа нет дочерних пунктов, поэтому его глубина равна 1. У правого пункта есть один лист, значит его глубина 2. В корне сравниваем глубины левой и правой ветвей и берём большую. Добавляем 1 за сам корень и получаем путь из трёх пунктов.",
        cost: "Время O(n) · Память O(h) для глубины h",
        code: `type MenuItem = { children: MenuItem[] };

function menuDepth(root: MenuItem | null): number {
  if (root === null) return 0;

  let childDepth = 0;
  for (const child of root.children) {
    childDepth = Math.max(childDepth, menuDepth(child));
  }
  return childDepth + 1;
}`,
      },
      {
        id: "grid-distance",
        title: "Найти короткий путь по клеткам",
        prompt: "В прямоугольной сетке 0 означает свободную клетку, а 1 — стену. Найди минимальное число шагов от верхнего левого угла до нижнего правого. Ходить можно только по вертикали или горизонтали. Если пути нет, верни −1.",
        example: ["gridDistance([[0,0],[1,0]])", 2],
        check: ["Что вернёт gridDistance([[0,1,0,0],[0,0,0,1],[1,1,0,0]])?", 5],
        hint: "BFS перебирает клетки по возрастанию расстояния от старта.",
        explanation: "В очередь сначала попадает старт с расстоянием 0. Затем добавляем все свободные клетки в одном шаге от него, после них клетки в двух шагах и так далее. До правого нижнего угла можно дойти вниз, вправо, вправо, вниз, вправо. Поскольку очередь проверяет меньшие расстояния раньше, первый найденный путь уже кратчайший.",
        cost: "Время и память O(rows × cols) для непустой сетки",
        code: `function gridDistance(grid: number[][]): number {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  if (rows === 0 || cols === 0 || grid[0][0] === 1 || grid[rows - 1][cols - 1] === 1) {
    return -1;
  }

  const seen = grid.map(row => row.map(() => false));
  const queue: [row: number, col: number, steps: number][] = [[0, 0, 0]];
  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  seen[0][0] = true;

  for (let head = 0; head < queue.length; head++) {
    const [row, col, steps] = queue[head];
    if (row === rows - 1 && col === cols - 1) return steps;

    for (const [dr, dc] of directions) {
      const r = row + dr;
      const c = col + dc;
      if (grid[r]?.[c] !== 0 || seen[r][c]) continue;
      seen[r][c] = true;
      queue.push([r, c, steps + 1]);
    }
  }
  return -1;
}`,
      },
      {
        id: "widget-order",
        title: "Упорядочить зависимости виджетов",
        prompt: "Виджеты пронумерованы от 0 до n − 1. Пара [a,b] означает, что a должен загрузиться перед b. Верни порядок через очередь готовых виджетов. В начале добавляй их по возрастанию номера, затем проверяй зависимости в исходном порядке. При цикле верни [].",
        example: ["widgetOrder(4, [[0,2],[1,2],[2,3]])", [0, 1, 2, 3]],
        check: ["Что вернёт widgetOrder(5, [[1,3],[0,4],[1,2],[3,4]])?", [0, 1, 3, 2, 4]],
        hint: "Храни количество ещё не выполненных предпосылок у каждого виджета.",
        explanation: "У 0 и 1 нет предпосылок, поэтому они первые в очереди. После обработки 0 виджет 4 всё ещё ждёт 3. После 1 готовы 3 и 2, добавляем их в порядке рёбер. Обработка 3 делает готовым 4, но 2 уже стоит в очереди перед ним. Так получается нужный порядок.",
        cost: "Время и память O(V + E) для V виджетов и E зависимостей",
        code: `function widgetOrder(n: number, edges: [number, number][]): number[] {
  const next = Array.from({ length: n }, (): number[] => []);
  const incoming = new Array<number>(n).fill(0);
  for (const [from, to] of edges) {
    next[from].push(to);
    incoming[to]++;
  }

  const ready: number[] = [];
  for (let node = 0; node < n; node++) {
    if (incoming[node] === 0) ready.push(node);
  }

  for (let head = 0; head < ready.length; head++) {
    for (const neighbor of next[ready[head]]) {
      incoming[neighbor]--;
      if (incoming[neighbor] === 0) ready.push(neighbor);
    }
  }
  return ready.length === n ? ready : [];
}`,
      },
      {
        id: "two-groups",
        title: "Разделить конфликтующие задачи на две группы",
        prompt: "Граф задан списками соседей. Каждое ребро означает конфликт, и оно указано у обеих вершин. Верни true, если все вершины можно распределить по двум группам так, что соседи всегда в разных группах. Граф может быть несвязным.",
        example: ["canSplitGroups([[1],[0,2],[1]])", true],
        check: ["Что вернёт canSplitGroups([[],[2,3],[1,3],[1,2]])?", false],
        hint: "При обходе присваивай соседу противоположный цвет. Начинай новый обход в каждой ещё не раскрашенной компоненте.",
        explanation: "Изолированную вершину 0 можно отнести к любой группе. Затем начинаем с 1 и относим 2 и 3 к противоположной группе. Между 2 и 3 тоже есть связь, хотя их группы теперь совпадают. Перекраска исходной вершины только поменяет местами группы, а конфликт останется.",
        cost: "Время O(V + E) · Память O(V)",
        code: `function canSplitGroups(graph: number[][]): boolean {
  const colors = new Array<number>(graph.length).fill(0);
  for (let start = 0; start < graph.length; start++) {
    if (colors[start] !== 0) continue;
    colors[start] = 1;
    const queue = [start];

    for (let head = 0; head < queue.length; head++) {
      const node = queue[head];
      for (const neighbor of graph[node]) {
        if (colors[neighbor] === colors[node]) return false;
        if (colors[neighbor] === 0) {
          colors[neighbor] = -colors[node];
          queue.push(neighbor);
        }
      }
    }
  }
  return true;
}`,
      },
    ],
  },
  "dynamic-programming": {
    web: "В поиске по каталогу расстояние редактирования помогает предложить исправление короткой опечатки. Сначала сузь список кандидатов префиксом или категорией. Тогда не придётся сравнивать весь каталог посимвольно после каждой клавиши.",
    tasks: [
      {
        id: "grid-paths",
        title: "Посчитать маршруты в сетке",
        prompt: "В прямоугольной сетке 0 означает свободную клетку, 1 — препятствие. Посчитай пути из верхнего левого угла в нижний правый, двигаясь только вниз и вправо. Считай, что все вычисляемые количества — безопасные целые числа.",
        example: ["gridPaths([[0,0],[0,0]])", 2],
        check: ["Что вернёт gridPaths([[0,0,0],[0,1,0],[0,0,0]])?", 2],
        hint: "В каждую свободную клетку можно попасть только сверху или слева.",
        explanation: "В каждой свободной клетке складываем число путей сверху и слева. До клеток вдоль верхнего и левого края можно дойти по одному пути. В центре препятствие, туда записываем 0. В правый нижний угол приходит по одному пути сверху и слева, всего два.",
        cost: "Время O(rows × cols) · Память O(cols) для непустой сетки",
        code: `function gridPaths(grid: number[][]): number {
  const cols = grid[0]?.length ?? 0;
  if (cols === 0) return 0;

  const paths = new Array<number>(cols).fill(0);
  paths[0] = 1;
  for (const row of grid) {
    for (let col = 0; col < cols; col++) {
      if (row[col] === 1) {
        paths[col] = 0;
      } else if (col > 0) {
        paths[col] += paths[col - 1];
      }
    }
  }
  return paths[cols - 1];
}`,
      },
      {
        id: "min-tokens",
        title: "Собрать сумму минимумом жетонов",
        prompt: "Номиналы жетонов — положительные целые числа, каждого номинала доступно сколько угодно. Для неотрицательной целой суммы amount верни минимальное число жетонов. Если сумму собрать нельзя, верни −1.",
        example: ["minTokens([1,3,4], 6)", 2],
        check: ["Что вернёт minTokens([2,5,7], 11)?", 3],
        hint: "Для каждой суммы перебери, какой жетон мог стать последним.",
        explanation: "Начинаем с суммы 0, для неё требуется 0 жетонов. Для суммы 11 пробуем, чем закончить. Жетон 2 оставляет 9, которые набираются за два жетона. Жетон 5 оставляет 6, для которых нужны три двойки. Жетон 7 оставляет 4, для которых нужны две двойки. Лучший вариант требует три жетона.",
        cost: "Время O(amount × k + amount + 1) для k номиналов · Память O(amount + 1)",
        code: `function minTokens(values: number[], amount: number): number {
  const best = new Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;

  for (let sum = 1; sum <= amount; sum++) {
    for (const value of values) {
      if (value <= sum) best[sum] = Math.min(best[sum], best[sum - value] + 1);
    }
  }
  return best[amount] === Infinity ? -1 : best[amount];
}`,
      },
      {
        id: "edit-distance",
        title: "Оценить опечатку в поиске",
        prompt: "Определи минимальное число вставок, удалений и замен одного символа, необходимых для превращения строки a в b. Обе строки состоят из ASCII-символов и могут быть пустыми.",
        example: ['editDistance("kitten", "sitting")', 3],
        check: ['Что вернёт editDistance("flaw", "lawn")?', 2],
        hint: "Состояние — расстояние между двумя префиксами. В переходе сравни, что происходит с последними символами.",
        explanation: "Из flaw удаляем первую f и получаем law. Затем добавляем n и получаем lawn. Одной операции мало. Длины одинаковы, поэтому одна вставка или удаление не поможет, а одной замены недостаточно для всех отличающихся позиций. Код перебирает те же варианты для всё более длинных начал слов.",
        cost: "Время O((n + 1)(m + 1)) · Память O(m + 1) для строки b длины m",
        code: `function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);

  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const replace = row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, replace);
    }
    row = next;
  }
  return row[b.length];
}`,
      },
      {
        id: "choose-images",
        title: "Выбрать изображения в заданный бюджет",
        prompt: "Каждое изображение описано парой [размер в КБ, баллы полезности]. Размер — положительное целое. Изображение можно выбрать один раз. Верни максимальную сумму баллов при общем размере не больше целого неотрицательного бюджета.",
        example: ["chooseImages([[3,5],[4,6],[5,8]], 7)", 11],
        check: ["Что вернёт chooseImages([[2,4],[3,5],[4,7]], 6)?", 11],
        hint: "Для каждого изображения обновляй состояния бюджета от больших к меньшим.",
        explanation: "В бюджет 6 КБ помещаются изображения на 2 и 4 КБ с оценками 4 и 7. Комбинация на 2 и 3 КБ даёт только 9, а 3 и 4 КБ превышают бюджет. Когда добавляем очередное изображение, обходим бюджеты от больших к меньшим. Так вариант с меньшим бюджетом ещё не содержит этот же файл.",
        cost: "Время O((n + 1)(budget + 1)) · Память O(budget + 1)",
        code: `function chooseImages(images: [number, number][], budget: number): number {
  const best = new Array<number>(budget + 1).fill(0);
  for (const [size, points] of images) {
    for (let room = budget; room >= size; room--) {
      best[room] = Math.max(best[room], best[room - size] + points);
    }
  }
  return best[budget];
}`,
      },
    ],
  },
  backtracking: {
    web: "В настройщике темы можно перебрать совместимые варианты шрифта, размера и плотности и собрать набор для предпросмотра. Проверь каждое ограничение сразу после выбора. Если вариантов тысячи, отбирай или показывай их порциями, чтобы интерфейс оставался отзывчивым.",
    tasks: [
      {
        id: "filter-subsets",
        title: "Перебрать наборы фильтров",
        prompt: "Даны до 10 разных идентификаторов фильтров. Верни все подмножества, включая пустое. Для порядка вывода сначала сохраняй текущий набор, затем добавляй каждый следующий доступный элемент в порядке входа.",
        example: ["filterSubsets([1,2])", [[], [1], [1, 2], [2]]],
        check: ["Что вернёт filterSubsets([4,7,9])?", [[], [4], [4, 7], [4, 7, 9], [4, 9], [7], [7, 9], [9]]],
        hint: "В рекурсию передавай первый индекс, который ещё можно выбрать.",
        explanation: "Сначала записываем пустой набор. Выбираем 4 и записываем [4], затем пробуем его продолжения с 7 и 9. После возврата к пустому набору так же перебираем ветку с 7 и затем с 9. Берём только элементы правее последнего выбранного, поэтому один набор не появляется ещё раз в другом порядке.",
        cost: "Время и память результата O((n + 1) · 2ⁿ) · Вспомогательная память O(n + 1)",
        code: `function filterSubsets(ids: number[]): number[][] {
  const result: number[][] = [];
  const current: number[] = [];

  function build(start: number): void {
    result.push(current.slice());
    for (let i = start; i < ids.length; i++) {
      current.push(ids[i]);
      build(i + 1);
      current.pop();
    }
  }

  build(0);
  return result;
}`,
      },
      {
        id: "unique-layouts",
        title: "Переставить блоки без дубликатов",
        prompt: "Даны до 7 числовых идентификаторов блоков. Равные идентификаторы неразличимы. Верни все уникальные перестановки в лексикографическом порядке. Для пустого массива верни [[]].",
        example: ["uniqueLayouts([2,1,1])", [[1, 1, 2], [1, 2, 1], [2, 1, 1]]],
        check: ["Что вернёт uniqueLayouts([3,2,3])?", [[2, 3, 3], [3, 2, 3], [3, 3, 2]]],
        hint: "После сортировки пропускай повтор, если предыдущий равный элемент ещё не использован в текущем пути.",
        explanation: "Сортируем ID как [2,3,3]. Если первым взять 2, остаётся одна перестановка [2,3,3]. Если первым взять 3, получатся [3,2,3] и [3,3,2]. Выбирать вторую тройку в качестве первого элемента бессмысленно: она дала бы те же варианты. Внутри пути обе тройки использовать можно.",
        cost: "Время O(n · n!) в худшем случае при n ≥ 1 · Вспомогательная память O(n) без результата",
        code: `function uniqueLayouts(ids: number[]): number[][] {
  const sorted = [...ids].sort((a, b) => a - b);
  const used = sorted.map(() => false);
  const current: number[] = [];
  const result: number[][] = [];

  function build(): void {
    if (current.length === sorted.length) {
      result.push(current.slice());
      return;
    }

    for (let i = 0; i < sorted.length; i++) {
      if (used[i]) continue;
      if (i > 0 && sorted[i] === sorted[i - 1] && !used[i - 1]) continue;
      used[i] = true;
      current.push(sorted[i]);
      build();
      current.pop();
      used[i] = false;
    }
  }

  build();
  return result;
}`,
      },
      {
        id: "exact-widths",
        title: "Заполнить полосу блоками заданной ширины",
        prompt: "Даны разные положительные целые ширины блоков. Ширину каждого типа можно использовать многократно. Верни все наборы, сумма которых равна target от 0 до 12. Внутри набора ширины отсортированы. Перебирай варианты от меньших ширин к большим.",
        example: ["exactWidths([2,3,5], 7)", [[2, 2, 3], [2, 5]]],
        check: ["Что вернёт exactWidths([4,2,3], 6)?", [[2, 2, 2], [2, 4], [3, 3]]],
        hint: "Можно снова выбрать текущую ширину. После выбора не возвращайся к более маленьким ширинам.",
        explanation: "Начинаем с ширины 2. Остаток 4 заполняется либо ещё двумя двойками, либо одной четвёркой. Затем пробуем начать с 3 и дополняем ещё одной тройкой. После выбора 4 возвращаться к 2 уже нельзя, иначе набор [2,4] появился бы второй раз как [4,2].",
        cost: "Время зависит от числа посещённых префиксов и длины результата. Глубина и память пути O(target + 1), копия ширин занимает O(n).",
        code: `function exactWidths(widths: number[], target: number): number[][] {
  const sorted = [...widths].sort((a, b) => a - b);
  const current: number[] = [];
  const result: number[][] = [];

  function build(start: number, remaining: number): void {
    if (remaining === 0) {
      result.push(current.slice());
      return;
    }

    for (let i = start; i < sorted.length; i++) {
      const width = sorted[i];
      if (width > remaining) break;
      current.push(width);
      build(i, remaining - width);
      current.pop();
    }
  }

  build(0, target);
  return result;
}`,
      },
      {
        id: "word-grid",
        title: "Найти слово на сетке букв",
        prompt: "Дана прямоугольная сетка из ASCII-букв. Каждая строка сетки записана строкой. Проверь, можно ли пройти по горизонтали и вертикали, чтобы собрать слово. В пределах одного пути клетку можно использовать только один раз. Пустое слово всегда подходит.",
        example: ['wordExists(["AB","DC"], "ABC")', true],
        check: ['Что вернёт wordExists(["AB","CD"], "ABA")?', false],
        hint: "Отмечай клетку на время рекурсивного поиска. Снимай отметку при возврате.",
        explanation: "Начинаем с единственной A в левом верхнем углу. Соседняя B подходит для второй буквы. Для третьей буквы остаётся только вернуться к той же A, но она уже помечена как часть пути. Снимаем отметки при возврате, чтобы другие возможные пути могли использовать эти клетки.",
        cost: "Время O(rows × cols × 4ᴸ) сверху для слова длины L · Память O(rows × cols) для отметок и стека",
        code: `function wordExists(board: string[], word: string): boolean {
  if (word.length === 0) return true;
  const cols = board[0]?.length ?? 0;
  if (cols === 0) return false;
  const used = board.map(() => new Array<boolean>(cols).fill(false));

  function search(row: number, col: number, index: number): boolean {
    if (board[row]?.[col] !== word[index] || used[row][col]) return false;
    if (index === word.length - 1) return true;

    used[row][col] = true;
    const found = search(row + 1, col, index + 1)
      || search(row - 1, col, index + 1)
      || search(row, col + 1, index + 1)
      || search(row, col - 1, index + 1);
    used[row][col] = false;
    return found;
  }

  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < cols; col++) {
      if (search(row, col, 0)) return true;
    }
  }
  return false;
}`,
      },
    ],
  },
};
