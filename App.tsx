import React, { useState, useCallback } from 'react';
import FileUpload from './components/FileUpload';
import DiagnosisReport from './components/DiagnosisReport';
import { analyzeHeartbeat } from './services/geminiService';
import type { Diagnosis } from './types';
import { HeartPulseIcon, AlertTriangleIcon } from './components/icons';

const sampleNormalReport: Diagnosis = {
  heartRate: '72 bpm',
  rhythm: 'Normal sinus rhythm',
  murmurs: 'None detected',
  extraSounds: 'S1 and S2 sounds are clear. No S3, S4, or other gallops detected.',
  probableDiagnosis: {
    condition: 'Normal Heart Sounds',
    confidence: 0.95,
    explanation: 'The recording exhibits a regular rhythm with clear S1 and S2 sounds. There are no audible murmurs, gallops, or other abnormalities, which is consistent with a healthy adult heart.',
  },
  potentialConditions: [],
  disclaimer: "This AI-generated analysis is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.",
};

const sampleAbnormalReport: Diagnosis = {
  heartRate: '85 bpm',
  rhythm: 'Regular rhythm',
  murmurs: 'Harsh, crescendo-decrescendo systolic ejection murmur best heard at the right upper sternal border.',
  extraSounds: 'Soft S2 sound. Possible ejection click noted.',
  probableDiagnosis: {
    condition: 'Possible Aortic Stenosis',
    confidence: 0.82,
    explanation: 'The characteristic systolic ejection murmur is a strong indicator of potential Aortic Stenosis. The location and quality of the sound are consistent with turbulent blood flow through a narrowed aortic valve.',
  },
  potentialConditions: [
    { condition: 'Aortic Sclerosis', description: 'Hardening of the aortic valve without significant obstruction. Can produce a similar murmur but is usually less harsh.' },
    { condition: 'Hypertrophic Cardiomyopathy', description: 'Thickening of the heart muscle which can also cause a systolic murmur due to outflow tract obstruction.' },
  ],
  disclaimer: "This AI-generated analysis is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.",
};


const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = useCallback((selectedFile: File) => {
    setFile(selectedFile);
    setDiagnosis(null);
    setError(null);
  }, []);

  const onRemoveFile = useCallback(() => {
    setFile(null);
    setDiagnosis(null);
    setError(null);
  }, []);
  
  const handleAnalyzeClick = useCallback(async () => {
    if (!file) {
      setError("Please upload an audio file first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setDiagnosis(null);

    try {
      const result = await analyzeHeartbeat(file);
      setDiagnosis(result);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [file]);

  const handleShowSample = (sample: Diagnosis) => {
    onRemoveFile();
    setDiagnosis(sample);
  };

  const showInitialState = !isLoading && !diagnosis && !error;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-slate-50/90 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-start">
                 <HeartPulseIcon className="h-8 w-8 text-teal-600" />
                 <h1 className="ml-3 text-2xl font-bold text-slate-900 tracking-tight">Cardio-Sound AI</h1>
            </div>
        </div>
      </header>
      
      <main className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl tracking-tight">
            Advanced Heart Sound Analysis
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Leverage AI to analyze cardiac audio files. Upload a recording to generate an educational report on key cardiological indicators.
          </p>
        </div>

        <div className="mt-12 max-w-xl mx-auto">
          { !diagnosis && (
            <>
              <FileUpload onFileUpload={handleFileUpload} isLoading={isLoading} selectedFile={file} onRemoveFile={onRemoveFile}/>

              { showInitialState && (
                <div className="mt-10 text-center">
                  <p className="text-sm font-medium text-slate-500 mb-3">Or try a sample analysis:</p>
                  <div className="flex justify-center gap-3">
                    <button onClick={() => handleShowSample(sampleNormalReport)} className="text-sm font-semibold text-teal-600 bg-teal-50 hover:bg-teal-100 rounded-full px-4 py-1.5 transition-colors">Normal Sinus Rhythm</button>
                    <button onClick={() => handleShowSample(sampleAbnormalReport)} className="text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-full px-4 py-1.5 transition-colors">Aortic Stenosis</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {file && !isLoading && !diagnosis && (
            <div className="mt-8 text-center">
                <button
                    onClick={handleAnalyzeClick}
                    disabled={isLoading}
                    className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-50 focus:ring-teal-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 animate-pulse-glow"
                >
                    {isLoading ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing...
                    </>
                    ) : (
                        <>
                            <HeartPulseIcon className="-ml-1 mr-2 h-5 w-5" />
                            Analyze Heartbeat
                        </>
                    )}
                </button>
            </div>
        )}

        {diagnosis && !isLoading && (
            <div className="mt-8 text-center">
                 <button
                    onClick={onRemoveFile}
                    className="inline-flex items-center justify-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-slate-600 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-50 focus:ring-slate-500 transition-colors"
                >
                    Analyze Another Recording
                </button>
            </div>
        )}
        
        {error && (
            <div className="mt-8 max-w-2xl mx-auto bg-red-50 border-l-4 border-red-500 text-red-800 p-4 rounded-lg" role="alert">
                <div className="flex">
                    <div className="py-1"><AlertTriangleIcon className="h-6 w-6 text-red-500 mr-4"/></div>
                    <div>
                        <p className="font-bold">Analysis Failed</p>
                        <p className="text-sm">{error}</p>
                    </div>
                </div>
            </div>
        )}
        <div className="max-w-4xl mx-auto">
          <DiagnosisReport diagnosis={diagnosis} isLoading={isLoading} />
        </div>
      </main>

      <footer className="text-center py-8 mt-16 border-t border-slate-200">
        <p className="text-sm text-slate-500 max-w-3xl mx-auto px-4">
          Disclaimer: This AI-powered tool is for informational and educational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment.
        </p>
      </footer>
    </div>
  );
};

export default App;