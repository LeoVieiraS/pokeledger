import type { ExportScope } from "@pokemanager/domain";
import { NotFoundError } from "@pokemanager/domain";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { useCases } from "@/lib/composition-root";
import { buildCsv } from "@/lib/export/csv";
import { buildMyp } from "@/lib/export/myp";
import { buildPdf } from "@/lib/export/pdf";

type ExportFormat = "csv" | "pdf" | "myp";

const VALID_FORMATS: ExportFormat[] = ["csv", "pdf", "myp"];

const VALID_SCOPES: ExportScope[] = ["all", "owned", "missing"];

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session?.user?.id) {
    return new Response("É necessário estar autenticado", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const formatParam = searchParams.get("format") ?? "csv";
  const format: ExportFormat = VALID_FORMATS.includes(formatParam as ExportFormat)
    ? (formatParam as ExportFormat)
    : "csv";
  const setId = searchParams.get("setId") ?? undefined;
  const scopeParam = searchParams.get("scope") ?? "all";
  const scope: ExportScope = VALID_SCOPES.includes(scopeParam as ExportScope)
    ? (scopeParam as ExportScope)
    : "all";

  try {
    const rows = await useCases.exportCollection.execute({ userId: session.user.id, setId, scope });
    const fileNameBase = `colecao-${scope}`;

    if (format === "pdf") {
      const pdfBuffer = await buildPdf(rows);
      return new Response(new Uint8Array(pdfBuffer), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${fileNameBase}.pdf"`,
        },
      });
    }

    if (format === "myp") {
      const myp = buildMyp(rows);
      return new Response(myp, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Content-Disposition": `attachment; filename="${fileNameBase}-myp.txt"`,
        },
      });
    }

    const csv = buildCsv(rows);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileNameBase}.csv"`,
      },
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return new Response(error.message, { status: 404 });
    }

    throw error;
  }
}
