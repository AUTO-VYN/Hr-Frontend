"use client";

import React, { useEffect, useState,useMemo } from "react";
import axios from "axios";
import { useCurrentUser } from "@/app/hooks/use-current-user";
import AButton from "@/components/atoms/Button";
import ServiceTablePagination from "@/components/Templates/reacttable";
import CodeMirror from "@uiw/react-codemirror";
import { sql, MSSQL } from "@codemirror/lang-sql";
import { autocompletion, completeFromList } from "@codemirror/autocomplete";
import { EditorView } from "@codemirror/view";
import { Download, Play, Terminal, Zap, BarChart3 } from "lucide-react";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractActiveStatement(fullText: string, from: number, to: number) {
  const selected = fullText.slice(from, to).trim();
  if (selected) return selected;
  return null;
}

function splitStatements(text: string) {
  const bySemicolon = text
    .split(/;(?=(?:[^'"]*['"][^'"]*['"])*[^'"]*$)/g)
    .map((s) => s.trim())
    .filter(Boolean);

  if (bySemicolon.length > 1) return bySemicolon;

  const lines = text.split("\n");
  const statements: string[] = [];
  let current: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();
    const startsNewStatement =
      /^(SELECT|EXEC|EXECUTE|DECLARE|BEGIN|CALL|SET)\b/i.test(trimmedLine);

    if (startsNewStatement && current.length > 0) {
      const textSoFar = current.join("\n");
      let openParens = 0;
      let inString = false;
      let stringChar: string | null = null;

      for (const char of textSoFar) {
        if ((char === '"' || char === "'") && !inString) {
          inString = true;
          stringChar = char;
        } else if (char === stringChar && inString) {
          inString = false;
        } else if (!inString) {
          if (char === "(") openParens++;
          if (char === ")") openParens--;
        }
      }

      if (openParens === 0) {
        const stmt = textSoFar.trim();
        if (stmt) statements.push(stmt);
        current = [line];
        continue;
      }
    }

    current.push(line);
  }

  if (current.length > 0) {
    const stmt = current.join("\n").trim();
    if (stmt) statements.push(stmt);
  }

  return statements.length > 0 ? statements : [text.trim()];
}

function frontendGuard(query: string) {
  const clean = query
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/--.*$/gm, " ")
    .replace(/'(?:[^']|'')*'/g, "''")
    .toLowerCase();

  const m = clean.match(/\b(delete|drop|truncate|update|merge)\b/);
  return m
    ? `${m[1].toUpperCase()} queries are not allowed in the SQL Window.`
    : null;
}

// ─── Main Component ────────────────────────────────────────────────────────────
const TAB_COUNT = 12;

const ResultSetCard = React.memo(function ResultSetCard({
  result,
  idx,
  onExportCSV,
  onJumpToError,
}: {
  result: any;
  idx: number;
  onExportCSV: (idx: number) => void;
  onJumpToError: (line?: number, column?: number) => void;
}) {
  const tableColumns = useMemo(
    () =>
      (result.columns || []).map((col: string, ci: number) => ({
        Header: col,
        accessor: `col_${ci}`,
        Cell: ({ value }: any) =>
          value === null || value === undefined ? (
            <span className="text-slate-400 font-mono text-md">NULL</span>
          ) : (
            <span className="font-mono text-md">{String(value)}</span>
          ),
      })),
    [result.columns]
  );

  const tableData = useMemo(
    () =>
      (result.rows || []).map((row: any[]) => {
        const obj: Record<string, any> = {};
        (result.columns || []).forEach((_: string, ci: number) => {
          obj[`col_${ci}`] = row[ci];
        });
        return obj;
      }),
    [result.rows, result.columns]
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md p-4 flex flex-col gap-3 flex-shrink-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
          <span className="text-lg font-semibold text-slate-900 dark:text-white">
            Result set {idx + 1}
          </span>
          {result.columns.length > 0 && (
            <span className="text-md font-mono text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-0.5 rounded-full">
              {result.rows.length.toLocaleString()} rows · {result.columns.length} cols
            </span>
          )}
          <span className="text-md font-mono text-slate-500 dark:text-slate-400 truncate max-w-[340px]" title={result.query}>
            {result.query.length > 60 ? result.query.slice(0, 60) + "…" : result.query}
          </span>
        </div>

        {result.columns.length > 0 && (
          <AButton
            type="button"
            variant="default"
            onClick={() => onExportCSV(idx)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-md px-3.5 py-1.5 rounded-xl shadow-sm"
          >
            <Download size={15} />
            Export CSV
          </AButton>
        )}
      </div>

      {result.error && (
        <div
          onClick={() => onJumpToError(result.line, result.column)}
          className="flex items-start gap-3 px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border-l-4 border-rose-500 shadow-sm cursor-pointer"
        >
          <span className="w-6 h-6 rounded-full bg-rose-500 text-white text-md font-bold flex items-center justify-center flex-shrink-0">!</span>
          <div className="flex-1">
            <p className="text-md font-semibold text-rose-700 dark:text-rose-400">Error</p>
            <p className="text-md text-rose-800 dark:text-rose-300 font-mono">{result.error}</p>
            {result.line && <p className="text-md text-rose-600 mt-1">Line : {result.line}</p>}
          </div>
        </div>
      )}

      {!result.error && (
        <ServiceTablePagination
          columns={tableColumns}
          data={tableData}
          showTopSearch={true}
          showPageSizeInFooter={true}
          showExcelExport={false}
          
          ischeckbox={false}
          isShowSerialNo={true}
        />
      )}
    </div>
  );
});

export default function SqlWindow() {
  const user: any = useCurrentUser();

  const [activeTab, setActiveTab] = useState(0);
  const [queries, setQueries] = useState<string[]>(Array(TAB_COUNT).fill(""));
  const [results, setResults] = useState<any[][]>(Array(TAB_COUNT).fill([]));
  const [errors, setErrors] = useState<string[]>(Array(TAB_COUNT).fill(""));
  const [messages, setMessages] = useState<string[]>(Array(TAB_COUNT).fill(""));
  const [loading, setLoading] = useState(false);
  const [editorViews, setEditorViews] = useState<any[]>(
    Array(TAB_COUNT).fill(null)
  );
  const [tableSuggestions, setTableSuggestions] = useState<string[]>([]);
  const [columnSuggestions, setColumnSuggestions] = useState<
    Record<string, string[]>
  >({});
  const [executionTime, setExecutionTime] = useState<string | null>(null);

  const jumpToError = (line?: number, column?: number) => {
    const view = editorViews[activeTab];
    if (!view || !line) return;
    const lineInfo = view.state.doc.line(line);
    const pos = lineInfo.from + ((column || 1) - 1);
    view.dispatch({
      selection: { anchor: pos },
    });
    view.focus();
  };

  // Track dark mode
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    const sync = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  // Fetch table names
  useEffect(() => {
    if (!user?.Comp_Code) return;
    axios
      .get(`${process.env.NEXT_PUBLIC_URL}/employee/getTableNames`, {
        headers: { compcode: user.Comp_Code },
      })
      .then((res) => setTableSuggestions(res.data || []))
      .catch(console.error);
  }, [user?.Comp_Code]);

  const sqlKeywords = [
    "SELECT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "LIKE", "BETWEEN",
    "IS NULL", "IS NOT NULL", "ORDER BY", "GROUP BY", "HAVING", "TOP",
    "DISTINCT", "AS", "JOIN", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "ON",
    "UNION", "UNION ALL", "CASE", "WHEN", "THEN", "ELSE", "END",
    "COUNT", "SUM", "AVG", "MIN", "MAX", "CAST", "CONVERT", "EXEC", "WITH",
  ];

  const combinedCompletions = [
    ...sqlKeywords.map((kw) => ({ label: kw, type: "keyword", apply: kw })),
    ...tableSuggestions.map((name) => ({ label: name, type: "variable", apply: name })),
    ...Object.entries(columnSuggestions).flatMap(([table, cols]) =>
      cols.map((col) => ({
        label: col,
        type: "property",
        apply: col,
        info: `Column of ${table}`,
      }))
    ),
  ];

  const sqlCompletionSource = (context: any) => {
    const word = context.matchBefore(/\w*/);
    if (!word || (word.from === word.to && !context.explicit)) return null;
    return {
      from: word.from,
      options: combinedCompletions,
      validFor: /^\w*$/,
    };
  };

  const sqlSchema = Object.fromEntries(
    tableSuggestions.map((table) => [
      table,
      columnSuggestions[table] || [],
    ])
  );

  const runQuery = async () => {
    const view = editorViews[activeTab];
    let statementsToRun: string[] = [];

    if (view) {
      const s = view.state;
      const selected = extractActiveStatement(
        s.doc.toString(),
        s.selection.main.from,
        s.selection.main.to
      );

      if (selected) {
        statementsToRun = [selected];
      } else {
        const fullQuery = s.doc.toString();
        const trimmedQuery = fullQuery.trim();
        const upperQuery = trimmedQuery.toUpperCase();

        if (upperQuery.startsWith("WITH")) {
          statementsToRun = [fullQuery];
        } else if (
          upperQuery.includes("WITH") &&
          upperQuery.includes("SELECT") &&
          !fullQuery.includes(";")
        ) {
          statementsToRun = [fullQuery];
        } else {
          statementsToRun = splitStatements(fullQuery);
        }
      }
    } else {
      const fullQuery = queries[activeTab];
      const trimmedQuery = fullQuery.trim();
      const upperQuery = trimmedQuery.toUpperCase();

      if (upperQuery.startsWith("WITH")) {
        statementsToRun = [fullQuery];
      } else if (
        upperQuery.includes("WITH") &&
        upperQuery.includes("SELECT") &&
        !fullQuery.includes(";")
      ) {
        statementsToRun = [fullQuery];
      } else {
        statementsToRun = splitStatements(fullQuery);
      }
    }

    statementsToRun = statementsToRun.filter(Boolean);

    if (statementsToRun.length === 0) {
      const e = [...errors];
      e[activeTab] = "No query to run.";
      setErrors(e);
      setExecutionTime(null);
      return;
    }

    for (const stmt of statementsToRun) {
      const guard = frontendGuard(stmt);
      if (guard) {
        const e = [...errors];
        e[activeTab] = guard;
        setErrors(e);
        const m = [...messages];
        m[activeTab] = "";
        setMessages(m);
        setExecutionTime(null);
        return;
      }
    }

    setLoading(true);
    const e = [...errors];
    e[activeTab] = "";
    setErrors(e);
    const m = [...messages];
    m[activeTab] = "";
    setMessages(m);
    setExecutionTime(null);

    const startTime = performance.now();

    try {
      const responses = await Promise.all(
        statementsToRun.map((stmt) =>
          axios
            .post(
              `${process.env.NEXT_PUBLIC_URL}/employee/SQLwindow`,
              { query: stmt, name: user?.name },
              { headers: { compcode: user?.Comp_Code } }
            )
            .then((res) => {
              let resList: any[] = [];
              if (Array.isArray(res.data)) {
                resList = res.data.map((resultSet: any, idx: number) => ({
                  query:
                    idx === 0 ? stmt : `${stmt} (result set ${idx + 1})`,
                  columns: resultSet.columns ?? [],
                  rows: resultSet.rows ?? [],
                  message:
                    resultSet.message ??
                    `Returned ${resultSet.rows?.length ?? 0} row(s)`,
                  error: null,
                }));
              } else {
                resList = [
                  {
                    query: stmt,
                    columns: res.data.columns ?? [],
                    rows: res.data.rows ?? [],
                    message:
                      res.data.message ??
                      `Returned ${res.data.rows?.length ?? 0} row(s)`,
                    error: null,
                  },
                ];
              }
              return resList;
            })
            .catch((err) => [
              {
                query: stmt,
                columns: [],
                rows: [],
                message: "",
                error:
                  err.response?.data?.message ||
                  err.message ||
                  "Query failed",
                line: err.response?.data?.line,
                column: err.response?.data?.column,
              },
            ])
        )
      );

      const endTime = performance.now();
      setExecutionTime(((endTime - startTime) / 1000).toFixed(2));

      const allResults = responses.flat();
      const nr = [...results];
      nr[activeTab] = allResults;
      setResults(nr);

      const totalResultSets = allResults.length;
      const totalRows = allResults.reduce(
        (sum, r) => sum + (r.rows?.length ?? 0),
        0
      );
      if (totalResultSets > 1) {
        const nm = [...messages];
        nm[activeTab] = `Executed ${statementsToRun.length} statement(s) → ${totalResultSets} result set(s) with ${totalRows} total row(s)`;
        setMessages(nm);
      }
    } catch (err: any) {
      setExecutionTime(((performance.now() - startTime) / 1000).toFixed(2));
      const ne = [...errors];
      ne[activeTab] =
        "Unexpected error occurred: " + (err.message || "Unknown error");
      setErrors(ne);
      const nr = [...results];
      nr[activeTab] = [];
      setResults(nr);
    } finally {
      setLoading(false);
    }
  };

  // Ctrl+Enter shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        runQuery();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activeTab, queries, editorViews]);

  // Column suggestions
  const handleQueryChange = async (index: number, value: string) => {
    const q = [...queries];
    q[index] = value;
    setQueries(q);

    const regex = /\b(from|join)\s+([a-zA-Z0-9_]+)/gi;
    let match;
    const found: string[] = [];
    while ((match = regex.exec(value)) !== null) {
      if (!found.includes(match[2])) found.push(match[2]);
    }
    for (const table of found) {
      if (columnSuggestions[table]) continue;
      try {
        const res = await axios.post(
          `${process.env.NEXT_PUBLIC_URL}/employee/getTableColumns`,
          { tableName: table },
          { headers: { compcode: user?.Comp_Code } }
        );
        setColumnSuggestions((prev) => ({ ...prev, [table]: res.data }));
      } catch (_) { }
    }
  };

  // Export CSV
  const exportCSV = (resultIndex = 0) => {
    const result = results[activeTab]?.[resultIndex];
    if (!result?.columns?.length) return;
    const csv = [
      result.columns.join(","),
      ...result.rows.map((r: any[]) =>
        r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(new Blob([csv], { type: "text/csv" })),
      download: `query_${activeTab + 1}_result_${resultIndex + 1}.csv`,
    });
    a.click();
  };

  // CodeMirror theme
  const editorTheme = EditorView.theme({
    "&": {
      fontSize: "16px",
      fontFamily: "'Fira Code', 'JetBrains Mono', 'Consolas', monospace",
      backgroundColor: isDark ? "#0f172a" : "#ffffff",
    },
    ".cm-content": { padding: "14px" },
    ".cm-gutters": {
      background: isDark ? "#1e293b" : "#f8fafc",
      borderRight: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
      color: isDark ? "#94a3b8" : "#64748b",
    },
    ".cm-activeLineGutter": { background: isDark ? "#334155" : "#f1f5f9" },
    ".cm-activeLine": { background: isDark ? "#1e293b80" : "#f8fafc" },
    "&.cm-focused .cm-cursor": {
      borderLeftColor: isDark ? "#60a5fa" : "#4F46E5",
    },
    ".cm-selectionBackground, ::selection": {
      background: isDark ? "#3b82f644" : "#bfdbfe",
    },
  });

  const getTabTotalRows = (tabIndex: number) =>
    results[tabIndex]?.reduce((sum, r) => sum + (r.rows?.length ?? 0), 0) ?? 0;

  const tabHasResults = (tabIndex: number) => getTabTotalRows(tabIndex) > 0;

  return (
    <main className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* ── Sessions Sidebar ── */}
      <aside className="w-60 min-w-[15rem] bg-white dark:bg-slate-900 shadow-lg flex flex-col py-5 px-3.5 gap-2 z-10">
        <div className="px-2 mb-1">
          <p className="text-md font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Sessions
          </p>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {Array.from({ length: TAB_COUNT }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveTab(i)}
              className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-md font-medium transition-all ${activeTab === i
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
            >
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-md font-semibold flex-shrink-0 ${activeTab === i
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
              >
                {i + 1}
              </span>
              <span className="flex-1 truncate text-left">Query {i + 1}</span>
              {tabHasResults(i) && (
                <span
                  className={`text-sm px-2 py-0.5 rounded-full font-semibold font-mono flex-shrink-0 ${activeTab === i
                    ? "bg-white/20 text-white"
                    : "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300"
                    }`}
                >
                  {getTabTotalRows(i) > 999 ? "999+" : getTabTotalRows(i)}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-center">
            <kbd className="text-md text-slate-600 dark:text-slate-300 font-mono font-medium">
              Ctrl+Enter to run query
            </kbd>
          </div>
        </div>
      </aside>

      {/* ── Main Panel ── */}
      <section className="flex flex-col flex-1 min-w-0 overflow-hidden p-4 md:p-6 gap-4">
        {/* Header Card */}
        <header className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-2xl shadow-md px-5 py-3.5 flex-shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
              <Terminal
                size={22}
                className="text-indigo-600 dark:text-indigo-400"
              />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white">
                SQL query window
              </h1>
              <p className="text-md text-slate-500 dark:text-slate-400">
                Active session:{" "}
                <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                  #{activeTab + 1}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {executionTime && (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-md font-semibold shadow-sm">
                <Zap size={15} />
                {executionTime}s
              </div>
            )}

            {results[activeTab]?.some((r) => r.columns?.length > 0) &&
              results[activeTab]?.length === 1 && (
                <AButton
                  type="button"
                  variant="default"
                  onClick={() => exportCSV(0)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-md px-4 py-2 rounded-xl shadow-md"
                >
                  <Download size={16} />
                  Export CSV
                </AButton>
              )}

            <AButton
              type="button"
              variant="default"
              onClick={runQuery}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-md px-5 py-2 rounded-xl shadow-md"
            >
              <Play size={16} />
              {loading ? "Executing..." : "Run query"}
            </AButton>
          </div>
        </header>

        {/* Editor Card */}
        <div
          className="flex-shrink-0 rounded-2xl shadow-md bg-white dark:bg-slate-900 resize-y overflow-auto"
          style={{
            minHeight: "120px",
            maxHeight: "650px",
            height: "260px",
          }}
        >
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="ml-2 text-md font-mono text-slate-500 dark:text-slate-400">
                query_{activeTab + 1}.sql
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-md text-slate-500 dark:text-slate-400">
              <Zap size={15} className="text-amber-500" />
              <span>SQL mode</span>
            </div>
          </div>

          <CodeMirror
            value={queries[activeTab]}
            height="100%"
            extensions={[
              sql({ dialect: MSSQL }),
              editorTheme,
              autocompletion({
                activateOnTyping: true,
                override: [sqlCompletionSource],
              }),
            ]}
            theme={isDark ? "dark" : "light"}
            onChange={(value) => handleQueryChange(activeTab, value)}
            onCreateEditor={(view) => {
              const nv = [...editorViews];
              nv[activeTab] = view;
              setEditorViews(nv);
            }}
            placeholder="-- Write your SQL query here. Press Ctrl+Enter to execute..."
          />
        </div>

        {/* Top-level Error */}
        {errors[activeTab] && (
          <div className="flex-shrink-0 flex items-start gap-3 px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border-l-4 border-rose-500 shadow-md">
            <span className="w-6 h-6 rounded-full bg-rose-500 text-white text-md font-bold flex items-center justify-center flex-shrink-0">
              !
            </span>
            <div className="flex-1">
              <p className="text-md font-semibold text-rose-700 dark:text-rose-400">
                Error
              </p>
              <p className="text-md text-rose-800 dark:text-rose-300 font-mono">
                {errors[activeTab]}
              </p>
            </div>
          </div>
        )}

        {/* ── Result Sets ── */}
        {results[activeTab]?.length > 0 ? (
          <div className="flex flex-col gap-5 flex-1 min-h-0 overflow-auto pr-1">
           {results[activeTab].map((result, idx) => (
  <ResultSetCard
    key={idx}
    result={result}
    idx={idx}
    onExportCSV={exportCSV}
    onJumpToError={jumpToError}
  />
))}
          </div>
        ) : (
          !loading &&
          !errors[activeTab] && (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 bg-white dark:bg-slate-900 rounded-2xl shadow-md">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shadow-inner">
                <BarChart3 size={36} className="text-slate-400" />
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  Ready to query
                </p>
                <p className="text-md text-slate-500 dark:text-slate-400">
                  Write a SQL query above and click Run
                </p>
              </div>
            </div>
          )
        )}
      </section>
    </main>
  );
}

