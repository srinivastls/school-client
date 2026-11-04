"""Render the generated Markdown codebase documentation as a print-ready PDF."""

from __future__ import annotations

import argparse
import html
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

import markdown


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = ROOT / "docs" / "ARCHITECTURE.md"
DEFAULT_OUTPUT = ROOT / "docs" / "SHIKSHAVEGA-CODEBASE-DOCUMENTATION.pdf"


def find_chrome() -> Path:
    candidates = [
        os.environ.get("CHROME_PATH"),
        shutil.which("chrome"),
        shutil.which("msedge"),
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]
    for candidate in candidates:
        if candidate and Path(candidate).exists():
            return Path(candidate)
    raise RuntimeError("Chrome or Chromium was not found. Set CHROME_PATH to its executable.")


def render_html(source: Path) -> str:
    markdown_text = source.read_text(encoding="utf-8")
    body = markdown.markdown(
        markdown_text,
        extensions=["tables", "fenced_code", "toc", "attr_list"],
        output_format="html5",
    )
    title = "ShikshaVega Codebase Documentation"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{html.escape(title)}</title>
<style>
  @page {{
    size: A4;
    margin: 18mm 15mm 19mm;
    @bottom-center {{
      content: "ShikshaVega Codebase Documentation  |  Page " counter(page);
      font: 9px Arial, sans-serif;
      color: #64748b;
    }}
  }}
  :root {{
    color: #172033;
    font-family: Arial, Helvetica, sans-serif;
  }}
  body {{ font-size: 10px; line-height: 1.48; }}
  h1 {{
    color: #123b69;
    font-size: 25px;
    margin: 0 0 8px;
    page-break-before: always;
  }}
  body > h1:first-child {{ page-break-before: avoid; }}
  h2 {{
    color: #145da0;
    font-size: 17px;
    border-bottom: 1px solid #b9c9d8;
    padding-bottom: 4px;
    margin-top: 20px;
    page-break-after: avoid;
  }}
  h3 {{
    color: #1d4e89;
    font-size: 12px;
    margin-top: 14px;
    page-break-after: avoid;
  }}
  h4 {{ color: #334e68; page-break-after: avoid; }}
  p {{ margin: 5px 0 8px; }}
  blockquote {{
    border-left: 4px solid #4d9de0;
    background: #eef6fc;
    margin: 8px 0;
    padding: 6px 10px;
    color: #334e68;
  }}
  code {{
    background: #f1f5f9;
    border-radius: 2px;
    padding: 1px 3px;
    font: 9px Consolas, "Courier New", monospace;
    overflow-wrap: anywhere;
  }}
  pre {{
    background: #f1f5f9;
    border: 1px solid #d6e0ea;
    padding: 8px;
    white-space: pre-wrap;
    page-break-inside: avoid;
  }}
  pre code {{ background: transparent; padding: 0; }}
  table {{
    border-collapse: collapse;
    width: 100%;
    margin: 8px 0 12px;
    font-size: 8.5px;
    page-break-inside: auto;
  }}
  thead {{ display: table-header-group; }}
  tr {{ page-break-inside: avoid; }}
  th {{
    background: #145da0;
    color: white;
    font-weight: bold;
    text-align: left;
  }}
  th, td {{ border: 1px solid #cbd5e1; padding: 4px 5px; vertical-align: top; }}
  tr:nth-child(even) td {{ background: #f8fafc; }}
  ul, ol {{ margin-top: 4px; padding-left: 20px; }}
  li {{ margin: 2px 0; }}
  a {{ color: #145da0; text-decoration: none; }}
  .toc {{
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    padding: 12px 16px;
    page-break-after: always;
  }}
  .toc h2 {{ margin-top: 0; }}
  .toc ul {{ columns: 2; column-gap: 28px; }}
  .toc li {{ break-inside: avoid; }}
  .cover {{
    min-height: 235mm;
    display: flex;
    flex-direction: column;
    justify-content: center;
    page-break-after: always;
  }}
  .cover h1 {{ page-break-before: avoid; font-size: 31px; border: 0; }}
  .cover .subtitle {{ color: #526579; font-size: 15px; }}
  .cover .meta {{ margin-top: 28px; color: #64748b; }}
  .small {{ color: #64748b; font-size: 9px; }}
  img {{ max-width: 100%; }}
</style>
</head>
<body>
<section class="cover">
  <h1>{html.escape(title)}</h1>
  <p class="subtitle">Detailed architecture, feature, API, navigation, state, and source-reference guide</p>
  <p class="meta">Generated from the current ShikshaVega source tree.<br>
  Source: <code>docs/ARCHITECTURE.md</code><br>
  Repository: <code>srinivastls/school-client</code></p>
</section>
{body}
</body>
</html>"""


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()

    source = args.source.resolve()
    output = args.output.resolve()
    if not source.exists():
        raise FileNotFoundError(f"Documentation source was not found: {source}")

    output.parent.mkdir(parents=True, exist_ok=True)
    chrome = find_chrome()
    with tempfile.TemporaryDirectory(prefix="shikshavega-docs-") as directory:
        html_path = Path(directory) / "documentation.html"
        profile_path = Path(directory) / "chrome-profile"
        html_path.write_text(render_html(source), encoding="utf-8")
        subprocess.run(
            [
                str(chrome),
                "--headless",
                "--disable-gpu",
                "--no-sandbox",
                "--no-pdf-header-footer",
                f"--user-data-dir={profile_path}",
                f"--print-to-pdf={output}",
                html_path.as_uri(),
            ],
            check=True,
        )

    print(f"Generated {output} ({output.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
