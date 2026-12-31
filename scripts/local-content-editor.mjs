import { createHash, randomUUID } from 'node:crypto';
import { readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

const endpoint = '/__portfolio/edit/';
const loopback = new Set(['localhost', '127.0.0.1', '[::1]', '::1', '::ffff:127.0.0.1']);
const jsonFiles = {
  site: 'src/data/site-copy.json',
  showcase: 'src/data/showcase-copy.json',
  preview: 'src/data/project-previews.json',
};
const headerFields = [
  ['title', 'Title'], ['summary', 'Summary'], ['field', 'Field'],
  ['context', 'Context'], ['authors', 'Authors, one per line'], ['tools', 'Methods, one per line'],
  ['repository', 'Repository URL'], ['period.start', 'Start month (YYYY-MM)'],
  ['period.end', 'End month (YYYY-MM)'],
];

class EditError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function labelFor(key) {
  const words = key.replace(/([a-z])([A-Z])/g, '$1 $2').replaceAll('-', ' ');
  return words[0].toUpperCase() + words.slice(1);
}

function copyFields(value, path = [], label = '') {
  if (typeof value === 'string') return [{ path, label, value }];
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, entry]) => {
    if (key === 'project' || key === 'image') return [];
    const name = Array.isArray(value) ? `Item ${Number(key) + 1}` : labelFor(key);
    return copyFields(entry, [...path, key], label ? `${label} / ${name}` : name);
  });
}

function jsonTarget(source, key) {
  const data = JSON.parse(source);
  const keys = key.split('.');
  let target = data;
  for (const part of keys) {
    if (!target || typeof target !== 'object' || !Object.hasOwn(target, part)) {
      throw new EditError('This text section is unavailable.', 404);
    }
    target = target[part];
  }
  const fields = copyFields(target, keys, typeof target === 'string' ? labelFor(keys.at(-1)) : '');
  return {
    fields,
    update(values) {
      fields.forEach(({ path }, index) => {
        const parent = path.slice(0, -1).reduce((record, part) => record[part], data);
        const key = path.at(-1);
        const value = values[index].trim();
        if (!value) throw new EditError('Enter text for every field in this section.');
        if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new EditError('Enter a valid email address.');
        if (['href', 'url'].includes(key) && !safeLink(value)) throw new EditError('Use an HTTPS link or a path beginning with /.');
        parent[key] = value;
      });
      return JSON.stringify(data, null, 2) + '\n';
    },
  };
}

function safeLink(value) {
  if (/^\/(?![\/\\])/.test(value)) return true;
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}

function sectionOffsets(body) {
  const offsets = [];
  let offset = 0;
  let fence;
  for (const line of body.split(/(?<=\n)/)) {
    const marker = /^ {0,3}(`{3,}|~{3,})([^\r\n]*)/.exec(line);
    if (marker && !fence) fence = marker[1];
    else if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = undefined;
    else if (!fence && /^##[ \t]+\S/.test(line)) offsets.push(offset);
    offset += line.length;
  }
  return offsets;
}

function markdownTarget(source, type, section) {
  const parts = /^(---\r?\n)([\s\S]*?)(^---[ \t]*\r?\n)([\s\S]*)$/m.exec(source);
  if (!parts || parts.index !== 0) throw new EditError('This project is missing its Markdown frontmatter.');
  const [, opening, yaml, closing, body] = parts;
  const newline = opening.endsWith('\r\n') ? '\r\n' : '\n';
  if (type === 'markdown') {
    const offsets = sectionOffsets(body);
    const index = Number(section);
    const whole = section === 'all';
    const start = whole ? 0 : offsets[index];
    const end = whole ? body.length : offsets[index + 1] ?? body.length;
    if (start === undefined) throw new EditError('This section has moved. Reload the page and try again.', 409);
    return {
      fields: [{ label: 'Markdown', value: body.slice(start, end).trim() }],
      update([value]) {
        const text = value.trim().replace(/\r?\n/g, newline);
        if (!whole && sectionOffsets(text)[0] !== 0) throw new EditError('Start this section with a level-two heading (## Heading).');
        const before = whole ? newline : body.slice(0, start);
        const after = body.slice(end);
        return opening + yaml + closing + before + text + newline + (after ? newline + after : '');
      },
    };
  }

  const doc = parseDocument(yaml);
  if (doc.errors.length) throw new EditError('The current project frontmatter needs to be corrected in its Markdown file.');
  return {
    fields: headerFields.map(([key, label]) => {
      const raw = doc.getIn(key.split('.'));
      const value = doc.toJS();
      const current = Array.isArray(value[key]) ? value[key].join('\n') : String(raw ?? '');
      return { label, value: current };
    }),
    update(values) {
      const clean = values.map((value) => value.trim());
      if (clean.slice(0, 3).some((value) => !value)) throw new EditError('Title, summary and field are required.');
      if (clean[6] && (!safeLink(clean[6]) || !clean[6].startsWith('https://'))) throw new EditError('Use an HTTPS repository URL.');
      const [start, end] = clean.slice(7);
      const month = /^\d{4}-(0[1-9]|1[0-2])$/;
      if ((start || end) && (!month.test(start) || !month.test(end) || end < start)) {
        throw new EditError('Enter both months in YYYY-MM form, with the end on or after the start.');
      }
      headerFields.slice(0, 7).forEach(([key], index) => {
        const value = clean[index];
        if (!value) doc.delete(key);
        else doc.set(key, index === 4 || index === 5 ? value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) : value);
      });
      if (start) {
        doc.setIn(['period', 'start'], start);
        doc.setIn(['period', 'end'], end);
      } else doc.delete('period');
      return opening + doc.toString({ lineWidth: 0 }).replaceAll('\n', newline) + closing + body;
    },
  };
}

function sourceFile(root, target) {
  const { source, key, section } = target ?? {};
  if (typeof key !== 'string' || !/^[a-zA-Z0-9.-]+$/.test(key)) throw new EditError('Unknown text section.');
  if (source === 'project' || source === 'markdown') {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key)) throw new EditError('Unknown project.');
    if (source === 'markdown' && !/^(all|\d+)$/.test(section ?? '')) throw new EditError('Unknown Markdown section.');
    return resolve(root, 'src/content/projects', key + '.md');
  }
  if (!Object.hasOwn(jsonFiles, source)) throw new EditError('Unknown text source.');
  return resolve(root, jsonFiles[source]);
}

function replaceFile(file, content) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  try {
    writeFileSync(temporary, content, { encoding: 'utf8', flag: 'wx' });
    renameSync(temporary, file);
  } finally {
    rmSync(temporary, { force: true });
  }
}

async function readRequest(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 512 * 1024) throw new EditError('This edit is too large.', 413);
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new EditError('Invalid edit request.'); }
}

export default function localContentEditor() {
  let root;
  return {
    name: 'portfolio-local-content',
    hooks: {
      'astro:config:done': ({ config }) => { root = realpathSync(fileURLToPath(config.root)); },
      'astro:server:setup': ({ server, logger }) => {
        server.middlewares.use(async (request, response, next) => {
          if (request.url !== endpoint) return next();
          const send = (status, body) => {
            response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
            response.end(JSON.stringify(body));
          };
          try {
            const origin = new URL(`http://${request.headers.host}`);
            if (!loopback.has(request.socket.remoteAddress) || !loopback.has(origin.hostname) || request.headers.origin !== origin.origin) {
              throw new EditError('The editor is available from the local development server.', 403);
            }
            if (request.method !== 'POST' || request.headers['content-type'] !== 'application/json') {
              throw new EditError('Send editor requests as JSON.', 405);
            }
            const { action, target, version, values } = await readRequest(request);
            const file = realpathSync(sourceFile(root, target));
            const path = relative(root, file);
            if (path.startsWith('..' + sep) || isAbsolute(path)) throw new EditError('Unknown text source.', 403);
            const content = readFileSync(file, 'utf8');
            const current = createHash('sha256').update(content).digest('hex');
            const entry = target.source === 'project' || target.source === 'markdown'
              ? markdownTarget(content, target.source, target.section)
              : jsonTarget(content, target.key);
            if (action === 'load') return send(200, { fields: entry.fields, version: current });
            if (action !== 'save' || !Array.isArray(values) || values.length !== entry.fields.length || values.some((value) => typeof value !== 'string')) {
              throw new EditError('Invalid edit.');
            }
            if (version !== current) throw new EditError('The source changed while this editor was open. Copy your edits, reopen the editor and try again.', 409);
            const updated = entry.update(values);
            if (updated !== content) replaceFile(file, updated);
            send(200, { saved: true });
          } catch (error) {
            if (error instanceof EditError) return send(error.status, { error: error.message });
            if (error.code === 'ENOENT') return send(404, { error: 'This text source could not be found.' });
            logger.error(String(error));
            send(500, { error: 'The text could not be saved. Check the development server log.' });
          }
        });
      },
    },
  };
}
