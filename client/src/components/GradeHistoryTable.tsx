import { useState, Fragment } from "react";
import type { ProcessedGradeRecord, SortConfig } from "@shared/schema";
import { ChevronUp, ChevronDown } from "lucide-react";
import GradeDetailView from "./GradeDetailView";

interface GradeHistoryTableProps {
  records: ProcessedGradeRecord[];
}

export default function GradeHistoryTable({ records }: GradeHistoryTableProps) {
  const [sorts, setSorts] = useState<SortConfig[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleSort = (key: keyof ProcessedGradeRecord) => {
    const existingIndex = sorts.findIndex(s => s.key === key);
    
    if (existingIndex === -1) {
      setSorts([...sorts, { key, direction: "desc" }]);
    } else if (sorts[existingIndex].direction === "desc") {
      const newSorts = [...sorts];
      newSorts[existingIndex] = { key, direction: "asc" };
      setSorts(newSorts);
    } else {
      setSorts(sorts.filter((_, i) => i !== existingIndex));
    }
  };

  const sortedRecords = [...records].sort((a, b) => {
    for (const { key, direction } of sorts) {
      const va = a[key];
      const vb = b[key];
      
      if (va == null && vb == null) continue;
      if (va == null) return 1;
      if (vb == null) return -1;
      
      const cmp = va > vb ? 1 : va < vb ? -1 : 0;
      if (cmp !== 0) return direction === "asc" ? cmp : -cmp;
    }
    return 0;
  });

  const getSortIcon = (key: keyof ProcessedGradeRecord) => {
    const sort = sorts.find(s => s.key === key);
    if (!sort) return null;
    
    return sort.direction === "asc" ? (
      <ChevronUp className="inline-block w-4 h-4 ml-1 text-primary" />
    ) : (
      <ChevronDown className="inline-block w-4 h-4 ml-1 text-primary" />
    );
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse bg-white shadow-sm">
          <thead>
            <tr className="bg-[#fafafa] border-b-2 border-primary">
              <th
                onClick={() => handleSort("year")}
                className="px-4 py-3 text-center text-table-header cursor-pointer select-none hover-elevate transition-colors"
                data-testid="header-year"
              >
                년도{getSortIcon("year")}
              </th>
              <th
                onClick={() => handleSort("term")}
                className="px-4 py-3 text-center text-table-header cursor-pointer select-none hover-elevate transition-colors"
                data-testid="header-term"
              >
                학기{getSortIcon("term")}
              </th>
              <th
                onClick={() => handleSort("exam")}
                className="px-4 py-3 text-center text-table-header cursor-pointer select-none hover-elevate transition-colors"
                data-testid="header-exam"
              >
                고사{getSortIcon("exam")}
              </th>
              <th
                onClick={() => handleSort("subject")}
                className="px-4 py-3 text-center text-table-header cursor-pointer select-none hover-elevate transition-colors"
                data-testid="header-subject"
              >
                과목{getSortIcon("subject")}
              </th>
              <th
                onClick={() => handleSort("average")}
                className="px-4 py-3 text-center text-table-header cursor-pointer select-none hover-elevate transition-colors"
                data-testid="header-average"
              >
                평균 점수{getSortIcon("average")}
              </th>
              <th
                onClick={() => handleSort("stddev")}
                className="px-4 py-3 text-center text-table-header cursor-pointer select-none hover-elevate transition-colors"
                data-testid="header-stddev"
              >
                표준편차{getSortIcon("stddev")}
              </th>
              <th
                onClick={() => handleSort("timestamp")}
                className="px-4 py-3 text-center text-table-header cursor-pointer select-none hover-elevate transition-colors"
                data-testid="header-timestamp"
              >
                등록일{getSortIcon("timestamp")}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedRecords.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-muted-foreground text-body">
                  저장된 성적 기록이 없습니다.
                </td>
              </tr>
            ) : (
              sortedRecords.map((record) => (
                <Fragment key={record.id}>
                  <tr
                    onClick={() => toggleExpand(record.id)}
                    className="border-b border-[#e0e0e0] hover:bg-[#f5f5f5] cursor-pointer transition-colors duration-200"
                    data-testid={`row-record-${record.id}`}
                  >
                    <td className="px-4 py-3 text-center text-body" data-testid={`text-year-${record.id}`}>
                      {record.year}
                    </td>
                    <td className="px-4 py-3 text-center text-body" data-testid={`text-term-${record.id}`}>
                      {record.term}
                    </td>
                    <td className="px-4 py-3 text-center text-body" data-testid={`text-exam-${record.id}`}>
                      {record.exam}
                    </td>
                    <td className="px-4 py-3 text-center text-body" data-testid={`text-subject-${record.id}`}>
                      {record.subject}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-number" data-testid={`text-average-${record.id}`}>
                      {record.average.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-number" data-testid={`text-stddev-${record.id}`}>
                      {record.stddev.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center text-small" data-testid={`text-timestamp-${record.id}`}>
                      {record.timestamp.toLocaleString("ko-KR")}
                    </td>
                  </tr>
                  {expandedId === record.id && (
                    <tr>
                      <td colSpan={7} className="p-0">
                        <GradeDetailView record={record} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
