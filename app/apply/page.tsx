import ApplicationForm from "@/components/ApplicationForm";
import { Nav, Footer } from "@/app/page";

const serif = { fontFamily: "Georgia, 'Times New Roman', serif" };

export const metadata = { title: "Apply — River Oak Capital Partners" };

export default function ApplyPage() {
  return (
    <>
      <Nav />
      <section className="px-6 sm:px-10 py-16 sm:py-20 max-w-2xl mx-auto w-full">
        <h1 style={serif} className="text-3xl sm:text-4xl font-bold text-[#1B2A3A] mb-3">
          Apply to Work With River Oak
        </h1>
        <p className="text-neutral-600 mb-2">
          We review every application personally. We want to understand your
          business — not pitch you on ours.
        </p>
        <p className="text-neutral-500 text-sm mb-10">
          Response within 48 hours. Everything you share here is confidential.
        </p>
        <ApplicationForm />
      </section>
      <Footer />
    </>
  );
}
