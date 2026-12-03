"use client";
import { ButtonLink, OutlineButtonLink } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";
import styles from "./style.module.css"
import LazyVideo from "@/components/common/LazyVideo";
import { createVideoSourceURL } from "../../../../../../utils";

export default function TechnologyInnovation({ data }) {
  return (
    <section className="relative w-full h-[400px] md:h-[500px] lg:h-[550px] flex items-center justify-center overflow-hidden max-w-[1920px] m-auto">
      {/* Background Video */}
      <LazyVideo
        src={createVideoSourceURL(data?.video ?? "/videos/innovationVideo.mp4")}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 top-[-60px] w-[100%] h-[150%] object-cover"
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-[#004AA1] opacity-30" />

      {/* Content */}
      <div className="relative z-10 ">
        <div className={styles.containerLg}>
          <div className={styles.sectionContent}>
            <h2>{data?.title ?? ""}</h2>
            <p>{data?.description ?? ""}</p>
          <div className="mt-6">
            <ButtonLink title={"view more"} goto={data?.buttonLink ?? "#"} />
          </div>
            </div>
        </div>
      </div>
    </section>
  );
}
