import { redirect } from "next/navigation";
import { getLatestCongress } from "@/db/queries/congress";
import { congressPath } from "@/lib/routes";

export default async function Home() {
  redirect(congressPath(await getLatestCongress()));
}
