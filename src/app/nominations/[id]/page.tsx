import { notFound, redirect } from "next/navigation";
import { congressFromId, nominationHref } from "@/lib/routes";

export async function generateStaticParams() {
  return [];
}

export default async function OldNominationPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  if (!congressFromId(id)) notFound();
  redirect(nominationHref(id));
}
