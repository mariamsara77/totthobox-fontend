"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bold,
  Code,
  Code2,
  Eraser,
  Eye,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  PenSquare,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Table2,
  Underline,
  Undo2,
  Unlink,
} from "lucide-react";
import { sanitizeCommunityHtml, stripPostFormatting } from "@/lib/community";

interface RichTextEditorProps {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeightClass?: string;
}

const HTML_TAG_REGEX =
  /<\/?(?:p|h[1-6]|div|ul|ol|li|blockquote|pre|table|br|strong|b|em|i|u|s|a|hr|code)\b[^>]*>/i;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Converts basic Markdown into clean HTML when loading legacy Markdown posts
 * into the WYSIWYG editor.
 */
function markdownToBasicHtml(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (HTML_TAG_REGEX.test(trimmed)) return trimmed;

  const lines = trimmed.split(/\r?\n/);
  const htmlParts: string[] = [];
  let inUl = false;
  let inOl = false;
  let inCode = false;
  let codeBuffer: string[] = [];

  const closeLists = () => {
    if (inUl) {
      htmlParts.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      htmlParts.push("</ol>");
      inOl = false;
    }
  };

  const formatInline = (line: string) =>
    escapeHtml(line)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>');

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      closeLists();
      if (inCode) {
        htmlParts.push(
          `<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`,
        );
        codeBuffer = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeBuffer.push(line);
      continue;
    }

    const t = line.trim();
    if (!t) {
      closeLists();
      continue;
    }

    if (t.startsWith("### ")) {
      closeLists();
      htmlParts.push(`<h3>${formatInline(t.slice(4))}</h3>`);
    } else if (t.startsWith("## ") || t.startsWith("# ")) {
      closeLists();
      const content = t.startsWith("## ") ? t.slice(3) : t.slice(2);
      htmlParts.push(`<h2>${formatInline(content)}</h2>`);
    } else if (t.startsWith("> ")) {
      closeLists();
      htmlParts.push(`<blockquote>${formatInline(t.slice(2))}</blockquote>`);
    } else if (/^[-*]\s+/.test(t)) {
      if (inOl) {
        htmlParts.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        htmlParts.push("<ul>");
        inUl = true;
      }
      htmlParts.push(`<li>${formatInline(t.replace(/^[-*]\s+/, ""))}</li>`);
    } else if (/^\d+\.\s+/.test(t)) {
      if (inUl) {
        htmlParts.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        htmlParts.push("<ol>");
        inOl = true;
      }
      htmlParts.push(`<li>${formatInline(t.replace(/^\d+\.\s+/, ""))}</li>`);
    } else if (t === "---" || t === "***") {
      closeLists();
      htmlParts.push("<hr />");
    } else {
      closeLists();
      htmlParts.push(`<p>${formatInline(t)}</p>`);
    }
  }

  closeLists();
  if (inCode && codeBuffer.length > 0) {
    htmlParts.push(
      `<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`,
    );
  }

  return htmlParts.join("");
}

function cleanPastedHtml(html: string): string {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc
    .querySelectorAll("script, style, meta, link")
    .forEach((el) => el.remove());
  doc.querySelectorAll("*").forEach((el) => {
    el.removeAttribute("style");
    el.removeAttribute("class");
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.startsWith("on") || attr.name.startsWith("data-")) {
        el.removeAttribute(attr.name);
      }
    }
  });
  return sanitizeCommunityHtml(doc.body.innerHTML);
}

interface ActiveFormats {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikeThrough: boolean;
  ul: boolean;
  ol: boolean;
  block: string;
  link: boolean;
}

const DEFAULT_FORMATS: ActiveFormats = {
  bold: false,
  italic: false,
  underline: false,
  strikeThrough: false,
  ul: false,
  ol: false,
  block: "p",
  link: false,
};

export function RichTextEditor({
  id = "post-body",
  value,
  onChange,
  placeholder = "এখানে আপনার আর্টিকেল বা প্রশ্ন বিস্তারিত লিখুন...",
  minHeightClass = "min-h-72",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const lastEmittedRef = useRef<string>("");

  const [previewMode, setPreviewMode] = useState(false);
  const [formats, setFormats] = useState<ActiveFormats>(DEFAULT_FORMATS);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [isEmpty, setIsEmpty] = useState(() => !stripPostFormatting(value));

  // Sync external value changes (initial load, edit post fetch, switching back from preview)
  useEffect(() => {
    if (previewMode) return;
    const el = editorRef.current;
    if (!el) return;

    const normalized = markdownToBasicHtml(value);
    if (normalized !== lastEmittedRef.current && el.innerHTML !== normalized) {
      el.innerHTML = normalized;
      lastEmittedRef.current = normalized;
      setIsEmpty(!stripPostFormatting(normalized));
    }
  }, [value, previewMode]);

  const syncValueFromDom = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const rawHtml = el.innerHTML;
    const plain = stripPostFormatting(rawHtml);
    const nextValue = plain ? rawHtml : "";
    lastEmittedRef.current = nextValue;
    setIsEmpty(!plain);
    onChange(nextValue);
  }, [onChange]);

  const updateToolbarState = useCallback(() => {
    if (typeof document === "undefined") return;
    const el = editorRef.current;
    const selection = window.getSelection();
    if (!el || !selection || selection.rangeCount === 0) return;
    if (!el.contains(selection.anchorNode)) return;

    try {
      const blockTag = String(document.queryCommandValue("formatBlock") || "p")
        .toLowerCase()
        .replace(/[<>]/g, "");

      let isInsideLink = false;
      let node: Node | null = selection.anchorNode;
      while (node && node !== el) {
        if (node.nodeName === "A") {
          isInsideLink = true;
          break;
        }
        node = node.parentNode;
      }

      setFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strikeThrough: document.queryCommandState("strikeThrough"),
        ul: document.queryCommandState("insertUnorderedList"),
        ol: document.queryCommandState("insertOrderedList"),
        block: blockTag || "p",
        link: isInsideLink,
      });
    } catch {
      // Ignore queryCommandState errors on unsupported nodes
    }
  }, []);

  const saveSelection = useCallback(() => {
    const selection = window.getSelection();
    const el = editorRef.current;
    if (
      selection &&
      selection.rangeCount > 0 &&
      el?.contains(selection.anchorNode)
    ) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    }
  }, []);

  const restoreSelection = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const selection = window.getSelection();
    if (selection && savedRangeRef.current) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current);
    }
  }, []);

  const runCommand = useCallback(
    (command: string, commandValue?: string) => {
      const el = editorRef.current;
      if (!el) return;
      el.focus();
      document.execCommand(command, false, commandValue);
      syncValueFromDom();
      updateToolbarState();
    },
    [syncValueFromDom, updateToolbarState],
  );

  const toggleBlock = useCallback(
    (tag: "p" | "h2" | "h3" | "blockquote" | "pre") => {
      const el = editorRef.current;
      if (!el) return;
      el.focus();
      const current = formats.block;
      const target = current === tag && tag !== "p" ? "p" : tag;
      document.execCommand("formatBlock", false, `<${target}>`);
      syncValueFromDom();
      updateToolbarState();
    },
    [formats.block, syncValueFromDom, updateToolbarState],
  );

  const insertInlineCode = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const text = selection.toString();
    if (text) {
      document.execCommand(
        "insertHTML",
        false,
        `<code>${escapeHtml(text)}</code>&nbsp;`,
      );
    } else {
      document.execCommand("insertHTML", false, "<code>কোড</code>&nbsp;");
    }
    syncValueFromDom();
  }, [syncValueFromDom]);

  const insertTable = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const tableHtml = `
      <table>
        <thead>
          <tr><th>শিরোনাম ১</th><th>শিরোনাম ২</th><th>শিরোনাম ৩</th></tr>
        </thead>
        <tbody>
          <tr><td>তথ্য ১</td><td>তথ্য ২</td><td>তথ্য ৩</td></tr>
          <tr><td>তথ্য ৪</td><td>তথ্য ৫</td><td>তথ্য ৬</td></tr>
        </tbody>
      </table><p><br/></p>
    `;
    document.execCommand("insertHTML", false, tableHtml);
    syncValueFromDom();
  }, [syncValueFromDom]);

  const openLinkPopover = useCallback(() => {
    saveSelection();
    const selectedText = window.getSelection()?.toString() || "";
    setLinkText(selectedText);
    setLinkUrl("https://");
    setLinkOpen((prev) => !prev);
  }, [saveSelection]);

  const applyLink = useCallback(() => {
    const url = linkUrl.trim();
    if (!url || url === "https://") {
      setLinkOpen(false);
      return;
    }
    const safeUrl = /^(https?:\/\/|mailto:|\/)/i.test(url)
      ? url
      : `https://${url}`;

    restoreSelection();
    const selection = window.getSelection();
    const hasSelectedText = Boolean(selection && selection.toString().trim());
    if (hasSelectedText) {
      document.execCommand("createLink", false, safeUrl);
    } else {
      const label = escapeHtml(linkText.trim() || safeUrl);
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${label}</a>&nbsp;`,
      );
    }
    setLinkOpen(false);
    setLinkUrl("");
    setLinkText("");
    syncValueFromDom();
    updateToolbarState();
  }, [
    linkText,
    linkUrl,
    restoreSelection,
    syncValueFromDom,
    updateToolbarState,
  ]);

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLDivElement>) => {
      const html = e.clipboardData.getData("text/html");
      if (html) {
        e.preventDefault();
        const cleaned = cleanPastedHtml(html);
        document.execCommand("insertHTML", false, cleaned);
        syncValueFromDom();
      }
    },
    [syncValueFromDom],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Tab" && formats.block === "pre") {
        e.preventDefault();
        document.execCommand("insertText", false, "  ");
        syncValueFromDom();
      }
    },
    [formats.block, syncValueFromDom],
  );

  const stats = useMemo(() => {
    const plain = stripPostFormatting(value);
    const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
    const minutes = Math.max(1, Math.ceil(words / 180));
    return { words, chars: plain.length, minutes };
  }, [value]);

  const sanitizedPreview = useMemo(
    () => sanitizeCommunityHtml(markdownToBasicHtml(value)),
    [value],
  );

  const toolbarBtnClass = (active = false) =>
    `inline-flex size-8 items-center justify-center rounded-lg text-xs transition-colors ${
      active
        ? "bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold"
        : "text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-700/70 dark:hover:text-zinc-50"
    }`;

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 transition-colors focus-within:border-[var(--accent-primary)]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--surface-border)] bg-zinc-100/80 px-2.5 py-2 dark:bg-zinc-900">
        <div
          className={`flex flex-wrap items-center gap-0.5 ${
            previewMode ? "pointer-events-none opacity-40" : ""
          }`}
          role="toolbar"
          aria-label="টেক্সট ফরম্যাটিং টুলবার"
        >
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("undo")}
            title="পূর্বাবস্থায় ফিরুন (Undo)"
            aria-label="Undo"
            className={toolbarBtnClass()}
          >
            <Undo2 className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("redo")}
            title="পুনরায় করুন (Redo)"
            aria-label="Redo"
            className={toolbarBtnClass()}
          >
            <Redo2 className="size-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-zinc-300 dark:bg-zinc-700" />

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => toggleBlock("p")}
            title="সাধারণ অনুচ্ছেদ"
            aria-label="Paragraph"
            className={toolbarBtnClass(formats.block === "p")}
          >
            <Pilcrow className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => toggleBlock("h2")}
            title="বড় শিরোনাম (H2)"
            aria-label="Heading 2"
            className={toolbarBtnClass(formats.block === "h2")}
          >
            <Heading2 className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => toggleBlock("h3")}
            title="উপ-শিরোনাম (H3)"
            aria-label="Heading 3"
            className={toolbarBtnClass(formats.block === "h3")}
          >
            <Heading3 className="size-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-zinc-300 dark:bg-zinc-700" />

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("bold")}
            title="বোল্ড (Ctrl+B)"
            aria-label="Bold"
            className={toolbarBtnClass(formats.bold)}
          >
            <Bold className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("italic")}
            title="ইটালিক (Ctrl+I)"
            aria-label="Italic"
            className={toolbarBtnClass(formats.italic)}
          >
            <Italic className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("underline")}
            title="আন্ডারলাইন (Ctrl+U)"
            aria-label="Underline"
            className={toolbarBtnClass(formats.underline)}
          >
            <Underline className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("strikeThrough")}
            title="স্ট্রাইকথ্রু"
            aria-label="Strikethrough"
            className={toolbarBtnClass(formats.strikeThrough)}
          >
            <Strikethrough className="size-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-zinc-300 dark:bg-zinc-700" />

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("insertUnorderedList")}
            title="বুলেট তালিকা"
            aria-label="Bullet list"
            className={toolbarBtnClass(formats.ul)}
          >
            <List className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("insertOrderedList")}
            title="সংখ্যাযুক্ত তালিকা"
            aria-label="Numbered list"
            className={toolbarBtnClass(formats.ol)}
          >
            <ListOrdered className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => toggleBlock("blockquote")}
            title="উদ্ধৃতি (Quote)"
            aria-label="Blockquote"
            className={toolbarBtnClass(formats.block === "blockquote")}
          >
            <Quote className="size-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-zinc-300 dark:bg-zinc-700" />

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={insertInlineCode}
            title="ইনলাইন কোড"
            aria-label="Inline code"
            className={toolbarBtnClass()}
          >
            <Code className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => toggleBlock("pre")}
            title="কোড ব্লক"
            aria-label="Code block"
            className={toolbarBtnClass(formats.block === "pre")}
          >
            <Code2 className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={openLinkPopover}
            title="লিংক যোগ করুন"
            aria-label="Insert link"
            className={toolbarBtnClass(formats.link || linkOpen)}
          >
            <Link2 className="size-4" />
          </button>
          {formats.link && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand("unlink")}
              title="লিংক সরান"
              aria-label="Remove link"
              className={toolbarBtnClass()}
            >
              <Unlink className="size-4" />
            </button>
          )}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={insertTable}
            title="টেবিল যোগ করুন"
            aria-label="Insert table"
            className={toolbarBtnClass()}
          >
            <Table2 className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("insertHorizontalRule")}
            title="বিভাজক রেখা"
            aria-label="Horizontal rule"
            className={toolbarBtnClass()}
          >
            <Minus className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("removeFormat")}
            title="ফরম্যাটিং পরিষ্কার করুন"
            aria-label="Clear formatting"
            className={toolbarBtnClass()}
          >
            <Eraser className="size-4" />
          </button>
        </div>

        {/* Write / Preview Switcher */}
        <div className="inline-flex shrink-0 rounded-lg bg-zinc-200/80 p-0.5 text-xs dark:bg-zinc-800">
          <button
            type="button"
            onClick={() => setPreviewMode(false)}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
              !previewMode
                ? "bg-[var(--surface-card)] text-zinc-900 shadow-xs dark:text-zinc-100"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            <PenSquare className="size-3.5" aria-hidden="true" />
            লিখুন
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
              previewMode
                ? "bg-[var(--surface-card)] text-zinc-900 shadow-xs dark:text-zinc-100"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
            }`}
          >
            <Eye className="size-3.5" aria-hidden="true" />
            প্রিভিউ
          </button>
        </div>
      </div>

      {/* Inline Link Insertion Bar */}
      {linkOpen && !previewMode && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--surface-border)] bg-[var(--accent-soft)]/40 px-3 py-2">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className="min-h-9 min-w-44 flex-1 rounded-lg border border-[var(--surface-border)] bg-[var(--surface-card)] px-3 text-xs text-zinc-900 focus:outline-none dark:text-zinc-100"
          />
          <input
            type="text"
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
            placeholder="লিংকের টেক্সট (ঐচ্ছিক)"
            className="min-h-9 min-w-36 flex-1 rounded-lg border border-[var(--surface-border)] bg-[var(--surface-card)] px-3 text-xs text-zinc-900 focus:outline-none dark:text-zinc-100"
          />
          <button
            type="button"
            onClick={applyLink}
            className="inline-flex min-h-9 items-center rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
          >
            যোগ করুন
          </button>
          <button
            type="button"
            onClick={() => setLinkOpen(false)}
            className="inline-flex min-h-9 items-center rounded-lg px-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            বাতিল
          </button>
        </div>
      )}

      {/* Editor Canvas / Preview */}
      {previewMode ? (
        <div className={`${minHeightClass} p-4 sm:p-5`}>
          {sanitizedPreview ? (
            <div
              className="prose max-w-none space-y-3 text-base leading-8 text-zinc-800 dark:prose-invert dark:text-zinc-200 [&_a]:text-[var(--accent-ink)] [&_a]:underline [&_blockquote]:my-4 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--accent-primary)] [&_blockquote]:bg-[var(--accent-soft)] [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_code]:rounded-md [&_code]:bg-zinc-200/70 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-lg [&_h3]:font-semibold [&_hr]:my-5 [&_hr]:border-zinc-200 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-zinc-900 [&_pre]:p-4 [&_pre]:text-xs [&_pre]:text-zinc-100 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-zinc-200 [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_th]:border [&_th]:border-zinc-200 [&_th]:bg-zinc-100 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-sm [&_th]:font-semibold [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 dark:[&_code]:bg-zinc-800 dark:[&_hr]:border-zinc-700 dark:[&_td]:border-zinc-700 dark:[&_th]:border-zinc-700 dark:[&_th]:bg-zinc-800"
              dangerouslySetInnerHTML={{ __html: sanitizedPreview }}
            />
          ) : (
            <p className="text-sm text-zinc-400">
              প্রিভিউ দেখার জন্য সম্পাদক অংশে কিছু লিখুন...
            </p>
          )}
        </div>
      ) : (
        <div className="relative">
          {isEmpty && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 left-4 right-4 text-sm text-zinc-400 sm:top-5 sm:left-5"
            >
              {placeholder}
            </div>
          )}
          <div
            ref={editorRef}
            id={id}
            role="textbox"
            aria-multiline="true"
            aria-label="পোস্টের বিস্তারিত বিবরণ"
            contentEditable
            suppressContentEditableWarning
            onInput={syncValueFromDom}
            onBlur={() => {
              saveSelection();
              syncValueFromDom();
            }}
            onKeyUp={updateToolbarState}
            onMouseUp={updateToolbarState}
            onPaste={handlePaste}
            onKeyDown={handleKeyDown}
            className={`${minHeightClass} max-h-screen overflow-y-auto p-4 text-base leading-8 text-zinc-900 focus:outline-none sm:p-5 dark:text-zinc-100 [&_a]:text-[var(--accent-ink)] [&_a]:underline [&_blockquote]:my-3 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--accent-primary)] [&_blockquote]:bg-[var(--accent-soft)] [&_blockquote]:px-4 [&_blockquote]:py-2 [&_code]:rounded-md [&_code]:bg-zinc-200/70 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_h3]:text-lg [&_h3]:font-semibold [&_hr]:my-4 [&_hr]:border-zinc-200 [&_ol]:my-2.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-zinc-900 [&_pre]:p-3.5 [&_pre]:text-xs [&_pre]:text-zinc-100 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-zinc-300 [&_td]:px-3 [&_td]:py-1.5 [&_td]:text-sm [&_th]:border [&_th]:border-zinc-300 [&_th]:bg-zinc-100 [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_th]:text-sm [&_th]:font-semibold [&_ul]:my-2.5 [&_ul]:list-disc [&_ul]:pl-6 dark:[&_code]:bg-zinc-800 dark:[&_hr]:border-zinc-700 dark:[&_td]:border-zinc-700 dark:[&_th]:border-zinc-700 dark:[&_th]:bg-zinc-800`}
          />
        </div>
      )}

      {/* Footer stats bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--surface-border)] bg-zinc-100/50 px-3.5 py-2 text-xs text-zinc-500 dark:bg-zinc-900/80 dark:text-zinc-400">
        <span>সমৃদ্ধ টেক্সট সম্পাদক (WYSIWYG)</span>
        <span className="tabular-nums">
          {stats.words} শব্দ · {stats.chars} অক্ষর · ~{stats.minutes} মিনিট পাঠ
        </span>
      </div>
    </div>
  );
}
