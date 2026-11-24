import React from "react";
import { CheckCircle2 } from "lucide-react";
import MathRenderer from "../../../../shared/components/MathRenderer";
import { cn } from "../../../../shared/utils/tailwind";

export default function FinishedSolutionsTab({ quizData }) {
  return (
    <div className="space-y-4">
      {quizData?.map((q, qIdx) => (
        <div
          key={qIdx}
          className="bg-gray-800 p-6 rounded-2xl border border-gray-700"
        >
          <div className="text-xs text-purple-400 font-black mb-2 uppercase tracking-widest">
            Pregunta {qIdx + 1}
          </div>
          <MathRenderer
            as="h3"
            className="text-xl font-bold mb-4"
            content={q.text}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {q.options.map((opt, oIdx) => (
              <div
                key={oIdx}
                className={cn(
                  "p-3 rounded-xl border flex items-center justify-between",
                  oIdx === q.correctAnswer
                    ? "bg-green-500/20 border-green-500 text-green-300"
                    : "bg-gray-900 border-gray-700 text-gray-400",
                )}
              >
                <MathRenderer as="span" className="font-bold" content={opt} />
                {oIdx === q.correctAnswer && <CheckCircle2 size={18} />}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
