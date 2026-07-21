import { getDatabase } from "./schema";
import { rangeBounds, daysInRange, toISODate, parseLocalDate, localTimestamp } from "./dateRange";
import { getDeviceId } from "../api/deviceId";
import { optionalSync } from "./optionalSync";
import type {
  Food,
  FoodCreate,
  LogEntry,
  LogList,
  Preset,
  PresetIngredientIn,
  PresetIngredientOut,
  DailyMetric,
  DailyMetricUpdate,
  Stats,
  MacroSplit,
  Range,
  Device,
  DeviceUpdate,
} from "../api/types";

interface FoodRow {
  id: number;
  name: string;
  icon: string;
  serving_desc: string;
  kcal: number;
  carbs_g: number;
  protein_g: number;
  fat_g: number;
  is_custom: number;
}

function rowToFood(row: FoodRow): Food {
  return { ...row, is_custom: row.is_custom === 1 };
}

function refDateOf(date?: string): Date {
  return date ? parseLocalDate(date) : new Date();
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

// ---------------------------------------------------------------------------
// Foods
// ---------------------------------------------------------------------------

export const FoodsApi = {
  async list(search?: string, filter: "all" | "custom" = "all"): Promise<Food[]> {
    const db = await getDatabase();
    let sql = "SELECT * FROM foods WHERE 1=1";
    const params: (string | number)[] = [];
    if (filter === "custom") sql += " AND is_custom = 1";
    if (search) {
      sql += " AND name LIKE ? COLLATE NOCASE";
      params.push(`%${search}%`);
    }
    sql += " ORDER BY name ASC";
    const rows = await db.getAllAsync<FoodRow>(sql, params);
    return rows.map(rowToFood);
  },

  async create(payload: FoodCreate): Promise<Food> {
    const db = await getDatabase();
    const result = await db.runAsync(
      "INSERT INTO foods (name, icon, serving_desc, kcal, carbs_g, protein_g, fat_g, is_custom) VALUES (?, ?, ?, ?, ?, ?, ?, 1)",
      [payload.name, payload.icon, payload.serving_desc, payload.kcal, payload.carbs_g, payload.protein_g, payload.fat_g]
    );
    return { id: result.lastInsertRowId, ...payload, is_custom: true };
  },
};

// ---------------------------------------------------------------------------
// Logs
// ---------------------------------------------------------------------------

interface LogRow {
  id: number;
  food_id: number;
  quantity: number;
  logged_at: string;
  kcal: number;
  carbs_g: number;
  protein_g: number;
  fat_g: number;
  food_name: string;
  food_icon: string;
  serving_desc: string;
}

function rowToLogEntry(row: LogRow): LogEntry {
  return { ...row };
}

export const LogsApi = {
  async list(range: Range, date?: string): Promise<LogList> {
    const db = await getDatabase();
    const { start, end } = rangeBounds(range, refDateOf(date));
    const rows = await db.getAllAsync<LogRow>(
      `SELECT le.id, le.food_id, le.quantity, le.logged_at, le.kcal, le.carbs_g, le.protein_g, le.fat_g,
              f.name as food_name, f.icon as food_icon, f.serving_desc
       FROM log_entries le JOIN foods f ON f.id = le.food_id
       WHERE substr(le.logged_at, 1, 10) BETWEEN ? AND ?
       ORDER BY le.logged_at DESC`,
      [start, end]
    );
    const entries = rows.map(rowToLogEntry);
    return { entries, total_kcal: entries.reduce((sum, e) => sum + e.kcal, 0) };
  },

  async create(food_id: number, quantity: number): Promise<LogEntry> {
    const db = await getDatabase();
    const food = await db.getFirstAsync<FoodRow>("SELECT * FROM foods WHERE id = ?", [food_id]);
    if (!food) throw new Error("Food not found");

    const kcal = food.kcal * quantity;
    const carbs_g = food.carbs_g * quantity;
    const protein_g = food.protein_g * quantity;
    const fat_g = food.fat_g * quantity;
    const logged_at = localTimestamp(new Date());

    const result = await db.runAsync(
      "INSERT INTO log_entries (food_id, quantity, logged_at, kcal, carbs_g, protein_g, fat_g) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [food_id, quantity, logged_at, kcal, carbs_g, protein_g, fat_g]
    );

    const entry: LogEntry = {
      id: result.lastInsertRowId,
      food_id,
      food_name: food.name,
      food_icon: food.icon,
      serving_desc: food.serving_desc,
      quantity,
      logged_at,
      kcal,
      carbs_g,
      protein_g,
      fat_g,
    };
    optionalSync.pushLog(entry);
    return entry;
  },

  async remove(id: number): Promise<{ ok: boolean }> {
    const db = await getDatabase();
    await db.runAsync("DELETE FROM log_entries WHERE id = ?", [id]);
    optionalSync.deleteLog(id);
    return { ok: true };
  },
};

// ---------------------------------------------------------------------------
// Presets
// ---------------------------------------------------------------------------

interface PresetIngredientRow {
  food_id: number;
  quantity: number;
  food_name: string;
  food_icon: string;
  kcal: number;
  carbs_g: number;
  protein_g: number;
  fat_g: number;
}

async function loadPreset(db: Awaited<ReturnType<typeof getDatabase>>, id: number): Promise<Preset | null> {
  const preset = await db.getFirstAsync<{ id: number; name: string; icon: string }>(
    "SELECT * FROM presets WHERE id = ?",
    [id]
  );
  if (!preset) return null;

  const rows = await db.getAllAsync<PresetIngredientRow>(
    `SELECT pi.food_id, pi.quantity, f.name as food_name, f.icon as food_icon,
            f.kcal, f.carbs_g, f.protein_g, f.fat_g
     FROM preset_ingredients pi JOIN foods f ON f.id = pi.food_id
     WHERE pi.preset_id = ?`,
    [id]
  );

  const ingredients: PresetIngredientOut[] = rows.map((r) => ({
    food_id: r.food_id,
    food_name: r.food_name,
    food_icon: r.food_icon,
    quantity: r.quantity,
    kcal: r.kcal * r.quantity,
  }));

  return {
    id: preset.id,
    name: preset.name,
    icon: preset.icon,
    ingredients,
    total_kcal: ingredients.reduce((s, i) => s + i.kcal, 0),
    total_carbs_g: rows.reduce((s, r) => s + r.carbs_g * r.quantity, 0),
    total_protein_g: rows.reduce((s, r) => s + r.protein_g * r.quantity, 0),
    total_fat_g: rows.reduce((s, r) => s + r.fat_g * r.quantity, 0),
  };
}

async function replaceIngredients(
  db: Awaited<ReturnType<typeof getDatabase>>,
  presetId: number,
  ingredients: PresetIngredientIn[]
): Promise<void> {
  await db.runAsync("DELETE FROM preset_ingredients WHERE preset_id = ?", [presetId]);
  for (const ing of ingredients) {
    await db.runAsync(
      "INSERT INTO preset_ingredients (preset_id, food_id, quantity) VALUES (?, ?, ?)",
      [presetId, ing.food_id, ing.quantity]
    );
  }
}

export const PresetsApi = {
  async list(): Promise<Preset[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{ id: number }>("SELECT id FROM presets ORDER BY id DESC");
    const presets = await Promise.all(rows.map((r) => loadPreset(db, r.id)));
    return presets.filter((p): p is Preset => p !== null);
  },

  async create(name: string, icon: string, ingredients: PresetIngredientIn[]): Promise<Preset> {
    const db = await getDatabase();
    const result = await db.runAsync("INSERT INTO presets (name, icon) VALUES (?, ?)", [name, icon]);
    await replaceIngredients(db, result.lastInsertRowId, ingredients);
    const preset = await loadPreset(db, result.lastInsertRowId);
    if (!preset) throw new Error("Failed to create preset");
    return preset;
  },

  async update(id: number, name: string, icon: string, ingredients: PresetIngredientIn[]): Promise<Preset> {
    const db = await getDatabase();
    await db.runAsync("UPDATE presets SET name = ?, icon = ? WHERE id = ?", [name, icon, id]);
    await replaceIngredients(db, id, ingredients);
    const preset = await loadPreset(db, id);
    if (!preset) throw new Error("Preset not found");
    return preset;
  },

  async remove(id: number): Promise<{ ok: boolean }> {
    const db = await getDatabase();
    await db.runAsync("DELETE FROM presets WHERE id = ?", [id]);
    return { ok: true };
  },

  async log(id: number): Promise<LogList> {
    const db = await getDatabase();
    const preset = await loadPreset(db, id);
    if (!preset) throw new Error("Preset not found");

    const logged_at = localTimestamp(new Date());
    const entries: LogEntry[] = [];
    for (const ing of preset.ingredients) {
      const food = await db.getFirstAsync<FoodRow>("SELECT * FROM foods WHERE id = ?", [ing.food_id]);
      if (!food) continue;
      const kcal = food.kcal * ing.quantity;
      const carbs_g = food.carbs_g * ing.quantity;
      const protein_g = food.protein_g * ing.quantity;
      const fat_g = food.fat_g * ing.quantity;
      const result = await db.runAsync(
        "INSERT INTO log_entries (food_id, quantity, logged_at, kcal, carbs_g, protein_g, fat_g) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [ing.food_id, ing.quantity, logged_at, kcal, carbs_g, protein_g, fat_g]
      );
      const entry: LogEntry = {
        id: result.lastInsertRowId,
        food_id: ing.food_id,
        food_name: food.name,
        food_icon: food.icon,
        serving_desc: food.serving_desc,
        quantity: ing.quantity,
        logged_at,
        kcal,
        carbs_g,
        protein_g,
        fat_g,
      };
      optionalSync.pushLog(entry);
      entries.push(entry);
    }

    return { entries, total_kcal: entries.reduce((s, e) => s + e.kcal, 0) };
  },
};

// ---------------------------------------------------------------------------
// Daily metrics
// ---------------------------------------------------------------------------

interface MetricRow {
  date: string;
  steps: number;
  water_glasses: number;
  weight: number | null;
}

async function ensureMetricRow(db: Awaited<ReturnType<typeof getDatabase>>, date: string): Promise<void> {
  await db.runAsync("INSERT OR IGNORE INTO daily_metrics (date) VALUES (?)", [date]);
}

export const MetricsApi = {
  async get(date?: string): Promise<DailyMetric> {
    const db = await getDatabase();
    const d = date ?? toISODate(new Date());
    const row = await db.getFirstAsync<MetricRow>("SELECT * FROM daily_metrics WHERE date = ?", [d]);
    return row ?? { date: d, steps: 0, water_glasses: 0, weight: null };
  },

  async update(payload: DailyMetricUpdate, date?: string): Promise<DailyMetric> {
    const db = await getDatabase();
    const d = date ?? toISODate(new Date());
    await ensureMetricRow(db, d);

    const sets: string[] = [];
    const params: (string | number)[] = [];
    if (payload.steps !== undefined) {
      sets.push("steps = ?");
      params.push(payload.steps);
    }
    if (payload.water_glasses !== undefined) {
      sets.push("water_glasses = ?");
      params.push(payload.water_glasses);
    }
    if (payload.weight !== undefined) {
      sets.push("weight = ?");
      params.push(payload.weight);
    }
    if (sets.length > 0) {
      params.push(d);
      await db.runAsync(`UPDATE daily_metrics SET ${sets.join(", ")} WHERE date = ?`, params);
    }

    optionalSync.pushMetric(payload, d);
    return MetricsApi.get(d);
  },
};

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

const CARB_RATIO = 0.4;
const PROTEIN_RATIO = 0.3;
const FAT_RATIO = 0.3;

function recommendedMacros(kcalTarget: number): MacroSplit {
  return {
    carbs_g: round1((kcalTarget * CARB_RATIO) / 4),
    protein_g: round1((kcalTarget * PROTEIN_RATIO) / 4),
    fat_g: round1((kcalTarget * FAT_RATIO) / 9),
  };
}

export const StatsApi = {
  async get(range: Range, date?: string): Promise<Stats> {
    const db = await getDatabase();
    const refDate = refDateOf(date);
    const { start, end } = rangeBounds(range, refDate);
    const nDays = daysInRange(range, refDate);

    const settings = await getSettingsRow(db);

    const entries = await db.getAllAsync<{ kcal: number; carbs_g: number; protein_g: number; fat_g: number }>(
      `SELECT kcal, carbs_g, protein_g, fat_g FROM log_entries WHERE substr(logged_at, 1, 10) BETWEEN ? AND ?`,
      [start, end]
    );
    const metrics = await db.getAllAsync<MetricRow>(
      "SELECT * FROM daily_metrics WHERE date BETWEEN ? AND ? ORDER BY date ASC",
      [start, end]
    );

    const kcalTotal = entries.reduce((s, e) => s + e.kcal, 0);
    const carbsTotal = entries.reduce((s, e) => s + e.carbs_g, 0);
    const proteinTotal = entries.reduce((s, e) => s + e.protein_g, 0);
    const fatTotal = entries.reduce((s, e) => s + e.fat_g, 0);

    let latestWeight: number | null = null;
    for (const m of metrics) {
      if (m.weight !== null && m.weight !== undefined) latestWeight = m.weight;
    }
    if (latestWeight === null) {
      const fallback = await db.getFirstAsync<{ weight: number }>(
        "SELECT weight FROM daily_metrics WHERE date <= ? AND weight IS NOT NULL ORDER BY date DESC LIMIT 1",
        [end]
      );
      latestWeight = fallback?.weight ?? null;
    }

    const kcalTargetPeriod = settings.daily_kcal_target * nDays;
    const hasData =
      entries.length > 0 || metrics.some((m) => m.steps || m.water_glasses || m.weight);

    return {
      range,
      date: toISODate(refDate),
      has_data: hasData,
      kcal_total: kcalTotal,
      kcal_target: kcalTargetPeriod,
      target_range: { min: kcalTargetPeriod * 0.92, max: kcalTargetPeriod },
      macros_actual: { carbs_g: round1(carbsTotal), protein_g: round1(proteinTotal), fat_g: round1(fatTotal) },
      macros_recommended: recommendedMacros(kcalTargetPeriod),
      weight: latestWeight,
    };
  },
};

// ---------------------------------------------------------------------------
// Device settings
// ---------------------------------------------------------------------------

interface SettingsRow {
  id: number;
  daily_kcal_target: number;
  units: "kg" | "lb";
  nickname: string | null;
}

async function getSettingsRow(db: Awaited<ReturnType<typeof getDatabase>>): Promise<SettingsRow> {
  const row = await db.getFirstAsync<SettingsRow>("SELECT * FROM settings WHERE id = 1");
  return row ?? { id: 1, daily_kcal_target: 2000, units: "kg", nickname: null };
}

export const DeviceApi = {
  async get(): Promise<Device> {
    const db = await getDatabase();
    const [settings, uuid] = await Promise.all([getSettingsRow(db), getDeviceId()]);
    return { uuid, daily_kcal_target: settings.daily_kcal_target, units: settings.units, nickname: settings.nickname };
  },

  async update(payload: DeviceUpdate): Promise<Device> {
    const db = await getDatabase();
    const sets: string[] = [];
    const params: (string | number | null)[] = [];
    if (payload.daily_kcal_target !== undefined) {
      sets.push("daily_kcal_target = ?");
      params.push(payload.daily_kcal_target);
    }
    if (payload.units !== undefined) {
      sets.push("units = ?");
      params.push(payload.units);
    }
    if (payload.nickname !== undefined) {
      sets.push("nickname = ?");
      params.push(payload.nickname);
    }
    if (sets.length > 0) {
      await db.runAsync(`UPDATE settings SET ${sets.join(", ")} WHERE id = 1`, params);
    }
    optionalSync.pushDevice(payload);
    return DeviceApi.get();
  },

  async reset(): Promise<{ ok: boolean }> {
    const db = await getDatabase();
    await db.execAsync(`
      DELETE FROM log_entries;
      DELETE FROM preset_ingredients;
      DELETE FROM presets;
      DELETE FROM daily_metrics;
      DELETE FROM foods WHERE is_custom = 1;
      UPDATE settings SET daily_kcal_target = 2000, units = 'kg', nickname = NULL WHERE id = 1;
    `);
    return { ok: true };
  },
};
