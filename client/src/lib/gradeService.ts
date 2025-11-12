import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "./firebase";
import type { GradeRecord, ProcessedGradeRecord, GradeSystemType } from "@shared/schema";
import { GRADE_CUT_RATIOS, detectTermAndExam } from "@shared/schema";

export async function fetchGradeRecords(): Promise<ProcessedGradeRecord[]> {
  const records: ProcessedGradeRecord[] = [];
  const snapshot = await getDocs(collection(db, "grades"));
  
  snapshot.forEach((doc) => {
    const data = doc.data();
    
    // Parse timestamp
    const tsObj = data.timestamp?.toDate ? data.timestamp.toDate() : new Date();
    const year = tsObj.getFullYear();
    const { term, exam } = detectTermAndExam(tsObj);
    
    // Get raw scores and calculate grade system
    const rawScores = data.rawScores ?? [];
    const totalStudents = rawScores.length;
    const gradeSystem: GradeSystemType = 
      Object.keys(data.buckets ?? {}).length === 5 ? "5등급제" : "9등급제";
    const cutRatios = GRADE_CUT_RATIOS[gradeSystem];
    
    // Calculate score ranks for tie-breaking
    const scoreRanks: Record<number, { start: number; count: number }> = {};
    let rank = 1;
    const sorted = [...rawScores].sort((a, b) => b - a);
    
    sorted.forEach((score, i) => {
      if (i > 0 && score !== sorted[i - 1]) {
        rank = i + 1;
      }
      if (!scoreRanks[score]) {
        scoreRanks[score] = { start: rank, count: 0 };
      }
      scoreRanks[score].count++;
    });
    
    // Reconstruct buckets with proper tie-breaker handling
    const buckets: Record<number, number[]> = {};
    const grades = gradeSystem === "5등급제" ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
    let currentIndex = 0;
    
    for (const grade of grades) {
      buckets[grade] = [];
      // Use Math.ceil to ensure at least 1 student in top grades for small cohorts
      // This prevents 0.04 * 10 = 0.4 from rounding down to 0
      const cutRank = totalStudents > 0 ? Math.ceil(cutRatios[grade] * totalStudents) : 0;
      
      while (currentIndex < sorted.length) {
        const score = sorted[currentIndex];
        const { start, count } = scoreRanks[score];
        
        // If the tie starts before or at the cut rank, include all tied scores
        // This prevents splitting ties across grade boundaries
        if (start <= cutRank) {
          buckets[grade].push(...Array(count).fill(score));
          currentIndex += count;
        } else {
          break;
        }
      }
    }
    
    // Place any remaining scores in lowest grade
    while (currentIndex < sorted.length) {
      const score = sorted[currentIndex];
      const { count } = scoreRanks[score];
      buckets[grades[grades.length - 1]].push(...Array(count).fill(score));
      currentIndex += count;
    }
    
    records.push({
      id: doc.id,
      subject: data.subject ?? "-",
      average: data.average != null ? parseFloat(data.average) : 0,
      stddev: data.stddev != null ? parseFloat(data.stddev) : 0,
      rawScores,
      buckets,
      timestamp: tsObj,
      year,
      term,
      exam,
      sorted,
      totalStudents: data.totalStudents,
    });
  });
  
  return records;
}

export function calculateRank(score: number, rawScores: number[]): string {
  // Sort scores in descending order for accurate rank calculation
  const sortedScores = [...rawScores].sort((a, b) => b - a);
  
  // Use indexOf to get the best (lowest) rank for tied scores
  const exactIndex = sortedScores.indexOf(score);
  
  if (exactIndex !== -1) {
    // Check if there are multiple students with this score
    const firstIndex = sortedScores.indexOf(score);
    const lastIndex = sortedScores.lastIndexOf(score);
    
    if (firstIndex === lastIndex) {
      // Only one student with this score
      return `${exactIndex + 1}등`;
    } else {
      // Multiple students with this score (tied)
      return `${firstIndex + 1}등~${lastIndex + 1}등`;
    }
  }
  
  // Find range - score is not in the list
  const higherScoreIndex = sortedScores.findIndex(s => s < score);
  
  if (higherScoreIndex === -1) {
    // Score is lower than all scores
    return `${sortedScores.length + 1}등`;
  }
  
  if (higherScoreIndex === 0) {
    // Score is higher than all scores
    return "1등";
  }
  
  // Score falls between two existing scores
  // higherScoreIndex is 0-based, so add 1 to convert to 1-based rank
  const rank = higherScoreIndex + 1;
  
  return `${rank}등`;
}

// Add a new grade record to Firestore
export async function addGradeRecord(data: {
  subject: string;
  average: number;
  stddev: number;
  rawScores: number[];
  gradeSystem: GradeSystemType;
  totalStudents?: number;
}): Promise<string> {
  const { subject, average, stddev, rawScores, gradeSystem, totalStudents } = data;
  
  // Calculate buckets based on grade system
  const cutRatios = GRADE_CUT_RATIOS[gradeSystem];
  const actualTotal = totalStudents ?? rawScores.length;
  const sorted = [...rawScores].sort((a, b) => b - a);
  
  // Calculate score ranks for tie-breaking
  const scoreRanks: Record<number, { start: number; count: number }> = {};
  let rank = 1;
  
  sorted.forEach((score, i) => {
    if (i > 0 && score !== sorted[i - 1]) {
      rank = i + 1;
    }
    if (!scoreRanks[score]) {
      scoreRanks[score] = { start: rank, count: 0 };
    }
    scoreRanks[score].count++;
  });
  
  // Build buckets
  const buckets: Record<number, number[]> = {};
  const grades = gradeSystem === "5등급제" ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
  let currentIndex = 0;
  
  for (const grade of grades) {
    buckets[grade] = [];
    const cutRank = actualTotal > 0 ? Math.ceil(cutRatios[grade] * actualTotal) : 0;
    
    while (currentIndex < sorted.length) {
      const score = sorted[currentIndex];
      const { start, count } = scoreRanks[score];
      
      if (start <= cutRank) {
        buckets[grade].push(...Array(count).fill(score));
        currentIndex += count;
      } else {
        break;
      }
    }
  }
  
  // Place remaining scores in lowest grade
  while (currentIndex < sorted.length) {
    const score = sorted[currentIndex];
    const { count } = scoreRanks[score];
    buckets[grades[grades.length - 1]].push(...Array(count).fill(score));
    currentIndex += count;
  }
  
  const docRef = await addDoc(collection(db, "grades"), {
    subject,
    average,
    stddev,
    rawScores,
    buckets,
    timestamp: Timestamp.now(),
    ...(totalStudents !== undefined && { totalStudents }),
  });
  
  return docRef.id;
}

// Update an existing grade record
export async function updateGradeRecord(
  id: string,
  data: {
    subject: string;
    average: number;
    stddev: number;
    rawScores: number[];
    gradeSystem: GradeSystemType;
  }
): Promise<void> {
  const { subject, average, stddev, rawScores, gradeSystem } = data;
  
  // Recalculate buckets
  const cutRatios = GRADE_CUT_RATIOS[gradeSystem];
  const totalStudents = rawScores.length;
  const sorted = [...rawScores].sort((a, b) => b - a);
  
  const scoreRanks: Record<number, { start: number; count: number }> = {};
  let rank = 1;
  
  sorted.forEach((score, i) => {
    if (i > 0 && score !== sorted[i - 1]) {
      rank = i + 1;
    }
    if (!scoreRanks[score]) {
      scoreRanks[score] = { start: rank, count: 0 };
    }
    scoreRanks[score].count++;
  });
  
  const buckets: Record<number, number[]> = {};
  const grades = gradeSystem === "5등급제" ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
  let currentIndex = 0;
  
  for (const grade of grades) {
    buckets[grade] = [];
    const cutRank = totalStudents > 0 ? Math.ceil(cutRatios[grade] * totalStudents) : 0;
    
    while (currentIndex < sorted.length) {
      const score = sorted[currentIndex];
      const { start, count } = scoreRanks[score];
      
      if (start <= cutRank) {
        buckets[grade].push(...Array(count).fill(score));
        currentIndex += count;
      } else {
        break;
      }
    }
  }
  
  while (currentIndex < sorted.length) {
    const score = sorted[currentIndex];
    const { count } = scoreRanks[score];
    buckets[grades[grades.length - 1]].push(...Array(count).fill(score));
    currentIndex += count;
  }
  
  await updateDoc(doc(db, "grades", id), {
    subject,
    average,
    stddev,
    rawScores,
    buckets,
  });
}

// Delete a grade record
export async function deleteGradeRecord(id: string): Promise<void> {
  await deleteDoc(doc(db, "grades", id));
}
