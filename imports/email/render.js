import mjml2html from 'mjml';

const cache = {};

/**
 * Load an MJML template, substitute {{variable}} placeholders, compile to HTML.
 * @param {string} templateName - e.g. 'ticket-created.mjml'
 * @param {Object} data - key-value pairs for substitution
 * @returns {Promise<string>} compiled HTML
 */
export async function renderEmail(templateName, data = {}) {
  if (!cache[templateName]) {
    cache[templateName] = await Assets.getTextAsync(`email-templates/${templateName}`);
  }
  let source = cache[templateName];
  for (const [key, value] of Object.entries(data)) {
    source = source.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value || '');
  }
  const { html, errors } = mjml2html(source);
  if (errors.length) {
    console.warn(`MJML warnings for ${templateName}:`, errors);
  }
  return html;
}
