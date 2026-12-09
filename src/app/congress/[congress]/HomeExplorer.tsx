"use client";

import Cookies from "js-cookie";
import { useState, useEffect } from "react";
import PageHeader from "@/app/components/PageHeader";
import VoteBarChart from "@/app/components/VoteBarChart";
import { states, getClientState } from "@/exports/states";
import LegislatorList from "@/app/components/LegislatorList";
import { congressName } from "@/lib/format";
import type { LegislatorSummary } from "@/db/queries/legislators";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlassLocation } from "@fortawesome/free-solid-svg-icons";

type AllowedChambers = "all" | "h" | "s";
type AllowedParties = "all" | "R" | "D" | "I";

export default function HomeExplorer({
  congress,
  members,
}: {
  congress: number;
  members: LegislatorSummary[];
}) {
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedChamber, setSelectedChamber] =
    useState<AllowedChambers>("all");
  const [selectedParty, setSelectedParty] = useState<AllowedParties>("all");

  // On page load, set the state if we can.
  useEffect(() => {
    const stateCode = Cookies.get("geo");
    if (stateCode) {
      setSelectedState(stateCode);
      return;
    }

    // If no cookie was found, get the state from a geolocation API and set the
    // cookie.
    getClientState().then(handleStateChange);
  }, []);

  const handleStateChange = (code: string) => {
    Cookies.set("geo", code);
    setSelectedState(code);
  };

  const chamberFilterList: {
    value: AllowedChambers;
    label: string;
  }[] = [
    { value: "all", label: "Senate and House" },
    { value: "s", label: "Senate" },
    { value: "h", label: "House" },
  ];

  const partyFilterList: {
    value: AllowedParties;
    label: string;
  }[] = [
    { value: "all", label: "All Parties" },
    { value: "R", label: "Republican" },
    { value: "D", label: "Democrat" },
    { value: "I", label: "Independent" },
  ];

  const filtered = members.filter(
    (m) =>
      (!selectedState || m.state === selectedState) &&
      (selectedChamber === "all" || m.chamber === selectedChamber) &&
      (selectedParty === "all" ||
        (selectedParty === "I" ? !["D", "R"].includes(m.party) : m.party === selectedParty))
  );

  return (
    <>
      <PageHeader
        title={congressName(congress)}
        subtitle="Based on your IP location, we've picked a state. Feel free to change it, or choose 'No State Selected' to see results for all legislators."
      />

      {/* Filters */}
      <section className="w-full flex flex-col gap-4">
        {/* Row 1 of the filters is just the state selector to make it stand out. */}
        <div className="flex flex-row items-center gap-2">
          <label htmlFor="state-picker" className="text-lg font-medium">
            Select Your State:
          </label>
          <select
            name="state-picker"
            id="state-picker"
            className="flex-grow border border-gray-300 rounded-md p-2 text-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white text-gray-950 dark:bg-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
            value={selectedState || ""}
            onChange={(e) => handleStateChange(e.target.value)}
          >
            <option value="">No State Selected</option>
            {states.map((state) => (
              <option key={state.code} value={state.code}>
                {state.name}
              </option>
            ))}
          </select>
          <span
            className="cursor-pointer"
            onClick={() => getClientState().then(handleStateChange)}
          >
            <FontAwesomeIcon
              icon={faMagnifyingGlassLocation}
              className="fa fa-fw text-2xl"
            />
          </span>
        </div>

        {/* Row 2 of the filters is all the other stuff - chamber (house, senate) and party (R, D) */}
        <div className="flex flex-col gap-5 lg:flex-row lg:gap-10">
          {/* Filter: chamber */}
          <div className="flex flex-col lg:flex-row gap-2 lg:gap-4 lg:items-center">
            <span className="text-lg font-medium">Chamber:</span>
            <div className="flex flex-row gap-2">
              {chamberFilterList.map((chamber) => (
                <label
                  key={chamber.value}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="chamber"
                    value={chamber.value}
                    checked={chamber.value === selectedChamber}
                    onChange={() => setSelectedChamber(chamber.value)}
                    className="focus:ring-2 focus:ring-sky-500"
                  />
                  {chamber.label}
                </label>
              ))}
            </div>
          </div>

          {/* Filter: party */}
          <div className="flex flex-col lg:flex-row gap-2 lg:gap-4 lg:items-center">
            <span className="text-lg font-medium">Party:</span>
            <div className="flex flex-row gap-2">
              {partyFilterList.map((party) => (
                <label
                  key={party.value}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="party"
                    value={party.value}
                    checked={party.value === selectedParty}
                    onChange={() => setSelectedParty(party.value)}
                    className="focus:ring-2 focus:ring-sky-500"
                  />
                  {party.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Figures */}
      <LegislatorList congress={congress} members={filtered} />
      <VoteBarChart congress={congress} members={filtered} />
    </>
  );
};
