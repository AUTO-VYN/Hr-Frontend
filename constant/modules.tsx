// constant/modules.tsx

import React from "react";
import { MdAccountBalance, MdAccountCircle } from "react-icons/md";

// ✅ MasterList Import (Check karein ki path aapke project mein sahi hai)
import { list } from "@/app/(main)/payroll/Admin/MasterList";

export type ModuleItem = { name: string; slug: string };
export type ModuleGroup = {
  name: string;
  slug: string;
  icon: string;
  items: ModuleItem[];
};

// ==========================================
// ✅ MODULE TREE DATA (PAYROLL) - Aapki purani keys ke sath
// ==========================================
export const PAYROLL_MODULES: ModuleGroup[] = [
  {
    name: "AI",
    slug: "AI",
    icon: "Sparkles",
    items: [{ name: "AI Model", slug: "Ai-Model" }],
  },
  {
    name: "Masters",
    slug: "masters",
    icon: "Users",
    items: [
      { name: "Employee Master Dashboard", slug: "employee-master-dashboard" },
      { name: "Employee Master", slug: "Employee_Master" },
      { name: "Employee View", slug: "employee-view" },
      { name: "Salary Approver Grid", slug: "salary-approver-grid" },
      {
        name: "Employee Master With Basic Info",
        slug: "employee-master-with-basic-info",
      },
      { name: "Employee At a Glance", slug: "employee-at-a-glance" },
      { name: "Employee Salary Structure", slug: "employee-salary-structure" },
      { name: "HR Master", slug: "hr-master" },
      { name: "WishWell", slug: "wishwell" },
    ],
  },
  {
    name: "Recruitment Process",
    slug: "recruitment-process",
    icon: "UserPlus",
    items: [
      { name: "Processflow", slug: "processflow" },
      { name: "Create Job Opening", slug: "create-job-opening" },
      {
        name: "Candidate Registration Form",
        slug: "candidate-registration-form",
      },
      { name: "Resume Bank", slug: "resume-bank" },
      { name: "Shortlisted Applications", slug: "shortlisted-applications" },
      { name: "Interview Scheduling", slug: "interview-scheduling" },
      { name: "Interview QRCode", slug: "interview-qrcode" },
      { name: "Bulk Resume Upload", slug: "bulk-resume-upload" },
      { name: "Search Resume", slug: "search-resume" },
      { name: "Detailed Report", slug: "detailed-report" },
      { name: "Rejected Entries", slug: "rejected-entries" },
      { name: "Candidate Whatsapp Link", slug: "candidate-whatsapp-link" },
    ],
  },
  {
    name: "OnBoarding",
    slug: "onboarding",
    icon: "ClipboardCheck",
    items: [
      { name: "Letter Template Creator", slug: "letter-template-creator" },
      { name: "Print Letter", slug: "print-letter" },
      {
        name: "Print Letter approver Window",
        slug: "print-letter-approver-window",
      },
      { name: "Document Management", slug: "document-management" },
      { name: "Document View", slug: "document-view" },
      { name: "Employee Asset", slug: "employee-asset" },
      { name: "Employee Asset Reports", slug: "employee-asset-reports" },
      { name: "Import Asset", slug: "import-asset" },
      { name: "HR Policies", slug: "hr-policies" },
      { name: "HR Policies View", slug: "hr-policies-view" },
      { name: "Policies Logs Report", slug: "policies-logs-report" },
      { name: "Confirmation Status", slug: "confirmation-status" },
      {
        name: "Whatsapp Confirmation Report",
        slug: "whatsapp-confirmation-report",
      },
    ],
  },
  {
    name: "HCM",
    slug: "hcm",
    icon: "Network",
    items: [
      { name: "Employee Location Transfer", slug: "employee-location-transfer" },
      { name: "Emp Loc Transfer Approval View", slug: "emp-loc-transfer-approval-view" },
      { name: "Separation Date Update", slug: "separation-date-update" },
      { name: "Employee Reference Check", slug: "employee-reference-check" },
      { name: "Employee Reference View", slug: "employee-reference-view" },
      { name: "Manpower Budget Dashboard", slug: "manpower-budget-dashboard" },
      { name: "Manpower Budget Creation", slug: "manpower-budget-creation" },
      { name: "Employee Attrition Ratio", slug: "employee-attrition-ratio" },
      { name: "Employee Vacant Position", slug: "employee-vacant-position" },
      { name: "Employee Hierarchy View", slug: "employee-hierarchy-view" },
      { name: "Employee Salary Review", slug: "employee-salary-review" },
      { name: "QR Scanner", slug: "qr-scanner" },
      { name: "Employee Transfer Form", slug: "employee-transfer-form" },
      { name: "Mispunch InOut Document", slug: "mispunch-inout-document" },
      { name: "Daily HR Report", slug: "daily-hr-report" },
      { name: "Comp Off Run Page", slug: "comp-off-run-page" },
      { name: "Emp Transfer History", slug: "emp-transfer-history" },
    ],
  },
  {
    name: "Attendance Punch",
    slug: "attendance-punch",
    icon: "Fingerprint",
    items: [
      { name: "Dashboard", slug: "dashboard" },
      { name: "Employee ID Card", slug: "employee-id-card" },
      { name: "Attendance Calendar", slug: "attendance-calendar" },
      { name: "Add Attendance", slug: "add-attendance" },
      { name: "Attendance Punching Approval", slug: "attendance-punching-approval" },
      { name: "Mispunch Request", slug: "mispunch-request" },
      { name: "Mispunch Approval Grid", slug: "mispunch-approval-grid" },
      { name: "Mispunch Dashboard", slug: "mispunch-dashboard" },
      { name: "Leave Request", slug: "leave-request" },
      { name: "Leave Approval Grid", slug: "leave-approval-grid" },
      { name: "Shift Change Request", slug: "shift-change-request" },
      { name: "All Shift View", slug: "all-shift-view" },
      { name: "Shift Approval Grid", slug: "shift-approval-grid" },
      { name: "COMP OFF Request Page", slug: "comp-off-request-page" },
      { name: "COMP OFF Approver Grid", slug: "comp-off-approver-grid" },
      { name: "Leave Cancel Request Page", slug: "leave-cancel-request-page" },
      { name: "Leave Cancel Approval", slug: "leave-cancel-approval" },
      { name: "Mispunch Cancel Request Page", slug: "mispunch-cancel-request-page" },
      { name: "Mispunch Cancel Approval", slug: "mispunch-cancel-approval" },
      { name: "Attendance Tracking", slug: "attendance-tracking" },
      { name: "Attendance Tracking 1", slug: "attendance-tracking-1" },
      { name: "Self Attendance View", slug: "self-attendance-view" },
      { name: "Add Weekly Off Change", slug: "add-weekly-off-change" },
      { name: "Weekly Off View", slug: "weekly-off-view" },
      { name: "Weekly Off Approver Grid", slug: "weekly-off-approver-grid" },
      { name: "Edit Profile", slug: "edit-profile" },
      { name: "Add Bulk Punch", slug: "add-bulk-punch" },
      { name: "Add Bulk Date Punch", slug: "add-bulk-date-punch" },
      { name: "Emp profile approver view", slug: "emp-profile-approver-view" },
    ],
  },
  {
    name: "ARS",
    slug: "ars",
    icon: "CalendarCheck2",
    items: [
      { name: "Online Mark Attendance", slug: "online-mark-attendance" },
      { name: "Attendance Regularization", slug: "attendance-regularization" },
      { name: "Reset Attn. From Machine Logs", slug: "reset-attn-from-machine-logs" },
      { name: "Attn. Calculation By Branch", slug: "attn-calculation-by-branch" },
      { name: "Attn. Calculation By Region", slug: "attn-calculation-by-region" },
      { name: "Attn. Calculation From Excel", slug: "attn-calculation-from-excel" },
      { name: "Attn. Calculation With Leave", slug: "attn-calculation-with-leave" },
      { name: "COMP OFF HR Request Page", slug: "comp-off-hr-request-page" },
      { name: "Attendance Lock", slug: "attendance-lock" },
      { name: "Shift Change Lock", slug: "shift-change-lock" },
      { name: "Attendance Detailed Report", slug: "attendance-detailed-report" },
      { name: "Attendance Summary Report", slug: "attendance-summary-report" },
      { name: "Approve Auto Rejected Leave & Misspunch", slug: "approve-auto-rejected-leave-misspunch" },
    ],
  },
  {
    name: "Payroll",
    slug: "payroll",
    icon: "Wallet",
    items: [
      { name: "Salary Paid Days Deviation", slug: "salary-paid-days-deviation" },
      { name: "Deviation Approver Grid", slug: "deviation-approver-grid" },
      { name: "Employee Deviation View", slug: "employee-deviation-view" },
      { name: "Employee Deviation Import", slug: "employee-deviation-import" },
      { name: "Employee Deduction", slug: "employee-deduction" },
      { name: "Employee Deduction View", slug: "employee-deduction-view" },
      { name: "Remove Wrong Deduction", slug: "remove-wrong-deduction" },
      { name: "Salary Disbursement", slug: "salary-disbursement" },
      { name: "Salary Calculation (By Excel)", slug: "salary-calculation-by-excel" },
      { name: "Salary Calculation (All Locations)", slug: "salary-calculation-all-locations" },
      { name: "Salary Calculation (Selected Region)", slug: "salary-calculation-selected-region" },
      { name: "Salary Payslip", slug: "salary-payslip" },
      { name: "Salary Bank Transfer Sheet", slug: "salary-bank-transfer-sheet" },
      { name: "Salary Lock", slug: "salary-lock" },
      { name: "PF Structure", slug: "pf-structure" },
      { name: "Self Salary Slip", slug: "self-salary-slip" },
      { name: "Release Note", slug: "release-note" },
      { name: "GLB Salary Calculation (All Locations)", slug: "glb-salary-calculation-all-locations" },
    ],
  },
  {
    name: "Reports",
    slug: "reports",
    icon: "BarChart2",
    items: [
      { name: "Attendance Reports", slug: "attendance-reports" },
      { name: "Salary Reports", slug: "salary-reports" },
      { name: "Leave Report", slug: "leave-report" },
      { name: "Leave Balance Report", slug: "leave-balance-report" },
      { name: "Salary Structure Report", slug: "salary-structure-report" },
      { name: "Employee Rejection Report", slug: "employee-rejection-report" },
      { name: "Manual Attendance Report", slug: "manual-attendance-report" },
      { name: "Attendance Performance Register", slug: "attendance-performance-register" },
      { name: "Monthly Salary Register", slug: "monthly-salary-register" },
      { name: "Detail EmployeeMaster Report", slug: "detail-employeemaster-report" },
      { name: "Management Report", slug: "management-report" },
      { name: "Department Wise Report", slug: "department-wise-report" },
      { name: "Employee Month Report", slug: "employee-month-report" },
      { name: "Retail PerFormance Report", slug: "retail-performance-report" },
      { name: "Monthwise Retail Performance Report", slug: "monthwise-retail-performance-report" },
      { name: "PerFormance Report", slug: "performance-report" },
      { name: "Attendance Without Salary Report", slug: "attendance-without-salary-report" },
      { name: "Shift History Report", slug: "shift-history-report" },
      { name: "Incentive Paid Outside Salary Report", slug: "incentive-paid-outside-salary-report" },
      { name: "Evaluater Report", slug: "evaluater-report" },
      { name: "Retail Evaluater Report", slug: "retail-evaluater-report" },
      { name: "Leave Misspunch Report", slug: "leave-misspunch-report" },
      { name: "Biometric Machine Data Export", slug: "biometric-machine-data-export" },
      { name: "Full & Final Salary Payslip", slug: "full-final-salary-payslip" },
      { name: "Dev Status Report", slug: "dev-status-report" },
      { name: "Summary Report", slug: "summary-report" },
      { name: "Employee Continuous Absent Report", slug: "employee-continuous-absent-report" },
      { name: "Employee IN/OUT Report", slug: "employee-in-out-report" },
      { name: "Left Employee Analysis Report", slug: "left-employee-analysis-report" },
      { name: "Employee Joining Report", slug: "employee-joining-report" },
      { name: "Employee Balance Report", slug: "employee-balance-report" },
      { name: "Employee Journey History", slug: "employee-journey-history" },
      { name: "Monthly Salary Register View", slug: "monthly-salary-register-view" },
      { name: "Mispunch Report With Picture", slug: "mispunch-report-with-picture" },
      { name: "Employee Face Register", slug: "employee-face-register" },
      { name: "Employee Profile Document View", slug: "employee-profile-document-view" },
      { name: "Trip Report", slug: "trip-report" },
      { name: "User Activity History Report", slug: "user-history-page" },
      { name: "Location Wise Mispunch", slug: "location-wise-mispunch" },
      { name: "Face punch machine report", slug: "face-punch-machine-report" },
    ],
  },
  {
    name: "Excel Import",
    slug: "excel-import",
    icon: "FileSpreadsheet",
    items: [
      { name: "Employee Master Import", slug: "employee-master-import" },
      { name: "Salary Structure Import", slug: "salary-structure-import" },
      { name: "Employee Shift Import", slug: "employee-shift-import" },
      { name: "Bulk Roaster Creation", slug: "bulk-roaster-creation" },
      { name: "Salary Attendance Data From Excel Import", slug: "salary-attendance-data-from-excel-import" },
      { name: "Import Salary Sheet", slug: "import-salary-sheet" },
      { name: "Employee Deductions Import", slug: "employee-deductions-import" },
      { name: "Employee Incentive Import", slug: "employee-incentive-import" },
      { name: "Leave Balance Import", slug: "leave-balance-import" },
      { name: "Incentive Paid Outside Salary Import", slug: "incentive-paid-outside-salary-import" },
      { name: "Required Fields Update EmpMstr Import", slug: "required-fields-update-empmstr-import" },
      { name: "Import ReRun Attn Process", slug: "import-rerun-attn-process" },
      { name: "Import Employee Balance", slug: "import-employee-balance" },
      { name: "Employee Master Mini Import", slug: "employee-master-mini-import" },
      { name: "OT Hours Import", slug: "ot-hours-import" },
      { name: "Month Wise Employee Salary", slug: "month-wise-employee-salary" },
      { name: "Employe salary run", slug: "employee-salary-run" },
    ],
  },
  {
    name: "Compliance",
    slug: "compliance",
    icon: "ShieldCheck",
    items: [
      { name: "Provident Fund .", slug: "provident-fund" },
      { name: "ESIC .", slug: "esic" },
      { name: "Professional Tax  .", slug: "professional-tax" },
      { name: "LWF Report", slug: "lwf-report" },
      { name: "Income Tax .", slug: "income-tax" },
      { name: "Employee Investment Declaration", slug: "employee-investment-declaration" },
      { name: "TDS Calculation Sheet", slug: "tds-calculation-sheet" },
    ],
  },
  {
    name: "Loan & Advance",
    slug: "loan-advance",
    icon: "HandCoins",
    items: [
      { name: "Loan & Advance Request", slug: "loan-advance-request" },
      { name: "Approver Grid", slug: "approver-grid" },
      { name: "Accounts View", slug: "accounts-view" },
      { name: "Employee Wise Loan & Advance View", slug: "employee-wise-loan-advance-view" },
      { name: "Detailed Report", slug: "detailed-report" },
      { name: "Loan & advance dashboard", slug: "Loan-&-Advance-Dashboard" },
    ],
  },
  {
    name: "Travel Claims",
    slug: "travel-claims",
    icon: "Plane",
    items: [
      { name: "Add Travel Expense", slug: "add-travel-expense" },
      { name: "Employee Travel Expense View", slug: "employee-travel-expense-view" },
      { name: "Team Travel Expense View", slug: "team-travel-expense-view" },
    ],
  },
  {
    name: "Employee Gatepass",
    slug: "employee-gatepass",
    icon: "DoorOpen",
    items: [
      { name: "Employee Gatepass Request", slug: "employee-gatepass-request" },
      { name: "Employee Gatepass Approval", slug: "employee-gatepass-approval" },
      { name: "Employee Gatepass Guard View", slug: "employee-gatepass-guard-view" },
      { name: "Employee Gatepass Detailed Report", slug: "employee-gatepass-detailed-report" },
      { name: "Employee Gatepass Summary Report", slug: "employee-gatepass-summary-report" },
      { name: "Employee Gatepass Dashboard", slug: "employee-gatepass-dashboard" },
      { name: "HR Listing Gatepass", slug: "hr-listing-gatepass" },
    ],
  },
  {
    name: "Employee Exit Process",
    slug: "employee-exit-process",
    icon: "LogOut",
    items: [
      { name: "Employee Self Exit", slug: "employee-self-exit" },
      { name: "HOD View", slug: "hod-view" },
      { name: "HOD Approval", slug: "hod-approval" },
      { name: "Employee Exit by HOD", slug: "employee-exit-by-hod" },
      { name: "HR View", slug: "hr-view" },
      { name: "Employee Exit by HR", slug: "employee-exit-by-hr" },
      { name: "CEO View", slug: "ceo-view" },
      {name:'CEO Approval',slug:"ceo-approval"},
      {name:'Full and Final Settlement',slug:"FullandFinal_Settlement"},  
      {name:'Employe exit tracker',slug:"EmployeeExitTracker"},   
      {name:'Exit Interview Form Quest',slug:"Exit-Interview-Form-Questions"}
    ],
  },
  {
    name: "Policy Setup",
    slug: "policy-setup",
    icon: "BookOpen",
    items: [
      { name: "Leave Policy Setup", slug: "leave-policy-setup" },
      { name: "Salary Policy Setup", slug: "salary-policy-setup" },
      { name: "Attendance Policy Setup", slug: "attendance-policy-setup" },
      { name: "Payroll Setup", slug: "payroll-setup" },
      {name:'Branch process control',slug:'branch-process-control'},
      {name:'Month master',slug:'month-master'},
      {name:'Mispunch leave master',slug:'mispunch-leave-master'},
      {name:'Default master',slug:'default-master'},
      {name:'Leave generation ',slug:'leave-generation'},
    ],
  },
  {
    name: "Daily Wages",
    slug: "daily-wages",
    icon: "Coins",
    items: [
      { name: "Employee Master Mini", slug: "employee-master-mini" },
      { name: "Add Bulk Punch", slug: "add-bulk-punch" },
      { name: "Add Bulk Date Punch", slug: "add-bulk-date-punch" },
      { name: "Employee Deduction", slug: "employee-deduction" },
      { name: "Employee Deviation View", slug: "employee-deviation-view" },
      { name: "Month Wise Employee Salary", slug: "month-wise-employee-salary" },
      { name: "Employee Salary Run", slug: "employee-salary-run" },
    ],
  },
  {
    name: "Admin",
    slug: "Admin",
    icon: "Users",
    items: [
      { name:"Company branch master", slug: "company-branch-master" },
      { name:"Mandatory fields rights", slug: "mandatory-fields-rights" },
      { name:"Query Analyzer", slug: "queryanalyzer" },
      { name:"Approval matrix", slug: "approvalrights" },
      { name:"Employee salary break rights ", slug: "employeemaster-salary-break-rights" },
      { name:"User rights", slug: "userrights" },
      { name:"Miscellaneous masters", slug: "Miscellaneous-Masters" },
      { name:"Compkey data", slug: "Compkey_Data_Configuration" },
      { name:"User excel import", slug: "userexcelimport" }, 
      { name:"Attendance status", slug: "attendancestatus" },
      { name:"Master user right", slug: "master-user-right" }, 
      { name:"Approval matrix excel", slug: "approval-matrix-excel" }, 
      { name:"My shortcuts", slug: "my-shortcuts" },   
      { name:"Terms and condition", slug: "terms_and_condition" },
      { name:"Message view", slug: "messageview"},
      { name:"Aadhaar pan logs view", slug: "aadhaar-pan-logs-view"},
      { name:"Banking api logs view", slug: "banking-api-logs-view"},
      { name:"Whatsapp rights", slug: "whatsapp-rights"},
      { name:"User rights excel import", slug: "user-rights-excel"},
      { name:"Pan aadhaar bank verification", slug: "pan-aadhaar-bank-verification"},


    ],
  },
];

// ==========================================
// ✅ FIXED TREEDATA (Purani Keys ke sath)
// ==========================================
export const treeData = [
  {
    title: "Payroll",
    key: "2", // Purani key
    children: [
      {
        title: "Masters |",
        key: "2.1", // Purani key
        children: [
          { title: "Employee Master Dashboard |", key: "2.1.10" },
          { title: "Employee Master |", key: "2.1.1" },
          { title: "Employee View |", key: "2.1.2" },
          { title: "Salary Approver Grid |", key: "2.1.9" },
          { title: "Employee Master With Basic Info |", key: "2.1.3" },
          { title: "Employee At a Glance |", key: "2.1.4" },
          { title: "Employee Salary Structure |", key: "2.1.5" },
          { title: "HR Master |", key: "2.1.7" },
          { title: "WishWell |", key: "2.1.8" },
        ],
      },
      {
        title: "Recruitment Process |",
        key: "2.2", // Purani key
        children: [
          { title: "Processflow", key: "2.2.10" },
          { title: "Create Job Opening |", key: "2.5.4" },
          { title: "Candidate Registration Form |", key: "2.2.2" },
          { title: "Resume Bank |", key: "2.5.1" },
          { title: "Shortlisted Applications |", key: "2.5.5" },
          { title: "Interview Scheduling |", key: "2.2.6" },
          { title: "Interview QRCode |", key: "2.2.7" },
          { title: "Bulk Resume Upload |", key: "2.2.8" },
          { title: "Search Resume |", key: "2.2.9" },
          { title: "Detailed Report |", key: "2.2.11" },
          { title: "Rejected Entries |", key: "2.2.12" },
          { title: "Candidate Whatsapp Link |", key: "2.2.13" },
        ],
      },
      {
        title: "OnBoarding |",
        key: "2.3", // Purani key
        children: [
          { title: "Letter Template Creator |", key: "2.3.1" },
          { title: "Print Letter |", key: "2.3.2" },
          { title: "Print Letter approver Window |", key: "2.3.13" },
          { title: "Document Management |", key: "2.3.3" },
          { title: "Document View |", key: "2.3.4" },
          { title: "Employee Asset |", key: "2.3.5" },
          { title: "Employee Asset Reports |", key: "2.3.6" },
          { title: "Import Asset |", key: "2.3.7" },
          { title: "HR Policies |", key: "2.3.8" },
          { title: "HR Policies View |", key: "2.3.9" },
          { title: "Policies Logs Report |", key: "2.3.10" },
          { title: "Confirmation Status |", key: "2.3.11" },
          { title: "Whatsapp Confirmation Report |", key: "2.3.12" },
        ],
      },
      {
        title: "HCM |",
        key: "2.4", // Purani key
        children: [
          { title: "Employee Location Transfer |", key: "2.4.1" },
          { title: "Emp Loc Transfer Approval View |", key: "2.4.15" },
          { title: "Separation Date Update |", key: "2.4.2" },
          { title: "Employee Reference Check |", key: "2.4.3" },
          { title: "Employee Reference View |", key: "2.4.4" },
          { title: "Manpower Budget Dashboard |", key: "2.4.5" },
          { title: "Manpower Budget Creation |", key: "2.4.6" },
          { title: "Employee Attrition Ratio |", key: "2.4.7" },
          { title: "Employee Vacant Position |", key: "2.4.8" },
          { title: "Employee Hierarchy View |", key: "2.4.9" },
          { title: "Employee Salary Review |", key: "2.4.10" },
          { title: "Mispunch InOut Document |", key: "2.4.13" },
          { title: "Daily HR Report |", key: "2.4.14" },
          { title: "Comp Off Run Page |", key: "2.4.16" },
          { title: "QR Scanner |", key: "2.4.17" },
          { title: "Emp Transfer Form |", key: "2.4.18" },
          { title: "Emp Transfer History |", key: "2.4.19" },
        ],
      },
      {
        title: "Attendance Punch |",
        key: "2.5", // Purani key
        children: [
          { title: "Dashboard |", key: "2.2.23" },
          { title: "Employee ID Card |", key: "2.5.20" },
          { title: "Attendance Calendar |", key: "2.2.4" },
          { title: "Add Attendance |", key: "2.5.2" },
          { title: "Attendance Punching Approval |", key: "2.5.3" },
          { title: "Mispunch Request |", key: "2.2.1" },
          { title: "Mispunch Approval Grid |", key: "2.2.5" },
          { title: "Mispunch Dashboard |", key: "2.5.6" },
          { title: "Leave Request |", key: "2.5.7" },
          { title: "Leave Approval Grid |", key: "2.5.8" },
          { title: "Shift Change Request |", key: "2.6.21" },
          { title: "All Shift View |", key: "2.6.22" },
          { title: "Shift Approval Grid |", key: "2.5.12" },
          { title: "COMP OFF Request Page |", key: "2.5.13" },
          { title: "COMP OFF Approver Grid |", key: "2.5.14" },
          { title: "Leave Cancel Request Page |", key: "2.5.15" },
          { title: "Leave Cancel Approval |", key: "2.5.16" },
          { title: "Mispunch Cancel Request Page |", key: "2.5.17" },
          { title: "Mispunch Cancel Approval |", key: "2.5.18" },
          { title: "Attendance Tracking |", key: "2.5.10" },
          { title: "Attendance Tracking 1 |", key: "2.5.11" },
          { title: "Self Attendance View |", key: "2.6.12" },
          { title: "Add Weekly Off Change |", key: "2.6.13" },
          { title: "Weekly Off View |", key: "2.6.19" },
          { title: "Weekly Off Approver Grid|", key: "2.6.20" },
          { title: "Edit Profile|", key: "2.5.21" },
          { title: "Add Bulk Punch|", key: "2.5.22" },
          { title: "Add Bulk Date Punch|", key: "2.5.23" },
          { title: "Emp Profile Doc Approver |", key: "2.5.24" },
        ],
      },
      {
        title: "ARS |",
        key: "2.6", // Purani key
        children: [
          { title: "Online Mark Attendance |", key: "2.6.1" },
          { title: "Attendance Regularization |", key: "2.6.2" },
          { title: "Reset Attn. From Machine Logs |", key: "2.6.4" },
          { title: "Attn. Calculation By Branch |", key: "2.6.5" },
          { title: "Attn. Calculation By Region |", key: "2.6.6" },
          { title: "Attn. Calculation From Excel |", key: "2.6.7" },
          { title: "Attn. Calculation With Leave |", key: "2.6.8" },
          { title: "COMP OFF HR Request Page |", key: "2.5.19" },
          { title: "Attendance Lock |", key: "2.6.9" },
          { title: "Shift Change Lock |", key: "2.6.14" },
          { title: "Attendance Detailed Report|", key: "2.8.7" },
          { title: "Attendance Summary Report |", key: "2.6.11" },
          { title: "Approve Auto Rejected Leave & Misspunch |", key: "2.6.15" },
        ],
      },
      {
        title: "Payroll |",
        key: "2.8", // Purani key
        children: [
          { title: "Salary Paid Days Deviation |", key: "2.8.18" },
          { title: "Deviation Approver Grid |", key: "2.8.21" },
          { title: "Employee Deviation View |", key: "2.8.19" },
          { title: "Employee Deviation Import |", key: "2.8.20" },
          { title: "Employee Deduction |", key: "2.8.1" },
          { title: "Employee Deduction View |", key: "2.8.2" },
          { title: "Remove Wrong Deduction |", key: "2.8.17" },
          { title: "Salary Disbursement |", key: "2.8.3" },
          { title: "Salary Calculation (By Excel) |", key: "2.8.4" },
          { title: "Salary Calculation (All Locations) |", key: "2.8.5" },
          { title: "Salary Calculation (Selected Region) |", key: "2.8.6" },
          { title: "Salary Payslip |", key: "2.6.10" },
          { title: "Salary Bank Transfer Sheet |", key: "2.8.9" },
          { title: "Salary Lock |", key: "2.8.10" },
          { title: "PF Structure |", key: "2.8.11" },
          { title: "Self Salary Slip |", key: "2.8.12" },
          { title: "Release Note |", key: "2.8.13" },
          { title: "GLB Salary Calculation (All Locations) |", key: "2.8.14" },
        ],
      },
      {
        title: "Reports |",
        key: "2.16", // Purani key
        children: [
          { title: "Attendance Reports |", key: "2.16.1" },
          { title: "Salary Reports |", key: "2.16.6" },
          { title: "Leave Report |", key: "2.16.25" },
          { title: "Leave Balance Report |", key: "2.16.9" },
          { title: "Salary Structure Report |", key: "2.16.10" },
          { title: "Employee Rejection Report |", key: "2.16.11" },
          { title: "Manual Attendance Report |", key: "2.16.12" },
          { title: "Attendance Performance Register |", key: "2.5.9" },
          { title: "Monthly Salary Register |", key: "2.16.14" },
          { title: "Detail EmployeeMaster Report |", key: "2.16.13" },
          { title: "Management Report |", key: "2.16.15" },
          { title: "Department Wise Report |", key: "2.16.16" },
          { title: "Employee Month Report |", key: "4.6.1" },
          { title: "Retail PerFormance Report |", key: "2.16.17" },
          { title: "Monthwise Retail Performance Report |", key: "2.16.21" },
          { title: "PerFormance Report |", key: "2.16.18" },
          { title: "Attendance Without Salary Report |", key: "2.16.19" },
          { title: "Shift History Report |", key: "2.16.20" },
          { title: "Incentive Paid Outside Salary Report |", key: "2.16.22" },
          { title: "Evaluater Report |", key: "2.16.23" },
          { title: "Retail Evaluater Report |", key: "2.16.24" },
          { title: "Leave Misspunch Report |", key: "2.16.26" },
          { title: "Biometric Machine Data Export |", key: "2.16.28" },
          { title: "Full & Final Salary Payslip |", key: "2.16.29" },
          { title: "Dev Status Report |", key: "2.16.30" },
          { title: "Summary Report |", key: "2.16.31" },
          { title: "Employee Continuous Absent Report |", key: "2.16.32" },
          { title: "Employee IN/OUT Report |", key: "2.16.34" },
          { title: "Left Employee Analysis Report |", key: "2.16.33" },
          { title: "Employee Joining Report |", key: "2.16.36" },
          { title: "Employee Balance Report |", key: "2.16.35" },
          { title: "Employee Journey History |", key: "2.16.37" },
          { title: "Monthly Salary Register View |", key: "2.16.38" },
          { title: "Face Machine Punch Report |", key: "2.16.39" },
          { title: "Employee Face Register Report |", key: "2.16.40" },
          { title: "Trip Report |", key: "2.16.41" },
          { title: "Mispuch Report With Picture |", key: "2.16.42" },
          { title: "Location wise missPuch |", key: "2.16.43" },
          { title: "User Activity History Report |", key: "2.16.44" },
          { title: "Emp Profile Doc View |", key: "2.16.45" },
        ],
      },
      {
        title: "Excel Import |",
        key: "2.7", // Purani key
        children: [
          { title: "Salary Structure Import |", key: "2.7.2" },
          { title: "Employee Shift Import |", key: "2.7.3" },
          { title: "Bulk Roaster Creation |", key: "2.7.4" },
          { title: "Salary Attendance Data From Excel Import |", key: "2.7.5" },
          { title: "Import Salary Sheet |", key: "2.7.6" },
          { title: "Employee Deductions Import |", key: "2.7.7" },
          { title: "Employee Incentive Import |", key: "2.7.8" },
          { title: "Leave Balance Import |", key: "2.7.10" },
          { title: "Incentive Paid Outside Salary Import |", key: "2.7.11" },
          { title: "Required Fields Update EmpMstr Import |", key: "2.7.9" },
          { title: "Import ReRun Attn Process |", key: "2.7.12" },
          { title: "Import Employee Balance |", key: "2.7.13" },
          { title: "Employee Master Mini Import |", key: "2.7.14" },
          { title: "OT Hours Import |", key: "2.7.15" },
          { title: "Month Wise Employee Salary |", key: "2.7.16" },
          { title: "Employee Salary Run |", key: "2.7.17" },
          { title: "Employee Master Data Import |", key: "2.7.19" },
        ],
      },
      {
        title: "Compliance |",
        key: "2.9", // Purani key
        children: [
          { title: "Provident Fund . |", key: "2.9.1" },
          { title: "ESIC .|", key: "2.9.2" },
          { title: "Professional Tax .|", key: "2.9.3" },
          { title: "LWF Report |", key: "2.9.8" },
          { title: "Income Tax . |", key: "2.9.4" },
          { title: "Employee Investment Declaration |", key: "2.9.5" },
          { title: "TDS Calculation Sheet |", key: "2.12.1" },
        ],
      },
      {
        title: "Loan & Advance |",
        key: "2.15", // Purani key
        children: [
          { title: "Loan & Advance Request |", key: "2.15.1" },
          { title: "Approver Grid |", key: "2.15.2" },
          { title: "Accounts View |", key: "2.15.5" },
          { title: "Employee Wise Loan & Advance View |", key: "2.15.6" },
          { title: "Detailed Report |", key: "2.15.7" },
          { title: "Loan & Advance Dashboard |", key: "2.15.8" },
        ],
      },
      {
        title: "Travel Claims |",
        key: "2.14", // Purani key
        children: [
          { title: "Add Travel Expense |", key: "2.14.1" },
          { title: "Employee Travel Expense View |", key: "2.14.2" },
          { title: "Team Travel Expense View |", key: "2.14.3" },
        ],
      },
      {
        title: "Employee Gatepass |",
        key: "2.12", // Purani key
        children: [
          { title: "Employee Gatepass Request |", key: "2.9.6" },
          { title: "Employee Gatepass Approval |", key: "2.12.2" },
          { title: "Employee Gatepass Guard View |", key: "2.12.3" },
          { title: "Employee Gatepass Detailed Report |", key: "2.12.4" },
          { title: "Employee Gatepass Summary Report |", key: "2.12.7" },
          { title: "Employee Gatepass Dashboard |", key: "2.12.5" },
          { title: "HR Listing Gatepass |", key: "2.12.6" },
        ],
      },
      {
        title: "Employee Exit Process |",
        key: "2.13", // Purani key
        children: [
          { title: "Employee Self Exit |", key: "2.13.1" },
          { title: "HOD View |", key: "2.13.2" },
          { title: "HOD Approval | ", key: "2.13.3" },
          { title: "Employee Exit by HOD | ", key: "2.13.4" },
          { title: "HR View |", key: "2.13.5" },
          { title: "Employee Exit by HR |", key: "2.13.6" },
          { title: "CEO View |", key: "2.13.7" },
          { title: "CEO Approval |", key: "2.13.9" },
          { title: "Full and Final settlement |", key: "2.13.8" },
          { title: "Employee Exit Tracker |", key: "2.13.10" },
          { title: "Exit Interview Form Questions |", key: "2.13.11" },
        ],
      },
      {
        title: "HR Setup |",
        key: "2.17", // Purani key
        children: [
          { title: "Leave Policy Setup |", key: "2.17.1" },
          { title: "Salary Policy Setup |", key: "2.17.2" },
          { title: "Attendance Policy Setup |", key: "2.17.3" },
          { title: "Payroll Setup |", key: "2.17.4" },
          { title: "Branch Process Control |", key: "2.17.5" },
          { title: "Month Master |", key: "2.17.6" },
          { title: "Mispunch Leave Master |", key: "2.17.7" },
          { title: "Default Master |", key: "2.17.8" },
          { title: "Employee Master Data Import |", key: "2.17.9" },
          { title: "Leave Generation Page |", key: "2.17.10" },
        ],
      },
      {
        title: " Daily Wages |",
        key: "2.18", // Purani key
        children: [
          { title: "Employee Master Mini", key: "2.18.1" },
          { title: "Add Bulk Punch |", key: "2.18.2" },
          { title: "Add Bulk Date Punch |", key: "2.18.3" },
          { title: "Employee Deduction |", key: "2.18.4" },
          { title: "Employee Deducation View |", key: "2.18.5" },
          { title: "Month Wise Employee Salary |", key: "2.18.6" },
          { title: "Employee Salary Run |", key: "2.18.7" },
        ],
      },
    ],
  },
];


// ==========================================
// ✅ USER WISE TREE DATA (UbR)
// ==========================================
export const UbR = [
  {
    title: "Employee Master",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Account" />
      </div>
    ),
    url: "#",
    key: "1",
    children: [
      {
        title: "Main",
        key: "1.1",
        url: "",
        children: [
          { title: "View", key: "1.1.1", url: "" },
          { title: "Save", key: "1.1.2", url: "" },
          { title: "Update", key: "1.1.3", url: "" },
          { title: "Basic Info", key: "1.1.4", url: "" },
          { title: "Personal Info", key: "1.1.5", url: "" },
          { title: "Salary Details", key: "1.1.12", url: "" },
          { title: "Education/Skills", key: "1.1.6", url: "" },
          { title: "Seperation", key: "1.1.7", url: "" },
          { title: "Others", key: "1.1.8", url: "" },
          { title: "Emp.Access", key: "1.1.9", url: "" },
          { title: "Doc Upload", key: "1.1.10", url: "" },
          { title: "Work Details", key: "1.1.11", url: "" },
          { title: "Change Salary Details", key: "1.1.13", url: "" },
          { title: "Edit Aadhaar & Pan", key: "1.1.14", url: "" },
          { title: "Salary Breakup", key: "1.1.15", url: "" },
          { title: "Employee Change History", key: "1.1.16", url: "" },
          { title: "Salary & Bank Change History", key: "1.1.17", url: "" },
        ],
      },
      {
        title: "Asset Master",
        key: "1.2",
        url: "/account",
        children: [
          { title: "View", key: "1.2.1", url: "" },
          { title: "Save", key: "1.2.2", url: "" },
          { title: "Update", key: "1.2.3", url: "" },
        ],
      },
    ],
  },
  {
    title: "Employee Asset",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Account" />
      </div>
    ),
    url: "#",
    key: "10",
    children: [
      {
        title: "Employee Asset",
        key: "10.1",
        url: "",
        children: [
          { title: "Save", key: "10.1.1", url: "" },
          { title: "Update", key: "10.1.2", url: "" },
          { title: "Add", key: "10.1.3", url: "" },
          { title: "Remove", key: "10.1.4", url: "" },
        ],
      },
    ],
  },
  {
    title: "TV COST SHEET",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="TVCostSheet" />
      </div>
    ),
    url: "#",
    key: "2",
    children: [
      {
        title: "DMS",
        key: "2.1",
        url: "",
        children: [{ title: "DMS Data Fetch in Manual Entry", key: "2.1.1", url: "" }],
      },
      {
        title: "Manual",
        key: "2.2",
        url: "",
        children: [
          { title: "Cancel Purchase Bill", key: "2.2.5", url: "" },
          { title: "Cancel Sale Bill", key: "2.2.1", url: "" },
          { title: "EW & FSC Amount", key: "2.2.3", url: "" },
          { title: "Post", key: "2.2.4", url: "" },
          { title: "Purchase Financial Posting", key: "2.2.6", url: "" },
          { title: "Purchase Financial Cancel", key: "2.2.7", url: "" },
          { title: "Sale Financial Posting", key: "2.2.8", url: "" },
          { title: "Sale Financial Cancel", key: "2.2.9", url: "" },
        ],
      },
    ],
  },
  {
    title: "Bodyshop Claim",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="BodyShopClaim" />
      </div>
    ),
    url: "#",
    key: "3",
    children: [
      {
        title: "Entry",
        key: "3.1",
        url: "",
        children: [
          { title: "Claim Coordinator", key: "3.1.3", url: "" },
          { title: "Gatepass Print", key: "3.1.1", url: "" },
          { title: "Verify Claim by Accounts Head", key: "3.1.2", url: "" },
          { title: "Only Gatepass", key: "3.1.4", url: "" },
        ],
      },
    ],
  },
  {
    title: "New Car Delivery Tracker(Docket)",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="BodyShopClaim" />
      </div>
    ),
    url: "#",
    key: "4",
    children: [
      {
        title: "Entry",
        key: "4.1",
        url: "",
        children: [
          { title: "DSE Section", key: "4.1.1", url: "" },
          { title: "EDP Section", key: "4.1.2", url: "" },
          { title: "Old Car Exchange", key: "4.1.3", url: "" },
          { title: "Car Insurance", key: "4.1.4", url: "" },
          { title: "MGA Manager", key: "4.1.5", url: "" },
          { title: "Car Finanace", key: "4.1.6", url: "" },
          { title: "Accounts Section", key: "4.1.7", url: "" },
          { title: "RTO SECTION", key: "4.1.8", url: "" },
          { title: "Quality Manager", key: "4.1.9", url: "" },
          { title: "DELETE ENTRY", key: "4.1.10", url: "" },
        ],
      },
      {
        title: "Verification",
        key: "4.2",
        url: "",
        children: [{ title: "Docket Verifier", key: "4.2.1", url: "" }],
      },
    ],
  },
  {
    title: "Fuel Management",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="BodyShopClaim" />
      </div>
    ),
    url: "#",
    key: "5", 
    children: [
      {
        title: "Re-Print Slip",
        key: "5.1",
        url: "",
        children: [{ title: "OTP Reciever", key: "5.1.1", url: "" }],
      },
    ],
  },
  {
    title: "Part Order",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="BodyShopClaim" />
      </div>
    ),
    url: "#",
    key: "6",
    children: [
      {
        title: "USer Right",
        key: "6.1",
        url: "",
        children: [
          { title: "Maker", key: "6.1.1", url: "" },
          { title: "Manager", key: "6.1.2", url: "" },
        ],
      },
    ],
  },
  {
    title: "Discount",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="BodyShopClaim" />
      </div>
    ),
    url: "#",
    key: "7",
    children: [
      {
        title: "Maruti Offers",
        key: "7.1",
        url: "",
        children: [{ title: "Allow To Make Changes", key: "7.1.1", url: "" }],
      },
      {
        title: "Update Approval",
        key: "7.2",
        url: "",
        children: [
          { title: "Update Approval", key: "7.2.1", url: "" },
          { title: "Admin Update Approval", key: "7.2.2", url: "" },
        ],
      },
    ],
  },
  {
    title: "Customer Deal Sheet",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Finance" />
      </div>
    ),
    url: "#",
    key: "18",
    children: [
      {
        title: "Actual Booking Buttons",
        key: "18.1",
        url: "",
        children: [
          { title: "Booking Deal Sheet", key: "18.1.9", url: "" },
          { title: "Allotment", key: "18.1.1", url: "" },
          { title: "Booking Cancellation", key: "18.1.2", url: "" },
          { title: "Booking Refund", key: "18.1.3", url: "" },
          { title: "Invoice", key: "18.1.4", url: "" },
          { title: "De-Allot", key: "18.1.5", url: "" },
          { title: "Reverse", key: "18.1.6", url: "" },
          { title: "Add Financial Post", key: "18.1.7", url: "" },
          { title: "Cancel Financial Post", key: "18.1.8", url: "" },
          { title: "Update Basic Info", key: "18.1.10", url: "" },
          { title: "Invoice Cancellation", key: "18.1.11", url: "" },
          { title: "Delivery", key: "18.1.12", url: "" },
          { title: "Mask Mobile & Ledger Balance", key: "18.1.13", url: "" },
          { title: "Edit Mobile", key: "18.1.14", url: "" },
          { title: "Create Receipt", key: "18.1.15", url: "" },
        ],
      },
    ],
  },
  {
    title: "Stock Management",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="BodyShopClaim" />
      </div>
    ),
    url: "#",
    key: "8",
    children: [
      {
        title: "Live Stock View",
        key: "8.1",
        url: "",
        children: [
          { title: "Allow To  Change Physical Location", key: "8.1.1", url: "" },
          { title: "Allow To  Allot/DeAllot Chassis", key: "8.1.2", url: "" },
          { title: "Allow To View Stock As Per Sale", key: "8.1.3", url: "" },
        ],
      },
    ],
  },
  {
    title: "Demo Car Gatepass",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="DemoCarGatepass" />
      </div>
    ),
    url: "#",
    key: "11",
    children: [
      {
        title: "DemoCar DashBoard",
        key: "11.1",
        url: "",
        children: [{ title: "Upload Images", key: "11.1.1", url: "" }],
      },
    ],
  },
  {
    title: "Payroll",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Masters" />
      </div>
    ),
    url: "/payroll",
    key: "12",
    children: [
      {
        title: "REPORTS",
        key: "12.1",
        url: "",
        children: [
          { title: "Single Line Attendance Report", key: "12.1.1", url: "" },
          { title: "Single Line Attendance Report(PDF)", key: "12.1.19", url: "" },
          { title: "Multi Line Attendance Report", key: "12.1.2", url: "" },
          { title: "Multi Line Attendance Report(PDF)", key: "12.1.20", url: "" },
          { title: "Over Time Report", key: "12.1.3", url: "" },
          { title: "GatePass Report", key: "12.1.4", url: "" },
          { title: "Mobile Attdence Report", key: "12.1.5", url: "" },
          { title: "Salary Reports", key: "12.1.6", url: "" },
          { title: "Salary Report With All status", key: "12.1.7", url: "" },
          { title: "Daily Machine Punching Report", key: "12.1.8", url: "" },
          { title: "ATTN ConsolidDate Report Report", key: "12.1.9", url: "" },
          { title: "Multi Line Attn wtout InOutTime Report", key: "12.1.10", url: "" },
          { title: "Daily Attendance Status Report", key: "12.1.11", url: "" },
          { title: "Comp Off Balance Report", key: "12.1.12", url: "" },
          { title: "Leave Transaction Details Report", key: "12.1.13", url: "" },
          { title: "Outdoor Transaction Report", key: "12.1.14", url: "" },
          { title: "Daily OverTime Report", key: "12.1.15", url: "" },
          { title: "OLD Salary Report", key: "12.1.16", url: "" },
          { title: "Back Date Mispunch Allow", key: "12.1.17", url: "" },
          { title: "YTD Salary Report", key: "12.1.18", url: "" },
          { title: "Salary Report PDF", key: "12.1.21", url: "" },
          { title: "Salary Report With All status PDF", key: "12.1.22", url: "" },
          { title: "OLD Salary Report PDF", key: "12.1.23", url: "" },
          { title: "Pay Register Grand Summary PDF", key: "12.1.24", url: "" },
          { title: "Salary Register for the month PDF", key: "12.1.25", url: "" },
          { title: "Missing Punch Report", key: "12.1.26", url: "" },
        ],
      },
      {
        title: "Comp Off HR Request And Leave generate",
        key: "12.2",
        url: "",
        children: [{ title: "Leave generate", key: "12.2.1", url: "" }],
      },
    ],
  },
  {
    title: "Lead Management",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="General" />
      </div>
    ),
    url: "/preSales",
    key: "13",
    children: [
      {
        title: "All Tab",
        key: "13.1",
        url: "",
        children: [
          { title: "General Tab Button Right", key: "13.1.1", url: "" },
          { title: "Follwup Tab", key: "13.1.2", url: "" },
          { title: "Booking Tab", key: "13.1.3", url: "" },
          { title: "Allotment Tab", key: "13.1.4", url: "" },
          { title: "Cost&Offer Tab", key: "13.1.5", url: "" },
          { title: "Lost Sale/Cancellation Tab", key: "13.1.6", url: "" },
          { title: "Invoice Tab", key: "13.1.7", url: "" },
          { title: "Invoice Cancellation", key: "13.1.8", url: "" },
          { title: "Financial Costing Tab", key: "13.1.9", url: "" },
          { title: "Exchange Vehicle", key: "13.1.10", url: "" },
          { title: "Finance", key: "13.1.11", url: "" },
        ],
      },
      {
        title: "Pan And Aadhar Rights",
        key: "13.2",
        url: "",
        children: [
          { title: "Pan Number Rights", key: "13.2.1", url: "" },
          { title: "Aadhar Number Rights", key: "13.2.2", url: "" },
          { title: "Mobile Number Rights", key: "13.2.3", url: "" },
          { title: "Create Ledger", key: "13.2.4", url: "" },
        ],
      },
      {
        title: "View Rights",
        key: "13.3",
        url: "",
        children: [{ title: "Manager View Rights", key: "13.3.1", url: "" }],
      },
      {
        title: "Edit Invoice Rights",
        key: "13.4",
        url: "",
        children: [
          { title: "Edit Delivery Challan Rights", key: "13.4.1", url: "" },
          { title: "Edit Invoice Copy Rights", key: "13.4.2", url: "" },
        ],
      },
      {
        title: "Cost & Offer Deal Unfreeze",
        key: "13.5",
        url: "",
        children: [{ title: "Deal Unfreeze Rights", key: "13.5.1", url: "" }],
      },
      {
        title: "Allotment Ageing View",
        key: "13.6",
        url: "",
        children: [{ title: "De-Allot Button Rights", key: "13.6.1", url: "" }],
      },
      {
        title: "Lead Name Change and Lead Number Transfer",
        key: "13.7",
        url: "",
        children: [
          { title: "Name Transfer Button Rights", key: "13.7.1", url: "" },
          { title: "Lead No & Booking Recipt Transfer Button Rights", key: "13.7.2", url: "" },
        ],
      },
      {
        title: "Lead Transfer",
        key: "13.8",
        url: "",
        children: [{ title: "Lead Owner Transfer Rights", key: "13.8.1", url: "" }],
      },
      {
        title: "Lead Financial Posting",
        key: "13.9",
        url: "",
        children: [
          { title: "Post", key: "13.9.1", url: "" },
          { title: "Cancel", key: "13.9.2", url: "" },
        ],
      },
      {
        title: "Receipt",
        key: "13.10",
        url: "",
        children: [{ title: "Create Receipt", key: "13.10.1", url: "" }],
      },
      {
        title: "Lead Page Buttons",
        key: "13.11",
        url: "",
        children: [{ title: "Print", key: "13.11.1", url: "" }],
      },
      {
        title: "Receipt View",
        key: "13.12",
        url: "",
        children: [{ title: "Receipt View", key: "13.12.1", url: "" }],
      },
    ],
  },
  {
    title: "Inventory Management",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Inventory Management" />
      </div>
    ),
    url: "#",
    key: "15",
    children: [
      {
        title: "Rights",
        key: "15.1",
        url: "",
        children: [
          { title: "Posting Ledger rights", key: "15.1.7", url: "", children: [] },
          { title: "HSN/SAC rights", key: "15.1.1", url: "", children: [] },
          { title: "CGST % rights", key: "15.1.2", url: "", children: [] },
          { title: "SGST % rights", key: "15.1.3", url: "", children: [] },
          { title: "IGST % rights", key: "15.1.4", url: "", children: [] },
          { title: "CESS % rights", key: "15.1.5", url: "", children: [] },
          { title: "Unit Rate rights", key: "15.1.6", url: "", children: [] },
          { title: "Delete Item rights", key: "15.1.8", url: "", children: [] },
        ],
      },
      {
        title: "Ledger Master",
        key: "15.2",
        url: "",
        children: [{ title: "Ledger Master Creation", key: "15.2.1", url: "", children: [] }],
      },
    ],
  },
  {
    title: "Finance Payout",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Finance" />
      </div>
    ),
    url: "#",
    key: "16",
    children: [
      {
        title: "AllInvoice View",
        key: "16.1",
        url: "",
        children: [{ title: "Confirmed by A/C", key: "16.1.1", url: "" }],
      },
      {
        title: "All Invoices ( Opt. for Convert Fin. Type )",
        key: "16.2",
        url: "",
        children: [{ title: "Convert Cases", key: "16.2.1", url: "" }],
      },
    ],
  },
  {
    title: "Recruitment Process",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Finance" />
      </div>
    ),
    url: "#",
    key: "17",
    children: [
      {
        title: "Interview Process",
        key: "17.1",
        url: "",
        children: [
          { title: "Create Employee Master", key: "17.1.1", url: "" },
          { title: "Remove from Employee Master", key: "17.1.2", url: "" },
        ],
      },
    ],
  },
  {
    title: "HR Setu",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Finance" />
      </div>
    ),
    url: "#",
    key: "19",
    children: [
      {
        title: "HR Setu",
        key: "19.1",
        url: "",
        children: [{ title: "Emp_Wise_Cost", key: "19.1.1", url: "" }],
      },
    ],
  },
  {
    title: "Master Rights",
    icon: <></>,
    url: "#",
    key: "9",
    children: list.map((item, index) => ({
      title: item.name,
      key: `9.1.${item?.id}`,
      url: "",
    })),
  },
  {
    title: "Expense Management Rights",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Finance" />
      </div>
    ),
    url: "#",
    key: "20",
    children: [
      {
        title: "Expense",
        key: "20.1",
        url: "",
        children: [{ title: "Expense Request All", key: "20.1.1", url: "" }],
      },
    ],
  },
  {
    title: "PMS",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Finance" />
      </div>
    ),
    url: "#",
    key: "21",
    children: [
      {
        title: "PMS",
        key: "21.1",
        url: "",
        children: [
          { title: "Manager View ", key: "21.1.1", url: "" },
          { title: "Task Monitor By HR", key: "21.1.2", url: "" },
        ],
      },
      {
        title: "HR Story Post",
        key: "21.2",
        url: "",
        children: [
          { title: "New Entry", key: "21.2.1", url: "" },
          { title: "View Records", key: "21.2.2", url: "" },
          { title: "Penalties", key: "21.2.3", url: "" },
          { title: "Digital Team", key: "21.2.4", url: "" },
          { title: "HR Work Monitor", key: "21.2.5", url: "" },
          { title: "KRA Not Update By HOD's", key: "21.2.6", url: "" },
        ],
      },
    ],
  },
  {
    title: "Meta",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Meta" />
      </div>
    ),
    url: "#",
    key: "22",
    children: [
      {
        title: "Meta",
        key: "22.1",
        url: "",
        children: [
          { title: "Assignment Right", key: "22.1.1", url: "" },
          { title: "Manager Right", key: "22.1.2", url: "" },
        ],
      },
    ],
  },
  {
    title: "Receipts",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountBalance size={34} className="" title="Receipts" />
      </div>
    ),
    url: "#",
    key: "23",
    children: [
      {
        title: "Receipt Entry",
        key: "23.1",
        url: "",
        children: [{ title: "Cancel Receipt", key: "23.1.1", url: "" }],
      },
    ],
  },
  {
    title: "Vendor Master",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:duration-300 hover:ease-linear">
        <MdAccountCircle size={34} className="" title="Vendor Master" />
      </div>
    ),
    url: "#",
    key: "24",
    children: [
      {
        title: "Vendor Registration",
        key: "24.1",
        url: "",
        children: [
          { title: "Custom Terms & Conditions", key: "24.1.1", url: "" },
          { title: "Fill Details Myself (Add Vendor)", key: "24.1.2", url: "" },
          { title: "Open With Vendor View (Form Link)", key: "24.1.3", url: "" },
        ],
      },
    ],
  },
];