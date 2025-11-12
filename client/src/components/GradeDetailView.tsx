import { useState } from "react";
import type { ProcessedGradeRecord } from "@shared/schema";
import { GRADE_CUT_RATIOS } from "@shared/schema";
import { ChevronRight, ChevronLeft } from "lucide-react";
import ScoreHistogram from "./ScoreHistogram";
import RankLookup from "./RankLookup";

interface GradeDetailViewProps {
  record: ProcessedGradeRecord;
}

export default function GradeDetailView({ record }: GradeDetailViewProps) {
  const [showChart, setShowChart] = useState(false);

  const gradeSystem = Object.keys(record.buckets).length === 5 ? "5등급제" : "9등급제";
  const cutRatios = GRADE_CUT_RATIOS[gradeSystem];
  const totalStudents = record.rawScores.length;

  const getGradeDistribution = () => {
    return Object.keys(record.buckets).map((gradeKey) => {
      const grade = parseInt(gradeKey);
      const scores = record.buckets[grade];
      
      const scoreRange = scores.length
        ? scores[0] === scores[scores.length - 1]
          ? `${scores[0]}점`
          : `${Math.max(...scores)}점 ~ ${Math.min(...scores)}점`
        : "-";
      
      const cutRank = scores.length
        ? `${record.sorted.lastIndexOf(scores[scores.length - 1]) + 1}등`
        : "-";
      
      // Use Math.ceil to match bucket calculation logic for small cohorts
      const absoluteCut = totalStudents > 0
        ? `${Math.ceil(cutRatios[grade] * totalStudents)}등`
        : "-";
      
      const tiedStudents = scores.length
        ? Object.entries(
            scores.reduce((acc, s) => {
              acc[s] = (acc[s] || 0) + 1;
              return acc;
            }, {} as Record<number, number>)
          )
            .filter(([, count]) => count > 1)
            .sort((a, b) => Number(b[0]) - Number(a[0]))
            .map(([score, count]) => `${score}점(${count}명)`)
            .join(", ") || "-"
        : "-";
      
      return {
        grade,
        scoreRange,
        cutRank,
        absoluteCut,
        tiedStudents,
      };
    });
  };

  const distribution = getGradeDistribution();

  return (
    <div className="bg-white p-6 mx-2 my-4 rounded-lg shadow-md" data-testid="detail-container">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* View Panel (Table/Chart) */}
        <div className="flex-[3] relative">
          <div className="flex justify-end mb-2">
            {!showChart ? (
              <button
                onClick={() => setShowChart(true)}
                className="w-8 h-8 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors flex items-center justify-center"
                title="차트 보기"
                data-testid="button-show-chart"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={() => setShowChart(false)}
                className="w-8 h-8 bg-primary text-white rounded-md hover:bg-primary/90 transition-colors flex items-center justify-center"
                title="표 보기"
                data-testid="button-show-table"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
          </div>

          {!showChart ? (
            <div className="space-y-4">
              {/* Grade Distribution Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse shadow-sm">
                  <thead>
                    <tr className="bg-[#f2f2f2]">
                      <th className="border border-[#e0e0e0] px-4 py-3 text-center text-table-header">등급</th>
                      <th className="border border-[#e0e0e0] px-4 py-3 text-center text-table-header">점수 범위</th>
                      <th className="border border-[#e0e0e0] px-4 py-3 text-center text-table-header">등급 컷</th>
                      <th className="border border-[#e0e0e0] px-4 py-3 text-center text-table-header">등급컷 절대값</th>
                      <th className="border border-[#e0e0e0] px-4 py-3 text-center text-table-header">동점자</th>
                    </tr>
                  </thead>
                  <tbody>
                    {distribution.map((item, index) => (
                      <tr
                        key={item.grade}
                        className={index % 2 === 0 ? "bg-white" : "bg-[#fafafa]"}
                      >
                        <td className="border border-[#e0e0e0] px-4 py-3 text-center">
                          <span className="inline-block bg-primary/10 text-primary font-semibold px-3 py-1 rounded-md">
                            {item.grade}등급
                          </span>
                        </td>
                        <td className="border border-[#e0e0e0] px-4 py-3 text-center font-mono text-body">
                          {item.scoreRange}
                        </td>
                        <td className="border border-[#e0e0e0] px-4 py-3 text-center font-mono text-body">
                          {item.cutRank}
                        </td>
                        <td className="border border-[#e0e0e0] px-4 py-3 text-center font-mono text-body">
                          {item.absoluteCut}
                        </td>
                        <td className="border border-[#e0e0e0] px-4 py-3 text-center text-small">
                          {item.tiedStudents}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Stats Summary Table */}
              <div className="flex justify-center">
                <table className="w-full max-w-md border-collapse shadow-sm">
                  <thead>
                    <tr className="bg-[#eaeaea]">
                      <th className="border border-[#e0e0e0] px-4 py-3 text-center text-table-header">평균</th>
                      <th className="border border-[#e0e0e0] px-4 py-3 text-center text-table-header">표준편차</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-white">
                      <td className="border border-[#e0e0e0] px-4 py-3 text-center font-mono text-number">
                        {record.average.toFixed(2)}
                      </td>
                      <td className="border border-[#e0e0e0] px-4 py-3 text-center font-mono text-number">
                        {record.stddev.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white p-4 flex justify-center">
              <div className="w-full max-w-[960px]">
                <ScoreHistogram scores={record.rawScores} />
              </div>
            </div>
          )}
        </div>

        {/* Lookup Panel */}
        <div className="flex-1 border-l-0 lg:border-l border-[#e0e0e0] pl-0 lg:pl-6">
          <RankLookup rawScores={record.rawScores} />
        </div>
      </div>
    </div>
  );
}
