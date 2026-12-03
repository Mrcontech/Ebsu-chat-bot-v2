"""Open the report in headless LibreOffice, update the table of contents and the lists of tables
and figures, then either export a PDF or print the entries with their page numbers as JSON.

    python3 docs/report-src/topdf.py docs/project-report.docx out.pdf
    python3 docs/report-src/topdf.py docs/project-report.docx --entries

Needs LibreOffice and its Python bridge (the "uno" module). build.cjs uses --entries to fill in
the lists, so they show even in programs that do not update fields.
"""
import json
import os
import subprocess
import sys
import tempfile
import time

import uno
from com.sun.star.beans import PropertyValue

ALIASES = ["Table of Content", "List of Tables", "List of Figures"]


def prop(name, value):
    p = PropertyValue()
    p.Name = name
    p.Value = value
    return p


def connect(port):
    local = uno.getComponentContext()
    resolver = local.ServiceManager.createInstanceWithContext("com.sun.star.bridge.UnoUrlResolver", local)
    for _ in range(120):
        try:
            return resolver.resolve("uno:socket,host=127.0.0.1,port=%d;urp;StarOffice.ComponentContext" % port)
        except Exception:
            time.sleep(0.5)
    raise RuntimeError("LibreOffice did not start")


def entries_of(doc, index):
    text = doc.getText()
    cursor = text.createTextCursorByRange(index.getAnchor())
    found = []
    paragraphs = cursor.createEnumeration()
    while paragraphs.hasMoreElements():
        p = paragraphs.nextElement()
        if not p.supportsService("com.sun.star.text.Paragraph"):
            continue
        s = p.getString()
        if "\t" not in s:
            continue
        label, page = s.rsplit("\t", 1)
        style = p.ParaStyleName or ""
        digits = "".join(ch for ch in style if ch.isdigit())
        found.append({"text": label.strip(), "page": page.strip(), "level": int(digits) if digits else 1})
    return found


def main(src, out=None):
    src = os.path.abspath(src)
    port = 2002 + (os.getpid() % 500)
    profile = tempfile.mkdtemp(prefix="lo-profile-")
    proc = subprocess.Popen(
        ["soffice", "--headless", "--invisible", "--nologo", "--norestore",
         "-env:UserInstallation=file://" + profile,
         "--accept=socket,host=127.0.0.1,port=%d;urp;" % port],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    desktop = None
    doc = None
    try:
        ctx = connect(port)
        desktop = ctx.ServiceManager.createInstanceWithContext("com.sun.star.frame.Desktop", ctx)
        doc = desktop.loadComponentFromURL(uno.systemPathToFileUrl(src), "_blank", 0, (prop("Hidden", True),))
        indexes = doc.getDocumentIndexes()
        # The contents field is TOC \o "2-3" \f: section headings of levels 2 and 3 plus the TC entries
        # that give each chapter its one-line title. LibreOffice cannot start an outline range at level 2,
        # so it would list every chapter twice. Build it from the two heading styles and the TC entries.
        toc = indexes.getByIndex(0)
        toc.CreateFromOutline = False
        toc.CreateFromMarks = True
        toc.CreateFromLevelParagraphStyles = True
        styles = toc.LevelParagraphStyles
        for level in range(styles.getCount()):
            names = {1: ("Heading 2",), 2: ("Heading 3",)}.get(level, ())
            uno.invoke(styles, "replaceByIndex", (level, uno.Any("[]string", names)))
        # LibreOffice (checked with 24.2) copies a TC field's \l value, which counts from 1, into the
        # mark's Level property, which counts from 0, so "\l 1" would come out one level down.
        for mark in toc.DocumentIndexMarks:
            mark.Level = max(0, mark.Level - 1)
        for _ in range(3):
            for i in range(indexes.getCount()):
                indexes.getByIndex(i).update()
            doc.refresh()
        pages = doc.getCurrentController().getPropertyValue("PageCount")
        if out == "--entries":
            result = {}
            for i in range(min(indexes.getCount(), len(ALIASES))):
                result[ALIASES[i]] = entries_of(doc, indexes.getByIndex(i))
            print(json.dumps(result))
        else:
            out = os.path.abspath(out or os.path.splitext(src)[0] + ".pdf")
            doc.storeToURL(uno.systemPathToFileUrl(out), (prop("FilterName", "writer_pdf_Export"),))
            print("pages", pages, "->", out)
    finally:
        try:
            if doc is not None:
                doc.close(True)
        except Exception:
            pass
        try:
            if desktop is not None:
                desktop.terminate()
        except Exception:
            pass
        time.sleep(1)
        proc.kill()


if __name__ == "__main__":
    main(*sys.argv[1:])
