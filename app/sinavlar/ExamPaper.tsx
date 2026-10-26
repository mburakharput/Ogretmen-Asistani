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
import type { Exam, Question, Student, SharedPassage } from "./model";
import "./exam-paper.css";
import PassageIllustration from "./PassageIllustration";
import QuestionBody from "./QuestionBody";
import {keepPassageQuestionsTogether,sharedQuestionPassageKey} from "./question-order";
import {paperRows} from "./paper-rows";
import {answerAreaBounds,recommendAnswerArea} from "./answer-area-recommendation";
import {paginatePaperRows} from "./paper-pagination";
import { fitAnswerAreas } from "./fit-answer-areas";
import { answerUnits } from "./exam-scoring";
import { resolveQuestionLayout, validQuestionImage } from "./question-layout";
import { crossword, puzzleError } from "./question-puzzle";
import { planExamLayout } from "./exam-layout-planner";
import type { QuestionPlacement } from "./exam-layout-planner";

export type PassagePosition = "above" | "below" | "side";

export type AnswerArea = {
  lines: number;
  blank: boolean;
  puzzleClueSide?: "left"|"right";
};

export type PaperLayout = {
  columns: number;
  areas: Record<string, AnswerArea>;
  passages?: Record<string,{imagePosition:NonNullable<SharedPassage['imagePosition']>;textColumns:1|2}>;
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
  printAllowed?: boolean;
  assessmentLabel?: string;
  onReady?: (ready: boolean) => void;
  smartLayout?: boolean;
  onSmartLayoutFailure?: (message: string) => void;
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

    const key = sharedQuestionPassageKey(question)!;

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
    school,
    className,
    students,
    personal,
    printAnswers,
    passagePosition,
    answerLines,
    onReady,
    variant,
  } = props;
  const exam=useMemo(()=>({...props.exam,questions:keepPassageQuestionsTogether(props.exam.questions)}),[props.exam]);

  const [localPassages,setLocalPassages]=useState<NonNullable<PaperLayout['passages']>>({});
  const passageLayouts=props.layout?.passages||localPassages;
  function passageMedia(passage:SharedPassage|undefined){
    if(!passage)return passage;
    const saved=passageLayouts[`${exam.id}:${passage.id}`];
    return saved?{...passage,...saved}:passage;
  }
  function updatePassage(passage:SharedPassage,patch:Partial<NonNullable<PaperLayout['passages']>[string]>){
    const current=passageMedia(passage)!;
    const passages={...passageLayouts,[`${exam.id}:${passage.id}`]:{imagePosition:current.imagePosition||'side',textColumns:current.textColumns||2,...patch}};
    if(props.onLayoutChange)props.onLayoutChange({...props.layout,columns,areas,passages});else setLocalPassages(passages);
  }

  const groups = useMemo(
    () => groupQuestions(exam.questions),
    [exam.questions]
  );

  const fullWidth=(index:number)=>{const group=groups[index];if(!group)return true;return (group.passage?.length||0)>450||group.items.length>1||group.items.some(item=>item.question.images?.length||item.question.sharedPassage?.image||answerUnits(item.question).writing||item.text.length>400||["text-types","puzzle-crossword","puzzle-rows","puzzle-columns"].includes(item.question.layout?.kind||""));};
  const [localAreas, setLocalAreas] = useState<
    Record<string, AnswerArea>
  >({});

  const areas = props.layout?.areas || localAreas;

  const manualQuestionLayouts = useMemo(() => {
    const manual: Record<string, { answerLines: number }> = {};
    for (const question of exam.questions) {
      const area = areas[`${exam.id}:${question.id}`];
      if (area) manual[question.id] = { answerLines: area.lines };
    }
    return manual;
  }, [exam.id, exam.questions, areas]);
  const smartPlan = useMemo(
    () => planExamLayout(exam.questions, { preference: "balanced", manual: manualQuestionLayouts }),
    [exam.questions, manualQuestionLayouts]
  );
  const placementByQuestionId = useMemo(
    () => new Map(smartPlan.placements.map((placement) => [placement.questionId, placement])),
    [smartPlan]
  );
  const itemByQuestionId = useMemo(
    () => new Map(groups.flatMap((group) => group.items.map((item) => [item.question.id, item] as const))),
    [groups]
  );
  const passageStartingBeforeQuestion = useMemo(
    () => new Map(smartPlan.passageGroups.map((group) => [group.displayBeforeQuestionId, group])),
    [smartPlan]
  );
  const smartLayout = props.smartLayout === true;
  const onSmartLayoutFailure = props.onSmartLayoutFailure;

  const [localColumns, setLocalColumns] = useState(1);
  const columns = props.layout?.columns || localColumns;

  function updateArea(key: string, area: AnswerArea) {
    setFitWarning("");
    const next = { ...areas, [key]: area };

    if (props.onLayoutChange) {
      props.onLayoutChange({ ...props.layout, columns, areas: next });
    } else {
      setLocalAreas(next);
    }
  }

  function updateColumns(nextColumns: number) {
    setFitWarning("");
    setAutoFitNotice("");
    if (props.onLayoutChange) {
      props.onLayoutChange({
        ...props.layout,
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
  const [measuredSmartLayout, setMeasuredSmartLayout] = useState<boolean | null>(null);
  const [measurementRevision, setMeasurementRevision] = useState(0);
  const smartFailureReported = useRef(false);
  const autoBalancedExam = useRef("");
  const autoBalanceRevision = useRef(-1);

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

  const areaFor = (item: Item): AnswerArea => {
    if(item.question.punctuationTarget?.mode==="fill")return {lines:0,blank:false};
    const saved = areas[`${exam.id}:${item.question.id}`];
    if (saved) return saved;
    return {
      lines: smartLayout
        ? placementByQuestionId.get(item.question.id)?.answerArea.lines || suggestedLines(item.text, maximum)
        : recommendAnswerArea({...item.question,text:item.text}).lines,
      blank: false,
    };
  };

  const [fitWarning, setFitWarning] = useState("");
  const overflowFitKey = useRef("");
  const [autoFitNotice,setAutoFitNotice]=useState("");

  function balanceAnswers() {
    if (!probe.current || printAnswers) return;
    const items = groups.flatMap(group => group.items);
    const fitItems = items.map(item => {
        const bounds=answerAreaBounds({...item.question,text:item.text});
        return {id:item.question.id,...bounds};
      });
    const nextColumns=columnCount;
    const fitted=fitAnswerAreas(probe.current,fitItems,nextColumns,smartLayout);

    if (!fitted) {
      if (smartLayout) {
        smartFailureReported.current = true;
        props.onSmartLayoutFailure?.("Akıllı yerleşim, önerilen en az cevap alanlarıyla A4 ölçümünden geçemedi. Mevcut yerleşime güvenli biçimde dönüldü.");
        return;
      }
      setFitWarning("Sorular, ortak metinler ve en az cevap alanları tek A4 kâğıdın iki yüzüne sığmıyor. Otomatik yerleşim denendi. Metni kısaltmak veya soru sayısını azaltmak gerekiyor.");
      return;
    }
    const next = { ...areas };
    for (const item of items) {
      const key = `${exam.id}:${item.question.id}`;
      next[key] = { ...areaFor(item), lines: fitted[item.question.id] };
    }
    const changed=nextColumns!==columns||items.some(item=>areas[`${exam.id}:${item.question.id}`]?.lines!==fitted![item.question.id]);
    if(changed){if (props.onLayoutChange) props.onLayoutChange({ ...props.layout, columns:nextColumns, areas: next });else{setLocalAreas(next);setLocalColumns(nextColumns);}}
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

setMeasurementRevision((revision) => revision + 1);
setMeasuredSmartLayout(smartLayout);

if (smartLayout) {
 const heights=blocks.map(block=>block.getBoundingClientRect().height);
 const smartPages=paginatePaperRows(heights,frontLimit,backLimit,smartPlan.rows.map(row=>row.pageBreakBefore));
 const oversize=heights.some(height=>height>Math.max(frontLimit,backLimit));
 setTooTall(oversize);
 const next=smartPages.map(rows=>[rows]);
 setPages(current=>JSON.stringify(current)===JSON.stringify(next)?current:next);
 return;
}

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
    smartLayout,
    smartPlan,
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
    smartLayout,
    smartPlan,
    measurementRevision,
  ]);

  useEffect(()=>{
    if(smartLayout||smartFailureReported.current||printAnswers||props.controls===false||(!tooTall&&!actualOverflow&&pages.length<=2))return;
    const key=JSON.stringify([exam.id,groups,columnCount,areas,passagePosition,maximum,personal]);
    if(overflowFitKey.current===key)return;
    let disposed=false;
    void document.fonts.ready.then(async()=>{
      const images=Array.from(probe.current?.querySelectorAll("img")||[]);
      await Promise.all(images.map(image=>image.decode().catch(()=>{})));
      if(disposed||overflowFitKey.current===key)return;
      overflowFitKey.current=key;balanceAnswers();
    });return()=>{disposed=true;};
  },[smartLayout,tooTall,actualOverflow,pages.length,groups,areas,columnCount,passagePosition,maximum,printAnswers,props.controls,exam.id]);

  useEffect(() => {
    if (!smartLayout) {
      smartFailureReported.current = false;
      return;
    }
    if (measuredSmartLayout === true && !printAnswers && props.controls !== false && autoBalancedExam.current !== exam.id) {
      autoBalancedExam.current = exam.id;
      const hasSavedAreas = exam.questions.some(q => areas[`${exam.id}:${q.id}`]);
      if (!hasSavedAreas) { autoBalanceRevision.current = measurementRevision; balanceAnswers(); return; }
    }
    if (autoBalanceRevision.current === measurementRevision) return;
    if (measuredSmartLayout !== true || (!tooTall && !actualOverflow && pages.length <= 2) || smartFailureReported.current) return;
    smartFailureReported.current = true;
    onSmartLayoutFailure?.("Akıllı yerleşim A4 ölçümünde taşma oluşturdu. Mevcut sınav düzenine güvenli biçimde dönüldü; soru ve görseller korunuyor.");
  }, [smartLayout, measuredSmartLayout, tooTall, actualOverflow, pages.length, onSmartLayoutFailure, measurementRevision]);

  const invalid =
    props.printAllowed === false ||
    !pages.length ||
    tooTall ||
    actualOverflow ||
    (!printAnswers && pages.length > 2) ||
    !copies.length ||
    (!printAnswers && !smartLayout && !!fitWarning) ||
    groups.some(group => group.items.some(item => {
      if (!item.question.images?.length && !item.question.sharedPassage?.image && /(?:aşağıdaki|yandaki|verilen)\s+(?:görsel|karikatür|resim|fotoğraf)/iu.test(item.text)) return true;
      const layout = resolveQuestionLayout(item.question.layout, item.text);
      if (!layout || layout.kind === 'standard') return false;
      if (layout.kind.startsWith('puzzle-')) return !!puzzleError(layout.puzzle || []) || (layout.kind === 'puzzle-crossword' && !crossword(layout.puzzle || []));
      return !layout.prompt.trim() || !layout.entries.length || layout.entries.some(e => !e.trim());
    }));

  useEffect(() => {
    onReady?.(!invalid && (!smartLayout || measuredSmartLayout === true));
  }, [
    invalid,
    onReady,
    groups,
    smartLayout,
    smartPlan,
    measuredSmartLayout,
    measurementRevision,
    areas,
    maximum,
    passagePosition,
    columnCount,
    variant,
    printAnswers,
  ]);

  // Çift taraflı toplu baskıda sonraki öğrencinin ön yüzü öncekinin arkasına geçmez.
  const pageList = personal && !printAnswers && pages.length === 1 ? [...pages, []] : pages;

  function renderQuestion(item: Item, readingPosition?:PassagePosition, placement?: QuestionPlacement) {
    const area = areaFor(item);
    const plannedImage = placement?.images[0];
    const question=area.puzzleClueSide&&item.question.layout?{...item.question,layout:{...item.question.layout,puzzleClueSide:area.puzzleClueSide}}:item.question;
    return <QuestionBody key={item.question.id} question={question} text={item.text}
      readingPosition={readingPosition} number={placement?.questionNumber || item.number} lines={area.lines} blank={area.blank} printAnswers={printAnswers}
      imagePlacement={smartLayout && plannedImage ? {side:plannedImage.side,imageColumnRatio:plannedImage.imageColumnRatio,questionColumnRatio:plannedImage.questionColumnRatio} : undefined} />;
  }

  function renderSmartRow(rowIndex: number) {
    const row = smartPlan.rows[rowIndex];
    if (!row) return null;
    const items = row.questionIds
      .map((id) => itemByQuestionId.get(id))
      .filter((item): item is Item => !!item);
    const passageGroup = row.questionIds
      .map((id) => passageStartingBeforeQuestion.get(id))
      .find((group) => !!group && !!group.text);
    const passageItems = passageGroup
      ? passageGroup.questionIds
          .map((id) => {
            const item = itemByQuestionId.get(id);
            const placement = placementByQuestionId.get(id);
            return item && placement ? { ...item, number: placement.questionNumber } : undefined;
          })
          .filter((item): item is Item => !!item)
      : [];
    const sourcePassage = passageMedia(passageGroup?.questionIds
      .map((id) => itemByQuestionId.get(id)?.question.sharedPassage)
      .filter((passage) => !!passage)
      .sort((a,b)=>Number(!!b?.image)-Number(!!a?.image))[0]);
    const illustratedReading = !!sourcePassage?.image && validQuestionImage(sourcePassage.image);
    const passage = passageGroup ? <div className="draft-smart-passage">
      <PassageIllustration text={passageGroup.text} passage={sourcePassage ? { ...sourcePassage, text: passageGroup.text } : undefined} />
      {passageItems.length > 1 && <p className="draft-instruction">{instruction(passageItems, illustratedReading ? "above" : passagePosition)}</p>}
    </div> : null;
    const questions = <div className={`draft-smart-question-row ${row.columns === 2 ? "draft-smart-question-row-two" : ""}`}>
      {items.map((item) => <div className="draft-smart-question-cell" key={item.question.id}>
        {renderQuestion(item, passage && (item.question.sharedPassage || item.text.startsWith("Ortak okuma metni:")) ? illustratedReading ? "above" : passagePosition : undefined, placementByQuestionId.get(item.question.id))}
      </div>)}
    </div>;

    if (!passage) return <div className="draft-smart-plan-block" data-layout-reason={row.reason}>{questions}</div>;
    if (illustratedReading) {
      return <div className="draft-smart-plan-block" data-layout-reason={row.reason}>
        {passage}{questions}
      </div>;
    }
    if (passagePosition === "side") {
      return <div className="draft-smart-plan-block draft-smart-passage-side-layout" data-layout-reason={row.reason}>
        {passage}{questions}
      </div>;
    }
    return <div className="draft-smart-plan-block" data-layout-reason={row.reason}>
      {passagePosition === "above" ? <>{passage}{questions}</> : <>{questions}{passage}</>}
    </div>;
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

    const sourcePassage=passageMedia(group.items.find(item=>item.question.sharedPassage?.image)?.question.sharedPassage || group.items[0]?.question.sharedPassage);
    const illustratedReading=!!sourcePassage?.image&&validQuestionImage(sourcePassage.image);
    const readingPosition=illustratedReading?"above":passagePosition;
    const text = (
      <PassageIllustration text={group.passage} passage={sourcePassage} />
    );

    const direction =
  group.items.length > 1 ? (
    <p className="draft-instruction">
      {instruction(group.items, readingPosition)}
    </p>
  ) : null;

    return (
      <div
        className={`draft-group ${
          readingPosition === "side"
            ? "draft-side-group"
            : ""
        }`}
      >
        {readingPosition === "side" ? (
          <>
            {text}
            <div>
              {direction}
              {group.items.map(item=>renderQuestion(item,readingPosition))}
            </div>
          </>
        ) : (
          <>
            {readingPosition === "above" ? (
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

            {group.items.map(item=>renderQuestion(item,readingPosition))}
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
            {exam.term}. dönem · {exam.number}. {props.assessmentLabel||'yazılı'}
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
        smartLayout ? "draft-smart-plan-layout" : columnCount === 2 ? "draft-two-columns draft-mixed-layout" : ""
      }`}
    >
      {props.controls !== false && (
        <div className="draft-controls exam-ui">
          <strong>Sınav kâğıdı düzeni</strong>

          <p>
            Ortak metin bir kez gösterilir; bağlı sorular araya başka soru girmeden sıralanır.
            Her sorunun cevap alanını aşağıdan ayarlayabilirsin.
          </p>

          {!printAnswers && <>
            <button type="button" onClick={balanceAnswers}>Cevap alanlarını iki yüze dengele</button>
            {!smartLayout && fitWarning && <p role="alert">{fitWarning}</p>}
            {!smartLayout&&!fitWarning&&autoFitNotice&&<p role="status">{autoFitNotice}</p>}
          </>}
          <label>
            Sayfa düzeni
            <select
              aria-label="Sayfa düzeni"
              value={smartLayout ? 2 : columnCount}
              disabled={smartLayout || passagePosition === "side"}
              onChange={(event) =>
                updateColumns(Number(event.target.value))
              }
            >
              <option value={1}>Tek sütun</option>
              <option value={2}>Akıllı karma yerleşim</option>
            </select>
          </label>

          {groups.some(group=>group.items.some(item=>item.question.sharedPassage?.image))&&<AppDisclosure>
            <DisclosureTitle>Metin ve görsel yerleşimi</DisclosureTitle>
            <p>Sağ veya solda görsel ve metin eşit genişliktedir. Görselin altındaki metin seçtiğin sütun düzeninde devam eder.</p>
            {groups.map((group,index)=>{
              const passage=group.items.find(item=>item.question.sharedPassage?.image)?.question.sharedPassage;
              if(!passage)return null;
              const current=passageMedia(passage)!;
              return <div className="draft-area-control" key={passage.id}>
                <strong>{index+1}. metin</strong>
                <label>Görselin yeri <select aria-label={`${index+1}. metin görselinin yeri`} value={current.imagePosition||'side'} onChange={event=>updatePassage(passage,{imagePosition:event.target.value as NonNullable<SharedPassage['imagePosition']>})}>
                  <option value="side">Solda</option><option value="right">Sağda</option><option value="above">Üstte</option><option value="below">Altta</option>
                </select></label>
                <label>Metin düzeni <select aria-label={`${index+1}. metnin sütun düzeni`} value={current.textColumns||2} onChange={event=>updatePassage(passage,{textColumns:Number(event.target.value)===1?1:2})}>
                  <option value={1}>Tek sütun</option><option value={2}>İki eşit sütun</option>
                </select></label>
              </div>;
            })}
          </AppDisclosure>}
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
                      {item.question.layout?.kind.startsWith('puzzle-')?<label>{item.number}. soru — anlamların yeri
                        <select value={area.puzzleClueSide||item.question.layout.puzzleClueSide||'right'} onChange={e=>updateArea(key,{...area,lines:0,puzzleClueSide:e.target.value as 'left'|'right'})}>
                          <option value="right">Bulmacanın sağında</option><option value="left">Bulmacanın solunda</option>
                        </select>
                      </label>:<label>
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
                      </label>}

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
            {props.printAllowed===false
              ? "Yazdırmadan önce metni, soruları ve cevapları kontrol ettiğinizi işaretleyiniz."
              : invalid
              ? !copies.length
                ? "Öğrenci listesi boş."
                : smartLayout && (tooTall || actualOverflow || pages.length > 2)
                  ? "Akıllı yerleşim ölçümde taşma oluşturdu; mevcut düzene dönülüyor."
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
        {smartLayout ? smartPlan.rows.map((_, index) => (
          <div
            className="draft-measure-block"
            data-full-width="true"
            style={{ width: "180mm" }}
            data-page-break={smartPlan.rows[index].pageBreakBefore?"true":"false"}
            key={`smart-row-${index}`}
          >
            {renderSmartRow(index)}
          </div>
        )) : groups.map((_, index) => (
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
                  {smartLayout ? stacks.map((indices, column) => (
                    <div className="draft-page-column" key={column}>
                      {indices.length ? indices.map((rowIndex) => (
                        <div key={rowIndex}>{renderSmartRow(rowIndex)}</div>
                      )) : <p className="draft-empty-face">Bu yüz boş bırakılmıştır.</p>}
                    </div>
                  )) : columnCount===2 ? stacks.map((indices,row)=><div className={"draft-mixed-row "+(fullWidth(indices[0])?"draft-full-row":"draft-short-row")} key={row}>{indices.map(index=><div className="draft-mixed-cell" key={index}>{renderGroup(index)}</div>)}</div>) : stacks.map((indices, column) => (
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
                  {student&&!printAnswers&&<><br/>Kâğıt: {displayPaperCode(studentPaperCode(exam,student,props.variant||"A"))}<br/>QR alanlarını boş bırakınız.</>}
                  {student&&!printAnswers&&" · "}
                  {page + 1} / {pageList.length}
                  {!printAnswers &&
                    (page === 0
                      ? " · Ön yüz"
                      : " · Arka yüz")}
                  </span>{!printAnswers&&<span className="draft-teacher-signature">{profile.teacherName}<span> · Başarılar dilerim.</span></span>}
                </footer>
              </section>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
