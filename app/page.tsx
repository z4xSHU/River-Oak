import Link from "next/link";

const serif = { fontFamily: "Georgia, 'Times New Roman', serif" };

export default function Home() {
  return (
    <>
      <Nav />

      {/* Hero */}
      <section className="px-6 sm:px-10 py-24 sm:py-32 max-w-3xl mx-auto text-center">
        <h1 style={serif} className="text-4xl sm:text-5xl font-bold text-[#1B2A3A] leading-tight">
          We Partner With Founders.
          <br />
          We Grow Businesses.
        </h1>
        <p className="mt-6 text-lg text-neutral-600 max-w-xl mx-auto">
          River Oak Capital Partners works with a select group of businesses —
          identifying what&apos;s holding them back and building what takes them forward.
        </p>
        <div className="mt-10">
          <Link
            href="/apply"
            className="inline-block px-8 py-3 bg-[#1B2A3A] text-white rounded-md font-medium hover:bg-[#26374A] transition-colors"
          >
            Apply to Work With Us
          </Link>
        </div>
        <p className="mt-4 text-sm text-neutral-500">
          We are highly selective. We take on very few partners each year.
        </p>
      </section>

      {/* What we do */}
      <section className="px-6 sm:px-10 py-16 bg-white border-y border-neutral-200">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-sm uppercase tracking-widest text-[#2F5233] font-medium mb-4">
            What We Do
          </p>
          <h2 style={serif} className="text-2xl sm:text-3xl font-bold text-center text-[#1B2A3A] mb-12">
            Not consultants. Not an agency. Long-term operational partners.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            <Pillar title="Diagnose">
              We go deep before we touch anything — every financial, operational,
              and market dimension examined completely.
            </Pillar>
            <Pillar title="Execute">
              Strategy without execution is just a document. We build and implement
              alongside you — not hand over a report and disappear.
            </Pillar>
            <Pillar title="Grow">
              Sustainable, compounding, long-term growth. Not a short-term spike.
              A permanent shift.
            </Pillar>
          </div>
        </div>
      </section>

      {/* Who we work with */}
      <section className="px-6 sm:px-10 py-20 max-w-2xl mx-auto text-center">
        <h2 style={serif} className="text-2xl sm:text-3xl font-bold text-[#1B2A3A] mb-4">
          Who We Work With
        </h2>
        <p className="text-neutral-600 mb-2">
          Founders running established businesses who know something is holding
          them back — and want a serious partner to help identify and fix it.
        </p>
        <p className="text-neutral-500 text-sm mb-10">
          Revenue between ₹50 Lakhs and ₹10 Crores annually. Minimum three years in operation.
        </p>
        <Link
          href="/apply"
          className="inline-block px-8 py-3 bg-[#1B2A3A] text-white rounded-md font-medium hover:bg-[#26374A] transition-colors"
        >
          Apply to Work With Us
        </Link>
      </section>

      <Footer />
    </>
  );
}

function Pillar({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="text-center sm:text-left">
      <h3 style={serif} className="text-lg font-bold text-[#1B2A3A] mb-2">
        {title}
      </h3>
      <p className="text-sm text-neutral-600 leading-relaxed">{children}</p>
    </div>
  );
}

export function Nav() {
  return (
    <header className="border-b border-neutral-200 bg-[#fbfaf7]">
      <div className="max-w-5xl mx-auto px-6 sm:px-10 py-5 flex items-center justify-between">
        <Link href="/" style={serif} className="font-bold text-[#1B2A3A] text-lg">
          River Oak Capital Partners
        </Link>
        <Link
          href="/apply"
          className="text-sm font-medium px-4 py-2 border border-[#1B2A3A] rounded-md text-[#1B2A3A] hover:bg-[#1B2A3A] hover:text-white transition-colors"
        >
          Apply
        </Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 py-10 px-6 sm:px-10 text-center text-sm text-neutral-500">
      <p style={serif} className="text-[#1B2A3A] font-semibold mb-1">
        River Oak Capital Partners
      </p>
      <p>All engagements are private and confidential.</p>
      <p className="mt-2">© 2026 River Oak Capital Partners</p>
    </footer>
  );
}
