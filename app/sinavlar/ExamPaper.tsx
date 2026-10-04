"use client";
import {AppDisclosure,DisclosureTitle} from "../components/AppDisclosure";

import {useAccountProfile} from "../components/AccountProfile";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {paperQrValue,studentPaperCode,displayPaperCode} from "./paper-identity";
import { QRCodeSVG } from "qrcode.react";
import type { Exam, Question, Student } from "./model";
import "./exam-paper.css";
import PassageIllustration from "./PassageIllustration";
import QuestionBody from "./QuestionBody";
import {paperRows} from "./paper-rows";
import { fitAnswerAreas } from "./fit-answer-areas";
import { answerUnits } from "./exam-scoring";
import { resolveQuestionLayout } from "./question-layout";
import { crossword, puzzleError } from "./question-puzzle";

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
 const profile=useAccountProfile();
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

  const fullWidth=(index:number)=>{const group=groups[index];if(!group)return true;return (group.passage?.length||0)>450||group.items.length>1||group.items.some(item=>item.question.images?.length||item.question.sharedPassage?.image||answerUnits(item.question).writing||item.text.length>400||["text-types","puzzle-crossword","puzzle-rows","puzzle-columns"].includes(item.question.layout?.kind||""));};
  const [localAreas, setLocalAreas] = useState<
    Record<string, AnswerArea>
  >({});

  const areas = props.layout?.areas || localAreas;

  const [localColumns, setLocalColumns] = useState(1);
  const columns = props.layout?.columns || localColumns;

  function updateArea(key: string, area: AnswerArea) {
    setFitWarning("");
    const next = { ...areas, [key]: area };

    if (props.onLayoutChange) {
      props.onLayoutChange({ columns, areas: next });
    } else {
      setLocalAreas(next);
    }
  }

  function updateColumns(nextColumns: number) {
    setFitWarning("");
    setAutoFitNotice("");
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

  const [fitWarning, setFitWarning] = useState("");
  const overflowFitKey = useRef("");
  const [autoFitNotice,setAutoFitNotice]=useState("");

  function balanceAnswers() {
    if (!probe.current || printAnswers) return;
    const items = groups.flatMap(group => group.items);
    const fitItems = items.map(item => {
        const unit = answerUnits({ ...item.question, text: item.text });
        const layout = resolveQuestionLayout(item.question.layout, item.text);
        const puzzle = layout?.kind.startsWith("puzzle-");
        const entries = layout?.entries.filter(v => v.trim()).length || 0;
        const specialized = layout && layout.kind !== "standard" && !puzzle;
        return {
          id: item.question.id,
          minimum: puzzle ? 0 : specialized ? Math.max(1, entries) : unit.writing ? 4 : Math.min(4, Math.max(2, unit.count)),
          maximum: puzzle ? 0 : specialized ? Math.max(1, entries) * (layout.kind === "word-meanings" ? 2 : 1) : unit.writing ? 32 : Math.min(10, Math.max(4, unit.count + 2)),
          weight: unit.writing ? 4 : Math.max(1, unit.count),
        };
      });
    const nextColumns=columnCount;
    const fitted=fitAnswerAreas(probe.current,fitItems,nextColumns);

    if (!fitted) {
      setFitWarning("Sorular, ortak metinler ve en az cevap alanları tek A4 kâğıdın iki yüzüne sığmıyor. Otomatik yerleşim denendi. Metni kısaltmak veya soru sayısını azaltmak gerekiyor.");
      return;
    }
    const next = { ...areas };
    for (const item of items) {
      const key = `${exam.id}:${item.question.id}`;
      next[key] = { ...areaFor(item), lines: fitted[item.question.id] };
    }
    const changed=nextColumns!==columns||items.some(item=>areas[`${exam.id}:${item.question.id}`]?.lines!==fitted![item.question.id]);
    if(changed){if (props.onLayoutChange) props.onLayoutChange({ columns:nextColumns, areas: next });else{setLocalAreas(next);setLocalColumns(nextColumns);}}
    setAutoFitNotice(nextColumns!==columnCount?"Taşmayı önlemek için karma yerleşime geçildi; geniş sorular tek, kısa sorular iki sütunda dengelendi.":"Cevap alanları iki yüze otomatik dengelendi.");
    setFitWarning("");
  }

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

if (frontLimit <= 0 || backLimit <= 0) return;

const blocks = Array.from(
  probe.current.querySelectorAll<HTMLElement>(
    ".draft-measure-block"
  )
);

if(columnCount===2){
 const result=paperRows(blocks.map((block,index)=>({height:block.getBoundingClientRect().height,full:fullWidth(index)})),frontLimit,backLimit);
 setTooTall(result.tooTall);setPages(current=>JSON.stringify(current)===JSON.stringify(result.pages)?current:result.pages);return;
}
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
          node.scrollHeight > node.clientHeight + 2 || node.scrollWidth > node.clientWidth + 2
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

  useEffect(()=>{
    if(printAnswers||props.controls===false||(!tooTall&&!actualOverflow&&pages.length<=2))return;
    const key=JSON.stringify([exam.id,groups,columnCount,areas,passagePosition,maximum,personal]);
    if(overflowFitKey.current===key)return;
    let disposed=false;
    void document.fonts.ready.then(async()=>{
      const images=Array.from(probe.current?.querySelectorAll("img")||[]);
      await Promise.all(images.map(image=>image.decode().catch(()=>{})));
      if(disposed||overflowFitKey.current===key)return;
      overflowFitKey.current=key;balanceAnswers();
    });return()=>{disposed=true;};
  },[tooTall,actualOverflow,pages.length,groups,areas,columnCount,passagePosition,maximum,printAnswers,props.controls,exam.id]);

  const invalid =
    !pages.length ||
    tooTall ||
    actualOverflow ||
    (!printAnswers && pages.length > 2) ||
    !copies.length ||
    (!printAnswers && !!fitWarning) ||
    groups.some(group => group.items.some(item => {
      if (!item.question.images?.length && !item.question.sharedPassage?.image && /(?:aşağıdaki|yandaki|verilen)\s+(?:görsel|karikatür|resim|fotoğraf)/iu.test(item.text)) return true;
      const layout = resolveQuestionLayout(item.question.layout, item.text);
      if (!layout || layout.kind === 'standard') return false;
      if (layout.kind.startsWith('puzzle-')) return !!puzzleError(layout.puzzle || []) || (layout.kind === 'puzzle-crossword' && !crossword(layout.puzzle || []));
      return !layout.prompt.trim() || !layout.entries.length || layout.entries.some(e => !e.trim());
    }));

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

  // Çift taraflı toplu baskıda sonraki öğrencinin ön yüzü öncekinin arkasına geçmez.
  const pageList = personal && !printAnswers && pages.length === 1 ? [...pages, []] : pages;

  function renderQuestion(item: Item, readingPosition?:PassagePosition) {
    const area = areaFor(item);
    return <QuestionBody key={item.question.id} question={item.question} text={item.text}
      readingPosition={readingPosition} number={item.number} lines={area.lines} blank={area.blank} printAnswers={printAnswers} />;
  }

  function renderGroup(index: number) {
    const group = groups[index];
    if (!group) return null;

    if (!group.passage) {
      return (
        <div className="draft-group">
          {group.items.map(item=>renderQuestion(item,group.passage?passagePosition:undefined))}
        </div>
      );
    }

    const text = (
      <PassageIllustration text={group.passage} passage={group.items.find(item=>item.question.sharedPassage?.image)?.question.sharedPassage || group.items[0]?.question.sharedPassage} />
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
              {group.items.map(item=>renderQuestion(item,group.passage?passagePosition:undefined))}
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

            {group.items.map(item=>renderQuestion(item,group.passage?passagePosition:undefined))}
          </>
        )}
      </div>
    );
  }

  const qrLayout=personal&&!printAnswers;
  function header(
    student: Student | null,
    page: number
  ) {
    const qr=student?paperQrValue(exam,student,props.variant||"A",page+1):"";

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
              level="H"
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
      className={`exam-print draft-print ${personal&&!printAnswers?"draft-qr-layout":""} ${
        invalid ? "draft-invalid" : "draft-ready"
      } ${
        columnCount === 2 ? "draft-two-columns draft-mixed-layout" : ""
      }`}
    >
      {props.controls !== false && (
        <div className="draft-controls exam-ui">
          <strong>Sınav kâğıdı düzeni</strong>

          <p>
            Ortak metin ve bağlı sorular aynı yüzde tutulur.
            Her sorunun cevap alanını aşağıdan ayarlayabilirsin.
          </p>

          {!printAnswers && <>
            <button type="button" onClick={balanceAnswers}>Cevap alanlarını iki yüze dengele</button>
            {fitWarning && <p role="alert">{fitWarning}</p>}
            {!fitWarning&&autoFitNotice&&<p role="status">{autoFitNotice}</p>}
          </>}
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
              <option value={2}>Akıllı karma yerleşim</option>
            </select>
          </label>

          {!printAnswers && (
            <AppDisclosure>
              <DisclosureTitle>
                Soruların cevap alanlarını düzenle
              </DisclosureTitle>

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
                          max={32}
                          value={area.lines}
                          onChange={(event) =>
                            updateArea(key, {
                              ...area,
                              lines: Math.max(
                                0,
                                Math.min(32, Number(event.target.value) || 0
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
            </AppDisclosure>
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
                : `Hazır: ${pages.length === 1 ? "tek yüz" : "bir A4 yaprak, ön ve arka yüz"}.`}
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
            data-full-width={fullWidth(index)?"true":"false"}
            style={{width:columnCount===2&&!fullWidth(index)?"87.5mm":"180mm"}}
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
                {!printAnswers&&page>0&&qrLayout&&<div className="draft-back-identity"><span>Arka yüz · Kâğıt kodu: {student?displayPaperCode(studentPaperCode(exam,student,props.variant||"A")):"—"}<br/>QR alanlarını boş bırakınız.</span>{student&&<QRCodeSVG value={paperQrValue(exam,student,props.variant||"A",page+1)} size={100} level="H" marginSize={4} title="Arka yüz kâğıt kimliği"/>}</div>}

                <div className="draft-page-body">
                  {!stacks.length && <p className="draft-empty-face">Bu yüz boş bırakılmıştır.</p>}
                  {columnCount===2 ? stacks.map((indices,row)=><div className={"draft-mixed-row "+(fullWidth(indices[0])?"draft-full-row":"draft-short-row")} key={row}>{indices.map(index=><div className="draft-mixed-cell" key={index}>{renderGroup(index)}</div>)}</div>) : stacks.map((indices, column) => (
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

                <footer className="draft-footer draft-signed-footer">{student&&!printAnswers&&<div className="draft-backup-qr"><QRCodeSVG value={paperQrValue(exam,student,props.variant||"A",page+1)} size={100} level="H" marginSize={4} title="Yedek kâğıt kimliği"/></div>}<span className="draft-footer-reference">
                  {className}
                  {student&&!printAnswers&&<><br/>Kâğıt: {displayPaperCode(studentPaperCode(exam,student,props.variant||"A"))}<br/>QR alanlarını boş bırakınız.</>}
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
                  </span>{!printAnswers&&page===pages.length-1&&<span className="draft-teacher-signature"><strong>{profile.teacherName}</strong><span> · Başarılar dilerim.</span></span>}
                </footer>
              </section>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
