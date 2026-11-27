"use strict";

const storageKeyPrefix = "ts-algo-examples:completed:v1:";
renderPractice();
renderLearningRoute();
const checks = Array.from(document.querySelectorAll(".check[data-answer]"));
const checkIds = new Set(checks.map(checkId));
const progress = document.querySelector("[data-progress]");
const progressCount = progress.querySelector("[data-progress-count]");
const progressBar = progress.querySelector("progress");
const completed = loadCompleted();

function checkId(form) {
  return form.dataset.taskId ?? form.closest(".chapter").id;
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className !== undefined) node.className = className;
  return node;
}

function renderLearningRoute() {
  const levels = { basic: "Начальный", intermediate: "Средний", advanced: "Продвинутый" };
  const uses = { common: "Часто пригождается", situational: "По ситуации", specialized: "Узкая область" };
  const levelOrder = Object.keys(levels);
  const route = document.querySelector("[data-route]");
  const filters = route.querySelector("[data-route-filters]");
  const levelFilter = filters.elements.namedItem("level");
  const useFilter = filters.elements.namedItem("use");
  const results = route.querySelector("[data-route-results]");
  const count = route.querySelector("[data-route-count]");

  function labelsFor(level, use) {
    const labels = element("span", undefined, "topic-labels");
    const useLabel = element("span", uses[use], "topic-label");
    useLabel.dataset.use = use;
    labels.append(element("span", levels[level], "topic-label"), useLabel);
    return labels;
  }

  const topics = Array.from(document.querySelectorAll(".module .chapter[data-level][data-use]"), chapter => {
    const { level, use } = chapter.dataset;
    const title = chapter.querySelector("h3");
    title.after(labelsFor(level, use));
    return { id: chapter.id, title: title.textContent, level, use };
  });
  topics.sort((a, b) => levelOrder.indexOf(a.level) - levelOrder.indexOf(b.level));

  function showTopics() {
    const matches = topics.filter(topic =>
      (levelFilter.value === "all" || topic.level === levelFilter.value)
      && (useFilter.value === "all" || topic.use === useFilter.value),
    );
    const items = matches.map(({ id, title, level, use }) => {
      const item = element("li");
      const link = element("a", undefined, "route-link");
      link.href = `#${id}`;
      link.append(element("span", title, "route-topic"), labelsFor(level, use));
      item.append(link);
      return item;
    });
    if (items.length === 0) items.push(element("li", "Тем с таким сочетанием пока нет."));
    results.replaceChildren(...items);
    count.textContent = `Показано ${matches.length} из ${topics.length} тем`;
  }

  filters.addEventListener("change", showTopics);
  filters.addEventListener("submit", event => event.preventDefault());
  showTopics();
  route.hidden = false;
}

function disclosure(title, ...content) {
  const details = element("details");
  details.append(element("summary", title), ...content);
  return details;
}

function codeBlock(content, className) {
  const block = element("pre", undefined, className);
  block.append(element("code", content));
  return block;
}

function renderCheck(task) {
  const [input, answer] = task.check;
  const template = document.querySelector("#practice-check");
  const form = template.content.firstElementChild.cloneNode(true);
  const field = form.elements.namedItem("answer");
  const label = form.querySelector("label");
  field.id = `answer-${task.id}`;
  label.htmlFor = field.id;
  label.append(` · ${input}`);
  form.dataset.taskId = task.id;
  form.dataset.answer = JSON.stringify(answer);
  return form;
}

function renderTask(task) {
  const [input, exampleAnswer] = task.example;
  const checkAnswer = JSON.stringify(task.check[1]);
  const answer = element("p");
  answer.append("Контрольный ответ — ", element("code", checkAnswer), ".");
  const solution = disclosure(
    "Разбор и код на TypeScript",
    element("p", task.explanation),
    answer,
    codeBlock(task.code),
    element("p", task.cost, "cost"),
  );
  const body = element("div", undefined, "task-body");
  body.append(
    element("p", task.prompt),
    codeBlock(`${input}\nОтвет ${JSON.stringify(exampleAnswer)}`, "example"),
    renderCheck(task),
    disclosure("Подсказка", element("p", task.hint)),
    solution,
  );

  const taskDetails = disclosure(task.title, body);
  taskDetails.className = "practice-task";
  return taskDetails;
}

function renderPractice() {
  for (const [chapterId, chapterPractice] of Object.entries({
    ...practice, ...bookPractice, ...advancedPractice, ...applicationsPractice, ...patternPractice,
  })) {
    const chapter = document.getElementById(chapterId);
    const webNote = element("p", undefined, "study-note");
    webNote.append(element("strong", "На практике."), ` ${chapterPractice.web}`);
    chapter.querySelector(".theory-details").after(webNote);

    const tasks = element("div", undefined, "practice-list");
    const title = chapter.querySelector(".exercise") ? "Дополнительные задачи" : "Задачи";
    tasks.append(element("h4", title), ...chapterPractice.tasks.map(renderTask));
    chapter.append(tasks);
  }
}

function loadCompleted() {
  try {
    return new Set([...checkIds].filter(id => localStorage.getItem(storageKeyPrefix + id) === "1"));
  } catch {
    // The checks still work when local storage is unavailable.
    return new Set();
  }
}

function updateProgress() {
  progressBar.value = completed.size;
  progressCount.textContent = `${completed.size} из ${checkIds.size}`;
}

progressBar.max = checkIds.size;
updateProgress();
progress.hidden = false;

for (const form of checks) {
  const id = checkId(form);
  const input = form.elements.namedItem("answer");
  const feedback = form.querySelector(".feedback");
  const expected = JSON.stringify(JSON.parse(form.dataset.answer));

  if (completed.has(id)) {
    feedback.textContent = "Эта проверка уже пройдена.";
    feedback.dataset.state = "correct";
  }

  input.addEventListener("input", () => {
    feedback.textContent = "";
    delete feedback.dataset.state;
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    let actual;

    try {
      actual = JSON.stringify(JSON.parse(input.value));
    } catch {
      feedback.textContent = 'Введи ответ в формате JSON, например 3, true, [0,2] или "текст".';
      feedback.dataset.state = "error";
      return;
    }

    if (actual !== expected) {
      feedback.textContent = "Пока не совпало. Проверь шаги или открой подсказку.";
      feedback.dataset.state = "error";
      return;
    }

    feedback.textContent = "Верно. Сравни свой код с решением ниже.";
    feedback.dataset.state = "correct";
    completed.add(id);
    updateProgress();

    try {
      localStorage.setItem(storageKeyPrefix + id, "1");
    } catch {
      // Progress remains available until the page is closed or reloaded.
    }
  });

  form.hidden = false;
}
