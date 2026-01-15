import { getConfig } from '../config/environment';

const NOTION_API_BASE = 'https://api.notion.com/v1';
const NOTION_VERSION = '2022-06-28';

interface NotionRequestOptions {
  method: GoogleAppsScript.URL_Fetch.HttpMethod;
  path: string;
  payload?: Record<string, unknown>;
}

/**
 * Make authenticated request to Notion API
 */
export function notionRequest<T>(options: NotionRequestOptions): T {
  const { notionToken } = getConfig();
  const url = `${NOTION_API_BASE}${options.path}`;

  const fetchOptions: GoogleAppsScript.URL_Fetch.URLFetchRequestOptions = {
    method: options.method,
    muteHttpExceptions: true,
    headers: {
      'Authorization': `Bearer ${notionToken}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
  };

  if (options.payload) {
    fetchOptions.payload = JSON.stringify(options.payload);
  }

  const response = UrlFetchApp.fetch(url, fetchOptions);
  const code = response.getResponseCode();
  const text = response.getContentText();

  if (code < 200 || code >= 300) {
    throw new Error(`Notion API error ${code}: ${text}`);
  }

  return JSON.parse(text) as T;
}
