import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const mockData = [
  { date: 'Mon', fraud: 12, legitimate: 145 },
  { date: 'Tue', fraud: 8, legitimate: 167 },
  { date: 'Wed', fraud: 15, legitimate: 132 },
  { date: 'Thu', fraud: 6, legitimate: 189 },
  { date: 'Fri', fraud: 10, legitimate: 201 },
  { date: 'Sat', fraud: 14, legitimate: 178 },
  { date: 'Sun', fraud: 9, legitimate: 156 },
];

export function FraudChart() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Purchase Activity</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={mockData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="legitimate" 
            stroke="#10b981" 
            strokeWidth={2}
            name="Legitimate"
          />
          <Line 
            type="monotone" 
            dataKey="fraud" 
            stroke="#ef4444" 
            strokeWidth={2}
            name="Fraudulent"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
