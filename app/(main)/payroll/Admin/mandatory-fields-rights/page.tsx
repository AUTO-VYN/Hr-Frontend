"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  RefreshCw,
  Save,
  ShieldCheck,
} from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import { Switch } from "@/components/atoms/Switch";
import HashloaderComponent from "@/components/Templates/hashloader";

interface MandatoryFieldsRightsProps {
  isDialogMode?: boolean;
}

const ALWAYS_MANDATORY_REGISTRATION_FIELDS = new Set([
  "NAME",
  "MOB_NO",
  "EMAIL",
  "DESIGNATION",
  "LOC_CODE",
]);

function showSideAlert(
  message: string,
  type: "success" | "error" | "warning" | "info"
) {
  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });
  Toast.fire({ icon: type, title: message });
}

type FieldItem = {
  title: string;
  key: string;
  isMandatory: boolean;
};

type ModuleGroup = {
  title: string;
  key: string;
  children: FieldItem[];
};

export default function MandatoryFieldsRightsPage({
  isDialogMode = false,
}: MandatoryFieldsRightsProps) {
  const user: any = useCurrentUser();

  const [treeData, setTreeData] = useState<ModuleGroup[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [checkedKeys2, setCheckedKeys2] = useState<string[]>([]);
  const [checkedDisabledKeys, setCheckedDisabledKeys] = useState<string[]>([]);
  const [initialMandatoryKeys, setInitialMandatoryKeys] = useState<string[]>([]);
  const [initialDisabledKeys, setInitialDisabledKeys] = useState<string[]>([]);

  const [rightType, setRightType] = useState<"Mandatory" | "Disabled">("Mandatory");
  const [expandedKeys2, setExpandedKeys2] = useState<string[]>([]);

  const [globalSearch, setGlobalSearch] = useState("");
  const [moduleSearchText, setModuleSearchText] = useState<{
    [key: string]: string;
  }>({});

  const buildTreeData = (rows: any[]): ModuleGroup[] => {
    const grouped: Record<string, ModuleGroup> = {};

    rows.forEach((row) => {
      const modKey = String(row.misc_code);
      if (!grouped[modKey]) {
        grouped[modKey] = {
          title: row.misc_name,
          key: modKey,
          children: [],
        };
      }

      if (row.field_name !== null && row.field_name !== undefined) {
        grouped[modKey].children.push({
          title: row.field_Abbr || row.field_name,
          key: `${row.misc_code}|${row.field_name}`,
          isMandatory:
            Number(row.IsMandtory) === 1 ||
            (modKey === "2" &&
              ALWAYS_MANDATORY_REGISTRATION_FIELDS.has(row.field_name)),
        });
      }
    });

    Object.values(grouped).forEach((mod) => {
      const seen = new Set<string>();
      mod.children = mod.children.filter((c) => {
        if (seen.has(c.key)) return false;
        seen.add(c.key);
        return true;
      });
    });

    return Object.values(grouped);
  };

  const fetchMandFldRgt = async () => {
    if (!user?.Comp_Code) return;
    setIsLoading(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/Master/GetMandFieldsRghts`,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            token: user?.email,
          },
        }
      );

      if (response.data.Status === "true") {
        const rows = response.data.Result || [];
        const modules = buildTreeData(rows);
        setTreeData(modules);

        const mandatoryKeys: string[] = rows
          .filter((r: any) => Number(r.IsMandtory) === 1 && r.field_name !== null)
          .map((r: any) => `${r.misc_code}|${r.field_name}`);
        const disabledKeys: string[] = rows
          .filter((r: any) => Number(r.IsDisabled) === 1 && r.field_name !== null)
          .map((r: any) => `${r.misc_code}|${r.field_name}`);

        setCheckedKeys2(mandatoryKeys);
        setCheckedDisabledKeys(disabledKeys);
        setInitialMandatoryKeys(mandatoryKeys);
        setInitialDisabledKeys(disabledKeys);
        setExpandedKeys2(modules.map((m) => m.key));
      }
    } catch (error) {
      console.error("Error fetching Mand Fields:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMandFldRgt();
  }, [user?.Comp_Code]);

  const SetsaveMandFldRgt = async () => {
    setIsSaving(true);
    try {
      const selectedKeys =
        rightType === "Mandatory" ? checkedKeys2 : checkedDisabledKeys;
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/master/saveMandFldRgt`,
        {
          checkedKeys2: selectedKeys,
          rightType,
          compcode: user?.Comp_Code,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            token: user?.email,
          },
        }
      );

      if (response.status === 200) {
        showSideAlert("Mandatory Fields Rights saved successfully.", "success");
      }

      await fetchMandFldRgt();
    } catch (error: any) {
      showSideAlert(
        error?.response?.data?.Message ||
          error?.response?.data?.message ||
          "Failed to save Rights. Please try again.",
        "error"
      );
      console.error("Error saving rights:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRefresh = async () => {
    setGlobalSearch("");
    setModuleSearchText({});
    await fetchMandFldRgt();
  };

  const updateFieldRight = (field: FieldItem, checked: boolean) => {
    if (rightType === "Disabled" && checked && field.isMandatory) {
      showSideAlert(
        "This field is mandatory and cannot be disabled.",
        "warning"
      );
      return;
    }

    const setCheckedKeys =
      rightType === "Mandatory" ? setCheckedKeys2 : setCheckedDisabledKeys;
    setCheckedKeys((previous) =>
      checked
        ? previous.includes(field.key)
          ? previous
          : [...previous, field.key]
        : previous.filter((key) => key !== field.key)
    );
  };

  const toggleAllInModule = (mod: ModuleGroup, checked: boolean) => {
    const activeKeys =
      rightType === "Mandatory" ? checkedKeys2 : checkedDisabledKeys;
    const setCheckedKeys =
      rightType === "Mandatory" ? setCheckedKeys2 : setCheckedDisabledKeys;

    if (checked) {
      if (rightType === "Disabled") {
        const hasMandatory = mod.children.some((f) => f.isMandatory);
        if (hasMandatory) {
          showSideAlert(
            "Mandatory fields were skipped and cannot be disabled.",
            "warning"
          );
        }
      }
      const allowedKeys = mod.children
        .filter((f) => !(rightType === "Disabled" && f.isMandatory))
        .map((f) => f.key);
      const merged = Array.from(new Set([...activeKeys, ...allowedKeys]));
      setCheckedKeys(merged);
    } else {
      const modKeySet = new Set(mod.children.map((f) => f.key));
      setCheckedKeys(activeKeys.filter((k) => !modKeySet.has(k)));
    }
  };

  const activeKeys =
    rightType === "Mandatory" ? checkedKeys2 : checkedDisabledKeys;

  const hasUnsavedChanges = useMemo(() => {
    const a = [...checkedKeys2].sort().join(",");
    const b = [...initialMandatoryKeys].sort().join(",");
    const c = [...checkedDisabledKeys].sort().join(",");
    const d = [...initialDisabledKeys].sort().join(",");
    return a !== b || c !== d;
  }, [
    checkedKeys2,
    initialMandatoryKeys,
    checkedDisabledKeys,
    initialDisabledKeys,
  ]);

  const filteredModules = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return treeData;
    return treeData.filter(
      (m) =>
        m.title?.toLowerCase().includes(q) ||
        m.children.some((c) => c.title?.toLowerCase().includes(q))
    );
  }, [treeData, globalSearch]);

  const allExpanded =
    filteredModules.length > 0 &&
    filteredModules.every((m) => expandedKeys2.includes(m.key));

  const handleExpandCollapseAll = () => {
    if (allExpanded) {
      setExpandedKeys2([]);
    } else {
      setExpandedKeys2(filteredModules.map((m) => m.key));
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-4 bg-slate-50 dark:bg-slate-950 min-h-screen">
      {/* Top Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm p-4 md:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
              <ShieldCheck
                size={22}
                className="text-indigo-600 dark:text-indigo-400"
              />
            </div>
            <div>
              <h1 className="text-base sm:text-xl font-semibold text-slate-900 dark:text-white">
                Mandatory / disabled fields
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Choose which fields are required or locked in each module.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Mandatory / Disabled Segmented Toggle */}
            <div
              role="radiogroup"
              aria-label="Field right type"
              className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1"
            >
              {(["Mandatory", "Disabled"] as const).map((opt) => {
                const active = rightType === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setRightType(opt)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                      active
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            <AButton
              type="button"
              variant="primary"
              onClick={SetsaveMandFldRgt}
              disabled={isSaving}
              className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
            >
              <Save size={15} />
              {isSaving ? "Saving..." : "Save changes"}
            </AButton>

            <AButton
              type="button"
              variant="outline"
              onClick={handleRefresh}
              className="h-10 px-4 rounded-xl"
            >
              <RefreshCw size={15} />
              Refresh
            </AButton>

            {!isDialogMode && (
              <AButton
                type="button"
                variant="outline"
                onClick={() => window.history.back()}
                className="h-10 px-4 rounded-xl"
              >
                Back
              </AButton>
            )}
          </div>
        </div>

        {/* Search & Expand All Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="w-full sm:w-80">
            <Einput
              title=""
              name="globalSearch"
              type="text"
              placeholder="Search module or field"
              value={globalSearch}
              handleInputChange={(_name: string, val: string) =>
                setGlobalSearch(val)
              }
              className="h-10 rounded-xl"
            />
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {hasUnsavedChanges && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                Unsaved changes
              </span>
            )}

            <AButton
              type="button"
              variant="outline"
              onClick={handleExpandCollapseAll}
              className="h-10 px-4 rounded-xl"
            >
              <ChevronsUpDown size={15} />
              {allExpanded ? "Collapse all" : "Expand all"}
            </AButton>
          </div>
        </div>
      </div>

      {/* Modules Accordion List */}
      <div className="space-y-3">
        {filteredModules.map((mod) => {
          const isExpanded = expandedKeys2.includes(mod.key);
          const modSearch = (moduleSearchText[mod.key] || "")
            .trim()
            .toLowerCase();
          const visibleChildren = modSearch
            ? mod.children.filter((c) =>
                c.title?.toLowerCase().includes(modSearch)
              )
            : mod.children;

          const selectedInModule = mod.children.filter((c) =>
            activeKeys.includes(c.key)
          ).length;

          const allModuleChecked =
            mod.children.length > 0 &&
            mod.children
              .filter((f) => !(rightType === "Disabled" && f.isMandatory))
              .every((f) => activeKeys.includes(f.key));

          return (
            <div
              key={mod.key}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden"
            >
              {/* Module Header */}
              <div
                onClick={() =>
                  setExpandedKeys2((prev) =>
                    prev.includes(mod.key)
                      ? prev.filter((k) => k !== mod.key)
                      : [...prev, mod.key]
                  )
                }
                className="flex items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-6 py-3.5 sm:py-5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  {isExpanded ? (
                    <ChevronDown size={20} className="text-slate-500 shrink-0" />
                  ) : (
                    <ChevronRight size={20} className="text-slate-500 shrink-0" />
                  )}
                  <span className="font-semibold text-slate-900 dark:text-white text-base sm:text-xl md:text-2xl truncate">
                    {mod.title}
                  </span>
                </div>

                <span
                  className={`shrink-0 whitespace-nowrap px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-md font-semibold ${
                    isExpanded
                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {selectedInModule}/{mod.children.length}{" "}
                  {rightType === "Mandatory" ? "mandatory" : "disabled"}
                </span>
              </div>

              {/* Expanded Module Body */}
              {isExpanded && (
                <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="w-full sm:w-72">
                      <Einput
                        title=""
                        name={`search_${mod.key}`}
                        type="text"
                        placeholder="Search fields"
                        value={moduleSearchText[mod.key] || ""}
                        handleInputChange={(_name: string, val: string) =>
                          setModuleSearchText((prev) => ({
                            ...prev,
                            [mod.key]: val,
                          }))
                        }
                        className="h-10 rounded-xl"
                      />
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Switch
                        checked={allModuleChecked}
                        onChange={(checked) => toggleAllInModule(mod, checked)}
                      />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        {rightType === "Mandatory"
                          ? "All mandatory"
                          : "All disabled"}
                      </span>
                    </div>
                  </div>

                  {visibleChildren.length === 0 ? (
                    <div className="text-center py-6 text-sm text-slate-400">
                      No fields found matching &quot;{moduleSearchText[mod.key]}
                      &quot;
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {visibleChildren.map((field) => {
                        const isChecked = activeKeys.includes(field.key);
                        return (
                          <div
                            key={field.key}
                            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
                          >
                            <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                              {field.title}
                            </span>
                            <Switch
                              checked={isChecked}
                              onChange={(checked) =>
                                updateFieldRight(field, checked)
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <HashloaderComponent isLoading={isLoading || isSaving} />
    </div>
  );
}

