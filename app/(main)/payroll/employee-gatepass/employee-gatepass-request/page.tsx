"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { ArrowLeft, RotateCcw } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";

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

const GATEPASS_OPTIONS = [
  { value: "0", label: "Personal" },
  { value: "1", label: "Official" },
  { value: "2", label: "Interbranch" },
];

const RETURN_OPTIONS = [
  { value: "1", label: "Yes" },
  { value: "0", label: "No" },
];

function getNowTime() {
  return new Date().toLocaleTimeString("en-US", { hour12: false }).slice(0, 5);
}

function formatTimeCell(value: any) {
  if (!value) return "—";
  const date = new Date(value);
  if (isNaN(date.getTime())) return String(value);
  return date.toISOString().split("T")[1]?.slice(0, 5) || "—";
}

export default function EmployeeGatepassRequestPage() {
  const user = useCurrentUser();
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();

  const [branch, setBranch] = useState<any[]>([]);
  const [isClicked, setIsClicked] = useState(false);
  const [formdata, setFormdata] = useState({
    gatepass: "",
    Return: "",
    Reason: "",
    OutTime: getNowTime(),
    InTime: getNowTime(),
    Branch: "",
  });
  const [tabledata, setTabledata] = useState<any[]>([]);
  const [EmpLocation, setEmpLocation] = useState<any>(null);
  const [Emp_loctionBranch, setEmp_loctionBranch] = useState<any>("");
  const [CurrentBranch, setCurrentBranch] = useState<any>("");

  const todayFormatted = useMemo(() => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }, []);

  const Inputchange = (name: string, value: any) => {
    setFormdata((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const Selectchange = (name: string, value: any) => {
    setFormdata((prevData) => {
      const strVal = value != null ? value.toString() : "";
      const newData = { ...prevData, [name]: strVal };
      if (name === "gatepass" && strVal !== "2") {
        newData.Branch = "";
      }
      return newData;
    });
  };

  const branchOptions = useMemo(() => {
    return (branch || []).map((b: any) => ({
      value: String(b.value ?? b.Misc_Code ?? b.code ?? ""),
      label: String(b.label ?? b.Misc_Name ?? b.name ?? b.value ?? ""),
    }));
  }, [branch]);

  const AddBranch = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/fuel/Masters`,
        {
          multi_loc: activeUser?.branch,
        },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setBranch(result.data?.PayrollBranches || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const employeeview = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code || !activeUser?.EMPCODE) return;
    try {
      const result = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/Mobile/getGatePassInfoSelf`,
        {
          params: {
            Comp_Code: activeUser?.Comp_Code,
            EMPCODE: activeUser?.EMPCODE,
            isLatest: "1",
          },
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setTabledata(result.data?.Result || []);
      setEmp_loctionBranch(result.data?.Emp_Loc || "");
      setCurrentBranch(result.data?.EMP_Curr_LOCTION_LABLE || "");
      setEmpLocation(result.data?.EMP_LOCTION ?? null);
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      AddBranch();
      if (user?.EMPCODE) {
        employeeview();
      }
    }
  }, [user?.Comp_Code, user?.EMPCODE]);

  const handleClearForm = () => {
    setFormdata({
      gatepass: "",
      Branch: "",
      Return: "",
      Reason: "",
      OutTime: getNowTime(),
      InTime: getNowTime(),
    });
  };

  const submitbtn = async () => {
    const activeUser = userRef.current || user;
    try {
      const branches = Array.isArray(activeUser?.branch)
        ? activeUser.branch
        : typeof activeUser?.branch === "string"
        ? activeUser.branch.split(",")
        : [];

      if (branches.length > 1) {
        showSideAlert("Select only one Branch and refresh", "warning");
        return;
      }

      const gatepass = String(formdata.gatepass || "")
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);
      if (gatepass.length !== 1) {
        showSideAlert("Please Select a Gatpass Type", "warning");
        return;
      }

      if (formdata?.gatepass == "2") {
        const branchList = String(formdata.Branch || "")
          .split(",")
          .map((d) => d.trim())
          .filter(Boolean);
        if (branchList.length !== 1) {
          showSideAlert("Please Select Branch", "warning");
          return;
        }
        if (formdata.Branch == EmpLocation) {
          showSideAlert(
            "Please select a Different Branch From the Current Branch",
            "warning"
          );
          return;
        }
      }

      if (!formdata?.Reason || !String(formdata.Reason).trim()) {
        showSideAlert("Please Enter a Reason  ", "warning");
        return;
      }

      if (
        formdata.Return === "" ||
        formdata.Return === null ||
        formdata.Return === undefined
      ) {
        showSideAlert("Please Select a Return Type", "warning");
        return;
      }

      if (!formdata?.OutTime) {
        showSideAlert("Please Select a OutTime ", "warning");
        return;
      }
      if (!formdata?.InTime) {
        showSideAlert("Please Select a InTime", "warning");
        return;
      }

      setIsClicked(true);

      const result = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/Mobile/applyGatePass`,
        {
          params: {
            GP_TYPE: formdata.gatepass,
            Interbranch_Loc: formdata.Branch ? formdata.Branch : null,
            RETURN_STAT: formdata.Return,
            OUT_TIME: formdata.OutTime,
            IN_TIME: formdata.InTime,
            REASON: formdata.Reason,
            EMPCODE: activeUser?.EMPCODE,
            EMP_NAME: activeUser?.name,
            isLatest: "1",
          },
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      setIsClicked(false);
      if (result.data?.status === true || result.status === 200) {
        await Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Your request is submited successfully.",
        });
        handleClearForm();
        await employeeview();
        window.location.reload();
      }
    } catch (error: any) {
      setIsClicked(false);
      toast({
        title: `${error?.response?.data?.Message || "Failed to submit gatepass"}`,
        variant: "destructive",
      });
      console.log("Error occurred while making the get request:", error);
    } finally {
      setIsClicked(false);
    }
  };

  const handleSubmit = async (UTD: any) => {
    const activeUser = userRef.current || user;
    setIsClicked(true);
    try {
      const result = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/mobile/approveGatePass`,
        {
          params: {
            LOC_CODE: activeUser?.branch,
            UTD: UTD,
            RPA_Managercode: activeUser?.EMPCODE,
            isLatest: "1",
            isSelf: "1",
          },
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      if (result.data?.Status === true) {
        toast({
          title: "Final Rejection completed",
          variant: "default",
        });
        await employeeview();
      } else {
        toast({
          title: result.data?.Message || "Failed to Rejected gatepass.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Something went wrong. Please try again",
        variant: "destructive",
      });
    } finally {
      setIsClicked(false);
    }
  };

  const handleOnClick = async (row: any) => {
    const confirmed = await Swal.fire({
      icon: "warning",
      title: "Confirm Rejection",
      text: "Are you sure you want to reject this gatepass request? This action cannot be undone.",
      confirmButtonText: "Yes, Reject",
      cancelButtonText: "Cancel",
      showCancelButton: true,
      allowOutsideClick: false,
      allowEscapeKey: true,
      backdrop: true,
      reverseButtons: true,
    });
    if (!confirmed.isConfirmed) return;
    handleSubmit(row.UTD);
  };

  // Exact 10 columns from old Gatepass code
  const columns = useMemo(
    () => [
      { Header: "Emp. Name", accessor: "EMP_NAME", width: 10, align: "center" },
      {
        Header: "GatePass Type",
        accessor: "GP_TYPE",
        width: 10,
        align: "center",
        Cell: ({ value }: any) => {
          let gpTypeText = "";
          if (value == 0) gpTypeText = "Personal";
          else if (value == 1) gpTypeText = "Official";
          else if (value == 2) gpTypeText = "Interbranch";
          return <span>{gpTypeText}</span>;
        },
      },
      {
        Header: "Form Branch",
        accessor: "FROM_LOCATION",
        width: 10,
        align: "center",
      },
      {
        Header: "To Branch",
        accessor: "INTERBRANCH_LOCATION",
        width: 10,
        align: "center",
      },
      {
        Header: "Return Status",
        accessor: "RETURN_STAT",
        width: 10,
        align: "center",
        Cell: ({ value }: any) => {
          let returnText = "";
          if (value === 0) returnText = "No";
          else if (value === 1) returnText = "Yes";
          return <span>{returnText}</span>;
        },
      },
      {
        Header: "Out Time",
        accessor: "OUT_TIME",
        width: 10,
        align: "center",
        Cell: ({ value }: any) => (
          <span className="whitespace-nowrap">{formatTimeCell(value)}</span>
        ),
      },
      {
        Header: "Return Time",
        accessor: "IN_TIME",
        width: 10,
        align: "center",
        Cell: ({ value }: any) => (
          <span className="whitespace-nowrap">{formatTimeCell(value)}</span>
        ),
      },
      {
        Header: "Reason",
        accessor: "REASON",
        width: 10,
        align: "center",
      },
      {
        Header: "Status",
        accessor: "FINAL_STAT",
        width: 10,
        align: "center",
        Cell: ({ value, row }: any) => {
          let statusText = "";
          if (row.original.REJ_STAT == "1") statusText = "Reject";
          else if (value === null) statusText = "Pending";
          else if (value === "N") statusText = "Reject";
          else if (value === "Y") statusText = "Approve";

          const isApprove = statusText === "Approve";
          const isReject = statusText === "Reject";

          return (
            <span
              className={`inline-flex items-center px-3.5 py-1 rounded-lg text-lg font-semibold border whitespace-nowrap ${
                isApprove
                  ? "!bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-400 !border-emerald-500/30"
                  : isReject
                  ? "!bg-rose-500/15 !text-rose-700 dark:!text-rose-400 !border-rose-500/30"
                  : "!bg-[#f59e0b]/15 !text-[#B45309] dark:!text-[#fbbf24] !border-[#f59e0b]/30"
              }`}
            >
              {statusText || "—"}
            </span>
          );
        },
      },
      {
        Header: "Actions",
        accessor: "SHOW_REJ",
        Cell: ({ row }: any) =>
          row.original.SHOW_REJ == 1 ? (
            <AButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleOnClick(row.original)}
              className="!h-10 !px-4 !text-lg !rounded-lg !border-rose-200 dark:!border-rose-800/60 !text-rose-600 dark:!text-rose-400 hover:!bg-rose-50 dark:hover:!bg-rose-950/40 font-semibold cursor-pointer"
            >
              Reject
            </AButton>
          ) : null,
        align: "center",
      },
    ],
    [user?.Comp_Code, user?.EMPCODE, user?.branch, user?.name]
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Apply gatepass
          </h1>
          <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
            Request permission to leave the premises. It goes through three approvers, then the gate guard logs your exit and return.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0 self-start lg:self-auto">
          <AButton
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClearForm}
            className="w-full sm:w-auto !h-10 sm:!h-11 !px-2.5 sm:!px-3.5 !text-xs sm:!text-sm !rounded-lg justify-center cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1.5 shrink-0" />
            <span className="whitespace-nowrap">Clear form</span>
          </AButton>

          <AButton
            type="button"
            variant="primary"
            size="sm"
            onClick={submitbtn}
            className="w-full sm:w-auto !h-10 sm:!h-11 !px-2.5 sm:!px-4 !text-xs sm:!text-sm !rounded-lg justify-center !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
          >
            <span className="whitespace-nowrap">Apply gatepass</span>
          </AButton>

        
        </div>
      </div>

      {/* Main Form Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
        {/* Top Employee Info Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="min-w-0">
            <div className="text-xs sm:text-lg font-medium text-slate-400 dark:text-slate-500">
              Employee
            </div>
            <div className="text-sm sm:text-md font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
              {user?.name || "—"} {user?.EMPCODE ? `· ${user.EMPCODE}` : ""}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-xs sm:text-lg font-medium text-slate-400 dark:text-slate-500">
              Employee branch
            </div>
            <div className="text-sm sm:text-md font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
              {Emp_loctionBranch || "—"}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-xs sm:text-lg font-medium text-slate-400 dark:text-slate-500">
              Current branch
            </div>
            <div className="text-sm sm:text-md font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
              {CurrentBranch || "—"}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-xs sm:text-lg font-medium text-slate-400 dark:text-slate-500">
              Request date
            </div>
            <div className="text-sm sm:text-md font-semibold text-slate-900 dark:text-white mt-0.5">
              {todayFormatted}
            </div>
          </div>
        </div>

        {/* Inputs Row */}
        <div className="flex flex-wrap items-end gap-4 sm:gap-5">
          {/* Gatepass Type Toggle (Personal | Official | Interbranch) */}
          <div className="w-full sm:w-auto">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Gatepass type <span className="text-red-500">*</span>
            </label>
            <div className="inline-flex w-full sm:w-auto items-center h-11 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
              {GATEPASS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => Selectchange("gatepass", opt.value)}
                  className={`flex-1 sm:flex-initial px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-md font-semibold transition-all cursor-pointer ${
                    formdata.gatepass === opt.value
                      ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Conditional Branch Dropdown when Interbranch ("2") is selected */}
          {formdata.gatepass === "2" && (
            <div className="w-full sm:w-[230px]">
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Select Branch <span className="text-red-500">*</span>
              </label>
              <Eselect
                name="Branch"
                option={branchOptions}
                initialValue={formdata.Branch}
                handleInputChange={Inputchange}
                placeholder="Select Branch"
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
              />
            </div>
          )}

          {/* Return Type Toggle (Yes | No) */}
          <div className="w-full sm:w-auto">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block whitespace-nowrap">
              Will you return today? <span className="text-red-500">*</span>
            </label>
            <div className="inline-flex w-full sm:w-auto items-center h-11 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
              {RETURN_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => Selectchange("Return", opt.value)}
                  className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-xs sm:text-md font-semibold transition-all cursor-pointer ${
                    formdata.Return === opt.value
                      ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Out Time */}
          <div className="w-[calc(50%-0.5rem)] sm:w-[160px]">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Out time <span className="text-red-500">*</span>
            </label>
            <Einput
              name="OutTime"
              type="time"
              value={formdata.OutTime}
              handleInputChange={Inputchange}
              className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
            />
          </div>

          {/* Return / In Time */}
          <div className="w-[calc(50%-0.5rem)] sm:w-[160px]">
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Return time <span className="text-red-500">*</span>
            </label>
            <Einput
              name="InTime"
              type="time"
              value={formdata.InTime}
              handleInputChange={Inputchange}
              className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
            />
          </div>
        </div>

        {/* Reason Input */}
        <div>
          <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
            Reason <span className="text-red-500">*</span>
          </label>
          <Einput
            name="Reason"
            type="text"
            placeholder="Where are you going and why?"
            value={formdata.Reason || ""}
            handleInputChange={Inputchange}
            className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
          />
        </div>
      </div>

      {/* Table Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
        <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
          My gatepasses · {tabledata.length}
        </div>

        <ServiceTablePagination
          columns={columns}
          data={tabledata}
          check={false}
          showTopSearch={true}
          searchPlaceholder="Search name, code, reason..."
          showExcelExport={true}
          showColumnFilters={false}
          height="380px"
          containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-4 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-4 [&_td]:!text-[13px] [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
        />
      </div>

      <HashloaderComponent isLoading={isClicked} />
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={hideToast}
      />
    </div>
  );
}
