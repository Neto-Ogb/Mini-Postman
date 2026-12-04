let counter = 0;

export function newRow() {
  counter += 1;
  return { id: counter, key: '', value: '', enabled: true };
}

export function activeRows(rows) {
  return rows.filter((r) => r.enabled && r.key.trim());
}

export function rowsToObject(rows) {
  return Object.fromEntries(activeRows(rows).map((r) => [r.key.trim(), r.value]));
}
