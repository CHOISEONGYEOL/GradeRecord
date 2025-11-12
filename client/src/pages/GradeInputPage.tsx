import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { addGradeRecord } from "@/lib/gradeService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function GradeInputPage() {
  const [subject, setSubject] = useState("");
  const [totalStudents, setTotalStudents] = useState("");
  const [scoresInput, setScoresInput] = useState("");
  const [studentScore, setStudentScore] = useState("");
  const [rankResult, setRankResult] = useState<{ rank: number; total: number } | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Auto-update total students count when scores change
  useEffect(() => {
    if (scoresInput.trim()) {
      const scores = scoresInput
        .split(/[\s,\n\t]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .map((s) => parseFloat(s))
        .filter((n) => !isNaN(n));
      
      if (scores.length > 0) {
        setTotalStudents(scores.length.toString());
      }
    }
  }, [scoresInput]);

  const addMutation = useMutation({
    mutationFn: addGradeRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grades"] });
      toast({
        title: "성공",
        description: "성적 데이터가 저장되었습니다.",
      });
      setSubject("");
      setTotalStudents("");
      setScoresInput("");
    },
    onError: (error: Error) => {
      toast({
        title: "오류",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleProcess = () => {
    if (!subject.trim()) {
      toast({
        title: "입력 오류",
        description: "과목명을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (!scoresInput.trim()) {
      toast({
        title: "입력 오류",
        description: "점수를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    try {
      const scores = scoresInput
        .split(/[\s,\n\t]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .map((s) => parseFloat(s))
        .filter((n) => !isNaN(n));

      if (scores.length === 0) {
        toast({
          title: "입력 오류",
          description: "유효한 점수를 입력해주세요.",
          variant: "destructive",
        });
        return;
      }

      // Validate and normalize total students
      let validatedTotal: number | undefined = undefined;
      if (totalStudents) {
        const parsedTotal = parseInt(totalStudents);
        if (!isNaN(parsedTotal)) {
          if (parsedTotal !== scores.length) {
            toast({
              title: "인원 수 불일치",
              description: `입력하신 총 인원 수(${parsedTotal}명)와 실제 점수 개수(${scores.length}개)가 다릅니다. 실제 점수 개수로 처리합니다.`,
            });
          }
          // Always use actual score count for consistency
          validatedTotal = scores.length;
        } else {
          validatedTotal = scores.length;
        }
      } else {
        validatedTotal = scores.length;
      }

      const average = scores.reduce((a, b) => a + b, 0) / scores.length;
      const variance = scores.reduce((sum, score) => sum + Math.pow(score - average, 2), 0) / scores.length;
      const stddev = Math.sqrt(variance);

      addMutation.mutate({
        subject: subject.trim(),
        average: parseFloat(average.toFixed(2)),
        stddev: parseFloat(stddev.toFixed(2)),
        rawScores: scores,
        gradeSystem: "9등급제",
        totalStudents: validatedTotal,
      });
    } catch (error) {
      toast({
        title: "처리 오류",
        description: "점수 데이터 처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  };

  const handleRankLookup = () => {
    if (!scoresInput.trim() || !studentScore.trim()) {
      toast({
        title: "입력 오류",
        description: "점수 데이터와 학생 점수를 모두 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    try {
      const scores = scoresInput
        .split(/[\s,\n\t]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .map((s) => parseFloat(s))
        .filter((n) => !isNaN(n));

      const score = parseFloat(studentScore);

      if (isNaN(score)) {
        toast({
          title: "입력 오류",
          description: "유효한 점수를 입력해주세요.",
          variant: "destructive",
        });
        return;
      }

      const sorted = [...scores].sort((a, b) => b - a);
      const rank = sorted.filter((s) => s > score).length + 1;

      setRankResult({ rank, total: scores.length });
    } catch (error) {
      toast({
        title: "처리 오류",
        description: "등수 계산 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2">성적 입력</h1>
          <p className="text-muted-foreground">
            왼쪽 패널에서 성적 데이터를 입력하고 "처리하기" 버튼을 클릭하세요.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 왼쪽: 입력 폼 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                성적 데이터 입력
              </CardTitle>
              <CardDescription>
                과목명과 학생들의 점수를 입력하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject" data-testid="label-subject">
                  과목명
                </Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="예: 지구과학I"
                  data-testid="input-subject"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="total-students" data-testid="label-total-students">
                  총 인원 수
                </Label>
                <Input
                  id="total-students"
                  type="number"
                  value={totalStudents}
                  onChange={(e) => setTotalStudents(e.target.value)}
                  placeholder="예: 100"
                  data-testid="input-total-students"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="scores" data-testid="label-scores">
                  점수 입력 (엑셀 복붙 가능)
                </Label>
                <Textarea
                  id="scores"
                  value={scoresInput}
                  onChange={(e) => setScoresInput(e.target.value)}
                  placeholder="점수를 입력하세요 (공백, 쉼표, 줄바꿈으로 구분)&#10;예: 85 90 78 92 88"
                  className="min-h-[200px] font-mono"
                  data-testid="textarea-scores"
                />
              </div>

              <Button
                onClick={handleProcess}
                disabled={addMutation.isPending}
                className="w-full"
                data-testid="button-process"
              >
                {addMutation.isPending ? "처리 중..." : "처리하기"}
              </Button>
            </CardContent>
          </Card>

          {/* 오른쪽: 등수 조회 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                내 점수 등수 확인
              </CardTitle>
              <CardDescription>
                학생의 점수를 입력하여 등수를 확인하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student-score" data-testid="label-student-score">
                  학생 점수
                </Label>
                <Input
                  id="student-score"
                  type="number"
                  value={studentScore}
                  onChange={(e) => setStudentScore(e.target.value)}
                  placeholder="예: 85"
                  data-testid="input-student-score"
                />
              </div>

              <Button
                onClick={handleRankLookup}
                variant="secondary"
                className="w-full"
                data-testid="button-rank-lookup"
              >
                등수 조회
              </Button>

              {rankResult && (
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-2" data-testid="text-rank-label">
                        개인 등수
                      </p>
                      <p className="text-4xl font-bold text-primary mb-1" data-testid="text-rank-value">
                        {rankResult.rank}등
                      </p>
                      <p className="text-sm text-muted-foreground" data-testid="text-rank-total">
                        전체 {rankResult.total}명 중
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {!rankResult && (
                <div className="text-center py-12 text-muted-foreground" data-testid="text-rank-empty">
                  <p>왼쪽에 점수를 입력하고</p>
                  <p>학생 점수를 입력한 후</p>
                  <p>등수 조회 버튼을 클릭하세요</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
