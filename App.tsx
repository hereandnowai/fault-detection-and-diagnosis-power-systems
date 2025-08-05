
import React, { useState, useCallback } from 'react';
import type { PowerSystemData, FaultAnalysisResult, ChatMessage } from './types';
import { SystemStatus } from './types';
import { analyzeSystemData } from './services/geminiService';
import Header from './components/Header';
import DataInput from './components/DataInput';
import StatusDashboard from './components/StatusDashboard';
import FaultAnalysis from './components/FaultAnalysis';
import ChatInterface from './components/ChatInterface';
import {
  AlertTriangle,
  Zap,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';

const App: React.FC = () => {
  const [powerData, setPowerData] = useState<PowerSystemData | null>(null);
  const [analysisResult, setAnalysisResult] = useState<FaultAnalysisResult | null>(null);
  const [faultHistory, setFaultHistory] = useState<FaultAnalysisResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'analysis' | 'chat'>('analysis');

  const handleDataAnalysis = useCallback(async (data: PowerSystemData) => {
    setIsLoading(true);
    setError(null);
    setPowerData(data);
    setAnalysisResult(null); // Clear previous results

    try {
      const result = await analyzeSystemData(data);
      setAnalysisResult(result);
      if (result.status === SystemStatus.FAULT) {
        setFaultHistory(prev => [...prev, result]);
      }
    } catch (e) {
      const err = e as Error;
      setError(err.message);
      setAnalysisResult(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getStatusColor = (status: SystemStatus | null | undefined) => {
    if (!status) return 'border-gray-300';
    switch (status) {
      case SystemStatus.NORMAL:
        return 'border-status-ok';
      case SystemStatus.WARNING:
        return 'border-status-warn';
      case SystemStatus.FAULT:
        return 'border-status-fault';
      default:
        return 'border-gray-300';
    }
  };
  
  const getStatusIcon = (status: SystemStatus | null | undefined) => {
    if(!status) return <HelpCircle className="h-10 w-10 text-gray-400" />;
    switch(status) {
      case SystemStatus.NORMAL:
        return <CheckCircle2 className="h-10 w-10 text-status-ok" />;
      case SystemStatus.WARNING:
        return <AlertTriangle className="h-10 w-10 text-status-warn" />;
      case SystemStatus.FAULT:
        return <Zap className="h-10 w-10 text-status-fault" />;
      default:
        return <HelpCircle className="h-10 w-10 text-gray-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-base-200 font-sans">
      <Header />
      <main className="p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-6">
          <DataInput onAnalyze={handleDataAnalysis} isLoading={isLoading} />
          <div className="bg-base-100 rounded-xl shadow-md flex-grow flex flex-col">
            <div className="flex border-b border-base-300">
                <button 
                  onClick={() => setActiveTab('analysis')}
                  className={`flex-1 p-3 font-semibold text-sm transition-colors ${activeTab === 'analysis' ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-base-content-secondary hover:bg-base-200'}`}
                >
                  Fault Analysis
                </button>
                <button 
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 p-3 font-semibold text-sm transition-colors ${activeTab === 'chat' ? 'text-brand-primary border-b-2 border-brand-primary' : 'text-base-content-secondary hover:bg-base-200'}`}
                >
                  AI Assistant
                </button>
            </div>
             <div className="flex-grow p-1 relative">
                {activeTab === 'analysis' ? (
                     <FaultAnalysis analysis={analysisResult} isLoading={isLoading} error={error} />
                ) : (
                    <ChatInterface faultHistory={faultHistory} />
                )}
             </div>
          </div>
        </div>
        
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-6">
          <div className={`bg-base-100 rounded-xl shadow-md p-6 border-l-8 transition-colors duration-500 ${getStatusColor(analysisResult?.status)}`}>
              <div className="flex items-center gap-6">
                  {getStatusIcon(analysisResult?.status)}
                  <div>
                      <h2 className="text-xl font-bold text-base-content">
                          {analysisResult?.statusSummary ?? 'Awaiting Data Analysis'}
                      </h2>
                      <p className="text-base-content-secondary">
                          {powerData ? `Analysis based on latest data input.` : 'Submit sensor data to begin.'}
                      </p>
                  </div>
              </div>
          </div>
          <StatusDashboard data={powerData} />
        </div>
      </main>
    </div>
  );
};

export default App;