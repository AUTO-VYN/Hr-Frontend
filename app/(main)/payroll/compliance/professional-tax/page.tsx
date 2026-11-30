"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Eselect from "@/components/atoms/Eselect";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";

function showSideAlert(message: string, type: "success" | "error" | "warning" | "info") {
  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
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

export default function ProfessionalTax() {
  const user = useCurrentUser();

  // Master Dropdown States
  const [brLocationData, setBrLocationData] = useState<any[]>([]);
  const [locationData, setLocationData] = useState<any[]>([]);
  const [sectionData, setSectionData] = useState<any[]>([]);
  const [channelData, setChannelData] = useState<any[]>([]);

  // Filter States
  const [dates, setDates] = useState<any>({
    salyear: "2026",
    SalMnth: "10",
    Br_Location: "",
    Section: "",
    Channel: "",
    Location: "",
  });

  // Table & Loading States
  const [tabledata, setTabledata] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Month options
  const monthsArray = useMemo(
    () => [
      { label: "January", value: 1, short: "Jan" },
      { label: "February", value: 2, short: "Feb" },
      { label: "March", value: 3, short: "Mar" },
      { label: "April", value: 4, short: "Apr" },
      { label: "May", value: 5, short: "May" },
      { label: "June", value: 6, short: "Jun" },
      { label: "July", value: 7, short: "Jul" },
      { label: "August", value: 8, short: "Aug" },
      { label: "September", value: 9, short: "Sep" },
      { label: "October", value: 10, short: "Oct" },
      { label: "November", value: 11, short: "Nov" },
      { label: "December", value: 12, short: "Dec" },
    ],
    []
  );

  const monthOptionsForSelect = useMemo(() => {
    return monthsArray.map((m) => ({
      value: String(m.value),
      label: m.label,
    }));
  }, [monthsArray]);

  // Financial Year generator
  const getCurrentFinancialYear = () => {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const financialYearStartMonth = 3;
    if (currentDate.getMonth() < financialYearStartMonth) {
      return currentYear - 1;
    }
    return currentYear;
  };

  const yearoptions = useMemo(() => {
    const currentYear = getCurrentFinancialYear();
    const financialYears = [];
    for (let i = 0; i < 5; i++) {
      const startYear = currentYear - i;
      const endYear = startYear + 1;
      financialYears.push({
        value: `${startYear + 1}`,
        label: `${startYear + 1}`,
      });
    }
    return financialYears;
  }, []);

  // Set default month & year on mount
  useEffect(() => {
    const now = new Date();
    const currentMonthVal = String(now.getMonth() + 1);
    const currentYearVal = String(now.getFullYear());
    setDates((prev: any) => ({
      ...prev,
      salyear: prev.salyear || currentYearVal,
      SalMnth: prev.SalMnth || currentMonthVal,
    }));
  }, []);

  const handleDateChange = (name: string, value: any) => {
    setDates((prevData: any) => ({
      ...prevData,
      [name]: value ?? "",
    }));
  };

  // Fetch Master Data
  const PreData = async () => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/MstData`,
        { branch: user?.branch },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setBrLocationData(response.data?.Br_Location || []);
      setLocationData(response.data?.Locations || []);
      setSectionData(response.data?.Section || []);
      setChannelData(response.data?.Channel || []);
    } catch (err) {
      console.error("Error loading master data:", err);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      PreData();
    }
  }, [user?.Comp_Code]);

  // Transform master items for Eselect
  const makeEselectOptions = (rawList: any[], defaultLabel: string) => {
    const list = (rawList || []).map((item: any) => {
      const value =
        item.value ?? item.code ?? item.ID ?? item.Location_Code ?? item.Section_Code ?? item;
      const label =
        item.label ?? item.name ?? item.Location_Name ?? item.Section_Name ?? item;
      return {
        value: String(value ?? ""),
        label: String(label ?? value ?? ""),
      };
    });
    return [{ value: "", label: defaultLabel }, ...list];
  };

  const clusterOptions = useMemo(
    () => makeEselectOptions(brLocationData, "All clusters"),
    [brLocationData]
  );
  const branchOptions = useMemo(
    () => makeEselectOptions(locationData, "All branches"),
    [locationData]
  );
  const sectionOptions = useMemo(
    () => makeEselectOptions(sectionData, "All sections"),
    [sectionData]
  );
  const channelOptions = useMemo(
    () => makeEselectOptions(channelData, "All channels"),
    [channelData]
  );

  // Fetch Professional Tax Data
  const ShowShiftChangeData = async () => {
    if (!dates?.SalMnth || !dates?.salyear) {
      showSideAlert("Please Select Year and Month ", "error");
      return;
    }
    setIsLoading(true);
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/hrmsreport/getPFdata`,
        {
          Loc_code: user?.branch,
          Month: dates?.SalMnth,
          Year: dates?.salyear,
          Cluster: dates?.Br_Location || null,
          section: dates?.Section || null,
          channel: dates?.Channel || null,
          location: dates?.Location || null,
          Type: 3,
        },
        {
          headers: { compcode: user?.Comp_Code },
        }
      );

      const rows = result?.data?.result || [];
      setTabledata(rows);
      if (rows.length === 0) {
        showSideAlert("No records found for selected period", "info");
      }
    } catch (error) {
      console.error("Error fetching Professional Tax Report:", error);
      showSideAlert("Failed to load Professional Tax records", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Selected period display label
  const selectedPeriodLabel = useMemo(() => {
    const m = monthsArray.find((item) => String(item.value) === String(dates.SalMnth));
    const mName = m ? m.label : "";
    return `${mName} ${dates.salyear || ""}`.trim() || "All Periods";
  }, [dates.SalMnth, dates.salyear, monthsArray]);

  // Exact Columns from Old Code
  const columns = useMemo(
    () => [
      {
        Header: "Month",
        accessor: "SalMnth",
        Cell: ({ value }: any) => {
          const found = monthsArray.find((m) => m.value === Number(value) || String(m.value) === String(value));
          return found?.short || value || "—";
        },
      },
      {
        Header: "Year",
        accessor: "salyear",
        Cell: ({ value }: any) => value || "—",
      },
      {
        Header: "EMPLOYEE CODE",
        accessor: "EMPCODE",
        Cell: ({ value }: any) => (
          <span className="  font-medium text-slate-800 dark:text-slate-300">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "EMPLOYEE NAME",
        accessor: "EmployeeName",
        Cell: ({ value }: any) => (
          <span className="font-normal text-slate-900 dark:text-slate-300 ">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "Location",
        accessor: "Location",
        Cell: ({ value }: any) => (
          <span className="text-slate-700 dark:text-slate-300">
            {value ? String(value).toUpperCase() : "—"}
          </span>
        ),
      },
      {
        Header: "PT_ded",
        accessor: "PROF_TAX",
        Cell: ({ value }: any) => {
          const num = Number(value || 0);
          return (
            <span className={`font-medium ${num > 0 ? "text-indigo-600 dark:text-indigo-400" : "text-slate-300"}`}>
              {num.toLocaleString("en-IN")}
            </span>
          );
        },
      },
      {
        Header: "ArrPt_Ded",
        accessor: "ArrPt_Ded",
        Cell: ({ value }: any) => {
          const num = Number(value || 0);
          return <span className="dark:text-slate-300">{num.toLocaleString("en-IN")}</span>;
        },
      },
      {
        Header: "PT_Base",
        accessor: "Gross",
        Cell: ({ value }: any) => {
          const num = Number(value || 0);
          return <span className="font-medium dark:text-slate-300">{num.toLocaleString("en-IN")}</span>;
        },
      },
      {
        Header: "ArrPT_Base",
        accessor: "ArrPT_Base",
        Cell: ({ value }: any) => {
          const num = Number(value || 0);
          return <span className="dark:text-slate-300">{num.toLocaleString("en-IN")}</span>;
        },
      },
    ],
    [monthsArray]
  );

 

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto min-w-0">
      {/* 1. Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Professional tax report
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Monthly Professional Tax (PT) deductions and base wages per employee.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
        
        </div>
      </div>

      {/* 2. Filters Card Container */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-3.5">
          {/* Month */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Month <span className="text-red-500">*</span>
            </label>
            <Eselect
              title=""
              name="SalMnth"
              option={monthOptionsForSelect}
              initialValue={dates.SalMnth}
              handleInputChange={handleDateChange}
              placeholder="Select month"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>

          {/* Year */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Year <span className="text-red-500">*</span>
            </label>
            <Eselect
              title=""
              name="salyear"
              option={yearoptions}
              initialValue={dates.salyear}
              handleInputChange={handleDateChange}
              placeholder="Select year"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>

          {/* Cluster */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Cluster
            </label>
            <Eselect
              title=""
              name="Br_Location"
              option={clusterOptions}
              initialValue={dates.Br_Location}
              handleInputChange={handleDateChange}
              placeholder="All clusters"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>

          {/* Section */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Section
            </label>
            <Eselect
              title=""
              name="Section"
              option={sectionOptions}
              initialValue={dates.Section}
              handleInputChange={handleDateChange}
              placeholder="All sections"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>

          {/* Channel */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Channel
            </label>
            <Eselect
              title=""
              name="Channel"
              option={channelOptions}
              initialValue={dates.Channel}
              handleInputChange={handleDateChange}
              placeholder="All channels"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>

          {/* Branch */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Branch
            </label>
            <Eselect
              title=""
              name="Location"
              option={branchOptions}
              initialValue={dates.Location}
              handleInputChange={handleDateChange}
              placeholder="All branches"
              className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm font-normal"
            />
          </div>
        </div>

        {/* Filter Action Buttons Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
          <AButton
            variant="primary"
            size="sm"
            onClick={ShowShiftChangeData}
            loading={isLoading}
            className="w-full sm:w-auto !bg-[#4F46E5] hover:!bg-[#4338CA] text-white !rounded-lg !px-6 !h-10 text-md font-semibold shadow-xs transition-colors cursor-pointer"
          >
            Show
          </AButton>

        

          <span className="text-sm font-normal text-slate-500 dark:text-slate-400 sm:ml-1 text-center sm:text-left">
            Showing {selectedPeriodLabel}
          </span>
        </div>
      </div>

      {/* 3. Table Card Container (NO summary cards as requested) */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
        {/* Table Top Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            {tabledata.length} employees
          </div>
        </div>

        {/* Data Table with ServiceTablePagination */}
        {tabledata.length > 0 ? (
          <div className="w-full min-w-0">
            <ServiceTablePagination
              columns={columns}
              data={tabledata}
              check={false}
              showColumnFilters={true}
              showTopSearch={true}
              showExcelExport={true}
              showPageSizeInFooter={true}
              resetFilters={true}
              size="small"
              containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-2.5 [&_th]:!px-3.5 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!tracking-wider [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_tbody]:!relative [&_tbody]:!z-0 [&_td]:!py-2.5 [&_td]:!px-3.5 [&_td]:!text-xs [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80 [&_table]:!min-w-max [&_table]:!w-max"
            />
            {/* Total Footer Row */}
            <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 rounded-b-lg text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span className="text-slate-500 dark:text-slate-400">Total</span>
              <span className="text-indigo-600 dark:text-indigo-400">
                {tabledata.length} employees
              </span>
            </div>
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-md text-slate-400 dark:text-slate-500">
              Select Month & Year, then click &quot;Show&quot; to load Professional Tax records.
            </p>
          </div>
        )}
      </div>

      {/* Global Loading Hashloader */}
      <HashloaderComponent isLoading={isLoading} />
    </div>
  );
}
