import { 
  OptionsStrategy, 
  CalculationInputs, 
  CalculationResult, 
  PayoffPoint, 
  OptionLeg,
  StrategyType,
  FormInputs
} from '@/types/options';

export class OptionsCalculator {
  /**
   * Calculate the profit/loss for a single option leg at a given stock price
   */
  private static calculateOptionPayoff(leg: OptionLeg, stockPrice: number): number {
    const { type, strike, premium, quantity, position } = leg;
    
    let intrinsicValue = 0;
    
    if (type === 'call') {
      intrinsicValue = Math.max(0, stockPrice - strike);
    } else {
      intrinsicValue = Math.max(0, strike - stockPrice);
    }
    
    // Calculate net payoff (intrinsic value minus premium paid)
    let payoff = intrinsicValue - premium;
    
    // Adjust for position (long vs short) and quantity
    if (position === 'short') {
      payoff = premium - intrinsicValue; // Short position receives premium upfront
    }
    
    return payoff * quantity;
  }

  /**
   * Calculate payoff for stock position
   */
  private static calculateStockPayoff(shares: number, entryPrice: number, currentPrice: number): number {
    return shares * (currentPrice - entryPrice);
  }

  /**
   * Calculate the complete payoff curve for a strategy
   */
  static calculatePayoffCurve(inputs: CalculationInputs): CalculationResult {
    const { strategy, priceRange } = inputs;
    const payoffCurve: PayoffPoint[] = [];
    
    // Generate payoff points across the price range
    for (let price = priceRange.min; price <= priceRange.max; price += priceRange.step) {
      let totalPayoff = 0;
      
      // Calculate payoff from all option legs
      strategy.legs.forEach(leg => {
        totalPayoff += this.calculateOptionPayoff(leg, price);
      });
      
      // Add stock position payoff if applicable
      if (strategy.underlyingShares && strategy.underlyingShares !== 0) {
        totalPayoff += this.calculateStockPayoff(
          strategy.underlyingShares, 
          inputs.currentStockPrice, 
          price
        );
      }
      
      payoffCurve.push({
        stockPrice: price,
        profitLoss: totalPayoff
      });
    }
    
    // Calculate key metrics
    const breakEvenPoints = this.findBreakEvenPoints(payoffCurve);
    const maxProfit = this.findMaxProfit(payoffCurve);
    const maxLoss = this.findMaxLoss(payoffCurve);
    const profitAtExpiration = this.calculateCurrentProfit(strategy, inputs.currentStockPrice);
    
    return {
      payoffCurve,
      breakEvenPoints,
      maxProfit,
      maxLoss,
      profitAtExpiration
    };
  }

  /**
   * Find break-even points where profit/loss crosses zero
   */
  private static findBreakEvenPoints(payoffCurve: PayoffPoint[]): number[] {
    const breakEvenPoints: number[] = [];
    
    for (let i = 1; i < payoffCurve.length; i++) {
      const prev = payoffCurve[i - 1];
      const curr = payoffCurve[i];
      
      // Check if the line crosses zero
      if ((prev.profitLoss <= 0 && curr.profitLoss >= 0) || 
          (prev.profitLoss >= 0 && curr.profitLoss <= 0)) {
        // Linear interpolation to find exact break-even point
        const ratio = Math.abs(prev.profitLoss) / (Math.abs(prev.profitLoss) + Math.abs(curr.profitLoss));
        const breakEven = prev.stockPrice + ratio * (curr.stockPrice - prev.stockPrice);
        breakEvenPoints.push(Math.round(breakEven * 100) / 100);
      }
    }
    
    return breakEvenPoints;
  }

  /**
   * Find maximum profit (null if unlimited)
   */
  private static findMaxProfit(payoffCurve: PayoffPoint[]): number | null {
    const maxPayoff = Math.max(...payoffCurve.map(point => point.profitLoss));
    
    // Check if profit continues to increase at the edges (indicating unlimited profit)
    const firstPoint = payoffCurve[0];
    const lastPoint = payoffCurve[payoffCurve.length - 1];
    const secondLastPoint = payoffCurve[payoffCurve.length - 2];
    
    if (lastPoint.profitLoss > secondLastPoint.profitLoss && lastPoint.profitLoss === maxPayoff) {
      return null; // Unlimited profit potential
    }
    
    return Math.round(maxPayoff * 100) / 100;
  }

  /**
   * Find maximum loss (null if unlimited)
   */
  private static findMaxLoss(payoffCurve: PayoffPoint[]): number | null {
    const minPayoff = Math.min(...payoffCurve.map(point => point.profitLoss));
    
    // Check if loss continues to increase at the edges (indicating unlimited loss)
    const firstPoint = payoffCurve[0];
    const secondPoint = payoffCurve[1];
    
    if (firstPoint.profitLoss < secondPoint.profitLoss && firstPoint.profitLoss === minPayoff) {
      return null; // Unlimited loss potential
    }
    
    return Math.round(minPayoff * 100) / 100;
  }

  /**
   * Calculate current profit/loss at current stock price
   */
  private static calculateCurrentProfit(strategy: OptionsStrategy, currentPrice: number): number {
    let totalPayoff = 0;
    
    strategy.legs.forEach(leg => {
      totalPayoff += this.calculateOptionPayoff(leg, currentPrice);
    });
    
    if (strategy.underlyingShares) {
      totalPayoff += this.calculateStockPayoff(strategy.underlyingShares, currentPrice, currentPrice);
    }
    
    return Math.round(totalPayoff * 100) / 100;
  }

  /**
   * Create a strategy from form inputs
   */
  static createStrategyFromForm(inputs: FormInputs): OptionsStrategy {
    const { strategyType, strike, premium, currentStockPrice } = inputs;
    
    switch (strategyType) {
      case 'long_call':
        return {
          name: 'Long Call',
          type: 'long_call',
          legs: [{
            type: 'call',
            strike,
            premium,
            quantity: 1,
            position: 'long'
          }]
        };
        
      case 'long_put':
        return {
          name: 'Long Put',
          type: 'long_put',
          legs: [{
            type: 'put',
            strike,
            premium,
            quantity: 1,
            position: 'long'
          }]
        };
        
      case 'covered_call':
        return {
          name: 'Covered Call',
          type: 'covered_call',
          legs: [{
            type: 'call',
            strike,
            premium,
            quantity: 1,
            position: 'short'
          }],
          underlyingShares: inputs.sharesOwned || 100
        };
        
      case 'protective_put':
        return {
          name: 'Protective Put',
          type: 'protective_put',
          legs: [{
            type: 'put',
            strike,
            premium,
            quantity: 1,
            position: 'long'
          }],
          underlyingShares: inputs.sharesOwned || 100
        };
        
      default:
        throw new Error(`Unsupported strategy type: ${strategyType}`);
    }
  }
}
