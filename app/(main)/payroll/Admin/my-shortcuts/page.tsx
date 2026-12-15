"use client";

import React, { useState, useEffect, useMemo } from "react";
import { PAYROLL_MODULES, treeData } from "@/constant/modules";
import AButton from "@/components/atoms/Button";
import Eselect from "@/components/atoms/Eselect";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import axios from "axios";
import Swal from "sweetalert2";
import { GrUserAdmin } from "react-icons/gr";
import { ArrowLeft, Save } from "lucide-react";


const ShortcutDropdown = () => {
  const user = useCurrentUser();
  const shortcuts = Array.from({ length: 10 }, (_, i) => `alt+${i}`);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, any>>({});

  const extractedData = useMemo(() => {
    const result: { value: string; label: string }[] = [];
    const roles = user?.role || [];

    // PAYROLL_MODULES se name -> /payroll/groupSlug/itemSlug map banayein
    const nameToUrl = new Map<string, string>();
    (PAYROLL_MODULES || []).forEach((group) => {
      (group.items || []).forEach((item) => {
        const cleanName = item.name.replace(/\|/g, "").trim().toLowerCase();
        nameToUrl.set(cleanName, `/payroll/${group.slug}/${item.slug}`);
      });
    });

    function traverse(nodes: any[]) {
      nodes.forEach((node) => {
        const cleanTitle = String(node.title || "").replace(/\|/g, "").trim();
        const url = node.url || nameToUrl.get(cleanTitle.toLowerCase());

        if (url && roles.includes(node.key)) {
          result.push({
            value: url,
            label: cleanTitle,
          });
        }
        if (node.children) {
          traverse(node.children);
        }
      });
    }

    traverse(treeData || []);
    return result;
  }, [user]);

  const handleChange = (name: string, value: any) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveUserData = async () => {
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/myshortcuts`,
        { selectedOptions, usercode: user?.id,isHrSetu: true  },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            token: user?.email,
          },
        }
      );
      Swal.fire({
        icon: "success",
        title: "Shortcut Updated Successfully",
        text: "",
      });
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    const fetchShortcuts = async () => {
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/users/getMyShortcuts`,
          { usercode: user?.id,isHrSetu: true },
          {
            headers: {
              compcode: user?.Comp_Code,
              name: user?.name,
              token: user?.email,
            },
          }
        );

        if (response.data) {
          setSelectedOptions(response.data);
        }
      } catch (err) {
        console.log("Error fetching shortcuts:", err);
      }
    };

    if (user?.id) {
      fetchShortcuts();
    }
  }, [user?.id]);

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 p-3 sm:p-5">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
              <GrUserAdmin className="text-xl" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-slate-800 dark:text-white">
              MY SHORTCUTS
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <AButton
              type="button"
              variant="default"
              onClick={saveUserData}
              className="h-11 px-5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save
            </AButton>

            <AButton
              type="button"
              variant="default"
              onClick={() => window.history.back()}
              className="h-11 px-5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-md font-semibold flex items-center gap-2 shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </AButton>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Login Screen Row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pb-6 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xl font-bold text-slate-700 dark:text-slate-200 sm:w-36 shrink-0">
              Login Screen
            </span>
            <div className="flex-1 min-w-0">
              <Eselect
                initialValue={selectedOptions.login?.toString() || ""}
                name="login"
                option={extractedData}
                handleInputChange={handleChange}
                className="h-12 rounded-lg text-md"
              />
            </div>
          </div>

          {/* ALT+0 to ALT+9 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {shortcuts.map((shortcut, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <span className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-md uppercase sm:w-24 shrink-0 shadow-sm">
                  {shortcut}
                </span>
                <div className="flex-1 min-w-0">
                  <Eselect
                    initialValue={selectedOptions[shortcut]?.toString() || ""}
                    name={shortcut}
                    option={extractedData}
                    handleInputChange={handleChange}
                    className="h-12 rounded-lg text-md"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShortcutDropdown;

