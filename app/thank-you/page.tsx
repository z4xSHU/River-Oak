import Link from "next/link";
import { Nav, Footer } from "@/app/page";

const serif = { fontFamily: "Georgia, 'Times New Roman', serif" };

export const metadata = { title: "Application Received — River Oak Capital Partners" };

export default function ThankYouPage() {
  return (
    <>
      <Nav />
      <section className="px-6 sm:px-10 py-24 max-w-xl mx-auto text-center w-full">
        <h1 style={serif} className="text-3xl font-bold text-[#1B2A3A] mb-4">
          Application received.
        </h1>
        <p className="text-neutral-600 mb-2">
          Thank you for sharing your business with us. Every application is
          read personally.
        </p>
        <p className="text-neutral-600 mb-10">
          You&apos;ll hear from us within 48 hours — whether or not there&apos;s a fit.
        </p>
        <Link href="/" className="text-[#1B2A3A] font-medium underline">
          Return home
        </Link>
      </section>
      <Footer />
    </>
  );
}
