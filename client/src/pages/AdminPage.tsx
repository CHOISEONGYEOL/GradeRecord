import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { fetchGradeRecords, addGradeRecord, updateGradeRecord, deleteGradeRecord } from "@/lib/gradeService";
import { queryClient } from "@/lib/queryClient";
import { ProcessedGradeRecord, GradeSystemType } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Pencil, Trash2, Lock } from "lucide-react";

const ADMIN_PASSWORD = "admin1234";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ProcessedGradeRecord | null>(null);
  const [deleteConfirmRecord, setDeleteConfirmRecord] = useState<ProcessedGradeRecord | null>(null);
  const [formData, setFormData] = useState({
    subject: "",
    average: "",
    stddev: "",
    rawScores: "",
    gradeSystem: "9등급제" as GradeSystemType,
  });

  const { toast } = useToast();

  useEffect(() => {
    const savedAuth = sessionStorage.getItem("admin_auth");
    if (savedAuth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      sessionStorage.setItem("admin_auth", "true");
      setPassword("");
      toast({
        title: "인증 성공",
        description: "관리자 페이지에 접속했습니다.",
      });
    } else {
      toast({
        title: "인증 실패",
        description: "비밀번호가 올바르지 않습니다.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("admin_auth");
    toast({
      title: "로그아웃",
      description: "관리자 페이지에서 로그아웃했습니다.",
    });
  };
  const { data: records, isLoading } = useQuery({
    queryKey: ["/api/grades"],
    queryFn: fetchGradeRecords,
  });

  const addMutation = useMutation({
    mutationFn: addGradeRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grades"] });
      toast({
        title: "등록 완료",
        description: "성적 기록이 성공적으로 등록되었습니다.",
      });
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "등록 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateGradeRecord>[1] }) =>
      updateGradeRecord(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grades"] });
      toast({
        title: "수정 완료",
        description: "성적 기록이 성공적으로 수정되었습니다.",
      });
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "수정 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteGradeRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grades"] });
      toast({
        title: "삭제 완료",
        description: "성적 기록이 성공적으로 삭제되었습니다.",
      });
      setDeleteConfirmRecord(null);
    },
    onError: (error: Error) => {
      toast({
        title: "삭제 실패",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      subject: "",
      average: "",
      stddev: "",
      rawScores: "",
      gradeSystem: "9등급제",
    });
    setIsFormOpen(false);
    setEditingRecord(null);
  };

  const handleEdit = (record: ProcessedGradeRecord) => {
    setEditingRecord(record);
    setFormData({
      subject: record.subject,
      average: record.average.toString(),
      stddev: record.stddev.toString(),
      rawScores: record.rawScores.join(", "),
      gradeSystem: Object.keys(record.buckets).length === 5 ? "5등급제" : "9등급제",
    });
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const average = parseFloat(formData.average);
    const stddev = parseFloat(formData.stddev);
    const rawScores = formData.rawScores
      .split(",")
      .map((s) => parseFloat(s.trim()))
      .filter((n) => !isNaN(n));

    if (!formData.subject.trim()) {
      toast({
        title: "입력 오류",
        description: "과목명을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (isNaN(average) || isNaN(stddev)) {
      toast({
        title: "입력 오류",
        description: "평균과 표준편차는 숫자여야 합니다.",
        variant: "destructive",
      });
      return;
    }

    if (rawScores.length === 0) {
      toast({
        title: "입력 오류",
        description: "최소 1개 이상의 원점수를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    const data = {
      subject: formData.subject.trim(),
      average,
      stddev,
      rawScores,
      gradeSystem: formData.gradeSystem,
    };

    if (editingRecord) {
      updateMutation.mutate({ id: editingRecord.id, data });
    } else {
      addMutation.mutate(data);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md p-8" data-testid="card-login">
          <div className="flex flex-col items-center gap-6">
            <div className="flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Lock className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-heading text-foreground">관리자 인증</h2>
              <p className="text-small text-muted-foreground text-center">
                성적 기록을 관리하려면 비밀번호를 입력하세요.
              </p>
            </div>
            <form onSubmit={handleLogin} className="w-full space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">비밀번호</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호를 입력하세요"
                  data-testid="input-password"
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-full" data-testid="button-login">
                로그인
              </Button>
            </form>
            <p className="text-small text-muted-foreground">
              기본 비밀번호: admin1234
            </p>
          </div>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-title text-foreground">성적 기록 관리</h2>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              로그아웃
            </Button>
            <Button
              onClick={() => setIsFormOpen(true)}
              className="gap-2"
              data-testid="button-add-record"
            >
              <Plus className="w-4 h-4" />
              <span>새 기록 추가</span>
            </Button>
          </div>
        </div>

        {isFormOpen && (
          <Card className="p-6 mb-8" data-testid="card-record-form">
            <h3 className="text-body font-semibold mb-6 text-foreground">
              {editingRecord ? "성적 기록 수정" : "새 성적 기록"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="subject">과목명 *</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="예: 국어, 수학, 영어"
                    data-testid="input-subject"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gradeSystem">등급제 *</Label>
                  <Select
                    value={formData.gradeSystem}
                    onValueChange={(value: GradeSystemType) =>
                      setFormData({ ...formData, gradeSystem: value })
                    }
                  >
                    <SelectTrigger id="gradeSystem" data-testid="select-grade-system">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5등급제" data-testid="option-system-5">5등급제</SelectItem>
                      <SelectItem value="9등급제" data-testid="option-system-9">9등급제</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="average">평균 *</Label>
                  <Input
                    id="average"
                    type="number"
                    step="0.01"
                    value={formData.average}
                    onChange={(e) => setFormData({ ...formData, average: e.target.value })}
                    placeholder="예: 75.5"
                    data-testid="input-average"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stddev">표준편차 *</Label>
                  <Input
                    id="stddev"
                    type="number"
                    step="0.01"
                    value={formData.stddev}
                    onChange={(e) => setFormData({ ...formData, stddev: e.target.value })}
                    placeholder="예: 12.3"
                    data-testid="input-stddev"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rawScores">원점수 (쉼표로 구분) *</Label>
                <Textarea
                  id="rawScores"
                  value={formData.rawScores}
                  onChange={(e) => setFormData({ ...formData, rawScores: e.target.value })}
                  placeholder="예: 95, 87, 92, 78, 65, 70, 88, 91, 73, 80"
                  rows={3}
                  data-testid="input-raw-scores"
                />
                <p className="text-small text-muted-foreground">
                  점수를 쉼표(,)로 구분하여 입력하세요.
                </p>
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  data-testid="button-cancel-form"
                >
                  취소
                </Button>
                <Button
                  type="submit"
                  disabled={addMutation.isPending || updateMutation.isPending}
                  data-testid="button-submit-form"
                >
                  {addMutation.isPending || updateMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      <span>처리 중...</span>
                    </>
                  ) : editingRecord ? (
                    "수정"
                  ) : (
                    "추가"
                  )}
                </Button>
              </div>
            </form>
          </Card>
        )}

        <div className="space-y-4">
          {records && records.length === 0 ? (
            <Card className="p-12 text-center" data-testid="text-no-records">
              <p className="text-body text-muted-foreground">등록된 성적 기록이 없습니다.</p>
            </Card>
          ) : (
            records?.map((record) => (
              <Card key={record.id} className="p-4" data-testid={`card-record-${record.id}`}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-body font-semibold text-foreground">
                        {record.subject}
                      </h3>
                      <span className="text-small text-muted-foreground">
                        {record.year}년 {record.term} {record.exam}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-small">
                      <span className="text-muted-foreground">
                        평균: <span className="text-foreground font-medium">{record.average.toFixed(2)}</span>
                      </span>
                      <span className="text-muted-foreground">
                        표준편차: <span className="text-foreground font-medium">{record.stddev.toFixed(2)}</span>
                      </span>
                      <span className="text-muted-foreground">
                        학생 수: <span className="text-foreground font-medium">{record.rawScores.length}명</span>
                      </span>
                      <span className="text-muted-foreground">
                        등급제: <span className="text-foreground font-medium">
                          {Object.keys(record.buckets).length}등급제
                        </span>
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEdit(record)}
                      data-testid={`button-edit-${record.id}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setDeleteConfirmRecord(record)}
                      data-testid={`button-delete-${record.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      <AlertDialog
        open={!!deleteConfirmRecord}
        onOpenChange={(open) => !open && setDeleteConfirmRecord(null)}
      >
        <AlertDialogContent data-testid="dialog-delete-confirm">
          <AlertDialogHeader>
            <AlertDialogTitle>정말 삭제하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteConfirmRecord?.subject} ({deleteConfirmRecord?.year}년 {deleteConfirmRecord?.term}{" "}
              {deleteConfirmRecord?.exam}) 기록이 영구적으로 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirmRecord && deleteMutation.mutate(deleteConfirmRecord.id)}
              className="bg-destructive text-destructive-foreground hover-elevate"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  삭제 중...
                </>
              ) : (
                "삭제"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
