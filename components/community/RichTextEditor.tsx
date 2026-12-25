"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Code,
  Code2,
  Eraser,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  ImagePlus,
  Images,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Maximize2,
  Minimize2,
  Minus,
  Palette,
  PenSquare,
  Pilcrow,
  Quote,
  Redo2,
  RefreshCw,
  Strikethrough,
  Subscript,
  Superscript,
  Table2,
  Trash2,
  Underline,
  Undo2,
  Unlink,
  X,
} from "lucide-react";
import { sanitizeCommunityHtml, stripPostFormatting } from "@/lib/community";
import {
  EditorImageApiError,
  fetchEditorMediaLibrary,
  renameEditorImage,
  updateEditorImageMetadata,
  uploadEditorImage,
  type EditorMediaItem,
  type EditorOwnerType,
} from "@/lib/editor-images";

interface RichTextEditorProps {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeightClass?: string;
  previewTitle?: string;
  enableImageUpload?: boolean;
  ownerType?: EditorOwnerType;
  ownerId?: number | null;
  postTitle?: string;
  onEnsureOwnerId?: () => Promise<number | null>;
}

const HTML_TAG_REGEX =
  /<\/?(?:p|h[1-6]|div|ul|ol|li|blockquote|pre|table|br|strong|b|em|i|u|s|sub|sup|span|a|hr|code|img|figure|figcaption)\b[^>]*>/i;

const SAFE_STYLE_PROPS = new Set([
  "text-align",
  "color",
  "background-color",
  "font-size",
  "width",
  "max-width",
  "height",
  "border-radius",
  "margin-left",
  "margin-right",
  "display",
]);

const TEXT_COLOR_PRESETS = [
  { label: "ডিফল্ট", value: "" },
  { label: "লাল", value: "#dc2626" },
  { label: "নীল", value: "#2563eb" },
  { label: "সবুজ", value: "#16a34a" },
  { label: "কমলা", value: "#d97706" },
  { label: "বেগুনি", value: "#7c3aed" },
];

const HIGHLIGHT_PRESETS = [
  { label: "ডিফল্ট", value: "transparent" },
  { label: "হলুদ", value: "#fef08a" },
  { label: "সবুজ", value: "#bbf7d0" },
  { label: "আকাশি", value: "#bae6fd" },
  { label: "গোলাপি", value: "#fbcfe8" },
];

const FONT_SIZE_OPTIONS = [
  { label: "সাইজ", value: "" },
  { label: "ছোট (14px)", value: "0.875rem" },
  { label: "সাধারণ (16px)", value: "1rem" },
  { label: "মাঝারি (18px)", value: "1.125rem" },
  { label: "বড় (20px)", value: "1.25rem" },
  { label: "অতিরিক্ত বড় (24px)", value: "1.5rem" },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function extractFilenameFromUrl(url: string): string {
  const clean = url.split("?")[0].split("#")[0];
  return clean.split("/").pop() || "";
}

function normalizeUrlForMatch(url: string): string {
  return url.split("?")[0].split("#")[0].replace(/^https?:\/\/[^/]+/i, "");
}

function sanitizeInlineStyle(rawStyle: string): string {
  if (!rawStyle) return "";
  const kept: string[] = [];
  for (const decl of rawStyle.split(";")) {
    const colonIdx = decl.indexOf(":");
    if (colonIdx === -1) continue;
    const prop = decl.slice(0, colonIdx).trim().toLowerCase();
    const val = decl.slice(colonIdx + 1).trim();
    if (!SAFE_STYLE_PROPS.has(prop) || !val) continue;
    if (/url\s*\(|expression\s*\(|javascript:/i.test(val)) continue;
    kept.push(`${prop}: ${val}`);
  }
  return kept.join("; ");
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
    } else if (t.startsWith("## ")) {
      closeLists();
      htmlParts.push(`<h2>${formatInline(t.slice(3))}</h2>`);
    } else if (t.startsWith("# ")) {
      closeLists();
      htmlParts.push(`<h1>${formatInline(t.slice(2))}</h1>`);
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

const PRESERVED_DATA_ATTRS = new Set([
  "data-media-id",
  "data-file-name",
  "data-editor-path",
]);

function cleanPastedHtml(html: string): string {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc
    .querySelectorAll("script, style, meta, link")
    .forEach((el) => el.remove());
  doc.querySelectorAll("*").forEach((el) => {
    el.removeAttribute("class");
    const rawStyle = el.getAttribute("style");
    if (rawStyle) {
      const safeStyle = sanitizeInlineStyle(rawStyle);
      if (safeStyle) {
        el.setAttribute("style", safeStyle);
      } else {
        el.removeAttribute("style");
      }
    }
    for (const attr of Array.from(el.attributes)) {
      if (
        attr.name.startsWith("on") ||
        (attr.name.startsWith("data-") && !PRESERVED_DATA_ATTRS.has(attr.name))
      ) {
        el.removeAttribute(attr.name);
      }
    }
  });
  return sanitizeCommunityHtml(doc.body.innerHTML);
}

type TextAlignType = "left" | "center" | "right" | "justify";

interface ActiveFormats {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikeThrough: boolean;
  superscript: boolean;
  subscript: boolean;
  ul: boolean;
  ol: boolean;
  block: string;
  align: TextAlignType;
  link: boolean;
}

const DEFAULT_FORMATS: ActiveFormats = {
  bold: false,
  italic: false,
  underline: false,
  strikeThrough: false,
  superscript: false,
  subscript: false,
  ul: false,
  ol: false,
  block: "p",
  align: "left",
  link: false,
};

interface SelectedImageState {
  mediaId: number | null;
  src: string;
  titleInput: string;
  altInput: string;
  fileNameInput: string;
  captionInput: string;
  widthPercent: string;
  align: "left" | "center" | "right";
  borderRadius: string;
}

export function RichTextEditor({
  id = "post-body",
  value,
  onChange,
  placeholder = "এখানে আপনার আর্টিকেল বা প্রশ্ন বিস্তারিত লিখুন...",
  minHeightClass = "min-h-72",
  previewTitle,
  enableImageUpload = true,
  ownerType = "community_post",
  ownerId = null,
  postTitle = "",
  onEnsureOwnerId,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const lastEmittedRef = useRef<string>("");
  const selectedImgRef = useRef<HTMLImageElement | null>(null);

  const [previewMode, setPreviewMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [formats, setFormats] = useState<ActiveFormats>(DEFAULT_FORMATS);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [colorOpen, setColorOpen] = useState(false);
  const [highlightOpen, setHighlightOpen] = useState(false);
  const [isEmpty, setIsEmpty] = useState(
    () => !stripPostFormatting(value) && !/<img\b/i.test(value),
  );

  // Media Library & Image SEO Panel state
  const [uploadingImage, setUploadingImage] = useState(false);
  const [draggingFiles, setDraggingFiles] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [mediaLibrary, setMediaLibrary] = useState<EditorMediaItem[]>([]);

  const [selectedImage, setSelectedImage] = useState<SelectedImageState | null>(
    null,
  );
  const [savingMetadata, setSavingMetadata] = useState(false);
  const [metadataFeedback, setMetadataFeedback] = useState<string | null>(null);
  const [renamingImage, setRenamingImage] = useState(false);
  const [renameFeedback, setRenameFeedback] = useState<string | null>(null);

  const syncValueFromDom = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const rawHtml = el.innerHTML;
    const plain = stripPostFormatting(rawHtml);
    const hasImage = el.querySelector("img") !== null;
    const nextValue = plain || hasImage ? rawHtml : "";
    lastEmittedRef.current = nextValue;
    setIsEmpty(!plain && !hasImage);
    onChange(nextValue);
  }, [onChange]);

  // Apply latest backend metadata & URLs to matching images in the editor
  // Matches by data-media-id first, then falls back to URL/filename match
  const syncDomImagesWithLibrary = useCallback(
    (items: EditorMediaItem[]) => {
      const el = editorRef.current;
      if (!el || items.length === 0) return;

      const byId = new Map<number, EditorMediaItem>();
      const byUrlPath = new Map<string, EditorMediaItem>();
      const byFileName = new Map<string, EditorMediaItem>();

      for (const item of items) {
        if (item.media_id > 0) byId.set(item.media_id, item);
        if (item.url) byUrlPath.set(normalizeUrlForMatch(item.url), item);
        if (item.file_name) byFileName.set(item.file_name, item);
      }

      let changed = false;
      el.querySelectorAll("img").forEach((node) => {
        const img = node as HTMLImageElement;
        const idNum = Number(img.getAttribute("data-media-id") || 0);
        const src = img.getAttribute("src") || "";
        const srcPath = normalizeUrlForMatch(src);
        const srcFile = extractFilenameFromUrl(src);

        const match =
          (idNum > 0 ? byId.get(idNum) : undefined) ||
          (srcPath ? byUrlPath.get(srcPath) : undefined) ||
          (srcFile ? byFileName.get(srcFile) : undefined);

        if (!match) return;

        if (
          match.media_id > 0 &&
          img.getAttribute("data-media-id") !== String(match.media_id)
        ) {
          img.setAttribute("data-media-id", String(match.media_id));
          changed = true;
        }
        if (match.url && img.getAttribute("src") !== match.url) {
          img.setAttribute("src", match.url);
          changed = true;
        }
        if (img.getAttribute("title") !== match.title) {
          img.setAttribute("title", match.title);
          changed = true;
        }
        if (img.getAttribute("alt") !== match.alt) {
          img.setAttribute("alt", match.alt);
          changed = true;
        }
        if (
          match.file_name &&
          img.getAttribute("data-file-name") !== match.file_name
        ) {
          img.setAttribute("data-file-name", match.file_name);
          changed = true;
        }
      });

      if (changed) {
        syncValueFromDom();
      }
    },
    [syncValueFromDom],
  );

  // Sync external value changes (initial load, edit post fetch, switching back from preview)
  useEffect(() => {
    if (previewMode) return;
    const el = editorRef.current;
    if (!el) return;

    const normalized = markdownToBasicHtml(value);
    if (normalized !== lastEmittedRef.current && el.innerHTML !== normalized) {
      el.innerHTML = normalized;
      lastEmittedRef.current = normalized;
      setIsEmpty(!stripPostFormatting(normalized) && !/<img\b/i.test(normalized));
      if (mediaLibrary.length > 0) {
        syncDomImagesWithLibrary(mediaLibrary);
      }
    }
  }, [value, previewMode, mediaLibrary, syncDomImagesWithLibrary]);

  // Lock background page scroll + handle Escape in fullscreen mode
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFullscreen]);

  const loadMediaLibrary = useCallback(
    async (targetOwnerId: number, silent = false) => {
      setLibraryLoading(true);
      try {
        const items = await fetchEditorMediaLibrary({
          ownerType,
          ownerId: targetOwnerId,
        });
        setMediaLibrary(items);
        syncDomImagesWithLibrary(items);
      } catch (err) {
        if (!silent) {
          toast.error(
            err instanceof Error
              ? err.message
              : "মিডিয়া লাইব্রেরি লোড করা যায়নি।",
          );
        }
      } finally {
        setLibraryLoading(false);
      }
    },
    [ownerType, syncDomImagesWithLibrary],
  );

  // Automatically load media library for existing record so metadata stays in sync on reload
  useEffect(() => {
    if (!enableImageUpload || !ownerId || ownerId <= 0) {
      return;
    }
    void loadMediaLibrary(ownerId, true);
  }, [enableImageUpload, ownerId, loadMediaLibrary]);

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
      let blockAlign: TextAlignType = "left";
      let node: Node | null = selection.anchorNode;
      while (node && node !== el) {
        if (node.nodeName === "A") {
          isInsideLink = true;
        }
        if (node instanceof HTMLElement) {
          const ta = node.style.textAlign;
          if (
            ta === "left" ||
            ta === "center" ||
            ta === "right" ||
            ta === "justify"
          ) {
            blockAlign = ta;
          }
        }
        node = node.parentNode;
      }

      if (document.queryCommandState("justifyCenter")) blockAlign = "center";
      else if (document.queryCommandState("justifyRight")) blockAlign = "right";
      else if (document.queryCommandState("justifyFull")) blockAlign = "justify";
      else if (document.queryCommandState("justifyLeft")) blockAlign = "left";

      setFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strikeThrough: document.queryCommandState("strikeThrough"),
        superscript: document.queryCommandState("superscript"),
        subscript: document.queryCommandState("subscript"),
        ul: document.queryCommandState("insertUnorderedList"),
        ol: document.queryCommandState("insertOrderedList"),
        block: blockTag || "p",
        align: blockAlign,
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
    (command: string, commandValue?: string, useCss = false) => {
      const el = editorRef.current;
      if (!el) return;
      el.focus();
      try {
        document.execCommand("defaultParagraphSeparator", false, "p");
        if (useCss) {
          document.execCommand("styleWithCSS", false, "true");
        }
      } catch {
        // Ignore unsupported browser flags
      }
      document.execCommand(command, false, commandValue);
      syncValueFromDom();
      updateToolbarState();
    },
    [syncValueFromDom, updateToolbarState],
  );

  const applyTextAlignment = useCallback(
    (align: TextAlignType) => {
      const el = editorRef.current;
      if (!el) return;
      el.focus();
      try {
        document.execCommand("defaultParagraphSeparator", false, "p");
        document.execCommand("styleWithCSS", false, "true");
      } catch {
        // Ignore
      }

      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && el.contains(selection.anchorNode)) {
        let node: Node | null = selection.anchorNode;
        // If text is directly inside editor root without a block wrapper, wrap in <p>
        if (
          node &&
          (node === el ||
            (node.parentNode === el && node.nodeType === Node.TEXT_NODE))
        ) {
          document.execCommand("formatBlock", false, "<p>");
        }
        node = selection.anchorNode;
        while (node && node !== el) {
          if (
            node instanceof HTMLElement &&
            /^(P|H1|H2|H3|H4|H5|H6|DIV|BLOCKQUOTE|LI)$/.test(node.tagName)
          ) {
            node.style.textAlign = align;
            break;
          }
          node = node.parentNode;
        }
      }

      const cmd =
        align === "center"
          ? "justifyCenter"
          : align === "right"
            ? "justifyRight"
            : align === "justify"
              ? "justifyFull"
              : "justifyLeft";
      document.execCommand(cmd, false);

      syncValueFromDom();
      updateToolbarState();
    },
    [syncValueFromDom, updateToolbarState],
  );

  const applyFontSize = useCallback(
    (sizeCss: string) => {
      if (!sizeCss) return;
      restoreSelection();
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      const text = selection.toString();
      if (text) {
        document.execCommand(
          "insertHTML",
          false,
          `<span style="font-size: ${escapeHtml(sizeCss)};">${escapeHtml(text)}</span>`,
        );
        syncValueFromDom();
      } else {
        toast("ফন্ট সাইজ পরিবর্তন করতে আগে লেখা সিলেক্ট করুন।");
      }
    },
    [restoreSelection, syncValueFromDom],
  );

  const toggleBlock = useCallback(
    (tag: "p" | "h1" | "h2" | "h3" | "blockquote" | "pre") => {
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
    setColorOpen(false);
    setHighlightOpen(false);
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

  const insertMediaItemIntoEditor = useCallback(
    (item: EditorMediaItem) => {
      restoreSelection();
      const mediaAttr =
        item.media_id > 0 ? ` data-media-id="${item.media_id}"` : "";
      const fileAttr = item.file_name
        ? ` data-file-name="${escapeHtml(item.file_name)}"`
        : "";
      const titleAttr = item.title
        ? ` title="${escapeHtml(item.title)}"`
        : "";
      const altAttr = ` alt="${escapeHtml(item.alt || "")}"`;
      const sizeAttrs =
        item.width && item.height
          ? ` width="${item.width}" height="${item.height}"`
          : "";

      const figureHtml = `<figure><img src="${escapeHtml(item.url)}"${altAttr}${titleAttr}${mediaAttr}${fileAttr}${sizeAttrs} style="display: block; margin-left: auto; margin-right: auto;" /></figure><p><br/></p>`;
      document.execCommand("insertHTML", false, figureHtml);
      syncValueFromDom();
    },
    [restoreSelection, syncValueFromDom],
  );

  const resolveOwnerIdForAction = useCallback(async (): Promise<
    number | null
  > => {
    if (ownerId && ownerId > 0) {
      return ownerId;
    }
    if (onEnsureOwnerId) {
      return await onEnsureOwnerId();
    }
    toast.error(
      "ছবি আপলোড করার আগে অনুগ্রহ করে পোস্টটি খসড়া (Draft) হিসেবে সংরক্ষণ করুন।",
    );
    return null;
  }, [onEnsureOwnerId, ownerId]);

  const uploadAndInsertImages = useCallback(
    async (files: File[]) => {
      if (!enableImageUpload || files.length === 0) return;

      const imageFiles = files.filter((f) => f.type.startsWith("image/"));
      if (imageFiles.length === 0) {
        toast.error("অনুগ্রহ করে বৈধ ছবি (JPG, PNG, WebP) নির্বাচন করুন।");
        return;
      }

      const activeOwnerId = await resolveOwnerIdForAction();
      if (!activeOwnerId || activeOwnerId <= 0) {
        return;
      }

      setUploadingImage(true);
      try {
        const uploadedItems: EditorMediaItem[] = [];
        for (const file of imageFiles) {
          const uploaded = await uploadEditorImage({
            file,
            ownerType,
            ownerId: activeOwnerId,
            title: postTitle,
          });
          uploadedItems.push(uploaded);
          insertMediaItemIntoEditor(uploaded);
        }

        setMediaLibrary((prev) => {
          const map = new Map<number, EditorMediaItem>();
          for (const item of uploadedItems) {
            if (item.media_id > 0) map.set(item.media_id, item);
          }
          for (const existing of prev) {
            if (existing.media_id > 0 && !map.has(existing.media_id)) {
              map.set(existing.media_id, existing);
            }
          }
          return Array.from(map.values());
        });

        toast.success(
          imageFiles.length > 1
            ? `${imageFiles.length}টি ছবি SEO মেটাডাটাসহ যোগ হয়েছে।`
            : "ছবি SEO মেটাডাটাসহ সফলভাবে যোগ হয়েছে।",
        );
      } catch (err) {
        if (err instanceof EditorImageApiError && err.status === 409) {
          toast(err.message);
        } else {
          toast.error(
            err instanceof Error ? err.message : "ছবি আপলোড করা যায়নি।",
          );
        }
      } finally {
        setUploadingImage(false);
      }
    },
    [
      enableImageUpload,
      insertMediaItemIntoEditor,
      ownerType,
      postTitle,
      resolveOwnerIdForAction,
    ],
  );

  const handleEditorClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (target && target.tagName === "IMG") {
        const img = target as HTMLImageElement;
        selectedImgRef.current = img;

        const rawMediaId = Number(img.getAttribute("data-media-id") || 0);
        const src = img.getAttribute("src") || "";
        const srcPath = normalizeUrlForMatch(src);

        const libItem =
          (rawMediaId > 0
            ? mediaLibrary.find((item) => item.media_id === rawMediaId)
            : undefined) ||
          mediaLibrary.find(
            (item) => item.url && normalizeUrlForMatch(item.url) === srcPath,
          );

        const mediaId =
          rawMediaId > 0
            ? rawMediaId
            : libItem?.media_id && libItem.media_id > 0
              ? libItem.media_id
              : null;

        const resolvedTitle =
          libItem?.title || img.getAttribute("title") || "";
        const resolvedAlt = libItem?.alt || img.getAttribute("alt") || "";
        const resolvedFileName =
          libItem?.file_name ||
          img.getAttribute("data-file-name") ||
          extractFilenameFromUrl(src);

        const figure = img.closest("figure");
        const caption =
          figure?.querySelector("figcaption")?.textContent?.trim() || "";

        const wStyle = img.style.width || "";
        const widthPercent = ["25%", "50%", "75%", "100%"].includes(wStyle)
          ? wStyle
          : "";

        let align: "left" | "center" | "right" = "center";
        if (img.style.marginLeft === "0px" || img.style.marginLeft === "0") {
          align = "left";
        } else if (
          img.style.marginRight === "0px" ||
          img.style.marginRight === "0"
        ) {
          align = "right";
        }

        const borderRadius = img.style.borderRadius || "12px";

        setMetadataFeedback(null);
        setRenameFeedback(null);
        setSelectedImage({
          mediaId,
          src: libItem?.url || src,
          titleInput: resolvedTitle,
          altInput: resolvedAlt,
          fileNameInput: resolvedFileName,
          captionInput: caption,
          widthPercent,
          align,
          borderRadius,
        });
      } else {
        selectedImgRef.current = null;
        setSelectedImage(null);
      }
    },
    [mediaLibrary],
  );

  const updateSelectedImageStyle = useCallback(
    (patch: {
      widthPercent?: string;
      align?: "left" | "center" | "right";
      borderRadius?: string;
      captionInput?: string;
    }) => {
      const img = selectedImgRef.current;
      if (!img) return;

      if (patch.widthPercent !== undefined) {
        if (patch.widthPercent) {
          img.style.width = patch.widthPercent;
        } else {
          img.style.removeProperty("width");
        }
      }

      if (patch.align !== undefined) {
        img.style.display = "block";
        if (patch.align === "left") {
          img.style.marginLeft = "0";
          img.style.marginRight = "auto";
        } else if (patch.align === "right") {
          img.style.marginLeft = "auto";
          img.style.marginRight = "0";
        } else {
          img.style.marginLeft = "auto";
          img.style.marginRight = "auto";
        }
      }

      if (patch.borderRadius !== undefined) {
        img.style.borderRadius = patch.borderRadius;
      }

      if (patch.captionInput !== undefined) {
        let figure = img.closest("figure");
        if (!figure && editorRef.current?.contains(img)) {
          figure = document.createElement("figure");
          img.parentNode?.insertBefore(figure, img);
          figure.appendChild(img);
        }
        if (figure) {
          let figcaption = figure.querySelector("figcaption");
          const text = patch.captionInput.trim();
          if (text) {
            if (!figcaption) {
              figcaption = document.createElement("figcaption");
              figure.appendChild(figcaption);
            }
            figcaption.textContent = patch.captionInput;
          } else if (figcaption) {
            figcaption.remove();
          }
        }
      }

      setSelectedImage((prev) => (prev ? { ...prev, ...patch } : null));
      syncValueFromDom();
    },
    [syncValueFromDom],
  );

  const applyUpdatedMediaToAllOccurrences = useCallback(
    (updated: EditorMediaItem, fallbackImg: HTMLImageElement | null) => {
      const el = editorRef.current;
      const targets: HTMLImageElement[] = [];

      if (el && updated.media_id > 0) {
        el.querySelectorAll(`img[data-media-id="${updated.media_id}"]`).forEach(
          (node) => targets.push(node as HTMLImageElement),
        );
      }
      if (targets.length === 0 && fallbackImg) {
        targets.push(fallbackImg);
      }

      for (const img of targets) {
        if (updated.url) img.setAttribute("src", updated.url);
        if (updated.media_id > 0) {
          img.setAttribute("data-media-id", String(updated.media_id));
        }
        if (updated.file_name) {
          img.setAttribute("data-file-name", updated.file_name);
        }
        img.setAttribute("title", updated.title);
        img.setAttribute("alt", updated.alt);
      }

      setMediaLibrary((prev) =>
        prev.map((item) =>
          item.media_id === updated.media_id
            ? {
                ...item,
                url: updated.url || item.url,
                file_name: updated.file_name || item.file_name,
                title: updated.title,
                alt: updated.alt,
              }
            : item,
        ),
      );

      syncValueFromDom();
    },
    [syncValueFromDom],
  );

  const handleSaveMetadata = useCallback(async () => {
    if (!selectedImage) return;
    if (!ownerId || ownerId <= 0 || !selectedImage.mediaId) {
      toast.error(
        "এই ছবির মেটাডাটা সার্ভারে আপডেট করতে পোস্টটি সংরক্ষিত এবং ছবির Media ID থাকা প্রয়োজন।",
      );
      return;
    }

    setSavingMetadata(true);
    setMetadataFeedback("সংরক্ষণ হচ্ছে...");
    try {
      const updated = await updateEditorImageMetadata({
        ownerType,
        ownerId,
        mediaId: selectedImage.mediaId,
        title: selectedImage.titleInput,
        alt: selectedImage.altInput,
      });

      applyUpdatedMediaToAllOccurrences(updated, selectedImgRef.current);
      setSelectedImage((prev) =>
        prev
          ? {
              ...prev,
              src: updated.url || prev.src,
              titleInput: updated.title,
              altInput: updated.alt,
              fileNameInput: updated.file_name || prev.fileNameInput,
            }
          : null,
      );
      setMetadataFeedback("সংরক্ষিত");
      toast.success("Image Title এবং ALT Text আপডেট হয়েছে।");
    } catch (err) {
      setMetadataFeedback(null);
      if (err instanceof EditorImageApiError && err.status === 409) {
        toast(err.message);
      } else {
        toast.error(
          err instanceof Error
            ? err.message
            : "SEO মেটাডাটা আপডেট করা যায়নি।",
        );
      }
    } finally {
      setSavingMetadata(false);
    }
  }, [
    applyUpdatedMediaToAllOccurrences,
    ownerId,
    ownerType,
    selectedImage,
  ]);

  const handleRenameSelectedImage = useCallback(async () => {
    if (!selectedImage) return;
    if (!ownerId || ownerId <= 0 || !selectedImage.mediaId) {
      toast.error(
        "ফাইলের নাম পরিবর্তন করতে পোস্টটি সংরক্ষিত এবং ছবির Media ID থাকা প্রয়োজন।",
      );
      return;
    }

    const nextName = selectedImage.fileNameInput.trim();
    if (!nextName) {
      toast.error("ছবির নতুন ফাইলনাম লিখুন।");
      return;
    }

    setRenamingImage(true);
    setRenameFeedback("রিনেম হচ্ছে...");
    try {
      const renamed = await renameEditorImage({
        ownerType,
        ownerId,
        mediaId: selectedImage.mediaId,
        fileName: nextName,
      });

      applyUpdatedMediaToAllOccurrences(renamed, selectedImgRef.current);
      setSelectedImage((prev) =>
        prev
          ? {
              ...prev,
              src: renamed.url || prev.src,
              fileNameInput: renamed.file_name || prev.fileNameInput,
              titleInput: renamed.title || prev.titleInput,
              altInput: renamed.alt || prev.altInput,
            }
          : null,
      );
      setRenameFeedback("রিনেম হয়েছে");
      toast.success("ছবির ফাইলনাম সফলভাবে পরিবর্তন হয়েছে।");
    } catch (err) {
      setRenameFeedback(null);
      if (err instanceof EditorImageApiError && err.status === 409) {
        toast(err.message);
      } else {
        toast.error(
          err instanceof Error
            ? err.message
            : "ছবির নাম পরিবর্তন করা যায়নি।",
        );
      }
    } finally {
      setRenamingImage(false);
    }
  }, [
    applyUpdatedMediaToAllOccurrences,
    ownerId,
    ownerType,
    selectedImage,
  ]);

  const handleRemoveImageFromContent = useCallback(() => {
    const img = selectedImgRef.current;
    if (!img) return;

    const figure = img.closest("figure");
    if (figure && editorRef.current?.contains(figure)) {
      figure.remove();
    } else {
      img.remove();
    }

    selectedImgRef.current = null;
    setSelectedImage(null);
    syncValueFromDom();
    toast.success("ছবিটি লেখা থেকে সরানো হয়েছে (মিডিয়া লাইব্রেরিতে সংরক্ষিত আছে)।");
  }, [syncValueFromDom]);

  const handleToggleLibrary = useCallback(async () => {
    if (libraryOpen) {
      setLibraryOpen(false);
      return;
    }
    setLibraryOpen(true);
    if (ownerId && ownerId > 0) {
      await loadMediaLibrary(ownerId, false);
    }
  }, [libraryOpen, loadMediaLibrary, ownerId]);

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLDivElement>) => {
      if (enableImageUpload) {
        const pastedFiles = Array.from(e.clipboardData.files || []).filter(
          (f) => f.type.startsWith("image/"),
        );
        if (pastedFiles.length > 0) {
          e.preventDefault();
          saveSelection();
          void uploadAndInsertImages(pastedFiles);
          return;
        }
      }

      const html = e.clipboardData.getData("text/html");
      if (html) {
        e.preventDefault();
        const cleaned = cleanPastedHtml(html);
        document.execCommand("insertHTML", false, cleaned);
        syncValueFromDom();
      }
    },
    [enableImageUpload, saveSelection, syncValueFromDom, uploadAndInsertImages],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      if (!enableImageUpload) return;
      const droppedFiles = Array.from(e.dataTransfer.files || []).filter((f) =>
        f.type.startsWith("image/"),
      );
      setDraggingFiles(false);
      if (droppedFiles.length > 0) {
        e.preventDefault();
        saveSelection();
        void uploadAndInsertImages(droppedFiles);
      }
    },
    [enableImageUpload, saveSelection, uploadAndInsertImages],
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

  const proseClasses =
    "prose max-w-none space-y-3 text-base leading-8 text-zinc-800 dark:prose-invert dark:text-zinc-200 [&_a]:font-medium [&_a]:text-[var(--accent-ink)] [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:my-4 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--accent-primary)] [&_blockquote]:bg-[var(--accent-soft)] [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_code]:rounded-md [&_code]:bg-zinc-200/70 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_figcaption]:mt-2 [&_figcaption]:text-center [&_figcaption]:text-xs [&_figcaption]:text-zinc-500 [&_figure]:my-5 [&_h1]:mt-7 [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-lg [&_h3]:font-semibold [&_hr]:my-6 [&_hr]:border-zinc-200 [&_img]:h-auto [&_img]:max-w-full [&_img]:cursor-pointer [&_img]:rounded-xl [&_img]:border [&_img]:border-zinc-200/80 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-zinc-900 [&_pre]:p-4 [&_pre]:text-xs [&_pre]:text-zinc-100 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-zinc-200 [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_th]:border [&_th]:border-zinc-200 [&_th]:bg-zinc-100 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-sm [&_th]:font-semibold [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 dark:[&_code]:bg-zinc-800 dark:[&_figcaption]:text-zinc-400 dark:[&_hr]:border-zinc-700 dark:[&_img]:border-zinc-700/80 dark:[&_td]:border-zinc-700 dark:[&_th]:border-zinc-700 dark:[&_th]:bg-zinc-800";

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[100] flex flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100"
          : "overflow-hidden rounded-xl border border-[var(--surface-border)] bg-zinc-400/10 transition-colors focus-within:border-[var(--accent-primary)]"
      }
    >
      {/* Hidden image input for toolbar upload */}
      {enableImageUpload && (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = "";
            if (files.length > 0) {
              void uploadAndInsertImages(files);
            }
          }}
        />
      )}

      {/* Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--surface-border)] bg-zinc-100 px-2.5 py-2 dark:bg-zinc-900">
        <div
          className={`flex flex-wrap items-center gap-0.5 ${
            previewMode ? "pointer-events-none opacity-40" : ""
          }`}
          role="toolbar"
          aria-label="টেক্সট ফরম্যাটিং টুলবার"
        >
          {/* History */}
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

          {/* Headings & Paragraph */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => toggleBlock("p")}
            title="সাধারণ অনুচ্ছেদ (Paragraph)"
            aria-label="Paragraph"
            className={toolbarBtnClass(formats.block === "p")}
          >
            <Pilcrow className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => toggleBlock("h1")}
            title="প্রধান শিরোনাম (H1)"
            aria-label="Heading 1"
            className={toolbarBtnClass(formats.block === "h1")}
          >
            <Heading1 className="size-4" />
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

          <select
            aria-label="ফন্ট সাইজ"
            title="ফন্ট সাইজ"
            value=""
            onMouseDown={() => saveSelection()}
            onChange={(e) => applyFontSize(e.target.value)}
            className="mx-0.5 h-8 rounded-lg border border-zinc-300/80 bg-white px-1.5 text-xs text-zinc-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            {FONT_SIZE_OPTIONS.map((opt) => (
              <option key={opt.label} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <span className="mx-1 h-4 w-px bg-zinc-300 dark:bg-zinc-700" />

          {/* Inline Text Formatting */}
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
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("superscript")}
            title="সুপারস্ক্রিপ্ট"
            aria-label="Superscript"
            className={toolbarBtnClass(formats.superscript)}
          >
            <Superscript className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("subscript")}
            title="সাবস্ক্রিপ্ট"
            aria-label="Subscript"
            className={toolbarBtnClass(formats.subscript)}
          >
            <Subscript className="size-4" />
          </button>

          {/* Text Color & Highlight */}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              saveSelection();
            }}
            onClick={() => {
              setColorOpen((prev) => !prev);
              setHighlightOpen(false);
              setLinkOpen(false);
            }}
            title="লেখার রঙ"
            aria-label="Text color"
            className={toolbarBtnClass(colorOpen)}
          >
            <Palette className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              saveSelection();
            }}
            onClick={() => {
              setHighlightOpen((prev) => !prev);
              setColorOpen(false);
              setLinkOpen(false);
            }}
            title="হাইলাইট রঙ"
            aria-label="Background highlight"
            className={toolbarBtnClass(highlightOpen)}
          >
            <Highlighter className="size-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-zinc-300 dark:bg-zinc-700" />

          {/* Text Alignment */}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyTextAlignment("left")}
            title="বামে সারিবদ্ধ (Align Left)"
            aria-label="Align Left"
            className={toolbarBtnClass(formats.align === "left")}
          >
            <AlignLeft className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyTextAlignment("center")}
            title="মাঝে সারিবদ্ধ (Align Center)"
            aria-label="Align Center"
            className={toolbarBtnClass(formats.align === "center")}
          >
            <AlignCenter className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyTextAlignment("right")}
            title="ডানে সারিবদ্ধ (Align Right)"
            aria-label="Align Right"
            className={toolbarBtnClass(formats.align === "right")}
          >
            <AlignRight className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyTextAlignment("justify")}
            title="দুই পাশে সমান (Justify)"
            aria-label="Justify"
            className={toolbarBtnClass(formats.align === "justify")}
          >
            <AlignJustify className="size-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-zinc-300 dark:bg-zinc-700" />

          {/* Lists, Indent, Blockquote */}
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
            onClick={() => runCommand("indent")}
            title="ইন্ডেন্ট বাড়ান"
            aria-label="Increase indent"
            className={toolbarBtnClass()}
          >
            <IndentIncrease className="size-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand("outdent")}
            title="ইন্ডেন্ট কমান"
            aria-label="Decrease indent"
            className={toolbarBtnClass()}
          >
            <IndentDecrease className="size-4" />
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

          {/* Code, Links, Media, Table, Divider, Clear */}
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
          {enableImageUpload && (
            <>
              <button
                type="button"
                disabled={uploadingImage}
                onMouseDown={(e) => {
                  e.preventDefault();
                  saveSelection();
                }}
                onClick={() => fileInputRef.current?.click()}
                title="লেখার ভেতরে ছবি আপলোড করুন"
                aria-label="Insert image"
                className={toolbarBtnClass(uploadingImage)}
              >
                {uploadingImage ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ImagePlus className="size-4" />
                )}
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  saveSelection();
                }}
                onClick={() => void handleToggleLibrary()}
                title="এই পোস্টের মিডিয়া লাইব্রেরি"
                aria-label="Media library"
                className={toolbarBtnClass(libraryOpen)}
              >
                <Images className="size-4" />
              </button>
            </>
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

        {/* Right Controls: Focus Mode + Write / Preview Switcher */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            title={
              isFullscreen
                ? "স্বাভাবিক আকারে ফিরুন (Esc)"
                : "পূর্ণ-স্ক্রিন লেখা মোড"
            }
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className={toolbarBtnClass(isFullscreen)}
          >
            {isFullscreen ? (
              <Minimize2 className="size-4" />
            ) : (
              <Maximize2 className="size-4" />
            )}
          </button>

          <div className="inline-flex rounded-lg bg-zinc-200/80 p-0.5 text-xs dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
                !previewMode
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-950 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <PenSquare className="size-3.5" aria-hidden="true" />
              লিখুন
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedImage(null);
                setPreviewMode(true);
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
                previewMode
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-950 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <Eye className="size-3.5" aria-hidden="true" />
              প্রিভিউ
            </button>
          </div>
        </div>
      </div>

      {/* Text Color Picker Strip */}
      {colorOpen && !previewMode && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[var(--surface-border)] bg-zinc-50 px-3 py-2 dark:bg-zinc-900/90">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            লেখার রঙ:
          </span>
          {TEXT_COLOR_PRESETS.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => {
                restoreSelection();
                if (c.value) {
                  runCommand("foreColor", c.value, true);
                } else {
                  runCommand("removeFormat");
                }
                setColorOpen(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-700 hover:border-[var(--accent-primary)] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {c.value && (
                <span
                  className="size-3 rounded-full border border-black/15"
                  style={{ backgroundColor: c.value }}
                />
              )}
              {c.label}
            </button>
          ))}
        </div>
      )}

      {/* Background Highlight Picker Strip */}
      {highlightOpen && !previewMode && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[var(--surface-border)] bg-zinc-50 px-3 py-2 dark:bg-zinc-900/90">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            হাইলাইট রঙ:
          </span>
          {HIGHLIGHT_PRESETS.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => {
                restoreSelection();
                runCommand("hiliteColor", c.value, true);
                setHighlightOpen(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-700 hover:border-[var(--accent-primary)] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <span
                className="size-3 rounded-full border border-black/15"
                style={{ backgroundColor: c.value }}
              />
              {c.label}
            </button>
          ))}
        </div>
      )}

      {/* Inline Link Insertion Bar */}
      {linkOpen && !previewMode && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-[var(--surface-border)] bg-[var(--accent-soft)]/40 px-3 py-2">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className="min-h-9 min-w-44 flex-1 rounded-lg border border-[var(--surface-border)] bg-white px-3 text-xs text-zinc-900 focus:outline-none dark:bg-zinc-900 dark:text-zinc-100"
          />
          <input
            type="text"
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
            placeholder="লিংকের টেক্সট (ঐচ্ছিক)"
            className="min-h-9 min-w-36 flex-1 rounded-lg border border-[var(--surface-border)] bg-white px-3 text-xs text-zinc-900 focus:outline-none dark:bg-zinc-900 dark:text-zinc-100"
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

      {/* Same-Record Media Library Drawer */}
      {libraryOpen && !previewMode && enableImageUpload && (
        <div className="shrink-0 space-y-2.5 border-b border-[var(--surface-border)] bg-zinc-50 px-3 py-3 dark:bg-zinc-900">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              পোস্টের মিডিয়া লাইব্রেরি (ক্লিক করে লেখায় পুনরায় যোগ করুন)
            </span>
            <div className="flex items-center gap-1.5">
              {ownerId && ownerId > 0 && (
                <button
                  type="button"
                  disabled={libraryLoading}
                  onClick={() => void loadMediaLibrary(ownerId, false)}
                  title="রিফ্রেশ করুন"
                  className="inline-flex size-7 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <RefreshCw
                    className={`size-3.5 ${libraryLoading ? "animate-spin" : ""}`}
                  />
                </button>
              )}
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                aria-label="মিডিয়া লাইব্রেরি বন্ধ করুন"
                className="inline-flex size-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>

          {!ownerId || ownerId <= 0 ? (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              মিডিয়া লাইব্রেরি দেখতে আগে পোস্টের শিরোনাম লিখে খসড়া (Draft)
              সংরক্ষণ করুন অথবা সরাসরি একটি ছবি আপলোড করুন।
            </p>
          ) : libraryLoading && mediaLibrary.length === 0 ? (
            <div className="flex items-center gap-2 py-2 text-xs text-zinc-500">
              <Loader2 className="size-3.5 animate-spin" />
              মিডিয়া লোড হচ্ছে...
            </div>
          ) : mediaLibrary.length === 0 ? (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              এই পোস্টে এখনো কোনো ছবি আপলোড করা হয়নি।
            </p>
          ) : (
            <div className="flex max-h-36 flex-wrap gap-2.5 overflow-y-auto">
              {mediaLibrary.map((item) => (
                <button
                  key={`${item.media_id}-${item.url}`}
                  type="button"
                  onClick={() => {
                    insertMediaItemIntoEditor(item);
                    toast.success("ছবিটি লেখায় যোগ হয়েছে।");
                  }}
                  title={item.title || item.file_name || "ছবি যোগ করুন"}
                  className="group relative flex w-24 flex-col overflow-hidden rounded-lg border border-[var(--surface-border)] bg-white text-left transition-colors hover:border-[var(--accent-primary)] dark:bg-zinc-950"
                >
                  <div className="aspect-4/3 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <img
                      src={item.url}
                      alt={item.alt || item.title || "Media"}
                      className="size-full object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                  <span className="truncate px-1.5 py-1 text-xs text-zinc-600 dark:text-zinc-300">
                    {item.file_name || item.title || `#${item.media_id}`}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Editor Image SEO & Style Settings Panel */}
      {selectedImage && !previewMode && (
        <div className="shrink-0 space-y-2.5 border-b border-[var(--surface-border)] bg-zinc-50 px-3 py-3 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--accent-ink)]">
              Image SEO &amp; Display Settings
              {selectedImage.mediaId ? ` · Media #${selectedImage.mediaId}` : ""}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRemoveImageFromContent}
                className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 text-xs font-medium text-red-700 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/50"
              >
                <Trash2 className="size-3.5" />
                লেখা থেকে সরান
              </button>
              <button
                type="button"
                onClick={() => {
                  selectedImgRef.current = null;
                  setSelectedImage(null);
                }}
                aria-label="ছবি সেটিংস বন্ধ করুন"
                className="inline-flex size-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {/* Image Title */}
            <div className="space-y-1">
              <label
                htmlFor="editor-img-title"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Image Title
              </label>
              <input
                id="editor-img-title"
                type="text"
                value={selectedImage.titleInput}
                onChange={(e) => {
                  setMetadataFeedback(null);
                  setSelectedImage((prev) =>
                    prev ? { ...prev, titleInput: e.target.value } : null,
                  );
                }}
                placeholder="SEO Image Title"
                className="min-h-8 w-full rounded-lg border border-[var(--surface-border)] bg-white px-2.5 text-xs text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            {/* ALT Text */}
            <div className="space-y-1">
              <label
                htmlFor="editor-img-alt"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                ALT Text
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="editor-img-alt"
                  type="text"
                  value={selectedImage.altInput}
                  onChange={(e) => {
                    setMetadataFeedback(null);
                    setSelectedImage((prev) =>
                      prev ? { ...prev, altInput: e.target.value } : null,
                    );
                  }}
                  placeholder="Image description (ALT)"
                  className="min-h-8 min-w-0 flex-1 rounded-lg border border-[var(--surface-border)] bg-white px-2.5 text-xs text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:bg-zinc-950 dark:text-zinc-100"
                />
                <button
                  type="button"
                  disabled={savingMetadata || !selectedImage.mediaId}
                  onClick={() => void handleSaveMetadata()}
                  className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  {savingMetadata ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Check className="size-3.5" />
                  )}
                  Save
                </button>
              </div>
              {metadataFeedback && (
                <p className="text-xs font-medium text-[var(--accent-ink)]">
                  {metadataFeedback}
                </p>
              )}
            </div>
          </div>

          {/* Filename + Rename Button */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="editor-img-filename"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Filename
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  id="editor-img-filename"
                  type="text"
                  value={selectedImage.fileNameInput}
                  onChange={(e) => {
                    setRenameFeedback(null);
                    setSelectedImage((prev) =>
                      prev ? { ...prev, fileNameInput: e.target.value } : null,
                    );
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleRenameSelectedImage();
                    }
                  }}
                  maxLength={120}
                  placeholder="seo-friendly-filename.webp"
                  className="min-h-8 min-w-36 flex-1 rounded-lg border border-[var(--surface-border)] bg-white px-2.5 text-xs text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:bg-zinc-950 dark:text-zinc-100"
                />
                <button
                  type="button"
                  disabled={renamingImage || !selectedImage.mediaId}
                  onClick={() => void handleRenameSelectedImage()}
                  className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  {renamingImage ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Check className="size-3.5" />
                  )}
                  Rename
                </button>
              </div>
              {renameFeedback && (
                <p className="text-xs font-medium text-[var(--accent-ink)]">
                  {renameFeedback}
                </p>
              )}
            </div>

            {/* Caption */}
            <div className="space-y-1">
              <label
                htmlFor="editor-img-caption"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Caption (ঐচ্ছিক)
              </label>
              <input
                id="editor-img-caption"
                type="text"
                value={selectedImage.captionInput}
                onChange={(e) =>
                  updateSelectedImageStyle({ captionInput: e.target.value })
                }
                placeholder="ছবির নিচে ক্যাপশন লিখুন..."
                className="min-h-8 w-full rounded-lg border border-[var(--surface-border)] bg-white px-2.5 text-xs text-zinc-900 focus:border-[var(--accent-primary)] focus:outline-none dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>

          {/* Image Width, Alignment & Border Radius */}
          <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs">
            <div className="flex items-center gap-1">
              <span className="font-medium text-zinc-600 dark:text-zinc-300">
                Width:
              </span>
              {["25%", "50%", "75%", "100%", ""].map((w) => (
                <button
                  key={w || "auto"}
                  type="button"
                  onClick={() => updateSelectedImageStyle({ widthPercent: w })}
                  className={`rounded-md px-2 py-1 font-medium transition-colors ${
                    selectedImage.widthPercent === w
                      ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "bg-white text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  {w || "Auto"}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="font-medium text-zinc-600 dark:text-zinc-300">
                Align:
              </span>
              {(["left", "center", "right"] as const).map((al) => (
                <button
                  key={al}
                  type="button"
                  onClick={() => updateSelectedImageStyle({ align: al })}
                  className={`rounded-md px-2 py-1 font-medium capitalize transition-colors ${
                    selectedImage.align === al
                      ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "bg-white text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  {al}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="font-medium text-zinc-600 dark:text-zinc-300">
                Radius:
              </span>
              {[
                { label: "0", value: "0px" },
                { label: "Sm", value: "8px" },
                { label: "Md", value: "12px" },
                { label: "Lg", value: "20px" },
              ].map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() =>
                    updateSelectedImageStyle({ borderRadius: r.value })
                  }
                  className={`rounded-md px-2 py-1 font-medium transition-colors ${
                    selectedImage.borderRadius === r.value
                      ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "bg-white text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Editor Canvas / Preview */}
      {previewMode ? (
        <div
          className={`${
            isFullscreen
              ? "flex-1 overflow-y-auto px-4 py-8"
              : `${minHeightClass} p-4 sm:p-6`
          }`}
        >
          <div className={isFullscreen ? "mx-auto max-w-3xl" : ""}>
            {previewTitle?.trim() && (
              <h1 className="mb-5 border-b border-[var(--surface-border)] pb-4 text-2xl font-bold leading-snug text-zinc-900 sm:text-3xl dark:text-zinc-50">
                {previewTitle.trim()}
              </h1>
            )}
            {sanitizedPreview ? (
              <div
                className={proseClasses}
                dangerouslySetInnerHTML={{ __html: sanitizedPreview }}
              />
            ) : (
              <p className="text-sm text-zinc-400">
                প্রিভিউ দেখার জন্য সম্পাদক অংশে কিছু লিখুন...
              </p>
            )}
          </div>
        </div>
      ) : (
        <div
          className={`relative ${isFullscreen ? "flex-1 overflow-y-auto" : ""}`}
          onDragOver={(e) => {
            if (!enableImageUpload) return;
            if (e.dataTransfer.types.includes("Files")) {
              e.preventDefault();
              setDraggingFiles(true);
            }
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setDraggingFiles(false);
            }
          }}
          onDrop={handleDrop}
        >
          {isEmpty && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-4 left-4 right-4 text-sm text-zinc-400 sm:top-6 sm:left-6 ${
                isFullscreen ? "mx-auto max-w-3xl" : ""
              }`}
            >
              {placeholder}
            </div>
          )}

          {draggingFiles && (
            <div className="pointer-events-none absolute inset-2 z-10 flex items-center justify-center rounded-xl border-2 border-dashed border-[var(--accent-primary)] bg-[var(--accent-soft)]/70 backdrop-blur-xs">
              <p className="text-sm font-semibold text-[var(--accent-ink)]">
                ছবি এখানে ছেড়ে দিন — স্বয়ংক্রিয়ভাবে আপলোড হবে
              </p>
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
            onClick={handleEditorClick}
            onBlur={() => {
              saveSelection();
              syncValueFromDom();
            }}
            onKeyUp={updateToolbarState}
            onMouseUp={updateToolbarState}
            onPaste={handlePaste}
            onKeyDown={handleKeyDown}
            className={`${
              isFullscreen
                ? "mx-auto min-h-full max-w-3xl px-4 py-6 sm:px-6"
                : `${minHeightClass} max-h-screen overflow-y-auto p-4 sm:p-6`
            } text-base leading-8 text-zinc-900 focus:outline-none dark:text-zinc-100 ${proseClasses}`}
          />
        </div>
      )}

      {/* Footer stats bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--surface-border)] bg-zinc-100/80 px-3.5 py-2 text-xs text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
        <span className="flex items-center gap-2">
          {uploadingImage ? (
            <>
              <Loader2 className="size-3.5 animate-spin text-[var(--accent-ink)]" />
              <span className="font-medium text-[var(--accent-ink)]">
                ছবি অপ্টিমাইজ ও SEO মেটাডাটাসহ আপলোড হচ্ছে...
              </span>
            </>
          ) : (
            <span>
              সমৃদ্ধ ব্লগ সম্পাদক · ছবি টেনে বা পেস্ট করে যোগ করুন · ক্লিক করে
              Image Title / ALT / Filename পরিবর্তন করুন
            </span>
          )}
        </span>
        <span className="tabular-nums">
          {stats.words} শব্দ · {stats.chars} অক্ষর · ~{stats.minutes} মিনিট পাঠ
        </span>
      </div>
    </div>
  );
}
