import { NextRequest, NextResponse } from "next/server";
import { generatePdfBuffer } from "@/lib/pdf";

const DOCUMENTS = {
  "institutional-briefing": {
    filename: "Eduled-Institutional-Briefing.pdf",
    title: "Institutional Transformation Briefing",
    subtitle:
      "Tangible Academic Results, Moral Grounding & Real-World Initiative through the LET Framework.",
    sections: [
      {
        heading: "1. Academic & Performance Results",
        lines: [
          "Embedding goal-setting and strategic thinking into everyday study habits to build lasting problem-solving capabilities across primary and secondary cohorts.",
        ],
      },
      {
        heading: "2. Character & Moral Grounding",
        lines: [
          "Fostering emotional intelligence, personal integrity, and decorum to safeguard students against negative societal influences.",
        ],
      },
      {
        heading: "3. Practical Entrepreneurial Mindset",
        lines: [
          "Moving beyond rote learning to launch creative student initiatives and build early financial consciousness.",
        ],
      },
      {
        heading: "4. Dual Delivery Architecture",
        lines: [
          "Seamless On-Site & Online Facilitation led directly by Awe Ebenezer Oluwatoba (Certified Leadership Specialist, Centre LSD / VREI; B.Sc. Information Technology).",
        ],
      },
    ],
  },
  "let-program-overview": {
    filename: "Eduled-LET-Program-Overview.pdf",
    title: "LET Program Overview",
    subtitle:
      "Leadership & Entrepreneurship Transformation (LET) — Week-by-Week Curriculum Schemes & Outcomes.",
    sections: [
      {
        heading: "Pillar 01 - Turnkey LET Curriculum & Schemes",
        lines: [
          "We design a tailored LET curriculum and scheme of work for your school, providing a structured, week-by-week guide to impart leadership and entrepreneurship principles throughout the academic year.",
          "Outcome: Distinct school branding and ready-to-use lesson schemes.",
        ],
      },
      {
        heading: "Pillar 02 - 21st-Century Teacher Facilitation",
        lines: [
          "We transition your teachers from traditional lecturers into dynamic facilitators, equipping them with interactive teaching methods, ICT integration, and youth mentoring skills to build student confidence.",
          "Outcome: Elevated teaching standards and stronger classroom engagement.",
        ],
      },
      {
        heading: "Pillar 03 - Career Pathways & Entrepreneurship Labs",
        lines: [
          "Direct facilitation equipping students to identify their raw gifts, cultivate practical entrepreneurship, build financial consciousness, and turn creative ideas into viable, value-adding ventures.",
          "Outcome: Confident, morally grounded, self-reliant graduates.",
        ],
      },
    ],
  },
} as const;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const doc = DOCUMENTS[slug as keyof typeof DOCUMENTS];

  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const pdfBytes = generatePdfBuffer(
    doc.title,
    doc.subtitle,
    [...doc.sections],
    "Eduled Consultant | inquiries@eduledconsultant.org | +234 815 075 7738 | Delta State, Nigeria"
  );

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${doc.filename}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
