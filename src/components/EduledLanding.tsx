"use client";

import Image from "next/image";
import { useState } from "react";
import { Navbar } from "./Navbar";
import { BookingModal } from "./BookingModal";

const HERO_FACTS = [
  "Custom LET Curriculum",
  "3 Inaugural Cohorts Completed",
  "Direct Founder Advisory",
];

const PILLARS = [
  {
    tag: "PILLAR 01 • TURNKEY SYSTEM",
    title: "Custom LET Curriculum & Schemes",
    description:
      "We design a tailored LET curriculum and scheme of work for your school, providing a structured, week-by-week guide to impart leadership and entrepreneurship principles throughout the academic year.",
    outcome: "Outcome: Distinct school branding and ready-to-use lesson schemes.",
    cta: "Explore Curriculum",
    focus: "Custom LET Curriculum & Schemes",
  },
  {
    tag: "PILLAR 02 • CAPACITY BUILDING",
    title: "21st-Century Teacher Facilitation",
    description:
      "We transition your teachers from traditional lecturers into dynamic facilitators, equipping them with interactive teaching methods, ICT integration, and youth mentoring skills to build student confidence.",
    outcome:
      "Outcome: Elevated teaching standards and stronger classroom engagement.",
    cta: "Book Teacher Training",
    focus: "21st-Century Teacher Facilitation",
  },
  {
    tag: "PILLAR 03 • STUDENT IMPACT",
    title: "Career Pathways & Entrepreneurship Labs",
    description:
      "Direct facilitation equipping students to identify their raw gifts, cultivate practical entrepreneurship, build financial consciousness, and turn creative ideas into viable, value-adding ventures.",
    outcome: "Outcome: Confident, morally grounded, self-reliant graduates.",
    cta: "Book Student Workshop",
    focus: "Career Pathways & Entrepreneurship Labs",
  },
];

const INSTITUTIONAL_OUTCOMES = [
  {
    title: "1. Academic & Performance Results:",
    body: "Embedding goal-setting and strategic thinking into everyday study habits to build problem-solving capabilities.",
  },
  {
    title: "2. Character & Moral Grounding:",
    body: "Fostering emotional intelligence, personal integrity, and decorum to safeguard students against negative societal influences.",
  },
  {
    title: "3. Practical Entrepreneurial Mindset:",
    body: "Moving beyond rote learning to launch creative student initiatives and build early financial consciousness.",
  },
];

const BLUEPRINT_ROWS = [
  {
    title: "01 • Turnkey LET Curriculum",
    subtitle: "Week-by-week scheme integrated directly into the academic calendar",
  },
  {
    title: "02 • 21st-Century Teacher Facilitation",
    subtitle:
      "ICT classroom tools, student-centered engagement, and moral mentoring",
  },
  {
    title: "03 • Student Career & Venture Labs",
    subtitle:
      "Turning ideas into income, financial consciousness, and goal discipline",
  },
];

export function EduledLanding() {
  const [modalOpen, setModalOpen] = useState(false);
  const [focusPillar, setFocusPillar] = useState<string | undefined>(undefined);

  const openBookingModal = (pillar?: string) => {
    setFocusPillar(pillar);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#0F172A]">
      <Navbar onBookSession={openBookingModal} />

      <main className="flex-1">
        {/* 1-HeroSection */}
        <section className="mx-auto max-w-[1440px] px-6 md:px-12 xl:px-[140px] py-12 sm:py-14 lg:py-[72px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-10 xl:gap-16">
            {/* HeroLeftColumn */}
            <div className="lg:col-span-7 flex flex-col items-start gap-6">
              <span className="inline-flex items-center rounded-md bg-[#F3EFE6] px-3.5 py-1.5 font-sans text-[11px] font-bold leading-snug tracking-wider text-[#92400E]">
                LEADERSHIP &amp; ENTREPRENEURSHIP TRANSFORMATION (LET)
              </span>

              <h1 className="font-serif text-3xl sm:text-[42px] font-bold leading-[1.15] tracking-tight text-[#0F172A]">
                Equip teachers, empower students, transform schools
              </h1>

              <p className="font-sans text-base sm:text-[17px] leading-[1.6] text-[#475569]">
                We help primary and secondary schools design custom LET
                curricula, train teachers into dynamic 21st-century
                facilitators, and equip students with practical career and
                entrepreneurial skills, delivered seamlessly on-site or online.
              </p>

              {/* HeroFactsRow */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {HERO_FACTS.map((fact) => (
                  <span
                    key={fact}
                    className="inline-flex items-center rounded-md border border-[#E5E0D5] bg-white px-3.5 py-1.5 font-sans text-xs font-medium text-[#334155]"
                  >
                    {fact}
                  </span>
                ))}
              </div>

              {/* HeroCTARow */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => openBookingModal()}
                  className="inline-flex h-[51px] items-center justify-center rounded-lg bg-[#0F172A] px-6 font-sans text-[15px] font-normal text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
                >
                  Book a session
                </button>
                <a
                  href="#institutional-impact"
                  className="inline-flex h-[54px] items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-6 font-sans text-[15px] font-normal text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  Explore the LET Framework
                </a>
              </div>
            </div>

            {/* HeroRightVisual */}
            <div className="lg:col-span-5 flex flex-col gap-3.5">
              <div className="relative h-[400px] sm:h-[480px] w-full overflow-hidden rounded-xl border border-[#E5E0D5] bg-white shadow-sm">
                <Image
                  src="/images/hero-founder.png"
                  alt="Awe Ebenezer Oluwatoba — Lead Consultant at Eduled Consultant"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 456px"
                  className="object-cover object-top"
                />
              </div>
              <div className="rounded-xl border border-[#E5E0D5] bg-white p-4 sm:px-5 sm:py-4">
                <p className="font-sans text-base font-bold text-[#0F172A]">
                  Awe Ebenezer Oluwatoba
                </p>
                <p className="mt-1 font-sans text-xs font-medium leading-relaxed text-[#475569]">
                  Certified Leadership Specialist (Centre LSD / VREI) • B.Sc. IT
                  • Educational Facilitator
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3-StartupSprints / Pathways to Institutional Excellence */}
        <section
          id="how-we-work"
          className="mx-auto max-w-[1440px] px-6 md:px-12 xl:px-[140px] py-16 lg:py-20"
        >
          <div className="space-y-3">
            <p className="font-sans text-xs font-bold tracking-wider text-[#92400E]">
              HOW WE WORK
            </p>
            <h2 className="font-serif text-3xl sm:text-[34px] font-bold leading-tight text-[#0F172A]">
              Pathways to Institutional Excellence
            </h2>
            <p className="max-w-3xl font-sans text-base leading-relaxed text-[#475569]">
              A structured approach to transforming teachers into facilitators,
              students into creators, and schools into future-ready academies.
            </p>
          </div>

          <div className="mt-11 grid grid-cols-1 md:grid-cols-3 gap-7">
            {PILLARS.map((pillar) => (
              <article
                key={pillar.tag}
                className="flex flex-col justify-between rounded-xl border border-[#E5E0D5] bg-white p-6 transition-shadow hover:shadow-md"
              >
                <div>
                  <span className="inline-block rounded bg-[#F3EFE6] px-2.5 py-1 font-sans text-[11px] font-bold tracking-wider text-[#92400E]">
                    {pillar.tag}
                  </span>
                  <h3 className="mt-3 font-serif text-xl font-bold leading-snug text-[#0F172A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 font-sans text-sm leading-relaxed text-[#475569]">
                    {pillar.description}
                  </p>
                  <p className="mt-3 font-sans text-[13px] font-medium leading-snug text-[#334155]">
                    {pillar.outcome}
                  </p>
                </div>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => openBookingModal(pillar.focus)}
                    className="inline-flex h-[38px] items-center justify-center rounded-md bg-[#F3EFE6] px-4 font-sans text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#EDE8DC] cursor-pointer"
                  >
                    {pillar.cta}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 4-PilotCaseStudy / Institutional Impact (Full-bleed Sand Band) */}
        <section id="institutional-impact" className="w-full bg-[#F3EFE6]">
          <div className="mx-auto max-w-[1440px] px-6 md:px-12 xl:px-[140px] py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-10 xl:gap-16">
              {/* CaseStudyContent */}
              <div className="lg:col-span-7 flex flex-col items-start gap-5">
                <span className="inline-flex items-center rounded bg-white px-3.5 py-1.5 font-sans text-[11px] font-bold tracking-wider text-[#92400E]">
                  PROVEN INSTITUTIONAL TRANSFORMATION
                </span>

                <h2 className="font-serif text-3xl sm:text-[32px] font-bold leading-[1.2] text-[#0F172A]">
                  Tangible Academic Results, Moral Grounding &amp; Real-World
                  Initiative
                </h2>

                <p className="font-sans text-[15px] leading-relaxed text-[#475569]">
                  When teachers master dynamic facilitation and students
                  internalize the LET framework, your school experiences
                  noticeable cultural and academic shift
                </p>

                <div className="w-full rounded-xl border border-[#E5E0D5] bg-white p-5 sm:p-6 space-y-3">
                  <p className="font-sans text-xs font-bold tracking-wider text-[#0F172A]">
                    CORE INSTITUTIONAL OUTCOMES:
                  </p>
                  {INSTITUTIONAL_OUTCOMES.map((item) => (
                    <p
                      key={item.title}
                      className="font-sans text-[13px] leading-relaxed text-[#334155]"
                    >
                      <span className="font-semibold text-[#0F172A]">
                        {item.title}
                      </span>{" "}
                      {item.body}
                    </p>
                  ))}
                </div>

                <a
                  href="/api/documents/institutional-briefing"
                  download="Eduled-Institutional-Briefing.pdf"
                  className="inline-flex h-[45px] items-center justify-center rounded-lg bg-[#0F172A] px-5 font-sans text-sm font-normal text-white transition-colors hover:bg-[#1E293B]"
                >
                  Download Institutional Briefing (PDF)
                </a>
              </div>

              {/* LETFrameworkCard */}
              <div className="lg:col-span-5 rounded-xl border border-[#E5E0D5] bg-white p-7 sm:p-8 shadow-sm">
                <p className="font-sans text-[11px] font-bold tracking-wider text-[#92400E]">
                  THE LET ECOSYSTEM
                </p>
                <h3 className="mt-3 font-serif text-[22px] font-bold text-[#0F172A]">
                  Institutional Framework Blueprint
                </h3>

                <div className="mt-4 space-y-4">
                  {BLUEPRINT_ROWS.map((row) => (
                    <div
                      key={row.title}
                      className="rounded-lg bg-[#F8F6F0] px-4 py-3"
                    >
                      <p className="font-sans text-[13px] font-bold text-[#0F172A]">
                        {row.title}
                      </p>
                      <p className="mt-1 font-sans text-xs text-[#475569]">
                        {row.subtitle}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex min-h-[46px] items-center rounded-lg bg-[#0F172A] px-4 py-2.5">
                  <p className="font-sans text-xs font-medium text-white">
                    Dual Delivery: Seamless On-Site &amp; Online Facilitation
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5-FounderVision / Meet the Lead Consultant */}
        <section
          id="about-consultant"
          className="mx-auto max-w-[1440px] px-6 md:px-12 xl:px-[140px] py-16 lg:py-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 xl:gap-16">
            {/* FounderCard */}
            <div className="lg:col-span-5 flex flex-col gap-3.5">
              <div className="relative h-[400px] sm:h-[480px] w-full overflow-hidden rounded-xl border border-[#E5E0D5] bg-white shadow-sm">
                <Image
                  src="/images/founder-regalia.png"
                  alt="Awe Ebenezer Oluwatoba facilitating graduation and leadership ceremony"
                  fill
                  sizes="(max-width: 1024px) 100vw, 440px"
                  className="object-cover object-top"
                />
              </div>
              <div className="rounded-xl border border-[#E5E0D5] bg-white p-4 sm:px-5 sm:py-4">
                <p className="font-sans text-base font-bold text-[#0F172A]">
                  Awe Ebenezer Oluwatoba
                </p>
                <p className="mt-1 font-sans text-[13px] leading-relaxed text-[#475569]">
                  Certified Leadership Specialist • B.Sc. IT • Educational
                  Facilitator
                </p>
              </div>
            </div>

            {/* FounderStoryContent */}
            <div className="lg:col-span-7 flex flex-col items-start gap-5">
              <p className="font-sans text-xs font-bold tracking-wider text-[#92400E]">
                MEET THE LEAD CONSULTANT
              </p>

              <blockquote className="font-serif text-2xl sm:text-[26px] font-bold leading-[1.3] text-[#0F172A]">
                &ldquo;Students cannot give what they have not received, and
                teachers cannot impart what they have not mastered.&rdquo;
              </blockquote>

              <p className="font-sans text-[15px] leading-[1.65] text-[#334155]">
                Our educational landscape faces a profound gap between
                traditional academic instruction and real-world readiness.
                Having worked extensively in leadership development and ICT
                integration, I designed the LET framework to solve this problem
                at the root: by first empowering the educators who shape
                learners every day.
              </p>

              <p className="font-sans text-[15px] leading-[1.65] text-[#334155]">
                Through Eduled Consultant, I collaborate directly with school
                proprietors to implement tailored week-by-week curricula,
                21st-century pedagogical facilitation, and practical student
                enterprise programs that turn schools into future-ready
                leadership academies.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="rounded bg-[#F3EFE6] px-3.5 py-1.5 font-sans text-xs font-medium text-[#334155]">
                  Centre LSD / VREI Certified
                </span>
                <span className="rounded bg-[#F3EFE6] px-3.5 py-1.5 font-sans text-xs font-medium text-[#334155]">
                  B.Sc. Information Technology
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 7-CallToAction */}
        <section className="mx-auto max-w-[1440px] px-6 md:px-12 xl:px-[140px] py-16 lg:py-20">
          <div className="space-y-3">
            <p className="font-sans text-xs font-bold tracking-wider text-[#92400E]">
              TAKE THE FIRST STEP
            </p>
            <h2 className="font-serif text-3xl sm:text-[32px] font-bold leading-tight text-[#0F172A]">
              Ready to Equip Your Teachers and Transform Your Students?
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* PrimaryActionCard */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E5E0D5] bg-white p-8">
              <div>
                <span className="inline-block rounded bg-[#F3EFE6] px-3 py-1 font-sans text-[11px] font-bold tracking-wider text-[#92400E]">
                  RECOMMENDED NEXT STEP
                </span>
                <h3 className="mt-4 font-serif text-[22px] font-bold text-[#0F172A]">
                  Book an Institutional Strategy Session
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-[#475569]">
                  Speak directly with Awe Ebenezer Oluwatoba to evaluate your
                  school&apos;s academic needs, discuss custom LET curriculum
                  integration, and choose between on-site or online
                  facilitation.
                </p>
              </div>
              <div className="mt-10">
                <button
                  type="button"
                  onClick={() => openBookingModal()}
                  className="inline-flex h-[49px] items-center justify-center rounded-lg bg-[#0F172A] px-6 font-sans text-sm font-normal text-white transition-colors hover:bg-[#1E293B] cursor-pointer"
                >
                  Book a session
                </button>
              </div>
            </div>

            {/* SecondaryActionCard */}
            <div className="flex flex-col justify-between rounded-xl bg-[#F3EFE6] p-8">
              <div>
                <span className="inline-block rounded bg-[#EDE8DC] px-3 py-1 font-sans text-[11px] font-bold tracking-wider text-[#92400E]">
                  FREE INSTITUTIONAL RESOURCE
                </span>
                <h3 className="mt-4 font-serif text-[22px] font-bold text-[#0F172A]">
                  Download the LET Program Overview
                </h3>
                <p className="mt-3 font-sans text-sm leading-relaxed text-[#475569]">
                  Review a concise summary of the week-by-week curriculum
                  schemes, core module topics (including entrepreneurship and
                  moral grounding), and measurable learner outcomes.
                </p>
              </div>
              <div className="mt-10">
                <a
                  href="/api/documents/let-program-overview"
                  download="Eduled-LET-Program-Overview.pdf"
                  className="inline-flex h-[51px] items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-6 font-sans text-sm font-normal text-[#0F172A] transition-colors hover:border-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  Download LET Overview (PDF)
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8-Footer */}
      <footer className="w-full bg-[#0F172A] text-white">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12 xl:px-[140px] py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-sans text-base font-bold tracking-wide text-white">
                EDULED CONSULTANT
              </p>
              <p className="max-w-sm font-sans text-[13px] leading-relaxed text-slate-300">
                Helping Nigerian and African schools implement 21st-century LET
                curricula, dynamic educator facilitation, and practical student
                enterprise.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="font-sans text-xs font-bold tracking-wider text-slate-400">
                THE LET PROGRAM
              </p>
              <ul className="space-y-2 font-sans text-[13px] text-slate-200">
                <li>
                  <a href="#how-we-work" className="hover:text-white">
                    Turnkey LET Curriculum
                  </a>
                </li>
                <li>
                  <a href="#how-we-work" className="hover:text-white">
                    Teacher Facilitation &amp; ICT
                  </a>
                </li>
                <li>
                  <a href="#how-we-work" className="hover:text-white">
                    Student Career &amp; Venture Labs
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <p className="font-sans text-xs font-bold tracking-wider text-slate-400">
                CONTACT &amp; LOCATION
              </p>
              <ul className="space-y-2 font-sans text-[13px] text-slate-200">
                <li>
                  <a
                    href="mailto:inquiries@eduledconsultant.org"
                    className="hover:text-white"
                  >
                    inquiries@eduledconsultant.org
                  </a>
                </li>
                <li>
                  <a href="tel:+2348150757738" className="hover:text-white">
                    +234 815 075 7738
                  </a>
                </li>
                <li>Delta State, Nigeria</li>
              </ul>
            </div>
          </div>

          <div className="my-9 h-px w-full bg-white/10" />

          <p className="font-sans text-xs text-slate-400">
            &copy; 2026 Eduled Consultant. Emerging Educational Advisory. All
            rights reserved.
          </p>
        </div>
      </footer>

      <BookingModal
        isOpen={modalOpen}
        focusPillar={focusPillar}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
