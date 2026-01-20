import { useState } from 'react';
import './ContentGenerator.css';

const CONTENT_TEMPLATES = {
  toolReview: {
    name: 'AI Tool Review',
    icon: '🔍',
    description: 'Review and explain an AI tool',
    structure: ['Hook', 'Tool Introduction', 'Key Features', 'Demo/Use Case', 'Pros & Cons', 'Call to Action']
  },
  featureSpotlight: {
    name: 'Feature Spotlight',
    icon: '✨',
    description: 'Highlight a specific AI feature',
    structure: ['Attention Grabber', 'Feature Overview', 'How It Works', 'Real-World Application', 'Tips & Tricks', 'Wrap Up']
  },
  useCase: {
    name: 'Use Case Demo',
    icon: '💼',
    description: 'Show AI solving a real problem',
    structure: ['Problem Statement', 'Solution Introduction', 'Step-by-Step Demo', 'Results & Impact', 'Key Takeaways', 'Next Steps']
  },
  tutorial: {
    name: 'Quick Tutorial',
    icon: '📚',
    description: 'Teach how to use AI effectively',
    structure: ['What You\'ll Learn', 'Prerequisites', 'Step 1', 'Step 2', 'Step 3', 'Summary & Resources']
  },
  comparison: {
    name: 'Tool Comparison',
    icon: '⚖️',
    description: 'Compare multiple AI tools',
    structure: ['Introduction', 'Tool A Overview', 'Tool B Overview', 'Head-to-Head', 'Verdict', 'Recommendation']
  }
};

const VIDEO_FORMATS = {
  linkedin: { name: 'LinkedIn', aspectRatio: '1:1', maxDuration: '10 min', icon: '💼' },
  linkedinWide: { name: 'LinkedIn (Wide)', aspectRatio: '16:9', maxDuration: '10 min', icon: '💼' },
  youtube: { name: 'YouTube', aspectRatio: '16:9', maxDuration: 'Unlimited', icon: '▶️' },
  shorts: { name: 'Shorts/Reels', aspectRatio: '9:16', maxDuration: '60 sec', icon: '📱' },
  creaiStudio: { name: 'CRE AI Studio', aspectRatio: '16:9', maxDuration: 'Unlimited', icon: '🏢' }
};

export default function ContentGenerator({ transcript, onContentGenerated }) {
  const [selectedTemplate, setSelectedTemplate] = useState('toolReview');
  const [selectedFormat, setSelectedFormat] = useState('linkedin');
  const [apiKey, setApiKey] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [targetAudience, setTargetAudience] = useState('CRE professionals');
  const [tone, setTone] = useState('professional');
  const [duration, setDuration] = useState('60');

  const generateContent = async () => {
    if (!transcript) {
      alert('Please provide content via voice or text first.');
      return;
    }

    setIsGenerating(true);

    const template = CONTENT_TEMPLATES[selectedTemplate];
    const format = VIDEO_FORMATS[selectedFormat];

    // Build the prompt for AI content generation
    const prompt = buildPrompt(transcript, template, format);

    if (apiKey) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: `You are an expert video script writer specializing in AI educational content for ${targetAudience}. Create engaging, ${tone} content that is informative yet accessible. Format your response as JSON.`
              },
              { role: 'user', content: prompt }
            ],
            temperature: 0.7
          })
        });

        const data = await response.json();
        if (data.choices?.[0]?.message?.content) {
          const content = parseAIResponse(data.choices[0].message.content, template);
          setGeneratedContent(content);
          onContentGenerated?.(content);
        }
      } catch (error) {
        console.error('Error generating content:', error);
        // Fall back to template-based generation
        const content = generateTemplateContent(transcript, template, format);
        setGeneratedContent(content);
        onContentGenerated?.(content);
      }
    } else {
      // Generate content using templates without AI
      const content = generateTemplateContent(transcript, template, format);
      setGeneratedContent(content);
      onContentGenerated?.(content);
    }

    setIsGenerating(false);
  };

  const buildPrompt = (input, template, format) => {
    return `Create a video script for the following AI topic:

Topic/Input: "${input}"

Video Format: ${format.name} (${format.aspectRatio}, max ${format.maxDuration})
Content Type: ${template.name}
Target Duration: ${duration} seconds
Target Audience: ${targetAudience}
Tone: ${tone}

Structure your response following these sections: ${template.structure.join(', ')}

Return a JSON object with:
{
  "title": "Catchy video title",
  "hook": "Opening hook (first 3 seconds)",
  "sections": [
    {
      "name": "Section name",
      "script": "What to say",
      "duration": seconds,
      "visualSuggestion": "What to show on screen",
      "textOverlay": "Key text to display"
    }
  ],
  "callToAction": "Ending CTA",
  "hashtags": ["relevant", "hashtags"],
  "thumbnailIdea": "Thumbnail description"
}`;
  };

  const parseAIResponse = (response, template) => {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.log('Could not parse AI response as JSON, using template');
    }
    return generateTemplateContent(transcript, template, VIDEO_FORMATS[selectedFormat]);
  };

  const generateTemplateContent = (input, template, format) => {
    const words = input.split(' ');
    const topic = words.slice(0, 10).join(' ');

    return {
      title: `${template.name}: ${topic}...`,
      hook: `Did you know that AI can ${words.slice(0, 5).join(' ')}? Let me show you!`,
      sections: template.structure.map((section, idx) => ({
        name: section,
        script: generateSectionScript(section, input, idx),
        duration: Math.floor(parseInt(duration) / template.structure.length),
        visualSuggestion: getSectionVisual(section),
        textOverlay: section
      })),
      callToAction: 'Follow for more AI insights! Comment with your questions below.',
      hashtags: ['#AI', '#TechTips', '#Innovation', '#CRE', '#AITools'],
      thumbnailIdea: `Bold text "${topic.slice(0, 20)}..." with AI-themed background`
    };
  };

  const generateSectionScript = (section, input, index) => {
    const scripts = {
      'Hook': `Here's something that will change how you think about AI...`,
      'Tool Introduction': `Today I want to share ${input.slice(0, 100)}...`,
      'Key Features': `The main features that make this powerful are...`,
      'Demo/Use Case': `Let me show you exactly how this works in practice...`,
      'Pros & Cons': `Now let's talk about what's great and what could be better...`,
      'Call to Action': `If you found this helpful, make sure to follow for more AI content!`,
      'Attention Grabber': `Stop scrolling! This AI feature will save you hours...`,
      'Feature Overview': `This feature allows you to ${input.slice(0, 80)}...`,
      'How It Works': `Here's exactly how this works behind the scenes...`,
      'Real-World Application': `In the real world, you can use this to...`,
      'Tips & Tricks': `Pro tip: combine this with other tools for maximum impact...`,
      'Wrap Up': `That's how you can leverage AI to work smarter, not harder.`,
      'Problem Statement': `One of the biggest challenges we face is...`,
      'Solution Introduction': `AI provides a powerful solution: ${input.slice(0, 60)}...`,
      'Step-by-Step Demo': `First, you'll want to... Then... Finally...`,
      'Results & Impact': `The results speak for themselves...`,
      'Key Takeaways': `Remember these three things...`,
      'Next Steps': `Ready to try this yourself? Here's how to get started...`,
    };
    return scripts[section] || `Let's dive into ${section.toLowerCase()}...`;
  };

  const getSectionVisual = (section) => {
    const visuals = {
      'Hook': 'Eye-catching animation or surprising statistic',
      'Tool Introduction': 'Tool logo and interface screenshot',
      'Key Features': 'Feature list with icons',
      'Demo/Use Case': 'Screen recording of tool in action',
      'Pros & Cons': 'Split screen comparison graphic',
      'Call to Action': 'Subscribe/follow button animation',
    };
    return visuals[section] || 'Relevant B-roll or graphics';
  };

  return (
    <div className="content-generator">
      <div className="generator-header">
        <h3>Content Generator</h3>
        <p>Configure your video content settings</p>
      </div>

      <div className="generator-grid">
        <div className="config-section">
          <h4>Content Template</h4>
          <div className="template-options">
            {Object.entries(CONTENT_TEMPLATES).map(([key, template]) => (
              <button
                key={key}
                className={`template-btn ${selectedTemplate === key ? 'active' : ''}`}
                onClick={() => setSelectedTemplate(key)}
              >
                <span className="template-icon">{template.icon}</span>
                <span className="template-name">{template.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="config-section">
          <h4>Video Format</h4>
          <div className="format-options">
            {Object.entries(VIDEO_FORMATS).map(([key, format]) => (
              <button
                key={key}
                className={`format-btn ${selectedFormat === key ? 'active' : ''}`}
                onClick={() => setSelectedFormat(key)}
              >
                <span>{format.icon}</span>
                <span>{format.name}</span>
                <span className="format-ratio">{format.aspectRatio}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="config-section">
          <h4>Video Settings</h4>
          <div className="settings-row">
            <label>
              Target Duration (seconds)
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                min="15"
                max="600"
              />
            </label>
            <label>
              Target Audience
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="e.g., CRE professionals"
              />
            </label>
            <label>
              Tone
              <select value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="professional">Professional</option>
                <option value="casual">Casual & Friendly</option>
                <option value="educational">Educational</option>
                <option value="energetic">Energetic & Exciting</option>
                <option value="authoritative">Authoritative</option>
              </select>
            </label>
          </div>
        </div>

        <div className="config-section">
          <h4>AI Enhancement (Optional)</h4>
          <p className="api-note">Add your OpenAI API key for AI-powered script generation</p>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-... (optional)"
            className="api-input"
          />
        </div>
      </div>

      <button
        className="generate-btn"
        onClick={generateContent}
        disabled={!transcript || isGenerating}
      >
        {isGenerating ? (
          <>
            <span className="spinner"></span>
            Generating Content...
          </>
        ) : (
          <>
            ✨ Generate Video Content
          </>
        )}
      </button>

      {generatedContent && (
        <div className="generated-content">
          <h3>{generatedContent.title}</h3>

          <div className="content-section">
            <h4>🎬 Hook</h4>
            <p>{generatedContent.hook}</p>
          </div>

          <div className="content-section">
            <h4>📝 Script Sections</h4>
            {generatedContent.sections.map((section, idx) => (
              <div key={idx} className="script-section">
                <div className="section-header">
                  <span className="section-name">{section.name}</span>
                  <span className="section-duration">{section.duration}s</span>
                </div>
                <p className="section-script">{section.script}</p>
                <div className="section-meta">
                  <span>📺 {section.visualSuggestion}</span>
                  <span>💬 "{section.textOverlay}"</span>
                </div>
              </div>
            ))}
          </div>

          <div className="content-section">
            <h4>📢 Call to Action</h4>
            <p>{generatedContent.callToAction}</p>
          </div>

          <div className="content-section">
            <h4>#️⃣ Hashtags</h4>
            <div className="hashtags">
              {generatedContent.hashtags.map((tag, idx) => (
                <span key={idx} className="hashtag">{tag}</span>
              ))}
            </div>
          </div>

          <div className="content-section">
            <h4>🖼️ Thumbnail Idea</h4>
            <p>{generatedContent.thumbnailIdea}</p>
          </div>
        </div>
      )}
    </div>
  );
}
