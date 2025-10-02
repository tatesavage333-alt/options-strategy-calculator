'use client';

import React from 'react';
import { CalculationResult, AIAnalysis } from '@/types/options';
import { TrendingUp, TrendingDown, AlertTriangle, Target, DollarSign } from 'lucide-react';

interface ResultsDisplayProps {
  result: CalculationResult;
  aiAnalysis?: AIAnalysis;
  strategyName: string;
}

export default function ResultsDisplay({ result, aiAnalysis, strategyName }: ResultsDisplayProps) {
  const { breakEvenPoints, maxProfit, maxLoss, profitAtExpiration } = result;

  const formatCurrency = (value: number | null): string => {
    if (value === null) return 'Unlimited';
    return `$${value.toFixed(2)}`;
  };

  const getRiskLevelColor = (level: string): string => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'bearish': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <Target className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current P&L</p>
                <p className={`text-lg font-bold ${profitAtExpiration >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(profitAtExpiration)}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Max Profit</p>
                <p className="text-lg font-bold text-green-600">
                  {formatCurrency(maxProfit)}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Max Loss</p>
                <p className="text-lg font-bold text-red-600">
                  {formatCurrency(maxLoss)}
                </p>
              </div>
              <TrendingDown className="w-8 h-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Break Even</p>
                <p className="text-lg font-bold text-blue-600">
                  {breakEvenPoints.length > 0 
                    ? breakEvenPoints.map(bp => `$${bp.toFixed(2)}`).join(', ')
                    : 'None'
                  }
                </p>
              </div>
              <Target className="w-8 h-8 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {/* AI Analysis */}
      {aiAnalysis && (
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Strategy Analysis</h3>
          
          {/* Strategy Overview */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <h4 className="font-medium text-gray-900">Strategy Overview</h4>
              {getSentimentIcon(aiAnalysis.marketSentiment)}
              <span className="text-sm text-gray-600 capitalize">
                {aiAnalysis.marketSentiment} Sentiment
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(aiAnalysis.riskLevel)}`}>
                {aiAnalysis.riskLevel.toUpperCase()} RISK
              </span>
            </div>
            <p className="text-gray-700">{aiAnalysis.strategyDescription}</p>
          </div>

          {/* Risks and Rewards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                Key Risks
              </h4>
              <ul className="space-y-2">
                {aiAnalysis.keyRisks.map((risk, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></span>
                    {risk}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-500" />
                Key Rewards
              </h4>
              <ul className="space-y-2">
                {aiAnalysis.keyRewards.map((reward, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></span>
                    {reward}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recommendation */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Recommendation</h4>
            <p className="text-sm text-gray-700">{aiAnalysis.recommendation}</p>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-yellow-800">Important Disclaimer</h4>
            <p className="text-sm text-yellow-700 mt-1">
              This calculator is for educational purposes only. Options trading involves significant risk and may not be suitable for all investors. 
              Past performance does not guarantee future results. Please consult with a qualified financial advisor before making any investment decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
