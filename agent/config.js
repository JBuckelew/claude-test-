/**
 * TechCrunch AI Blog Agent Configuration
 * Customize your blog voice, audience, and scraping preferences
 */

export const config = {
  // Scraper settings
  scraper: {
    // TechCrunch AI/ML category feed
    feedUrl: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    // Fallback: scrape the category page directly
    categoryUrl: 'https://techcrunch.com/category/artificial-intelligence/',
    // Maximum articles to fetch per run
    maxArticles: 10,
    // Only fetch articles from the last N hours
    maxAgeHours: 24,
  },

  // Blog output settings
  output: {
    directory: './blogs',
    // File naming: 'date' = 2024-01-15-title.md, 'slug' = title-slug.md
    fileNaming: 'date',
  },

  // CRE AI Studio Blog Persona
  persona: {
    name: 'CRE AI Studio',
    voice: 'conversational',

    // Your unique voice characteristics
    voiceGuide: `
      - Write like you're explaining to a smart friend over coffee
      - Use "we" and "you" to create connection
      - Break down complex AI concepts into digestible insights
      - Always tie back to real estate implications
      - Be enthusiastic but not hype-driven
      - Use concrete examples whenever possible
      - Keep paragraphs short and scannable
      - End with actionable takeaways
    `,

    // Audience context
    audience: {
      primary: 'Commercial Real Estate professionals interested in AI',
      segments: [
        'CRE Executives and Investors looking for strategic insights',
        'Operations and Tech teams seeking practical applications',
        'Property managers curious about AI automation',
        'Developers and analysts evaluating AI tools',
      ],
    },

    // How to frame AI news for CRE
    creContext: `
      When covering AI news, always consider:
      - How could this technology apply to property management?
      - What does this mean for CRE investment analysis?
      - Could this improve tenant experience or building operations?
      - Are there implications for real estate valuation or due diligence?
      - How might this affect commercial leasing or space utilization?
      - What's the ROI potential for CRE firms adopting this?
    `,

    // Blog post structure
    structure: {
      includeHook: true,        // Attention-grabbing opening
      includeTldr: true,        // Quick summary at top
      includeCreAngle: true,    // CRE-specific analysis section
      includeTakeaways: true,   // Actionable bullet points
      includeCallToAction: true, // Engagement prompt at end
      targetWordCount: 600,     // Aim for readable length
    },
  },

  // Claude API settings (for blog generation)
  claude: {
    model: 'claude-sonnet-4-20250514',
    maxTokens: 2000,
  },
};

export default config;
