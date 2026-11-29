from pathlib import Path

folder = Path("src/components/blog")
component = folder / "BlogPageClient.tsx"
stylesheet = folder / "BlogPage.module.css"

banner = '''      <section className={styles.bottomCtaWrapper} aria-labelledby="blog-consultation-heading">
        <NavyCtaCard
          titleId="blog-consultation-heading"
          eyebrow="Have Questions About Home Construction?"
          title="Experience Monolithic Living Firsthand"
          description="Book a guided private site tour at our Birtamode or Birgunj township developments, or speak directly with our structural engineering advisors."
          primary={{ label: "Schedule a Site Visit", href: "/contact/site" }}
        />
      </section>
'''

spacing = '''.bottomCtaWrapper {
  padding-inline: clamp(1.75rem, 4vw, 4.5rem);
  padding-block-end: clamp(3.5rem, 6vw, 5.5rem);
}

@media (max-width: 768px) {
  .bottomCtaWrapper {
    padding-inline: clamp(1.25rem, 5.5vw, 2.25rem);
    padding-block-end: clamp(2.5rem, 7vw, 4.5rem);
  }
}

'''

try:
    source = component.read_text(encoding="utf-8")
    css = stylesheet.read_text(encoding="utf-8")

    if 'titleId="blog-consultation-heading"' in source and spacing in css:
        print("The blog CTA already uses the brochure card layout.")
        raise SystemExit(0)

    old_import = 'import { ActionButton } from "@/components/buttons";'
    if source.count(old_import) != 1:
        raise ValueError("Could not locate the blog CTA button import.")

    source = source.replace(
        old_import, 'import { NavyCtaCard } from "@/components/common/NavyCtaCard";', 1
    )

    start = source.index("      {/* Bottom Advisory Banner")
    end = source.index("\n    </div>", start)
    source = source[:start] + banner.rstrip("\n") + source[end:]

    start = css.rindex("/*", 0, css.index(".bottomCtaWrapper {"))
    end = css.rindex("/*", start, css.index("Responsive Breakpoints", start))
    css = css[:start] + spacing + css[end:]

except (OSError, ValueError) as error:
    raise SystemExit(f"Could not update the blog CTA. {error}") from None

for path, content in ((component, source), (stylesheet, css)):
    path.write_text(content, encoding="utf-8")
    print(f"Updated {path}")
