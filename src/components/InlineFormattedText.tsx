import { Fragment } from "react";
import type { ReactNode } from "react";

interface InlineFormattedTextProps {
  text: string;
}

const INLINE_CODE_RE = /(`[^`\n]+`)/g;
const INLINE_BOLD_RE = /(\*\*[^*\n]+\*\*)/g;

function renderInlineCode(segment: string, keyPrefix: string): ReactNode[] {
  return segment.split(INLINE_CODE_RE).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={`${keyPrefix}-code-${index}`}>{part.slice(1, -1)}</code>;
    }
    return <Fragment key={`${keyPrefix}-txt-${index}`}>{part}</Fragment>;
  });
}

export function InlineFormattedText({ text }: InlineFormattedTextProps) {
  const segments = text.split(INLINE_BOLD_RE);

  return (
    <>
      {segments.map((segment, index) => {
        if (segment.startsWith("**") && segment.endsWith("**") && segment.length > 4) {
          const inner = segment.slice(2, -2);
          return (
            <strong key={`bold-${index}`}>{renderInlineCode(inner, `bold-${index}`)}</strong>
          );
        }
        return (
          <Fragment key={`seg-${index}`}>{renderInlineCode(segment, `seg-${index}`)}</Fragment>
        );
      })}
    </>
  );
}
