import type { ExportRow } from "@pokemanager/domain";
import PDFDocument from "pdfkit";

export async function buildPdf(rows: ExportRow[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: "A4" });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(18).fillColor("#171D28").text("Minha Coleção Pokémon TCG", { align: "center" });
    doc.moveDown(1.5);

    let currentCollection: string | null = null;

    for (const row of rows) {
      if (row.collectionName !== currentCollection) {
        currentCollection = row.collectionName;

        if (doc.y > doc.page.height - doc.page.margins.bottom - 60) {
          doc.addPage();
        }

        doc.moveDown(0.75);
        doc.fontSize(13).fillColor("#E3350D").text(currentCollection);
        doc.fontSize(10).fillColor("#171D28");
      }

      doc.text(`${row.owned ? "[x]" : "[ ]"}  ${row.code}   ${row.name}`);
    }

    if (rows.length === 0) {
      doc.fontSize(11).fillColor("#5A6577").text("Nenhuma carta encontrada para este filtro.");
    }

    doc.end();
  });
}
