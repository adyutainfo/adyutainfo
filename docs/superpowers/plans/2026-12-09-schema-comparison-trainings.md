# Schema Comparison: Adyuta vs Pusattraining Training Collections

## ULID Format
- **Adyuta**: 25 characters, regex `/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/`
- **Pusattraining**: 26 characters, regex `/^[0-9A-HJKMNP-TV-Z]{26}$/`

## Date Format
- **Adyuta**: `z.string().datetime({ precision: 0 })` - timezone offset NOT required
- **Pusattraining**: `z.string().datetime({ offset: true })` - timezone offset REQUIRED

## Collections
- **Adyuta**: `{ trainings, articles, guides, schedules }` - 4 collections
- **Pusattraining**: `{ pages, trainings, schedules, articles, services }` - 5 collections
  - Extra: `pages`, `services`

## Training-Specific Fields Comparison

### Adyuta Exclusive Fields:
- `categorySlug` - for categorization
- `definition` - long description of the training
- `glossary` - array of term definitions (min 3, max 10)
- `audience` - array of target participant groups
- `learningOutcomes` - array of learning outcomes
- `learningScope` - array of scope/material covered
- `prerequisites` - array of prerequisites
- `faq` - array of FAQ objects
- `relatedTrainingIds` - array of related training IDs (numeric)
- `contentStatus` - enum: editorial/verified/needs-review
- `reviewedAt` - optional date

### Pusattraining Exclusive Fields:
- `type` - literal 'training' discriminator
- `trainingSlug` - slug for training
- `slug` - URL slug
- `categoryIds` - array of category IDs (numeric)
- `image` - cover image path
- `hero` - nested object with:
  - `title` - hero title
  - `imageAlt` - alt text for hero image
  - `eyebrow` - section label
  - `certBadge` - certification badge label
  - `description` - hero description
  - `deliveryMode` - enum: online/offline/mixed
  - `ctaLabel` - call to action label
  - `ctaHref` - call to action href
  - `trustItems` - array of trust item objects
    - `icon` - icon SVG path
    - `label` - trust item label
- `price` - price string
- `priceNote` - price note
- `duration` - duration string
- `trainingId` - optional training ID reference
- `blocks` - full discriminated union with 15+ block types

## Block Structure Comparison

### Adyuta:
- Uses external `contentBlockSchema` from `./content/schemas/content-blocks.ts`
- 18 block types: heading, paragraph, list, table, code, cta, note, quote, steps, checklist, glossary, timeline, sourceLinks, documentList, statistics
- Blocks imported from separate file

### Pusattraining:
- Full discriminated union defined inline in schema
- 15+ block types including training-specific types:
  - `training-detail-intro`
  - `training-summary`
  - `training-content-section`
  - `training-faq`
  - `training-cta`
  - `training-schedule-list`
- Plus general blocks: benefits, reasons, faq, gallery, timeline, stats, cta, testimonials, home-hero, home-introduction, home-category-overview, home-benefits, home-upcoming-schedule, home-contact

## Schema.org Integration

### Adyuta:
- Uses `createPageGraph` and `createCourseGraph` from `src/lib/structured-data.ts`
- Supports: Organization, WebSite, WebPage, Course, CourseInstance, DefinedTerm, DefinedTermSet, FAQPage, HowTo
- Glossary generates `DefinedTerm` nodes from frontmatter `glossary` field

### Pusattraining:
- Uses `trainingPageJsonLd` from `src/lib/training-structured-data.ts`
- Supports: Organization, Course, CourseInstance, Event, Offer, WebPage, BreadcrumbList, FAQPage
- Hero section provides: title, description, price, delivery mode for schema.org Course
- Schedule data provides: startDate, endDate, status for Event schema.org

## Key Differences Summary

1. **ULID length**: 25 vs 26 characters
2. **Date format**: Adyuta allows offset-less dates; Pusattraining requires timezone offset
3. **Collection structure**: Pusattraining has 2 extra collections (pages, services)
4. **Training fields**: Pusattraining has more fields related to pricing, delivery mode, hero section, and trust items
5. **Block schemas**: Pusattraining has training-specific block types; Adyuta has more general content blocks
6. **Content focus**: Adyuta emphasizes glossary, audience, learning outcomes, prerequisites; Pusattraining emphasizes pricing, delivery mode, categories, and scheduling
