import { redirect } from "next/navigation";
import { getLatestCongress } from "@/db/queries/congress";
import { congressPath } from "@/lib/routes";

export default async function OldNominationSummaryPage() {
  redirect(congressPath(await getLatestCongress(), "/nominations/summary"));
}
