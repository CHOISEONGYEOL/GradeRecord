import { z } from "zod";

// Grade record from Firebase Firestore
export interface GradeRecord {
  id: string;
  subject: string;
  average: number;
  stddev: number;
  rawScores: number[];
  buckets: Record<number, number[]>;
  timestamp: Date;
  totalStudents?: number; // Optional: user-provided total student count
}

// Processed grade record with computed fields
export interface ProcessedGradeRecord extends GradeRecord {
  year: number;
  term: string;
  exam: string;
  sorted: number[];
}

// Grade distribution data for detail view
export interface GradeDistribution {
  grade: number;
  scoreRange: string;
  cutRank: string;
  absoluteCut: string;
  tiedStudents: string;
}

// Chart data for histogram
export interface ChartBin {
  label: string;
  min: number;
  max: number;
  count: number;
}

// Sort configuration
export interface SortConfig {
  key: keyof ProcessedGradeRecord;
  direction: "asc" | "desc";
}

// Grade system types
export type GradeSystemType = "5등급제" | "9등급제";

// Cut ratios for grade systems
export const GRADE_CUT_RATIOS: Record<GradeSystemType, Record<number, number>> = {
  "5등급제": {
    1: 0.10,
    2: 0.34,
    3: 0.66,
    4: 0.90,
    5: 1.00,
  },
  "9등급제": {
    1: 0.04,
    2: 0.11,
    3: 0.23,
    4: 0.40,
    5: 0.60,
    6: 0.77,
    7: 0.89,
    8: 0.96,
    9: 1.00,
  },
};

// Korean term and exam detection
export function detectTermAndExam(date: Date): { term: string; exam: string } {
  const month = date.getMonth() + 1;
  
  const term = month >= 3 && month <= 8 ? "1학기" : month >= 9 ? "2학기" : "-";
  
  const exam =
    term === "1학기" && month >= 4 && month <= 5 ? "중간고사" :
    term === "1학기" && month >= 7 && month <= 8 ? "기말고사" :
    term === "2학기" && month >= 9 && month <= 10 ? "중간고사" :
    term === "2학기" && month >= 11 && month <= 12 ? "기말고사" : "-";
  
  return { term, exam };
}
