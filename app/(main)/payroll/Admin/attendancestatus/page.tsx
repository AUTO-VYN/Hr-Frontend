"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import Einput from "@/components/atoms/Einput";
import AButton from "@/components/atoms/Button";
import CardView from "@/components/Templates/card";
import HashloaderComponent from "@/components/Templates/hashloader";
import { FaUsers, FaArrowLeft, FaPlus, FaSave } from "react-icons/fa";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import Swal from "sweetalert2";
import { SquarePen, Trash2 } from "lucide-react";
import { GrUserAdmin } from "react-icons/gr";

interface Approver2Props {
  isDialogMode?: boolean;
}

const ATTENDANCE_TYPES = [
  { name: "Present", label: "Present" },
  { name: "Absent", label: "Absent" },
  { name: "HalfDay", label: "HalfDay" },
  { name: "WeekOff", label: "WeekOff" },
  { name: "Relaxation", label: "Relaxation" },
  { name: "Holiday", label: "Holiday" },
  { name: "Leave", label: "Leave" },
] as const;

const fieldLabels: Record<string, string> = {
  Present: "Present",
  Absent: "Absent",
  HalfDay: "Half Day",
  WeekOff: "Week Off",
  Relaxation: "Relaxation",
  Holiday: "Holiday",
  Leave: "Leave",
};

export default function StatusForm({ isDialogMode = false }: Approver2Props) {
  const [statuses, setStatuses] = useState<any[]>([]);
  const [editingStatus, setEditingStatus] = useState(false);
  const [isClicked, setisClicked] = useState(false);
  const [missingStatuses, setMissingStatuses] = useState<
    { Status: string; UsedCount: number }[]
  >([]);
  const user = useCurrentUser();

  const [formData, setFormData] = useState<any>({
    Utd: null,
    valueStatus: "",
    Status: "",
    Present: false,
    Absent: false,
    HalfDay: false,
    WeekOff: false,
    Relaxation: false,
    Holiday: false,
    Leave: false,
    colorCode: "#000000",
    Value: 0,
  });

  useEffect(() => {
    if (!user?.Comp_Code) return;
    fetchStatuses();
    fetchMissingStatuses();
  }, [user?.Comp_Code]);

  const fetchMissingStatuses = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/admin/GetMissingAtnStatus`,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setMissingStatuses(response.data?.Result || []);
    } catch (error) {
      console.error("Error fetching missing attendance statuses:", error);
      setMissingStatuses([]);
    }
  };

  const fetchStatuses = async () => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Mobile/AtnStatus`,
        {},
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setStatuses(response.data.Result || []);
    } catch (error) {
      console.error("Error fetching statuses:", error);
    }
  };

  function showSideAlert(message: any, type: any) {
    const Toast = Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 5000,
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

  const displayRelevantFields = (status: any) => {
    return Object.keys(fieldLabels)
      .filter((field) => status[field] === 1 || status[field] === true)
      .map((field) => (
        <span key={field} className="font-semibold text-slate-800 dark:text-white">
          {fieldLabels[field]}
        </span>
      ));
  };

  const displayRelevantFieldsValue = (status: any) => {
    return Object.keys(fieldLabels).filter((field) => Boolean(status[field]))[0] || "";
  };

  const handleMissingClick = (statusName: string) => {
    setEditingStatus(false);
    setFormData({
      Utd: null,
      valueStatus: "",
      Status: statusName,
      Present: false,
      Absent: false,
      HalfDay: false,
      WeekOff: false,
      Relaxation: false,
      Holiday: false,
      Leave: false,
      colorCode: "#000000",
      Value: 0,
    });
  };

  const handleDateChange = (name: any, value: any) => {
    if (
      [
        "Present",
        "Absent",
        "HalfDay",
        "WeekOff",
        "Relaxation",
        "Holiday",
        "Leave",
      ].includes(name)
    ) {
      setFormData((prevData: any) => {
        const updated = {
          ...prevData,
          Present: name === "Present",
          Absent: name === "Absent",
          HalfDay: name === "HalfDay",
          WeekOff: name === "WeekOff",
          Relaxation: name === "Relaxation",
          Holiday: name === "Holiday",
          Leave: name === "Leave",
        };
        return {
          ...updated,
          valueStatus: displayRelevantFieldsValue(updated),
        };
      });
    } else {
      setFormData((prevData: any) => ({
        ...prevData,
        [name]: value?.toString(),
      }));
    }
  };

  const changeStatus = () => {
    const abcd = statuses.find(
      (item) => item.Status?.toUpperCase() === formData.Status?.toUpperCase()
    );
    if (abcd) {
      setEditingStatus(true);
      setFormData((prev: any) => ({
        ...prev,
        ...abcd,
        valueStatus: displayRelevantFieldsValue(abcd),
      }));
    } else {
      setEditingStatus(false);
      setFormData((prev: any) => ({
        ...prev,
        Utd: null,
        valueStatus: "",
        Present: false,
        Absent: false,
        HalfDay: false,
        WeekOff: false,
        Relaxation: false,
        Holiday: false,
        Leave: false,
        colorCode: "#000000",
        Value: 0,
      }));
    }
  };

  const handleDoubleClick = (status: any) => {
    setFormData((prev: any) => ({
      ...prev,
      ...status,
      Value: status.Value?.toString(),
      valueStatus: displayRelevantFieldsValue(status),
    }));
    setEditingStatus(true);
  };

  const handleSubmit = async () => {
    try {
      if (!formData.Status) {
        showSideAlert("Please enter status", "error");
        return;
      }
      if (!formData.Value && formData.Value !== 0) {
        showSideAlert("Please enter paid day value", "error");
        return;
      }
      if (!formData.valueStatus) {
        showSideAlert("Please select one of the types", "error");
        return;
      }
      setisClicked(true);
      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Mobile/UpdateAtnStatus`,
        {
          ...formData,
          Created_By: user?.name,
          Present: formData.Present ? 1 : 0,
          Absent: formData.Absent ? 1 : 0,
          HalfDay: formData.HalfDay ? 1 : 0,
          WeekOff: formData.WeekOff ? 1 : 0,
          Relaxation: formData.Relaxation ? 1 : 0,
          Holiday: formData.Holiday ? 1 : 0,
          Leave: formData.Leave ? 1 : 0,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setFormData({
        Utd: null,
        valueStatus: "",
        Status: "",
        Present: false,
        Absent: false,
        HalfDay: false,
        WeekOff: false,
        Relaxation: false,
        Holiday: false,
        Leave: false,
        colorCode: "#000000",
        Value: 0,
      });
      await fetchStatuses();
      await fetchMissingStatuses();
      setEditingStatus(false);
      showSideAlert("records updated successfully", "success");
    } catch (error: any) {
      showSideAlert(
        error?.response?.data?.Message
          ? error.response.data.Message
          : "error in please check the data",
        "error"
      );
      console.error("Error adding status:", error);
    } finally {
      setisClicked(false);
    }
  };

  const deleteTemplate = async (status: any) => {
    try {
      const confirmed = await Swal.fire({
        icon: "warning",
        title: "Are you sure?",
        text: "Do you want to Delete the status",
        confirmButtonText: "OK",
        cancelButtonText: "Cancel",
        showCancelButton: true,
      });
      if (confirmed.isConfirmed) {
        setisClicked(true);
        await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/Mobile/DeleteAtnStatus`,
          { ...status, Created_By: user?.name },
          {
            headers: {
              compcode: user?.Comp_Code,
              name: user?.name,
            },
          }
        );
        setFormData({
          Utd: null,
          valueStatus: "",
          Status: "",
          Present: false,
          Absent: false,
          HalfDay: false,
          WeekOff: false,
          Relaxation: false,
          Holiday: false,
          Leave: false,
          colorCode: "#000000",
          Value: 0,
        });
        await fetchStatuses();
        await fetchMissingStatuses();
        setEditingStatus(false);
        showSideAlert("records updated successfully", "success");
      }
    } catch (error: any) {
      showSideAlert(
        error?.response?.data?.Message
          ? error.response.data.Message
          : "error in please check the data",
        "error"
      );
      setFormData({
        Utd: null,
        valueStatus: "",
        Status: "",
        Present: false,
        Absent: false,
        HalfDay: false,
        WeekOff: false,
        Relaxation: false,
        Holiday: false,
        Leave: false,
        colorCode: "#000000",
        Value: 0,
      });
      await fetchMissingStatuses();
      await fetchStatuses();
      console.error("Error deleting status:", error);
    } finally {
      setisClicked(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 p-3 sm:p-5 space-y-5">
      <HashloaderComponent isLoading={isClicked} />

      {/* Top Form Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300">
              <GrUserAdmin className="text-xl" title="Payroll" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-slate-800 dark:text-white">
              ADD NEW ATTENDANCE STATUS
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

        {/* Status Input */}
        <div className="max-w-md">
          <Einput
            title="Status"
            type="text"
            name="Status"
            onKeyDown={(e: any) => {
              if (e.key === "Tab") {
                changeStatus();
              }
            }}
            onBlur={changeStatus}
            value={formData.Status}
            handleInputChange={handleDateChange}
            className="h-12 rounded-lg text-md"
          />
        </div>

        {/* Mutually Exclusive Type Checkboxes */}
        <div className="flex flex-wrap gap-3">
          {ATTENDANCE_TYPES.map((type) => {
            const isChecked = Boolean(formData[type.name]);
            return (
              <label
                key={type.name}
                className={`flex items-center gap-2.5 px-4 h-11 rounded-lg cursor-pointer transition-all shadow-sm ${
                  isChecked
                    ? "bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleDateChange(type.name, !isChecked)}
                  className="w-4 h-4 accent-indigo-600 rounded"
                />
                <span className="text-md font-medium">{type.label}</span>
              </label>
            );
          })}
        </div>

        {/* Color Code, Paid Value & Submit */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <Einput
              title="Color Code"
              type="color"
              name="colorCode"
              value={formData.colorCode}
              handleInputChange={handleDateChange}
              className="h-12 rounded-lg cursor-pointer p-1"
            />
          </div>

          <div className="md:col-span-5">
            <Einput
              title="Paid Value (per Day)"
              type="text"
              name="Value"
              value={formData.Value}
              handleInputChange={handleDateChange}
              className="h-12 rounded-lg text-md"
            />
          </div>

          <div className="md:col-span-2">
            <AButton
              type="button"
              variant="default"
              onClick={handleSubmit}
              className="w-full h-12 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              {editingStatus ? <FaSave /> : <FaPlus />}
              {editingStatus ? "Update" : "Add New"}
            </AButton>
          </div>
        </div>
      </div>

      {/* Status Overview Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 px-1">
          <FaUsers className="text-xl text-slate-700 dark:text-slate-200" title="Payroll" />
          <h2 className="text-lg font-bold uppercase tracking-wide text-slate-800 dark:text-white">
            STATUS OVERVIEW
          </h2>
        </div>

        {/* Missing Attendance Statuses */}
        {missingStatuses.length > 0 && (
          <div
            className="rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-md space-y-3"
            style={{ borderLeft: "4px solid #DC2626" }}
          >
            <div className="font-bold text-md uppercase text-[#DC2626]">
              MISSING ATTENDANCE STATUSES ({missingStatuses.length})
            </div>

            <p className="text-md text-slate-600 dark:text-slate-400">
              These statuses are used in attendance but are not configured in the Attendance Status Master. Click a status to create it.
            </p>

            <div className="flex flex-wrap gap-2.5">
              {missingStatuses.map((m) => (
                <button
                  key={m.Status}
                  type="button"
                  onClick={() => handleMissingClick(m.Status)}
                  className="px-3.5 py-1.5 rounded-full text-md font-semibold bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B91C1C] transition-colors shadow-sm"
                >
                  {m.Status}
                  <span className="ml-1.5 text-slate-500">({m.UsedCount})</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Status Cards Grid via CardView */}
        <CardView
          data={statuses}
          renderCard={(status: any) => {
            const isSelected = status.Status === formData.Status;
            return (
              <div
                key={status.Utd || status.Status}
                className={`rounded-2xl p-4 shadow-md hover:shadow-lg transition-shadow flex flex-col justify-between gap-3 ${
                  isSelected
                    ? "bg-amber-50 dark:bg-slate-800 ring-2 ring-amber-400"
                    : "bg-white dark:bg-slate-900"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-1.5 h-11 rounded-full shrink-0"
                      style={{ backgroundColor: status.colorCode || "#4F46E5" }}
                    />
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white shrink-0">
                      {status.Status}
                    </h3>
                    <div className="min-w-0">
                      <div className="text-md leading-tight">
                        {displayRelevantFields(status)}
                      </div>
                      <div className="text-md text-slate-500 dark:text-slate-400">
                        Paid Value :- {status.Value}
                      </div>
                    </div>
                  </div>

                  <span
                    className="px-3 py-1 rounded-lg text-md font-semibold text-white shrink-0 shadow-sm"
                    style={{ backgroundColor: status.colorCode || "#000000" }}
                  >
                    {status.colorCode}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-md text-slate-500 dark:text-slate-400">
                    Created At:{" "}
                    {status.Created_At
                      ? new Date(status.Created_At).toLocaleDateString()
                      : "-"}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDoubleClick(status)}
                      className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                      title="Edit Status"
                    >
                      <SquarePen className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTemplate(status)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                      title="Delete Status"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          }}
        />
      </div>
    </div>
  );
}

