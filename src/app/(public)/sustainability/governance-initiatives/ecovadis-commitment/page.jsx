import React from "react";
import HeroSection from "@/components/common/heroSection";
import cstyles from "@/app/common.module.css";
import Image from "next/image";
import { buildMetadataForPathname } from "@/utils/seo";
import { getEcovadisData } from "@/services/ecovadis.api";
import SomethingWentWrong from "@/components/common/SomethingWentWrong";

export async function generateMetadata() {
  return buildMetadataForPathname(
    "/sustainability/governance-initiatives/ecovadis-commitment"
  );
}

export const revalidate = 0;

// ── Shared helper: make the last half of words blue (same pattern as Career page)
const formatHeading = (text) => {
  if (!text) return "";
  const words = text.trim().split(/\s+/);
  const numBlueWords = Math.floor(words.length / 2);
  if (words.length <= 1) return `<span>${text}</span>`;
  const splitIndex = words.length - numBlueWords;
  return `${words.slice(0, splitIndex).join(" ")} <span>${words
    .slice(splitIndex)
    .join(" ")}</span>`;
};

// ── Section heading + intro copy, shared by both list sections
const SectionIntro = ({ title, description }) => (
  <div className={`${cstyles.sectionContent} mb-8 lg:mb-10`}>
    {title && (
      <div
        dangerouslySetInnerHTML={{ __html: `<h2>${formatHeading(title)}</h2>` }}
      />
    )}
    {description && (
      <div
        className="max-w-[70ch]"
        dangerouslySetInnerHTML={{ __html: description }}
      />
    )}
  </div>
);

// ── Checklist entry as a card, so long multi-line points stay readable
//    instead of running the full width of the page.
const ChecklistCard = ({ htmlContent }) => (
  <li className="flex items-start gap-3 rounded-lg border border-[#e3e8ef] bg-white p-5 transition-colors duration-200 hover:border-[#004aa1]">
    <Image
      src="/images/tickblue.png"
      alt=""
      aria-hidden="true"
      width={25}
      height={25}
      className="mt-0.5 flex-shrink-0"
    />
    <span
      className="text-[14px] md:text-[16px] text-[#545454] leading-[28px] [&_strong]:font-semibold [&_strong]:text-[#1a1a1a]"
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  </li>
);

const ChecklistGrid = ({ items }) => (
  <ul className="grid gap-4 lg:gap-5 md:grid-cols-2">
    {items.map((item, index) => (
      <ChecklistCard key={index} htmlContent={item} />
    ))}
  </ul>
);

export default async function Page() {
  const { data, error } = await getEcovadisData();

  if (error || !data) {
    return <SomethingWentWrong />;
  }

  // Support both new { heroSection, tabs } structure and previous array structure
  const heroSection = data.heroSection || {};
  const tabsList = Array.isArray(data.tabs) ? data.tabs : Array.isArray(data) ? data : [];

  if (tabsList.length === 0 && !data.heroSection) {
    return <SomethingWentWrong />;
  }

  // The API returns section objects grouped by "category"
  const tab1 = tabsList.find(item => item.category === "ecovedis-tab-1");
  const tab2 = tabsList.find(item => item.category === "ecovedis-tab-2");
  const tab3 = tabsList.find(item => item.category === "ecovedis-tab-3");

  return (
    <>
      {/* ── Hero Banner ─────────────────────────────────────────────── */}
      <HeroSection
        data={{
          title: heroSection.title || "Ecovadis Commitment",
          image: heroSection.image || "",
          banner: heroSection.image || "/images/blog/blogBanner.jpg",
        }}
      />

      {/* ── Introduction : copy beside the award badge ───────────────── */}
      {tab1 && (
        <section id="introduction" className="scroll-mt-24">
          <div className={cstyles.containerLg}>
            <div className="grid items-center gap-10 lg:gap-16 md:grid-cols-12">
              <div className={`${cstyles.sectionContent} md:col-span-7`}>
                {tab1.title && (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: `<h2>${formatHeading(tab1.title)}</h2>`,
                    }}
                  />
                )}
                {tab1.description && (
                  <div
                    className="max-w-[70ch]"
                    dangerouslySetInnerHTML={{ __html: tab1.description }}
                  />
                )}
              </div>

              {tab1.image && (
                <div className="md:col-span-5">
                  {/* Soft tinted panel so the badge reads as a framed award
                      rather than an image floating in whitespace. */}
                  <div className="flex justify-center rounded-2xl bg-gradient-to-b from-[#f2f6fc] to-[#e8eff9] p-6 sm:p-10">
                    <img
                      src={tab1.image}
                      alt="EcoVadis 2025 Committed Badge awarded to Electrosteel Castings"
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full max-w-[260px] object-contain sm:max-w-[300px] lg:max-w-[340px]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Section 1 : Environmental & Sustainability Initiatives ─────── */}
      {tab2 && (
        <section
          id="sustainability-initiatives"
          className="scroll-mt-24 bg-[#f5f5f5]"
        >
          <div className={cstyles.containerLg}>
            <SectionIntro title={tab2.title} description={tab2.description} />

            {tab2.table_data2?.length > 0 && (
              <ChecklistGrid items={tab2.table_data2} />
            )}
          </div>
        </section>
      )}

      {/* ── Section 2 : Best Practices ────────────────────────────────── */}
      {tab3 && (
        <section id="best-practices" className="scroll-mt-24">
          <div className={cstyles.containerLg}>
            <SectionIntro title={tab3.title} description={tab3.description} />

            {tab3.table_data2?.length > 0 && (
              <ChecklistGrid items={tab3.table_data2} />
            )}
          </div>
        </section>
      )}
    </>
  );
}
