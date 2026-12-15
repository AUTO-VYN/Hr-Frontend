// constant/MasterList.ts

export type MiscMasterField = {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "select" | "textarea" | "multi-select";
  required?: boolean;
  max?: number;
  optionsKey?: string;
  options?: { label: string; value: string }[];
  rows?: number;
  disabledOnEdit?: boolean;
  copyNameToAbbrOnTab?: boolean;
  lookupEmployeeOnTab?: boolean;
  showWhen?: { key: string; value: string };
  isMulti?: boolean;
  isSelectAll?: boolean;
};

export type MiscMasterType = {
  id: number;
  name: string;
  fields?: MiscMasterField[];
  deactivate?: boolean;
};

export const list: MiscMasterType[] = [
  { id: 31, name: "Product Group Master" },
  {
    id: 85,
    name: "Branch Master",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Location Name", required: true, max: 75, copyNameToAbbrOnTab: true },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
      { key: "Misc_HOD", label: "Select Location", type: "select", optionsKey: "branchLocations" },
      { key: "Server_Id", label: "Select Region", type: "select", optionsKey: "regions" },
    ],
  },
  { id: 320, name: "Employee Exp Master" },
  { id: 71, name: "Godown Master" },
  { id: 88, name: "Country Master" },
  { id: 3, name: "State Master" },
  { id: 2, name: "District Master" },
  { id: 1, name: "Tehsil Master" },
  { id: 91, name: "Region Master" },
  { id: 11, name: "Department Master" },
  { id: 17, name: "Enquiry Source Master" },
  { id: 18, name: "Payment Mode Master" },
  { id: 19, name: "Cancel Reason Master" },
  {
    id: 32,
    name: "Mechanic Master",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75 },
      { key: "Misc_Abbr", label: "Location", type: "select", optionsKey: "branchLocations" },
      { key: "Misc_HOD", label: "Category", type: "select", optionsKey: "mechanicCategories" },
    ],
  },
  { id: 404, name: "Cost Center Master" },
  { id: 401, name: "Tyre Pattern Master" },
  { id: 51, name: "Tyre Master" },
  { id: 54, name: "Tyre Category Master" },
  { id: 55, name: "Sub Category Master" },
  { id: 56, name: "Tyre Type Master" },
  { id: 39, name: "Instrument Master" },
  { id: 58, name: "Chapter Type Master" },
  { id: 59, name: "Bank Name Master" },
  { id: 60, name: "Customer Segment Master" },
  { id: 61, name: "Customer Category Master" },
  { id: 73, name: "Tariff class Master" },
  { id: 72, name: "UOM Master" },
  { id: 622, name: "Offer Type Master" },
  { id: 6, name: "Order Type Master" },
  { id: 74, name: "Bill Currency Master" },
  { id: 75, name: "Payment Mode Master" },
  {
    id: 610,
    name: "Deduction Master",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75 },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
      { key: "Misc_Add1", label: "Monthly Salary Register Mapping", max: 70 },
    ],
  },
  {
    id: 619,
    name: "Group Head Master",
    fields: [
      { key: "Misc_Name", label: "EMPCODE", required: true, max: 75, lookupEmployeeOnTab: true },
      { key: "Misc_Abbr", label: "Employee Name", max: 50 },
    ],
  },
  {
    id: 620,
    name: "Team Leader",
    fields: [
      { key: "Misc_Dtl1", label: "Group Head", type: "select", optionsKey: "groupHeads" },
      { key: "Misc_Name", label: "EMPCODE", required: true, max: 75, lookupEmployeeOnTab: true },
      { key: "Misc_Abbr", label: "Employee Name", max: 50 },
      { key: "Birth_Date", label: "Team Shifting Date", type: "date" },
    ],
  },
  {
    id: 623,
    name: "PURCHASE PAYOUT",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75 },
      { key: "Misc_Add1", label: "From % (Lower Limit >=)", max: 70 },
      { key: "Misc_Add2", label: "Month", type: "select", optionsKey: "months" },
      { key: "Misc_Dtl1", label: "Year", max: 50 },
    ],
  },
  { id: 625, name: "CATEGORY" },
  { id: 626, name: "CLUSTER" },
  { id: 627, name: "CHANNEL" },
  { id: 628, name: "COSTCENTRE" },
  {
    id: 629,
    name: "Doc Management",
    deactivate: true,
    fields: [
      { key: "Misc_HOD", label: "Doc Type", type: "select", optionsKey: "documentTypes" },
      { key: "Misc_Name", label: "Name", required: true, max: 75 },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
      { key: "Misc_Add1", label: "Table", max: 70 },
      { key: "Misc_Add2", label: "Primary Key", max: 70 },
      { key: "Misc_Add3", label: "Where Command Field", max: 70 },
      { key: "Misc_Dtl1", label: "Field Name", max: 50 },
    ],
  },
  { id: 9, name: "Insurance Company Master" },
  { id: 630, name: "Bank Department Master" },
  {
    id: 631,
    name: "Physical Location Master",
    fields: [
      { key: "Misc_HOD", label: "Branch", type: "select", optionsKey: "locations" },
      { key: "Misc_Name", label: "Name", required: true, max: 75 },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
    ],
  },
  { id: 633, name: "Employee Assestment And Rating" },
  { id: 634, name: "Apraisal Cycle" },
  { id: 635, name: "bank payment type" },
  {
    id: 636,
    name: "bank Subpayment",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75 },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
      { key: "Misc_HOD", label: "Payment Type", type: "select", optionsKey: "subpayments" },
    ],
  },
  { id: 637, name: "RTO Type" },
  { id: 638, name: "Insu Type" },
  { id: 639, name: "EW Type" },
  { id: 640, name: "Registration Purpose" },
  { id: 641, name: "Vehicle Type" },
  { id: 642, name: "permit Category" },
  { id: 643, name: "RTO Office List" },
  { id: 644, name: "Permit Type" },
  { id: 645, name: "Vehicle Class" },
  { id: 646, name: "Vehicle Category" },
  {
    id: 647,
    name: "Document Mapping",
    deactivate: true,
    fields: [
      { key: "Misc_HOD", label: "Module Code", type: "select", optionsKey: "modules", disabledOnEdit: true },
      { key: "Misc_Name", label: "Doc Name", required: true, max: 75 },
      { key: "Misc_Dtl1", label: "Sequence Number", type: "select", optionsKey: "sequenceNumbers" },
      { key: "Misc_Dtl2", label: "Is Mandatory", type: "select", optionsKey: "mandatory" },
      { key: "Misc_Dtl3", label: "Requestor", type: "select", optionsKey: "mandatory" },
      { key: "MISC_NUM2", label: "Approver1", type: "select", optionsKey: "mandatory" },
      { key: "Tally_Vch", label: "Approver2", type: "select", optionsKey: "mandatory" },
      { key: "SPL_REM", label: "Approver3", type: "select", optionsKey: "mandatory" },
    ],
  },
  {
    id: 648,
    name: "Enquiry Lost/Cancellation Reason",
    deactivate: true,
    fields: [
      { key: "Misc_HOD", label: "Reason", type: "select", optionsKey: "reasonTypes" },
      { key: "Misc_Name", label: "Name", required: true, max: 75 },
    ],
  },
  {
    id: 649,
    name: "Price Add-On Master",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75 },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
      { key: "Misc_Dtl1", label: "Amount Add-On Type", type: "select", optionsKey: "amountAddOnTypes" },
      { key: "Misc_Dtl2", label: "Is Mandatory", type: "select", optionsKey: "mandatory" },
      { key: "Misc_HOD", label: "Posting Link", type: "select", optionsKey: "postingLinks" },
    ],
  },
  {
    id: 650,
    name: "Price Sub Add-On Master",
    deactivate: true,
    fields: [
      { key: "Misc_HOD", label: "Select Add-On", type: "select", optionsKey: "addOns", disabledOnEdit: true },
      { key: "Misc_Name", label: "Name", required: true, max: 75, copyNameToAbbrOnTab: true },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
    ],
  },
  {
    id: 651,
    name: "Customer Document",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75, copyNameToAbbrOnTab: true },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
      { key: "SPL_REM", label: "Add A Message", type: "textarea" },
      { key: "Misc_Add1", label: "Select type", type: "select", optionsKey: "attachmentLinkTypes" },
    ],
  },
  { id: 652, name: "Enquiry Activity" },
  { id: 653, name: "IT ASSETS" },
  { id: 655, name: "In Emp-EXL-Import" },
  {
    id: 656,
    name: "EMP Dropdown Configuration Fields",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "EmpMst Fields Name", type: "select", optionsKey: "employeeFieldNames", required: true, disabledOnEdit: true },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
      { key: "Misc_HOD", label: "MISC TYPE OF DROPDOWN", type: "number" },
    ],
  },
  { id: 654, name: "PF PERCENTAGE" },
  { id: 68, name: "Employee Department" },
  { id: 81, name: "Employee Section" },
  { id: 657, name: "Marital Status" },
  { id: 658, name: "Relation" },
  { id: 95, name: "Employee Designation" },
  {
    id: 660,
    name: "RTO INSURANCE MASTER",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75, copyNameToAbbrOnTab: true },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
      { key: "Misc_HOD", label: "Linking With Insurance Master", type: "text" },
    ],
  },
  { id: 661, name: "Evaluation Criteria Master" },
  { id: 662, name: "Emp Punch Type Master" },
  { id: 663, name: "Discount Master" },
  {
    id: 664,
    name: "Customer Deal Sheet Master",
    deactivate: true,
    fields: [
      { key: "Misc_Abbr", label: "Abbreviation Name", type: "select", optionsKey: "availableDealColumns" },
      { key: "Misc_Name", label: "Column Name", required: true, max: 75 },
      { key: "Misc_Dtl1", label: "Sequence Number", type: "select", optionsKey: "sequenceNumbers" },
    ],
  },
  {
    id: 665,
    name: "Expense Templates",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75, copyNameToAbbrOnTab: true },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
      { key: "SPL_REM", label: "Can Delete/Edit?", type: "select", optionsKey: "deleteEdit" },
    ],
  },
  { id: 666, name: "EMP Notice Period Master" },
  { id: 667, name: "EMP Sepration Mode Master" },
  { id: 668, name: "EMP Exit Interview Done Master" },
  { id: 669, name: "EMP Resigned Status Master" },
  { id: 670, name: "EMP Sepration Categaory Master" },
  { id: 671, name: "Expense Department" },
  { id: 8, name: "EMP Bank/Finance Master" },
  { id: 672, name: "EMP Grade Master" },
  { id: 673, name: "Manual Gatepass Delay Reason Master" },
  { id: 674, name: "Employee Range Master" },
  { id: 675, name: "Payment Terms" },
  { id: 676, name: "TaskManagement Module" },
  { id: 677, name: "TaskManagement Permission" },
  { id: 678, name: "TaskManagement Approval Master" },
  { id: 679, name: "Senior & Executive" },
  { id: 680, name: "Top Management" },
  {
    id: 681,
    name: "Import Auto-Create Field Master",
    fields: [
      { key: "Misc_Name", label: "Field Name", type: "select", optionsKey: "autoCreateFieldNames", required: true, disabledOnEdit: true },
      { key: "Misc_HOD", label: "Auto Create New Value on Import?", type: "select", optionsKey: "mandatory" },
    ],
  },
  {
    id: 682,
    name: "Test Drive Type Master",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75, copyNameToAbbrOnTab: true },
      { key: "Misc_Abbr", label: "Value (used as dropdown value)", max: 50 },
      { key: "Misc_Add1", label: "Max KM Range", type: "number", max: 70 },
      { key: "Misc_Add2", label: "Maximum KM From Showroom", type: "number", max: 70, showWhen: { key: "Misc_Abbr", value: "HOME" } },
    ],
  },
  { id: 683, name: "Policy Type" },
  { id: 684, name: "KRA Point Deduction Master" },
  {
    id: 685,
    name: "Vendor Master",
    deactivate: true,
    fields: [{ key: "Misc_Name", label: "Name", required: true, max: 75 }],
  },
  { id: 686, name: "Support Issue Title" },
  { id: 93, name: "Misspunch/Leave Remark" },
  { id: 687, name: "Uniform Category" },
  { id: 10, name: "Color Master" },
  { id: 14, name: "Car Model Master" },
  { id: 688, name: "Image Upload Module Master" },
  { id: 15, name: "Toyota Main Group" },
  { id: 41, name: "Toyota Sub Group" },
  {
    id: 689,
    name: "App Home Designation",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75, copyNameToAbbrOnTab: true },
      { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
      {
        key: "Misc_Dtl3",
        label: "Designation",
        type: "multi-select",
        optionsKey: "designations",
        isMulti: true,
        required: true,
      },
      {
        key: "Misc_Dtl2",
        label: "Module",
        type: "select",
        optionsKey: "appHomeModules",
        required: true,
      },
    ],
  },
  { id: 690, name: "TV RVSF AGENCY NAME" },
  { id: 691, name: "EMPLOYEE DAILY TASK" },
  { id: 692, name: "BILLING TABLE MASTER" },
   {
    id: 693,
    name: "DEAL DISCOUNT MASTER",
    deactivate: true,
    fields: [
      { key: "Misc_Name", label: "Name", required: true, max: 75 },
      {
        key: "Misc_Dtl1",
        type: "select",
        label: "Disc. Type", 
        optionsKey: "DiscTypeOption",
        required: true,
      }
    ],
  },
];