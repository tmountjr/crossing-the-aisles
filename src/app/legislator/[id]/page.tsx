import { notFound, redirect } from "next/navigation";
import { getLatestCongress } from "@/db/queries/congress";
import { getPerson, getPersonByLisId } from "@/db/queries/legislators";
import { legislatorHref } from "@/lib/routes";

export async function generateStaticParams() {
  return [];
}

export default async function OldLegislatorPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const person = (await getPerson(id)) ?? (await getPersonByLisId(id));
  if (!person) notFound();
  redirect(legislatorHref(await getLatestCongress(), person.bioguideId));
}
