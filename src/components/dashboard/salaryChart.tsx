"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";


export default function SalaryChart({ chartData }: { chartData: any[] }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 className="font-bold text-lg mb-6 text-slate-800">Salary Expenses (Last 6 Months)</h2>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: 'black', fontSize: 12 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              tickFormatter={(value) => {
                // Jika gajinya dalam puluhan juta, tampilkan M (Million). 
                if (value >= 1000000) return `${(value / 1000000).toFixed(0)}M`;
                return value;
              }}
            />
            <Tooltip 
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{ 
                backgroundColor: '#ffffff', 
                borderRadius: '12px', 
                border: '1px solid #e2e8f0',
                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                padding: '12px'
              }}
              itemStyle={{ 
                color: '#1e293b',
                fontWeight: 'bold',
                fontSize: '14px'
              }}
              labelStyle={{ 
                color: '#64748b',
                marginBottom: '4px',
                fontWeight: '600'
              }}
              formatter={(value: number | string) => [`Rp ${new Intl.NumberFormat("id-ID").format(Number(value))}`, "Total Expenses"]}
            />
            <Bar 
              dataKey="total" 
              fill="#2563eb"
              radius={[4, 4, 0, 0]} 
              barSize={60}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}