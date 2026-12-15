"use client";

import React, { useEffect, useState, useRef } from "react";
import ServiceTablePagination from "@/components/Templates/reacttable";
import Einput from "@/components/atoms/Einput";
import AButton from "@/components/atoms/Button";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import Swal from "sweetalert2";
import { AddMaster1, FindMaster } from "@/action/masters";
import { useRouter, useSearchParams } from "next/navigation";
import HashloaderComponent from "@/components/Templates/hashloader";
import Eselect from "@/components/atoms/Eselect";
import axios from "axios";
import { list, type MiscMasterField } from "../MasterList";
import ATextArea from "@/components/atoms/textArea";
import { GrUserAdmin } from "react-icons/gr";
import MiscellaneousMasterImport from "./MiscellaneousMasterImport";

const monthsArray = [
  { label: "Apr", value: "4" },
  { label: "May", value: "5" },
  { label: "Jun", value: "6" },
  { label: "Jul", value: "7" },
  { label: "Aug", value: "8" },
  { label: "Sep", value: "9" },
  { label: "Oct", value: "10" },
  { label: "Nov", value: "11" },
  { label: "Dec", value: "12" },
  { label: "Jan", value: "1" },
  { label: "Feb", value: "2" },
  { label: "Mar", value: "3" },
];

type formData = {
  [key: string]: string | number | null;
  UTD: number | null;
  Misc_Code: number | null;
  Misc_Name: string | null;
  MISC_NUM2: string | null;
  Misc_Abbr: string | null;
  Misc_Dtl1: string | null;
  Misc_Dtl2: string | null;
  Misc_Dtl3: string | null;
  Misc_Add1: string | null;
  Misc_Add2: string | null;
  Misc_Add3: string | null;
  Exp_Date: string | null;
  Join_Date: number | null;
  Birth_Date: number | null;
  Misc_Type: number | null;
  Misc_HOD: number | null;
  Tally_Vch: number | null;
  SPL_REM: number | null;
  Server_Id: number | null;
};

interface Approver2Props {
  isDialogMode?: boolean;
}

export default function MiscellaneousMastersPage({
  isDialogMode = false,
}: Approver2Props) {
  const columns1 = [
    { Header: "UTD", accessor: "UTD" },
    { Header: "SR. No.", accessor: "Misc_Code" },
    { Header: "Name", accessor: "Misc_Name" },
    { Header: "Abbr", accessor: "Misc_Abbr" },
  ];

  const [columns, setcolumns] = useState<any[]>(columns1);
  const searchParams = useSearchParams();
  const uomFlag = searchParams.get("uomFlag");
  const OfferFlag = searchParams.get("OfferFlag");
  const router = useRouter();

  const user: any = useCurrentUser();
  const [Subpayment, setSubpayment] = useState<any[]>([]);
  const [data, setData] = useState<any[]>([]);
  const [Gh, setGh] = useState<any[]>([]);
  const [Tl, setTl] = useState<any[]>([]);
  const [Dse, setDse] = useState<any[]>([]);
  const [AddOnOption, setAddOnOption] = useState<any[]>([]);
  const [accName, setAccName] = useState<any[]>([]);
  const [regionName, setRegionName] = useState<any[]>([]);
  const [designationOptions, setDesignationOptions] = useState<any[]>([]);
  const designationOptionsRef = useRef<any[]>([]);

  const appHomeModuleOptions = [
    { label: "payroll", value: "payroll" },
    { label: "fuel", value: "fuel" },
    { label: "Demo car Gatepass", value: "Demo car Gatepass" },
    { label: "Employee Gatepass", value: "Employee Gatepass" },
  ];

  const DiscTypeOption = [
    { label: "CONSUMER", value: "CONSUMER" },
    { label: "CORPORATE", value: "CORPORATE" },
    { label: "EXCHANGE", value: "EXCHANGE" },
  ];

  const [misctype, setMisctype] = useState<any>({ id: "", name: "" });

  const MechanicCategory = [
    { label: "Sales", value: "1" },
    { label: "Service", value: "2" },
    { label: "Bodyshop", value: "3" },
  ];

  function getCurrentDate(monthsBack = 0) {
    const today = new Date();
    today.setMonth(today.getMonth() - monthsBack);
    const year = today.getFullYear();
    let month: string | number = today.getMonth() + 1;
    let day: string | number = today.getDate();
    if (month < 10) month = "0" + month;
    if (day < 10) day = "0" + day;
    return `${year}-${month}-${day}`;
  }

  const initialFormData: formData = {
    UTD: null,
    Misc_Code: null,
    Misc_Name: null,
    MISC_NUM2: null,
    Misc_Abbr: null,
    Misc_Dtl1: null,
    Misc_Dtl2: null,
    Misc_Dtl3: null,
    Misc_Add1: null,
    Misc_Add2: null,
    Misc_Add3: null,
    Exp_Date: null,
    Join_Date: null,
    Birth_Date: null,
    Misc_Type: null,
    Misc_HOD: null,
    Tally_Vch: null,
    SPL_REM: null,
    Server_Id: null,
  };

  const [formData, setFormData] = useState<formData>(initialFormData);
  const [name, setName] = useState("");
  const [saveDisabled, setSaveDisabled] = useState(false);
  const [updateDisabled, setUpdateDisabled] = useState(true);
  const [isLoading, setisLoading] = useState(false);
  const [rowClicked, setRowClicked] = useState(false);

  const handleRowDoubleClick = (row: any) => {
    setFormData({
      ...row,
      Join_Date: row.Join_Date ? new Date(row.Join_Date).toISOString() : null,
      Birth_Date: row.Birth_Date
        ? new Date(row.Birth_Date).toISOString()
        : null,
    });
    setRowClicked(true);
    setUpdateDisabled(false);
    setSaveDisabled(true);
  };

  const fetchDataPayMent = async (item: any) => {
    const responce = await FindMaster({ Misc_Type: item.id }, user);
    const extractedData = (responce?.data?.MiscMst || []).map((it: any) => ({
      value: it.Misc_Code?.toString(),
      label: it.Misc_Name?.toString(),
    }));
    setSubpayment(extractedData);
  };

  const fetchtabledata = async (item: any) => {
    if (item.id == 636) {
      fetchDataPayMent({ id: 635 });
    }
    const responce = await FindMaster({ Misc_Type: item.id }, user);
    setData(responce?.data?.MiscMst || []);
    setName(item.name || "");
  };

  const formatDateForInput = (date: any) => {
    if (!date) return "";
    return new Date(date).toISOString().split("T")[0];
  };

  useEffect(() => {
    if (uomFlag == "1") {
      setisLoading(true);
      const a = { id: 72, name: "UOM Master" };
      setMisctype(a);
      fetchtabledata(a);
      setisLoading(false);
    } else if (OfferFlag == "1") {
      setisLoading(true);
      const b = { id: 622, name: "Offer Master" };
      setMisctype(b);
      fetchtabledata(b);
      setisLoading(false);
    }
  }, []);

  const [lastSelectedItem, setLastSelectedItem] = useState<any>(null);
  const [selectedName, setSelectedName] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [Location, setLocation] = useState<any[]>([]);

  const ReasonType = [
    { label: "Lost Sale", value: "1" },
    { label: "Cancellation", value: "2" },
  ];

  const [amountAddOnOptions] = useState([
    { value: "0", label: "Not Impact" },
    { value: "1", label: "Add Amount" },
    { value: "2", label: "Subtract Amount" },
  ]);

  const PostingLinkOptions = [
    { value: "1", label: "Insurance Payable A/c" },
    { value: "2", label: "Extended Warranty Payable A/c" },
    { value: "3", label: "RTO Payable A/c (Permanent)" },
    { value: "4", label: "RTO Payable A/c (Temp)" },
    { value: "5", label: "Fastag Payable A/c" },
    { value: "6", label: "HP Payable A/c" },
    { value: "7", label: "DIMS Charges" },
    { value: "8", label: "Parking Tax Payable A/c" },
    { value: "9", label: "Non MGA Gearbox Payable A/c" },
    { value: "10", label: "Non MGA Other Payable A/c" },
    { value: "11", label: "Nexa/Auto Card Pyable A/c" },
    { value: "12", label: "CNG Kit Payable A/c" },
    { value: "13", label: "MeterPatti/Eaching" },
    { value: "14", label: "TCS Payable A/c" },
    { value: "15", label: "Credit Card Charges Payable A/c" },
    { value: "16", label: "RC Card Charges Payable A/c" },
    { value: "17", label: "Choice No. Charges Payable A/c" },
    { value: "18", label: "PAN Card Charges Payable A/c" },
    { value: "19", label: "CCP Charges Payable A/c" },
  ];

  const handleClick = (item: any) => {
    try {
      setisLoading(true);
      setShowForm(true);
      setRowClicked(false);
      setSelectedName(item.name);
      setLastSelectedItem(item);
      if (item.id == 621 || item.id == 620 || item.id == 619) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          { Header: "Abbr", accessor: "Misc_Abbr" },
          { Header: "Parent", accessor: "Misc_Dtl1" },
          {
            Header: "DOJ",
            accessor: "Join_Date",
            Cell: ({ value }: any) => {
              const date = new Date(value);
              const formattedDate = date.toLocaleDateString("en-GB");
              return (
                <span>
                  {formattedDate == "01/01/1970" ? null : formattedDate}
                </span>
              );
            },
          },
        ]);
      } else if (item.id == 623) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          { Header: "Lower Limit", accessor: "Misc_Add1" },
          {
            Header: "Mnth",
            accessor: (row: any) => {
              const monthObject = monthsArray.find(
                (month) => month.value === row.Misc_Add2
              );
              return monthObject ? monthObject.label : "";
            },
          },
          { Header: "Year", accessor: "Misc_Dtl1" },
        ]);
      } else if (item.id == 629) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          { Header: "Abbr", accessor: "Misc_Abbr" },
          { Header: "Table", accessor: "Misc_Add1" },
        ]);
      } else if (item.id == 647) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Module Code", accessor: "Misc_Abbr" },
          { Header: "Doc Name", accessor: "Misc_Name" },
          { Header: "Sequence Number", accessor: "Misc_Dtl1" },
        ]);
      } else if (item.id == 648) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          {
            Header: "Reason",
            accessor: "Misc_HOD",
            Cell: ({ value }: any) => {
              const reason = ReasonType.find(
                (it) => it.value === String(value)
              );
              return reason ? reason.label : value;
            },
          },
          { Header: "Name", accessor: "Misc_Name" },
        ]);
      } else if (item.id == 650) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          {
            Header: "Main",
            accessor: "Misc_HOD",
            Cell: ({ value }: any) => {
              const reason = AddOnOption.find(
                (it) => it.value === String(value)
              );
              return reason ? reason.label : value;
            },
          },
        ]);
      } else if (item.id == 85) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          {
            Header: "A/C Location",
            accessor: "Misc_HOD",
            Cell: ({ value }: any) => {
              const reason = accName.find((it) => it.value === String(value));
              return reason ? reason.label : value;
            },
          },
          {
            Header: "Region",
            accessor: "Server_Id",
            Cell: ({ value }: any) => {
              const reason = regionName.find(
                (it) => it.value === String(value)
              );
              return reason ? reason.label : value;
            },
          },
        ]);
      } else if (item.id == 649) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          { Header: "Abbr", accessor: "Misc_Abbr" },
          {
            Header: "Amount Add-On Type",
            accessor: "Misc_Dtl1",
            Cell: ({ value }: any) => {
              const opt = amountAddOnOptions.find(
                (o) => o.value === String(value)
              );
              return opt ? opt.label : value;
            },
          },
          {
            Header: "Is Mandatory",
            accessor: "Misc_Dtl2",
            Cell: ({ value }: any) =>
              value === "1" || value === 1 ? "Yes" : "No",
          },
          {
            Header: "Posting Link",
            accessor: "Misc_HOD",
            Cell: ({ value }: any) => {
              const opt = PostingLinkOptions.find(
                (o) => o.value === String(value)
              );
              return opt ? opt.label : value;
            },
          },
        ]);
      } else if (item.id == 651) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          { Header: "Message", accessor: "SPL_REM" },
        ]);
      } else if (item.id == 656) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "EmpMst Fields Name", accessor: "Misc_Name" },
          { Header: "EMP Misc Type", accessor: "Misc_HOD" },
        ]);
      } else if (item.id == 660) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          { Header: "Linking With Insurance Master", accessor: "Misc_HOD" },
        ]);
      } else if (item.id == 664) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Doc Name", accessor: "Misc_Name" },
          { Header: "Module Code", accessor: "Misc_Abbr" },
          { Header: "Sequence Number", accessor: "Misc_Dtl1" },
        ]);
      } else if (item.id == 665) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          { Header: "Abbreviation Name", accessor: "Misc_Abbr" },
          {
            Header: "Can Delete",
            accessor: "SPL_REM",
            Cell: ({ value }: any) => (
              <span>{value === "1" ? "No" : "Yes"}</span>
            ),
          },
        ]);
      } else if (item.id == 610) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          { Header: "Abbr", accessor: "Misc_Abbr" },
          { Header: "Salary Register Mapping", accessor: "Misc_Add1" },
        ]);
      } else if (item.id == 681) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Field Name", accessor: "Misc_Name" },
          {
            Header: "Auto Create on Import",
            accessor: "Misc_HOD",
            Cell: ({ value }: any) => (
              <span>{value == "1" || value == 1 ? "Yes" : "No"}</span>
            ),
          },
        ]);
      } else if (item.id == 682) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          { Header: "Value (Abbr)", accessor: "Misc_Abbr" },
          { Header: "Max KM Range", accessor: "Misc_Add1" },
          { Header: "Maximum KM From Showroom", accessor: "Misc_Add2" },
        ]);
      } else if (item.id == 685) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
        ]);
      } else if (item.id == 32) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          {
            Header: "Location",
            accessor: "Misc_Abbr",
            Cell: ({ value }: any) => {
              const g = accName.find((o: any) => o.value === String(value));
              return <span>{g ? g.label : value}</span>;
            },
          },
          {
            Header: "Category",
            accessor: "Misc_HOD",
            Cell: ({ value }: any) => {
              const c = MechanicCategory.find(
                (o) => o.value === String(value)
              );
              return <span>{c ? c.label : value}</span>;
            },
          },
        ]);
      } else if (item.id == 689) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          { Header: "Abbr", accessor: "Misc_Abbr" },
          {
            Header: "Designation",
            accessor: "Misc_Dtl3",
            Cell: ({ value }: any) => {
              if (!value) return "";
              const codes = String(value)
                .split(",")
                .map((c: string) => c.trim())
                .filter(Boolean);
              const dList = designationOptionsRef.current.length
                ? designationOptionsRef.current
                : designationOptions;
              if (dList.length > 1 && codes.length >= dList.length) {
                return (
                  <span className="font-semibold text-indigo-600">
                    ALL DESIGNATION
                  </span>
                );
              }
              const names = codes.map((code: string) => {
                const found = dList.find(
                  (d: any) => String(d.value) === code || d.label === code
                );
                return found ? found.label : code;
              });
              return <span>{names.join(", ")}</span>;
            },
          },
          { Header: "Module", accessor: "Misc_Dtl2" },
        ]);
      } else if (item.id == 693) {
        setcolumns([
          { Header: "UTD", accessor: "UTD" },
          { Header: "SR. No.", accessor: "Misc_Code" },
          { Header: "Name", accessor: "Misc_Name" },
          {
            Header: "Disc. Type",
            accessor: "Misc_Dtl1",
            Cell: ({ value }: any) => {
              const c = DiscTypeOption.find((o) => o.value === String(value));
              return <span>{c ? c.label : value}</span>;
            },
          },
        ]);
      } else {
        setcolumns(columns1);
      }

      setMisctype(item);
      fetchtabledata(item);
      setFormData(initialFormData);
    } finally {
      setisLoading(false);
    }
  };

  const handleInputChange = (name: any, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleupdate = async () => {
    if (user?.branch?.length > 1) {
      Swal.fire({
        icon: "warning",
        title: "Multi Location",
        text: "You are currently in Multi Location mode. Please switch to Single Location mode to continue.",
      });
      return;
    }
    const missingField = activeFields.find(
      (field) => field.required && !String(formData[field.key] ?? "").trim()
    );
    if (missingField) {
      await Swal.fire({
        icon: "warning",
        title: "Please Ensure",
        text: `${missingField.label} can not be Empty`,
      });
      return;
    }
    const payload = {
      Created_by: user?.name,
      MiscMst: formData,
    };
    setisLoading(true);
    let response;
    try {
      response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/master/updateMaster1/${formData?.UTD}`,
        payload,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setisLoading(false);
    } catch (e: any) {
      setisLoading(false);
      Swal.fire({
        icon: "warning",
        title: "Wait!",
        text:
          e?.response?.data?.message ||
          "There is something Wrong please check data",
      });
    }
    if (response?.status == 200) {
      Swal.fire({
        icon: "success",
        title: "Success!",
        text: "Master update successfully.",
      });
      await fetchtabledata(misctype);
      setFormData(initialFormData);
      setSaveDisabled(false);
      setUpdateDisabled(true);
    }
  };

  const handlesave = async () => {
    if (user?.branch?.length > 1) {
      Swal.fire({
        icon: "warning",
        title: "Multi Location",
        text: "You are currently in Multi Location mode. Please switch to Single Location mode to continue.",
      });
      return;
    }

    if (!lastSelectedItem) {
      Swal.fire({
        icon: "warning",
        title: "Please Ensure",
        text: "Please select an Master Type before saving.",
      });
      return;
    }
    const missingField = activeFields.find(
      (field) => field.required && !String(formData[field.key] ?? "").trim()
    );
    if (missingField) {
      await Swal.fire({
        icon: "warning",
        title: "Please Ensure",
        text: `${missingField.label} can not be Empty`,
      });
      return;
    }
    if (formData.Misc_Name == null || formData.Misc_Name == "") {
      Swal.fire({
        icon: "warning",
        title: "Please Ensure",
        text: "Name can not be Empty ",
      });
    } else {
      if (name.toUpperCase() === "DOCUMENT MAPPING") {
        const selectedModule = ModuleOptions.find(
          (opt) => opt.value === formData.Misc_HOD?.toString()
        );
        if (selectedModule) {
          formData.Misc_Abbr = selectedModule.label;
        }
      }

      const payload = {
        Created_by: user?.name,
        MiscMst: {
          ...formData,
          Misc_Type: misctype.id,
          Loc_Code: user?.branch,
        },
      };
      setisLoading(true);

      try {
        const response = await AddMaster1(payload, user);
        setisLoading(false);
        if (response == 200) {
          Swal.fire({
            icon: "success",
            title: "Success!",
            text: "Master saved successfully.",
          });
          if (uomFlag == "1") {
            router.push(`/autovyn/inventory/itemMaster`);
          }
          await fetchtabledata(misctype);
          MastersApi();
          setFormData(initialFormData);
        } else if (response == 201) {
          Swal.fire({
            icon: "warning",
            title: "Invalid Master Creation!",
            text: "Master Already Created...!",
          });
        } else {
          Swal.fire({
            icon: "warning",
            title: "Invalid Master Creation!",
            text: "Employee Not Created Please Create the Employee Master First...!",
          });
        }
        setSaveDisabled(false);
        setUpdateDisabled(true);
      } finally {
        setisLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!user?.Comp_Code) return;
    MastersApi();
    fetchDesignations();
  }, [user?.Comp_Code]);

  const fetchDesignations = async () => {
    try {
      const resp = await FindMaster({ Misc_Type: 95 }, user);
      if (resp?.data?.MiscMst) {
        const formatted = resp.data.MiscMst.map((item: any) => ({
          label: item.Misc_Name,
          value: String(item.Misc_Code),
        }));
        designationOptionsRef.current = formatted;
        setDesignationOptions(formatted);
      }
    } catch (err) {
      console.error("Error fetching designations:", err);
    }
  };

  useEffect(() => {
    if (
      (misctype?.id == "689" || misctype?.id === 689) &&
      designationOptions.length > 0
    ) {
      setcolumns([
        { Header: "UTD", accessor: "UTD" },
        { Header: "SR. No.", accessor: "Misc_Code" },
        { Header: "Name", accessor: "Misc_Name" },
        { Header: "Abbr", accessor: "Misc_Abbr" },
        {
          Header: "Designation",
          accessor: "Misc_Dtl3",
          Cell: ({ value }: any) => {
            if (!value) return "";
            const codes = String(value)
              .split(",")
              .map((c: string) => c.trim())
              .filter(Boolean);
            const dList = designationOptionsRef.current.length
              ? designationOptionsRef.current
              : designationOptions;
            if (dList.length > 1 && codes.length >= dList.length) {
              return (
                <span className="font-semibold text-indigo-600">
                  ALL DESIGNATION
                </span>
              );
            }
            const names = codes.map((code: string) => {
              const found = dList.find(
                (d: any) => String(d.value) === code || d.label === code
              );
              return found ? found.label : code;
            });
            return <span>{names.join(", ")}</span>;
          },
        },
        { Header: "Module", accessor: "Misc_Dtl2" },
      ]);
    }
  }, [designationOptions, misctype?.id]);

  const MastersApi = async () => {
    setisLoading(true);
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Incentive/findMasters`,
        {},
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setGh(result.data.data.GroupHead[0]);
      setTl(result.data.data.TeamLeader[0]);
      setDse(result.data.data.Dse[0]);
      setLocation(result.data.data.Location[0]);
      setAddOnOption(result.data.data.AddOnOption[0]);
      setAccName(result.data.data.Branchdata);
      setRegionName(result.data.data.Region);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setisLoading(false);
    }
  };

  const FindEmployeeApi = async () => {
    try {
      const result = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Incentive/findEmployeeName`,
        {
          Misc_Name: formData.Misc_Name,
        },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );
      setFormData({
        ...formData,
        Misc_Abbr: result.data.data[0][0].Misc_Abbr,
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleKeyDown = (e: any) => {
    if (e.key === "Tab") {
      e.preventDefault();
      FindEmployeeApi();
    }
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [filteredList, setFilteredList] = useState(list);

  const handleSearchChange = (_name: string, value: string) => {
    const query = value.toLowerCase();
    setSearchTerm(value);
    const filtered = list.filter((item) =>
      item.name.toLowerCase().includes(query)
    );
    setFilteredList(filtered);
  };

  const DoctypeOpstion = [
    { label: "Voucher", value: "1" },
    { label: "Purchase", value: "2" },
    { label: "Sale", value: "3" },
    { label: "ICM", value: "4" },
    { label: "Ledger", value: "5" },
    { label: "Cheque", value: "6" },
    { label: "EMPLOYEE", value: "8" },
  ];

  const ModuleOptions = [
    { label: "Attendance", value: "1" },
    { label: "Discount", value: "2" },
    { label: "Gatepass", value: "3" },
    { label: "Booking Refund", value: "4" },
    { label: "Excess Refund", value: "17" },
    { label: "Expense Management", value: "5" },
    { label: "Fuel", value: "6" },
    { label: "Asset Issue", value: "7" },
    { label: "Asset Service", value: "8" },
    { label: "Asset", value: "9" },
    { label: "Payment Tracker", value: "10" },
    { label: "Deal Sheet", value: "11" },
    { label: "DemoCar Gatepass", value: "12" },
    { label: "ICM", value: "13" },
    { label: "MGA", value: "14" },
    { label: "EmpSalary", value: "15" },
    { label: "Lead Management", value: "16" },
  ];

  const NumberOpstion = Array.from({ length: 20 }, (_, i) => ({
    label: String(i + 1),
    value: String(i + 1),
  }));

  const Mandatory = [
    { label: "Yes", value: "1" },
    { label: "No", value: "0" },
  ];

  const TypeOption = [
    { label: "Attachment", value: "1" },
    { label: "Link", value: "2" },
  ];

  const [CustomerDealOption] = useState([
    { value: "srno", label: "Sr No" },
    { value: "Trans_NewDate", label: "Booking Date" },
    { value: "CUST_NAME", label: "Customer Name" },
    { value: "CUST_MOB", label: "Mobile No." },
    { value: "Modl_Name", label: "Model Name" },
    { value: "Color", label: "Model Color" },
    { value: "Ledg_bal", label: "Ledg Bal" },
    { value: "booking_stage", label: "Booking Stage" },
    { value: "BOOKING_ID", label: "Booking Id" },
    { value: "CUST_ID", label: "Customer Id" },
    { value: "godw_name", label: "Branch" },
    { value: "Deal_Amount", label: "Deal Amount" },
    { value: "Received_Amount", label: "Received Amount" },
    { value: "EXECUTIVE", label: "RM Name" },
    { value: "Team_Head", label: "SRM Name" },
  ]);

  const getAvailableSequenceNumbers = () => {
    const usedSequenceNumbers = data
      .filter(
        (item) => item.Misc_HOD?.toString() === formData.Misc_HOD?.toString()
      )
      .map((item) => item.Misc_Dtl1?.toString());

    return NumberOpstion.filter(
      (option) =>
        !usedSequenceNumbers.includes(option.value) ||
        option.value === formData.Misc_Dtl1?.toString()
    );
  };

  const getAvailableAbbreviations = () => {
    const usedAbbreviations = data
      .filter(
        (item) => item.Misc_HOD?.toString() === formData.Misc_HOD?.toString()
      )
      .map((item) => item.Misc_Abbr?.toString());

    return CustomerDealOption.filter(
      (option) =>
        !usedAbbreviations.includes(option.value) ||
        option.value === formData.Misc_Abbr?.toString()
    );
  };

  const activeMaster = list.find((item) => item.id === Number(misctype.id));
  const activeFields: MiscMasterField[] = activeMaster?.fields || [
    {
      key: "Misc_Name",
      label: "Name",
      required: true,
      max: 75,
      copyNameToAbbrOnTab: true,
    },
    { key: "Misc_Abbr", label: "Abbreviation Name", max: 50 },
  ];

  const autoCreateFieldOptions = [
    { label: "SECTION", value: "SECTION" },
    { label: "DIVISION", value: "DIVISION" },
    { label: "BANKNAME", value: "BANKNAME" },
    { label: "CHANNEL", value: "CHANNEL" },
    { label: "CLUSTER", value: "CLUSTER" },
    { label: "LOCATION", value: "LOCATION" },
    { label: "EMP_SHIFT", value: "EMP_SHIFT" },
    { label: "EMPLOYEEDESIGNATION", value: "EMPLOYEEDESIGNATION" },
  ];

  const optionsByKey: Record<string, { label: string; value: string }[]> = {
    branchLocations: accName,
    regions: regionName,
    mechanicCategories: MechanicCategory,
    months: monthsArray,
    groupHeads: Gh,
    documentTypes: DoctypeOpstion,
    locations: Location,
    subpayments: Subpayment,
    modules: ModuleOptions,
    sequenceNumbers: NumberOpstion,
    mandatory: Mandatory,
    reasonTypes: ReasonType,
    amountAddOnTypes: amountAddOnOptions,
    postingLinks: PostingLinkOptions,
    addOns: AddOnOption,
    attachmentLinkTypes: TypeOption,
    employeeFieldNames: autoCreateFieldOptions,
    availableDealColumns: getAvailableAbbreviations(),
    deleteEdit: [
      { label: "Yes (Cannot Delete/Edit)", value: "1" },
      { label: "No (Can Delete/Edit)", value: "0" },
    ],
    autoCreateFieldNames: autoCreateFieldOptions,
    designations: designationOptions,
    appHomeModules: appHomeModuleOptions,
    DiscTypeOption: DiscTypeOption,
  };

  const getFieldOptions = (key?: string) =>
    key === "sequenceNumbers"
      ? getAvailableSequenceNumbers()
      : optionsByKey[key || ""] || [];

  const importFields = activeFields.map((field) => ({
    ...field,
    options:
      field.options ||
      (field.optionsKey ? getFieldOptions(field.optionsKey) : undefined),
  }));

  const handleRefresh = () => {
    setFormData(initialFormData);
    setSaveDisabled(false);
    setUpdateDisabled(true);
    setRowClicked(false);
  };

  return (
    <div className="p-3 md:p-5 bg-slate-50 dark:bg-slate-950 min-h-screen">
      <div className="grid grid-cols-12 gap-4 items-start">
        {/* Left Sidebar: Master Types */}
        <div className="col-span-12 md:col-span-3 bg-white dark:bg-slate-900 rounded-2xl shadow-md p-3 space-y-3">
          <Einput
            title=""
            type="text"
            name="searchTerm"
            value={searchTerm}
            handleInputChange={handleSearchChange}
            placeholder="Search..."
            className="h-12 rounded-lg"
          />

          <ul className="overflow-y-auto max-h-[75vh] space-y-1 pr-1">
            {filteredList
              .slice()
              .sort((a, b) => a.id - b.id)
              .map((item) => {
                if (!user?.role1?.includes(`9.1.${item?.id}`)) return null;
                const isSelected = Number(misctype?.id) === item.id;
                return (
                  <li
                    key={item.id}
                    onClick={() => handleClick(item)}
                    className={`cursor-pointer rounded-xl px-3 py-2.5 transition-colors ${
                      isSelected
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                        : "hover:bg-slate-50 text-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    <p className="text-md font-semibold capitalize">
                      {item.name}
                    </p>
                    <p className="text-md text-slate-500 dark:text-slate-400">
                      Misc_Type = {item.id}
                    </p>
                  </li>
                );
              })}
          </ul>
        </div>

        {/* Center Panel: Table */}
        <div
          className={`col-span-12 ${
            showForm && selectedName ? "md:col-span-5" : "md:col-span-9"
          } bg-white dark:bg-slate-900 rounded-2xl shadow-md p-4 space-y-3`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                <GrUserAdmin
                  size={18}
                  className="text-indigo-600 dark:text-indigo-400"
                />
              </div>
              <h2 className="text-base font-bold uppercase text-slate-900 dark:text-white">
                {name || "Miscellaneous Masters"}
              </h2>
            </div>

           
          </div>

          <ServiceTablePagination
            columns={columns}
            data={data}
            onRowDoubleClick={handleRowDoubleClick}
            showTopSearch={true}
            showPageSizeInFooter={true}
            showColumnFilters={true}
            resetFilters={true}
         
            
          />
        </div>

        {/* Right Panel: Form + Excel Import */}
        {showForm && selectedName && (
          <div className="col-span-12 md:col-span-4 bg-white dark:bg-slate-900 rounded-2xl shadow-md p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                  <GrUserAdmin
                    size={18}
                    className="text-indigo-600 dark:text-indigo-400"
                  />
                </div>
                <h3 className="text-base font-bold uppercase text-slate-900 dark:text-white">
                  {name}
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <AButton
                  type="button"
                  variant="default"
                  onClick={handleRefresh}
                  className="h-9 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
                >
                  Refresh
                </AButton>
                <AButton
                  type="button"
                  variant="default"
                  onClick={handlesave}
                  disabled={saveDisabled}
                  className="h-9 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  Save
                </AButton>
                <AButton
                  type="button"
                  variant="default"
                  onClick={handleupdate}
                  disabled={updateDisabled}
                  className="h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                >
                  Update
                </AButton>
              </div>
            </div>

            {/* Dynamic Form Fields */}
            <div className="space-y-3">
              {activeFields.map((field) => {
                const value = formData[field.key];
                if (
                  field.showWhen &&
                  String(formData[field.showWhen.key] ?? "") !==
                    field.showWhen.value
                ) {
                  return null;
                }
                if (field.type === "multi-select" || field.isMulti) {
                  return (
                    <Eselect
                      key={field.key}
                      name={field.key}
                      initialValue={
                        value ? String(value).split(",").filter(Boolean) : []
                      }
                      option={
                        field.options || getFieldOptions(field.optionsKey)
                      }
                      handleInputChange={(n: string, v: any) =>
                        handleInputChange(
                          n,
                          Array.isArray(v) ? v.join(",") : v
                        )
                      }
                      title={`${field.label}${field.required ? " *" : ""}`}
                      isMulti={true}
                      disabled={Boolean(field.disabledOnEdit && rowClicked)}
                      className="h-12 rounded-lg"
                    />
                  );
                }
                if (field.type === "select") {
                  return (
                    <Eselect
                      key={field.key}
                      name={field.key}
                      initialValue={String(value ?? "")}
                      option={
                        field.options || getFieldOptions(field.optionsKey)
                      }
                      handleInputChange={handleInputChange}
                      title={`${field.label}${field.required ? " *" : ""}`}
                      disabled={Boolean(field.disabledOnEdit && rowClicked)}
                      className="h-12 rounded-lg"
                    />
                  );
                }
                if (field.type === "textarea") {
                  return (
                    <ATextArea
                      key={field.key}
                      title={`${field.label}${field.required ? " *" : ""}`}
                      name={field.key}
                      value={String(value ?? "")}
                      rows={field.rows || 3}
                      className="rounded-lg shadow-sm"
                      handleInputChange={handleInputChange}
                    />
                  );
                }
                return (
                  <Einput
                    key={field.key}
                    type={field.type || "text"}
                    title={`${field.label}${field.required ? " *" : ""}`}
                    name={field.key}
                    handleInputChange={handleInputChange}
                    value={
                      field.type === "date"
                        ? formatDateForInput(value)
                        : String(value ?? "")
                    }
                    disabled={Boolean(field.disabledOnEdit && rowClicked)}
                    className="h-12 rounded-lg"
                    onKeyDown={
                      field.lookupEmployeeOnTab
                        ? handleKeyDown
                        : field.copyNameToAbbrOnTab
                        ? (event: any) => {
                            if (event.key === "Tab") {
                              event.preventDefault();
                              setFormData((prev) => ({
                                ...prev,
                                Misc_Abbr: prev.Misc_Name,
                              }));
                              setTimeout(() => {
                                document
                                  .querySelector<HTMLInputElement>(
                                    'input[name="Misc_Abbr"]'
                                  )
                                  ?.focus();
                              }, 0);
                            }
                          }
                        : undefined
                    }
                  />
                );
              })}

              {/* Expiry Date + Deactivate */}
              {(activeMaster?.deactivate || !activeMaster?.fields) && (
                <div className="flex flex-wrap items-end gap-2 pt-1">
                  <div className="flex-1 min-w-[160px]">
                    <Einput
                      value={formatDateForInput(formData.Exp_Date)}
                      handleInputChange={handleInputChange}
                      type="date"
                      title="Expiry Date:"
                      name="Exp_Date"
                      disabled
                      className="h-12 rounded-lg"
                    />
                  </div>
                  <AButton
                    type="button"
                    variant="default"
                    className="h-12 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        Exp_Date: getCurrentDate(),
                      }))
                    }
                  >
                    DEACTIVATE
                  </AButton>
                </div>
              )}
            </div>

            <MiscellaneousMasterImport
              miscType={Number(misctype.id)}
              masterName={name}
              fields={importFields}
              onImported={async () => {
                await fetchtabledata(misctype);
              }}
            />
          </div>
        )}
      </div>

      <HashloaderComponent isLoading={isLoading} />
    </div>
  );
}

