import { feature, plan, item } from "atmn";

// Boolean feature that unlocks all pro capabilities
export const proAccess = feature({
  id: "pro_access",
  name: "Pro Access",
  type: "boolean",
});

// Free plan — auto-attached to every customer, no pro access
export const free = plan({
  id: "free",
  name: "Free",
  autoEnable: true,
  items: [],
});

// Pro plan — $19/mo unlocks pro_access
export const pro = plan({
  id: "pro",
  name: "Pro",
  price: { amount: 19, interval: "month" },
  items: [item({ featureId: proAccess.id })],
});
