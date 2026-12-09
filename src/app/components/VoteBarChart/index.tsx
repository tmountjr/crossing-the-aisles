"use client";

import { Bar } from "react-chartjs-2";
import { useColorScheme } from "@/exports/colors";
import NavButton from "@/app/components/NavButton";
import React, { useEffect, useMemo, useState } from "react";
import type { ChartData, ChartOptions } from "chart.js";
import type { LegislatorSummary } from "@/db/queries/legislators";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpShortWide, faArrowUpWideShort } from "@fortawesome/free-solid-svg-icons";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const ITEMS_PER_PAGE = 10;

interface Reducer {
  labels: string[];
  normalizedValues: number[];
  backgroundColors: string[];
}

interface VoteBarChartProps {
  congress: number;
  members: LegislatorSummary[];
}

const crossingRate = (m: LegislatorSummary) => m.crossed / m.contested;

const VoteBarChart: React.FC<VoteBarChartProps> = ({ members }) => {
  const [page, setPage] = useState(0);
  const [displayData, setDisplayData] = useState<ChartData<"bar">>();
  const [displayOptions, setDisplayOptions] = useState<ChartOptions<"bar">>();
  const [sortOrder, setSortOrder] = useState("desc");

  const colorScheme = useColorScheme();

  const bplData = useMemo(() => {
    const scored = members.filter((m) => m.contested > 0);
    const direction = sortOrder === "asc" ? 1 : -1;
    return scored.sort(
      (a, b) =>
        direction * (crossingRate(a) - crossingRate(b)) ||
        a.name.localeCompare(b.name)
    );
  }, [members, sortOrder]);
  const recordCount = bplData.length;

  useEffect(() => setPage(0), [members, sortOrder]);

  // Don't re-fetch the data when just the page changes, but do reslice the original
  // data. Also watch the color scheme for changes and rebuild the data and options if it changes.
  useEffect(() => {
    const startIndex = page * ITEMS_PER_PAGE;
    const paginatedData = bplData.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );

    const { labels, normalizedValues, backgroundColors } =
      paginatedData.reduce<Reducer>(
        (acc, curr) => {
          acc.labels.push(
            `${curr.name} (${curr.chamber === "s" ? "Sen." : "Rep."}) - ${curr.crossed} / ${curr.contested}`
          );
          acc.normalizedValues.push(crossingRate(curr) * 100);
          acc.backgroundColors.push(colorScheme[curr.party] || colorScheme.I);

          return acc;
        },
        {
          labels: [],
          normalizedValues: [],
          backgroundColors: [],
        }
      );

    setDisplayData({
      labels,
      datasets: [
        {
          label: "Crossed the aisle (% of contested votes)",
          data: normalizedValues,
          backgroundColor: backgroundColors,
          borderColor: "white",
          borderWidth: 1,
        },
      ],
    });

    setDisplayOptions({
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: "y" as const,
      scales: {
        x: {
          min: 0,
          suggestedMax: 10,
          grid: { color: colorScheme.gridX },
        },
        y: {
          ticks: { display: true },
          grid: { color: colorScheme.gridY },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: { xAlign: "left" as const },
      },
    });

    ChartJS.defaults.color = colorScheme.legendColor;
  }, [page, bplData, colorScheme]);

  return (
    <div className="w-full">
      <div className="mt-10 lg:mt-20 lg:max-w-[768px] m-auto">
        <h2 className="text-center text-xl font-bold">Explanation</h2>
        <p className="mt-2">
          Each bar shows how often a legislator crossed the aisle: on{" "}
          <strong>contested</strong> roll calls, where most Democrats and most
          Republicans voted opposite ways, the share of votes where they sided
          with the other party&apos;s majority. Independents are scored against
          the party they caucus with. The label shows crossings out of
          contested votes. The full methodology is{" "}
          <Link
            className="underline"
            href="/about#what-is-crossing-the-aisle"
            rel="noopener noreferrer"
          >
            on the About page
          </Link>
          .
        </p>
        <p className="mt-2">
          Votes where both parties&apos; majorities agreed are bipartisan and
          don&apos;t count either way, and neither do missed votes. Because
          the rate is a share of each legislator&apos;s own contested votes,
          Senators and Representatives can be compared on the same chart.
        </p>
      </div>
      {displayData && (
        <>
          <div className="mt-4 text-center flex flex-row justify-start items-center gap-4 lg:gap-10">
            <NavButton
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
              direction="previous"
            />
            <NavButton
              disabled={page * ITEMS_PER_PAGE + ITEMS_PER_PAGE >= recordCount}
              onClick={() => setPage(page + 1)}
              direction="next"
            />

            {sortOrder === "desc" && (
              <button
                className="px-4 py-2 rounded-lg font-medium transition-colors bg-white text-gray-950 border border-gray-300 dark:bg-gray-800 dark:text-gray-50 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:cursor-pointer hover:bg-gray-100 flex flex-row gap-2 items-center"
                onClick={() => setSortOrder("asc")}
              >
                <FontAwesomeIcon
                  icon={faArrowUpWideShort}
                  className="fa fa-fw"
                />
              </button>
            )}

            {sortOrder === "asc" && (
              <button
                className="px-4 py-2 rounded-lg font-medium transition-colors bg-white text-gray-950 border border-gray-300 dark:bg-gray-800 dark:text-gray-50 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:cursor-pointer hover:bg-gray-100 flex flex-row gap-2 items-center"
                onClick={() => setSortOrder("desc")}
              >
                <FontAwesomeIcon
                  icon={faArrowUpShortWide}
                  className="fa fa-fw"
                />
              </button>
            )}
            
            <span>
              Currently viewing page {page + 1} of{" "}
              {Math.ceil(recordCount / ITEMS_PER_PAGE)}.
            </span>
          </div>
          <div className="lg:h-[750px] h-[500px]">
            <Bar data={displayData} options={displayOptions}></Bar>
          </div>
        </>
      )}
    </div>
  );
};

export default VoteBarChart;
