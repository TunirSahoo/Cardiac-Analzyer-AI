import React, { useState, useEffect } from 'react';
import type { Diagnosis } from '../types';
import { AlertTriangleIcon, HeartPulseIcon, StethoscopeIcon, WaveformIcon } from './icons';

interface DiagnosisReportProps {
  diagnosis: Diagnosis | null;
  isLoading: boolean;
}

const ConfidenceMeter: React.FC<{ confidence: number }> = ({ confidence }) => {
  const [displayPercent, setDisplayPercent] = useState(0);
  
  const targetPercent = Math.round(confidence * 100);
  
  const isAbnormal = confidence > 0;
  const confidenceColorClass = targetPercent > 70 && isAbnormal ? 'bg-red-500' : targetPercent > 40 && isAbnormal ? 'bg-orange-500' : 'bg-teal-500';
  const confidenceTextColorClass = targetPercent > 70 && isAbnormal ? 'text-red-600' : targetPercent > 40 && isAbnormal ? 'text-orange-500' : 'text-teal-600';

  useEffect(() => {
    let startTimestamp: number | null = null;
    const animationDuration = 1200;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / animationDuration, 1);
      setDisplayPercent(Math.floor(progress * targetPercent));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [confidence, targetPercent]);

  return (
    <div className="relative flex flex-col items-center justify-center w-28 h-28">
      <div className="relative w-full h-full bg-slate-200 rounded-lg overflow-hidden">
        {/* Fill element */}
        <div 
            className={`absolute bottom-0 left-0 right-0 ${confidenceColorClass} transition-colors duration-500`}
            style={{ height: `${displayPercent}%` }}
        />
        {/* Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 backdrop-blur-sm">
             <span className={`text-3xl font-bold ${confidenceTextColorClass}`}>{displayPercent}%</span>
             <span className="text-xs font-semibold text-slate-500 -mt-1">Confidence</span>
        </div>
      </div>
    </div>
  );
};


const SkeletonLoader: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`bg-slate-200 rounded-md ${className}`} />
);

const ReportCard: React.FC<{ title: string; children: React.ReactNode; icon?: React.ReactNode; }> = ({ title, children, icon }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 transition-shadow duration-300 hover:shadow-md h-full">
            <div className="p-5 sm:p-6">
                <div className="flex items-center mb-4">
                    {icon && <div className="mr-3 text-teal-600">{icon}</div>}
                    <h3 className="text-base font-semibold text-slate-800 leading-6">{title}</h3>
                </div>
                {children}
            </div>
        </div>
    );
};


const DiagnosisReport: React.FC<DiagnosisReportProps> = ({ diagnosis, isLoading }) => {
  if (isLoading) {
    return (
      <div className="w-full mt-12 space-y-6 animate-pulse">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-start justify-between">
                <div className="w-full">
                    <SkeletonLoader className="w-1/3 h-4 mb-3" />
                    <SkeletonLoader className="w-3/4 h-8 mb-4" />
                    <SkeletonLoader className="w-full h-4 mb-2" />
                    <SkeletonLoader className="w-5/6 h-4" />
                </div>
                <div className="flex-shrink-0 ml-6">
                    <div className="w-28 h-28 rounded-lg bg-slate-200" />
                </div>
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
              <SkeletonLoader className="w-1/2 h-5"/>
              <SkeletonLoader className="w-full h-4"/>
              <SkeletonLoader className="w-3/4 h-4"/>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
              <SkeletonLoader className="w-1/2 h-5"/>
              <SkeletonLoader className="w-full h-4"/>
              <SkeletonLoader className="w-3/4 h-4"/>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-5">
            <SkeletonLoader className="w-1/3 h-5 mb-2"/>
            <SkeletonLoader className="w-full h-4"/>
            <SkeletonLoader className="w-1/2 h-4"/>
            <hr className="my-3 border-slate-200"/>
            <SkeletonLoader className="w-1/4 h-5 mb-2"/>
            <SkeletonLoader className="w-full h-4"/>
        </div>
      </div>
    );
  }

  if (!diagnosis) {
    return null;
  }

  const isNormalFinding = diagnosis.probableDiagnosis.condition.toLowerCase().includes('normal') || diagnosis.probableDiagnosis.condition.toLowerCase().includes('not a heartbeat');
  const probableDiagnosisAccent = isNormalFinding ? 'border-t-teal-500' : 'border-t-red-500';

  return (
    <div className="w-full mt-12 space-y-6">
      <div className={`report-item bg-white rounded-xl shadow-lg border-t-8 ${probableDiagnosisAccent}`}>
          <div className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Probable Diagnosis</p>
                    <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">{diagnosis.probableDiagnosis.condition}</h2>
                    <p className="text-base text-slate-600 mt-3 max-w-2xl">{diagnosis.probableDiagnosis.explanation}</p>
                </div>
                <div className="flex-shrink-0 ml-0 sm:ml-6 mt-6 sm:mt-0">
                    <ConfidenceMeter confidence={diagnosis.probableDiagnosis.confidence} />
                </div>
            </div>
          </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="report-item" style={{ animationDelay: '200ms' }}>
            <ReportCard title="Vitals & Rhythm" icon={<HeartPulseIcon className="h-5 w-5"/>}>
                <dl className="space-y-3 text-slate-700">
                    <div className="flex items-center justify-between">
                        <dt className="text-sm font-medium text-slate-600">Heart Rate:</dt>
                        <dd className="text-sm font-semibold text-slate-900">{diagnosis.heartRate}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                        <dt className="text-sm font-medium text-slate-600">Rhythm:</dt>
                        <dd className="text-sm font-semibold text-slate-900">{diagnosis.rhythm}</dd>
                    </div>
                </dl>
            </ReportCard>
        </div>

        <div className="report-item" style={{ animationDelay: '300ms' }}>
            <ReportCard title="Auscultation Findings" icon={<StethoscopeIcon className="h-5 w-5"/>}>
                <dl className="space-y-3 text-slate-700">
                    <div className="flex items-center justify-between">
                        <dt className="text-sm font-medium text-slate-600">Murmurs:</dt>
                        <dd className="text-sm font-semibold text-slate-900">{diagnosis.murmurs}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                        <dt className="text-sm font-medium text-slate-600">Extra Sounds:</dt>
                        <dd className="text-sm font-semibold text-slate-900">{diagnosis.extraSounds}</dd>
                    </div>
                </dl>
            </ReportCard>
        </div>

        {diagnosis.potentialConditions && diagnosis.potentialConditions.length > 0 && (
          <div className="md:col-span-2 report-item" style={{ animationDelay: '400ms' }}>
              <ReportCard title="Other Potential Conditions">
                  <ul className="space-y-4">
                      {diagnosis.potentialConditions.map((item, index) => (
                          <li key={index} className="border-t border-slate-200 pt-4 first:border-t-0 first:pt-0">
                              <p className="font-semibold text-slate-800">{item.condition}</p>
                              <p className="text-sm text-slate-600 mt-1">{item.description}</p>
                          </li>
                      ))}
                  </ul>
              </ReportCard>
          </div>
        )}
      </div>

      <div className="report-item" style={{ animationDelay: '500ms' }}>
        <div className="mt-6 bg-sky-50 border border-sky-200 text-sky-900 px-4 py-3 rounded-lg text-sm" role="alert">
            <div className="flex">
                <div className="py-1">
                    <svg className="fill-current h-6 w-6 text-sky-500 mr-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M2.93 17.07A10 10 0 1 1 17.07 2.93 10 10 0 0 1 2.93 17.07zm12.73-1.41A8 8 0 1 0 4.34 4.34a8 8 0 0 0 11.32 11.32zM9 11V9h2v6H9v-4zm0-6h2v2H9V5z"/></svg>
                </div>
                <div>
                   <p className="font-bold">Important Disclaimer</p>
                   <p className="text-xs sm:text-sm">{diagnosis.disclaimer}</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisReport;