from pathlib import Path

data = Path("src/data/about.ts")
stylesheet = Path("src/components/home/about/AboutSection.module.css")

labels = {
    "Homes completed": r"Homes\ncompleted",
    "Years Delivering Homes": r"Years of\nexperience",
    "Founded": r"Year\nfounded",
    "Countries": r"Countries\nserved",
}


def replace_once(text, old, new):
    if new in text:
        return text
    if text.count(old) != 1:
        raise ValueError(f"Expected one match for {old!r}")
    return text.replace(old, new, 1)


try:
    about = data.read_text(encoding="utf-8")
    css = stylesheet.read_text(encoding="utf-8")

    for old, new in labels.items():
        about = replace_once(about, f'label: "{old}",', f'label: "{new}",')

    selector = ".statLabel {\n"
    css = replace_once(css, selector, selector + "  white-space: pre-line;\n")

except (OSError, ValueError) as error:
    raise SystemExit(f"Could not update the home About stat labels. {error}") from None

for path, content in ((data, about), (stylesheet, css)):
    if content != path.read_text(encoding="utf-8"):
        path.write_text(content, encoding="utf-8")
        print(f"Updated {path}")
