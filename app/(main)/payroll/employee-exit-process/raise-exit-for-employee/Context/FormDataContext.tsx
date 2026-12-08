
"use client";

import React, {
  createContext,
  useState,
  useContext,
  useEffect,
} from "react";

import { useCurrentUser } from "@/app/hooks/use-current-user";

interface FormData {
  TRAN_ID: number | null;
  Emp_Name: string | null;
  Emp_Code: string | null;
  Email: string | null;
  Mobile_no: string | null;
  Designation: string | null;
  Department: string | null;
  Address: string | null;
  Joining_Date: string | null;
  Left_Date: string | null;
  Exit_Feedback: string | null;
  Notice_Period: string | null;
  HOD_Left_Date: string | null;
  Emp_Reason: string | null;
  Emp_Attachment: string | null;
  HOD_Reason: string | null;
  HOD_Attachment: string | null;
  Revoked_yes: string | null;
  Revoked_no: string | null;
  Email_yes: string | null;
  Email_no: string | null;
  NOC_HOD: string | null;
  NOC_no: string | null;
  HR_Reason: string | null;
  HR_Attachment: string | null;
  Actual_Left_Date: string | null;
  NOC_HR: string | null;
  Status: string | null;
  Created_by?: string | null;
  Id?: string | null;
  LOC_CODE?: string | null;
  flag?: boolean | null;
}

const initialFormData: FormData = {
  TRAN_ID: null,
  Emp_Name: null,
  Emp_Code: null,
  Email: null,
  Mobile_no: null,
  Designation: null,
  Department: null,
  Address: null,
  Joining_Date: null,
  Left_Date: null,
  Exit_Feedback: null,
  Notice_Period: null,
  HOD_Left_Date: null,
  Emp_Reason: null,
  Emp_Attachment: null,
  HOD_Reason: null,
  HOD_Attachment: null,
  Revoked_yes: null,
  Revoked_no: null,
  Email_yes: null,
  Email_no: null,
  NOC_HOD: null,
  NOC_no: null,
  HR_Reason: null,
  HR_Attachment: null,
  Actual_Left_Date: null,
  NOC_HR: null,
  Status: null,
  Created_by: null,
  Id: null,
  LOC_CODE: null,
  flag: null,
};

interface FormDataContextType {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
}

const FormDataContext = createContext<FormDataContextType>({
  formData: initialFormData,
  setFormData: () => {},
});

export const useFormData = () => useContext(FormDataContext);

interface FormDataProviderProps {
  children: React.ReactNode;
}

export const FormDataProvider: React.FC<FormDataProviderProps> = ({
  children,
}) => {
  const [formData, setFormData] = useState<FormData>(initialFormData);

  // useCurrentUser directly returns user
  const user = useCurrentUser();

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        Created_by: user.name || null,
        Id: user.id ? String(user.id) : null,
        LOC_CODE: user.branch ? String(user.branch) : null,
      }));
    }
  }, [user]);

  return (
    <FormDataContext.Provider value={{ formData, setFormData }}>
      {children}
    </FormDataContext.Provider>
  );
};

export default FormDataContext;
