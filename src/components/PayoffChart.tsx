'use client';

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { CalculationResult } from '@/types/options';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface PayoffChartProps {
  result: CalculationResult;
  currentStockPrice: number;
  strategyName: string;
}

export default function PayoffChart({ result, currentStockPrice, strategyName }: PayoffChartProps) {
  const { payoffCurve, breakEvenPoints } = result;

  // Prepare chart data
  const chartData = {
    labels: payoffCurve.map(point => point.stockPrice.toFixed(0)),
    datasets: [
      {
        label: 'Profit/Loss',
        data: payoffCurve.map(point => point.profitLoss),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.1,
      },
      {
        label: 'Break Even',
        data: payoffCurve.map(() => 0),
        borderColor: 'rgb(156, 163, 175)',
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderDash: [5, 5],
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `${strategyName} Payoff Diagram`,
        font: {
          size: 16,
          weight: 'bold',
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        callbacks: {
          label: function(context) {
            if (context.datasetIndex === 0) {
              const value = context.parsed.y;
              return `P&L: $${value.toFixed(2)}`;
            }
            return '';
          },
          afterLabel: function(context) {
            if (context.datasetIndex === 0) {
              const stockPrice = parseFloat(context.label || '0');
              if (Math.abs(stockPrice - currentStockPrice) < 1) {
                return 'Current Stock Price';
              }
              if (breakEvenPoints.some(bp => Math.abs(bp - stockPrice) < 1)) {
                return 'Break Even Point';
              }
            }
            return '';
          }
        }
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Stock Price at Expiration ($)',
          font: {
            weight: 'bold',
          },
        },
        grid: {
          color: 'rgba(156, 163, 175, 0.2)',
        },
      },
      y: {
        display: true,
        title: {
          display: true,
          text: 'Profit/Loss ($)',
          font: {
            weight: 'bold',
          },
        },
        grid: {
          color: 'rgba(156, 163, 175, 0.2)',
        },
        ticks: {
          callback: function(value) {
            return '$' + value;
          },
        },
      },
    },
    elements: {
      point: {
        radius: function(context) {
          const stockPrice = parseFloat(context.chart.data.labels?.[context.dataIndex] as string || '0');
          // Highlight current stock price and break-even points
          if (Math.abs(stockPrice - currentStockPrice) < 1) {
            return 6;
          }
          if (breakEvenPoints.some(bp => Math.abs(bp - stockPrice) < 1)) {
            return 4;
          }
          return 0;
        },
        backgroundColor: function(context) {
          const stockPrice = parseFloat(context.chart.data.labels?.[context.dataIndex] as string || '0');
          if (Math.abs(stockPrice - currentStockPrice) < 1) {
            return 'rgb(239, 68, 68)'; // Red for current price
          }
          if (breakEvenPoints.some(bp => Math.abs(bp - stockPrice) < 1)) {
            return 'rgb(34, 197, 94)'; // Green for break-even
          }
          return 'rgb(59, 130, 246)';
        },
      },
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false,
    },
  };

  return (
    <div className="w-full h-96 bg-white p-4 rounded-lg shadow-sm border">
      <Line data={chartData} options={options} />
    </div>
  );
}
