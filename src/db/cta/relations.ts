import { relations } from "drizzle-orm/relations";
import { peopleInCta, termsInCta, leadershipRolesInCta, congressesInCta, billsInCta, amendmentsInCta, voteMetaInCta, votesInCta, votePartyBreakdownInCta, chamberControlInCta, legislatorCongressSummaryInCta } from "./schema";

export const termsInCtaRelations = relations(termsInCta, ({one}) => ({
	peopleInCta: one(peopleInCta, {
		fields: [termsInCta.bioguideId],
		references: [peopleInCta.bioguideId]
	}),
}));

export const peopleInCtaRelations = relations(peopleInCta, ({many}) => ({
	termsInCtas: many(termsInCta),
	leadershipRolesInCtas: many(leadershipRolesInCta),
	billsInCtas: many(billsInCta),
	amendmentsInCtas: many(amendmentsInCta),
	voteMetaInCtas: many(voteMetaInCta),
	votesInCtas: many(votesInCta),
	legislatorCongressSummaryInCtas: many(legislatorCongressSummaryInCta),
}));

export const leadershipRolesInCtaRelations = relations(leadershipRolesInCta, ({one}) => ({
	peopleInCta: one(peopleInCta, {
		fields: [leadershipRolesInCta.bioguideId],
		references: [peopleInCta.bioguideId]
	}),
}));

export const billsInCtaRelations = relations(billsInCta, ({one}) => ({
	congressesInCta: one(congressesInCta, {
		fields: [billsInCta.congress],
		references: [congressesInCta.congress]
	}),
	peopleInCta: one(peopleInCta, {
		fields: [billsInCta.sponsorId],
		references: [peopleInCta.bioguideId]
	}),
}));

export const congressesInCtaRelations = relations(congressesInCta, ({many}) => ({
	billsInCtas: many(billsInCta),
	amendmentsInCtas: many(amendmentsInCta),
	voteMetaInCtas: many(voteMetaInCta),
	chamberControlInCtas: many(chamberControlInCta),
	legislatorCongressSummaryInCtas: many(legislatorCongressSummaryInCta),
}));

export const amendmentsInCtaRelations = relations(amendmentsInCta, ({one}) => ({
	congressesInCta: one(congressesInCta, {
		fields: [amendmentsInCta.congress],
		references: [congressesInCta.congress]
	}),
	peopleInCta: one(peopleInCta, {
		fields: [amendmentsInCta.sponsorId],
		references: [peopleInCta.bioguideId]
	}),
}));

export const voteMetaInCtaRelations = relations(voteMetaInCta, ({one, many}) => ({
	congressesInCta: one(congressesInCta, {
		fields: [voteMetaInCta.congress],
		references: [congressesInCta.congress]
	}),
	peopleInCta: one(peopleInCta, {
		fields: [voteMetaInCta.sponsorId],
		references: [peopleInCta.bioguideId]
	}),
	votesInCtas: many(votesInCta),
	votePartyBreakdownInCtas: many(votePartyBreakdownInCta),
}));

export const votesInCtaRelations = relations(votesInCta, ({one}) => ({
	peopleInCta: one(peopleInCta, {
		fields: [votesInCta.bioguideId],
		references: [peopleInCta.bioguideId]
	}),
	voteMetaInCta: one(voteMetaInCta, {
		fields: [votesInCta.voteId],
		references: [voteMetaInCta.voteId]
	}),
}));

export const votePartyBreakdownInCtaRelations = relations(votePartyBreakdownInCta, ({one}) => ({
	voteMetaInCta: one(voteMetaInCta, {
		fields: [votePartyBreakdownInCta.voteId],
		references: [voteMetaInCta.voteId]
	}),
}));

export const chamberControlInCtaRelations = relations(chamberControlInCta, ({one}) => ({
	congressesInCta: one(congressesInCta, {
		fields: [chamberControlInCta.congress],
		references: [congressesInCta.congress]
	}),
}));

export const legislatorCongressSummaryInCtaRelations = relations(legislatorCongressSummaryInCta, ({one}) => ({
	peopleInCta: one(peopleInCta, {
		fields: [legislatorCongressSummaryInCta.bioguideId],
		references: [peopleInCta.bioguideId]
	}),
	congressesInCta: one(congressesInCta, {
		fields: [legislatorCongressSummaryInCta.congress],
		references: [congressesInCta.congress]
	}),
}));