"use client";

import { useState } from "react";
import { useToast } from "@/app/hooks/useToast";
import axios from "axios";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import Einput from "@/components/atoms/Einput";
import AButton from "@/components/atoms/Button";
import HashloaderComponent from "@/components/Templates/hashloader";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

const useFormData = () => {
  const [formData, setFormData] = useState<any>({
    EmpMst: {
      PANNO: "",
      EMPFIRSTNAME: "",
      DOB: "",
      UID_NO: "",
      MOBILENO: "",
      OTP_With_Aadhaar: "",
      PAN_CARD_VER: false,
      PAN_NAME_MATCH_VER: false,
      AADHAAR_LINKED_VER: false,
      AADHAR_CARD_VER: false,
      photo: null,
      full_addressAadhaar: "",
      PERMANENTADDRESS1: "",
      profile: null,
      BANKACCOUNTNO: "",
      Cnf_BANKACCOUNTNO: "",
      ifsc_code: "",
      account_verified: false,
      BANKNAME: "",
      ACCOUNT_TYPE: "",
      BRANCH: "",
      PAYMENTMODE: "",
      Emp_Ac_Name: "",
    },
  });

  return { formData, setFormData };
};

function showSideAlert(message: any, type: any) {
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

const PageSimpleVerification = () => {
  const [panInfo, setPanInfo] = useState<any>(null);
  const [aadhaarInfo, setAadhaarInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [reference_id, setreference_id] = useState<string | null>(null);
  const [disabledOtp, setdisabledOtp] = useState(true);
  const { toast } = useToast();
  const [otpSent, setOtpSent] = useState(false);

  const { formData, setFormData } = useFormData();
  const user = useCurrentUser();

  const [IsVerifyAccountApi, setIsVerifyAccountApi] = useState(false);
  const [AccountData, setAccountData] = useState<any>(null);
  const [IsVerifyIFSCApi, setIsVerifyIFSCApi] = useState(false);
  const [IFSCData, setIFSCData] = useState<any>(null);

  const handleInputChange = (name: string, value: string) => {
    if (name === "MOBILENO") {
      value = value.replace(/\D/g, "");
      if (value.length > 10) return;
    }

    if (name === "PANNO") {
      value = value.toUpperCase();
      if (value.length > 10) return;
    }

    if (name === "UID_NO") {
      if (!/^\d{0,12}$/.test(value)) return;
      value = value.replace(/\D/g, "");
    }

    if (name === "BANKACCOUNTNO" || name === "Cnf_BANKACCOUNTNO") {
      value = value.replace(/\D/g, "");
    }

    setFormData((prevData: any) => ({
      ...prevData,
      EmpMst: {
        ...prevData.EmpMst,
        [name]: value,
      },
    }));
  };

  const VerifyAccountNo = async (option: number) => {
    if (option === 13) {
      if (!formData?.EmpMst?.ifsc_code) {
        showSideAlert("Please Enter IFSC Code", "warning");
        return;
      }
      if (!formData?.EmpMst?.BANKACCOUNTNO) {
        showSideAlert("Please Fill Bank Account No.", "warning");
        return;
      }

      try {
        setIsVerifyAccountApi(true);
        const result = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/panandadharapi/validate`,
          {
            option: option,
            Ifsc: formData?.EmpMst?.ifsc_code,
            account_number: formData?.EmpMst?.BANKACCOUNTNO,
          },
          {
            headers: { compcode: user?.Comp_Code },
          }
        );

        if (result?.status === 200) {
          const message = result?.data?.data?.message;
          if (message === "Bank Account details verified successfully.") {
            setAccountData(result?.data?.data);
            setFormData((prev: any) => ({
              ...prev,
              EmpMst: { ...prev.EmpMst, account_verified: true },
            }));
            showSideAlert("Account verified successfully", "success");
          } else {
            showSideAlert(message || "Verification failed", "warning");
          }
        }
      } catch (error) {
        console.error("Error", error);
        showSideAlert("Account verification failed", "error");
      } finally {
        setIsVerifyAccountApi(false);
      }
    }

    if (option === 12) {
      if (!formData?.EmpMst?.ifsc_code) {
        showSideAlert("Please Enter IFSC Code", "warning");
        return;
      }

      try {
        setIsVerifyIFSCApi(true);
        const result = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/panandadharapi/validate`,
          {
            option: option,
            Ifsc: formData?.EmpMst?.ifsc_code,
          },
          {
            headers: { compcode: user?.Comp_Code },
          }
        );

        if (result?.status === 200) {
          setIFSCData(result?.data);
          showSideAlert("IFSC verified successfully", "success");
        } else {
          showSideAlert("IFSC verification failed", "error");
        }
      } catch (error) {
        console.error("Error in IFSC verification:", error);
        showSideAlert("IFSC verification failed", "error");
      } finally {
        setIsVerifyIFSCApi(false);
      }
    }
  };

  const verifiyPan = async () => {
    const panNo = formData?.EmpMst?.PANNO;

    if (!panNo) {
      toast({ title: "Please Enter Pan Number", variant: "destructive" });
      return;
    }

    const panTrimmed = panNo.toString().trim().toUpperCase();
    const isValidPAN = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panTrimmed);

    if (!isValidPAN) {
      toast({ title: "Invalid PAN Format: ABCDE1234F", variant: "destructive" });
      return;
    }

    try {
      setIsLoading(true);
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/panAndAdharApi/validate`,
        {
          value: formData.EmpMst?.PANNO,
          name_as_per_pan: formData.EmpMst?.EMPFIRSTNAME,
          date_of_birth: formData.EmpMst?.DOB,
          option: "10",
        },
        {
          headers: { compcode: user?.Comp_Code, name: user?.name },
        }
      );

      const res = result?.data?.data;
      setPanInfo(res);

      if (res?.status == "valid") {
        setFormData((prev: any) => ({
          ...prev,
          EmpMst: {
            ...prev.EmpMst,
            PAN_CARD_VER: true,
            PAN_NAME_MATCH_VER: res.name_as_per_pan_match,
            AADHAAR_LINKED_VER: res.aadhaar_seeding_status === "y",
          },
        }));
        toast({ title: "PAN Card Verified successfully", variant: "default" });
      } else {
        setFormData((prev: any) => ({
          ...prev,
          EmpMst: {
            ...prev.EmpMst,
            PAN_CARD_VER: false,
            PAN_NAME_MATCH_VER: false,
            AADHAAR_LINKED_VER: false,
          },
        }));
        toast({ title: "Invalid PAN Card Number", variant: "destructive" });
      }
    } catch (error) {
      console.error("Error", error);
      toast({ title: "Verification failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const verifiyAadhaar = async () => {
    if (!formData.EmpMst?.UID_NO) {
      toast({ title: "Please enter Aadhaar number", variant: "destructive" });
      return;
    }

    if (!/^\d{12}$/.test(formData.EmpMst?.UID_NO)) {
      toast({ title: "Aadhaar must be 12 digits", variant: "destructive" });
      return;
    }

    try {
      setIsLoading(true);
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/panAndAdharApi/validate`,
        {
          value: formData.EmpMst?.UID_NO,
          option: "8",
        },
        {
          headers: { compcode: user?.Comp_Code, name: user?.name },
        }
      );

      const responseData = result?.data?.data;
      setAadhaarInfo(responseData);

      if (responseData?.reference_id) {
        toast({
          title: responseData?.message || "OTP sent successfully",
          variant: "default",
        });
        setreference_id(responseData.reference_id?.toString());
        setdisabledOtp(false);
        setOtpSent(true);
      } else if (responseData?.photo || responseData?.full_address) {
        toast({ title: "Aadhaar Verified", variant: "default" });
        setFormData((prev: any) => ({
          ...prev,
          EmpMst: {
            ...prev.EmpMst,
            AADHAR_CARD_VER: true,
            photo:
              formData.EmpMst.profile == null
                ? responseData.photo
                : prev.EmpMst.photo,
            full_addressAadhaar: responseData.full_address,
            PERMANENTADDRESS1: responseData.full_address,
            EMPFIRSTNAME: responseData.name || prev.EmpMst.EMPFIRSTNAME,
            DOB: responseData.date_of_birth || prev.EmpMst.DOB,
          },
        }));
      } else {
        setOtpSent(false);
        toast({
          title: responseData?.message || "Invalid Aadhaar",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error in Aadhaar verification:", error);
      toast({ title: "Verification failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const OTPVerififyed = async () => {
    if (!reference_id || !formData.EmpMst?.OTP_With_Aadhaar) return;

    try {
      setIsLoading(true);
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/panAndAdharApi/validate`,
        {
          value: formData.EmpMst?.UID_NO,
          ref_id: reference_id,
          otp: formData.EmpMst?.OTP_With_Aadhaar,
          option: "9",
        },
        {
          headers: { compcode: user?.Comp_Code, name: user?.name },
        }
      );

      const responseData = result?.data?.data;
      setAadhaarInfo(responseData);

      if (responseData?.status?.toLowerCase() === "valid") {
        setFormData((prev: any) => ({
          ...prev,
          EmpMst: {
            ...prev.EmpMst,
            AADHAR_CARD_VER: true,
            photo: responseData.photo || prev.EmpMst.photo,
            full_addressAadhaar:
              responseData.full_address || prev.EmpMst.full_addressAadhaar,
            PERMANENTADDRESS1:
              responseData.full_address || prev.EmpMst.PERMANENTADDRESS1,
            EMPFIRSTNAME: responseData.name || prev.EmpMst.EMPFIRSTNAME,
            DOB: responseData.date_of_birth || prev.EmpMst.DOB,
          },
        }));
        setdisabledOtp(true);
        setOtpSent(false);
        toast({ title: "Aadhaar Verified with OTP", variant: "default" });
      } else {
        toast({
          title: responseData?.message || "Invalid OTP",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error in OTP verification:", error);
      toast({ title: "OTP Verification failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 p-3 sm:p-5 space-y-5">
      <HashloaderComponent isLoading={isLoading} />

      {/* Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-slate-800 dark:text-white">
            PAN , AADHAAR AND ACCOUNT VERIFICATION
          </h1>
        </div>

      </div>

      {/* 3-Column Verification Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Card 1: PAN Verification */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-4">
          <div className="flex items-center gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold uppercase text-slate-800 dark:text-white">
              PAN VERIFICATION
            </h2>
          </div>

          <Einput
            title="PAN Card No."
            type="text"
            name="PANNO"
            value={formData.EmpMst?.PANNO}
            handleInputChange={handleInputChange}
            placeholder="ABCDE1234F"
            redlabel="*"
            className="h-12 rounded-lg text-md"
          />

          <Einput
            title="First Name"
            type="text"
            name="EMPFIRSTNAME"
            value={formData.EmpMst?.EMPFIRSTNAME}
            handleInputChange={handleInputChange}
            placeholder="Enter first name"
            className="h-12 rounded-lg text-md"
          />

          <Einput
            title="Date Of Birth"
            type="date"
            name="DOB"
            value={formData.EmpMst?.DOB}
            handleInputChange={handleInputChange}
            className="h-12 rounded-lg text-md"
          />

          <div className="flex justify-center pt-1">
            <AButton
              type="button"
              variant="default"
              onClick={verifiyPan}
              disabled={isLoading}
              className="h-12 px-6 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center gap-2 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              {isLoading ? "Verifying..." : "Verify PAN Card"}
            </AButton>
          </div>

          {formData.EmpMst?.PAN_CARD_VER && panInfo && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <h3 className="text-md font-bold text-slate-700 dark:text-slate-200">
                PAN Verification Details ✓
              </h3>
              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-md text-slate-500">PAN Number</p>
                    <p className="text-md font-semibold text-slate-800 dark:text-white">
                      {panInfo.pan || formData.EmpMst?.PANNO}
                    </p>
                  </div>
                  <div>
                    <p className="text-md text-slate-500">Status</p>
                    <p className="text-md font-semibold text-emerald-600">
                      {panInfo.status === "valid" ? "Valid" : panInfo.status}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-md text-slate-500">Name Match</p>
                    <p
                      className={`text-md font-semibold ${
                        panInfo.name_as_per_pan_match
                          ? "text-emerald-600"
                          : "text-red-600"
                      }`}
                    >
                      {panInfo.name_as_per_pan_match
                        ? "✓ Matched"
                        : "✗ Not Matched"}
                    </p>
                  </div>
                  <div>
                    <p className="text-md text-slate-500">DOB Match</p>
                    <p
                      className={`text-md font-semibold ${
                        panInfo.date_of_birth_match
                          ? "text-emerald-600"
                          : "text-red-600"
                      }`}
                    >
                      {panInfo.date_of_birth_match
                        ? "✓ Matched"
                        : "✗ Not Matched"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-md text-slate-500">Aadhaar Linked</p>
                    <p
                      className={`text-md font-semibold ${
                        panInfo.aadhaar_seeding_status === "y"
                          ? "text-emerald-600"
                          : "text-amber-600"
                      }`}
                    >
                      {panInfo.aadhaar_seeding_status === "y"
                        ? "✓ Linked"
                        : "Not Linked"}
                    </p>
                  </div>
                  <div>
                    <p className="text-md text-slate-500">Category</p>
                    <p className="text-md font-semibold text-slate-800 dark:text-white">
                      {panInfo.category || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {formData.EmpMst?.PAN_CARD_VER === false && panInfo && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <h3 className="text-md font-bold text-red-600">
                PAN Verification Failed ✗
              </h3>
              <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4">
                <p className="text-md font-semibold text-red-700 dark:text-red-300">
                  Invalid PAN Card Number
                </p>
                {panInfo.message && (
                  <p className="text-md text-red-600 mt-1">{panInfo.message}</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Card 2: Aadhaar Verification */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-4">
          <div className="flex items-center gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold uppercase text-slate-800 dark:text-white">
              AADHAAR VERIFICATION
            </h2>
          </div>

          <Einput
            title="Aadhaar No."
            type="text"
            name="UID_NO"
            value={formData.EmpMst?.UID_NO}
            handleInputChange={handleInputChange}
            maxLength={12}
            placeholder="12-digit Aadhaar"
            redlabel="*"
            className="h-12 rounded-lg text-md"
          />

          <div className="flex justify-center">
            <AButton
              type="button"
              variant="default"
              onClick={verifiyAadhaar}
              disabled={isLoading}
              className="h-12 px-6 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center gap-2 shadow-sm"
            >
              <Mail className="w-4 h-4" />
              {isLoading ? "Sending OTP..." : "Send OTP To Verify"}
            </AButton>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              OTP Verification
            </h3>

            <div className="grid grid-cols-12 gap-3 items-end">
              <div className="col-span-6">
                <Einput
                  title="Enter OTP"
                  type="number"
                  name="OTP_With_Aadhaar"
                  value={formData.EmpMst?.OTP_With_Aadhaar}
                  handleInputChange={handleInputChange}
                  maxLength={6}
                  disabled={disabledOtp}
                  placeholder="000000"
                  redlabel="*"
                  className="h-12 rounded-lg text-center text-lg tracking-widest"
                />
              </div>

              <div className="col-span-6">
                <AButton
                  type="button"
                  variant="default"
                  onClick={OTPVerififyed}
                  disabled={disabledOtp || isLoading}
                  className="w-full h-12 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center justify-center gap-2 shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isLoading ? "Verifying..." : "Verify OTP"}
                </AButton>
              </div>
            </div>

            <p className="text-md text-slate-500">
              Enter 6-digit OTP sent to registered mobile
            </p>
          </div>

          {formData.EmpMst?.AADHAR_CARD_VER && aadhaarInfo && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                  Aadhaar Verification Details
                </h3>
                <span className="px-3 py-1 rounded-full text-md font-semibold bg-emerald-100 text-emerald-700">
                  Verified ✓
                </span>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4 space-y-3">
                {aadhaarInfo.photo && (
                  <img
                    src={`data:image/jpeg;base64,${aadhaarInfo.photo}`}
                    alt="Aadhaar Photo"
                    className="w-24 h-24 rounded-xl object-cover shadow"
                  />
                )}
                <p className="text-md font-semibold text-slate-800 dark:text-white">
                  {aadhaarInfo.name || "N/A"} ({aadhaarInfo.gender || "N/A"})
                </p>
                <p className="text-md text-slate-600 dark:text-slate-300">
                  DOB: {aadhaarInfo.date_of_birth || "N/A"} | C/O:{" "}
                  {aadhaarInfo.care_of || "N/A"}
                </p>
                <p className="text-md text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 p-3 rounded-lg">
                  {aadhaarInfo.full_address || "N/A"}
                </p>
              </div>
            </div>
          )}

          {formData.EmpMst?.AADHAR_CARD_VER === false &&
            aadhaarInfo &&
            (aadhaarInfo.message?.includes("exists") ||
              aadhaarInfo.message?.includes("Exists")) && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3 text-md font-medium text-amber-800 dark:text-amber-300">
                  {aadhaarInfo.message}
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 space-y-2">
                  <p className="text-md font-semibold text-slate-800 dark:text-white">
                    {aadhaarInfo.name || "N/A"} ({aadhaarInfo.gender || "N/A"})
                  </p>
                  <p className="text-md text-slate-600 dark:text-slate-300">
                    DOB: {aadhaarInfo.date_of_birth || "N/A"}
                  </p>
                  <p className="text-md text-slate-700 dark:text-slate-300">
                    {aadhaarInfo.full_address || "N/A"}
                  </p>
                </div>
              </div>
            )}

          {formData.EmpMst?.AADHAR_CARD_VER === false &&
            !otpSent &&
            aadhaarInfo &&
            !aadhaarInfo.message?.includes("exists") &&
            !aadhaarInfo.message?.includes("Exists") && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 space-y-1">
                  <p className="text-md font-bold text-red-700 dark:text-red-300">
                    Invalid Aadhaar Number
                  </p>
                  {aadhaarInfo.message && (
                    <p className="text-md text-red-600">{aadhaarInfo.message}</p>
                  )}
                </div>
              </div>
            )}
        </div>

        {/* Card 3: Bank Account Verification */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-4">
          <div className="flex items-center gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold uppercase text-slate-800 dark:text-white">
              BANK ACCOUNT VERIFICATION
            </h2>
          </div>

          <Einput
            title="Account No."
            type="text"
            name="BANKACCOUNTNO"
            value={formData.EmpMst?.BANKACCOUNTNO}
            handleInputChange={handleInputChange}
            placeholder="Bank account number"
            redlabel="*"
            className="h-12 rounded-lg text-md"
          />

          <Einput
            title="IFSC Code"
            type="text"
            name="ifsc_code"
            value={formData.EmpMst?.ifsc_code}
            handleInputChange={handleInputChange}
            placeholder="Bank IFSC code"
            redlabel="*"
            className="h-12 rounded-lg text-md"
          />

          <div className="grid grid-cols-2 gap-3 pt-1">
            <AButton
              type="button"
              variant="default"
              onClick={() => VerifyAccountNo(13)}
              disabled={
                IsVerifyAccountApi ||
                !formData.EmpMst?.BANKACCOUNTNO ||
                !formData.EmpMst?.ifsc_code
              }
              className="w-full h-12 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              {IsVerifyAccountApi ? "Verifying..." : "Verify Account"}
            </AButton>

            <AButton
              type="button"
              variant="default"
              onClick={() => VerifyAccountNo(12)}
              disabled={IsVerifyIFSCApi || !formData.EmpMst?.ifsc_code}
              className="w-full h-12 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              {IsVerifyIFSCApi ? "Verifying..." : "Verify IFSC"}
            </AButton>
          </div>

          {formData.EmpMst?.account_verified && AccountData && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-md font-bold text-slate-800 dark:text-white">
                  Account Verification Details ✓
                </h3>
                <span className="px-3 py-1 rounded-full text-md font-semibold bg-emerald-100 text-emerald-700">
                  Verified
                </span>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4 space-y-2">
                <p className="text-md text-slate-600 dark:text-slate-300">
                  Account No:{" "}
                  <span className="font-bold text-slate-800 dark:text-white">
                    {formData.EmpMst?.BANKACCOUNTNO}
                  </span>
                </p>
                <p className="text-md text-slate-600 dark:text-slate-300">
                  Name at Bank:{" "}
                  <span className="font-bold text-slate-800 dark:text-white">
                    {AccountData.name_at_bank || "N/A"}
                  </span>
                </p>
              </div>
            </div>
          )}

          {IFSCData && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-md font-bold text-slate-800 dark:text-white">
                  IFSC Verification Details ✓
                </h3>
                <span className="px-3 py-1 rounded-full text-md font-semibold bg-blue-100 text-blue-700">
                  Verified
                </span>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 space-y-2">
                <p className="text-md font-bold text-slate-800 dark:text-white">
                  {IFSCData.BANK || "N/A"} ({IFSCData.IFSC || formData.EmpMst?.ifsc_code})
                </p>
                <p className="text-md text-slate-600 dark:text-slate-300">
                  {IFSCData.BRANCH || "N/A"}, {IFSCData.CITY || "N/A"},{" "}
                  {IFSCData.STATE || "N/A"}
                </p>
                <div className="grid grid-cols-4 gap-2 pt-2">
                  {["NEFT", "RTGS", "IMPS", "UPI"].map((mode) => (
                    <div
                      key={mode}
                      className={`px-2 py-1.5 rounded-lg text-center text-md font-semibold ${
                        IFSCData[mode]
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {mode}: {IFSCData[mode] ? "Yes" : "No"}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageSimpleVerification;
