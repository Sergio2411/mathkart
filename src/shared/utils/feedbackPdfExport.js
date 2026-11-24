/**
 * feedbackPdfExport.js
 * Descarga todos los comentarios de estudiantes desde Firestore
 * y genera un PDF con jsPDF + jspdf-autotable.
 */

import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "../config/firebase";

const CATEGORY_LABELS = {
  IDEA: "💡 Idea",
  IMPROVE: "🔧 Mejorar",
  REMOVE: "🗑️ Quitar",
  OTHER: "💬 Otro",
};

const RATING_LABELS = {
  1: "😞 1",
  2: "😕 2",
  3: "😐 3",
  4: "🙂 4",
  5: "😍 5",
};

/**
 * Consulta la colección `feedback` y genera un PDF con todos los comentarios.
 * @returns {Promise<void>}
 */
export async function exportAllFeedbackAsPdf() {
  // 1. Cargar jspdf dinámicamente (tree-shaking friendly)
  const { jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  // 2. Traer todos los docs de Firestore ordenados por fecha desc
  const q = query(collection(db, "feedback"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    throw new Error("No hay comentarios registrados aún.");
  }

  const rows = [];
  snapshot.forEach((doc) => {
    const d = doc.data();
    const fecha = d.createdAt?.toDate
      ? d.createdAt.toDate().toLocaleDateString("es-PE", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : d.createdAtLocal
        ? new Date(d.createdAtLocal).toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })
        : "—";

    rows.push([
      fecha,
      d.studentNickname || "Anónimo",
      CATEGORY_LABELS[d.category] || d.category || "—",
      RATING_LABELS[d.rating] || String(d.rating ?? "—"),
      d.comment || "(sin comentario)",
      d.quizTitle || "—",
      d.sessionPin || "—",
    ]);
  });

  // 3. Crear el PDF
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

  // Encabezado
  doc.setFillColor(67, 56, 202); // indigo-700
  doc.rect(0, 0, 297, 18, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("MathKart — Comentarios de Estudiantes", 14, 12);

  const now = new Date().toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Generado: ${now} | Total: ${rows.length} comentarios`, 14, 16.5);

  // Tabla
  autoTable(doc, {
    startY: 22,
    head: [
      [
        "Fecha",
        "Estudiante",
        "Categoría",
        "Rating",
        "Comentario",
        "Examen",
        "PIN",
      ],
    ],
    body: rows,
    styles: {
      fontSize: 8,
      cellPadding: 3,
      overflow: "linebreak",
      valign: "top",
    },
    headStyles: {
      fillColor: [67, 56, 202],
      textColor: 255,
      fontStyle: "bold",
      fontSize: 8.5,
    },
    alternateRowStyles: {
      fillColor: [245, 243, 255],
    },
    columnStyles: {
      0: { cellWidth: 28 }, // Fecha
      1: { cellWidth: 40 }, // Estudiante
      2: { cellWidth: 26 }, // Categoría
      3: { cellWidth: 18 }, // Rating
      4: { cellWidth: "auto" }, // Comentario — toma el resto
      5: { cellWidth: 40 }, // Examen
      6: { cellWidth: 18 }, // PIN
    },
    margin: { left: 14, right: 14 },
    didDrawPage: (data) => {
      // Footer con número de página
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(
        `Página ${data.pageNumber} de ${pageCount}`,
        297 - 14,
        doc.internal.pageSize.height - 8,
        { align: "right" },
      );
    },
  });

  // 4. Descargar
  const fileName = `mathkart_comentarios_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(fileName);
}
