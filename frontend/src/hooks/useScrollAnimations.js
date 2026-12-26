import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Splits text nodes inside an element into individual word spans,
 * preserving existing HTML tags (like <span>, <strong>, etc.) and styling.
 */
function splitWordsPreservingTags(element) {
  // If already processed, skip
  if (element.getAttribute('data-words-split') === 'true') {
    return element.querySelectorAll('.word-reveal-item');
  }

  element.setAttribute('data-words-split', 'true');

  function processNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent;
      if (!text || !text.trim()) return null;

      const words = text.split(/(\s+)/);
      const fragment = document.createDocumentFragment();

      words.forEach((word) => {
        if (/^\s+$/.test(word)) {
          fragment.appendChild(document.createTextNode(word));
        } else if (word.length > 0) {
          const wrapper = document.createElement('span');
          wrapper.className = 'inline-block overflow-hidden align-top leading-[inherit]';

          const inner = document.createElement('span');
          inner.className = 'inline-block word-reveal-item will-change-transform';
          inner.textContent = word;

          wrapper.appendChild(inner);
          fragment.appendChild(wrapper);
        }
      });

      return fragment;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      // Don't process script, style, or already split elements
      if (['SCRIPT', 'STYLE', 'SVG'].includes(node.tagName)) return null;

      const childNodes = Array.from(node.childNodes);
      childNodes.forEach((child) => {
        const replacement = processNode(child);
        if (replacement) {
          node.replaceChild(replacement, child);
        }
      });
      return null;
    }
    return null;
  }

  processNode(element);
  return element.querySelectorAll('.word-reveal-item');
}

/**
 * Hook to initialize Lenis smooth scroll and GSAP ScrollTrigger word-by-word reveal for titles.
 */
export function useScrollAnimations() {
  const location = useLocation();

  useEffect(() => {
    // Skip Lenis wheel hijacking on full-viewport chat workspace so inner chat scroll works natively
    if (location.pathname === '/' || location.pathname === '/chat') {
      return undefined;
    }

    // 1. Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const rafHandler = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(rafHandler);
    gsap.ticker.lagSmoothing(0);

    // 2. GSAP ScrollTrigger Word-by-Word Title Reveal
    // Small timeout to allow DOM to settle after route transition
    const timer = setTimeout(() => {
      const headings = document.querySelectorAll('main h1, main h2, main h3');

      headings.forEach((heading) => {
        // Skip headings inside modals, chat messages, or marked to skip scroll split
        if (
          heading.closest('dialog') || 
          heading.closest('.chat-stream') || 
          heading.hasAttribute('data-no-scroll-split')
        ) return;

        const words = splitWordsPreservingTags(heading);
        if (!words || words.length === 0) return;

        gsap.fromTo(
          words,
          {
            y: '105%',
            opacity: 0,
          },
          {
            y: '0%',
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            stagger: 0.035,
            scrollTrigger: {
              trigger: heading,
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
          }
        );
      });

      ScrollTrigger.refresh();
    }, 120);

    return () => {
      clearTimeout(timer);
      ScrollTrigger.getAll().forEach((st) => st.kill());
      gsap.ticker.remove(rafHandler);
      lenis.destroy();
    };
  }, [location.pathname]);
}
