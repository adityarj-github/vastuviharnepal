import re
from pathlib import Path
from textwrap import dedent, indent

folder = Path("src/components/common")
component = folder / "FinancePartners.tsx"
stylesheet = folder / "FinancePartners.module.css"
motion_file = folder / "financeMobileMotion.ts"

motion = """import styles from "./FinancePartners.module.css";

function readLines(source: HTMLElement) {
  const text = source.firstChild;
  if (!(text instanceof Text)) return [];

  const range = document.createRange();
  const lines: string[][] = [];
  let previousTop = Number.NEGATIVE_INFINITY;

  for (const match of text.data.matchAll(/\\S+/g)) {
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
    const source = parent.querySelector<HTMLElement>(\`.\${styles.mobileLineSource}\`);
    const overlay = parent.querySelector<HTMLElement>(\`.\${styles.mobileLineOverlay}\`);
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

  const heading = section.querySelector<HTMLElement>(\`.\${styles.financeHeading}\`);
  const description = section.querySelector<HTMLElement>(\`.\${styles.financeDescription}\`);
  const featured = section.querySelector(\`.\${styles.mobileFeatured}\`);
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
  const corners = section.querySelectorAll<HTMLElement>(\`.\${styles.mobileCorner}\`);

  corners.forEach((corner, index) => {
    const direction = index === 0 ? 1 : -1;
    animate(corner, [
      { opacity: 0, transform: \`translate(\${direction * 36}px, \${direction * -34}px)\` },
      { opacity: getComputedStyle(corner).opacity, transform: "translate(0, 0)" },
    ], cornerStart, cornerDuration);
  });

  const cards = section.querySelectorAll(\`.\${styles.mobileBankCards} > .\${styles.imgCard}\`);
  cards.forEach((card, index) => {
    animate(card, [
      { opacity: 0, transform: \`translateX(\${index % 2 === 0 ? 40 : -40}px)\` },
      { opacity: 1, transform: "translateX(0)" },
    ], cornerStart + cornerDuration + index * 120, 480);
  });

  return () => {
    animations.forEach(animation => animation.cancel());
    resetCopy.forEach(restore => restore());
  };
}
""".replace("\\`", "`").replace("\\$", "$")

effect = """
  useEffect(() => {
    const section = financeRef.current;
    const mobile = window.matchMedia("(max-width: 768px) and (prefers-reduced-motion: no-preference)");
    if (!isFinanceVisible || !section || !mobile.matches || !section.animate) return;

    let cancelled = false;
    let stop: (() => void) | undefined;
    const width = window.innerWidth;
    const cancel = () => {
      cancelled = true;
      stop?.();
    };
    const onResize = () => {
      if (window.innerWidth !== width) cancel();
    };

    void document.fonts.ready.then(() => {
      if (!cancelled && mobile.matches) stop = playMobileFinanceMotion(section);
    });

    mobile.addEventListener("change", cancel);
    window.addEventListener("resize", onResize);
    return () => {
      mobile.removeEventListener("change", cancel);
      window.removeEventListener("resize", onResize);
      cancel();
    };
  }, [isFinanceVisible]);
"""

mobile_css = """  .financeVisible .financeHeading,
  .financeVisible .financeDescription {
    animation: none;
  }

  .financeHeading,
  .financeDescription {
    position: relative;
  }

  [data-finance-revealing] > .mobileLineSource {
    opacity: 0;
  }

  [data-finance-revealing] > .mobileLineOverlay {
    display: block;
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .mobileLineOverlay > span {
    display: block;
    overflow: hidden;
  }

  .mobileLineOverlay > span > span {
    display: block;
    white-space: nowrap;
  }"""

try:
    source = component.read_text(encoding="utf-8")
    css = stylesheet.read_text(encoding="utf-8")

    if motion_file.exists():
        if "playMobileFinanceMotion(section)" in source and ".mobileLineOverlay" in css:
            print("Mobile finance motion is already installed.")
            raise SystemExit(0)
        raise ValueError(f"{motion_file} already exists.")

    source = source.replace(
        'import styles from "./FinancePartners.module.css";',
        'import { playMobileFinanceMotion } from "./financeMobileMotion";\n'
        'import styles from "./FinancePartners.module.css";',
        1,
    )
    source = source.replace(
        "{ threshold: 0.15 }",
        '{ threshold: window.matchMedia("(max-width: 768px)").matches ? 0.06 : 0.15 }',
        1,
    )

    observer_end = "  }, []);"
    position = source.index(observer_end) + len(observer_end)
    source = source[:position] + "\n" + effect.rstrip() + source[position:]

    for tag, name in (("h2", "financeHeading"), ("p", "financeDescription")):
        pattern = rf'(<{tag}\b[^>]*className=\{{styles\.{name}\}}[^>]*>)(.*?)(</{tag}>)'
        match = re.search(pattern, source, re.S)
        if not match:
            raise ValueError(f"Could not locate {name}.")

        copy = indent(dedent(match[2]).strip(), " " * 14)
        wrapped = (
            f"{match[1]}\n"
            '            <span className={styles.mobileLineSource}>\n'
            f"{copy}\n"
            "            </span>\n"
            '            <span className={styles.mobileLineOverlay} aria-hidden="true" />\n'
            f"          {match[3]}"
        )
        source = source[:match.start()] + wrapped + source[match.end():]

    start = css.index("  .financeVisible .mobileFeatured,")
    end = css.index("\n  }", start) + len("\n  }")
    css = css[:start] + mobile_css + css[end:]

    position = css.index("/* Asymmetric bank card composition")
    css = css[:position] + ".mobileLineOverlay {\n  display: none;\n}\n\n" + css[position:]

    css, count = re.subn(
        r'(\.mobileBankCards \.imgCard:nth-child\(3\)\s*\{\s*grid-area:\s*)2 / [23];',
        r'\g<1>2 / 3;',
        css,
    )
    if count != 1:
        raise ValueError("Could not locate the third mobile card's grid placement.")

except (OSError, ValueError) as error:
    raise SystemExit(f"Could not update Finance Partners. {error}") from None

for path, contents in ((component, source), (stylesheet, css), (motion_file, motion)):
    path.write_text(contents, encoding="utf-8")
    print(f"Updated {path}")
