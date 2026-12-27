import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { isVerificationHtml } from './is-verification-html.mjs';

const root = path.resolve('dist');
const failures = [];
let pagesChecked = 0;
let graphsChecked = 0;
const programConnections = new Map();
const scheduleConnections = [];

try {
  await stat(root);
} catch {
  console.error('JSON-LD graph check failed: dist/ does not exist. Run the production build first.');
  process.exit(1);
}

for (const file of await walk(root)) {
  if (!file.endsWith('.html') || isVerificationHtml(file, root)) continue;
  pagesChecked++;
  const page = path.relative(root, file).split(path.sep).join('/');
  const html = await readFile(file, 'utf8');
  const scripts = [...html.matchAll(/<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/gi)];
  if (scripts.length !== 1) {
    failures.push(`${page}: expected exactly one JSON-LD script, found ${scripts.length}`);
    continue;
  }

  let payload;
  try {
    payload = JSON.parse(scripts[0][1]);
  } catch (error) {
    failures.push(`${page}: JSON-LD is not valid JSON (${error instanceof Error ? error.message : String(error)})`);
    continue;
  }
  graphsChecked++;

  if (payload['@context'] !== 'https://schema.org') {
    failures.push(`${page}: JSON-LD @context must be https://schema.org`);
  }

  const nodes = [];
  collectNodes(payload, nodes);
  const ids = new Map();
  for (const node of nodes) {
    if (typeof node['@type'] !== 'string' && !Array.isArray(node['@type'])) {
      failures.push(`${page}: graph node is missing @type`);
    }
    if (typeof node['@id'] === 'string') {
      if (ids.has(node['@id'])) failures.push(`${page}: duplicate @id "${node['@id']}"`);
      else ids.set(node['@id'], node);
    }
  }

  const pageUrl = nodes.find((node) => hasType(node, 'WebPage'))?.url;
  const pageOrigin = typeof pageUrl === 'string' ? new URL(pageUrl).origin : null;
  for (const node of nodes) {
    for (const reference of collectIdReferences(node)) {
      if (isLocalFragment(reference, pageOrigin) && !ids.has(reference)) {
        failures.push(`${page}: unresolved local @id reference "${reference}"`);
      }
    }
  }

  const types = (type) => nodes.filter((node) => hasType(node, type));
  const webPages = types('WebPage');
  for (const webPage of webPages) {
    if (webPage.breadcrumb) failures.push(`${page}: WebPage must keep BreadcrumbList as a separate top-level node`);
  }
  for (const breadcrumb of types('BreadcrumbList')) {
    if (breadcrumb['@id'] !== `${pageUrl}#breadcrumb`) failures.push(`${page}: BreadcrumbList @id must use the page fragment`);
  }
  for (const howTo of types('HowTo')) {
    if (howTo['@id'] !== `${pageUrl}#how-to`) failures.push(`${page}: HowTo @id must use the shared page fragment`);
    if (howTo.mainEntityOfPage) failures.push(`${page}: HowTo must use the same top-level graph shape as other content types`);
  }
  for (const requiredType of ['Organization', 'WebPage']) {
    if (types(requiredType).length !== 1) {
      failures.push(`${page}: expected exactly one ${requiredType} node, found ${types(requiredType).length}`);
    }
  }
  const webSites = types('WebSite');
  if (webSites.length !== (page === 'index.html' ? 1 : 0)) {
    failures.push(`${page}: WebSite must appear only on the homepage`);
  }

  const courses = types('Course');
  const instances = types('CourseInstance');
  const isTrainingPage = /^pelatihan\/[^/]+\/index\.html$/.test(page);
  const isSchedulePage = /^jadwal\/\d{4}\/\d{2}\/\d{2}\/[^/]+\/index\.html$/.test(page);
  const isArticlePage = /^artikel\/[^/]+\/index\.html$/.test(page);

  if (isTrainingPage && courses.length === 1) {
    programConnections.set(courses[0].url, { page, course: courses[0], instances, events: types('Event') });
  }
  if (isSchedulePage && courses.length === 1 && instances.length === 1) {
    scheduleConnections.push({ page, course: courses[0], instance: instances[0], events: types('Event') });
  }

  if (isTrainingPage && courses.length !== 1) {
    failures.push(`${page}: training detail must contain exactly one Course node`);
  }
  if (isTrainingPage) {
    const breadcrumbs = types('BreadcrumbList');
    if (breadcrumbs.length !== 1) {
      failures.push(`${page}: training detail must contain exactly one BreadcrumbList node`);
    }
    const events = types('Event');
    if (events.length !== instances.length) {
      failures.push(`${page}: training detail must contain one Event per CourseInstance`);
    }
    for (const event of events) {
      if (!event.name || !event.startDate || !event.endDate || !event.url) {
        failures.push(`${page}: Event requires name, startDate, endDate, and url`);
      }
      if (!event.organizer || !event.performer || !event.image || !event.offers) {
        failures.push(`${page}: Event requires organizer, performer, image, and offers`);
      }
    }

    const howTos = types('HowTo');
    if (howTos.length !== 1) {
      failures.push(`${page}: training detail must contain exactly one HowTo node`);
    } else if (!Array.isArray(howTos[0]?.step) || howTos[0].step.length < 2) {
      failures.push(`${page}: HowTo must contain at least two visible steps`);
    } else if (howTos[0].step.some((step) => !step.name || !step.text)) {
      failures.push(`${page}: every HowToStep must contain name and text`);
    }

    const termSets = types('DefinedTermSet');
    const definedTerms = types('DefinedTerm');
    if (termSets.length !== 1) {
      failures.push(`${page}: training detail must contain exactly one DefinedTermSet`);
    } else {
      const termRefs = termSets[0].hasDefinedTerm ?? [];
      if (!Array.isArray(termRefs) || termRefs.length < 4) {
        failures.push(`${page}: DefinedTermSet must include the main definition and at least three contextual terms`);
      } else {
        for (const ref of termRefs) {
          const termId = typeof ref === 'object' ? ref['@id'] : null;
          if (!termId || !ids.has(termId) || !hasType(ids.get(termId), 'DefinedTerm')) {
            failures.push(`${page}: DefinedTermSet.hasDefinedTerm must reference an existing DefinedTerm`);
          }
        }
      }
    }
    if (definedTerms.length < 4) {
      failures.push(`${page}: indexable training detail must contain at least four DefinedTerm nodes`);
    }
  }

  if (isSchedulePage && (instances.length !== 1 || courses.length !== 1)) {
    failures.push(`${page}: schedule detail must contain exactly one Course and one CourseInstance node`);
  }
  if (isArticlePage) {
    if (types('Article').length !== 1) failures.push(`${page}: article detail must contain exactly one Article node`);
    if (types('BreadcrumbList').length !== 1) failures.push(`${page}: article detail must contain exactly one BreadcrumbList node`);
    if (types('FAQPage').length !== 1) failures.push(`${page}: article detail must contain exactly one FAQPage node`);
    for (const [type, fragment] of [['FAQPage', '#faq'], ['ItemList', '#item-list']]) {
      for (const node of types(type)) {
        if (node['@id'] !== `${pageUrl}${fragment}`) failures.push(`${page}: ${type} @id must use the page fragment`);
      }
    }
    if (types('HowTo').length > 1 || types('ItemList').length > 1) {
      failures.push(`${page}: article detail must contain at most one HowTo and ItemList node each`);
    }
    for (const howTo of types('HowTo')) {
      if (!howTo.name || !Array.isArray(howTo.step) || howTo.step.length < 2 || howTo.step.some((step) => !step.name || !step.text)) {
        failures.push(`${page}: article HowTo requires a name and at least two named steps with text`);
      }
    }
    for (const list of types('ItemList')) {
      if (!list.name || !Array.isArray(list.itemListElement) || list.numberOfItems !== list.itemListElement.length || list.itemListElement.length < 2) {
        failures.push(`${page}: article ItemList requires a name and matching list items`);
      }
    }
  }

  for (const course of courses) {
    if (!course.name || !course.description || !course.url || !course.provider) {
      failures.push(`${page}: Course requires name, description, url, and provider`);
    }
    const providerId = course.provider && typeof course.provider === 'object' ? course.provider['@id'] : null;
    if (providerId && !ids.has(providerId)) failures.push(`${page}: Course provider reference does not resolve: ${providerId}`);
    for (const instanceRef of course.hasCourseInstance ?? []) {
      const instanceId = typeof instanceRef === 'object' ? instanceRef['@id'] : null;
      if (!instanceId || !ids.has(instanceId) || !hasType(ids.get(instanceId), 'CourseInstance')) {
        failures.push(`${page}: Course.hasCourseInstance must reference an existing CourseInstance`);
      }
    }
  }

  for (const instance of instances) {
    if (!instance.name || !instance.url || !isIsoDate(instance.startDate) || !isIsoDate(instance.endDate)) {
      failures.push(`${page}: CourseInstance requires name, absolute url, and valid ISO startDate/endDate`);
    }
    if (instance.startDate && instance.endDate && instance.endDate < instance.startDate) {
      failures.push(`${page}: CourseInstance endDate precedes startDate`);
    }
    if (typeof instance.url === 'string' && !isAbsoluteHttpUrl(instance.url)) {
      failures.push(`${page}: CourseInstance url must be absolute HTTP(S)`);
    }
    const aboutId = instance.about && typeof instance.about === 'object' ? instance.about['@id'] : null;
    if (aboutId && (!ids.has(aboutId) || !hasType(ids.get(aboutId), 'Course'))) {
      failures.push(`${page}: CourseInstance.about must reference an existing Course`);
    }
  }

  for (const faq of types('FAQPage')) {
    if (!Array.isArray(faq.mainEntity) || faq.mainEntity.length === 0) {
      failures.push(`${page}: FAQPage must contain at least one visible Question`);
    }
  }
}

for (const { page, course, instance, events } of scheduleConnections) {
  const program = programConnections.get(course.url);
  if (!program) {
    failures.push(`${page}: linked Course page is missing: ${course.url}`);
    continue;
  }
  if (course['@id'] !== program.course['@id']) failures.push(`${page}: Course @id differs from ${program.page}`);
  const programInstance = program.instances.find((item) => item['@id'] === instance['@id']);
  if (!programInstance) {
    failures.push(`${page}: CourseInstance @id is not present in ${program.page}`);
  } else if (['name', 'url', 'startDate', 'endDate'].some((key) => instance[key] !== programInstance[key])) {
    failures.push(`${page}: CourseInstance details differ from ${program.page}`);
  }
  if (!program.course.hasCourseInstance?.some((item) => item['@id'] === instance['@id'])) {
    failures.push(`${page}: program Course does not reference this CourseInstance`);
  }
  if (events.length !== 1) {
    failures.push(`${page}: schedule detail must contain exactly one Event`);
  } else {
    const event = program.events.find((item) => item['@id'] === events[0]['@id']);
    if (!event) failures.push(`${page}: Event @id is not present in ${program.page}`);
    else if (['name', 'description', 'url', 'startDate', 'endDate'].some((key) => events[0][key] !== event[key])) {
      failures.push(`${page}: Event details differ from ${program.page}`);
    }
  }
}

if (failures.length) {
  console.error(`JSON-LD graph check failed: ${failures.length} issue(s) across ${pagesChecked} HTML pages.\n`);
  console.error(failures.map((failure) => `- ${failure}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log(`JSON-LD graph check passed: ${pagesChecked} HTML pages and ${graphsChecked} connected JSON-LD graphs.`);
}

function collectNodes(value, output) {
  if (Array.isArray(value)) {
    value.forEach((item) => collectNodes(item, output));
    return;
  }
  if (!value || typeof value !== 'object') return;
  if (value['@type']) output.push(value);
  if (Array.isArray(value['@graph'])) value['@graph'].forEach((item) => collectNodes(item, output));
}

function collectIdReferences(value, output = [], insideNode = false) {
  if (Array.isArray(value)) {
    value.forEach((item) => collectIdReferences(item, output, false));
    return output;
  }
  if (!value || typeof value !== 'object') return output;
  const keys = Object.keys(value);
  if (keys.length === 1 && typeof value['@id'] === 'string') output.push(value['@id']);
  for (const [key, child] of Object.entries(value)) {
    if (key === '@graph' || key === '@context') continue;
    if (child && typeof child === 'object') collectIdReferences(child, output, false);
  }
  return output;
}

function hasType(node, type) {
  if (!node) return false;
  const value = node['@type'];
  return Array.isArray(value) ? value.includes(type) : value === type;
}

function isLocalFragment(value, pageOrigin) {
  try {
    const url = new URL(value);
    return Boolean(pageOrigin) && url.origin === pageOrigin && Boolean(url.hash);
  } catch {
    return false;
  }
}

function isAbsoluteHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function isIsoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value) && Number.isFinite(Date.parse(value));
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const found = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await walk(fullPath));
    else if (entry.isFile()) found.push(fullPath);
  }
  return found;
}
