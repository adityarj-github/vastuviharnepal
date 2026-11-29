from pathlib import Path
from textwrap import dedent, indent

career = Path("src/components/career-page/EmployeeTrust.tsx")
price = Path("src/components/price-list/PriceListHome.tsx")
css = price.with_suffix(".module.css")
about = Path("src/app/about/page.tsx")

if not all(path.is_file() for path in (career, price, css, about)):
    raise SystemExit("Run this script from the Vastu Vihar Nepal project root.")


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f"Expected one match for {old!r}")
    return text.replace(old, new, 1)


try:
    career_text = career.read_text(encoding="utf-8")
    if "Across India and Nepal" not in career_text:
        career_text = replace_once(
            career_text, "Across Nepal", "Across India and Nepal"
        )

    about_text = about.read_text(encoding="utf-8")
    if "<AboutPillars />" in about_text:
        about_text = replace_once(
            about_text,
            'import { AboutPillars } from "@/components/about-page/AboutPillars";\n',
            "",
        )
        about_text = replace_once(about_text, "      <AboutPillars />\n", "")

    price_text = price.read_text(encoding="utf-8")
    css_text = css.read_text(encoding="utf-8")
    track = "            {/* Right Horizontal Timeline Track */}"
    controls_comment = "              {/* Scroll Indicator & Nav Buttons */}"

    if price_text.index(controls_comment.strip()) < price_text.index(track):
        start = price_text.index(controls_comment)
        end = price_text.index("\n            </div>", start)
        controls = indent(dedent(price_text[start:end]), " " * 12)
        price_text = price_text[:start].rstrip("\n") + price_text[end:]

        footer = "          </div>\n        </section>\n      </div>"
        end = price_text.index(footer, price_text.index(track))
        price_text = price_text[:end] + "\n" + controls + "\n" + price_text[end:]

        css_text = replace_once(
            css_text,
            "  grid-template-columns: minmax(200px, 260px) 1fr;\n"
            "  gap: clamp(2.5rem, 5vw, 4.5rem);",
            "  grid-template-columns: minmax(200px, 260px) minmax(0, 1fr);\n"
            "  column-gap: clamp(2.5rem, 5vw, 4.5rem);\n"
            "  row-gap: clamp(0.75rem, 2vw, 1.5rem);",
        )
        rule_start = css_text.index(".timelineScrollControls {")
        rule_end = css_text.index("\n}", rule_start)
        rule = css_text[rule_start:rule_end]
        updated_rule = replace_once(
            rule,
            "  margin-top: clamp(1.75rem, 3vw, 2.5rem);\n"
            "  padding-top: 1.5rem;",
            "  grid-column: 2;\n"
            "  margin-inline-start: auto;\n"
            "  padding-top: 0.85rem;",
        )
        css_text = replace_once(css_text, rule, updated_rule)
        css_text = replace_once(
            css_text,
            "  .timelineScrollControls {\n"
            "    max-width: 100%;\n"
            "    width: 100%;\n"
            "    margin-top: 1.25rem;\n"
            "    padding-top: 1rem;\n"
            "  }\n\n",
            "",
        )

    track_gutter = "    padding-inline: clamp(1.25rem, 5.5vw, 2.25rem);\n"
    snap = "    scroll-snap-type: x mandatory;\n    padding-bottom: 1.25rem;"
    if track_gutter + snap in css_text:
        css_text = replace_once(
            css_text,
            track_gutter + snap,
            track_gutter
            + "    scroll-padding-inline: clamp(1.25rem, 5.5vw, 2.25rem);\n"
            + snap,
        )

except (OSError, ValueError) as error:
    raise SystemExit(f"Could not apply the updates. {error}") from None

updates = {career: career_text, price: price_text, css: css_text, about: about_text}
for path, contents in updates.items():
    if path.read_text(encoding="utf-8") != contents:
        path.write_text(contents, encoding="utf-8")
        print(f"Updated {path}")
