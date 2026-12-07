"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { ArrowLeft, MapPin, Plus, Upload } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import DocumentFileUpload from "@/components/atoms/Documentupload";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";

function showSideAlert(message: string, type: "success" | "warning" | "error" | "info") {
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

function getCurrentDate(monthsBack = 0) {
  const today = new Date();
  today.setMonth(today.getMonth() - monthsBack);
  const year = today.getFullYear();
  const monthNum = today.getMonth() + 1;
  const dayNum = today.getDate();
  const month = monthNum < 10 ? `0${monthNum}` : `${monthNum}`;
  const day = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
  return `${year}-${month}-${day}`;
}

function formatDateDisplay(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

function getInitials(name: any) {
  if (!name) return "EM";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return String(name).substring(0, 2).toUpperCase();
}

export default function AddTravelExpensePage() {
  const user = useCurrentUser();
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [expense_type, setExpense_type] = useState<any[]>([]);
  const [empData, setempData] = useState<any>(null);
  const [imageSrc, setImageSrc] = useState<File | null>(null);
  const [allData, setAllData] = useState<any[]>([]);
  const [formData, setFormData] = useState<{
    imageSrcArray: File[];
    imagePath: string;
  }>({
    imageSrcArray: [],
    imagePath: "",
  });

  const [data, setData] = useState<any>({
    expenseDate: getCurrentDate(),
    miscCode: "",
    empName: "",
    Designation: "",
    expenseHead: "",
    expenseLocation: "",
    expenseAmount: "",
    expLimit: "",
    expenseRemark: "",
    imageSrc: null,
  });

  const fetchData = async () => {
    const activeUser = userRef.current || user;
    if (!activeUser?.Comp_Code || !activeUser?.EMPCODE) return;

    setIsLoading(true);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/mobile/getExpenseTypeList`,
        {
          params: {
            candCode: activeUser?.EMPCODE,
          },
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      const formattedData = (response.data?.Result || []).map((item: any) => ({
        value: String(item.Misc_Code),
        label: item.Misc_Name,
        expLimit: item.exp_limit,
      }));

      setExpense_type(formattedData);
      setempData({
        empName: response.data?.EMPLOYEEDATA?.empName || activeUser?.name || "",
        Designation: response.data?.EMPLOYEEDATA?.EMPLOYEEDESIGNATION || "",
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code && user?.EMPCODE) {
      fetchData();
    }
  }, [user?.Comp_Code, user?.EMPCODE]);

  const handleInputChange = (name: string, value: any) => {
    if (name === "miscCode") {
      const selectedExpenseType = expense_type.find(
        (expense) => String(expense.value) === String(value)
      );
      if (selectedExpenseType) {
        setData((prevData: any) => ({
          ...prevData,
          [name]: value,
          expenseHead: selectedExpenseType?.label || "",
          expLimit: selectedExpenseType?.expLimit ?? "",
        }));
      } else {
        setData((prevData: any) => ({
          ...prevData,
          [name]: value,
          expenseHead: "",
          expLimit: "",
        }));
      }
    } else {
      setData((prevData: any) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  // Browser Geolocation for "Use current" button
  const handleUseCurrentLocation = () => {
    if (!navigator?.geolocation) {
      showSideAlert("Geolocation is not supported by your browser.", "warning");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const geo = await res.json();
          const addr = geo?.address || {};
          const cityPart =
            addr.suburb ||
            addr.neighbourhood ||
            addr.city ||
            addr.town ||
            addr.village ||
            "";
          const statePart = addr.state_district || addr.state || "";
          const formatted = [cityPart, statePart].filter(Boolean).join(", ");
          handleInputChange(
            "expenseLocation",
            formatted || geo?.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
          );
        } catch {
          handleInputChange(
            "expenseLocation",
            `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
          );
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        showSideAlert("Unable to fetch your current location. Please allow location access.", "warning");
      },
      { enableHighAccuracy: true, timeout: 10000,maximumAge: 0  }
    );
  };

  const AddDataTable = () => {
    if (
      !data.expenseDate ||
      !String(data.expenseLocation || "").trim() ||
      !data.expenseHead ||
      !String(data.expenseRemark || "").trim() ||
      !data.expenseAmount
    ) {
      showSideAlert("Please fill all input fields correctly...", "warning");
      return;
    }

    if (imageSrc === null) {
      Swal.fire({
        icon: "warning",
        title: "",
        text: "Please select an image...",
      });
      return;
    }

    if (parseFloat(data.expenseAmount) > parseFloat(data.expLimit)) {
      showSideAlert(
        "Expense amount should match or be less than the expense amount limit",
        "warning"
      );
      return;
    }

    setFormData((prevData) => ({
      ...prevData,
      imageSrcArray: [...prevData.imageSrcArray, imageSrc],
      imagePath: "",
    }));

    setAllData((prevAllData) => [
      ...prevAllData,
      { ...data, imageSrc: imageSrc },
    ]);

    showSideAlert("Expense added successfully.", "success");

    setImageSrc(null);
    setData({
      expenseDate: getCurrentDate(),
      miscCode: "",
      empName: "",
      Designation: "",
      expenseHead: "",
      expenseLocation: "",
      expenseAmount: "",
      expLimit: "",
      expenseRemark: "",
      imageSrc: null,
    });
  };

  const handleDelete = (sortedIndex: number) => {
    const targetItem = sortedData[sortedIndex];
    const realIndex = targetItem ? allData.indexOf(targetItem) : sortedIndex;
    const idxToRemove = realIndex >= 0 ? realIndex : sortedIndex;

    const newData = [...allData];
    newData.splice(idxToRemove, 1);
    setAllData(newData.map((item, idx) => ({ ...item, number: idx + 1 })));

    const newImageSrcArray = [...formData.imageSrcArray];
    newImageSrcArray.splice(idxToRemove, 1);
    setFormData((prevData) => ({
      ...prevData,
      imageSrcArray: newImageSrcArray,
    }));

    showSideAlert("Expense deleted successfully", "success");
  };

  const SavidAllData = async () => {
    const activeUser = userRef.current || user;
    if (allData.length === 0) {
      showSideAlert("Please add data in the table.", "warning");
      return;
    }

    setIsLoading(true);
    try {
      const formData1 = new FormData();
      formData1.append("empCode", activeUser?.EMPCODE || "");
      formData1.append("date", data.expenseDate);
      formData1.append("remark", "Approvaal Raised from Website");
      formData1.append("empName", empData?.empName || activeUser?.name || "");
      formData1.append("expenseArray", JSON.stringify(allData));

      for (let i = 0; i < formData.imageSrcArray.length; i++) {
        formData1.append("punchIn[]", formData.imageSrcArray[i]);
      }

      await axios.post(
        `${process.env.NEXT_PUBLIC_URL_LOCAL}/mobile/addTravelExpense`,
        formData1,
        {
          headers: {
            compcode: activeUser?.Comp_Code,
            name: activeUser?.name,
          },
        }
      );

      setAllData([]);
      setFormData({
        imageSrcArray: [],
        imagePath: "",
      });
      Swal.fire({
        icon: "success",
        title: "Success!",
        timer: 1000,
        text: "Data saved successfully.",
      });
    } catch (error: any) {
      console.error("Error:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error?.response?.data?.message || "Failed to save travel expense.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const totalAmount = useMemo(
    () =>
      allData.reduce(
        (sum, item) => sum + (parseFloat(item.expenseAmount) || 0),
        0
      ),
    [allData]
  );

  const missingBillsCount = useMemo(
    () => allData.filter((item) => !item.imageSrc).length,
    [allData]
  );

  const sortedData = useMemo(
    () =>
      [...allData].sort(
        (a, b) =>
          new Date(a.expenseDate).getTime() - new Date(b.expenseDate).getTime()
      ),
    [allData]
  );

  const columns = useMemo(
    () => [
      {
        Header: "SR",
        accessor: (_row: any, i: number) => i + 1,
      },
      {
        Header: "DATE",
        accessor: "expenseDate",
        Cell: ({ value }: any) => (
          <span className="whitespace-nowrap">{formatDateDisplay(value)}</span>
        ),
      },
      {
        Header: "TYPE",
        accessor: "expenseHead",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">
            {value}
          </span>
        ),
      },
      {
        Header: "LOCATION",
        accessor: "expenseLocation",
      },
      {
        Header: "AMOUNT",
        accessor: "expenseAmount",
        Cell: ({ value }: any) => (
          <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">
            ₹{Number(value || 0).toLocaleString("en-IN")}
          </span>
        ),
      },
      {
        Header: "LIMIT",
        accessor: "expLimit",
        Cell: ({ value }: any) => (
          <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">
            ₹{Number(value || 0).toLocaleString("en-IN")}
          </span>
        ),
      },
      {
        Header: "REMARK",
        accessor: "expenseRemark",
      },
      {
        Header: "BILL",
        accessor: "imageSrc",
        Cell: ({ row }: any) => {
          const hasFile = Boolean(row.original.imageSrc);
          return (
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-sm font-semibold border whitespace-nowrap ${
                hasFile
                  ? "bg-emerald-500/10 !text-emerald-700 dark:!text-emerald-400 border-emerald-500/20"
                  : "bg-rose-500/10 !text-rose-700 dark:!text-rose-400 border-rose-500/20"
              }`}
            >
              {hasFile ? "Attached" : "Missing"}
            </span>
          );
        },
      },
      {
        Header: "ACTION",
        accessor: "delete",
        Cell: ({ row }: any) => (
          <AButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleDelete(row.index)}
            className="!h-8 !px-3 !text-sm !rounded-lg !border-rose-200 dark:!border-rose-800/60 !text-rose-600 dark:!text-rose-400 hover:!bg-rose-50 dark:hover:!bg-rose-950/40 font-semibold cursor-pointer"
          >
            Remove
          </AButton>
        ),
      },
    ],
    [allData]
  );

  return (
    <div className="w-full max-w-[1600px] mx-auto p-3 sm:p-6 space-y-4 sm:space-y-5 min-w-0 overflow-x-hidden">
      {/* Header (No sidebar, no breadcrumb navbar) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Add travel expense
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Add each bill as a line, then submit the claim. Limits come from your grade&apos;s travel policy.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto shrink-0 self-start lg:self-auto">
        

          <AButton
            type="button"
            variant="primary"
            size="sm"
            onClick={SavidAllData}
            className="w-full sm:w-auto !h-10 sm:!h-11 !px-4 !text-sm !rounded-lg justify-center !bg-[#4338CA] hover:!bg-[#3730a3] cursor-pointer"
          >
            <span className="whitespace-nowrap">
              Submit claim · ₹{totalAmount.toLocaleString("en-IN")}
            </span>
          </AButton>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Left Form Card */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          {/* Employee Info Banner */}
          <div className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3">
            <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-lg font-bold shrink-0">
              {getInitials(empData?.empName || user?.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-semibold text-slate-900 dark:text-white truncate">
                {empData?.empName || user?.name || "Employee"}
              </p>
              <p className="text-md text-slate-500 dark:text-slate-400 truncate">
                {user?.EMPCODE || "—"}
                {empData?.Designation ? ` · ${empData.Designation}` : ""}
              </p>
            </div>
          </div>

          {/* Date & Expense Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Date <span className="text-red-500">*</span>
              </label>
              <Einput
                name="expenseDate"
                type="date"
                value={data.expenseDate}
                handleInputChange={handleInputChange}
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
              />
            </div>

            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Expense type <span className="text-red-500">*</span>
              </label>
              <Eselect
                name="miscCode"
                option={expense_type}
                initialValue={data.miscCode}
                handleInputChange={handleInputChange}
                placeholder="Select type"
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
              />
            </div>
          </div>

          {/* Location + Use Current */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Location <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <Einput
                  name="expenseLocation"
                  type="text"
                  placeholder="e.g. Hinjewadi, Pune"
                  value={data.expenseLocation || ""}
                  handleInputChange={handleInputChange}
                  className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
                />
              </div>
              <AButton
                type="button"
                variant="outline"
                loading={isLocating}
                onClick={handleUseCurrentLocation}
                className="!h-11 !px-3 !text-xs sm:!text-sm !rounded-lg shrink-0 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 mr-1 shrink-0" />
                Use current
              </AButton>
            </div>
          </div>

          {/* Amount & Limit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Amount (₹) <span className="text-red-500">*</span>
              </label>
              <Einput
                name="expenseAmount"
                type="number"
                placeholder="0"
                value={data.expenseAmount || ""}
                handleInputChange={handleInputChange}
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
              />
            </div>

            <div>
              <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
                Limit for this type
              </label>
              <Einput
                name="expLimit"
                type="text"
                readOnly
                placeholder="Select a type"
                value={data.expLimit || ""}
                className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm !bg-slate-50/70 dark:!bg-slate-800/40 cursor-default"
              />
            </div>
          </div>

          {/* Remark */}
          <div>
            <label className="text-[12px] font-normal text-slate-500 dark:text-slate-400 mb-1.5 block">
              Remark <span className="text-red-500">*</span>
            </label>
            <Einput
              name="expenseRemark"
              type="text"
              placeholder="Purpose of travel or bill detail"
              value={data.expenseRemark || ""}
              handleInputChange={handleInputChange}
              className="!h-11 !rounded-lg !border-slate-200 dark:!border-slate-800 !text-sm"
            />
          </div>

          {/* Document Upload (Documentupload.tsx) */}
          <div>
            <DocumentFileUpload
              file={imageSrc}
              onChange={(file) => setImageSrc(file)}
              accept="image/png, image/jpeg, image/jpg"
              variant="card"
              icon={<Upload className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
              placeholder="Attach bill or receipt"
              subtitle="JPG, PNG or JPEG"
              className="[&>div]:!grid [&>div]:!grid-cols-[auto_1fr] [&>div]:!items-center [&>div]:!text-left [&>div]:!gap-x-3 [&>div]:!min-h-[60px] [&>div]:!py-2.5 [&>div]:!px-3.5 [&>div>span:first-of-type]:row-span-2 [&>div>span:first-of-type]:!h-9 [&>div>span:first-of-type]:!w-9 [&>div>span:first-of-type]:!bg-indigo-50 dark:[&>div>span:first-of-type]:!bg-indigo-950/60 [&>div>span:nth-of-type(2)]:!mt-0 [&>div>span:nth-of-type(3)]:!mt-0"
            />
          </div>

          {/* Add Expense Line Button */}
          <AButton
            type="button"
            variant="outline"
            onClick={AddDataTable}
            className="w-full !h-11 !rounded-lg !text-sm font-semibold border-indigo-200 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add expense line
          </AButton>
        </div>

        {/* Right Table Card */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
          <div>
            <div className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
              Expense lines in this claim
            </div>
            <div className="text-md text-slate-400 dark:text-slate-500">
              {allData.length} line{allData.length === 1 ? "" : "s"} ·{" "}
              {missingBillsCount} without a bill
            </div>
          </div>

          <ServiceTablePagination
            columns={columns}
            data={sortedData}
            check={false}
            showTopSearch={true}
            searchPlaceholder="Search..."
            showExcelExport={true}
            showColumnFilters={false}
            showPageSizeInFooter={false}
            height="360px"
            containerClassName="border-0 shadow-none bg-transparent [&_table]:!border-separate [&_table]:!border-spacing-0 [&_thead]:!sticky [&_thead]:!top-0 [&_thead]:!z-30 [&_thead]:!isolate [&_thead]:!bg-white dark:[&_thead]:!bg-slate-900 [&_thead_tr]:!bg-white dark:[&_thead_tr]:!bg-slate-900 [&_thead_th]:!bg-white dark:[&_thead_th]:!bg-slate-900 [&_th]:!bg-white dark:[&_th]:!bg-slate-900 [&_th]:!py-3 [&_th]:!px-3.5 [&_th]:!text-[11px] [&_th]:!font-semibold [&_th]:!text-slate-500 [&_th]:!border-b [&_th]:!border-slate-200 dark:[&_th]:!border-slate-800 [&_th]:!whitespace-nowrap [&_td]:!py-3.5 [&_td]:!px-3.5 [&_td]:!text-md [&_td]:!whitespace-nowrap [&_td]:!border-b [&_td]:!border-slate-100 dark:[&_td]:!border-slate-800/80"
          />

          {/* Claim Total Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 px-4 py-2.5 text-sm">
            <span className="font-semibold text-indigo-700 dark:text-indigo-300">
              Claim total
            </span>
            <div className="flex items-center gap-4">
              <span className="font-bold text-indigo-700 dark:text-indigo-300">
                ₹{totalAmount.toLocaleString("en-IN")}
              </span>
              <span className="text-xs font-medium text-indigo-600/80 dark:text-indigo-400">
                All lines within limits
              </span>
            </div>
          </div>
        </div>
      </div>

      <HashloaderComponent isLoading={isLoading} />
    </div>
  );
}
