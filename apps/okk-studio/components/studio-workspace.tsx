"use client";
import { useMemo, useState } from "react";
import DOMPurify from "isomorphic-dompurify";
import { marked } from "marked";
import { ShellTerminal } from "@/components/shell-terminal";
type Props = {
  metadata: { title: string; description: string; eyebrow: string };
  initialMarkdown: string;
};
marked.setOptions({ gfm: true, breaks: false });
export function StudioWorkspace({ metadata, initialMarkdown }: Props) {
  const [markdown, setMarkdown] = useState(initialMarkdown);
  const [mobileTab, setMobileTab] = useState<"write" | "preview">("write");
  const html = useMemo(
    () => DOMPurify.sanitize(marked.parse(markdown) as string, { USE_PROFILES: { html: true } }),
    [markdown],
  );
  function insert(before: string, after = "") {
    const area = document.querySelector<HTMLTextAreaElement>("#markdown-input");
    if (!area) return;
    const start = area.selectionStart;
    const end = area.selectionEnd;
    const selected = markdown.slice(start, end) || "text";
    setMarkdown(markdown.slice(0, start) + before + selected + after + markdown.slice(end));
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }
  function download() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "okk-document.md";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="OKK Studio home"><span className="brand-mark">O</span><span>OKK STUDIO</span></a>
        <div className="topbar-meta"><span className="status-dot" /> JUST-BASH RUNTIME <span className="topbar-divider">/</span> LOCAL WORKSPACE</div>
        <button className="export-button" type="button" onClick={download}>↓ <span>Export .md</span></button>
      </header>
      <section className="intro" id="top">
        <p className="eyebrow">{metadata.eyebrow}</p>
        <h1>{metadata.title}</h1>
        <p className="description">{metadata.description}</p>
      </section>
      <section className="terminal-section">
        <div className="section-heading"><span>01 / BROWSER TERMINAL</span><span>JUST-BASH · VIRTUAL FS</span></div>
        <ShellTerminal />
      </section>
      <section className="editor-section">
        <div className="section-heading"><span>02 / MARKDOWN WORKSPACE</span><span>LIVE PREVIEW · EXPORT</span></div>
        <div className="workspace" aria-label="Markdown editor and preview">
          <div className="workspace-toolbar">
            <div className="pane-labels"><span>01 / SOURCE</span><span>02 / RENDERED OUTPUT</span></div>
            <div className="mobile-tabs">
              <button type="button" className={mobileTab === "write" ? "active" : ""} aria-pressed={mobileTab === "write"} onClick={() => setMobileTab("write")}>Write</button>
              <button type="button" className={mobileTab === "preview" ? "active" : ""} aria-pressed={mobileTab === "preview"} onClick={() => setMobileTab("preview")}>Preview</button>
            </div>
            <div className="format-tools">
              <button type="button" onClick={() => insert("**", "**")} aria-label="Bold">B</button>
              <button type="button" onClick={() => insert("*", "*")} aria-label="Italic"><i>I</i></button>
              <button type="button" onClick={() => insert("\n## ")} aria-label="Heading">H</button>
              <button type="button" onClick={() => insert("\n- ")} aria-label="List">≡</button>
              <button type="button" onClick={() => insert("\n~~~\n", "\n~~~")} aria-label="Code block">&lt;/&gt;</button>
            </div>
          </div>
          <div className="panes">
            <div className={"editor-pane " + (mobileTab === "preview" ? "mobile-hidden" : "")}>
              <div className="pane-heading"><span>README.md</span><span>UTF-8 · MARKDOWN</span></div>
              <textarea id="markdown-input" spellCheck={false} value={markdown}
                onChange={(event) => setMarkdown(event.target.value)} aria-label="Markdown source" />
              <div className="pane-footer"><span>{markdown.length} CHARACTERS</span><span>{markdown.split(/\s+/).filter(Boolean).length} WORDS</span></div>
            </div>
            <div className={"preview-pane " + (mobileTab === "write" ? "mobile-hidden" : "")}>
              <div className="pane-heading"><span>PREVIEW</span><span><span className="status-dot" /> LIVE</span></div>
              <article className="markdown-output" dangerouslySetInnerHTML={{ __html: html }} />
              <div className="pane-footer"><span>LIVE RENDER</span><span>HTML SANITIZED</span></div>
            </div>
          </div>
        </div>
      </section>
      <footer className="site-footer"><span>OKK STUDIO / BASH-TOOL MONOREPO</span><span>LOCAL SHELL · MARKDOWN · AI SDK INTEGRATION</span></footer>
    </main>
  );
}
