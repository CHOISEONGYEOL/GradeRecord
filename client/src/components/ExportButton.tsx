import { ProcessedGradeRecord } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";

interface ExportButtonProps {
  records: ProcessedGradeRecord[];
}

export default function ExportButton({ records }: ExportButtonProps) {
  const { toast } = useToast();

  const handleExport = () => {
    if (records.length === 0) {
      toast({
        title: "내보내기 실패",
        description: "내보낼 성적 기록이 없습니다.",
        variant: "destructive",
      });
      return;
    }

    try {
      const worksheetData: (string | number)[][] = [
        ["년도", "학기", "고사", "과목", "평균", "표준편차", "1등급", "2등급", "3등급", "4등급", "5등급", "6등급", "7등급", "8등급", "9등급", "등록일"],
      ];

      records.forEach(record => {
        const gradeSystem = Object.keys(record.buckets).length === 5 ? "5등급제" : "9등급제";
        const grades = gradeSystem === "5등급제" ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
        
        const gradeCounts: Record<number, number> = {};
        grades.forEach(grade => {
          gradeCounts[grade] = record.buckets[grade]?.length || 0;
        });

        const row: (string | number)[] = [
          record.year,
          record.term,
          record.exam,
          record.subject,
          parseFloat(record.average.toFixed(2)),
          parseFloat(record.stddev.toFixed(2)),
          gradeCounts[1],
          gradeCounts[2],
          gradeCounts[3],
          gradeCounts[4],
          gradeCounts[5],
          gradeSystem === "9등급제" ? gradeCounts[6] : "",
          gradeSystem === "9등급제" ? gradeCounts[7] : "",
          gradeSystem === "9등급제" ? gradeCounts[8] : "",
          gradeSystem === "9등급제" ? gradeCounts[9] : "",
          record.timestamp.toLocaleString("ko-KR"),
        ];

        worksheetData.push(row);
      });

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      
      const columnWidths = [
        { wch: 8 },   // 년도
        { wch: 10 },  // 학기
        { wch: 12 },  // 고사
        { wch: 15 },  // 과목
        { wch: 10 },  // 평균
        { wch: 12 },  // 표준편차
        { wch: 8 },   // 1등급
        { wch: 8 },   // 2등급
        { wch: 8 },   // 3등급
        { wch: 8 },   // 4등급
        { wch: 8 },   // 5등급
        { wch: 8 },   // 6등급
        { wch: 8 },   // 7등급
        { wch: 8 },   // 8등급
        { wch: 8 },   // 9등급
        { wch: 20 },  // 등록일
      ];
      worksheet["!cols"] = columnWidths;

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "성적기록");

      const date = new Date();
      const filename = `성적기록_${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}.xlsx`;
      
      XLSX.writeFile(workbook, filename);

      toast({
        title: "내보내기 완료",
        description: `${records.length}개의 성적 기록을 ${filename} 파일로 내보냈습니다.`,
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "내보내기 실패",
        description: "파일을 내보내는 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  };

  return (
    <Button
      onClick={handleExport}
      variant="outline"
      className="gap-2"
      data-testid="button-export-data"
    >
      <Download className="w-4 h-4" />
      <span>엑셀로 내보내기</span>
    </Button>
  );
}
