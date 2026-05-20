import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const COLORS = {
  Safe: '#22c55e',
  Suspicious: '#fbbf24',
  'High Risk': '#ef4444',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-dark-card border border-dark-border rounded-lg p-3 shadow-xl">
        <p className="text-white font-medium">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const TrendChart = ({ data }) => {
  if (!data || Object.keys(data).length === 0) {
    // Sample data
    data = {
      'Mon': { Safe: 12, Suspicious: 5, 'High Risk': 3 },
      'Tue': { Safe: 15, Suspicious: 8, 'High Risk': 2 },
      'Wed': { Safe: 10, Suspicious: 6, 'High Risk': 4 },
      'Thu': { Safe: 18, Suspicious: 4, 'High Risk': 1 },
      'Fri': { Safe: 14, Suspicious: 7, 'High Risk': 3 },
      'Sat': { Safe: 8, Suspicious: 3, 'High Risk': 2 },
      'Sun': { Safe: 11, Suspicious: 5, 'High Risk': 2 },
    };
  }

  const chartData = Object.entries(data).map(([date, values]) => ({
    date,
    ...values,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="colorSafe" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLORS.Safe} stopOpacity={0.3} />
            <stop offset="95%" stopColor={COLORS.Safe} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorSuspicious" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLORS.Suspicious} stopOpacity={0.3} />
            <stop offset="95%" stopColor={COLORS.Suspicious} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorHighRisk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={COLORS['High Risk']} stopOpacity={0.3} />
            <stop offset="95%" stopColor={COLORS['High Risk']} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
        <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
        <YAxis stroke="#6b7280" fontSize={12} />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="Safe"
          stroke={COLORS.Safe}
          fillOpacity={1}
          fill="url(#colorSafe)"
        />
        <Area
          type="monotone"
          dataKey="Suspicious"
          stroke={COLORS.Suspicious}
          fillOpacity={1}
          fill="url(#colorSuspicious)"
        />
        <Area
          type="monotone"
          dataKey="High Risk"
          stroke={COLORS['High Risk']}
          fillOpacity={1}
          fill="url(#colorHighRisk)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export const CategoryPieChart = ({ data }) => {
  if (!data) {
    data = [
      { name: 'Safe', value: 65 },
      { name: 'Suspicious', value: 25 },
      { name: 'High Risk', value: 10 },
    ];
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={5}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ paddingTop: '20px' }}
          formatter={(value) => <span className="text-gray-300">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};