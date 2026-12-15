"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import axios from "axios";
import Einput from "@/components/atoms/Einput";
import AButton from "@/components/atoms/Button";
import DataTable from "@/components/Templates/reacttable";
import CardView from "@/components/Templates/card";
import { CgSpinner } from "react-icons/cg";
import { GrUserAdmin } from "react-icons/gr";
import { ArrowLeft, CreditCard, Fingerprint, Sigma } from "lucide-react";

const EmployeePage = () => {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [usedAmount, setUsedAmount] = useState(0);
  const [paymentRate, setPaymentRate] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [countSummary, setCountSummary] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [DATE_FROM, setDATE_FROM] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [DATE_TO, setDATE_TO] = useState(new Date().toISOString().slice(0, 10));
  const user = useCurrentUser();

  const columns = useMemo(
    () => [
      { Header: "Value", accessor: "Value" },
      { Header: "User Name", accessor: "LoginUser" },
      {
        Header: "TYPE",
        accessor: "MappedType",
        Cell: ({ value }: any) => (
          <span
            className={`px-3 py-1 rounded-full text-md font-semibold ${
              value === "AADHAAR"
                ? "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300"
                : "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
            }`}
          >
            {value}
          </span>
        ),
      },
      { Header: "DATE", accessor: "Date" },
    ],
    []
  );

  const showapi = async () => {
    if (!DATE_FROM || !DATE_TO) return;
    if (!user?.Comp_Code) return;
    setIsLoading(true);
    try {
      setData([]);
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/AadhaarPanMessageHistory`,
        {
          Loc_code: user?.branch,
          DATE_FROM,
          DATE_TO,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
            token: user?.email,
          },
        }
      );
      setData(result.data.data || []);
      setFilteredData(result.data.data || []);
      setCountSummary(result.data.countSummary || []);
      setPaymentRate(result.data.paymentData?.[0] || null);
      setSelectedType(null);
      setUsedAmount(0);
    } catch (error) {
      console.error("Error", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    showapi();
  }, [user?.Comp_Code]);

  const getRate = (type: string) => {
    const defaultRate: Record<string, number> = {
      AADHAAR: 1.18,
      PAN: 0.86,
    };

    if (type === "TOTAL") return 0;
    if (!paymentRate) return defaultRate[type] || 0;
    const apiRate = Number(paymentRate[type]);
    if (!apiRate || isNaN(apiRate)) {
      return defaultRate[type] || 0;
    }
    return apiRate;
  };

  const totalUsedAmount = countSummary.reduce((total, item) => {
    const rate = getRate(item.Type);
    return total + (item.Count || 0) * rate;
  }, 0);

  const summaryCardConfig: Record<string, any> = {
    AADHAAR: {
      type: "AADHAAR",
      gradient: "from-orange-500 to-amber-500",
      icon: <Fingerprint className="w-6 h-6 text-white" />,
    },
    PAN: {
      type: "PAN",
      gradient: "from-blue-600 to-indigo-500",
      icon: <CreditCard className="w-6 h-6 text-white" />,
    },
    TOTAL: {
      type: "TOTAL",
      gradient: "from-emerald-500 to-green-500",
      icon: <Sigma className="w-6 h-6 text-white" />,
    },
  };

  const summaryCards = (countSummary || [])
    .map((item) => {
      const config = summaryCardConfig[item.Type];
      if (!config) return null;
      return {
        ...config,
        count: item.Count ?? 0,
        rate: getRate(item.Type),
      };
    })
    .filter(Boolean);

  const handleCardClick = (type: string) => {
    setSelectedType(type);

    if (type === "TOTAL") {
      setFilteredData(data);
      setUsedAmount(totalUsedAmount);
      return;
    }

    const filtered = data.filter((row) => row.MappedType === type);
    setFilteredData(filtered);

    const summary = countSummary.find((item) => item.Type === type);
    const count = summary?.Count || 0;
    const rate = getRate(type);
    setUsedAmount(count * rate);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 p-3 sm:p-5 space-y-5">
      {/* Header & Date Filter Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
              <GrUserAdmin className="text-xl" title="Payroll" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-slate-800 dark:text-white">
              AADHAAR &amp; PAN API FETCH VIEW
            </h1>
          </div>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-4 md:col-span-3">
            <Einput
              title="Date From"
              type="date"
              name="DATE_FROM"
              value={DATE_FROM}
              handleInputChange={(_name: string, value: string) =>
                setDATE_FROM(value)
              }
              className="h-12 rounded-lg text-md"
            />
          </div>

          <div className="sm:col-span-4 md:col-span-3">
            <Einput
              title="Date To"
              type="date"
              name="DATE_TO"
              value={DATE_TO}
              handleInputChange={(_name: string, value: string) =>
                setDATE_TO(value)
              }
              className="h-12 rounded-lg text-md"
            />
          </div>

          <div className="sm:col-span-4 md:col-span-2">
            <AButton
              type="button"
              variant="default"
              onClick={showapi}
              disabled={isLoading}
              className="w-full h-12 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold flex items-center justify-center shadow-sm"
            >
              {isLoading ? (
                <CgSpinner className="animate-spin text-xl text-white" />
              ) : (
                "Show"
              )}
            </AButton>
          </div>
        </div>
      </div>

      {/* Summary Cards via CardView */}
      {summaryCards.length > 0 && (
        <CardView
          data={summaryCards}
          renderCard={(card: any) => {
            const isSelected = selectedType === card.type;
            return (
              <div
                key={card.type}
                onClick={() => handleCardClick(card.type)}
                className={`rounded-2xl bg-gradient-to-r ${card.gradient} p-5 text-white shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-4 ${
                  isSelected ? "ring-4 ring-indigo-300 scale-[1.01]" : ""
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  {card.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-md font-semibold uppercase tracking-wide opacity-90">
                    {card.type}
                  </p>
                  <p className="text-3xl font-bold leading-tight">
                    {card.count}
                  </p>
                  <span className="text-md opacity-90">
                    {card.type === "TOTAL" ? "0" : `(₹ ${card.rate})`}
                  </span>
                </div>
              </div>
            );
          }}
        />
      )}

      {/* Table Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-4">
        {selectedType && (
          <div className="px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200 flex flex-wrap items-center gap-2">
            <span className="font-semibold text-lg">
              Used Amount ({selectedType}) :
            </span>
            <span className="font-bold text-lg">
              ₹ {usedAmount.toFixed(2)}
            </span>
          </div>
        )}

        <div className="min-w-0 overflow-hidden">
          <DataTable
            columns={columns}
            data={filteredData}
            showTopSearch={true}
            searchPlaceholder="Search..."
            showExcelExport={true}
            showColumnFilters={true}
            showPageSizeInFooter={true}
            resetFilters={true}
            
          />
        </div>
      </div>
    </div>
  );
};

export default EmployeePage;
