"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import "./style.css";
import { GoArrowRight, GoArrowLeft } from "react-icons/go";
import styles from "./style.module.css";
import { ButtonLink } from "@/components/ui/Button";
import CountUp from "react-countup";
import {
  createImageSourceURL,
  createVideoSourceURL,
  parseCapacity,
  stripHtmlTags,
} from "@/utils";

export default function HeroSection({ slides, miniStats }) {
  const [current, setCurrent] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef(null);

  // Video slides always lead; the rest keep the order the CMS sent them in.
  const orderedSlides = useMemo(() => {
    if (!Array.isArray(slides)) return slides;

    return [
      ...slides.filter((slide) => slide?.type === "video"),
      ...slides.filter((slide) => slide?.type !== "video"),
    ];
  }, [slides]);

  // Slides are stacked and cross-faded, so every slide is in the viewport and
  // lazy-loading never kicks in. Only mount a slide's background media once it
  // is current or next up (and keep it mounted after), so first load fetches
  // one or two backgrounds instead of all of them.
  const slideCount = Array.isArray(orderedSlides) ? orderedSlides.length : 0;
  const [loadedSlides, setLoadedSlides] = useState(() => new Set([0, 1]));
  const [loadedFor, setLoadedFor] = useState(current);

  // Adjust state during render when the slide changes (React's recommended
  // alternative to syncing state in an effect).
  if (loadedFor !== current && slideCount) {
    const next = (current + 1) % slideCount;
    setLoadedFor(current);
    setLoadedSlides((prev) => new Set([...prev, current, next]));
  }

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? orderedSlides?.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev === orderedSlides.length - 1 ? 0 : prev + 1));
  };

  // Auto-slide every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev === orderedSlides?.length - 1 ? 0 : prev + 1));
    }, 12000);

    return () => clearInterval(interval);
  }, [orderedSlides?.length]);

  // Handle mute/unmute toggle
  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
    setIsMuted((prev) => !prev);
  };

  return (
    <>
      <div className="relative w-full max-w-[1920px] m-auto overflow-hidden">
        {/* Slides */}
        {Array.isArray(orderedSlides) ? (
          orderedSlides?.map((slide, index) => (
            <div
              key={slide?.id}
              className={`absolute inset-0 w-full transition-opacity duration-700 ${index === current
                  ? "opacity-100 relative z-20"
                  : "opacity-0 pointer-events-none z-0"
                }`}
            >
              {/* Background: Image or Video */}
              {!loadedSlides.has(index) ? null : slide?.type === "video" ? (
                // Videos only mount while visible so a hidden slide doesn't keep
                // downloading/decoding in the background.
                index === current && (
                <video
                  ref={videoRef}
                  autoPlay
                  muted={isMuted}
                  loop
                  playsInline
                  preload="metadata"
                  className="absolute inset-0 w-full h-full object-fill object-bottom z-0"
                >
                  <source
                    src={createVideoSourceURL(slide?.src)}
                    type="video/mp4"
                  />
                  Your browser does not support the video tag.
                </video>
                )
              ) : (
                <Image
                  src={createImageSourceURL(slide?.src)}
                  alt={
                    [slide?.title, slide?.highlight]
                      .filter(Boolean)
                      .map((text) => stripHtmlTags(text))
                      .join(" ") || "Electrosteel"
                  }
                  fill
                  // First slide is the LCP image: fetch it eagerly at high
                  // priority (Next 16's `priority`/`preload` don't set
                  // fetchpriority on the <img>).
                  loading={index === 0 ? "eager" : undefined}
                  fetchPriority={index === 0 ? "high" : undefined}
                  className="absolute inset-0 object-fill object-center z-0"
                />
              )}

              {/* Overlay */}

              {/* Content Section */}
              <div
                className={`relative z-30 heroSectionWrapper ${styles.heroSectionWrapper}`}
              >
                {/* <Container> */}
                <div className={`${styles.heroContainer}`}>
                  <div className="flex justify-between items-start">
                    <div className={`sectionContent ${styles.sectionContent}`}>
                      <h1>
                        {slide?.title ?? ""} <br />
                        <span>{slide?.highlight ?? ""}</span>
                      </h1>
                      <ButtonLink
                        action={slide?.button_text === 'Join Now' ? '_blank' : '_self'}
                        goto={slide?.url}
                        title={slide?.button_text ?? 'view more'}
                      />
                    </div>

                    {/* Controller */}
                    <div className="hidden md:flex lg:flex actionBtn flex-col gap-3">
                      <button
                        onClick={prevSlide}
                        className="bg-yellow-400 text-black hover:bg-yellow-500 transition"
                      >
                        <GoArrowLeft />
                      </button>
                      <button
                        onClick={nextSlide}
                        className="bg-yellow-400 text-black hover:bg-yellow-500 transition"
                      >
                        <GoArrowRight />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <></>
        )}
      </div>

      <div className="relative bg-white">
        <div
          className={`${styles.slotsContainerBox} absolute bottom-[-16px] w-full h-auto z-50`}
        >
          <div className={"relative"}>
            <div
              className={`${orderedSlides?.[current]?.type !== "video" ? styles.bgArrowHeroCut : styles.bgArrowHeroCutFull}`}
            ></div>
            <div className={styles.bgArrowContainer}>
              <div
                className={`${styles.slotsBox4Wrapper} grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4`}
              >
                {miniStats?.map((items, index) => {
                  // const capacityData = parseCapacity(items?.statsCount);
                  const capacityData = parseCapacity(items?.statsCount);

                  return (
                    <div key={index} className="flex items-center space-x-3">
                      <div className={`${styles.bgCutArrowIcon} relative`}>
                        <Image
                          src={createVideoSourceURL(items?.cardImage)}
                          alt={""}
                          fill
                          className="absolute w-full h-full object-contain object-center"
                        />
                      </div>
                      <div className="flex flex-col bgWhiteContent">
                        {/* <p>{items?.statsCount ?? ""}+</p> */}
                        <p>
                          <CountUp
                            start={0}
                            end={capacityData?.count}
                            duration={3}
                            separator=","
                          />
                          {capacityData?.unit && capacityData?.unit}
                        </p>
                        <p>{items?.title ?? ""}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
