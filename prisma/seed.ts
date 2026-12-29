import "dotenv/config";
import crypto from "node:crypto";
import { PrismaClient, ContentType, PublishStatus, Role } from "@prisma/client";
import { enDictionary } from "../src/content/en";
import { amDictionary } from "../src/content/am";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function sectionsToHtml(sections: { heading: string; body: string[] }[]): string {
  return sections
    .map(
      (s) =>
        `<h2>${s.heading}</h2>\n` +
        s.body.map((p) => `<p>${p}</p>`).join("\n")
    )
    .join("\n");
}

async function main() {
  const adminEmail = (process.env.ADMIN_INITIAL_EMAIL || "").trim().toLowerCase();
  const adminPassword = (process.env.ADMIN_INITIAL_PASSWORD || "").trim();

  if (!adminEmail || !adminPassword) {
    throw new Error(
      "ADMIN_INITIAL_EMAIL and ADMIN_INITIAL_PASSWORD must be set in environment variables to seed the initial Super Admin."
    );
  }

  // 1. Seed Initial Super Admin (idempotent)
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Hana Tesfaye Debele",
      passwordHash: hashPassword(adminPassword),
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
  });

  // 2. Seed Categories
  const categoryData = [
    {
      slug: "corporate-law",
      nameEn: "Corporate Law",
      nameAm: "የኩባንያዎች ሕግ",
      scope: "ALL",
    },
    {
      slug: "commercial-law",
      nameEn: "Commercial Law",
      nameAm: "የንግድ ሕግ",
      scope: "ALL",
    },
    {
      slug: "contractual-matters",
      nameEn: "Contractual Matters",
      nameAm: "የውል ጉዳዮች",
      scope: "ALL",
    },
    {
      slug: "general-guidance",
      nameEn: "General Guidance",
      nameAm: "አጠቃላይ መመሪያ",
      scope: "ALL",
    },
  ];

  const categories = new Map<string, string>();
  for (const cat of categoryData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categories.set(cat.slug, record.id);
  }

  // 3. Seed Tags
  const tagData = [
    { slug: "ethiopian-law", nameEn: "Ethiopian Law", nameAm: "የኢትዮጵያ ሕግ" },
    { slug: "governance", nameEn: "Governance", nameAm: "አስተዳደር" },
    { slug: "contracts", nameEn: "Contracts", nameAm: "ውሎች" },
    { slug: "consultation", nameEn: "Consultation", nameAm: "ምክክር" },
  ];

  const tags = new Map<string, string>();
  for (const t of tagData) {
    const record = await prisma.tag.upsert({
      where: { slug: t.slug },
      update: {},
      create: t,
    });
    tags.set(t.slug, record.id);
  }

  // 4. Seed Media Assets
  const existingMedia = await prisma.mediaAsset.findMany();
  let insightsCoverId: string | undefined;
  let officeMediaId: string | undefined;

  if (existingMedia.length === 0) {
    const portrait = await prisma.mediaAsset.create({
      data: {
        filename: "hana-portrait.jpg",
        url: "/images/hana-portrait.jpg",
        mimeType: "image/jpeg",
        sizeBytes: 450000,
        category: "Portrait",
        altTextEn: "Hana Tesfaye Debele (LLB, LLM) — Attorney & Law Consultant",
        altTextAm: "ሀና ተስፋዬ ደበሌ (LLB, LLM) — ጠበቃ እና የሕግ አማካሪ",
        description: "Official editorial portrait of Hana Tesfaye Debele",
      },
    });
    void portrait;

    const office = await prisma.mediaAsset.create({
      data: {
        filename: "office-placeholder.jpg",
        url: "/images/office-placeholder.jpg",
        mimeType: "image/jpeg",
        sizeBytes: 721135,
        category: "Office",
        altTextEn: "Modern legal office interior",
        altTextAm: "ዘመናዊ የሕግ ቢሮ ውስጣዊ ገጽታ",
        description: "Editorial office interior placeholder",
      },
    });
    officeMediaId = office.id;

    const cover = await prisma.mediaAsset.create({
      data: {
        filename: "insights-cover.jpg",
        url: "/images/insights-cover.jpg",
        mimeType: "image/jpeg",
        sizeBytes: 662037,
        category: "Editorial",
        altTextEn: "Archival legal volumes and brass pen on walnut desk",
        altTextAm: "የሕግ መጻሕፍት እና ብዕር በጠረጴዛ ላይ",
        description: "Default editorial cover for Perspectives & Practical Notes",
      },
    });
    insightsCoverId = cover.id;
  } else {
    insightsCoverId = existingMedia.find((m) => m.filename === "insights-cover.jpg")?.id;
    officeMediaId = existingMedia.find((m) => m.filename === "office-placeholder.jpg")?.id;
  }

  // 5. Seed existing articles split properly into PERSPECTIVE, PRACTICAL_NOTE, and ARTICLE
  const enArticles = enDictionary.insightsPage.articles;
  const amArticles = amDictionary.insightsPage.articles;

  const seedMappings: {
    index: number;
    type: ContentType;
    categorySlug: string;
    legalTopic: string;
    featured: boolean;
    featuredHome: boolean;
    mediaId?: string;
    tagSlugs: string[];
  }[] = [
    {
      index: 0,
      type: ContentType.PRACTICAL_NOTE,
      categorySlug: "contractual-matters",
      legalTopic: "Commercial Contracts & Risk Allocation",
      featured: true,
      featuredHome: true,
      mediaId: insightsCoverId,
      tagSlugs: ["contracts", "ethiopian-law"],
    },
    {
      index: 1,
      type: ContentType.PERSPECTIVE,
      categorySlug: "corporate-law",
      legalTopic: "Corporate Governance",
      featured: true,
      featuredHome: true,
      mediaId: officeMediaId,
      tagSlugs: ["governance", "ethiopian-law"],
    },
    {
      index: 2,
      type: ContentType.PRACTICAL_NOTE,
      categorySlug: "general-guidance",
      legalTopic: "Consultation Preparation",
      featured: false,
      featuredHome: true,
      mediaId: insightsCoverId,
      tagSlugs: ["consultation"],
    },
  ];

  for (const map of seedMappings) {
    const enArt = enArticles[map.index];
    const amArt = amArticles[map.index];
    if (!enArt || !amArt) continue;

    const existing = await prisma.contentItem.findUnique({
      where: { slug: enArt.slug },
    });

    if (!existing) {
      await prisma.contentItem.create({
        data: {
          type: map.type,
          slug: enArt.slug,
          status: PublishStatus.PUBLISHED,
          featured: map.featured,
          featuredHome: map.featuredHome,
          readTimeMinutes: parseInt(enArt.readTime, 10) || 4,
          authorName: "Hana Tesfaye Debele (LLB, LLM)",
          authorId: adminUser.id,
          categoryId: categories.get(map.categorySlug),
          featuredImageId: map.mediaId,
          legalTopic: map.legalTopic,
          publishedAt: new Date(enArt.publishedAt),
          translations: {
            create: [
              {
                locale: "en",
                title: enArt.title,
                excerpt: enArt.excerpt,
                bodyHtml: sectionsToHtml(enArt.sections),
                seoTitle: enArt.title,
                seoDescription: enArt.excerpt,
              },
              {
                locale: "am",
                title: amArt.title,
                excerpt: amArt.excerpt,
                bodyHtml: sectionsToHtml(amArt.sections),
                seoTitle: amArt.title,
                seoDescription: amArt.excerpt,
              },
            ],
          },
          tags: {
            create: map.tagSlugs
              .map((s) => tags.get(s))
              .filter((id): id is string => Boolean(id))
              .map((tagId) => ({ tagId })),
          },
        },
      });
    }
  }

  // 6. Seed Website Pages from existing enDictionary and amDictionary
  const pageSeeds: {
    slug: string;
    title: string;
    enContent: unknown;
    amContent: unknown;
    enSeoTitle: string;
    enSeoDesc: string;
    amSeoTitle: string;
    amSeoDesc: string;
  }[] = [
    {
      slug: "home",
      title: "Homepage",
      enContent: enDictionary.home,
      amContent: amDictionary.home,
      enSeoTitle: enDictionary.meta.siteTitle,
      enSeoDesc: enDictionary.meta.siteDescription,
      amSeoTitle: amDictionary.meta.siteTitle,
      amSeoDesc: amDictionary.meta.siteDescription,
    },
    {
      slug: "about",
      title: "About Hana",
      enContent: enDictionary.about,
      amContent: amDictionary.about,
      enSeoTitle: `${enDictionary.about.eyebrow} | Hana Tesfaye`,
      enSeoDesc: enDictionary.about.subtitle,
      amSeoTitle: `${amDictionary.about.eyebrow} | ሀና ተስፋዬ ደበሌ`,
      amSeoDesc: amDictionary.about.subtitle,
    },
    {
      slug: "practice-areas",
      title: "Practice Areas",
      enContent: enDictionary.practicePage,
      amContent: amDictionary.practicePage,
      enSeoTitle: `${enDictionary.practicePage.eyebrow} | Hana Tesfaye`,
      enSeoDesc: enDictionary.practicePage.subtitle,
      amSeoTitle: `${amDictionary.practicePage.eyebrow} | ሀና ተስፋዬ ደበሌ`,
      amSeoDesc: amDictionary.practicePage.subtitle,
    },
    {
      slug: "approach",
      title: "Our Approach",
      enContent: enDictionary.approachPage,
      amContent: amDictionary.approachPage,
      enSeoTitle: `${enDictionary.approachPage.eyebrow} | Hana Tesfaye`,
      enSeoDesc: enDictionary.approachPage.subtitle,
      amSeoTitle: `${amDictionary.approachPage.eyebrow} | ሀና ተስፋዬ ደበሌ`,
      amSeoDesc: amDictionary.approachPage.subtitle,
    },
    {
      slug: "faq",
      title: "Frequently Asked Questions",
      enContent: enDictionary.faqPage,
      amContent: amDictionary.faqPage,
      enSeoTitle: `${enDictionary.faqPage.eyebrow} | Hana Tesfaye`,
      enSeoDesc: enDictionary.faqPage.subtitle,
      amSeoTitle: `${amDictionary.faqPage.eyebrow} | ሀና ተስፋዬ ደበሌ`,
      amSeoDesc: amDictionary.faqPage.subtitle,
    },
    {
      slug: "contact",
      title: "Contact & Consultation",
      enContent: enDictionary.contactPage,
      amContent: amDictionary.contactPage,
      enSeoTitle: `${enDictionary.contactPage.eyebrow} | Hana Tesfaye`,
      enSeoDesc: enDictionary.contactPage.subtitle,
      amSeoTitle: `${amDictionary.contactPage.eyebrow} | ሀና ተስፋዬ ደበሌ`,
      amSeoDesc: amDictionary.contactPage.subtitle,
    },
    {
      slug: "footer",
      title: "Footer Content",
      enContent: enDictionary.footer,
      amContent: amDictionary.footer,
      enSeoTitle: "",
      enSeoDesc: "",
      amSeoTitle: "",
      amSeoDesc: "",
    },
    {
      slug: "navigation",
      title: "Navigation Labels",
      enContent: enDictionary.nav,
      amContent: amDictionary.nav,
      enSeoTitle: "",
      enSeoDesc: "",
      amSeoTitle: "",
      amSeoDesc: "",
    },
  ];

  for (const p of pageSeeds) {
    const existingPage = await prisma.websitePage.findUnique({ where: { slug: p.slug } });
    if (!existingPage) {
      await prisma.websitePage.create({
        data: {
          slug: p.slug,
          title: p.title,
          status: PublishStatus.PUBLISHED,
          translations: {
            create: [
              {
                locale: "en",
                contentJson: JSON.stringify(p.enContent, null, 2),
                seoTitle: p.enSeoTitle,
                seoDescription: p.enSeoDesc,
              },
              {
                locale: "am",
                contentJson: JSON.stringify(p.amContent, null, 2),
                seoTitle: p.amSeoTitle,
                seoDescription: p.amSeoDesc,
              },
            ],
          },
        },
      });
    }
  }

  // 7. Seed General Settings
  const defaultSettings: Record<string, string> = {
    siteName: "Hana Tesfaye Debele (LLB, LLM)",
    siteNameAm: "ሀና ተስፋዬ ደበሌ",
    defaultSeoTitleEn: enDictionary.meta.siteTitle,
    defaultSeoDescriptionEn: enDictionary.meta.siteDescription,
    defaultSeoTitleAm: amDictionary.meta.siteTitle,
    defaultSeoDescriptionAm: amDictionary.meta.siteDescription,
    contactEmail: "info@hanatesfayelegal.com",
    contactPhone: "+251 95 533 3858",
    secondaryPhone: "+251 92 107 7915",
    whatsappNumber: "251921077915",
    telegramUsername: "Hana410",
    officeAddressEn:
      "Summit, next to Federal First Instance Court (on the left), Hewan Beauty Training Building, Office No. 110, Addis Ababa, Ethiopia",
    officeAddressAm:
      "ሰሚት ከፌደራል የመጀመሪያ ደረጃ ፍ/ቤት አጠገብ (በስተግራ) ሄዋን የውበት ማሰልጠኛ ያለበት ህንፃ ቢሮ ቁጥር 110፣ አዲስ አበባ",
    consultationRetentionDays: "365",
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
