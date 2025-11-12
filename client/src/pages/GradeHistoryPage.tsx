import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchGradeRecords } from "@/lib/gradeService";
import GradeHistoryTable from "@/components/GradeHistoryTable";
import FilterPanel from "@/components/FilterPanel";
import ExportButton from "@/components/ExportButton";
import { Loader2 } from "lucide-react";

export default function GradeHistoryPage() {
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedTerm, setSelectedTerm] = useState("all");
  const [selectedSubject, setSelectedSubject] = useState("all");

  const { data: records, isLoading, error } = useQuery({
    queryKey: ["/api/grades"],
    queryFn: fetchGradeRecords,
  });

  const filteredRecords = useMemo(() => {
    if (!records) return [];

    return records.filter(record => {
      const yearMatch = selectedYear === "all" || record.year.toString() === selectedYear;
      const termMatch = selectedTerm === "all" || record.term === selectedTerm;
      const subjectMatch = selectedSubject === "all" || record.subject === selectedSubject;

      return yearMatch && termMatch && subjectMatch;
    });
  }, [records, selectedYear, selectedTerm, selectedSubject]);

  const handleReset = () => {
    setSelectedYear("all");
    setSelectedTerm("all");
    setSelectedSubject("all");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
          <p className="text-body text-muted-foreground">성적 기록을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-body text-destructive">데이터를 불러오는 중 오류가 발생했습니다.</p>
          <p className="text-small text-muted-foreground mt-2">{(error as Error).message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-title text-foreground">저장된 성적 기록</h2>
          <ExportButton records={filteredRecords} />
        </div>
        
        <FilterPanel
          records={records || []}
          selectedYear={selectedYear}
          selectedTerm={selectedTerm}
          selectedSubject={selectedSubject}
          onYearChange={setSelectedYear}
          onTermChange={setSelectedTerm}
          onSubjectChange={setSelectedSubject}
          onReset={handleReset}
        />

        {filteredRecords.length === 0 ? (
          <div className="text-center py-12" data-testid="text-empty-state">
            <p className="text-body text-muted-foreground">필터 조건에 맞는 성적 기록이 없습니다.</p>
          </div>
        ) : (
          <GradeHistoryTable records={filteredRecords} />
        )}
      </div>
    </div>
  );
}
