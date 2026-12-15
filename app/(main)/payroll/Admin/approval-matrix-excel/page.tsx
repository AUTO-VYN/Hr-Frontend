"use client";

import React, { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import axios from "axios";
import Swal from "sweetalert2";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import ExcelImportTemplate from "@/components/Templates/ExcelImportTemplate";

function showSideAlert(message: any, type: any) {
  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 5000,
    timerProgressBar: true,
    customClass: {
      container: "side-alert-container",
      popup: `side-alert-${type}`,
      title: "side-alert-title",
      icon: "side-alert-icon",
    },
  });

  Toast.fire({
    icon: type,
    title: message,
  });
}

interface Approver2Props {
  isDialogMode?: boolean;
}

const Approver2 = ({ isDialogMode = false }: Approver2Props) => {
  const user = useCurrentUser();

  const [excelfile, setFile] = useState<File | null>(null);
  const [getcount, setGetcount] = useState(0);
  const [isLoadingonpage, setisLoadingonpage] = useState(false);
  const [tabledata, setTabledata] = useState<any[]>([]);
  const [erroredData, setErroredData] = useState<any[]>([]);
  const [correctData, setCorrectData] = useState<any[]>([]);
  const [hasImported, setHasImported] = useState(false);
  const [activeStatusTab, setActiveStatusTab] = useState<
    "IMPORTED" | "NON_IMPORTED"
  >("NON_IMPORTED");

  const getRowCount = (file: File, callback: (count: number) => void) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (!result) return;
      const data = new Uint8Array(result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: "array" });

      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      callback(json.length);
    };

    reader.readAsArrayBuffer(file);
  };

  const showdata = async () => {
    try {
      window.location.href = `${process.env.NEXT_PUBLIC_URL}/users/importformatapprovalmatrix?compcode=${user?.Comp_Code}`;
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
    }
  };

  const columns1 = useMemo(
    () => [
      {
        Header: "Import Status",
        accessor: "rejectionReasons",
        Cell: ({ value }: any) => {
          return <span className="text-exit">{value}</span>;
        },
      },
      { Header: "module code", accessor: "module_code" },
      { Header: "empcode", accessor: "empcode" },
      { Header: "approver1 A", accessor: "approver1_A" },
      { Header: "approver1 B", accessor: "approver1_B" },
      { Header: "approver2 A", accessor: "approver2_A" },
      { Header: "approver2 B", accessor: "approver2_B" },
      { Header: "approver3 A", accessor: "approver3_A" },
      { Header: "approver3 B", accessor: "approver3_B" },
    ],
    []
  );

  const handleFileSelect = (file: File | null) => {
    if (!file) {
      setFile(null);
      setGetcount(0);
      return;
    }
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (extension === "xlsx" || extension === "xls") {
      setFile(file);
      getRowCount(file, setGetcount);
    } else {
      setFile(null);
      setGetcount(0);
      alert("Please select a valid Excel file.");
    }
  };

  const handleButtonClick = async () => {
    if (typeof user?.branch === "string") {
      showSideAlert("Cannot Import Data in MultiLocation", "info");
      return;
    }
    if (!excelfile) {
      showSideAlert("Please select an Excel file first.", "warning");
      return;
    }

    try {
      setTabledata([]);
      setisLoadingonpage(true);
      const formData = new FormData();
      formData.append("excel", excelfile, excelfile.name);
      formData.append("user", user?.name || "");
      formData.append("branch", String(user?.branch ?? ""));

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/excelimportapprovalmatrix`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.status == 200) {
        setTabledata(response.data.ErroredData || []);
        setErroredData(response.data.ErroredData || []);
        setCorrectData(response.data.CorrectData || []);
        setHasImported(true);
        setActiveStatusTab("NON_IMPORTED");
        showSideAlert(response?.data?.Message, "success");
      }
    } catch (error: any) {
      showSideAlert(
        error?.response?.data?.Message || "Error! Invalid Format",
        "error"
      );
      console.error("Error uploading file:", error);
    } finally {
      setisLoadingonpage(false);
    }
  };

  const handleStatusTabChange = (tab: "IMPORTED" | "UPDATED" | "NON_IMPORTED") => {
    if (tab === "IMPORTED") {
      setActiveStatusTab("IMPORTED");
      setTabledata(correctData);
    } else {
      setActiveStatusTab("NON_IMPORTED");
      setTabledata(erroredData);
    }
  };

  return (
    <ExcelImportTemplate
      title="Approval Matrix Excel Import"
      subtitle="Upload approval matrix Excel sheet, validate records, and review imported or rejected rows."
      onDownloadSample={showdata}
      showBack={!isDialogMode}
      onBack={() => window.history.back()}
      file={excelfile}
      onFileSelect={handleFileSelect}
      accept=".xlsx, .xls"
      onImport={handleButtonClick}
      isImporting={isLoadingonpage}
      isLoading={isLoadingonpage}
      totalRows={getcount}
      showStatusCards={hasImported}
      importedCount={correctData.length}
      nonImportedCount={erroredData.length}
      activeStatusTab={activeStatusTab}
      onStatusTabChange={handleStatusTabChange}
      columnsList={columns1.map((c) => c.Header)}
      columnsCardFooterText="After import, imported and rejected rows appear here with the reason for each rejection."
      columns={hasImported ? columns1 : undefined}
      data={hasImported ? tabledata : undefined}
      tableProps={{
        excelFileName: "Approval_Matrix_Excel_Import",
      }}
    />
  );
};

export default Approver2;

