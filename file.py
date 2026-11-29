from pathlib import Path

data = Path("src/data/journey.ts")
stylesheet = Path("src/components/journey/JourneySection.module.css")
route = Path("src/app/technology/page.tsx")
link_files = (Path("src/data/quality.ts"), Path("src/data/footer.ts"))

new_milestone = """    {
      period: "Looking ahead",
      title: "Built with care",
      text: "Our focus is on resilient homes, using seismic design and consistent concrete formwork.",
    },
"""


def replace_once(text, old, new):
    if new in text:
        return text
    if text.count(old) != 1:
        raise ValueError(f"Expected one match for {old!r}")
    return text.replace(old, new, 1)


try:
    if route.exists() and route.read_text(encoding="utf-8").strip() != (
        'export { default, metadata } from "../quality/page";'
    ):
        raise ValueError(f"{route} contains more than the Quality page alias.")

    journey = data.read_text(encoding="utf-8")
    end = "  ] satisfies JourneyMilestone[],"
    journey = replace_once(journey, end, new_milestone + end)

    css = stylesheet.read_text(encoding="utf-8")
    css = replace_once(
        css,
        "  --circle-base: clamp(13rem, 18vw, 15rem);",
        "  --circle-step: 1.25rem;\n"
        "  --circle-overlap: 0.9rem;\n"
        "  /* Five circles add ten size steps and subtract four overlaps. */\n"
        "  --circle-base: clamp(13rem, calc((100cqi - 8.9rem) / 5), 15rem);\n"
        "  container-type: inline-size;",
    )
    css = replace_once(
        css, "var(--journey-step) * 1.5rem", "var(--journey-step) * var(--circle-step)"
    )
    css = replace_once(
        css,
        "margin-inline-start: -0.9rem;",
        "margin-inline-start: calc(-1 * var(--circle-overlap));",
    )
    css = replace_once(css, "@media (width < 1024px)", "@media (width < 1300px)")
    css = replace_once(css, "@media (width > 1670px)", "@media (width >= 1800px)")

    updates = {data: journey, stylesheet: css}
    for path in link_files:
        content = path.read_text(encoding="utf-8")
        updates[path] = content.replace('href: "/technology"', 'href: "/quality"')

except (OSError, ValueError) as error:
    raise SystemExit(f"Could not update Journey and Technology. {error}") from None

for path, content in updates.items():
    if content != path.read_text(encoding="utf-8"):
        path.write_text(content, encoding="utf-8")
        print(f"Updated {path}")

if route.is_file():
    route.unlink()
    print(f"Removed {route}")
