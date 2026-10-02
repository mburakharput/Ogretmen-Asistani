export type Classification = {
  codes: string[];
  reason: string;
  evidence: string;
  needsReview: boolean;
};

function review(reason: string): Classification {
  return {
    codes: [],
    reason,
    evidence: "",
    needsReview: true,
  };
}

export function validateClassification(
  value: unknown,
  allowed: string[],
  questionText: string
): Classification {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return review(
      "Modelin yanıtı okunamadı. Bu sorunun kazanımını elle kontrol et."
    );
  }

  const item = value as Record<string, unknown>;

  if (
    !Array.isArray(item.codes) ||
    item.codes.some((code) => typeof code !== "string")
  ) {
    return review(
      "Model kazanım kodlarını uygun biçimde döndürmedi. Elle kontrol gerekli."
    );
  }

  // Aynı kodun tekrar yazılması yeni bir kazanım anlamına gelmez.
  const codes = [
    ...new Set(
      (item.codes as string[]).map((code) => code.trim())
    ),
  ];

  if (codes.length > 3) {
    return review(
      "Model üçten fazla kazanım önerdi. Sorunun ölçtüğü beceriyi elle kontrol et."
    );
  }

  const unknownCodes = codes.filter(
    (code) => !allowed.includes(code)
  );

  if (unknownCodes.length > 0) {
    return review(
      `Model katalogda bulunmayan kod önerdi: ${unknownCodes.join(
        ", "
      )}. Otomatik kazanım atanmadı.`
    );
  }

  const reason =
    typeof item.reason === "string"
      ? item.reason.trim()
      : "";

  const evidence =
    typeof item.evidence === "string"
      ? item.evidence.trim()
      : "";

  if (!reason) {
    return review(
      "Model eşleştirme gerekçesi vermedi. Otomatik kazanım atanmadı."
    );
  }

  if (reason.length > 1000 || evidence.length > 500) {
    return review(
      "Model istenenden uzun bir açıklama üretti. Otomatik kazanım atanmadı."
    );
  }

  const normalize = (text: string) =>
    text
      .normalize("NFC")
      .replace(/\s+/g, " ")
      .trim();

  if (
    codes.length > 0 &&
    (!evidence ||
      !normalize(questionText).includes(normalize(evidence)))
  ) {
    return review(
      "Modelin dayanak olarak verdiği alıntı soru metninde birebir bulunamadı. Otomatik kazanım atanmadı; elle kontrol gerekli."
    );
  }

  return {
    codes,
    reason,
    evidence,
    needsReview:
      item.needsReview !== false || codes.length !== 1,
  };
}