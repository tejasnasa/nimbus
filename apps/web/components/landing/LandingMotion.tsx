/**
 * @module web/components/landing/LandingMotion
 * @description The landing page's scroll and entrance animation, run with GSAP
 * and ScrollTrigger over the server-rendered markup: letters rain into the
 * headline, the notes sheet is dealt and written, a pen trail follows the
 * cursor, scraps from a call are pinned and filed into one sheet, cards are
 * dealt onto the page, and the stamps slam down. Renders nothing itself.
 *
 * @important Everything runs inside one `gsap.context` rooted at `.landing`,
 *            and every listener, ticker callback and DOM rewrite is undone by
 *            the effect's cleanup, so React Strict Mode's double effect and
 *            client-side navigation away leave no pins, triggers or split text
 *            behind. It targets elements by the class names in
 *            `landing.css` and the section components. Nothing runs under
 *            `prefers-reduced-motion`: the page stays in its finished static
 *            state, and the `anim` class that reveals the animated-only
 *            elements is never added. ScrollTrigger is registered here, in the
 *            browser, never at module load.
 */
"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/** Random number in `[min, max]`. */
const rand = (min: number, max: number) => gsap.utils.random(min, max);

/**
 * Wraps each word (and optionally each character) of an element's text in a
 * span, leaving SVG alone, and returns the spans plus a function that restores
 * the element's original markup.
 */
function splitText(el: HTMLElement, chars: boolean) {
  const original = el.innerHTML;
  const pieces: HTMLElement[] = [];

  const walk = (node: Node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        (child.textContent ?? "").split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            fragment.appendChild(document.createTextNode(part));
            return;
          }
          const word = document.createElement("span");
          word.className = "w";
          if (chars) {
            [...part].forEach((ch) => {
              const c = document.createElement("span");
              c.className = "c";
              c.textContent = ch;
              word.appendChild(c);
              pieces.push(c);
            });
          } else {
            word.textContent = part;
            pieces.push(word);
          }
          fragment.appendChild(word);
        });
        child.replaceWith(fragment);
      } else if (
        child.nodeType === Node.ELEMENT_NODE &&
        (child as Element).tagName.toLowerCase() !== "svg"
      ) {
        walk(child);
      }
    });
  };

  const label = el.textContent?.replace(/\s+/g, " ").trim() ?? "";
  walk(el);
  el.setAttribute("aria-label", label);
  return {
    pieces,
    restore: () => {
      el.innerHTML = original;
      el.removeAttribute("aria-label");
    },
  };
}

/** Starts the landing animation once mounted; draws nothing. */
export default function LandingMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".landing");
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const html = document.documentElement;
    html.classList.add("anim");

    const one = <T extends Element = HTMLElement>(selector: string) =>
      root.querySelector<T>(selector);
    const all = <T extends Element = HTMLElement>(selector: string) =>
      [...root.querySelectorAll<T>(selector)];

    const undo: Array<() => void> = [];
    const on = (
      target: EventTarget,
      type: string,
      handler: EventListenerOrEventListenerObject,
    ) => {
      target.addEventListener(type, handler);
      undo.push(() => target.removeEventListener(type, handler));
    };

    const ctx = gsap.context(() => {
      /* Hero: letters rain in, the sheets are dealt, the notes are written. */
      const h1 = one("section.hero h1");
      const h1Split = h1 ? splitText(h1, true) : null;
      if (h1Split) undo.push(h1Split.restore);

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".logo, header nav > *", { y: -30, opacity: 0, stagger: 0.06, duration: 0.6 })
        .from(".hero .label", { opacity: 0, x: -20, duration: 0.5 }, 0.1)
        .from(
          h1Split?.pieces ?? [],
          {
            y: () => rand(-280, -120),
            x: () => rand(-80, 80),
            rotation: () => rand(-100, 100),
            scale: 1.9,
            opacity: 0,
            duration: 1.15,
            ease: "back.out(1.5)",
            stagger: { each: 0.02, from: "random" },
          },
          0.15,
        )
        .fromTo(
          ".underlined path",
          { strokeDashoffset: 640 },
          { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" },
          1.25,
        )
        .from(".hero .lede", { y: 24, opacity: 0, duration: 0.7 }, 1.1)
        .fromTo(
          ".hero .ctas .btn",
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.08, duration: 0.6 },
          1.3,
        )
        .from(".under-1", { x: 560, y: -220, rotation: 45, opacity: 0, duration: 1, ease: "power4.out" }, 0.45)
        .from(".under-2", { x: 640, y: 180, rotation: -40, opacity: 0, duration: 1, ease: "power4.out" }, 0.58)
        .from(".notes", { x: 720, y: -60, rotation: 28, opacity: 0, duration: 1.1, ease: "power4.out" }, 0.72)
        .from(".notes-head, .meta", { opacity: 0, y: 8, stagger: 0.1, duration: 0.4 }, 1.5)
        .fromTo(
          ".notes .line",
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 0.55, ease: "power1.inOut", stagger: 0.32 },
          1.75,
        )
        .from(".notes h4", { opacity: 0, x: -10, duration: 0.3, stagger: 0.64 }, 2.6)
        .from(".notes mark", { backgroundSize: "0% 100%", duration: 0.5, ease: "power2.inOut" }, 3.0)
        .from(".margin-note", { scale: 3.4, rotation: -45, opacity: 0, duration: 0.9, ease: "elastic.out(1, 0.45)" }, 4.0)
        .to(".notes-stack", { x: 7, duration: 0.045, yoyo: true, repeat: 5, ease: "none" }, 4.05)
        .to(".margin-note", { rotation: 8, duration: 1.6, yoyo: true, repeat: -1, ease: "sine.inOut" }, 5);

      /* The notes stack leans toward the cursor. */
      const hero = one("section.hero");
      if (hero) {
        gsap.set(".notes-stack", { transformPerspective: 1000 });
        const tiltY = gsap.quickTo(".notes-stack", "rotationY", { duration: 0.8, ease: "power3" });
        const tiltX = gsap.quickTo(".notes-stack", "rotationX", { duration: 0.8, ease: "power3" });
        on(hero, "pointermove", (event) => {
          const e = event as PointerEvent;
          const r = hero.getBoundingClientRect();
          tiltY(((e.clientX - r.left) / r.width - 0.5) * 16);
          tiltX(-((e.clientY - r.top) / r.height - 0.5) * 12);
        });
        on(hero, "pointerleave", () => {
          tiltY(0);
          tiltX(0);
        });

        /* A fountain-pen trail follows the mouse across the hero and dries away. */
        const canvas = one<HTMLCanvasElement>("canvas.pen");
        const g = canvas?.getContext("2d");
        if (canvas && g) {
          let points: Array<{ x: number; y: number; t: number }> = [];
          const dpr = window.devicePixelRatio || 1;
          const fit = () => {
            const r = hero.getBoundingClientRect();
            canvas.width = r.width * dpr;
            canvas.height = r.height * dpr;
          };
          fit();
          on(window, "resize", fit);
          on(hero, "pointermove", (event) => {
            const e = event as PointerEvent;
            if (e.pointerType !== "mouse") return;
            const r = hero.getBoundingClientRect();
            points.push({
              x: (e.clientX - r.left) * dpr,
              y: (e.clientY - r.top) * dpr,
              t: performance.now(),
            });
          });
          const draw = () => {
            const now = performance.now();
            points = points.filter((p) => now - p.t < 1000);
            g.clearRect(0, 0, canvas.width, canvas.height);
            g.lineCap = "round";
            for (let i = 1; i < points.length; i++) {
              const a = points[i - 1]!;
              const b = points[i]!;
              if (b.t - a.t > 90) continue;
              const life = 1 - (now - b.t) / 1000;
              const speed = Math.min(1, Math.hypot(b.x - a.x, b.y - a.y) / (40 * dpr));
              g.strokeStyle = `rgba(27, 39, 71, ${life * 0.6})`;
              g.lineWidth = (0.6 + life * (3.4 - speed * 2)) * dpr;
              g.beginPath();
              g.moveTo(a.x, a.y);
              g.lineTo(b.x, b.y);
              g.stroke();
            }
          };
          gsap.ticker.add(draw);
          undo.push(() => gsap.ticker.remove(draw));
        }
      }

      /* Buttons lean toward the pointer. The quickTo setters are created on
         first hover, once the intro tweens have finished setting x and y. */
      all(".btn").forEach((button) => {
        let qx: ((value: number) => void) | undefined;
        let qy: ((value: number) => void) | undefined;
        on(button, "pointermove", (event) => {
          const e = event as PointerEvent;
          if (e.pointerType !== "mouse") return;
          if (!qx || !qy) {
            qx = gsap.quickTo(button, "x", { duration: 0.4, ease: "power3" });
            qy = gsap.quickTo(button, "y", { duration: 0.4, ease: "power3" });
          }
          const r = button.getBoundingClientRect();
          const cx = r.left - Number(gsap.getProperty(button, "x")) + r.width / 2;
          const cy = r.top - Number(gsap.getProperty(button, "y")) + r.height / 2;
          qx((e.clientX - cx) * 0.3);
          qy((e.clientY - cy) * 0.45);
        });
        on(button, "pointerleave", () => {
          qx?.(0);
          qy?.(0);
        });
      });

      /* Reading progress drawn as an ink line under the nav. */
      gsap.to(".progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
      });

      /* Ledger */
      gsap.from(".ledger-sheet", {
        y: 70,
        rotation: -2.5,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".ledger", start: "top 92%" },
      });
      gsap.from(".ledger-sheet li", {
        x: -40,
        opacity: 0,
        stagger: 0.08,
        duration: 0.5,
        ease: "power2.out",
        scrollTrigger: { trigger: ".ledger", start: "top 88%" },
      });

      /* Paper storm: scraps from a call fly in, then get filed into one sheet. */
      const stage = one(".storm-stage");
      const scraps = all(".scrap");
      if (stage && scraps.length) {
        scraps.forEach((scrap) => {
          gsap.set(scrap, { rotation: rand(-14, 14) });
          gsap.to(scrap.firstElementChild, {
            y: rand(-12, 12),
            rotation: rand(-3, 3),
            duration: rand(2, 3.6),
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
          });
        });
        gsap.from(scraps, {
          yPercent: () => rand(250, 600),
          rotationX: 75,
          opacity: 0,
          stagger: 0.03,
          ease: "power2.out",
          scrollTrigger: { trigger: ".storm", start: "top 95%", end: "top 5%", scrub: 1 },
        });
        gsap.from(".storm-title > *", {
          y: 80,
          opacity: 0,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: { trigger: ".storm", start: "top 80%", end: "top 15%", scrub: 1 },
        });
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".storm",
              start: "top top",
              end: "+=170%",
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          })
          .to(".storm-title", { scale: 0.8, opacity: 0, filter: "blur(6px)", duration: 0.6 }, 0.15)
          .to(
            scraps,
            {
              x: (_i: number, s: HTMLElement) =>
                stage.offsetWidth / 2 - (s.offsetLeft + s.offsetWidth / 2) + rand(-16, 16),
              y: (_i: number, s: HTMLElement) =>
                stage.offsetHeight / 2 - (s.offsetTop + s.offsetHeight / 2) + rand(-12, 12),
              rotation: () => rand(-10, 10),
              scale: 0.75,
              duration: 1,
              stagger: 0.04,
              ease: "power3.inOut",
            },
            0.1,
          )
          .to(scraps, { scale: 0.3, opacity: 0, duration: 0.35, stagger: 0.015 }, 1.3)
          .fromTo(
            ".storm-sheet",
            { opacity: 0, scale: 0.25, rotation: -30, y: 140 },
            { opacity: 1, scale: 1, rotation: -2, y: 0, duration: 0.8, ease: "back.out(1.7)" },
            1.35,
          )
          .fromTo(".storm-sheet li", { x: -24, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.12, duration: 0.3 }, 1.8)
          .fromTo(".storm-sheet mark", { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.4 }, 2.1)
          .fromTo(
            ".seal-storm",
            { scale: 3, rotation: -40, opacity: 0 },
            { scale: 1, rotation: 9, opacity: 0.86, duration: 0.25, ease: "power4.in" },
            2.45,
          )
          .to({}, { duration: 0.4 });
      }

      /* Section headings flip up word by word. */
      all(".section:not(#start) h2").forEach((heading) => {
        const split = splitText(heading, false);
        undo.push(split.restore);
        gsap.from(split.pieces, {
          y: 60,
          rotationX: -95,
          opacity: 0,
          transformOrigin: "50% 100%",
          transformPerspective: 600,
          stagger: 0.05,
          duration: 0.85,
          ease: "back.out(1.8)",
          scrollTrigger: { trigger: heading, start: "top 86%" },
        });
      });
      all(".section .section-head .label, .section .section-head .lede").forEach((el) =>
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%" },
        }),
      );

      /* Highlighter sweeps across marked words as they arrive. */
      all("mark")
        .filter((m) => !m.closest(".hero, .storm"))
        .forEach((m) =>
          gsap.from(m, {
            backgroundSize: "0% 100%",
            duration: 0.8,
            ease: "power2.inOut",
            scrollTrigger: { trigger: m, start: "top 88%" },
          }),
        );

      /* Feature cards are dealt onto the desk. */
      const cards = all(".card");
      const rest = new Map<HTMLElement, number>();
      cards.forEach((c) => rest.set(c, Number(gsap.getProperty(c, "rotation"))));
      ScrollTrigger.batch(cards, {
        start: "top 90%",
        once: true,
        onEnter: (batch) =>
          gsap.from(batch, {
            y: 300,
            x: () => rand(-300, 300),
            rotation: () => rand(-40, 40),
            opacity: 0,
            duration: 1.15,
            ease: "power4.out",
            stagger: 0.12,
          }),
      });
      cards.forEach((c) => {
        on(c, "mouseenter", () =>
          gsap.to(c, { rotation: 0, y: -10, scale: 1.025, duration: 0.4, ease: "power2.out", overwrite: "auto" }),
        );
        on(c, "mouseleave", () =>
          gsap.to(c, {
            rotation: rest.get(c) ?? 0,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: "elastic.out(1, 0.6)",
            overwrite: "auto",
          }),
        );
      });
      gsap.to(".board-fig .who", {
        x: () => rand(-40, 40),
        y: () => rand(-30, 20),
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.4,
      });
      gsap.to(".cursor", { opacity: 0.15, duration: 0.5, repeat: -1, yoyo: true, ease: "steps(1)", stagger: 0.25 });
      gsap.to(".chat-fig .doing", { opacity: 0.45, duration: 0.8, repeat: -1, yoyo: true, ease: "sine.inOut" });

      /* Meetings: the rule draws as you read, numerals spin in. */
      gsap.fromTo(
        ".proc-line",
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: ".procedure", start: "top 88%", end: "bottom 55%", scrub: 0.5 },
        },
      );
      gsap.from(".step", {
        y: 70,
        opacity: 0,
        stagger: 0.15,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: ".procedure", start: "top 82%" },
      });
      gsap.from(".step .num", {
        scale: 0,
        rotation: -200,
        stagger: 0.15,
        duration: 1,
        ease: "back.out(2)",
        scrollTrigger: { trigger: ".procedure", start: "top 82%" },
      });

      /* Sketch to diagram: the pen draws the napkin, then it is typeset. */
      const napkinPaths = all<SVGPathElement>(".napkin path");
      napkinPaths.forEach((p) => {
        const length = p.getTotalLength();
        gsap.set(p, { strokeDasharray: length, strokeDashoffset: length });
      });
      gsap
        .timeline({
          scrollTrigger: { trigger: "#sketch", start: "top 78%", end: "center 42%", scrub: 1 },
        })
        .from(".napkin", { rotation: -28, x: -140, opacity: 0, duration: 0.4 })
        .to(napkinPaths, { strokeDashoffset: 0, duration: 1, stagger: 0.12 })
        .from(".napkin text", { opacity: 0, y: 6, stagger: 0.25, duration: 0.3 }, "-=0.9")
        .from(".to", { x: -30, opacity: 0, duration: 0.3 })
        .from(".typeset", { rotationY: -100, transformPerspective: 900, opacity: 0, duration: 0.5 })
        .from(".typeset rect, .typeset text, .typeset path", {
          opacity: 0,
          scale: 0.5,
          transformOrigin: "50% 50%",
          stagger: 0.07,
          duration: 0.3,
        });

      /* Demo: the film opens up as it scrolls in. */
      gsap.fromTo(
        ".film",
        { clipPath: "inset(20% 24% 20% 24%)", scale: 0.92 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ".demo-grid", start: "top 92%", end: "top 35%", scrub: 1 },
        },
      );
      gsap.from(".toc li", {
        x: 50,
        opacity: 0,
        stagger: 0.1,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: { trigger: ".toc", start: "top 86%" },
      });
      gsap.to(".playbtn", { scale: 1.14, duration: 0.9, repeat: -1, yoyo: true, ease: "sine.inOut" });

      /* Statement prints, the total counts up, the stamp lands. */
      const totalEl = one(".statement .total");
      const totalText = totalEl?.firstChild;
      if (totalEl && totalText) {
        const counter = { v: 0 };
        gsap
          .timeline({ scrollTrigger: { trigger: ".statement", start: "top 78%" } })
          .from(".statement", { y: -40, clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "power2.inOut" })
          .from(".statement tbody tr", { opacity: 0, y: -12, stagger: 0.12, duration: 0.3 }, "-=0.5")
          .to(
            counter,
            {
              v: 4.33,
              duration: 1.2,
              ease: "power2.out",
              onUpdate: () => {
                totalText.nodeValue = `$${counter.v.toFixed(2)}`;
              },
            },
            "<",
          )
          .from(".stamp", { scale: 4.5, rotation: -70, opacity: 0, duration: 0.35, ease: "power4.in" })
          .to(".statement", { x: 6, duration: 0.04, yoyo: true, repeat: 5, ease: "none" });
        undo.push(() => {
          totalText.nodeValue = "$4.33";
        });
      }
      gsap.from(".checks li", {
        x: -24,
        opacity: 0,
        stagger: 0.12,
        duration: 0.5,
        scrollTrigger: { trigger: ".checks", start: "top 88%" },
      });

      /* Teams and FAQ */
      gsap.from(".trio > div", {
        y: 50,
        opacity: 0,
        stagger: 0.14,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: ".trio", start: "top 85%" },
      });
      gsap.from("details", {
        y: 26,
        opacity: 0,
        stagger: 0.07,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: { trigger: ".faq", start: "top 80%" },
      });

      /* Closing: every letter blows in from across the page. */
      gsap.from(".cta-sheet", {
        rotation: 5,
        y: 90,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: { trigger: ".cta-sheet", start: "top 92%" },
      });
      const ctaHeading = one(".cta-sheet h2");
      if (ctaHeading) {
        const split = splitText(ctaHeading, true);
        undo.push(split.restore);
        gsap.from(split.pieces, {
          x: () => rand(-600, 600),
          y: () => rand(-360, 360),
          rotation: () => rand(-200, 200),
          scale: () => rand(0.2, 3.2),
          opacity: 0,
          duration: 1.5,
          ease: "expo.out",
          stagger: { each: 0.014, from: "random" },
          scrollTrigger: { trigger: ".cta-sheet", start: "top 78%" },
        });
      }

      /* The stamp: slammed onto the hero notes once they are written, and onto
         the closing card; the footer's turns with the scroll. */
      const slam = (el: Element, rotation: number, opacity: number) =>
        gsap
          .timeline()
          .fromTo(
            el,
            { scale: 3.2, rotation: rotation - 50, opacity: 0 },
            { scale: 1, rotation, opacity, duration: 0.3, ease: "power4.in" },
          )
          .to(el.parentElement, { x: 4, duration: 0.04, yoyo: true, repeat: 3, ease: "none" })
          .set(el.parentElement, { x: 0 });
      const sealHero = one(".seal-hero");
      if (sealHero) {
        gsap.set(sealHero, { opacity: 0 });
        gsap.delayedCall(2.4, () => slam(sealHero, -12, 0.88));
      }
      const sealCta = one(".seal-cta");
      if (sealCta) {
        gsap.set(sealCta, { opacity: 0 });
        ScrollTrigger.create({
          trigger: ".cta-sheet",
          start: "top 70%",
          once: true,
          onEnter: () => slam(sealCta, -10, 0.92),
        });
      }
      gsap.to(".seal-foot", {
        rotation: 140,
        ease: "none",
        scrollTrigger: { trigger: "footer", start: "top bottom", end: "bottom bottom", scrub: 1 },
      });
    }, root);

    // Pinned sections measure the page, so re-measure once the fonts are in.
    let cancelled = false;
    void document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      ctx.revert();
      undo.forEach((fn) => fn());
      html.classList.remove("anim");
    };
  }, []);

  return null;
}
