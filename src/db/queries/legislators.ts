import { cache } from "react";
import { db } from "@/db";
import { and, asc, desc, eq, getTableColumns, gt, lt } from "drizzle-orm";
import {
  billsInCta as bills,
  congressesInCta as congresses,
  legislatorCongressSummaryInCta as summary,
  peopleInCta as people,
  termsInCta as terms,
  voteMetaInCta as voteMeta,
  votesInCta as votes,
} from "@/db/cta/schema";

const summaryColumns = { ...getTableColumns(summary), name: people.name };

export const getLegislatorSummaries = cache(async (congress: number) =>
  db
    .select(summaryColumns)
    .from(summary)
    .innerJoin(people, eq(people.bioguideId, summary.bioguideId))
    .where(eq(summary.congress, congress))
    .orderBy(asc(people.lastName), asc(people.name))
);

export type LegislatorSummary = Awaited<
  ReturnType<typeof getLegislatorSummaries>
>[number];

export const getPerson = cache(async (bioguideId: string) => {
  const [row] = await db
    .select()
    .from(people)
    .where(eq(people.bioguideId, bioguideId))
    .limit(1);
  return row ?? null;
});

export const getPersonByLisId = cache(async (lisId: string) => {
  const [row] = await db
    .select()
    .from(people)
    .where(eq(people.lisId, lisId))
    .limit(1);
  return row ?? null;
});

export const getPersonHistory = cache(async (bioguideId: string) =>
  db
    .select(summaryColumns)
    .from(summary)
    .innerJoin(people, eq(people.bioguideId, summary.bioguideId))
    .where(eq(summary.bioguideId, bioguideId))
    .orderBy(desc(summary.congress), asc(summary.chamber))
);

export const getTermsInCongress = cache(
  async (bioguideId: string, congress: number) =>
    db
      .select(getTableColumns(terms))
      .from(terms)
      .innerJoin(congresses, eq(congresses.congress, congress))
      .where(
        and(
          eq(terms.bioguideId, bioguideId),
          lt(terms.startDate, congresses.endDate),
          gt(terms.endDate, congresses.startDate)
        )
      )
      .orderBy(desc(terms.startDate))
);

export const getMemberVotes = cache(
  async (bioguideId: string, congress: number) =>
    db
      .select({
        voteId: voteMeta.voteId,
        chamber: voteMeta.chamber,
        date: voteMeta.date,
        category: voteMeta.category,
        question: voteMeta.question,
        result: voteMeta.result,
        billId: voteMeta.billId,
        nominationTitle: voteMeta.nominationTitle,
        position: votes.position,
        outcome: votes.outcome,
        dPosition: voteMeta.dPosition,
        rPosition: voteMeta.rPosition,
      })
      .from(votes)
      .innerJoin(voteMeta, eq(voteMeta.voteId, votes.voteId))
      .where(
        and(eq(votes.bioguideId, bioguideId), eq(voteMeta.congress, congress))
      )
      .orderBy(desc(voteMeta.date))
);

export type MemberVote = Awaited<ReturnType<typeof getMemberVotes>>[number];

export const getSponsoredBills = cache(
  async (bioguideId: string, congress: number) =>
    db
      .select({
        billId: bills.billId,
        title: bills.title,
        shortTitle: bills.shortTitle,
        status: bills.status,
      })
      .from(bills)
      .where(and(eq(bills.sponsorId, bioguideId), eq(bills.congress, congress)))
      .orderBy(asc(bills.billType), asc(bills.number))
);
