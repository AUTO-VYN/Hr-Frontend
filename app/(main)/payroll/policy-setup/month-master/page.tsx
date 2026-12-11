"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Swal from "sweetalert2";

import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import { useCurrentUser } from "@/app/hooks/use-current-user";

type MiscMaster = {
  MISC_NAME: string;
  MISC_ABBR: string;
  MISC_DTL1: string;
  MISC_DTL2: string;
};

export default function MonthMaster({ isDialogMode }: { isDialogMode?: boolean }) {
  const router = useRouter();
  const user = useCurrentUser();

  const [isEditMode, setIsEditMode] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MiscMaster | null>(null);
  const [data, setData] = useState<MiscMaster[]>([]);
  const [loading, setLoading] = useState(false);

  const columns = useMemo(
    () => [
      { Header: "Month", accessor: "MISC_NAME" },
      { Header: "Year", accessor: "MISC_ABBR" },
      { Header: "Starting Date", accessor: "MISC_DTL1" },
      { Header: "Ending Date", accessor: "MISC_DTL2" },
    ],
    []
  );

  const monthOptions = [
    { label: "Jan", value: "01" },
    { label: "Feb", value: "02" },
    { label: "Mar", value: "03" },
    { label: "Apr", value: "04" },
    { label: "May", value: "05" },
    { label: "Jun", value: "06" },
    { label: "Jul", value: "07" },
    { label: "Aug", value: "08" },
    { label: "Sep", value: "09" },
    { label: "Oct", value: "10" },
    { label: "Nov", value: "11" },
    { label: "Dec", value: "12" },
  ];

  const yearOptions = [
    { label: "2024", value: "2024" },
    { label: "2025", value: "2025" },
    { label: "2026", value: "2026" },
    { label: "2027", value: "2027" },
    { label: "2028", value: "2028" },
  ];

  const [formData, setFormData] = useState({
    MONTHNAME: "",
    YEAR: "2026",
    STARTINGDATE: "",
    ENDINGDATE: "",
  });

  const showAlert = (
    icon: "success" | "error" | "warning" | "info",
    title: string,
    text: string
  ) => {
    return Swal.fire({
      icon,
      title,
      text,
      confirmButtonText: "OK",
      confirmButtonColor: "#4338CA",
    });
  };

  const handleClear = () => {
    setFormData({
      MONTHNAME: "",
      YEAR: "2026",
      STARTINGDATE: "",
      ENDINGDATE: "",
    });
    setIsEditMode(false);
    setEditingRecord(null);
  };

  const normalizeDateForPicker = (value: any) => {
    if (!value) return "";
    const dateValue = String(value).trim();

    if (/^\d{4}-\d{2}-\d{2}/.test(dateValue)) {
      return dateValue.substring(0, 10);
    }
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateValue)) {
      const [day, month, year] = dateValue.split("/");
      return `${year}-${month}-${day}`;
    }
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateValue)) {
      const [day, month, year] = dateValue.split("-");
      return `${year}-${month}-${day}`;
    }

    const parsedDate = new Date(dateValue);
    if (!isNaN(parsedDate.getTime())) {
      const year = parsedDate.getFullYear();
      const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
      const day = String(parsedDate.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    return dateValue;
  };

  const handleRowDoubleClick = (row: MiscMaster) => {
    if (!row) return;

    const monthRecord = String(row.MISC_NAME || "").trim();
    const yearRecord = String(row.MISC_ABBR || "").trim();

    const monthOption = monthOptions.find((item) => {
      const label = String(item.label).trim().toLowerCase();
      const value = String(item.value).trim().toLowerCase();
      return (
        label === monthRecord.toLowerCase() ||
        value === monthRecord.toLowerCase()
      );
    });

    let monthValue = monthOption?.value || "";
    if (!monthValue) {
      const fullMonthNames = [
        "jan",
        "feb",
        "mar",
        "apr",
        "may",
        "jun",
        "jul",
        "aug",
        "sep",
        "oct",
        "nov",
        "dec",
      ];
      const index = fullMonthNames.indexOf(monthRecord.toLowerCase());
      if (index !== -1) {
        monthValue = String(index + 1).padStart(2, "0");
      }
    }

    setFormData({
      MONTHNAME: monthValue,
      YEAR: yearRecord,
      STARTINGDATE: normalizeDateForPicker(row.MISC_DTL1),
      ENDINGDATE: normalizeDateForPicker(row.MISC_DTL2),
    });

    setEditingRecord(row);
    setIsEditMode(true);
  };

  const checkExistingMonthYear = (monthValue: string, yearValue: string) => {
    if (!monthValue || !yearValue || !data?.length) return null;

    const selectedMonthValue = String(monthValue).trim().toLowerCase();
    const selectedYear = String(yearValue).trim().toLowerCase();

    const selectedMonthOption = monthOptions.find(
      (item) => String(item.value).trim() === String(monthValue).trim()
    );
    const selectedMonthLabel = String(selectedMonthOption?.label || "")
      .trim()
      .toLowerCase();
    const selectedMonthNumber = String(Number(monthValue));

    const existingRecord = data.find((item) => {
      const recordMonth = String(item.MISC_NAME ?? "").trim().toLowerCase();
      const recordYear = String(item.MISC_ABBR ?? "").trim().toLowerCase();

      const monthMatched =
        recordMonth === selectedMonthValue ||
        recordMonth === selectedMonthLabel ||
        recordMonth === selectedMonthNumber ||
        recordMonth === `0${selectedMonthNumber}`;

      const yearMatched = recordYear === selectedYear;
      return monthMatched && yearMatched;
    });

    return existingRecord || null;
  };

  const validateDateRange = () => {
    if (!formData.STARTINGDATE || !formData.ENDINGDATE) return true;

    const startDate = new Date(`${formData.STARTINGDATE}T00:00:00`);
    const endDate = new Date(`${formData.ENDINGDATE}T00:00:00`);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return true;

    if (endDate < startDate) {
      showAlert(
        "warning",
        "Invalid Date Range",
        "Ending Date cannot be before Starting Date"
      );
      return false;
    }

    const differenceInTime = endDate.getTime() - startDate.getTime();
    const differenceInDays =
      Math.floor(differenceInTime / (1000 * 60 * 60 * 24)) + 1;

    if (differenceInDays > 31) {
      showAlert(
        "warning",
        "Invalid Date Range",
        "Starting Date and Ending Date range cannot be more than 31 days."
      );
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (user?.branch?.toString().includes(",")) {
      await showAlert(
        "warning",
        "Not Allowed",
        "Multi branch not allowed to save entry"
      );
      return;
    }

    if (!formData.MONTHNAME) {
      await showAlert("warning", "Month Required", "Please select Month Name");
      return;
    }
    if (!formData.YEAR) {
      await showAlert("warning", "Year Required", "Please select Year");
      return;
    }
    if (!formData.STARTINGDATE) {
      await showAlert(
        "warning",
        "Starting Date Required",
        "Please select Starting Date"
      );
      return;
    }
    if (!formData.ENDINGDATE) {
      await showAlert(
        "warning",
        "Ending Date Required",
        "Please select Ending Date"
      );
      return;
    }

    if (!validateDateRange()) return;

    const duplicateRecord = checkExistingMonthYear(
      formData.MONTHNAME,
      formData.YEAR
    );
    if (duplicateRecord) {
      const selectedMonth = monthOptions.find(
        (item) => item.value === formData.MONTHNAME
      );
      const monthLabel = selectedMonth?.label || formData.MONTHNAME;
      await showAlert(
        "warning",
        "Already Exists",
        `${monthLabel} ${formData.YEAR} already exists in Month Master`
      );
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DefaultMaster/saveMiscMaster`,
        {
          MONTHNAME: formData.MONTHNAME,
          YEAR: formData.YEAR,
          STARTINGDATE: formData.STARTINGDATE,
          ENDINGDATE: formData.ENDINGDATE,
        },
        { headers: { compcode: user?.Comp_Code } }
      );

      if (response.data?.success) {
        await fetchMiscMaster();
        setFormData({
          MONTHNAME: "",
          YEAR: "2026",
          STARTINGDATE: "",
          ENDINGDATE: "",
        });
        await showAlert(
          "success",
          "Saved Successfully",
          "Month saved successfully"
        );
        return;
      }

      await showAlert(
        "error",
        "Save Failed",
        response.data?.message || "Unable to save Month Master"
      );
    } catch (error: any) {
      console.error("SAVE MONTH ERROR:", error?.response?.data || error);
      if (error?.response?.status === 409) {
        await showAlert(
          "warning",
          "Already Exists",
          error?.response?.data?.message || "This Month and Year already exists"
        );
        return;
      }
      await showAlert(
        "error",
        "Save Failed",
        error?.response?.data?.message || "Unable to save Month Master"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingRecord) return;

    if (!formData.MONTHNAME) {
      await showAlert("warning", "Month Required", "Please select Month Name");
      return;
    }
    if (!formData.YEAR) {
      await showAlert("warning", "Year Required", "Please select Year");
      return;
    }
    if (!formData.STARTINGDATE) {
      await showAlert(
        "warning",
        "Starting Date Required",
        "Please select Starting Date"
      );
      return;
    }
    if (!formData.ENDINGDATE) {
      await showAlert(
        "warning",
        "Ending Date Required",
        "Please select Ending Date"
      );
      return;
    }

    if (!validateDateRange()) return;

    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DefaultMaster/updateMiscMaster`,
        {
          MISC_NAME: editingRecord.MISC_NAME,
          MISC_ABBR: editingRecord.MISC_ABBR,
          MONTHNAME: formData.MONTHNAME,
          YEAR: formData.YEAR,
          STARTINGDATE: formData.STARTINGDATE,
          ENDINGDATE: formData.ENDINGDATE,
        },
        { headers: { compcode: user?.Comp_Code } }
      );

      if (response.data?.success) {
        await fetchMiscMaster();
        setFormData({
          MONTHNAME: "",
          YEAR: "2026",
          STARTINGDATE: "",
          ENDINGDATE: "",
        });
        setEditingRecord(null);
        setIsEditMode(false);
        await showAlert(
          "success",
          "Updated Successfully",
          "Month Master updated successfully"
        );
      } else {
        await showAlert(
          "error",
          "Update Failed",
          response.data?.message || "Unable to update Month Master"
        );
      }
    } catch (error: any) {
      console.error("UPDATE MONTH ERROR:", error?.response?.data || error);
      await showAlert(
        "error",
        "Update Failed",
        error?.response?.data?.message || "Unable to update Month Master"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const fetchMiscMaster = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DefaultMaster/getMiscMaster`,
        {},
        { headers: { compcode: user?.Comp_Code } }
      );

      if (response.data?.success) {
        const apiData = response.data.data || [];
        const monthMap: Record<string, number> = {
          jan: 1,
          january: 1,
          feb: 2,
          february: 2,
          mar: 3,
          march: 3,
          apr: 4,
          april: 4,
          may: 5,
          jun: 6,
          june: 6,
          jul: 7,
          july: 7,
          aug: 8,
          august: 8,
          sep: 9,
          september: 9,
          oct: 10,
          october: 10,
          nov: 11,
          november: 11,
          dec: 12,
          december: 12,
        };

        const sortedData = [...apiData].sort((a, b) => {
          const yearA = Number(a.MISC_ABBR);
          const yearB = Number(b.MISC_ABBR);
          if (yearA !== yearB) return yearB - yearA;

          const monthNameA = String(a.MISC_NAME || "").trim().toLowerCase();
          const monthNameB = String(b.MISC_NAME || "").trim().toLowerCase();
          const monthA = monthMap[monthNameA] || Number(monthNameA) || 0;
          const monthB = monthMap[monthNameB] || Number(monthNameB) || 0;
          return monthA - monthB;
        });

        setData(sortedData);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error("GET MISC MASTER ERROR:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      fetchMiscMaster();
    }
  }, [user?.Comp_Code]);

  useEffect(() => {
    if (!formData.MONTHNAME || !formData.YEAR) return;
    if (isEditMode) return;

    const existingRecord = checkExistingMonthYear(
      formData.MONTHNAME,
      formData.YEAR
    );

    if (existingRecord) {
      const startingDate = normalizeDateForPicker(existingRecord.MISC_DTL1);
      const endingDate = normalizeDateForPicker(existingRecord.MISC_DTL2);

      setFormData((prev) => {
        if (
          prev.STARTINGDATE === startingDate &&
          prev.ENDINGDATE === endingDate
        ) {
          return prev;
        }
        return {
          ...prev,
          STARTINGDATE: startingDate,
          ENDINGDATE: endingDate,
        };
      });
      return;
    }

    const month = Number(formData.MONTHNAME);
    const year = Number(formData.YEAR);
    if (!month || month < 1 || month > 12 || !year) return;

    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    const formatDate = (date: Date) => {
      const day = String(date.getDate()).padStart(2, "0");
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const y = date.getFullYear();
      return `${y}-${m}-${day}`;
    };

    const startingDate = formatDate(firstDay);
    const endingDate = formatDate(lastDay);

    setFormData((prev) => {
      if (
        prev.STARTINGDATE === startingDate &&
        prev.ENDINGDATE === endingDate
      ) {
        return prev;
      }
      return {
        ...prev,
        STARTINGDATE: startingDate,
        ENDINGDATE: endingDate,
      };
    });
  }, [formData.MONTHNAME, formData.YEAR, data, isEditMode]);

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0B1220] p-4 md:p-6">
      {loading && <HashloaderComponent />}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Payroll month master
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            The attendance cycle for each payroll month — e.g. 26th to 25th.
          </p>
        </div>
        {!isDialogMode && (
          <div className="flex items-center gap-3">
            <AButton
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              ← Back
            </AButton>
          </div>
        )}
      </div>

      {/* Form Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          {isEditMode ? "Edit payroll month" : "Add a payroll month"}
        </h2>

        <div className="flex flex-col lg:flex-row lg:items-end gap-3">
          <div className="flex-1 min-w-0">
            <Eselect
              title="Month"
              redlabel="*"
              name="MONTHNAME"
              option={monthOptions}
              initialValue={formData.MONTHNAME}
              handleInputChange={handleInputChange}
              className="!h-12 rounded-lg "
            />
          </div>
          <div className="flex-1 min-w-0">
            <Eselect
              title="Year"
              redlabel="*"
              name="YEAR"
              option={yearOptions}
              initialValue={formData.YEAR}
              handleInputChange={handleInputChange}
              className="!h-12 rounded-lg "
            />
          </div>
          <div className="flex-1 min-w-0">
            <Einput
              title="Starting date"
              redlabel="*"
              type="date"
              name="STARTINGDATE"
              value={formData.STARTINGDATE}
              handleInputChange={handleInputChange}
              className="!h-12 rounded-lg "
            />
          </div>
          <div className="flex-1 min-w-0">
            <Einput
              title="Ending date"
              redlabel="*"
              type="date"
              name="ENDINGDATE"
              value={formData.ENDINGDATE}
              handleInputChange={handleInputChange}
              className="!h-12 rounded-lg "
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <AButton type="button" variant="outline" size="lg" onClick={handleClear}>
              Clear
            </AButton>
            <AButton
              type="button"
              variant="primary"
              size="lg"
              onClick={isEditMode ? handleUpdate : handleSave}
              disabled={loading}
            >
              {loading
                ? isEditMode
                  ? "Updating..."
                  : "Saving..."
                : isEditMode
                ? "Update"
                : "Save"}
            </AButton>
          </div>
        </div>

        <p className="text-sm text-slate-600 mt-3">
          Starting and ending dates set the attendance cycle used for this payroll month.
        </p>
      </div>

      {/* Table Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Month master · {data.length} months
          </span>
        </div>

        <ServiceTablePagination
          columns={columns}
          data={data || []}
          onRowDoubleClick={handleRowDoubleClick}
          filterPosition="FilterData"
          numericFilterColumns={[]}
        />
      </div>
    </div>
  );
}

