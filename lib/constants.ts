export const GYM_NAME = process.env.NEXT_PUBLIC_GYM_NAME || "Your Gym";

export const GOALS = ["Muscle gain", "Fat loss", "Strength", "General fitness"] as const;

export const MUSCLES = ["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Legs", "Core"] as const;
export type Muscle = (typeof MUSCLES)[number];

export const EXERCISES: Record<Muscle, string[]> = {
  Chest: ["Bench press", "Incline bench press", "Incline dumbbell press", "Dumbbell fly", "Cable fly", "Pec deck", "Push-ups", "Chest dips"],
  Back: ["Deadlift", "Lat pulldown", "Pull-ups", "Seated cable row", "Barbell row", "T-bar row", "Single-arm dumbbell row"],
  Shoulders: ["Overhead press", "Dumbbell shoulder press", "Lateral raise", "Front raise", "Rear delt fly", "Face pull", "Shrugs"],
  Biceps: ["Barbell curl", "Dumbbell curl", "Hammer curl", "Preacher curl", "Cable curl", "Concentration curl"],
  Triceps: ["Rope pushdown", "Overhead extension", "Skull crusher", "Close-grip bench press", "Tricep dips", "Kickbacks"],
  Legs: ["Squat", "Leg press", "Romanian deadlift", "Lunges", "Leg extension", "Leg curl", "Calf raise"],
  Core: ["Crunches", "Hanging leg raise", "Cable crunch", "Russian twist", "Ab wheel rollout"],
};

export const MEALS = ["pre_workout", "post_workout", "lunch", "dinner"] as const;
export type Meal = (typeof MEALS)[number];

export const MEAL_LABELS: Record<Meal, string> = {
  pre_workout: "Pre-workout",
  post_workout: "Post-workout",
  lunch: "Lunch",
  dinner: "Dinner",
};

export const FOODS: Record<Meal, string[]> = {
  pre_workout: ["Oats", "Banana", "Dates", "Apple", "Brown bread", "Peanut butter"],
  post_workout: ["Whey protein", "Boiled eggs", "Egg whites", "Banana", "Sprouts", "Greek yogurt"],
  lunch: ["Rice", "Brown rice", "Chapati", "Dal", "Chicken curry", "Fish curry", "Paneer curry", "Rajma", "Curd", "Salad"],
  dinner: ["Chapati", "Grilled chicken", "Paneer", "Egg bhurji", "Mixed veg", "Dal", "Brown rice", "Curd", "Salad"],
};

export const MAX_SETS = 12;
