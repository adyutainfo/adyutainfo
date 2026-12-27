import path from 'node:path';

export function isVerificationHtml(file, root) {
  return /^google[a-z0-9]+\.html$/i.test(path.relative(root, file).split(path.sep).join('/'));
}
