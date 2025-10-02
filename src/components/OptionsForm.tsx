'use client';

import React, { useState } from 'react';
import { FormInputs, StrategyType } from '@/types/options';

interface OptionsFormProps {
  onSubmit: (inputs: FormInputs) => void;
  loading?: boolean;
}

export default function OptionsForm({ onSubmit, loading = false }: OptionsFormProps) {
  const [formData, setFormData] = useState<FormInputs>({
    strategyType: 'long_call',
    strike: 100,
    premium: 5,
    currentStockPrice: 100,
    sharesOwned: 100,
  });

  const [errors, setErrors] = useState<Partial<FormInputs>>({});

  const strategyOptions: { value: StrategyType; label: string; description: string }[] = [
    {
      value: 'long_call',
      label: 'Long Call',
      description: 'Buy a call option - bullish strategy with limited risk'
    },
    {
      value: 'long_put',
      label: 'Long Put',
      description: 'Buy a put option - bearish strategy with limited risk'
    },
    {
      value: 'covered_call',
      label: 'Covered Call',
      description: 'Sell a call while owning stock - income generation strategy'
    },
    {
      value: 'protective_put',
      label: 'Protective Put',
      description: 'Buy a put while owning stock - downside protection strategy'
    },
  ];

  const validateForm = (): boolean => {
    const newErrors: Partial<FormInputs> = {};

    if (formData.strike <= 0) {
      newErrors.strike = 0.01;
    }
    if (formData.premium <= 0) {
      newErrors.premium = 0.01;
    }
    if (formData.currentStockPrice <= 0) {
      newErrors.currentStockPrice = 0.01;
    }
    if ((formData.strategyType === 'covered_call' || formData.strategyType === 'protective_put') && 
        (!formData.sharesOwned || formData.sharesOwned <= 0)) {
      newErrors.sharesOwned = 1;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleInputChange = (field: keyof FormInputs, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const requiresShares = formData.strategyType === 'covered_call' || formData.strategyType === 'protective_put';

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Options Strategy Calculator</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Strategy Selection */}
        <div>
          <label htmlFor="strategy" className="block text-sm font-medium text-gray-700 mb-2">
            Strategy Type
          </label>
          <select
            id="strategy"
            value={formData.strategyType}
            onChange={(e) => handleInputChange('strategyType', e.target.value as StrategyType)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {strategyOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-sm text-gray-500">
            {strategyOptions.find(opt => opt.value === formData.strategyType)?.description}
          </p>
        </div>

        {/* Current Stock Price */}
        <div>
          <label htmlFor="currentPrice" className="block text-sm font-medium text-gray-700 mb-2">
            Current Stock Price ($)
          </label>
          <input
            type="number"
            id="currentPrice"
            step="0.01"
            min="0.01"
            value={formData.currentStockPrice}
            onChange={(e) => handleInputChange('currentStockPrice', parseFloat(e.target.value) || 0)}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              errors.currentStockPrice ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="100.00"
          />
          {errors.currentStockPrice && (
            <p className="mt-1 text-sm text-red-600">Current stock price must be greater than 0</p>
          )}
        </div>

        {/* Strike Price */}
        <div>
          <label htmlFor="strike" className="block text-sm font-medium text-gray-700 mb-2">
            Strike Price ($)
          </label>
          <input
            type="number"
            id="strike"
            step="0.01"
            min="0.01"
            value={formData.strike}
            onChange={(e) => handleInputChange('strike', parseFloat(e.target.value) || 0)}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              errors.strike ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="100.00"
          />
          {errors.strike && (
            <p className="mt-1 text-sm text-red-600">Strike price must be greater than 0</p>
          )}
        </div>

        {/* Premium */}
        <div>
          <label htmlFor="premium" className="block text-sm font-medium text-gray-700 mb-2">
            Option Premium ($)
          </label>
          <input
            type="number"
            id="premium"
            step="0.01"
            min="0.01"
            value={formData.premium}
            onChange={(e) => handleInputChange('premium', parseFloat(e.target.value) || 0)}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              errors.premium ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="5.00"
          />
          {errors.premium && (
            <p className="mt-1 text-sm text-red-600">Premium must be greater than 0</p>
          )}
        </div>

        {/* Shares Owned (for covered call and protective put) */}
        {requiresShares && (
          <div>
            <label htmlFor="shares" className="block text-sm font-medium text-gray-700 mb-2">
              Shares Owned
            </label>
            <input
              type="number"
              id="shares"
              step="1"
              min="1"
              value={formData.sharesOwned || 100}
              onChange={(e) => handleInputChange('sharesOwned', parseInt(e.target.value) || 0)}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.sharesOwned ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="100"
            />
            {errors.sharesOwned && (
              <p className="mt-1 text-sm text-red-600">Number of shares must be greater than 0</p>
            )}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Calculating...' : 'Calculate Strategy'}
        </button>
      </form>
    </div>
  );
}
