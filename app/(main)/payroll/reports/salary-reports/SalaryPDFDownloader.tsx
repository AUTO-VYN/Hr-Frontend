"use client";

import React, { useState } from "react";
import axios from "axios";
import { CgSpinner } from "react-icons/cg";
import { Download } from "lucide-react";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import Swal from "sweetalert2";

/* ---------------------------------------------------------------------
   AUTO-DETECTION (no hardcoded field names — works across Salary Report,
   Salary Report With Status, and OLD Salary Report, since their column
   names differ: "Employee Code" vs "EMP CODE" vs "Empcode", etc.)
--------------------------------------------------------------------- */
const norm = (s: any) =>
  (s || "").toString().toLowerCase().replace(/[^a-z]/g, "");

const cleanText = (val: any) =>
  String(val ?? "")
    .replace(/[·–—]/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .trim();

const CODE_KEYS = ["empcode", "employeecode", "paycode"];
const NAME_KEYS = ["employeename", "empname"];
const DESIG_KEYS = ["designation"];

// Any field matching these patterns is pulled out into the bold "highlight" row
const HIGHLIGHT_PATTERNS = [
  /net\s*(salary|pay)/i,
  /final_?payment/i,
  /disb\s*pay/i,
  /total[_ ]?deduction/i,
  /total\s*wages/i,
  /^gross$/i,
  /earn\s*gross\s*salary/i,
  /gross[_ ]?earn/i,
];

const classifyKey = (key: string) => {
  const nk = norm(key);
  if (CODE_KEYS.includes(nk)) return "code";
  if (NAME_KEYS.includes(nk)) return "name";
  if (DESIG_KEYS.includes(nk)) return "designation";
  if (HIGHLIGHT_PATTERNS.some((re) => re.test(key))) return "highlight";
  return "grid";
};

interface SalaryPDFDownloaderProps {
  url: string;
  text?: string;
  payload: any;
  className?: string;
  icon?: React.ReactNode;
  onBeforeDownload?: () => boolean;
}

const SalaryPDFDownloader: React.FC<SalaryPDFDownloaderProps> = ({
  url,
  text = "PDF",
  payload,
  className = "",
  icon,
  onBeforeDownload,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const user: any = useCurrentUser();

  // ---- Page constants (Landscape A3-ish, same as attendance PDF) ----
  const PAGE_W = 1190;
  const PAGE_H = 842;
  const MARGIN = 22;
  const PAD = 16;
  const ROW_H = 13;
  const BLOCK_GAP = 12;
  const GRID_FONT_SIZE = 8;
  const GRID_COLUMNS = 4; // label:value pairs per row in the grid

  const drawPageHeader = (
    pdfDoc: PDFDocument,
    fontBold: any,
    fontRegular: any,
    companyName: string,
    reportName: string,
    dateFromStr: string,
    dateToStr: string,
  ) => {
    const page = pdfDoc.addPage([PAGE_W, PAGE_H]);
    let hy = PAGE_H - MARGIN;
    const safeCompanyName = cleanText(companyName);
    const t1w = fontBold.widthOfTextAtSize(safeCompanyName || "", 16);
    page.drawText(safeCompanyName || "", {
      x: PAGE_W / 2 - t1w / 2,
      y: hy,
      size: 16,
      font: fontBold,
    });
    hy -= 18;
    const titleLine = cleanText(
      `${reportName || "Salary Report"}${dateFromStr ? `   From ${dateFromStr} to ${dateToStr}` : ""}`,
    );
    const t2w = fontRegular.widthOfTextAtSize(titleLine, 10);
    page.drawText(titleLine, {
      x: PAGE_W / 2 - t2w / 2,
      y: hy,
      size: 10,
      font: fontRegular,
    });
    return { page, y: hy - 20 };
  };

  // Splits fields into rows of GRID_COLUMNS, each column getting its own x offset
  const buildGridRows = (entries: [string, any][], columnWidth: number) => {
    const rows: { label: string; value: any; x: number }[][] = [];
    for (let i = 0; i < entries.length; i += GRID_COLUMNS) {
      const rowItems = entries
        .slice(i, i + GRID_COLUMNS)
        .map(([label, value], colIdx) => ({
          label,
          value:
            value === undefined || value === null || value === "" ? "-" : value,
          x: colIdx * columnWidth,
        }));
      rows.push(rowItems);
    }
    return rows;
  };

  const handleDownload = async () => {
    if (onBeforeDownload && !onBeforeDownload()) {
      return;
    }

    setIsLoading(true);
    setProgress("Fetching data...");
    try {
      const response = await axios.post(
        url,
        { ...payload, output: "pdf" },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            token: user?.email,
          },
        },
      );

      const { companyName, reportName, rows, dateFrom, dateto } =
        response.data || {};

      if (!rows || !Array.isArray(rows) || rows.length === 0) {
        Swal.fire({
          icon: "info",
          title: "No data found",
          text: "No records found for the selected filters.",
        });
        return;
      }

      const dateFromStr = dateFrom
        ? new Date(dateFrom).toLocaleDateString("en-GB")
        : "";
      const dateToStr = dateto
        ? new Date(dateto).toLocaleDateString("en-GB")
        : "";

      const pdfDoc = await PDFDocument.create();
      const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      const blockWidth = PAGE_W - MARGIN * 2;
      const contentWidth = blockWidth - PAD * 2;
      const columnWidth = contentWidth / GRID_COLUMNS;
      const labelValueOffset = Math.min(columnWidth - 20, 95);

      let page: any;
      let y = 0;

      const newPage = () => {
        const res = drawPageHeader(
          pdfDoc,
          fontBold,
          fontRegular,
          companyName,
          reportName,
          dateFromStr,
          dateToStr,
        );
        page = res.page;
        y = res.y;
      };
      newPage();

      const drawText = (
        t: any,
        x: number,
        yy: number,
        size = GRID_FONT_SIZE,
        bold = false,
        color = rgb(0, 0, 0),
      ) => {
        page.drawText(cleanText(t), {
          x,
          y: yy,
          size,
          font: bold ? fontBold : fontRegular,
          color,
        });
      };

      const drawLine = (x1: number, y1: number, x2: number, y2: number) => {
        page.drawLine({
          start: { x: x1, y: y1 },
          end: { x: x2, y: y2 },
          thickness: 0.7,
          color: rgb(0, 0, 0),
        });
      };

      // Split each row into headline (code/name/designation), grid fields, and highlight fields
      const splitRow = (row: any) => {
        const headline: { code?: string; name?: string; designation?: string } =
          {};
        const gridEntries: [string, any][] = [];
        const highlightEntries: [string, any][] = [];

        Object.entries(row).forEach(([key, value]) => {
          const cls = classifyKey(key);
          if (cls === "code") headline.code = String(value ?? "");
          else if (cls === "name") headline.name = String(value ?? "");
          else if (cls === "designation")
            headline.designation = String(value ?? "");
          else if (cls === "highlight") highlightEntries.push([key, value]);
          else gridEntries.push([key, value]);
        });

        const headlineText = [
          headline.code,
          headline.name,
          headline.designation,
        ]
          .filter(Boolean)
          .join("  |  ");
        return { headlineText, gridEntries, highlightEntries };
      };

      const computeBlockLayout = (row: any) => {
        const { headlineText, gridEntries, highlightEntries } = splitRow(row);
        const gridRows = buildGridRows(gridEntries, columnWidth);

        const height =
          PAD * 2 +
          ROW_H +
          8 + // headline row
          gridRows.length * ROW_H +
          6 + // grid rows
          (highlightEntries.length ? ROW_H + 6 : 0); // highlight row

        return { headlineText, gridRows, highlightEntries, height };
      };

      const drawEmployeeBlock = (
        headlineText: string,
        gridRows: { label: string; value: any; x: number }[][],
        highlightEntries: [string, any][],
      ) => {
        const blockLeft = MARGIN;
        const blockRight = PAGE_W - MARGIN;

        y -= ROW_H + 4;
        const blockTop = y;
        let ly = blockTop - PAD;

        // Headline: Code | Name | Designation
        drawText(headlineText, blockLeft + PAD, ly, 10, true);
        ly -= ROW_H + 4;
        drawLine(blockLeft, ly, blockRight, ly);
        ly -= 10;

        // Grid of label:value pairs, GRID_COLUMNS per row
        gridRows.forEach((rowItems) => {
          rowItems.forEach((item) => {
            const fieldX = blockLeft + PAD + item.x;
            drawText(`${item.label}:`, fieldX, ly, GRID_FONT_SIZE, true);
            drawText(
              String(item.value),
              fieldX + labelValueOffset,
              ly,
              GRID_FONT_SIZE,
              false,
            );
          });
          ly -= ROW_H;
        });
        ly -= 4;

        // Highlighted totals (auto-detected: Gross / Deductions / Net etc.)
        if (highlightEntries.length) {
          drawLine(blockLeft, ly, blockRight, ly);
          ly -= 10;
          const hw = contentWidth / highlightEntries.length;
          highlightEntries.forEach(([label, value], idx) => {
            const fieldX = blockLeft + PAD + idx * hw;
            drawText(`${label}:`, fieldX, ly, 9, true);
            drawText(String(value), fieldX + 85, ly, 9, true);
          });
          ly -= ROW_H;
        }

        const blockBottom = ly + 2;

        page.drawRectangle({
          x: blockLeft,
          y: blockBottom,
          width: blockRight - blockLeft,
          height: blockTop - blockBottom,
          borderColor: rgb(0, 0, 0),
          borderWidth: 1,
        });

        y = blockBottom - BLOCK_GAP;
      };

      const BATCH_SIZE = 15;
      for (let i = 0; i < rows.length; i++) {
        const { headlineText, gridRows, highlightEntries, height } =
          computeBlockLayout(rows[i]);

        if (y - height < MARGIN) {
          newPage();
        }
        drawEmployeeBlock(headlineText, gridRows, highlightEntries);

        if (i % BATCH_SIZE === 0) {
          setProgress(`Building PDF: ${i + 1} / ${rows.length}`);
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }

      setProgress("Saving file...");
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as any], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${(reportName || "Salary_Report").replace(/\s+/g, "_")}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `${reportName || "Salary Report"} downloaded`,
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error: any) {
      console.error("PDF download error:", error);
      Swal.fire({
        icon: "error",
        title: "PDF generation failed",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to generate PDF. Check console for details.",
      });
    } finally {
      setIsLoading(false);
      setProgress("");
    }
  };

  return (
    <button
      type="button"
      onClick={isLoading ? undefined : handleDownload}
      disabled={isLoading}
      className={`inline-flex h-[31px] items-center justify-center gap-1.5 rounded-lg border border-[#dce5f1] bg-white px-3 text-[11px] font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-red-500/10 ${className}`}
    >
      {isLoading ? (
        <CgSpinner className="animate-spin text-red-600" size={13} />
      ) : (
        icon || <Download size={13} />
      )}
      <span>{isLoading ? (progress ? "Building..." : "PDF") : text}</span>
    </button>
  );
};

export default SalaryPDFDownloader;

