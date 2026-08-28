export const INITIAL_MONTHLY_INCOME = 25000;
export const INITIAL_MONTHLY_BUDGET = 20000;

export const CATEGORIES = [
  { id: 'food', name: 'Food & Dining', icon: 'Utensils', color: '#EF4444', budget: 3000 },
  { id: 'transport', name: 'Transport', icon: 'Car', color: '#F59E0B', budget: 2000 },
  { id: 'shopping', name: 'Shopping', icon: 'ShoppingBag', color: '#8B5CF6', budget: 4000 },
  { id: 'bills', name: 'Bills & Utilities', icon: 'Receipt', color: '#3B82F6', budget: 5000 },
  { id: 'entertainment', name: 'Entertainment', icon: 'Tv', color: '#EC4899', budget: 2000 },
  { id: 'education', name: 'Education', icon: 'GraduationCap', color: '#10B981', budget: 2000 },
  { id: 'health', name: 'Health & Medical', icon: 'HeartPulse', color: '#06B6D4', budget: 2000 },
  { id: 'other', name: 'Other Expenses', icon: 'MoreHorizontal', color: '#6B7280', budget: 1000 }
];

export const INITIAL_TRANSACTIONS = [
  // Food totaling exactly ₹2,850
  { id: 'tx-1', amount: 450, description: 'Zomato Biryani', category: 'food', date: '2026-08-25', payment: 'UPI', notes: 'Dinner with friends' },
  { id: 'tx-2', amount: 320, description: 'Swiggy Cafe', category: 'food', date: '2026-08-24', payment: 'UPI', notes: 'Breakfast' },
  { id: 'tx-3', amount: 650, description: 'Barbeque Nation', category: 'food', date: '2026-08-22', payment: 'Card', notes: 'Weekend buffet' },
  { id: 'tx-4', amount: 480, description: 'Groceries Store', category: 'food', date: '2026-08-20', payment: 'UPI', notes: 'Vegetables' },
  { id: 'tx-5', amount: 350, description: 'Swiggy Lunch', category: 'food', date: '2026-08-18', payment: 'UPI', notes: 'Office lunch' },
  { id: 'tx-6', amount: 600, description: 'Dominos Pizza', category: 'food', date: '2026-08-15', payment: 'Card', notes: 'Movie night pizza' },

  // Shopping totaling ₹4,850 (Demonstrates shopping overspend)
  { id: 'tx-7', amount: 2499, description: 'Amazon Wireless Earbuds', category: 'shopping', date: '2026-08-23', payment: 'Card', notes: 'Sale offer' },
  { id: 'tx-8', amount: 1551, description: 'Myntra Casual Shirts', category: 'shopping', date: '2026-08-19', payment: 'UPI', notes: 'New clothes' },
  { id: 'tx-9', amount: 800, description: 'Flipkart Household', category: 'shopping', date: '2026-08-14', payment: 'UPI', notes: 'Storage containers' },

  // Bills totaling ₹4,500
  { id: 'tx-10', amount: 1800, description: 'Electricity Bill', category: 'bills', date: '2026-08-05', payment: 'Net Banking', notes: 'Monthly utility' },
  { id: 'tx-11', amount: 999, description: 'Airtel Broadband Fiber', category: 'bills', date: '2026-08-08', payment: 'UPI', notes: 'Internet' },
  { id: 'tx-12', amount: 1701, description: 'Society Maintenance', category: 'bills', date: '2026-08-02', payment: 'Net Banking', notes: 'Monthly flat fees' },

  // Transport totaling ₹1,840
  { id: 'tx-13', amount: 500, description: 'Petrol HP Pump', category: 'transport', date: '2026-08-26', payment: 'Card', notes: 'Vehicle fuel' },
  { id: 'tx-14', amount: 240, description: 'Uber Auto Ride', category: 'transport', date: '2026-08-25', payment: 'UPI', notes: 'Commute to office' },
  { id: 'tx-15', amount: 350, description: 'Ola Cab Ride', category: 'transport', date: '2026-08-21', payment: 'UPI', notes: 'Client meeting' },
  { id: 'tx-16', amount: 750, description: 'Metro Smart Card Recharge', category: 'transport', date: '2026-08-10', payment: 'UPI', notes: 'Monthly metro pass' },

  // Entertainment totaling ₹1,449
  { id: 'tx-17', amount: 649, description: 'Netflix Premium Plan', category: 'entertainment', date: '2026-08-12', payment: 'Card', notes: 'Recurring entertainment' },
  { id: 'tx-18', amount: 800, description: 'PVR IMAX Movie Tickets', category: 'entertainment', date: '2026-08-17', payment: 'UPI', notes: 'Sci-fi premiere' },

  // Health totaling ₹1,462
  { id: 'tx-19', amount: 762, description: 'Apollo Pharmacy Meds', category: 'health', date: '2026-08-11', payment: 'UPI', notes: 'Prescription' },
  { id: 'tx-20', amount: 700, description: 'Doctor Consultation', category: 'health', date: '2026-08-11', payment: 'Cash', notes: 'Routine checkup' },

  // Education totaling ₹1,500
  { id: 'tx-21', amount: 1500, description: 'Udemy FullStack Course', category: 'education', date: '2026-08-07', payment: 'Card', notes: 'Upskilling' }
];

export const INITIAL_SAVINGS_GOALS = [
  { id: 'goal-1', title: 'New MacBook Pro', target: 70000, saved: 25000, deadline: '2026-12-31', icon: 'Laptop' },
  { id: 'goal-2', title: 'Emergency Fund', target: 50000, saved: 32000, deadline: '2026-11-30', icon: 'ShieldCheck' },
  { id: 'goal-3', title: 'Goa Vacation', target: 20000, saved: 14500, deadline: '2026-10-15', icon: 'Plane' }
];

export const INITIAL_RECURRING = [
  { id: 'rec-1', name: 'Netflix Subscription', amount: 649, dueDate: '12th of every month', category: 'entertainment', status: 'Active' },
  { id: 'rec-2', name: 'Airtel Fiber Broadband', amount: 799, dueDate: '8th of every month', category: 'bills', status: 'Active' },
  { id: 'rec-3', name: 'Electricity Utility Bill', amount: 1500, dueDate: '5th of every month', category: 'bills', status: 'Upcoming' },
  { id: 'rec-4', name: 'Gym Membership', amount: 1200, dueDate: '1st of every month', category: 'health', status: 'Active' }
];