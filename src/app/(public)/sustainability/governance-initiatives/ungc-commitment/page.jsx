import React from "react";
import HeroSection from "@/components/common/heroSection";
import Image from "next/image";
import cstyles from "@/app/common.module.css";
import { buildMetadataForPathname } from "@/utils/seo";
import { getUngcData } from "@/services/ungc.api";

export async function generateMetadata() {
  return buildMetadataForPathname(
    "/sustainability/governance-initiatives/ungc-commitment"
  );
}


// ── Same formatHeading helper used on the other Governance Initiatives pages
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

// ── Checklist item
const ChecklistItem = ({ children }) => (
  <li className="flex items-start gap-2">
    <Image
      src="/images/tickblue.png"
      alt="Check"
      width={25}
      height={25}
      className="mt-0.5 flex-shrink-0"
    />
    <span className="text-[14px] md:text-[18px] text-[#545454] leading-relaxed [&_strong]:font-semibold">
      {children}
    </span>
  </li>
);

export default async function Page() {
  const { data } = await getUngcData();

  const heroSection = data?.heroSection || {};
  const tabsList = Array.isArray(data?.tabs) ? data.tabs : Array.isArray(data) ? data : [];

  // Parse hero item (supports data.heroSection or fallback in tabs)
  const heroTitle = heroSection.title || tabsList.find((item) => item.category === "ungc-commitment")?.title;
  const heroImage = heroSection.image || tabsList.find((item) => item.category === "ungc-commitment")?.image;

  const tab1 = tabsList.find((item) => item.category?.includes("tab-1"));
  const tab2 = tabsList.find((item) => item.category?.includes("tab-2"));
  const tab3 = tabsList.find((item) => item.category?.includes("tab-3"));
  const tab4 = tabsList.find((item) => item.category?.includes("tab-4"));

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <HeroSection
        data={{
          title: heroTitle || "UNGC Commitment", 
          image: heroImage || "",
          banner: heroImage || "/images/blog/blogBanner.webp",
        }}
      />

      {/* ── Section 1: Introduction ──────────────────────────────────── */}
      {tab1 && (
        <section id="introduction" className="scroll-mt-24">
          <div className={cstyles.containerLg}>
            <div className={`${cstyles.sectionContent} mb-8`}>
              {tab1.title && (
                <div
                  dangerouslySetInnerHTML={{
                    __html: `<h2>${formatHeading(tab1.title)}</h2>`,
                  }}
                />
              )}

              {tab1.description && (
                <div
                  className="mb-4"
                  dangerouslySetInnerHTML={{
                    __html: tab1.description.trim().startsWith("<p")
                      ? tab1.description
                      : `<p>${tab1.description.replace(/\n\n/g, "</p><p>")}</p>`,
                  }}
                />
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Section 2: Our Sustainability Focus ──────────────────────── */}
      {tab2 && (
        <section id="sustainability-focus" className="scroll-mt-24 bg-[#f5f5f5]">
          <div className={cstyles.containerLg}>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
              <div className={tab4?.image ? "lg:col-span-7" : "lg:col-span-12"}>
                <div className={`${cstyles.sectionContent} mb-6`}>
                  {tab2.title && (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: `<h2>${formatHeading(tab2.title)}</h2>`,
                      }}
                    />
                  )}

                  {/* Standfirst under the heading. Falls back to the UNGC
                      commitment line (tab 4) while this tab has no copy of its
                      own, so editing it in the CMS updates both places. The
                      !important sizing is needed because globals.css forces
                      `p { font-size: 18px !important }` above 769px. */}
                  {(tab2.description || tab4?.description) && (
                    <div
                      className="mb-6 max-w-[62ch] [&_p]:!text-[18px] [&_p]:!leading-[1.6] [&_p]:!text-[#1a1a1a] md:[&_p]:!text-[22px]"
                      dangerouslySetInnerHTML={{
                        __html: (() => {
                          const copy = tab2.description || tab4.description;
                          return copy.trim().startsWith("<p") ? copy : `<p>${copy}</p>`;
                        })(),
                      }}
                    />
                  )}
                </div>

                {tab2.table_data2 && Array.isArray(tab2.table_data2) && tab2.table_data2.length > 0 && (
                  <ul className="space-y-4 pb-2">
                    {tab2.table_data2.map((bullet, idx) => (
                      <ChecklistItem key={idx}>
                        <span dangerouslySetInnerHTML={{ __html: bullet }} />
                      </ChecklistItem>
                    ))}
                  </ul>
                )}
              </div>

              {/* The UN Global Compact mark, reused from the band above the
                  footer. It is a white logo on transparency, so it sits on a
                  blue panel here — on this section's light grey it would be
                  invisible. */}
              {tab4?.image && (
                <div className="lg:col-span-5">
                  <div className="flex flex-col items-center justify-center rounded-2xl bg-[#004aa1] px-6 py-8 sm:px-8 sm:py-10 lg:sticky lg:top-28">
                    <img
                      src={tab4.image}
                      alt="UN Global Compact"
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full max-w-[260px] object-contain sm:max-w-[320px]"
                    />
                    {/* A <span>, not a <p>: globals.css forces
                        `p, li { font-size: 18px !important }` above 769px,
                        which would otherwise shrink this on desktop. */}
                    <span
                      className="mt-7 block text-center text-[32px] uppercase leading-none tracking-[0.08em] text-white sm:text-[40px]"
                      style={{ fontFamily: "var(--font-bebas-neue)" }}
                    >
                      2026 Participant
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Section 3: SDGs ──────────────────────────────────────────── */}
      {tab3 && tab3.table_data2 && Array.isArray(tab3.table_data2) && tab3.table_data2.length > 0 && (
        <section id="sdgs" className="scroll-mt-24">
          <div className={cstyles.containerLg}>
            <div className={`${cstyles.sectionContent} mb-8`}>
              {tab3.title ? (
                 <div dangerouslySetInnerHTML={{ __html: `<h2>${formatHeading(tab3.title)}</h2>` }} />
              ) : (
                 <div dangerouslySetInnerHTML={{ __html: `<h2>${formatHeading("Sustainable Development Goals (SDGs)")}</h2>` }} />
              )}
              
              {tab3.description && (
                <div
                  className="mb-8"
                  dangerouslySetInnerHTML={{
                    __html: tab3.description.trim().startsWith("<p")
                      ? tab3.description
                      : `<p>${tab3.description}</p>`,
                  }}
                />
              )}

              {/* Polished SDG Grid matching existing design patterns */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-8">
                {tab3.table_data2.map((sdg, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-center bg-[#004AA1] text-white p-4 sm:p-6 rounded-[24px] shadow-[0px_4px_10px_0px_#00000026] hover:scale-[1.02] transition-transform duration-300"
                  >
                    <span 
                      className="uppercase text-[20px] sm:text-[24px] xl:text-[28px] text-center"
                      style={{ fontFamily: "var(--font-bebas-neue)" }}
                    >
                      {sdg}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* The UNGC callout band that used to sit here has been removed.
          Its logo and commitment line now appear in the Our Sustainability
          Focus section above, which still reads them from tab 4. */}
    </>
  );
}
