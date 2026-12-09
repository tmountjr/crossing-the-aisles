import { Metadata } from "next";
import HomeExplorer from "./HomeExplorer";
import { congressName } from "@/lib/format";
import { getLegislatorSummaries } from "@/db/queries/legislators";

type Params = Promise<{ congress: string }>;

export async function generateMetadata(props: {
  params: Params;
}): Promise<Metadata> {
  const congress = Number((await props.params).congress);
  return { title: `Crossing the Aisles: ${congressName(congress)}` };
}

export default async function CongressHome(props: { params: Params }) {
  const congress = Number((await props.params).congress);
  const members = await getLegislatorSummaries(congress);
  return <HomeExplorer congress={congress} members={members} />;
}
