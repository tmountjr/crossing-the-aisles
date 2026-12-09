import "./page.css";
import Link from "next/link";
import { Metadata } from "next";
import PageHeader from "@/app/components/PageHeader";
import { faAnchor } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.DOMAIN!),
  title: "About CTA",
  description: "About page for Crossing the Aisles",
  openGraph: {
    title: "About CTA",
    description: "About page for Crossing the Aisles",
    url: `${process.env.DOMAIN}/about`,
    siteName: "Crossing the Aisles",
    type: "website",
  },
};

// Create an inline component that handles repeated formatting blocks for this page.

type SectionProps = {
  title: string;
  children: React.ReactNode;
};

const Section: React.FC<SectionProps> = ({ title, children }) => {
  const generatedId = title
    .toLowerCase() // Convert to lowercase
    .replace(/[^a-z0-9\s-]/g, "") // Remove special characters except spaces and hyphens
    .trim() // Trim leading and trailing spaces
    .replace(/\s+/g, "-"); // Replace spaces with hyphens

  return (
    <section
      className="mt-4 flex flex-col gap-4 lg:max-w-[768px] m-auto"
      id={generatedId}
    >
      <Link
        href={`#${generatedId}`}
        className="group flex items-center space-x-2"
      >
        <h2 className="text-xl font-bold">{title}</h2>
        <FontAwesomeIcon
          icon={faAnchor}
          className="fa fa-fw opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        />
      </Link>
      {children}
    </section>
  );
};

export default function Page() {
  return (
    <>
      <span className="block mb-20">
        <PageHeader title="About This Site" />
      </span>

      <Section title="Our Mission">
        <p>
          Our mission is to provide a comprehensive and accurate resource for
          information about the United States Congress. We strive to make it
          easy for people to find and understand who their elected officials
          are, what they stand for, and how they vote on important issues.
        </p>
        <p>
          To achieve this mission, we gather information from official
          Congressional records, collected by the open-source @unitedstates
          project (see Data Sources below). We then organize and present this
          information in an easy-to-use format that is accessible to everyone.
        </p>
        <p>
          The metric we focus on is <strong>crossing the aisle</strong>: how
          often a legislator votes with the other party when the two parties
          disagree. We believe it gives valuable insight into individual
          legislators and how closely they align with their party. By breaking
          down each legislator&apos;s voting record, Congress by Congress, we
          hope to help people better understand the political landscape in
          Washington D.C.
        </p>
      </Section>

      <Section title="What is crossing the aisle?">
        <p>
          For every roll call vote, we find each party&apos;s majority
          position: the way most Democrats voted, and the way most Republicans
          voted. Independents count with the party they caucus with.
        </p>
        <ul className="flex flex-col gap-2">
          <li className="ml-10">
            If the two majorities voted the same way, the vote is{" "}
            <strong>bipartisan</strong>. Nobody crosses the aisle on a
            bipartisan vote, whichever way they voted.
          </li>
          <li className="ml-10">
            If the two majorities voted opposite ways, the vote is{" "}
            <strong>contested</strong>. A legislator who voted with the other
            party&apos;s majority <strong>crossed the aisle</strong>; one who
            voted with their own party&apos;s majority stayed with their party.
          </li>
          <li className="ml-10">
            If either party split evenly, it has no majority position, so the
            vote isn&apos;t contested and nobody crosses the aisle on it.
          </li>
        </ul>
        <p>
          A legislator&apos;s <strong>crossing rate</strong> is the number of
          contested votes where they crossed the aisle, divided by the number
          of contested votes they took part in. Missed votes (&quot;Not
          Voting&quot; or &quot;Present&quot;) don&apos;t count either way.
        </p>
        <p>
          Who sponsored a bill plays no part. Earlier versions of this site
          judged each vote by the sponsor&apos;s party, which counted
          consensus votes and procedural motions as crossings and inflated the
          numbers many times over. A sponsor&apos;s party is still shown on
          bill pages as context.
        </p>
        <h3 className="text-lg font-bold">What kind of votes are tracked?</h3>
        <p>
          Every <strong>roll call vote</strong>: votes where each lawmaker&apos;s
          position is recorded by name. Voice votes and unanimous consent
          agreements are not recorded by name, so they are not tracked here.
        </p>
        <p>
          A single bill may receive many roll call votes, on amendments,
          procedural motions and final passage. Each one is scored on its own,
          so a legislator can stay with their party on one vote on a bill and
          cross the aisle on another.
        </p>
      </Section>

      <Section title="Why focus on crossing the aisle?">
        <p>
          Your level of partisanship plays a significant role in how you
          perceive the political process. Someone who is very partisan may
          want their party to vote together on every contested question.
          Someone less partisan may want to see legislators willing to work
          across party lines despite ideological differences.
        </p>
        <p>
          Ultimately this site does not try to explicitly take a position on
          partisanship either way, for or against. Both the partisan and the
          non-partisan, the Democrat and the Republican, are welcome to look at
          this data and draw their own conclusions.
        </p>
      </Section>

      <Section title="Data Caveats">
        <p>There are a few caveats to be aware of when looking at this data:</p>
        <ol className="flex flex-col gap-2">
          <li className="ml-10">
            <strong>Procedural votes count.</strong> Motions to table,
            motions to recommit and votes on rules are often the most
            partisan votes of all, and they are included. That keeps crossing
            rates low for most legislators: a few percent is typical.
          </li>
          <li className="ml-10">
            <strong>Independents and party switchers.</strong> Independents
            are scored against the party they caucus with, so Bernie Sanders is
            scored as a Democrat. A legislator who changes party or caucus
            during a Congress is scored by their caucus on the day of each
            vote.
          </li>
          <li className="ml-10">
            <strong>Changing chambers.</strong> A legislator who serves in
            both the House and the Senate in the same Congress gets a separate
            score for each chamber.
          </li>
          <li className="ml-10">
            <strong>Ties and other positions.</strong> If a legislator&apos;s
            own party split evenly, that vote doesn&apos;t count for them. In
            elections for Speaker, a vote for someone other than either
            party&apos;s majority candidate is counted as voting with neither
            party. The Vice President&apos;s tie-breaking votes are shown but
            not scored.
          </li>
        </ol>
      </Section>

      <Section title="Data Sources and Acknowledgements">
        <p>
          The data powering this site comes primarily from{" "}
          <a
            href="https://github.com/unitedstates/congress"
            target="_blank"
            rel="noopener noreferrer"
          >
            the @unitedstates/congress
          </a>{" "}
          repository, from{" "}
          <a
            href="https://unitedstates.github.io"
            target="_blank"
            rel="noopener noreferrer"
          >
            the @unitedstates project
          </a>
          . This open-source collection of tools scrapes several official
          Congressional websites on a daily basis to retrieve bill and vote
          information. Legislators&apos; terms, parties and caucuses come from
          the @unitedstates project&apos;s{" "}
          <a
            href="https://github.com/unitedstates/congress-legislators"
            target="_blank"
            rel="noopener noreferrer"
          >
            congress-legislators
          </a>{" "}
          dataset. We have taken additional steps to further normalize some
          of this data and load it into a database format that supports querying
          and more in-depth searching. Specifically, we pull{" "}
          <strong>Vote</strong>, <strong>Bill</strong>, and{" "}
          <strong>Legislator</strong> datasets daily and integrate them into the
          database, where this web app can query it to generate the information
          you see throughout the site. Most likely, inaccuracies you may find
          here are a result of incorrect querying or summarizing, rather than
          incorrect upstream data.
        </p>
        <p>
          We use geolocation data from <a href="https://ipinfo.io">IPInfo</a>{" "}
          when you first visit the site or click the location icon. The only
          information we store as a result of this call is the state detected as
          your location. If you are using a VPN, this information may not be
          accurate as some VPNs cloak your location. Your detected state is
          stored as a cookie while you are browsing the site.
        </p>
      </Section>

      <Section title="Cookie Policy">
        <p>
          We use cookies to improve your browsing experience, analyze site
          traffic, and remember your preferences. No personal information is
          stored at any point. By continuing to use our site, you agree to our
          use of cookies.
        </p>
      </Section>
    </>
  );
}
