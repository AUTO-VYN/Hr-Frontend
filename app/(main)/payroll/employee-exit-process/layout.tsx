"use client";

import React from "react";
import { FormDataProvider } from "./Context/FormDataContext";

export default function EmployeeExitProcessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FormDataProvider>{children}</FormDataProvider>;
}

