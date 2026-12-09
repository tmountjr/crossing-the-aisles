import { Metadata } from "next";
import { Bill } from "@/db/queries/bills";
import { states } from "@/exports/states";
import LegislatorDetail from "./LegislatorDetail";
import { Legislator } from "@/db/queries/legislators";
import { VoteWithPartyLine } from "@/db/queries/partylineFull";
import { notFound, redirect, RedirectType } from "next/navigation";
import {
  fetchLegislator,
  fetchLegislatorByBioguide,
} from "@/server/actions/legislators";
import { fetchVotesByLegislator } from "@/server/actions/brokePartyLinesFull";
import { fetchSponsoredBills } from "@/server/actions/bills";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata(props: {
  params: Params;
  searchParams: SearchParams;
}): Promise<Metadata> {
  const params = await props.params;
  const id = params.id;
  const legislator = await fetchLegislator(id);
  if (!legislator) {
    // Don't care so much about the metadata for not-found pages.
    return {};
  }

  return {
    metadataBase: new URL(process.env.DOMAIN!),
    title: legislator.name,
    description: `Details for ${legislator.name}, ${legislator.party}-${legislator.state}`,
    openGraph: {
      title: legislator.name,
      description: `Legislator details for ${legislator.name}, ${
        legislator.party
      }-${legislator.state}, including party line vote breakdown${
        legislator.termType === "sen"
          ? " as well as a breakdown of party line voting on Nominations"
          : ""
      }.`,
      url: `${process.env.DOMAIN}/legislator/${id}`,
      type: "profile",
      siteName: "Crossing the Aisles",
      images: [
        {
          url: `${process.env.DOMAIN!}/api/legislator_image?bioguide_id=${
            legislator.bioguideId
          }`,
          alt: `Official portrait for ${legislator.name}`,
          type: "image/jpeg",
          width: 225,
          height: 275,
        },
      ],
    },
  };
}

export default async function Page(props: {
  params: Params;
  searchParams: SearchParams;
}) {
  const params = await props.params;
  const id = params.id;

  let legislator: Legislator = await fetchLegislator(id);

  if (!legislator) {
    // Probably searched by the wrong id because we linked from somewhere else.
    // Try getting the legislator by bioguide_id instead.
    legislator = await fetchLegislatorByBioguide(id);

    // If we found a match, issue a redirect to the correct ID so everything else
    // works properly.
    if (legislator) {
      redirect(`/legislator/${legislator.id}`, RedirectType.replace);
    } else {
      notFound();
    }
  }

  const votesByLegislator: VoteWithPartyLine[] = await fetchVotesByLegislator(
    id
  );

  const sponsoredBills: Bill[] = await fetchSponsoredBills(id);

  let fullParty = "Other";
  if (legislator.party === "R") {
    fullParty = "Republican";
  } else if (legislator.party === "D") {
    fullParty = "Democratic";
  } else if (legislator.party === "I") {
    fullParty = "Independent";
  }

  const shortTitle: string =
    legislator.termType === "sen" ? "Senator" : "Representative";

  const homeState =
    states.find((s) => s.code === legislator.state)?.name || "Unknown";

  return (
    <LegislatorDetail
      legislator={legislator}
      votes={votesByLegislator}
      sponsoredBills={sponsoredBills}
      fullParty={fullParty}
      shortTitle={shortTitle}
      homeState={homeState}
    />
  );
}
