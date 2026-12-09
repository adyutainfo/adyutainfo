export function countH1(html) {
  return [...html.matchAll(/<h1\\b[^>]*>/gi)].length;
}
