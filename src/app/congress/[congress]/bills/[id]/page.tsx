import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/app/components/PageHeader";
import { faAnglesLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import PartyLineVoteChart from "@/app/components/PartyLineVoteChart";
import { getBill, getBillRollCalls, type RollCall } from "@/db/queries/rollCalls";
import { chamberName, congressName, formatDate } from "@/lib/format";
import { congressPath, legislatorHref } from "@/lib/routes";

type Params = Promise<{ congress: string; id: string }>;

export async function generateStaticParams() {
  return [];
}

const crossingNote = (v: RollCall) => {
  if (!v.contested) return "bipartisan";
  const crossed = [
    v.dCrossed && `${v.dCrossed} D`,
    v.rCrossed && `${v.rCrossed} R`,
  ].filter(Boolean);
  return crossed.length ? `crossed: ${crossed.join(", ")}` : "party-line";
};

const rollCallLabel = (v: RollCall) =>
  `${formatDate(v.date)} ${chamberName(v.chamber)}: ${v.category}${
    v.amendmentId ? ` (${v.amendmentId})` : ""
  } - ${crossingNote(v)}`;

export default async function Page(props: { params: Params }) {
  const { congress: c, id } = await props.params;
  const congress = Number(c);

  const [bill, rollCalls] = await Promise.all([getBill(id), getBillRollCalls(id)]);
  if (!bill || bill.congress !== congress) notFound();

  const amendmentVotes = rollCalls.filter((v) => v.amendmentId);
  const contested = rollCalls.filter((v) => v.contested).length;

  return (
    <>
      <PageHeader
        title={`Bill Information for ${bill.billId}`}
        subtitle={congressName(congress)}
      />

      <p className="text-center">
        <Link href={congressPath(congress, "/bills")}>
          <FontAwesomeIcon icon={faAnglesLeft} className="fa fa-fw" /> Back to
          Bill List
        </Link>
      </p>

      <section className="mt-20 flex flex-col gap-8 lg:max-w-[768px] m-auto">
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">Long Title</h2>
          <p>{bill.title}</p>
        </section>

        {bill.shortTitle && (
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-bold">Short Title</h2>
            <p>{bill.shortTitle}</p>
          </section>
        )}

        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">Vote Information</h2>
          <p>
            <strong>Status:</strong> {bill.status} as of{" "}
            {formatDate(bill.statusAt)}.
          </p>
          <p>
            <strong>Sponsor:</strong>{" "}
            {bill.sponsorId && bill.sponsorName ? (
              <>
                <Link
                  className="underline"
                  href={legislatorHref(congress, bill.sponsorId)}
                >
                  {bill.sponsorName}
                </Link>{" "}
                ({bill.sponsorParty}-{bill.sponsorState}).
              </>
            ) : (
              "Not sponsored by a specific legislator."
            )}
          </p>
          <p>
            <strong>Vote count:</strong> {rollCalls.length} roll call{" "}
            {rollCalls.length === 1 ? "vote" : "votes"} on this bill, of which{" "}
            {contested} {contested === 1 ? "was" : "were"} contested: the
            Democratic and Republican majorities voted opposite ways. On those,
            anyone who voted with the other party&apos;s majority crossed the
            aisle. See{" "}
            <Link
              className="underline"
              href="/about#what-is-crossing-the-aisle"
            >
              the About page
            </Link>{" "}
            for details. The sponsor&apos;s party plays no part in this.
          </p>
        </section>

        {amendmentVotes.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-bold">Amendments</h2>
            <p>
              {amendmentVotes.length} roll call{" "}
              {amendmentVotes.length === 1 ? "vote was" : "votes were"} on
              amendments to this bill:
            </p>
            <ul className="ml-8">
              {amendmentVotes.map((v) => (
                <li key={v.voteId}>
                  -- Amendment <strong>{v.amendmentId}</strong>
                  {v.sponsorId && v.sponsorName && (
                    <>
                      {" "}
                      by{" "}
                      <Link
                        className="underline"
                        href={legislatorHref(congress, v.sponsorId)}
                      >
                        {v.sponsorName}
                      </Link>
                    </>
                  )}
                  {v.amendmentPurpose && <>: {v.amendmentPurpose}</>} (
                  {v.result})
                </li>
              ))}
            </ul>
          </section>
        )}

        {rollCalls.length > 0 && (
          <section className="flex flex-col gap-2">
            <h2 className="text-xl font-bold">Vote Distribution</h2>
            <p>
              Each bar is one roll call vote, most recent first, split into
              each party&apos;s Yea and Nay votes. Hatched segments are Nay
              votes.
            </p>
            <PartyLineVoteChart
              votes={rollCalls}
              labels={rollCalls.map(rollCallLabel)}
            />
          </section>
        )}
      </section>
    </>
  );
}
