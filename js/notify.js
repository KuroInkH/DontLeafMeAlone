// Push notifications via ntfy.sh. Publishing is a plain POST from the browser, no server needed.
import { NTFY_SERVER, WIZARD_TOPIC, TOPIC_SALT } from './config.js';
import { hash } from './engine.js';

export const wizardTopic = WIZARD_TOPIC;
export function topicFor(code) {
  const c = String(code).toLowerCase().replace(/[^a-z0-9]/g, '');
  return `dlma-${c}-${hash(c + ':' + TOPIC_SALT).toString(36)}`;
}
export function subscribeLink(topic) { return `ntfy://${NTFY_SERVER.replace(/^https?:\/\//, '')}/${topic}`; }

// JSON publish to the server root. No custom headers, so the browser sends a simple request (no CORS preflight).
export async function push(topic, { title, message, tags = [], priority = 3, click } = {}) {
  try {
    const body = { topic, message: message || '', priority };
    if (title) body.title = title;
    if (tags.length) body.tags = tags;
    if (click) body.click = click;
    const r = await fetch(NTFY_SERVER + '/', { method: 'POST', body: JSON.stringify(body) });
    return r.ok;
  } catch (e) { console.warn('ntfy push failed', e); return false; }
}
// To the researcher's phone
export function tellWizard(message, click) { return push(WIZARD_TOPIC, { title: "Don't Leaf Me Alone", message, tags: ['seedling'], click }); }
