export type OptionType = 'call' | 'put';
export type StrategyType = 'long_call' | 'long_put' | 'covered_call' | 'protective_put';

export interface OptionLeg {
  type: OptionType;
  strike: number;
  premium: number;
  quantity: number;
  position: 'long' | 'short';
}

export interface OptionsStrategy {
  name: string;
  type: StrategyType;
  legs: OptionLeg[];
  underlyingShares?: number; // For strategies involving stock positions
}

export interface CalculationInputs {
  strategy: OptionsStrategy;
  currentStockPrice: number;
  priceRange: {
    min: number;
    max: number;
    step: number;
  };
}

export interface PayoffPoint {
  stockPrice: number;
  profitLoss: number;
}

export interface CalculationResult {
  payoffCurve: PayoffPoint[];
  breakEvenPoints: number[];
  maxProfit: number | null; // null for unlimited profit
  maxLoss: number | null; // null for unlimited loss
  profitAtExpiration: number; // P&L at current stock price
}

export interface AIAnalysis {
  strategyDescription: string;
  marketSentiment: 'bullish' | 'bearish' | 'neutral';
  riskLevel: 'low' | 'medium' | 'high';
  keyRisks: string[];
  keyRewards: string[];
  recommendation: string;
}

export interface FormInputs {
  strategyType: StrategyType;
  strike: number;
  premium: number;
  currentStockPrice: number;
  // For advanced strategies
  strike2?: number;
  premium2?: number;
  sharesOwned?: number;
}
