from pathlib import Path

path = Path("src/components/journey/JourneySection.module.css")
selector = ".badge strong {\n"
fade = """  padding: 0.45rem 0.9rem;
  border-radius: 0.625rem;
  background: linear-gradient(
    90deg,
    rgb(249 22 22 / 28%),
    rgb(249 22 22 / 11%) 68%,
    rgb(249 22 22 / 0%)
  );
"""

css = path.read_text(encoding="utf-8")
if selector + fade not in css:
    if css.count(selector) != 1:
        raise SystemExit("Could not locate the Journey year badge.")
    css = css.replace(selector, selector + fade, 1)
    path.write_text(css, encoding="utf-8")
    print(f"Updated {path}")
