import { Metadata } from "next";
import { notFound } from "next/navigation";
import NominationDetail from "./NominationDetail";
import { getRollCall, getRollCallMembers } from "@/db/queries/rollCalls";
import { nominationHref } from "@/lib/routes";

type Params = Promise<{ congress: string; id: string }>;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata(props: {
  params: Params;
}): Promise<Metadata> {
  const { id } = await props.params;
  const rollCall = await getRollCall(id);
  if (!rollCall) return {};

  return {
    metadataBase: new URL(process.env.DOMAIN!),
    title: `Senate Nomination ${id}`,
    description: `Details for Senate vote ${id}`,
    openGraph: {
      title: `Senate Nomination ${id}`,
      description: rollCall.nominationTitle ?? undefined,
      url: `${process.env.DOMAIN}${nominationHref(id)}`,
      type: "website",
      siteName: "Crossing the Aisles",
    },
  };
}

export default async function Page(props: { params: Params }) {
  const { congress, id } = await props.params;
  const rollCall = await getRollCall(id);
  if (
    !rollCall ||
    rollCall.category !== "nomination" ||
    rollCall.congress !== Number(congress)
  ) {
    notFound();
  }
  const members = await getRollCallMembers(id);

  return <NominationDetail rollCall={rollCall} members={members} />;
}
