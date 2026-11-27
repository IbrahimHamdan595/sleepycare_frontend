"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { adminSettingsApi, settingsApi } from "@/lib/api/api";
import { estimateTotals, type StoreSettings } from "@/lib/pricing";
import { formatPrice } from "@/lib/utils";

const FIELDS: { key: keyof StoreSettings; label: string; hint: string; suffix: string; max: number; error: string }[] = [
  {
    key: "delivery_fee",
    label: "Delivery fee",
    hint: "Charged on every order below the free-delivery amount.",
    suffix: "USD",
    max: 99999999,
    error: "Use an amount of 0 or more.",
  },
  {
    key: "free_delivery_threshold",
    label: "Free delivery from",
    hint: "Orders whose items reach this amount get free delivery. Use 0 for always free.",
    suffix: "USD",
    max: 99999999,
    error: "Use an amount of 0 or more.",
  },
  {
    key: "tax_rate_percent",
    label: "Tax",
    hint: "Added on top of the items' price. Use 0 if your prices already include tax.",
    suffix: "%",
    max: 100,
    error: "Use a number between 0 and 100.",
  },
];

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ["settings"], queryFn: () => settingsApi.get() });
  // The saved settings until the admin edits a field.
  const [edited, setForm] = useState<Record<keyof StoreSettings, string> | null>(null);
  const form =
    edited ??
    (data
      ? {
          delivery_fee: String(data.delivery_fee),
          free_delivery_threshold: String(data.free_delivery_threshold),
          tax_rate_percent: String(data.tax_rate_percent),
        }
      : null);
  const [saved, setSaved] = useState(false);


  const save = useMutation({
    mutationFn: (settings: StoreSettings) => adminSettingsApi.update(settings),
    onSuccess: (settings) => {
      queryClient.setQueryData(["settings"], settings);
      setSaved(true);
    },
  });

  if (isLoading || !form) {
    return isError ? (
      <p className="text-red-700">The settings could not be loaded.</p>
    ) : (
      <p className="text-gray-700" role="status">
        Loading settings...
      </p>
    );
  }

  const values: StoreSettings = {
    delivery_fee: Number(form.delivery_fee),
    free_delivery_threshold: Number(form.free_delivery_threshold),
    tax_rate_percent: Number(form.tax_rate_percent),
  };
  const fieldOk = (key: keyof StoreSettings, max: number) => form[key] !== "" && values[key] >= 0 && values[key] <= max;
  const valid = FIELDS.every(({ key, max }) => fieldOk(key, max));
  const example = estimateTotals(20, values);

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold text-gray-900">Delivery & tax</h1>
      <p className="text-gray-700 mt-2 mb-8">
        These apply to new orders straight away. Orders already placed keep the amounts they were placed with.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) save.mutate(values);
        }}
        className="bg-white rounded-2xl shadow-sm p-6 space-y-6"
      >
        {FIELDS.map(({ key, label, hint, suffix, max, error }) => (
          <div key={key}>
            <label htmlFor={`setting-${key}`} className="block font-semibold text-gray-900 mb-1">
              {label}
            </label>
            <p id={`setting-${key}-hint`} className="text-sm text-gray-700 mb-2">
              {hint}
            </p>
            <div className="flex items-center gap-2">
              <input
                id={`setting-${key}`}
                type="number"
                inputMode="decimal"
                min={0}
                max={max}
                step="0.01"
                required
                value={form[key]}
                aria-invalid={!fieldOk(key, max)}
                aria-describedby={`setting-${key}-hint${fieldOk(key, max) ? "" : ` setting-${key}-error`}`}
                onChange={(e) => {
                  setForm({ ...form, [key]: e.target.value });
                  setSaved(false);
                }}
                className="w-40 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <span className="text-gray-700">{suffix}</span>
            </div>
            {!fieldOk(key, max) && (
              <p id={`setting-${key}-error`} className="mt-1 text-sm text-red-700">
                {error}
              </p>
            )}
          </div>
        ))}

        <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-800">
          <p className="font-semibold text-gray-900 mb-1">Example: an order of {formatPrice(20)} in items</p>
          <p>
            Delivery {example.delivery_fee ? formatPrice(example.delivery_fee) : "free"}
            {example.tax ? `, tax ${formatPrice(example.tax)}` : ""}: the customer pays{" "}
            <span className="font-semibold">{formatPrice(example.total)}</span>.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <Button type="submit" disabled={!valid || save.isPending}>
            {save.isPending ? "Saving..." : "Save"}
          </Button>
          <p role="status" className="text-sm">
            {saved && <span className="text-green-800">Saved. New orders use these amounts.</span>}
            {save.isError && (
              <span className="text-red-700">{save.error instanceof Error ? save.error.message : "Not saved."}</span>
            )}
          </p>
        </div>
      </form>
    </div>
  );
}
