import { cache } from "react";
import { db } from "@/db";
import { aliasedTable, and, asc, desc, eq, exists, getTableColumns, inArray, sql } from "drizzle-orm";
import {
  amendmentsInCta as amendments,
  billsInCta as bills,
  legislatorCongressSummaryInCta as summary,
  peopleInCta as people,
  votePartyBreakdownInCta as breakdown,
  voteMetaInCta as voteMeta,
  votesInCta as votes,
} from "@/db/cta/schema";

const sponsorTerm = (column: "caucus" | "party_code" | "state") =>
  sql<string | null>`(
    SELECT t.${sql.raw(column)} FROM cta.terms t
    WHERE t.bioguide_id = ${bills.sponsorId}
      AND t.start_date <= coalesce(${bills.introducedAt}, current_date)
    ORDER BY t.start_date DESC LIMIT 1
  )`;

const billColumns = {
  ...getTableColumns(bills),
  sponsorName: people.name,
  sponsorCaucus: sponsorTerm("caucus"),
  sponsorParty: sponsorTerm("party_code"),
  sponsorState: sponsorTerm("state"),
};

export const getBillsWithVotes = cache(async (congress: number) =>
  db
    .select(billColumns)
    .from(bills)
    .leftJoin(people, eq(people.bioguideId, bills.sponsorId))
    .where(
      and(
        eq(bills.congress, congress),
        exists(
          db
            .select({ one: sql`1` })
            .from(voteMeta)
            .where(eq(voteMeta.billId, bills.billId))
        )
      )
    )
    .orderBy(desc(bills.statusAt))
);

export type BillListItem = Awaited<
  ReturnType<typeof getBillsWithVotes>
>[number];

export const getBill = cache(async (billId: string) => {
  const [row] = await db
    .select(billColumns)
    .from(bills)
    .leftJoin(people, eq(people.bioguideId, bills.sponsorId))
    .where(eq(bills.billId, billId))
    .limit(1);
  return row ?? null;
});

export const getBillsById = cache(async (billIds: string[]) =>
  billIds.length === 0
    ? []
    : db
        .select(billColumns)
        .from(bills)
        .leftJoin(people, eq(people.bioguideId, bills.sponsorId))
        .where(inArray(bills.billId, billIds))
        .orderBy(desc(bills.statusAt))
);

const sponsors = aliasedTable(people, "sponsor");

const rollCallColumns = {
  ...getTableColumns(voteMeta),
  ...getTableColumns(breakdown),
  sponsorName: sponsors.name,
  amendmentPurpose: amendments.purpose,
};

const rollCalls = () =>
  db
    .select(rollCallColumns)
    .from(voteMeta)
    .innerJoin(breakdown, eq(breakdown.voteId, voteMeta.voteId))
    .leftJoin(sponsors, eq(sponsors.bioguideId, voteMeta.sponsorId))
    .leftJoin(amendments, eq(amendments.amendmentId, voteMeta.amendmentId))
    .$dynamic();

export type RollCall = NonNullable<Awaited<ReturnType<typeof getRollCall>>>;

export const getBillRollCalls = cache(async (billId: string) =>
  rollCalls().where(eq(voteMeta.billId, billId)).orderBy(desc(voteMeta.date))
);

export const getNominationRollCalls = cache(async (congress: number) =>
  rollCalls()
    .where(
      and(
        eq(voteMeta.congress, congress),
        eq(voteMeta.category, "nomination")
      )
    )
    .orderBy(asc(voteMeta.date))
);

export const getRollCall = cache(async (voteId: string) => {
  const [row] = await rollCalls().where(eq(voteMeta.voteId, voteId)).limit(1);
  return row ?? null;
});

export const getRollCallMembers = cache(async (voteId: string) =>
  db
    .select({
      bioguideId: votes.bioguideId,
      name: people.name,
      party: votes.partyAtVote,
      caucus: votes.caucusAtVote,
      state: summary.state,
      position: votes.position,
      outcome: votes.outcome,
    })
    .from(votes)
    .innerJoin(voteMeta, eq(voteMeta.voteId, votes.voteId))
    .innerJoin(people, eq(people.bioguideId, votes.bioguideId))
    .leftJoin(
      summary,
      and(
        eq(summary.bioguideId, votes.bioguideId),
        eq(summary.congress, voteMeta.congress),
        eq(summary.chamber, voteMeta.chamber)
      )
    )
    .where(eq(votes.voteId, voteId))
    .orderBy(asc(people.lastName), asc(people.name))
);

export type RollCallMember = Awaited<
  ReturnType<typeof getRollCallMembers>
>[number];
