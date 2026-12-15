"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Save,
} from "lucide-react";

import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import AButton from "@/components/atoms/Button";
import HashloaderComponent from "@/components/Templates/hashloader";
import { useCurrentUser } from "@/app/hooks/use-current-user";

// ✅ Yahan aapka Payroll treeData import ho raha hai
import {
  treeData as MODULE_TREE,
  UbR as USER_WISE_TREE,
} from "@/constant/modules";

type Option = { value: string | number; label: string };
type OptionCode = { Code: string | number; Name: string };
type TreeNode = { title: string; key: string; children?: TreeNode[] };

interface UserTbl {
  UTD: number;
  User_Code: number;
  User_Name: string;
  User_Pwd: string;
  Module_Code: number;
  User_Color: string | null;
  Edit_Days: number | null;
  DOC_PRINT: boolean | null;
  LOCK_DATE: string | null;
  Exp_Date: string | null;
  ServerId: string | null;
  Export_Type: number;
  HOD_Code: number | null;
  Emp_Pos: string | null;
  Multi_loc: string;
  User_mob: string;
  Approver_Mob: string | null;
  Maker: string | null;
  Checker: string | null;
  Maker_Checker: string | null;
  POSTED_EDIT: boolean | null;
  POSTED_DELETE: boolean | null;
  Reverse_Entry: boolean | null;
  Reverse_View: boolean | null;
  Cash_Sale: boolean | null;
  Multi_Cash: string;
  Post_Ac: boolean | null;
  UnPost_Ac: boolean | null;
  Cash_Book: boolean | null;
  Back_days: number | null;
  Inter_Branch: boolean | null;
  MultiLoc_Login: boolean | null;
  Alter_Ledger: boolean | null;
  Alter_Group: boolean | null;
  Group_Change: boolean | null;
  Group_Hierarchy: boolean | null;
  Cashsheet_OTP: boolean | null;
  Rndoff_Limit: number | null;
  Cash_Allow: boolean | null;
  Disc_Aprl: boolean | null;
  Post_Days: number | null;
  PL_Ledger: boolean | null;
  HD_SrnNo: number | null;
  HD_Enabled: boolean | null;
  Bank_OTP: boolean | null;
  DMS_UNPOST: boolean | null;
  GST_EDIT: boolean | null;
  BS_Ledger: boolean | null;
  HSBC_AC: boolean | null;
  Super_User: boolean | null;
  IB_UNPOST: boolean | null;
  Reco_Unpost: boolean | null;
  IB_CANCEL: boolean | null;
  Allow_QR: boolean | null;
  DMS_Vch_Enable: boolean | null;
  Wks_Bill_Cancel: boolean | null;
  DMS_EINV: boolean | null;
  GST_Lock_Date: string | null;
  Rcpt_Cancel: boolean | null;
  INPUT_GST_LOCK_DATE: string | null;
  RCPT_2LAKH: boolean | null;
  ICM_POST: boolean | null;
  VCH_RECO: boolean | null;
  ICM_DELV: boolean | null;
  ICM_VCH_CNCL: boolean | null;
  ICM_Lock_Date: string | null;
  Last_PWD_Changed: string | null;
  Last_PWD: string | null;
  DOC_DOWNLOAD: boolean | null;
  IsDirectPrint: boolean | null;
  RightPnl_Hide: boolean | null;
  F1_Hide: boolean | null;
  Department: string | null;
  Designation: string | null;
  User_Full_Name: string | null;
  User_Email: string;
  Created_By: string | null;
  Created_On: string | null;
  Allow_Generic: boolean | null;
  Lock_Mnth: number | null;
  Lock_Time: string | null;
  CASH_RCPT: boolean | null;
  BANK_RCPT: boolean | null;
  CASH_PYMT: boolean | null;
  BANK_PYMT: boolean | null;
  CASH_RCPT_DAY: number | null;
  BANK_RCPT_DAY: number | null;
  CASH_PYMT_DAY: number | null;
  BANK_PYMT_DAY: number | null;
  AllowGSTLocked: boolean | null;
  emp_dms_code: string | null;
  MODIFIED_DATE: string | null;
  modified_by: string | null;
  MODIFIED_TIME: string | null;
  EMPCODE: string | null;
  fin_rights: string | null;
  seva_item_type: string | null;
  VAS_bookCode: string | null;
  ERP_User_Code: number | null;
  PHY_LOC_CODE: string | null;
  phy_loc: string;
}

interface User {
  UTD: number;
  isActive: number;
  UserTbl: UserTbl;
  userRights: { rights: string[]; Module_Code: number };
  userBasedRights: { UbR: string[]; rights1?: string[]; Module_Code: number };
}

interface UserRightsProps {
  isDialogMode?: boolean;
  userlevel?: OptionCode[];
}

function showSideAlert(
  message: string,
  type: "success" | "error" | "warning" | "info",
) {
  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 4000,
    timerProgressBar: true,
  });
  Toast.fire({ icon: type, title: message });
}

function nowTimestamp() {
  const now = new Date();
  const pad = (value: number, size = 2) => String(value).padStart(size, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${pad(now.getMilliseconds(), 3)}`;
}

function parseNumberList(value: unknown): number[] {
  if (Array.isArray(value)) return value.map(Number).filter(Number.isFinite);
  if (typeof value !== "string" || !value.trim()) return [];
  return value
    .split(",")
    .map((item) => Number(item.trim()))
    .filter(Number.isFinite);
}

function splitKeys(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function UserRightsPage({
  isDialogMode = false,
}: UserRightsProps) {
  const user: any = useCurrentUser();
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const initialUser: User = useMemo(
    () => ({
      UTD: 0,
      isActive: 1,
      UserTbl: {
        UTD: 0,
        User_Code: 0,
        User_Name: "",
        User_Pwd: "",
        Module_Code: 10,
        User_Color: null,
        Edit_Days: null,
        DOC_PRINT: null,
        LOCK_DATE: null,
        Exp_Date: null,
        ServerId: null,
        Export_Type: 0,
        HOD_Code: null,
        Emp_Pos: null,
        Multi_loc: "",
        User_mob: "",
        Approver_Mob: null,
        Maker: null,
        Checker: null,
        Maker_Checker: null,
        POSTED_EDIT: null,
        POSTED_DELETE: null,
        Reverse_Entry: null,
        Reverse_View: null,
        Cash_Sale: null,
        Multi_Cash: "",
        Post_Ac: null,
        UnPost_Ac: null,
        Cash_Book: null,
        Back_days: null,
        Inter_Branch: null,
        MultiLoc_Login: null,
        Alter_Ledger: null,
        Alter_Group: null,
        Group_Change: null,
        Group_Hierarchy: null,
        Cashsheet_OTP: null,
        Rndoff_Limit: null,
        Cash_Allow: null,
        Disc_Aprl: null,
        Post_Days: null,
        PL_Ledger: null,
        HD_SrnNo: null,
        HD_Enabled: null,
        Bank_OTP: null,
        DMS_UNPOST: null,
        GST_EDIT: null,
        BS_Ledger: null,
        HSBC_AC: null,
        Super_User: null,
        IB_UNPOST: null,
        Reco_Unpost: null,
        IB_CANCEL: null,
        Allow_QR: null,
        DMS_Vch_Enable: null,
        Wks_Bill_Cancel: null,
        DMS_EINV: null,
        GST_Lock_Date: null,
        Rcpt_Cancel: null,
        INPUT_GST_LOCK_DATE: null,
        RCPT_2LAKH: null,
        ICM_POST: null,
        VCH_RECO: null,
        ICM_DELV: null,
        ICM_VCH_CNCL: null,
        ICM_Lock_Date: null,
        Last_PWD_Changed: null,
        Last_PWD: null,
        DOC_DOWNLOAD: null,
        IsDirectPrint: null,
        RightPnl_Hide: null,
        F1_Hide: null,
        Department: null,
        Designation: null,
        User_Full_Name: null,
        User_Email: "",
        Created_By: user?.name || user?.id || null,
        Created_On: nowTimestamp(),
        Allow_Generic: null,
        Lock_Mnth: null,
        Lock_Time: null,
        CASH_RCPT: null,
        BANK_RCPT: null,
        CASH_PYMT: null,
        BANK_PYMT: null,
        CASH_RCPT_DAY: null,
        BANK_RCPT_DAY: null,
        CASH_PYMT_DAY: null,
        BANK_PYMT_DAY: null,
        AllowGSTLocked: null,
        emp_dms_code: null,
        MODIFIED_DATE: null,
        modified_by: null,
        MODIFIED_TIME: null,
        EMPCODE: null,
        fin_rights: null,
        seva_item_type: null,
        VAS_bookCode: null,
        ERP_User_Code: null,
        PHY_LOC_CODE: null,
        phy_loc: "",
      },
      userRights: { rights: [], Module_Code: 10 },
      userBasedRights: { UbR: [], Module_Code: 99 },
    }),
    [user?.name, user?.id],
  );

  const [User, setUser] = useState<User>(initialUser);
  const [UserCode, setUserCode] = useState<string | number | null>(null);
  const [options, setOptions] = useState<Option[]>([]);
  const [options1, setOptions1] = useState<Option[]>([]);
  const [branches, setBranches] = useState<OptionCode[]>([]);
  const [expense, setExpense] = useState<OptionCode[]>([]);
  const [physicalLocations, setPhysicalLocations] = useState<OptionCode[]>([]);
  const [phyLocOptions, setPhyLocOptions] = useState<Option[]>([]);
  const [selectedBranches, setSelectedBranches] = useState<number[]>([]);
  const [selectedExpense, setSelectedExpense] = useState<number[]>([]);
  const [selectedPhysicalLoc, setSelectedPhysicalLoc] = useState<number[]>([]);
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [checkedKeys1, setCheckedKeys1] = useState<string[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<string[]>(["3"]);
  const [expandedKeys1, setExpandedKeys1] = useState<string[]>(["12"]);
  const [moduleTree, setModuleTree] = useState<TreeNode[]>(MODULE_TREE);
  const [userTree, setUserTree] = useState<TreeNode[]>(USER_WISE_TREE);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"" | "error">("");
  const [isLoading, setIsLoading] = useState(false);
  const [leftEmployee, setLeftEmployee] = useState<number | null>(null);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [physicalOpen, setPhysicalOpen] = useState(false);
  const [expenseSearch, setExpenseSearch] = useState("");
  const [branchSearch, setBranchSearch] = useState("");

  const { UserTbl } = User;

  const apiHeaders = {
    compcode: user?.Comp_Code,
    name: user?.name,
    token: user?.email,
  };

  // ✅ Naya filterTree: Jisse purana data delete nahi hoga balki dikhega bhi
  const filterTree = (tree: TreeNode[], selected: string[]): TreeNode[] => {
    return tree;
  };

  const fetchUserBranch = async () => {
    const response = await axios.post(
      `${process.env.NEXT_PUBLIC_URL}/branch/onlybranch`,
      {},
      { headers: apiHeaders },
    );
    return response.data;
  };

  const fetchReferenceData = async () => {
    if (!user?.Comp_Code) return;
    try {
      const [branchResponse, expenseResponse, physicalResponse] =
        await Promise.all([
          fetchUserBranch(),
          axios.post(
            `${process.env.NEXT_PUBLIC_URL}/ExpenseAprvl/Alltemplates`,
            { EMPCODE: "" },
            { headers: apiHeaders },
          ),
          axios.post(
            `${process.env.NEXT_PUBLIC_URL}/users/GetPhyLocation`,
            {},
            { headers: apiHeaders },
          ),
        ]);

      setBranches(
        Array.isArray(branchResponse?.data) ? branchResponse.data : [],
      );
      setExpense(
        Array.isArray(expenseResponse.data?.data)
          ? expenseResponse.data.data
          : [],
      );
      setPhysicalLocations(
        Array.isArray(expenseResponse.data?.PhysicalLoc)
          ? expenseResponse.data.PhysicalLoc
          : [],
      );
      setPhyLocOptions(
        (Array.isArray(physicalResponse.data?.Result)
          ? physicalResponse.data.Result
          : []
        ).map((item: any) => ({
          value: item?.Code ?? item?.value,
          label: item?.Name ?? item?.label,
        })),
      );
    } catch (error) {
      console.error("Error fetching user-right reference data:", error);
    }
  };

  const fetchData = async () => {
    if (!user?.Comp_Code) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/all`,
        { user_id: user?.id },
        { headers: apiHeaders },
      );
      setOptions(
        (response.data?.data || []).filter(
          (item: Option) => item?.label?.toUpperCase() !== "ADMIN",
        ),
      );
      setOptions1(
        (response.data?.data1 || []).filter(
          (item: Option) => item?.label?.toUpperCase() !== "ADMIN",
        ),
      );

      const moduleRights = splitKeys(response.data?.rights);
      const userRights = splitKeys(response.data?.rightsofuser);
      setCheckedKeys(moduleRights);
      setCheckedKeys1(userRights);
      setModuleTree(
        moduleRights.length
          ? filterTree(MODULE_TREE, moduleRights)
          : MODULE_TREE,
      );
      setUserTree(
        userRights.length
          ? filterTree(USER_WISE_TREE, userRights)
          : USER_WISE_TREE,
      );
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  useEffect(() => {
    fetchReferenceData();
  }, [user?.Comp_Code]);

  useEffect(() => {
    fetchData();
  }, [user?.Comp_Code, user?.id]);

  useEffect(() => {
    setModuleTree(
      checkedKeys.length ? filterTree(MODULE_TREE, checkedKeys) : MODULE_TREE,
    );
  }, [checkedKeys]);

  useEffect(() => {
    setUserTree(
      checkedKeys1.length
        ? filterTree(USER_WISE_TREE, checkedKeys1)
        : USER_WISE_TREE,
    );
  }, [checkedKeys1]);

  useEffect(() => {
    setUser((prev) => ({
      ...prev,
      isActive: 1,
      UserTbl: {
        ...prev.UserTbl,
        Module_Code: 10,
        Multi_loc: selectedBranches.join(","),
        Multi_Cash: selectedExpense.join(","),
        phy_loc: selectedPhysicalLoc.join(","),
      },
      userRights: { ...prev.userRights, Module_Code: 10, rights: checkedKeys },
      userBasedRights: {
        ...prev.userBasedRights,
        Module_Code: 99,
        UbR: checkedKeys1,
        rights1: checkedKeys1,
      },
    }));
  }, [
    selectedBranches,
    selectedExpense,
    selectedPhysicalLoc,
    checkedKeys,
    checkedKeys1,
  ]);

  const fetchUserData = async (value: string | number) => {
    if (value === undefined || value === null || String(value).trim() === "")
      return null;
    const response = await axios.post(
      `${process.env.NEXT_PUBLIC_URL}/users/${value}`,
      {},
      { headers: apiHeaders },
    );
    return response.data?.data || null;
  };

  const handleSelectChange = async (name: string, value: any) => {
    setCheckedKeys([]);
    setCheckedKeys1([]);
    setSelectedBranches([]);
    setSelectedExpense([]);
    setSelectedPhysicalLoc([]);
    setLeftEmployee(null);
    setUser(initialUser);
    setMessage("");
    setMessageType("");

    if (value === null || value === undefined || value === "") {
      setUserCode(null);
      return;
    }

    setUserCode(value);
    try {
      const data = await fetchUserData(value);
      if (!data) return;
      setUser(data);
      setCheckedKeys(splitKeys(data.userRights?.rights));
      setCheckedKeys1(
        splitKeys(data.userBasedRights?.rights1 || data.userBasedRights?.UbR),
      );
      setSelectedBranches(parseNumberList(data.UserTbl?.Multi_loc));
      setSelectedExpense(parseNumberList(data.UserTbl?.Multi_Cash));
      setSelectedPhysicalLoc(parseNumberList(data.UserTbl?.phy_loc));
    } catch (error) {
      console.error("Error fetching selected user:", error);
      showSideAlert("Unable to load selected user.", "error");
    }
  };

  const findEmpData = async (value: unknown) => {
    setMessage("");
    setMessageType("");
    if (!value) return;
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/ViewEmpData`,
        { EMPCODE: value, UserCode: UserCode },
        { headers: apiHeaders },
      );
      if (response.data?.Status === true) {
        setMessage(
          response.data?.Message ||
            "Employee already has an existing user record.",
        );
        setMessageType("error");
      }
    } catch (error) {
      console.error("Error validating employee:", error);
    }
  };

  const handleInputChange = (name: string, value: any) => {
    setUser((prev) => ({
      ...prev,
      UserTbl: {
        ...prev.UserTbl,
        [name]: value,
      },
    }));

    if (name === "User_Name") {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => findEmpData(value), 500);
    }
  };

  const validateUser = (allowModuleRightsRequired = true) => {
    if (messageType === "error") return false;
    if (!UserTbl.User_Name?.trim()) {
      showSideAlert("Please Enter User Name.", "warning");
      return false;
    }
    if (!UserTbl.User_Pwd?.trim()) {
      showSideAlert("Please Enter Password.", "warning");
      return false;
    }
    if (!UserTbl.EMPCODE?.trim()) {
      showSideAlert("Please Enter EMPCODE.", "warning");
      return false;
    }
    if (!selectedBranches.length) {
      showSideAlert("Please Select Branch Rights.", "warning");
      return false;
    }
    if (allowModuleRightsRequired && checkedKeys.length === 0) {
      showSideAlert("Please Select Module Rights.", "warning");
      return false;
    }
    if (
      UserTbl.User_Email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(UserTbl.User_Email)
    ) {
      showSideAlert("Please Enter a valid Email Address.", "warning");
      return false;
    }
    if (UserTbl.User_mob && !/^[0-9+\-\s]{8,15}$/.test(UserTbl.User_mob)) {
      showSideAlert("Please Enter a valid Mobile Number.", "warning");
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setCheckedKeys([]);
    setCheckedKeys1([]);
    setSelectedBranches([]);
    setSelectedExpense([]);
    setSelectedPhysicalLoc([]);
    setLeftEmployee(null);
    setUser(initialUser);
    setUserCode(null);
    setMessage("");
    setMessageType("");
    setExpenseSearch("");
    setBranchSearch("");
  };

  const saveUserData = async () => {
    if (!validateUser(true)) return;
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users`,
        User,
        {
          headers: apiHeaders,
        },
      );
      if (response.status === 200) {
        showSideAlert("User saved successfully.", "success");
        resetForm();
        await fetchData();
      }
    } catch (error: any) {
      showSideAlert(
        error?.response?.data?.message ||
          "Failed to save user. Please try again.",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserData = async () => {
    if (!validateUser(false)) return;
    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/updateDataforuser`,
        { User, LoginUser: user?.id },
        { headers: apiHeaders },
      );
      if (response.status === 200) {
        showSideAlert("User updated successfully.", "success");
        resetForm();
        await fetchData();
      }
    } catch (error: any) {
      showSideAlert(
        error?.response?.data?.message ||
          "Failed to update user. Please try again.",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const refreshPage = async () => {
    resetForm();
    await Promise.all([fetchReferenceData(), fetchData()]);
  };

  const updateUserLeft = async () => {
    if (!UserCode) {
      showSideAlert("Please select a user before deactivating.", "warning");
      return;
    }
    const result = await Swal.fire({
      title: `Are you sure ${UserTbl.EMPCODE || "this user"} has left?`,
      text: "This action will mark the employee as left.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4338ca",
      cancelButtonColor: "#ef4444",
      confirmButtonText: "Yes, update!",
    });
    if (!result.isConfirmed) return;

    setIsLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/updateDataForLeftEmployee`,
        {
          ExportType: leftEmployee,
          loc_code: user?.branch || user?.loc_code,
          UserCode,
          Mod_User: user?.id,
        },
        { headers: { compcode: user?.Comp_Code, name: user?.name } },
      );
      const status = response.data?.status;
      showSideAlert(
        response.data?.message ||
          (status
            ? "Employee marked as left."
            : "Action could not be completed."),
        status ? "success" : "info",
      );
      await fetchData();
    } catch (error: any) {
      showSideAlert(
        error?.response?.data?.message || "Failed to update employee status.",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCode = (selected: number[], code: number) =>
    selected.includes(code)
      ? selected.filter((item) => item !== code)
      : [...selected, code];

  const toggleAll = (data: OptionCode[], selected: number[]) => {
    const all = data.map((item) => Number(item.Code)).filter(Number.isFinite);
    return selected.length === all.length ? [] : all;
  };

  const filteredExpense = useMemo(() => {
    const query = expenseSearch.trim().toLowerCase();
    if (!query) return expense;
    return expense.filter((item) =>
      `${item.Code} ${item.Name}`.toLowerCase().includes(query),
    );
  }, [expense, expenseSearch]);

  const filteredBranches = useMemo(() => {
    const query = branchSearch.trim().toLowerCase();
    if (!query) return branches;
    return branches.filter((item) =>
      `${item.Code} ${item.Name}`.toLowerCase().includes(query),
    );
  }, [branches, branchSearch]);

  const toggleTreeKeys = (
    node: TreeNode,
    checked: boolean,
    selected: string[],
    setSelected: React.Dispatch<React.SetStateAction<string[]>>,
  ) => {
    const descendants: string[] = [];
    const collect = (item: TreeNode) => {
      descendants.push(item.key);
      item.children?.forEach(collect);
    };
    collect(node);

    setSelected((prev) => {
      if (checked) return Array.from(new Set([...prev, ...descendants]));
      return prev.filter((key) => !descendants.includes(key));
    });
  };

  const TreePanel = ({
    tree,
    checked,
    setChecked,
    expanded,
    setExpanded,
  }: {
    tree: TreeNode[];
    checked: string[];
    setChecked: React.Dispatch<React.SetStateAction<string[]>>;
    expanded: string[];
    setExpanded: React.Dispatch<React.SetStateAction<string[]>>;
  }) => {
    const renderNode = (node: TreeNode, depth = 0) => {
      const hasChildren = Boolean(node.children?.length);
      const open = expanded.includes(node.key);
      return (
        <div key={node.key} className={depth ? "ml-5" : ""}>
          <div className="flex items-center gap-1 py-0.5">
            {hasChildren ? (
              <button
                type="button"
                className="p-0.5 text-slate-500 hover:text-slate-900"
                onClick={() =>
                  setExpanded((prev) =>
                    prev.includes(node.key)
                      ? prev.filter((key) => key !== node.key)
                      : [...prev, node.key],
                  )
                }
                aria-label={open ? "Collapse" : "Expand"}
              >
                {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
            ) : (
              <span className="w-[22px]" />
            )}
            <input
              type="checkbox"
              checked={checked.includes(node.key)}
              onChange={(event) =>
                toggleTreeKeys(node, event.target.checked, checked, setChecked)
              }
              className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
            />
            <span className="text-[12px] font-medium text-slate-700 dark:text-slate-200">
              {node.title}
            </span>
          </div>
          {hasChildren && open
            ? node.children?.map((child) => renderNode(child, depth + 1))
            : null}
        </div>
      );
    };
    return (
      <div className="space-y-0.5">{tree.map((node) => renderNode(node))}</div>
    );
  };

  const CheckboxPanel = ({
    data,
    selected,
    onToggle,
    onToggleAll,
  }: {
    data: OptionCode[];
    selected: number[];
    onToggle: (code: number) => void;
    onToggleAll: () => void;
  }) => (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-[12px] text-slate-600 dark:text-slate-300">
        <input
          type="checkbox"
          checked={data.length > 0 && selected.length === data.length}
          onChange={onToggleAll}
          className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
        />
        Select All
      </label>
      {data.length === 0 ? (
        <p className="py-3 text-center text-xs text-slate-400">
          No data available
        </p>
      ) : (
        data.map((item) => {
          const code = Number(item.Code);
          return (
            <label
              key={item.Code}
              className="flex items-start gap-2 text-[12px] leading-4 text-slate-700 dark:text-slate-200"
            >
              <input
                type="checkbox"
                checked={selected.includes(code)}
                onChange={() => onToggle(code)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-indigo-600"
              />
              <span>
                {item.Name && item.Name !== String(item.Code)
                  ? `${item.Code} - ${item.Name}`
                  : String(item.Code)}
              </span>
            </label>
          );
        })
      )}
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-6 dark:bg-slate-950">
      <section className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3"></div>
      </section>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 shadow-lg dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <Save size={22} className="text-indigo-600" />
            <h1 className="text-base font-semibold text-slate-900 dark:text-white">
              User Rights
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <AButton
              type="button"
              variant="primary"
              disabled={Boolean(UserCode)}
              onClick={saveUserData}
              icon={<Save size={14} />}
              className="h-12 rounded-lg px-5"
            >
              Save
            </AButton>
            <AButton
              type="button"
              variant="primary"
              disabled={!UserCode}
              onClick={updateUserData}
              className="h-12 rounded-lg bg-emerald-500 px-5 hover:bg-emerald-600"
            >
              Update
            </AButton>
            {!isDialogMode && (
              <AButton
                type="button"
                variant="danger"
                onClick={() => window.history.back()}
                icon={<ArrowLeft size={14} />}
                className="h-12 rounded-lg px-5"
              >
                Back
              </AButton>
            )}
            <AButton
              type="button"
              variant="outline"
              onClick={refreshPage}
              icon={<RefreshCw size={14} />}
              className="h-12 rounded-lg px-5"
            >
              Refresh
            </AButton>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 items-start">
          <div className="col-span-12 lg:col-span-4 rounded-2xl bg-white p-4 shadow-lg dark:bg-slate-900">
            <div className="grid grid-cols-1 gap-x-3 gap-y-3 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="xl:col-span-2">
                <Eselect
                  title="Find User"
                  name="UserCode"
                  option={options}
                  initialValue={UserCode || ""}
                  handleInputChange={handleSelectChange}
                  placeholder="Select..."
                  className="h-12 rounded-lg"
                  isClearable
                />
              </div>
              <Einput
                title="User Name"
                name="User_Name"
                value={UserTbl.User_Name}
                handleInputChange={handleInputChange}
                disabled={Boolean(UserCode)}
                required
                placeholder=""
                className="h-12 rounded-lg"
              />
              <Einput
                title="Password"
                name="User_Pwd"
                type="password"
                value={UserTbl.User_Pwd}
                handleInputChange={handleInputChange}
                required
                className="h-12 rounded-lg"
              />
              <Einput
                title="Mobile No"
                name="User_mob"
                type="tel"
                value={UserTbl.User_mob}
                handleInputChange={handleInputChange}
                required
                className="h-12 rounded-lg"
              />
              <Einput
                title="User Email"
                name="User_Email"
                type="email"
                value={UserTbl.User_Email}
                handleInputChange={handleInputChange}
                required
                className="h-12 rounded-lg"
              />
              <Einput
                title="Expiry Date"
                name="Exp_Date"
                type="date"
                value={UserTbl.Exp_Date ? UserTbl.Exp_Date.slice(0, 10) : ""}
                handleInputChange={handleInputChange}
                required
                className="h-12 rounded-lg"
              />
              <div className="xl:col-span-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <p className="mb-3 text-xs font-bold text-slate-700 dark:text-slate-200">
                  OTHER INFORMATION
                </p>
                <div className="grid grid-cols-1 gap-x-3 gap-y-3 md:grid-cols-2">
                  <Eselect
                    title="Autovyn ERP User"
                    name="ERP_User_Code"
                    option={options1}
                    initialValue={UserTbl.ERP_User_Code ?? ""}
                    handleInputChange={handleInputChange}
                    placeholder="Select..."
                    className="h-12 rounded-lg"
                  />
                  <Einput
                    title="Empcode"
                    name="EMPCODE"
                    value={UserTbl.EMPCODE || ""}
                    handleInputChange={handleInputChange}
                    className="h-12 rounded-lg"
                  />
                  <Einput
                    title="DMS Code"
                    name="emp_dms_code"
                    value={UserTbl.emp_dms_code || ""}
                    handleInputChange={handleInputChange}
                    className="h-12 rounded-lg"
                  />
                  <Einput
                    title="User Full Name"
                    name="User_Full_Name"
                    value={UserTbl.User_Full_Name || ""}
                    handleInputChange={handleInputChange}
                    className="h-12 rounded-lg"
                  />
                  <div className="md:col-span-2">
                    <Eselect
                      title="Physical Location (If Applicable)"
                      name="PHY_LOC_CODE"
                      option={phyLocOptions}
                      initialValue={UserTbl.PHY_LOC_CODE || ""}
                      handleInputChange={handleInputChange}
                      placeholder="Physical Location (*if...)"
                      className="h-12 rounded-lg"
                      isClearable
                    />
                  </div>
                  <div className="md:col-span-2 flex items-end gap-2">
                    <label className="flex h-12 flex-1 items-center gap-2 rounded-lg bg-slate-50 px-3 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={leftEmployee === 3}
                        onChange={() =>
                          setLeftEmployee(leftEmployee === 3 ? null : 3)
                        }
                        className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
                      />
                      Mark as Left Employee
                    </label>
                    <AButton
                      type="button"
                      variant="danger"
                      disabled={leftEmployee !== 3}
                      onClick={updateUserLeft}
                      className="h-12 rounded-lg"
                    >
                      Deactive User
                    </AButton>
                  </div>
                </div>
              </div>
            </div>
            {message && (
              <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
                {message}
              </p>
            )}
          </div>

          <div className="col-span-12 lg:col-span-8 rounded-2xl bg-white p-4 shadow-lg dark:bg-slate-900 flex flex-col h-full">
            <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              Module Rights
            </h2>
            <div className="flex-1 min-h-[365px] max-h-[650px] overflow-y-auto pr-2">
              <TreePanel
                tree={moduleTree}
                checked={checkedKeys}
                setChecked={setCheckedKeys}
                expanded={expandedKeys}
                setExpanded={setExpandedKeys}
              />
            </div>
          </div>

          <div
            className="col-span-12 lg:col-span-4 rounded-2xl bg-white p-4 shadow-lg dark:bg-slate-900"
            style={{ height: "420px" }}
          >
            <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              User Wise Rights
            </h2>
            <div className="h-[365px] overflow-y-auto pr-2">
              <TreePanel
                tree={userTree}
                checked={checkedKeys1}
                setChecked={setCheckedKeys1}
                expanded={expandedKeys1}
                setExpanded={setExpandedKeys1}
              />
            </div>
          </div>

          <div className="col-span-12 lg:col-span-4 space-y-3">
            <div
              className={`rounded-2xl bg-white shadow-lg dark:bg-slate-900 ${expenseOpen ? "h-[310px]" : "h-[62px]"}`}
            >
              <button
                type="button"
                onClick={() => setExpenseOpen((prev) => !prev)}
                className="flex h-[62px] w-full items-center justify-between px-4 text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                Expense Templates
                {expenseOpen ? (
                  <ChevronDown size={16} />
                ) : (
                  <ChevronRight size={16} />
                )}
              </button>
              {expenseOpen && (
                <div className="px-4 pb-4">
                  <Einput
                    title=""
                    name="expense_search"
                    hideLabel
                    placeholder="Search..."
                    value={expenseSearch}
                    handleInputChange={(_name, value) =>
                      setExpenseSearch(String(value))
                    }
                    className="h-12 rounded-lg"
                  />
                  <div className="mt-3 max-h-[210px] overflow-y-auto">
                    <CheckboxPanel
                      data={filteredExpense}
                      selected={selectedExpense}
                      onToggle={(code) =>
                        setSelectedExpense((prev) => toggleCode(prev, code))
                      }
                      onToggleAll={() =>
                        setSelectedExpense((prev) =>
                          toggleAll(filteredExpense, prev),
                        )
                      }
                    />
                  </div>
                </div>
              )}
            </div>
            <div
              className={`rounded-2xl bg-white shadow-lg dark:bg-slate-900 ${physicalOpen ? "h-[310px]" : "h-[62px]"}`}
            >
              <button
                type="button"
                onClick={() => setPhysicalOpen((prev) => !prev)}
                className="flex h-[62px] w-full items-center justify-between px-4 text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                Physical Location Rights
                {physicalOpen ? (
                  <ChevronDown size={16} />
                ) : (
                  <ChevronRight size={16} />
                )}
              </button>
              {physicalOpen && (
                <div className="px-4 pb-4">
                  <CheckboxPanel
                    data={physicalLocations}
                    selected={selectedPhysicalLoc}
                    onToggle={(code) =>
                      setSelectedPhysicalLoc((prev) => toggleCode(prev, code))
                    }
                    onToggleAll={() =>
                      setSelectedPhysicalLoc((prev) =>
                        toggleAll(physicalLocations, prev),
                      )
                    }
                  />
                </div>
              )}
            </div>
          </div>

          <div
            className="col-span-12 lg:col-span-4 rounded-2xl bg-white p-4 shadow-lg dark:bg-slate-900"
            style={{ height: "420px" }}
          >
            <h2 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              Branch Rights
            </h2>
            <Einput
              title=""
              name="branch_search"
              hideLabel
              placeholder="Search..."
              value={branchSearch}
              handleInputChange={(_name, value) =>
                setBranchSearch(String(value))
              }
              className="h-12 rounded-lg"
            />
            <div className="mt-3 max-h-[330px] overflow-y-auto">
              <CheckboxPanel
                data={filteredBranches}
                selected={selectedBranches}
                onToggle={(code) =>
                  setSelectedBranches((prev) => toggleCode(prev, code))
                }
                onToggleAll={() =>
                  setSelectedBranches((prev) =>
                    toggleAll(filteredBranches, prev),
                  )
                }
              />
            </div>
          </div>
        </div>
      </div>

      <HashloaderComponent isLoading={isLoading} />
    </main>
  );
}
