import { Metadata } from "next";
import { notFound, redirect, RedirectType } from "next/navigation";
import LegislatorDetail from "./LegislatorDetail";
import { congressName, memberTitle } from "@/lib/format";
import { legislatorHref } from "@/lib/routes";
import {
  getMemberVotes,
  getPerson,
  getPersonByLisId,
  getPersonHistory,
  getSponsoredBills,
  getTermsInCongress,
} from "@/db/queries/legislators";

type Params = Promise<{ congress: string; id: string }>;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata(props: {
  params: Params;
}): Promise<Metadata> {
  const { congress: c, id } = await props.params;
  const congress = Number(c);
  const person = await getPerson(id);
  if (!person) return {};

  const summaries = (await getPersonHistory(id)).filter(
    (s) => s.congress === congress
  );
  const roles = summaries
    .map((s) => `${memberTitle(s.chamber)} ${s.party}-${s.state}`)
    .join(", ");
  const description = `How often ${person.name}${
    roles ? ` (${roles})` : ""
  } crossed the aisle in the ${congressName(congress)}.`;

  return {
    metadataBase: new URL(process.env.DOMAIN!),
    title: person.name,
    description,
    openGraph: {
      title: person.name,
      description,
      url: `${process.env.DOMAIN}${legislatorHref(congress, id)}`,
      type: "profile",
      siteName: "Crossing the Aisles",
      images: [
        {
          url: `${process.env.DOMAIN!}/api/legislator_image?bioguide_id=${id}`,
          alt: `Official portrait for ${person.name}`,
          type: "image/jpeg",
          width: 225,
          height: 275,
        },
      ],
    },
  };
}

export default async function Page(props: { params: Params }) {
  const { congress: c, id } = await props.params;
  const congress = Number(c);

  const person = await getPerson(id);
  if (!person) {
    const byLis = await getPersonByLisId(id);
    if (byLis) {
      redirect(legislatorHref(congress, byLis.bioguideId), RedirectType.replace);
    }
    notFound();
  }

  const [history, terms, votes, sponsoredBills] = await Promise.all([
    getPersonHistory(id),
    getTermsInCongress(id, congress),
    getMemberVotes(id, congress),
    getSponsoredBills(id, congress),
  ]);

  return (
    <LegislatorDetail
      congress={congress}
      person={person}
      summaries={history.filter((s) => s.congress === congress)}
      history={history}
      latestTerm={terms[0] ?? null}
      crossedVotes={votes.filter((v) => v.outcome === "crossed")}
      nominationVotes={votes.filter((v) => v.category === "nomination")}
      sponsoredBills={sponsoredBills}
    />
  );
}
