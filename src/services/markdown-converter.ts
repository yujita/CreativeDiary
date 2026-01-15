import type { NotionBlock, NotionRichText } from '../types';
import { splitTextIntoChunks } from '../utils';

/**
 * Convert Markdown content to Notion blocks
 * Supports: headings (#, ##, ###), bullet lists (-), numbered lists, code blocks, paragraphs
 */
export function markdownToBlocks(markdown: string): NotionBlock[] {
  const blocks: NotionBlock[] = [];
  const lines = markdown.split('\n');

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Heading 1
    if (trimmed.startsWith('# ')) {
      blocks.push(createHeadingBlock(1, trimmed.slice(2)));
      i++;
      continue;
    }

    // Heading 2
    if (trimmed.startsWith('## ')) {
      blocks.push(createHeadingBlock(2, trimmed.slice(3)));
      i++;
      continue;
    }

    // Heading 3
    if (trimmed.startsWith('### ')) {
      blocks.push(createHeadingBlock(3, trimmed.slice(4)));
      i++;
      continue;
    }

    // Bullet list item
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      blocks.push(createBulletBlock(trimmed.slice(2)));
      i++;
      continue;
    }

    // Numbered list item
    const numberedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (numberedMatch) {
      blocks.push(createNumberedBlock(numberedMatch[1]));
      i++;
      continue;
    }

    // Code block
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(createCodeBlock(codeLines.join('\n'), language));
      continue;
    }

    // Paragraph (collect consecutive non-special lines)
    const paragraphLines: string[] = [trimmed];
    i++;
    while (i < lines.length) {
      const nextLine = lines[i].trim();
      if (
        !nextLine ||
        nextLine.startsWith('#') ||
        nextLine.startsWith('-') ||
        nextLine.startsWith('*') ||
        nextLine.match(/^\d+\./) ||
        nextLine.startsWith('```')
      ) {
        break;
      }
      paragraphLines.push(nextLine);
      i++;
    }

    const fullText = paragraphLines.join('\n');
    const chunks = splitTextIntoChunks(fullText);
    for (const chunk of chunks) {
      blocks.push(createParagraphBlock(chunk));
    }
  }

  return blocks;
}

function createHeadingBlock(level: 1 | 2 | 3, text: string): NotionBlock {
  const key = `heading_${level}` as const;
  return {
    object: 'block',
    type: key,
    [key]: {
      rich_text: [createTextRichText(text)],
    },
  };
}

function createBulletBlock(text: string): NotionBlock {
  return {
    object: 'block',
    type: 'bulleted_list_item',
    bulleted_list_item: {
      rich_text: parseInlineMarkdown(text),
    },
  };
}

function createNumberedBlock(text: string): NotionBlock {
  return {
    object: 'block',
    type: 'numbered_list_item',
    numbered_list_item: {
      rich_text: parseInlineMarkdown(text),
    },
  };
}

/**
 * Map short language aliases to Notion-supported language names
 */
const LANGUAGE_ALIASES: Record<string, string> = {
  ts: 'typescript',
  js: 'javascript',
  py: 'python',
  rb: 'ruby',
  sh: 'shell',
  bash: 'shell',
  yml: 'yaml',
  md: 'markdown',
};

function normalizeLanguage(lang: string): string {
  const lower = lang.toLowerCase().trim();
  return LANGUAGE_ALIASES[lower] || lower || 'plain text';
}

function createCodeBlock(code: string, language: string): NotionBlock {
  return {
    object: 'block',
    type: 'code',
    code: {
      rich_text: [createTextRichText(code)],
      language: normalizeLanguage(language),
    },
  };
}

function createParagraphBlock(text: string): NotionBlock {
  return {
    object: 'block',
    type: 'paragraph',
    paragraph: {
      rich_text: parseInlineMarkdown(text),
    },
  };
}

/**
 * Parse inline markdown (bold, italic, code)
 */
function parseInlineMarkdown(text: string): NotionRichText[] {
  const parts: NotionRichText[] = [];
  let remaining = text;

  while (remaining.length > 0) {
    // Bold **text**
    const boldMatch = remaining.match(/^\*\*(.+?)\*\*/);
    if (boldMatch) {
      parts.push({
        type: 'text',
        text: { content: boldMatch[1] },
        annotations: { bold: true },
      });
      remaining = remaining.slice(boldMatch[0].length);
      continue;
    }

    // Inline code `code`
    const codeMatch = remaining.match(/^`([^`]+)`/);
    if (codeMatch) {
      parts.push({
        type: 'text',
        text: { content: codeMatch[1] },
        annotations: { code: true },
      });
      remaining = remaining.slice(codeMatch[0].length);
      continue;
    }

    // Italic *text* (single asterisk, not followed by another)
    const italicMatch = remaining.match(/^\*([^*]+)\*/);
    if (italicMatch) {
      parts.push({
        type: 'text',
        text: { content: italicMatch[1] },
        annotations: { italic: true },
      });
      remaining = remaining.slice(italicMatch[0].length);
      continue;
    }

    // Plain text until next special character
    const plainMatch = remaining.match(/^[^*`]+/);
    if (plainMatch) {
      parts.push(createTextRichText(plainMatch[0]));
      remaining = remaining.slice(plainMatch[0].length);
      continue;
    }

    // Single special character that didn't match patterns
    parts.push(createTextRichText(remaining[0]));
    remaining = remaining.slice(1);
  }

  return parts.length > 0 ? parts : [createTextRichText(text)];
}

function createTextRichText(content: string): NotionRichText {
  return {
    type: 'text',
    text: { content },
  };
}
