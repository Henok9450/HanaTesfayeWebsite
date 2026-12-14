"use client";

import { useEffect, useRef } from "react";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
} from "lucide-react";

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write editorial content...",
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const exec = (command: string, arg?: string) => {
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const addLink = () => {
    const url = window.prompt("Enter URL (https://...)");
    if (url) {
      exec("createLink", url);
    }
  };

  return (
    <div className="border border-charcoal/20 bg-ivory">
      <div className="flex flex-wrap items-center gap-1 border-b border-charcoal/15 bg-ivory-soft px-3 py-2">
        <button
          type="button"
          onClick={() => exec("formatBlock", "<h2>")}
          title="Heading 2"
          className="p-1.5 text-charcoal/80 hover:bg-forest hover:text-ivory"
        >
          <Heading2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "<h3>")}
          title="Heading 3"
          className="p-1.5 text-charcoal/80 hover:bg-forest hover:text-ivory"
        >
          <Heading3 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec("bold")}
          title="Bold"
          className="p-1.5 text-charcoal/80 hover:bg-forest hover:text-ivory"
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec("italic")}
          title="Italic"
          className="p-1.5 text-charcoal/80 hover:bg-forest hover:text-ivory"
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec("insertUnorderedList")}
          title="Bullet List"
          className="p-1.5 text-charcoal/80 hover:bg-forest hover:text-ivory"
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec("insertOrderedList")}
          title="Numbered List"
          className="p-1.5 text-charcoal/80 hover:bg-forest hover:text-ivory"
        >
          <ListOrdered className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "<blockquote>")}
          title="Quotation"
          className="p-1.5 text-charcoal/80 hover:bg-forest hover:text-ivory"
        >
          <Quote className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={addLink}
          title="Insert Link"
          className="p-1.5 text-charcoal/80 hover:bg-forest hover:text-ivory"
        >
          <Link2 className="h-4 w-4" />
        </button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className="min-h-[260px] p-4 text-sm leading-relaxed text-charcoal focus:outline-none [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-forest [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:text-forest [&_h3]:mt-3 [&_blockquote]:border-l-2 [&_blockquote]:border-gold [&_blockquote]:pl-4 [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3"
      />
    </div>
  );
}
