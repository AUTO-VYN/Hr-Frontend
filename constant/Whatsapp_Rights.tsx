import React from "react";
import Image from "next/image";

export const treeData = [
  {
    title: "Payroll",
    url: "/autovyn/payroll",
    ShortCut: "alt+y",
    icon: (
      <div className="h-10 w-10 flex items-center justify-center rounded-lg cursor-pointer hover:text-gray-800 hover:duration-300 hover:ease-linear">
        <Image src="/sidebaricon/Payroll.png" alt="Autovyn" width={25} height={25} />
      </div>
    ),
    key: "2",
    children: [
      {
        title: "Masters |",
        key: "2.1",
        url: "/payroll/masters",
        children: [],
      },
      {
        title: "Recruitment Process |",
        key: "2.2",
        url: "/payroll/recruitment-process",
        children: [],
      },
      {
        title: "OnBoarding |",
        key: "2.3",
        url: "/payroll/onboarding",
        children: [],
      },
      {
        title: "HCM |",
        key: "2.4",
        url: "/payroll/hcm",
        children: [],
      },
      {
        title: "Attendance Punch |",
        key: "2.5",
        url: "/payroll/attendance-punch",
        children: [],
      },
      {
        title: "ARS |",
        key: "2.6",
        url: "/payroll/ars",
        children: [],
      },
      {
        title: "Payroll |",
        key: "2.8",
        url: "/payroll/payroll",
        children: [],
      },
      {
        title: "Reports |",
        key: "2.16",
        url: "/payroll/reports",
        children: [],
      },
      {
        title: "Excel Import |",
        key: "2.7",
        url: "/payroll/excel-import",
        children: [],
      },
      {
        title: "Compliance |",
        key: "2.9",
        url: "/payroll/compliance",
        children: [],
      },
      {
        title: "Loan & Advance |",
        key: "2.15",
        url: "/payroll/loan-advance",
        children: [],
      },
      {
        title: "Travel Claims |",
        key: "2.14",
        url: "/payroll/travel-claims",
        children: [],
      },
      {
        title: "Employee Gatepass |",
        key: "2.12",
        url: "/payroll/employee-gatepass",
        children: [],
      },
      {
        title: "Employee Exit Process |",
        key: "2.13",
        url: "/payroll/employee-exit-process",
        children: [],
      },
    ],
  },
];

