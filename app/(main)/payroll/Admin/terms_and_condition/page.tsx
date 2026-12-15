"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import AButton from "@/components/atoms/Button";
import Eselect from "@/components/atoms/Eselect";
import Einput from "@/components/atoms/Einput";
import DataTable from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import { useToast } from "@/app/hooks/useToast";
import { ArrowLeft, FileText } from "lucide-react";

const Gatepass = () => {
  const user = useCurrentUser();
  const { toast } = useToast();

  const initaldata = {
    TERMS: "",
    SEGMENT_CODE: "",
    SEGMENT_DTL_CODE: "",
    TERMS_DTL: "",
    SEQ_NO: "",
    SRNO: "",
    SUB_SEQ_NO: "",
    Created_by: user?.name,
    TID: undefined as any,
  };

  const [formdata, setFormdata] = useState(initaldata);
  const [tabledata, setTabledata] = useState<any[]>([]);
  const [tabledata2, setTabledata2] = useState<any[]>([]);
  const [SegmentData, setSegmentData] = useState<any[]>([]);
  const [SegmentDataDtl, setSegmentDataDtl] = useState<any[]>([]);
  const [TermHeading, setTermHeading] = useState<any[]>([]);
  const [IsUpateDisabled, setIsUpateDisabled] = useState(true);
  const [IsSaveDisabled, setIsSaveDisabled] = useState(false);

  const [IsdtlUpateDisabled, setIsdtlUpateDisabled] = useState(true);
  const [IsdtlSaveDisabled, setIsdtlSaveDisabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const columns = [
    { Header: "TID", accessor: "TID", width: 10 },
    { Header: "TERMS", accessor: "TERMS", width: 10 },
    { Header: "SEGMENT", accessor: "SEGMENT_NAME", width: 10 },
    { Header: "Created By", accessor: "Created_By", width: 10 },
  ];

  const columns2 = [
    { Header: "TID", accessor: "TID", width: 10 },
    { Header: "SEGMENT", accessor: "SEGMENT_NAME", width: 10 },
    { Header: "TERMS HEADING", accessor: "TERMS_HEADING", width: 10 },
    { Header: "TERMS SUB HEADING", accessor: "TERMS_SUB_HEADING", width: 10 },
    {
      Header: "TERMS SUB-SUB HEADING",
      accessor: "TERMS_SUB_SUB_HEADING",
      width: 10,
    },
    { Header: "Created By", accessor: "Created_BY", width: 10 },
  ];

  const handleInputChange = (name: string, value: any) => {
    if (name === "TERMS_DTL") {
      const selected = TermHeading.find((item) => item.value === value);
      setFormdata((prev) => ({
        ...prev,
        TERMS_DTL: value,
        SRNO: selected?.SRNO || "",
      }));
    } else {
      setFormdata((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const resetForm = () => {
    setFormdata({
      TERMS: "",
      SEGMENT_CODE: "",
      SEGMENT_DTL_CODE: "",
      TERMS_DTL: "",
      SEQ_NO: "",
      SRNO: "",
      SUB_SEQ_NO: "",
      Created_by: user?.name,
      TID: undefined,
    });
  };

  const employeeview = async () => {
    if (!user?.Comp_Code) return;
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/ViewTIDMst`,
        {},
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setTabledata(result.data?.results || []);
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
    }
  };

  const DepartmentMaster = async () => {
    if (!user?.Comp_Code) return;
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/dashboards/Predata`,
        { branch: user?.branch },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setSegmentData(result.data.BR_SEGMENT_FORTID || []);
      setSegmentDataDtl(result.data.BR_SEGMENT_FORTIDDTL || []);
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
    }
  };

  const DtlDataView = async () => {
    if (!user?.Comp_Code) return;
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/ViewTIDDtl`,
        {},
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setTabledata2(result.data?.results || []);
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
    }
  };

  useEffect(() => {
    employeeview();
    DepartmentMaster();
    DtlDataView();
  }, [user?.Comp_Code]);

  const ShowTermHeadingData = async () => {
    if (!formdata?.SEGMENT_DTL_CODE) {
      setTermHeading([]);
      return;
    }
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/ShowTermHeadingData`,
        {
          branch: user?.branch,
          SEGMENT_CODE: formdata?.SEGMENT_DTL_CODE,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setTermHeading(result.data.results || []);
    } catch (error) {
      console.error("Error occurred while making the get request:", error);
    }
  };

  useEffect(() => {
    ShowTermHeadingData();
  }, [formdata?.SEGMENT_DTL_CODE]);

  const submitbtn = async () => {
    if (!formdata.SEGMENT_CODE) {
      toast({ title: "Please Select Segment", variant: "destructive" });
      return;
    }
    if (!formdata.TERMS) {
      toast({ title: "Please Enter Term Heading", variant: "destructive" });
      return;
    }
    try {
      setIsLoading(true);
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/SaveTermsnCondition`,
        { ...formdata },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      if (result.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Terms Heading added successfully.",
        });
        await employeeview();
        window.location.reload();
        resetForm();
      }
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: `${error.response?.data?.Message || "An error occurred"}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updatebtn = async () => {
    if (!formdata.SEGMENT_CODE) {
      toast({ title: "Please Select Segment", variant: "destructive" });
      return;
    }
    if (!formdata.TERMS) {
      toast({ title: "Please Enter Term Heading", variant: "destructive" });
      return;
    }
    try {
      setIsLoading(true);
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/UpdateTermsnCondition`,
        {
          SEGMENT_CODE: formdata.SEGMENT_CODE,
          TERMS: formdata?.TERMS,
          TID: formdata?.TID,
          Created_by: user?.name,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      if (result.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Terms Heading Updated successfully.",
        });
        await employeeview();
        window.location.reload();
        resetForm();
        setIsUpateDisabled(true);
        setIsSaveDisabled(false);
      }
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: `${error.response?.data?.Message || "An error occurred"}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const ondoubleclick = async (row: any) => {
    setFormdata((prev) => ({
      ...prev,
      TERMS: row.TERMS || "",
      SEGMENT_CODE: row.SEGMENT_CODE || "",
      Created_by: row.Created_By || user?.name,
      TID: row.TID,
    }));
    setIsUpateDisabled(false);
    setIsSaveDisabled(true);
  };

  const submitdtlbtn = async () => {
    if (!formdata.SEGMENT_DTL_CODE) {
      toast({ title: "Please Select Segment", variant: "destructive" });
      return;
    }
    if (!formdata.TERMS_DTL) {
      toast({ title: "Please Enter Term Heading", variant: "destructive" });
      return;
    }
    if (!formdata.SEQ_NO) {
      toast({ title: "Please Enter Term Sub Heading", variant: "destructive" });
      return;
    }
    try {
      setIsLoading(true);
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/SaveDtlTermsnCondition`,
        { ...formdata },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      if (result.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Terms Heading added successfully.",
        });
        resetForm();
      }
      await DtlDataView();
      window.location.reload();
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: `${error.response?.data?.Message || "An error occurred"}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updatedtlbtn = async () => {
    if (!formdata.SEGMENT_DTL_CODE) {
      toast({ title: "Please Select Segment", variant: "destructive" });
      return;
    }
    if (!formdata.TERMS_DTL) {
      toast({ title: "Please Enter Term Heading", variant: "destructive" });
      return;
    }
    if (!formdata.SEQ_NO) {
      toast({ title: "Please Enter Term Sub Heading", variant: "destructive" });
      return;
    }
    try {
      setIsLoading(true);
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/users/UpdateDtlTermsnCondition`,
        {
          SEGMENT_CODE: formdata.SEGMENT_DTL_CODE,
          TERMS_DTL: formdata?.TERMS_DTL,
          SEQ_NO: formdata?.SEQ_NO,
          SUB_SEQ_NO: formdata?.SUB_SEQ_NO,
          SRNO: formdata?.SRNO,
          TID: formdata?.TID,
          Created_by: user?.name,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      if (result.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Terms Heading Updated successfully.",
        });
        resetForm();
        setIsdtlUpateDisabled(true);
        setIsdtlSaveDisabled(false);
      }
      await DtlDataView();
      window.location.reload();
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: `${error.response?.data?.Message || "An error occurred"}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const ondoubleclick2 = async (row: any) => {
    setFormdata((prev) => ({
      ...prev,
      SEGMENT_DTL_CODE: row.SEGMENT_CODE || "",
      TERMS_DTL: row.MST_TID || "",
      SEQ_NO: row.TERMS_SUB_HEADING || "",
      SUB_SEQ_NO: row.TERMS_SUB_SUB_HEADING || "",
      Created_by: row.Created_By || user?.name,
      TID: row.TID,
    }));
    setIsdtlUpateDisabled(false);
    setIsdtlSaveDisabled(true);
  };

  return (
    <main className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 p-3 sm:p-5 space-y-5">
      <HashloaderComponent isLoading={isLoading} />

      {/* Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold uppercase text-slate-800 dark:text-white tracking-wide break-words">
              TERMS AND CONDITION
            </h1>
            <p className="text-md text-slate-500 dark:text-slate-400 break-words">
              The terms below outline your rights and responsibilities
            </p>
          </div>
        </div>

  
      </div>

      {/* Section 1: Terms Mst Data */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            Terms Mst Data
          </h2>
          <div className="flex items-center gap-2.5">
            <AButton
              type="button"
              variant="default"
              onClick={submitbtn}
              disabled={IsSaveDisabled}
              className="h-11 px-6 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold shadow-sm"
            >
              Save
            </AButton>
            <AButton
              type="button"
              variant="default"
              onClick={updatebtn}
              disabled={IsUpateDisabled}
              className="h-11 px-6 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white text-md font-semibold shadow-sm"
            >
              Update
            </AButton>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-12 xl:col-span-4 bg-[#F8FAFC] dark:bg-slate-800/60 rounded-2xl p-4 space-y-4">
            <Eselect
              name="SEGMENT_CODE"
              option={SegmentData}
              handleInputChange={handleInputChange}
              title="Segment"
              initialValue={formdata.SEGMENT_CODE}
              className="h-12 rounded-lg text-md"
            />

            <Einput
              title="Term Heading"
              type="text"
              handleInputChange={handleInputChange}
              name="TERMS"
              value={formdata.TERMS}
              className="h-12 rounded-lg text-md"
            />
          </div>

          <div className="col-span-12 xl:col-span-8 min-w-0 overflow-hidden">
            <DataTable
              columns={columns}
              data={tabledata}
              onRowDoubleClick={ondoubleclick}
              filterPosition="FilterData"
              numericFilterColumns={[]}
              height="300px"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Terms Dtl Data */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            Terms Dtl Data
          </h2>
          <div className="flex items-center gap-2.5">
            <AButton
              type="button"
              variant="default"
              onClick={submitdtlbtn}
              disabled={IsdtlSaveDisabled}
              className="h-11 px-6 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-md font-semibold shadow-sm"
            >
              Save
            </AButton>
            <AButton
              type="button"
              variant="default"
              onClick={updatedtlbtn}
              disabled={IsdtlUpateDisabled}
              className="h-11 px-6 rounded-lg bg-[#10B981] hover:bg-[#059669] text-white text-md font-semibold shadow-sm"
            >
              Update
            </AButton>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-12 xl:col-span-4 bg-[#F8FAFC] dark:bg-slate-800/60 rounded-2xl p-4 space-y-4">
            <Eselect
              name="SEGMENT_DTL_CODE"
              option={SegmentDataDtl}
              handleInputChange={handleInputChange}
              title="Segment"
              initialValue={formdata.SEGMENT_DTL_CODE}
              className="h-12 rounded-lg text-md"
            />

            <Eselect
              name="TERMS_DTL"
              option={TermHeading}
              handleInputChange={handleInputChange}
              title="Term Heading"
              initialValue={formdata.TERMS_DTL}
              className="h-12 rounded-lg text-md"
            />

            <Einput
              title="Term Sub Heading"
              type="text"
              name="SEQ_NO"
              value={formdata.SEQ_NO}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg text-md"
            />

            <Einput
              title="Term Sub-sub Heading"
              type="text"
              name="SUB_SEQ_NO"
              value={formdata.SUB_SEQ_NO}
              handleInputChange={handleInputChange}
              className="h-12 rounded-lg text-md"
            />
          </div>

          <div className="col-span-12 xl:col-span-8 min-w-0 overflow-hidden">
            <DataTable
              columns={columns2}
              data={tabledata2}
              onRowDoubleClick={ondoubleclick2}
              filterPosition="FilterData"
              numericFilterColumns={[]}
              height="300px"
            />
          </div>
        </div>
      </div>
    </main>
  );
};

export default Gatepass;
