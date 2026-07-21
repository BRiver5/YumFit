export interface SeedFood {
  name: string;
  icon: string;
  serving_desc: string;
  kcal: number;
  carbs_g: number;
  protein_g: number;
  fat_g: number;
}

export const SEED_FOODS: SeedFood[] = [
  { name: "Apple", icon: "\ud83c\udf4e", serving_desc: "1 medium", kcal: 95, carbs_g: 25, protein_g: 0.5, fat_g: 0.3 },
  { name: "Banana", icon: "\ud83c\udf4c", serving_desc: "1 medium", kcal: 105, carbs_g: 27, protein_g: 1.3, fat_g: 0.4 },
  { name: "Avocado", icon: "\ud83e\udd51", serving_desc: "\u00bd fruit", kcal: 120, carbs_g: 6, protein_g: 1.5, fat_g: 11 },
  { name: "Orange", icon: "\ud83c\udf4a", serving_desc: "1 medium", kcal: 62, carbs_g: 15, protein_g: 1.2, fat_g: 0.2 },
  { name: "Strawberries", icon: "\ud83c\udf53", serving_desc: "1 cup", kcal: 49, carbs_g: 12, protein_g: 1, fat_g: 0.5 },
  { name: "Blueberries", icon: "\ud83e\uded0", serving_desc: "1 cup", kcal: 84, carbs_g: 21, protein_g: 1.1, fat_g: 0.5 },
  { name: "Grapes", icon: "\ud83c\udf47", serving_desc: "1 cup", kcal: 104, carbs_g: 27, protein_g: 1.1, fat_g: 0.2 },
  { name: "Watermelon", icon: "\ud83c\udf49", serving_desc: "1 cup diced", kcal: 46, carbs_g: 11.5, protein_g: 0.9, fat_g: 0.2 },
  { name: "Mango", icon: "\ud83e\udd6d", serving_desc: "1 cup sliced", kcal: 99, carbs_g: 25, protein_g: 1.4, fat_g: 0.6 },
  { name: "Pineapple", icon: "\ud83c\udf4d", serving_desc: "1 cup chunks", kcal: 82, carbs_g: 22, protein_g: 0.9, fat_g: 0.2 },
  { name: "Broccoli", icon: "\ud83e\udd66", serving_desc: "1 cup steamed", kcal: 55, carbs_g: 11, protein_g: 3.7, fat_g: 0.6 },
  { name: "Carrot", icon: "\ud83e\udd55", serving_desc: "1 medium", kcal: 25, carbs_g: 6, protein_g: 0.6, fat_g: 0.1 },
  { name: "Spinach", icon: "\ud83e\udd6c", serving_desc: "1 cup raw", kcal: 7, carbs_g: 1.1, protein_g: 0.9, fat_g: 0.1 },
  { name: "Sweet Potato", icon: "\ud83c\udf60", serving_desc: "1 medium baked", kcal: 112, carbs_g: 26, protein_g: 2, fat_g: 0.1 },
  { name: "Tomato", icon: "\ud83c\udf45", serving_desc: "1 medium", kcal: 22, carbs_g: 4.8, protein_g: 1.1, fat_g: 0.2 },
  { name: "Cucumber", icon: "\ud83e\udd52", serving_desc: "1 cup sliced", kcal: 16, carbs_g: 3.8, protein_g: 0.7, fat_g: 0.1 },
  { name: "Bell Pepper", icon: "\ud83e\uded1", serving_desc: "1 medium", kcal: 24, carbs_g: 6, protein_g: 1, fat_g: 0.2 },
  { name: "Corn", icon: "\ud83c\udf3d", serving_desc: "1 cup", kcal: 132, carbs_g: 29, protein_g: 5, fat_g: 1.8 },
  { name: "Chicken Breast", icon: "\ud83c\udf57", serving_desc: "100g grilled", kcal: 165, carbs_g: 0, protein_g: 31, fat_g: 3.6 },
  { name: "Salmon Fillet", icon: "\ud83d\udc1f", serving_desc: "100g baked", kcal: 208, carbs_g: 0, protein_g: 20, fat_g: 13 },
  { name: "Boiled Egg", icon: "\ud83e\udd5a", serving_desc: "1 large", kcal: 78, carbs_g: 0.6, protein_g: 6.3, fat_g: 5.3 },
  { name: "Ground Beef (lean)", icon: "\ud83e\udd69", serving_desc: "100g cooked", kcal: 217, carbs_g: 0, protein_g: 26, fat_g: 12 },
  { name: "Shrimp", icon: "\ud83c\udf64", serving_desc: "100g cooked", kcal: 99, carbs_g: 0.2, protein_g: 24, fat_g: 0.3 },
  { name: "Tofu", icon: "\ud83e\uddca", serving_desc: "100g firm", kcal: 76, carbs_g: 1.9, protein_g: 8, fat_g: 4.8 },
  { name: "Turkey Breast", icon: "\ud83c\udf56", serving_desc: "100g roasted", kcal: 135, carbs_g: 0, protein_g: 30, fat_g: 1 },
  { name: "Tuna (canned)", icon: "\ud83d\udc20", serving_desc: "100g in water", kcal: 116, carbs_g: 0, protein_g: 26, fat_g: 0.8 },
  { name: "Oatmeal", icon: "\ud83e\udd63", serving_desc: "1 cup cooked", kcal: 166, carbs_g: 28, protein_g: 6, fat_g: 3.6 },
  { name: "White Rice", icon: "\ud83c\udf5a", serving_desc: "1 cup cooked", kcal: 205, carbs_g: 45, protein_g: 4.3, fat_g: 0.4 },
  { name: "Brown Rice", icon: "\ud83c\udf59", serving_desc: "1 cup cooked", kcal: 216, carbs_g: 45, protein_g: 5, fat_g: 1.8 },
  { name: "Whole Wheat Bread", icon: "\ud83c\udf5e", serving_desc: "1 slice", kcal: 81, carbs_g: 14, protein_g: 4, fat_g: 1.1 },
  { name: "Pasta", icon: "\ud83c\udf5d", serving_desc: "1 cup cooked", kcal: 221, carbs_g: 43, protein_g: 8, fat_g: 1.3 },
  { name: "Quinoa", icon: "\ud83c\udf5a", serving_desc: "1 cup cooked", kcal: 222, carbs_g: 39, protein_g: 8, fat_g: 3.6 },
  { name: "Bagel", icon: "\ud83e\udd6f", serving_desc: "1 medium", kcal: 245, carbs_g: 48, protein_g: 10, fat_g: 1.5 },
  { name: "Greek Yogurt", icon: "\ud83e\udd5b", serving_desc: "170g", kcal: 100, carbs_g: 6, protein_g: 17, fat_g: 0.7 },
  { name: "Milk (2%)", icon: "\ud83e\udd5b", serving_desc: "1 cup", kcal: 122, carbs_g: 12, protein_g: 8, fat_g: 4.8 },
  { name: "Cheddar Cheese", icon: "\ud83e\uddc0", serving_desc: "1 slice (28g)", kcal: 113, carbs_g: 0.4, protein_g: 7, fat_g: 9.3 },
  { name: "Cottage Cheese", icon: "\ud83e\uddc0", serving_desc: "1 cup", kcal: 206, carbs_g: 8, protein_g: 28, fat_g: 9 },
  { name: "Almonds", icon: "\ud83c\udf30", serving_desc: "28g handful", kcal: 164, carbs_g: 6, protein_g: 6, fat_g: 14 },
  { name: "Peanut Butter", icon: "\ud83e\udd5c", serving_desc: "2 tbsp", kcal: 190, carbs_g: 7, protein_g: 8, fat_g: 16 },
  { name: "Popcorn", icon: "\ud83c\udf7f", serving_desc: "3 cups air-popped", kcal: 93, carbs_g: 19, protein_g: 3, fat_g: 1.1 },
  { name: "Dark Chocolate", icon: "\ud83c\udf6b", serving_desc: "1 square (10g)", kcal: 55, carbs_g: 5.5, protein_g: 0.8, fat_g: 3.7 },
  { name: "Protein Bar", icon: "\ud83c\udf6b", serving_desc: "1 bar", kcal: 200, carbs_g: 20, protein_g: 20, fat_g: 7 },
  { name: "Hummus", icon: "\ud83e\uded8", serving_desc: "2 tbsp", kcal: 70, carbs_g: 6, protein_g: 2, fat_g: 4.5 },
  { name: "Grilled Chicken Salad", icon: "\ud83e\udd57", serving_desc: "1 bowl", kcal: 350, carbs_g: 15, protein_g: 35, fat_g: 16 },
  { name: "Vegetable Stir Fry", icon: "\ud83c\udf72", serving_desc: "1 bowl", kcal: 220, carbs_g: 28, protein_g: 8, fat_g: 9 },
  { name: "Beef Tacos (2)", icon: "\ud83c\udf2e", serving_desc: "2 tacos", kcal: 340, carbs_g: 30, protein_g: 20, fat_g: 16 },
  { name: "Vegetable Soup", icon: "\ud83c\udf5c", serving_desc: "1 bowl", kcal: 120, carbs_g: 20, protein_g: 4, fat_g: 2.5 },
  { name: "Turkey Sandwich", icon: "\ud83e\udd6a", serving_desc: "1 sandwich", kcal: 320, carbs_g: 35, protein_g: 22, fat_g: 9 },
  { name: "Pancakes (2)", icon: "\ud83e\udd5e", serving_desc: "2 pancakes", kcal: 175, carbs_g: 32, protein_g: 5, fat_g: 3.5 },
  { name: "Pizza Slice", icon: "\ud83c\udf55", serving_desc: "1 slice", kcal: 285, carbs_g: 36, protein_g: 12, fat_g: 10 },
  { name: "Sushi Roll (8pc)", icon: "\ud83c\udf63", serving_desc: "8 pieces", kcal: 260, carbs_g: 40, protein_g: 10, fat_g: 6 },
];

