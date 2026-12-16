"use client";

import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import AButton from "@/components/atoms/Button";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import HashloaderComponent from "@/components/Templates/hashloader";
import { useToast } from "@/app/hooks/useToast";
import Swal from "sweetalert2";
import {
  LuBuilding2,
  LuWarehouse,
  LuShieldCheck,
  LuRefreshCw,
  LuSave,
  LuLock,
} from "react-icons/lu";

const EMPTY_COMPANY = {
  Comp_Name: "",
  Comp_Add1: "",
  Comp_Add2: "",
  Comp_Add3: "",
  State: "",
  City: "",
  GSTIN: "",
};

const EMPTY_BRANCH = {
  Comp_Code: "",
  Godw_Name: "",
  Godw_Add1: "",
  Godw_Add2: "",
  Godw_Add3: "",
  Pin_Code: "",
  State: "",
  City: "",
  Range_Code: "",
  Range_Name: "",
  Com_Name: "",
  GST_No: "",
  PAN_No: "",
  TRADE_NAME: "",
};

const CompanyBranchMaster = () => {
  const user = useCurrentUser();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"COMPANY" | "BRANCH">("COMPANY");

  // OTP state (4-block)
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", ""]);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const otp = otpDigits.join("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const [loader, setLoader] = useState(false);
  const [companyData, setCompanyData] = useState(EMPTY_COMPANY);
  const [branchData, setBranchData] = useState(EMPTY_BRANCH);

  const [stateOptions, setStateOptions] = useState<any[]>([]);
  const [cityOptions, setCityOptions] = useState<any[]>([]);
  const [companyOptions, setCompanyOptions] = useState<any[]>([]);

  useEffect(() => {
    if (!user?.Comp_Code) return;
    sendCompanyBranchMasterOtp();
    fetchMasters();
    fetchCompanies();
  }, [user?.Comp_Code]);

  const sendCompanyBranchMasterOtp = async () => {
    try {
      setOtpLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DemoCar/sendCompanyBranchMasterOtp`,
        {},
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data.Status) {
        setOtpVerified(false);
        setOtpDigits(["", "", "", ""]);

        Swal.fire({
          icon: "success",
          title: "OTP Sent",
          text: "OTP has been sent to the authorized WhatsApp number.",
          timer: 1800,
          showConfirmButton: false,
        });
      }
    } catch (error: any) {
      console.error("SEND OTP ERROR:", error);
      Swal.fire({
        icon: "error",
        title: "OTP Error",
        text: error?.response?.data?.Message || "Failed to send OTP",
      });
    } finally {
      setOtpLoading(false);
    }
  };

  const verifyCompanyBranchMasterOtp = async () => {
    if (!otp || otp.length !== 4) {
      Swal.fire({
        icon: "warning",
        title: "Invalid OTP",
        text: "Please enter 4 digit OTP.",
      });
      return;
    }

    try {
      setOtpLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DemoCar/verifyCompanyBranchMasterOtp`,
        { otp },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data.Status) {
        setOtpVerified(true);
        Swal.fire({
          icon: "success",
          title: "Verified",
          text: "Company & Branch Master access granted.",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error: any) {
      console.error("VERIFY OTP ERROR:", error);
      setOtpVerified(false);
      Swal.fire({
        icon: "error",
        title: "Invalid OTP",
        text: error?.response?.data?.Message || "Invalid OTP",
      });
    } finally {
      setOtpLoading(false);
    }
  };

  const fetchMasters = async () => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/masters`,
        {},
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data.success) {
        const data = response.data.data || {};
        setStateOptions(data.STATE || []);
        setCityOptions(data.CITY || []);
      }
    } catch (error: any) {
      console.error("FETCH MASTERS ERROR:", error);
      toast({
        title: error?.response?.data?.message || "Unable to fetch State/City",
        variant: "destructive",
      });
    }
  };

  const fetchCompanies = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/DemoCar/getCompanyMaster`,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data.success) {
        const data = response.data.data || [];
        setCompanyOptions(
          data.map((item: any) => ({
            value: item.Comp_Code,
            label: `${item.Comp_Name} (${item.Comp_Code})`,
          }))
        );
      }
    } catch (error) {
      console.error("FETCH COMPANY ERROR:", error);
    }
  };

  const handleCompanyChange = (name: string, value: any) => {
    setCompanyData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBranchChange = (name: string, value: any) => {
    setBranchData((prev) => ({ ...prev, [name]: value }));
  };

  const getStateCodeFromGST = (gst: string) => {
    const value = gst?.toString()?.trim()?.toUpperCase() || "";
    if (value.length >= 2 && /^[0-9]{2}/.test(value)) {
      return value.substring(0, 2);
    }
    return "";
  };

  const handleCompanyGSTChange = (name: string, value: string) => {
    setCompanyData((prev) => ({ ...prev, [name]: value.toUpperCase() }));
  };

  const handleBranchGSTChange = (name: string, value: string) => {
    setBranchData((prev) => ({ ...prev, [name]: value.toUpperCase() }));
  };

  const saveCompany = async () => {
    if (!otpVerified) {
      Swal.fire({
        icon: "warning",
        title: "OTP Verification Required",
        text: "Please verify OTP before saving.",
      });
      return;
    }

    if (!companyData.Comp_Name.trim()) {
      Swal.fire({ icon: "warning", title: "Company Name Required" });
      return;
    }
    if (!companyData.State) {
      Swal.fire({ icon: "warning", title: "State Required" });
      return;
    }
    if (!companyData.City) {
      Swal.fire({ icon: "warning", title: "City Required" });
      return;
    }
    if (!companyData.GSTIN.trim()) {
      Swal.fire({ icon: "warning", title: "GSTIN Required" });
      return;
    }
    if (companyData.GSTIN.length !== 15) {
      Swal.fire({
        icon: "warning",
        title: "Invalid GSTIN",
        text: "GSTIN must contain 15 characters.",
      });
      return;
    }

    try {
      setLoader(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DemoCar/saveCompanyMaster`,
        companyData,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data.Status) {
        Swal.fire({
          icon: "success",
          title: "Company Saved",
          text: `Company Code: ${response.data.Data.Comp_Code}`,
        });
        setCompanyData(EMPTY_COMPANY);
        await fetchCompanies();
      }
    } catch (error: any) {
      console.error("SAVE COMPANY ERROR:", error);
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: error?.response?.data?.Message || "Failed to save Company Master",
      });
    } finally {
      setLoader(false);
    }
  };

  const saveBranch = async () => {
    if (!otpVerified) {
      Swal.fire({
        icon: "warning",
        title: "OTP Verification Required",
        text: "Please verify OTP before saving.",
      });
      return;
    }

    if (!branchData.Comp_Code) {
      Swal.fire({ icon: "warning", title: "Company Required" });
      return;
    }
    if (!branchData.Godw_Name.trim()) {
      Swal.fire({ icon: "warning", title: "Branch Name Required" });
      return;
    }
    if (!branchData.State) {
      Swal.fire({ icon: "warning", title: "State Required" });
      return;
    }
    if (!branchData.City) {
      Swal.fire({ icon: "warning", title: "City Required" });
      return;
    }
    if (!branchData.GST_No.trim()) {
      Swal.fire({ icon: "warning", title: "GST No Required" });
      return;
    }
    if (branchData.GST_No.length !== 15) {
      Swal.fire({
        icon: "warning",
        title: "Invalid GST No",
        text: "GST No must contain 15 characters.",
      });
      return;
    }

    try {
      setLoader(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/DemoCar/saveBranchMaster`,
        branchData,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data.Status) {
        Swal.fire({
          icon: "success",
          title: "Branch Saved",
          text: `Branch Code: ${response.data.Data.Godw_Code}`,
        });
        setBranchData(EMPTY_BRANCH);
      }
    } catch (error: any) {
      console.error("SAVE BRANCH ERROR:", error);
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: error?.response?.data?.Message || "Failed to save Branch Master",
      });
    } finally {
      setLoader(false);
    }
  };

  const handleOtpDigitChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otpDigits];
    next[index] = value;
    setOtpDigits(next);
    if (value && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (!pasted) return;
    const next = ["", "", "", ""];
    pasted.split("").forEach((ch, idx) => {
      next[idx] = ch;
    });
    setOtpDigits(next);
    const focusIdx = Math.min(pasted.length, 3);
    otpRefs.current[focusIdx]?.focus();
  };

  // ================= OTP SCREEN =================
  if (!otpVerified) {
    return (
      <div className="min-h-[calc(100vh-110px)] bg-[#F5F7FB] dark:bg-slate-950 flex items-center justify-center p-4">
        <HashloaderComponent isLoading={otpLoading} />

        <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/70 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
              <LuLock size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold uppercase text-slate-800 dark:text-white">
                MASTER SECURITY VERIFICATION
              </h1>
              <p className="text-md text-slate-500 dark:text-slate-400">
                Company &amp; Branch Master
              </p>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                <LuShieldCheck size={34} className="text-indigo-600" />
              </div>
            </div>

            <div className="text-center space-y-1">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                OTP Verification
              </h2>
              <p className="text-md text-slate-500 dark:text-slate-400">
                OTP has been sent to the authorized WhatsApp number.
              </p>
              <p className="text-md font-bold text-slate-800 dark:text-white">
                9145939896
              </p>
            </div>

            {/* 4-Block OTP Input */}
            <div className="space-y-2">
              <label className="block text-md font-semibold text-slate-700 dark:text-slate-300 text-center">
                Enter 4-Digit OTP
              </label>
              <div className="flex items-center justify-center gap-3">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    className="w-16 h-14 rounded-lg bg-slate-50 dark:bg-slate-800 text-center text-xl font-bold text-slate-800 dark:text-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <AButton
                type="button"
                variant="default"
                onClick={verifyCompanyBranchMasterOtp}
                disabled={otpLoading}
                className="flex-1 h-12 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold shadow-sm"
              >
                Verify OTP
              </AButton>

              <AButton
                type="button"
                variant="outline"
                onClick={sendCompanyBranchMasterOtp}
                disabled={otpLoading}
                className="h-12 w-12 rounded-lg flex items-center justify-center shadow-sm"
                title="Resend OTP"
              >
                <LuRefreshCw
                  className={otpLoading ? "animate-spin text-lg" : "text-lg"}
                />
              </AButton>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= MAIN PAGE =================
  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 p-3 sm:p-5 space-y-5">
      <HashloaderComponent isLoading={loader} />

      {/* Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
            {activeTab === "COMPANY" ? (
              <LuBuilding2 size={22} />
            ) : (
              <LuWarehouse size={22} />
            )}
          </div>
          <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-slate-800 dark:text-white">
            COMPANY &amp; BRANCH MASTER
          </h1>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-md font-bold">
          <LuShieldCheck size={18} />
          VERIFIED
        </div>
      </div>

      {/* Tabs Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-2 flex gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("COMPANY")}
          className={`flex-1 h-12 px-2 rounded-xl font-bold uppercase text-sm sm:text-md flex items-center justify-center gap-1.5 sm:gap-2 transition-all ${
            activeTab === "COMPANY"
              ? "bg-[#4F46E5] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <LuBuilding2 size={18} className="shrink-0" />
          <span className="truncate">COMPANY MASTER</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("BRANCH")}
          className={`flex-1 h-12 px-2 rounded-xl font-bold uppercase text-sm sm:text-md flex items-center justify-center gap-1.5 sm:gap-2 transition-all ${
            activeTab === "BRANCH"
              ? "bg-[#4F46E5] text-white shadow-sm"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <LuWarehouse size={18} className="shrink-0" />
          <span className="truncate">BRANCH MASTER</span>
        </button>
      </div>

      {/* COMPANY MASTER */}
      {activeTab === "COMPANY" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-4 sm:p-6 space-y-5 overflow-x-hidden">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <LuBuilding2 className="text-xl text-indigo-600" />
            <h2 className="text-lg font-bold uppercase text-slate-800 dark:text-white">
              COMPANY DETAILS
            </h2>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12">
              <Einput
                title="Company Name"
                name="Comp_Name"
                value={companyData.Comp_Name}
                handleInputChange={handleCompanyChange}
                redlabel="*"
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Address 1"
                name="Comp_Add1"
                value={companyData.Comp_Add1}
                handleInputChange={handleCompanyChange}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Address 2"
                name="Comp_Add2"
                value={companyData.Comp_Add2}
                handleInputChange={handleCompanyChange}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Address 3"
                name="Comp_Add3"
                value={companyData.Comp_Add3}
                handleInputChange={handleCompanyChange}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Eselect
                title="State"
                option={stateOptions}
                name="State"
                initialValue={companyData.State}
                handleInputChange={handleCompanyChange}
                redlabel="*"
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Eselect
                title="City"
                option={cityOptions}
                name="City"
                initialValue={companyData.City}
                handleInputChange={handleCompanyChange}
                redlabel="*"
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4 min-w-0">
              <Einput
                title="GSTIN"
                name="GSTIN"
                value={companyData.GSTIN}
                handleInputChange={handleCompanyGSTChange}
                maxLength={15}
                redlabel="*"
                className="w-full h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="State Code"
                name="State_Code"
                value={getStateCodeFromGST(companyData.GSTIN)}
                handleInputChange={() => {}}
                readOnly
                className="h-12 rounded-lg text-md"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <AButton
              type="button"
              variant="default"
              onClick={saveCompany}
              className="w-full sm:w-auto h-12 px-6 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              <LuSave />
              Save Company
            </AButton>
          </div>
        </div>
      )}

      {/* BRANCH MASTER */}
      {activeTab === "BRANCH" && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-4 sm:p-6 space-y-5 overflow-x-hidden">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <LuWarehouse className="text-xl text-indigo-600" />
            <h2 className="text-lg font-bold uppercase text-slate-800 dark:text-white">
              BRANCH / GODOWN DETAILS
            </h2>
          </div>

          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12">
              <Eselect
                title="Company"
                option={companyOptions}
                name="Comp_Code"
                initialValue={branchData.Comp_Code}
                handleInputChange={handleBranchChange}
                redlabel="*"
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Branch Name"
                name="Godw_Name"
                value={branchData.Godw_Name}
                handleInputChange={handleBranchChange}
                redlabel="*"
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Trade Name"
                name="TRADE_NAME"
                value={branchData.TRADE_NAME}
                handleInputChange={handleBranchChange}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Address 1"
                name="Godw_Add1"
                value={branchData.Godw_Add1}
                handleInputChange={handleBranchChange}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Address 2"
                name="Godw_Add2"
                value={branchData.Godw_Add2}
                handleInputChange={handleBranchChange}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Address 3"
                name="Godw_Add3"
                value={branchData.Godw_Add3}
                handleInputChange={handleBranchChange}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Pin Code"
                name="Pin_Code"
                value={branchData.Pin_Code}
                handleInputChange={handleBranchChange}
                maxLength={6}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Eselect
                title="State"
                option={stateOptions}
                name="State"
                initialValue={branchData.State}
                handleInputChange={handleBranchChange}
                redlabel="*"
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Eselect
                title="City"
                option={cityOptions}
                name="City"
                initialValue={branchData.City}
                handleInputChange={handleBranchChange}
                redlabel="*"
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="State Code"
                name="State_Code"
                value={getStateCodeFromGST(branchData.GST_No)}
                handleInputChange={() => {}}
                readOnly
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Range Code"
                name="Range_Code"
                value={branchData.Range_Code}
                handleInputChange={handleBranchChange}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Range Name"
                name="Range_Name"
                value={branchData.Range_Name}
                handleInputChange={handleBranchChange}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="Com Name"
                name="Com_Name"
                value={branchData.Com_Name}
                handleInputChange={handleBranchChange}
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="GST No"
                name="GST_No"
                value={branchData.GST_No}
                handleInputChange={handleBranchGSTChange}
                maxLength={15}
                redlabel="*"
                className="h-12 rounded-lg text-md"
              />
            </div>

            <div className="col-span-12 md:col-span-4">
              <Einput
                title="PAN No"
                name="PAN_No"
                value={branchData.PAN_No}
                handleInputChange={handleBranchChange}
                maxLength={10}
                className="h-12 rounded-lg text-md"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <AButton
              type="button"
              variant="default"
              onClick={saveBranch}
              className="w-full sm:w-auto h-12 px-6 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              <LuSave />
              Save Branch
            </AButton>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyBranchMaster;

