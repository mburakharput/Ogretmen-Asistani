import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import test from "node:test";
import type { Question } from "./model";
import QuestionBody from "./QuestionBody";

test("crossword keeps meanings and hides answers for either clue side", () => {
  for (const puzzleClueSide of ["left", "right"] as const) {
    const puzzleQuestion: Question = {...question, images: [], layout: {
      kind: "puzzle-crossword", prompt: "Anlamları verilen sözcükleri bulmacaya yazınız.",
      entries: [], imageLayout: "auto", puzzleClueSide,
      puzzle: [{clue: "Okunan eser", answer: "kitap", revealed: []}, {clue: "Aydınlatma aracı", answer: "lamba", revealed: []}],
    }};
    const markup = renderToStaticMarkup(createElement(QuestionBody, {
      question: puzzleQuestion, text: puzzleQuestion.text, number: 1, lines: 2, blank: false, printAnswers: false,
    }));
    assert.match(markup, new RegExp(`draft-puzzle-clues-${puzzleClueSide}`));
    assert.match(markup, /Okunan eser/);
    assert.match(markup, /Aydınlatma aracı/);
    assert.doesNotMatch(markup, /data-layout-error/);
    assert.doesNotMatch(markup, /<td[^>]*>[A-ZÇĞİÖŞÜ]<\/td>/);
    assert.doesNotMatch(markup, /draft-answer-lines/);
  }
});

const question: Question = {
  id: "image-question",
  subject: "Türkçe",
  grade: 5,
  program: "2026-2027",
  outcome: "T.O.5.6",
  text: "Grafiğe göre en yüksek değeri yazınız.",
  answer: "12",
  rubric: "Doğru değer: 10 puan",
  points: 10,
  source: "test",
  approved: true,
  images: [{
    id: "chart",
    src: "data:image/png;base64,AAAA",
    width: 1200,
    height: 800,
    name: "Grafik",
  }],
};

function render(imagePlacement?: { side: "left" | "right"; imageColumnRatio: number; questionColumnRatio: number }) {
  return renderToStaticMarkup(createElement(QuestionBody, {
    question,
    text: question.text,
    number: 1,
    lines: 2,
    blank: false,
    printAnswers: false,
    imagePlacement,
  }));
}

test("legacy mode keeps the existing image and question flow", () => {
  const markup = render();

  assert.match(markup, /class="draft-image-answer draft-image-side"/u);
  assert.doesNotMatch(markup, /draft-smart-image-split/u);
  assert.ok(markup.indexOf("draft-question-start") < markup.indexOf("draft-question-images"));
});

test("smart mode places text and answer opposite the image and preserves its ratio", () => {
  const markup = render({ side: "right", imageColumnRatio: 0.4, questionColumnRatio: 0.6 });

  assert.match(markup, /grid-template-columns:0\.6fr 0\.4fr/u);
  assert.ok(markup.indexOf("draft-smart-question-column") < markup.indexOf("draft-smart-image-column"));
  assert.match(markup, /draft-answer-lines draft-lines/u);
  assert.match(markup, /aspect-ratio:1200 \/ 800/u);
});
