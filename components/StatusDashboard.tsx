import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { PowerSystemData } from '../types';
import Card from './common/Card';

interface StatusDashboardProps {
  data: PowerSystemData | null;
}

const nominalValues = {
  voltage: { min: 13.11, max: 14.49 }, // +/- 5% of 13.8
  frequency: { min: 59.5, max: 60.5 },
  powerFactor: { min: 0.85, max: 1.0 },
};

const getStatusClass = (value: number, type: 'voltage' | 'frequency' | 'powerFactor') => {
  const limits = nominalValues[type];
  if (value >= limits.min && value <= limits.max) {
    return 'bg-status-ok';
  }
  return 'bg-status-warn';
};

const StatusDashboard: React.FC<StatusDashboardProps> = ({ data }) => {
  
  const chartData = data ? [
    { name: 'Voltage (kV)', value: data.voltage, nominal: 13.8 },
    { name: 'Current (A)', value: data.current, nominal: 250 }, // Example nominal load
    { name: 'Frequency (Hz)', value: data.frequency, nominal: 60 },
    { name: 'Power Factor', value: data.powerFactor, nominal: 0.95 },
  ] : [];

  return (
    <Card title="System Status Overview">
      {data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-base-200 p-4 rounded-lg text-center">
                <p className="text-sm text-base-content-secondary">Voltage</p>
                <p className="text-2xl font-bold flex items-center justify-center gap-2">
                    <span className={`h-3 w-3 rounded-full ${getStatusClass(data.voltage, 'voltage')}`}></span>
                    {data.voltage.toFixed(2)} <span className="text-lg font-normal">kV</span>
                </p>
            </div>
             <div className="bg-base-200 p-4 rounded-lg text-center">
                <p className="text-sm text-base-content-secondary">Current</p>
                <p className={`text-2xl font-bold flex items-center justify-center gap-2 ${data.current > 500 ? 'text-status-fault' : 'text-base-content'}`}>
                    <span className={`h-3 w-3 rounded-full ${data.current > 2000 ? 'bg-status-fault' : (data.current > 500 ? 'bg-status-warn' : 'bg-status-ok')}`}></span>
                    {data.current.toFixed(0)} <span className="text-lg font-normal">A</span>
                </p>
            </div>
             <div className="bg-base-200 p-4 rounded-lg text-center">
                <p className="text-sm text-base-content-secondary">Frequency</p>
                <p className="text-2xl font-bold flex items-center justify-center gap-2">
                     <span className={`h-3 w-3 rounded-full ${getStatusClass(data.frequency, 'frequency')}`}></span>
                    {data.frequency.toFixed(2)} <span className="text-lg font-normal">Hz</span>
                </p>
            </div>
            <div className="bg-base-200 p-4 rounded-lg text-center">
                <p className="text-sm text-base-content-secondary">Power Factor</p>
                <p className="text-2xl font-bold flex items-center justify-center gap-2">
                     <span className={`h-3 w-3 rounded-full ${getStatusClass(data.powerFactor, 'powerFactor')}`}></span>
                    {data.powerFactor.toFixed(2)}
                </p>
            </div>
        </div>
      ) : (
        <div className="text-center py-10 text-base-content-secondary">
          <p>No data available. Please input system data to see the dashboard.</p>
        </div>
      )}
      
      {data && (
        <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="name" tick={{ fill: '#4B5563', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#4B5563', fontSize: 12 }} />
                    <Tooltip 
                        contentStyle={{ 
                            backgroundColor: 'white', 
                            border: '1px solid #E5E7EB',
                            borderRadius: '0.5rem'
                        }}
                    />
                    <Legend wrapperStyle={{ fontSize: '14px' }}/>
                    <Bar dataKey="value" fill="#004040" name="Current Value" />
                    <Bar dataKey="nominal" fill="#CBD5E0" name="Nominal Value" />
                </BarChart>
            </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};

export default StatusDashboard;