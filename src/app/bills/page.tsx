import { redirect } from "next/navigation";
import { getLatestCongress } from "@/db/queries/congress";
import { congressPath } from "@/lib/routes";

export default async function OldBillsPage() {
  redirect(congressPath(await getLatestCongress(), "/bills"));
}
