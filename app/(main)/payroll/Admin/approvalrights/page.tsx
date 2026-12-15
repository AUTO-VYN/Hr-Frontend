"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { GrUserAdmin } from "react-icons/gr";
import { LuRefreshCcwDot } from "react-icons/lu";
import { ArrowLeft, Save } from "lucide-react";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useFormData } from "../Context/FormDataContext";
import Einput from "@/components/atoms/Einput";
import Eselect from "@/components/atoms/Eselect";
import AButton from "@/components/atoms/Button";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";

interface User {
  empcode: string | null;
  UTD: number;
  EMPNAME: string | null;
  module_code: string | null;
  Branch?: string | null;
  approver1_A: string | null;
  approver1_B: string | null;
  approver2_A: string | null;
  approver2_B: string | null;
  approver3_A: string | null;
  approver3_B: string | null;
  Location: string | null;
  CORPORATEMAILID: string | null;
  MOBILE_NO: string | null;
  EMPLOYEEDESIGNATION: string | null;
  Created_by: string | null;
}

function showSideAlert(
  message: string,
  type: "success" | "error" | "warning" | "info"
) {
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

export default function ApprovalRightsPage() {
  const user: any = useCurrentUser();
  const { formData } = useFormData();
  const Emp_code = formData?.Emp_code;

  const initialUser: User = {
    empcode: null,
    UTD: 0,
    EMPNAME: null,
    module_code: null,
    Branch: null,
    approver1_A: null,
    approver1_B: null,
    approver2_A: null,
    approver2_B: null,
    approver3_A: null,
    approver3_B: null,
    Location: null,
    CORPORATEMAILID: null,
    MOBILE_NO: null,
    EMPLOYEEDESIGNATION: null,
    Created_by: user?.id,
  };

  const [options, setOptions] = useState<any[] | null>(null);
  const [ModuleOptions, setModuleOptions] = useState<any[]>([]);
  const [User, setUser] = useState<User>(initialUser);
  const [UserCode, setUserCode] = useState<string | null>(Emp_code || null);
  const [tabledata, settabledata] = useState<any[]>([]);
  const [isClicked, setisClicked] = useState(false);
  const [Location, setLocation] = useState<any[]>([]);

  const fetchData = async () => {
    if (options || !user?.Comp_Code) return;
    setisClicked(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/findAllEmployee`,
        {
          branch: user?.branch,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setOptions(response.data?.data || []);
      setModuleOptions(response.data?.module || []);
      setLocation(response.data?.location || []);
    } catch (e) {
      console.log(e);
    } finally {
      setisClicked(false);
    }
  };

  const fetchUserData = async () => {
    try {
      if (UserCode === "" || UserCode === null) {
        return;
      }
      setisClicked(true);

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/approvalmatrixfindone`,
        { empcode: UserCode },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      const data = response.data;
      settabledata(data?.approval_data || []);
      setUser((prev: User) => ({
        ...prev,
        ...data?.data,
        UTD: 0,
        approver1_A: null,
        approver1_B: null,
        approver2_A: null,
        approver2_B: null,
        approver3_A: null,
        approver3_B: null,
        module_code: null,
        Created_by: user?.id,
      }));
    } catch (error) {
      console.error("An error occurred while fetching data:", error);
    } finally {
      setisClicked(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.Comp_Code]);

  useEffect(() => {
    if (Emp_code && !UserCode) {
      setUserCode(Emp_code);
    }
  }, [Emp_code]);

  useEffect(() => {
    fetchUserData();
  }, [UserCode]);

  const handleSelectChange = async (name: string, value: any) => {
    setUserCode(value);
    setUser({
      ...initialUser,
      [name]: value,
    });
  };

  const handleInputChange = (name: string, value: any): void => {
    setUser((prev: User) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleModuleInputChange = (name: string, value: any): void => {
    const foundItem = tabledata?.find((item) => item.module_code === value);
    if (foundItem) {
      setUser((prev: User) => ({
        ...prev,
        ...foundItem,
      }));
    } else {
      setUser((prev: User) => ({
        ...prev,
        [name]: value,
        UTD: 0,
        approver1_A: null,
        approver1_B: null,
        approver2_A: null,
        approver2_B: null,
        approver3_A: null,
        approver3_B: null,
      }));
    }
  };

  const saveUserData1 = async () => {
    fetchUserData();
  };

  const doubleclicked = (row: any) => {
    setUser((prev: User) => ({
      ...prev,
      ...row,
    }));
  };

  const updateUserData = async () => {
    try {
      setisClicked(true);

      if (!User.module_code) {
        showSideAlert("Please select a Module", "warning");
        setisClicked(false);
        return;
      }

      const {
        approver1_A,
        approver2_A,
        approver3_A,
        approver1_B,
        approver2_B,
        approver3_B,
      } = User;

      const allApprovers = [
        approver1_A,
        approver2_A,
        approver3_A,
        approver1_B,
        approver2_B,
        approver3_B,
      ].filter((v) => v !== null && v !== "");

      const duplicates = allApprovers.filter(
        (item, index) => allApprovers.indexOf(item) !== index
      );

      if (duplicates.length > 0) {
        showSideAlert(
          `Duplicate approver not allowed: ${duplicates[0]}`,
          "warning"
        );
        setisClicked(false);
        return;
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/approvalmatrix`,
        { ...User, Created_by: user?.id },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.status === 200) {
        fetchUserData();
        showSideAlert("User updated successfully.", "success");
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Failed to update user. Please try again.",
      });
      showSideAlert("Failed to update Approvals. Please try again.", "error");
    } finally {
      setisClicked(false);
    }
  };

  const columns1 = useMemo(
    () => [
      { Header: "UTD", accessor: "UTD" },
      { Header: "Module", accessor: "module_code" },
      { Header: "Appr 1 A", accessor: "approver1_A" },
      { Header: "Appr 1 B", accessor: "approver1_B" },
      { Header: "Appr 2 A", accessor: "approver2_A" },
      { Header: "Appr 2 B", accessor: "approver2_B" },
      { Header: "Appr 3 A", accessor: "approver3_A" },
      { Header: "Appr 3 B", accessor: "approver3_B" },
    ],
    []
  );

  return (
    <div className="p-4 md:p-6 space-y-5 bg-slate-50 dark:bg-slate-950 min-h-screen">
      {/* Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
            <GrUserAdmin
              size={20}
              className="text-indigo-600 dark:text-indigo-400"
            />
          </div>
          <h1 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white">
            Approver rights
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <AButton
            type="button"
            variant="default"
            disabled={!UserCode}
            onClick={updateUserData}
            className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
          >
            <Save size={15} />
            Save
          </AButton>
          
        </div>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-12 gap-5 items-start">
        {/* Left Form Card */}
        <div className="col-span-12 lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-4">
          <div className="grid grid-cols-12 gap-3 items-end">
            <div className="col-span-10">
              <Eselect
                title="Find employee"
                name="empcode"
                option={options || []}
                initialValue={Emp_code ? Emp_code : UserCode || ""}
                handleInputChange={handleSelectChange}
                className="h-12 rounded-lg"
              />
            </div>
            <div className="col-span-2">
              <AButton
                type="button"
                variant="default"
                onClick={saveUserData1}
                className="w-full h-12 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center"
              >
                <LuRefreshCcwDot
                  size={18}
                  className={isClicked ? "animate-spin" : ""}
                />
              </AButton>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Einput
              title="Empname"
              type="text"
              name="EMPNAME"
              value={User.EMPNAME || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />
            <Einput
              title="Location"
              type="text"
              name="Location"
              value={User.Location || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />
            <Einput
              title="Email"
              type="text"
              name="CORPORATEMAILID"
              value={User.CORPORATEMAILID || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />
            <Einput
              title="Mobile no"
              type="text"
              name="MOBILE_NO"
              value={User.MOBILE_NO || ""}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg"
            />
          </div>

          <Einput
            title="Designation"
            type="text"
            name="EMPLOYEEDESIGNATION"
            value={User.EMPLOYEEDESIGNATION || ""}
            handleInputChange={handleInputChange}
            className="h-12 rounded-lg"
          />

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">
              Other Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Eselect
                title="Module"
                name="module_code"
                option={ModuleOptions}
                initialValue={User.module_code || ""}
                handleInputChange={handleModuleInputChange}
                className="h-12 rounded-lg"
              />
              <Eselect
                title="Branch"
                name="Branch"
                option={Location}
                initialValue={User.Branch || ""}
                handleInputChange={handleModuleInputChange}
                className="h-12 rounded-lg"
              />
              <Eselect
                title="Approver 1 (A)"
                name="approver1_A"
                option={options || []}
                initialValue={User.approver1_A || ""}
                handleInputChange={handleInputChange}
                className="h-12 rounded-lg"
                isClearable={true}
              />
              <Eselect
                title="Approver 1 (B)"
                name="approver1_B"
                option={options || []}
                initialValue={User.approver1_B || ""}
                handleInputChange={handleInputChange}
                className="h-12 rounded-lg"
                isClearable={true}
              />
              <Eselect
                title="Approver 2 (A)"
                name="approver2_A"
                option={options || []}
                initialValue={User.approver2_A || ""}
                handleInputChange={handleInputChange}
                className="h-12 rounded-lg"
                isClearable={true}
              />
              <Eselect
                title="Approver 2 (B)"
                name="approver2_B"
                option={options || []}
                initialValue={User.approver2_B || ""}
                handleInputChange={handleInputChange}
                className="h-12 rounded-lg"
                isClearable={true}
              />
              <Eselect
                title="Approver 3 (A)"
                name="approver3_A"
                option={options || []}
                initialValue={User.approver3_A || ""}
                handleInputChange={handleInputChange}
                className="h-12 rounded-lg"
                isClearable={true}
              />
              <Eselect
                title="Approver 3 (B)"
                name="approver3_B"
                option={options || []}
                initialValue={User.approver3_B || ""}
                handleInputChange={handleInputChange}
                className="h-12 rounded-lg"
                isClearable={true}
              />
            </div>
          </div>
        </div>

        {/* Right Table Card */}
        <div className="col-span-12 lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl shadow-md p-4">
          <ServiceTablePagination
            columns={columns1}
            data={tabledata}
            onRowDoubleClick={doubleclicked}   
            showTopSearch={true}
            showPageSizeInFooter={true}
            showColumnFilters={true}
            resetFilters={true}       
          />
        </div>
      </div>

      <HashloaderComponent isLoading={isClicked} />
    </div>
  );
}

