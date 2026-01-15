import type { NotionPageResponse, DiaryDetailsProperties } from '../types';
import { getConfig } from '../config/environment';
import { notionRequest } from './notion-client';
import { importanceToStars, formatDateForTitle } from '../utils';

interface CreateRecordParams {
  title: string;
  articlePageUrl: string;
  summary: string;
  importance: number;
  tags: string[];
}

/**
 * Create management record in CreativeDiaryDetails database
 */
export function createDatabaseRecord(params: CreateRecordParams): NotionPageResponse {
  const { creativeDiaryDetailsDbId } = getConfig();

  const pageTitle = `${formatDateForTitle()}_${params.title}`;

  const properties: DiaryDetailsProperties = {
    'タイトル': {
      title: [
        {
          text: {
            content: pageTitle,
            link: { url: params.articlePageUrl },
          },
        },
      ],
    },
    '要約': {
      rich_text: [
        {
          type: 'text',
          text: { content: params.summary.slice(0, 50) },
        },
      ],
    },
    '重要度': {
      rich_text: [
        {
          type: 'text',
          text: { content: importanceToStars(params.importance) },
        },
      ],
    },
    'タグ': {
      multi_select: params.tags.map(tag => ({ name: tag })),
    },
    '記事リンク': {
      url: params.articlePageUrl,
    },
  };

  return notionRequest<NotionPageResponse>({
    method: 'post',
    path: '/pages',
    payload: {
      parent: { database_id: creativeDiaryDetailsDbId },
      properties,
    },
  });
}
