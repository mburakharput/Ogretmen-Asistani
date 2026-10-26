import {keepPassageQuestionsTogether,sharedQuestionPassageKey} from './question-order';
import type { Question } from "./model";
import {
  recommendAnswerArea,
  type AnswerFormat,
  type AnswerAreaLayoutKind,
} from "./answer-area-recommendation";

export type LayoutPreference = "compact" | "balanced" | "spacious";
export type LayoutWidthChoice = "auto" | "full" | "half";
export type ImageSide = "left" | "right";

export type ManualQuestionLayout = {
  width?: LayoutWidthChoice;
  imageSide?: ImageSide;
  imageColumnRatio?: number;
  answerLines?: number;
  newPage?: boolean;
  locked?: boolean;
};

export type PlannerOptions = {
  preference?: LayoutPreference;
  manual?: Record<string, ManualQuestionLayout>;
};

export type PlannedImage = {
  id: string;
  side: ImageSide;
  imageColumnRatio: number;
  questionColumnRatio: number;
  aspectRatio: {
    width: number;
    height: number;
    value: number | null;
  };
  preserveAspectRatio: true;
  source: "question" | "shared-passage";
};

export type QuestionPlacement = {
  questionId: string;
  questionNumber: number;
  points: number;
  passageGroupId?: string;
  width: "full" | "half";
  layout: "full-width" | "half-width" | "image-split";
  answerArea: {
    format: AnswerFormat;
    lines: number;
    minimumLines: number;
    layout: AnswerAreaLayoutKind;
  };
  images: PlannedImage[];
  newPage: boolean;
  locked: boolean;
  manual: ManualQuestionLayout;
  reason: string;
};

export type PlannedRow = {
  questionIds: string[];
  columns: 1 | 2;
  pageBreakBefore: boolean;
  reason: string;
};

export type PlannedPassageGroup = {
  id: string;
  text: string;
  questionIds: string[];
  displayBeforeQuestionId: string;
  image?: PlannedImage;
};

export type ExamLayoutPlan = {
  preference: LayoutPreference;
  placements: QuestionPlacement[];
  rows: PlannedRow[];
  passageGroups: PlannedPassageGroup[];
  measuredFitGuaranteed: false;
  note: string;
};

type QuestionPassage = {
  key: string;
  text: string;
  image?: NonNullable<Question["sharedPassage"]>["image"];
};

function normalizedText(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/\s+/gu, " ")
    .trim();
}

function passageFor(question: Question): QuestionPassage | undefined {
  if(question.visualTarget||question.punctuationTarget)return undefined;
  const legacy = question.text.match(
    /^Ortak okuma metni:\s*\n([\s\S]+?)\n\s*\n([\s\S]+)$/iu
  );
  const text = question.sharedPassage?.text.trim() || legacy?.[1]?.trim() || "";
  const readingTextId = question.readingTextId?.trim();
  const sharedId = question.sharedPassage?.id.trim();
  if (!text && !readingTextId && !sharedId) return undefined;

  return {
    key:sharedQuestionPassageKey(question)||`passage:${normalizedText(text)}`,
    text,
    image: question.sharedPassage?.image,
  };
}

function questionPrompt(question: Question): string {
  if (question.sharedPassage?.text.trim()) return question.text;
  const legacy = question.text.match(
    /^Ortak okuma metni:\s*\n[\s\S]+?\n\s*\n([\s\S]+)$/iu
  );
  return legacy?.[1] || question.text;
}

function imageFrom(
  image: NonNullable<Question["images"]>[number] | NonNullable<Question["sharedPassage"]>["image"],
  source: PlannedImage["source"],
  manual: ManualQuestionLayout,
  preference: LayoutPreference
): PlannedImage | undefined {
  if (!image) return undefined;
  const imageColumnRatio = Number.isFinite(manual.imageColumnRatio)
    ? Math.min(0.7, Math.max(0.2, manual.imageColumnRatio!))
    : preference === "compact"
      ? 0.34
      : preference === "spacious"
        ? 0.46
        : 0.4;
  const width = Number.isFinite(image.width) && image.width > 0 ? image.width : 0;
  const height = Number.isFinite(image.height) && image.height > 0 ? image.height : 0;

  return {
    id: image.id,
    side: manual.imageSide || "left",
    imageColumnRatio,
    questionColumnRatio: 1 - imageColumnRatio,
    aspectRatio: { width, height, value: width && height ? width / height : null },
    preserveAspectRatio: true,
    source,
  };
}

function maxHalfLines(preference: LayoutPreference): number {
  if (preference === "compact") return 5;
  if (preference === "balanced") return 2;
  return 1;
}

function mustBeFullWidth(format: AnswerFormat, lines: number): boolean {
  return (
    format === "paragraph" ||
    format === "long-text" ||
    format === "comparison" ||
    lines >= 6
  );
}

function makePlacement(
  question: Question,
  index: number,
  preference: LayoutPreference,
  manual: ManualQuestionLayout,
  passageGroupId?: string
): QuestionPlacement {
  const prompt = questionPrompt(question);
  const images = (question.images || [])
    .map((image) => imageFrom(image, "question", manual, preference))
    .filter((image): image is PlannedImage => !!image);
  const recommended = recommendAnswerArea(
    { ...question, text: prompt },
    Number.isInteger(manual.answerLines) && manual.answerLines! > 0
      ? { lines: manual.answerLines }
      : {}
  );
  const widthRecommendation=recommendAnswerArea({...question,text:prompt});
  const requestedWidth = manual.width || "auto";
  const inferredFull =
    images.length > 0 || question.layout?.kind.startsWith("puzzle-") ||
    mustBeFullWidth(widthRecommendation.answerFormat, widthRecommendation.lines) ||
    widthRecommendation.lines > maxHalfLines(preference);
  const width = requestedWidth === "full"
    ? "full"
    : requestedWidth === "half"
      ? "half"
      : inferredFull
        ? "full"
        : "half";
  const reasons: string[] = [];

  if (requestedWidth !== "auto") {
    reasons.push(`Manuel ${requestedWidth === "full" ? "tam" : "yarım"} genişlik tercihi kullanıldı.`);
  } else if (images.length) {
    reasons.push("Soru görseli için tam genişlikli iki iç sütun ayrıldı.");
  } else if (mustBeFullWidth(recommended.answerFormat, recommended.minimumLines)) {
    reasons.push("Uzun cevap ihtiyacı tam genişlik gerektiriyor.");
  } else if (recommended.minimumLines <= maxHalfLines(preference)) {
    reasons.push(`${preference} tercihi kısa cevap alanını yarım genişliğe uygun buldu.`);
  } else {
    reasons.push("Cevap alanı ihtiyacı yarım sütun eşiğini aşıyor; tam genişlik seçildi.");
  }

  if (manual.locked) reasons.push("Yerleşim kilitli; manuel tercihler otomatik olarak değiştirilmez.");
  if (manual.newPage) reasons.push("Öğretmen yeni sayfa başlangıcı istedi.");

  return {
    questionId: question.id,
    questionNumber: index + 1,
    points: question.points,
    passageGroupId,
    width,
    layout: images.length ? "image-split" : width === "full" ? "full-width" : "half-width",
    answerArea: {
      format: recommended.answerFormat,
      lines: recommended.lines,
      minimumLines: recommended.minimumLines,
      layout: recommended.layout.kind,
    },
    images,
    newPage: manual.newPage === true,
    locked: manual.locked === true,
    manual: { ...manual },
    reason: [...reasons, recommended.reason].filter(Boolean).join(" "),
  };
}

export function planExamLayout(
  inputQuestions: Question[],
  options: PlannerOptions = {}
): ExamLayoutPlan {
  const questions=keepPassageQuestionsTogether(inputQuestions);
  const preference = options.preference || "balanced";
  const manual = options.manual || {};
  const passageByKey = new Map<string, PlannedPassageGroup>();
  const passageIdByQuestionId = new Map<string, string>();
  const passageGroups: PlannedPassageGroup[] = [];

  questions.forEach((question) => {
    const passage = passageFor(question);
    if (!passage) return;

    let group = passageByKey.get(passage.key);
    if (!group) {
      group = {
        id: `passage-${passageGroups.length + 1}`,
        text: passage.text,
        questionIds: [],
        displayBeforeQuestionId: question.id,
        image: imageFrom(
          passage.image,
          "shared-passage",
          manual[question.id] || {},
          preference
        ),
      };
      passageByKey.set(passage.key, group);
      passageGroups.push(group);
    } else if (!group.text && passage.text) {
      group.text = passage.text;
    }

    group.questionIds.push(question.id);
    passageIdByQuestionId.set(question.id, group.id);
  });

  const placements = questions.map((question, index) =>
    makePlacement(
      question,
      index,
      preference,
      manual[question.id] || {},
      passageIdByQuestionId.get(question.id)
    )
  );
  const rows: PlannedRow[] = [];

  for (let index = 0; index < placements.length;) {
    const current = placements[index];
    const next = placements[index + 1];
    const canPair =
      current.width === "half" &&
      !current.images.length &&
      !current.locked &&
      !!next &&
      next.width === "half" &&
      !next.images.length &&
      !next.locked &&
      !next.newPage &&
      current.passageGroupId === next.passageGroupId;

    if (canPair) {
      rows.push({
        questionIds: [current.questionId, next.questionId],
        columns: 2,
        pageBreakBefore: current.newPage,
        reason: "Ardışık kısa cevaplı sorular aynı metin bağlamında iki sütuna eşlendi.",
      });
      index += 2;
      continue;
    }

    const hasManualHalf = current.manual.width === "half";
    if (current.width === "half" && !hasManualHalf) {
      current.width = "full";
      current.layout = current.images.length ? "image-split" : "full-width";
      current.reason += " Eşlenecek komşu kısa soru olmadığından otomatik yarım genişlik tam genişliğe çıkarıldı.";
    }

    rows.push({
      questionIds: [current.questionId],
      columns: current.width === "half" ? 2 : 1,
      pageBreakBefore: current.newPage,
      reason: current.width === "half"
        ? "Manuel yarım genişlik tercihi korundu; eş sütun boş bırakıldı."
        : current.reason,
    });
    index++;
  }

  return {
    preference,
    placements,
    rows,
    passageGroups,
    measuredFitGuaranteed: false,
    note: "Bu plan ölçüme dayalı sayfa sığma garantisi vermez; DOM ölçümüyle doğrulanmalıdır.",
  };
}
