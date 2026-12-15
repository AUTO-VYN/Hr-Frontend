"use client";

import React, { ChangeEvent, useEffect, useRef, useState } from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import axios from "axios";
import Swal from "sweetalert2";
import AButton from "@/components/atoms/Button";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import type { MiscMasterField } from "../MasterList";

type ImportField = {
  key: string;
  header: string;
  label?: string;
  type?: MiscMasterField["type"];
  required?: boolean;
  options?: { label: string; value: string }[];
};

type MiscellaneousMasterImportProps = {
  miscType: number;
  masterName: string;
  fields: MiscMasterField[];
  onImported: () => Promise<void>;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMPORT_ROWS = 500;
const EXCEL_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

const cellValueToImportValue = (value: ExcelJS.CellValue) => {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value.trim() || null;
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "object" && "formula" in value) {
    throw new Error(
      "Formula cells are not allowed; paste their values instead."
    );
  }
  if (typeof value === "object" && "richText" in value) {
    const text = value.richText.map((item) => item.text).join("").trim();
    return text || null;
  }
  if (
    typeof value === "object" &&
    "text" in value &&
    typeof value.text === "string"
  ) {
    return value.text.trim() || null;
  }
  throw new Error("Unsupported Excel cell value.");
};

const MiscellaneousMasterImport = ({
  miscType,
  masterName,
  fields: schemaFields,
  onImported,
}: MiscellaneousMasterImportProps) => {
  const user: any = useCurrentUser();
  const [file, setFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fields: ImportField[] = schemaFields.map((field) => ({
    ...field,
    header: `${field.label}${field.required ? " *" : ""}`,
  }));
  const isMultiLocation =
    Array.isArray(user?.branch) && user.branch.length > 1;

  useEffect(() => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [miscType]);

  const downloadSample = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Import");
      const dropdownFields = fields.filter((field) => field.options?.length);
      const dropdownWorksheet = dropdownFields.length
        ? workbook.addWorksheet("Dropdown Options")
        : null;
      const dropdownRanges = new Map<string, string>();

      dropdownFields.forEach((field, fieldIndex) => {
        const labelColumn = fieldIndex * 2 + 1;
        const codeColumn = labelColumn + 1;
        const labelHeader = dropdownWorksheet!.getCell(1, labelColumn);
        const codeHeader = dropdownWorksheet!.getCell(1, codeColumn);
        labelHeader.value = `${field.label || field.header} - Label`;
        codeHeader.value = `${field.label || field.header} - Code`;
        labelHeader.font = codeHeader.font = {
          bold: true,
          color: { argb: "FFFFFFFF" },
        };
        labelHeader.fill = codeHeader.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF1D4ED8" },
        };
        dropdownWorksheet!.getColumn(labelColumn).width = 34;
        dropdownWorksheet!.getColumn(codeColumn).width = 20;

        field.options?.forEach((option, optionIndex) => {
          dropdownWorksheet!.getCell(optionIndex + 2, labelColumn).value =
            String(option.label ?? "");
          dropdownWorksheet!.getCell(optionIndex + 2, codeColumn).value =
            String(option.value ?? "");
        });

        const codeColumnLetter = dropdownWorksheet!
          .getCell(1, codeColumn)
          .address.replace(/\d/g, "");
        const optionCount = field.options?.length || 0;
        dropdownRanges.set(
          field.key,
          `'Dropdown Options'!$${codeColumnLetter}$2:$${codeColumnLetter}$${
            optionCount + 1
          }`
        );
      });

      if (dropdownWorksheet) {
        dropdownWorksheet.views = [{ state: "frozen", ySplit: 1 }];
      }

      worksheet.columns = fields.map((field) => ({
        header: field.header,
        key: field.key,
        width: Math.max(field.header.length + 4, 22),
        style:
          field.type === "date"
            ? { numFmt: "dd/mm/yyyy" }
            : ["Misc_HOD", "MISC_NUM2", "Server_Id"].includes(field.key)
            ? undefined
            : { numFmt: "@" },
      }));
      worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      worksheet.getRow(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF1D4ED8" },
      };
      worksheet.views = [{ state: "frozen", ySplit: 1 }];
      fields.forEach((field, index) => {
        const formula = dropdownRanges.get(field.key);
        if (formula) {
          for (let row = 2; row <= MAX_IMPORT_ROWS + 1; row += 1) {
            worksheet.getCell(row, index + 1).dataValidation = {
              type: "list",
              allowBlank: !field.required,
              formulae: [formula],
              showErrorMessage: false,
            };
          }
        }
      });
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer], { type: EXCEL_MIME_TYPE }),
        `${masterName.replace(/[^a-z0-9]+/gi, "_")}_Sample.xlsx`
      );
    } catch (error) {
      await Swal.fire(
        "Download failed",
        error instanceof Error
          ? error.message
          : "Unable to create the Excel sample.",
        "error"
      );
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] || null;
    if (!selectedFile) {
      setFile(null);
      return;
    }
    if (!selectedFile.name.toLowerCase().endsWith(".xlsx")) {
      setFile(null);
      event.target.value = "";
      void Swal.fire(
        "Invalid file",
        "Please select an .xlsx Excel file.",
        "warning"
      );
      return;
    }
    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      event.target.value = "";
      void Swal.fire(
        "File too large",
        "Excel file size must be 5 MB or less.",
        "warning"
      );
      return;
    }
    setFile(selectedFile);
  };

  const parseWorkbook = async () => {
    if (!file) throw new Error("Please choose an Excel file first.");
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const worksheet = workbook.worksheets[0];
    if (!worksheet)
      throw new Error("The Excel file does not contain a worksheet.");

    const headerRow = worksheet.getRow(1);
    const expectedHeaders = fields.map((field) =>
      field.header.toLowerCase().trim()
    );
    const headerCount = Math.max(headerRow.cellCount, fields.length);
    const actualHeaders = Array.from({ length: headerCount }, (_, index) =>
      String(headerRow.getCell(index + 1).value ?? "")
        .toLowerCase()
        .trim()
    );
    if (
      actualHeaders.length !== expectedHeaders.length ||
      actualHeaders.some((header, index) => header !== expectedHeaders[index])
    ) {
      throw new Error(
        `Excel columns do not match the ${masterName} sample. Download a fresh sample and use its headers in the same order.`
      );
    }

    const rows: Record<string, string | number | boolean | null>[] = [];
    const rowErrors: string[] = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      try {
        const rowData: Record<string, string | number | boolean | null> = {};
        fields.forEach((field, index) => {
          rowData[field.key] = cellValueToImportValue(
            row.getCell(index + 1).value
          );
        });
        for (
          let column = fields.length + 1;
          column <= row.cellCount;
          column += 1
        ) {
          if (cellValueToImportValue(row.getCell(column).value) !== null) {
            throw new Error(
              "Unexpected data found beyond the sample columns."
            );
          }
        }
        if (Object.values(rowData).every((value) => value === null)) return;
        fields.forEach((field) => {
          const value = rowData[field.key];
          if (!field.options?.length || value === null) return;

          const enteredValue = String(value).trim();
          const normalizedValue = enteredValue.toLowerCase();
          const codeOption = field.options.find(
            (option) =>
              String(option.value ?? "").trim().toLowerCase() ===
              normalizedValue
          );
          if (codeOption) {
            rowData[field.key] = String(codeOption.value ?? "");
            return;
          }

          const matchingLabels = field.options.filter(
            (option) =>
              String(option.label ?? "").trim().toLowerCase() ===
              normalizedValue
          );
          const matchingCodes = [
            ...new Set(
              matchingLabels.map((option) => String(option.value ?? ""))
            ),
          ];
          if (matchingCodes.length === 1) {
            rowData[field.key] = matchingCodes[0];
            return;
          }
          if (matchingCodes.length > 1) {
            throw new Error(
              `${field.header}: "${enteredValue}" matches multiple options. Enter its code instead.`
            );
          }
          throw new Error(
            `${field.header}: "${enteredValue}" is not a valid code or label from the Dropdown Options sheet.`
          );
        });
        const missingRequired = fields.find(
          (field) => field.required && !String(rowData[field.key] ?? "").trim()
        );
        if (missingRequired) {
          rowErrors.push(
            `Row ${rowNumber}: ${missingRequired.header} is required.`
          );
          return;
        }
        rowData.__excelRow = rowNumber;
        rows.push(rowData);
      } catch (error) {
        rowErrors.push(
          `Row ${rowNumber}: ${
            error instanceof Error ? error.message : "Invalid cell value."
          }`
        );
      }
    });

    if (rowErrors.length) {
      throw new Error(rowErrors.slice(0, 10).join("\n"));
    }
    if (!rows.length)
      throw new Error("No data rows were found in the Excel file.");
    if (rows.length > MAX_IMPORT_ROWS) {
      throw new Error(
        `You can import up to ${MAX_IMPORT_ROWS} rows at a time.`
      );
    }
    return rows;
  };

  const handleImport = async () => {
    setIsImporting(true);
    try {
      const rows = await parseWorkbook();
      const confirmation = await Swal.fire({
        icon: "question",
        title: "Confirm Import",
        text: `${rows.length} row(s) will be added to ${masterName} (Misc_Type ${miscType}). Existing records will not be updated.`,
        showCancelButton: true,
        confirmButtonText: "Import",
        cancelButtonText: "Cancel",
      });
      if (!confirmation.isConfirmed) return;
      if (isMultiLocation) {
        await Swal.fire(
          "Multi Location",
          "Switch to Single Location mode before importing master data.",
          "warning"
        );
        return;
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Master/importMiscMasters`,
        {
          miscType,
          fieldKeys: fields.map((field) => field.key),
          locCode: Array.isArray(user?.branch)
            ? user.branch[0]
            : user?.branch,
          rows,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "The server did not confirm the import."
        );
      }

      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      try {
        await onImported();
      } catch {
        await Swal.fire(
          "Import completed",
          `${response.data.imported} row were saved, but the master list could not be refreshed. Please refresh the page.`,
          "warning"
        );
        return;
      }
      await Swal.fire(
        "Import complete",
        `${response.data.imported} row(s) added to ${masterName}.`,
        "success"
      );
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Unable to import the Excel file.";
      await Swal.fire({
        icon: "error",
        title: "Import failed",
        text: message,
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="mt-4 overflow-hidden rounded-2xl bg-slate-50 dark:bg-slate-800/50 shadow-md">
      {/* Header strip */}
      <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 px-4 py-3 shadow-xs">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-lg">
          📥
        </div>
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-white flex flex-wrap items-center gap-1.5">
          <span>Excel Import</span>
          <span className="text-slate-400">—</span>
          <span className="text-indigo-600 dark:text-indigo-400">
            {masterName}
          </span>
          <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
            Misc_Type: {miscType}
          </span>
        </h3>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div>
          <label
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
            htmlFor="misc-master-import-file"
          >
            Select completed sample file
          </label>
          <input
            ref={fileInputRef}
            id="misc-master-import-file"
            type="file"
            accept=".xlsx"
            onChange={handleFileChange}
            disabled={isImporting}
            className="block w-full cursor-pointer rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <AButton
            type="button"
            variant="default"
            onClick={downloadSample}
            disabled={isImporting}
            className="h-10 rounded-lg px-4 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
          >
            ⬇ Download Sample
          </AButton>
          <AButton
            type="button"
            variant="default"
            onClick={handleImport}
            disabled={!file || isImporting || isMultiLocation}
            className="h-10 rounded-lg px-4 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
          >
            {isImporting ? "Importing..." : "⬆ Import"}
          </AButton>
        </div>

        <p className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="shrink-0">ℹ️</span>
          <span>
            Only this master type is imported. Maximum {MAX_IMPORT_ROWS} rows
            and 5 MB per file.
            {isMultiLocation
              ? " Switch to Single Location mode to import."
              : ""}
          </span>
        </p>

        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          {fields.some((field) => field.options?.length)
            ? "Enter a dropdown code or its label in the Import sheet; labels and codes are listed in the Dropdown Options sheet. "
            : "This master currently has no configured dropdown options. "}
          Developer note: when adding a hard-coded dropdown, set its field&apos;s
          optionsKey in MasterList.tsx and add the options to optionsByKey in
          the master page so they appear here and are validated.
        </p>
      </div>
    </div>
  );
};

export default MiscellaneousMasterImport;

