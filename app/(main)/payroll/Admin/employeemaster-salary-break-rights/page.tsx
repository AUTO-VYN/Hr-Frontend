"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { GrUserAdmin } from "react-icons/gr";
import { ArrowLeft, Save } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useSecureStorage } from "@/app/hooks/comp-key-data";
import { useToast } from "@/app/hooks/useToast";
import Einput from "@/components/atoms/Einput";
import AButton from "@/components/atoms/Button";
import ServiceTablePagination from "@/components/Templates/reacttable";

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

interface BreakUpRatioForm {
  Basic: string | null;
  HRA: string | null;
  Conveyance: string | null;
  Medical: string | null;
  DA: string | null;
  Washing: string | null;
  Uniform: string | null;
  BONUS_AMOUNT: string | null;
  PF_Amount: string | null;
  Created_By: string | null;
}

export default function EmployeeMasterSalaryBreakRightsPage() {
  const user: any = useCurrentUser();
  const { toast } = useToast();
  const { compdata } = useSecureStorage();

  const initialForm: BreakUpRatioForm = {
    Basic: null,
    HRA: null,
    Conveyance: null,
    Medical: null,
    DA: null,
    Washing: null,
    Uniform: null,
    BONUS_AMOUNT: null,
    PF_Amount: null,
    Created_By: user?.EMPCODE || null,
  };

  const [formData, setFormData] = useState<BreakUpRatioForm>(initialForm);
  const [tabledata1, setTabledata1] = useState<any[]>([]);

  const handleInputChange = (name: string, value: string) => {
    const regex = /^\d*\.?\d{0,2}$/;

    if (value === "" || regex.test(value)) {
      const numericValue = parseFloat(value || "0");

      if (numericValue > 100) {
        showSideAlert(`${name} ratio cannot be more than 100`, "error");
        return;
      }

      const newFormData = { ...formData, [name]: value };

      const total =
        parseFloat(newFormData.Basic || "0") +
        parseFloat(newFormData.HRA || "0") +
        parseFloat(newFormData.Conveyance || "0") +
        parseFloat(newFormData.Medical || "0") +
        parseFloat(newFormData.DA || "0") +
        parseFloat(newFormData.Washing || "0") +
        parseFloat(newFormData.Uniform || "0") +
        parseFloat(newFormData.BONUS_AMOUNT || "0") +
        parseFloat(newFormData.PF_Amount || "0");

      if (total > 100) {
        showSideAlert("Total ratio cannot exceed 100", "error");
        return;
      }

      setFormData(newFormData);
    }
  };

  const columns1 = useMemo(
    () => [
      {
        Header: "Created Date",
        accessor: "Created_At",
        Cell: ({ value }: any) => {
          if (!value) return "";
          const date = new Date(value);
          return date.toLocaleDateString("en-GB");
        },
      },
      { Header: "Basic", accessor: "Basic" },
      { Header: "HRA", accessor: "HRA" },
      { Header: "Conveyance", accessor: "Conveyance" },
      { Header: "Medical", accessor: "Medical" },
      { Header: "DA", accessor: "DA" },
      { Header: "Washing", accessor: "Washing" },
      { Header: "Uniform Amt", accessor: "Uniform" },
      { Header: "Bonus", accessor: "BONUS_AMOUNT" },
      { Header: "PF Amount", accessor: "PF_Amount" },
      { Header: "Created By", accessor: "Created_By" },
    ],
    []
  );

  const fetchData = async () => {
    if (!user?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/ViewBreakUpRatio`,
        {},
        {
          headers: {
            compcode: user?.Comp_Code,
          },
        }
      );
      setTabledata1(response.data?.Result || []);
    } catch (error) {
      console.error("An error occurred while fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.Comp_Code]);

  const SaveData = async () => {
    const HRA = parseFloat(formData?.HRA || "0");
    const Conveyance = parseFloat(formData?.Conveyance || "0");
    const Medical = parseFloat(formData?.Medical || "0");
    const DA = parseFloat(formData?.DA || "0");
    const Washing = parseFloat(formData?.Washing || "0");
    const Uniform = parseFloat(formData?.Uniform || "0");
    const Basic = parseFloat(formData?.Basic || "0");
    const Bonus = parseFloat(formData?.BONUS_AMOUNT || "0");
    const PF_Amount = parseFloat(formData?.PF_Amount || "0");

    if (
      [HRA, Conveyance, Medical, DA, Washing, Bonus, PF_Amount].some(
        (val) => val > 100
      )
    ) {
      showSideAlert("Each ratio must not exceed 100", "error");
      return;
    }

    const total =
      HRA +
      Conveyance +
      Medical +
      DA +
      Washing +
      Basic +
      Uniform +
      Bonus +
      PF_Amount;

    if (total !== 100) {
      showSideAlert(
        `Total ratio must be exactly 100 (Current total: ${total})`,
        "error"
      );
      return;
    }

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/SaveBreakUpRatio`,
        { Formdata: { ...formData, Created_By: user?.EMPCODE || formData.Created_By } },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      Swal.fire({
        icon: "success",
        title: `Data Saved Successfully`,
        text: " ...",
      });

      await fetchData();
      setFormData(initialForm);
    } catch (err: any) {
      toast({
        title: `${err.response?.data?.message || "Failed to save data"}`,
        variant: "destructive",
      });
      console.log(err);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-slate-50 dark:bg-slate-950 min-h-screen">
      <div className="grid grid-cols-12 gap-5 items-start">
        {/* Left Form Card */}
        <div className="col-span-12 lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                <GrUserAdmin
                  size={20}
                  className="text-indigo-600 dark:text-indigo-400"
                />
              </div>
              <h1 className="text-base md:text-lg font-bold text-slate-900 dark:text-white uppercase">
                EMPLOYEEMASTER SALARY BREAK-UP RIGHTS
              </h1>
            </div>

            
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Einput
              title="Basic"
              name="Basic"
              type="number"
              value={formData.Basic || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />
            <Einput
              title="Hra"
              name="HRA"
              type="number"
              value={formData.HRA || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />
            <Einput
              title="Conveyance"
              name="Conveyance"
              type="number"
              value={formData.Conveyance || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />
            <Einput
              title="Medical"
              name="Medical"
              type="number"
              value={formData.Medical || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />
            <Einput
              title="Da"
              name="DA"
              type="number"
              value={formData.DA || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />
            <Einput
              title="Washing"
              name="Washing"
              type="number"
              value={formData.Washing || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />
            <Einput
              title="Uniform Amt"
              name="Uniform"
              type="number"
              value={formData.Uniform || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />

            {(compdata?.Is_Add_Emp_Bonus == 1 ||
              compdata?.Is_Add_Emp_Bonus === true) && (
              <Einput
                title="Bonus:"
                name="BONUS_AMOUNT"
                type="number"
                value={formData?.BONUS_AMOUNT?.toString() || ""}
                handleInputChange={handleInputChange}
                className="h-12 rounded-lg"
              />
            )}

            {(compdata?.PF_Amount == 1 || compdata?.PF_Amount === true) && (
              <Einput
                title="Pf Amount:"
                name="PF_Amount"
                type="number"
                value={formData?.PF_Amount?.toString() || ""}
                handleInputChange={handleInputChange}
                className="h-12 rounded-lg"
              />
            )}
          </div>

          <div className="flex justify-center pt-2">
            <AButton
              type="button"
              variant="default"
              onClick={SaveData}
              className="h-11 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
            >
              <Save size={16} />
              SAVE
            </AButton>
          </div>
        </div>

        {/* Right View Card */}
        <div className="col-span-12 lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <GrUserAdmin
                size={20}
                className="text-slate-700 dark:text-slate-200"
              />
              <h2 className="text-base md:text-lg font-bold text-slate-900 dark:text-white uppercase">
                VIEW
              </h2>
            </div>

           
          </div>

          <ServiceTablePagination
            columns={columns1}
            data={tabledata1}
            showExcelExport={true}
            showPageSizeInFooter={true}
            showColumnFilters={true}
          />
        </div>
      </div>
    </div>
  );
}
