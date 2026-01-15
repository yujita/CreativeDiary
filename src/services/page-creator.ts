import type { NotionPageResponse } from '../types';
import { getConfig } from '../config/environment';
import { notionRequest } from './notion-client';
import { markdownToBlocks } from './markdown-converter';
import { formatDateForTitle } from '../utils';

/**
 * Create article page under CreativeDiary parent page
 * Page name format: YYYYMMDD_タイトル名
 */
export function createArticlePage(title: string, bodyMarkdown: string): NotionPageResponse {
  const { creativeDiaryPageId } = getConfig();

  const pageTitle = `${formatDateForTitle()}_${title}`;
  const contentBlocks = markdownToBlocks(bodyMarkdown);

  const payload = {
    parent: { page_id: creativeDiaryPageId },
    properties: {
      title: {
        title: [
          {
            text: { content: pageTitle },
          },
        ],
      },
    },
    children: contentBlocks,
  };

  return notionRequest<NotionPageResponse>({
    method: 'post',
    path: '/pages',
    payload,
  });
}
