import { NextRequest, NextResponse } from 'next/server';
import { AIAnalysisService } from '@/lib/aiAnalysis';
import { OptionsStrategy, CalculationResult } from '@/types/options';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { strategy, currentStockPrice, calculationResult } = body;

    // Validate required fields
    if (!strategy || !currentStockPrice || !calculationResult) {
      return NextResponse.json(
        { error: 'Missing required fields: strategy, currentStockPrice, calculationResult' },
        { status: 400 }
      );
    }

    // Generate AI analysis
    const analysis = await AIAnalysisService.analyzeStrategy(
      strategy as OptionsStrategy,
      currentStockPrice as number,
      calculationResult as CalculationResult
    );

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('Error in analyze API:', error);
    return NextResponse.json(
      { error: 'Failed to generate analysis' },
      { status: 500 }
    );
  }
}
