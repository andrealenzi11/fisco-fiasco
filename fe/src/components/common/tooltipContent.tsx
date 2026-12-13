import React from "react";

import type { TooltipContent } from "@/content/homeCopy";
import { sanitizeInlineHtml } from "@/utils/sanitizeInlineHtml";

/**
 * Renders tooltip content with support for paragraphs and lists
 *
 * Utility function to render structured tooltip content based on the
 * TooltipContent interface defined in homeCopy
 *
 * Supports:
 * - Multiple paragraphs with HTML content
 * - Lists with optional intro text
 * - Nested list items with HTML content
 *
 * HTML content is rendered using dangerouslySetInnerHTML to support
 * rich formatting (bold, italic, etc.) in static content
 *
 * Server component safe - pure rendering function
 *
 * @param content - Optional tooltip content structure with paragraphs and lists
 * @returns JSX.Element | null - Rendered tooltip content or null if no content
 */
export const renderTooltipContent = (content?: TooltipContent) => {
  if (!content) return null;

  return (
    <>
      {/* Render paragraphs with HTML support */}
      {content.paragraphs?.map((paragraph, index) => (
        <p
          key={`tooltip-p-${index}`}
          dangerouslySetInnerHTML={{ __html: sanitizeInlineHtml(paragraph) }}
        />
      ))}

      {/* Render lists with optional intro and items */}
      {content.list?.map((list, listIndex) => (
        <div key={`tooltip-list-${listIndex}`}>
          {list.intro && (
            <p
              dangerouslySetInnerHTML={{
                __html: sanitizeInlineHtml(list.intro),
              }}
            />
          )}
          <ul>
            {list.items.map((item, itemIndex) => (
              <li
                key={`tooltip-item-${listIndex}-${itemIndex}`}
                dangerouslySetInnerHTML={{ __html: sanitizeInlineHtml(item) }}
              />
            ))}
          </ul>
        </div>
      ))}
    </>
  );
};
