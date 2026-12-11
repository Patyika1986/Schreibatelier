const questions = [
  ["Was bedeutet dir der Gedanke, ein Buch zu schreiben?", "Du trägst den Wunsch schon seit Jahren mit dir. Was daran lässt dich immer wieder daran denken?"],
  ["Welches Thema zieht dich gerade an?", "Das kann eine Erinnerung, eine Frage, eine erfundene Figur oder eine Welt sein, die du erkunden willst."],
  ["Mit welchem Bild könnte dein Buch beginnen?", "Beschreibe einen konkreten Moment. Was sieht, hört oder bemerkt jemand?"],
  ["Was würdest du gern beim Schreiben herausfinden?", "Vielleicht steckt hier die Frage, die auch deine Leserinnen und Leser durch das Buch begleiten könnte."]
];

const key = "schreibatelier-v1";
const elements = Object.fromEntries(
  ["step", "question", "hint", "interview", "answer", "back", "next", "title", "draft", "words", "save", "suggestion", "sample", "insert", "feedback", "export"]
    .map(id => [id, document.getElementById(id)])
);

function load() {
  const initial = { step: 0, answers: questions.map(() => ""), title: "", draft: "" };
  try {
    return { ...initial, ...JSON.parse(localStorage.getItem(key)) };
  } catch {
    return initial;
  }
}

const state = load();

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    elements.save.textContent = "In diesem Browser gespeichert";
  } catch {
    elements.save.textContent = "Speichern fehlgeschlagen. Exportiere deinen Entwurf als Datei.";
  }
}

function showQuestion() {
  const [question, hint] = questions[state.step];
  elements.step.textContent = `FRAGE ${state.step + 1} VON ${questions.length}`;
  elements.question.textContent = question;
  elements.hint.textContent = hint;
  elements.answer.value = state.answers[state.step];
  elements.back.disabled = state.step === 0;
  elements.next.textContent = state.step === questions.length - 1 ? "Vorschlag ansehen ↓" : "Weiter →";
}

function showSuggestion() {
  const [motivation, theme, opening, curiosity] = state.answers.map(answer => answer.trim());
  const paragraphs = [
    opening,
    theme && "Darum soll es in diesem Buch gehen. " + theme,
    motivation && "Seit Jahren denke ich darüber nach, ein Buch zu schreiben. " + motivation,
    curiosity && "Beim Schreiben möchte ich etwas herausfinden. " + curiosity
  ].filter(Boolean);
  elements.suggestion.hidden = paragraphs.length === 0;
  elements.sample.textContent = paragraphs.join("\n\n");
  elements.feedback.textContent = "";
  elements.insert.disabled = state.draft.includes(elements.sample.textContent);
}

function showWordCount() {
  const count = state.draft.trim().split(/\s+/u).filter(Boolean).length;
  elements.words.textContent = count === 1 ? "1 Wort" : `${count} Wörter`;
}

elements.interview.addEventListener("submit", event => {
  event.preventDefault();
  if (state.step < questions.length - 1) {
    state.step++;
    showQuestion();
    elements.answer.focus();
  } else if (elements.suggestion.hidden) {
    elements.answer.focus();
  } else {
    elements.insert.scrollIntoView({ block: "nearest" });
    elements.insert.focus();
  }
  save();
});

elements.back.addEventListener("click", () => {
  state.step--;
  showQuestion();
  save();
  elements.answer.focus();
});

elements.answer.addEventListener("input", () => {
  state.answers[state.step] = elements.answer.value;
  showSuggestion();
  save();
});

for (const field of ["title", "draft"]) {
  elements[field].value = state[field];
  elements[field].addEventListener("input", () => {
    state[field] = elements[field].value;
    showWordCount();
    showSuggestion();
    save();
  });
}

elements.insert.addEventListener("click", () => {
  const paragraph = elements.sample.textContent;
  if (!paragraph || state.draft.includes(paragraph)) return;
  state.draft = [state.draft.trimEnd(), paragraph].filter(Boolean).join("\n\n");
  elements.draft.value = state.draft;
  showWordCount();
  showSuggestion();
  save();
  elements.feedback.textContent = "Vorschlag an deinen Entwurf angehängt.";
  elements.draft.focus();
});

elements.export.addEventListener("click", () => {
  const text = [state.title.trim() || "Mein Buch", state.draft].join("\n\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "mein-buch.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

showQuestion();
showSuggestion();
showWordCount();
