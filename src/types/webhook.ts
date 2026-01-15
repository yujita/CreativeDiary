/**
 * Request payload from AI Chat (GPTs)
 */
export interface WebhookRequest {
  title: string;
  body: string;
  summary: string;
  importance: number;
  tags: string[];
}

/**
 * Response to AI Chat
 */
export interface WebhookResponse {
  ok: boolean;
  result?: {
    articlePageId: string;
    articlePageUrl: string;
    databaseRecordId: string;
  };
  error?: string;
}
