"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { FaFileAlt, FaInfoCircle, FaTimes } from "react-icons/fa";
import { MdAttachFile } from "react-icons/md";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import Toast from "@/components/ui/Toast";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import ATextArea from "@/components/atoms/textArea";
import Acheckbox from "@/components/atoms/Checkbox";
import FileViewer from "@/components/atoms/Fileviewer";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFormData } from "../Context/FormDataContext";

function showSideAlert(
  message: string,
  type: "success" | "warning" | "error" | "info"
) {
  const ToastAlert = Swal.mixin({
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

  ToastAlert.fire({
    icon: type,
    title: message,
  });
}

const STATUS_LABEL: Record<
  number,
  { text: string; badgeClass: string; icon: string }
> = {
  1: {
    text: "Pending HOD Approval",
    badgeClass:
      "!bg-[#f59e0b]/15 !text-[#B45309] dark:!text-[#fbbf24] !border-[#f59e0b]/30",
    icon: "⏳",
  },
  2: {
    text: "Pending HR Approval",
    badgeClass:
      "!bg-indigo-500/15 !text-indigo-700 dark:!text-indigo-400 !border-indigo-500/30",
    icon: "📋",
  },
  3: {
    text: "Pending CEO Approval",
    badgeClass:
      "!bg-purple-500/15 !text-purple-700 dark:!text-purple-400 !border-purple-500/30",
    icon: "🧾",
  },
  4: {
    text: "Completed",
    badgeClass:
      "!bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-400 !border-emerald-500/30",
    icon: "✅",
  },
  0: {
    text: "Rejected",
    badgeClass:
      "!bg-rose-500/15 !text-rose-700 dark:!text-rose-400 !border-rose-500/30",
    icon: "✖️",
  },
};

function StatusBadge({ status }: { status: any }) {
  if (status === undefined || status === null) return null;
  const s = STATUS_LABEL[Number(status)] || {
    text: "Unknown",
    badgeClass:
      "!bg-slate-500/15 !text-slate-700 dark:!text-slate-300 !border-slate-500/30",
    icon: "❓",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${s.badgeClass}`}
    >
      <span>{s.icon}</span>
      <span>{s.text}</span>
    </span>
  );
}

function AttachmentBox({
  value,
  onChange,
  disabled,
  title = "Attachment (optional)",
}: {
  value: any;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <MdAttachFile className="text-indigo-600 dark:text-indigo-400" size={15} />
          {title}
        </span>
        {value && (
          <FileViewer
            fileLink={`https://erp.autovyn.com/backend/fetch?filePath=${value}`}
            celldata={String(value).endsWith(".pdf") ? "View PDF" : "View Image"}
          />
        )}
      </div>

      <label
        className={`flex w-full h-36 sm:h-40 items-center justify-center p-3 transition-colors ${
          disabled
            ? "cursor-not-allowed opacity-70"
            : "cursor-pointer hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
        }`}
      >
        {value ? (
          String(value).endsWith(".pdf") ? (
            <div className="text-slate-500 dark:text-slate-400 flex flex-col items-center gap-1.5">
              <div className="bg-indigo-500/10 p-2.5 rounded-full">
                <FaFileAlt className="text-indigo-600 dark:text-indigo-400 text-2xl" />
              </div>
              <span className="text-xs font-medium">PDF Document</span>
            </div>
          ) : (
            <Image
              width={90}
              height={90}
              src={`https://erp.autovyn.com/backend/fetch?filePath=${value}`}
              alt="Uploaded"
              className="w-full h-full object-contain rounded-lg"
            />
          )
        ) : (
          <div className="text-slate-500 dark:text-slate-400 flex flex-col items-center gap-1.5 text-center">
            <div className="bg-slate-200/80 dark:bg-slate-700/60 p-2.5 rounded-full">
              <MdAttachFile className="text-xl" />
            </div>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {disabled ? "No attachment" : "Upload image or PDF"}
            </span>
            {!disabled && (
              <span className="text-[11px] text-slate-400">
                PNG, JPG, JPEG, PDF
              </span>
            )}
          </div>
        )}
        <input
          type="file"
          className="hidden"
          accept="image/png, image/jpeg, image/jpg, application/pdf"
          onChange={onChange}
          disabled={disabled}
        />
      </label>
    </div>
  );
}



function DepartmentNocTable({
  departments,
  value,
  onChange,
  disabled,
}: {
  departments: any[];
  value: any[];
  onChange: (next: any[]) => void;
  disabled?: boolean;
}) {
  const update = (code: string, name: string, patch: any) => {
    const next = [...value];
    const idx = next.findIndex((d: any) => String(d.code) === String(code));
    if (idx >= 0) {
      next[idx] = { ...next[idx], code, name, ...patch };
    } else {
      next.push({ code, name, noc: "No", deduction: "", remark: "", ...patch });
    }
    onChange(next);
  };

  const getRow = (code: string) =>
    value.find((d: any) => String(d.code) === String(code)) || {
      noc: "No",
      deduction: "",
      remark: "",
    };

  const tableRows = useMemo(
    () =>
      (departments || []).map((d: any) => ({
        code: String(d.value),
        label: d.label,
        ...getRow(String(d.value)),
      })),
    [departments, value]
  );

  const columns = useMemo(
    () => [
      {
        Header: "Department",
        accessor: "label",
        align: "left",
        Cell: ({ value: deptLabel }: any) => (
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {deptLabel || "—"}
          </span>
        ),
      },
      {
        Header: "NOC",
        accessor: "noc",
        align: "center",
        Cell: ({ row }: any) => {
          const item = row.original;
          const isYes = item.noc === "Yes";
          return (
            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70">
              <AButton
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => update(item.code, item.label, { noc: "Yes" })}
                className={`!h-7 !px-3 !text-xs !rounded-md cursor-pointer ${
                  isYes
                    ? "!bg-emerald-600 !text-white shadow-2xs"
                    : "!text-slate-600 dark:!text-slate-400"
                }`}
              >
                Yes
              </AButton>
              <AButton
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => update(item.code, item.label, { noc: "No" })}
                className={`!h-7 !px-3 !text-xs !rounded-md cursor-pointer ${
                  !isYes
                    ? "!bg-rose-600 !text-white shadow-2xs"
                    : "!text-slate-600 dark:!text-slate-400"
                }`}
              >
                No
              </AButton>
            </div>
          );
        },
      },
      {
        Header: "Deduction Amount",
        accessor: "deduction",
        align: "center",
        Cell: ({ row }: any) => {
          const item = row.original;
          return (
            <div className="min-w-[130px]">
              <Einput
                name={`deduction_${item.code}`}
                type="number"
                value={item.deduction ?? ""}
                disabled={disabled}
                placeholder="0.00"
                handleInputChange={(_name: string, val: any) =>
                  update(item.code, item.label, { deduction: val })
                }
                className="!h-9 !rounded-lg !border-slate-200 dark:!border-slate-700 !text-sm"
              />
            </div>
          );
        },
      },
      {
        Header: "Remark",
        accessor: "remark",
        align: "left",
        Cell: ({ row }: any) => {
          const item = row.original;
          return (
            <div className="min-w-[200px]">
              <Einput
                name={`remark_${item.code}`}
                type="text"
                value={item.remark ?? ""}
                disabled={disabled}
                placeholder="Remark..."
                handleInputChange={(_name: string, val: any) =>
                  update(item.code, item.label, { remark: val })
                }
                className="!h-9 !rounded-lg !border-slate-200 dark:!border-slate-700 !text-sm"
              />
            </div>
          );
        },
      },
    ],
    [disabled, value]
  );

  return (
    <ServiceTablePagination
      columns={columns}
      data={tableRows}
      check={false}
      showTopSearch={false}
      showExcelExport={false}
      showColumnFilters={false}
      initialPageSize={50}
      height="300px"
      containerClassName="border border-slate-200/80 dark:border-slate-800 rounded-xl shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-20 [&_thead]:!bg-slate-50 dark:[&_thead]:!bg-slate-800/80 [&_th]:!py-2.5 [&_th]:!px-3.5 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_td]:!py-2.5 [&_td]:!px-3.5 [&_td]:!text-[13px] [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
    />
  );
}

function RejectModal({
  open,
  onClose,
  onConfirm,
  submitting,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  submitting: boolean;
}) {
  const [reason, setReason] = useState("");
  useEffect(() => {
    if (open) setReason("");
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="w-[95vw] max-w-[480px] p-5 sm:p-6 rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
            Reject Exit Request
          </DialogTitle>
          <DialogDescription className="pt-2 space-y-4">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Please provide a reason for rejection.
            </p>
            <ATextArea
              title="Rejection Reason"
              name="reject_reason"
              rows={3}
              value={reason}
              placeholder="Reason for rejection..."
              handleInputChange={(_name: string, val: any) => setReason(val)}
            />
            <div className="flex justify-end gap-2.5 pt-1">
              <AButton
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                className="!h-10 !px-4 !text-sm !rounded-lg cursor-pointer"
              >
                Cancel
              </AButton>
              <AButton
                type="button"
                variant="primary"
                size="sm"
                disabled={!reason.trim() || submitting}
                onClick={() => onConfirm(reason.trim())}
                className="!h-10 !px-5 !text-sm !rounded-lg !bg-rose-600 hover:!bg-rose-700 !text-white cursor-pointer"
              >
                {submitting ? "Rejecting..." : "Confirm Reject"}
              </AButton>
            </div>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

function ExitInterviewModal({
  isOpen,
  onClose,
  Tran_id,
  Emp_Code,
  Comp_Code,
  user,
}: {
  isOpen: boolean;
  onClose: () => void;
  Tran_id: any;
  Emp_Code: any;
  Comp_Code: any;
  user: any;
}) {
  const [formData, setFormData] = useState<any>({
    Comp_Name: "",
    Employee: null,
    Questions: [],
  });
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (isOpen && Tran_id) {
      fetchFormData();
    }
  }, [isOpen, Tran_id]);

  const fetchFormData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/getExitInterviewFormData`,
        { Tran_id },
        {
          headers: {
            compcode: Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data.Status) {
        const data = response.data.Result;
        setFormData(data);
        const initialAnswers: Record<number, string> = {};
        data.Answers?.forEach((ans: any) => {
          initialAnswers[ans.Question_UID] = ans.Answer_Text || "";
        });
        setAnswers(initialAnswers);

        const completedValue = data.Employee?.Exit_Interview_Completed;
        const completed =
          completedValue !== null &&
          completedValue !== undefined &&
          (completedValue === 1 ||
            completedValue === true ||
            completedValue === "1" ||
            completedValue === "true");

        setIsCompleted(completed);
      }
    } catch (error) {
      console.error("Error fetching form data:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to load exit interview form",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerChange = (questionUID: number, value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionUID]: value,
    }));
  };

  const validateForm = () => {
    for (const q of formData.Questions || []) {
      const answer = answers[q.UID] || "";
      if (!answer.trim()) {
        Swal.fire({
          icon: "warning",
          title: "Incomplete Form",
          text: `Please answer: ${q.Question_Text}`,
        });
        return false;
      }
    }
    return true;
  };

  const handleSave = async () => {
    if (isCompleted) {
      Swal.fire({
        icon: "info",
        title: "Already Completed",
        text: "This exit interview has already been saved.",
      });
      return;
    }

    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const answersArray = (formData.Questions || []).map((q: any) => ({
        Question_UID: q.UID,
        Question_Text: q.Question_Text,
        Question_Type: q.Question_Type,
        Answer_Text: answers[q.UID] || "",
      }));

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/saveExitInterviewAnswers`,
        {
          Tran_id,
          Emp_Code,
          Answers: answersArray,
        },
        {
          headers: {
            compcode: Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data.Status) {
        setIsCompleted(true);
        setFormData((prev: any) => ({
          ...prev,
          Employee: {
            ...prev.Employee,
            Exit_Interview_Completed: 1,
          },
        }));

        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Exit interview saved successfully.",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: response.data.Message || "Failed to save",
        });
      }
    } catch (error: any) {
      console.error("Error saving:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.response?.data?.Message || "Something went wrong",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderQuestion = (question: any) => {
    const value = answers[question.UID] || "";

    if (question.Question_Type === "text") {
      return (
        <ATextArea
          rows={2}
          title=""
          name={`q_${question.UID}`}
          value={value}
          handleInputChange={(_name: string, val: string) =>
            handleAnswerChange(question.UID, val)
          }
          placeholder="Enter your answer..."
          disabled={isCompleted}
        />
      );
    }

    if (question.Question_Type === "dropdown") {
      const options =
        question.Options?.split("|").map((opt: string) => ({
          value: opt.trim(),
          label: opt.trim(),
        })) || [];
      return (
        <Eselect
          name={`q_${question.UID}`}
          option={options}
          initialValue={value}
          handleInputChange={(_name: string, val: any) =>
            handleAnswerChange(question.UID, String(val || ""))
          }
          placeholder="Select an option..."
          disabled={isCompleted}
          className="!h-10 !rounded-lg !border-slate-200 dark:!border-slate-700 !text-sm"
        />
      );
    }

    if (question.Question_Type === "objective") {
      const options =
        question.Options?.split("|").map((opt: string) => opt.trim()) || [];
      return (
        <div className="flex flex-wrap gap-2 mt-1">
          {options.map((opt: string, idx: number) => (
            <AButton
              key={idx}
              type="button"
              variant="outline"
              size="sm"
              disabled={isCompleted}
              onClick={() => handleAnswerChange(question.UID, opt)}
              className={`!h-9 !px-3.5 !text-xs !rounded-lg cursor-pointer ${
                value === opt
                  ? "!bg-indigo-600 !text-white !border-indigo-600"
                  : "!text-slate-700 dark:!text-slate-300"
              }`}
            >
              {opt}
            </AButton>
          ))}
        </div>
      );
    }

    return null;
  };

  return (
    <Dialog open={isOpen} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="w-[95vw] max-w-4xl max-h-[90vh] overflow-y-auto p-0 rounded-2xl">
        <div className="bg-slate-900 dark:bg-slate-950 px-5 py-3.5 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <FaFileAlt className="text-white text-lg" />
            <h2 className="text-white text-base sm:text-lg font-bold">
              Exit Interview Form
            </h2>
            {isCompleted && (
              <span className="bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                ✓ Completed
              </span>
            )}
          </div>
          <AButton
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="!text-white/80 hover:!text-white !h-8 !w-8 !p-0"
          >
            <FaTimes size={16} />
          </AButton>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-4">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {formData.Comp_Name || "Company"}
            </h3>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
              EXIT INTERVIEW FORM
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              (To be filled by the outgoing employee)
            </p>
          </div>

          {formData.Employee && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 p-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <FaInfoCircle className="text-indigo-600 dark:text-indigo-400" />
                Employee Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div>
                  <span className="text-slate-400 block text-xs">Name</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formData.Employee.Emp_Name || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Employee Code</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formData.Employee.Emp_Code || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Branch</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formData.Employee.Branch_label || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Department</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formData.Employee.Department_label || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Designation</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formData.Employee.Designation || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Date of Joining</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formData.Employee.Joining_Date || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Date of Leaving</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formData.Employee.Left_Date || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-xs">Address</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formData.Employee.Address || "—"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {formData.Questions && formData.Questions.length > 0 ? (
            <div className="space-y-3">
              {formData.Questions.map((question: any, index: number) => (
                <div
                  key={question.UID}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {index + 1}. {question.Question_Text}
                  </p>
                  {renderQuestion(question)}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-sm text-slate-500">
              No questions available.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            {!isCompleted ? (
              <AButton
                type="button"
                variant="primary"
                size="sm"
                onClick={handleSave}
                disabled={isLoading}
                className="!h-10 !px-5 !text-sm !rounded-lg !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
              >
                {isLoading ? "Saving..." : "Save Interview"}
              </AButton>
            ) : (
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                ✓ Interview Already Completed
              </span>
            )}
            <AButton
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="!h-10 !px-4 !text-sm !rounded-lg cursor-pointer"
            >
              Close
            </AButton>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function EmployeeExitByHrPage() {
  const user = useCurrentUser() as any;
  const userRef = useRef<any>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();
  const { formData, setFormData } = useFormData();
  const router = useRouter();

  const [Designation, setDesignation] = useState<any[]>([]);
  const [Department, setDepartment] = useState<any[]>([]);
  const [EmployeeName, setEmployeeName] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [deptNoc, setDeptNoc] = useState<any[]>([]);
  const [ceoRequired, setCeoRequired] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [showExitInterview, setShowExitInterview] = useState(false);

  const handleInputChange = (name: any, value: any) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) updateDataImage(file);
  };

  const updateDataImage = async (file: File) => {
    const activeUser = userRef.current || user;
    try {
      const fd = new FormData();
      fd.append("name", activeUser?.name || "");
      fd.append("Image", file);
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Asset/uploadedImage`,
        fd,
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
            token: activeUser?.email,
          },
        }
      );
      if (result.data) {
        setFormData((prev: any) => ({ ...prev, HR_Attachment: result.data }));
        showSideAlert("Document Uploaded Successfully", "success");
      }
    } catch (error: any) {
      showSideAlert(
        error.response?.data?.Message || "Upload failed",
        "error"
      );
    }
  };

  const fetchCompanySettings = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/getCompanySettings`,
        {},
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setCeoRequired(!!response.data?.data?.CEO_Approval_Required);
    } catch (error: any) {
      console.error("Error:", error.response?.data || error.message);
    }
  };

  const findmsater = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/findMasters`,
        { Loc_Code: activeUser?.branch },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setDesignation(response.data?.data?.EMPLOYEEDESIGNATION || []);
      setDepartment(response.data?.data?.DIVISION || []);
      setEmployeeName(response.data?.data?.employee || []);
    } catch (error: any) {
      console.error("Error:", error.response?.data || error.message);
    }
  };

  const getData = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code || !formData?.Emp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/getempdata`,
        { Emp_code: formData?.Emp_Code },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      const result = { ...response.data?.Result, Loc_Code: activeUser?.branch };
      setFormData(result);
      if (result?.Status && result.Status != 0) {
        Swal.fire({
          icon: "info",
          title: "Info!",
          text: "This employee already has an active exit request.",
        });
      }
    } catch (error: any) {
      console.error("Error:", error.response?.data || error.message);
    }
  };

  const getDataByTran = async (Tran_id: any) => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code || !Tran_id) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/getempdata`,
        { Tran_id },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      const result = { ...response.data?.Result, Loc_Code: activeUser?.branch };
      setFormData(result);
    } catch (error: any) {
      console.error("Error:", error.response?.data || error.message);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      findmsater();
      fetchCompanySettings();
      if (formData?.Tran_id) {
        getDataByTran(formData.Tran_id);
      }
    }
  }, [user?.Comp_Code]);

  useEffect(() => {
    if (!formData?.Tran_id && formData?.Emp_Code && user?.Comp_Code) {
      getData();
    }
  }, [formData?.Emp_Code, user?.Comp_Code]);

  useEffect(() => {
    if (formData?.Department_NOC) {
      try {
        setDeptNoc(JSON.parse(formData.Department_NOC));
      } catch {
        setDeptNoc([]);
      }
    }
  }, [formData?.Tran_id, formData?.Department_NOC]);

  const isReviewMode = !!formData?.Tran_id;
  const isFreshMode = !isReviewMode;
  const isPending = isReviewMode ? formData?.Status == 2 : true;
  const isLocked =
    isReviewMode &&
    (formData?.Status == 4 || formData?.Status == 3 || formData?.Status == 0);
  const employeeHasBlockingRequest =
    isFreshMode && !!formData?.Status && formData?.Status != 0;

  const openExitInterview = () => {
    if (!formData?.Tran_id) {
      showSideAlert("Please save the exit request first.", "warning");
      return;
    }
    setShowExitInterview(true);
  };

  const HRSaveData = async () => {
    const activeUser = userRef.current || user;
    if (isFreshMode && !formData?.Emp_Code) {
      showSideAlert("Please Select An Employee", "warning");
      return;
    }
    if (!formData?.HR_Reason) {
      showSideAlert("Please Enter The HR Reason", "warning");
      return;
    }
    if (formData?.HR_Reason.trim().length <= 1) {
      showSideAlert("HR Reason must be more than 1 character", "warning");
      return;
    }
    if (!formData?.Actual_Left_Date) {
      showSideAlert("Please Enter The Actual Left Date", "warning");
      return;
    }

    if (!ceoRequired && formData.Left_Date && formData.Actual_Left_Date) {
      const leftDate = new Date(formData.Left_Date);
      const actualLeftDate = new Date(formData.Actual_Left_Date);
      if (leftDate > actualLeftDate) {
        showSideAlert(
          `Actual Left Date cannot be before the requested Left Date (${formData.Left_Date})`,
          "error"
        );
        return;
      }
    }

    setIsLoading(true);
    let result: any = null;
    try {
      const payload = { ...formData, Department_NOC: JSON.stringify(deptNoc) };
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/saveempexitByHR`,
        { formData: payload },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      if (response.data.Status == true) {
        result = await Swal.fire({
          icon: "success",
          title: "HR Approved!",
          text: "Proceed to Full & Final Settlement?",
          showCancelButton: true,
          confirmButtonColor: "#3085d6",
          cancelButtonColor: "#d33",
          confirmButtonText: "Yes, Go to Full & Final",
          cancelButtonText: "Later",
        });

        const savedEmpCode = formData?.Emp_Code;
        const savedLocCode = formData?.Loc_Code || activeUser?.branch;
        const actualLeftDate =
          formData.Actual_Left_Date || new Date().toISOString().split("T")[0];

        setFormData({});

        if (result.isConfirmed) {
          setIsNavigating(true);
          const d = new Date(actualLeftDate);
          setFormData({
            ffPrefill: true,
            ffEmpCode: savedEmpCode,
            ffMonth: String(d.getMonth() + 1),
            ffYear: String(d.getFullYear()),
            ffLocCode: savedLocCode,
          });

          setTimeout(() => {
            router.push("/payroll/employee-exit-process/FullandFinal_Settlement");
            setTimeout(() => setIsNavigating(false), 500);
          }, 100);
        } else {
          router.push("/payroll/employee-exit-process/hr-view");
          setIsLoading(false);
        }
      } else {
        Swal.fire({ icon: "info", title: "Info!", text: response.data.Message });
        setIsLoading(false);
      }
    } catch (error: any) {
      console.error("Error:", error.response?.data || error.message);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.Message || "Something went wrong",
      });
      setIsLoading(false);
    } finally {
      if (!result?.isConfirmed) {
        setIsLoading(false);
      }
    }
  };

  const doReject = async (reason: string) => {
    const activeUser = userRef.current || user;
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/rejectEmpExit`,
        { Tran_id: formData?.Tran_id, Reject_Reason: reason, Stage: "HR" },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      setShowReject(false);
      if (response.data.Status == true) {
        Swal.fire({
          icon: "success",
          title: "Rejected",
          text: response.data.Message,
        }).then(() => {
          setFormData({});
          router.push("/payroll/employee-exit-process/hr-view");
        });
      } else {
        Swal.fire({ icon: "info", title: "Info!", text: response.data.Message });
      }
    } catch (error: any) {
      console.error("Error:", error.response?.data || error.message);
      Swal.fire({ icon: "error", title: "Error!", text: "Failed to reject" });
    } finally {
      setIsLoading(false);
    }
  };

  const AssetApi = () => {
    const activeUser = userRef.current || user;
    const url = `${process.env.NEXT_PUBLIC_URL}/asset/AssetViewEmployeeMaster?compcode=${activeUser?.Comp_Code}&EmpCode=${formData?.Emp_Code}`;
    window.open(url, "_blank");
  };

  const goToFullFinal = () => {
    const activeUser = userRef.current || user;
    const actualLeftDate =
      formData?.Actual_Left_Date || new Date().toISOString().split("T")[0];
    if (!actualLeftDate) {
      showSideAlert(
        "Actual Left Date not set yet — cannot open Full & Final.",
        "warning"
      );
      return;
    }

    setIsNavigating(true);
    const d = new Date(actualLeftDate);
    setFormData({
      ffPrefill: true,
      ffEmpCode: formData?.Emp_Code,
      ffMonth: String(d.getMonth() + 1),
      ffYear: String(d.getFullYear()),
      ffLocCode: formData?.Loc_Code || activeUser?.branch,
    });

    setTimeout(() => {
      router.push("/payroll/reports/full-final-salary-payslip");
      setTimeout(() => setIsNavigating(false), 500);
    }, 100);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 flex flex-wrap items-center gap-3">
          <div>
            <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {isReviewMode ? "Employee Exit — HR" : "Raise exit by HR"}
            </h1>
            <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
              Start an exit from HR (absconding, termination or a request received offline). It skips the HOD step.
            </p>
          </div>
          <StatusBadge status={formData?.Status} />
        </div>

        {formData?.Status === 4 && (
          <AButton
            type="button"
            variant="primary"
            size="sm"
            onClick={goToFullFinal}
            className="w-full sm:w-auto !h-10 !px-4 !text-sm !rounded-lg !bg-emerald-600 hover:!bg-emerald-700 cursor-pointer shrink-0"
          >
            Full & Final Settlement
          </AButton>
        )}
      </div>

      {/* Top 2-Column Layout (Matching Screenshot) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Left Column: Employee Picker + Department-wise NOC */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5">
          {/* Left Card: Employee Picker & Auto-filled Details */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5 block">
              Employee <span className="text-rose-500">*</span>
            </label>
            {isFreshMode ? (
              <Eselect
                key={`emp-${formData?.Tran_id || "new"}`}
                name="Emp_Code"
                option={EmployeeName}
                initialValue={formData?.Emp_Code}
                handleInputChange={handleInputChange}
                placeholder="Select an employee..."
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            ) : (
              <Einput
                key={`emp-${formData?.Tran_id || "new"}`}
                name="Emp_Code"
                type="text"
                value={formData?.Emp_Code || ""}
                handleInputChange={handleInputChange}
                disabled
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm sm:!text-md"
              />
            )}
            {isFreshMode && (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Employees with an open exit are not listed.
              </p>
            )}
          </div>

          {!formData?.Emp_Code ? (
            <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 p-6 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Pick an employee — their code, designation, department, contact and joining date fill in automatically.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1 block">
                  Employee Name
                </label>
                <Einput
                  name="Emp_Name"
                  type="text"
                  value={formData?.Emp_Name || ""}
                  handleInputChange={handleInputChange}
                  readOnly={true}
                  className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
                />
              </div>

              <div>
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1 block">
                  Email
                </label>
                <Einput
                  name="Email"
                  type="text"
                  value={formData?.Email || ""}
                  handleInputChange={handleInputChange}
                  readOnly={true}
                  className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
                />
              </div>

              <div>
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1 block">
                  Mobile No
                </label>
                <Einput
                  name="Mobile_no"
                  type="number"
                  value={formData?.Mobile_no || ""}
                  handleInputChange={handleInputChange}
                  readOnly={true}
                  className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
                />
              </div>

              <div>
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1 block">
                  Joining Date
                </label>
                <Einput
                  name="Joining_Date"
                  type="date"
                  value={formData?.Joining_Date || ""}
                  handleInputChange={handleInputChange}
                  readOnly={true}
                  className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
                />
              </div>

              <div>
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1 block">
                  Designation
                </label>
                <Eselect
                  name="Designation"
                  option={Designation}
                  initialValue={formData?.Designation}
                  handleInputChange={handleInputChange}
                  disabled
                  placeholder="—"
                  className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
                />
              </div>

              <div>
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1 block">
                  Department
                </label>
                <Eselect
                  name="Department"
                  option={Department}
                  initialValue={formData?.Department}
                  handleInputChange={handleInputChange}
                  disabled
                  placeholder="—"
                  className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1 block">
                  Address
                </label>
                <Einput
                  name="Address"
                  type="text"
                  value={formData?.Address || ""}
                  handleInputChange={handleInputChange}
                  readOnly={true}
                  className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
                />
              </div>
            </div>
          )}
          </div>

          {/* Department-wise NOC Table */}
          {!employeeHasBlockingRequest &&
            (isFreshMode ? !!formData?.Emp_Code : true) && (
              <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
                <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                  Department-wise NOC
                </h3>
                <DepartmentNocTable
                  departments={Department}
                  value={deptNoc}
                  onChange={setDeptNoc}
                  disabled={isLocked}
                />
              </div>
            )}
        </div>

        {/* Right Card: Exit Details (HR Decision) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Exit details
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Goes straight to HR clearance — no HOD step.
            </p>
          </div>

          {employeeHasBlockingRequest ? (
            <div className="rounded-xl border border-[#f59e0b]/40 bg-[#f59e0b]/10 p-4 text-xs sm:text-sm text-[#B45309] dark:text-[#fbbf24]">
              <p className="font-semibold">Active Exit Request Found</p>
              <p className="mt-1">
                This employee already has an active exit request (Status: {formData?.Status}). Please select a different employee.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                    Proposed left date <span className="text-rose-500">*</span>
                  </label>
                  <Einput
                    name="Actual_Left_Date"
                    type="date"
                    value={formData?.Actual_Left_Date || ""}
                    handleInputChange={handleInputChange}
                    disabled={isLocked}
                    className="!h-12 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-md"
                  />
                </div>

                <div>
                  <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                    Notice served
                  </label>
                  <div className="h-12 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center text-sm font-medium text-slate-700 dark:text-slate-200">
                    {formData?.Notice_Period || "—"}
                  </div>
                </div>
              </div>

              {ceoRequired && (
                <p className="text-xs text-purple-600 dark:text-purple-400">
                  ⚠️ This date will be sent to CEO for final approval and will update employee&apos;s Last Working Date upon CEO approval.
                </p>
              )}

              <div>
                <ATextArea
                  rows={3}
                  title="Reason for exit *"
                  name="HR_Reason"
                  value={formData?.HR_Reason || ""}
                  handleInputChange={handleInputChange}
                  disabled={isLocked}
                  placeholder="e.g. Employee resigned over email, relocating to Pune."
                />
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                <Acheckbox
                  label="NOC (No Objection Certificate)"
                  ShortName={true}
                  name="NOC_HR"
                  value={formData?.NOC_HR}
                  handleInputChange={handleInputChange}
                  disabled={isLocked}
                />
                <p className="text-[11px] text-slate-400 pl-6">
                  Mark if the department has already cleared.
                </p>
              </div>

              <AttachmentBox
                value={formData?.HR_Attachment}
                onChange={handleFileChange}
                disabled={isLocked}
                title="Attachment (optional)"
              />

              {formData?.Emp_Code && (
                <div className="flex flex-wrap gap-2">
                  <AButton
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={AssetApi}
                    className="!h-9 !px-3.5 !text-xs !rounded-lg cursor-pointer"
                  >
                    Asset
                  </AButton>
                  {formData?.Tran_id && (
                    <AButton
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={openExitInterview}
                      className="!h-9 !px-3.5 !text-xs !rounded-lg cursor-pointer"
                    >
                      Exit Interview
                    </AButton>
                  )}
                </div>
              )}

              {!isLocked ? (
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <AButton
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={HRSaveData}
                    className="w-full !h-11 !px-5 !text-sm !rounded-lg justify-center !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
                  >
                    {isFreshMode
                      ? "Submit & Complete"
                      : ceoRequired
                      ? "Approve & Send to CEO"
                      : "Approve & Complete"}
                  </AButton>

                  {isReviewMode && isPending && (
                    <AButton
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowReject(true)}
                      className="w-full sm:w-auto !h-11 !px-5 !text-sm !rounded-lg justify-center !border-rose-300 dark:!border-rose-800 !text-rose-600 dark:!text-rose-400 hover:!bg-rose-50 dark:hover:!bg-rose-950/30 cursor-pointer"
                    >
                      Reject
                    </AButton>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3 text-xs text-slate-600 dark:text-slate-300">
                  <p className="font-semibold">
                    {formData?.Status == 4
                      ? "Process Completed"
                      : formData?.Status == 3
                      ? "Awaiting CEO Approval"
                      : "This request cannot be edited"}
                  </p>
                  <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                    {formData?.Status == 4
                      ? "This exit process is completed and can no longer be edited."
                      : formData?.Status == 3
                      ? "HR has approved. Waiting on CEO to finalize the Actual Left Date."
                      : "This exit request is no longer editable."}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Rejected Banner */}
      {!employeeHasBlockingRequest && formData?.Status == 0 && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-800/40 bg-rose-50 dark:bg-rose-950/20 p-4 text-sm text-rose-700 dark:text-rose-300">
          <p className="font-semibold">
            Rejected at {formData?.Rejected_Stage} stage
          </p>
          <p className="mt-0.5">Reason: {formData?.Reject_Reason}</p>
        </div>
      )}

      {/* Employee's Submission (Review Mode) */}
      {!employeeHasBlockingRequest && formData?.Emp_Reason && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Employee&apos;s Submission
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5">
              <AttachmentBox
                value={formData?.Emp_Attachment}
                disabled
                title="Employee Attachment"
              />
            </div>
            <div className="md:col-span-7 space-y-3">
              <ATextArea
                rows={2}
                title="Reason"
                name="Emp_Reason"
                value={formData?.Emp_Reason}
                handleInputChange={handleInputChange}
                disabled
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[12px] text-slate-500 mb-1 block">
                    Left Date
                  </label>
                  <Einput
                    name="Left_Date"
                    type="date"
                    value={formData?.Left_Date || ""}
                    handleInputChange={handleInputChange}
                    disabled
                    className="!h-10 !rounded-lg !text-sm"
                  />
                </div>
                <div>
                  <label className="text-[12px] text-slate-500 mb-1 block">
                    Notice Period
                  </label>
                  <Einput
                    name="Notice_Period"
                    type="text"
                    value={formData?.Notice_Period || ""}
                    handleInputChange={handleInputChange}
                    disabled
                    className="!h-10 !rounded-lg !text-sm"
                  />
                </div>
                <div>
                  <label className="text-[12px] text-slate-500 mb-1 block">
                    Relieving Date
                  </label>
                  <Einput
                    name="Relieving_Date"
                    type="date"
                    value={formData?.Relieving_Date || ""}
                    handleInputChange={handleInputChange}
                    disabled
                    className="!h-10 !rounded-lg !text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HOD Decision (Review Mode) */}
      {!employeeHasBlockingRequest && formData?.HOD_Reason && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-[#B45309] dark:text-[#fbbf24]">
            HOD Decision
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5">
              <AttachmentBox
                value={formData?.HOD_Attachment}
                disabled
                title="HOD Attachment"
              />
            </div>
            <div className="md:col-span-7 space-y-3">
              <ATextArea
                rows={2}
                title="HOD Reason"
                name="HOD_Reason"
                value={formData?.HOD_Reason}
                handleInputChange={handleInputChange}
                disabled
              />
              <Acheckbox
                label="NOC (No Objection Certificate)"
                ShortName={true}
                name="NOC_HOD"
                value={formData?.NOC_HOD}
                handleInputChange={handleInputChange}
                disabled
              />
            </div>
          </div>
        </div>
      )}

      {/* CEO Decision (Review Mode) */}
      {!employeeHasBlockingRequest && ceoRequired && Number(formData?.Status) >= 3 && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wide text-purple-600 dark:text-purple-400">
            CEO Decision
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label className="text-[12px] text-slate-500 mb-1 block">
                Actual Left Date (set by CEO)
              </label>
              <Einput
                name="Actual_Left_Date"
                type="date"
                value={formData?.Actual_Left_Date || ""}
                handleInputChange={handleInputChange}
                disabled
                className="!h-10 !rounded-lg !text-sm"
              />
            </div>
            <div className="text-sm font-medium">
              {formData?.Status == 3 ? (
                <span className="text-purple-600 dark:text-purple-400">
                  Awaiting CEO approval — Last Working Date will update automatically once approved.
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400">
                  CEO approved. Last Working Date updated.
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <ExitInterviewModal
        isOpen={showExitInterview}
        onClose={() => setShowExitInterview(false)}
        Tran_id={formData?.Tran_id}
        Emp_Code={formData?.Emp_Code}
        Comp_Code={user?.Comp_Code}
        user={user}
      />

      <RejectModal
        open={showReject}
        onClose={() => setShowReject(false)}
        onConfirm={doReject}
        submitting={isLoading}
      />

      <HashloaderComponent isLoading={isLoading || isNavigating} />
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={hideToast}
      />
    </div>
  );
}
