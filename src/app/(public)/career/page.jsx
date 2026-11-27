import React from "react";
import HeroSection from "@/components/common/heroSection";
import CommonTable from "@/components/common/CommonTable";
import cstyles from "@/app/common.module.css";
import HTMLRender from "@/components/ui/HTMLRender";
import { getCareersData } from "@/services/career.api";
import SomethingWentWrong from "@/components/common/SomethingWentWrong";
import { createImageSourceURL } from "@/utils";
import Image from "next/image";


import { buildMetadataForPathname } from "@/utils/seo";

// Declared per route so the pathname is known at build time. The shared
// layout previously derived it from headers(), which is a request-time API
// and opted every public page out of Next's Full Route Cache.
export async function generateMetadata() {
  return buildMetadataForPathname("/career");
}
// Helper to ensure raw text is wrapped in <p> so `.sectionContent p` CSS applies Montserrat font
const wrapInParagraph = (htmlString) => {
  if (!htmlString) return "";
  const trimmed = htmlString.trim();
  if (trimmed.startsWith("<")) return trimmed;
  return `<p>${trimmed}</p>`;
};

// Split a CMS rich-text blob into its paragraphs, dropping the empty ones the
// editor leaves behind. Lets the closing line be pulled out and highlighted
// without relying on a CSS selector guessing which paragraph it is.
const splitParagraphs = (htmlString) => {
  if (!htmlString) return [];

  return String(htmlString)
    .split(/(?=<p[\s>])/i)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk && !/^<p[^>]*>(\s|&nbsp;|<br\s*\/?>)*<\/p>$/i.test(chunk));
};

// Helper to make the second half (N/2) of a heading blue by wrapping them in a span
const formatHeading = (text) => {
  if (!text) return "";
  const words = text.trim().split(/\s+/);

  // Calculate exactly half the words (rounding down for odd numbers)
  const numBlueWords = Math.floor(words.length / 2);

  if (words.length <= 1) return `<span>${text}</span>`;

  const splitIndex = words.length - numBlueWords;
  return `${words.slice(0, splitIndex).join(" ")} <span>${words.slice(splitIndex).join(" ")}</span>`;
};

// Photographs already in the repo, chosen because they show Electrosteel's own
// people and plants rather than stock imagery.
const IMG_TRAINING = "/images/sustainability/social/training/NewProject(1).webp";
const IMG_PLANT_WORKER = "/images/sustainability/social/safety/NewProject (4).webp";

// ── Section heading, used by every block below so the rhythm stays even.
//    `fullWidth` lets the copy span the container instead of being held to a
//    reading measure, for sections where the narrow column looks unbalanced.
const SectionHeading = ({
  title,
  description,
  level = "h2",
  split = true,
  fullWidth = false,
}) => (
  <div className={`${cstyles.sectionContent} mb-8 lg:mb-10`}>
    {title && (
      <HTMLRender
        htmlString={`<${level}>${split ? formatHeading(title) : title}</${level}>`}
      />
    )}
    {description && (
      <div className={fullWidth ? undefined : "max-w-[85ch]"}>
        <HTMLRender htmlString={wrapInParagraph(description)} />
      </div>
    )}
  </div>
);

// ── Big numbered card. Carries the "why join" points, which are short and
//    punchy enough to stand on their own without an image.
const NumberedCard = ({ index, children }) => (
  <li className="group relative overflow-hidden rounded-xl border border-[#e3e8ef] bg-white p-6 transition-all duration-200 hover:border-[#004aa1] hover:shadow-[0_8px_28px_rgba(0,74,161,0.10)]">
    <span
      aria-hidden="true"
      className="block font-[var(--font-bebas-neue)] text-[52px] leading-none text-[#004aa1]/45 transition-colors duration-200 group-hover:text-[#004aa1]"
    >
      {String(index + 1).padStart(2, "0")}
    </span>
    <div className="mt-3 text-[14px] md:text-[16px] leading-[28px] text-[#545454] [&_*]:font-[500]">
      {children}
    </div>
  </li>
);

// ── Tick list inside a panel, so two of them can sit side by side
const TickPanel = ({ title, items }) => {
  if (!items?.length) return null;

  return (
    <div className="h-full rounded-xl border border-[#e3e8ef] bg-white p-6 lg:p-8">
      {title && (
        <div className={`${cstyles.sectionContent} mb-5`}>
          <HTMLRender htmlString={`<h3>${title}</h3>`} />
        </div>
      )}
      <ul className="space-y-4">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-3">
            <Image
              src="/images/tickblue.png"
              alt=""
              aria-hidden="true"
              width={22}
              height={22}
              className="mt-1 flex-shrink-0"
            />
            <span className="text-[14px] md:text-[16px] leading-[28px] text-[#545454] [&_*]:font-[500]">
              <HTMLRender htmlString={item} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

// ── Numbered steps for the Khoj journey, which is genuinely sequential
const JourneyStep = ({ index, total, children }) => (
  <li className="relative flex gap-5 pb-8 last:pb-0">
    {index < total - 1 && (
      <span
        aria-hidden="true"
        className="absolute left-[19px] top-[44px] bottom-0 w-px bg-[#d7e1f0]"
      />
    )}
    <span
      aria-hidden="true"
      className="relative z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#004aa1] font-[var(--font-bebas-neue)] text-[18px] leading-none text-white"
    >
      {index + 1}
    </span>
    <div className="pt-2 text-[14px] md:text-[16px] leading-[28px] text-[#545454] [&_*]:font-[500]">
      {children}
    </div>
  </li>
);

const page = async () => {
  const response = await getCareersData();
  if (!response || !response.success || !response.data) {
    return <SomethingWentWrong />;
  }

  const apiData = response.data;
  const {
    hero,
    buildFuture,
    exploreOpportunity,
    khojTheCampusDrive,
    rolesOfferedUnderKhoj,
  } = apiData;

  const heroData = {
    title: hero?.title,
    banner: createImageSourceURL(hero?.image),
  };

  // Safe mapping of 'Why Join Us' checklist
  const whyJoinUsChecklist = buildFuture?.table_headers?.headerTop?.map(h => h.label) || [];

  // Safe mapping of 'What we look for' checklist
  const whatWeLookForChecklist = exploreOpportunity?.table_data?.columns || [];

  // Safe mapping of 'What we offer' checklist (skipping the first item which is usually the title row in this CMS structure)
  const whatWeOfferChecklist = exploreOpportunity?.table_data2?.slice(1)?.map(x => x.text) || [];

  // Safe mapping of 'The Khoj Journey' checklist
  const khojJourneyChecklist = khojTheCampusDrive?.table_headers?.headerTop?.map(h => h.label) || [];
  const khojJourneyDescription = khojTheCampusDrive?.table_headers?.description;

  // Safe mapping of 'Programme highlights' table data
  const programmeHighlightsHeaders = ["Topic", "Description"];
  const programmeHighlightsRows = khojTheCampusDrive?.table_data?.rows || [];

  // Safe mapping for 'Roles Offered' which is stored in khojTheCampusDrive.table_data2
  const rolesOfferedChecklist = khojTheCampusDrive?.table_data2?.slice(1)?.map(x => x.text)
    || rolesOfferedUnderKhoj?.table_data?.columns
    || rolesOfferedUnderKhoj?.table_headers?.headerTop?.map(h => h.label)
    || [];
  const rolesOfferedTitle = khojTheCampusDrive?.table_data2?.[0]?.title || rolesOfferedUnderKhoj?.title || "ROLES OFFERED";

  const promiseTitle = buildFuture?.table_data2?.[0]?.title;
  const promiseDescription = buildFuture?.table_data2?.[0]?.description;

  return (
    <>
      <HeroSection data={heroData} />

      {/* OVERVIEW SECTION — intro copy beside a photograph of the plant floor */}
      <section id="overview" className="scroll-mt-24">
        <div className={cstyles.containerLg}>
          {buildFuture && (
            <div className="mb-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-7">
                <SectionHeading
                  title={buildFuture.title}
                  description={buildFuture.description}
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl lg:col-span-5 lg:aspect-[5/4]">
                <Image
                  src={IMG_PLANT_WORKER}
                  alt="An Electrosteel employee finishing a ductile iron pipe on the plant floor"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          )}

          {whyJoinUsChecklist.length > 0 && (
            <>
              <div className={`${cstyles.sectionContent} mb-6`}>
                <HTMLRender
                  htmlString={`<h3>${buildFuture?.table_data?.title || "WHY JOIN ELECTROSTEEL"}</h3>`}
                />
              </div>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {whyJoinUsChecklist.map((item, index) => (
                  <NumberedCard key={index} index={index}>
                    <HTMLRender htmlString={item} />
                  </NumberedCard>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      {/* OUR PROMISE — full-width band over the plant photograph already used
          elsewhere in the Career section, with a blue wash for legibility */}
      {(promiseTitle || promiseDescription) && (
        <section
          id="our-promise"
          className="relative scroll-mt-24 bg-[#004aa1] bg-[url('/images/careers/years_bg.jpg')] bg-cover bg-center bg-no-repeat"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#00336b]/95 via-[#00336b]/80 to-[#004aa1]/25"
          />
          <div className={`${cstyles.containerLg} relative`}>
            <div className="max-w-[70ch]">
              {promiseTitle && (
                <div className={`${cstyles.sectionContent} mb-5 [&_h3]:text-white`}>
                  <HTMLRender htmlString={`<h3>${promiseTitle}</h3>`} />
                </div>
              )}
              {promiseDescription && (
                <div className="font-[var(--font-montserrat)] text-[16px] md:text-[20px] font-medium leading-[34px] text-white/90 [&_p]:!text-white/90">
                  <HTMLRender htmlString={wrapInParagraph(promiseDescription)} />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* JOIN US SECTION */}
      <section id="join-us" className="scroll-mt-24 bg-[#f5f5f5]">
        <div className={cstyles.containerLg}>
          {exploreOpportunity && (
            <SectionHeading
              title={exploreOpportunity.title}
              description={exploreOpportunity.description}
              fullWidth
            />
          )}

          {/* The two lists sit side by side instead of stacking into one long
              column of near-identical bullets. */}
          <div className="grid gap-5 lg:grid-cols-2">
            <TickPanel
              title={exploreOpportunity?.table_data?.title || "WHAT WE LOOK FOR"}
              items={whatWeLookForChecklist}
            />
            <TickPanel
              title={exploreOpportunity?.table_data2?.[0]?.title || "WHAT WE OFFER"}
              items={whatWeOfferChecklist}
            />
          </div>
        </div>
      </section>

      {/* KHOJ SECTION */}
      <section id="khoj" className="scroll-mt-24">
        <div className={cstyles.containerLg}>
          {khojTheCampusDrive && (
            <SectionHeading
              title={khojTheCampusDrive.title}
              description={khojTheCampusDrive.description}
            />
          )}

          {/* A real Electrosteel training session — Khoj is about learning */}
          <div className="relative mb-12 aspect-[21/9] w-full overflow-hidden rounded-2xl md:aspect-[64/15]">
            <Image
              src={IMG_TRAINING}
              alt="Electrosteel employees at an in-house training session"
              fill
              sizes="(max-width: 1024px) 100vw, 86vw"
              className="object-cover"
            />
          </div>

          {khojTheCampusDrive?.table_data3 && (
            <div className="mb-12">
              {khojTheCampusDrive.table_data3.title && (
                <div className={`${cstyles.sectionContent} mb-6`}>
                  <HTMLRender htmlString={`<h3>${khojTheCampusDrive.table_data3.title}</h3>`} />
                </div>
              )}
              {/* Stacked paragraphs read as a wall in one column, so they flow
                  into two on wide screens, with the closing line pulled out
                  underneath as a highlight. */}
              {(() => {
                const paragraphs = splitParagraphs(
                  wrapInParagraph(khojTheCampusDrive.table_data3.description)
                );
                if (!paragraphs.length) return null;

                const body = paragraphs.slice(0, -1);
                const closing = paragraphs[paragraphs.length - 1];

                return (
                  <>
                    {body.length > 0 && (
                      <div
                        className={`${cstyles.sectionContent} lg:columns-2 lg:gap-14 [&_p]:break-inside-avoid`}
                      >
                        <HTMLRender htmlString={body.join("")} />
                      </div>
                    )}
                    <div
                      className={`${cstyles.sectionContent} mt-7 border-l-[3px] border-l-[#004aa1] bg-[#f5f8fd] px-6 py-5 [&_p]:!mb-0 [&_p]:!text-[#00336b] [&_strong]:font-semibold`}
                    >
                      <HTMLRender htmlString={closing} />
                    </div>
                  </>
                );
              })()}
            </div>
          )}

        </div>
      </section>

      {/* PROGRAMME HIGHLIGHTS — tinted, so the lower half of the page keeps
          alternating rather than running as one long white block */}
      {(khojTheCampusDrive?.table_data?.title || programmeHighlightsRows.length > 0) && (
        <section id="programme-highlights" className="scroll-mt-24 bg-[#f5f5f5]">
          <div className={cstyles.containerLg}>
            {khojTheCampusDrive?.table_data?.title && (
              <div className={`${cstyles.sectionContent} mb-6`}>
                <HTMLRender htmlString={`<h3>${khojTheCampusDrive.table_data.title}</h3>`} />
              </div>
            )}

            {programmeHighlightsRows.length > 0 && (
              <CommonTable
                columns={programmeHighlightsHeaders}
                rows={programmeHighlightsRows}
                className="!mt-2"
              />
            )}
          </div>
        </section>
      )}

      {/* ROLES OFFERED — full width, one card per role across the row */}
      {rolesOfferedChecklist.length > 0 && (
        <section id="roles-offered" className="scroll-mt-24">
          <div className={cstyles.containerLg}>
            <div className={`${cstyles.sectionContent} mb-6`}>
              <HTMLRender htmlString={`<h3>${rolesOfferedTitle}</h3>`} />
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {rolesOfferedChecklist.map((item, index) => (
                <li
                  key={index}
                  className="rounded-xl border-l-[3px] border-l-[#004aa1] border-y border-r border-y-[#e3e8ef] border-r-[#e3e8ef] bg-white p-5 text-[14px] md:text-[16px] leading-[26px] text-[#545454] [&_*]:font-[500]"
                >
                  <HTMLRender htmlString={item} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* THE KHOJ JOURNEY — full width, so the steps run left to right on
          desktop and fall back to the stacked timeline on smaller screens */}
      {khojJourneyChecklist.length > 0 && (
        <section id="khoj-journey" className="scroll-mt-24 bg-[#f5f5f5]">
          <div className={cstyles.containerLg}>
              <div className={`${cstyles.sectionContent} mb-4`}>
                <HTMLRender
                  htmlString={`<h3>${khojTheCampusDrive?.table_headers?.title || "THE KHOJ JOURNEY"}</h3>`}
                />
              </div>
              {khojJourneyDescription && (
                <div className={`${cstyles.sectionContent} mb-10`}>
                  <HTMLRender htmlString={wrapInParagraph(khojJourneyDescription)} />
                </div>
              )}

              {/* Horizontal stepper (lg and up). Each step is a card so the
                  labels sit on an even baseline instead of free-floating
                  centred text with ragged line breaks. */}
              <ol className="hidden lg:grid lg:grid-cols-5 lg:gap-5">
                {khojJourneyChecklist.map((item, index) => (
                  <li
                    key={index}
                    className="relative flex flex-col rounded-xl border border-[#e3e8ef] bg-white p-6"
                  >
                    {index < khojJourneyChecklist.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute -right-5 top-11 z-10 h-px w-5 bg-[#d7e1f0]"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#004aa1] font-[var(--font-bebas-neue)] text-[18px] leading-none text-white"
                    >
                      {index + 1}
                    </span>
                    <div className="text-[15px] leading-[26px] text-[#545454] text-pretty [&_*]:font-[500]">
                      <HTMLRender htmlString={item} />
                    </div>
                  </li>
                ))}
              </ol>

              {/* Stacked timeline (below lg) */}
              <ol className="lg:hidden">
                {khojJourneyChecklist.map((item, index) => (
                  <JourneyStep
                    key={index}
                    index={index}
                    total={khojJourneyChecklist.length}
                  >
                    <HTMLRender htmlString={item} />
                  </JourneyStep>
                ))}
              </ol>
          </div>
        </section>
      )}
    </>
  );
};

export default page;
