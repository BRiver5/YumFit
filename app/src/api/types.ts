export type Range = "day" | "week" | "month";

export interface Food {
  id: number;
  name: string;
  icon: string;
  serving_desc: string;
  kcal: number;
  carbs_g: number;
  protein_g: number;
  fat_g: number;
  is_custom: boolean;
}

export interface FoodCreate {
  name: string;
  icon: string;
  serving_desc: string;
  kcal: number;
  carbs_g: number;
  protein_g: number;
  fat_g: number;
}

export interface LogEntry {
  id: number;
  food_id: number;
  food_name: string;
  food_icon: string;
  serving_desc: string;
  quantity: number;
  logged_at: string;
  kcal: number;
  carbs_g: number;
  protein_g: number;
  fat_g: number;
}

export interface LogList {
  entries: LogEntry[];
  total_kcal: number;
}

export interface PresetIngredientIn {
  food_id: number;
  quantity: number;
}

export interface PresetIngredientOut {
  food_id: number;
  food_name: string;
  food_icon: string;
  quantity: number;
  kcal: number;
}

export interface Preset {
  id: number;
  name: string;
  icon: string;
  ingredients: PresetIngredientOut[];
  total_kcal: number;
  total_carbs_g: number;
  total_protein_g: number;
  total_fat_g: number;
}

export interface DailyMetric {
  date: string;
  steps: number;
  water_glasses: number;
  weight: number | null;
}

export interface DailyMetricUpdate {
  steps?: number;
  water_glasses?: number;
  weight?: number;
}

export interface MacroSplit {
  carbs_g: number;
  protein_g: number;
  fat_g: number;
}

export interface Stats {
  range: Range;
  date: string;
  has_data: boolean;
  kcal_total: number;
  kcal_target: number;
  target_range: { min: number; max: number };
  macros_actual: MacroSplit;
  macros_recommended: MacroSplit;
  weight: number | null;
}

export interface Device {
  uuid: string;
  daily_kcal_target: number;
  units: "kg" | "lb";
  nickname: string | null;
}

export interface DeviceUpdate {
  daily_kcal_target?: number;
  units?: "kg" | "lb";
  nickname?: string | null;
}
