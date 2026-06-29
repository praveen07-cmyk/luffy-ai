import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Reveals child elements matching `selector` on scroll with a staggered
 * fade/slide-up. Returns a ref to attach to the container.
 */
export function useGsapReveal(selector = '[data-reveal]', deps = []) {
  const scope = useRef(null);

  useEffect(() => {
    if (!scope.current) return undefined;
    const ctx = gsap.context(() => {
      const els = gsap.utils.toArray(selector);
      els.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    }, scope);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scope;
}

export default useGsapReveal;
