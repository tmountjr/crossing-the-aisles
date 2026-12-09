import { pgTable, pgSchema, unique, text, integer, boolean, index, foreignKey, check, char, date, timestamp, primaryKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const cta = pgSchema("cta");
export const voteOutcomeInCta = cta.enum("vote_outcome", ['aligned', 'crossed', 'bipartisan', 'abstain', 'tie', 'neither', 'unaffiliated'])


export const peopleInCta = cta.table("people", {
	bioguideId: text("bioguide_id").primaryKey().notNull(),
	lisId: text("lis_id"),
	govtrackId: integer("govtrack_id"),
	wikidataId: text("wikidata_id"),
	firstName: text("first_name"),
	lastName: text("last_name"),
	name: text().notNull(),
	isStub: boolean("is_stub").notNull(),
}, (table) => [
	unique("people_lis_id_key").on(table.lisId),
]);

export const termsInCta = cta.table("terms", {
	termId: integer("term_id").primaryKey().generatedAlwaysAsIdentity({ name: "cta.terms_term_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	bioguideId: text("bioguide_id").notNull(),
	chamber: char({ length: 1 }).notNull(),
	state: text().notNull(),
	district: integer(),
	party: text().notNull(),
	partyCode: text("party_code").notNull(),
	caucus: char({ length: 1 }),
	startDate: date("start_date").notNull(),
	endDate: date("end_date").notNull(),
	how: text(),
	url: text(),
	phone: text(),
	address: text(),
	isStub: boolean("is_stub").notNull(),
}, (table) => [
	index("terms_bioguide_id_idx").using("btree", table.bioguideId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.bioguideId],
			foreignColumns: [peopleInCta.bioguideId],
			name: "terms_bioguide_id_fkey"
		}),
	check("terms_caucus_check", sql`caucus = ANY (ARRAY['D'::bpchar, 'R'::bpchar])`),
	check("terms_chamber_check", sql`chamber = ANY (ARRAY['h'::bpchar, 's'::bpchar])`),
]);

export const leadershipRolesInCta = cta.table("leadership_roles", {
	bioguideId: text("bioguide_id").notNull(),
	chamber: char({ length: 1 }).notNull(),
	title: text().notNull(),
	startDate: date("start_date").notNull(),
	endDate: date("end_date"),
}, (table) => [
	foreignKey({
			columns: [table.bioguideId],
			foreignColumns: [peopleInCta.bioguideId],
			name: "leadership_roles_bioguide_id_fkey"
		}),
	check("leadership_roles_chamber_check", sql`chamber = ANY (ARRAY['h'::bpchar, 's'::bpchar])`),
]);

export const executiveTermsInCta = cta.table("executive_terms", {
	name: text().notNull(),
	bioguideId: text("bioguide_id"),
	role: text().notNull(),
	party: text().notNull(),
	partyCode: text("party_code").notNull(),
	startDate: date("start_date").notNull(),
	endDate: date("end_date").notNull(),
}, (table) => [
	check("executive_terms_role_check", sql`role = ANY (ARRAY['prez'::text, 'viceprez'::text])`),
]);

export const congressesInCta = cta.table("congresses", {
	congress: integer().primaryKey().notNull(),
	startDate: date("start_date").notNull(),
	endDate: date("end_date").notNull(),
});

export const billsInCta = cta.table("bills", {
	billId: text("bill_id").primaryKey().notNull(),
	congress: integer().notNull(),
	billType: text("bill_type").notNull(),
	number: integer().notNull(),
	title: text(),
	shortTitle: text("short_title"),
	popularTitle: text("popular_title"),
	sponsorId: text("sponsor_id"),
	introducedAt: date("introduced_at"),
	status: text(),
	statusAt: timestamp("status_at", { withTimezone: true, mode: 'string' }),
	sourceFilename: text("source_filename").notNull(),
}, (table) => [
	index("bills_congress_idx").using("btree", table.congress.asc().nullsLast().op("int4_ops")),
	index("bills_sponsor_id_idx").using("btree", table.sponsorId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.congress],
			foreignColumns: [congressesInCta.congress],
			name: "bills_congress_fkey"
		}),
	foreignKey({
			columns: [table.sponsorId],
			foreignColumns: [peopleInCta.bioguideId],
			name: "bills_sponsor_id_fkey"
		}),
]);

export const amendmentsInCta = cta.table("amendments", {
	amendmentId: text("amendment_id").primaryKey().notNull(),
	congress: integer().notNull(),
	chamber: char({ length: 1 }).notNull(),
	amendmentType: text("amendment_type").notNull(),
	number: integer().notNull(),
	amendsBillId: text("amends_bill_id"),
	amendsAmendmentId: text("amends_amendment_id"),
	sponsorId: text("sponsor_id"),
	sponsorCommittee: text("sponsor_committee"),
	purpose: text(),
	introducedAt: date("introduced_at"),
	status: text(),
	sourceFilename: text("source_filename").notNull(),
}, (table) => [
	index("amendments_amends_bill_id_idx").using("btree", table.amendsBillId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.congress],
			foreignColumns: [congressesInCta.congress],
			name: "amendments_congress_fkey"
		}),
	foreignKey({
			columns: [table.sponsorId],
			foreignColumns: [peopleInCta.bioguideId],
			name: "amendments_sponsor_id_fkey"
		}),
]);

export const voteMetaInCta = cta.table("vote_meta", {
	voteId: text("vote_id").primaryKey().notNull(),
	congress: integer().notNull(),
	session: text().notNull(),
	chamber: char({ length: 1 }).notNull(),
	number: integer().notNull(),
	date: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
	question: text(),
	voteType: text("vote_type"),
	category: text().notNull(),
	subject: text(),
	requires: text(),
	result: text(),
	resultText: text("result_text"),
	billId: text("bill_id"),
	amendmentId: text("amendment_id"),
	nominationTitle: text("nomination_title"),
	sponsorId: text("sponsor_id"),
	sponsorCaucus: char("sponsor_caucus", { length: 1 }),
	contested: boolean().notNull(),
	dPosition: text("d_position"),
	rPosition: text("r_position"),
	vpPosition: text("vp_position"),
	ayeNo: boolean("aye_no").notNull(),
	sourceUrl: text("source_url"),
	sourceFilename: text("source_filename").notNull(),
}, (table) => [
	index("vote_meta_bill_id_idx").using("btree", table.billId.asc().nullsLast().op("text_ops")),
	index("vote_meta_congress_chamber_idx").using("btree", table.congress.asc().nullsLast().op("int4_ops"), table.chamber.asc().nullsLast().op("int4_ops")),
	index("vote_meta_date_idx").using("btree", table.date.asc().nullsLast().op("timestamptz_ops")),
	foreignKey({
			columns: [table.congress],
			foreignColumns: [congressesInCta.congress],
			name: "vote_meta_congress_fkey"
		}),
	foreignKey({
			columns: [table.sponsorId],
			foreignColumns: [peopleInCta.bioguideId],
			name: "vote_meta_sponsor_id_fkey"
		}),
	check("vote_meta_chamber_check", sql`chamber = ANY (ARRAY['h'::bpchar, 's'::bpchar])`),
]);

export const votesInCta = cta.table("votes", {
	voteId: text("vote_id").notNull(),
	bioguideId: text("bioguide_id").notNull(),
	position: text().notNull(),
	partyAtVote: text("party_at_vote").notNull(),
	caucusAtVote: char("caucus_at_vote", { length: 1 }),
	outcome: voteOutcomeInCta().notNull(),
}, (table) => [
	index("votes_bioguide_id_idx").using("btree", table.bioguideId.asc().nullsLast().op("text_ops")),
	index("votes_vote_id_idx").using("btree", table.voteId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.bioguideId],
			foreignColumns: [peopleInCta.bioguideId],
			name: "votes_bioguide_id_fkey"
		}),
	foreignKey({
			columns: [table.voteId],
			foreignColumns: [voteMetaInCta.voteId],
			name: "votes_vote_id_fkey"
		}),
]);

export const votePartyBreakdownInCta = cta.table("vote_party_breakdown", {
	voteId: text("vote_id").primaryKey().notNull(),
	congress: integer().notNull(),
	chamber: char({ length: 1 }).notNull(),
	dYea: integer("d_yea").notNull(),
	dNay: integer("d_nay").notNull(),
	rYea: integer("r_yea").notNull(),
	rNay: integer("r_nay").notNull(),
	iYea: integer("i_yea").notNull(),
	iNay: integer("i_nay").notNull(),
	other: integer().notNull(),
	abstains: integer().notNull(),
	dCrossed: integer("d_crossed").notNull(),
	rCrossed: integer("r_crossed").notNull(),
}, (table) => [
	index("vote_party_breakdown_congress_chamber_idx").using("btree", table.congress.asc().nullsLast().op("int4_ops"), table.chamber.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.voteId],
			foreignColumns: [voteMetaInCta.voteId],
			name: "vote_party_breakdown_vote_id_fkey"
		}),
]);

export const siteMetaInCta = cta.table("site_meta", {
	lastUpdate: timestamp("last_update", { withTimezone: true, mode: 'string' }).notNull(),
	congresses: integer().array().notNull(),
});

export const chamberControlInCta = cta.table("chamber_control", {
	congress: integer().notNull(),
	chamber: char({ length: 1 }).notNull(),
	startDate: date("start_date").notNull(),
	endDate: date("end_date").notNull(),
	majorityParty: char("majority_party", { length: 1 }),
	dSeats: integer("d_seats").notNull(),
	rSeats: integer("r_seats").notNull(),
	otherSeats: integer("other_seats").notNull(),
	tieBreaker: text("tie_breaker"),
}, (table) => [
	foreignKey({
			columns: [table.congress],
			foreignColumns: [congressesInCta.congress],
			name: "chamber_control_congress_fkey"
		}),
	primaryKey({ columns: [table.congress, table.chamber, table.startDate], name: "chamber_control_pkey"}),
	check("chamber_control_chamber_check", sql`chamber = ANY (ARRAY['h'::bpchar, 's'::bpchar])`),
]);

export const legislatorCongressSummaryInCta = cta.table("legislator_congress_summary", {
	bioguideId: text("bioguide_id").notNull(),
	congress: integer().notNull(),
	chamber: char({ length: 1 }).notNull(),
	party: text().notNull(),
	caucus: char({ length: 1 }),
	state: text().notNull(),
	district: integer(),
	total: integer().notNull(),
	contested: integer().notNull(),
	aligned: integer().notNull(),
	crossed: integer().notNull(),
	bipartisan: integer().notNull(),
	abstain: integer().notNull(),
	tie: integer().notNull(),
	neither: integer().notNull(),
	nominationsContested: integer("nominations_contested").notNull(),
	nominationsCrossed: integer("nominations_crossed").notNull(),
}, (table) => [
	index("legislator_congress_summary_congress_chamber_idx").using("btree", table.congress.asc().nullsLast().op("bpchar_ops"), table.chamber.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.bioguideId],
			foreignColumns: [peopleInCta.bioguideId],
			name: "legislator_congress_summary_bioguide_id_fkey"
		}),
	foreignKey({
			columns: [table.congress],
			foreignColumns: [congressesInCta.congress],
			name: "legislator_congress_summary_congress_fkey"
		}),
	primaryKey({ columns: [table.bioguideId, table.congress, table.chamber], name: "legislator_congress_summary_pkey"}),
]);
