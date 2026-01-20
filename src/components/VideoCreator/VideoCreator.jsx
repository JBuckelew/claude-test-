import { useState } from 'react';
import VoiceRecorder from './VoiceRecorder';
import ContentGenerator from './ContentGenerator';
import VideoPreview from './VideoPreview';
import './VideoCreator.css';

const STEPS = [
  { id: 'input', name: 'Voice/Text Input', icon: '🎤' },
  { id: 'generate', name: 'Generate Content', icon: '✨' },
  { id: 'preview', name: 'Preview & Export', icon: '🎬' }
];

export default function VideoCreator() {
  const [currentStep, setCurrentStep] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [audioBlob, setAudioBlob] = useState(null);
  const [generatedContent, setGeneratedContent] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState({ name: 'LinkedIn', aspectRatio: '1:1' });

  const handleTranscript = (text) => {
    setTranscript(text);
  };

  const handleAudioReady = (blob) => {
    setAudioBlob(blob);
  };

  const handleContentGenerated = (content) => {
    setGeneratedContent(content);
    // Automatically move to preview step
    setCurrentStep(2);
  };

  const goToStep = (stepIndex) => {
    // Allow going back to any step, but forward only if prerequisites are met
    if (stepIndex < currentStep) {
      setCurrentStep(stepIndex);
    } else if (stepIndex === 1 && transcript) {
      setCurrentStep(stepIndex);
    } else if (stepIndex === 2 && generatedContent) {
      setCurrentStep(stepIndex);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return !!transcript;
      case 1: return !!generatedContent;
      default: return false;
    }
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1 && canProceed()) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const resetWorkflow = () => {
    setCurrentStep(0);
    setTranscript('');
    setAudioBlob(null);
    setGeneratedContent(null);
  };

  return (
    <div className="video-creator">
      <div className="creator-header">
        <h1>AI Video Creator</h1>
        <p>Create engaging video content about AI tools, features, and use cases</p>
      </div>

      <div className="progress-steps">
        {STEPS.map((step, index) => (
          <div
            key={step.id}
            className={`step ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
            onClick={() => goToStep(index)}
          >
            <div className="step-icon">
              {index < currentStep ? '✓' : step.icon}
            </div>
            <div className="step-info">
              <span className="step-number">Step {index + 1}</span>
              <span className="step-name">{step.name}</span>
            </div>
            {index < STEPS.length - 1 && <div className="step-connector" />}
          </div>
        ))}
      </div>

      <div className="creator-content">
        {currentStep === 0 && (
          <div className="step-content">
            <div className="step-header">
              <h2>Step 1: Share Your Idea</h2>
              <p>Record your voice or type your content about an AI tool, feature, or use case</p>
            </div>
            <VoiceRecorder
              onTranscript={handleTranscript}
              onAudioReady={handleAudioReady}
            />
            {transcript && (
              <div className="step-actions">
                <button className="next-btn" onClick={handleNext}>
                  Continue to Content Generation →
                </button>
              </div>
            )}
          </div>
        )}

        {currentStep === 1 && (
          <div className="step-content">
            <div className="step-header">
              <h2>Step 2: Generate Content</h2>
              <p>Configure your video settings and generate a script</p>
            </div>

            {transcript && (
              <div className="input-summary">
                <h4>Your Input:</h4>
                <p>{transcript}</p>
              </div>
            )}

            <ContentGenerator
              transcript={transcript}
              onContentGenerated={handleContentGenerated}
            />

            <div className="step-actions">
              <button className="back-btn" onClick={handleBack}>
                ← Back
              </button>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="step-content">
            <div className="step-header">
              <h2>Step 3: Preview & Export</h2>
              <p>Preview your video and export it for LinkedIn or CRE AI Studio</p>
            </div>

            <VideoPreview
              content={generatedContent}
              format={selectedFormat}
              audioBlob={audioBlob}
            />

            <div className="step-actions">
              <button className="back-btn" onClick={handleBack}>
                ← Back to Edit Content
              </button>
              <button className="reset-btn" onClick={resetWorkflow}>
                🔄 Start New Video
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="creator-footer">
        <div className="tips-section">
          <h4>💡 Tips for Great AI Content</h4>
          <ul>
            <li>Start with a hook that captures attention in the first 3 seconds</li>
            <li>Focus on one specific tool, feature, or use case per video</li>
            <li>Show real-world applications relevant to your audience</li>
            <li>Keep videos concise - 60-90 seconds works great for LinkedIn</li>
            <li>End with a clear call-to-action</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
