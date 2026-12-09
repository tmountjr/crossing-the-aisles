import Link from "next/link";
import { cookies } from "next/headers";
import PageHeader from "@/app/components/PageHeader";
import { getBillsById } from "@/db/queries/rollCalls";
import SlicedBillList from "@/app/components/SlicedBillList";
import { sliceBills } from "@/exports/bills";

export default async function MyBills() {
  const raw = (await cookies()).get("billList")?.value ?? "";
  const favoriteBills = decodeURIComponent(raw).split(",").filter(Boolean);
  const slicedBills = sliceBills(await getBillsById(favoriteBills));

  return (
    <>
      <PageHeader
        title="My Bills"
        subtitle="Track the bills important to you."
      />

      <section className="mt-20 flex flex-col gap-8 lg:max-w-[768px] m-auto">
        <p>
          These are the bills that you have marked as interesting to you. You
          can toggle the favorites by clicking the bookmark icon on each bill.
          Please note: a page refresh will be required to remove any bills
          removed from the favorites list.
        </p>
        <p>
          This feature stores your favorite bills as a cookie. Please see the{" "}
          <Link
            href="/about#cookie-policy"
            rel="noopener noreferrer"
            target="_blank"
             className="underline"
          >
            Cookie Policy
          </Link>{" "}
          for more information.
        </p>
        {favoriteBills.length === 0 && (
          <p>
            It looks like you don&apos;t have any favorite bills stored. Go to
            the{" "}
            <Link href="/bills" rel="noopener noreferrer" className="underline">
              Bills page
            </Link>{" "}
            to add favorite bills.
          </p>
        )}
        {favoriteBills.length > 0 && <SlicedBillList slicedBills={slicedBills} />}
      </section>
    </>
  );
}
