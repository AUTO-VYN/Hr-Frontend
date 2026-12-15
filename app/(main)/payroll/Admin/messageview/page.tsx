"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import axios from "axios";
import Einput from "@/components/atoms/Einput";
import AButton from "@/components/atoms/Button";
import DataTable from "@/components/Templates/reacttable";
import CardView from "@/components/Templates/card";
import { CgSpinner } from "react-icons/cg";
import { FaWhatsapp } from "react-icons/fa";
import { ArrowLeft, Mail, MessageSquare, Megaphone } from "lucide-react";

const formatDate = (dateString: any) => {
  if (!dateString) return null;
  const date = new Date(dateString);

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");

  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const formattedHours = String(hours).padStart(2, "0");

  return `${day}/${month}/${year} ${formattedHours}:${minutes} ${ampm}`;
};

const columns = [
  { Header: "Mobile No", accessor: "ToFromPhoneNo" },
  { Header: "Message", accessor: "MsgText" },
  {
    Header: "Sent Time",
    accessor: "SentOrFailTime",
    Cell: ({ value }: any) => formatDate(value),
  },
  { Header: "MsgCategory", accessor: "MsgCategory" },
  { Header: "TemplateName", accessor: "TemplateName" },
  {
    Header: "Delivered Time",
    accessor: "DeliveredTime",
    Cell: ({ value }: any) => formatDate(value),
  },
  {
    Header: "Read Time",
    accessor: "ReadTime",
    Cell: ({ value }: any) => formatDate(value),
  },
];

const EmployeePage = () => {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [usedBalance, setUsedBalance] = useState(0);
  const [paymentRate, setPaymentRate] = useState<any>(null);

  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [countSummary, setCountSummary] = useState<any[]>([]);
  const [DATE_FROM, setDATE_FROM] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [DATE_TO, setDATE_TO] = useState(new Date().toISOString().slice(0, 10));
  const user = useCurrentUser();

  const TYPE_RATE: Record<string, number> = useMemo(() => {
    const safeNumber = (val: any, fallback: number) =>
      val === null || val === "" || Number(val) === 0
        ? fallback
        : Number(val);

    return {
      REGULAR: safeNumber(paymentRate?.REGULAR, 0.15),
      MARKETTING: safeNumber(paymentRate?.MARKETTING, 0.86),
      TOTALCOUNT: 0,
    };
  }, [paymentRate]);

  const calculateTotalBalance = () => {
    let total = 0;
    countSummary.forEach((item) => {
      const rate = TYPE_RATE[item.TYPE] || 0;
      total += (item.TotalCount || 0) * rate;
    });
    return total;
  };

  const handleTypeClick = (type: string) => {
    setSelectedType(type);

    if (type === "TOTALCOUNT") {
      setFilteredData(data);
      setUsedBalance(calculateTotalBalance());
      return;
    }

    let filtered: any[] = [];
    if (type === "MARKETTING") {
      filtered = data.filter(
        (item) => item.MsgCategory?.toLowerCase() === "marketing"
      );
    }
    if (type === "REGULAR") {
      filtered = data.filter(
        (item) => item.MsgCategory?.toLowerCase() !== "marketing"
      );
    }

    setFilteredData(filtered);

    const summaryItem = countSummary.find((item) => item.TYPE === type);
    const rate = TYPE_RATE[type] || 0;
    const total = summaryItem?.TotalCount || 0;
    setUsedBalance(total * rate);
  };

  const showapi = async () => {
    if (!DATE_FROM || !DATE_TO) return;
    if (!user?.Comp_Code) return;
    setIsLoading(true);
    try {
      setData([]);
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/MessageHistory`,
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
      setCountSummary(result.data.countSummary || []);
      setPaymentRate(result.data.paymentData?.[0] || null);
    } catch (error) {
      console.error("Error", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    showapi();
  }, [user?.Comp_Code]);

  const getPercent = (type: string) => {
    if (!paymentRate) return "";
    const val = Number(paymentRate[type]);
    if (!val || isNaN(val)) {
      return type === "MARKETTING" ? "0.86" : "0.15";
    }
    return val.toFixed(2);
  };

  const summaryCardConfig: Record<string, any> = {
    MARKETTING: {
      type: "MARKETTING",
      gradient: "from-orange-500 to-amber-500",
      icon: <Megaphone className="w-6 h-6 text-white" />,
      percent: getPercent("MARKETTING"),
    },
    REGULAR: {
      type: "REGULAR",
      gradient: "from-blue-600 to-indigo-500",
      icon: <Mail className="w-6 h-6 text-white" />,
      percent: getPercent("REGULAR"),
    },
    TOTALCOUNT: {
      type: "TOTALCOUNT",
      gradient: "from-emerald-500 to-green-500",
      icon: <MessageSquare className="w-6 h-6 text-white" />,
      percent: "",
    },
  };

  const summaryCards = (countSummary || [])
    .map((item) => {
      const config = summaryCardConfig[item.TYPE];
      if (!config) return null;
      return {
        ...config,
        count: item.TotalCount ?? 0,
      };
    })
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 p-3 sm:p-5 space-y-5">
      {/* Header & Date Filter Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
              <FaWhatsapp className="text-2xl" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold uppercase tracking-wide text-slate-800 dark:text-white">
              WHATSAPP MESSAGES VIEW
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
                onClick={() => handleTypeClick(card.type)}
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
                  {card.percent && (
                    <span className="text-md opacity-90">({card.percent})</span>
                  )}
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
              Used Balance{" "}
              {selectedType === "TOTALCOUNT" ? "(TOTAL)" : `(${selectedType})`}
            </span>
            <span className="font-bold text-lg">
              ₹ {usedBalance.toFixed(2)}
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

