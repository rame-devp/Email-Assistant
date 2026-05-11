const WEBHOOK_URL = 'https://smaragent6969.app.n8n.cloud/webhook/chat-ai';

/**
 * Sends a message payload to the webhook API.
 * @param {{ message: string, type: 'general', user: string }} payload
 * @returns {Promise<string>} Response body as string
 * @throws {Error} On network failure, 4xx, or 5xx responses
 */
export async function sendMessage(payload) {
  let response;

  try {
    response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Network error. Please check your connection.');
  }

  if (response.status >= 500) {
    throw new Error('Server error. Please try again later.');
  }

  if (response.status >= 400) {
    throw new Error(`Request failed: ${response.statusText}`);
  }

  return response.text();
}
