import { notFound } from "next/navigation";
import { parseCongress } from "@/db/queries/congress";

export async function generateStaticParams() {
  return [];
}

export default async function CongressLayout(props: {
  children: React.ReactNode;
  params: Promise<{ congress: string }>;
}) {
  const { congress } = await props.params;
  if (!(await parseCongress(congress))) notFound();
  return props.children;
}
