"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Returns [ref, isNear]. `isNear` flips to true (once, and stays true) when
 * the referenced element comes within `rootMargin` of the viewport. Use it to
 * defer heavy below-the-fold media until the visitor scrolls towards it.
 */
export default function useNearViewport(rootMargin = "300px 0px") {
  const ref = useRef(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNear(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  return [ref, isNear];
}
