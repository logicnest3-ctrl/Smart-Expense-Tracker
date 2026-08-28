const KEYWORD_MAPPINGS = {
  food: ['swiggy', 'zomato', 'food', 'restaurant', 'cafe', 'pizza', 'burger', 'biryani', 'groceries', 'tea', 'coffee', 'barbeque', 'bakery'],
  transport: ['uber', 'ola', 'petrol', 'diesel', 'fuel', 'metro', 'bus', 'train', 'flight', 'cab', 'auto', 'parking', 'toll'],
  shopping: ['amazon', 'flipkart', 'myntra', 'zara', 'h&m', 'cloth', 'shoes', 'electronics', 'mall', 'ajio', 't-shirt', 'earbuds'],
  bills: ['electricity', 'water', 'gas', 'broadband', 'wifi', 'airtel', 'jio', 'recharge', 'rent', 'maintenance', 'utility'],
  entertainment: ['netflix', 'spotify', 'movie', 'pvr', 'inox', 'prime', 'disney', 'hotstar', 'gaming', 'concert', 'club'],
  education: ['udemy', 'coursera', 'book', 'course', 'tuition', 'college', 'school', 'exam', 'training', 'notes'],
  health: ['apollo', 'pharmacy', 'medicine', 'hospital', 'doctor', 'clinic', 'dentist', 'gym', 'lab', 'checkup']
};

export function detectCategory(description = '') {
  const clean = description.toLowerCase().trim();
  if (!clean) return null;

  for (const [category, keywords] of Object.entries(KEYWORD_MAPPINGS)) {
    if (keywords.some(keyword => clean.includes(keyword))) {
      return category;
    }
  }
  return null;
}