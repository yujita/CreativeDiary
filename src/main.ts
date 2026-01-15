import type { WebhookRequest, WebhookResponse } from './types';
import { getConfig } from './config/environment';
import { createArticlePage } from './services/page-creator';
import { createDatabaseRecord } from './services/database-record';

function handlePost(e: GoogleAppsScript.Events.DoPost): GoogleAppsScript.Content.TextOutput {
  try {
    verifyWebhookSecret(e);

    const body = JSON.parse(e.postData.contents || '{}') as WebhookRequest;

    validateRequest(body);

    // 1. Create article page under CreativeDiary
    const articlePage = createArticlePage(body.title, body.body);

    // 2. Create record in CreativeDiaryDetails database
    const dbRecord = createDatabaseRecord({
      title: body.title,
      articlePageUrl: articlePage.url,
      summary: body.summary,
      importance: body.importance,
      tags: body.tags,
    });

    const response: WebhookResponse = {
      ok: true,
      result: {
        articlePageId: articlePage.id,
        articlePageUrl: articlePage.url,
        databaseRecordId: dbRecord.id,
      },
    };

    return jsonResponse(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Webhook error:', message);

    const response: WebhookResponse = {
      ok: false,
      error: message,
    };

    return jsonResponse(response);
  }
}

function handleGet(): GoogleAppsScript.Content.TextOutput {
  return jsonResponse({ status: 'ok', service: 'CreativeDiary Webhook' });
}

/**
 * Verify webhook secret from query parameter
 */
function verifyWebhookSecret(e: GoogleAppsScript.Events.DoPost): void {
  const { webhookSecret } = getConfig();
  const provided = e.parameter?.secret;

  if (!provided || provided !== webhookSecret) {
    throw new Error('Unauthorized: Invalid webhook secret');
  }
}

/**
 * Validate request body has required fields
 */
function validateRequest(body: WebhookRequest): void {
  if (!body.title || typeof body.title !== 'string') {
    throw new Error('Missing or invalid: title');
  }
  if (!body.body || typeof body.body !== 'string') {
    throw new Error('Missing or invalid: body');
  }
  if (!body.summary || typeof body.summary !== 'string') {
    throw new Error('Missing or invalid: summary');
  }
  if (typeof body.importance !== 'number' || body.importance < 1 || body.importance > 5) {
    throw new Error('Invalid importance: must be number 1-5');
  }
  if (!Array.isArray(body.tags)) {
    throw new Error('Missing or invalid: tags (must be array)');
  }
}

/**
 * Create JSON response
 */
function jsonResponse(data: unknown): GoogleAppsScript.Content.TextOutput {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON
  );
}

// Export for module
export { handlePost as doPost, handleGet as doGet };
