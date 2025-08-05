import React, { useState, useCallback, ChangeEvent } from 'react';
import type { PowerSystemData } from '../types';
import Card from './common/Card';
import Spinner from './common/Spinner';
import { UploadCloud } from 'lucide-react';

interface DataInputProps {
  onAnalyze: (data: PowerSystemData) => void;
  isLoading: boolean;
}

const initialFormData: PowerSystemData = {
  voltage: 13.8,
  current: 150,
  frequency: 60.0,
  powerFactor: 0.95,
  breakerStatus: 'CLOSED',
};

const DataInput: React.FC<DataInputProps> = ({ onAnalyze, isLoading }) => {
  const [formData, setFormData] = useState<PowerSystemData>(initialFormData);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleChange = useCallback((e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'breakerStatus' ? value : parseFloat(value) }));
  }, []);
  
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const text = event.target?.result as string;
            const rows = text.split('\n').filter(row => row.trim() !== '');
            if (rows.length < 2) throw new Error("CSV must have a header and at least one data row.");
            
            const header = rows[0].split(',').map(h => h.trim());
            const latestDataRow = rows[rows.length - 1].split(',').map(d => d.trim());
            
            const dataObject: Partial<PowerSystemData> = {};
            header.forEach((key, index) => {
                const value = latestDataRow[index];
                if (key === 'breakerStatus') {
                    if (['CLOSED', 'OPEN', 'TRIPPED'].includes(value)) {
                        (dataObject as any)[key] = value;
                    } else {
                        throw new Error(`Invalid breaker status "${value}" in CSV.`);
                    }
                } else if (['voltage', 'current', 'frequency', 'powerFactor'].includes(key)) {
                    (dataObject as any)[key] = parseFloat(value);
                }
            });

            // Validate and set form data
            const requiredKeys: (keyof PowerSystemData)[] = ['voltage', 'current', 'frequency', 'powerFactor', 'breakerStatus'];
            const missingKeys = requiredKeys.filter(key => !(key in dataObject));
            if(missingKeys.length > 0) {
                 throw new Error(`CSV is missing required columns: ${missingKeys.join(', ')}`);
            }

            setFormData(dataObject as PowerSystemData);
        } catch (error) {
            const err = error as Error;
            setFileError(err.message);
        }
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze(formData);
  };

  return (
    <Card title="System Data Input">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="voltage" className="block text-sm font-medium text-base-content-secondary">Voltage (kV)</label>
          <input type="number" name="voltage" id="voltage" value={formData.voltage} onChange={handleChange} step="0.1" className="mt-1 block w-full rounded-md border-base-300 shadow-sm focus:border-brand-secondary focus:ring-brand-secondary sm:text-sm p-2 bg-base-200" />
        </div>
        <div>
          <label htmlFor="current" className="block text-sm font-medium text-base-content-secondary">Current (A)</label>
          <input type="number" name="current" id="current" value={formData.current} onChange={handleChange} step="1" className="mt-1 block w-full rounded-md border-base-300 shadow-sm focus:border-brand-secondary focus:ring-brand-secondary sm:text-sm p-2 bg-base-200" />
        </div>
        <div>
          <label htmlFor="frequency" className="block text-sm font-medium text-base-content-secondary">Frequency (Hz)</label>
          <input type="number" name="frequency" id="frequency" value={formData.frequency} onChange={handleChange} step="0.01" className="mt-1 block w-full rounded-md border-base-300 shadow-sm focus:border-brand-secondary focus:ring-brand-secondary sm:text-sm p-2 bg-base-200" />
        </div>
        <div>
          <label htmlFor="powerFactor" className="block text-sm font-medium text-base-content-secondary">Power Factor</label>
          <input type="number" name="powerFactor" id="powerFactor" value={formData.powerFactor} onChange={handleChange} step="0.01" min="0" max="1" className="mt-1 block w-full rounded-md border-base-300 shadow-sm focus:border-brand-secondary focus:ring-brand-secondary sm:text-sm p-2 bg-base-200" />
        </div>
        <div>
          <label htmlFor="breakerStatus" className="block text-sm font-medium text-base-content-secondary">Breaker Status</label>
          <select id="breakerStatus" name="breakerStatus" value={formData.breakerStatus} onChange={handleChange} className="mt-1 block w-full rounded-md border-base-300 shadow-sm focus:border-brand-secondary focus:ring-brand-secondary sm:text-sm p-2 bg-base-200">
            <option>CLOSED</option>
            <option>OPEN</option>
            <option>TRIPPED</option>
          </select>
        </div>
         <div className="pt-2">
            <label htmlFor="file-upload" className="relative cursor-pointer bg-base-200 rounded-md font-medium text-brand-secondary hover:text-yellow-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-brand-primary flex items-center justify-center border-2 border-dashed border-base-300 p-4 text-center">
                <UploadCloud className="w-6 h-6 mr-2"/>
                <span>Upload CSV</span>
                <input id="file-upload" name="file-upload" type="file" className="sr-only" accept=".csv" onChange={handleFileChange} />
            </label>
             {fileError && <p className="text-sm text-red-600 mt-2">{fileError}</p>}
        </div>
        <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-brand-secondary bg-brand-primary hover:bg-brand-secondary hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary disabled:bg-gray-400 disabled:cursor-not-allowed transition-all">
          {isLoading ? <Spinner /> : 'Analyze System'}
        </button>
      </form>
    </Card>
  );
};

export default DataInput;