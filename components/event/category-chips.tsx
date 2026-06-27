"use client";

import {
  CloudSun,
  Cpu,
  Gamepad2,
  Landmark,
  Medal,
  Newspaper,
  Theater
} from "lucide-react";
import { categoryOptions } from "@/lib/mock-data";
import type { CategoryKey } from "@/lib/types";

type CategoryValue = "all" | CategoryKey;

const categoryIcons = {
  finance: Landmark,
  sports: Medal,
  breaking: Newspaper,
  esports: Gamepad2,
  culture: Theater,
  technology: Cpu,
  weather: CloudSun
};

export function CategoryChips({
  selected,
  onChange,
  includeAll = true
}: {
  selected: CategoryValue;
  onChange: (category: CategoryValue) => void;
  includeAll?: boolean;
}) {
  return (
    <div className="category-row" aria-label="按分类筛选事件">
      {includeAll ? (
        <button
          className={selected === "all" ? "category-chip category-chip-active" : "category-chip"}
          onClick={() => onChange("all")}
          type="button"
        >
          全部
        </button>
      ) : null}
      {categoryOptions.map((category) => {
        const Icon = categoryIcons[category.key];
        return (
          <button
            className={
              selected === category.key ? "category-chip category-chip-active" : "category-chip"
            }
            key={category.key}
            onClick={() => onChange(category.key)}
            type="button"
          >
            <Icon size={15} strokeWidth={2} />
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
