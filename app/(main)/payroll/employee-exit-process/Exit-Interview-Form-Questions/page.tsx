"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaArrowLeft,
  FaTimes,
} from "react-icons/fa";

import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import Einput from "@/components/atoms/Einput";
import ServiceTablePagination from "@/components/Templates/reacttable";
import HashloaderComponent from "@/components/Templates/hashloader";

interface QuestionItem {
  UID: number | null;
  sno?: number;
  Question_Text: string;
  Question_Type: "text" | "dropdown" | "objective" | string;
  Options: string;
  Sort_Order: number;
  Is_Active: boolean | number;
}

const ANSWER_TYPES = [
  {
    value: "text",
    label: "Text",
    description: "Paragraph answer",
  },
  {
    value: "dropdown",
    label: "Dropdown",
    description: "Pick one from a list",
  },
  {
    value: "objective",
    label: "Objective",
    description: "Radio buttons",
  },
];

const QuestionBuilder = () => {
  const user = useCurrentUser();
  const router = useRouter();

  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionItem | null>(
    null
  );
  const [optionsList, setOptionsList] = useState<string[]>([]);
  const [newOption, setNewOption] = useState("");
  const [formData, setFormData] = useState<QuestionItem>({
    UID: null,
    Question_Text: "",
    Question_Type: "text",
    Options: "",
    Sort_Order: 0,
    Is_Active: true,
  });

  const fetchQuestions = async () => {
    if (!user?.Comp_Code) return;
    try {
      setIsLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/getExitInterviewQuestions`,
        { includeInactive: true },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data?.Status) {
        const mapped = (response.data.Result || []).map(
          (item: QuestionItem, index: number) => ({
            ...item,
            sno: index + 1,
          })
        );
        setQuestions(mapped);
      } else {
        setQuestions([]);
      }
    } catch (error) {
      console.error("Error fetching questions:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to load exit interview questions.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.Comp_Code) {
      fetchQuestions();
    }
  }, [user?.Comp_Code]);

  const handleAdd = () => {
    setEditingQuestion(null);
    setFormData({
      UID: null,
      Question_Text: "",
      Question_Type: "text",
      Options: "",
      Sort_Order: questions.length + 1,
      Is_Active: true,
    });
    setOptionsList([]);
    setNewOption("");
    setShowModal(true);
  };

  const handleEdit = (question: QuestionItem) => {
    setEditingQuestion(question);
    const parsedOptions = question.Options
      ? question.Options.split("|")
          .map((opt) => opt.trim())
          .filter(Boolean)
      : [];

    setFormData({
      UID: question.UID,
      Question_Text: question.Question_Text || "",
      Question_Type: question.Question_Type || "text",
      Options: question.Options || "",
      Sort_Order: question.Sort_Order ?? 0,
      Is_Active: question.Is_Active === 1 || question.Is_Active === true,
    });
    setOptionsList(parsedOptions);
    setNewOption("");
    setShowModal(true);
  };

  const handleAddOption = () => {
    const trimmed = newOption.trim();
    if (!trimmed) return;
    if (optionsList.includes(trimmed)) {
      Swal.fire({
        icon: "warning",
        title: "Duplicate Option",
        text: "This option already exists.",
      });
      return;
    }
    setOptionsList((prev) => [...prev, trimmed]);
    setNewOption("");
  };

  const handleRemoveOption = (indexToRemove: number) => {
    setOptionsList((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddOption();
    }
  };

  const handleSaveQuestion = async () => {
    if (!formData.Question_Text.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Validation",
        text: "Question text is required.",
      });
      return;
    }

    if (
      (formData.Question_Type === "dropdown" ||
        formData.Question_Type === "objective") &&
      optionsList.length === 0
    ) {
      Swal.fire({
        icon: "warning",
        title: "Validation",
        text: "Please add at least one option.",
      });
      return;
    }

    const optionsString =
      formData.Question_Type === "text" ? "" : optionsList.join(" | ");

    const payload = {
      ...formData,
      Options: optionsString,
      Is_Active: formData.Is_Active ? 1 : 0,
    };

    try {
      setIsLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/saveExitInterviewQuestion`,
        payload,
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data?.Status) {
        Swal.fire({
          icon: "success",
          title: editingQuestion ? "Updated!" : "Added!",
          text:
            response.data?.Message ||
            (editingQuestion
              ? "Question updated successfully."
              : "Question added successfully."),
          timer: 1800,
          showConfirmButton: false,
        });
        setShowModal(false);
        fetchQuestions();
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: response.data?.Message || "Failed to save question.",
        });
      }
    } catch (error) {
      console.error("Error saving question:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "An error occurred while saving the question.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (uid: number | null) => {
    if (!uid) return;
    const confirmResult = await Swal.fire({
      title: "Delete Question?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete it!",
    });

    if (!confirmResult.isConfirmed) return;

    try {
      setIsLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_URL}/Emp_Exit/deleteExitInterviewQuestion`,
        { UID: uid },
        {
          headers: {
            compcode: user?.Comp_Code,
            name: user?.name,
          },
        }
      );

      if (response.data?.Status) {
        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: response.data?.Message || "Question deleted successfully.",
          timer: 1800,
          showConfirmButton: false,
        });
        fetchQuestions();
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: response.data?.Message || "Failed to delete question.",
        });
      }
    } catch (error) {
      console.error("Error deleting question:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "An error occurred while deleting the question.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    { Header: "S.No", accessor: "sno" },
    { Header: "Question", accessor: "Question_Text" },
    {
      Header: "Type",
      accessor: "Question_Type",
      Cell: ({ value }: { value: string }) => {
        const typeColors: Record<string, string> = {
          text: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300",
          dropdown:
            "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
          objective:
            "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300",
        };
        const label = value
          ? value.charAt(0).toUpperCase() + value.slice(1)
          : "N/A";
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-md font-medium border ${
              typeColors[value] ||
              "bg-gray-100 text-gray-700 border-gray-200"
            }`}
          >
            {label}
          </span>
        );
      },
    },
    {
      Header: "Options",
      accessor: "Options",
      Cell: ({ value, row }: { value: string; row: any }) => {
        if (row.original?.Question_Type === "text" || !value) {
          return (
            <span className="text-slate-400 dark:text-slate-500 text-md">
              {row.original?.Question_Type === "text"
                ? "Free text answer"
                : "-"}
            </span>
          );
        }
        const options = value
          .split("|")
          .map((o: string) => o.trim())
          .filter(Boolean);
        return (
          <div className="flex flex-wrap gap-1.5">
            {options.slice(0, 3).map((opt: string, idx: number) => (
              <span
                key={idx}
                className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-md text-md font-medium"
              >
                {opt}
              </span>
            ))}
            {options.length > 3 && (
              <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md text-xs font-medium">
                +{options.length - 3}
              </span>
            )}
          </div>
        );
      },
    },
    { Header: "Order", accessor: "Sort_Order" },
    {
      Header: "Status",
      accessor: "Is_Active",
      Cell: ({ value }: { value: boolean | number }) => {
        const active = value === 1 || value === true;
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-md font-semibold ${
              active
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
            }`}
          >
            {active ? "Active" : "Inactive"}
          </span>
        );
      },
    },
    {
      Header: "Actions",
      accessor: "actions",
      Cell: ({ row }: { row: any }) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleEdit(row.original)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-md font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-md transition-colors"
            title="Edit Question"
          >
            <FaEdit size={12} />
            Edit
          </button>
          <button
            type="button"
            onClick={() => handleDelete(row.original.UID)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-md font-medium text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-300 rounded-md transition-colors"
            title="Delete Question"
          >
            <FaTrash size={12} />
            Delete
          </button>
        </div>
      ),
    },
  ];

  const activeCount = questions.filter(
    (q) => q.Is_Active === 1 || q.Is_Active === true
  ).length;

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0B1220] p-4 md:p-6">
      {isLoading && <HashloaderComponent />}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Exit interview questions
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Questions HR asks in every exit interview. Set the order and answer
            type, or switch one off.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <AButton type="button" variant="primary" onClick={handleAdd}>
            + Add question
          </AButton>
          <AButton
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            ← Back
          </AButton>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {activeCount} active · {questions.length} questions
          </span>
        </div>

        <ServiceTablePagination
          columns={columns}
          data={questions}
          onRowDoubleClick={handleEdit}
          filterPosition="FilterData"
          numericFilterColumns={[]}
        />
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingQuestion ? "Edit question" : "Add question"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Shown to HR during every exit interview, in sort order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <FaTimes size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Question Text */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Question <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={formData.Question_Text}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      Question_Text: e.target.value,
                    }))
                  }
                  placeholder="e.g. What is the main reason you are leaving?"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Answer Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Answer type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {ANSWER_TYPES.map((typeItem) => {
                    const isSelected =
                      formData.Question_Type === typeItem.value;
                    return (
                      <button
                        key={typeItem.value}
                        type="button"
                        onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            Question_Type: typeItem.value,
                          }));
                          if (typeItem.value === "text") {
                            setOptionsList([]);
                          }
                        }}
                        className={`text-left p-3 rounded-xl border transition-all ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-50/60 dark:bg-indigo-900/30 ring-1 ring-indigo-500"
                            : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800"
                        }`}
                      >
                        <div
                          className={`text-sm font-semibold ${
                            isSelected
                              ? "text-indigo-700 dark:text-indigo-300"
                              : "text-slate-800 dark:text-slate-200"
                          }`}
                        >
                          {typeItem.label}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {typeItem.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Options Builder (for dropdown / objective) */}
              {(formData.Question_Type === "dropdown" ||
                formData.Question_Type === "objective") && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 bg-slate-50/50 dark:bg-slate-800/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Options <span className="text-red-500">*</span>
                    </label>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {optionsList.length} options added
                    </span>
                  </div>

                  {optionsList.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {optionsList.map((opt, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 shadow-2xs"
                        >
                          {opt}
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(idx)}
                            className="text-slate-400 hover:text-red-500 transition-colors"
                            title="Remove option"
                          >
                            <FaTimes size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <Einput
                        type="text"
                        title=""
                        name="newOption"
                        value={newOption}
                        handleInputChange={(_name: string, value: string) =>
                          setNewOption(value)
                        }
                        onKeyDown={handleKeyPress}
                        placeholder="Type an option and press Enter"
                      />
                    </div>
                    <AButton
                      type="button"
                      variant="primary"
                      onClick={handleAddOption}
                    >
                      Add
                    </AButton>
                  </div>
                </div>
              )}

              {/* Sort Order & Active */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <Einput
                    type="number"
                    title="Sort order"
                    name="Sort_Order"
                    value={String(formData.Sort_Order ?? 0)}
                    handleInputChange={(_name: string, value: string) =>
                      setFormData((prev) => ({
                        ...prev,
                        Sort_Order: Math.max(0, Number(value) || 0),
                      }))
                    }
                  />
                  <p className="text-xs text-slate-400 mt-1">
                    Lower number shows first.
                  </p>
                </div>

                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors mt-1 sm:mt-5">
                  <input
                    type="checkbox"
                    checked={Boolean(formData.Is_Active)}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        Is_Active: e.target.checked,
                      }))
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      Active
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Show this question in exit interviews.
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900">
              <AButton
                type="button"
                variant="outline"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </AButton>
              <AButton
                type="button"
                variant="primary"
                onClick={handleSaveQuestion}
              >
                {editingQuestion ? "Update question" : "Add question"}
              </AButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionBuilder;

