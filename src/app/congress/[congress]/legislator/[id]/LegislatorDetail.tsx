"use client";

import "./page.css";
import Link from "next/link";
import { Bar } from "react-chartjs-2";
import { useColorScheme } from "@/exports/colors";
import PageHeader from "@/app/components/PageHeader";
import Chip, { ChipStyle } from "@/app/components/Chip";
import CongressImage from "@/app/components/CongressImage";
import { seatLabel } from "@/app/components/LegislatorList";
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
import type {
  LegislatorSummary,
  MemberVote,
  getPerson,
  getSponsoredBills,
  getTermsInCongress,
} from "@/db/queries/legislators";
import {
  caucusName,
  chamberName,
  congressName,
  formatDate,
  memberTitle,
  partyName,
  percent,
} from "@/lib/format";
import { billHref, legislatorHref, nominationHref } from "@/lib/routes";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

type Person = NonNullable<Awaited<ReturnType<typeof getPerson>>>;
type Term = Awaited<ReturnType<typeof getTermsInCongress>>[number];
type SponsoredBill = Awaited<ReturnType<typeof getSponsoredBills>>[number];

interface PageProps {
  congress: number;
  person: Person;
  summaries: LegislatorSummary[];
  history: LegislatorSummary[];
  latestTerm: Term | null;
  crossedVotes: MemberVote[];
  nominationVotes: MemberVote[];
  sponsoredBills: SponsoredBill[];
}

const otherCaucus = (caucus: string | null) =>
  caucus === "D" ? "R" : caucus === "R" ? "D" : null;

const OUTCOME_TITLES: Record<string, string> = {
  aligned: "Voted with their party",
  crossed: "Crossed the aisle",
  bipartisan: "Bipartisan vote",
  abstain: "Did not vote",
  tie: "Their party split evenly",
  neither: "Voted with neither party's majority",
  unaffiliated: "No party caucus",
};

const SummaryChart = ({ summary }: { summary: LegislatorSummary }) => {
  const colorScheme = useColorScheme();
  const own = summary.caucus ?? "I";
  const other = otherCaucus(summary.caucus) ?? "I";
  const rows: [string, number, string][] = [
    ["With their party", summary.aligned, colorScheme[own]],
    ["Crossed the aisle", summary.crossed, colorScheme[other]],
    ["Bipartisan", summary.bipartisan, colorScheme.I],
    [
      "Other contested",
      summary.neither + summary.tie,
      colorScheme.gridX || "#999",
    ],
    ["Did not vote", summary.abstain, colorScheme["Not Voting"]],
  ];
  const data: ChartData<"bar"> = {
    labels: ["Votes"],
    datasets: rows
      .filter(([, value]) => value > 0)
      .map(([label, value, color]) => ({
        label,
        data: [value],
        backgroundColor: [color],
        borderColor: "white",
        borderWidth: 1,
      })),
  };
  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y" as const,
    scales: {
      x: { grid: { color: colorScheme.gridX }, stacked: true, beginAtZero: true },
      y: { grid: { color: colorScheme.gridY }, stacked: true },
    },
  };
  return (
    <div className="h-[100px] lg:h-[160px]">
      <Bar data={data} options={options} />
    </div>
  );
};

const LegislatorDetail = ({
  congress,
  person,
  summaries,
  history,
  latestTerm,
  crossedVotes,
  nominationVotes,
  sponsoredBills,
}: PageProps) => {
  const current = summaries[0];
  const title = current
    ? `${person.name}, ${current.party}-${current.state}`
    : person.name;

  const nominationChip = (vote: MemberVote): ChipStyle => {
    const caucus = current?.caucus;
    if (vote.outcome === "abstain") return "dnv";
    if (vote.outcome === "aligned" || vote.outcome === "crossed") {
      const side = vote.outcome === "aligned" ? caucus : otherCaucus(caucus ?? null);
      return side === "D" ? "dem" : side === "R" ? "rep" : "ind";
    }
    return "ind";
  };

  return (
    <>
      <PageHeader title={title} subtitle={congressName(congress)} />

      <section className="m-auto lg:max-w-[768px] flex flex-row justify-center-safe">
        <CongressImage bioguideId={person.bioguideId} name={person.name} />
      </section>

      <section className="mt-20 flex flex-col gap-4 lg:max-w-[768px] m-auto">
        {summaries.length === 0 && (
          <p>
            <strong>{person.name}</strong> did not cast any recorded votes in
            the {congressName(congress)}.
          </p>
        )}
        {summaries.map((s) => (
          <p key={s.chamber}>
            In the {congressName(congress)}, <strong>{person.name}</strong>{" "}
            served as a{" "}
            <strong>
              {partyName(s.party)} {memberTitle(s.chamber)}
            </strong>{" "}
            for {seatLabel(s)}
            {s.caucus && s.caucus !== s.party && (
              <>, caucusing with the {caucusName(s.caucus)}</>
            )}
            .
          </p>
        ))}
        <h2 className="text-xl font-bold">Quick Links:</h2>
        <ul className="flex flex-col gap-2">
          <li className="ml-10">
            <a
              href={`https://bioguide.congress.gov/search/bio/${person.bioguideId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Entry on the Biographical Directory of the United States Congress
            </a>
          </li>
          {latestTerm?.url && (
            <li className="ml-10">
              <a href={latestTerm.url} target="_blank" rel="noopener noreferrer">
                Official Website
              </a>
            </li>
          )}
        </ul>
      </section>

      {history.length > 0 && (
        <section className="mt-4 flex flex-col gap-4 lg:max-w-[768px] m-auto">
          <h2 className="text-xl font-bold">By Congress</h2>
          <div className="flex flex-row flex-wrap">
            {history.map((h) => (
              <Chip
                key={`${h.congress}-${h.chamber}`}
                href={legislatorHref(h.congress, person.bioguideId)}
                style={h.party === "D" ? "dem" : h.party === "R" ? "rep" : "ind"}
                additionalClassNames={
                  h.congress === congress ? ["font-bold"] : []
                }
                title={`${congressName(h.congress)}, ${chamberName(h.chamber)}`}
              >
                {congressName(h.congress)} · {chamberName(h.chamber)}: crossed{" "}
                {h.crossed} of {h.contested} ({percent(h.crossed, h.contested)}
                %)
              </Chip>
            ))}
          </div>
        </section>
      )}

      {summaries.map((s) => (
        <section
          key={s.chamber}
          className="mt-4 flex flex-col gap-4 lg:max-w-[768px] m-auto"
        >
          <h2 className="text-xl font-bold">
            {summaries.length > 1
              ? `${chamberName(s.chamber)} Votes`
              : "Vote Summary"}
          </h2>
          <p>
            {person.name} cast <strong>{s.total}</strong> votes in the{" "}
            {chamberName(s.chamber)}. On the <strong>{s.contested}</strong>{" "}
            contested votes, where the two parties&apos; majorities voted
            opposite ways, they crossed the aisle{" "}
            <strong>{s.crossed}</strong> times (
            <strong>{percent(s.crossed, s.contested)}%</strong>). Another{" "}
            {s.bipartisan} votes were bipartisan, and they missed {s.abstain}.
          </p>
          {s.chamber === "s" && s.nominationsContested > 0 && (
            <p>
              On contested nominations, they crossed the aisle{" "}
              <strong>{s.nominationsCrossed}</strong> times out of{" "}
              {s.nominationsContested}.
            </p>
          )}
          <SummaryChart summary={s} />
          <p>
            See <Link href="/about">the About page</Link> for how contested
            votes and crossings are determined.
          </p>
        </section>
      ))}

      {crossedVotes.length > 0 && (
        <section className="mt-4 flex flex-col gap-4 lg:max-w-[768px] m-auto">
          <h2 className="text-xl font-bold">Votes Across the Aisle</h2>
          <p>
            The roll calls where {person.name} voted with the other
            party&apos;s majority, most recent first.
          </p>
          <ul className="flex flex-col gap-2">
            {crossedVotes.map((v) => (
              <li key={v.voteId} className="ml-10">
                {formatDate(v.date)} ({chamberName(v.chamber)}):{" "}
                {v.billId ? (
                  <Link href={billHref(v.billId)}>{v.question}</Link>
                ) : v.category === "nomination" ? (
                  <Link href={nominationHref(v.voteId)}>{v.question}</Link>
                ) : (
                  v.question
                )}{" "}
                &mdash; voted <strong>{v.position}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      {sponsoredBills.length > 0 && (
        <section className="mt-4 flex flex-col gap-4 lg:max-w-[768px] m-auto">
          <h2 className="text-xl font-bold">Sponsored Legislation</h2>
          <p>
            The bills and resolutions this legislator sponsored in the{" "}
            {congressName(congress)}. Not all of them received a roll call
            vote.
          </p>
          <ul className="flex flex-col gap-2">
            {sponsoredBills.map((bill) => (
              <li key={bill.billId} className="ml-10">
                <Link href={billHref(bill.billId)}>{bill.billId}</Link> -{" "}
                {bill.title}
                {bill.shortTitle && ` (aka ${bill.shortTitle})`}
              </li>
            ))}
          </ul>
        </section>
      )}

      {nominationVotes.length > 0 && (
        <section className="mt-4 flex flex-col gap-4 lg:max-w-[768px] m-auto">
          <h2 className="text-xl font-bold">Nomination Votes</h2>
          <p>
            Each nomination is colored by the party {person.name} sided with;
            gray marks a missed vote, and the neutral color a bipartisan one.
          </p>
          <div className="mx-auto grid grid-cols-2 md:grid-cols-3 gap-4">
            {nominationVotes.map((vote) => (
              <Chip
                key={vote.voteId}
                href={nominationHref(vote.voteId)}
                style={nominationChip(vote)}
                title={OUTCOME_TITLES[vote.outcome]}
              >
                {vote.nominationTitle}
              </Chip>
            ))}
          </div>
        </section>
      )}
    </>
  );
};

export default LegislatorDetail;
