import { Metadata } from "next";
import Chip from "@/app/components/Chip";
import PageHeader from "@/app/components/PageHeader";
import { getNominationRollCalls } from "@/db/queries/rollCalls";
import { congressName, formatDate } from "@/lib/format";
import { congressPath, nominationHref } from "@/lib/routes";
import Link from "next/link";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.DOMAIN!),
  title: "Senate Nominations",
  description: "A list of Senate nomination votes and their results.",
  openGraph: {
    title: "Senate Nominations",
    description: "A list of Senate nomination votes and their results.",
    url: `${process.env.DOMAIN}/nominations`,
    type: "website",
    siteName: "Crossing the Aisles",
  },
};


export default async function NominationsPage(props: {
  params: Promise<{ congress: string }>;
}) {
  const congress = Number((await props.params).congress);
  const voteIds = await getNominationRollCalls(congress);
  const voteIdsResponse = voteIds.slice().reverse();

  const parseNomineeName = (title: string): string => {
    const matches = [...title.matchAll(/^(.+), (of|in).*/gm)];
    if (matches.length) {
      return matches[0][1].trim();
    }
    return "Unknown";
  };

  return (
    <>
      <PageHeader title="Nominations" subtitle={congressName(congress)} />

      <section className="mt-20 flex flex-col gap-4 lg:max-w-[768px] m-auto">
        <p>
          There have been <strong>{voteIdsResponse.length}</strong> nomination
          votes in the {congressName(congress)}.
        </p>
        <p>
          Nominations in the Senate tend to reflect the prevailing attitude
          towards bipartsanship. If the attitude is positive towards
          bipartisanship, the vote distribution will generally be skewed towards
          the nominee, with the minority party joining the majority party. But
          if the atmosphere is heavily partisan, you are more likely to see
          stronger party-line votes for the nominees.
        </p>
        <p>
          This page shows the distribution of votes for each nominee. The
          distribution is shown as a stacked bar chart, one bar per nominee. The
          chart is also shown in the same order in which the votes were taken,
          which can potentially highlight shifts in attitude towards the
          majority party.
        </p>
        <p>
          Click on a nomination vote to display the details of how each Senator
          voted. The list is sorted so that the latest vote shows up first.
          Orange marks a contested nomination, where most Democrats and most
          Republicans voted opposite ways; green marks a bipartisan one.
        </p>
        <p>
          Additionally, click{" "}
          <Link
            href={congressPath(congress, "/nominations/summary")}
            rel="noopener noreferrer"
            className="underline"
          >
            here
          </Link>{" "}
          to see how each party voted on every nomination.
        </p>

        <div className="mx-auto grid grid-cols-2 md:grid-cols-3 gap-4">
          {voteIdsResponse.map((voteObject) => (
            <Chip
              key={voteObject.voteId}
              href={nominationHref(voteObject.voteId)}
              style={voteObject.contested ? "nay" : "yea"}
              title={voteObject.contested ? "Contested" : "Bipartisan"}
            >
              <h2 className="text-xl font-bold">
                {parseNomineeName(voteObject.nominationTitle ?? "")}
              </h2>
              <h3 className="text-md text-gray-700 dark:text-gray-300 italic">
                Date: {formatDate(voteObject.date)}
              </h3>
              <p className="text-lg mt-4">Result: {voteObject.result}</p>
            </Chip>
          ))}
        </div>
      </section>
    </>
  );
}
