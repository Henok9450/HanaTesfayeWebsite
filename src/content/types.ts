export interface PracticeAreaItem {
  id: string;
  number: string;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  scopeNote: string;
  keyMatters: string[];
}

export interface InsightArticle {
  slug: string;
  category: string;
  publishedAt: string;
  readTime: string;
  title: string;
  excerpt: string;
  coverImage: string;
  coverAlt: string;
  authorNote: string;
  sections: {
    heading: string;
    body: string[];
  }[];
}

export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface ApproachStep {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
}

export interface SiteDictionary {
  meta: {
    siteTitle: string;
    siteDescription: string;
    keywords: string[];
  };
  nav: {
    home: string;
    about: string;
    practiceAreas: string;
    approach: string;
    insights: string;
    faq: string;
    contact: string;
    bookConsultation: string;
    languageLabel: string;
    openMenu: string;
    closeMenu: string;
  };
  common: {
    brandName: string;
    brandTitle: string;
    location: string;
    positioning: string;
    placeholderTag: string;
    portraitPlaceholderCaption: string;
    officePlaceholderCaption: string;
    learnMore: string;
    viewAll: string;
    backToInsights: string;
    readArticle: string;
    requestConsultation: string;
    exploreServices: string;
    whatsappCta: string;
    whatsappNotConfigured: string;
    whatsappPrefill: string;
    telegramCta: string;
    viewOnMap: string;
    editableNotice: string;
  };
  home: {
    heroEyebrow: string;
    heroHeadline: string;
    heroSubheadline: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    philosophyEyebrow: string;
    philosophyTitle: string;
    philosophyBody: string;
    values: { title: string; description: string }[];
    practiceEyebrow: string;
    practiceTitle: string;
    practiceIntro: string;
    aboutPreviewEyebrow: string;
    aboutPreviewTitle: string;
    aboutPreviewBody: string;
    aboutPreviewCta: string;
    approachEyebrow: string;
    approachTitle: string;
    approachIntro: string;
    insightsEyebrow: string;
    insightsTitle: string;
    insightsIntro: string;
    faqEyebrow: string;
    faqTitle: string;
    faqIntro: string;
    ctaBandEyebrow: string;
    ctaBandTitle: string;
    ctaBandBody: string;
    ctaBandButton: string;
  };
  about: {
    eyebrow: string;
    title: string;
    subtitle: string;
    introTitle: string;
    introParagraphs: string[];
    credentialsTitle: string;
    credentialsNote: string;
    educationLabel: string;
    educationValue: string;
    admissionsLabel: string;
    admissionsValue: string;
    experienceLabel: string;
    experienceValue: string;
    languagesLabel: string;
    languagesValue: string;
    valuesTitle: string;
    values: { title: string; description: string }[];
    ctaTitle: string;
    ctaBody: string;
  };
  practicePage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    scopeDisclaimer: string;
    keyMattersHeading: string;
    items: PracticeAreaItem[];
  };
  approachPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    introTitle: string;
    introBody: string;
    steps: ApproachStep[];
    principlesTitle: string;
    principles: { title: string; description: string }[];
  };
  insightsPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    allCategories: string;
    emptyState: string;
    disclaimer: string;
    articles: InsightArticle[];
  };
  faqPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    allCategories: string;
    stillHaveQuestionsTitle: string;
    stillHaveQuestionsBody: string;
    items: FAQItem[];
  };
  contactPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    officeDetailsTitle: string;
    addressLabel: string;
    hoursLabel: string;
    emailLabel: string;
    phoneLabel: string;
    whatsappLabel: string;
    telegramLabel: string;
    contactNotConfigured: string;
    confidentialityTitle: string;
    confidentialityBody: string;
    formTitle: string;
    formSubtitle: string;
    fields: {
      fullName: string;
      fullNamePlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      preferredLanguage: string;
      languageOptions: { value: string; label: string }[];
      serviceCategory: string;
      serviceOptions: { value: string; label: string }[];
      preferredDate: string;
      enquiry: string;
      enquiryPlaceholder: string;
      enquiryNote: string;
      submit: string;
      submitting: string;
    };
    validation: {
      fullNameRequired: string;
      phoneRequired: string;
      phoneInvalid: string;
      languageRequired: string;
      serviceRequired: string;
      dateRequired: string;
      enquiryTooLong: string;
    };
    states: {
      successTitle: string;
      successBody: string;
      resetButton: string;
      errorTitle: string;
      errorBody: string;
    };
  };
  privacyPage: {
    eyebrow: string;
    title: string;
    lastUpdated: string;
    intro: string;
    sections: { heading: string; paragraphs: string[] }[];
  };
  disclaimerPage: {
    eyebrow: string;
    title: string;
    lastUpdated: string;
    intro: string;
    sections: { heading: string; paragraphs: string[] }[];
  };
  footer: {
    tagline: string;
    navigationHeading: string;
    legalHeading: string;
    contactHeading: string;
    privacyPolicy: string;
    legalDisclaimer: string;
    copyright: string;
    reviewNotice: string;
  };
}
