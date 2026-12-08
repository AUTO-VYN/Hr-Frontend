"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { LayoutGrid, RefreshCw, Table as TableIcon } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import CardView, { StatCard } from "@/components/Templates/card";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import { useFormData } from "../Context/FormDataContext";

function showSideAlert(
  message: string,
  type: "success" | "warning" | "error" | "info"
) {
  const ToastAlert = Swal.mixin({
    toast: true,
    position: "bottom-end",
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

  ToastAlert.fire({
    icon: type,
    title: message,
  });
}

const STATUS_LABEL: Record<number, { text: string }> = {
  0: { text: "Rejected" },
  3: { text: "Pending CEO Approval" },
  4: { text: "Completed" },
};

function formatDate(dateString: string) {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return dateString;
  }
}

type CeoTab = "ALL" | "PENDING" | "COMPLETED" | "REJECTED";

export default function CeoViewPage() {
  const user = useCurrentUser() as any;
  const userRef = useRef<any>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();
  const { setFormData } = useFormData();
  const router = useRouter();

  const [fatchdata, setFatchdata] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<CeoTab>("ALL");
  const [viewMode, setViewMode] = useState<"table" | "card">("table");
  const [cardSearch, setCardSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchLedgerData = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/GetCEOPendingData`,
        { Loc_Code: activeUser?.branch, EmpCode: activeUser?.EMPCODE },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      const withLabel = (response.data?.Result || []).map((row: any) => ({
        ...row,
        Status_Label: STATUS_LABEL[Number(row.Status)]?.text || row.Status,
      }));
      setFatchdata(withLabel);
    } catch (error: any) {
      console.error(
        "Error fetching data:",
        error.response?.data || error.message
      );
      showSideAlert("Failed to fetch CEO approval records", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      fetchLedgerData();
    }
  }, [user?.Comp_Code]);

  const onRowDoubleClick = (row: any) => {
    setFormData({ ...row });
    router.push("/payroll/employee-exit-process/ceo-approval");
  };

  const counts = useMemo(() => {
    let pending = 0;
    let completed = 0;
    let rejected = 0;

    fatchdata.forEach((row) => {
      const st = Number(row?.Status);
      if (st === 3) pending += 1;
      else if (st === 4) completed += 1;
      else if (st === 0) rejected += 1;
    });

    return {
      total: fatchdata.length,
      pending,
      completed,
      rejected,
    };
  }, [fatchdata]);

  const filteredData = useMemo(() => {
    if (activeTab === "ALL") return fatchdata;
    return fatchdata.filter((row) => {
      const st = Number(row?.Status);
      if (activeTab === "PENDING") return st === 3;
      if (activeTab === "COMPLETED") return st === 4;
      if (activeTab === "REJECTED") return st === 0;
      return true;
    });
  }, [fatchdata, activeTab]);

  const toggleTab = (tab: CeoTab) => {
    setActiveTab((prev) => (prev === tab ? "ALL" : tab));
  };

  const coloum = useMemo(
    () => [
      {
        Header: "Employee Code",
        accessor: "Emp_Code",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "Employee Name",
        accessor: "Emp_Name",
        align: "left",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "Mobile",
        accessor: "Mobile_no",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{value || "—"}</span>
        ),
      },
      {
        Header: "Designation",
        accessor: "Designation",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "Department",
        accessor: "Department_label",
        align: "left",
        Cell: ({ value }: any) => <span>{value || "—"}</span>,
      },
      {
        Header: "Left Date (Requested)",
        accessor: "Left_Date",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{formatDate(value)}</span>
        ),
      },
      {
        Header: "HOD Reason",
        accessor: "HOD_Reason",
        align: "left",
        Cell: ({ value }: any) => (
          <span
            className="max-w-[220px] truncate inline-block"
            title={value || ""}
          >
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "HR Reason",
        accessor: "HR_Reason",
        align: "left",
        Cell: ({ value }: any) => (
          <span
            className="max-w-[220px] truncate inline-block"
            title={value || ""}
          >
            {value || "—"}
          </span>
        ),
      },
      {
        Header: "Actual Left Date",
        accessor: "Actual_Left_Date",
        align: "center",
        Cell: ({ value }: any) => (
          <span className="tabular-nums">{formatDate(value)}</span>
        ),
      },
      {
        Header: "Status",
        accessor: "Status_Label",
        align: "center",
        Cell: ({ value, row }: any) => {
          const st = Number(row?.original?.Status);
          const isCompleted = st === 4;
          const isRejected = st === 0;
          return (
            <span
              className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap ${
                isCompleted
                  ? "!bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-400 !border-emerald-500/30"
                  : isRejected
                  ? "!bg-rose-500/15 !text-rose-700 dark:!text-rose-400 !border-rose-500/30"
                  : "!bg-[#f59e0b]/15 !text-[#B45309] dark:!text-[#fbbf24] !border-[#f59e0b]/30"
              }`}
            >
              {value || "—"}
            </span>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            CEO view
          </h1>
          <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
            Exit requests waiting for CEO approval. Double-click a row to open and review.
          </p>
        </div>

        <AButton
          type="button"
          variant="outline"
          size="sm"
          onClick={fetchLedgerData}
          className="w-full sm:w-auto !h-10 !px-4 !text-sm !rounded-lg justify-center cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Refresh
        </AButton>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Pending CEO"
          count={counts.pending}
          subtitle="Waiting for CEO decision"
          variant="amber"
          isActive={activeTab === "PENDING"}
          onClick={() => toggleTab("PENDING")}
          iconBox={false}
          uppercase={false}
          activeClassName="bg-white dark:bg-slate-900 border-indigo-500 ring-1 ring-indigo-500/30"
          inactiveClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          titleClassName="text-slate-600 dark:text-slate-300 font-medium text-sm "
          countClassName="text-slate-900 dark:text-white"
          icon={<span className="w-2 h-2 rounded-full bg-[#f59e0b]" />}
        />

        <StatCard
          title="Completed"
          count={counts.completed}
          subtitle="Approved by CEO"
          variant="emerald"
          isActive={activeTab === "COMPLETED"}
          onClick={() => toggleTab("COMPLETED")}
          iconBox={false}
          uppercase={false}
          activeClassName="bg-white dark:bg-slate-900 border-indigo-500 ring-1 ring-indigo-500/30"
          inactiveClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          titleClassName="text-slate-600 dark:text-slate-300 font-medium"
          countClassName="text-slate-900 dark:text-white"
          icon={<span className="w-2 h-2 rounded-full bg-emerald-500" />}
        />

        <StatCard
          title="Rejected"
          count={counts.rejected}
          subtitle="Closed / rejected"
          variant="rose"
          isActive={activeTab === "REJECTED"}
          onClick={() => toggleTab("REJECTED")}
          iconBox={false}
          uppercase={false}
          activeClassName="bg-white dark:bg-slate-900 border-indigo-500 ring-1 ring-indigo-500/30"
          inactiveClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          titleClassName="text-slate-600 dark:text-slate-300 font-medium"
          countClassName="text-slate-900 dark:text-white"
          icon={<span className="w-2 h-2 rounded-full bg-rose-500" />}
        />

        <StatCard
          title="All requests"
          count={counts.total}
          subtitle="Total CEO exit records"
          variant="indigo"
          isActive={activeTab === "ALL"}
          onClick={() => setActiveTab("ALL")}
          iconBox={false}
          uppercase={false}
          activeClassName="bg-white dark:bg-slate-900 border-indigo-500 ring-1 ring-indigo-500/30"
          inactiveClassName="bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
          titleClassName="text-slate-600 dark:text-slate-300 font-medium"
          countClassName="text-slate-900 dark:text-white"
          icon={<span className="w-2 h-2 rounded-full bg-indigo-500" />}
        />
      </div>

      {/* Table / Card View Container */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            {filteredData.length} exit requests
          </div>

        
        </div>

        
          <ServiceTablePagination
            columns={coloum}
            data={filteredData}
            check={false}
            onRowDoubleClick={onRowDoubleClick}
            showTopSearch={true}
            searchPlaceholder="Search name, code, reason..."
            showExcelExport={true}
            showColumnFilters={false}
            height="400px"
            containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
          />
        </div>

      <HashloaderComponent isLoading={isLoading} />
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={hideToast}
      />
    </div>
  );
}
