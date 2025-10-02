'use client';

import React, { useState } from 'react';
import OptionsForm from '@/components/OptionsForm';
import PayoffChart from '@/components/PayoffChart';
import ResultsDisplay from '@/components/ResultsDisplay';
import { OptionsCalculator } from '@/lib/optionsCalculator';
import { FormInputs, CalculationResult, AIAnalysis } from '@/types/options';

export default function Home() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [currentInputs, setCurrentInputs] = useState<FormInputs | null>(null);

  const handleFormSubmit = async (inputs: FormInputs) => {
    setLoading(true);
    setAiLoading(true);
    setCurrentInputs(inputs);

    try {
      // Create strategy from form inputs
      const strategy = OptionsCalculator.createStrategyFromForm(inputs);

      // Calculate payoff curve
      const calculationInputs = {
        strategy,
        currentStockPrice: inputs.currentStockPrice,
        priceRange: {
          min: Math.max(0.01, inputs.currentStockPrice * 0.5),
          max: inputs.currentStockPrice * 1.5,
          step: inputs.currentStockPrice * 0.02
        }
      };

      const calculationResult = OptionsCalculator.calculatePayoffCurve(calculationInputs);
      setResult(calculationResult);

      // Get AI analysis
      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            strategy,
            currentStockPrice: inputs.currentStockPrice,
            calculationResult
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setAiAnalysis(data.analysis);
        } else {
          console.error('Failed to get AI analysis');
          setAiAnalysis(null);
        }
      } catch (error) {
        console.error('Error getting AI analysis:', error);
        setAiAnalysis(null);
      }

    } catch (error) {
      console.error('Error calculating strategy:', error);
    } finally {
      setLoading(false);
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Interactive Options Strategy Calculator
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Analyze options strategies with interactive payoff diagrams and AI-powered insights.
            Calculate profit/loss scenarios and understand the risks and rewards of different options strategies.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-1">
            <OptionsForm onSubmit={handleFormSubmit} loading={loading} />
          </div>

          {/* Results */}
          <div className="lg:col-span-2 space-y-6">
            {result && currentInputs && (
              <>
                {/* Chart */}
                <PayoffChart
                  result={result}
                  currentStockPrice={currentInputs.currentStockPrice}
                  strategyName={OptionsCalculator.createStrategyFromForm(currentInputs).name}
                />

                {/* Results Display */}
                <ResultsDisplay
                  result={result}
                  aiAnalysis={aiLoading ? undefined : aiAnalysis || undefined}
                  strategyName={OptionsCalculator.createStrategyFromForm(currentInputs).name}
                />

                {aiLoading && (
                  <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      <span className="ml-3 text-gray-600">Generating AI analysis...</span>
                    </div>
                  </div>
                )}
              </>
            )}

            {!result && (
              <div className="bg-white p-12 rounded-lg shadow-sm border text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Calculate</h3>
                <p className="text-gray-600">
                  Enter your options strategy parameters in the form to see the payoff diagram and analysis.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
