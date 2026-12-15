"use client";

import React, { useState, useEffect } from "react";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import { treeData } from "@/constant/Whatsapp_Rights";
import AButton from "@/components/atoms/Button";
import axios from "axios";
import Swal from "sweetalert2";
import { GrUserAdmin } from "react-icons/gr";
import { ArrowLeft, Minus, Plus, Save } from "lucide-react";

const getAllDescendantKeys = (node: any): string[] => {
  const keys: string[] = [String(node.key)];
  if (Array.isArray(node.children)) {
    node.children.forEach((child: any) => {
      keys.push(...getAllDescendantKeys(child));
    });
  }
  return keys;
};

const RightsTree = ({
  data,
  checkedKeys,
  expandedKeys,
  onCheck,
  onExpand,
}: {
  data: any[];
  checkedKeys: any[];
  expandedKeys: any[];
  onCheck: (keys: any[]) => void;
  onExpand: (keys: any[]) => void;
}) => {
  const checkedSet = new Set(checkedKeys.map(String));
  const expandedSet = new Set(expandedKeys.map(String));

  const toggleExpand = (key: string) => {
    const next = new Set(expandedSet);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onExpand(Array.from(next));
  };

  const toggleCheck = (node: any) => {
    const key = String(node.key);
    const descendants = getAllDescendantKeys(node);
    const next = new Set(checkedSet);
    const isChecked = next.has(key);

    descendants.forEach((k) => {
      if (isChecked) next.delete(k);
      else next.add(k);
    });

    onCheck(Array.from(next));
  };

  const renderNodes = (nodes: any[], level = 0) =>
    nodes.map((node) => {
      const key = String(node.key);
      const hasChildren = Array.isArray(node.children) && node.children.length > 0;
      const isExpanded = expandedSet.has(key);
      const isChecked = checkedSet.has(key);

      return (
        <div key={key} style={{ paddingLeft: level > 0 ? 24 : 0 }}>
          <div className="flex items-center gap-2.5 py-2 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
            {hasChildren ? (
              <button
                type="button"
                onClick={() => toggleExpand(key)}
                className="w-5 h-5 rounded border border-slate-300 dark:border-slate-600 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              >
                {isExpanded ? <Minus className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
              </button>
            ) : (
              <span className="w-5 shrink-0" />
            )}

            <input
              type="checkbox"
              checked={isChecked}
              onChange={() => toggleCheck(node)}
              className="w-4 h-4 accent-indigo-600 rounded cursor-pointer shrink-0"
            />

            <span
              onClick={() => toggleCheck(node)}
              className="text-md font-medium text-slate-700 dark:text-slate-200 cursor-pointer select-none uppercase"
            >
              {node.title}
            </span>
          </div>

          {hasChildren && isExpanded && (
            <div>{renderNodes(node.children, level + 1)}</div>
          )}
        </div>
      );
    });

  return <div className="space-y-0.5">{renderNodes(data || [])}</div>;
};

const UserRightsPage = () => {
  const user = useCurrentUser();
  const [checkedKeys2, setCheckedKeys2] = useState<any[]>([]);
  const [expandedKeys2, setExpandedKeys2] = useState<any[]>(["2"]);

  useEffect(() => {
    if (!user?.Comp_Code) return;
    fetchWhatsappRights();
  }, [user?.Comp_Code]);

  const fetchWhatsappRights = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_URL}/users/findwhatsapprights`,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            token: user?.email,
          },
        }
      );

      if (response.data.success) {
        setCheckedKeys2(response.data.rights || []);
      }
    } catch (error) {
      console.error("Error fetching WhatsApp rights:", error);
    }
  };

  const saveWhatsappRights = async () => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/saveWhatsappRights1`,
        {
          checkedKeys2: checkedKeys2,
          user: user,
          compcode: user?.Comp_Code,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            token: user?.email,
          },
        }
      );

      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "WhatsApp Rights saved successfully.",
        });
        fetchWhatsappRights();
      }
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text:
          error?.response?.data?.message ||
          "Failed to save WhatsApp Rights. Please try again.",
      });
      console.error("Error saving WhatsApp rights:", error);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 p-3 sm:p-5 space-y-5">
      {/* Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
            <GrUserAdmin className="text-xl" />
          </div>
          <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-slate-800 dark:text-white">
            WHATSAPP RIGHTS
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <AButton
            type="button"
            variant="default"
            onClick={saveWhatsappRights}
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

      {/* Tree Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5">
        <RightsTree
          data={treeData}
          checkedKeys={checkedKeys2}
          expandedKeys={expandedKeys2}
          onCheck={setCheckedKeys2}
          onExpand={setExpandedKeys2}
        />
      </div>
    </main>
  );
};

export default UserRightsPage;

