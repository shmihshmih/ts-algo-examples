"use strict";

const priorityQueueCode = `class PriorityQueue<T> {
  private items: T[] = [];

  constructor(private readonly compare: (a: T, b: T) => number) {}

  get size(): number {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0];
  }

  push(value: T): void {
    this.items.push(value);
    let child = this.items.length - 1;
    while (child > 0) {
      const parent = Math.floor((child - 1) / 2);
      if (this.compare(this.items[parent], this.items[child]) <= 0) break;
      [this.items[parent], this.items[child]] = [this.items[child], this.items[parent]];
      child = parent;
    }
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const first = this.items[0];
    const last = this.items.pop()!;
    if (this.items.length === 0) return first;

    this.items[0] = last;
    let parent = 0;
    while (2 * parent + 1 < this.items.length) {
      let child = 2 * parent + 1;
      const right = child + 1;
      if (right < this.items.length && this.compare(this.items[right], this.items[child]) < 0) {
        child = right;
      }
      if (this.compare(this.items[parent], this.items[child]) <= 0) break;
      [this.items[parent], this.items[child]] = [this.items[child], this.items[parent]];
      parent = child;
    }
    return first;
  }
}`;

const searchTreeCode = `type SearchTree = [key: number, left: SearchTree, right: SearchTree] | null;`;

const monotoneQueueCode = `class MonotoneQueue {
  private indices: number[] = [];
  private head = 0;

  constructor(private readonly noBetter: (older: number, newer: number) => boolean) {}

  first(): number | undefined {
    return this.indices[this.head];
  }

  discardBefore(left: number): void {
    while (this.head < this.indices.length && this.indices[this.head] < left) {
      this.head++;
    }
  }

  push(index: number): void {
    while (
      this.indices.length > this.head
      && this.noBetter(this.indices[this.indices.length - 1], index)
    ) {
      this.indices.pop();
    }
    this.indices.push(index);
  }
}`;

const trieCode = `class TrieNode {
  children = new Map<string, TrieNode>();
  end = false;
}

function buildTrie(words: string[]): TrieNode {
  const root = new TrieNode();
  for (const word of words) {
    let node = root;
    for (const letter of word) {
      let child = node.children.get(letter);
      if (child === undefined) {
        child = new TrieNode();
        node.children.set(letter, child);
      }
      node = child;
    }
    node.end = true;
  }
  return root;
}`;

const trieLookupCode = trieCode + "\n\n" + `function findTrieNode(root: TrieNode, text: string): TrieNode | undefined {
  let node = root;
  for (const letter of text) {
    const child = node.children.get(letter);
    if (child === undefined) return undefined;
    node = child;
  }
  return node;
}`;

const lruCode = `class CacheEntry<K, V> {
  previous?: CacheEntry<K, V>;
  next?: CacheEntry<K, V>;

  constructor(readonly key: K, public value: V) {}
}

class LruCache<K, V> {
  private entries = new Map<K, CacheEntry<K, V>>();
  private newest?: CacheEntry<K, V>;
  private oldest?: CacheEntry<K, V>;

  constructor(private readonly capacity: number) {}

  get(key: K): V | undefined {
    const entry = this.entries.get(key);
    if (entry === undefined) return undefined;
    this.markRecent(entry);
    return entry.value;
  }

  put(key: K, value: V): K | undefined {
    if (this.capacity === 0) return undefined;
    const existing = this.entries.get(key);
    if (existing !== undefined) {
      existing.value = value;
      this.markRecent(existing);
      return undefined;
    }

    const entry = new CacheEntry(key, value);
    this.entries.set(key, entry);
    this.addFirst(entry);
    if (this.entries.size <= this.capacity) return undefined;

    const evicted = this.oldest!;
    this.unlink(evicted);
    this.entries.delete(evicted.key);
    return evicted.key;
  }

  private markRecent(entry: CacheEntry<K, V>): void {
    if (entry === this.newest) return;
    this.unlink(entry);
    this.addFirst(entry);
  }

  private unlink(entry: CacheEntry<K, V>): void {
    if (entry.previous !== undefined) entry.previous.next = entry.next;
    else this.newest = entry.next;

    if (entry.next !== undefined) entry.next.previous = entry.previous;
    else this.oldest = entry.previous;
  }

  private addFirst(entry: CacheEntry<K, V>): void {
    entry.previous = undefined;
    entry.next = this.newest;
    if (this.newest !== undefined) this.newest.previous = entry;
    else this.oldest = entry;
    this.newest = entry;
  }
}`;

const cacheCommandsCode = lruCode + "\n\n" + `type CacheCommand = ["get", string] | ["put", string, number];`;

const commonTableCode = `function commonLengths(a: string, b: string): number[][] {
  const lengths = Array.from({ length: a.length + 1 },
    () => new Array<number>(b.length + 1).fill(0),
  );

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        lengths[i][j] = lengths[i - 1][j - 1] + 1;
      } else {
        lengths[i][j] = Math.max(lengths[i - 1][j], lengths[i][j - 1]);
      }
    }
  }
  return lengths;
}`;

const binaryTreeCode = `type BinaryTree = [value: number, left: BinaryTree, right: BinaryTree] | null;`;

const gridDirectionsCode = `const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;`;

const fenwickCode = `class FenwickTree {
  private totals: number[];

  constructor(size: number) {
    this.totals = new Array<number>(size + 1).fill(0);
  }

  add(index: number, delta: number): void {
    for (let i = index + 1; i < this.totals.length; i += i & -i) {
      this.totals[i] += delta;
    }
  }

  prefix(end: number): number {
    let sum = 0;
    for (let i = end; i > 0; i -= i & -i) {
      sum += this.totals[i];
    }
    return sum;
  }
}`;

const advancedPractice = {
  "priority-queue": {
    web: "В очереди фоновых задач можно сначала выполнять срочные операции. Если приоритеты равны, используй номер добавления как второе правило сравнения, чтобы порядок был предсказуем. Для рейтинга из потока задай размер кучи равным числу мест на экране.",
    tasks: [
      {
        id: "stream-kth-largest",
        title: "Поддерживать топ‑k результатов в потоке",
        prompt: "После каждого числа верни k-е по величине из всех уже полученных. Повторы занимают отдельные места. Если пришло меньше k чисел, запиши null. k — положительное целое.",
        example: ["streamKthLargest([5,1,3,8], 2)", [null, 1, 3, 5]],
        check: ["Что вернёт streamKthLargest([4,9,2,7,1,8], 3)?", [null, null, 2, 4, 4, 7]],
        hint: "Храни только k лучших чисел. На вершине минимальной кучи будет худшее из них.",
        explanation: "После трёх чисел в тройке остаются 4, 9 и 2. Семёрка вытесняет 2, и границей становится 4. Единица хуже всех в тройке и ничего не меняет. Восьмёрка вытесняет 4. Теперь из 9, 8 и 7 худшая уже 7.",
        cost: "Время O(n log(k + 1)) · Вспомогательная память O(min(n,k)), массив ответов занимает O(n)",
        code: priorityQueueCode + "\n\n" + `function streamKthLargest(values: number[], k: number): (number | null)[] {
  const best = new PriorityQueue<number>((a, b) => a - b);
  return values.map(value => {
    if (best.size < k) {
      best.push(value);
    } else if (value > best.peek()!) {
      best.pop();
      best.push(value);
    }
    return best.size < k ? null : best.peek()!;
  });
}`,
      },
      {
        id: "frequent-tags-heap",
        title: "Отобрать самые частые теги",
        prompt: "Верни до k разных тегов по убыванию частоты. При равной частоте первым идёт тег, который раньше по алфавиту. Теги состоят из строчных латинских букв, k — неотрицательное целое.",
        example: ['frequentTags(["js","css","js","html"], 2)', ["js", "css"]],
        check: ['Что вернёт frequentTags(["ts","css","css","js","ts","html","js"], 2)?', ["css", "js"]],
        hint: "Подсчитай частоты в Map. Сравнивай кандидатов в куче так, чтобы первым удалялся наименее подходящий.",
        explanation: "Теги css, js и ts встречаются по два раза. Из них в две свободные позиции по алфавиту идут css и js. При переполнении куча убирает тег с меньшей частотой, а при равенстве — более поздний по алфавиту. Извлечение идёт от худшего к лучшему, поэтому в конце разворачиваем ответ.",
        cost: "Время O(n + u log(k + 1)) в среднем для n тегов и u разных тегов при сравнении ключей за O(1) · Память O(u)",
        code: priorityQueueCode + "\n\n" + `type TagFrequency = { tag: string; count: number };

function frequentTags(tags: string[], k: number): string[] {
  if (k === 0) return [];
  const counts = new Map<string, number>();
  for (const tag of tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);

  const selected = new PriorityQueue<TagFrequency>((a, b) =>
    a.count - b.count || (a.tag < b.tag ? 1 : a.tag > b.tag ? -1 : 0),
  );
  for (const [tag, count] of counts) {
    selected.push({ tag, count });
    if (selected.size > k) selected.pop();
  }

  const result: string[] = [];
  while (selected.size > 0) result.push(selected.pop()!.tag);
  return result.reverse();
}`,
      },
      {
        id: "merge-k-feeds",
        title: "Слить несколько отсортированных лент",
        prompt: "Каждая лента отсортирована по неубыванию времени. Верни общий массив отметок по неубыванию. Ленты могут быть пустыми, повторы нужно сохранить.",
        example: ["mergeFeeds([[1,4],[2,3],[0,5]])", [0, 1, 2, 3, 4, 5]],
        check: ["Что вернёт mergeFeeds([[],[2,6],[1,2,7],[0,4]])?", [0, 1, 2, 2, 4, 6, 7]],
        hint: "Держи в куче только первый ещё не взятый элемент каждой ленты.",
        explanation: "Первые кандидаты — 2, 1 и 0. Берём 0 и выставляем 4 из той же ленты. Берём 1 и выставляем следующую 2. Обе двойки попадают в ответ по очереди. Каждый раз меньшего элемента за выставленными кандидатами быть не может, потому что каждая лента уже отсортирована.",
        cost: "Время O(m + n log(m + 1)) для m лент и n отметок · Вспомогательная память O(min(m,n))",
        code: priorityQueueCode + "\n\n" + `type FeedEntry = { time: number; feed: number; index: number };

function mergeFeeds(feeds: number[][]): number[] {
  const next = new PriorityQueue<FeedEntry>((a, b) => a.time - b.time);
  for (let feed = 0; feed < feeds.length; feed++) {
    if (feeds[feed].length > 0) next.push({ time: feeds[feed][0], feed, index: 0 });
  }

  const merged: number[] = [];
  while (next.size > 0) {
    const { time, feed, index } = next.pop()!;
    merged.push(time);
    if (index + 1 < feeds[feed].length) {
      next.push({ time: feeds[feed][index + 1], feed, index: index + 1 });
    }
  }
  return merged;
}`,
      },
      {
        id: "priority-scheduling",
        title: "Выбрать порядок фоновых задач",
        prompt: "Задача записана как [имя, время появления, приоритет]. Каждый запуск занимает один шаг. Вход отсортирован по неубыванию целого неотрицательного времени. Среди доступных задач выбирай наибольший приоритет, при равенстве — меньший индекс во входе. Верни имена в порядке запуска.",
        example: ['scheduleJobs([["paint",0,1],["save",0,3],["sync",1,2]])', ["save", "sync", "paint"]],
        check: ['Что вернёт scheduleJobs([["a",0,1],["b",2,4],["c",2,4],["d",3,5]])?', ["a", "b", "d", "c"]],
        hint: "Куча должна содержать только задачи, которые уже поступили. Если ждать нечего, перенеси часы к следующему поступлению.",
        explanation: "В момент 0 доступна a. Следующие задачи появляются только в момент 2, поэтому перескакиваем через простой. У b и c одинаковый приоритет, первой запускаем b. В момент 3 приходит более срочная d и обходит c. После неё остаётся c.",
        cost: "Время O(n log(n + 1)) · Память O(n)",
        code: priorityQueueCode + "\n\n" + `type ReadyJob = { name: string; priority: number; order: number };

function scheduleJobs(jobs: [string, number, number][]): string[] {
  const ready = new PriorityQueue<ReadyJob>((a, b) =>
    b.priority - a.priority || a.order - b.order,
  );
  const schedule: string[] = [];
  let time = 0;
  let next = 0;

  while (next < jobs.length || ready.size > 0) {
    if (ready.size === 0) time = Math.max(time, jobs[next][1]);
    while (next < jobs.length && jobs[next][1] <= time) {
      const [name, , priority] = jobs[next];
      ready.push({ name, priority, order: next });
      next++;
    }
    schedule.push(ready.pop()!.name);
    time++;
  }
  return schedule;
}`,
      },
      {
        id: "dijkstra-with-heap",
        title: "Ускорить алгоритм Дейкстры с помощью кучи",
        prompt: "Заданы n вершин от 0 до n − 1, направленные рёбра [откуда, куда, вес] с конечными неотрицательными весами и существующий старт. Верни кратчайшие расстояния от старта или null для недостижимых вершин.",
        example: ["heapDistances(3, [[0,1,5],[0,2,1],[2,1,2]], 0)", [0, 3, 1]],
        check: ["Что вернёт heapDistances(5, [[0,1,8],[0,2,2],[2,1,1],[1,3,3],[2,3,9]], 0)?", [0, 3, 2, 6, null]],
        hint: "Добавляй в кучу пару из новой длины пути и вершины. При извлечении сверяй длину с лучшей известной.",
        explanation: "Из вершины 0 в очередь попадают маршруты до 1 за 8 и до 2 за 2. Куча первой отдаёт 2, а через неё путь до 1 сокращается до 3. Из 1 улучшаем путь до 3 до 6. Старая запись о пути до 1 за 8 ещё лежит в куче. Когда она выпадет, просто пропускаем её. Для вершины 4 путь не найден.",
        cost: "Время O(V + E log(E + 1)) · Память O(V + E) для списков рёбер, расстояний и очереди",
        code: priorityQueueCode + "\n\n" + `function heapDistances(
  n: number,
  edges: [number, number, number][],
  start: number,
): (number | null)[] {
  const outgoing = Array.from({ length: n }, (): [number, number][] => []);
  for (const [from, to, cost] of edges) outgoing[from].push([to, cost]);

  const dist = new Array<number>(n).fill(Infinity);
  const queue = new PriorityQueue<[number, number]>((a, b) => a[0] - b[0]);
  dist[start] = 0;
  queue.push([0, start]);

  while (queue.size > 0) {
    const [known, node] = queue.pop()!;
    if (known !== dist[node]) continue;
    for (const [to, cost] of outgoing[node]) {
      const candidate = known + cost;
      if (candidate < dist[to]) {
        dist[to] = candidate;
        queue.push([candidate, to]);
      }
    }
  }
  return dist.map(value => value === Infinity ? null : value);
}`,
      },
    ],
  },
  "binary-search-tree": {
    web: "Если коллекция меняется во время работы, сбалансированное дерево позволяет быстро найти ближайший ключ или выборку по диапазону. Например, из индекса по времени можно брать только события для видимой части таймлайна. Чтобы потренироваться, сначала нарисуй дерево из трёх узлов и отметь границы каждой ветки.",
    tasks: [
      {
        id: "bst-find-key",
        title: "Найти ключ в дереве поиска",
        prompt: "Дано дерево поиска с уникальными конечными числовыми ключами. Верни true, если цель есть в дереве. Узел записан как [ключ, левая ветвь, правая ветвь]. Пустая ветвь — null.",
        example: ["bstContains([7,[4,null,null],[9,[8,null,null],null]], 8)", true],
        check: ["Что вернёт bstContains([7,[4,null,[5,null,null]],[9,[8,null,null],null]], 6)?", false],
        hint: "На каждом узле выбирай ровно одну ветку. При равенстве цель найдена.",
        explanation: "Шестёрка меньше 7, значит уходим влево к 4. Она больше 4, поэтому переходим направо к 5. Шестёрка больше и 5, но справа от 5 пусто. Следовать в отброшенную ветку не нужно, потому что там все значения лежат по другую сторону от проверенного ключа.",
        cost: "Время O(h) для высоты h · Вспомогательная память O(1)",
        code: searchTreeCode + "\n\n" + `function bstContains(root: SearchTree, target: number): boolean {
  let node = root;
  while (node !== null) {
    if (node[0] === target) return true;
    node = target < node[0] ? node[1] : node[2];
  }
  return false;
}`,
      },
      {
        id: "bst-insert-key",
        title: "Вставить ключ на своё место",
        prompt: "Вставь конечный числовой ключ в дерево поиска на месте и верни корень. Если ключ уже есть, дерево остаётся прежним. Узлы задаются тройками [ключ, левая ветвь, правая ветвь].",
        example: ["bstInsert([7,[4,null,null],null], 5)", [7, [4, null, [5, null, null]], null]],
        check: ["Что вернёт bstInsert([7,[4,null,null],[9,null,null]], 8)?", [7, [4, null, null], [9, [8, null, null], null]]],
        hint: "Иди как при поиске. Когда нужная ветка пуста, поставь туда новый лист.",
        explanation: "От 7 двигаемся вправо, потому что 8 больше 7. От 9 — влево, потому что 8 меньше 9. Там нет узла, поэтому ставим лист [8,null,null]. Путь уже проверил обе границы, так что остальные ветки менять не надо.",
        cost: "Время O(h) · Вспомогательная память O(1) и не более одного нового узла",
        code: searchTreeCode + "\n\n" + `function bstInsert(root: SearchTree, key: number): SearchTree {
  if (root === null) return [key, null, null];
  let node = root;

  while (node[0] !== key) {
    const branch = key < node[0] ? 1 : 2;
    const child = node[branch];
    if (child === null) {
      node[branch] = [key, null, null];
      break;
    }
    node = child;
  }
  return root;
}`,
      },
      {
        id: "bst-check-rules",
        title: "Проверить, что дерево действительно поисковое",
        prompt: "У каждого узла все ключи слева должны быть меньше его ключа, а справа — больше. Ключи конечные. Верни true, если правило выполняется во всём дереве. Пустое дерево подходит.",
        example: ["validBst([7,[4,null,null],[9,null,null]])", true],
        check: ["Что вернёт validBst([7,[4,null,[8,null,null]],[9,null,null]])?", false],
        hint: "Передавай вниз обе границы, выставленные предыдущими узлами.",
        explanation: "От 7 уходим влево, поэтому всему поддереву выставляем верхнюю границу 7. От 4 уходим вправо и добавляем нижнюю границу 4. Ключ 8 проходит проверку «больше 4», но нарушает наследованное условие «меньше 7». Сравнения только с непосредственным родителем было бы мало.",
        cost: "Время O(n) · Память O(h) для стека вызовов",
        code: searchTreeCode + "\n\n" + `function validBst(root: SearchTree): boolean {
  function fits(node: SearchTree, min: number, max: number): boolean {
    if (node === null) return true;
    const [key, left, right] = node;
    return min < key && key < max && fits(left, min, key) && fits(right, key, max);
  }
  return fits(root, -Infinity, Infinity);
}`,
      },
      {
        id: "bst-kth-smallest",
        title: "Найти k-й наименьший ключ",
        prompt: "Дано правильное дерево поиска. Верни k-й наименьший ключ, считая с 1. k — положительное целое. Если ключей меньше k, верни null.",
        example: ["bstKth([7,[4,null,null],[9,null,null]], 2)", 7],
        check: ["Что вернёт bstKth([7,[4,[2,null,null],[5,null,null]],[9,[8,null,null],null]], 4)?", 7],
        hint: "Обходи дерево в порядке «левая ветвь, узел, правая ветвь» и считай посещённые узлы.",
        explanation: "Сначала спускаемся влево до 2. После 2 посещаем её родителя 4, затем 5 в правой ветке 4. Четвёртым становится корень 7. Останавливаемся сразу, поэтому узлы 8 и 9 посещать уже не нужно.",
        cost: "Время O(h + min(k,n)) · Память O(h) для стека",
        code: searchTreeCode + "\n\n" + `function bstKth(root: SearchTree, k: number): number | null {
  const stack: NonNullable<SearchTree>[] = [];
  let node = root;

  while (node !== null || stack.length > 0) {
    while (node !== null) {
      stack.push(node);
      node = node[1];
    }

    const [key, , right] = stack.pop()!;
    k--;
    if (k === 0) return key;
    node = right;
  }
  return null;
}`,
      },
      {
        id: "bst-range",
        title: "Выбрать ключи из заданного диапазона",
        prompt: "Верни ключи правильного дерева поиска от low до high включительно в порядке возрастания. Считай, что low ≤ high. Пропускай ветки, целиком лежащие вне диапазона.",
        example: ["bstRange([7,[4,null,null],[9,null,null]], 5, 10)", [7, 9]],
        check: ["Что вернёт bstRange([7,[4,[2,null,null],[5,null,null]],[9,[8,null,null],null]], 4, 8)?", [4, 5, 7, 8]],
        hint: "Если текущий ключ уже равен нижней границе, все ключи ещё левее слишком маленькие.",
        explanation: "У ключа 4 перестаём идти влево, поэтому узел 2 не нужен. Берём 4, затем 5 и 7. Ключ 9 выше границы, но в его левой ветке ещё может быть подходящее число. Там находится 8. Проход слева направо сразу даёт нужный порядок.",
        cost: "Время O(h + r) для r найденных ключей · Вспомогательная память O(h)",
        code: searchTreeCode + "\n\n" + `function bstRange(root: SearchTree, low: number, high: number): number[] {
  const result: number[] = [];
  function visit(node: SearchTree): void {
    if (node === null) return;
    const [key, left, right] = node;
    if (key > low) visit(left);
    if (low <= key && key <= high) result.push(key);
    if (key < high) visit(right);
  }

  visit(root);
  return result;
}`,
      },
    ],
  },
  "monotonic-queue": {
    web: "На графике можно показывать максимальную загрузку за последние k измерений. Если старый пик ушёл, очередь сразу подскажет следующий, а весь отрезок перечитывать не придётся. При одинаковых измерениях проверяй срок жизни по индексу, чтобы не удалить свежий пик вместе со старым.",
    tasks: [
      {
        id: "rolling-maximum",
        title: "Найти максимум каждого окна",
        prompt: "Верни максимумы всех непрерывных окон длины k. k — положительное целое, не больше длины массива. Два равных числа на разных позициях считаются разными элементами.",
        example: ["rollingMax([3,1,4,2], 2)", [3, 4, 4]],
        check: ["Что вернёт rollingMax([4,4,1,3,5,2], 3)?", [4, 4, 5, 5]],
        hint: "Если два кандидата равны, оставь тот, что позже уйдёт из окна.",
        explanation: "Из первых двух четвёрок оставляем более позднюю. Она даёт максимум первых двух окон, хотя первая четвёрка уже уходит. Когда приходит 5, она убирает всех меньших кандидатов. В последнем окне 5 всё ещё находится внутри, поэтому двойка максимум не меняет.",
        cost: "Время O(n) · Память O(n) для массива индексов и результата",
        code: monotoneQueueCode + "\n\n" + `function rollingMax(values: number[], k: number): number[] {
  const queue = new MonotoneQueue((older, newer) => values[older] <= values[newer]);
  const result: number[] = [];

  for (let right = 0; right < values.length; right++) {
    queue.discardBefore(right - k + 1);
    queue.push(right);
    if (right >= k - 1) result.push(values[queue.first()!]);
  }
  return result;
}`,
      },
      {
        id: "rolling-range",
        title: "Измерить разброс в каждом окне",
        prompt: "Для каждого окна длины k верни разницу между наибольшим и наименьшим числом. k — положительное целое, не больше длины массива.",
        example: ["rollingRange([1,5,2], 2)", [4, 3]],
        check: ["Что вернёт rollingRange([-2,4,4,1,5], 3)?", [6, 3, 4]],
        hint: "Храни две очереди индексов. Одна отдаёт максимум, другая минимум.",
        explanation: "В окне [−2,4,4] крайние значения дают 4 − (−2) = 6. После сдвига в [4,4,1] максимум остаётся 4, а минимум становится 1. В [4,1,5] максимум меняется на 5, минимум по-прежнему 1.",
        cost: "Время O(n) · Память O(n) для двух очередей и результата",
        code: monotoneQueueCode + "\n\n" + `function rollingRange(values: number[], k: number): number[] {
  const max = new MonotoneQueue((older, newer) => values[older] <= values[newer]);
  const min = new MonotoneQueue((older, newer) => values[older] >= values[newer]);
  const result: number[] = [];

  for (let right = 0; right < values.length; right++) {
    const left = right - k + 1;
    max.discardBefore(left);
    min.discardBefore(left);
    max.push(right);
    min.push(right);
    if (left >= 0) result.push(values[max.first()!] - values[min.first()!]);
  }
  return result;
}`,
      },
      {
        id: "stable-window-length",
        title: "Найти самый длинный стабильный отрезок",
        prompt: "Верни длину самого длинного непрерывного отрезка, в котором максимум минус минимум не больше limit. limit неотрицателен. Для пустого массива верни 0.",
        example: ["longestStable([8,2,4,7], 4)", 2],
        check: ["Что вернёт longestStable([8,2,4,7,3,5], 4)?", 4],
        hint: "Расширяй окно справа. Если разница стала слишком большой, сокращай окно слева.",
        explanation: "Пара [8,2] слишком контрастная, поэтому убираем 8. Позже [2,4,7] всё ещё слишком широкая по значению, поэтому убираем 2. Остаются [4,7], и к ним можно добавить 3 и 5. Разница между 7 и 3 равна 4, поэтому все четыре элемента подходят.",
        cost: "Время O(n) · Память O(n) для очередей индексов",
        code: monotoneQueueCode + "\n\n" + `function longestStable(values: number[], limit: number): number {
  const max = new MonotoneQueue((older, newer) => values[older] <= values[newer]);
  const min = new MonotoneQueue((older, newer) => values[older] >= values[newer]);
  let left = 0;
  let longest = 0;

  for (let right = 0; right < values.length; right++) {
    max.push(right);
    min.push(right);
    while (values[max.first()!] - values[min.first()!] > limit) {
      left++;
      max.discardBefore(left);
      min.discardBefore(left);
    }
    longest = Math.max(longest, right - left + 1);
  }
  return longest;
}`,
      },
      {
        id: "shortest-sum-with-negatives",
        title: "Найти короткий отрезок суммы с отрицательными числами",
        prompt: "Найди минимальную длину непустого непрерывного отрезка с суммой не меньше положительной цели. В массиве могут быть отрицательные числа. Если отрезка нет, верни 0.",
        example: ["shortestSumAtLeast([2,-1,2], 3)", 3],
        check: ["Что вернёт shortestSumAtLeast([2,-1,2,3,-4,2], 5)?", 2],
        hint: "Вычитай левую префиксную сумму из правой. Более поздний префикс с меньшей суммой даёт не меньшую сумму и более короткий отрезок.",
        explanation: "Накопленные суммы начинаются как [0,2,1,3,6]. Когда доходим до 6, начало на нуле даёт подходящий отрезок длины 4. Начало у суммы 1 тоже подходит и даёт длину 2. Равный или худший старый префикс можно вытеснить новым, а уже использованное начало удаляем: с более поздним концом оно дало бы только более длинный отрезок.",
        cost: "Время O(n) · Память O(n) для префиксов и очереди",
        code: monotoneQueueCode + "\n\n" + `function shortestSumAtLeast(values: number[], target: number): number {
  const prefix = [0];
  for (const value of values) prefix.push(prefix[prefix.length - 1] + value);

  const queue = new MonotoneQueue((older, newer) => prefix[older] >= prefix[newer]);
  let shortest = Infinity;

  for (let right = 0; right < prefix.length; right++) {
    let left = queue.first();
    while (left !== undefined && prefix[right] - prefix[left] >= target) {
      shortest = Math.min(shortest, right - left);
      queue.discardBefore(left + 1);
      left = queue.first();
    }
    queue.push(right);
  }
  return shortest === Infinity ? 0 : shortest;
}`,
      },
      {
        id: "deque-jump-score",
        title: "Набрать больше очков прыжками",
        prompt: "Начни с первой клетки непустого массива и закончи на последней. За прыжок можно продвинуться от 1 до k позиций, k — положительное целое. Суммируй значения всех посещённых клеток, включая первую и последнюю. Верни наибольшую сумму.",
        example: ["maxJumpScore([1,-1,-2,4,-7,3], 2)", 7],
        check: ["Что вернёт maxJumpScore([2,-5,4,-2,3,1], 2)?", 10],
        hint: "Для каждой клетки прибавь её очки к лучшему итогу в предыдущих k клетках. Пользуйся очередью максимумов.",
        explanation: "Лучшие итоги по клеткам равны 2, −3, 6, 4, 9 и 10. Например, на клетку со значением 3 выгоднее прыгнуть с итога 6, а не с 4. Очередь держит только итоги, которые ещё можно использовать для прыжка, и сразу показывает лучший.",
        cost: "Время O(n) · Память O(n) для итогов и очереди",
        code: monotoneQueueCode + "\n\n" + `function maxJumpScore(values: number[], k: number): number {
  const scores = [values[0]];
  const queue = new MonotoneQueue((older, newer) => scores[older] <= scores[newer]);
  queue.push(0);

  for (let i = 1; i < values.length; i++) {
    queue.discardBefore(i - k);
    scores[i] = values[i] + scores[queue.first()!];
    queue.push(i);
  }
  return scores[scores.length - 1];
}`,
      },
    ],
  },
  trie: {
    web: "Палитра команд может искать подсказки по первым буквам команды. Построй дерево один раз для загруженного словаря и ограничь выдачу несколькими результатами. Для поиска без учёта регистра одинаково преобразуй словарь и пользовательский запрос.",
    tasks: [
      {
        id: "trie-exact-word",
        title: "Проверить точное слово",
        prompt: "Словарь и запрос состоят из непустых слов из строчных латинских букв. Верни true, если в словаре есть целое слово, равное запросу.",
        example: ['trieHasWord(["cat","car"], "car")', true],
        check: ['Что вернёт trieHasWord(["cart","carpet","code"], "car")?', false],
        hint: "Успешный проход по буквам ещё требует проверки отметки конца слова.",
        explanation: "Из корня можем пройти c, a и r. Узел r существует, потому что от него идут cart и carpet. Отметки целого слова на r нет, поэтому точный поиск car возвращает false.",
        cost: "Построение O(D), поиск O(p) в среднем для D букв словаря и запроса длины p · Память O(D)",
        code: trieLookupCode + "\n\n" + `function trieHasWord(words: string[], word: string): boolean {
  const node = findTrieNode(buildTrie(words), word);
  return node?.end ?? false;
}`,
      },
      {
        id: "trie-check-prefix",
        title: "Проверить начало слова",
        prompt: "Верни true, если хотя бы одно слово из словаря начинается с prefix. Пустой префикс подходит любому слову. Для пустого словаря ответ всегда false. Вход состоит из строчных латинских букв.",
        example: ['trieHasPrefix(["mine","mini","mode"], "min")', true],
        check: ['Что вернёт trieHasPrefix(["code","coat","cup"], "cor")?', false],
        hint: "Для начала слова достаточно существующей цепочки букв, даже если последняя буква сама по себе не завершает слово.",
        explanation: "Переходим по c и o. Оттуда есть пути к d для code и a для coat, но ребра r нет. Значит ни одно слово с cor не начинается. При пустом префиксе проверяется только наличие хотя бы одного слова.",
        cost: "Построение O(D), поиск O(p) в среднем · Память O(D)",
        code: trieLookupCode + "\n\n" + `function trieHasPrefix(words: string[], prefix: string): boolean {
  if (words.length === 0) return false;
  return findTrieNode(buildTrie(words), prefix) !== undefined;
}`,
      },
      {
        id: "trie-autocomplete",
        title: "Собрать подсказки для автодополнения",
        prompt: "Верни до k разных слов с заданным префиксом. Порядок алфавитный, и слово идёт перед своим продолжением. Используй строчные латинские буквы. k — неотрицательное целое.",
        example: ['trieSuggestions(["cat","car","code","cap"], "ca", 2)', ["cap", "car"]],
        check: ['Что вернёт trieSuggestions(["coat","code","core","corn","cup"], "co", 3)?', ["coat", "code", "core"]],
        hint: "Перейди к общему префиксу и обходи дочерние буквы по алфавиту.",
        explanation: "Доходим до co. Первая ветка a даёт coat, следующая d даёт code. Затем через r первой подходит ветка e и слово core. Три подсказки готовы, поэтому corn и другие ветки больше не нужны.",
        cost: "Ожидаемое время O(D + p + v + L) для v посещённых узлов при алфавите из 26 букв и L букв ответа · Память O(D + p + h + L) для дерева, пути, стека и результата",
        code: trieLookupCode + "\n\n" + `function trieSuggestions(words: string[], prefix: string, k: number): string[] {
  if (k === 0) return [];
  const start = findTrieNode(buildTrie(words), prefix);
  if (start === undefined) return [];

  const result: string[] = [];
  const path = prefix.split("");
  function collect(node: TrieNode): void {
    if (node.end) result.push(path.join(""));
    for (const letter of [...node.children.keys()].sort()) {
      if (result.length === k) break;
      path.push(letter);
      collect(node.children.get(letter)!);
      path.pop();
    }
  }

  collect(start);
  return result;
}`,
      },
      {
        id: "trie-pattern",
        title: "Искать слова с неизвестной буквой",
        prompt: "Проверь, есть ли в словаре целое слово заданного шаблона. Точка в шаблоне означает ровно одну любую букву. Все остальные символы — строчные латинские буквы.",
        example: ['triePattern(["code","cat","car"], "c.r")', true],
        check: ['Что вернёт triePattern(["cat","car","code"], "ca..")?', false],
        hint: "Обычная буква задаёт один переход, а точка позволяет попробовать каждую дочернюю ветку.",
        explanation: "После c и a можно идти к t или r, поэтому первая точка использует один из этих переходов. И cat, и car здесь заканчиваются, а в шаблоне осталась ещё одна точка. Code пропускаем уже на второй букве, поэтому нужного слова нет.",
        cost: "Ожидаемое время O(D + v) для v узлов, проверенных по шаблону · Память O(D + p) для дерева и стека глубиной до p",
        code: trieCode + "\n\n" + `function triePattern(words: string[], pattern: string): boolean {
  const root = buildTrie(words);

  function matches(node: TrieNode, index: number): boolean {
    if (index === pattern.length) return node.end;
    const letter = pattern[index];
    if (letter !== ".") {
      const child = node.children.get(letter);
      return child !== undefined && matches(child, index + 1);
    }

    for (const child of node.children.values()) {
      if (matches(child, index + 1)) return true;
    }
    return false;
  }

  return matches(root, 0);
}`,
      },
      {
        id: "trie-shortest-root",
        title: "Заменить слова самым коротким началом",
        prompt: "Даны словарь непустых корней и список слов. Замени каждое слово самым коротким корнем, который совпадает с его началом. Если подходящего корня нет, сохрани слово. Используй строчные латинские буквы.",
        example: ['replaceRoots(["cat","bat","rat"], ["cattle","battery","rattled"])', ["cat", "bat", "rat"]],
        check: ['Что вернёт replaceRoots(["a","app","bat"], ["apple","batch","cat"])?', ["a", "bat", "cat"]],
        hint: "При проходе от корня первой встретится отметка самого короткого совпадения.",
        explanation: "Для apple первая отметка стоит уже на a, поэтому ветку до app проверять больше не нужно. Для batch отметку находим на bat. У cat нет подходящего начала в дереве, поэтому оно остаётся целиком.",
        cost: "Ожидаемое время O(D + N) для суммарных длин словаря и входных слов · Вспомогательная память O(D), отдельно хранится результат",
        code: trieCode + "\n\n" + `function replaceRoots(roots: string[], words: string[]): string[] {
  const root = buildTrie(roots);
  return words.map(word => {
    let node = root;
    for (let i = 0; i < word.length; i++) {
      const child = node.children.get(word[i]);
      if (child === undefined) break;
      if (child.end) return word.slice(0, i + 1);
      node = child;
    }
    return word;
  });
}`,
      },
    ],
  },
  "lru-cache": {
    web: "Кэш может хранить недавние предпросмотры документов или результаты подсчётов в памяти. Если содержимое документа поменялось, используй ключ с его версией или обнови запись. Давность помогает решить, что вытеснить при заполнении.",
    tasks: [
      {
        id: "recent-documents-array",
        title: "Показать последние открытые документы",
        prompt: "Верни список последних разных документов от нового к старому. При повторном открытии документ перемещается в начало. В списке не больше limit записей, limit — неотрицательное целое.",
        example: ['recentDocuments(["a","b","a","c"], 2)', ["c", "a"]],
        check: ['Что вернёт recentDocuments(["a","b","c","a","d","b"], 3)?', ["b", "d", "a"]],
        hint: "Если документ уже в списке, убери старую позицию перед добавлением в начало.",
        explanation: "Первые три документа дают [c,b,a]. Повтор a переносит его вперёд. После открытия d выбывает b, получается [d,a,c]. Последний b снова появляется первым, а c уходит. Так можно вручную проверить идею LRU на обычном массиве.",
        cost: "Время O(n(min(n,limit) + 1)) из-за поиска и сдвигов · Память O(min(n,limit) + 1)",
        code: `function recentDocuments(opened: string[], limit: number): string[] {
  const recent: string[] = [];
  for (const id of opened) {
    const existing = recent.indexOf(id);
    if (existing !== -1) recent.splice(existing, 1);
    recent.unshift(id);
    if (recent.length > limit) recent.pop();
  }
  return recent;
}`,
      },
      {
        id: "lru-map-order",
        title: "Проследить порядок записей в Map",
        prompt: "Операция open помещает документ в кэш или отмечает его свежим. read отмечает документ свежим, только если он есть в кэше. При переполнении убери самый давний. Верни порядок от свежих к старым. limit — неотрицательное целое.",
        example: ['cacheTouchOrder(2, [["open","a"],["open","b"],["read","a"],["open","c"]])', ["c", "a"]],
        check: ['Что вернёт cacheTouchOrder(3, [["open","m"],["open","n"],["open","p"],["read","m"],["read","x"],["open","q"],["read","p"]])?', ["p", "q", "m"]],
        hint: "Map перечисляет ключи по порядку добавления. Удаление с повторной вставкой переносит ключ в конец.",
        explanation: "Перед открытием q ключи идут от старых к новым как n, p, m. Чтение отсутствующего x ничего не поменяло. Вставка q вытесняет n, а чтение p переносит p в конец. Для ответа разворачиваем порядок, потому что в задании самые свежие идут первыми.",
        cost: "n обновлений Map и один проход по оставшимся ключам · Память O(min(n,limit) + 1)",
        code: `function cacheTouchOrder(limit: number, commands: ["open" | "read", string][]): string[] {
  const recent = new Map<string, true>();
  for (const [kind, id] of commands) {
    if (kind === "read" && !recent.has(id)) continue;
    recent.delete(id);
    recent.set(id, true);

    if (recent.size > limit) {
      const oldest = recent.keys().next().value!;
      recent.delete(oldest);
    }
  }
  return [...recent.keys()].reverse();
}`,
      },
      {
        id: "lru-linked-cache",
        title: "Реализовать LRU через Map и список",
        prompt: "Команда put записывает значение и делает ключ свежим. get даёт значение или null при промахе. Успешное чтение обновляет давность. Верни результаты только команд get. Вместимость — неотрицательное целое, при нуле ничего не хранится.",
        example: ['cacheReads(2, [["put","a",10],["put","b",20],["get","a"],["put","c",30],["get","b"],["get","c"]])', [10, null, 30]],
        check: ['Что вернёт cacheReads(2, [["put","a",1],["put","b",2],["put","a",5],["put","c",7],["get","b"],["get","a"],["get","c"]])?', [null, 5, 7]],
        hint: "Один и тот же узел хранит значение и две ссылки. Map даёт адрес узла, а обе ссылки позволяют переставить его.",
        explanation: "Повторная запись для a меняет 1 на 5 и переносит a вперёд. После вставки c из списка уходит b. Читаем b и получаем промах, затем читаем 5 и 7. При переносе сначала соединяем прежних соседей узла, затем ставим его перед текущим началом списка.",
        cost: "O(1) в среднем на get и put в модели хеш-таблицы · Память O(limit) для кэша, ещё O(r) для r результатов чтения",
        code: cacheCommandsCode + "\n\n" + `function cacheReads(limit: number, commands: CacheCommand[]): (number | null)[] {
  const cache = new LruCache<string, number>(limit);
  const reads: (number | null)[] = [];

  for (const command of commands) {
    if (command[0] === "put") {
      cache.put(command[1], command[2]);
    } else {
      reads.push(cache.get(command[1]) ?? null);
    }
  }
  return reads;
}`,
      },
      {
        id: "lru-hit-stats",
        title: "Посчитать попадания и промахи кэша",
        prompt: "Каждое открытие документа ищет его ID в кэше. При попадании запись становится свежей. При промахе документ загружается и добавляется в кэш, если вместимость больше нуля. Верни [попадания, промахи]. limit — неотрицательное целое.",
        example: ['documentCacheStats(["a","b","a","c","b"], 2)', [1, 4]],
        check: ['Что вернёт documentCacheStats(["a","b","c","a","d","a","b"], 3)?', [2, 5]],
        hint: "Успешное получение уже обновляет давность. При промахе добавь документ после того, как посчитал его.",
        explanation: "Первые a, b и c загружаются. Следующее a уже в памяти. Вставка d вытесняет b, а повтор a снова попадает в кэш. Последний b нужно загрузить заново. Из семи открытий только два нашлись в памяти.",
        cost: "Время O(n) в среднем · Память O(min(n,limit) + 1)",
        code: lruCode + "\n\n" + `function documentCacheStats(opened: string[], limit: number): [number, number] {
  const cache = new LruCache<string, true>(limit);
  let hits = 0;
  for (const id of opened) {
    if (cache.get(id) === true) {
      hits++;
    } else {
      cache.put(id, true);
    }
  }
  return [hits, opened.length - hits];
}`,
      },
      {
        id: "lru-eviction-log",
        title: "Записать, какие документы вытеснил кэш",
        prompt: "Обработай get и put по правилам LRU. Верни только ключи, которые пришлось вытеснить из-за нехватки места, в порядке вытеснения. limit — неотрицательное целое. При нулевой вместимости кэш пуст.",
        example: ['evictionLog(1, [["put","a",1],["put","a",2],["put","b",3]])', ["a"]],
        check: ['Что вернёт evictionLog(3, [["put","a",1],["put","b",2],["put","c",3],["get","a"],["put","d",4],["put","c",30],["put","e",5],["get","x"],["put","f",6]])?', ["b", "a", "d"]],
        hint: "Пусть put возвращает ключ, который действительно был удалён из конца списка.",
        explanation: "Чтение a делает b самым давним, поэтому при вставке d уходит b. Обновление c ставит его в начало, и при вставке e уходит a. Промах при чтении x порядок не меняет. Вставка f вытесняет d. Обновление значения занимает существующее место и само по себе никого не вытесняет.",
        cost: "Время O(n) в среднем · Вспомогательная память O(min(n,limit) + 1) и O(e) для e вытеснений",
        code: cacheCommandsCode + "\n\n" + `function evictionLog(limit: number, commands: CacheCommand[]): string[] {
  const cache = new LruCache<string, number>(limit);
  const evicted: string[] = [];
  for (const command of commands) {
    if (command[0] === "get") {
      cache.get(command[1]);
    } else {
      const key = cache.put(command[1], command[2]);
      if (key !== undefined) evicted.push(key);
    }
  }
  return evicted;
}`,
      },
    ],
  },
  "subsequence-dp": {
    web: "Общая подпоследовательность помогает отобразить сравнение версий текста. По оставшимся общим элементам можно найти места вставок и удалений. Для большого документа сравнивай строки или слова, а таблицу по отдельным символам оставляй для небольших изменённых фрагментов.",
    tasks: [
      {
        id: "lis-length",
        title: "Измерить длину возрастающей подпоследовательности",
        prompt: "Можно пропускать числа, сохраняя их исходный порядок. Верни длину самой длинной строго возрастающей цепочки. Пустой массив даёт 0. Равные числа друг друга не продолжают.",
        example: ["lisLength([3,1,2,4])", 3],
        check: ["Что вернёт lisLength([5,1,4,2,3,8])?", 4],
        hint: "Для текущего числа перебери меньшие числа слева и посмотри, на каком заканчивается лучшая цепочка.",
        explanation: "На 1 заканчивается цепочка длины 1. Двойка продолжает её до длины 2, тройка до 3, а восьмёрка до 4. Четвёрка раньше тройки, но цепочку через 4 нельзя продолжить числом 3. Поэтому отдельно храним длину для каждой позиции.",
        cost: "Время O(n²) · Память O(n)",
        code: `function lisLength(values: number[]): number {
  const ends = new Array<number>(values.length).fill(1);
  let longest = 0;

  for (let i = 0; i < values.length; i++) {
    for (let j = 0; j < i; j++) {
      if (values[j] < values[i]) ends[i] = Math.max(ends[i], ends[j] + 1);
    }
    longest = Math.max(longest, ends[i]);
  }
  return longest;
}`,
      },
      {
        id: "lis-rebuild",
        title: "Восстановить саму возрастающую цепочку",
        prompt: "Верни одну самую длинную строго возрастающую подпоследовательность. При равной длине выбирай более ранний конец. При выборе предшественника равной длины тоже бери более ранний индекс. Для пустого массива верни [].",
        example: ["lisWithPath([4,2,3,1,5])", [2, 3, 5]],
        check: ["Что вернёт lisWithPath([4,1,6,2,3,8,7])?", [1, 2, 3, 8]],
        hint: "Когда нашёл более длинную цепочку, запомни индекс элемента, с которого на неё перешёл.",
        explanation: "К числу 3 ведёт цепочка 1, 2, 3. Её одинаково хорошо продолжают 8 и 7, но 8 стоит раньше. Идём по запомненным индексам от 8 к 3, потом к 2 и 1. Это порядок с конца, поэтому перед возвратом разворачиваем результат.",
        cost: "Время O(n²) · Память O(n) для длин и предшественников",
        code: `function lisWithPath(values: number[]): number[] {
  const lengths = new Array<number>(values.length).fill(1);
  const previous = new Array<number>(values.length).fill(-1);
  let end = -1;

  for (let i = 0; i < values.length; i++) {
    for (let j = 0; j < i; j++) {
      if (values[j] < values[i] && lengths[j] + 1 > lengths[i]) {
        lengths[i] = lengths[j] + 1;
        previous[i] = j;
      }
    }
    if (end === -1 || lengths[i] > lengths[end]) end = i;
  }

  const path: number[] = [];
  for (let i = end; i !== -1; i = previous[i]) path.push(values[i]);
  return path.reverse();
}`,
      },
      {
        id: "lis-binary-search",
        title: "Ускорить подсчёт длины бинарным поиском",
        prompt: "Вычисли длину наибольшей строго возрастающей подпоследовательности за O(n log(n + 1)). Для пустого массива верни 0.",
        example: ["lisFast([2,2,3,1,4])", 3],
        check: ["Что вернёт lisFast([3,5,2,2,4,6,1])?", 3],
        hint: "Для каждой длины храни минимальный возможный последний элемент. Ищи первую позицию, где конец не меньше нового числа.",
        explanation: "После 3 и 5 возможные концы равны [3,5]. Двойка улучшает конец цепочки длины 1, а вторая двойка длину не увеличивает. Четвёрка меняет 5, а шестёрка даёт цепочку длины 3. Последняя единица улучшает только конец самой короткой цепочки. Число записанных длин остаётся тем же.",
        cost: "Время O(n log(n + 1)) · Память O(n)",
        code: `function lisFast(values: number[]): number {
  const tails: number[] = [];

  for (const value of values) {
    let left = 0;
    let right = tails.length;
    while (left < right) {
      const mid = left + Math.floor((right - left) / 2);
      if (tails[mid] < value) left = mid + 1;
      else right = mid;
    }
    tails[left] = value;
  }
  return tails.length;
}`,
      },
      {
        id: "lcs-length",
        title: "Найти длину общей подпоследовательности",
        prompt: "В каждой из двух ASCII-строк можно вычеркнуть часть символов. Верни длину самой длинной строки, которая может остаться в обеих. Исходный порядок символов сохраняется.",
        example: ['lcsLength("abcde", "ace")', 3],
        check: ['Что вернёт lcsLength("stone", "longest")?', 3],
        hint: "Сравни последние буквы двух префиксов. При совпадении смотри по диагонали таблицы, иначе проверь обе возможности пропуска.",
        explanation: "В обоих словах можно оставить o, n и e в этом порядке. Буквы s и t в первом слове идут до них, а во втором после них. При разных концах таблица сравнивает два варианта: вычеркнуть последний символ первой строки или второй. При одинаковых концах длину увеличиваем на один.",
        cost: "Время и память O((n + 1)(m + 1)) для строк длин n и m",
        code: commonTableCode + "\n\n" + `function lcsLength(a: string, b: string): number {
  const lengths = commonLengths(a, b);
  return lengths[a.length][b.length];
}`,
      },
      {
        id: "lcs-rebuild",
        title: "Восстановить общие символы двух версий",
        prompt: "Верни одну наибольшую общую подпоследовательность двух ASCII-строк. Двигайся назад по таблице. При несовпадении последних символов и равной длине вариантов вычёркивай символ первой строки.",
        example: ['lcsText("stone", "longest")', "one"],
        check: ['Что вернёт lcsText("abc", "bac")?', "ac"],
        hint: "Начни в правом нижнем углу таблицы. При совпадении сохрани символ и уменьши оба индекса.",
        explanation: "Последняя c совпадает, поэтому берём её. В оставшихся ab и ba можно выбрать a или b, обе длины равны единице. По условию вычёркиваем последнюю b первой строки и затем находим общее a. Собранные с конца символы разворачиваем.",
        cost: "Время O((n + 1)(m + 1)) на таблицу и O(n + m) на восстановление · Память O((n + 1)(m + 1))",
        code: commonTableCode + "\n\n" + `function lcsText(a: string, b: string): string {
  const lengths = commonLengths(a, b);
  const letters: string[] = [];
  let i = a.length;
  let j = b.length;

  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      letters.push(a[i - 1]);
      i--;
      j--;
    } else if (lengths[i - 1][j] >= lengths[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  return letters.reverse().join("");
}`,
      },
    ],
  },
  "binary-trees": {
    web: "Когда два элемента интерфейса вложены в разные ветки, поиск общего предка помогает найти контейнер, который их объединяет. Для сохранения дерева в файле помечай пустые ветки, чтобы при загрузке узлы вернулись в нужные места.",
    tasks: [
      {
        id: "binary-tree-mirror",
        title: "Отразить двоичное дерево",
        prompt: "Сделай зеркальную копию дерева. В каждой вершине левая и правая ветки должны поменяться местами, а значения сохраниться. Вход не меняй. Узел записан как [значение, левая ветвь, правая ветвь].",
        example: ["mirrorTree([3,[1,null,null],[6,null,null]])", [3, [6, null, null], [1, null, null]]],
        check: ["Что вернёт mirrorTree([5,[2,[1,null,null],null],[8,null,null]])?", [5, [8, null, null], [2, null, [1, null, null]]]],
        hint: "Новую левую ветку собери из прежней правой, применив то же правило к её детям.",
        explanation: "У 5 меняем местами ветки с 2 и 8. Лист 8 остаётся листом. У 2 тоже меняем ветки: 1 была слева и окажется справа. Для каждого узла создаём новую тройку, поэтому исходное дерево остаётся прежним.",
        cost: "Время O(n) · Память O(h) для стека и O(n) для копии",
        code: binaryTreeCode + "\n\n" + `function mirrorTree(node: BinaryTree): BinaryTree {
  if (node === null) return null;
  const [value, left, right] = node;
  return [value, mirrorTree(right), mirrorTree(left)];
}`,
      },
      {
        id: "binary-tree-diameter",
        title: "Найти самый длинный путь в дереве",
        prompt: "Верни длину самого длинного пути между двумя узлами. Длину считай по рёбрам. Путь может проходить внутри одной ветки. Для пустого дерева и дерева из одного узла ответ 0.",
        example: ["treeDiameter([5,[2,[1,null,null],null],[8,null,null]])", 3],
        check: ["Что вернёт treeDiameter([9,[4,[2,[1,null,null],null],[6,null,[7,null,null]]],null])?", 4],
        hint: "У каждого узла сложи длины двух спусков, а своему родителю передай только больший из них.",
        explanation: "Через узел 4 можно пройти 1 → 2 → 4 → 6 → 7, это четыре ребра. Ветка от корня 9 до любого листа содержит только три ребра. Поэтому обновляем общий рекорд у каждого узла, а наверх передаём высоту одной ветки.",
        cost: "Время O(n) · Память O(h) для стека",
        code: binaryTreeCode + "\n\n" + `function treeDiameter(root: BinaryTree): number {
  let longest = 0;
  function height(node: BinaryTree): number {
    if (node === null) return 0;
    const left = height(node[1]);
    const right = height(node[2]);
    longest = Math.max(longest, left + right);
    return 1 + Math.max(left, right);
  }

  height(root);
  return longest;
}`,
      },
      {
        id: "binary-tree-lca",
        title: "Найти ближайшего общего предка",
        prompt: "В дереве все значения разные. Даны два разных существующих значения a и b. Верни значение самого глубокого узла, чья ветка содержит оба. Сам узел считается частью своей ветки.",
        example: ["lowestAncestor([3,[1,null,null],[5,null,null]], 1, 5)", 3],
        check: ["Что вернёт lowestAncestor([9,[4,[2,[1,null,null],null],[6,null,[7,null,null]]],null], 1, 7)?", 4],
        hint: "Если в левой и правой ветвях нашли по одному нужному узлу, пути расходятся прямо здесь.",
        explanation: "Под узлом 4 левая ветка находит 1, а правая находит 7. Поэтому именно 4 первым объединяет обе находки. У 9 приходят сведения только слева, и он передаёт 4 дальше. Если часть пути начинается с самого a или b, можно вернуть найденное значение, не заглядывая ниже.",
        cost: "Время O(n) в худшем случае · Память O(h) для стека",
        code: binaryTreeCode + "\n\n" + `function lowestAncestor(node: BinaryTree, a: number, b: number): number | null {
  if (node === null) return null;
  const [value, left, right] = node;
  if (value === a || value === b) return value;

  const fromLeft = lowestAncestor(left, a, b);
  const fromRight = lowestAncestor(right, a, b);
  return fromLeft !== null && fromRight !== null ? value : fromLeft ?? fromRight;
}`,
      },
      {
        id: "binary-tree-encode",
        title: "Записать дерево в строку",
        prompt: "Запиши узлы в порядке «значение, левая ветвь, правая ветвь». Вместо каждой пустой ветви поставь #. Соедини все части запятыми без пробелов. Значения — безопасные целые числа.",
        example: ["encodeTree([2,null,[3,null,null]])", "2,#,3,#,#"],
        check: ["Что вернёт encodeTree([8,null,[3,[4,null,null],null]])?", "8,#,3,4,#,#,#"],
        hint: "Сначала запиши значение самого узла, потом рекурсивно запиши обе ветви.",
        explanation: "У 8 слева пусто, поэтому сразу получаем 8,#. Справа идёт 3, а у неё слева 4. Лист 4 даёт два символа #, и ещё один говорит, что у 3 нет правой ветки. По этим отметкам видно, где заканчивается каждая ветвь.",
        cost: "Время O(n + L) для строки длины L · Память O(n + L) для частей строки и стека",
        code: binaryTreeCode + "\n\n" + `function encodeTree(root: BinaryTree): string {
  const parts: string[] = [];
  function append(node: BinaryTree): void {
    if (node === null) {
      parts.push("#");
      return;
    }
    parts.push(String(node[0]));
    append(node[1]);
    append(node[2]);
  }

  append(root);
  return parts.join(",");
}`,
      },
      {
        id: "binary-tree-decode",
        title: "Восстановить дерево из строки",
        prompt: "Восстанови дерево из корректной строки с целыми числами и символами # через запятую. Сначала записан сам узел, затем его левая и правая ветви. Символ # обозначает пустую ветку.",
        example: ['decodeTree("2,#,3,#,#")', [2, null, [3, null, null]]],
        check: ['Что вернёт decodeTree("5,9,#,#,1,#,0,#,#")?', [5, [9, null, null], [1, null, [0, null, null]]]],
        hint: "Один общий индекс показывает, какой символ ещё не прочитан. Прочитай всю левую ветку до перехода вправо.",
        explanation: "Начинаем с корня 5. Следующие 9,#,# дают левый лист. Затем читаем 1 для правого узла, # для его пустой левой ветви и 0,#,# для правого листа. Общий индекс автоматически оказывается перед следующим ещё не прочитанным узлом.",
        cost: "Время O(L) для длины строки L · Вспомогательная память O(L + h) для частей строки и стека",
        code: binaryTreeCode + "\n\n" + `function decodeTree(text: string): BinaryTree {
  const parts = text.split(",");
  let index = 0;

  function read(): BinaryTree {
    const piece = parts[index++];
    if (piece === "#") return null;
    const left = read();
    const right = read();
    return [Number(piece), left, right];
  }

  return read();
}`,
      },
    ],
  },
  "bfs-variants": {
    web: "На плане здания можно один раз запустить поиск от всех выходов. Тогда для каждой позиции уже известно расстояние до ближайшего из них. Если маршрут зависит от направления или режима передвижения, храни это в состоянии вместе с координатами.",
    tasks: [
      {
        id: "multi-source-exits",
        title: "Найти ближайший выход для каждой клетки",
        prompt: "На прямоугольном плане 0 — проход, 1 — выход, −1 — стена. Можно ходить на одну клетку по горизонтали или вертикали. Верни таблицу расстояний до ближайшего выхода. Для стен и клеток без пути запиши −1.",
        example: ["exitDistances([[1,0,0],[0,-1,1]])", [[0, 1, 1], [1, -1, 0]]],
        check: ["Что вернёт exitDistances([[1,0,-1,0],[0,0,-1,0],[0,0,-1,1]])?", [[0, 1, -1, 2], [1, 2, -1, 1], [2, 3, -1, 0]]],
        hint: "Добавь все выходы в одну очередь до первого шага обхода.",
        explanation: "Стена делит карту на две части. Слева волна идёт сверху, поэтому до нижней правой клетки левой части нужно три шага. Справа волна идёт от нижнего выхода вверх и даёт 0, 1 и 2. Как только клетка впервые помечена, более короткого пути до неё уже не будет.",
        cost: "Время и память O(r + r·c) для r строк и c столбцов, включая выходную таблицу",
        code: gridDirectionsCode + "\n\n" + `function exitDistances(grid: number[][]): number[][] {
  const dist = grid.map(row => row.map(() => -1));
  const queue: [number, number][] = [];
  grid.forEach((row, r) => row.forEach((cell, c) => {
    if (cell === 1) {
      dist[r][c] = 0;
      queue.push([r, c]);
    }
  }));

  for (let i = 0; i < queue.length; i++) {
    const [r, c] = queue[i];
    for (const [dr, dc] of directions) {
      const row = r + dr;
      const col = c + dc;
      const tile = grid[row]?.[col];
      if (tile === undefined || tile === -1 || dist[row][col] !== -1) continue;
      dist[row][col] = dist[r][c] + 1;
      queue.push([row, col]);
    }
  }
  return dist;
}`,
      },
      {
        id: "multi-source-signal",
        title: "Посчитать, когда сигнал дойдёт до всех",
        prompt: "В прямоугольной сетке 0 — пустая клетка, 1 — приёмник, 2 — источник сигнала. За минуту сигнал проходит в соседний по стороне приёмник, после чего тот передаёт сигнал дальше. Верни число минут до последнего приёмника. Если сигнал до кого-то не дойдёт, верни −1.",
        example: ["spreadMinutes([[2,1,1],[0,1,1]])", 3],
        check: ["Что вернёт spreadMinutes([[2,1,1,2],[0,1,0,1],[1,1,1,1]])?", 4],
        hint: "У всех источников время 0. При первом посещении приёмника уменьши счётчик ожидающих.",
        explanation: "Два источника рассылают одновременно. Верхние соседи получают сигнал за минуту. Через две минуты он доходит до середины второй строки и до правого края нижней. На третьей минуте помечаются две средние клетки снизу. Левый нижний приёмник остаётся последним, он получает сигнал от соседа через четыре минуты.",
        cost: "Время и память O(r + r·c) для сетки",
        code: gridDirectionsCode + "\n\n" + `function spreadMinutes(grid: number[][]): number {
  const seen = grid.map(row => row.map(() => false));
  const queue: [number, number, number][] = [];
  let waiting = 0;
  grid.forEach((row, r) => row.forEach((tile, c) => {
    if (tile === 1) waiting++;
    if (tile === 2) queue.push([r, c, 0]);
  }));

  let minutes = 0;
  for (let i = 0; i < queue.length && waiting > 0; i++) {
    const [r, c, time] = queue[i];
    for (const [dr, dc] of directions) {
      const row = r + dr;
      const col = c + dc;
      if (grid[row]?.[col] !== 1 || seen[row][col]) continue;
      seen[row][col] = true;
      waiting--;
      minutes = time + 1;
      queue.push([row, col, minutes]);
    }
  }
  return waiting === 0 ? minutes : -1;
}`,
      },
      {
        id: "bfs-with-key",
        title: "Найти выход из лабиринта с ключом",
        prompt: "Дан прямоугольный лабиринт из строк. S — единственный старт, E — единственный выход, . — проход, # — стена, K — ключ, D — дверь. Ключ подбирается автоматически и сохраняется. Через D можно идти только с ключом. Верни минимальное число шагов по сторонам клеток или −1.",
        example: ['stepsWithKey(["SKDE"])', 3],
        check: ['Что вернёт stepsWithKey(["S.D.E",".####","K...."])?', 8],
        hint: "Отмечай каждую клетку отдельно для двух вариантов: уже с ключом и ещё без него.",
        explanation: "Из S спускаемся на две клетки до K. С ключом возвращаемся наверх тем же коридором, и теперь можно пройти через D. От S до выхода ещё четыре шага вправо. Итого 2 + 2 + 4 = 8. Если помечать координату без признака ключа, программа отбросит нужный обратный путь.",
        cost: "Время и память O(r·c), в каждой клетке не больше двух состояний",
        code: gridDirectionsCode + "\n\n" + `function stepsWithKey(grid: string[]): number {
  const startRow = grid.findIndex(row => row.includes("S"));
  const startCol = grid[startRow].indexOf("S");
  const visited = grid.map(row => Array.from(row, (): [boolean, boolean] => [false, false]));
  const queue: [number, number, 0 | 1, number][] = [[startRow, startCol, 0, 0]];
  visited[startRow][startCol][0] = true;

  for (let i = 0; i < queue.length; i++) {
    const [r, c, key, steps] = queue[i];
    if (grid[r][c] === "E") return steps;
    for (const [dr, dc] of directions) {
      const row = r + dr;
      const col = c + dc;
      const tile = grid[row]?.[col];
      if (tile === undefined || tile === "#" || (tile === "D" && key === 0)) continue;
      const nextKey: 0 | 1 = tile === "K" ? 1 : key;
      if (visited[row][col][nextKey]) continue;
      visited[row][col][nextKey] = true;
      queue.push([row, col, nextKey, steps + 1]);
    }
  }
  return -1;
}`,
      },
      {
        id: "bfs-alternating-colors",
        title: "Найти путь с чередованием цветов",
        prompt: "В графе n ≥ 1 вершин от 0 до n − 1. Первым массивом заданы красные направленные рёбра, вторым синие. Из 0 можно начать с любого цвета. Дальше цвет должен меняться на каждом шаге. Верни кратчайшие расстояния или −1 для недостижимых вершин.",
        example: ["alternatingDistances(3, [[0,1],[1,2]], [])", [0, 1, -1]],
        check: ["Что вернёт alternatingDistances(5, [[0,1],[0,2],[1,3]], [[2,1],[3,4]])?", [0, 1, 1, 3, 4]],
        hint: "Храни последнее использованное ребро как часть состояния. Предыдущий цвет определяет разрешённый следующий.",
        explanation: "Переход 0 → 1 красный, поэтому из этого состояния к 3 по красному идти нельзя. Можно сначала пройти 0 → 2 по красному, затем 2 → 1 по синему. Оттуда красный переход к 3 уже подходит. Последнее синее ребро ведёт в 4. У вершины 1 при этом остаётся короткий ответ 1.",
        cost: "Время и память O(V + E), у каждой вершины по два состояния",
        code: `function alternatingDistances(
  n: number, red: [number, number][], blue: [number, number][],
): number[] {
  const edges = Array.from({ length: n }, (): [number[], number[]] => [[], []]);
  for (const [from, to] of red) edges[from][0].push(to);
  for (const [from, to] of blue) edges[from][1].push(to);

  const dist = Array.from({ length: n }, (): [number, number] => [-1, -1]);
  dist[0] = [0, 0];
  const queue: [number, 0 | 1][] = [[0, 0], [0, 1]];

  for (let i = 0; i < queue.length; i++) {
    const [node, last] = queue[i];
    const color: 0 | 1 = last === 0 ? 1 : 0;
    for (const to of edges[node][color]) {
      if (dist[to][color] !== -1) continue;
      dist[to][color] = dist[node][last] + 1;
      queue.push([to, color]);
    }
  }

  return dist.map(([a, b]) => a === -1 || b === -1 ? Math.max(a, b) : Math.min(a, b));
}`,
      },
      {
        id: "bidirectional-bfs",
        title: "Найти путь двумя волнами",
        prompt: "Дан неориентированный граф из n вершин от 0 до n − 1. Найди кратчайшее расстояние между start и goal расширением слоёв с двух сторон. Все рёбра стоят один шаг. Если пути нет, верни −1.",
        example: ["twoWaySteps(4, [[0,1],[1,2],[2,3]], 0, 3)", 3],
        check: ["Что вернёт twoWaySteps(7, [[0,1],[1,2],[2,6],[0,3],[3,4],[4,5],[5,6]], 0, 6)?", 3],
        hint: "Каждый раз полностью расширяй один слой. При встрече сложи расстояния от обоих концов.",
        explanation: "Со стороны 0 ближайший слой — {1,3}. Со стороны 6 — {2,5}. Следующее расширение соединит эти слои через ребро 1–2. Получается маршрут 0 → 1 → 2 → 6 из трёх шагов. У другого маршрута на один переход больше.",
        cost: "Время и память O(V + E) в худшем случае",
        code: `function twoWaySteps(n: number, links: [number, number][], start: number, goal: number): number {
  if (start === goal) return 0;
  const neighbors = Array.from({ length: n }, (): number[] => []);
  for (const [a, b] of links) {
    neighbors[a].push(b);
    neighbors[b].push(a);
  }

  let front = [start];
  let otherFront = [goal];
  let dist = new Array<number>(n).fill(-1);
  let otherDist = new Array<number>(n).fill(-1);
  dist[start] = 0;
  otherDist[goal] = 0;

  while (front.length > 0 && otherFront.length > 0) {
    if (front.length > otherFront.length) {
      [front, otherFront] = [otherFront, front];
      [dist, otherDist] = [otherDist, dist];
    }

    const next: number[] = [];
    let found = Infinity;
    for (const node of front) {
      for (const to of neighbors[node]) {
        if (dist[to] !== -1) continue;
        dist[to] = dist[node] + 1;
        if (otherDist[to] !== -1) found = Math.min(found, dist[to] + otherDist[to]);
        next.push(to);
      }
    }
    if (found < Infinity) return found;
    front = next;
  }
  return -1;
}`,
      },
    ],
  },
  greedy: {
    web: "Для расписания полезно различать две цели. Чтобы поместить больше встреч, сравни время окончания. Чтобы закрыть весь временной отрезок, выбирай среди доступных интервалов тот, который продлевает покрытие дальше. Прогони правило вручную на входе из трёх записей, прежде чем писать код.",
    tasks: [
      {
        id: "greedy-reach-end",
        title: "Проверить, можно ли допрыгнуть до конца",
        prompt: "Дан непустой массив неотрицательных целых чисел. С позиции i можно прыгнуть от 1 до nums[i] шагов вперёд. Верни true, если с первой позиции можно попасть на последнюю.",
        example: ["canReachEnd([2,0,1])", true],
        check: ["Что вернёт canReachEnd([3,2,1,0,4])?", false],
        hint: "Храни самый дальний индекс, до которого уже можно добраться.",
        explanation: "С первой клетки можно попасть до позиции 3 включительно. Вторая и третья клетки дают тот же край, а на позиции 3 прыгнуть уже нельзя. Индекс 4 больше края, поэтому его значение 4 использовать не получится.",
        cost: "Время O(n) · Память O(1)",
        code: `function canReachEnd(nums: number[]): boolean {
  let farthest = 0;
  for (let i = 0; i < nums.length && i <= farthest; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (farthest >= nums.length - 1) return true;
  }
  return false;
}`,
      },
      {
        id: "greedy-minimum-jumps",
        title: "Дойти до конца за минимум прыжков",
        prompt: "Дан непустой массив неотрицательных целых чисел. Значение задаёт наибольшую длину прыжка вправо с текущей позиции. Верни минимальное число прыжков до последней позиции или −1, если допрыгнуть нельзя.",
        example: ["fewestJumps([2,3,1,1,4])", 2],
        check: ["Что вернёт fewestJumps([3,1,2,0,1,2])?", 3],
        hint: "Рассматривай все позиции, доступные за текущее число прыжков, как один слой.",
        explanation: "За первый прыжок достигаем позиций до 3 включительно. Из этих позиций самый дальний следующий шаг получается с индекса 2 и приводит на 4. На 4 можно сделать третий прыжок до 5. Мы считаем прыжок только когда просмотрели весь текущий слой и знаем край следующего.",
        cost: "Время O(n) · Память O(1)",
        code: `function fewestJumps(nums: number[]): number {
  let jumps = 0;
  let end = 0;
  let nextEnd = 0;

  for (let i = 0; i < nums.length - 1; i++) {
    nextEnd = Math.max(nextEnd, i + nums[i]);
    if (i === end) {
      if (nextEnd === end) return -1;
      jumps++;
      end = nextEnd;
      if (end >= nums.length - 1) return jumps;
    }
  }
  return jumps;
}`,
      },
      {
        id: "greedy-interval-cover",
        title: "Покрыть время минимальным числом интервалов",
        prompt: "Даны интервалы [start,end), где start < end. Верни минимальное число интервалов, которые вместе полностью покрывают [0,finish). finish ≥ 0. Если остаётся разрыв, верни −1.",
        example: ["coverTimeline(6, [[0,2],[0,4],[3,6]])", 2],
        check: ["Что вернёт coverTimeline(9, [[6,10],[0,2],[3,7],[0,4],[4,6]])?", 3],
        hint: "Среди интервалов, которые начинаются не позже текущей границы, выбери наибольший конец.",
        explanation: "От нуля дольше всего тянется [0,4). К его концу подходят [3,7) и [4,6). Берём [3,7), потому что он покрывает всё нужное до 7. Затем интервал [6,10) закрывает остаток. Короткий выбор не открыл бы ни одного дополнительного интервала.",
        cost: "Время O(n log(n + 1)) при сравнительной сортировке · Память O(n) для копии",
        code: `function coverTimeline(finish: number, intervals: [number, number][]): number {
  if (finish === 0) return 0;
  const ordered = intervals.slice().sort((a, b) => a[0] - b[0]);
  let index = 0;
  let covered = 0;
  let count = 0;

  while (covered < finish) {
    let reach = covered;
    while (index < ordered.length && ordered[index][0] <= covered) {
      reach = Math.max(reach, ordered[index][1]);
      index++;
    }
    if (reach === covered) return -1;
    covered = reach;
    count++;
  }
  return count;
}`,
      },
      {
        id: "greedy-circular-route",
        title: "Найти старт для кругового маршрута",
        prompt: "На каждой станции можно взять gas[i] литров. Переезд к следующей станции по кругу стоит cost[i] литров. Бака хватает на любое количество топлива, в начале он пуст. Верни самый ранний индекс, с которого можно проехать круг, или −1. Массивы равной длины. Для пустых массивов верни −1.",
        example: ["circuitStart([1,2,3,4,5], [3,4,5,1,2])", 3],
        check: ["Что вернёт circuitStart([2,1,5,2], [3,2,2,3])?", 2],
        hint: "Когда баланс впервые стал отрицательным, любой старт между текущим началом и этой станцией тоже не годится.",
        explanation: "На станциях 0 и 1 отдельно не хватает по литру до следующей. Поэтому пробуем старт 2, где после переезда остаётся три литра. Станции 3, 0 и 1 тратят по одному литру, и мы замыкаем круг. Общий баланс проверяет, что топлива на всём маршруте хватает.",
        cost: "Время O(n) · Память O(1)",
        code: `function circuitStart(gas: number[], cost: number[]): number {
  if (gas.length === 0) return -1;
  let total = 0;
  let tank = 0;
  let start = 0;

  for (let i = 0; i < gas.length; i++) {
    const change = gas[i] - cost[i];
    total += change;
    tank += change;
    if (tank < 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return total < 0 ? -1 : start;
}`,
      },
      {
        id: "greedy-coin-counterexample",
        title: "Сравнить жадный и точный размен",
        prompt: "Даны положительные целые номиналы, включая 1. Каждой монеты сколько угодно. Для целой неотрицательной суммы верни [число монет при выборе самой крупной подходящей, минимальное возможное число монет].",
        example: ["compareChange([1,5,10], 12)", [3, 3]],
        check: ["Что вернёт compareChange([1,4,5], 8)?", [4, 2]],
        hint: "Для точного ответа попробуй каждый номинал в роли последней монеты и возьми наименьший результат.",
        explanation: "Жадно сначала берём 5, остаётся 3. Эту тройку можно набрать только тремя единицами. Точный способ рассматривает ход с монетой 4: остаток 4 закрывается ещё одной монетой. Именно возможность сравнить остатки делает динамику надёжной для любого набора номиналов.",
        cost: "Время O(m log(m + 1) + (amount + 1)·m) для m номиналов · Память O(m + amount + 1)",
        code: `function compareChange(coins: number[], amount: number): [number, number] {
  let remaining = amount;
  let greedy = 0;
  for (const coin of coins.slice().sort((a, b) => b - a)) {
    greedy += Math.floor(remaining / coin);
    remaining %= coin;
  }

  const best = new Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let sum = 1; sum <= amount; sum++) {
    for (const coin of coins) {
      if (coin <= sum) best[sum] = Math.min(best[sum], 1 + best[sum - coin]);
    }
  }
  return [greedy, best[amount]];
}`,
      },
    ],
  },
  "bit-operations": {
    web: "Битовая маска удобно хранит компактный фиксированный набор переключателей, например видимые колонки. Для проверки старшего бита используй ненулевой результат побитового И: число с этим битом может выглядеть отрицательным в знаковой 32-битной форме.",
    tasks: [
      {
        id: "xor-unpaired",
        title: "Найти число без пары",
        prompt: "В непустом массиве все числа встречаются ровно два раза, кроме одного. Числа — знаковые 32-битные целые. Верни единственное число без пары.",
        example: ["findUnpaired([4,7,4])", 7],
        check: ["Что вернёт findUnpaired([-5,4,4,9,9])?", -5],
        hint: "У операции XOR порядок не важен, а x XOR x всегда равен нулю.",
        explanation: "Каждая пара одинаковых чисел исчезает из общего XOR. Две четвёрки дают ноль и две девятки тоже дают ноль. XOR с нулём сохраняет исходные биты, поэтому остаётся −5.",
        cost: "Время O(n) · Память O(1)",
        code: `function findUnpaired(nums: number[]): number {
  let result = 0;
  for (const value of nums) result ^= value;
  return result;
}`,
      },
      {
        id: "count-set-bits",
        title: "Посчитать единицы в двоичной записи",
        prompt: "Дано целое число от 0 до 2³² − 1. Верни количество единиц в его двоичной записи.",
        example: ["onesCount(13)", 3],
        check: ["Что вернёт onesCount(2147483651)?", 3],
        hint: "Операция n & (n − 1) убирает младшую установленную единицу.",
        explanation: "Число равно 2³¹ + 3, поэтому единицы стоят на позициях 31, 1 и 0. Вычитание единицы переворачивает младшую единицу и нули правее неё. Побитовое И оставляет старшие единицы и обнуляет младшую. Повторяем три раза.",
        cost: "Время O(b + 1) для b единиц · Память O(1)",
        code: `function onesCount(value: number): number {
  let bits = value >>> 0;
  let total = 0;
  while (bits !== 0) {
    bits = (bits & (bits - 1)) >>> 0;
    total++;
  }
  return total;
}`,
      },
      {
        id: "column-bit-flags",
        title: "Запомнить видимые столбцы маской",
        prompt: "В таблице от 1 до 32 столбцов с индексами от 0. Изначально все скрыты. Команды show, hide и toggle включают, выключают или переключают заданный столбец. Верни индексы видимых столбцов по возрастанию.",
        example: ['visibleColumns(5, [["show",0],["show",3],["toggle",0],["toggle",4],["hide",3]])', [4]],
        check: ['Что вернёт visibleColumns(32, [["show",31],["show",2],["toggle",2],["toggle",0],["hide",3]])?', [0, 31]],
        hint: "Включай через ИЛИ, выключай через И с перевёрнутой маской, переключай через XOR.",
        explanation: "Сначала включаются столбцы 31 и 2. Переключение 2 убирает его, а переключение 0 включает столбец 0. Выключение уже скрытого 3 ничего не меняет. Проверка через !== 0 находит и старший бит 31.",
        cost: "Время O(q + c) для q команд и c столбцов · Память O(1) без результата",
        code: `function visibleColumns(count: number, commands: ["show" | "hide" | "toggle", number][]): number[] {
  let active = 0;
  for (const [command, index] of commands) {
    const flag = 1 << index;
    if (command === "show") active |= flag;
    else if (command === "hide") active &= ~flag;
    else active ^= flag;
  }

  const visible: number[] = [];
  for (let index = 0; index < count; index++) {
    if ((active & (1 << index)) !== 0) visible.push(index);
  }
  return visible;
}`,
      },
      {
        id: "reverse-bit-order",
        title: "Развернуть порядок битов",
        prompt: "Дано целое неотрицательное число, которое помещается в width битов, где 1 ≤ width ≤ 32. Прочитай ровно width битов, включая ведущие нули, разверни их и верни неотрицательное число.",
        example: ["reverseLowBits(3, 4)", 12],
        check: ["Что вернёт reverseLowBits(13, 5)?", 22],
        hint: "У исходного числа каждый раз бери бит справа. В ответе освобождай место сдвигом влево.",
        explanation: "13 на пяти позициях — это 01101. Читаем справа налево: 1, 0, 1, 1, 0. После добавления каждого бита справа от уже собранных получаем 10110, то есть 22.",
        cost: "Время O(width) · Память O(1)",
        code: `function reverseLowBits(value: number, width: number): number {
  let result = 0;
  for (let i = 0; i < width; i++) {
    result = ((result << 1) | (value & 1)) >>> 0;
    value >>>= 1;
  }
  return result;
}`,
      },
      {
        id: "bitmask-subset-count",
        title: "Посчитать наборы с нужной суммой",
        prompt: "Дан массив до 12 целых чисел. Посчитай наборы позиций с заданной суммой, включая пустой набор при цели 0. Равные числа на разных позициях можно выбирать независимо. Перебери все битовые маски.",
        example: ["countSubsetsWithSum([1,2,3], 3)", 2],
        check: ["Что вернёт countSubsetsWithSum([0,-1,1,2], 1)?", 4],
        hint: "В маске бит i равен 1, если выбрали элемент на позиции i.",
        explanation: "Без нуля цель 1 дают два набора: отдельная единица и −1 вместе с 2. Каждый из них можно оставить как есть или добавить ноль. Это четыре разные маски позиций, хотя суммы совпадают.",
        cost: "Время O((n + 1)·2ⁿ) · Память O(1)",
        code: `function countSubsetsWithSum(values: number[], target: number): number {
  let count = 0;
  for (let mask = 0; mask < (1 << values.length); mask++) {
    let sum = 0;
    for (let index = 0; index < values.length; index++) {
      if ((mask & (1 << index)) !== 0) sum += values[index];
    }
    if (sum === target) count++;
  }
  return count;
}`,
      },
    ],
  },
  "fenwick-tree": {
    web: "На графике выручки можно поправить одно часовое значение и запросить сумму для нового диапазона. Дерево Фенвика хранит суммы блоков и обновляет только затронутые. Держи исходное значение рядом, чтобы при замене сразу вычислить разницу.",
    tasks: [
      {
        id: "fenwick-prefix-queries",
        title: "Сложить значения нескольких префиксов",
        prompt: "Дан массив из не более чем 100 000 чисел и список правых границ от 0 до длины массива. Верни суммы первых end элементов для каждой границы. Построй дерево Фенвика через добавление чисел.",
        example: ["fenwickPrefixes([2,1,4], [0,2,3])", [0, 3, 7]],
        check: ["Что вернёт fenwickPrefixes([2,1,4,3,5,0,2,6], [4,6,7,8])?", [10, 15, 17, 23]],
        hint: "Граница 7 раскладывается на блоки, заканчивающиеся на 7, 6 и 4. Индексы блоков здесь начинаются с единицы.",
        explanation: "Первые четыре числа дают 10. Первые шесть добавляют 5 и 0, значит дают 15. Для границы 7 складываем блок длины 1 со значением 2, блок длины 2 с суммой 5 и первые четыре числа. Граница 8 сама соответствует одному блоку из всего массива.",
        cost: "Время O((n + q) log(n + 1)) для n значений и q запросов при n ≥ 1 · Память O(n + q + 1)",
        code: fenwickCode + "\n\n" + `function fenwickPrefixes(values: number[], ends: number[]): number[] {
  const tree = new FenwickTree(values.length);
  values.forEach((value, index) => tree.add(index, value));
  return ends.map(end => tree.prefix(end));
}`,
      },
      {
        id: "fenwick-mutable-range",
        title: "Считать суммы после исправлений",
        prompt: "Дан массив из не более чем 100 000 чисел. Команда [set,i,value] заменяет число на позиции i. Команда [sum,l,r] запрашивает сумму от l включительно до r исключительно. Все границы заданы корректно. Верни результаты только запросов sum.",
        example: ['rangeUpdateTotals([2,5,1], [["sum",0,2],["set",1,3],["sum",0,3]])', [7, 6]],
        check: ['Что вернёт rangeUpdateTotals([3,1,4,2], [["sum",1,4],["set",2,8],["sum",0,3],["set",0,-3],["sum",0,4],["sum",2,2]])?', [7, 12, 8, 0]],
        hint: "Для замены 4 на 8 добавь к затронутым блокам +4. Для диапазона вычти два префикса.",
        explanation: "Сначала [1,4) даёт 1 + 4 + 2 = 7. После замены 4 на 8 первые три числа дают 12. Затем замена 3 на −3 уменьшает общий итог на 6, и вся сумма становится 8. У пустого диапазона [2,2) оба префикса одинаковы.",
        cost: "Время O((n + q) log(n + 1)) при n ≥ 1 · Память O(n + q + 1) включая ответы",
        code: fenwickCode + "\n\n" + `function rangeUpdateTotals(
  values: number[],
  commands: ["set" | "sum", number, number][],
): number[] {
  const current = values.slice();
  const tree = new FenwickTree(current.length);
  current.forEach((value, index) => tree.add(index, value));

  const sums: number[] = [];
  for (const [kind, index, value] of commands) {
    if (kind === "set") {
      tree.add(index, value - current[index]);
      current[index] = value;
    } else {
      sums.push(tree.prefix(value) - tree.prefix(index));
    }
  }
  return sums;
}`,
      },
      {
        id: "fenwick-range-add",
        title: "Прибавить значение ко всему диапазону",
        prompt: "Изначально n нулей, 0 ≤ n ≤ 100 000. Команда [add,l,r,delta] прибавляет delta к позициям от l включительно до r исключительно. Команда [get,i] читает одно число. Все индексы корректны. Верни результаты только команд get.",
        example: ['rangeAddPoints(4, [["add",0,3,2],["get",2],["get",3]])', [2, 0]],
        check: ['Что вернёт rangeAddPoints(5, [["add",1,4,3],["get",2],["add",2,5,-2],["get",1],["get",3],["get",4],["get",0]])?', [3, 3, 1, -2, 0]],
        hint: "Храни начало прибавки и её отмену на правой границе. Число на позиции i — сумма всех изменений до i включительно.",
        explanation: "Прибавка 3 начинается на 1 и отменяется на 4. Чтение позиции 2 даёт 3. Затем прибавка −2 начинается на 2 и продолжается до конца массива. На 1 она ещё не действует, на 3 обе прибавки дают 1, а на 4 остаётся только −2. Нулевой позиции не касается ни одна команда.",
        cost: "Время O(n + q log(n + 1)) при n ≥ 1 · Память O(n + q + 1) включая ответы",
        code: fenwickCode + "\n\n" + `type RangeCommand = ["add", number, number, number] | ["get", number];

function rangeAddPoints(n: number, commands: RangeCommand[]): number[] {
  const differences = new FenwickTree(n);
  const points: number[] = [];
  for (const command of commands) {
    if (command[0] === "add") {
      const [, left, right, delta] = command;
      if (left === right) continue;
      differences.add(left, delta);
      if (right < n) differences.add(right, -delta);
    } else {
      points.push(differences.prefix(command[1] + 1));
    }
  }
  return points;
}`,
      },
      {
        id: "fenwick-inversions",
        title: "Посчитать пары, стоящие в обратном порядке",
        prompt: "Посчитай пары позиций i < j, в которых values[i] строго больше values[j]. Числа могут повторяться и быть отрицательными. Длина массива не больше 100 000.",
        example: ["fenwickInversions([3,1,2])", 2],
        check: ["Что вернёт fenwickInversions([3,3,1,2])?", 4],
        hint: "Замени разные числа их местами в отсортированном порядке. Иди справа налево и складывай количество уже встреченных меньших чисел.",
        explanation: "Ранги чисел 1, 2 и 3 равны 0, 1 и 2. Сначала запишем в дерево 2 и 1 из правой части. Каждая тройка находит две записи с меньшим рангом, значит добавляет по две пары. Уже учтённая тройка имеет тот же ранг, поэтому сама в этот подсчёт не попадает.",
        cost: "Время O(n log(n + 1)) · Память O(n + 1) для рангов и дерева",
        code: fenwickCode + "\n\n" + `function fenwickInversions(values: number[]): number {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  const rank = new Map<number, number>(sorted.map((value, index) => [value, index]));
  const seen = new FenwickTree(sorted.length);
  let pairs = 0;

  for (let i = values.length - 1; i >= 0; i--) {
    const index = rank.get(values[i])!;
    pairs += seen.prefix(index);
    seen.add(index, 1);
  }
  return pairs;
}`,
      },
      {
        id: "fenwick-kth-active",
        title: "Найти k-е свободное место",
        prompt: "Дано от 1 до 100 000 мест. Изначально ни одно не свободно. Команды [on,i] и [off,i] помечают место свободным или занятым. Команда [kth,k] ищет k-е свободное место по возрастанию индекса, считая с 1, или null. Верни результаты только команд kth.",
        example: ['activeRanks(4, [["on",2],["on",0],["kth",2],["off",2],["kth",2]])', [2, null]],
        check: ['Что вернёт activeRanks(6, [["on",1],["on",3],["on",5],["kth",2],["off",3],["on",1],["kth",2],["kth",3],["on",0],["kth",1]])?', [3, 5, null, 0]],
        hint: "Сохраняй 1 за свободное место. Ищи первый индекс, на котором сумма с начала достигает k.",
        explanation: "Сначала свободны 1, 3 и 5, вторым идёт 3. После закрытия 3 остаются 1 и 5. Повторное открытие 1 счёт не меняет. Второе место теперь 5, а третьего нет. После открытия 0 он становится первым. Бинарный поиск опирается на то, что число свободных мест в префиксе только растёт или остаётся прежним.",
        cost: "Обновление O(log(n + 1)), поиск O(log²(n + 1)) · Память O(n) без массива ответов",
        code: fenwickCode + "\n\n" + `function activeRanks(n: number, commands: ["on" | "off" | "kth", number][]): (number | null)[] {
  const free = new Array<number>(n).fill(0);
  const tree = new FenwickTree(n);
  const result: (number | null)[] = [];

  for (const [kind, value] of commands) {
    if (kind === "kth") {
      let left = 0;
      let right = n;
      while (left < right) {
        const mid = left + Math.floor((right - left) / 2);
        if (tree.prefix(mid + 1) < value) left = mid + 1;
        else right = mid;
      }
      result.push(left === n ? null : left);
    } else {
      const next = kind === "on" ? 1 : 0;
      tree.add(value, next - free[value]);
      free[value] = next;
    }
  }
  return result;
}`,
      },
    ],
  },
};
