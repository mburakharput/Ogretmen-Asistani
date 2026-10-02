"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { QRCodeSVG } from "qrcode.react";
import type { Exam, Question, Student } from "./model";
import "./exam-paper.css";

export type PassagePosition = "above" | "below" | "side";

export type AnswerArea = {
  lines: number;
  blank: boolean;
};

export type PaperLayout = {
  columns: number;
  areas: Record<string, AnswerArea>;
};

type Props = {
  exam: Exam;
  school: string;
  className: string;
  students: Student[];
  personal: boolean;
  printAnswers: boolean;
  passagePosition: PassagePosition;
  answerLines: number;
  variant?: string;
  layout?: PaperLayout;
  onLayoutChange?: (layout: PaperLayout) => void;
  controls?: boolean;
  onReady?: (ready: boolean) => void;
};

type Item = {
  question: Question;
  text: string;
  number: number;
};

type Group = {
  passage: string | null;
  items: Item[];
};

function groupQuestions(questions: Question[]): Group[] {
  const groups: Group[] = [];
  const shared = new Map<string, Group>();

  for (const question of questions) {
    const legacy = question.text.match(
      /^Ortak okuma metni:\s*\n([\s\S]+?)\n\s*\n([\s\S]+)$/iu
    );

    const passage =
      question.sharedPassage?.text.trim() ||
      legacy?.[1].trim() ||
      null;

    const text = question.sharedPassage?.text.trim()
      ? question.text.trim()
      : legacy?.[2].trim() || question.text.trim();

    const item = { question, text, number: 0 };

    if (!passage) {
      groups.push({ passage: null, items: [item] });
      continue;
    }

    const key = JSON.stringify([
      question.sharedPassage?.id || "legacy",
      passage.replace(/\s+/g, " "),
    ]);

    let group = shared.get(key);

    if (!group) {
      group = { passage, items: [] };
      shared.set(key, group);
      groups.push(group);
    }

    group.items.push(item);
  }

  let number = 1;

  for (const group of groups) {
    for (const item of group.items) {
      item.number = number++;
    }
  }

  return groups;
}

function instruction(
  items: Item[],
  position: PassagePosition
) {
  const numbers = items.map((item) => item.number);

  const list =
    numbers.length < 2
      ? String(numbers[0])
      : `${numbers.slice(0, -1).join(", ")} ve ${
          numbers[numbers.length - 1]
        }`;

  const location = {
    above: "yukarıdaki",
    below: "aşağıdaki",
    side: "yandaki",
  }[position];

  return `${list}. ${
    numbers.length === 1 ? "soruyu" : "soruları"
  } ${location} metne göre cevaplayınız.`;
}

function suggestedLines(text: string, maximum: number) {
  const t = text.toLocaleLowerCase("tr-TR").slice(-600);

  if (
    /(?:hikâye|hikaye|öykü|kompozisyon|metin|olay)\s+(?:yaz|oluştur|kurgula)|kısa bir yazı|betimley/.test(
      t
    )
  ) {
    return Math.max(6, maximum);
  }

  if (
    /sözcük|kelime|başlık|konusu|anlamını|anlamlarını|nedir|belirtiniz/.test(
      t
    )
  ) {
    return 3;
  }

  return Math.min(5, maximum);
}

export default function ExamPaper(props: Props) {
  const {
    exam,
    school,
    className,
    students,
    personal,
    printAnswers,
    passagePosition,
    answerLines,
  } = props;

  const groups = useMemo(
    () => groupQuestions(exam.questions),
    [exam.questions]
  );

  const [localAreas, setLocalAreas] = useState<
    Record<string, AnswerArea>
  >({});

  const areas = props.layout?.areas || localAreas;

  const [localColumns, setLocalColumns] = useState(1);
  const columns = props.layout?.columns || localColumns;

  function updateArea(key: string, area: AnswerArea) {
    const next = { ...areas, [key]: area };

    if (props.onLayoutChange) {
      props.onLayoutChange({ columns, areas: next });
    } else {
      setLocalAreas(next);
    }
  }

  function updateColumns(nextColumns: number) {
    if (props.onLayoutChange) {
      props.onLayoutChange({
        columns: nextColumns,
        areas,
      });
    } else {
      setLocalColumns(nextColumns);
    }
  }

  const [pages, setPages] = useState<number[][][]>([]);
  const [tooTall, setTooTall] = useState(false);
  const [actualOverflow, setActualOverflow] = useState(false);

  const probe = useRef<HTMLDivElement>(null);
  const papers = useRef<HTMLDivElement>(null);

  const columnCount =
    passagePosition === "side" ? 1 : columns;

  const maximum = Math.max(
    2,
    Math.min(16, Math.round(answerLines) || 6)
  );

  const total = exam.questions.reduce(
    (sum, question) => sum + question.points,
    0
  );

  const copies: Array<Student | null> = printAnswers
    ? [null]
    : personal
      ? students
      : [null];

  const areaFor = (item: Item): AnswerArea =>
    areas[`${exam.id}:${item.question.id}`] || {
      lines: suggestedLines(item.text, maximum),
      blank: false,
    };

  useLayoutEffect(() => {
    let disposed = false;

    function measure() {
      if (disposed || !probe.current) return;

      const ruler =
        probe.current.querySelector<HTMLElement>(
          ".draft-height-ruler"
        );

      if (!ruler) return;

      const frontLimit =
  ruler.getBoundingClientRect().height - 2;

const backRuler =
  probe.current.querySelector<HTMLElement>(
    ".draft-back-ruler"
  );

const backLimit = printAnswers
  ? frontLimit
  : (backRuler?.getBoundingClientRect().height ||
      ruler.getBoundingClientRect().height) - 2;

const blocks = Array.from(
  probe.current.querySelectorAll<HTMLElement>(
    ".draft-measure-block"
  )
);

const stacks: number[][] = [[]];
let used = 0;
let oversize = false;

const capacity = () =>
  stacks.length <= columnCount
    ? frontLimit
    : backLimit;

blocks.forEach((block, index) => {
  const height = block.getBoundingClientRect().height;

  if (height > Math.max(frontLimit, backLimit)) {
    oversize = true;
    stacks[stacks.length - 1].push(index);
    used += height;
    return;
  }

  while (used + height > capacity()) {
    stacks.push([]);
    used = 0;
  }

  stacks[stacks.length - 1].push(index);
  used += height;
});

      const next: number[][][] = [];

      for (let i = 0; i < stacks.length; i += columnCount) {
        next.push(stacks.slice(i, i + columnCount));
      }

      setTooTall(oversize);

      setPages((current) =>
        JSON.stringify(current) === JSON.stringify(next)
          ? current
          : next
      );
    }

    measure();
    void document.fonts.ready.then(measure);

    const observer = new ResizeObserver(measure);

    if (probe.current) {
      observer.observe(probe.current);
    }

    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [
    groups,
    areas,
    maximum,
    printAnswers,
    passagePosition,
    columnCount,
  ]);

  useLayoutEffect(() => {
    const nodes =
      papers.current?.querySelectorAll<HTMLElement>(
        ".draft-page-column, .draft-header"
      );

    setActualOverflow(
      Array.from(nodes || []).some(
        (node) =>
          node.scrollHeight > node.clientHeight + 2
      )
    );
  }, [
    pages,
    groups,
    areas,
    maximum,
    printAnswers,
    passagePosition,
    school,
    className,
    students,
    personal,
    exam,
    columnCount,
  ]);

  const invalid =
    !pages.length ||
    tooTall ||
    actualOverflow ||
    (!printAnswers && pages.length > 2) ||
    !copies.length;

  useEffect(() => {
    props.onReady?.(!invalid);
  }, [
    invalid,
    props.onReady,
    groups,
    areas,
    maximum,
    passagePosition,
    columnCount,
    props.variant,
    printAnswers,
  ]);

  // Her öğrenci mutlaka iki yüz alır.
  const pageList =
    !printAnswers && pages.length === 1
      ? [...pages, [[]]]
      : pages;

  function renderQuestion(item: Item) {
    const question = item.question;
    const area = areaFor(item);

    return (
      <article
        className="draft-question"
        key={question.id}
      >
        <div className="draft-question-start">
  {!printAnswers && (
    <span
      className="draft-score"
      aria-label={`${item.number}. sorunun öğretmen puanı`}
    />
  )}

  <p className="draft-text">
    <strong>{item.number}. Soru</strong>{" "}
    {item.text.trimEnd()}{" "}
    <span className="draft-question-points">
      ({question.points} puan)
    </span>
  </p>
</div>

        {printAnswers ? (
          <div className="draft-answer-key">
            <p className="draft-text">
              <strong>Cevap: </strong>
              {question.answer}
            </p>

            <p className="draft-text">
              <strong>Puanlama: </strong>
              {question.rubric}
            </p>

            <p className="draft-text">
              <strong>Kazanım: </strong>
              {question.outcome}
            </p>
          </div>
        ) : (
          <div
            className={
              area.blank
                ? "draft-blank-answer"
                : "draft-answer-lines"
            }
          >
            {Array.from(
              { length: area.lines },
              (_, index) => (
                <div
                  className="draft-answer-line"
                  key={index}
                />
              )
            )}
          </div>
        )}
      </article>
    );
  }

  function renderGroup(index: number) {
    const group = groups[index];
    if (!group) return null;

    if (!group.passage) {
      return (
        <div className="draft-group">
          {group.items.map(renderQuestion)}
        </div>
      );
    }

    const text = (
      <div className="draft-passage">
        <p className="draft-text">{group.passage}</p>
      </div>
    );

    const direction =
  group.items.length > 1 ? (
    <p className="draft-instruction">
      {instruction(group.items, passagePosition)}
    </p>
  ) : null;

    return (
      <div
        className={`draft-group ${
          passagePosition === "side"
            ? "draft-side-group"
            : ""
        }`}
      >
        {passagePosition === "side" ? (
          <>
            {text}
            <div>
              {direction}
              {group.items.map(renderQuestion)}
            </div>
          </>
        ) : (
          <>
            {passagePosition === "above" ? (
              <>
                {text}
                {direction}
              </>
            ) : (
              <>
                {direction}
                {text}
              </>
            )}

            {group.items.map(renderQuestion)}
          </>
        )}
      </div>
    );
  }

  function header(
    student: Student | null,
    page: number
  ) {
    const qr = JSON.stringify({
      v: 1,
      layout: "grouped-ab-v1",
      examId: exam.id,
      examVersion: exam.createdAt,
      variant: props.variant || "single",
      classId: exam.classId,
      className,
      studentId: student?.id ?? null,
      studentNo: student?.student_no ?? null,
      firstName: student?.first_name ?? null,
      lastName: student?.last_name ?? null,
      page: page + 1,
    });

    return (
      <header className="draft-header">
        <div className="draft-class-label">
          <span>SINIF</span>
          <strong>{className}</strong>

          {props.variant && (
            <b>{props.variant} GRUBU</b>
          )}
        </div>

        <div className="draft-centered-heading">
          <p className="draft-year">
            {exam.year} EĞİTİM ÖĞRETİM YILI
          </p>

          <p className="draft-school">{school}</p>
          <h2>{exam.title}</h2>

          <p>
            {exam.term}. dönem · {exam.number}. yazılı
            {" · "}
            Süre: {exam.duration} dakika
          </p>
        </div>

        <div className="draft-small-qr">
          {student && !printAnswers ? (
            <QRCodeSVG
              value={qr}
              size={100}
              level="M"
              marginSize={4}
              title="Öğrenci sınav grup ve sayfa kodu"
            />
          ) : (
            <span>
              {printAnswers
                ? "CEVAP ANAHTARI"
                : "QR öğrenci çıktısında"}
            </span>
          )}
        </div>

        <div className="draft-identification-row">
          <div className="draft-student-name">
            <strong>Adı Soyadı: </strong>
            {student
              ? `${student.first_name} ${student.last_name}`
              : "________________________"}
          </div>

          <div>
            <strong>No: </strong>
            {student?.student_no || "______"}
          </div>

          <div>
            <strong>Tarih: </strong>
            {exam.date.split("-").reverse().join(".")}
          </div>

          <div>
            <strong>Not: </strong>
            ____ / {total}
          </div>
        </div>
      </header>
    );
  }

  return (
    <div
      className={`exam-print draft-print ${
        invalid ? "draft-invalid" : "draft-ready"
      } ${
        columnCount === 2 ? "draft-two-columns" : ""
      }`}
    >
      {props.controls !== false && (
        <div className="draft-controls exam-ui">
          <strong>Sınav kâğıdı düzeni</strong>

          <p>
            Ortak metin ve bağlı sorular aynı yüzde tutulur.
            Her sorunun cevap alanını aşağıdan ayarlayabilirsin.
          </p>

          <label>
            Sayfa düzeni
            <select
              aria-label="Sayfa düzeni"
              value={columnCount}
              disabled={passagePosition === "side"}
              onChange={(event) =>
                updateColumns(Number(event.target.value))
              }
            >
              <option value={1}>Tek sütun</option>
              <option value={2}>İki sütun</option>
            </select>
          </label>

          {!printAnswers && (
            <details>
              <summary>
                Soruların cevap alanlarını düzenle
              </summary>

              {groups.flatMap((group) => group.items).map(
                (item) => {
                  const area = areaFor(item);
                  const key =
                    `${exam.id}:${item.question.id}`;

                  return (
                    <div
                      className="draft-area-control"
                      key={key}
                    >
                      <label>
                        {item.number}. soru — satır
                        <input
                          type="number"
                          min={0}
                          max={16}
                          value={area.lines}
                          onChange={(event) =>
                            updateArea(key, {
                              ...area,
                              lines: Math.max(
                                0,
                                Math.min(
                                  16,
                                  Number(event.target.value) || 0
                                )
                              ),
                            })
                          }
                        />
                      </label>

                      <label>
                        <input
                          type="checkbox"
                          checked={area.blank}
                          onChange={(event) =>
                            updateArea(key, {
                              ...area,
                              blank: event.target.checked,
                            })
                          }
                        />{" "}
                        Çizgisiz alan
                      </label>
                    </div>
                  );
                }
              )}
            </details>
          )}

          <p role="status">
            {invalid
              ? !copies.length
                ? "Öğrenci listesi boş."
                : !pages.length
                  ? "Sayfalar hazırlanıyor."
                  : `${pages.length} yüz gerekiyor veya bir bölüm taşıyor. Cevap alanlarını azaltabilir ya da iki sütun seçebilirsin.`
              : printAnswers
                ? `Öğretmen anahtarı: ${pages.length} sayfa.`
                : "Hazır: bir A4 yaprak, ön ve arka yüz."}
          </p>

          <button
            type="button"
            disabled={invalid}
            onClick={() => window.print()}
          >
            Sınavı yazdır / PDF kaydet
          </button>
        </div>
      )}

      <p className="draft-print-warning">
        Sınav düzeni yazdırmaya hazır değil.
        Uygulamaya dönüp sayfa düzenini kontrol ediniz.
      </p>

      <div
        className="draft-measure"
        ref={probe}
        aria-hidden="true"
      >
        <div className="draft-height-ruler" />
<div className="draft-height-ruler draft-back-ruler" />
        {groups.map((_, index) => (
          <div
            className="draft-measure-block"
            key={index}
          >
            {renderGroup(index)}
          </div>
        ))}
      </div>

      <div ref={papers}>
        {copies.map((student, copyIndex) => (
          <div
            className="draft-copy"
            key={student?.id || copyIndex}
          >
            {pageList.map((stacks, page) => (
              <section
                className={`draft-paper ${
  !printAnswers && page > 0 ? "draft-back-face" : ""
}`}
                key={page}
              >
                {(printAnswers || page === 0) && header(student, page)}

                <div className="draft-page-body">
                  {stacks.map((indices, column) => (
                    <div
                      className="draft-page-column"
                      key={column}
                    >
                      {indices.length ? (
                        indices.map((index) => (
                          <div key={index}>
                            {renderGroup(index)}
                          </div>
                        ))
                      ) : (
                        <p className="draft-empty-face">
                          Bu yüz boş bırakılmıştır.
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <footer className="draft-footer">
                  {className}
                  {" · "}
                  {student &&
                    `Öğrenci no: ${student.student_no} · `}
                  Sınav: {exam.id.slice(0, 8)}
                  {" · "}
                  {page + 1} / {pageList.length}
                  {!printAnswers &&
                    (page === 0
                      ? " · Ön yüz"
                      : " · Arka yüz")}
                </footer>
              </section>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}