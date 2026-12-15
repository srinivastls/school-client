
import os
import difflib

folder1 = r"C:\school-client\android"
folder2 = r"C:\school-client\android copy"


import html

output_file = r"C:\school-client\folder_diff_report.html"

def get_files(folder):
    result = {}
    for root, _, filenames in os.walk(folder):
        for filename in filenames:
            path = os.path.join(root, filename)
            relative = os.path.relpath(path, folder)
            result[relative] = path
    return result

files1 = get_files(folder1)
files2 = get_files(folder2)

common = set(files1) & set(files2)
only1 = set(files1) - set(files2)
only2 = set(files2) - set(files1)

report = []
modified = 0

for relative in sorted(common):
    try:
        with open(files1[relative], encoding="utf-8") as f:
            old = f.readlines()

        with open(files2[relative], encoding="utf-8") as f:
            new = f.readlines()

        diff = list(difflib.unified_diff(
            old, new,
            fromfile="Folder1/" + relative,
            tofile="Folder2/" + relative
        ))

        if diff:
            modified += 1
            report.append(
                f"<h3>{html.escape(relative)}</h3>"
                f"<pre>{html.escape(''.join(diff))}</pre>"
            )

    except (UnicodeDecodeError, OSError) as e:
        report.append(
            f"<h3>{html.escape(relative)}</h3>"
            f"<p>Could not compare: {html.escape(str(e))}</p>"
        )

for name in sorted(only1):
    report.append(f"<h3>Only in Folder 1: {html.escape(name)}</h3>")

for name in sorted(only2):
    report.append(f"<h3>Only in Folder 2: {html.escape(name)}</h3>")

with open(output_file, "w", encoding="utf-8") as f:
    f.write("""
    <html>
    <head>
    <meta charset="utf-8">
    <title>Folder Comparison Report</title>
    <style>
    body { font-family: Arial; margin: 30px; }
    pre { background: #f4f4f4; padding: 15px;
          overflow-x: auto; white-space: pre-wrap; }
    h3 { color: #174a7e; border-bottom: 1px solid #ccc; }
    </style>
    </head>
    <body>
    <h1>Folder Content Difference Report</h1>
    """)
    f.write(f"<p>Modified files: {modified}</p>")
    f.write(f"<p>Only in Folder 1: {len(only1)}</p>")
    f.write(f"<p>Only in Folder 2: {len(only2)}</p>")
    f.write("".join(report))
    f.write("</body></html>")

print("Report generated:", output_file)
