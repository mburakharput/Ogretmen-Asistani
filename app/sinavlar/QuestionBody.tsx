import {shortQuestionPrompt} from "./short-question-prompts";
import {questionGivens} from "./question-givens";
import {examReadingLanguage} from "./exam-reading-language";
import type { Question } from "./model";
import type { CSSProperties } from "react";
import { cleanImageMarkers, resolveQuestionLayout, validQuestionImage } from "./question-layout";
import type { QuestionImage, PuzzleEntry } from "./question-layout";
import { crossword, puzzleError, puzzleWord } from "./question-puzzle";

function Lines({ count, blank }: { count: number; blank: boolean }) {
  return <div className={blank ? "draft-blank-answer draft-lines" : "draft-answer-lines draft-lines"} data-answer-slot>
    {Array.from({ length: count }, (_, i) => <div className="draft-answer-line" key={i}>
      {/* SVG stays a vector in Chromium print-to-PDF. Unlike CSS dotted borders,
          its dot spacing is shared by the on-screen preview and printed PDF. */}
      <svg className="draft-answer-rule" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="none">
        <line x1="0" y1="0.5" x2="100%" y2="0.5" stroke="#a3a3a3" strokeWidth="0.65" strokeDasharray="0.6 2.0" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>)}
  </div>;
}

function Puzzle({ entries, intersect, answers, down, hideUnused, clueSide, listening }: { entries: PuzzleEntry[]; intersect: boolean; answers: boolean; down: boolean; hideUnused: boolean; clueSide?: "left" | "right"; listening?: boolean }) {
  const error = puzzleError(entries);
  const grid = intersect ? crossword(entries) : null;
  if (error || (intersect && !grid)) return <p data-layout-error className="draft-layout-error">{error || "Bu sözcüklerle kesişen bulmaca oluşturulamadı; soldan sağa düzenini seç."}</p>;
  const longest = Math.max(...entries.map(e => puzzleWord(e.answer).length));
  const width = down ? entries.length : grid ? grid.cells[0].length : Math.max(...entries.map(e => puzzleWord(e.answer).length));
  const rows = down ? Array.from({length:longest},(_,r)=>entries.map(e=>puzzleWord(e.answer)[r] || "")) : grid ? grid.cells : entries.map(e => [...puzzleWord(e.answer)].concat(Array(width-puzzleWord(e.answer).length).fill("")));
  const revealed = new Set<string>();
  if (grid) for (const p of grid.placements) for (const n of entries[p.index].revealed) {
    if (n > 0 && n <= p.word.length) revealed.add(`${p.row+(p.vertical?n-1:0)}:${p.col+(p.vertical?0:n-1)}`);
  }
  const starts = new Map<string, number[]>();
  if (grid) for (const p of grid.placements) {
    const key = `${p.row}:${p.col}`; starts.set(key,[...(starts.get(key)||[]),p.index+1]);
  }
  return <div className={`draft-puzzle ${clueSide === "left" ? "draft-puzzle-clues-left" : "draft-puzzle-clues-right"} ${hideUnused || intersect ? "draft-puzzle-hide-unused" : ""}`}>
    <table className="draft-puzzle-grid" style={{ "--puzzle-cell": listening ? `min(${Math.min(8,90 / (width + (!grid && !down ? 1 : 0)))}mm, var(--listening-puzzle-cell, 6mm))` : `${Math.min(8,90 / (width + (!grid && !down ? 1 : 0)))}mm` } as CSSProperties}><tbody>{down && <tr>{entries.map((_,i)=><th key={i}>{i+1}.</th>)}</tr>}{rows.map((row,r) => <tr key={r}>
      {!grid && !down && <th>{r+1}.</th>}
      {row.map((letter,c) => <td key={c} className={letter ? "" : "draft-puzzle-block"}>
        {!!starts.get(`${r}:${c}`)?.length && <small>{starts.get(`${r}:${c}`)!.join(",")}</small>}
        {letter && (answers || (grid ? revealed.has(`${r}:${c}`) : (down ? entries[c].revealed.includes(r+1) : entries[r].revealed.includes(c+1)))) ? letter : ""}
      </td>)}
    </tr>)}</tbody></table>
    <div className="draft-puzzle-clues">{grid ? [false,true].map(vertical => <div key={String(vertical)}>
      <strong>{vertical ? "Yukarıdan aşağıya" : "Soldan sağa"}</strong>
      {grid.placements.filter(p => p.vertical===vertical).sort((a,b)=>a.index-b.index).map(p => <p key={p.index}>{p.index+1}. {entries[p.index].clue}{answers && ` — ${p.word}`}</p>)}
    </div>) : <div><strong>{down ? "Yukarıdan aşağıya" : "Soldan sağa"}</strong>{entries.map((e,i) => <p key={i}>{i+1}. {e.clue}{answers && ` — ${puzzleWord(e.answer)}`}</p>)}</div>}</div>
  </div>;
}

function Images({ images, side, preferredWidth, fitColumn = false }: { images: QuestionImage[]; side: boolean; preferredWidth?: number; fitColumn?: boolean }) {
  return <div className="draft-question-images">{images.map(image => {
    const ratio = image.width / image.height;
    // Yatay görsele genişlik, dikey görsele yükseklik sınırı uygula.
    const width = Math.min(preferredWidth || (side ? 72 : 150), (side ? 90 : 90) * ratio);
    return <figure key={image.id}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt="Soruda kullanılan görsel" style={{ width: fitColumn ? "100%" : `${width}mm`, aspectRatio: `${image.width} / ${image.height}` }} />
    </figure>;
  })}</div>;
}

export default function QuestionBody({ question, text, number, lines, blank, printAnswers, readingPosition, imagePlacement, listening = false }: {
  readingPosition?:"above"|"below"|"side";
  imagePlacement?: { side: "left" | "right"; imageColumnRatio: number; questionColumnRatio: number };
  question: Question; text: string; number: number; lines: number; blank: boolean; printAnswers: boolean; listening?: boolean;
}) {
  const layout = resolveQuestionLayout(question.layout, text);
  const entries = layout?.entries.map(v => v.trim()).filter(Boolean) || [];
  const kind = layout?.kind || "standard";
  const specialized = kind !== "standard";
  const prompt = examReadingLanguage(listening ? cleanImageMarkers(text) : shortQuestionPrompt(cleanImageMarkers(specialized ? layout?.prompt || text : text),kind),readingPosition);
  const given=kind==="standard"?questionGivens(prompt):{instruction:prompt,givens:[] as string[]};
  const images = (question.images || []).filter(validQuestionImage);
  const side = images.length === 1 && !specialized && (layout?.imageLayout === "side" ||
    (layout?.imageLayout !== "below" && images[0].width/images[0].height < 1.55));
  const each = (index: number) => Math.floor(lines / Math.max(1,entries.length)) + (index < lines % Math.max(1,entries.length) ? 1 : 0);
  const invalid = specialized && !kind.startsWith("puzzle-") && (!entries.length || !layout?.prompt.trim());
  const missingImage = !images.length && !question.sharedPassage?.image && /(?:aşağıdaki|yandaki|verilen)\s+(?:görsel|karikatür|resim|fotoğraf)/iu.test(prompt);
  const answers = <div data-answer-zone>
    {kind.startsWith("puzzle-") ? <Puzzle entries={layout?.puzzle || []} intersect={kind === "puzzle-crossword"} answers={printAnswers} down={kind === "puzzle-columns"} hideUnused={!!layout?.hideUnusedPuzzleCells} clueSide={layout?.puzzleClueSide} listening={listening} /> :
    kind === "text-types" ? <div className={`draft-text-types ${entries.some(e => e.length>650) || entries.length>3 ? "draft-types-stacked" : ""}`}>
      {entries.map((entry,i) => <div className="draft-type-card" key={i}>
        <p className="draft-text">{entry}</p>
        {!printAnswers && <><strong className="draft-type-label">Metnin türü:</strong><Lines count={Math.max(1,each(i))} blank={blank} /></>}
      </div>)}
    </div> : kind === "word-meanings" || kind === "definition-words" ? <div className="draft-word-answers">
      {entries.map((entry,i) => <div className="draft-word-item" key={i}>
        <p className="draft-text"><strong>{entry.replace(/[:：]\s*$/u, "")}:</strong></p>
        {!printAnswers && <Lines count={Math.max(1,each(i))} blank={blank} />}
      </div>)}
    </div> : !printAnswers ? <Lines count={lines} blank={blank} /> : null}
  </div>;
  const questionStart = <div className="draft-question-start">
    <div className="draft-question-copy"><p className="draft-text"><strong className="draft-question-label">{listening ? `Soru ${number}:` : `Soru ${number} |`}</strong>{" "}<span className={listening && question.questionBold === true ? "draft-question-stem-bold" : undefined}>{given.instruction.replace(/:\s*$/u,".")}</span>{" "}<span className="draft-question-points">({question.points} puan)</span></p>{given.givens.length>0&&<ul className="draft-question-givens">{given.givens.map((line,index)=><li key={index}><em>{line}</em></li>)}</ul>}</div>
    {!printAnswers && !listening && <span className="draft-score" aria-label={`Soru ${number} puanı`} />}
  </div>;
  const answerWithScore = listening && !printAnswers ? <div className="draft-listening-answer-row">
    <div className="draft-listening-answer-content">{answers}</div>
    <span className="draft-score draft-listening-score" aria-label={`Soru ${number} puanı`} />
  </div> : answers;
  if (imagePlacement && images.length > 0) {
    const columns = imagePlacement.side === "left"
      ? `${imagePlacement.imageColumnRatio}fr ${imagePlacement.questionColumnRatio}fr`
      : `${imagePlacement.questionColumnRatio}fr ${imagePlacement.imageColumnRatio}fr`;
    const visual = <div className="draft-smart-image-column"><Images images={images} side={false} preferredWidth={layout?.imageWidth} fitColumn /></div>;
    const content = <div className="draft-smart-question-column">
      {questionStart}
      {invalid && <p data-layout-error className="draft-layout-error">Soru görünümündeki yönerge ve verilenleri doldur.</p>}
      {missingImage && <p data-layout-error className="draft-layout-error">Bu soru bir görsele başvuruyor. Soruyu düzenleyip ilgili görseli ekle.</p>}
      {answerWithScore}
      {printAnswers && <div className="draft-answer-key">
        <p className="draft-text"><strong>Cevap: </strong>{question.answer}</p>
        <p className="draft-text"><strong>Puanlama: </strong>{question.rubric}</p>
        <p className="draft-text"><strong>Kazanım: </strong>{question.outcome}</p>
      </div>}
    </div>;

    return <article className="draft-question" data-question-id={question.id}>
      <div className="draft-smart-image-split" style={{ gridTemplateColumns: columns }}>
        {imagePlacement.side === "left" ? <>{visual}{content}</> : <>{content}{visual}</>}
      </div>
    </article>;
  }

  return <article className="draft-question" data-question-id={question.id}>
    {questionStart}
    {invalid && <p data-layout-error className="draft-layout-error">Soru görünümündeki yönerge ve verilenleri doldur.</p>}
    {missingImage && <p data-layout-error className="draft-layout-error">Bu soru bir görsele başvuruyor. Soruyu düzenleyip ilgili görseli ekle.</p>}
    {images.length > 0 ? <div className={side ? "draft-image-answer draft-image-side" : "draft-image-answer"}>
      <Images images={images} side={side} preferredWidth={layout?.imageWidth} />{answerWithScore}
    </div> : answerWithScore}
    {printAnswers && <div className="draft-answer-key">
      <p className="draft-text"><strong>Cevap: </strong>{question.answer}</p>
      <p className="draft-text"><strong>Puanlama: </strong>{question.rubric}</p>
      <p className="draft-text"><strong>Kazanım: </strong>{question.outcome}</p>
    </div>}
  </article>;
}
