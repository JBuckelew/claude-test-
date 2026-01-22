/**
 * Mock data for testing and demos when network is unavailable
 */

export const mockArticles = [
  {
    title: "OpenAI launches new enterprise features for ChatGPT",
    url: "https://techcrunch.com/2024/01/15/openai-launches-enterprise-features-chatgpt/",
    publishedAt: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    author: "Kyle Wiggers",
    summary: "OpenAI announced a suite of new enterprise features for ChatGPT, including advanced admin controls, enhanced security, and custom model fine-tuning capabilities. The updates are designed to make ChatGPT more appealing to large organizations that need strict data governance and compliance features.",
    content: "OpenAI announced a suite of new enterprise features for ChatGPT today, aimed at making the AI chatbot more attractive to large organizations. The new features include advanced admin controls that allow IT departments to manage user access and permissions, enhanced security features with SOC 2 Type II compliance, and the ability to fine-tune models on company-specific data. The company says these updates address the top requests from enterprise customers who want to use ChatGPT but have concerns about data privacy and security. Pricing for the enterprise tier starts at $60 per user per month.",
    categories: ["AI", "Enterprise", "ChatGPT", "OpenAI"],
    source: "TechCrunch",
  },
  {
    title: "Anthropic raises $2B to accelerate AI safety research",
    url: "https://techcrunch.com/2024/01/15/anthropic-raises-2b-ai-safety/",
    publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    author: "Devin Coldewey",
    summary: "Anthropic, the AI safety company behind Claude, has raised $2 billion in a new funding round led by Google and Spark Capital. The company plans to use the funds to expand its research team and develop more advanced AI systems with built-in safety measures.",
    content: "Anthropic announced today that it has raised $2 billion in a new funding round, bringing its total funding to over $6 billion. The round was led by Google, which previously invested $500 million in the company, along with Spark Capital and existing investors. Anthropic says it will use the funds to accelerate its AI safety research and expand its team of researchers and engineers. The company is known for its Claude AI assistant, which competes with OpenAI's ChatGPT. Anthropic's approach emphasizes 'constitutional AI' - training models to be helpful, harmless, and honest through a set of principles.",
    categories: ["AI", "Funding", "Anthropic", "AI Safety"],
    source: "TechCrunch",
  },
  {
    title: "Real estate startup uses AI to predict commercial property values",
    url: "https://techcrunch.com/2024/01/15/ai-commercial-real-estate-valuation/",
    publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    author: "Christine Hall",
    summary: "A new startup called PropAI is using machine learning to predict commercial real estate values with unprecedented accuracy. The company claims its models can forecast property values 6-12 months out with 95% accuracy by analyzing satellite imagery, foot traffic data, and economic indicators.",
    content: "PropAI, a startup founded by former Google engineers and commercial real estate veterans, has emerged from stealth with $15 million in seed funding. The company has built AI models that analyze diverse data sources including satellite imagery, mobile location data, economic indicators, and lease records to predict commercial property values. In backtesting, PropAI claims its models achieved 95% accuracy in predicting property values 6-12 months ahead. The startup is initially focused on office and retail properties in major US metros. CEO Maria Chen says the tool can help investors identify undervalued properties and time their acquisitions more effectively.",
    categories: ["AI", "Real Estate", "Startups", "PropTech"],
    source: "TechCrunch",
  },
  {
    title: "Microsoft integrates Copilot into building management systems",
    url: "https://techcrunch.com/2024/01/15/microsoft-copilot-building-management/",
    publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    author: "Frederic Lardinois",
    summary: "Microsoft announced partnerships with major building management system providers to integrate its Copilot AI assistant. Building operators will be able to use natural language to control HVAC systems, analyze energy usage, and optimize building operations.",
    content: "Microsoft today announced that its Copilot AI assistant is coming to commercial building management systems through partnerships with Johnson Controls, Honeywell, and Siemens. The integration will allow building operators and facility managers to interact with building systems using natural language. For example, a facility manager could say 'reduce energy usage on the 5th floor this weekend' and Copilot would automatically adjust HVAC settings and lighting schedules. Microsoft says the AI can also proactively identify inefficiencies and suggest optimizations. The feature will be available to Microsoft 365 enterprise customers starting in Q2.",
    categories: ["AI", "Microsoft", "Building Tech", "Enterprise"],
    source: "TechCrunch",
  },
  {
    title: "Google DeepMind unveils AI that can design entire buildings",
    url: "https://techcrunch.com/2024/01/15/deepmind-ai-building-design/",
    publishedAt: new Date(Date.now() - 18 * 60 * 60 * 1000), // 18 hours ago
    author: "Kyle Wiggers",
    summary: "Google DeepMind has developed an AI system that can generate complete building designs from text descriptions. The system considers structural engineering, energy efficiency, and local building codes to create viable architectural plans.",
    content: "Google DeepMind researchers have unveiled a new AI system that can generate complete building designs from natural language descriptions. The system, called ArchitectGPT, was trained on millions of architectural plans, building codes, and engineering specifications. Given a prompt like 'design a 50,000 square foot office building optimized for collaboration,' the AI generates detailed floor plans, structural designs, and even MEP (mechanical, electrical, plumbing) layouts. The researchers say the system considers local building codes, structural engineering requirements, and energy efficiency goals. While the team emphasizes the AI is meant to augment architects rather than replace them, the technology could significantly speed up the early design process.",
    categories: ["AI", "Architecture", "DeepMind", "Google"],
    source: "TechCrunch",
  },
];

export default mockArticles;
