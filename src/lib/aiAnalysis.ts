import OpenAI from 'openai';
import { AIAnalysis, OptionsStrategy, CalculationResult } from '@/types/options';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class AIAnalysisService {
  /**
   * Generate AI analysis for an options strategy
   */
  static async analyzeStrategy(
    strategy: OptionsStrategy,
    currentStockPrice: number,
    calculationResult: CalculationResult
  ): Promise<AIAnalysis> {
    const prompt = this.buildAnalysisPrompt(strategy, currentStockPrice, calculationResult);
    
    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert options trading analyst. Provide clear, educational analysis of options strategies. Focus on risk management and educational value. Always include appropriate disclaimers about trading risks."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 800
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('No response from OpenAI');
      }

      return this.parseAIResponse(response, strategy);
    } catch (error) {
      console.error('Error generating AI analysis:', error);
      return this.getFallbackAnalysis(strategy);
    }
  }

  /**
   * Build the prompt for AI analysis
   */
  private static buildAnalysisPrompt(
    strategy: OptionsStrategy,
    currentStockPrice: number,
    result: CalculationResult
  ): string {
    const { payoffCurve, breakEvenPoints, maxProfit, maxLoss, profitAtExpiration } = result;
    
    return `
Analyze this options strategy:

Strategy: ${strategy.name}
Current Stock Price: $${currentStockPrice}
Strategy Details: ${JSON.stringify(strategy.legs, null, 2)}
${strategy.underlyingShares ? `Underlying Shares: ${strategy.underlyingShares}` : ''}

Key Metrics:
- Break-even Points: ${breakEvenPoints.length > 0 ? breakEvenPoints.map(p => `$${p}`).join(', ') : 'None'}
- Maximum Profit: ${maxProfit === null ? 'Unlimited' : `$${maxProfit}`}
- Maximum Loss: ${maxLoss === null ? 'Unlimited' : `$${maxLoss}`}
- Current P&L: $${profitAtExpiration}

Please provide analysis in this JSON format:
{
  "strategyDescription": "Brief description of what this strategy does and when it's used",
  "marketSentiment": "bullish|bearish|neutral",
  "riskLevel": "low|medium|high",
  "keyRisks": ["risk1", "risk2", "risk3"],
  "keyRewards": ["reward1", "reward2", "reward3"],
  "recommendation": "Educational summary of when this strategy might be appropriate and key considerations"
}

Focus on educational content and risk management. Include appropriate disclaimers.
    `.trim();
  }

  /**
   * Parse the AI response into structured data
   */
  private static parseAIResponse(response: string, strategy: OptionsStrategy): AIAnalysis {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          strategyDescription: parsed.strategyDescription || '',
          marketSentiment: parsed.marketSentiment || 'neutral',
          riskLevel: parsed.riskLevel || 'medium',
          keyRisks: Array.isArray(parsed.keyRisks) ? parsed.keyRisks : [],
          keyRewards: Array.isArray(parsed.keyRewards) ? parsed.keyRewards : [],
          recommendation: parsed.recommendation || ''
        };
      }
    } catch (error) {
      console.error('Error parsing AI response:', error);
    }

    // Fallback to text parsing if JSON parsing fails
    return this.parseTextResponse(response, strategy);
  }

  /**
   * Parse text response as fallback
   */
  private static parseTextResponse(response: string, strategy: OptionsStrategy): AIAnalysis {
    // Simple text parsing fallback
    const lines = response.split('\n').map(line => line.trim()).filter(line => line);
    
    return {
      strategyDescription: lines[0] || `${strategy.name} options strategy`,
      marketSentiment: this.extractSentiment(response),
      riskLevel: this.extractRiskLevel(response),
      keyRisks: this.extractListItems(response, ['risk', 'downside', 'loss']),
      keyRewards: this.extractListItems(response, ['reward', 'profit', 'upside', 'benefit']),
      recommendation: lines[lines.length - 1] || 'Consult with a financial advisor before trading options.'
    };
  }

  /**
   * Extract market sentiment from text
   */
  private static extractSentiment(text: string): 'bullish' | 'bearish' | 'neutral' {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('bullish') || lowerText.includes('upward') || lowerText.includes('rising')) {
      return 'bullish';
    }
    if (lowerText.includes('bearish') || lowerText.includes('downward') || lowerText.includes('falling')) {
      return 'bearish';
    }
    return 'neutral';
  }

  /**
   * Extract risk level from text
   */
  private static extractRiskLevel(text: string): 'low' | 'medium' | 'high' {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('high risk') || lowerText.includes('very risky')) {
      return 'high';
    }
    if (lowerText.includes('low risk') || lowerText.includes('conservative')) {
      return 'low';
    }
    return 'medium';
  }

  /**
   * Extract list items from text based on keywords
   */
  private static extractListItems(text: string, keywords: string[]): string[] {
    const items: string[] = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      if (keywords.some(keyword => lowerLine.includes(keyword))) {
        const cleanLine = line.replace(/^[-*•]\s*/, '').trim();
        if (cleanLine && cleanLine.length > 10) {
          items.push(cleanLine);
        }
      }
    }
    
    return items.slice(0, 3); // Limit to 3 items
  }

  /**
   * Provide fallback analysis when AI service fails
   */
  private static getFallbackAnalysis(strategy: OptionsStrategy): AIAnalysis {
    const strategyAnalysis = {
      'long_call': {
        description: 'A long call gives you the right to buy stock at the strike price. Profits when stock price rises above strike + premium.',
        sentiment: 'bullish' as const,
        risks: ['Limited time decay', 'Premium loss if stock doesn\'t move', 'Requires significant price movement'],
        rewards: ['Unlimited profit potential', 'Limited risk to premium paid', 'Leverage on stock movement']
      },
      'long_put': {
        description: 'A long put gives you the right to sell stock at the strike price. Profits when stock price falls below strike - premium.',
        sentiment: 'bearish' as const,
        risks: ['Limited time decay', 'Premium loss if stock doesn\'t move', 'Requires significant price movement'],
        rewards: ['High profit potential on downward moves', 'Limited risk to premium paid', 'Portfolio protection']
      },
      'covered_call': {
        description: 'Selling a call option while owning the underlying stock. Generates income but caps upside potential.',
        sentiment: 'neutral' as const,
        risks: ['Opportunity cost if stock rises significantly', 'Stock ownership risk', 'Assignment risk'],
        rewards: ['Premium income', 'Partial downside protection', 'Enhanced returns in sideways markets']
      },
      'protective_put': {
        description: 'Buying a put option while owning the underlying stock. Provides downside protection like insurance.',
        sentiment: 'neutral' as const,
        risks: ['Premium cost reduces returns', 'Time decay', 'Limited protection period'],
        rewards: ['Downside protection', 'Maintains upside participation', 'Peace of mind']
      }
    };

    const analysis = strategyAnalysis[strategy.type] || strategyAnalysis['long_call'];

    return {
      strategyDescription: analysis.description,
      marketSentiment: analysis.sentiment,
      riskLevel: 'medium',
      keyRisks: analysis.risks,
      keyRewards: analysis.rewards,
      recommendation: 'Options trading involves significant risk. Please consult with a financial advisor and ensure you understand the risks before trading.'
    };
  }
}
