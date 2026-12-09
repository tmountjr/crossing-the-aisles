"use client";

import Chip from "@/app/components/Chip";
import { useState } from "react";
import { chamberName } from "@/lib/format";
import { legislatorHref } from "@/lib/routes";
import type { LegislatorSummary } from "@/db/queries/legislators";

interface LegislatorListProps {
  congress: number;
  members: LegislatorSummary[];
}

export const seatLabel = (m: Pick<LegislatorSummary, "chamber" | "state" | "district">) =>
  m.chamber === "h" ? `${m.state}-${m.district ? m.district : "AL"}` : m.state;

const LegislatorList: React.FC<LegislatorListProps> = ({
  congress,
  members,
}) => {
  const [expanded, setExpanded] = useState(false);

  const shouldCollapse = members.length > 15;

  return (
    <section className="w-full mt-10 flex flex-col">
      <p>
        Based on your selection, here are the legislators that match your
        filters:
      </p>
      <div
        className={`relative overflow-hidden transition-[max-height] duration-500 ease-in-out ${
          expanded || !shouldCollapse ? "max-h-none" : "max-h-[150px]"
        }`}
      >
        <div className="flex flex-row flex-wrap mt-2">
          {members.map((m) => (
            <Chip
              key={`${m.bioguideId}-${m.chamber}`}
              href={legislatorHref(congress, m.bioguideId)}
              style={m.party === "D" ? "dem" : m.party === "R" ? "rep" : "ind"}
            >
              {chamberName(m.chamber)} - {m.name} ({m.party}, {seatLabel(m)})
            </Chip>
          ))}
        </div>
        {!expanded && shouldCollapse && (
          <div className="absolute bottom-0 w-full h-[30px] bg-gradient-to-t to-transparent from-background"></div>
        )}
      </div>
      {shouldCollapse && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-2 text-blue-600  dark:text-blue-300 underline"
        >
          {expanded
            ? "Click to collapse the list."
            : "Click to expand the full list."}
        </button>
      )}
    </section>
  );
};

export default LegislatorList;
