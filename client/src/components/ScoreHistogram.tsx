import { useEffect, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface ScoreHistogramProps {
  scores: number[];
}

export default function ScoreHistogram({ scores }: ScoreHistogramProps) {
  const bins = [
    { label: "100점", min: 100, max: 100 },
    { label: "90점대", min: 90, max: 99 },
    { label: "80점대", min: 80, max: 89 },
    { label: "70점대", min: 70, max: 79 },
    { label: "60점대", min: 60, max: 69 },
    { label: "50점대", min: 50, max: 59 },
    { label: "40점대", min: 40, max: 49 },
    { label: "30점대", min: 30, max: 39 },
    { label: "20점대", min: 20, max: 29 },
    { label: "10점대", min: 10, max: 19 },
    { label: "10점 이하", min: 0, max: 9 },
  ];

  const counts = bins.map((b) =>
    scores.filter((s) => s >= b.min && (b.max === 100 ? s <= b.max : s < b.max + 1)).length
  );

  const data = {
    labels: bins.map((b) => b.label),
    datasets: [
      {
        label: "인원 수",
        data: counts,
        backgroundColor: "#1976d2",
        borderColor: "#1565c0",
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 16 / 9,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => `${context.parsed.y}명`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          color: "#616161",
          font: {
            size: 13,
          },
        },
        title: {
          display: true,
          text: "명",
          color: "#616161",
          font: {
            size: 14,
            weight: "500" as const,
          },
        },
        grid: {
          color: "#f5f5f5",
        },
      },
      x: {
        ticks: {
          color: "#616161",
          font: {
            size: 13,
          },
        },
        title: {
          display: true,
          text: "점수 구간",
          color: "#616161",
          font: {
            size: 14,
            weight: "500" as const,
          },
        },
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div className="w-full" data-testid="chart-histogram">
      <Bar data={data} options={options} />
    </div>
  );
}
