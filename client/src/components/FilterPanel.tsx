import { ProcessedGradeRecord } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FilterPanelProps {
  records: ProcessedGradeRecord[];
  selectedYear: string;
  selectedTerm: string;
  selectedSubject: string;
  onYearChange: (year: string) => void;
  onTermChange: (term: string) => void;
  onSubjectChange: (subject: string) => void;
  onReset: () => void;
}

export default function FilterPanel({
  records,
  selectedYear,
  selectedTerm,
  selectedSubject,
  onYearChange,
  onTermChange,
  onSubjectChange,
  onReset,
}: FilterPanelProps) {
  const years = Array.from(new Set(records.map(r => r.year.toString()))).sort((a, b) => Number(b) - Number(a));
  const terms = Array.from(new Set(records.map(r => r.term))).sort();
  const subjects = Array.from(new Set(records.map(r => r.subject))).sort();

  const hasActiveFilters = selectedYear !== "all" || selectedTerm !== "all" || selectedSubject !== "all";

  return (
    <Card className="p-4 mb-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-body font-semibold text-foreground">필터</h3>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="gap-1"
              data-testid="button-reset-filters"
            >
              <X className="w-4 h-4" />
              <span>초기화</span>
            </Button>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="year-filter" className="text-small text-muted-foreground">
              년도
            </label>
            <Select value={selectedYear} onValueChange={onYearChange}>
              <SelectTrigger id="year-filter" data-testid="select-year-filter">
                <SelectValue placeholder="모든 년도" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" data-testid="option-year-all">모든 년도</SelectItem>
                {years.map(year => (
                  <SelectItem key={year} value={year} data-testid={`option-year-${year}`}>
                    {year}년
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="term-filter" className="text-small text-muted-foreground">
              학기
            </label>
            <Select value={selectedTerm} onValueChange={onTermChange}>
              <SelectTrigger id="term-filter" data-testid="select-term-filter">
                <SelectValue placeholder="모든 학기" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" data-testid="option-term-all">모든 학기</SelectItem>
                {terms.map(term => (
                  <SelectItem key={term} value={term} data-testid={`option-term-${term}`}>
                    {term}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="subject-filter" className="text-small text-muted-foreground">
              과목
            </label>
            <Select value={selectedSubject} onValueChange={onSubjectChange}>
              <SelectTrigger id="subject-filter" data-testid="select-subject-filter">
                <SelectValue placeholder="모든 과목" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" data-testid="option-subject-all">모든 과목</SelectItem>
                {subjects.map(subject => (
                  <SelectItem key={subject} value={subject} data-testid={`option-subject-${subject}`}>
                    {subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2">
            {selectedYear !== "all" && (
              <div className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-md text-small" data-testid="badge-filter-year">
                <span>년도: {selectedYear}년</span>
                <button
                  onClick={() => onYearChange("all")}
                  className="hover-elevate active-elevate-2 rounded-sm"
                  data-testid="button-clear-year"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {selectedTerm !== "all" && (
              <div className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-md text-small" data-testid="badge-filter-term">
                <span>학기: {selectedTerm}</span>
                <button
                  onClick={() => onTermChange("all")}
                  className="hover-elevate active-elevate-2 rounded-sm"
                  data-testid="button-clear-term"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {selectedSubject !== "all" && (
              <div className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-md text-small" data-testid="badge-filter-subject">
                <span>과목: {selectedSubject}</span>
                <button
                  onClick={() => onSubjectChange("all")}
                  className="hover-elevate active-elevate-2 rounded-sm"
                  data-testid="button-clear-subject"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
