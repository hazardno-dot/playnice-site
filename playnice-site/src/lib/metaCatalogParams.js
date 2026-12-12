// Meta catalog identifies fragrances, not decant sizes or generated bundle keys.
export function buildMetaCatalogParams(items = []) {
  const quantities = new Map();
  const add = (id, quantity) => {
    const key = String(id ?? "");
    if (!/^[1-9]\d*$/.test(key) || !Number.isSafeInteger(quantity) || quantity < 1) return;
    quantities.set(key, (quantities.get(key) || 0) + quantity);
  };
  for (const item of items) {
    const quantity = Number(item?.quantity ?? 1);
    if (!Number.isSafeInteger(quantity) || quantity < 1) continue;
    if (item?.type === "bundle") {
      for (const member of item.bundleItems || []) add(member.id, quantity);
    } else {
      add(item?.id, quantity);
    }
  }
  const contents = Array.from(quantities, ([id, quantity]) => ({ id, quantity }));
  return {
    content_ids: contents.map(({ id }) => id),
    content_type: "product",
    contents,
    num_items: contents.reduce((sum, item) => sum + item.quantity, 0),
  };
}
