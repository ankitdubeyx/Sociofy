"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Eraser,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
} from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Text } from "@astryxdesign/core/Text";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { TextInput } from "@astryxdesign/core/TextInput";

interface RichBlogEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function RichBlogEditor({ value, onChange }: RichBlogEditorProps) {
  const editorRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<"write" | "preview">("write");
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const savedSelectionRef = useRef<Range | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync external post selection / reset into the editable surface without resetting cursor mid-typing
  useEffect(() => {
    const el = editorRef.current;
    if (!el || mode !== "write") return;
    if (el.innerHTML !== value) {
      el.innerHTML = value || "";
    }
  }, [value, mode]);

  function execFormat(command: string, commandValue?: string) {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, commandValue);
    onChange(el.innerHTML);
  }

  function openLinkModal() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedSelectionRef.current = sel.getRangeAt(0).cloneRange();
    }
    setLinkUrl("https://");
    setLinkDialogOpen(true);
  }

  function applyLink() {
    const el = editorRef.current;
    const trimmed = linkUrl.trim();
    setLinkDialogOpen(false);
    if (!el || !trimmed) return;
    el.focus();
    if (savedSelectionRef.current) {
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(savedSelectionRef.current);
    }
    document.execCommand("createLink", false, trimmed);
    onChange(el.innerHTML);
  }

  return (
    <VStack gap={2}>
      <HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
        <Text type="supporting" weight="medium" color="primary">
          Article Content *
        </Text>
        <SegmentedControl
          label="Editor mode"
          value={mode}
          onChange={(val) => setMode(val as "write" | "preview")}
          size="sm"
        >
          <SegmentedControlItem value="write" label="Write" />
          <SegmentedControlItem value="preview" label="Preview" />
        </SegmentedControl>
      </HStack>

      <Card padding={0}>
        <VStack gap={0}>
          {mode === "write" && (
            <>
              <HStack
                gap={1}
                padding={2}
                wrap="wrap"
                vAlign="center"
                className="bg-[var(--color-background-surface)]"
              >
                <Button
                  label="Heading 2"
                  tooltip="Main Section Heading"
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  icon={<Icon icon={Heading2} size="xsm" />}
                  onClick={() => execFormat("formatBlock", "H2")}
                />
                <Button
                  label="Heading 3"
                  tooltip="Subheading"
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  icon={<Icon icon={Heading3} size="xsm" />}
                  onClick={() => execFormat("formatBlock", "H3")}
                />
                <Button
                  label="Bold"
                  tooltip="Bold"
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  icon={<Icon icon={Bold} size="xsm" />}
                  onClick={() => execFormat("bold")}
                />
                <Button
                  label="Italic"
                  tooltip="Italic"
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  icon={<Icon icon={Italic} size="xsm" />}
                  onClick={() => execFormat("italic")}
                />
                <Button
                  label="Bullet List"
                  tooltip="Bullet List"
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  icon={<Icon icon={List} size="xsm" />}
                  onClick={() => execFormat("insertUnorderedList")}
                />
                <Button
                  label="Numbered List"
                  tooltip="Numbered List"
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  icon={<Icon icon={ListOrdered} size="xsm" />}
                  onClick={() => execFormat("insertOrderedList")}
                />
                <Button
                  label="Quote"
                  tooltip="Quote Block"
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  icon={<Icon icon={Quote} size="xsm" />}
                  onClick={() => execFormat("formatBlock", "BLOCKQUOTE")}
                />
                <Button
                  label="Insert Link"
                  tooltip="Add Link"
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  icon={<Icon icon={Link2} size="xsm" />}
                  onClick={openLinkModal}
                />
                <Button
                  label="Normal Paragraph"
                  tooltip="Reset to Paragraph"
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  icon={<Icon icon={Eraser} size="xsm" />}
                  onClick={() => {
                    execFormat("removeFormat");
                    execFormat("formatBlock", "P");
                  }}
                />
              </HStack>
              <Divider />
            </>
          )}

          {mode === "write" ? (
            <article
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              aria-label="Blog article rich text editor"
              onInput={(e) => onChange(e.currentTarget.innerHTML)}
              className="sociofy-prose min-h-[320px] w-full px-5 py-4 outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-accent)]"
            />
          ) : (
            <article
              aria-label="Formatted article preview"
              className="sociofy-prose min-h-[320px] w-full px-5 py-4"
              dangerouslySetInnerHTML={{
                __html: value || "<p>Start writing your article to preview it here.</p>",
              }}
            />
          )}
        </VStack>
      </Card>

      <Text type="supporting" color="secondary">
        Highlight any text and click the toolbar buttons above to format headings, bold words, bullet lists, or quotes.
      </Text>

      {mounted && (
        <Dialog
          isOpen={linkDialogOpen}
          onOpenChange={setLinkDialogOpen}
          width={420}
          purpose="form"
        >
          <VStack gap={4}>
            <DialogHeader title="Add Link" onOpenChange={setLinkDialogOpen} hasDivider />
            <TextInput
              label="URL"
              htmlName="linkUrl"
              type="url"
              placeholder="https://sociofy.online"
              value={linkUrl}
              onChange={setLinkUrl}
            />
            <HStack justify="end" gap={2}>
              <Button
                label="Cancel"
                variant="secondary"
                size="sm"
                onClick={() => setLinkDialogOpen(false)}
              />
              <Button label="Insert Link" variant="primary" size="sm" onClick={applyLink} />
            </HStack>
          </VStack>
        </Dialog>
      )}
    </VStack>
  );
}
