from pathlib import Path

folder = Path("src/components/homes")
showcase = folder / "ExploreHomesShowcase.tsx"
client = folder / "ExploreHomesClient.tsx"
stylesheet = folder / "ExploreHomes.module.css"


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f"Expected one match for {old!r}")
    return text.replace(old, new, 1)


try:
    wide = showcase.read_text(encoding="utf-8")
    compact = client.read_text(encoding="utf-8")
    css = stylesheet.read_text(encoding="utf-8")

    if all("ModelCardArrow" in source for source in (wide, compact)):
        print("The home model cards are already linked.")
        raise SystemExit(0)

    wide = replace_once(
        wide,
        '"use client";\n\n',
        '"use client";\n\nimport Link from "next/link";\n',
    )
    wide = replace_once(
        wide,
        'import { ActionButton, IconButton } from "@/components/buttons";\n',
        'import { ActionButton, IconButton } from "@/components/buttons";\n'
        'import buttonStyles from "@/components/buttons/Buttons.module.css";\n',
    )
    wide = replace_once(
        wide,
        "HomeModelFrame({ children, radius, amplitude }: {\n  children: ReactNode;",
        "HomeModelFrame({ project, children, radius, amplitude }: {\n"
        "  project: ProjectItem;\n  children: ReactNode;",
    )
    wide = replace_once(
        wide,
        '      <div className={styles.modelFrameInner} style={{ borderRadius: radius }}>\n'
        "        {children}\n      </div>",
        "      <Link\n"
        '        href={`/models/${project.slug}`}\n'
        '        aria-label={`Explore ${project.name}`}\n'
        "        prefetch={false}\n"
        "        className={styles.modelFrameInner}\n"
        "        style={{ borderRadius: radius }}\n"
        "      >\n        {children}\n      </Link>",
    )

    start = wide.index("export function ModelExploreButton(")
    end = wide.index("export function ExploreHomesShowcase(", start)
    wide = wide[:start] + """export function ModelCardArrow() {
  return (
    <span className={`${buttonStyles.iconBtn} ${styles.modelArrow}`} aria-hidden="true">
      <span className={buttonStyles.iconBtnSvg}>
        <ShowcaseArrow />
      </span>
    </span>
  );
}

""" + wide[end:]

    wide = replace_once(
        wide, "<HomeModelFrame radius={22}", "<HomeModelFrame project={project} radius={22}"
    )
    wide = replace_once(wide, "<ModelExploreButton project={project} />", "<ModelCardArrow />")

    compact = replace_once(
        compact,
        "HomeModelFrame, ModelExploreButton, ShowcaseArrow",
        "HomeModelFrame, ModelCardArrow, ShowcaseArrow",
    )
    compact = replace_once(
        compact, "<HomeModelFrame radius={26}", "<HomeModelFrame project={project} radius={26}"
    )
    compact = replace_once(
        compact, "<ModelExploreButton project={project} />", "<ModelCardArrow />"
    )

    css = replace_once(
        css,
        ".modelFrameInner {\n    position: relative;",
        ".modelFrameInner {\n    position: relative;\n    display: block;\n"
        "    color: inherit;\n    text-decoration: none;",
    )
    css = replace_once(
        css,
        ".modelArrow:focus-visible {\n    outline: 2px solid #89ddff;\n    outline-offset: 2px;\n}",
        ".modelFrameInner:focus-visible {\n    outline: 2px solid #89ddff;\n    outline-offset: -3px;\n}",
    )
    css = replace_once(
        css,
        "    justify-self: end;\n    pointer-events: auto;\n    background: #fff;",
        "    justify-self: end;\n    pointer-events: none;\n    background: #fff;",
    )
    css = replace_once(
        css,
        ".modelArrow:hover svg",
        ".modelFrameInner:is(:hover, :focus-visible) .modelArrow svg",
    )
    css = replace_once(
        css,
        ".showcase .modelArrow:hover,\n.compactModels .modelArrow:hover",
        ".showcase .modelFrameInner:is(:hover, :focus-visible) .modelArrow,\n"
        ".compactModels .modelFrameInner:is(:hover, :focus-visible) .modelArrow",
    )

    css = replace_once(
        css,
        "        gap: .8rem;\n        margin-top: 1rem;",
        "        gap: .8rem;\n        margin-top: clamp(1.75rem, 2.5vw, 2.75rem);",
    )
    css = replace_once(css, "        gap: .75rem;\n        margin-top: .65rem;", "        gap: .75rem;")
    css = replace_once(
        css,
        "    .railControls {\n        align-items: center;\n        margin-top: .4rem;",
        "    .railControls {\n        align-items: center;\n"
        "        margin-top: clamp(1.25rem, 3vw, 2rem);",
    )

except (OSError, ValueError) as error:
    raise SystemExit(f"Could not update the home model cards. {error}") from None

for path, content in ((showcase, wide), (client, compact), (stylesheet, css)):
    path.write_text(content, encoding="utf-8")
    print(f"Updated {path}")
