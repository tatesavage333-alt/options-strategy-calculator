# Interactive Options Strategy Calculator

A comprehensive options trading simulator that calculates profit/loss scenarios and visualizes payoff curves for various options strategies. Built with Next.js, TypeScript, Chart.js, and enhanced with AI-powered strategy explanations.

https://github.com/user-attachments/assets/50dba148-9129-4174-8382-cd5619c60d1c


## Features

### Core Functionality
- **Options Profit Calculator**: Calculate profit/loss for options positions across different stock price levels
- **Interactive Charts**: Visual payoff curves using Chart.js with responsive design
- **Multiple Strategy Support**:
  - Long Call
  - Long Put
  - Covered Call
  - Protective Put
  - Bull Call Spread
  - Bear Put Spread
- **Real-time Calculations**: Instant updates as you modify parameters

### Bonus Features
- **AI Strategy Explanations**: Get detailed explanations of strategy types and market sentiment using OpenAI
- **Strategy Recommendations**: AI-powered suggestions based on market outlook
- **Breakeven Analysis**: Automatic calculation of breakeven points
- **Risk/Reward Metrics**: Maximum profit, maximum loss, and risk-reward ratios
- **Scenario Analysis**: Test multiple price points simultaneously

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Charts**: Chart.js with React-ChartJS-2
- **AI Integration**: OpenAI GPT-3.5 Turbo (optional)
- **Icons**: Lucide React
- **Styling**: Tailwind CSS v4

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm, yarn, or pnpm package manager
- OpenAI API key (optional, for AI explanations)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd options-strategy-calculator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables (optional)**
   ```bash
   cp .env.example .env.local
   ```

   For AI features, update `.env.local`:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Basic Options Calculator

1. **Select Strategy**: Choose from available options strategies
2. **Enter Parameters**:
   - Strike Price: The exercise price of the option
   - Premium: The cost of the option
   - Current Stock Price: The underlying asset's current price
   - Expiration: Time to expiration (optional)
3. **View Results**:
   - Profit/Loss table across price ranges
   - Interactive payoff curve chart
   - Key metrics (max profit, max loss, breakeven)

### Advanced Features

1. **AI Explanations**: Click "Explain Strategy" to get detailed AI-powered insights
2. **Multiple Scenarios**: Compare different strategies side-by-side
3. **Export Charts**: Save payoff curves as images
4. **Strategy Comparison**: Overlay multiple strategies on the same chart

## Strategy Types Supported

### Basic Strategies
- **Long Call**: Bullish strategy with unlimited upside potential
- **Long Put**: Bearish strategy with high profit potential on downside
- **Short Call**: Bearish/neutral strategy with limited profit potential
- **Short Put**: Bullish/neutral strategy with limited profit potential

### Advanced Strategies
- **Covered Call**: Own stock + sell call (income generation)
- **Protective Put**: Own stock + buy put (downside protection)
- **Bull Call Spread**: Buy low strike call + sell high strike call
- **Bear Put Spread**: Buy high strike put + sell low strike put
- **Iron Condor**: Neutral strategy for low volatility environments
- **Straddle**: Profit from high volatility in either direction

## API Endpoints (AI Features)

### POST /api/strategy/explain
Get AI explanation for a specific options strategy

**Request Body:**
```json
{
  "strategy": "covered_call",
  "strikePrice": 100,
  "premium": 2.50,
  "stockPrice": 98,
  "marketOutlook": "neutral"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "explanation": "A covered call strategy involves...",
    "sentiment": "neutral_to_bullish",
    "riskLevel": "low",
    "suitability": "income_generation"
  }
}
```

## Design Notes

### Architecture Decisions

1. **Pure Frontend Calculations**: Options math is calculated client-side for instant feedback
2. **Chart.js Integration**: Chosen for its flexibility and extensive options charting capabilities
3. **Component-Based Architecture**:
   - `StrategySelector`: Choose and configure options strategies
   - `CalculatorForm`: Input parameters (strike, premium, stock price)
   - `PayoffChart`: Interactive Chart.js visualization
   - `ResultsTable`: Detailed profit/loss breakdown
   - `AIExplanation`: Optional AI-powered strategy insights

4. **Mathematical Precision**: Uses precise decimal calculations for accurate options pricing
5. **Responsive Design**: Charts and tables adapt to different screen sizes

### UI/UX Decisions

1. **Financial Application Aesthetics**: Professional color scheme suitable for trading applications
2. **Real-time Feedback**: Calculations update immediately as parameters change
3. **Visual Learning**: Charts help users understand options payoff profiles intuitively
4. **Progressive Disclosure**: Advanced features are available but don't overwhelm beginners
5. **Accessibility**: Proper color contrast and keyboard navigation for financial data

### Performance Considerations

1. **Client-Side Calculations**: No server round-trips for basic calculations
2. **Optimized Chart Rendering**: Efficient Chart.js configuration for smooth interactions
3. **Memoized Components**: Prevent unnecessary re-renders of expensive calculations
4. **Lazy Loading**: AI features load only when requested

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── strategy/
│   │       └── explain/route.ts      # AI strategy explanations
│   ├── globals.css                   # Global styles
│   ├── layout.tsx                    # Root layout
│   └── page.tsx                      # Main calculator page
├── components/
│   ├── StrategySelector.tsx          # Strategy selection interface
│   ├── CalculatorForm.tsx           # Parameter input form
│   ├── PayoffChart.tsx              # Chart.js payoff visualization
│   ├── ResultsTable.tsx             # Profit/loss breakdown table
│   └── AIExplanation.tsx            # AI-powered strategy insights
├── lib/
│   ├── options-math.ts              # Options pricing and P&L calculations
│   ├── chart-config.ts              # Chart.js configuration
│   └── openai.ts                    # OpenAI integration (optional)
├── types/
│   └── index.ts                     # TypeScript type definitions
└── utils/
    └── calculations.ts              # Utility functions for options math
```

## Options Mathematics

### Basic Formulas

**Call Option Profit/Loss:**
```
P&L = max(Stock Price - Strike Price, 0) - Premium Paid
```

**Put Option Profit/Loss:**
```
P&L = max(Strike Price - Stock Price, 0) - Premium Paid
```

**Covered Call:**
```
P&L = Stock P&L + min(Strike Price - Stock Price, 0) + Premium Received
```

**Protective Put:**
```
P&L = Stock P&L + max(Strike Price - Stock Price, 0) - Premium Paid
```

### Advanced Calculations

The calculator supports complex multi-leg strategies with:
- Time decay (theta) effects
- Implied volatility impact
- Greeks calculations (delta, gamma, theta, vega)
- Probability analysis

## Development Workflow

1. **Strategy Development**: Add new strategies in `lib/options-math.ts`
2. **Chart Updates**: Modify chart configurations in `lib/chart-config.ts`
3. **UI Components**: Create reusable components for new features
4. **Testing**: Test calculations against known options scenarios

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables (if using AI features)
4. Deploy automatically on push

### Manual Deployment
1. Build the application: `npm run build`
2. Start production server: `npm start`
3. Ensure environment variables are set in production

## Educational Value

This calculator serves as both a practical tool and educational resource:

1. **Visual Learning**: Charts help users understand options behavior
2. **Strategy Comparison**: Side-by-side analysis of different approaches
3. **Risk Management**: Clear visualization of maximum loss scenarios
4. **Market Sentiment**: AI explanations connect strategies to market outlook

## Limitations & Future Improvements

### Current Limitations
- Simplified pricing model (doesn't include Greeks in basic mode)
- No real-time market data integration
- Limited to equity options (no futures, forex, etc.)
- Basic volatility assumptions

### Potential Improvements
- **Real-time Data**: Integration with market data providers
- **Advanced Pricing Models**: Black-Scholes, binomial trees
- **Portfolio Analysis**: Multiple position management
- **Backtesting**: Historical strategy performance analysis
- **Risk Metrics**: VaR, expected shortfall calculations
- **Mobile App**: Native mobile application
- **Paper Trading**: Simulated trading environment
- **Educational Content**: Built-in options trading tutorials

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Ensure calculations are mathematically correct
5. Add tests for new strategies
6. Commit your changes: `git commit -m 'Add feature'`
7. Push to the branch: `git push origin feature-name`
8. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

This tool is for educational and informational purposes only. It should not be considered as financial advice. Options trading involves significant risk and may not be suitable for all investors. Always consult with a qualified financial advisor before making investment decisions.

## Acknowledgments

- Chart.js for the excellent charting library
- OpenAI for AI-powered explanations
- Next.js and Vercel for the development platform
- The options trading community for strategy insights
