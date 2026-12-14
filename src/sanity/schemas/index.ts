/**
 * Sanity CMS Schema Definitions (Reference Architecture)
 * Ready to mount in a Sanity Studio workspace when NEXT_PUBLIC_SANITY_PROJECT_ID is configured.
 * Until connected, the application serves strongly typed bilingual content from src/content/en.ts and src/content/am.ts.
 */

export const sanitySchemaTypes = [
  {
    name: "practiceArea",
    title: "Practice Area",
    type: "document",
    fields: [
      { name: "number", title: "Display Number", type: "string" },
      { name: "slug", title: "Slug", type: "slug", options: { source: "titleEn" } },
      { name: "titleEn", title: "Title (English)", type: "string" },
      { name: "titleAm", title: "Title (Amharic)", type: "string" },
      { name: "subtitleEn", title: "Subtitle (English)", type: "string" },
      { name: "subtitleAm", title: "Subtitle (Amharic)", type: "string" },
      { name: "summaryEn", title: "Summary (English)", type: "text" },
      { name: "summaryAm", title: "Summary (Amharic)", type: "text" },
      { name: "descriptionEn", title: "Description (English)", type: "text" },
      { name: "descriptionAm", title: "Description (Amharic)", type: "text" },
      { name: "keyMattersEn", title: "Key Matters (English)", type: "array", of: [{ type: "string" }] },
      { name: "keyMattersAm", title: "Key Matters (Amharic)", type: "array", of: [{ type: "string" }] },
    ],
  },
  {
    name: "insightArticle",
    title: "Legal Insight Article",
    type: "document",
    fields: [
      { name: "slug", title: "Slug", type: "slug", options: { source: "titleEn" } },
      { name: "publishedAt", title: "Published Date", type: "date" },
      { name: "categoryEn", title: "Category (English)", type: "string" },
      { name: "categoryAm", title: "Category (Amharic)", type: "string" },
      { name: "titleEn", title: "Title (English)", type: "string" },
      { name: "titleAm", title: "Title (Amharic)", type: "string" },
      { name: "excerptEn", title: "Excerpt (English)", type: "text" },
      { name: "excerptAm", title: "Excerpt (Amharic)", type: "text" },
      { name: "coverImage", title: "Cover Image", type: "image", options: { hotspot: true } },
      { name: "bodyEn", title: "Body (English)", type: "array", of: [{ type: "block" }] },
      { name: "bodyAm", title: "Body (Amharic)", type: "array", of: [{ type: "block" }] },
    ],
  },
  {
    name: "faqItem",
    title: "FAQ Item",
    type: "document",
    fields: [
      { name: "order", title: "Order", type: "number" },
      { name: "categoryEn", title: "Category (English)", type: "string" },
      { name: "categoryAm", title: "Category (Amharic)", type: "string" },
      { name: "questionEn", title: "Question (English)", type: "string" },
      { name: "questionAm", title: "Question (Amharic)", type: "string" },
      { name: "answerEn", title: "Answer (English)", type: "text" },
      { name: "answerAm", title: "Answer (Amharic)", type: "text" },
    ],
  },
  {
    name: "profileSettings",
    title: "Profile & Office Settings",
    type: "document",
    fields: [
      { name: "educationEn", title: "Education (English)", type: "text" },
      { name: "educationAm", title: "Education (Amharic)", type: "text" },
      { name: "admissionsEn", title: "Admissions (English)", type: "text" },
      { name: "admissionsAm", title: "Admissions (Amharic)", type: "text" },
      { name: "experienceEn", title: "Experience (English)", type: "text" },
      { name: "experienceAm", title: "Experience (Amharic)", type: "text" },
      { name: "portrait", title: "Verified Portrait", type: "image", options: { hotspot: true } },
    ],
  },
] as const;
