/**
 * Telegram API wrapper
 * Sends messages via Bot API
 */

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

/**
 * Send a message to Telegram chat
 * @param {string} token - Bot token
 * @param {string} chat_id - Target chat ID
 * @param {string} text - Message text
 * @returns {Promise<boolean>} True if successful
 */
export async function sendMessage(token, chat_id, text) {
  if (!token || !chat_id) {
    console.warn('Warning: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set');
    return false;
  }

  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  const payload = {
    chat_id: chat_id,
    text: text,
    parse_mode: 'HTML'
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (result.ok) {
      console.log('✅ Message sent successfully');
      return true;
    } else {
      console.error(`❌ Telegram error: ${JSON.stringify(result)}`);
      return false;
    }
  } catch (e) {
    console.error(`❌ Failed to send message: ${e.message}`);
    return false;
  }
}

/**
 * Format message for Telegram delivery
 * @param {string} doc_name - Document name
 * @param {Object} section - Section object with q_num, question, answer
 * @param {number} sections_count - Total sections in document
 * @returns {string} Formatted message
 */
export function formatMessage(doc_name, section, sections_count) {
  const text = `📖 Daily Teaching

📄 Document: ${doc_name}
❓ Question ${section.q_num}/${sections_count}: ${section.question}

📝 ${section.answer}

🕒 Next teaching arrives tomorrow!`;

  const max_len = 4000;
  if (text.length > max_len) {
    return text.slice(0, max_len - 3) + '...';
  }

  return text;
}