export function calculateForecast(transactions, categoryBudgets, currentDay = 28, totalDays = 31) {
  const categorySpending = {};

  transactions.forEach(t => {
    categorySpending[t.category] = (categorySpending[t.category] || 0) + Number(t.amount);
  });

  const forecasts = Object.entries(categoryBudgets).map(([catId, budget]) => {
    const spent = categorySpending[catId] || 0;
    const dailyRate = spent / Math.max(1, currentDay);
    const projectedEndMonth = Math.round(dailyRate * totalDays);
    const variance = projectedEndMonth - budget;

    return {
      category: catId,
      spent,
      budget,
      projected: projectedEndMonth,
      variance,
      isExceeded: spent > budget,
      isProjectedToExceed: projectedEndMonth > budget && spent <= budget
    };
  });

  return forecasts;
}

export function computeFinancialHealthScore(income, totalSpent, budget, transactions) {
  let score = 100;

  // 1. Budget Adherence (30 pts)
  const budgetRatio = totalSpent / budget;
  if (budgetRatio > 1) score -= 30;
  else if (budgetRatio > 0.9) score -= 15;
  else if (budgetRatio > 0.8) score -= 5;

  // 2. Savings Rate (30 pts)
  const savingsRate = ((income - totalSpent) / income) * 100;
  if (savingsRate < 10) score -= 25;
  else if (savingsRate < 20) score -= 15;
  else if (savingsRate < 30) score -= 5;

  // 3. Category Discipline (20 pts)
  const nonEssentialCategories = ['shopping', 'entertainment'];
  const nonEssentialSpent = transactions
    .filter(t => nonEssentialCategories.includes(t.category))
    .reduce((acc, t) => acc + Number(t.amount), 0);
  
  if (nonEssentialSpent / totalSpent > 0.35) score -= 15;

  // 4. Overdraft / Deficit Risk (20 pts)
  if (totalSpent > income) score -= 20;

  const finalScore = Math.max(10, Math.min(100, Math.round(score)));
  
  let grade = 'Excellent';
  let badgeColor = 'text-emerald-500 bg-emerald-50 border-emerald-200';
  let summary = 'Your finances are well-managed. You have a strong savings safety net.';

  if (finalScore < 60) {
    grade = 'Critical Attention Needed';
    badgeColor = 'text-rose-500 bg-rose-50 border-rose-200';
    summary = 'High budget overruns detected. Non-essential cuts are required immediately.';
  } else if (finalScore < 80) {
    grade = 'Moderate Financial Health';
    badgeColor = 'text-amber-500 bg-amber-50 border-amber-200';
    summary = 'Your budget is stable, but Shopping and Food delivery are consuming excess capital.';
  }

  return { score: finalScore, grade, badgeColor, summary, savingsRate: Math.max(0, Math.round(savingsRate)) };
}