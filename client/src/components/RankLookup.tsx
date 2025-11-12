import { useState } from "react";
import { calculateRank } from "@/lib/gradeService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface RankLookupProps {
  rawScores: number[];
}

export default function RankLookup({ rawScores }: RankLookupProps) {
  const [score, setScore] = useState("");
  const [result, setResult] = useState<string>("등수");

  const handleLookup = () => {
    const numScore = parseFloat(score);
    
    if (isNaN(numScore)) {
      alert("점수를 입력하세요!");
      return;
    }
    
    const rank = calculateRank(numScore, rawScores);
    setResult(rank);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleLookup();
    }
  };

  return (
    <div className="flex flex-col gap-3" data-testid="panel-lookup">
      <h3 className="text-section text-center font-semibold">내 점수 등수 확인</h3>
      
      <Input
        type="number"
        value={score}
        onChange={(e) => setScore(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="학생 점수 입력"
        className="h-11 text-body border-2 focus-visible:ring-primary"
        data-testid="input-score"
      />
      
      <Button
        onClick={handleLookup}
        className="h-11 bg-success hover:bg-success/90 text-success-foreground font-semibold"
        data-testid="button-lookup"
      >
        개인 등수 조회
      </Button>
      
      <p
        className="text-rank-result text-center font-bold text-[#212121] py-6"
        data-testid="text-result"
      >
        {result}
      </p>
    </div>
  );
}
