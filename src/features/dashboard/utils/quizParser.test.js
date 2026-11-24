import { describe, it, expect } from "vitest";
import { parseQuizCSV, syncQuestionsToCSV } from "./quizParser";

describe("quizParser", () => {
  it("parses valid pipe-delimited lines into questions", () => {
    const csv = [
      "¿Cuánto es 2+2? | 3 | 4 | 5 | 6 | 2",
      "¿Cuánto es 3*3? | 6 | 9 | 12 | 15 | 2",
    ].join("\n");

    const { questions, error } = parseQuizCSV(csv);
    expect(error).toBe("");
    expect(questions).toHaveLength(2);
    expect(questions[0]).toMatchObject({
      text: "¿Cuánto es 2+2?",
      options: ["3", "4", "5", "6"],
      correctAnswer: 1,
    });
  });

  it("handles CRLF line endings and blank lines", () => {
    const csv = "\r\n2+2? | 1 | 4 | 3 | 5 | 2\r\n\r\n";
    const { questions, error } = parseQuizCSV(csv);
    expect(error).toBe("");
    expect(questions).toHaveLength(1);
    expect(questions[0].correctAnswer).toBe(1);
  });

  it("reports missing columns when a line has between 2 and 5 columns", () => {
    const { questions, error } = parseQuizCSV("Pregunta | A | B");
    expect(questions).toHaveLength(0);
    expect(error).toContain("Línea 1: Faltan columnas.");
  });

  it("reports invalid answer index outside 1..4", () => {
    const { questions, error } = parseQuizCSV("P | A | B | C | D | 5");
    expect(questions).toHaveLength(0);
    expect(error).toContain("Línea 1: Respuesta inválida.");
  });

  it("round-trips questions back to CSV format", () => {
    const questions = [
      { text: "1+1", options: ["1", "2", "3", "4"], correctAnswer: 1 },
    ];
    const csv = syncQuestionsToCSV(questions);
    expect(csv).toBe("1+1 | 1 | 2 | 3 | 4 | 2");
  });
});
