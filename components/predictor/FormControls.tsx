"use client";

import React from "react";
import { AlertCircle, Check } from "lucide-react";

interface SliderNumberFieldProps {
  id: string;
  label: string;
  helper?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  placeholder?: string;
  error?: string;
  onChange: (val: number) => void;
}

export function SliderNumberField({
  id,
  label,
  helper,
  value,
  min,
  max,
  step = 1,
  unit = "%",
  placeholder,
  error,
  onChange,
}: SliderNumberFieldProps) {
  const safeSliderVal = Number.isNaN(value)
    ? min
    : Math.min(max, Math.max(min, value));

  const pctFill =
    max > min ? ((safeSliderVal - min) / (max - min)) * 100 : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs transition-colors focus-within:border-indigo-400">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1">
          <label
            htmlFor={id}
            className="block text-sm sm:text-base font-semibold text-slate-900"
          >
            {label}
          </label>
          {helper && (
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{helper}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={Number.isNaN(value) ? "" : value}
            placeholder={placeholder}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === "") {
                onChange(NaN);
                return;
              }
              onChange(parseFloat(raw));
            }}
            aria-invalid={Boolean(error)}
            className={`w-24 min-h-[44px] rounded-xl border px-3 py-2 text-right text-base font-semibold tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
              error
                ? "border-red-400 bg-red-50/40 focus:ring-red-200"
                : "border-slate-300 bg-slate-50 focus:border-indigo-600 focus:bg-white focus:ring-indigo-100"
            }`}
          />
          {unit && (
            <span className="text-sm font-semibold text-slate-600 min-w-[28px]">
              {unit}
            </span>
          )}
        </div>
      </div>

      <div className="pt-1">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={safeSliderVal}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          aria-label={`${label} slider`}
          style={{
            background: `linear-gradient(to right, #4F46E5 0%, #4F46E5 ${pctFill}%, #E2E8F0 ${pctFill}%, #E2E8F0 100%)`,
          }}
          className="w-full h-2.5 rounded-full appearance-none cursor-pointer accent-indigo-600"
        />
        <div className="flex justify-between text-xs font-medium text-slate-500 mt-1.5 tabular-nums">
          <span>
            {min}
            {unit}
          </span>
          <span>
            {max}
            {unit}
          </span>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2.5 flex items-center gap-1.5 text-xs sm:text-sm font-medium text-red-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

interface SelectableChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  sublabel?: string;
  disabled?: boolean;
}

export function SelectableChip({
  label,
  selected,
  onClick,
  sublabel,
  disabled = false,
}: SelectableChipProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all cursor-pointer select-none ${
        selected
          ? "border-indigo-600 bg-indigo-50 text-indigo-900 shadow-2xs ring-1 ring-indigo-600/20"
          : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50"
      } ${disabled ? "opacity-50 cursor-not-allowed" : "active:scale-[0.98]"}`}
    >
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
          selected
            ? "border-indigo-600 bg-indigo-600 text-white"
            : "border-slate-300 bg-white"
        }`}
      >
        {selected && <Check className="w-3 h-3 stroke-[3]" />}
      </span>
      <span className="text-left leading-snug">
        {label}
        {sublabel && (
          <span className="block text-xs font-normal text-slate-500">
            {sublabel}
          </span>
        )}
      </span>
    </button>
  );
}

export function InlineAlert({
  type = "error",
  message,
}: {
  type?: "error" | "info";
  message: string;
}) {
  const styles =
    type === "error"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-indigo-200 bg-indigo-50 text-indigo-900";
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-sm font-medium ${styles}`}
    >
      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
      <span>{message}</span>
    </div>
  );
}
