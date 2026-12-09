"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  Printer,
  User,
  UserCheck,
  UserCog,
} from "lucide-react";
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

function getInitials(name: any) {
  if (!name) return "EE";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return String(name).substring(0, 2).toUpperCase();
}

function formatDate(dateString: string) {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "N/A";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

function numberToWords(num: number): string {
  if (num === 0) return "Zero Only";
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const convertBelowThousand = (n: number) => {
    let str = "";
    if (n >= 100) {
      str += ones[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + " ";
      n %= 10;
    }
    if (n > 0) {
      str += ones[n] + " ";
    }
    return str.trim();
  };

  let result = "";
  if (num >= 10000000) {
    result += convertBelowThousand(Math.floor(num / 10000000)) + " Crore ";
    num %= 10000000;
  }
  if (num >= 100000) {
    result += convertBelowThousand(Math.floor(num / 100000)) + " Lakh ";
    num %= 100000;
  }
  if (num >= 1000) {
    result += convertBelowThousand(Math.floor(num / 1000)) + " Thousand ";
    num %= 1000;
  }
  if (num > 0) {
    result += convertBelowThousand(num);
  }
  return result.trim() + " Only";
}

function amountInWords(amount: number) {
  if (amount === 0) return "Zero Only";
  if (amount < 0) return `Minus ${numberToWords(Math.round(Math.abs(amount)))}`;
  return numberToWords(Math.round(amount));
}

function AttachmentBoxCEO({
  value,
  title = "Attachment",
}: {
  value: any;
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

      <div className="flex w-full h-36 sm:h-40 items-center justify-center p-3 opacity-85">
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
          <div className="text-slate-400 flex flex-col items-center gap-1 text-center">
            <MdAttachFile className="text-xl" />
            <span className="text-xs font-medium">No attachment</span>
          </div>
        )}
      </div>
    </div>
  );
}

function CollapsibleSection({
  title,
  icon,
  children,
  defaultOpen = true,
  accentClass = "text-indigo-600 dark:text-indigo-400",
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  accentClass?: string;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => e.key === "Enter" && setIsOpen(!isOpen)}
        className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
      >
        <div className={`flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wide ${accentClass}`}>
          {icon}
          <span>{title}</span>
        </div>
        <span className="text-slate-400">
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </div>
      {isOpen && <div className="p-4 sm:p-5">{children}</div>}
    </div>
  );
}

function DepartmentNocTable({
  departments,
  value,
}: {
  departments: any[];
  value: any[];
}) {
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
        Cell: ({ value: nocVal }: any) => {
          const isYes = nocVal === "Yes";
          return (
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
                isYes
                  ? "!bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-400 !border-emerald-500/30"
                  : "!bg-rose-500/15 !text-rose-700 dark:!text-rose-400 !border-rose-500/30"
              }`}
            >
              {isYes ? "Yes" : "No"}
            </span>
          );
        },
      },
      {
        Header: "Deduction Amount",
        accessor: "deduction",
        align: "center",
        Cell: ({ value: ded }: any) => (
          <span className="tabular-nums">{ded || "0.00"}</span>
        ),
      },
      {
        Header: "Remark",
        accessor: "remark",
        align: "left",
        Cell: ({ value: rem }: any) => <span>{rem || "—"}</span>,
      },
    ],
    []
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
      height="260px"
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
  Comp_Code,
  user,
}: {
  isOpen: boolean;
  onClose: () => void;
  Tran_id: any;
  Comp_Code: any;
  user: any;
}) {
  const [formData, setFormData] = useState<any>({
    Comp_Name: "",
    Employee: null,
    Questions: [],
  });
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && Tran_id) {
      fetchFormData();
    }
  }, [isOpen, Tran_id]);

  const fetchFormData = async () => {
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
        setIsCompleted(
          data.Employee?.Exit_Interview_Completed === 1 ||
            data.Employee?.Exit_Interview_Completed === true
        );
        if (data.Employee?.Profile_Image) {
          setProfileImageUrl(
            `https://erp.autovyn.com/backend/fetch?filePath=${data.Employee.Profile_Image}`
          );
        } else {
          setProfileImageUrl(null);
        }
      }
    } catch (error) {
      console.error("Error fetching form data:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to load exit interview form",
      });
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
          handleInputChange={() => {}}
          disabled={true}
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
          handleInputChange={() => {}}
          placeholder="Select an option..."
          disabled={true}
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
              disabled={true}
              className={`!h-9 !px-3.5 !text-xs !rounded-lg ${
                value === opt
                  ? "!bg-indigo-600 !text-white !border-indigo-600"
                  : "!text-slate-600 dark:!text-slate-400"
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
          <div className="relative text-center border-b border-slate-200 dark:border-slate-800 pb-4">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {formData.Comp_Name || "Company"}
            </h3>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
              EXIT INTERVIEW FORM
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              (To be filled by the outgoing employee)
            </p>
            {profileImageUrl && (
              <div className="hidden sm:block absolute right-0 top-1/2 -translate-y-1/2">
                <img
                  src={profileImageUrl}
                  alt="Employee Profile"
                  className="w-20 h-20 rounded-full object-cover border-2 border-indigo-500 shadow-sm"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
            )}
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

          <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
            <AButton
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="!h-10 !px-5 !text-sm !rounded-lg cursor-pointer"
            >
              Close
            </AButton>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function CeoApprovalPage() {
  const user = useCurrentUser() as any;
  const userRef = useRef<any>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const { toast, hideToast } = useToast();
  const { formData, setFormData } = useFormData();
  const router = useRouter();
  const componentRef = useRef<HTMLDivElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [Department, setDepartment] = useState<any[]>([]);
  const [deptNoc, setDeptNoc] = useState<any[]>([]);
  const [showExitInterview, setShowExitInterview] = useState(false);
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [Data, setData] = useState<any[] | null>(null);
  const [showButtonClicked, setShowButtonClicked] = useState(false);

  useEffect(() => {
    if (formData?.Department_NOC) {
      try {
        setDeptNoc(JSON.parse(formData.Department_NOC));
      } catch {
        setDeptNoc([]);
      }
    }
  }, [formData?.Tran_id, formData?.Department_NOC]);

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
      setFormData({ ...response.data?.Result, Loc_Code: activeUser?.branch });
    } catch (error: any) {
      console.error("Error:", error.response?.data || error.message);
    }
  };

  const fetchDepartments = async () => {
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
      setDepartment(response.data?.data?.DIVISION || []);
    } catch (error) {
      console.error("Error fetching departments:", error);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      fetchDepartments();
      if (formData?.Tran_id) {
        getDataByTran(formData.Tran_id);
      }
    }
  }, [user?.Comp_Code]);

  const handleInputChange = (name: any, value: any) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const isPending = Number(formData?.Status) === 3;
  const isCompleted = Number(formData?.Status) === 4;
  const isRejected = Number(formData?.Status) === 0;
  const isLocked = !isPending;

  const openExitInterview = () => {
    if (!formData?.Tran_id) {
      showSideAlert("Please save the exit request first.", "warning");
      return;
    }
    setShowExitInterview(true);
  };

  const CEOSaveData = async () => {
    const activeUser = userRef.current || user;
    if (!formData?.Actual_Left_Date) {
      showSideAlert("Please Enter The Actual Left Date", "warning");
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/saveempexitByCEO`,
        { formData },
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );
      if (response.data.Status == true) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: response.data.Message,
        }).then(() => {
          setFormData({});
          router.push("/payroll/employee-exit-process/ceo-view");
        });
      } else {
        Swal.fire({ icon: "info", title: "Info!", text: response.data.Message });
      }
    } catch (error: any) {
      console.error("Error:", error.response?.data || error.message);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.Message || "Something went wrong",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const doReject = async (reason: string) => {
    const activeUser = userRef.current || user;
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/rejectEmpExit`,
        { Tran_id: formData?.Tran_id, Reject_Reason: reason, Stage: "CEO" },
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
          router.push("/payroll/employee-exit-process/ceo-view");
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

  const printOnePager = () => {
    if (!componentRef.current) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Full & Final Payslip</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 16px; color: #000; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; }
            th, td { border-bottom: 1px solid #ddd; padding: 4px 6px; }
            .box { border: 1px solid #000; padding: 12px; margin-bottom: 16px; }
            .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
          </style>
        </head>
        <body>
          ${componentRef.current.innerHTML}
          <script>
            window.onload = function() { window.print(); window.close(); };
          <\/script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const generateOnePagerPDF = async () => {
    const activeUser = userRef.current || user;
    if (!formData?.Emp_Code) {
      showSideAlert("No employee data found", "warning");
      return;
    }

    setIsPdfLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/FullFinalPaySlip`,
        {
          location: activeUser?.branch,
          department: "",
          empcode: [formData.Emp_Code],
          dateFrom:
            formData.Left_Date || new Date().toISOString().split("T")[0],
          dateto:
            formData.Actual_Left_Date ||
            formData.Left_Date ||
            new Date().toISOString().split("T")[0],
          employeeType: "",
          EmpType: "",
        },
        { headers: { compcode: activeUser?.Comp_Code } }
      );

      const resData = response.data?.data;
      if (resData && resData.length > 0) {
        setData(resData);
        setShowButtonClicked(true);
        setTimeout(() => {
          printOnePager();
        }, 300);
      } else {
        showSideAlert("No data found for this employee", "warning");
      }
    } catch (error) {
      console.error("Error generating one pager:", error);
      Swal.fire("Error", "Failed to generate one pager", "error");
    } finally {
      setIsPdfLoading(false);
    }
  };

  const steps = useMemo(() => {
    const st = Number(formData?.Status);
    return [
      { id: 1, label: "Request", done: st >= 1 || st === 0, active: false },
      { id: 2, label: "HOD approval", done: st >= 2 || (st === 0 && !!formData?.HOD_Reason), active: st === 1 },
      { id: 3, label: "HR clearance", done: st >= 3 || (st === 0 && !!formData?.HR_Reason), active: st === 2 },
      { id: 4, label: "CEO approval", done: st >= 4, active: st === 3 },
      { id: 5, label: "Exit complete", done: st === 4, active: st === 4 },
    ];
  }, [formData?.Status, formData?.HOD_Reason, formData?.HR_Reason]);

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {isPending ? "CEO approval" : "CEO view"}
            </h1>
            <StatusBadge status={formData?.Status} />
          </div>
          <p className="text-xs sm:text-md text-slate-500 dark:text-slate-400 mt-0.5">
            Review the employee&apos;s exit trail and record the final CEO decision.
          </p>
        </div>

        {formData?.Emp_Code && (
          <AButton
            type="button"
            variant="outline"
            size="sm"
            onClick={generateOnePagerPDF}
            disabled={isPdfLoading}
            className="w-full sm:w-auto !h-10 !px-4 !text-sm !rounded-lg justify-center cursor-pointer shrink-0"
          >
            <Printer className="w-3.5 h-3.5 mr-1.5" />
            {isPdfLoading ? "Loading..." : "One Pager PDF"}
          </AButton>
        )}
      </div>

      {/* Progress Stepper Card (Matching Screenshot) */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-x-auto">
        <div className="flex items-center justify-between min-w-[540px] gap-2">
          {steps.map((step, idx) => (
            <React.Fragment key={step.id}>
              <div className="flex items-center gap-2.5 shrink-0">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${
                    step.done
                      ? "bg-emerald-600 text-white"
                      : step.active
                      ? "bg-[#4338CA] text-white ring-4 ring-indigo-500/20"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {step.done ? <Check className="w-4 h-4 stroke-[3]" /> : step.id}
                </div>
                <span
                  className={`text-sm sm:text-base font-semibold ${
                    step.active
                      ? "text-indigo-600 dark:text-indigo-400"
                      : step.done
                      ? "text-slate-900 dark:text-white"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`h-[2px] flex-1 rounded-full ${
                    step.done
                      ? "bg-emerald-500/70"
                      : "bg-slate-200 dark:bg-slate-800"
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Main 2-Column Layout (Matching Screenshot) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Left Column: Employee Summary + Case History */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5">
          {/* Employee Summary Card */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm shrink-0">
                  {getInitials(formData?.Emp_Name)}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                    {formData?.Emp_Name || "—"}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {formData?.Emp_Code || "—"} · {formData?.Designation || "—"} ·{" "}
                    {formData?.Department_label || "—"}
                  </p>
                </div>
              </div>
              <StatusBadge status={formData?.Status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  className="!h-10 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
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
                  className="!h-10 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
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
                  className="!h-10 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
                />
              </div>
              <div>
                <label className="text-[12px] text-slate-500 dark:text-slate-400 mb-1 block">
                  Address
                </label>
                <Einput
                  name="Address"
                  type="text"
                  value={formData?.Address || ""}
                  handleInputChange={handleInputChange}
                  readOnly={true}
                  className="!h-10 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
                />
              </div>
            </div>
          </div>

          {/* Rejected Status */}
          {isRejected && formData?.Reject_Reason && (
            <div className="rounded-2xl border border-rose-200 dark:border-rose-800/40 bg-rose-50 dark:bg-rose-950/20 p-4 text-sm text-rose-700 dark:text-rose-300">
              <p className="font-semibold">
                Rejected at {formData?.Rejected_Stage} stage
              </p>
              <p className="mt-0.5">Reason: {formData?.Reject_Reason}</p>
            </div>
          )}

          {/* Employee's Submission */}
          {formData?.Emp_Reason && (
            <CollapsibleSection
              title="Employee's Submission"
              icon={<User className="w-4 h-4" />}
              defaultOpen={true}
              accentClass="text-indigo-600 dark:text-indigo-400"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5">
                  <AttachmentBoxCEO
                    value={formData?.Emp_Attachment}
                    title="Employee Attachment"
                  />
                </div>
                <div className="md:col-span-7 space-y-3">
                  <ATextArea
                    rows={2}
                    title="Reason"
                    name="Emp_Reason"
                    value={formData?.Emp_Reason || ""}
                    handleInputChange={handleInputChange}
                    disabled
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[12px] text-slate-500 mb-1 block">
                        Left Date
                      </label>
                      <Einput
                        name="Left_Date"
                        type="date"
                        value={formData?.Left_Date || ""}
                        handleInputChange={handleInputChange}
                        readOnly={true}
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
                        readOnly={true}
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
                        readOnly={true}
                        className="!h-10 !rounded-lg !text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-[12px] text-slate-500 mb-1 block">
                        Exit Feedback
                      </label>
                      <Einput
                        name="Exit_Feedback"
                        type="text"
                        value={formData?.Exit_Feedback || ""}
                        handleInputChange={handleInputChange}
                        readOnly={true}
                        className="!h-10 !rounded-lg !text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CollapsibleSection>
          )}

          {/* HOD Decision */}
          {formData?.HOD_Reason && (
            <CollapsibleSection
              title="HOD Decision"
              icon={<UserCheck className="w-4 h-4" />}
              defaultOpen={true}
              accentClass="text-[#B45309] dark:text-[#fbbf24]"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-5">
                  <AttachmentBoxCEO
                    value={formData?.HOD_Attachment}
                    title="HOD Attachment"
                  />
                </div>
                <div className="md:col-span-7 space-y-3">
                  <ATextArea
                    rows={2}
                    title="HOD Reason"
                    name="HOD_Reason"
                    value={formData?.HOD_Reason || ""}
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
            </CollapsibleSection>
          )}

          {/* HR Decision */}
          {formData?.HR_Reason && (
            <CollapsibleSection
              title="HR Decision"
              icon={<UserCog className="w-4 h-4" />}
              defaultOpen={true}
              accentClass="text-sky-600 dark:text-sky-400"
            >
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-5">
                    <AttachmentBoxCEO
                      value={formData?.HR_Attachment}
                      title="HR Attachment"
                    />
                  </div>
                  <div className="md:col-span-7 space-y-3">
                    <ATextArea
                      rows={2}
                      title="HR Reason"
                      name="HR_Reason"
                      value={formData?.HR_Reason || ""}
                      handleInputChange={handleInputChange}
                      disabled
                    />
                    <Acheckbox
                      label="NOC (No Objection Certificate)"
                      ShortName={true}
                      name="NOC_HR"
                      value={formData?.NOC_HR}
                      handleInputChange={handleInputChange}
                      disabled
                    />
                    <div className="flex flex-wrap gap-2 pt-1">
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
                          <FileText className="w-3.5 h-3.5 mr-1.5" />
                          Exit Interview
                        </AButton>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Department-wise NOC
                  </p>
                  <DepartmentNocTable departments={Department} value={deptNoc} />
                </div>
              </div>
            </CollapsibleSection>
          )}
        </div>

        {/* Right Column: CEO Decision Card */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              CEO decision
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Confirm the employee&apos;s final working date to complete the exit.
            </p>
          </div>

          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              {isPending ? (
                <>
                  Actual Left Date <span className="text-rose-500">*</span>
                </>
              ) : (
                "Actual Left Date (Approved by CEO)"
              )}
            </label>
            <Einput
              name="Actual_Left_Date"
              type="date"
              value={formData?.Actual_Left_Date || ""}
              handleInputChange={handleInputChange}
              readOnly={isLocked}
              className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
            />
            {isPending && (
              <p className="text-xs text-purple-600 dark:text-purple-400 mt-1.5">
                ⚠️ This date will update the employee&apos;s Last Working Date in the system
              </p>
            )}
            {isCompleted && formData?.Actual_Left_Date && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1.5">
                ✅ Last Working Date set to:{" "}
                {new Date(formData.Actual_Left_Date).toLocaleDateString("en-GB")}
              </p>
            )}
          </div>

          {isPending && (
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <AButton
                type="button"
                variant="primary"
                size="sm"
                onClick={CEOSaveData}
                className="w-full !h-11 !px-5 !text-sm !rounded-lg justify-center !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
              >
                Approve & Complete
              </AButton>
              <AButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowReject(true)}
                className="w-full sm:w-auto !h-11 !px-5 !text-sm !rounded-lg justify-center !border-rose-300 dark:!border-rose-800 !text-rose-600 dark:!text-rose-400 hover:!bg-rose-50 dark:hover:!bg-rose-950/30 cursor-pointer"
              >
                Reject
              </AButton>
            </div>
          )}

          {isCompleted && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-semibold text-sm text-slate-900 dark:text-white">
                Process Completed
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                This exit process is completed. Viewing only — no further action is available here.
              </p>
            </div>
          )}

          {isRejected && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-800/40 bg-rose-50 dark:bg-rose-950/20 p-3.5 text-xs text-rose-700 dark:text-rose-300 space-y-1">
              <p className="font-semibold text-sm">Request Rejected</p>
              <p>Reason: {formData?.Reject_Reason || "N/A"}</p>
            </div>
          )}
        </div>
      </div>

      {/* One Pager Print Component (Hidden) */}
      {showButtonClicked && Data && Data.length > 0 && (
        <div style={{ display: "none" }}>
          <div ref={componentRef} className="p-6 text-[11px] leading-tight bg-white">
            {Data.map((employeeDataItem: any, index: number) => {
              const employeeEarnings = [...(employeeDataItem?.earnings || [])];
              const employeeDeductions = [
                ...(employeeDataItem?.deductions || []),
              ];

              const hasHead = (array: any[], headName: string) =>
                array.some((item) =>
                  item.head?.toLowerCase().includes(headName.toLowerCase())
                );

              if (
                employeeDataItem.Bonus_Payable > 0 &&
                !hasHead(employeeEarnings, "bonus")
              ) {
                employeeEarnings.push({
                  head: "Bonus Payable",
                  amount: Number(employeeDataItem.Bonus_Payable),
                });
              }
              if (
                employeeDataItem.Notice_Pay_Lieu > 0 &&
                !hasHead(employeeEarnings, "notice pay lieu")
              ) {
                employeeEarnings.push({
                  head: "Salary in Lieu of Notice",
                  amount: Number(employeeDataItem.Notice_Pay_Lieu),
                });
              }
              if (
                employeeDataItem.Other_Payable > 0 &&
                !hasHead(employeeEarnings, "other payable")
              ) {
                employeeEarnings.push({
                  head: "Other Payable",
                  amount: Number(employeeDataItem.Other_Payable),
                });
              }
              if (
                employeeDataItem.Other_Outstanding > 0 &&
                !hasHead(employeeDeductions, "other outstanding")
              ) {
                employeeDeductions.push({
                  head: "Other Outstanding Recoverable",
                  amount: Number(employeeDataItem.Other_Outstanding),
                });
              }
              if (
                employeeDataItem.Notice_Pay_Deduction > 0 &&
                !hasHead(employeeDeductions, "notice pay")
              ) {
                employeeDeductions.push({
                  head: "Notice Pay Deduction",
                  amount: Number(employeeDataItem.Notice_Pay_Deduction),
                });
              }

              const totalEarnings = employeeEarnings
                .filter((e) => Number(e.amount) > 0)
                .reduce((sum, e) => sum + Number(e.amount), 0);
              const totalDeductions = employeeDeductions
                .filter((d) => Number(d.amount) > 0)
                .reduce((sum, d) => sum + Number(d.amount), 0);
              const finalSettlement = totalEarnings - totalDeductions;

              return (
                <div
                  key={index}
                  style={{
                    pageBreakAfter:
                      index < Data.length - 1 ? "always" : "auto",
                    pageBreakInside: "avoid",
                  }}
                >
                  <div className="box">
                    <div style={{ textAlign: "center", marginBottom: "10px" }}>
                      <p style={{ fontSize: "15px", fontWeight: "bold", margin: 0 }}>
                        {employeeDataItem?.comp_name || "Company Name"}
                      </p>
                      <p style={{ fontSize: "10px", fontWeight: "bold", margin: "4px 0" }}>
                        {employeeDataItem?.Comp_Address || ""}
                      </p>
                      <p style={{ fontSize: "12px", fontWeight: "bold", marginTop: "8px" }}>
                        Full & Final Payslip for {employeeDataItem?.["Employee Name"]}
                      </p>
                    </div>

                    <div className="box grid2" style={{ fontSize: "10px" }}>
                      <div>
                        <p><strong>Branch :</strong> {employeeDataItem?.Branch}</p>
                        <p><strong>Designation :</strong> {employeeDataItem?.Designation}</p>
                        <p><strong>Employee Name :</strong> {employeeDataItem?.["Employee Name"]}</p>
                        <p><strong>Last Working Date :</strong> {formatDate(employeeDataItem?.["Last Working Date"])}</p>
                        <p><strong>Days Worked :</strong> {employeeDataItem?.["Days Paid"]}</p>
                        <p><strong>LOP Days :</strong> {employeeDataItem?.ABSENTVALUE || 0}</p>
                      </div>
                      <div>
                        <p><strong>Department :</strong> {employeeDataItem?.Department}</p>
                        <p><strong>Employee Code :</strong> {employeeDataItem?.["Employee Code"]}</p>
                        <p><strong>Date of Joining :</strong> {formatDate(employeeDataItem?.["Joining Date"])}</p>
                        <p><strong>PF Account No. :</strong> {employeeDataItem?.pfnumber}</p>
                        <p><strong>UAN Number :</strong> {employeeDataItem?.UAN_NO}</p>
                        <p><strong>Bank Account :</strong> {employeeDataItem?.["Account No"] || "N/A"}</p>
                      </div>
                    </div>

                    <div className="grid2" style={{ marginTop: "8px" }}>
                      <div className="box" style={{ margin: 0 }}>
                        <div style={{ fontWeight: "bold", marginBottom: "4px" }}>Earnings</div>
                        <table>
                          <thead>
                            <tr>
                              <th style={{ textAlign: "left" }}>Particulars</th>
                              <th style={{ textAlign: "right" }}>Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {employeeEarnings
                              .filter((e) => Number(e.amount) > 0)
                              .map((e, i) => (
                                <tr key={i}>
                                  <td>{e.head}</td>
                                  <td style={{ textAlign: "right" }}>
                                    {Number(e.amount).toFixed(2)}
                                  </td>
                                </tr>
                              ))}
                            <tr>
                              <td><strong>Total Earnings :</strong></td>
                              <td style={{ textAlign: "right" }}>
                                <strong>{totalEarnings.toFixed(2)}</strong>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="box" style={{ margin: 0 }}>
                        <div style={{ fontWeight: "bold", marginBottom: "4px" }}>Deductions</div>
                        <table>
                          <thead>
                            <tr>
                              <th style={{ textAlign: "left" }}>Particulars</th>
                              <th style={{ textAlign: "right" }}>Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {employeeDeductions
                              .filter((d) => Number(d.amount) > 0)
                              .map((d, i) => (
                                <tr key={i}>
                                  <td>{d.head}</td>
                                  <td style={{ textAlign: "right" }}>
                                    {Number(d.amount).toFixed(2)}
                                  </td>
                                </tr>
                              ))}
                            <tr>
                              <td><strong>Total Deductions :</strong></td>
                              <td style={{ textAlign: "right" }}>
                                <strong>{totalDeductions.toFixed(2)}</strong>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="box" style={{ marginTop: "8px", fontWeight: "bold", display: "flex", justifyContent: "space-between" }}>
                      <span>
                        Final Settlement Payable (In words) : {amountInWords(Math.round(finalSettlement))}
                      </span>
                      <span>
                        Final Settlement Payable : ₹ {finalSettlement.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ExitInterviewModal
        isOpen={showExitInterview}
        onClose={() => setShowExitInterview(false)}
        Tran_id={formData?.Tran_id}
        Comp_Code={user?.Comp_Code}
        user={user}
      />

      <RejectModal
        open={showReject}
        onClose={() => setShowReject(false)}
        onConfirm={doReject}
        submitting={isLoading}
      />

      <HashloaderComponent isLoading={isLoading || isPdfLoading} />
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        onClose={hideToast}
      />
    </div>
  );
}

