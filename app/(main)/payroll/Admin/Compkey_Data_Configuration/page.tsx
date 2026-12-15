"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import AButton from "@/components/atoms/Button";
import ServiceTablePagination from "@/components/Templates/reacttable";
import CardView from "@/components/Templates/card";
import HashloaderComponent from "@/components/Templates/hashloader";
import {
  FaCog,
  FaSearch,
  FaSync,
  FaEdit,
  FaTimes,
  FaSave,
  FaFileExcel,
  FaCheck,
  FaArrowLeft,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

interface Approver2Props {
  isDialogMode?: boolean;
}

const ALL_CATEGORIES = [
  "BODYSHOP CLAIM",
  "BODYSHOP GATEPASS",
  "Uncategorized",
  "BANKING MODULE",
  "LEAD MANAGEMENT",
  "DISCOUNT",
  "BOOKING REFUND",
  "VEHICLE PRE INVOICE",
  "CUSTOMER DEAL SHEET",
  "VEHICLE DELIVERY TRACKER",
  "STOCK MANAGEMENT",
  "MGA APPROVAL",
  "INVENTORY MANAGEMENT",
  "FINANCE PAYOUT",
  "EMPLOYEE MASTER",
  "RECRUITMENT",
  "ONBOARDING",
  "ARS",
  "ATTENDANCE PUNCH",
  "LOAN AND ADVANCE",
  "EMPLOYEE GATEPASS",
  "INSURANCE",
  "SERVICE",
  "TRUE VALUE",
  "INCENTIVE",
  "ASSET",
  "PURCHASE",
  "ADMIN",
  "ACCOUNTS ERP",
  "DOCUMENT MANAGEMENT",
  "EXPENSE MANAGEMENT",
  "DEMO CAR GATEPASS",
  "WHATSAPP INTEGRATION",
];

export default function ConfigManagerPage({ isDialogMode = false }: Approver2Props) {
  const user = useCurrentUser();

  const showAlert = (message: string, type: "success" | "error" = "success") => {
    Swal.fire({
      icon: type,
      title: type === "success" ? "Success!" : "Error!",
      text: message,
      timer: 3000,
      showConfirmButton: false,
    });
  };

  const [configs, setConfigs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [categorySearch, setCategorySearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [editingValue, setEditingValue] = useState<{
    column_name: string;
    value: string;
  } | null>(null);
  const [editingDesc, setEditingDesc] = useState<any>(null);
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const tableValuesRef = useRef<Record<string, string>>({});

  // ================= FETCH CONFIGURATIONS =================
  const fetchConfigurations = async () => {
    if (!user?.Comp_Code) return;
    setIsLoading(true);
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/getConfigurations`,
        {},
        {
          headers: {
            compcode: user?.Comp_Code,
          },
        }
      );

      if (result.data.status) {
        const rows = result.data.data || [];
        setConfigs(rows);
        const initialVals: Record<string, string> = {};
        rows.forEach((r: any) => {
          initialVals[r.column_name] =
            r.current_value !== null && r.current_value !== undefined
              ? String(r.current_value)
              : "";
        });
        tableValuesRef.current = initialVals;
      }
    } catch (error) {
      console.error("Error fetching configurations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // ================= UPDATE DESCRIPTION =================
  const updateDescription = async (data: any) => {
    try {
      const payload = {
        column_name: data.column_name,
        display_name: data.display_name,
        categories: data.categories || [],
        description: data.description,
        valid_values: data.valid_values,
        impact: data.impact,
        data_type: data.data_type,
        icon: data.icon,
      };

      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/updateDescription`,
        payload,
        {
          headers: {
            compcode: user?.Comp_Code,
          },
        }
      );

      if (result.data.status) {
        showAlert("Details saved successfully!", "success");
        fetchConfigurations();
        setEditingDesc(null);
      }
    } catch (error) {
      console.error("Error saving description:", error);
      showAlert("Failed to save description!", "error");
    }
  };

  // ================= UPDATE CONFIG VALUE =================
  const updateConfigValue = async (columnName: string, value: string) => {
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/admin/updateConfigValue`,
        {
          column_name: columnName,
          value: value,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            empcode: user?.EMPCODE,
          },
        }
      );

      if (result.data.status) {
        showAlert("Value updated successfully!", "success");
        fetchConfigurations();
        setEditingValue(null);
      }
    } catch (error) {
      console.error("Error updating value:", error);
      showAlert("Failed to update value!", "error");
    }
  };

  // ================= INITIAL LOAD =================
  useEffect(() => {
    fetchConfigurations();
  }, [user?.Comp_Code]);

  // ================= FILTERED & GROUPED =================
  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    configs.forEach((c) => {
      const cats = c.categories && c.categories.length > 0 ? c.categories : ["Uncategorized"];
      cats.forEach((cat: string) => set.add(cat));
    });
    return Array.from(set).sort();
  }, [configs]);

  const categoryOptions = useMemo(
    () => [
      { label: "All Categories", value: "all" },
      ...uniqueCategories.map((cat) => ({ label: cat, value: cat })),
    ],
    [uniqueCategories]
  );

  const viewTypeOptions = [
    { label: "Non Tabular Form", value: "card" },
    { label: "Tabular Form", value: "table" },
  ];

  const filteredConfigs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return configs.filter((config) => {
      const cats =
        config.categories && config.categories.length > 0
          ? config.categories
          : ["Uncategorized"];

      const matchesCategory =
        selectedCategory === "all" || cats.includes(selectedCategory);

      const matchesSearch =
        !q ||
        (config.display_name || "").toLowerCase().includes(q) ||
        (config.column_name || "").toLowerCase().includes(q) ||
        (config.description || "").toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [configs, search, selectedCategory]);

  const groupedConfigs = useMemo(() => {
    const groups: Record<string, any[]> = {};
    filteredConfigs.forEach((config) => {
      const cats =
        config.categories && config.categories.length > 0
          ? config.categories
          : ["Uncategorized"];
      cats.forEach((cat: string) => {
        if (selectedCategory !== "all" && cat !== selectedCategory) return;
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(config);
      });
    });
    return groups;
  }, [filteredConfigs, selectedCategory]);

  // ================= EXPORT TO EXCEL =================
  const exportToExcel = () => {
    const excelData = filteredConfigs.map((config) => ({
      Category: (config.categories || []).join(", "),
      Display_Name: config.display_name,
      Column_Name: config.column_name,
      Current_Value: config.current_value,
      Description: config.description,
      Valid_Values: config.valid_values,
      Impact: config.impact,
      Data_Type: config.data_type,
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Configurations");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "Configurations.xlsx");
  };

  // ================= TABLE COLUMNS =================
  const tableColumns = useMemo(
    () => [
      {
        Header: "Categories",
        accessor: "categories",
        Cell: ({ row }: any) => {
          const cats =
            row.original.categories && row.original.categories.length > 0
              ? row.original.categories
              : ["Uncategorized"];
          return (
            <div className="flex flex-wrap gap-1.5 py-1">
              {cats.map((cat: string) => (
                <span
                  key={cat}
                  className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300 font-semibold text-md"
                >
                  {cat}
                </span>
              ))}
            </div>
          );
        },
      },
      {
        Header: "Display Name",
        accessor: "display_name",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-800 dark:text-slate-100 text-md">
            {value}
          </span>
        ),
      },
      {
        Header: "Column Name",
        accessor: "column_name",
        Cell: ({ value }: any) => (
          <span className="text-slate-500 dark:text-slate-400 font-mono text-md">
            {value}
          </span>
        ),
      },
      {
        Header: "Value",
        accessor: "current_value",
        Cell: ({ row }: any) => {
          const colName = row.original.column_name;
          const initialVal =
            row.original.current_value !== null &&
            row.original.current_value !== undefined
              ? String(row.original.current_value)
              : "";
          const [localVal, setLocalVal] = useState(
            tableValuesRef.current[colName] ?? initialVal
          );

          useEffect(() => {
            setLocalVal(tableValuesRef.current[colName] ?? initialVal);
          }, [colName, initialVal]);

          return (
            <div className="min-w-[110px]">
              <Einput
                type="text"
                name={colName}
                value={localVal}
                handleInputChange={(_name: string, newVal: string) => {
                  setLocalVal(newVal);
                  tableValuesRef.current[colName] = newVal;
                }}
                className="h-12 rounded-lg text-md"
              />
            </div>
          );
        },
      },
      {
        Header: "Description",
        accessor: "description",
        Cell: ({ value }: any) => (
          <p className="text-slate-600 dark:text-slate-300 text-md min-w-[240px] whitespace-normal leading-relaxed">
            {value || "No description added yet"}
          </p>
        ),
      },
      {
        Header: "Valid Values",
        accessor: "valid_values",
        Cell: ({ value }: any) => (
          <span className="text-slate-700 dark:text-slate-300 text-md">
            {value || "Not specified"}
          </span>
        ),
      },
      {
        Header: "Impact",
        accessor: "impact",
        Cell: ({ value }: any) => (
          <span className="text-slate-700 dark:text-slate-300 text-md min-w-[180px] block whitespace-normal">
            {value || "Not specified"}
          </span>
        ),
      },
      {
        Header: "Action",
        accessor: "action",
        Cell: ({ row }: any) => {
          const colName = row.original.column_name;
          return (
            <AButton
              type="button"
              variant="default"
              onClick={() =>
                updateConfigValue(colName, tableValuesRef.current[colName] ?? "")
              }
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 h-10 text-md font-medium shadow-sm"
            >
              Save
            </AButton>
          );
        },
      },
    ],
    []
  );

  // ================= ADMIN GUARD =================
  if (user?.name?.toLowerCase() !== "admin") {
    return (
      <div className="p-6 text-lg font-semibold text-red-600">
        Not authorized to access this page.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 p-3 sm:p-5 space-y-5">
      <HashloaderComponent isLoading={isLoading} />

      {/* Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300">
            <FaCog className="text-xl" />
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-wide text-slate-800 dark:text-white uppercase">
            COMPKEYDATA CONFIGURATION
          </h1>
        </div>

        {!isDialogMode && (
          <AButton
            type="button"
            variant="default"
            onClick={() => window.history.back()}
            className="bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-lg px-5 h-11 text-md font-semibold flex items-center gap-2 shadow-sm"
          >
            <FaArrowLeft />
            Back
          </AButton>
        )}
      </div>

      {/* Filter & Actions Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-md font-semibold text-slate-600 dark:text-slate-300 mb-1.5 uppercase tracking-wide flex items-center gap-1.5">
              <FaSearch className="text-slate-400" />
              SEARCH CONFIGURATION
            </label>
            <Einput
              type="text"
              name="search"
              placeholder="Search by name, column, or description..."
              value={search}
              handleInputChange={(_name: string, val: string) => setSearch(val)}
              className="h-12 rounded-lg text-md"
            />
          </div>

          <div className="md:col-span-3">
            <Eselect
              title="CATEGORY FILTER"
              name="categoryFilter"
              option={categoryOptions}
              initialValue={selectedCategory}
              handleInputChange={(_name: string, val: string) =>
                setSelectedCategory(val || "all")
              }
              className="h-12 rounded-lg text-md"
            />
          </div>

          <div className="md:col-span-3">
            <Eselect
              title="VIEW TYPE"
              name="viewType"
              option={viewTypeOptions}
              initialValue={viewMode}
              handleInputChange={(_name: string, val: string) =>
                setViewMode((val as "card" | "table") || "card")
              }
              className="h-12 rounded-lg text-md"
            />
          </div>

          <div className="md:col-span-2 flex items-center gap-2.5">
            <AButton
              type="button"
              variant="outline"
              onClick={fetchConfigurations}
              className="h-12 w-12 rounded-lg flex items-center justify-center shadow-sm border-slate-200 dark:border-slate-700 text-indigo-600 hover:bg-indigo-50"
              title="Refresh"
            >
              <FaSync className="text-lg" />
            </AButton>

            <AButton
              type="button"
              variant="outline"
              onClick={exportToExcel}
              className="h-12 flex-1 rounded-lg bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#15803D] border-none font-semibold text-md flex items-center justify-center gap-2 shadow-sm px-3"
            >
              <FaFileExcel className="text-lg" />
              <span className="truncate">Export To Excel</span>
            </AButton>
          </div>
        </div>

        {/* Count Banner */}
        <div className="bg-[#F8FAFC] dark:bg-slate-800/70 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-md text-slate-600 dark:text-slate-300 font-medium">
            Showing{" "}
            <span className="font-bold text-indigo-600 dark:text-indigo-400">
              {filteredConfigs.length}
            </span>{" "}
            configurations
          </p>
          {(search || selectedCategory !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("all");
              }}
              className="text-md font-semibold text-indigo-600 hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      {viewMode === "card" ? (
        <div className="space-y-6">
          {Object.entries(groupedConfigs).map(([category, items]) => (
            <div key={category} className="space-y-4">
              {/* Category Heading */}
              <div className="flex items-center gap-3 px-1">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white uppercase tracking-wide">
                  {category}
                </h2>
                <span className="px-3 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 text-md font-semibold">
                  {items.length}
                </span>
              </div>

              {/* Cards Grid */}
              <CardView
                data={items}
                renderCard={(config) => {
                  const isEditingThisVal =
                    editingValue?.column_name === config.column_name;
                  const cats =
                    config.categories && config.categories.length > 0
                      ? config.categories
                      : ["Uncategorized"];

                  return (
                    <div
                      key={`${category}-${config.column_name}`}
                      className="bg-white dark:bg-slate-900 rounded-2xl shadow-md hover:shadow-lg transition-shadow p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        {/* Card Top */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
                              <FaCog className="text-lg" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-lg font-bold text-slate-800 dark:text-white break-words">
                                {config.display_name}
                              </h3>
                              <p className="text-md text-slate-400 font-mono break-all">
                                {config.column_name}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingDesc({ ...config });
                              setActiveTab(0);
                              setCategorySearch("");
                            }}
                            className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors shrink-0"
                            title="Edit Configuration Details"
                          >
                            <FaEdit className="text-lg" />
                          </button>
                        </div>

                        {/* Categories */}
                        <div>
                          <p className="text-md font-semibold text-slate-400 uppercase mb-1.5">
                            CATEGORIES :
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {cats.map((cat: string) => (
                              <span
                                key={cat}
                                className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300 text-md font-semibold"
                              >
                                {cat}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Current Value */}
                        <div>
                          <p className="text-md font-semibold text-slate-400 uppercase mb-1.5">
                            CURRENT VALUE :
                          </p>
                          {isEditingThisVal ? (
                            <div className="flex items-center gap-2">
                              <div className="flex-1">
                                <Einput
                                  type="text"
                                  name="editVal"
                                  value={editingValue.value}
                                  handleInputChange={(_n: string, val: string) =>
                                    setEditingValue({
                                      column_name: config.column_name,
                                      value: val,
                                    })
                                  }
                                  className="h-12 rounded-lg text-md"
                                />
                              </div>
                              <AButton
                                type="button"
                                variant="default"
                                onClick={() =>
                                  updateConfigValue(
                                    config.column_name,
                                    editingValue.value
                                  )
                                }
                                className="h-12 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                                title="Save"
                              >
                                <FaCheck />
                              </AButton>
                              <AButton
                                type="button"
                                variant="outline"
                                onClick={() => setEditingValue(null)}
                                className="h-12 px-3 rounded-lg"
                                title="Cancel"
                              >
                                <FaTimes />
                              </AButton>
                            </div>
                          ) : (
                            <div className="flex items-start justify-between gap-2 min-w-0">
                              <span className="px-3.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-semibold text-md break-all min-w-0">
                                {config.current_value !== null &&
                                config.current_value !== undefined &&
                                config.current_value !== ""
                                  ? String(config.current_value)
                                  : "Not Set"}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingValue({
                                    column_name: config.column_name,
                                    value:
                                      config.current_value !== null &&
                                      config.current_value !== undefined
                                        ? String(config.current_value)
                                        : "",
                                  })
                                }
                                className="text-md font-semibold text-indigo-600 hover:underline shrink-0"
                              >
                                Edit
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Description */}
                        <div>
                          <p className="text-md font-semibold text-slate-400 uppercase mb-1">
                            DESCRIPTION :
                          </p>
                          <p className="text-md text-slate-700 dark:text-slate-300 leading-relaxed">
                            {config.description || "No description added yet"}
                          </p>
                        </div>

                        {/* Valid Values */}
                        <div>
                          <p className="text-md font-semibold text-slate-400 uppercase mb-1">
                            VALID VALUES :
                          </p>
                          <p className="text-md text-slate-700 dark:text-slate-300">
                            {config.valid_values || "Not specified"}
                          </p>
                        </div>

                        {/* Impact */}
                        <div className="border-l-4 border-amber-400 pl-3 py-0.5">
                          <p className="text-md font-semibold text-yellow-600 uppercase mb-0.5">
                            IMPACT
                          </p>
                          <p className="text-md text-slate-700 dark:text-slate-300">
                            {config.impact || "Not specified"}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-4">
          <ServiceTablePagination
            columns={tableColumns}
            data={filteredConfigs}
            showTopSearch={true}
            showColumnFilters={true}
            showPageSizeInFooter={true}
            resetFilters={true}
            showExcelExport={true}
          />
        </div>
      )}

      {/* Edit Configuration Modal */}
      {editingDesc && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                Edit Configuration: {editingDesc.display_name}
              </h2>
              <button
                type="button"
                onClick={() => setEditingDesc(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex gap-2 px-6 pt-4 border-b border-slate-200 dark:border-slate-800">
              {["Basic Info", "Categories", "Advanced Settings"].map(
                (tabLabel, idx) => (
                  <button
                    key={tabLabel}
                    type="button"
                    onClick={() => setActiveTab(idx)}
                    className={`px-4 py-2.5 text-md font-semibold rounded-t-lg transition-colors ${
                      activeTab === idx
                        ? "bg-indigo-600 text-white"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {tabLabel}
                  </button>
                )
              )}
            </div>

            {/* Modal Body */}
            <div className="p-6 max-h-[65vh] overflow-y-auto space-y-4">
              {activeTab === 0 && (
                <div className="space-y-4">
                  <Einput
                    title="Display Name"
                    name="display_name"
                    type="text"
                    value={editingDesc.display_name || ""}
                    handleInputChange={(_n: string, val: string) =>
                      setEditingDesc({ ...editingDesc, display_name: val })
                    }
                    className="h-12 rounded-lg text-md"
                  />

                  <div>
                    <label className="block text-md font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Description
                    </label>
                    <textarea
                      rows={4}
                      value={editingDesc.description || ""}
                      onChange={(e) =>
                        setEditingDesc({
                          ...editingDesc,
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-md text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <Einput
                    title="Data Type"
                    name="data_type"
                    type="text"
                    value={editingDesc.data_type || ""}
                    handleInputChange={(_n: string, val: string) =>
                      setEditingDesc({ ...editingDesc, data_type: val })
                    }
                    className="h-12 rounded-lg text-md"
                  />
                </div>
              )}

              {activeTab === 1 && (
                <div className="space-y-4">
                  <Einput
                    title="Search Categories"
                    name="categorySearch"
                    type="text"
                    placeholder="Filter categories..."
                    value={categorySearch}
                    handleInputChange={(_n: string, val: string) =>
                      setCategorySearch(val)
                    }
                    className="h-12 rounded-lg text-md"
                  />

                  <div className="flex flex-wrap gap-2">
                    {(editingDesc.categories || []).map((cat: string) => (
                      <span
                        key={cat}
                        className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-md font-semibold flex items-center gap-2"
                      >
                        {cat}
                        <button
                          type="button"
                          onClick={() =>
                            setEditingDesc({
                              ...editingDesc,
                              categories: (editingDesc.categories || []).filter(
                                (c: string) => c !== cat
                              ),
                            })
                          }
                        >
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto p-2">
                    {ALL_CATEGORIES.filter((cat) =>
                      cat.toLowerCase().includes(categorySearch.toLowerCase())
                    ).map((cat) => {
                      const checked = (editingDesc.categories || []).includes(
                        cat
                      );
                      return (
                        <label
                          key={cat}
                          className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 cursor-pointer hover:bg-indigo-50 dark:hover:bg-slate-700"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const current = editingDesc.categories || [];
                              const updated = e.target.checked
                                ? [...current, cat]
                                : current.filter((c: string) => c !== cat);
                              setEditingDesc({
                                ...editingDesc,
                                categories: updated,
                              });
                            }}
                            className="w-4 h-4 accent-indigo-600"
                          />
                          <span className="text-md font-medium text-slate-700 dark:text-slate-200">
                            {cat}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 2 && (
                <div className="space-y-4">
                  <Einput
                    title="Column Name (Read-only)"
                    name="column_name"
                    type="text"
                    value={editingDesc.column_name || ""}
                    handleInputChange={() => {}}
                    disabled
                    className="h-12 rounded-lg text-md bg-slate-100 dark:bg-slate-800"
                  />

                  <Einput
                    title="Valid Values"
                    name="valid_values"
                    type="text"
                    value={editingDesc.valid_values || ""}
                    handleInputChange={(_n: string, val: string) =>
                      setEditingDesc({ ...editingDesc, valid_values: val })
                    }
                    className="h-12 rounded-lg text-md"
                  />

                  <div>
                    <label className="block text-md font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Impact
                    </label>
                    <textarea
                      rows={3}
                      value={editingDesc.impact || ""}
                      onChange={(e) =>
                        setEditingDesc({ ...editingDesc, impact: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-md text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800 flex items-center justify-end gap-3">
              <AButton
                type="button"
                variant="outline"
                onClick={() => setEditingDesc(null)}
                className="h-11 px-5 rounded-lg text-md font-semibold"
              >
                Cancel
              </AButton>
              <AButton
                type="button"
                variant="default"
                onClick={() => updateDescription(editingDesc)}
                className="h-11 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-md font-semibold flex items-center gap-2"
              >
                <FaSave />
                Save Changes
              </AButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

