"use client";

import React, { useState, useCallback, useEffect, useMemo, useRef } from "react";
import {
  Database,
  AlertCircle,
  Hash,
  CheckCircle2,
  XCircle,
  Info,
  PlusCircle,
  X,
  Loader2,
  Save,
  Plus,
  ArrowRightLeft,
  Pencil,
  Power,
  RefreshCw,
} from "lucide-react";
import axios, { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { Tree } from "antd";
import { GrUserAdmin } from "react-icons/gr";

import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import { treeData } from "@/constant/MobileAppRights";
import { getFormConfig, FieldConfig, MiscFormConfig } from "./misc_form_config";

const BASE_URL = process.env.NEXT_PUBLIC_URL;

const MISC_TYPE_MAPPING: Record<string, string> = {
  "95": "Employee Designation",
  "610": "Deduction Master",
  "654": "PF Percentage Master",
  "657": "Marital Status",
  "666": "EMP Notice Period Master",
  "92": "Mis Punch Master",
  "91": "Region Master",
  "90": "Employee Shift Master",
  "1": "District Master",
  "3": "State Master",
  "687": "Uniform category",
  "672": "Emp grade master",
  "670": "Emp sepration categaory master",
  "669": "Emp resigned status master",
  "668": "Emp exit interview done master",
  "667": "Emp sepration mode master",
  "662": "Emp punch type master",
  "661": "Evaluation criteria master",
  "93": "Misspunch/leave remark",
  "81": "Employee section",
  "68": "Employee department",
  "18": "Payment mode master",
  "17": "Enquiry source master",
  "1001": "Mobile Rights",
  "1002": "Default Shift Master",
};

const MISC_TYPE_DESC: Record<string, string> = {
  "11": "Department Master (Links with EMPLOYEEMASTER.DEPT, Expense.Dept)",
  "17": "Enquiry Source Master (Walk-in, Digital, Referral, Social Media)",
  "18": "Payment Mode Master (Cash, UPI, NEFT, Cheque, RTGS)",
  "92": "Leave Master & Policy (Casual Leave, Half Day Leave, Sick Leave, Privilege Leave)",
  "95": "Employee Designation (Links with EMPLOYEEMASTER.DESG)",
  "610": "Deduction Master",
  "657": "Marital Status",
  "666": "EMP Notice Period Master",
  "1001": "Mobile Rights (Transfers to Mobile_Rights table where Emp_Code = '0')",
  "1002": "Default Shift Master (Default shift for new employees)",
};

interface ColumnInfo {
  ColumnName: string;
  DataType: string;
  MaxLength: number | null;
}

interface APIResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  columns?: ColumnInfo[];
  total_transferred?: number;
  total_skipped?: number;
}

type MiscRecord = Record<string, any>;

interface MiscTypeItem {
  Misc_Type: number;
}

const buildHeaders = (user?: any) => {
  const compcode =
    user?.Comp_Code || user?.compcode || user?.CompCode || user?.branch || "";
  const token = user?.token || user?.email || "";
  const authHeader = token
    ? String(token).startsWith("Bearer ")
      ? String(token)
      : `Bearer ${token}`
    : "";
  return {
    accept: "application/json",
    compcode: String(compcode || ""),
    name: user?.name || user?.userName || "",
    authorization: authHeader,
    user_code: String(
      user?.id || user?.user_code || user?.User_Code || user?.userCode || "1"
    ),
    "Content-Type": "application/json",
  };
};

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const d = (error as AxiosError<any>).response?.data;
    if (d?.message) return d.message;
    if (d?.error) return d.error;
    return (error as AxiosError).message || "Request failed.";
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
};

const SKIP_COLUMNS = [
  "Misc_Type",
  "Export_Type",
  "ServerId",
  "Server_Id",
  "Loc_code",
  "UTD",
];

function renderCell(
  col: ColumnInfo,
  val: any,
  formConfig?: MiscFormConfig | null
) {
  if (val === null || val === undefined || val === "") {
    return <span className="text-slate-300 dark:text-slate-600">—</span>;
  }
  if (col.ColumnName === "Misc_Code") {
    return (
      <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-md font-bold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
        {val}
      </span>
    );
  }
  if (col.ColumnName === "Misc_Name") {
    return (
      <span className="font-semibold text-slate-900 dark:text-white">
        {String(val)}
      </span>
    );
  }
  if (formConfig) {
    const fieldConf = formConfig.fields.find((f) => f.key === col.ColumnName);
    if (fieldConf?.type === "select" && fieldConf.options) {
      const opt = fieldConf.options.find(
        (o) => String(o.value) === String(val)
      );
      if (opt) {
        return (
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
            {opt.label}
          </span>
        );
      }
    }
  }
  if (["datetime", "date", "datetime2", "smalldatetime"].includes(col.DataType)) {
    try {
      return (
        <span className="text-slate-500">
          {new Date(val).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </span>
      );
    } catch {
      return <span>{String(val)}</span>;
    }
  }
  return <span>{String(val)}</span>;
}

// ── Create Modal ───────────────────────────────────────────
function CreateModalHeader({
  onClose,
  onSuccess,
  user,
  initialMiscType,
}: {
  onClose: () => void;
  onSuccess: (name: string) => void;
  user: any;
  initialMiscType?: string | null;
}) {
  const [selectedMiscType, setSelectedMiscType] = useState<string>(
    initialMiscType && initialMiscType !== "1001" ? initialMiscType : ""
  );
  const [form, setForm] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formConfig = selectedMiscType ? getFormConfig(selectedMiscType) : null;

  useEffect(() => {
    if (formConfig) {
      const f: Record<string, any> = {};
      formConfig.fields.forEach((field) => {
        f[field.key] = "";
      });
      setForm(f);
    }
  }, [selectedMiscType]);

  const miscTypeOptions = useMemo(
    () =>
      Object.entries(MISC_TYPE_MAPPING)
        .filter(([code]) => code !== "1001")
        .sort(([a], [b]) => parseInt(a, 10) - parseInt(b, 10))
        .map(([code, name]) => ({ value: code, label: `${code} - ${name}` })),
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMiscType || selectedMiscType === "1001") {
      setError("Please select a valid Misc Type");
      return;
    }
    if (!formConfig) return;
    for (const field of formConfig.fields) {
      if (field.required && !String(form[field.key] ?? "").trim()) {
        setError(`"${field.label}" is required.`);
        return;
      }
    }

    setLoading(true);
    setError(null);
    try {
      const payload: Record<string, any> = {
        Misc_Type: selectedMiscType,
        ...form,
      };
      Object.keys(payload).forEach((k) => {
        if (
          payload[k] === "" ||
          payload[k] === null ||
          payload[k] === undefined
        ) {
          delete payload[k];
        }
      });

      const res = await axios.post<APIResponse>(
        `${BASE_URL}/DefaultMaster/create`,
        payload,
        { headers: buildHeaders(user), timeout: 30000 }
      );
      if (res.data.success) {
        onSuccess(form.Misc_Name || "Record");
      } else {
        setError(res.data.message || "Something went wrong");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Create new record
            </h2>
            <p className="text-xs text-slate-500">
              Pick the list this record belongs to
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Eselect
            title="Misc type"
            redlabel="*"
            name="selectedMiscType"
            option={miscTypeOptions}
            initialValue={selectedMiscType}
            handleInputChange={(_n: string, v: string) => {
              setSelectedMiscType(v);
              setError(null);
            }}
          />

          {selectedMiscType && (
            <div className="flex items-center gap-2 rounded-lg bg-indigo-50/70 dark:bg-indigo-900/20 px-3 py-2 text-xs text-indigo-700 dark:text-indigo-300">
              <Hash size={13} />
              <span>
                Misc code is generated automatically for type{" "}
                <strong>{selectedMiscType}</strong>.
              </span>
            </div>
          )}

          {formConfig &&
            formConfig.fields.map((field: FieldConfig) => (
              <div key={field.key}>
                {field.type === "select" ? (
                  <Eselect
                    title={field.label}
                    redlabel={field.required ? "*" : ""}
                    name={field.key}
                    option={(field.options || []).map((o) => ({
                      value: String(o.value),
                      label: o.label,
                    }))}
                    initialValue={String(form[field.key] ?? "")}
                    handleInputChange={(k: string, v: string) =>
                      setForm((prev) => ({ ...prev, [k]: v }))
                    }
                  />
                ) : (
                  <Einput
                    title={field.label}
                    redlabel={field.required ? "*" : ""}
                    type={field.type === "textarea" ? "text" : field.type}
                    name={field.key}
                    value={String(form[field.key] ?? "")}
                    handleInputChange={(k: string, v: string) =>
                      setForm((prev) => ({ ...prev, [k]: v }))
                    }
                    placeholder={field.placeholder}
                  />
                )}
                {field.hint && (
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                    <Info size={10} />
                    {field.hint}
                  </p>
                )}
              </div>
            ))}

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <AButton type="button" variant="outline" onClick={onClose}>
              Cancel
            </AButton>
            <AButton
              type="submit"
              variant="primary"
              disabled={loading || !selectedMiscType}
            >
              {loading ? "Saving..." : "Save record"}
            </AButton>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Edit Modal ─────────────────────────────────────────────
function EditModal({
  onClose,
  onSuccess,
  user,
  selectedMiscType,
  record,
  visibleColumns = [],
}: {
  onClose: () => void;
  onSuccess: (name: string) => void;
  user: any;
  selectedMiscType: string;
  record: MiscRecord;
  visibleColumns?: ColumnInfo[];
}) {
  const formConfig = getFormConfig(selectedMiscType);
  const editableFields: FieldConfig[] = useMemo(() => {
    const fields = [...(formConfig?.fields || [])];
    const existingKeys = new Set(fields.map((f) => f.key.toLowerCase()));
    visibleColumns.forEach((col) => {
      const colKey = col.ColumnName;
      const lower = colKey.toLowerCase();
      if (
        !existingKeys.has(lower) &&
        !SKIP_COLUMNS.map((s) => s.toLowerCase()).includes(lower) &&
        lower !== "misc_code"
      ) {
        fields.push({
          key: colKey,
          label: colKey,
          type:
            col.DataType === "date" || col.DataType.includes("datetime")
              ? "date"
              : col.DataType === "int"
              ? "number"
              : "text",
          required: false,
          maxLength: col.MaxLength || 100,
        });
        existingKeys.add(lower);
      }
    });
    return fields;
  }, [formConfig, visibleColumns]);

  const [form, setForm] = useState<Record<string, any>>(() => {
    const initial: Record<string, any> = {};
    editableFields.forEach((field) => {
      const matchedKey = Object.keys(record).find(
        (k) => k.toLowerCase() === field.key.toLowerCase()
      );
      let val = matchedKey !== undefined ? record[matchedKey] : "";
      if (field.type === "date" && val) {
        try {
          const d = new Date(val);
          if (!isNaN(d.getTime())) val = d.toISOString().split("T")[0];
        } catch {}
      }
      initial[field.key] = val !== null && val !== undefined ? val : "";
    });
    return initial;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const miscCode = record.Misc_Code ?? record.misc_code;
  const utd = record.UTD ?? record.utd;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const field of editableFields) {
      if (field.required && !String(form[field.key] ?? "").trim()) {
        setError(`"${field.label}" is required.`);
        return;
      }
    }
    setLoading(true);
    setError(null);
    try {
      const payload: Record<string, any> = {
        Misc_Type: selectedMiscType,
        Misc_Code: miscCode,
        ...form,
      };
      if (utd !== undefined && utd !== null) payload.UTD = utd;

      const res = await axios.post<APIResponse>(
        `${BASE_URL}/DefaultMaster/update`,
        payload,
        { headers: buildHeaders(user), timeout: 30000 }
      );
      if (res.data.success) {
        onSuccess(form.Misc_Name || `Record #${miscCode}`);
      } else {
        setError(res.data.message || "Failed to update record");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Update record
            </h2>
            <p className="text-xs text-slate-500">
              Type {selectedMiscType} ·{" "}
              {MISC_TYPE_MAPPING[selectedMiscType] || `Type ${selectedMiscType}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              Misc Code (Fixed)
            </span>
            <span className="font-mono font-bold text-indigo-600">#{miscCode}</span>
          </div>

          {editableFields.map((field: FieldConfig) =>
            field.type === "select" ? (
              <Eselect
                key={field.key}
                title={field.label}
                redlabel={field.required ? "*" : ""}
                name={field.key}
                option={(field.options || []).map((o) => ({
                  value: String(o.value),
                  label: o.label,
                }))}
                initialValue={String(form[field.key] ?? "")}
                handleInputChange={(k: string, v: string) =>
                  setForm((prev) => ({ ...prev, [k]: v }))
                }
              />
            ) : (
              <Einput
                key={field.key}
                title={field.label}
                redlabel={field.required ? "*" : ""}
                type={field.type === "textarea" ? "text" : field.type}
                name={field.key}
                value={String(form[field.key] ?? "")}
                handleInputChange={(k: string, v: string) =>
                  setForm((prev) => ({ ...prev, [k]: v }))
                }
                placeholder={field.placeholder}
              />
            )
          )}

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <AButton type="button" variant="outline" onClick={onClose}>
              Cancel
            </AButton>
            <AButton type="submit" variant="primary" disabled={loading}>
              {loading ? "Updating..." : "Update record"}
            </AButton>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Transfer Modal ─────────────────────────────────────────
function TransferModal({
  onClose,
  onSuccess,
  user,
}: {
  onClose: () => void;
  onSuccess: (summary: string) => void;
  user: any;
}) {
  const [types, setTypes] = useState<number[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<number[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [transferring, setTransferring] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [transferResult, setTransferResult] = useState<any | null>(null);

  useEffect(() => {
    const fetchTypes = async () => {
      setLoadingTypes(true);
      setError(null);
      try {
        const res = await axios.get<APIResponse<MiscTypeItem[]>>(
          `${BASE_URL}/DefaultMaster/misc_types`,
          { headers: buildHeaders(user), timeout: 30000 }
        );
        if (res.data.success && Array.isArray(res.data.data)) {
          const allTypes = res.data.data
            .map((item) => Number(item.Misc_Type))
            .filter((t) => !isNaN(t) && t > 0 && t !== 1002);
          if (!allTypes.includes(1001)) allTypes.push(1001);
          allTypes.sort((a, b) => a - b);
          setTypes(allTypes);
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoadingTypes(false);
      }
    };
    if (user) fetchTypes();
  }, [user]);

  const filteredTypes = types.filter((code) => {
    if (code === 1002) return false;
    const codeStr = String(code);
    const name = MISC_TYPE_MAPPING[codeStr] || `Misc Type ${codeStr}`;
    const q = searchQuery.toLowerCase();
    return codeStr.includes(q) || name.toLowerCase().includes(q);
  });

  const handleTransfer = async () => {
    if (selectedTypes.length === 0) {
      setError("Please select at least one Misc Type to transfer.");
      return;
    }
    setTransferring(true);
    setError(null);
    setTransferResult(null);
    try {
      const loginUserCode =
        user?.id || user?.user_code || user?.User_Code || user?.userCode || 1;
      const res = await axios.post<APIResponse>(
        `${BASE_URL}/DefaultMaster/transfer`,
        { misc_types: selectedTypes, user_code: loginUserCode },
        { headers: buildHeaders(user), timeout: 60000 }
      );
      if (res.data.success) {
        setTransferResult(res.data);
        onSuccess(
          `Transferred ${res.data.total_transferred ?? 0} records (${
            res.data.total_skipped ?? 0
          } duplicates skipped)!`
        );
      } else {
        setError(res.data.message || "Failed to transfer data.");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setTransferring(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="flex w-full max-w-2xl flex-col max-h-[85vh] rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Transfer from default master
            </h2>
            <p className="text-xs text-slate-500">
              Copy standard lists into this company. Records already here are not copied again.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {transferResult && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <strong>{transferResult.message}</strong> · Inserted:{" "}
              {transferResult.total_transferred ?? 0}, Skipped:{" "}
              {transferResult.total_skipped ?? 0}
            </div>
          )}

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Einput
                title=""
                type="text"
                name="searchQuery"
                value={searchQuery}
                handleInputChange={(_n: string, v: string) => setSearchQuery(v)}
                placeholder="Search misc type or name..."
              />
            </div>
            <AButton
              type="button"
              variant="outline"
              onClick={() =>
                setSelectedTypes(
                  selectedTypes.length === filteredTypes.length &&
                    filteredTypes.length > 0
                    ? []
                    : filteredTypes
                )
              }
            >
              {selectedTypes.length === filteredTypes.length &&
              filteredTypes.length > 0
                ? "Deselect all"
                : "Select all"}
            </AButton>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto">
            {loadingTypes ? (
              <p className="col-span-2 text-center py-8 text-sm text-slate-400">
                Loading Misc Types...
              </p>
            ) : (
              filteredTypes.map((code) => {
                const codeStr = String(code);
                const name = MISC_TYPE_MAPPING[codeStr] || `Misc Type ${codeStr}`;
                const isChecked = selectedTypes.includes(code);
                return (
                  <label
                    key={code}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 cursor-pointer transition-all ${
                      isChecked
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        setSelectedTypes((prev) =>
                          prev.includes(code)
                            ? prev.filter((t) => t !== code)
                            : [...prev, code]
                        )
                      }
                      className="h-4 w-4 accent-indigo-600"
                    />
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold">
                      {code}
                    </span>
                    <span className="text-sm font-medium text-slate-800 dark:text-white truncate">
                      {name}
                    </span>
                  </label>
                );
              })
            )}
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs text-slate-500">
            {selectedTypes.length} of {types.length} types selected
          </span>
          <div className="flex gap-2">
            <AButton type="button" variant="outline" onClick={onClose}>
              Cancel
            </AButton>
            <AButton
              type="button"
              variant="primary"
              onClick={handleTransfer}
              disabled={transferring || selectedTypes.length === 0}
            >
              {transferring
                ? "Transferring..."
                : `Transfer selected (${selectedTypes.length})`}
            </AButton>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────
export default function MiscMasterPage({
  isDialogMode = false,
}: {
  isDialogMode?: boolean;
}) {
  const router = useRouter();
  const user = useCurrentUser() as any;

  const [availableTypes, setAvailableTypes] = useState<string[]>(["1001"]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [records, setRecords] = useState<MiscRecord[]>([]);
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchLeft, setSearchLeft] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [createInitialType, setCreateInitialType] = useState<string | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MiscRecord | null>(null);
  const [showTransfer, setShowTransfer] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [viewMode1001, setViewMode1001] = useState<"tree" | "table">("tree");
  const [statusFilter, setStatusFilter] = useState<"active" | "inactive" | "all">("all");
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [savingRights, setSavingRights] = useState(false);

  const hasInitialSelected = useRef(false);

  useEffect(() => {
    let isMounted = true;
    const fetchMiscTypes = async () => {
      setLoadingTypes(true);
      try {
        const res = await axios.get<APIResponse<MiscTypeItem[]>>(
          `${BASE_URL}/DefaultMaster/misc_types`,
          { headers: buildHeaders(user), timeout: 30000 }
        );
        if (isMounted && res.data?.success && Array.isArray(res.data.data)) {
          const types = res.data.data
            .map((item) => String(item.Misc_Type))
            .filter((type) => MISC_TYPE_MAPPING[type]);
          setAvailableTypes(Array.from(new Set([...types, "1001"])));
        }
      } catch (err) {
        if (isMounted) setError(getErrorMessage(err));
      } finally {
        if (isMounted) setLoadingTypes(false);
      }
    };
    if (user) fetchMiscTypes();
    else setLoadingTypes(false);
    return () => {
      isMounted = false;
    };
  }, [user]);

  const filteredTypes = useMemo(() => {
    return Array.from(new Set([...availableTypes, "1001"]))
      .filter((code) => {
        const name = MISC_TYPE_MAPPING[code];
        return (
          name &&
          (name.toLowerCase().includes(searchLeft.toLowerCase()) ||
            code.includes(searchLeft))
        );
      })
      .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
  }, [availableTypes, searchLeft]);

  const fetchData = useCallback(
    async (type: string, filterStatus?: "active" | "inactive" | "all") => {
      setLoading(true);
      setError(null);
      const effectiveStatus =
        type === "1001" ? "active" : filterStatus ?? statusFilter;
      try {
        const res = await axios.get<APIResponse<MiscRecord[]>>(
          `${BASE_URL}/DefaultMaster/${type}`,
          {
            headers: buildHeaders(user),
            params: { status: effectiveStatus },
            timeout: 30000,
          }
        );
        const rows = res.data?.data || [];
        setRecords(rows);
        setColumns(res.data?.columns || []);
        if (type === "1001") {
          setCheckedKeys(
            rows
              .map((r) => String(r.Misc_Name ?? r.misc_name ?? "").trim())
              .filter(Boolean)
          );
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [user, statusFilter]
  );

  useEffect(() => {
    if (!user || hasInitialSelected.current) return;
    if (!loadingTypes && filteredTypes.length > 0) {
      const firstType = filteredTypes[0];
      hasInitialSelected.current = true;
      setSelectedType(firstType);
      fetchData(firstType, firstType === "1001" ? "active" : "all");
    }
  }, [user, loadingTypes, filteredTypes, fetchData]);

  const handleSelect = (type: string) => {
    setSelectedType(type);
    setSuccessMsg(null);
    if (type === "1001") {
      setViewMode1001("tree");
      fetchData("1001", "active");
    } else {
      setStatusFilter("all");
      fetchData(type, "all");
    }
  };

  const handleToggleStatus = async (record: MiscRecord) => {
    const isInactive = record.Export_Type === 33 || record.Export_Type >= 3;
    const targetStatus = isInactive ? 1 : 33;
    const key = `${record.Misc_Type}_${record.Misc_Code}_${record.UTD}`;
    setTogglingKey(key);
    try {
      const res = await axios.post(
        `${BASE_URL}/DefaultMaster/status`,
        {
          Misc_Type: record.Misc_Type,
          Misc_Code: record.Misc_Code,
          UTD: record.UTD,
          status: targetStatus,
        },
        { headers: buildHeaders(user) }
      );
      if (res.data?.success) {
        setSuccessMsg(res.data.message || "Status updated");
        if (selectedType) fetchData(selectedType, statusFilter);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setTogglingKey(null);
    }
  };

  const handleSaveMobileRights = async () => {
    setSavingRights(true);
    try {
      const res = await axios.post<APIResponse>(
        `${BASE_URL}/DefaultMaster/save_mobile_rights`,
        { checkedKeys, moduleCode: 10 },
        { headers: buildHeaders(user), timeout: 30000 }
      );
      if (res.data.success) {
        setSuccessMsg(
          `Mobile Rights saved successfully (${checkedKeys.length} rights)!`
        );
        fetchData("1001", "active");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingRights(false);
    }
  };

  const formConfig = selectedType ? getFormConfig(selectedType) : null;

  const visibleColumns: ColumnInfo[] = useMemo(() => {
    const cols: ColumnInfo[] = [];
    const miscCodeCol = columns.find(
      (c) => c.ColumnName.toLowerCase() === "misc_code"
    );
    cols.push(
      miscCodeCol || { ColumnName: "Misc_Code", DataType: "int", MaxLength: null }
    );
    if (
      formConfig &&
      formConfig.fields &&
      formConfig.fields.length > 0 &&
      formConfig.Misc_Type !== 0
    ) {
      for (const field of formConfig.fields) {
        if (field.key.toLowerCase() === "misc_code") continue;
        const matched = columns.find(
          (c) => c.ColumnName.toLowerCase() === field.key.toLowerCase()
        );
        cols.push(
          matched || {
            ColumnName: field.key,
            DataType: field.type === "number" ? "int" : "varchar",
            MaxLength: field.maxLength || null,
          }
        );
      }
    }
    return cols;
  }, [columns, formConfig]);

  const getColLabel = (colName: string): string => {
    if (colName.toLowerCase() === "misc_code") return "Code";
    if (!formConfig) return colName;
    const f = formConfig.fields.find(
      (fc) => fc.key.toLowerCase() === colName.toLowerCase()
    );
    return f ? f.label : colName;
  };

  const tableColumns = useMemo(() => {
    const dynamicCols = visibleColumns.map((col) => ({
      Header: getColLabel(col.ColumnName),
      accessor: col.ColumnName,
      Cell: ({ value }: any) => renderCell(col, value, formConfig),
    }));

    return [
      ...dynamicCols,
      {
        Header: "Status",
        accessor: "Export_Type",
        Cell: ({ value }: any) => {
          const isInactive = value === 33 || value >= 3;
          return isInactive ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-md font-semibold text-rose-700">
              <XCircle size={12} /> Inactive
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-md font-semibold text-emerald-700">
              <CheckCircle2 size={12} /> Active
            </span>
          );
        },
      },
      {
        Header: "Actions",
        accessor: "UTD",
        Cell: ({ row }: any) => {
          const record = row.original;
          const isInactive =
            record.Export_Type === 33 || record.Export_Type >= 3;
          const isToggling =
            togglingKey ===
            `${record.Misc_Type}_${record.Misc_Code}_${record.UTD}`;
          return (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingRecord(record);
                  setShowEdit(true);
                }}
                className="px-2.5 py-1 rounded-md text-md font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
              >
                Edit
              </button>
              <button
                type="button"
                disabled={isToggling}
                onClick={() => handleToggleStatus(record)}
                className={`px-2.5 py-1 rounded-md text-md font-medium ${
                  isInactive
                    ? "text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                    : "text-rose-600 bg-rose-50 hover:bg-rose-100"
                }`}
              >
                {isInactive ? "Activate" : "Deactivate"}
              </button>
            </div>
          );
        },
      },
    ];
  }, [visibleColumns, formConfig, togglingKey]);

  const activeCount = records.filter(
    (r) => r.Export_Type === null || r.Export_Type === undefined || r.Export_Type < 3
  ).length;
  const inactiveCount = records.filter(
    (r) => r.Export_Type !== null && r.Export_Type !== undefined && r.Export_Type >= 3
  ).length;

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0B1220] p-4 md:p-6">
      {(loading || loadingTypes) && <HashloaderComponent />}

      {showCreate && (
        <CreateModalHeader
          onClose={() => {
            setShowCreate(false);
            setCreateInitialType(null);
          }}
          onSuccess={(name) => {
            setShowCreate(false);
            setSuccessMsg(`"${name}" created successfully!`);
            if (selectedType) fetchData(selectedType, statusFilter);
          }}
          user={user}
          initialMiscType={createInitialType}
        />
      )}

      {showEdit && editingRecord && selectedType && (
        <EditModal
          onClose={() => {
            setShowEdit(false);
            setEditingRecord(null);
          }}
          onSuccess={(name) => {
            setShowEdit(false);
            setEditingRecord(null);
            setSuccessMsg(`"${name}" updated successfully!`);
            if (selectedType) fetchData(selectedType, statusFilter);
          }}
          user={user}
          selectedMiscType={selectedType}
          record={editingRecord}
          visibleColumns={visibleColumns}
        />
      )}

      {showTransfer && (
        <TransferModal
          onClose={() => setShowTransfer(false)}
          onSuccess={(msg) => {
            setSuccessMsg(msg);
            if (selectedType) fetchData(selectedType);
          }}
          user={user}
        />
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Misc master
          </h1>
          <p className="text-md text-slate-500 dark:text-slate-400 mt-1">
            Every dropdown list in HR Setu — districts, departments, designations, banks and more.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <AButton
            type="button"
            variant="outline"
            onClick={() => setShowTransfer(true)}
            className="h-18 w-50 rounded-lg text-md"
            size="md"
          >
            <ArrowRightLeft className="w-4 h-4" />
            Transfer from default master
          </AButton>
          <AButton
            type="button"
            variant="primary"
            size="md"
            className="rounded-lg"
            onClick={() => {
              setCreateInitialType(selectedType !== "1001" ? selectedType : null);
              setShowCreate(true);
            }}
          >
            + Create record
          </AButton>
        
        </div>
      </div>

      {successMsg && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Two-Column Layout: Internal MISC TYPES Panel + Right Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Internal MISC TYPES Panel */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="p-3 border-b border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              MISC TYPES · {filteredTypes.length}
            </div>
            <Einput
              title=""
              type="text"
              name="searchLeft"
              value={searchLeft}
              handleInputChange={(_n: string, v: string) => setSearchLeft(v)}
              placeholder="Search type..."
            />
          </div>
          <div className="max-h-[65vh] overflow-y-auto p-1.5 space-y-1">
            {filteredTypes.map((code) => {
              const isSelected = selectedType === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSelect(code)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-md transition-colors ${
                    isSelected
                      ? "bg-indigo-50 text-indigo-700 font-semibold dark:bg-indigo-900/30 dark:text-indigo-300"
                      : "hover:bg-slate-50 text-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <span
                    className={`px-1.5 py-0.5 rounded text-md font-bold ${
                      isSelected
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {code}
                  </span>
                  <span className="truncate">{MISC_TYPE_MAPPING[code]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-4">
          {!selectedType ? (
            <div className="py-20 text-center text-slate-400">
              <Database className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium">
                Select a Misc Type from the left panel
              </p>
            </div>
          ) : selectedType === "1001" && viewMode1001 === "tree" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <GrUserAdmin className="text-indigo-600" />
                    Mobile App Rights (Type 1001)
                  </h2>
                  <p className="text-xs text-slate-500">
                    {checkedKeys.length} rights selected
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <AButton
                    type="button"
                    variant="outline"
                    onClick={() => setViewMode1001("table")}
                  >
                    Table View
                  </AButton>
                  <AButton
                    type="button"
                    variant="primary"
                    onClick={handleSaveMobileRights}
                    disabled={savingRights}
                  >
                    {savingRights
                      ? "Saving..."
                      : `Save Rights (${checkedKeys.length})`}
                  </AButton>
                </div>
              </div>
              <Tree
                showLine
                checkable
                checkedKeys={checkedKeys}
                onCheck={(keys: any) =>
                  setCheckedKeys(
                    Array.isArray(keys) ? keys : keys.checked || []
                  )
                }
                treeData={treeData as any}
                className="bg-transparent dark:text-white font-medium text-sm"
              />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {MISC_TYPE_MAPPING[selectedType]}
                  </h2>
                  <p className="text-md text-slate-500">
                    Type {selectedType} · {records.length} records · {activeCount} active ·{" "}
                    {inactiveCount} inactive
                  </p>
                  {MISC_TYPE_DESC[selectedType] && (
                    <p className="text-md text-slate-400 dark:text-slate-400 mt-0.5">
                      {MISC_TYPE_DESC[selectedType]}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedType !== "1001" && (
                    <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800">
                      {(["all", "active", "inactive"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setStatusFilter(st);
                            fetchData(selectedType, st);
                          }}
                          className={`px-3.5 py-1.5 rounded-md text-lg font-semibold capitalize transition-colors ${
                            statusFilter === st
                              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedType === "1001" && (
                    <AButton
                      type="button"
                      variant="outline"
                      onClick={() => setViewMode1001("tree")}
                    >
                      Tree View
                    </AButton>
                  )}

                  <AButton
                    type="button"
                    variant="outline"
                    className="text-lg px-4 py-2 rounded-lg"
                    onClick={() =>
                      fetchData(
                        selectedType,
                        selectedType === "1001" ? "active" : statusFilter
                      )
                    }
                  >
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                  </AButton>
                  <AButton
                    type="button"
                    variant="outline"
                    className="text-lg px-4 py-2 rounded-lg"
                    onClick={() => setShowCreate(true)}
                  >
                    <Plus className="w-4 h-4" />
                    Create
                  </AButton>
                </div>
              </div>

              <ServiceTablePagination
                columns={tableColumns}
                data={records}
                onRowDoubleClick={(row: any) => {
                  setEditingRecord(row);
                  setShowEdit(true);
                }}
                filterPosition="FilterData"
                numericFilterColumns={[]}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

