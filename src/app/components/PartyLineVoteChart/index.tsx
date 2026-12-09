"use client";

import { draw } from "patternomaly";
import { Bar } from "react-chartjs-2";
import { useEffect, useState } from "react";
import { useColorScheme } from "@/exports/colors";
import NavButton from "@/app/components/NavButton";
import type { RollCall } from "@/db/queries/rollCalls";
import type { ChartData, ChartOptions } from "chart.js";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface PLVChartProps {
  votes: RollCall[];
  labels: string[];
  usePagination?: boolean;
  itemsPerPage?: number;
}

type Series = { label: string; party: string; nay: boolean; value: (v: RollCall) => number };

const SERIES: Series[] = [
  { label: "Democrats: Yea", party: "D", nay: false, value: (v) => v.dYea },
  { label: "Independents: Yea", party: "I", nay: false, value: (v) => v.iYea },
  { label: "Republicans: Yea", party: "R", nay: false, value: (v) => v.rYea },
  { label: "Democrats: Nay", party: "D", nay: true, value: (v) => v.dNay },
  { label: "Independents: Nay", party: "I", nay: true, value: (v) => v.iNay },
  { label: "Republicans: Nay", party: "R", nay: true, value: (v) => v.rNay },
];

const DEFAULT_ITEMS_PER_PAGE = 10;

const DEFAULT_CHART_DATA: ChartData<"bar"> = {
  labels: [],
  datasets: [],
};

const PartyLineVoteChart: React.FC<PLVChartProps> = ({
  votes,
  labels,
  usePagination = true,
  itemsPerPage = DEFAULT_ITEMS_PER_PAGE,
}) => {
  const colorScheme = useColorScheme();

  const [page, setPage] = useState(0);
  const [displayData, setDisplayData] =
    useState<ChartData<"bar">>(DEFAULT_CHART_DATA);

  const recordCount = votes.length;

  useEffect(() => {
    const start = usePagination ? page * itemsPerPage : 0;
    const end = usePagination ? start + itemsPerPage : votes.length;
    const pageVotes = votes.slice(start, end);

    setDisplayData({
      labels: labels.slice(start, end),
      datasets: SERIES.map((series) => ({
        label: series.label,
        data: pageVotes.map(series.value),
        backgroundColor: series.nay
          ? draw("zigzag-vertical", colorScheme[series.party], "white", 15)
          : colorScheme[series.party],
        borderColor: series.nay ? "black" : undefined,
        borderWidth: series.nay ? 1 : 0,
      })),
    });

    ChartJS.defaults.color = colorScheme.legendColor;
  }, [itemsPerPage, votes, page, usePagination, labels, colorScheme]);

  const chartOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y" as const,
    scales: {
      x: {
        grid: { color: "#f0f0f0" },
        stacked: true,
        beginAtZero: true,
      },
      y: {
        grid: { color: "#f0f0f0" },
        stacked: true,
      },
    },
  };

  // Dynamically decide on the height of the chart area.
  let heightOptions = "h-[300px] lg:h-[400px]";
  const heightCheck = usePagination ? itemsPerPage : votes.length;

  if (heightCheck > 5) {
    heightOptions = "h-[400px] lg:h-[600px]";
  }
  if (heightCheck > 10) {
    heightOptions = "h-[600px] lg:h-[800px]";
  }
  if (heightCheck > 15) {
    heightOptions = "h-[800px] lg:h-[1000px]";
  }
  if (heightCheck > 20) {
    heightOptions = "h-[1000px] lg:h-[1200px]";
  }

  return (
    <div className="w-full">
      {usePagination && (
        <div className="mt-4 text-center flex flex-row justify-start items-center gap-4 lg:gap-10">
          <NavButton
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            direction="previous"
          />
          <NavButton
            disabled={page * itemsPerPage + itemsPerPage >= recordCount}
            onClick={() => setPage(page + 1)}
            direction="next"
          />
          <span>
            Currently viewing page {page + 1} of{" "}
            {Math.ceil(recordCount / itemsPerPage)}.
          </span>
        </div>
      )}
      <div className={`mt-10 ${heightOptions}`}>
        <Bar data={displayData} options={chartOptions} />
      </div>
    </div>
  );
};

export default PartyLineVoteChart;
