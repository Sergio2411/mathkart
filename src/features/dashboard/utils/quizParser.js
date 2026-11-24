export function parseQuizCSV(input) {
  const normalizedInput = input.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalizedInput.split("\n");
  const parsed = [];
  const errors = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const parts = trimmed.split("|").map((p) => p.trim());
    if (parts.length < 6) {
      if (parts.length > 1) {
        errors.push(`Línea ${index + 1}: Faltan columnas.`);
      }
      return;
    }
    const correctStr = parts[5].substring(0, 1);
    const correctIdx = parseInt(correctStr, 10) - 1;
    if (isNaN(correctIdx) || correctIdx < 0 || correctIdx > 3) {
      errors.push(`Línea ${index + 1}: Respuesta inválida.`);
      return;
    }
    parsed.push({
      id: Date.now() + index,
      text: parts[0],
      options: parts.slice(1, 5),
      correctAnswer: correctIdx,
    });
  });

  return {
    questions: parsed,
    error: errors.length > 0 ? errors[0] : "",
  };
}

export function syncQuestionsToCSV(newQuestions) {
  return newQuestions
    .map((q) => `${q.text} | ${q.options.join(" | ")} | ${q.correctAnswer + 1}`)
    .join("\n");
}
