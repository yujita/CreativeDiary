import type { AppConfig } from '../types';

/**
 * Get configuration from GAS Script Properties
 */
export function getConfig(): AppConfig {
  const props = PropertiesService.getScriptProperties();

  const notionToken = props.getProperty('NOTION_TOKEN');
  const creativeDiaryPageId = props.getProperty('CREATIVE_DIARY_PAGE_ID');
  const creativeDiaryDetailsDbId = props.getProperty('CREATIVE_DIARY_DETAILS_DB_ID');
  const webhookSecret = props.getProperty('WEBHOOK_SECRET');

  if (!notionToken) throw new Error('Missing NOTION_TOKEN');
  if (!creativeDiaryPageId) throw new Error('Missing CREATIVE_DIARY_PAGE_ID');
  if (!creativeDiaryDetailsDbId) throw new Error('Missing CREATIVE_DIARY_DETAILS_DB_ID');
  if (!webhookSecret) throw new Error('Missing WEBHOOK_SECRET');

  return {
    notionToken,
    creativeDiaryPageId: normalizeNotionId(creativeDiaryPageId),
    creativeDiaryDetailsDbId: normalizeNotionId(creativeDiaryDetailsDbId),
    webhookSecret,
  };
}

/**
 * Normalize Notion ID to 32-character hex format
 */
function normalizeNotionId(raw: string): string {
  const cleaned = raw.replace(/-/g, '');
  const match = cleaned.match(/[0-9a-fA-F]{32}/);
  if (!match) throw new Error(`Invalid Notion ID: ${raw}`);
  return match[0].toLowerCase();
}
