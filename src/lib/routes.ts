export const congressPath = (congress: number, rest = "") =>
  `/congress/${congress}${rest}`;

export const congressFromId = (id: string) => {
  const match = id.match(/-(\d+)(?:\.\d+)?$/);
  return match ? Number(match[1]) : null;
};

export const legislatorHref = (congress: number, bioguideId: string) =>
  congressPath(congress, `/legislator/${bioguideId}`);

export const billHref = (billId: string) =>
  congressPath(congressFromId(billId) ?? 0, `/bills/${billId}`);

export const nominationHref = (voteId: string) =>
  congressPath(congressFromId(voteId) ?? 0, `/nominations/${voteId}`);
