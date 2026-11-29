import styles from "./FinancePartners.module.css";

function readLines(source: HTMLElement) {
  const text = source.firstChild;
  if (!(text instanceof Text)) return [];

  const range = document.createRange();
  const lines: string[][] = [];
  let previousTop = Number.NEGATIVE_INFINITY;

  for (const match of text.data.matchAll(/\S+/g)) {
    const start = match.index ?? 0;
    range.setStart(text, start);
    range.setEnd(text, start + match[0].length);
    const top = range.getBoundingClientRect().top;
    if (Math.abs(top - previousTop) > 1) {
      lines.push([]);
      previousTop = top;
    }
    lines[lines.length - 1].push(match[0]);
  }

  return lines.map(words => words.join(" "));
}

export function playMobileFinanceMotion(section: HTMLElement) {
  const animations: Animation[] = [];
  const resetCopy: Array<() => void> = [];

  function animate(
    element: Element,
    keyframes: Keyframe[],
    delay: number,
    duration: number,
  ) {
    const animation = element.animate(keyframes, {
      duration,
      delay,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "backwards",
    });
    animations.push(animation);
    return animation;
  }

  function revealCopy(parent: HTMLElement, delay: number) {
    const source = parent.querySelector<HTMLElement>(`.${styles.mobileLineSource}`);
    const overlay = parent.querySelector<HTMLElement>(`.${styles.mobileLineOverlay}`);
    if (!source || !overlay) return 0;

    const lines = readLines(source);
    if (!lines.length) return 0;
    const duration = 430;
    const stagger = 44;

    const lineAnimations = lines.map((text, index) => {
      const mask = document.createElement("span");
      const line = document.createElement("span");
      line.textContent = text;
      mask.append(line);
      overlay.append(mask);
      return animate(
        line,
        [
          { opacity: 0, transform: "translateY(105%)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        delay + index * stagger,
        duration,
      );
    });

    parent.setAttribute("data-finance-revealing", "");
    const restore = () => {
      overlay.replaceChildren();
      parent.removeAttribute("data-finance-revealing");
    };
    resetCopy.push(restore);
    void Promise.allSettled(lineAnimations.map(animation => animation.finished)).then(restore);
    return delay + duration + (lines.length - 1) * stagger;
  }

  const heading = section.querySelector<HTMLElement>(`.${styles.financeHeading}`);
  const description = section.querySelector<HTMLElement>(`.${styles.financeDescription}`);
  const featured = section.querySelector(`.${styles.mobileFeatured}`);
  const headingEnd = heading ? revealCopy(heading, 70) : 0;
  const descriptionEnd = description ? revealCopy(description, 180) : 0;

  if (featured) {
    animate(featured, [
      { clipPath: "inset(0 100% 0 0)", transform: "translateX(-18px)" },
      { clipPath: "inset(0 0 0 0)", transform: "translateX(0)" },
    ], 80, 620);
  }

  const cornerStart = Math.max(700, headingEnd, descriptionEnd) + 60;
  const cornerDuration = 440;
  const corners = section.querySelectorAll<HTMLElement>(`.${styles.mobileCorner}`);

  corners.forEach((corner, index) => {
    const direction = index === 0 ? 1 : -1;
    animate(corner, [
      { opacity: 0, transform: `translate(${direction * 36}px, ${direction * -34}px)` },
      { opacity: getComputedStyle(corner).opacity, transform: "translate(0, 0)" },
    ], cornerStart, cornerDuration);
  });

  const cards = section.querySelectorAll(`.${styles.mobileBankCards} > .${styles.imgCard}`);
  cards.forEach((card, index) => {
    animate(card, [
      { opacity: 0, transform: `translateX(${index % 2 === 0 ? 40 : -40}px)` },
      { opacity: 1, transform: "translateX(0)" },
    ], cornerStart + cornerDuration + index * 120, 480);
  });

  return () => {
    animations.forEach(animation => animation.cancel());
    resetCopy.forEach(restore => restore());
  };
}
