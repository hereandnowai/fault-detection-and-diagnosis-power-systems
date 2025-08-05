import React from 'react';
import type { FaultAnalysisResult } from '../types';
import { SystemStatus } from '../types';
import Spinner from './common/Spinner';
import { AlertTriangle, Zap, CheckCircle2, ShieldAlert, Wrench, ListChecks, Info } from 'lucide-react';

interface FaultAnalysisProps {
  analysis: FaultAnalysisResult | null;
  isLoading: boolean;
  error: string | null;
}

const statusStyles = {
  [SystemStatus.NORMAL]: {
    icon: <CheckCircle2 className="h-6 w-6 text-status-ok" />,
    textColor: 'text-status-ok',
  },
  [SystemStatus.WARNING]: {
    icon: <AlertTriangle className="h-6 w-6 text-status-warn" />,
    textColor: 'text-status-warn',
  },
  [SystemStatus.FAULT]: {
    icon: <Zap className="h-6 w-6 text-status-fault" />,
    textColor: 'text-status-fault',
  },
};

const FaultAnalysis: React.FC<FaultAnalysisProps> = ({ analysis, isLoading, error }) => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full p-4 text-center">
                <Spinner size="lg" />
                <p className="mt-4 text-base-content-secondary">Analyzing system data...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 text-center text-red-600">
                <ShieldAlert className="mx-auto h-12 w-12" />
                <h3 className="mt-2 text-lg font-semibold">Analysis Failed</h3>
                <p className="text-sm mt-1">{error}</p>
            </div>
        );
    }
    
    if (!analysis) {
        return (
            <div className="flex flex-col items-center justify-center h-full p-4 text-center">
                <Info className="h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-lg font-semibold text-base-content">Awaiting Analysis</h3>
                <p className="mt-1 text-sm text-base-content-secondary">Submit system data to begin fault diagnosis.</p>
            </div>
        );
    }

    const { status, faultType, explanation, affectedComponents, recommendations } = analysis;
    const style = statusStyles[status];

    return (
        <div className="p-4 space-y-5 animate-fade-in">
            <div>
                <div className="flex items-center gap-3">
                    {style.icon}
                    <h3 className={`text-xl font-bold ${style.textColor}`}>{faultType}</h3>
                </div>
                <p className="mt-2 text-sm text-base-content-secondary">{explanation}</p>
            </div>

            {affectedComponents && affectedComponents.length > 0 && (
                <div>
                    <h4 className="font-semibold text-base-content flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-brand-secondary" />
                        Affected Components
                    </h4>
                    <ul className="mt-2 space-y-1 list-disc list-inside text-sm text-base-content-secondary">
                        {affectedComponents.map((comp, i) => <li key={i}>{comp}</li>)}
                    </ul>
                </div>
            )}
            
            {recommendations && recommendations.length > 0 && (
                <div>
                    <h4 className="font-semibold text-base-content flex items-center gap-2">
                        <ListChecks className="w-5 h-5 text-brand-secondary" />
                        Recommendations
                    </h4>
                    <ul className="mt-2 space-y-2">
                        {recommendations.map((rec, i) => (
                            <li key={i} className="p-2 bg-base-200 rounded-md text-sm text-base-content-secondary">{rec}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default FaultAnalysis;