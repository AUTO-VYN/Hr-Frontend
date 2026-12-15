"use client";

import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import HashloaderComponent from "@/components/Templates/hashloader";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import { treeData } from "@/constant/modules";
import { UbR } from "@/constant/modules";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowLeft, Minus, Plus, RefreshCw, Save, Search, Shield, Users, X } from "lucide-react";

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
  treeData,
  checkedKeys,
  expandedKeys,
  onCheck,
  onExpand,
}: {
  treeData: any[];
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
        <div key={key} style={{ paddingLeft: level > 0 ? 20 : 0 }}>
          <div className="flex items-center gap-2 py-1.5">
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
              className="text-md text-slate-700 dark:text-slate-200 cursor-pointer select-none"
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

  return <div className="space-y-0.5">{renderNodes(treeData || [])}</div>;
};

function showSideAlert(message: any, type: any) {
  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });
  Toast.fire({ icon: type, title: message });
}

interface Approver2Props {
  isDialogMode?: boolean;
}

const MasterRightPage = ({ isDialogMode = false }: Approver2Props) => {
  const user = useCurrentUser();
  const [isLoading, setIsLoading] = useState(false);
  const [list, setList] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredList, setFilteredList] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedName, setSelectedName] = useState("");
  const [checkedKeysModule, setCheckedKeysModule] = useState<any[]>([]);
  const [expandedKeysModule, setExpandedKeysModule] = useState<any[]>([]);
  const [checkedKeysUser, setCheckedKeysUser] = useState<any[]>([]);
  const [expandedKeysUser, setExpandedKeysUser] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");

  const headers = {
    compcode: user?.Comp_Code,
    name: user?.name,
    token: user?.email,
  };

  const fetchList = async () => {
    if (!user?.Comp_Code) return;
    try {
      setIsLoading(true);
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/fetchList`,
        {},
        { headers }
      );
      setList(res?.data?.Result || []);
      setFilteredList(res?.data?.Result || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, [user?.Comp_Code]);

  const handleSearchChange = (_name: string, value: string) => {
    const query = (value || "").toLowerCase();
    setSearchTerm(value || "");
    setFilteredList(
      list.filter((item) => item.MISC_NAME.toLowerCase().includes(query))
    );
  };

  const handleAddName = async () => {
    if (!newName.trim()) {
      showSideAlert("Please Enter The Name.", "warning");
      return;
    }
    try {
      setIsLoading(true);
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/addName`,
        { misc_name: newName },
        { headers }
      );
      if (res.data.success) {
        showSideAlert("Name added successfully", "success");
        setNewName("");
        setIsDialogOpen(false);
        await fetchList();
      }
    } catch (e: any) {
      showSideAlert(
        e?.response?.data?.message || "Something went wrong",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectName = async (item: any) => {
    setSelectedId(item.ID);
    setSelectedName(item.MISC_NAME);
    try {
      setIsLoading(true);
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/findRights`,
        { ID: item.ID },
        { headers }
      );
      setCheckedKeysModule(res?.data?.Result?.ModuleRights || []);
      setCheckedKeysUser(res?.data?.Result?.UserWiseRights || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedId) {
      showSideAlert("Please select a name first.", "warning");
      return;
    }
    try {
      setIsLoading(true);
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/saveRights`,
        {
          ID: selectedId,
          MISC_NAME: selectedName,
          ModuleRights: checkedKeysModule,
          UserWiseRights: checkedKeysUser,
        },
        { headers }
      );
      if (res.data.success) {
        showSideAlert("Rights saved successfully", "success");
      }
    } catch (e: any) {
      showSideAlert(
        e?.response?.data?.message || "Something went wrong",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    await fetchList();
    if (selectedId) {
      await handleSelectName({ ID: selectedId, MISC_NAME: selectedName });
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 p-3 sm:p-5 space-y-5">
      <HashloaderComponent isLoading={isLoading} />

      {/* Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white tracking-wide">
              Master User Rights
            </h1>
            <p className="text-md text-slate-500 dark:text-slate-400">
              Manage user permissions &amp; module access
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <AButton
            type="button"
            variant="outline"
            onClick={handleRefresh}
            className="h-11 px-4 rounded-lg text-md font-medium flex items-center gap-2 shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </AButton>

          <AButton
            type="button"
            variant="default"
            onClick={handleSave}
            disabled={!selectedId}
            className={`h-11 px-4 rounded-lg text-md font-semibold flex items-center gap-2 shadow-sm ${
              selectedId
                ? "bg-[#10B981] hover:bg-[#059669] text-white"
                : "bg-slate-300 dark:bg-slate-700 text-slate-500 cursor-not-allowed"
            }`}
          >
            <Save className="w-4 h-4" />
            Save Rights
          </AButton>

       
        </div>
      </div>

      {/* 3-Column Content Grid */}
      <div className="grid grid-cols-12 gap-5">
        {/* COL 1: USER LIST */}
        <div className="col-span-12 md:col-span-4 lg:col-span-3 h-[620px] rounded-2xl shadow-md bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
          <div className="p-4 space-y-3 bg-slate-50/70 dark:bg-slate-800/50">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                User List
              </h2>
              <span className="ml-auto text-md font-semibold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
                {filteredList.length}
              </span>
            </div>

            <AButton
              type="button"
              variant="default"
              onClick={() => setIsDialogOpen(true)}
              className="w-full h-11 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add New User
            </AButton>
          </div>

          <div className="px-4 py-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
              <Einput
                type="text"
                name="searchUsers"
                value={searchTerm}
                handleInputChange={handleSearchChange}
                placeholder="Search users..."
                className="h-12 rounded-lg pl-9 text-md"
              />
            </div>
          </div>

          <ul className="overflow-y-auto flex-1 divide-y divide-slate-100 dark:divide-slate-800">
            {filteredList.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                <Users className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-md">No users found</p>
              </div>
            ) : (
              filteredList.map((item) => {
                const isSelected = selectedId === item.ID;
                return (
                  <li
                    key={item.ID}
                    onClick={() => handleSelectName(item)}
                    className={`cursor-pointer px-4 py-3.5 transition-all flex items-center gap-3 ${
                      isSelected
                        ? "bg-indigo-50 dark:bg-indigo-900/30 border-l-4 border-l-indigo-600"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/60 border-l-4 border-l-transparent"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-md font-bold shrink-0 ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {item.MISC_NAME.charAt(0).toUpperCase()}
                    </div>
                    <span
                      className={`capitalize font-semibold text-md truncate ${
                        isSelected
                          ? "text-indigo-700 dark:text-indigo-300"
                          : "text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {item.MISC_NAME}
                    </span>
                    {isSelected && (
                      <div className="ml-auto w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>

        {/* COL 2: MODULE RIGHTS */}
        <div className="col-span-12 md:col-span-4 lg:col-span-4 h-[620px] rounded-2xl shadow-md bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
          <div className="px-5 py-4 bg-slate-50/70 dark:bg-slate-800/50 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                Module Rights
              </h2>
              <p className="text-md text-slate-500 dark:text-slate-400">
                Configure module access permissions
              </p>
            </div>
          </div>

          <div className="overflow-y-auto flex-1 p-4">
            <RightsTree
              treeData={treeData}
              onCheck={setCheckedKeysModule}
              onExpand={setExpandedKeysModule}
              checkedKeys={checkedKeysModule}
              expandedKeys={expandedKeysModule}
            />
          </div>
        </div>

        {/* COL 3: USER WISE RIGHTS */}
        <div className="col-span-12 md:col-span-4 lg:col-span-5 h-[620px] rounded-2xl shadow-md bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
          <div className="px-5 py-4 bg-slate-50/70 dark:bg-slate-800/50 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                User Wise Rights
              </h2>
              <p className="text-md text-slate-500 dark:text-slate-400">
                Set user-specific permissions
              </p>
            </div>
          </div>

          <div className="overflow-y-auto flex-1 p-4">
            <RightsTree
              treeData={UbR}
              onCheck={setCheckedKeysUser}
              onExpand={setExpandedKeysUser}
              checkedKeys={checkedKeysUser}
              expandedKeys={expandedKeysUser}
            />
          </div>
        </div>
      </div>

      {/* ADD NAME MODAL */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-full max-w-md p-0 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border-none">
          <div className="px-6 py-5 bg-slate-50 dark:bg-slate-800">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" />
                Add New User
              </DialogTitle>
              <p className="text-md text-slate-500 dark:text-slate-400">
                Enter the name to create a new user profile
              </p>
            </DialogHeader>
          </div>

          <DialogDescription className="p-6">
            <div className="space-y-5">
              <Einput
                title="User Name *"
                type="text"
                name="misc_name"
                value={newName}
                handleInputChange={(_: any, value: any) => setNewName(value)}
                className="h-12 rounded-lg text-md"
              />

              <div className="flex gap-3 pt-2">
                <AButton
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setNewName("");
                    setIsDialogOpen(false);
                  }}
                  className="flex-1 h-11 rounded-lg text-md font-semibold flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </AButton>
                <AButton
                  type="button"
                  variant="default"
                  onClick={handleAddName}
                  className="flex-1 h-11 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center justify-center gap-2 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add User
                </AButton>
              </div>
            </div>
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MasterRightPage;

