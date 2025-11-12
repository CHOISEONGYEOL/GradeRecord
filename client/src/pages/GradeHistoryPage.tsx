import { useQuery } from "@tanstack/react-query";
import { fetchGradeRecords } from "@/lib/gradeService";
import GradeHistoryTable from "@/components/GradeHistoryTable";
import { Loader2 } from "lucide-react";

export default function GradeHistoryPage() {
  const { data: records, isLoading, error } = useQuery({
    queryKey: ["/api/grades"],
    queryFn: fetchGradeRecords,
  });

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
        <h2 className="text-title text-center mb-8 text-foreground">저장된 성적 기록</h2>
        <GradeHistoryTable records={records || []} />
      </div>
    </div>
  );
}
