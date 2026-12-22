'use client';

import * as React from 'react';
import type { CompareRow } from '@/lib/api/v1/finances/finances-types';

export type { CompareRow };

const idKey = (cId: string, sId: string) => `${cId}|${sId}`;
const nameKey = (cName: string, sName: string) => `${cName}:::${sName}`;

export function useCompareSelection(rows: CompareRow[]) {
  // Build maps once per rows change
  const meta = React.useMemo(() => {
    const allIdKeys = new Set<string>();
    const nameToId = new Map<string, string>();             // `${catName}:::${subName}` -> `${catId}|${subId}`
    const idToName = new Map<string, string>();             // `${catId}|${subId}` -> `${catName}:::${subName}`
    const categoryToIdKeys = new Map<string, string[]>();   // categoryId -> [idKeys]
    const categoryNameToIdKeys = new Map<string, string[]>(); // categoryName -> [idKeys]

    for (const r of rows) {
      const k = idKey(r.categoryId, r.subcategoryId);
      const nk = nameKey(r.categoryName, r.subcategoryName);

      allIdKeys.add(k);
      nameToId.set(nk, k);
      idToName.set(k, nk);

      if (!categoryToIdKeys.has(r.categoryId)) categoryToIdKeys.set(r.categoryId, []);
      categoryToIdKeys.get(r.categoryId)!.push(k);

      if (!categoryNameToIdKeys.has(r.categoryName)) categoryNameToIdKeys.set(r.categoryName, []);
      categoryNameToIdKeys.get(r.categoryName)!.push(k);
    }

    return { allIdKeys, nameToId, idToName, categoryToIdKeys, categoryNameToIdKeys };
  }, [rows]);

  // Selected = set of idKeys
  const [selectedIdKeys, setSelectedIdKeys] = React.useState<Set<string>>(new Set());

  // initialize to "all selected" whenever rows change
  React.useEffect(() => {
    setSelectedIdKeys(new Set(meta.allIdKeys));
  }, [meta.allIdKeys]);

  // --- toggles by idKey (chart + internal logic use ids)
  const toggleIdKey = React.useCallback((k: string) => {
    setSelectedIdKeys(prev => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  }, []);

  const setIdKeysChecked = React.useCallback((keys: string[], checked: boolean) => {
    setSelectedIdKeys(prev => {
      const next = new Set(prev);
      if (checked) keys.forEach(k => next.add(k));
      else keys.forEach(k => next.delete(k));
      return next;
    });
  }, []);

  const toggleCategoryById = React.useCallback((categoryId: string) => {
    const keys = meta.categoryToIdKeys.get(categoryId) ?? [];
    setSelectedIdKeys(prev => {
      const allSelected = keys.every(k => prev.has(k));
      const next = new Set(prev);
      if (allSelected) keys.forEach(k => next.delete(k));
      else keys.forEach(k => next.add(k));
      return next;
    });
  }, [meta.categoryToIdKeys]);

  const toggleNameKey = React.useCallback((nk: string) => {
    const k = meta.nameToId.get(nk);
    if (k) toggleIdKey(k);
  }, [meta.nameToId, toggleIdKey]);

  const filteredRows = React.useMemo(
    () => rows.filter(r => selectedIdKeys.has(idKey(r.categoryId, r.subcategoryId))),
    [rows, selectedIdKeys]
  );

  const selectedNameMap = React.useMemo((): Record<string, boolean> => {
    const selected: Record<string, boolean> = {};
    for (const [nk, k] of meta.nameToId) {
      selected[nk] = selectedIdKeys.has(k);
    }
    return selected;
  }, [meta.nameToId, selectedIdKeys]);

  return {
    filteredRows,
    selectedNameMap,
    toggleNameKey,
    toggleIdKey,
    toggleCategoryById,
    setIdKeysChecked,
    selectedIdKeys,
    meta,
  };
}

export default useCompareSelection;
