/**
 * Notion API response for created page
 */
export interface NotionPageResponse {
  id: string;
  url: string;
  object: 'page';
}

/**
 * Notion block types for content
 */
export type NotionBlockType =
  | 'paragraph'
  | 'heading_1'
  | 'heading_2'
  | 'heading_3'
  | 'bulleted_list_item'
  | 'numbered_list_item'
  | 'code'
  | 'quote';

export interface NotionRichText {
  type: 'text';
  text: {
    content: string;
    link?: { url: string } | null;
  };
  annotations?: {
    bold?: boolean;
    italic?: boolean;
    strikethrough?: boolean;
    underline?: boolean;
    code?: boolean;
  };
}

export interface NotionBlock {
  object: 'block';
  type: NotionBlockType;
  [key: string]: unknown;
}

/**
 * CreativeDiaryDetails database properties
 */
export interface DiaryDetailsProperties {
  'タイトル': {
    title: Array<{
      text: {
        content: string;
        link?: { url: string };
      };
    }>;
  };
  '要約': {
    rich_text: NotionRichText[];
  };
  '重要度': {
    rich_text: NotionRichText[];
  };
  'タグ': {
    multi_select: Array<{ name: string }>;
  };
  '記事リンク': {
    url: string;
  };
}

/**
 * Application configuration
 */
export interface AppConfig {
  notionToken: string;
  creativeDiaryPageId: string;
  creativeDiaryDetailsDbId: string;
  webhookSecret: string;
}
