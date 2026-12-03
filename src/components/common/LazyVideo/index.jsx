"use client";
import useNearViewport from "@/hooks/useNearViewport";

/**
 * Drop-in <video> for below-the-fold background videos. The source is only
 * attached once the element is within `rootMargin` of the viewport, so the
 * MP4 doesn't download on page load. Keep using a plain <video> for videos
 * that are visible on first paint (hero banners).
 */
export default function LazyVideo({ src, rootMargin = "300px 0px", ...props }) {
  const [videoRef, isNearViewport] = useNearViewport(rootMargin);

  return (
    <video
      ref={videoRef}
      src={isNearViewport && src ? src : undefined}
      preload="none"
      {...props}
    />
  );
}
