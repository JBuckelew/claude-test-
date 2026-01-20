import { useState, useRef } from 'react';
import './VoiceRecorder.css';

export default function VoiceRecorder({ onTranscript, onAudioReady }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [inputMethod, setInputMethod] = useState('voice'); // 'voice' or 'text'
  const [textInput, setTextInput] = useState('');

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        onAudioReady?.(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      // Start speech recognition for real-time transcription
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        let finalTranscript = '';

        recognitionRef.current.onresult = (event) => {
          let interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript + ' ';
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          setTranscript(finalTranscript + interimTranscript);
        };

        recognitionRef.current.start();
      }

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      recognitionRef.current?.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);

      if (transcript) {
        onTranscript?.(transcript);
      }
    }
  };

  const handleTextSubmit = () => {
    if (textInput.trim()) {
      setTranscript(textInput);
      onTranscript?.(textInput);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const clearRecording = () => {
    setAudioURL(null);
    setTranscript('');
    setRecordingTime(0);
    setTextInput('');
  };

  return (
    <div className="voice-recorder">
      <div className="input-method-toggle">
        <button
          className={`toggle-btn ${inputMethod === 'voice' ? 'active' : ''}`}
          onClick={() => setInputMethod('voice')}
        >
          🎤 Voice Recording
        </button>
        <button
          className={`toggle-btn ${inputMethod === 'text' ? 'active' : ''}`}
          onClick={() => setInputMethod('text')}
        >
          ⌨️ Text Input
        </button>
      </div>

      {inputMethod === 'voice' ? (
        <div className="voice-input-section">
          <div className="recorder-controls">
            {!isRecording ? (
              <button className="record-btn" onClick={startRecording}>
                <span className="record-icon">●</span>
                Start Recording
              </button>
            ) : (
              <button className="stop-btn" onClick={stopRecording}>
                <span className="stop-icon">■</span>
                Stop Recording
              </button>
            )}

            {(audioURL || transcript) && (
              <button className="clear-btn" onClick={clearRecording}>
                Clear
              </button>
            )}
          </div>

          {isRecording && (
            <div className="recording-indicator">
              <span className="pulse"></span>
              Recording... {formatTime(recordingTime)}
            </div>
          )}

          {audioURL && (
            <div className="audio-preview">
              <h4>Audio Preview</h4>
              <audio controls src={audioURL} />
            </div>
          )}

          {transcript && (
            <div className="transcript-preview">
              <h4>Transcript</h4>
              <p>{transcript}</p>
            </div>
          )}

          {!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) && (
            <p className="warning">
              Note: Real-time transcription is not supported in this browser.
              Your audio will still be recorded.
            </p>
          )}
        </div>
      ) : (
        <div className="text-input-section">
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Describe the AI tool, feature, or use case you want to create content about...

Example: 'I want to talk about how ChatGPT's new memory feature can help commercial real estate professionals track client preferences across multiple conversations, saving time on follow-up meetings.'"
            rows={8}
          />
          <button
            className="submit-btn"
            onClick={handleTextSubmit}
            disabled={!textInput.trim()}
          >
            Use This Content
          </button>

          {transcript && inputMethod === 'text' && (
            <div className="transcript-preview">
              <h4>Content Ready</h4>
              <p>{transcript}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
