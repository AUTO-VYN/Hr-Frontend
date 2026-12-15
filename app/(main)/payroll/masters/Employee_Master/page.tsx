"use client";
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFormData } from "./Context/FormDataContext";
import EmpTabs from "./EmpTabs";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { v4 as uuidv4 } from "uuid";
import Swal from "sweetalert2";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import HashloaderComponent from "@/components/Templates/hashloader";
// import { useSearchParams, useRouter } from "next/navigation";
import { useSearchParams, useRouter } from "next/navigation";
import DigiLockerVerification from "@/components/Digilocker/DigiLockerVerification";
import TutorialHelpButton from "@/components/atoms/TutorialHelpButton1";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  FileText,
  RotateCw,
  X,
  Plus,
  Moon,
  HelpCircle,
  Search,
  BadgeCheck,
  Check,
} from "lucide-react";
import { useSecureStorage } from "@/app/hooks/comp-key-data";
import EmployeeIdentitySection from "./BasicInfo";
import EmployeeMiniHeader from "./EmployeeMiniHeader";
const intialdata = {
  Comp_Code: null,
  SrNo: null,
  Created_by: "admin",
  EmpMst: {
    EMPCODE: null,
    MSPIN: null,
    TITLE: null,
    EMPFIRSTNAME: null,
    EMPLASTNAME: null,
    PERMANENTADDRESS1: null,
    PERMANENTADDRESS2: null,
    MOBILE_NO: null,
    CONTRACT_NUMBER: null,
    landline_no: null,
    Father_Mob: null,
    Mother_Mob: null,
    Spouse_Mob: null,
    CNATIONALITY: null,
    PCITY: null,
    PPINCODE: null,
    PSTATE: null,
    CURRENTADDRESS1: null,
    CURRENTADDRESS2: null,
    CCITY: null,
    CPINCODE: null,
    CSTATE: null,
    LANDLINENO: null,
    MOBILENO: null,
    EMERGENCYNAME: null,
    EMERGENCYNO: null,
    PANNO: null,
    PASSPORTNO: null,
    PASSEXPIRYDATE: null,
    driving_licence: null,
    columndoc_type: null,
    BLOODGROUP: null,
    DOB: null,
    GENDER: null,
    MARITALSTATUS: null,
    DOM: null,
    SKILLS: null,
    BASICQUALIFICATION: null,
    PROFESSIONALQUALIFICATION: null,
    FATHERNAME: null,
    FATHEROCCUPATION: null,
    FATHERCONTACTNO: null,
    MOTHERNAME: null,
    MOTHERCONTACTNO: null,
    SPOUSENAME: null,
    SPOUSECONTACTNO: null,
    SPOUSEGENDER: null,
    SIBLINGNAME: null,
    SIBLINGCONTACTNO: null,
    PREVIOUSCOMPANYNAME: null,
    PRECOMPCITY: null,
    PRECOMPCONTACTNO: null,
    PREJOININGDATE: null,
    PREENDDATE: null,
    PREDESIGNATION: null,
    EMPREFERENCENAME: null,
    REFERENCEDESIGNATION: null,
    ISMEDICALATTENTION: null,
    ISSERIOUSILLNESS: null,
    ISALLERGIES: null,
    CORPORATEMAILID: null,
    Created_by: null,
    CURRENTJOINDATE: null,
    PAYMENTMODE: null,
    BANKNAME: null,
    BANKACCOUNTNO: null,
    EMPLOYEETYPE: null,
    ORGANISATIONNAME: null,
    SBU_FUNCTION: null,
    DIVISION: null,
    REGION: null,
    UNIT: null,
    SECTION: null,
    LEVEL: null,
    uidno: null,
    pfper: null,
    esiper: null,
    PFNO: null,
    ESINO: null,
    Ledger_Code: null,
    Acnt_Loc: null,
    UAN_No: null,
    EmpType: null,
    IsMSPN: null,
    MSPN_DTL: null,
    ESI_DEDUCTION: null,
    PF_DEDUCTION: null,
    pro_tax: null,
    TCS_Rate: null,
    Rec_Date: null,
    ifsc_code: null,
    pre_Exp: null,
    Interview_Date: null,
    Sal_Region: null,
    LWFNO: null,
    Emp_Ac_Name: null,
    PF_Date: null,
    ESI_Date: null,
    PASSPORT_EXPDATE: null,
    Punch_Type: null,
    PAY_CODE: null,
    Sal_Hold: null,
    InBudget: false,
    Induction_Done: false,
    ExitInterview_Done: false,
    LOCATION: null,
    ROLE: null,
    EMPLOYEEDESIGNATION: null,
    GRADE: null,
    SUPERVISORID: null,
    SUPERVISOR: null,
    ISTIMEVALIDATION: null,
    ISPAYROLL: null,
    PAYCYCLEDURATION: null,
    PROBATIONPERIOD: null,
    PROBATIONLEAVES: null,
    NOTICEPERIOD: null,
    RELCODE: null,
    Exp_Date: null,
    Export_Type: 1,
    Loc_Code: null,
    ServerId: 1,
    DRIVINGLIC_ISSUEDATE: null,
    DRIVINGLIC_ISSUEPALACE: null,
    ACCOUNT_TYPE: null,
    PFTRUST_NO: null,
    EMPHEIGHT: null,
    EMPWEIGHT: null,
    P_NATIONALITY: null,
    UID_NO: null,
    ALTERNET_MAIL: null,
    EMPDEPENDENT: null,
    CHILDREN_DETAIL: null,
    LANGUAGE_DETAIL: null,
    NOMINEE_DETAIL: null,
    EMP_SHIFT: null,
    PF: null,
    PFSALARY_LIMIT: null,
    LWF: null,
    ESI_AMOUNT: null,
    BONUS_AMOUNT: null,
    GRATUITY: null,
    MONTHLY_CTC: null,
    ANNUAL_CTC: null,
    COMP_NAME: null,
    JOINING_TYPE: null,
    BRANCH: null,
    EMP_STATUS: null,
    USR_NAME: null,
    APPLICATION_ID: null,
    APPROVED_AUTHO: null,
    BIOMETRIC_ID: null,
    PROPOSEDRETIRE_DATE: null,
    LASTWOR_DATE: null,
    RELEVE_STATUS: null,
    ADUSER_NAME: null,
    EXT_NO: null,
    AUTOMAILER: null,
    WEEKLYOFF: null,
    RESIGN_APPR: null,
    AX_EMP_CODE: null,
    AX_BAL: null,
    Prob_period: null,
    empcode2: null,
    empcode3: null,
    empcode4: null,
    ADHARNO: null,
    pfnumber: null,
    esinumber: null,
    ein: null,
    mobile_limit: null,
    IEMI: null,
    IsRW: null,
    Reporting_1: null,
    Reporting_2: null,
    Reporting_3: null,
    App_Mispunch: null,
    App_Leave: null,
    App_Attendance: null,
    FCM_TockenId: null,
    Android_ID: null,
    multi_loc: null,
    Token: null,
    Is_Profile_Filled: null,
    mPunch: null,
    mApprove: null,
    mMispunch: null,
    mLeave: null,
    mCalender: null,
    mDeviceLog: null,
    mAttendanceLog: null,
    mLocationLog: null,
    mToDoList: null,
    mSuggestions: null,
    mUpdateIMEI: null,
    mTrackingReport: null,
    mLiveLocation: null,
    mAssetScan: null,
    mGeoFenceSetting: null,
    adhar: null,
    pan: null,
    salary: null,
    other: null,
    BONUS: null,
    MOBILE_RIGHTS: null,
    CDIST: null,
    PDIST: null,
    DD_CLUB: null,
    RESIGNED_STATUS: null,
    SEPRATION_CATE: null,
  },
  EmpEdu: [],
  EmpLang: [],
  EmpItSkill: [],
  EmpExperience: [],
  AssetIssue: [],
  EmpFamily: [],
  ImgSourseArray: [],
  ImgSourseArray1: [],
  imageSrc: null,
  imageSrc1: null,
};

function showSideAlert(message, type) {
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

// Example usage:

function EmployeeMasterContent() {
  const router = useRouter();
  const user = useCurrentUser();
  const { compdata } = useSecureStorage();
  const { formData, setFormData } = useFormData();
  const [empcode, setEmpcode] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [UpdateDisable, setUpdateDisable] = useState(true);
  const [SaveDisable, setSaveDisable] = useState(false);
  const [adharSrc, setadharSrc] = useState(null);
  const [panSrc, setpanSrc] = useState(null);
  const [salarySrc, setsalarySrc] = useState(null);
  const [otherSrc, setOtherSrc] = useState(null);
  const [cityoption, setCityoption] = useState([]);
  const [divisionoption, setDivisionoption] = useState([]);
  const [empDataRefresh, setEmpDataRefresh] = useState(false);
  const [EMPLOYEEDESIGNATIONoption, setEMPLOYEEDESIGNATIONoption] = useState(
    [],
  );
  const [Empshiftoption, setEmpshiftoption] = useState([]);
  const [locationnoption, setlocationnoption] = useState([]);
  const [SECTIONoption, setSECTIONoption] = useState([]);
  const [STATEoption, setSTATEoption] = useState([]);
  const [MasterData, setMasterData] = useState([]);
  const [SalRegionoption, setSalRegionoption] = useState([]);
  const [isDigiOpen, setIsDigiOpen] = useState(false);
  const [documentData, setDocumentData] = useState<any>(null);
  const [MandatoryFieldsOption, setMandatoryFieldsOption] = useState([]);
  const searchParams = useSearchParams();
  const Empcode = searchParams.get("UTD");

  const initialBankDetailsRef = useRef<{
    BANKNAME?: any;
    ACCOUNT_TYPE?: any;
    BANKACCOUNTNO?: any;
    BRANCH?: any;
    PAYMENTMODE?: any;
    ifsc_code?: any;
    Emp_Ac_Name?: any;
    Sal_Hold?: any;
  } | null>(null);

  useEffect(() => {
    const handleBankUpdated = () => {
      if (formData?.EmpMst) {
        initialBankDetailsRef.current = {
          BANKNAME: formData.EmpMst.BANKNAME ?? null,
          ACCOUNT_TYPE: formData.EmpMst.ACCOUNT_TYPE ?? null,
          BANKACCOUNTNO: formData.EmpMst.BANKACCOUNTNO ?? null,
          BRANCH: formData.EmpMst.BRANCH ?? null,
          PAYMENTMODE: formData.EmpMst.PAYMENTMODE ?? null,
          ifsc_code: formData.EmpMst.ifsc_code ?? null,
          Emp_Ac_Name: formData.EmpMst.Emp_Ac_Name ?? null,
          Sal_Hold: formData.EmpMst.Sal_Hold ?? null,
        };
      }
    };
    window.addEventListener("bankDetailsUpdated", handleBankUpdated);
    return () =>
      window.removeEventListener("bankDetailsUpdated", handleBankUpdated);
  }, [formData?.EmpMst]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.Comp_Code) {
        return;
      }

      try {
        const data = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/employee/masters`,
          {},
          {
            headers: {
              compcode: user.Comp_Code,
              name: user.name,
            },
          },
        );

        const result = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/employee/findallemp`,
          {
            branch: user.branch,
          },
          {
            headers: {
              compcode: user.Comp_Code,
              name: user.name,
            },
          },
        );

        const convertValuesToString = (array) => {
          return array.map((obj) => ({
            label: obj.label,
            value: String(obj.value),
          }));
        };

        const masters = data.data.data;

        setMasterData(masters);
        setCityoption(convertValuesToString(masters.CITY));
        setDivisionoption(convertValuesToString(masters.DIVISION));
        setEMPLOYEEDESIGNATIONoption(
          convertValuesToString(masters.EMPLOYEEDESIGNATION),
        );
        setEmpshiftoption(convertValuesToString(masters.EMP_SHIFT));
        setlocationnoption(convertValuesToString(masters.LOCATION));
        setSECTIONoption(convertValuesToString(masters.SECTION));
        setSTATEoption(convertValuesToString(masters.STATE));
        setSalRegionoption(convertValuesToString(masters.Sal_Region));
        setEmpcode(result.data?.data);
        setChannelOption(convertValuesToString(masters.CHANNEL1));
        setClusterOption(convertValuesToString(masters.CLUSTER1));
      } catch (error) {
        console.error(
          "Employee master API error:",
          error?.response?.data || error,
        );
      }
    };

    fetchData();
  }, [user?.Comp_Code, user?.name, user?.branch, empDataRefresh]);

  useEffect(() => {
    if (!user?.Comp_Code) {
      return;
    }

    const fetchDataforMandatory = async () => {
      const data = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/GetMandtoryFieldsName`,
        { misc_code: 1 },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        },
      );
      const convertValuesToString = (array) => {
        return array.map((obj) => {
          return {
            label: obj.label,
            value: String(obj.value),
          };
        });
      };
      const masters = data.data.Result;
      console.log(masters, "data");
      setMandatoryFieldsOption(convertValuesToString(masters));
    };
    fetchDataforMandatory();
  }, [user?.Comp_Code, user?.name, user?.branch, empDataRefresh]);

  //start add code

  const mandatorySet = useMemo(() => {
    return new Set(MandatoryFieldsOption.map((f) => f.value?.toString()));
  }, [MandatoryFieldsOption]);

  const isMandatory = (fieldName) => {
    if (!fieldName) return false;
    return mandatorySet.has(fieldName.toString());
  };

  /////////////////////////////////////////////////////
  const recordCompletion = useMemo(() => {
    const keys = Array.from(mandatorySet || []);
    const total = keys.length;

    if (!total) {
      return { percent: 0, filled: 0, total: 0, left: 0 };
    }

    const filled = keys.filter((k) => {
      const v = formData?.EmpMst?.[k];
      return v !== null && v !== undefined && String(v).trim() !== "";
    }).length;

    const left = Math.max(total - filled, 0);
    const percent = Math.min(100, Math.round((filled / total) * 100));

    return { percent, filled, total, left };
  }, [mandatorySet, formData]);
  // end add code

  ///////////////////////////////////////////
  const SECTION_FIELDS: Record<string, string[]> = {
    // ✅ BASIC INFO (key: identity)
    identity: [
      "EmpMst.EMPCODE",
      "EmpMst.TITLE",
      "EmpMst.GENDER",
      "EmpMst.EmpType",
      "EmpMst.EMPLOYEEDESIGNATION",
      "EmpMst.Sal_Region",
      "EmpMst.CHANNEL",
      "EmpMst.CLUSTER",
      "EmpMst.LOCATION",
      "EmpMst.SECTION",
      "EmpMst.DIVISION",
    ],
    // ✅ EMPLOYEE IDENTITY (key: info)
    info: [
      "EmpMst.Interview_Date",
      "EmpMst.EMP_STATUS",
      "EmpMst.CURRENTJOINDATE",
      "EmpMst.DOB",
      "EmpMst.Apprentice_Date_From",
      "EmpMst.Apprentice_Date_To",
      "EmpMst.PROBATIONPERIOD",
      "EmpMst.Source_Code",
      "EmpMst.Prob_period",
      "EmpMst.Confirmation_Date",
      "EmpMst.CORPORATEMAILID",
      "EmpMst.MOBILENO",
      "EmpMst.MOBILE_NO",
      "EmpMst.EMERGENCYNO",
      "EmpMst.SKILLS",
      "EmpMst.Induction_Done",
      "EmpMst.PANNO",
      "EmpMst.PAN_CARD_VER",
      "EmpMst.AADHAAR_LINKED_VER",
      "EmpMst.PAN_NAME_MATCH_VER",
      "EmpMst.UID_NO",
      "EmpMst.OTP_With_Aadhaar",
      "EmpMst.AADHAR_CARD_VER",
      "EmpMst.PASSPORTNO",
      "EmpMst.PASSEXPIRYDATE",
      "EmpMst.PASSPORT_VER",
      "EmpMst.DRIVINGLIC_ISSUEPALACE",
      "EmpMst.Dlv_Type",
      "EmpMst.DRIVINGLIC_ISSUEDATE",
      "EmpMst.DRIVINGLIC_EXPDATE",
      "EmpMst.DRIVING_VER",
    ],
    // ✅ PERSONAL INFO (key: personal)
    personal: [
      "EmpMst.FATHERNAME",
      "EmpMst.Father_Mob",
      "EmpMst.SPOUSENAME",
      "EmpMst.MOTHERNAME",
      "EmpMst.MOTHERCONTACTNO",
      "EmpMst.SPOUSECONTACTNO",
      "EmpMst.RELCODE",
      "EmpMst.ALTERNET_MAIL",
      "EmpMst.DOM",
      "EmpMst.Marital_Status",
      "EmpMst.BLOODGROUP",
      "EmpMst.EMPHEIGHT",
      "EmpMst.EMPWEIGHT",
      "EmpMst.PERMANENTADDRESS1",
      "EmpMst.PCITY",
      "EmpMst.PPINCODE",
      "EmpMst.PSTATE",
      "EmpMst.PDIST",
      "EmpMst.CURRENTADDRESS1",
      "EmpMst.CCITY",
      "EmpMst.CPINCODE",
      "EmpMst.CSTATE",
      "EmpMst.CDIST",
      "EmpFamily",
    ],
    // ✅ SALARY DETAILS (key: salary)
    salary: [
      "EmpMst.PFNO",
      "EmpMst.pfper",
      "EmpMst.PF_Date",
      "EmpMst.pfnumber",
      "EmpMst.ESINO",
      "EmpMst.esinumber",
      "EmpMst.ESI_Date",
      "EmpMst.UAN_No",
      "EmpMst.LWFNO",
      "EmpMst.WEEKLYOFF",
      "EmpMst.BONUS",
      "EmpMst.pro_tax",
      "EmpMst.EMP_SHIFT",
      "EmpMst.LIN_NO",
      "EmpMst.GRADE",
      "EmpMst.Sal_Region",
      "EmpMst.Punch_Type",
      "EmpMst.BANKNAME",
      "EmpMst.BANKACCOUNTNO",
      "EmpMst.Cnf_BANKACCOUNTNO",
      "EmpMst.ifsc_code",
      "EmpMst.BRANCH",
      "EmpMst.Emp_Ac_Name",
      "EmpMst.ACCOUNT_TYPE",
      "EmpMst.PAYMENTMODE",
      "EmpMst.Sal_Hold",
      // Salary Breakup
      "EmpMst.Effective_date",
      "EmpMst.Gross_Salary",
      "EmpMst.Basic",
      "EmpMst.HRA",
      "EmpMst.Conveyance",
      "EmpMst.Medical",
      "EmpMst.Other",
      "EmpMst.Washing",
      "EmpMst.Uniform",
      "EmpMst.ANNUAL_CTC",
      "EmpMst.LWF",
      "EmpMst.PFSALARY_LIMIT",
      "EmpMst.BONUS_AMOUNT",
      "EmpMst.CTC",
    ],
    // ✅ EDUCATION/SKILLS (key: education)
    education: [
      "EmpEdu",
      "EmpItSkill",
      "EmpLang",
      "EmpCertificates.DegreeCert",
      "EmpCertificates.SkillCert",
      "EmpCertificates.LangCert",
      "EmpCertificates.OtherCert",
    ],
    // ✅ WORK DETAILS (key: work)
    work: ["EmpExperience"],
    // ✅ MOBILE APP ACCESS (key: mobile)
    mobile: [
      "EmpMst.App_Attendance",
      "EmpMst.mMispunch",
      "EmpMst.IEMI",
      "EmpMst.mApprove",
      "EmpMst.Android_ID",
      "EmpMst.mLeave",
      "EmpMst.mPunch",
      "EmpMst.mCalender",
      "EmpMst.MOBILE_RIGHTS",
      "EmpMst.Reporting_1",
      "EmpMst.Reporting_2",
      "EmpMst.Reporting_3",
      "EmpMst.empcode2",
      "EmpMst.empcode3",
      "EmpMst.empcode4",
      "EmpMst.IsiphoneUser",
      "EmpMst.userNameIphone",
      "EmpMst.userPassIphone",
      "EmpMst.GEOOFFENCELOC",
      "EmpMst.ShiftIn_Relaxation",
      "EmpMst.ShiftOut_Relaxation",
      "EmpMst.Relaxation_Type",
      "EmpMst.Cumulative_Relaxation",
      "EmpMst.MSPIN",
      "EmpMst.MSPN_Id",
      "EmpMst.IsMSPN",
      "EmpMst.MSPN_DTL",
    ],
    // ✅ ASSET ISSUE (key: asset)
    asset: ["AssetIssue"],
    // ✅ DOC UPLOAD (key: doc)
    doc: [
      "EmpMst.adhar",
      "EmpMst.pan",
      "EmpMst.salary",
      "EmpMst.other1",
      "EmpMst.other2",
      "EmpMst.other3",
      "EmpMst.other4",
      "EmpMst.otherpdf",
    ],
    // ✅ OTHERS (key: others)
    others: [
      "EmpMst.CATEGORY",
      "EmpMst.COSTCENTRE",
      "EmpMst.PREVIOUSCOMPANYNAME",
      "EmpMst.BASICQUALIFICATION",
      "EmpMst.EXP_IN_YEAR",
      "EmpMst.CNATIONALITY",
      "EmpMst.PRECOMPCITY",
      "EmpMst.PREDESIGNATION",
      "EmpMst.Acnt_Loc",
      "EmpMst.USR_NAME",
      "EmpMst.APPLICATION_ID",
      "EmpMst.BIOMETRIC_ID",
      "EmpMst.LEVEL",
      "EmpMst.EXT_NO",
      "EmpMst.PROPOSEDRETIRE_DATE",
      "EmpMst.AX_EMP_CODE",
      "EmpMst.ROLE",
    ],
    // ✅ SEPARATION (key: separation)
    separation: [
      "EmpMst.RESIGNATION_SUBMISSION_DATE",
      "EmpMst.NOTICEPERIOD",
      "EmpMst.REASON_FOR_RESIGNATION",
      "EmpMst.TEN_LEAVE_DATE",
      "EmpMst.SEPERATIONREMARKS",
      "EmpMst.SEPARATION_MODE",
      "EmpMst.ExitInterview_Done",
      "EmpMst.RESIGNED_STATUS",
      "EmpMst.SEPRATION_CATE",
      "EmpMst.LASTWOR_DATE",
      "EmpMst.DATE_OF_EXIT_INTERVIEW",
      "EmpMst.DATE_OF_SETTLEMENT",
      "EmpMst.INTERVIEWREMAKS",
      "EmpMst.Separation1",
      "EmpMst.Separation2",
      "EmpMst.Separation3",
      "EmpMst.Separation4",
    ],
  };

  // active section controlled by sidebar
  const [activeSection, setActiveSection] = useState<string>("identity");
  const [dynamicFields, setDynamicFields] = useState<Record<string, string[]>>({});

  const ROOT_TABLE_NAMES = useMemo(
    () =>
      new Set([
        "EmpEdu",
        "EmpItSkill",
        "EmpLang",
        "EmpExperience",
        "EmpFamily",
        "AssetIssue",
        "EmpCertificates",
      ]),
    [],
  );

  const normalizeFieldName = useCallback(
    (name: string, section?: string): string => {
      const trimmed = name.trim();
      if (
        trimmed.startsWith("EmpMst.") ||
        trimmed.startsWith("Asset.") ||
        trimmed.startsWith("EmpCertificates.") ||
        ROOT_TABLE_NAMES.has(trimmed)
      ) {
        return trimmed;
      }
      if (section === "education") {
        return `EmpCertificates.${trimmed}`;
      }
      return `EmpMst.${trimmed}`;
    },
    [ROOT_TABLE_NAMES],
  );

  const allSectionFields = useMemo(() => {
    const res: Record<string, string[]> = {};
    Object.keys(SECTION_FIELDS).forEach((key) => {
      const base = SECTION_FIELDS[key] || [];
      const extra = dynamicFields[key] || [];
      res[key] = Array.from(new Set([...base, ...extra]));
    });
    return res;
  }, [dynamicFields]);

  // ===== Left sidebar sections (screenshot style) =====
  const SECTIONS = useMemo(() => {
    const allSections = [
      {
        key: "identity",
        label: "Basic Info",
        desc: "Employee master header fields and photo upload.",
        total: allSectionFields.identity?.length ?? 0,
      },
      {
        key: "info",
        label: "Employee Identity",
        desc: "Joining dates, contact details and statutory identity. Required to save the record.",
        total: allSectionFields.info?.length ?? 0,
      },
      {
        key: "personal",
        label: "Personal Info",
        desc: "Personal and family details.",
        total: allSectionFields.personal?.length ?? 0,
      },
      {
        key: "salary",
        label: "Salary Details",
        desc: "Payroll and salary configuration.",
        total: allSectionFields.salary?.length ?? 0,
      },
      {
        key: "education",
        label: "Education/Skills",
        desc: "Education, language, skills and experience.",
        total: allSectionFields.education?.length ?? 0,
      },
      {
        key: "work",
        label: "Work Details",
        desc: "Work profile, department, reporting etc.",
        total: allSectionFields.work?.length ?? 0,
      },
      {
        key: "mobile",
        label: "Mobile App Access",
        desc: "Mobile app access and rights.",
        total: allSectionFields.mobile?.length ?? 0,
      },
      {
        key: "asset",
        label: "Asset Issue",
        desc: "Assets issued to employee.",
        total: allSectionFields.asset?.length ?? 0,
      },
      {
        key: "doc",
        label: "Doc Upload",
        desc: "Upload documents (Aadhar, PAN, etc.)",
        total: allSectionFields.doc?.length ?? 0,
      },
      {
        key: "others",
        label: "Others",
        desc: "Category, previous experience and system audit trail.",
        total: allSectionFields.others?.length ?? 0,
      },
      {
        key: "separation",
        label: "Separation",
        desc: "Resignation/separation details.",
        total: allSectionFields.separation?.length ?? 0,
      },
    ];

    const isAdmin = user?.name?.toUpperCase() === "ADMIN";
    if (isAdmin) return allSections;

    const role1Keys: string[] = Array.isArray(user?.role1) ? user.role1 : [];
    const SECTION_ROLE_KEYS: Record<string, string> = {
      identity: "1.1.4",
      info: "1.1.4",
      personal: "1.1.5",
      salary: "1.1.12",
      education: "1.1.6",
      work: "1.1.11",
      mobile: "1.1.9",
      asset: "1.1.8",
      doc: "1.1.10",
      others: "1.1.8",
      separation: "1.1.7",
    };

    return allSections.filter((sec) => {
      const reqKey = SECTION_ROLE_KEYS[sec.key];
      return Boolean(reqKey && role1Keys.includes(reqKey));
    });
  }, [allSectionFields, user?.name, user?.role1]);

  const IGNORED_SCAN_NAMES = useMemo(
    () =>
      new Set([
        "",
        "search",
        "checkbox",
        "undefined",
        "null",
        "otp",
        "salary_type",
        "proposed_salary",
        "daily_wages",
      ]),
    [],
  );

  const getByPath = (obj: any, path: string) =>
    path.split(".").reduce((acc, k) => (acc ? acc[k] : undefined), obj);

  const SALARY_ZERO_IGNORE_FIELDS = new Set([
    "EmpMst.CTC",
    "EmpMst.ANNUAL_CTC",
    "EmpMst.Gross_Salary",
    "EmpMst.Basic",
    "EmpMst.HRA",
    "EmpMst.Conveyance",
    "EmpMst.Medical",
    "EmpMst.Other",
    "EmpMst.Washing",
    "EmpMst.Uniform",
    "EmpMst.LWF",
    "EmpMst.PFSALARY_LIMIT",
    "EmpMst.BONUS_AMOUNT",
  ]);

  const isFilled = (v: any, path?: string): boolean => {
    if (v === null || v === undefined) return false;

    // File uploads
    if (typeof File !== "undefined" && v instanceof File) return true;

    // Checkbox specifically for Sal_Hold (only filled if checked: 1 or true)
    if (path === "EmpMst.Sal_Hold") {
      return v === 1 || v === "1" || v === true;
    }

    // Salary breakup numeric placeholders (0 is considered empty until filled)
    if (path && SALARY_ZERO_IGNORE_FIELDS.has(path)) {
      if (v === 0 || v === "0" || v === "0.00" || v === "") return false;
    }

    // boolean
    if (typeof v === "boolean") return v === true;

    // number
    if (typeof v === "number") return !Number.isNaN(v);

    // string
    if (typeof v === "string") {
      const trimmed = v.trim();
      return (
        trimmed.length > 0 &&
        trimmed.toLowerCase() !== "null" &&
        trimmed.toLowerCase() !== "undefined"
      );
    }

    // arrays / tables
    if (Array.isArray(v)) return v.some((row) => isFilled(row));

    // object
    if (typeof v === "object") {
      const values = Object.values(v);
      return values.length > 0 && values.some((val) => isFilled(val));
    }

    return false;
  };

  const ARRAY_TABLE_FIELDS = useMemo(
    () =>
      new Set([
        "EmpEdu",
        "EmpLang",
        "EmpItSkill",
        "EmpExperience",
        "AssetIssue",
        "EmpFamily",
      ]),
    [],
  );

  const isRowFilled = (row: any): boolean => {
    if (!row || typeof row !== "object") return false;
    return Object.entries(row).some(([key, val]) => {
      const lower = key.toLowerCase();
      if (
        lower === "utd" ||
        lower === "empcode" ||
        lower === "srno" ||
        lower === "created_by" ||
        lower === "entr_user"
      ) {
        return false;
      }
      return isFilled(val);
    });
  };

  const progressMap = useMemo(() => {
    const res: Record<string, { filled: number; total: number }> = {};

    SECTIONS.forEach((sec) => {
      const fields = allSectionFields[sec.key] ?? [];
      let sectionFilled = 0;
      let sectionTotal = 0;

      fields.forEach((path) => {
        const val = getByPath(formData, path);

        if (ARRAY_TABLE_FIELDS.has(path) || Array.isArray(val)) {
          const arr = Array.isArray(val) ? val : [];
          // Each row added in dynamic table / yndynamic table counts towards total (minimum 1)
          const rowCount = Math.max(1, arr.length);
          sectionTotal += rowCount;

          // Count how many rows are actually filled with data
          const filledRows = arr.filter((row: any) => isRowFilled(row)).length;
          sectionFilled += filledRows;
        } else {
          sectionTotal += 1;
          if (isFilled(val, path)) {
            sectionFilled += 1;
          }
        }
      });

      res[sec.key] = { filled: sectionFilled, total: sectionTotal };
    });

    return res;
  }, [formData, SECTIONS, allSectionFields, ARRAY_TABLE_FIELDS]);

  // ✅ Auto-detect and register any newly added fields in the active section
  const sectionContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = sectionContentRef.current;
    if (!container) return;

    const scanFields = () => {
      const inputs = container.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("input[name], select[name], textarea[name]");

      const foundNames = new Set<string>();
      inputs.forEach((el) => {
        const rawName = el.getAttribute("name")?.trim();
        if (
          rawName &&
          !IGNORED_SCAN_NAMES.has(rawName.toLowerCase()) &&
          !rawName.startsWith("ant-") &&
          !rawName.includes("search")
        ) {
          foundNames.add(normalizeFieldName(rawName, activeSection));
        }
      });

      setDynamicFields((prev) => {
        const baseList = SECTION_FIELDS[activeSection] || [];
        const currentDynamic = prev[activeSection] || [];
        const dynamicFromDom = Array.from(foundNames).filter(
          (f) => !baseList.includes(f),
        );

        if (
          currentDynamic.length === dynamicFromDom.length &&
          currentDynamic.every((f) => dynamicFromDom.includes(f))
        ) {
          return prev;
        }

        return {
          ...prev,
          [activeSection]: dynamicFromDom,
        };
      });
    };

    scanFields();

    const observer = new MutationObserver(() => {
      scanFields();
    });

    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["name"],
    });

    return () => {
      observer.disconnect();
    };
  }, [activeSection, normalizeFieldName, IGNORED_SCAN_NAMES]);

  // ✅ EmpTabs tab mapping: "info" section will open EmpTabs tab 1 (Basic Info Page1)
  const TAB_MAP: Record<string, number> = {
    info: 1,
    personal: 2,
    salary: 3,
    education: 4,
    separation: 5,
    others: 6,
    mobile: 7,
    asset: 8,
    doc: 9,
    work: 10,
  };

  const REVERSE_TAB_MAP: Record<number, string> = Object.fromEntries(
    Object.entries(TAB_MAP).map(([k, v]) => [v, k]),
  ) as Record<number, string>;

  const activeIndex = useMemo(
    () => SECTIONS.findIndex((s) => s.key === activeSection),
    [SECTIONS, activeSection],
  );

  const activeMeta = useMemo(
    () => SECTIONS.find((s) => s.key === activeSection) || SECTIONS[0],
    [SECTIONS, activeSection],
  );

  const goPrevSection = () => {
    if (activeIndex > 0) setActiveSection(SECTIONS[activeIndex - 1].key);
  };

  const goNextSection = () => {
    if (activeIndex < SECTIONS.length - 1)
      setActiveSection(SECTIONS[activeIndex + 1].key);
  };

  const getSectionProgress = (key: string) => {
    const fields = allSectionFields[key] ?? [];
    return progressMap[key] || { filled: 0, total: fields.length };
  };

  const handleEmpChange = async (name: string, value: string | number) => {
    try {
      if (
        value?.toString().trim() == null &&
        !value &&
        value.toString().trim() == "null"
      ) {
        return;
      }
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/${value}`,
        {},
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        },
      );

      console.log(response.data.data, "response.data.data");
      const { ApprMst, EmpMst, docPaths } = response.data.data;
      const { approver1_A, approver2_A, approver3_A } = ApprMst || {};

      // ✅ Start mapping from docPaths[1] onwards
      const docFieldNames = [
        "adhar", // should be docPaths[1]
        "pan", // docPaths[2]
        "salary", // docPaths[3]
        "other1", // docPaths[4]
        "other2", // docPaths[5]
        "other3", // docPaths[6]
        "other4", // docPaths[7]
        "otherpdf", // docPaths[8]
      ];

      const mappedDocPaths: Record<string, string | null> = {};

      for (let i = 0; i < docFieldNames.length; i++) {
        const url = docPaths?.[i + 1] || null; // Offset by +1
        mappedDocPaths[docFieldNames[i]] = url;
      }

      console.log("Mapped Doc Fields:", mappedDocPaths);
      console.log("EmpMstEmpMst", EmpMst);

      setFormData({
        ...response.data.data,
        EmpMst: {
          ...EmpMst,
          ...mappedDocPaths,
          Reporting_1: approver1_A,
          Reporting_2: approver2_A,
          Reporting_3: approver3_A,
          Cnf_BANKACCOUNTNO: EmpMst?.BANKACCOUNTNO,
          [name]: value,
        },
      });

      initialBankDetailsRef.current = {
        BANKNAME: EmpMst?.BANKNAME ?? null,
        ACCOUNT_TYPE: EmpMst?.ACCOUNT_TYPE ?? null,
        BANKACCOUNTNO: EmpMst?.BANKACCOUNTNO ?? null,
        BRANCH: EmpMst?.BRANCH ?? null,
        PAYMENTMODE: EmpMst?.PAYMENTMODE ?? null,
        ifsc_code: EmpMst?.ifsc_code ?? null,
        Emp_Ac_Name: EmpMst?.Emp_Ac_Name ?? null,
        Sal_Hold: EmpMst?.Sal_Hold ?? null,
      };

      setProfileSrc(response.data.data.EmpMst.profile);
      setUpdateDisable(false);
      setSaveDisable(true);
      setIsGenerate(true);
    } catch (error) {
      console.log("Error loading employee data:", error);
    }
  };

  useEffect(() => {
    if (!formData?.EmpMst?.profile && formData?.EmpMst?.photo) {
      setFormData((prev) => ({
        ...prev,
        EmpMst: {
          ...prev.EmpMst,
          photo: prev.EmpMst.photo,
        },
      }));
      console.log(formData?.EmpMst?.photo, "mmm");
    }
  }, []);

  const GenderOptions = [
    { value: "Male", label: "Male" },
    { value: "Female", label: "Female" },
    { value: "Other", label: "Other" },
  ];
  const MrOptions = [
    { value: "mr.", label: "Mr." },
    { value: "mrs.", label: "Mrs." },
    { value: "miss.", label: "Miss." },
    { value: "dr.", label: "Dr." },
    { value: "prof.", label: "Prof." },
  ];
  const Type = [
    { value: "1", label: "Regular" },
    { value: "2", label: "Casual" },
    { value: "3", label: "Apprentice" },
  ];

  const [Collectedata, setCollectedData] = useState({
    CollectData: "",
  });

  // image upload

  const [profileSrc, setProfileSrc] = useState(null);
  const [profileSrc1, setProfileSrc1] = useState(null);

  const [CHANEELOPTION, setChannelOption] = useState([]);
  const [CLUSTEROPTION, setClusterOption] = useState([]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();

      reader.onload = (e) => {
        setProfileSrc(e.target.result);
      };

      reader.readAsDataURL(file);
      setProfileSrc1(file ? file : formData.EmpMst.profile);
      // setFormData((prevData) => ({
      //   ...prevData,
      //   profile: file,
      // }));
    } else {
      setProfileSrc(null);
      setFormData((prevData) => ({
        ...prevData,
        profile: "",
      }));
    }
  };

  const handleInputChange = (name: string, value: string | number) => {
    if (name && activeSection) {
      const lower = name.trim().toLowerCase();
      if (!IGNORED_SCAN_NAMES.has(lower)) {
        const path = normalizeFieldName(name, activeSection);
        setDynamicFields((prev) => {
          const currentList = prev[activeSection] || [];
          const baseList = SECTION_FIELDS[activeSection] || [];
          if (baseList.includes(path) || currentList.includes(path)) {
            return prev;
          }
          return {
            ...prev,
            [activeSection]: [...currentList, path],
          };
        });
      }
    }

    setFormData((prevData) => {
      let updated = {
        ...prevData,
        EmpMst: {
          ...prevData.EmpMst,
          [name]: value,
        },
      };

      // 🔥 If Employee Type = Apprentice => Force PFNO = "0"
      if (name === "EmpType" && value == "3") {
        updated.EmpMst.PFNO = "0"; // NO
        updated.EmpMst.pfper = "";
        updated.EmpMst.PF_Date = "";
        updated.EmpMst.pfnumber = "";
        updated.EmpMst.esinumber = "";
        updated.EmpMst.ESI_Date = "";
        updated.EmpMst.UAN_No = "";
        updated.EmpMst.LIN_NO = "";
        updated.EmpMst.BONUS = "";
        updated.EmpMst.ESINO = "0"; // Clear PF%
        updated.EmpMst.LWFNO = "0"; // Clear PF Date
        updated.EmpMst.pro_tax = "0"; // Clear PF Number
      }

      return updated;
    });
  };

  const handleLocationChange = async (name: string, value: string | number) => {
    handleInputChange(name, value); // update location in formData

    if (name === "LOCATION" && value && !Empcode && !SaveDisable) {
      await Generatecodeforlocation(value);
    }
  };

  const Generatecodeforlocation = async (location) => {
    try {
      if (!location) {
        await Swal.fire({
          icon: "warning",
          title: "Please select a location before generating the code.",
        });
        return;
      }

      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/generateCode`,
        { branch: location },
        { headers: { compcode: user?.Comp_Code } },
      );

      if (result.status === 201) {
        await Swal.fire({
          icon: "error",
          title: result.data.message,
        });
        return;
      }

      const code = result?.data?.code;

      setFormData((prev) => ({
        ...prev,
        EmpMst: {
          ...prev.EmpMst,
          EMPCODE: code,
        },
      }));

      setIsGenerate(true);
    } catch (error) {
      console.log("Error generating code:", error);

      await Swal.fire({
        icon: "error",
        title: error?.response?.data?.message || "Failed to generate code",
      });
    }
  };

  const hasBankDetailsChanged = () => {
    if (!initialBankDetailsRef.current || !formData?.EmpMst?.EMPCODE)
      return false;
    const init = initialBankDetailsRef.current;
    const current = formData.EmpMst;

    const norm = (v: any) =>
      v === null || v === undefined ? "" : String(v).trim();

    return (
      norm(init.BANKNAME) !== norm(current.BANKNAME) ||
      norm(init.ACCOUNT_TYPE) !== norm(current.ACCOUNT_TYPE) ||
      norm(init.BANKACCOUNTNO) !== norm(current.BANKACCOUNTNO) ||
      norm(init.BRANCH) !== norm(current.BRANCH) ||
      norm(init.PAYMENTMODE) !== norm(current.PAYMENTMODE) ||
      norm(init.ifsc_code) !== norm(current.ifsc_code) ||
      norm(init.Emp_Ac_Name) !== norm(current.Emp_Ac_Name) ||
      norm(init.Sal_Hold) !== norm(current.Sal_Hold)
    );
  };

  const updateBankDetailsFromDialog = async (): Promise<boolean> => {
    if (!formData?.EmpMst?.EMPCODE) {
      showSideAlert("Please enter Employee Code", "warning");
      return false;
    }

    const skipBankValidation = ["Cash", "Salary Hold"].includes(
      formData?.EmpMst?.PAYMENTMODE,
    );

    if (!skipBankValidation) {
      const missingFields: string[] = [];
      if (!formData?.EmpMst?.BANKNAME) missingFields.push("Bank Name");
      if (!formData?.EmpMst?.BANKACCOUNTNO) missingFields.push("Account No");
      if (!formData?.EmpMst?.Cnf_BANKACCOUNTNO)
        missingFields.push("Confirm Account No");
      if (!formData?.EmpMst?.ifsc_code) missingFields.push("IFSC Code");
      if (!formData?.EmpMst?.BRANCH) missingFields.push("Branch Name");
      if (!formData?.EmpMst?.Emp_Ac_Name)
        missingFields.push("Account Holder Name");
      if (!formData?.EmpMst?.ACCOUNT_TYPE) missingFields.push("Account Type");
      if (!formData?.EmpMst?.PAYMENTMODE) missingFields.push("Payment Mode");

      if (missingFields.length > 0) {
        showSideAlert(
          `Please enter ${missingFields.join(", ")}`,
          "warning",
        );
        return false;
      }

      const accNo = formData?.EmpMst?.BANKACCOUNTNO?.toString() || "";
      const cnfAccNo = formData?.EmpMst?.Cnf_BANKACCOUNTNO?.toString() || "";

      if (accNo.length < 10 || cnfAccNo.length < 10) {
        showSideAlert(
          "Account numbers must be at least 10 digits long.",
          "warning",
        );
        return false;
      }

      if (accNo !== cnfAccNo) {
        showSideAlert(
          "Account No and Confirm Account No do not match.",
          "warning",
        );
        return false;
      }
    } else {
      if (!formData?.EmpMst?.PAYMENTMODE) {
        showSideAlert("Please enter Payment Mode", "warning");
        return false;
      }
    }

    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/EmpMaster/UpdateBankdetails`,
        {
          EmpCode: formData?.EmpMst?.EMPCODE,
          LOGINEMPCODE: user?.EMPCODE,
          Loc_code: user?.branch,
          Sal_Hold: formData?.EmpMst?.Sal_Hold,
          BANKNAME: formData?.EmpMst?.BANKNAME,
          ACCOUNT_TYPE: formData?.EmpMst?.ACCOUNT_TYPE,
          BANKACCOUNTNO: formData?.EmpMst?.BANKACCOUNTNO,
          BRANCH: formData?.EmpMst?.BRANCH,
          PAYMENTMODE: formData?.EmpMst?.PAYMENTMODE,
          ifsc_code: formData?.EmpMst?.ifsc_code,
          Emp_Ac_Name: formData?.EmpMst?.Emp_Ac_Name,
          EmpMasterOtp: compdata?.EmpMasterOtp,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        },
      );

      showSideAlert(
        result.data?.Message || "Bank details updated successfully",
        "success",
      );
      initialBankDetailsRef.current = {
        BANKNAME: formData?.EmpMst?.BANKNAME ?? null,
        ACCOUNT_TYPE: formData?.EmpMst?.ACCOUNT_TYPE ?? null,
        BANKACCOUNTNO: formData?.EmpMst?.BANKACCOUNTNO ?? null,
        BRANCH: formData?.EmpMst?.BRANCH ?? null,
        PAYMENTMODE: formData?.EmpMst?.PAYMENTMODE ?? null,
        ifsc_code: formData?.EmpMst?.ifsc_code ?? null,
        Emp_Ac_Name: formData?.EmpMst?.Emp_Ac_Name ?? null,
        Sal_Hold: formData?.EmpMst?.Sal_Hold ?? null,
      };
      return true;
    } catch (error: any) {
      console.error("Error occurred while updating bank details:", error);
      showSideAlert(
        error?.response?.data?.Message || "Failed to update bank details",
        "error",
      );
      return false;
    }
  };

  const handleUpdate = async () => {
    if (hasBankDetailsChanged()) {
      const result = await Swal.fire({
        icon: "warning",
        title: "Bank Details Not Updated!",
        html: `
          <div style="font-size: 15px; color: #374151; line-height: 1.6; margin-top: 8px;">
            You have <span style="color: #dc2626; font-weight: 700;">changed the Bank Details</span>, but the <b>Update</b> button was not clicked yet.
            <br /><br />
            <b>Do you want to update the Bank Details now?</b>
          </div>
        `,
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: "Yes, Update Bank Details",
        denyButtonText: "Continue Without Updating",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#163761",
        denyButtonColor: "#b45309",
        cancelButtonColor: "#5a6772",
        reverseButtons: true,
        didOpen: (popup) => {
          const actions = popup.querySelector(".swal2-actions") as HTMLElement;
          const confirmBtn = popup.querySelector(
            ".swal2-confirm",
          ) as HTMLElement;
          const denyBtn = popup.querySelector(".swal2-deny") as HTMLElement;
          const cancelBtn = popup.querySelector(
            ".swal2-cancel",
          ) as HTMLElement;

          if (actions) {
            actions.style.display = "flex";
            actions.style.flexWrap = "wrap";
            actions.style.justifyContent = "center";
            actions.style.gap = "10px";
            actions.style.maxWidth = "420px";
            actions.style.margin = "1.5rem auto 0.5rem";
          }
          if (cancelBtn) {
            cancelBtn.style.order = "1";
            cancelBtn.style.backgroundColor = "#5a6772";
            cancelBtn.style.color = "#ffffff";
            cancelBtn.style.borderRadius = "6px";
            cancelBtn.style.padding = "9px 18px";
            cancelBtn.style.fontWeight = "600";
            cancelBtn.style.fontSize = "13px";
            cancelBtn.style.margin = "0";
            cancelBtn.style.boxShadow = "none";
          }
          if (denyBtn) {
            denyBtn.style.order = "2";
            denyBtn.style.backgroundColor = "#b45309";
            denyBtn.style.color = "#ffffff";
            denyBtn.style.borderRadius = "6px";
            denyBtn.style.padding = "9px 16px";
            denyBtn.style.fontWeight = "600";
            denyBtn.style.fontSize = "13px";
            denyBtn.style.margin = "0";
            denyBtn.style.boxShadow = "none";
          }
          if (confirmBtn) {
            confirmBtn.style.order = "3";
            confirmBtn.style.backgroundColor = "#163761";
            confirmBtn.style.color = "#ffffff";
            confirmBtn.style.borderRadius = "6px";
            confirmBtn.style.padding = "9px 22px";
            confirmBtn.style.fontWeight = "600";
            confirmBtn.style.fontSize = "13px";
            confirmBtn.style.margin = "4px 0 0 0";
            confirmBtn.style.boxShadow = "none";
          }
        },
      });

      if (result.isConfirmed) {
        const ok = await updateBankDetailsFromDialog();
        if (!ok) return;
      } else if (result.isDenied) {
        // Continue without updating bank details
      } else {
        // Canceled or dismissed
        return;
      }
    }
    if (dobStr && domStr) {
      const dobDate = new Date(dobStr);
      const domDate = new Date(domStr);

      if (isNaN(dobDate.getTime()) || isNaN(domDate.getTime())) {
        showSideAlert(
          "Invalid date format. Please enter valid dates.",
          "error",
        );
        return;
      }

      // Convert both to YYYY-MM-DD string for safe string comparison
      const dobFormatted = `${dobDate.getFullYear()}-${String(
        dobDate.getMonth() + 1,
      ).padStart(2, "0")}-${String(dobDate.getDate()).padStart(2, "0")}`;
      const domFormatted = `${domDate.getFullYear()}-${String(
        domDate.getMonth() + 1,
      ).padStart(2, "0")}-${String(domDate.getDate()).padStart(2, "0")}`;

      console.log("dobFormatted", dobFormatted);
      console.log("domFormatted", domFormatted);

      if (domFormatted < dobFormatted) {
        showSideAlert(
          "Date of Anniversary cannot be before Date of Birth",
          "warning",
        );
        return;
      }
    }

    if (interviewDateStr && preJoiningDateStr) {
      const interviewDate = new Date(interviewDateStr);
      const preJoiningDate = new Date(preJoiningDateStr);

      if (isNaN(interviewDate) || isNaN(preJoiningDate)) {
        showSideAlert(
          "Invalid date format. Please enter valid dates.",
          "error",
        );
        return;
      }

      if (preJoiningDate < interviewDate) {
        showSideAlert(
          "Joining date cannot be before interview date",
          "warning",
        );
        return;
      }
    }

    if (preJoiningDateStr && resignationDateStr) {
      const preJoiningDate = new Date(preJoiningDateStr);
      const resignationDate = new Date(resignationDateStr);

      if (isNaN(preJoiningDate.getTime()) || isNaN(resignationDate.getTime())) {
        showSideAlert(
          "Invalid date format. Please enter valid dates.",
          "error",
        );
        return;
      }

      if (preJoiningDate >= resignationDate) {
        showSideAlert(
          "Joining date must be after the resignation submission date.",
          "warning",
        );
        return;
      }
    }

    const mobileNo = formData?.EmpMst?.MOBILE_NO;

    if (mobileNo) {
      const mobileTrimmed = mobileNo.toString().trim();

      // Regex: Starts with 6-9 and followed by 9 digits
      const isValidMobile = /^[6-9][0-9]{9}$/.test(mobileTrimmed);

      if (!isValidMobile) {
        showSideAlert(
          "Invalid Mobile number. It should be 10 digits starting with 6, 7, 8, or 9.",
          "warning",
        );
        return;
      }
    }
    const CONTRACTNUMBER = formData?.EmpMst?.CONTRACT_NUMBER;

    if (CONTRACTNUMBER) {
      const mobileTrimmed = CONTRACTNUMBER.toString().trim();

      // Regex: Starts with 6-9 and followed by 9 digits
      const isValidMobile = /^[6-9][0-9]{9}$/.test(mobileTrimmed);

      if (!isValidMobile) {
        showSideAlert(
          "Invalid Contract Mobile number. It should be 10 digits starting with 6, 7, 8, or 9.",
          "warning",
        );
        return;
      }
    }

    const panNo = formData?.EmpMst?.PANNO;

    if (panNo) {
      const panTrimmed = panNo.toString().trim().toUpperCase();

      // PAN format: 5 letters + 4 digits + 1 letter
      const isValidPAN = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panTrimmed);

      if (!isValidPAN) {
        showSideAlert(
          "Invalid PAN Card No. Format should be ABCDE1234F",
          "warning",
        );
        return;
      }
    }

    const adharNo = formData?.EmpMst?.UID_NO;

    // Allow if null, undefined or empty string
    if (adharNo) {
      const adharTrimmed = adharNo.toString().trim();

      // Check if it’s exactly 12 digits
      const isValidAadhar = /^\d{12}$/.test(adharTrimmed);

      if (!isValidAadhar) {
        showSideAlert("Aadhar number must be exactly 12 digits", "warning");
        return;
      }
    }

    const passportNo = formData?.EmpMst?.PASSPORTNO;

    if (passportNo) {
      const passportTrimmed = passportNo.toString().trim().toUpperCase();

      // Indian passport format: 1 letter + 7 digits
      const isValidPassport = /^[A-PR-WY][0-9]{7}$/.test(passportTrimmed);

      if (!isValidPassport) {
        showSideAlert(
          "Invalid Passport number. Format should be A1234567",
          "warning",
        );
        return;
      }
    }

    // const licenseNo = formData?.EmpMst?.DRIVINGLIC_ISSUEPALACE;

    // if (licenseNo) {
    //   const licenseTrimmed = licenseNo.toString().trim().toUpperCase();

    //   // Allow 7 or 8 digits at the end
    //   const isValidLicense =
    //     /^[A-Z]{2}[0-9]{2}[-\s]?[0-9]{4}[-\s]?[0-9]{7}$/.test(licenseTrimmed);

    //   if (!isValidLicense) {
    //     showSideAlert(
    //       "Invalid Driving License number. Format should be like DL-1420110012345 or DL14 20110012345",
    //       "warning"
    //     );
    //     return;
    //   }
    // }

    if (formData.EmpMst.Father_Mob && formData.EmpMst.Father_Mob.length < 10) {
      showSideAlert(
        "Father's Mobile Number must be at least 10 digits.",
        "error",
      );
      return; // stop save
    }

    if (email && !emailRegex.test(email)) {
      showSideAlert("Please enter a valid Email Address.", "error");
      return; // stop the save
    }

    if (
      formData.EmpMst.MOTHERCONTACTNO &&
      formData.EmpMst.MOTHERCONTACTNO.length < 10
    ) {
      showSideAlert(
        "Mother's Mobile Number must be at least 10 digits.",
        "error",
      );
      return; // stop save
    }
    // if (!preJoiningDateStr || preJoiningDateStr.trim() === "") {
    //   showSideAlert("Please Select Joining date", "warning");
    //   return;
    // }

    if (formData.EmpMst.PPINCODE && formData.EmpMst.PPINCODE.length < 6) {
      showSideAlert("Pincode Number must be at least 6 digits.", "error");
      return; // stop save
    }

    const lastWorDate = formData?.EmpMst?.LASTWOR_DATE;
    if (compdata?.EMP_LASTWOR_DATE_VALD == 1) {
      if (lastWorDate && lastWorDate.toString().trim() !== "") {
        const separationMandatoryFields = [
          {
            key: "RESIGNATION_SUBMISSION_DATE",
            label: "Resignation Submission Date",
          },
          { key: "NOTICEPERIOD", label: "Notice Period" },
          { key: "REASON_FOR_RESIGNATION", label: "Reason for Resignation" },
          { key: "SEPARATION_MODE", label: "Separation Mode" },
          { key: "DATE_OF_EXIT_INTERVIEW", label: "Date of Exit Interview" },
          { key: "RESIGNED_STATUS", label: "Resigned Status" },
          { key: "SEPRATION_CATE", label: "Category" },
        ];

        for (const field of separationMandatoryFields) {
          const value = formData?.EmpMst?.[field.key];
          if (
            value === null ||
            value === undefined ||
            value.toString().trim() === ""
          ) {
            showSideAlert(
              `${field.label} is required when Last Working Date is entered.`,
              "warning",
            );
            return;
          }
        }
      }
    }

    // add code
    for (const field of MandatoryFieldsOption) {
      if (!validateMandatoryField(field.value, field.label)) {
        return;
      }
    }

    const pfNo = formData?.EmpMst?.PFNO;
    const pfPer = formData?.EmpMst?.pfper;

    // If PF = Yes (assuming "1" = Yes)
    if (pfNo === "1" || pfNo === 1) {
      if (!pfPer || pfPer === "" || pfPer === null) {
        showSideAlert("Please select PF % when PF is Yes.", "warning");
        return;
      }
    }

    setIsDialogOpen(true);
    setIsLoading(true);
    try {
      const formDataToSend = new FormData();
      console.log(formData, "formDataupdate");
      if (Object.keys(formData).length > 0) {
        formDataToSend.append("formData", JSON.stringify(formData));
      }
      if (profileSrc1) {
        const fileName = uuidv4();
        const fileType = profileSrc1.type.split("/")[1]; // Extract the file extension
        formDataToSend.append(
          "profile",
          profileSrc1,
          `${fileName}.${fileType}`,
        );
      }

      if (formData.EmpMst.adhar instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          "adhar",
          formData.EmpMst.adhar,
          `${fileName}.${formData.EmpMst.adhar.type?.split("/")[1]}`,
        );
      }
      if (formData.EmpMst.pan instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `pan`,
          formData.EmpMst.pan,
          `${fileName}.${formData.EmpMst.pan.type?.split("/")[1]}`,
        );
      }
      if (formData.EmpMst.salary instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `salary`,
          formData.EmpMst.salary,
          `${fileName}.${formData.EmpMst.salary.type?.split("/")[1]}`,
        );
      }
      if (formData.EmpMst.other1 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `other1`,
          formData.EmpMst.other1,
          `${fileName}.${formData.EmpMst.other1.type?.split("/")[1]}`,
        );
      }

      if (formData.EmpMst.other2 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `other2`,
          formData.EmpMst.other2,
          `${fileName}.${formData.EmpMst.other2.type?.split("/")[1]}`,
        );
      }

      if (formData.EmpMst.other3 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `other3`,
          formData.EmpMst.other3,
          `${fileName}.${formData.EmpMst.other3.type?.split("/")[1]}`,
        );
      }

      if (formData.EmpMst.other4 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `other4`,
          formData.EmpMst.other4,
          `${fileName}.${formData.EmpMst.other4.type?.split("/")[1]}`,
        );
      }
      console.log(formData.EmpMst.otherpdf, "formData.EmpMst.otherpdf");
      if (formData.EmpMst.otherpdf instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `otherpdf`,
          formData.EmpMst.otherpdf,
          `${fileName}.${formData.EmpMst.otherpdf.type?.split("/")[1]}`,
        );
      }

      if (formData.EmpMst.Separation1 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `Separation1`,
          formData.EmpMst.Separation1,
          `${fileName}.${formData.EmpMst.Separation1.type?.split("/")[1]}`,
        );
      }
      if (formData.EmpMst.Separation2 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `Separation2`,
          formData.EmpMst.Separation2,
          `${fileName}.${formData.EmpMst.Separation2.type?.split("/")[1]}`,
        );
      }
      // const isEmptyObject = (obj: any) =>
      //   obj && typeof obj === "object" && Object.keys(obj).length === 0;

      // Check for any empty object in the arrays
      // const arrayFields = [
      //   "EmpEdu",
      //   "EmpLang",
      //   "EmpItSkill",
      //   "EmpExperience",
      //   "EmpFamily",
      // ];

      // for (const field of arrayFields) {
      //   if (Array.isArray(formData[field])) {
      //     const hasEmpty = formData[field].some((item) => isEmptyObject(item));
      //     if (hasEmpty) {
      //       showSideAlert(
      //         `Cannot update. Empty object found in "${field}" section.`,
      //         "error"
      //       );
      //       return;
      //     }
      //   }
      // }
      console.log(formData, "aaaaaaaaaaaaaaaaaaaaaaa");
      formDataToSend.append(`User`, user?.EMPCODE);
      formDataToSend.append(`LASTMODI_BY`, user?.name);

      console.log(formDataToSend, "update");

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/update/${formData.EmpMst.EMPCODE}`,
        formDataToSend,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            user_id: user?.id,
          },
        },
      );

      // Assuming you want to handle the response here
      if (response.status == 200) {
        showSideAlert("DATA UPDATED SUCCESSFULLY", "success");
        initialBankDetailsRef.current = null;
        setFormData({
          Created_by: user?.name,
          SrNo: "",
          EmpMst: {
            EMPCODE: " ",
            MSPIN: " ",
            TITLE: " ",
            EMPFIRSTNAME: " ",
            EMPLASTNAME: " ",
            PERMANENTADDRESS1: " ",
            PERMANENTADDRESS2: " ",
            MOBILE_NO: " ",
            CONTRACT_NUMBER: " ",
            landline_no: " ",
            Father_Mob: " ",
            Mother_Mob: " ",
            Spouse_Mob: " ",
            CNATIONALITY: " ",
            PCITY: null,
            PPINCODE: " ",
            PSTATE: null,
            CURRENTADDRESS1: " ",
            CURRENTADDRESS2: " ",
            CCITY: null,
            CPINCODE: " ",
            CSTATE: null,
            LANDLINENO: " ",
            MOBILENO: " ",
            EMERGENCYNAME: " ",
            EMERGENCYNO: " ",
            PANNO: " ",
            PASSPORTNO: " ",
            PASSEXPIRYDATE: " ",
            driving_licence: " ",
            columndoc_type: " ",
            BLOODGROUP: " ",
            DOB: " ",
            GENDER: " ",
            MARITALSTATUS: " ",
            DOM: " ",
            SKILLS: " ",
            BASICQUALIFICATION: " ",
            PROFESSIONALQUALIFICATION: " ",
            FATHERNAME: " ",
            FATHEROCCUPATION: null,
            FATHERCONTACTNO: " ",
            MOTHERNAME: " ",
            MOTHERCONTACTNO: " ",
            SPOUSENAME: " ",
            SPOUSECONTACTNO: " ",
            SPOUSEGENDER: " ",
            SIBLINGNAME: " ",
            SIBLINGCONTACTNO: " ",
            PREVIOUSCOMPANYNAME: " ",
            PRECOMPCITY: null,
            PRECOMPCONTACTNO: " ",
            PREJOININGDATE: " ",
            PREENDDATE: " ",
            PREDESIGNATION: " ",
            EMPREFERENCENAME: " ",
            REFERENCEDESIGNATION: " ",
            ISMEDICALATTENTION: " ",
            ISSERIOUSILLNESS: " ",
            ISALLERGIES: " ",
            CORPORATEMAILID: " ",
            Created_by: " ",
            CURRENTJOINDATE: " ",
            PAYMENTMODE: " ",
            BANKNAME: " ",
            BANKACCOUNTNO: " ",
            EMPLOYEETYPE: " ",
            ORGANISATIONNAME: " ",
            SBU_FUNCTION: " ",
            DIVISION: " ",
            REGION: null,
            UNIT: " ",
            SECTION: " ",
            LEVEL: " ",
            uidno: " ",
            pfper: null,
            esiper: null,
            PFNO: " ",
            ESINO: " ",
            Ledger_Code: null,
            Acnt_Loc: null,
            UAN_No: " ",
            EmpType: null,
            IsMSPN: null,
            MSPN_DTL: " ",
            ESI_DEDUCTION: null,
            PF_DEDUCTION: null,
            pro_tax: null,
            TCS_Rate: null,
            Rec_Date: " ",
            ifsc_code: " ",
            pre_Exp: " ",
            Interview_Date: " ",
            Sal_Region: null,
            LWFNO: null,
            Emp_Ac_Name: " ",
            PF_Date: " ",
            ESI_Date: " ",
            PASSPORT_EXPDATE: " ",
            Punch_Type: null,
            PAY_CODE: " ",
            Sal_Hold: null,
            InBudget: false,
            Induction_Done: false,
            ExitInterview_Done: false,
            LOCATION: " ",
            ROLE: " ",
            EMPLOYEEDESIGNATION: " ",
            GRADE: " ",
            SUPERVISORID: null,
            SUPERVISOR: " ",
            ISTIMEVALIDATION: " ",
            ISPAYROLL: " ",
            PAYCYCLEDURATION: " ",
            PROBATIONPERIOD: " ",
            PROBATIONLEAVES: " ",
            NOTICEPERIOD: " ",
            RELCODE: null,
            Exp_Date: " ",
            Export_Type: 1,
            Loc_Code: null,
            ServerId: 1,
            DRIVINGLIC_ISSUEDATE: " ",
            DRIVINGLIC_ISSUEPALACE: " ",
            ACCOUNT_TYPE: " ",
            PFTRUST_NO: " ",
            EMPHEIGHT: null,
            EMPWEIGHT: null,
            P_NATIONALITY: " ",
            UID_NO: " ",
            ALTERNET_MAIL: " ",
            EMPDEPENDENT: null,
            CHILDREN_DETAIL: " ",
            LANGUAGE_DETAIL: " ",
            NOMINEE_DETAIL: null,
            EMP_SHIFT: " ",
            PF: null,
            PFSALARY_LIMIT: null,
            LWF: null,
            ESI_AMOUNT: null,
            BONUS_AMOUNT: null,
            GRATUITY: null,
            MONTHLY_CTC: null,
            ANNUAL_CTC: null,
            COMP_NAME: " ",
            JOINING_TYPE: " ",
            BRANCH: " ",
            EMP_STATUS: " ",
            USR_NAME: " ",
            APPLICATION_ID: " ",
            APPROVED_AUTHO: " ",
            BIOMETRIC_ID: " ",
            PROPOSEDRETIRE_DATE: " ",
            LASTWOR_DATE: " ",
            RELEVE_STATUS: " ",
            ADUSER_NAME: " ",
            EXT_NO: " ",
            AUTOMAILER: " ",
            WEEKLYOFF: " ",
            RESIGN_APPR: " ",
            AX_EMP_CODE: " ",
            AX_BAL: null,
            Prob_period: " ",
            empcode2: " ",
            empcode3: " ",
            empcode4: " ",
            ADHARNO: " ",
            pfnumber: " ",
            esinumber: " ",
            ein: " ",
            mobile_limit: " ",
            IEMI: " ",
            IsRW: null,
            Reporting_1: " ",
            Reporting_2: " ",
            Reporting_3: " ",
            App_Mispunch: " ",
            App_Leave: " ",
            App_Attendance: " ",
            FCM_TockenId: " ",
            Android_ID: " ",
            multi_loc: " ",
            Token: " ",
            Is_Profile_Filled: null,
            mPunch: " ",
            mApprove: " ",
            mMispunch: " ",
            mLeave: " ",
            mCalender: " ",
            mDeviceLog: " ",
            mAttendanceLog: " ",
            mLocationLog: " ",
            mToDoList: " ",
            mSuggestions: " ",
            mUpdateIMEI: " ",
            mTrackingReport: " ",
            mLiveLocation: " ",
            mAssetScan: " ",
            mGeoFenceSetting: " ",
            profile: null,
            adhar: null,
            pan: null,
            salary: null,
            other1: null,
            other2: null,
            other3: null,
            other4: null,
            otherpdf: null,
            BONUS: null,
            MOBILE_RIGHTS: null,
            Marital_Status: null,
            Confirmation_Date: null,
            CDIST: null,
            PDIST: null,
            DD_CLUB: null,
            RESIGNED_STATUS: null,
            SEPRATION_CATE: null,
          },
          EmpEdu: [],
          EmpLang: [],
          EmpItSkill: [],
          EmpExperience: [],
          AssetIssue: [],
          EmpFamily: [],
        });
        setProfileSrc(null);
        router.push("/payroll/masters/employee-view");
        router.refresh();
      } else {
        showSideAlert("Error UPDATING DATA", "warning");
      }
    } catch (error) {
      showSideAlert(`${error?.response?.data?.errors}`, "error");
    } finally {
      setIsLoading(false);
      setIsDialogOpen(false);
    }
  };

  const rawEmail =
    formData.EmpMst?.ALTERNET_MAIL || formData.EmpMst?.CORPORATEMAILID;
  const email = rawEmail?.trim(); // Trim spaces
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const interviewDateStr = formData?.EmpMst?.Interview_Date;
  const preJoiningDateStr = formData?.EmpMst?.CURRENTJOINDATE;
  const resignationDateStr = formData?.EmpMst?.RESIGNATION_SUBMISSION_DATE;

  const dobStr = formData?.EmpMst?.DOB;
  const domStr = formData?.EmpMst?.DOM;

  const validateMandatoryField = (fieldName, label) => {
    const key = fieldName.toString();
    const value = formData?.EmpMst?.[key];
    console.log(value, "value", key, "key");
    if (mandatorySet.has(key) && (!value || value.toString().trim() === "")) {
      showSideAlert(`${label} is mandatory`, "warning");
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    const isMulti =
      user?.branchName === "MultiLocation" ||
      (user?.branch ? String(user.branch).includes(",") : false);

    if (isMulti) {
      Swal.fire({
        icon: "warning",
        title: "Warning",
        text: "You are in multilocation. Please switch to single branch.",
        confirmButtonText: "OK",
        confirmButtonColor: "#4338CA",
      });
      return;
    }

    if (dobStr && domStr) {
      const dobDate = new Date(dobStr);
      const domDate = new Date(domStr);

      if (isNaN(dobDate.getTime()) || isNaN(domDate.getTime())) {
        showSideAlert(
          "Invalid date format. Please enter valid dates.",
          "error",
        );
        return;
      }

      // Convert both to YYYY-MM-DD string for safe string comparison
      const dobFormatted = `${dobDate.getFullYear()}-${String(
        dobDate.getMonth() + 1,
      ).padStart(2, "0")}-${String(dobDate.getDate()).padStart(2, "0")}`;
      const domFormatted = `${domDate.getFullYear()}-${String(
        domDate.getMonth() + 1,
      ).padStart(2, "0")}-${String(domDate.getDate()).padStart(2, "0")}`;

      console.log("dobFormatted", dobFormatted);
      console.log("domFormatted", domFormatted);

      if (domFormatted < dobFormatted) {
        showSideAlert(
          "Date of Anniversary cannot be before Date of Birth",
          "warning",
        );
        return;
      }
    }

    if (interviewDateStr && preJoiningDateStr) {
      const interviewDate = new Date(interviewDateStr);
      const preJoiningDate = new Date(preJoiningDateStr);

      if (isNaN(interviewDate) || isNaN(preJoiningDate)) {
        showSideAlert(
          "Invalid date format. Please enter valid dates.",
          "error",
        );
        return;
      }

      if (preJoiningDate < interviewDate) {
        showSideAlert(
          "Joining date cannot be before interview date",
          "warning",
        );
        return;
      }
    }

    if (preJoiningDateStr && resignationDateStr) {
      const preJoiningDate = new Date(preJoiningDateStr);
      const resignationDate = new Date(resignationDateStr);

      if (isNaN(preJoiningDate.getTime()) || isNaN(resignationDate.getTime())) {
        showSideAlert(
          "Invalid date format. Please enter valid dates.",
          "error",
        );
        return;
      }

      if (preJoiningDate >= resignationDate) {
        showSideAlert(
          "Joining date must be after the resignation submission date.",
          "warning",
        );
        return;
      }
    }

    const mobileNo = formData?.EmpMst?.MOBILE_NO;

    if (mobileNo) {
      const mobileTrimmed = mobileNo.toString().trim();

      // Regex: Starts with 6-9 and followed by 9 digits
      const isValidMobile = /^[6-9][0-9]{9}$/.test(mobileTrimmed);

      if (!isValidMobile) {
        showSideAlert(
          "Invalid Mobile number. It should be 10 digits starting with 6, 7, 8, or 9.",
          "warning",
        );
        return;
      }
    }
    const CONTRACTNUMBER = formData?.EmpMst?.CONTRACT_NUMBER;

    if (CONTRACTNUMBER) {
      const mobileTrimmed = CONTRACTNUMBER.toString().trim();

      // Regex: Starts with 6-9 and followed by 9 digits
      const isValidMobile = /^[6-9][0-9]{9}$/.test(mobileTrimmed);

      if (!isValidMobile) {
        showSideAlert(
          "Invalid Contract Mobile number. It should be 10 digits starting with 6, 7, 8, or 9.",
          "warning",
        );
        return;
      }
    }

    const panNo = formData?.EmpMst?.PANNO;

    if (panNo) {
      const panTrimmed = panNo.toString().trim().toUpperCase();

      // PAN format: 5 letters + 4 digits + 1 letter
      const isValidPAN = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panTrimmed);

      if (!isValidPAN) {
        showSideAlert(
          "Invalid PAN Card No. Format should be ABCDE1234F",
          "warning",
        );
        return;
      }
    }

    const adharNo = formData?.EmpMst?.UID_NO;

    // Allow if null, undefined or empty string
    if (adharNo) {
      const adharTrimmed = adharNo.toString().trim();

      // Check if it’s exactly 12 digits
      const isValidAadhar = /^\d{12}$/.test(adharTrimmed);

      if (!isValidAadhar) {
        showSideAlert("Aadhar number must be exactly 12 digits", "warning");
        return;
      }
    }

    const passportNo = formData?.EmpMst?.PASSPORTNO;

    if (passportNo) {
      const passportTrimmed = passportNo.toString().trim().toUpperCase();

      // Indian passport format: 1 letter + 7 digits
      const isValidPassport = /^[A-PR-WY][0-9]{7}$/.test(passportTrimmed);

      if (!isValidPassport) {
        showSideAlert(
          "Invalid Passport number. Format should be A1234567",
          "warning",
        );
        return;
      }
    }

    if (!formData?.EmpMst.EMPCODE) {
      showSideAlert("Please Enter a EmpCode", "warning");
      return;
    }

    if (!formData?.EmpMst.EMPFIRSTNAME) {
      showSideAlert("Please Enter a First Name", "warning");
      return;
    }

    if (!formData?.EmpMst.LOCATION) {
      showSideAlert("Please Select a LOCATION", "warning");
      return;
    }

    if (formData.EmpMst.Father_Mob && formData.EmpMst.Father_Mob.length < 10) {
      showSideAlert(
        "Father's Mobile Number must be at least 10 digits.",
        "error",
      );
      return; // stop save
    }

    if (email && !emailRegex.test(email)) {
      showSideAlert("Please enter a valid Email Address.", "error");
      return; // stop the save
    }

    if (
      formData.EmpMst.MOTHERCONTACTNO &&
      formData.EmpMst.MOTHERCONTACTNO.length < 10
    ) {
      showSideAlert(
        "Mother's Mobile Number must be at least 10 digits.",
        "error",
      );
      return; // stop save
    }

    if (formData.EmpMst.PPINCODE && formData.EmpMst.PPINCODE.length < 6) {
      showSideAlert("Pincode Number must be at least 6 digits.", "error");
      return; // stop save
    }

    const accNo = formData?.EmpMst.BANKACCOUNTNO?.toString() || "";
    const cnfAccNo = formData?.EmpMst.Cnf_BANKACCOUNTNO?.toString() || "";

    if (cnfAccNo || accNo) {
      if (accNo.length < 10 || cnfAccNo.length < 10) {
        showSideAlert(
          "Account numbers and Confirm Account No must be at least 10 digits long.",
          "warning",
        );
        return;
      }
      if (accNo != cnfAccNo) {
        showSideAlert(
          "Account No and Confirm Account No do not match",
          "warning",
        );
        return;
      }
    }

    if (formData?.EmpMst?.IsiphoneUser == "1") {
      if (
        !formData?.EmpMst?.userNameIphone ||
        !formData?.EmpMst?.userPassIphone
      ) {
        showSideAlert(
          "Please enter valid iPhone username and password",
          "warning",
        );
        return;
      }
    }
    for (const field of MandatoryFieldsOption) {
      if (!validateMandatoryField(field.value, field.label)) {
        return;
      }
    }
    const pfNo = formData?.EmpMst?.PFNO;
    const pfPer = formData?.EmpMst?.pfper;

    // If PF = Yes (assuming "1" = Yes)
    if (pfNo === "1" || pfNo === 1) {
      if (!pfPer || pfPer === "" || pfPer === null) {
        showSideAlert("Please select PF % when PF is Yes.", "warning");
        return;
      }
    }

    const lastWorDate = formData?.EmpMst?.LASTWOR_DATE;
    if (compdata?.EMP_LASTWOR_DATE_VALD == 1) {
      if (lastWorDate && lastWorDate.toString().trim() !== "") {
        const separationMandatoryFields = [
          {
            key: "RESIGNATION_SUBMISSION_DATE",
            label: "Resignation Submission Date",
          },
          { key: "NOTICEPERIOD", label: "Notice Period" },
          { key: "REASON_FOR_RESIGNATION", label: "Reason for Resignation" },
          { key: "SEPARATION_MODE", label: "Separation Mode" },
          { key: "DATE_OF_EXIT_INTERVIEW", label: "Date of Exit Interview" },
          { key: "RESIGNED_STATUS", label: "Resigned Status" },
          { key: "SEPRATION_CATE", label: "Category" },
        ];

        for (const field of separationMandatoryFields) {
          const value = formData?.EmpMst?.[field.key];
          if (
            value === null ||
            value === undefined ||
            value.toString().trim() === ""
          ) {
            showSideAlert(
              `${field.label} is required when Last Working Date is entered.`,
              "warning",
            );
            return;
          }
        }
      }
    }

    setIsDialogOpen(true);
    setIsLoading(true);
    try {
      console.log(formData, "formData");
      const formDataToSend = new FormData();
      if (Object.keys(formData).length > 0) {
        formDataToSend.append("formData", JSON.stringify(formData));
      }
      if (profileSrc1 instanceof Blob) {
        const fileName = uuidv4();
        const fileType = profileSrc1.type.split("/")[1]; // Extract the file extension
        formDataToSend.append(
          "profile",
          profileSrc1,
          `${fileName}.${fileType}`,
        );
      }
      console.log(formData.EmpMst.adhar, "formData.EmpMst.adhar");

      if (formData.EmpMst.adhar instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `adhar`,
          formData.EmpMst.adhar,
          `${fileName}.${formData.EmpMst.adhar.type?.split("/")[1]}`,
        );
      }
      if (formData.EmpMst.pan instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `pan`,
          formData.EmpMst.pan,
          `${fileName}.${formData.EmpMst.pan.type?.split("/")[1]}`,
        );
      }
      if (formData.EmpMst.salary instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `salary`,
          formData.EmpMst.salary,
          `${fileName}.${formData.EmpMst.salary.type?.split("/")[1]}`,
        );
      }
      if (formData.EmpMst.other1 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `other1`,
          formData.EmpMst.other1,
          `${fileName}.${formData.EmpMst.other1.type?.split("/")[1]}`,
        );
      }

      if (formData.EmpMst.other2 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `other2`,
          formData.EmpMst.other2,
          `${fileName}.${formData.EmpMst.other2.type?.split("/")[1]}`,
        );
      }

      if (formData.EmpMst.other3 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `other3`,
          formData.EmpMst.other3,
          `${fileName}.${formData.EmpMst.other3.type?.split("/")[1]}`,
        );
      }

      if (formData.EmpMst.other4 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `other4`,
          formData.EmpMst.other4,
          `${fileName}.${formData.EmpMst.other4.type?.split("/")[1]}`,
        );
      }

      if (formData.EmpMst.otherpdf instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `otherpdf`,
          formData.EmpMst.otherpdf,
          `${fileName}.${formData.EmpMst.otherpdf.type?.split("/")[1]}`,
        );
      }

      if (formData.EmpMst.Separation1 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `Separation1`,
          formData.EmpMst.Separation1,
          `${fileName}.${formData.EmpMst.Separation1.type?.split("/")[1]}`,
        );
      }
      if (formData.EmpMst.Separation2 instanceof Blob) {
        const fileName = uuidv4();
        formDataToSend.append(
          `Separation2`,
          formData.EmpMst.Separation2,
          `${fileName}.${formData.EmpMst.Separation2.type?.split("/")[1]}`,
        );
      }

      console.log(formData, "formDataToSend");

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee`,
        formDataToSend,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            user_id: user?.id,
          },
        },
      );
      console.log(response.data, "response.data");

      const a = response.data.finalEmpCode;
      if (response.status == 200) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: `Data Submit successfully and Assigned code: '${a}'`,
        });
        // const response = await axios.post(
        //   `${process.env.NEXT_PUBLIC_URL}/employee/all`,
        //   {},
        //   {
        //     headers: {
        //       compcode: user?.Comp_Code,
        //       name: user?.name,
        //     },
        //   }
        // );

        // console.log(response, "response Api employee/all");
        setEmpDataRefresh(true);
        // setEmpcode(response.data?.data);
        setFormData({
          Created_by: user?.name,
          SrNo: null,
          EmpMst: {
            EMPCODE: null,
            MSPIN: null,
            TITLE: null,
            EMPFIRSTNAME: null,
            EMPLASTNAME: null,
            PERMANENTADDRESS1: null,
            PERMANENTADDRESS2: null,
            MOBILE_NO: null,
            CONTRACT_NUMBER: null,
            landline_no: null,
            Father_Mob: null,
            Mother_Mob: null,
            Spouse_Mob: null,
            CNATIONALITY: null,
            PCITY: null,
            PPINCODE: null,
            PSTATE: null,
            CURRENTADDRESS1: null,
            CURRENTADDRESS2: null,
            CCITY: null,
            CPINCODE: null,
            CSTATE: null,
            LANDLINENO: null,
            MOBILENO: null,
            EMERGENCYNAME: null,
            EMERGENCYNO: null,
            PANNO: null,
            PASSPORTNO: null,
            PASSEXPIRYDATE: null,
            driving_licence: null,
            columndoc_type: null,
            BLOODGROUP: null,
            DOB: null,
            GENDER: null,
            MARITALSTATUS: null,
            DOM: null,
            SKILLS: null,
            BASICQUALIFICATION: null,
            PROFESSIONALQUALIFICATION: null,
            FATHERNAME: null,
            FATHEROCCUPATION: null,
            FATHERCONTACTNO: null,
            MOTHERNAME: null,
            MOTHERCONTACTNO: null,
            SPOUSENAME: null,
            SPOUSECONTACTNO: null,
            SPOUSEGENDER: null,
            SIBLINGNAME: null,
            SIBLINGCONTACTNO: null,
            PREVIOUSCOMPANYNAME: null,
            PRECOMPCITY: null,
            PRECOMPCONTACTNO: null,
            PREJOININGDATE: null,
            PREENDDATE: null,
            PREDESIGNATION: null,
            EMPREFERENCENAME: null,
            REFERENCEDESIGNATION: null,
            ISMEDICALATTENTION: null,
            ISSERIOUSILLNESS: null,
            ISALLERGIES: null,
            CORPORATEMAILID: null,
            Created_by: null,
            CURRENTJOINDATE: null,
            PAYMENTMODE: null,
            BANKNAME: null,
            BANKACCOUNTNO: null,
            EMPLOYEETYPE: null,
            ORGANISATIONNAME: null,
            SBU_FUNCTION: null,
            DIVISION: null,
            REGION: null,
            UNIT: null,
            SECTION: null,
            LEVEL: null,
            uidno: null,
            pfper: null,
            esiper: null,
            PFNO: null,
            ESINO: null,
            Ledger_Code: null,
            Acnt_Loc: null,
            UAN_No: null,
            EmpType: null,
            IsMSPN: null,
            MSPN_DTL: null,
            ESI_DEDUCTION: null,
            PF_DEDUCTION: null,
            pro_tax: null,
            TCS_Rate: null,
            Rec_Date: null,
            ifsc_code: null,
            pre_Exp: null,
            Interview_Date: null,
            Sal_Region: null,
            LWFNO: null,
            Emp_Ac_Name: null,
            PF_Date: null,
            ESI_Date: null,
            PASSPORT_EXPDATE: null,
            Punch_Type: null,
            PAY_CODE: null,
            Sal_Hold: null,
            InBudget: false,
            Induction_Done: false,
            ExitInterview_Done: false,
            LOCATION: null,
            ROLE: null,
            EMPLOYEEDESIGNATION: null,
            GRADE: null,
            SUPERVISORID: null,
            SUPERVISOR: null,
            ISTIMEVALIDATION: null,
            ISPAYROLL: null,
            PAYCYCLEDURATION: null,
            PROBATIONPERIOD: null,
            PROBATIONLEAVES: null,
            NOTICEPERIOD: null,
            RELCODE: null,
            Exp_Date: null,
            Export_Type: 1,
            Loc_Code: null,
            ServerId: 1,
            DRIVINGLIC_ISSUEDATE: null,
            DRIVINGLIC_ISSUEPALACE: null,
            ACCOUNT_TYPE: null,
            PFTRUST_NO: null,
            EMPHEIGHT: null,
            EMPWEIGHT: null,
            P_NATIONALITY: null,
            UID_NO: null,
            ALTERNET_MAIL: null,
            EMPDEPENDENT: null,
            CHILDREN_DETAIL: null,
            LANGUAGE_DETAIL: null,
            NOMINEE_DETAIL: null,
            EMP_SHIFT: null,
            PF: null,
            PFSALARY_LIMIT: null,
            LWF: null,
            ESI_AMOUNT: null,
            BONUS_AMOUNT: null,
            GRATUITY: null,
            MONTHLY_CTC: null,
            ANNUAL_CTC: null,
            COMP_NAME: null,
            JOINING_TYPE: null,
            BRANCH: null,
            EMP_STATUS: null,
            USR_NAME: null,
            APPLICATION_ID: null,
            APPROVED_AUTHO: null,
            BIOMETRIC_ID: null,
            PROPOSEDRETIRE_DATE: null,
            LASTWOR_DATE: null,
            RELEVE_STATUS: null,
            ADUSER_NAME: null,
            EXT_NO: null,
            AUTOMAILER: null,
            WEEKLYOFF: null,
            RESIGN_APPR: null,
            AX_EMP_CODE: null,
            AX_BAL: null,
            Prob_period: null,
            empcode2: null,
            empcode3: null,
            empcode4: null,
            ADHARNO: null,
            pfnumber: null,
            esinumber: null,
            ein: null,
            mobile_limit: null,
            IEMI: null,
            IsRW: null,
            Reporting_1: null,
            Reporting_2: null,
            Reporting_3: null,
            App_Mispunch: null,
            App_Leave: null,
            App_Attendance: null,
            FCM_TockenId: null,
            Android_ID: null,
            multi_loc: null,
            Token: null,
            Is_Profile_Filled: null,
            mPunch: null,
            mApprove: null,
            mMispunch: null,
            mLeave: null,
            mCalender: null,
            mDeviceLog: null,
            mAttendanceLog: null,
            mLocationLog: null,
            mToDoList: null,
            mSuggestions: null,
            mUpdateIMEI: null,
            mTrackingReport: null,
            mLiveLocation: null,
            mAssetScan: null,
            mGeoFenceSetting: null,
            profile: null,
            adhar: null,
            pan: null,
            salary: null,
            other1: null,
            other2: null,
            other3: null,
            other4: null,
            otherpdf: null,
            BONUS: null,
            LIN_NO: null,
            DRIVINGLIC_EXPDATE: null,
            Dlv_Type: null,
            MOBILE_RIGHTS: null,
            Marital_Status: null,
            Confirmation_Date: null,
            CDIST: null,
            PDIST: null,
            DD_CLUB: null,
            RESIGNED_STATUS: null,
            SEPRATION_CATE: null,
          },
          EmpEdu: [],
          EmpLang: [],
          EmpItSkill: [],
          EmpExperience: [],
          AssetIssue: [],
          EmpFamily: [],
        });
        setIsLoading(false);
        setIsDialogOpen(false);
        setProfileSrc(null);
      } else if (response.status == 201) {
        setIsLoading(false);
        setIsDialogOpen(false);
        setProfileSrc(null);
        showSideAlert(a, "warning");
      } else {
        setIsLoading(false);
        setIsDialogOpen(false);
        showSideAlert("Error CREATING EMPLOYEE", "warning");
        setFormData({
          Created_by: user?.name,
          SrNo: null,
          EmpMst: {
            EMPCODE: null,
            MSPIN: null,
            TITLE: null,
            EMPFIRSTNAME: null,
            EMPLASTNAME: null,
            PERMANENTADDRESS1: null,
            PERMANENTADDRESS2: null,
            MOBILE_NO: null,
            CONTRACT_NUMBER: null,
            landline_no: null,
            Father_Mob: null,
            Mother_Mob: null,
            Spouse_Mob: null,
            CNATIONALITY: null,
            PCITY: null,
            PPINCODE: null,
            PSTATE: null,
            CURRENTADDRESS1: null,
            CURRENTADDRESS2: null,
            CCITY: null,
            CPINCODE: null,
            CSTATE: null,
            LANDLINENO: null,
            MOBILENO: null,
            EMERGENCYNAME: null,
            EMERGENCYNO: null,
            PANNO: null,
            PASSPORTNO: null,
            PASSEXPIRYDATE: null,
            driving_licence: null,
            columndoc_type: null,
            BLOODGROUP: null,
            DOB: null,
            GENDER: null,
            MARITALSTATUS: null,
            DOM: null,
            SKILLS: null,
            BASICQUALIFICATION: null,
            PROFESSIONALQUALIFICATION: null,
            FATHERNAME: null,
            FATHEROCCUPATION: null,
            FATHERCONTACTNO: null,
            MOTHERNAME: null,
            MOTHERCONTACTNO: null,
            SPOUSENAME: null,
            SPOUSECONTACTNO: null,
            SPOUSEGENDER: null,
            SIBLINGNAME: null,
            SIBLINGCONTACTNO: null,
            PREVIOUSCOMPANYNAME: null,
            PRECOMPCITY: null,
            PRECOMPCONTACTNO: null,
            PREJOININGDATE: null,
            PREENDDATE: null,
            PREDESIGNATION: null,
            EMPREFERENCENAME: null,
            REFERENCEDESIGNATION: null,
            ISMEDICALATTENTION: null,
            ISSERIOUSILLNESS: null,
            ISALLERGIES: null,
            CORPORATEMAILID: null,
            Created_by: null,
            CURRENTJOINDATE: null,
            PAYMENTMODE: null,
            BANKNAME: null,
            BANKACCOUNTNO: null,
            EMPLOYEETYPE: null,
            ORGANISATIONNAME: null,
            SBU_FUNCTION: null,
            DIVISION: null,
            REGION: null,
            UNIT: null,
            SECTION: null,
            LEVEL: null,
            uidno: null,
            pfper: null,
            esiper: null,
            PFNO: null,
            ESINO: null,
            Ledger_Code: null,
            Acnt_Loc: null,
            UAN_No: null,
            EmpType: null,
            IsMSPN: null,
            MSPN_DTL: null,
            ESI_DEDUCTION: null,
            PF_DEDUCTION: null,
            pro_tax: null,
            TCS_Rate: null,
            Rec_Date: null,
            ifsc_code: null,
            pre_Exp: null,
            Interview_Date: null,
            Sal_Region: null,
            LWFNO: null,
            Emp_Ac_Name: null,
            PF_Date: null,
            ESI_Date: null,
            PASSPORT_EXPDATE: null,
            Punch_Type: null,
            PAY_CODE: null,
            Sal_Hold: null,
            InBudget: false,
            Induction_Done: false,
            ExitInterview_Done: false,
            LOCATION: null,
            ROLE: null,
            EMPLOYEEDESIGNATION: null,
            GRADE: null,
            SUPERVISORID: null,
            SUPERVISOR: null,
            ISTIMEVALIDATION: null,
            ISPAYROLL: null,
            PAYCYCLEDURATION: null,
            PROBATIONPERIOD: null,
            PROBATIONLEAVES: null,
            NOTICEPERIOD: null,
            RELCODE: null,
            Exp_Date: null,
            Export_Type: 1,
            Loc_Code: null,
            ServerId: 1,
            DRIVINGLIC_ISSUEDATE: null,
            DRIVINGLIC_ISSUEPALACE: null,
            ACCOUNT_TYPE: null,
            PFTRUST_NO: null,
            EMPHEIGHT: null,
            EMPWEIGHT: null,
            P_NATIONALITY: null,
            UID_NO: null,
            ALTERNET_MAIL: null,
            EMPDEPENDENT: null,
            CHILDREN_DETAIL: null,
            LANGUAGE_DETAIL: null,
            NOMINEE_DETAIL: null,
            EMP_SHIFT: null,
            PF: null,
            PFSALARY_LIMIT: null,
            LWF: null,
            ESI_AMOUNT: null,
            BONUS_AMOUNT: null,
            GRATUITY: null,
            MONTHLY_CTC: null,
            ANNUAL_CTC: null,
            COMP_NAME: null,
            JOINING_TYPE: null,
            BRANCH: null,
            EMP_STATUS: null,
            USR_NAME: null,
            APPLICATION_ID: null,
            APPROVED_AUTHO: null,
            BIOMETRIC_ID: null,
            PROPOSEDRETIRE_DATE: null,
            LASTWOR_DATE: null,
            RELEVE_STATUS: null,
            ADUSER_NAME: null,
            EXT_NO: null,
            AUTOMAILER: null,
            WEEKLYOFF: null,
            RESIGN_APPR: null,
            AX_EMP_CODE: null,
            AX_BAL: null,
            Prob_period: null,
            empcode2: null,
            empcode3: null,
            empcode4: null,
            ADHARNO: null,
            pfnumber: null,
            esinumber: null,
            ein: null,
            mobile_limit: null,
            IEMI: null,
            IsRW: null,
            Reporting_1: null,
            Reporting_2: null,
            Reporting_3: null,
            App_Mispunch: null,
            App_Leave: null,
            App_Attendance: null,
            FCM_TockenId: null,
            Android_ID: null,
            multi_loc: null,
            Token: null,
            Is_Profile_Filled: null,
            mPunch: null,
            mApprove: null,
            mMispunch: null,
            mLeave: null,
            mCalender: null,
            mDeviceLog: null,
            mAttendanceLog: null,
            mLocationLog: null,
            mToDoList: null,
            mSuggestions: null,
            mUpdateIMEI: null,
            mTrackingReport: null,
            mLiveLocation: null,
            mAssetScan: null,
            mGeoFenceSetting: null,
            profile: null,
            adhar: null,
            pan: null,
            salary: null,
            other1: null,
            other2: null,
            other3: null,
            other4: null,
            otherpdf: null,
            BONUS: null,
            LIN_NO: null,
            DRIVINGLIC_EXPDATE: null,
            Dlv_Type: null,
            MOBILE_RIGHTS: null,
            Marital_Status: null,
            Confirmation_Date: null,
            CDIST: null,
            PDIST: null,
            DD_CLUB: null,
            RESIGNED_STATUS: null,
            SEPRATION_CATE: null,
          },
          EmpEdu: [],
          EmpLang: [],
          EmpItSkill: [],
          EmpExperience: [],
          AssetIssue: [],
          EmpFamily: [],
        });
      }
    } catch (error) {
      showSideAlert(`${error?.response?.data?.message}`, "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (Empcode) {
      setEmpcode([{ value: Empcode, label: `Empcode: ${Empcode}` }]); // Adjust the object structure if necessary
    }
    handleEmpChange("EMPCODE", Empcode);
  }, [Empcode]);

  const handleReset = async () => {
    window.location.reload();
  };

  const [IsGenerate, setIsGenerate] = useState(false);
  const Generatecode = async () => {
    setFormData({
      Created_by: user?.name,
      SrNo: null,
      EmpMst: {
        EMPCODE: null,
        MSPIN: null,
        TITLE: null,
        EMPFIRSTNAME: null,
        EMPLASTNAME: null,
        PERMANENTADDRESS1: null,
        PERMANENTADDRESS2: null,
        MOBILE_NO: null,
        CONTRACT_NUMBER: null,
        landline_no: null,
        Father_Mob: null,
        Mother_Mob: null,
        Spouse_Mob: null,
        CNATIONALITY: null,
        PCITY: null,
        PPINCODE: null,
        PSTATE: null,
        CURRENTADDRESS1: null,
        CURRENTADDRESS2: null,
        CCITY: null,
        CPINCODE: null,
        CSTATE: null,
        LANDLINENO: null,
        MOBILENO: null,
        EMERGENCYNAME: null,
        EMERGENCYNO: null,
        PANNO: null,
        PASSPORTNO: null,
        PASSEXPIRYDATE: null,
        driving_licence: null,
        columndoc_type: null,
        BLOODGROUP: null,
        DOB: null,
        GENDER: null,
        MARITALSTATUS: null,
        DOM: null,
        SKILLS: null,
        BASICQUALIFICATION: null,
        PROFESSIONALQUALIFICATION: null,
        FATHERNAME: null,
        FATHEROCCUPATION: null,
        FATHERCONTACTNO: null,
        MOTHERNAME: null,
        MOTHERCONTACTNO: null,
        SPOUSENAME: null,
        SPOUSECONTACTNO: null,
        SPOUSEGENDER: null,
        SIBLINGNAME: null,
        SIBLINGCONTACTNO: null,
        PREVIOUSCOMPANYNAME: null,
        PRECOMPCITY: null,
        PRECOMPCONTACTNO: null,
        PREJOININGDATE: null,
        PREENDDATE: null,
        PREDESIGNATION: null,
        EMPREFERENCENAME: null,
        REFERENCEDESIGNATION: null,
        ISMEDICALATTENTION: null,
        ISSERIOUSILLNESS: null,
        ISALLERGIES: null,
        CORPORATEMAILID: null,
        Created_by: null,
        CURRENTJOINDATE: null,
        PAYMENTMODE: null,
        BANKNAME: null,
        BANKACCOUNTNO: null,
        EMPLOYEETYPE: null,
        ORGANISATIONNAME: null,
        SBU_FUNCTION: null,
        DIVISION: null,
        REGION: null,
        UNIT: null,
        SECTION: null,
        LEVEL: null,
        uidno: null,
        pfper: null,
        esiper: null,
        PFNO: null,
        ESINO: null,
        Ledger_Code: null,
        Acnt_Loc: null,
        UAN_No: null,
        EmpType: null,
        IsMSPN: null,
        MSPN_DTL: null,
        ESI_DEDUCTION: null,
        PF_DEDUCTION: null,
        pro_tax: null,
        TCS_Rate: null,
        Rec_Date: null,
        ifsc_code: null,
        pre_Exp: null,
        Interview_Date: null,
        Sal_Region: null,
        LWFNO: null,
        Emp_Ac_Name: null,
        PF_Date: null,
        ESI_Date: null,
        PASSPORT_EXPDATE: null,
        Punch_Type: null,
        PAY_CODE: null,
        Sal_Hold: null,
        InBudget: false,
        Induction_Done: false,
        ExitInterview_Done: false,
        LOCATION: null,
        ROLE: null,
        EMPLOYEEDESIGNATION: null,
        GRADE: null,
        SUPERVISORID: null,
        SUPERVISOR: null,
        ISTIMEVALIDATION: null,
        ISPAYROLL: null,
        PAYCYCLEDURATION: null,
        PROBATIONPERIOD: null,
        PROBATIONLEAVES: null,
        NOTICEPERIOD: null,
        RELCODE: null,
        Exp_Date: null,
        Export_Type: 1,
        Loc_Code: null,
        ServerId: 1,
        DRIVINGLIC_ISSUEDATE: null,
        DRIVINGLIC_ISSUEPALACE: null,
        ACCOUNT_TYPE: null,
        PFTRUST_NO: null,
        EMPHEIGHT: null,
        EMPWEIGHT: null,
        P_NATIONALITY: null,
        UID_NO: null,
        ALTERNET_MAIL: null,
        EMPDEPENDENT: null,
        CHILDREN_DETAIL: null,
        LANGUAGE_DETAIL: null,
        NOMINEE_DETAIL: null,
        EMP_SHIFT: null,
        PF: null,
        PFSALARY_LIMIT: null,
        LWF: null,
        ESI_AMOUNT: null,
        BONUS_AMOUNT: null,
        GRATUITY: null,
        MONTHLY_CTC: null,
        ANNUAL_CTC: null,
        COMP_NAME: null,
        JOINING_TYPE: null,
        BRANCH: null,
        EMP_STATUS: null,
        USR_NAME: null,
        APPLICATION_ID: null,
        APPROVED_AUTHO: null,
        BIOMETRIC_ID: null,
        PROPOSEDRETIRE_DATE: null,
        LASTWOR_DATE: null,
        RELEVE_STATUS: null,
        ADUSER_NAME: null,
        EXT_NO: null,
        AUTOMAILER: null,
        WEEKLYOFF: null,
        RESIGN_APPR: null,
        AX_EMP_CODE: null,
        AX_BAL: null,
        Prob_period: null,
        empcode2: null,
        empcode3: null,
        empcode4: null,
        ADHARNO: null,
        pfnumber: null,
        esinumber: null,
        ein: null,
        mobile_limit: null,
        IEMI: null,
        IsRW: null,
        Reporting_1: null,
        Reporting_2: null,
        Reporting_3: null,
        App_Mispunch: null,
        App_Leave: null,
        App_Attendance: null,
        FCM_TockenId: null,
        Android_ID: null,
        multi_loc: null,
        Token: null,
        Is_Profile_Filled: null,
        mPunch: null,
        mApprove: null,
        mMispunch: null,
        mLeave: null,
        mCalender: null,
        mDeviceLog: null,
        mAttendanceLog: null,
        mLocationLog: null,
        mToDoList: null,
        mSuggestions: null,
        mUpdateIMEI: null,
        mTrackingReport: null,
        mLiveLocation: null,
        mAssetScan: null,
        mGeoFenceSetting: null,
        profile: null,
        adhar: null,
        pan: null,
        salary: null,
        other1: null,
        other2: null,
        other3: null,
        other4: null,
        BONUS: null,
        LIN_NO: null,
        DRIVINGLIC_EXPDATE: null,
        Dlv_Type: null,
        MOBILE_RIGHTS: null,
        Marital_Status: null,
        Confirmation_Date: null,
        CDIST: null,
        PDIST: null,
        DD_CLUB: null,
        RESIGNED_STATUS: null,
        SEPRATION_CATE: null,
      },
      EmpEdu: [],
      EmpLang: [],
      EmpItSkill: [],
      EmpExperience: [],
      AssetIssue: [],
      EmpFamily: [],
    });
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/generateCode`,
        {
          branch: user?.branch,
        },

        {
          headers: {
            compcode: user?.Comp_Code,
          },
        },
      );

      console.log(result, "ViewData");
      if (result.status === 201) {
        await Swal.fire({
          icon: "error",
          title: result.data.message,
          text: "",
        });
        router.back();
        return;
      }

      const code = result?.data?.code;

      setFormData((prev) => ({
        ...prev,
        EmpMst: {
          ...prev.EmpMst,
          EMPCODE: code,
        },
      }));
      setIsGenerate(true);
    } catch (error) {
      console.log("Error", error);
      // showSideAlert(`${error?.response?.data?.message}`, "error");

      // Swal.fire({
      //   icon: "error",
      //   title: `${error?.response?.data?.message}`,
      //   text: " ...",
      // });
    }
  };

  const handleBack = () => {
    history.back();
  };

  useEffect(() => {
    const isEditMode = formData?.EmpMst?.UTD || Empcode;

    if (!isEditMode) {
      Generatecode(); // Only runs when adding a new employee
    } else {
      console.log("Edit mode detected. Skipping code generation.");
    }
  }, []);

  const handleAddEmp = () => {
    const url = new URL(window.location.href);

    // Remove the 'UTD' parameter
    url.searchParams.delete("UTD");

    // Replace the URL in the browser without reloading
    window.history.replaceState({}, document.title, url.pathname + url.search);

    // Reload the page
    window.location.reload();
  };

  const handleAadharVerified = () => {
    handleInputChange("AADHAR_CARD_VER", true);
  };

  const [showLogModal, setShowLogModal] = useState(false);
  const [policyLogs, setPolicyLogs] = useState<any[]>([]);
  const fetchEmployeeLogs = async () => {
    const salaryChangeView = user?.role1.includes("1.1.17");
    if (UpdateDisable) {
      Swal.fire({
        icon: "warning",
        title: "No Policy Selected",
        text: "Please select a policy to view logs",
      });
      return;
    }
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/employee/getEmployeeHistory`,
        {
          SRNO: formData.EmpMst?.SRNO,
          IsSalaryView: salaryChangeView,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        },
      );

      if (response.data.success) {
        setPolicyLogs(response.data.data || []);
        setShowLogModal(true);
      } else {
        console.log(response.data.message || "Failed to load history");
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error?.response?.data?.message || "Unable to load history",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-full w-full flex flex-col bg-[#F6F7FB] dark:bg-black pb-20">
      {/* ===== ONE MAIN HEADER (Back + Breadcrumb + Actions) ===== */}
      <header className="w-full shrink-0 border-b border-[#E6E8EF] dark:border-[#2A2F3A] bg-[#F6F7FB] dark:bg-black">
        <div className="w-full min-h-[56px] py-2 px-2 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5">
          {/* Top row on mobile / Left group on desktop */}
          <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
            <div className="flex items-center gap-2 min-w-0">
              {/* Optional small brand like screenshot (HS) */}
              <div className="hidden sm:flex h-10 w-10 rounded-xl bg-[#4F46E5] text-white items-center justify-center font-semibold">
                HS
              </div>

              <Button
                variant="outline"
                size="md"
                shape="pill"
                onClick={handleBack}
                className="h-9 sm:h-10 px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-medium gap-1.5 sm:gap-2"
              >
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5 mr-1" />
                Back
              </Button>
            </div>

            {/* Mobile primary save/update action (Right-aligned in top row on mobile, hidden on desktop) */}
            <div className="flex sm:hidden items-center gap-2 shrink-0">
              {user?.role1.includes("1.1.2") && !SaveDisable && (
                <Button
                  variant="primary"
                  size="md"
                  shape="pill"
                  onClick={handleSave}
                  className="h-9 px-3.5 rounded-xl gap-1.5 text-xs font-semibold shadow-xs"
                >
                  <CheckCircle className="h-4 w-4" />
                  Save employee
                </Button>
              )}

              {user?.role1.includes("1.1.3") && SaveDisable && (
                <Button
                  variant="primary"
                  onClick={handleUpdate}
                  size="md"
                  disabled={UpdateDisable}
                  className="h-9 px-3.5 rounded-xl text-xs font-semibold shadow-xs"
                >
                  Update employee
                </Button>
              )}
            </div>
          </div>

          {/* Bottom row on mobile / Right group on desktop */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto sm:overflow-visible w-full sm:w-auto justify-start sm:justify-end pb-0.5 sm:pb-0 no-scrollbar">
            {user?.role1.includes("1.1.2") && SaveDisable && (
              <Button
                variant="outline"
                onClick={handleAddEmp}
                size="md"
                shape="pill"
                className="h-8.5 sm:h-10 px-2.5 sm:px-4 rounded-xl gap-1.5 sm:gap-2 text-xs sm:text-sm shrink-0 font-medium"
              >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                New record
              </Button>
            )}

            <Button
              variant="outline"
              onClick={fetchEmployeeLogs} // ✅ open modal on click
              size="md"
              className="h-8.5 sm:h-10 px-2.5 sm:px-4 rounded-xl gap-1.5 sm:gap-2 text-xs sm:text-sm shrink-0 font-medium"
              title="History"
            >
              <HelpCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              History
            </Button>

            <Button
              variant="outline"
              onClick={() => { }}
              size="md"
              className="h-8.5 sm:h-10 px-2.5 sm:px-4 rounded-xl gap-1.5 sm:gap-2 text-xs sm:text-sm shrink-0 font-medium"
              title="Help"
            >
              <HelpCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Help
            </Button>

            <Button
              variant="outline"
              onClick={handleReset}
              size="md"
              shape="pill"
              className="h-8.5 sm:h-10 px-2.5 sm:px-4 rounded-xl gap-1.5 sm:gap-2 text-xs sm:text-sm shrink-0 font-medium"
            >
              <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Discard
            </Button>

            {/* Desktop primary save/update action (Hidden on mobile, shown on desktop) */}
            <div className="hidden sm:flex items-center gap-2">
              {user?.role1.includes("1.1.2") && !SaveDisable && (
                <Button
                  variant="primary"
                  size="md"
                  shape="pill"
                  onClick={handleSave}
                  className="h-10 rounded-xl gap-2 px-5 text-sm font-semibold"
                >
                  <CheckCircle className="h-4 w-4" />
                  Save employee
                </Button>
              )}

              {user?.role1.includes("1.1.3") && SaveDisable && (
                <Button
                  variant="primary"
                  onClick={handleUpdate}
                  size="md"
                  disabled={UpdateDisable}
                  className="h-10 rounded-xl px-5 text-sm font-semibold"
                >
                  Update employee
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div
        className={`${isLoading ? "blur-[2px] pointer-events-none select-none" : ""
          }`}
      >
        {/* ===== TOP FORM CARD (no extra header inside) ===== */}
        {/* ===== TOP MINI HEADER (DEFAULT) ===== */}
        <EmployeeMiniHeader
          canSearchEmployee={user?.role1.includes("1.1.1")}
          empcodeOptions={empcode}
          SaveDisable={SaveDisable}
          formData={formData}
          handleEmpChange={handleEmpChange}
          handleInputChange={handleInputChange}
          Generatecode={Generatecode}
          recordCompletion={recordCompletion}
          profileSrc={profileSrc} // ✅ add
          handleFileChange={handleFileChange}
        />

        {/* ===== LOWER LAYOUT: SECTIONS + CONTENT ===== */}
        <div className="py-3">
          <div className="grid grid-cols-12 gap-4">
            {/* Sidebar */}
            <aside className="col-span-12 xl:col-span-2 min-w-0">
              <div className="w-full dark:bg-black dark:border-[#2A2F3A] rounded-2xl">
                <div className="text-s font-semibold tracking-wider text-[#667085] dark:text-[#A0A7B4]">
                  SECTIONS
                </div>

                <div className="mt-3 space-y-2">
                  {SECTIONS.map((sec, idx) => {
                    const active = sec.key === activeSection;
                    const prog = getSectionProgress(sec.key);

                    return (
                      <button
                        key={sec.key}
                        type="button"
                        onClick={() => setActiveSection(sec.key)}
                        className={`w-full flex items-center gap-4 rounded-xl border px-3 py-1.5 text-left transition
          ${active
                            ? "bg-[#E0E7FF] border-[#1E40AF] dark:bg-[#0B1220] dark:border-[#1E40AF]"
                            : "bg-transparent border-transparent hover:bg-[#F2F4F7] hover:border-[#D0D5DD] dark:hover:bg-[#0B1220] dark:hover:border-[#2A2F3A]"
                          }`}
                      >
                        <div
                          className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold border
            ${active
                              ? "border-[#1E40AF] text-[#1E40AF] bg-white dark:bg-black"
                              : "border-[#D0D5DD] dark:border-[#2A2F3A] text-[#475467] dark:text-[#A0A7B4]"
                            }`}
                        >
                          {idx + 1}
                        </div>

                        <div className="flex-1">
                          <div
                            className={`font-semibold ${active
                                ? "text-[#1E40AF]"
                                : "text-[#475467] dark:text-[#A0A7B4]"
                              }`}
                          >
                            {sec.label}
                          </div>
                        </div>

                        <div
                          className={`text-[11px] px-2 py-0.5 rounded-full font-semibold
            ${active
                              ? "bg-[#FEE4E2] text-[#B42318]"
                              : "bg-[#EAECF0] text-[#475467] dark:bg-[#111827] dark:text-[#A0A7B4]"
                            }`}
                        >
                          {prog.filled}/{prog.total}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* Content */}
            <main className="col-span-12 xl:col-span-10 min-w-0">
              <div className=" dark:bg-black  rounded-xl">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                  <div>
                    <h2 className="text-3xl font-bold text-[#101828] dark:text-white">
                      {activeMeta?.label || "No Section Access"}
                    </h2>
                    <p className="text-sm text-[#667085] dark:text-[#A0A7B4] mt-1">
                      {activeMeta?.desc || ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 p-4">
                    <Button
                      variant="outline"
                      onClick={goPrevSection}
                      size="md"
                      shape="pill"
                      disabled={activeIndex <= 0}
                      className="h-10 px-4 text-md rounded-lg gap-2 dark:bg-black dark:border-[#2A2F3A] dark:text-white hover:bg-[#F2F4F7] dark:hover:bg-[#4F46E5]"
                    >
                      <ArrowLeft className="h-5 w-5" />
                      Previous
                    </Button>

                    <Button
                      variant="outlineBrand"
                      onClick={goNextSection}
                      size="md"
                      shape="pill"
                      disabled={activeIndex >= SECTIONS.length - 1}
                      className="h-10 px-4 text-md rounded-lg gap-2 dark:bg-black dark:border-[#2A2F3A] dark:text-white hover:bg-[#F2F4F7] dark:hover:bg-[#4F46E5]"
                    >
                      Save & next
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                <div ref={sectionContentRef} className="mt-3 w-[100%]">
                  {activeSection === "identity" ? (
                    // ✅ Basic Info click => EmployeeIdentitySection
                    <EmployeeIdentitySection
                      user={user}
                      formData={formData}
                      SaveDisable={SaveDisable}
                      IsGenerate={IsGenerate}
                      empcode={empcode}
                      MrOptions={MrOptions}
                      GenderOptions={GenderOptions}
                      Type={Type}
                      SalRegionoption={SalRegionoption}
                      CHANEELOPTION={CHANEELOPTION}
                      CLUSTEROPTION={CLUSTEROPTION}
                      locationnoption={locationnoption}
                      SECTIONoption={SECTIONoption}
                      divisionoption={divisionoption}
                      EMPLOYEEDESIGNATIONoption={EMPLOYEEDESIGNATIONoption}
                      handleEmpChange={handleEmpChange}
                      handleInputChange={handleInputChange}
                      handleLocationChange={handleLocationChange}
                      Generatecode={Generatecode}
                      profileSrc={profileSrc}
                      handleFileChange={handleFileChange}
                    />
                  ) : (
                    // ✅ Employee Identity click => EmpTabs Page1 (Basic Info)
                    <EmpTabs
                      isMandatory={isMandatory}
                      masterData={MasterData}
                      formData={formData}
                      onOpenDialog={() => setIsDigiOpen(true)}
                      documentData={documentData}
                      setDocumentData={setDocumentData}
                      onAadharVerified={(docType: string) => {
                        setFormData((prev) => ({
                          ...prev,
                          EmpMst: {
                            ...prev.EmpMst,
                            ...(docType === "aadhaar" && {
                              AADHAR_CARD_VER: true,
                            }),
                            ...(docType === "pan" && {
                              PAN_CARD_VER: true,
                              PAN_NAME_MATCH_VER: true,
                            }),
                            ...(docType === "driving_license" && {
                              DRIVING_VER: true,
                            }),
                          },
                        }));
                      }}
                      activeTab={TAB_MAP[activeSection] ?? 1}
                      onTabChange={(tabNo: number) => {
                        const secKey = REVERSE_TAB_MAP[tabNo] ?? "info";
                        setActiveSection(secKey);
                      }}
                      hideTabList={true}
                    />
                  )}
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* DigiLocker + loaders + Logs modal (same as your existing code) */}
      <DigiLockerVerification
        isOpen={isDigiOpen}
        mobileNumber={formData.EmpMst?.MOBILENO}
        adhar={formData?.EmpMst?.UID_NO}
        pan={formData?.EmpMst?.PANNO}
        DrivingLicense={formData?.EmpMst?.DRIVINGLIC_ISSUEPALACE}
        Name={formData.EmpMst?.EMPFIRSTNAME}
        onVerificationComplete={({ type, data }) => {
          setDocumentData((prev: any) => ({ ...prev, [type]: data }));
          setIsDigiOpen(false);
        }}
        onAadharVerified={(docType: string, photo?: string) => {
          setFormData((prev) => ({
            ...prev,
            EmpMst: {
              ...prev.EmpMst,
              ...(docType === "aadhaar" && {
                AADHAR_CARD_VER: true,
                photo: prev.EmpMst?.photo == null ? photo : prev.EmpMst.photo,
              }),
              ...(docType === "pan" && {
                PAN_CARD_VER: true,
                PAN_NAME_MATCH_VER: true,
              }),
              ...(docType === "driving_license" && { DRIVING_VER: true }),
            },
          }));
        }}
        onClose={() => setIsDigiOpen(false)}
      />

      <HashloaderComponent isLoading={isLoading} />

    {showLogModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-6">
    <div className="bg-white dark:bg-dark rounded-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl border border-primary/20 flex flex-col">
      {/* Header (match SS) */}
      <div className="bg-gradient-to-r from-[#234B78] to-[#6C88A8] dark:from-dark dark:to-dark/60 px-6 py-5 flex justify-between items-center">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-6 h-6" />
            Employee Change History
          </h2>
          <p className="text-white/80 text-sm mt-1">
            View all modifications made to this Employee Creation
          </p>
        </div>

        <button
          onClick={() => setShowLogModal(false)}
          className="p-2 hover:bg-white/10 rounded-lg text-white transition-colors"
          aria-label="Close"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Body */}
      <div className="overflow-auto flex-1 p-6 bg-white dark:bg-dark">
        {policyLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <FileText className="w-12 h-12 text-gray-300 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              No history available for this Employee Creation
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {policyLogs.map((log, index) => (
              <div
                key={index}
                className="rounded-2xl border-2 border-indigo-200/80 dark:border-borderColor-dark bg-white dark:bg-dark shadow-sm"
              >
                {/* Card header row */}
                <div className="flex items-center gap-4 p-6">
                  <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-white/10 flex items-center justify-center">
                    <CheckCircle className="w-7 h-7 text-indigo-600 dark:text-indigo-300" />
                  </div>

                  <div className="min-w-0">
                    <div className="text-xl font-bold text-slate-900 dark:text-white">
                      {log.updated_at ? log.updated_at : "Date Not Available"}
                    </div>
                  </div>
                </div>

                {/* Changes table */}
                {Object.entries(log.changes || {}).length > 0 ? (
                  <div className="px-6 pb-6">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b-2 border-slate-200 dark:border-borderColor-dark">
                            <th className="text-left px-3 py-3 font-bold text-header dark:text-white text-base">
                              Field
                            </th>
                            <th className="text-left px-3 py-3 font-bold text-header dark:text-white text-base">
                              Previous Value
                            </th>
                            <th className="text-left px-3 py-3 font-bold text-header dark:text-white text-base">
                              New Value
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {Object.entries(log.changes).map(
                            ([field, values]: any, rowIndex) => (
                              <tr
                                key={rowIndex}
                                className="border-b border-slate-100 dark:border-borderColor-dark/40"
                              >
                                <td className="px-3 py-4">
                                  <span className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wide">
                                    {field}
                                  </span>
                                </td>

                                <td className="px-3 py-4">
                                  <span
                                    className="block w-full max-w-[420px] rounded-md bg-rose-50 dark:bg-rose-500/10 px-3 py-2 font-bold text-rose-600 dark:text-rose-300 truncate"
                                    title={String(values?.old ?? "")}
                                  >
                                    {values?.old ?? "—"}
                                  </span>
                                </td>

                                <td className="px-3 py-4">
                                  <span
                                    className="block w-full max-w-[420px] rounded-md bg-emerald-50 dark:bg-emerald-500/10 px-3 py-2 font-bold text-emerald-600 dark:text-emerald-300 truncate"
                                    title={String(values?.new ?? "")}
                                  >
                                    {values?.new ?? "—"}
                                  </span>
                                </td>
                              </tr>
                            ),
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="px-6 pb-6">
                    <p className="text-gray-500 dark:text-gray-400 text-sm italic">
                      No changes recorded
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer (match SS) */}
      <div className="px-6 py-4 border-t border-slate-200 dark:border-borderColor-dark bg-white dark:bg-dark flex justify-between items-center">
        <p className="text-sm text-slate-700 dark:text-gray-300">
          Total revisions:{" "}
          <span className="font-bold text-indigo-600 dark:text-indigo-300">
            {policyLogs.length}
          </span>
        </p>

        <Button
          variant="outline"
          onClick={() => setShowLogModal(false)}
          className="border-indigo-300 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-400/40 dark:text-indigo-200 dark:hover:bg-white/5"
        >
          Close
        </Button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}
export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EmployeeMasterContent />
    </Suspense>
  );
}
