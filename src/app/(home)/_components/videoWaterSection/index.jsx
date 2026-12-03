"use client";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import styles from "./style.module.css";
import { ButtonLink } from "@/components/ui/Button";
import { createVideoSourceURL } from "@/utils";

export default function VideoWaterSection({ waterSectionData }) {
  const dropWaterSectionData = waterSectionData?.[0];
  const sectionRef = useRef(null);
  // This section sits below the fold; attach the video source only once the
  // section approaches the viewport so the MP4 doesn't compete with the hero.
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full overflow-hidden">
      {/* Background Video */}
      <video
        src={
          isNearViewport
            ? createVideoSourceURL(dropWaterSectionData?.video)
            : undefined
        }
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-[#004AA175]" />
      <div className="max-w-[1920px] m-auto">
        <div className={styles.containerLg}>
          <div className="relative flex flex-col xl:flex-row z-10 text-white">
            {/* Left Content */}
            <div
              className={`${styles.sectionContentTitle} ${styles.sectionContent}`}
            >
              <h2>{dropWaterSectionData?.title ?? ""}</h2>
              <h3>{dropWaterSectionData?.sub_title ?? ""}</h3>
              <p>{dropWaterSectionData?.description ?? ""}</p>
              <div className="flex-1">
                <ButtonLink goto={dropWaterSectionData?.url} title={"view more"} />
              </div>
            </div>

            {/* Right Content */}
            <div className={`flex items-start justify-end ${styles.videoDropBanner}`}>
              <div className={`relative top-0 flex justify-start items-start ${styles.dropGifImage}`}>
                <Image
                  src={"/images/gif/waterdrop.webp"}
                  fill
                  alt="drop"
                  className="absolute w-[100%] h-[100%] object-cover object-right"
                />
              </div>
              <div className={`hidden lg:block relatives ${styles.twoLeaves}`}>
                <Image
                  src={"/images/leavetwo.png"}
                  fill
                  className="absolute w-[100%] h-[100%] object-contain object-right"
                  alt="leaves"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
