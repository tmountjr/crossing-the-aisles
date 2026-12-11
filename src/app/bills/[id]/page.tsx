import { notFound, redirect } from "next/navigation";
import { billHref, congressFromId } from "@/lib/routes";

export const dynamic = "force-dynamic";

export default async function OldBillPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  if (!congressFromId(id)) notFound();
  redirect(billHref(id));
}
